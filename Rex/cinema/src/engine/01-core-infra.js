const GENRE_MAP = {
  16: "动画", 18: "剧情", 28: "动作", 12: "冒险", 35: "喜剧",
  80: "犯罪", 99: "纪录", 10751: "家庭", 14: "奇幻", 36: "历史",
  27: "恐怖", 10402: "音乐", 9648: "悬疑", 10749: "爱情", 878: "科幻",
  53: "惊悚", 10752: "战争", 37: "西部", 10759: "动作", 10762: "儿童",
  10763: "新闻", 10764: "真人秀", 10765: "科幻", 10766: "剧集", 10767: "脱口秀",
  10768: "战争"
};

const DOUBAN_API_KEY = "0ac44ae016490db2204ce0a042db2916";

// ==============================================================================
// 缓存与全局限流闸门（防冷启动并发冲垮豆瓣接口 + 绝不缓存网络超时）
// ==============================================================================
const CACHE_TTL_MS = 30 * 60 * 1000;
const NEG_CACHE_TTL_MS = 5 * 60 * 1000;
const DEGRADED_CATEGORY_TTL_MS = 3 * 60 * 1000;
const CATEGORY_TTL_MS = 10 * 60 * 1000;
const DOUBAN_CHART_SNAPSHOT_TTL_MS = 10 * 60 * 1000;
const DOUBAN_CN_DEADLINE_MS = 2800;
const CACHE_MAX_ENTRIES = 1500;
const PERSIST_ITEM_PREFIX = "jcc_cinema_db_v3:";
const PERSIST_INDEX_KEY = "jcc_cinema_db_v3_idx";
const PERSIST_PAGE_SEEN_PREFIX = "jcc_cinema_pseen_v1:";
const PERSIST_TTL_MS = 24 * 60 * 60 * 1000;
const PERSIST_MAX_ENTRIES = 300;
const PERSIST_READ_TIMEOUT_MS = 250;
const PERSIST_SET_TIMEOUT_MS = 400;
const PERSIST_READ_BACKOFF_MS = 60 * 1000;
const WARM_SOFT_WAIT_MS = 2200;

const TV_DETAIL_CACHE = new Map();
const MOVIE_DETAIL_CACHE = new Map();
const DOUBAN_ITEM_CACHE = new Map();
const DOUBAN_POOL_INDEX = new Map();
const DOUBAN_BATCH_LOADED = new Map();
const DOUBAN_CHART_SNAPSHOTS = new Map();
const DOUBAN_TMDB_MATCH_CACHE = new Map();
const CATEGORY_CACHE = new Map();
const UPCOMING_DISCOVER_CACHE = new Map();
const CATEGORY_PAGE_SEEN = new Map();
const PERSIST_PAGE_SEEN_SAVE_CHAINS = new Map();
const IN_FLIGHT = new Map();
const PERSIST_SCORE_MAP = new Map();
const PERSIST_INFLIGHT_WRITES = new Set();
const CLASSIC_SESSION_SEEDS = new Map();
const CLASSIC_CONSUMED_PAGES = new Map();
const PLATFORM_CHART_CACHE = new Map();
const PLATFORM_TMDB_MATCH_CACHE = new Map();
const CN_PLATFORM_NETWORK_IDS = { tencent: "2007", iqiyi: "1330", youku: "1419", mgtv: "1631", bilibili: "1605" };
const BILIBILI_TIMELINE_CACHE = new Map();
const STREAMING_TV_NETWORKS = { nf: "213", amz: "1024", it: "2552", bilibili: "1605" };
const STREAMING_ALL_TV_NETWORKS = "213|1024|2552|1605";
const STREAMING_NETWORK_LABELS = { "213": "NF", "1024": "AMZ", "2552": "IT", "1605": "B站" };
const STREAMING_REGIONS = ["US", "HK", "TW", "CN"];
const STREAMING_REGION_SET = new Set(STREAMING_REGIONS);
const CATEGORY_PRIORITY_TIER = {
  recentTopRated: 0, weeklyOnAir: 1,
  overseasMovie: 2, overseasDrama: 2, jpKrDrama: 2,
  cnDrama: 3, cnMovie: 3,
  hkTw: 4, overseasAnime: 4, cnAnime: 4,
  documentary: 5, cnVariety: 5, overseasVariety: 5, kidsAnimation: 5,
  classicMasterpieces: 5, upcoming: 5, upcomingCnDrama: 5, upcomingOverseasDrama: 5, streamingReleases: 5, cnPlatformCharts: 5
};
function resolveCategoryTier(catKey, opts) {
  if (opts && typeof opts.priorityTier === "number" && isFinite(opts.priorityTier)) {
    return Math.max(0, Math.min(5, Math.floor(opts.priorityTier)));
  }
  return Object.prototype.hasOwnProperty.call(CATEGORY_PRIORITY_TIER, catKey) ? CATEGORY_PRIORITY_TIER[catKey] : 3;
}

let IMDB_POST_FAIL_STREAK = 0;
let IMDB_POST_CIRCUIT_UNTIL = 0;
let DOUBAN_GET_BACKOFF_UNTIL = 0;
let DOUBAN_GET_LIMIT_STREAK = 0;
let PERSIST_READ_BACKOFF_UNTIL = 0;

function createSemaphore(maxConcurrent, hardLeakCapMs = 30000, defaultQueueWaitMs = 10000) {
  let active = 0;
  let nextSeq = 0;
  const queue = [];
  const stats = { maxActive: 0, started: 0, queueTimeouts: 0, execTimeouts: 0 };
  const clearTimer = (obj, key) => { if (obj[key]) { clearTimeout(obj[key]); obj[key] = null; } };

  function popNext() {
    let bestIdx = -1;
    for (let i = queue.length - 1; i >= 0; i--) {
      const e = queue[i];
      if (!e || e.cancelled) { queue.splice(i, 1); if (bestIdx > i) bestIdx--; continue; }
      const b = bestIdx === -1 ? null : queue[bestIdx];
      if (!b || e.priority < b.priority || (e.priority === b.priority && e.seq < b.seq)) bestIdx = i;
    }
    return bestIdx === -1 ? null : queue.splice(bestIdx, 1)[0];
  }

  function pump() {
    while (active < maxConcurrent && queue.length > 0) {
      const entry = popNext();
      if (!entry) break;
      clearTimer(entry, "queueTimer");
      active++;
      stats.started++;
      if (active > stats.maxActive) stats.maxActive = active;
      let released = false;
      const releaseSlot = () => {
        if (released) return;
        released = true;
        active = Math.max(0, active - 1);
        pump();
      };
      const hasTimer = typeof setTimeout === "function";
      const leakTimer = (hardLeakCapMs > 0 && hasTimer) ? setTimeout(releaseSlot, hardLeakCapMs) : null;
      if (entry.execTimeoutMs > 0 && hasTimer) {
        entry.execTimer = setTimeout(() => { stats.execTimeouts++; entry.settle(false, null); }, entry.execTimeoutMs);
      }
      Promise.resolve()
        .then(entry.fn)
        .then((v) => entry.settle(false, v), (err) => entry.settle(true, err))
        .finally(() => { if (leakTimer) clearTimeout(leakTimer); releaseSlot(); });
    }
  }

  const runLimited = function runLimited(fn, execTimeoutMs, queueWaitMs, priority, tag) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const qMs = (queueWaitMs !== undefined && queueWaitMs !== null) ? queueWaitMs : defaultQueueWaitMs;
      const entry = {
        fn,
        priority: (typeof priority === "number" && isFinite(priority)) ? priority : 10,
        tag: tag || null,
        seq: nextSeq++,
        cancelled: false,
        execTimeoutMs: execTimeoutMs || 0,
        queueTimer: null,
        execTimer: null,
        settle(isErr, val) {
          if (settled) return;
          settled = true;
          clearTimer(entry, "queueTimer");
          clearTimer(entry, "execTimer");
          isErr ? reject(val) : resolve(val);
        }
      };
      if (qMs > 0 && typeof setTimeout === "function") {
        entry.queueTimer = setTimeout(() => {
          if (settled) return;
          entry.cancelled = true;
          stats.queueTimeouts++;
          entry.settle(false, null);
        }, qMs);
      }
      queue.push(entry);
      pump();
    });
  };
  runLimited.stats = () => ({ active, ...stats });
  runLimited.promote = (matchTag, newPriority) => {
    if (!matchTag || typeof newPriority !== "number" || !isFinite(newPriority)) return;
    for (const e of queue) {
      if (e && !e.cancelled && e.tag === matchTag && newPriority < e.priority) e.priority = newPriority;
    }
  };
  return runLimited;
}

// 全局跨分类共享并发闸门：豆瓣最多 5 并发，TMDB 最多 14 并发，国内平台最多 3 并发
const DOUBAN_GATE = createSemaphore(5, 30000, 120000);
const TMDB_GATE = createSemaphore(14, 30000, 90000);
const CN_PLATFORM_SEM = createSemaphore(3, 30000, 18000);

const PC_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MOBILE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const WX_UA = `${MOBILE_UA} MicroMessenger/8.0.50`;
const JSON_ACCEPT = "application/json, text/plain, */*";
const EXPLORE_HEADERS = { Referer: "https://movie.douban.com/explore", Origin: "https://movie.douban.com", "User-Agent": PC_UA, Accept: JSON_ACCEPT };
const MOBILE_HEADERS = { Referer: "https://m.douban.com/movie/", "User-Agent": MOBILE_UA, Accept: JSON_ACCEPT };
const WECHAT_HEADERS = { Referer: "https://servicewechat.com/wx2f9b06c1de1ccfca/91/page-frame.html", "User-Agent": WX_UA, Accept: JSON_ACCEPT };
const FORM_HEADERS = { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": WX_UA, Accept: JSON_ACCEPT };

function cacheGet(map, key) {
  if (!map.has(key)) return { hit: false, value: null };
  const entry = map.get(key);
  const ttl = (entry && entry.ttl) || CACHE_TTL_MS;
  if (!entry || (Date.now() - entry.ts) >= ttl) {
    map.delete(key);
    return { hit: false, value: null };
  }
  return { hit: true, value: entry.value };
}

function mapSetBounded(map, key, val, maxSize) {
  const limit = maxSize || 200;
  if (map.has(key)) map.delete(key);
  while (map.size >= limit) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
  map.set(key, val);
}

function cacheSet(map, key, value, customTtl) {
  mapSetBounded(map, key, { ts: Date.now(), ttl: customTtl || CACHE_TTL_MS, value }, CACHE_MAX_ENTRIES);
}

const FLIGHT_PRIO_REGISTRY = new Map();
const CATEGORY_FLIGHT_STATE = new Map();

function readFlightPriority(innerKey, fallback) {
  const fb = (typeof fallback === "number" && isFinite(fallback)) ? fallback : 60;
  const rec = innerKey ? FLIGHT_PRIO_REGISTRY.get(innerKey) : null;
  if (!rec) return fb;
  let best = (typeof rec.minPrio === "number" && isFinite(rec.minPrio)) ? rec.minPrio : Infinity;
  for (const g of rec.getters) {
    if (typeof g !== "function") continue;
    try {
      const v = g();
      if (typeof v === "number" && isFinite(v) && v < best) best = v;
    } catch (e) {}
  }
  if (!isFinite(best)) return fb;
  if (best < rec.minPrio) rec.minPrio = best;
  return best;
}

function promoteFlightRecord(innerKey, rec) {
  if (!rec || !rec.gate || typeof rec.gate.promote !== "function") return;
  const best = readFlightPriority(innerKey, Infinity);
  if (isFinite(best)) rec.gate.promote(innerKey, best);
}

function registerFlightCaller(innerKey, prioOrGetter, gate, ownerChildSet) {
  if (!innerKey) return;
  let rec = FLIGHT_PRIO_REGISTRY.get(innerKey);
  if (!rec) {
    rec = { minPrio: Infinity, getters: new Set(), gate: gate || null };
    FLIGHT_PRIO_REGISTRY.set(innerKey, rec);
  } else if (gate && !rec.gate) {
    rec.gate = gate;
  }
  if (typeof prioOrGetter === "function") {
    rec.getters.add(prioOrGetter);
    try {
      const curVal = prioOrGetter();
      if (typeof curVal === "number" && isFinite(curVal) && curVal < rec.minPrio) rec.minPrio = curVal;
    } catch (e) {}
  } else if (typeof prioOrGetter === "number" && isFinite(prioOrGetter) && prioOrGetter < rec.minPrio) {
    rec.minPrio = prioOrGetter;
  }
  if (ownerChildSet && typeof ownerChildSet.add === "function") ownerChildSet.add(innerKey);
  promoteFlightRecord(innerKey, rec);
}

function promoteJoinedInnerFlights(ownerChildSet) {
  if (!ownerChildSet || typeof ownerChildSet[Symbol.iterator] !== "function") return;
  for (const innerKey of ownerChildSet) promoteFlightRecord(innerKey, FLIGHT_PRIO_REGISTRY.get(innerKey));
}

function acquireCategoryFlight(flightKey, catTier) {
  const existingFlight = IN_FLIGHT.has(flightKey);
  let flightState = CATEGORY_FLIGHT_STATE.get(flightKey);
  if (flightState && existingFlight) {
    if (catTier < flightState.tier) {
      flightState.tier = catTier;
      if (typeof TMDB_GATE.promote === "function") TMDB_GATE.promote(flightState.discTag, catTier);
      if (typeof DOUBAN_GATE.promote === "function") DOUBAN_GATE.promote(flightState.warmTag, catTier * 10);
      promoteJoinedInnerFlights(flightState.childFlights);
    }
    return flightState;
  }
  flightState = { tier: catTier, childFlights: new Set(), discTag: `disc:${flightKey}`, warmTag: `warm:${flightKey}` };
  if (!existingFlight) CATEGORY_FLIGHT_STATE.set(flightKey, flightState);
  return flightState;
}

function releaseCategoryFlight(flightKey, flightState) {
  if (flightState && flightState.childFlights) flightState.childFlights.clear();
  if (CATEGORY_FLIGHT_STATE.get(flightKey) === flightState) CATEGORY_FLIGHT_STATE.delete(flightKey);
}

function dedupeFlight(key, factory) {
  if (IN_FLIGHT.has(key)) return IN_FLIGHT.get(key);
  const p = Promise.resolve().then(factory).finally(() => {
    IN_FLIGHT.delete(key);
    FLIGHT_PRIO_REGISTRY.delete(key);
  });
  IN_FLIGHT.set(key, p);
  return p;
}

function parseJsonSafe(resp) {
  if (!resp) return null;
  const raw = (resp.data !== undefined) ? resp.data : resp;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed || (trimmed[0] !== "{" && trimmed[0] !== "[")) return null;
    try { return JSON.parse(trimmed); } catch (e) { return null; }
  }
  return (raw && typeof raw === "object") ? raw : null;
}

function extractHttpStatusFromResp(resp) {
  if (!resp || typeof resp !== "object") return 0;
  if (typeof resp.statusCode === "number" && isFinite(resp.statusCode)) return resp.statusCode;
  return (typeof resp.status === "number" && isFinite(resp.status)) ? resp.status : 0;
}

function extractHttpStatusFromError(err) {
  if (!err) return 0;
  if (typeof err === "object") {
    const cands = [err.statusCode, err.status, err.response && err.response.statusCode, err.response && err.response.status];
    for (const cand of cands) {
      if (typeof cand === "number" && isFinite(cand) && cand >= 100 && cand <= 599) return cand;
    }
  }
  const msg = (typeof err === "string") ? err : (err && err.message ? String(err.message) : String(err));
  const m = msg.match(/\bHTTP\s+(\d{3})\b/i);
  if (m) {
    const code = parseInt(m[1], 10);
    if (code >= 100 && code <= 599) return code;
  }
  return 0;
}

function widgetHttpRequest(method, url, body, opts, timeoutMs) {
  const o = (opts && typeof opts === "object") ? opts : {};
  const hdrs = o.headers || {};
  const ms = (typeof timeoutMs === "number" && isFinite(timeoutMs) && timeoutMs > 0) ? timeoutMs : 5500;
  if (typeof Widget !== "undefined" && Widget.http && typeof Widget.http.request === "function") {
    const req = { url, method, headers: hdrs, timeout: Math.min(40, Math.max(3, Math.ceil(ms / 1000))), decodable: o.responseType !== "text" };
    if (o.params && typeof o.params === "object") req.params = o.params;
    if (method === "POST" && body !== undefined && body !== null) req.data = body;
    return Widget.http.request(req);
  }
  if (method === "POST") return Widget.http.post(url, body, { headers: hdrs, timeout: ms });
  const getOpts = { headers: hdrs, timeout: ms };
  if (o.params && typeof o.params === "object") getOpts.params = o.params;
  return Widget.http.get(url, getOpts);
}

function isDoubanGetBackoffActive() {
  return Date.now() < DOUBAN_GET_BACKOFF_UNTIL;
}

function raceWithDeadline(promise, deadlineTs, timeoutValue) {
  if (!deadlineTs || !isFinite(deadlineTs)) return promise;
  const rem = deadlineTs - Date.now();
  if (rem <= 0) return Promise.resolve(timeoutValue);
  if (typeof setTimeout !== "function") return promise;
  let timer = null;
  const timeoutProm = new Promise((resolve) => { timer = setTimeout(() => resolve(timeoutValue), rem); });
  return Promise.race([
    Promise.resolve(promise).finally(() => { if (timer) { clearTimeout(timer); timer = null; } }),
    timeoutProm
  ]);
}

async function doubanRequestRaw(method, url, body, headers, timeoutMs, priority, tag, reqOpts) {
  const fail = (status, rateLimited, reason, data = null) => ({ ok: false, status, data, rateLimited, reason });
  if (typeof Widget === "undefined" || !Widget.http) return fail(0, false, "unavailable");
  const hasReqApi = typeof Widget.http.request === "function";
  const skipOnGetBackoff = !!(reqOpts && reqOpts.skipOnGetBackoff);
  const methodFn = method === "GET" ? "get" : "post";
  if (!hasReqApi && typeof Widget.http[methodFn] !== "function") return fail(0, false, "unavailable");
  if ((method === "GET" || skipOnGetBackoff) && isDoubanGetBackoffActive()) return fail(429, true, "backoff");

  const deadlineTs = (reqOpts && typeof reqOpts.deadlineTs === "number" && isFinite(reqOpts.deadlineTs)) ? reqOpts.deadlineTs : 0;
  if (deadlineTs && Date.now() >= deadlineTs) return fail(0, false, "deadline");

  const ms = timeoutMs || (method === "POST" ? 3000 : 2600);
  const effectiveMs = hasReqApi ? Math.min(40, Math.max(3, Math.ceil(ms / 1000))) * 1000 : ms;
  const recordRateLimit = (status) => {
    if (method === "GET") {
      const now = Date.now();
      if (now >= DOUBAN_GET_BACKOFF_UNTIL) {
        DOUBAN_GET_LIMIT_STREAK += 1;
        DOUBAN_GET_BACKOFF_UNTIL = now + Math.min(120000, 15000 * DOUBAN_GET_LIMIT_STREAK);
      }
    }
    return fail(status, true, status === 403 ? "http_403" : "http_429");
  };
  try {
    const gateRes = await DOUBAN_GATE(async () => {
      if ((method === "GET" || skipOnGetBackoff) && isDoubanGetBackoffActive()) return fail(429, true, "backoff");
      if (deadlineTs && Date.now() >= deadlineTs) return fail(0, false, "deadline");
      try {
        const resp = await widgetHttpRequest(method, url, body, { headers: headers || (method === "POST" ? FORM_HEADERS : EXPLORE_HEADERS) }, ms);
        if (!resp) return fail(0, false, "empty");
        const status = extractHttpStatusFromResp(resp);
        if (status === 403 || status === 429) return recordRateLimit(status);
        const parsed = parseJsonSafe(resp);
        if (status === 400 || status === 404) return fail(status, false, `http_${status}`, parsed);
        if (status >= 400 || parsed === null) return fail(status, false, status >= 400 ? `http_${status}` : "parse_error");
        if (method === "GET") DOUBAN_GET_LIMIT_STREAK = 0;
        return { ok: true, status, data: parsed, rateLimited: false, reason: "ok" };
      } catch (err) {
        const errStatus = extractHttpStatusFromError(err);
        if (errStatus === 403 || errStatus === 429) return recordRateLimit(errStatus);
        if (errStatus === 400 || errStatus === 404) return fail(errStatus, false, `http_${errStatus}`);
        const msg = err && err.message ? String(err.message) : String(err || "");
        return fail(errStatus, false, /timeout|timed?\s*out|abort/i.test(msg) ? "timeout" : "error");
      }
    }, effectiveMs + 500, null, priority, tag);
    return gateRes || fail(0, false, "timeout");
  } catch (e) {
    return fail(0, false, "error");
  }
}

async function doubanGetJsonDetailed(url, headers, timeoutMs, priority, tag, opts) {
  if (isDoubanGetBackoffActive()) return { ok: false, status: 403, reason: "backoff", data: null, rateLimited: true };
  const deadlineTs = (opts && typeof opts.deadlineTs === "number" && isFinite(opts.deadlineTs)) ? opts.deadlineTs : 0;
  if (deadlineTs && Date.now() >= deadlineTs) return { ok: false, status: 0, reason: "deadline", data: null, rateLimited: false };
  const prom = doubanRequestRaw("GET", url, null, headers, timeoutMs, priority, tag, deadlineTs ? { deadlineTs } : null);
  return deadlineTs
    ? await raceWithDeadline(prom, deadlineTs, { ok: false, status: 0, reason: "deadline", data: null, rateLimited: false })
    : await prom;
}

async function doubanGetJson(url, headers, timeoutMs, priority, tag) {
  const res = await doubanRequestRaw("GET", url, null, headers, timeoutMs, priority, tag);
  return res.ok ? res.data : null;
}

const IS_TVOS = (typeof PLATFORM_TARGET !== "undefined" && PLATFORM_TARGET === "tvos");
const LOG_PREFIX = IS_TVOS ? "[jcc.private.cinema.tv]" : "[jcc.private.cinema]";
let LAST_TMDB_ERROR = { msg: "", ts: 0 };

function formatUpstreamFailMessage(prefix) {
  return (LAST_TMDB_ERROR.msg && (Date.now() - LAST_TMDB_ERROR.ts) < 15000) ? `${prefix}: ${LAST_TMDB_ERROR.msg}` : prefix;
}

async function tmdbGetSafe(path, params, timeoutMs, priority, tag) {
  const cleanPath = String(path || "").replace(/^\/+/, "");
  try {
    return await TMDB_GATE(() => Widget.tmdb.get(cleanPath, { params }), timeoutMs || 3800, null, priority, tag);
  } catch (e) {
    LAST_TMDB_ERROR = { msg: (e && e.message) ? String(e.message) : String(e || "unknown"), ts: Date.now() };
    return null;
  }
}

function pad2(n) { return String(n).padStart(2, "0"); }

function parseSafePage(val) {
  const raw = val == null ? "" : String(val).trim();
  if (!/^\d+$/.test(raw)) return 1;
  const n = parseInt(raw, 10);
  return (Number.isSafeInteger(n) && n >= 1 && n <= 500) ? n : 1;
}

function parseUpcomingPage(val) {
  const raw = val == null ? "" : String(val).trim();
  if (!/^\d+$/.test(raw)) return 1;
  const trimmed = raw.replace(/^0+/, "");
  if (!trimmed) return 1;
  if (trimmed.length > 3) return 501;
  const n = parseInt(trimmed, 10);
  return n > 500 ? 501 : n;
}

function parseSafeMinVotes(val, defaultVal) {
  if (val == null) return defaultVal;
  const raw = String(val).trim();
  if (!raw || !/^\d+(?:\.\d+)?$/.test(raw)) return defaultVal;
  const n = Number(raw);
  return (isFinite(n) && n >= 0) ? Math.ceil(n) : defaultVal;
}

function parseSafeEnum(val, allowed, fallback) {
  return (typeof val === "string" && Array.isArray(allowed) && allowed.indexOf(val) !== -1) ? val : fallback;
}

function parseSafeRegion(val, allowed) { return parseSafeEnum(val, allowed, "all"); }

function isValidISODate(val) {
  if (typeof val !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const y = parseInt(val.slice(0, 4), 10), m = parseInt(val.slice(5, 7), 10), d = parseInt(val.slice(8, 10), 10);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && (dt.getUTCMonth() + 1) === m && dt.getUTCDate() === d;
}

function normalizeValidISODate(val) {
  if (typeof val !== "string") return "";
  const iso = val.slice(0, 10);
  return isValidISODate(iso) ? iso : "";
}

const UPCOMING_CN_REGIONS = new Set(["CN", "HK", "TW", "MO"]);

function normalizeCountryCodes(list) {
  if (!Array.isArray(list) || !list.length) return [];
  const out = [], seen = new Set();
  for (let i = 0; i < list.length; i++) {
    if (typeof list[i] !== "string") continue;
    const code = list[i].trim().toUpperCase();
    if (code && !seen.has(code)) { seen.add(code); out.push(code); }
  }
  return out;
}

function classifyUpcomingDramaRegion(rawItem, detailInfo, overrideDiscOrigins) {
  const detOrigin = normalizeCountryCodes(detailInfo && detailInfo.originCountries);
  const detProd = normalizeCountryCodes(detailInfo && detailInfo.productionCountries);
  const rawOrigin = Array.isArray(overrideDiscOrigins)
    ? normalizeCountryCodes(overrideDiscOrigins)
    : normalizeCountryCodes(rawItem && rawItem.origin_country);
  const codes = detOrigin.length > 0 ? detOrigin : (detProd.length > 0 ? detProd : rawOrigin);
  if (!codes.length) return "unknown";
  return codes.some((c) => UPCOMING_CN_REGIONS.has(c)) ? "cn" : "overseas";
}

function safeRatingNum(val) { return (typeof val === "number" && isFinite(val) && val > 0 && val <= 10) ? val : 0; }

function beijingDateShifted(daysOffset) {
  const d = new Date(Date.now() + 8 * 3600 * 1000 + (daysOffset || 0) * 86400 * 1000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function todayISO() { return beijingDateShifted(0); }
function yesterdayISO() { return beijingDateShifted(-1); }
function tomorrowISO() { return beijingDateShifted(1); }

function shiftDateISO(isoDate, daysOffset) {
  if (!isValidISODate(isoDate)) return beijingDateShifted(daysOffset || 0);
  const d = new Date(Date.parse(`${isoDate}T00:00:00Z`) + (daysOffset || 0) * 86400 * 1000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function monthsAgoISO(months) {
  const nowBj = new Date(Date.now() + 8 * 3600 * 1000);
  const totalMonths = nowBj.getUTCFullYear() * 12 + nowBj.getUTCMonth() - months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return `${targetYear}-${pad2(targetMonth + 1)}-${pad2(Math.min(nowBj.getUTCDate(), lastDay))}`;
}

function daysBetweenISO(olderISO, newerISO) {
  if (!olderISO || !newerISO) return 9999;
  const a = Date.parse(`${olderISO}T00:00:00Z`), b = Date.parse(`${newerISO}T00:00:00Z`);
  return (isNaN(a) || isNaN(b)) ? 9999 : Math.round((b - a) / 86400000);
}

function isFreshSeries(firstAirDate, today) {
  if (!isValidISODate(firstAirDate) || !isValidISODate(today) || firstAirDate > today) return false;
  const ageDays = daysBetweenISO(firstAirDate, today);
  return ageDays >= 0 && ageDays <= 180;
}

function computeWindowTier(mediaType, fromPrimaryTrack, rawDate, det, windowStart, today) {
  if (mediaType === "movie") return (isValidISODate(rawDate) && rawDate >= windowStart && rawDate <= today) ? 0 : 1;
  if (det && isValidISODate(det.airDate)) return (det.airDate >= windowStart && det.airDate <= today) ? 0 : 1;
  if (fromPrimaryTrack) return 0;
  return (isValidISODate(rawDate) && rawDate >= windowStart && rawDate <= today) ? 0 : 1;
}

function formatGenres(ids) {
  if (!Array.isArray(ids) || !ids.length) return "";
  const out = [];
  for (let i = 0; i < ids.length && out.length < 2; i++) {
    const name = Object.prototype.hasOwnProperty.call(GENRE_MAP, ids[i]) ? GENRE_MAP[ids[i]] : "";
    if (name && out.indexOf(name) === -1) out.push(name);
  }
  return out.join("/");
}
