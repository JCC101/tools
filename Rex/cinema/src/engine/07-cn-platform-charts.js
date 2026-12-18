// ==============================================================================
// Route A: 国内五大流媒体平台热榜（直连零 Cookie 热榜 API + TMDB with_networks 自动兜底）
// ==============================================================================
const PLATFORM_HTTP_TIMEOUT_MS = 5500;
const YOUKU_PROMO_NOISE_RE = /(?:热度榜|排行榜|正在热播|猜你在追|为你推荐|广告推荐|^广告$|限时免费|限免专区|VIP(?:会员|专享|限免|限时免费|抢先看)|开通(?:VIP|会员)|优酷会员|会员抢先看|(?:^|[\s·:：])会员专享|独播首播|新上线|付费超前点播|超前点播|限时特惠|首月特惠|连续包月|客户端下载|立即下载|扫码下载|优酷下载|传奇游戏|小游戏|游戏中心|游戏下载|页游|手游|(?:宠爱|悬疑|港|白夜|生花|优酷|合家欢|都市|喜剧|独播)剧场$)/i;
const YOUKU_SKIP_COMP_RE = /(?:即将上线|新片·即将|预告|片花|猜你在追|每日更新|广告)/;
const STATIC_CHART_PLATFORMS = new Set(["iqiyi", "youku", "bilibili"]);
const PLATFORM_TMDB_USED_PAGES = new Map();
const CN_PLATFORM_FLIGHT_STATE = new Map();

async function platformRequestRaw(method, url, body, opts, timeoutMs, priority, tag) {
  if (typeof Widget === "undefined" || !Widget.http) return null;
  const hasReqApi = typeof Widget.http.request === "function";
  if (!hasReqApi && typeof Widget.http[method === "POST" ? "post" : "get"] !== "function") return null;
  const ms = (typeof timeoutMs === "number" && isFinite(timeoutMs) && timeoutMs > 0) ? timeoutMs : PLATFORM_HTTP_TIMEOUT_MS;
  const execCapMs = hasReqApi ? (Math.min(40, Math.max(3, Math.ceil(ms / 1000))) * 1000 + 300) : ms;
  const prio = (typeof priority === "number" && isFinite(priority)) ? priority : 50;
  const effectiveTag = tag || (opts && opts._semTag) || null;
  const reqOpts = { headers: (opts && opts.headers) ? opts.headers : { "User-Agent": PC_UA }, responseType: opts && opts.responseType };
  if (method === "GET" && opts && opts.params && typeof opts.params === "object") reqOpts.params = opts.params;
  try {
    const resp = await CN_PLATFORM_SEM(() => widgetHttpRequest(method, url, body, reqOpts, ms), execCapMs, null, prio, effectiveTag);
    if (!resp) return null;
    const status = extractHttpStatusFromResp(resp);
    if (status >= 400 || status < 0) return null;
    if (opts && opts.responseType === "text") {
      const raw = (resp.data !== undefined) ? resp.data : resp;
      return (typeof raw === "string" && raw.trim()) ? raw : null;
    }
    return parseJsonSafe(resp);
  } catch (e) { return null; }
}

function platformHttpGet(url, opts, timeoutMs, priority, tag) {
  return platformRequestRaw("GET", url, null, opts, timeoutMs, priority, tag);
}
function platformHttpPost(url, body, opts, timeoutMs, priority, tag) {
  return platformRequestRaw("POST", url, body, opts, timeoutMs, priority, tag);
}

function buildPlatformEntryDedupKey(hint, title) {
  if (hint === "movie") return `movie:${normalizeStrict(title) || title}`;
  const pNums = extractTitlePartNums(title);
  return `${hint}:${normalizeBase(title) || title}${pNums.length ? `:pt_${pNums.join("_")}` : ""}`;
}

function finalizeChartEntries(rawList) {
  const out = [], seen = new Set();
  for (const entry of rawList || []) {
    const title = safeTrimString(entry && entry.title);
    if (!title) continue;
    const hint = entry.mediaTypeHint === "movie" ? "movie" : "tv", key = buildPlatformEntryDedupKey(hint, title);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      title,
      year: safeTrimString(entry.year),
      mediaTypeHint: hint,
      isAnime: !!entry.isAnime,
      isVariety: !!entry.isVariety,
      rankIdx: out.length
    });
  }
  return out;
}

function interleavePlatformBuckets(buckets, maxTotal = 20) {
  const cleanBuckets = [];
  for (const b of buckets || []) {
    const arr = (b && Array.isArray(b.items)) ? b.items : [], q = (b && b.quota > 0) ? b.quota : 0;
    if (arr.length > 0 && q > 0) cleanBuckets.push({ items: arr, quota: q, idx: 0, taken: 0 });
  }
  const out = [], seenKeys = new Set();
  const pushUnique = (entry) => {
    const title = safeTrimString(entry && entry.title);
    if (!title) return false;
    const key = buildPlatformEntryDedupKey(entry.mediaTypeHint || "tv", title);
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    out.push(entry);
    return true;
  };
  while (out.length < maxTotal) {
    let bestBucket = null, bestRatio = Infinity;
    for (const b of cleanBuckets) if (b.taken < b.quota && b.idx < b.items.length) {
      const ratio = b.taken / b.quota;
      if (ratio < bestRatio) {
        bestRatio = ratio;
        bestBucket = b;
      }
    }
    if (!bestBucket) break;
    if (pushUnique(bestBucket.items[bestBucket.idx++])) bestBucket.taken++;
  }
  while (out.length < maxTotal) {
    let added = false;
    for (const b of cleanBuckets) {
      if (out.length >= maxTotal) break;
      if (b.idx < b.items.length) {
        added = true;
        pushUnique(b.items[b.idx++]);
      }
    }
    if (!added) break;
  }
  return out.map((e, idx) => ({
    title: e.title,
    year: e.year || "",
    mediaTypeHint: e.mediaTypeHint === "movie" ? "movie" : "tv",
    isAnime: !!e.isAnime,
    isVariety: !!e.isVariety,
    rankIdx: idx
  }));
}

function interleaveAllStaticBuckets(bucketSpecs) {
  let totalCap = 0, weightSum = 0;
  for (const b of bucketSpecs || []) {
    if (b && Array.isArray(b.items)) {
      totalCap += b.items.length;
      weightSum += (b.weight || 0);
    }
  }
  if (!totalCap || !weightSum) return [];
  const scale = Math.max(1, Math.ceil(totalCap / weightSum));
  return interleavePlatformBuckets(bucketSpecs.map((b) => ({ items: b.items, quota: (b.weight || 0) * scale })), totalCap);
}

async function fetchTencentChannel(cid, mediaTypeHint, isAnime, isVariety, page, prio, semTag) {
  const url = "https://pbaccess.video.qq.com/trpc.universal_backend_service.page_server_rpc.PageServer/GetPageData?video_appid=1000005&vplatform=2";
  const pageParams = {
    page_id: "channel_list_second_page",
    page_type: "operation",
    channel_id: cid,
    filter_params: "itype=-1&iarea=-1&iyear=-1&sort=75",
    page: String(Math.max(0, page - 1))
  };
  const payload = {
    page_context: {},
    page_params: pageParams,
    page_bypass_params: { params: { ...pageParams }, scene: "operation", abtest_bypass_id: "" }
  };
  const json = await platformHttpPost(
    url,
    JSON.stringify(payload),
    { headers: { "Content-Type": "application/json", Referer: "https://v.qq.com/", Origin: "https://v.qq.com", "User-Agent": PC_UA } },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  if (!json || typeof json !== "object" || (json.ret !== 0 && json.ret !== "0")) return { ok: false, complete: false, items: [] };
  const modules = (json.data && json.data.module_list_datas !== undefined) ? json.data.module_list_datas : json.module_list_datas;
  if (!Array.isArray(modules)) return { ok: false, complete: false, items: [] };
  const items = [];
  for (const mod of modules) for (const md of ((mod && Array.isArray(mod.module_datas)) ? mod.module_datas : [])) {
    for (const item of ((md && md.item_data_lists && Array.isArray(md.item_data_lists.item_datas)) ? md.item_data_lists.item_datas : [])) {
      const ip = item && item.item_params, title = safeTrimString(ip && ip.title), itemCid = safeTrimString(ip && ip.cid);
      if (title && itemCid) items.push({ title, year: extractYear4(ip.year) || extractYear4(ip.publish_date), mediaTypeHint, isAnime, isVariety });
    }
  }
  return { ok: true, complete: true, items: finalizeChartEntries(items) };
}

async function fetchTencentChart(mediaType, page, prio, semTag) {
  if (mediaType === "all") {
    const [tvR, anR, vaR, mvR] = await Promise.all([
      fetchTencentChannel("100113", "tv", false, false, page, prio, semTag), fetchTencentChannel("100119", "tv", true, false, page, prio, semTag),
      fetchTencentChannel("100109", "tv", false, true, page, prio, semTag), fetchTencentChannel("100173", "movie", false, false, page, prio, semTag)
    ]);
    return {
      ok: tvR.ok || anR.ok || vaR.ok || mvR.ok, complete: !!(tvR.ok && anR.ok && vaR.ok && mvR.ok),
      items: interleavePlatformBuckets([
        { items: tvR.items, quota: 8 },
        { items: anR.items, quota: 4 },
        { items: vaR.items, quota: 3 },
        { items: mvR.items, quota: 5 }
      ], 20)
    };
  }
  const [cid, hint, isA, isV] = ({
    tv: ["100113", "tv", false, false],
    movie: ["100173", "movie", false, false],
    anime: ["100119", "tv", true, false],
    variety: ["100109", "tv", false, true]
  })[mediaType] || ["100113", "tv", false, false];
  const res = await fetchTencentChannel(cid, hint, isA, isV, page, prio, semTag);
  return { ok: res.ok, complete: res.ok, items: res.items.slice(0, 24) };
}

async function fetchIqiyiChart(mediaType, prio, semTag) {
  const json = await platformHttpGet(
    "https://mesh.if.iqiyi.com/portal/pcw/rankList/comSecRankList",
    {
      params: { category_id: ({ all: "-1", tv: "2", movie: "1", anime: "4", variety: "6" })[mediaType] || "-1" },
      headers: { Referer: "https://www.iqiyi.com/", "User-Agent": PC_UA }
    },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  if (!json || typeof json !== "object" || (json.code !== 0 && json.code !== "0" && json.code !== "A00000")) return { ok: false, complete: false, items: [] };
  const contents = json.data && Array.isArray(json.data.items) && json.data.items[0] && Array.isArray(json.data.items[0].contents) ? json.data.items[0].contents : null;
  if (!contents) return { ok: false, complete: false, items: [] };
  const rawItems = [];
  for (const it of contents) {
    if (!it) continue;
    const title = safeTrimString(it.title);
    if (!title) continue;
    const tagsText = Array.isArray(it.tags) ? it.tags.map(safeTrimString).filter(Boolean).join(" ") : safeTrimString(it.tags);
    const channelId = Number(it.channelId || it.channel_id || 0);
    rawItems.push({
      title, year: extractYear4(tagsText) || extractYear4(it.year),
      mediaTypeHint: (mediaType === "movie" || channelId === 1 || /电影/.test(tagsText)) ? "movie" : "tv",
      isAnime: mediaType === "anime" || channelId === 4, isVariety: mediaType === "variety" || channelId === 6
    });
  }
  return { ok: true, complete: true, items: finalizeChartEntries(rawItems) };
}

function sanitizeJsonUndefined(str) {
  if (typeof str !== "string" || !str) return str;
  const out = [];
  let inString = false, escaped = false;
  for (let i = 0; i < str.length; ) {
    const ch = str[i];
    if (inString) {
      out.push(ch);
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === "\"") inString = false;
      i++;
      continue;
    }
    if (ch === "\"") {
      inString = true;
      out.push(ch);
      i++;
      continue;
    }
    if (ch === ":") {
      let j = i + 1;
      while (j < str.length && /\s/.test(str[j])) j++;
      if (str.slice(j, j + 9) === "undefined" && (j + 9 === str.length || /[,}\]\s]/.test(str[j + 9]))) {
        out.push(":null");
        i = j + 9;
        continue;
      }
    }
    out.push(ch);
    i++;
  }
  return out.join("");
}

function parseYoukuInitialData(html) {
  if (typeof html !== "string" || !html) return null;
  const markerIdx = html.indexOf("window.__INITIAL_DATA__");
  if (markerIdx === -1) return null;
  const eqIdx = html.indexOf("=", markerIdx + 23);
  if (eqIdx === -1) return null;
  const rest = html.slice(eqIdx + 1), closeMatch = /<\/script\b/i.exec(rest);
  if (!closeMatch) return null;
  const jsonStr = sanitizeJsonUndefined(rest.slice(0, closeMatch.index).trim().replace(/;\s*$/, "").trim());
  if (!jsonStr) return null;
  try {
    const d = JSON.parse(jsonStr);
    return (d && typeof d === "object" && Array.isArray(d.moduleList)) ? d : null;
  }
  catch (e) { return null; }
}

async function fetchYoukuChannel(path, mediaTypeHint, isAnime, isVariety, prio, semTag) {
  const html = await platformHttpGet(
    "https://www.youku.com/ku/" + path,
    { headers: { Referer: "https://www.youku.com/", "User-Agent": PC_UA }, responseType: "text" },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  const data = parseYoukuInitialData(html);
  if (!data) return { ok: false, complete: false, items: [] };
  const expectedCat = ({ webtv: "电视剧", webmovie: "电影", webcomic: "动漫", webvariety: "综艺" })[path] || "";
  const rawItems = [];
  for (const mod of data.moduleList) for (const comp of ((mod && Array.isArray(mod.components)) ? mod.components : [])) {
    if (!comp || (safeTrimString(comp.title) && YOUKU_SKIP_COMP_RE.test(safeTrimString(comp.title)))) continue;
    for (const item of (Array.isArray(comp.itemList) ? comp.itemList : (Array.isArray(comp.data) ? comp.data : []))) {
      if (!item || !item.action || item.action.type !== "JUMP_TO_SHOW") continue;
      const cat = safeTrimString(item.action.extra && item.action.extra.category), title = safeTrimString(item.title);
      if ((cat && expectedCat && cat !== expectedCat) || !title || !/[\u4e00-\u9fffA-Za-z0-9]/.test(title) || YOUKU_PROMO_NOISE_RE.test(title)) continue;
      rawItems.push({ title, year: "", mediaTypeHint, isAnime, isVariety });
    }
  }
  return { ok: true, complete: true, items: finalizeChartEntries(rawItems) };
}

async function fetchYoukuChart(mediaType, prio, semTag) {
  if (mediaType === "all") {
    const [tvR, mvR] = await Promise.all([fetchYoukuChannel("webtv", "tv", false, false, prio, semTag), fetchYoukuChannel("webmovie", "movie", false, false, prio, semTag)]);
    return {
      ok: tvR.ok || mvR.ok,
      complete: !!(tvR.ok && mvR.ok),
      items: interleaveAllStaticBuckets([{ items: tvR.items, weight: 12 }, { items: mvR.items, weight: 8 }])
    };
  }
  const [path, hint, isA, isV] = ({
    tv: ["webtv", "tv", false, false],
    movie: ["webmovie", "movie", false, false],
    anime: ["webcomic", "tv", true, false],
    variety: ["webvariety", "tv", false, true]
  })[mediaType] || ["webtv", "tv", false, false];
  const res = await fetchYoukuChannel(path, hint, isA, isV, prio, semTag);
  return { ok: res.ok, complete: res.ok, items: res.items };
}

async function fetchMgtvChannel(cid, mediaTypeHint, isAnime, isVariety, page, prio, semTag) {
  const json = await platformHttpGet("https://pianku.api.mgtv.com/rider/list/pcweb/v3", {
    params: {
      allowedRC: "1",
      platform: "pcweb",
      channelId: cid,
      pn: String(page),
      pc: "20",
      hudong: "1",
      _support: "10000000",
      kind: "a1",
      area: "a1",
      year: "all",
      chargeInfo: "a1",
      sort: "c2"
    },
    headers: { Referer: "https://www.mgtv.com/", "User-Agent": PC_UA }
  }, PLATFORM_HTTP_TIMEOUT_MS, prio, semTag);
  if (!json || typeof json !== "object" || (json.code !== 200 && json.code !== "200") || !json.data || !Array.isArray(json.data.hitDocs)) return { ok: false, complete: false, items: [] };
  const rawItems = [];
  for (const doc of json.data.hitDocs) if (doc && safeTrimString(doc.title)) rawItems.push({
    title: safeTrimString(doc.title),
    year: extractYear4(doc.year),
    mediaTypeHint,
    isAnime,
    isVariety
  });
  return { ok: true, complete: true, items: finalizeChartEntries(rawItems) };
}

async function fetchMgtvChart(mediaType, page, prio, semTag) {
  if (mediaType === "all") {
    const [varR, tvR, mvR] = await Promise.all([
      fetchMgtvChannel("1", "tv", false, true, page, prio, semTag), fetchMgtvChannel("2", "tv", false, false, page, prio, semTag), fetchMgtvChannel("3", "movie", false, false, page, prio, semTag)
    ]);
    return {
      ok: varR.ok || tvR.ok || mvR.ok, complete: !!(varR.ok && tvR.ok && mvR.ok),
      items: interleavePlatformBuckets([{ items: varR.items, quota: 8 }, { items: tvR.items, quota: 8 }, { items: mvR.items, quota: 4 }], 20)
    };
  }
  const [cid, hint, isA, isV] = ({
    tv: ["2", "tv", false, false],
    movie: ["3", "movie", false, false],
    variety: ["1", "tv", false, true],
    anime: ["50", "tv", true, false]
  })[mediaType] || ["2", "tv", false, false];
  const res = await fetchMgtvChannel(cid, hint, isA, isV, page, prio, semTag);
  return { ok: res.ok, complete: res.ok, items: res.items.slice(0, 24) };
}

async function fetchBilibiliChannel(seasonType, mediaTypeHint, isAnime, isVariety, prio, semTag) {
  const json = await platformHttpGet(
    "https://api.bilibili.com/pgc/web/rank/list",
    { params: { day: "3", season_type: String(seasonType) }, headers: { Referer: "https://www.bilibili.com/", "User-Agent": PC_UA } },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  if (!json || typeof json !== "object" || (json.code !== 0 && json.code !== "0")) return { ok: false, complete: false, items: [] };
  const list = (json.result && json.result.list !== undefined) ? json.result.list : (json.data && json.data.list);
  if (!Array.isArray(list)) return { ok: false, complete: false, items: [] };
  const rawItems = [];
  for (const it of list) if (it && safeTrimString(it.title)) rawItems.push({
    title: safeTrimString(it.title),
    year: extractYear4(it.year) || extractYear4(it.publish_time),
    mediaTypeHint,
    isAnime,
    isVariety
  });
  return { ok: true, complete: true, items: finalizeChartEntries(rawItems) };
}

async function fetchBilibiliChart(mediaType, prio, semTag) {
  if (mediaType === "variety") return { ok: true, complete: true, items: [] };
  if (mediaType === "anime") {
    const [b1, b4] = await Promise.all([fetchBilibiliChannel("1", "tv", true, false, prio, semTag), fetchBilibiliChannel("4", "tv", true, false, prio, semTag)]);
    return {
      ok: b1.ok || b4.ok,
      complete: !!(b1.ok && b4.ok),
      items: interleaveAllStaticBuckets([{ items: b1.items, weight: 10 }, { items: b4.items, weight: 10 }])
    };
  }
  if (mediaType === "all") {
    const [b1, b4, b5, b2] = await Promise.all([
      fetchBilibiliChannel("1", "tv", true, false, prio, semTag), fetchBilibiliChannel("4", "tv", true, false, prio, semTag),
      fetchBilibiliChannel("5", "tv", false, false, prio, semTag), fetchBilibiliChannel("2", "movie", false, false, prio, semTag)
    ]);
    return {
      ok: b1.ok || b4.ok || b5.ok || b2.ok, complete: !!(b1.ok && b4.ok && b5.ok && b2.ok),
      items: interleaveAllStaticBuckets([
        { items: b1.items, weight: 7 },
        { items: b4.items, weight: 5 },
        { items: b5.items, weight: 4 },
        { items: b2.items, weight: 4 }
      ])
    };
  }
  const [stype, hint, isA, isV] = ({ tv: ["5", "tv", false, false], movie: ["2", "movie", false, false] })[mediaType] || ["5", "tv", false, false];
  const res = await fetchBilibiliChannel(stype, hint, isA, isV, prio, semTag);
  return { ok: res.ok, complete: res.ok, items: res.items };
}

const BILI_TIMELINE_PROMO_RE = /(?:预告|先导|特番|特别篇|番外|总集篇|花絮|幕后|(?:^|[^A-Za-z])(?:PV|CM|OVA|OAD|SP)(?=$|[^A-Za-z]))/i;
const BILI_DUB_LANG_WITH_DUB_RE = /^(?:(?:简体中文|簡體中文|繁体中文|繁體中文|中文|简中|繁中|台湾|台灣|普通话|普通話|粤语|粵語|国语|國語|台语|台語|国粤|國粵|双语|雙語|中|粤|粵|国|國|台)\s*(?:配音|配)|配音)版?$/i;
const BILI_DUB_LANG_ONLY_RE = /^(?:(?:简体中文|簡體中文|繁体中文|繁體中文|中文|简中|繁中|台湾|台灣)版|(?:粤语|粵語|国语|國語|普通话|普通話|台语|台語)版?)$/i;
const BILI_DUB_TAIL_RE = /(?:(?:^|[\s·:：\-—])(?:(?:简体中文|簡體中文|繁体中文|繁體中文|中文|简中|繁中|台湾|台灣|普通话|普通話|粤语|粵語|国语|國語|台语|台語|国粤|國粵|双语|雙語|中|粤|粵|国|國|台)\s*(?:配音|配)|配音)版?|(?:中配|中文配音|粤配|粤语配音|粵配|粵語配音|国配|国语配音|國配|國語配音|普通话配音|普通話配音|台配)版?|(?:粤语|粵語|国语|國語|普通话|普通話|台语|台語)版?|(?:简体中文|簡體中文|繁体中文|繁體中文|中文|简中|繁中|台湾|台灣|国粤|國粵|双语|雙語|配音)版)$/i;
const BILI_DUB_BRACKET_RE = /\(([^()]+)\)|（([^（）]+)）|\[([^\[\]]+)\]|【([^【】]+)】/g;

function isBilibiliDubTitle(title) {
  const s = safeTrimString(title);
  if (!s) return false;
  BILI_DUB_BRACKET_RE.lastIndex = 0;
  let m;
  while ((m = BILI_DUB_BRACKET_RE.exec(s)) !== null) {
    const inner = safeTrimString(m[1] || m[2] || m[3] || m[4]);
    if (inner && (BILI_DUB_LANG_WITH_DUB_RE.test(inner) || BILI_DUB_LANG_ONLY_RE.test(inner))) {
      return true;
    }
  }
  return BILI_DUB_TAIL_RE.test(s);
}

function isBilibiliFirstEpisodeIndex(pubIndex) {
  const s = safeTrimString(pubIndex);
  if (!s || BILI_TIMELINE_PROMO_RE.test(s)) return false;
  return /^(?:第\s*0*1(?:\s*[话話集期](?:\s*[~～\-—]\s*第?\s*0*(?:[2-9]|[1-9]\d+)\s*[话話集期])?|\s*[~～\-—]\s*第?\s*0*(?:[2-9]|[1-9]\d+)\s*[话話集期])|(?:全|共)\s*0*[1-9]\d*\s*[话話集期]|EP\.?\s*0*1(?:\s*[~～\-—]\s*(?:EP\.?)?\s*0*(?:[2-9]|[1-9]\d+))?|0*1(?:\s*[~～\-—]\s*0*(?:[2-9]|[1-9]\d+))?)$/i.test(s);
}

function beijingDateFromUnixSec(sec) {
  const n = typeof sec === "number" ? sec : Number(sec);
  if (!isFinite(n) || n <= 0) return "";
  const d = new Date((n + 8 * 3600) * 1000);
  const iso = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  return isValidISODate(iso) ? iso : "";
}

async function fetchBilibiliTimelineType(typeNum, prio, semTag) {
  const json = await platformHttpGet(
    "https://api.bilibili.com/pgc/web/timeline",
    { params: { types: String(typeNum), before: "6", after: "6" }, headers: { Referer: "https://www.bilibili.com/", "User-Agent": MOBILE_UA } },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  if (!json || typeof json !== "object" || (json.code !== 0 && json.code !== "0") || !Array.isArray(json.result)) return { ok: false, items: [] };
  const items = [];
  for (const day of json.result) {
    if (!day || !Array.isArray(day.episodes)) continue;
    for (const ep of day.episodes) {
      if (!ep || ep.delay === true || Number(ep.delay) === 1 || String(ep.delay || "").trim().toLowerCase() === "true") continue;
      const rawTitle = safeTrimString(ep.title);
      if (!rawTitle || hasTrailingExtraMarker(rawTitle) || BILI_TIMELINE_PROMO_RE.test(rawTitle) || isBilibiliDubTitle(rawTitle)) continue;
      if (!isBilibiliFirstEpisodeIndex(ep.pub_index)) continue;
      const date = beijingDateFromUnixSec(ep.pub_ts);
      if (!date) continue;
      const cleanTitle = cleanPlatformTitle(rawTitle, "tv");
      if (!cleanTitle) continue;
      items.push({ title: rawTitle, cleanTitle, date, seasonId: ep.season_id || 0 });
    }
  }
  return { ok: true, items };
}

async function fetchBilibiliPremiereTimeline(today, prioOrGetter, childFlights) {
  const cacheKey = `bili_tl:v1:${today}`, cached = cacheGet(BILIBILI_TIMELINE_CACHE, cacheKey);
  if (cached.hit && cached.value && Array.isArray(cached.value.items)) {
    return {
      ok: !!cached.value.ok,
      complete: !!cached.value.complete,
      items: cached.value.items.slice(),
      expiresAt: cached.value.expiresAt || 0
    };
  }
  const flightKey = `f_${cacheKey}`;
  registerFlightCaller(flightKey, prioOrGetter, CN_PLATFORM_SEM, childFlights);
  return dedupeFlight(flightKey, async () => {
    const recheck = cacheGet(BILIBILI_TIMELINE_CACHE, cacheKey);
    if (recheck.hit && recheck.value && Array.isArray(recheck.value.items)) {
      return {
        ok: !!recheck.value.ok,
        complete: !!recheck.value.complete,
        items: recheck.value.items.slice(),
        expiresAt: recheck.value.expiresAt || 0
      };
    }
    const prio = () => readFlightPriority(flightKey, 50);
    const [r1, r4] = await Promise.all([
      fetchBilibiliTimelineType("1", prio(), flightKey),
      fetchBilibiliTimelineType("4", prio(), flightKey)
    ]);
    const ok = r1.ok || r4.ok, complete = !!(r1.ok && r4.ok), items = r1.items.concat(r4.items);
    const ttl = complete ? CATEGORY_TTL_MS : DEGRADED_CATEGORY_TTL_MS, expiresAt = Date.now() + ttl;
    cacheSet(BILIBILI_TIMELINE_CACHE, cacheKey, { ok, complete, items, expiresAt }, ttl);
    return { ok, complete, items: items.slice(), expiresAt };
  });
}

const PLATFORM_CHART_FETCHERS = {
  tencent: fetchTencentChart,
  iqiyi: fetchIqiyiChart,
  youku: fetchYoukuChart,
  mgtv: fetchMgtvChart,
  bilibili: fetchBilibiliChart
};

async function fetchLivePlatformChart(platform, mediaType, page, prioOrGetter, tagOrOpts) {
  if (platform === "bilibili" && mediaType === "variety") return { ok: true, complete: true, items: [] };
  const fetcher = PLATFORM_CHART_FETCHERS[platform];
  if (typeof fetcher !== "function") return { ok: false, complete: false, items: [] };
  const childSet = (tagOrOpts instanceof Set) ? tagOrOpts : ((tagOrOpts && typeof tagOrOpts === "object" && tagOrOpts.childFlights instanceof Set) ? tagOrOpts.childFlights : null);
  const semTag = (typeof tagOrOpts === "string") ? tagOrOpts : ((tagOrOpts && typeof tagOrOpts === "object" && typeof tagOrOpts.tag === "string") ? tagOrOpts.tag : null);

  if (STATIC_CHART_PLATFORMS.has(platform)) {
    const fullCacheKey = `pchartfull:${platform}:${mediaType}`, start = (page - 1) * 20;
    const sliceRes = (ok, complete, fullItems) => ({
      ok, complete, fullCount: fullItems.length,
      items: fullItems.slice(start, start + 20).map((e, i) => ({ ...e, rankIdx: i })),
      priorEntries: start > 0 ? fullItems.slice(0, start).map((e) => ({ ...e })) : []
    });
    const cached = cacheGet(PLATFORM_CHART_CACHE, fullCacheKey);
    if (cached.hit && Array.isArray(cached.value)) return sliceRes(true, true, cached.value);
    const innerKey = `pf:${fullCacheKey}`;
    registerFlightCaller(innerKey, prioOrGetter, CN_PLATFORM_SEM, childSet);
    const fl = await dedupeFlight(innerKey, async () => {
      const recheck = cacheGet(PLATFORM_CHART_CACHE, fullCacheKey);
      if (recheck.hit && Array.isArray(recheck.value)) return { ok: true, complete: true, fullItems: recheck.value };
      let r;
      try { r = await fetcher(mediaType, readFlightPriority(innerKey, 50), innerKey); } catch (e) { return { ok: false, complete: false, fullItems: [] }; }
      const ok = !!(r && r.ok), complete = !!(r && r.ok && r.complete !== false), fullItems = (r && Array.isArray(r.items)) ? r.items : [];
      if (ok && complete && fullItems.length > 0) cacheSet(PLATFORM_CHART_CACHE, fullCacheKey, fullItems, CATEGORY_TTL_MS);
      return { ok, complete, fullItems };
    });
    return sliceRes(!!(fl && fl.ok), !!(fl && fl.complete), (fl && Array.isArray(fl.fullItems)) ? fl.fullItems : []);
  }

  const cacheKey = `pchart:${platform}:${mediaType}:p${page}`, cached = cacheGet(PLATFORM_CHART_CACHE, cacheKey);
  if (cached.hit && Array.isArray(cached.value)) return { ok: true, complete: true, items: cached.value };
  let res;
  try { res = await fetcher(mediaType, page, typeof prioOrGetter === "function" ? prioOrGetter() : prioOrGetter, semTag); } catch (e) { return { ok: false, complete: false, items: [] }; }
  const ok = !!(res && res.ok), complete = !!(res && res.ok && res.complete !== false), items = (res && Array.isArray(res.items)) ? res.items : [];
  if (ok && complete && items.length > 0) cacheSet(PLATFORM_CHART_CACHE, cacheKey, items, CATEGORY_TTL_MS);
  return { ok, complete, items };
}

function scorePlatformTmdbCandidate(entry, cleanTitle, targetType, cand) {
  if (!cand || !cand.id || !(cand.poster_path || cand.backdrop_path)) return 0;
  const gidSet = new Set(Array.isArray(cand.genre_ids) ? cand.genre_ids.map(Number) : []);
  if (entry.isVariety) { if (!gidSet.has(10764) && !gidSet.has(10767)) return 0; }
  else if (entry.isAnime) { if (!gidSet.has(16)) return 0; }
  else if (targetType === "tv" && (gidSet.has(16) || gidSet.has(10764) || gidSet.has(10767))) return 0;

  const entryYear = entry.year ? parseInt(String(entry.year), 10) : NaN;
  const candDate = normalizeValidISODate(targetType === "movie" ? cand.release_date : cand.first_air_date);
  const candYear = candDate ? parseInt(candDate.slice(0, 4), 10) : NaN;
  if (!isNaN(entryYear) && !isNaN(candYear)) {
    if (targetType === "movie") { if (Math.abs(candYear - entryYear) > 2) return 0; }
    else { if (candYear > entryYear + 1 || (!entry.isAnime && !entry.isVariety && (entryYear - candYear) > 15)) return 0; }
  }

  const baseEval = evalBaseTmdbCandidateMatch(
    [entry.title],
    entry.title,
    cleanTitle,
    targetType,
    cand,
    { entryYear, candYear, checkRawCleanSequel: false, checkRawCleanSpinoff: false }
  );
  if (!baseEval.ok) return 0;

  let score = baseEval.matchTier * 100;
  if (!isNaN(entryYear) && !isNaN(candYear)) {
    const yd = Math.abs(entryYear - candYear);
    score += yd === 0 ? 25 : (yd <= 1 ? 18 : (yd <= 3 ? 10 : 2));
  } else if (!isNaN(candYear)) score += 5;
  return score + Math.min(15, Math.log10((cand.popularity || 0) + 1) * 5) + (cand.vote_count > 0 ? 2 : 0);
}

async function resolvePlatformEntryTracked(entry, priorityOrGetter, tagOrOpts) {
  const entryTitle = safeTrimString(entry && entry.title);
  if (!entryTitle) return { match: null, failed: false };
  const targetType = entry.mediaTypeHint === "movie" ? "movie" : "tv", cleanTitle = cleanPlatformTitle(entryTitle, targetType);
  if (!cleanTitle) return { match: null, failed: false };

  const singleQuery = !!(tagOrOpts && typeof tagOrOpts === "object" && !(tagOrOpts instanceof Set) && tagOrOpts.singleQuery);
  const entryYear = safeTrimString(entry.year), sN = extractFieldSeasonNums([entryTitle]), pN = extractTitlePartNums(entryTitle), eS = extractExtraMarkerSig([entryTitle]), spS = extractSpinoffWordSig([entryTitle]);
  const cacheKey = `${targetType}:${normalizeStrict(cleanTitle)}:${entryYear}:${entry.isAnime ? 1 : 0}:${entry.isVariety ? 1 : 0}${sN.length ? `:s_${sN.join("_")}` : ""}${pN.length ? `:pt_${pN.join("_")}` : ""}${eS ? `:ex_${eS}` : ""}${spS ? `:sp_${spS}` : ""}`;
  const cached = cacheGet(PLATFORM_TMDB_MATCH_CACHE, cacheKey);
  if (cached.hit) return { match: cached.value, failed: false };

  const innerKey = `${singleQuery ? "ptmdb1" : "ptmdb"}:${cacheKey}`;
  const childSet = (tagOrOpts instanceof Set) ? tagOrOpts : ((tagOrOpts && typeof tagOrOpts === "object" && tagOrOpts.childFlights instanceof Set) ? tagOrOpts.childFlights : null);
  registerFlightCaller(innerKey, priorityOrGetter, TMDB_GATE, childSet);
  return dedupeFlight(innerKey, async () => {
    const endpoint = targetType === "movie" ? "search/movie" : "search/tv";
    const resp = await tmdbGetSafe(
      endpoint,
      { query: cleanTitle, language: "zh-CN", include_adult: false, page: 1 },
      6000,
      readFlightPriority(innerKey, 60),
      innerKey
    );
    if (!resp || !Array.isArray(resp.results)) return { match: null, failed: true };
    const pickBest = (list) => {
      let best = null, bestScore = 0;
      for (const cand of list) {
        const s = scorePlatformTmdbCandidate(entry, cleanTitle, targetType, cand); if (s > bestScore) {
          bestScore = s;
          best = cand;
        }
      }
      return best;
    };
    let bestCand = pickBest(resp.results);
    const mainPrefix = (bestCand === null && targetType === "tv") ? resolveSecondaryMainPrefix(cleanTitle) : "";
    if (!singleQuery && bestCand === null && mainPrefix) {
      const resp2 = await tmdbGetSafe(
        endpoint,
        { query: mainPrefix, language: "zh-CN", include_adult: false, page: 1 },
        6000,
        readFlightPriority(innerKey, 60),
        innerKey
      );
      if (!resp2 || !Array.isArray(resp2.results)) return { match: null, failed: true };
      bestCand = pickBest(resp2.results);
    }
    const match = bestCand ? { mediaType: targetType, raw: bestCand } : null;
    if (match || !singleQuery) {
      cacheSet(PLATFORM_TMDB_MATCH_CACHE, cacheKey, match, match ? CACHE_TTL_MS : NEG_CACHE_TTL_MS);
    }
    return { match, failed: false };
  });
}

async function resolvePlatformEntryToTmdb(entry, priorityTier, tag) {
  const res = await resolvePlatformEntryTracked(entry, priorityTier, tag);
  return res ? res.match : null;
}

function getPriorUsedTmdbPages(seenKey, page) {
  const used = new Set();
  if (page <= 1) return used;
  const rec = PLATFORM_TMDB_USED_PAGES.get(seenKey);
  if (!rec || !(rec.pages instanceof Map)) {
    PLATFORM_TMDB_USED_PAGES.delete(seenKey);
    return used;
  }
  const now = Date.now();
  for (const [pNum, entry] of Array.from(rec.pages.entries())) {
    if (!entry || (now - entry.ts) >= CATEGORY_TTL_MS) {
      rec.pages.delete(pNum);
      continue;
    }
    if (pNum < page && Array.isArray(entry.tmdbPages)) for (const tp of entry.tmdbPages) used.add(tp);
  }
  if (!rec.pages.size) PLATFORM_TMDB_USED_PAGES.delete(seenKey);
  return used;
}

function recordUsedTmdbPages(seenKey, page, tmdbPages, ts) {
  const now = ts || Date.now();
  let rec = PLATFORM_TMDB_USED_PAGES.get(seenKey);
  if (!rec || !(rec.pages instanceof Map)) rec = { pages: new Map() };
  if (rec.pages.has(page)) rec.pages.delete(page);
  for (const pNum of Array.from(rec.pages.keys())) if (pNum > page) rec.pages.delete(pNum);
  mapSetBounded(rec.pages, page, { ts: now, tmdbPages: Array.isArray(tmdbPages) ? tmdbPages : [] }, 500);
  mapSetBounded(PLATFORM_TMDB_USED_PAGES, seenKey, rec, 120);
}

async function fetchPlatformTmdbFallback(platform, mediaType, tmdbPage, today, discoverPrio, tag) {
  const netId = CN_PLATFORM_NETWORK_IDS[platform] || CN_PLATFORM_NETWORK_IDS.tencent, semTag = tag || null;
  const movieQuery = {
    language: "zh-CN",
    include_adult: false,
    with_origin_country: "CN",
    sort_by: "popularity.desc",
    "primary_release_date.gte": shiftDateISO(today, -365),
    page: tmdbPage
  };
  if (mediaType === "movie") {
    const res = await fetchDiscoverTracked("movie", movieQuery, discoverPrio, semTag);
    return {
      ok: !!(res && res.ok),
      anyOk: !!(res && res.ok),
      items: (res && Array.isArray(res.results)) ? res.results.map((r) => ({ mediaType: "movie", raw: r })) : []
    };
  }
  if (mediaType === "all") {
    const [tvRes, mvRes] = await Promise.all([
      fetchDiscoverTracked(
        "tv",
        { language: "zh-CN", include_adult: false, with_networks: netId, sort_by: "popularity.desc", page: tmdbPage },
        discoverPrio,
        semTag
      ),
      fetchDiscoverTracked("movie", movieQuery, discoverPrio, semTag)
    ]);
    const pickOk = (res, mt) => (res && Array.isArray(res.results)) ? res.results.filter((r) => r && r.id && (r.poster_path || r.backdrop_path)).map((r) => ({ mediaType: mt, raw: r })) : [];
    const tvItems = pickOk(tvRes, "tv"), mvItems = pickOk(mvRes, "movie"), pickedTv = tvItems.slice(0, 14), pickedMv = mvItems.slice(0, 6), combined = [];
    let ti = 0, mi = 0;
    while (ti < pickedTv.length || mi < pickedMv.length) {
      if (ti < pickedTv.length && (mi >= pickedMv.length || (ti * 6) <= (mi * 14))) combined.push(pickedTv[ti++]);
      else if (mi < pickedMv.length) combined.push(pickedMv[mi++]);
    }
    let eT = 14, eM = 6;
    while (combined.length < 20 && (eT < tvItems.length || eM < mvItems.length)) {
      if (eT < tvItems.length) combined.push(tvItems[eT++]);
      if (combined.length < 20 && eM < mvItems.length) combined.push(mvItems[eM++]);
    }
    return { ok: !!(tvRes && tvRes.ok && mvRes && mvRes.ok), anyOk: !!((tvRes && tvRes.ok) || (mvRes && mvRes.ok)), items: combined };
  }
  const gf = mediaType === "anime" ? { with_genres: "16" } : (mediaType === "variety" ? { with_genres: "10764|10767" } : { without_genres: "16,10764,10767" });
  const res = await fetchDiscoverTracked(
    "tv",
    { language: "zh-CN", include_adult: false, with_networks: netId, sort_by: "popularity.desc", page: tmdbPage, ...gf },
    discoverPrio,
    semTag
  );
  return {
    ok: !!(res && res.ok),
    anyOk: !!(res && res.ok),
    items: (res && Array.isArray(res.results)) ? res.results.map((r) => ({ mediaType: "tv", raw: r })) : []
  };
}

async function queryCnPlatformCharts(options) {
  const catTier = resolveCategoryTier("cnPlatformCharts", options);
  const platform = parseSafeEnum(options && options.platform, ["tencent", "iqiyi", "youku", "mgtv", "bilibili"], "tencent");
  const mediaType = parseSafeEnum(options && options.mediaType, ["all", "tv", "movie", "anime", "variety"], "all");
  const page = parseSafePage(options && options.page), today = todayISO(), yest = yesterdayISO(), todayYear = today.slice(0, 4);
  const seenKey = `cnplat:${platform}:${mediaType}`, flightKey = `${seenKey}:${today}:p${page}`;

  const cachedPage = await getValidCrossVmCachedPage(flightKey, seenKey, page, mediaType === "movie" ? "movie" : "tv");
  if (cachedPage !== null) return cachedPage;

  const platTag = `plat:${flightKey}`, discTag = `disc:${flightKey}`, existingFlight = IN_FLIGHT.has(flightKey);
  let flightState = CN_PLATFORM_FLIGHT_STATE.get(flightKey);
  if (flightState && existingFlight) {
    if (catTier < flightState.tier) {
      flightState.tier = catTier;
      if (typeof CN_PLATFORM_SEM.promote === "function") CN_PLATFORM_SEM.promote(platTag, catTier * 10);
      if (typeof TMDB_GATE.promote === "function") TMDB_GATE.promote(discTag, catTier === 0 ? 0 : (10 + catTier * 10));
      promoteJoinedInnerFlights(flightState.childFlights);
    }
  } else if (!existingFlight) {
    flightState = { tier: catTier, childFlights: new Set() };
    CN_PLATFORM_FLIGHT_STATE.set(flightKey, flightState);
  }

  return dedupeFlight(flightKey, async () => {
    try {
      const isMixed = mediaType === "all", DETAIL_LIMIT = 20, PRECISION_LIMIT = 16;
      const getPlatPrio = () => flightState.tier * 10;
      const getSearchPrio = () => (flightState.tier === 0 ? 5 : (10 + flightState.tier * 10));
      const getDiscoverPrio = () => (flightState.tier === 0 ? 0 : (10 + flightState.tier * 10));
      const getDetailPrioBase = () => (flightState.tier === 0 ? 10 : (11 + flightState.tier * 10));
      const getPrecPrioBase = () => 100 + flightState.tier * 10;

      const liveRes = await fetchLivePlatformChart(platform, mediaType, page, getPlatPrio, { tag: platTag, childFlights: flightState.childFlights });
      const hadLiveHttpFailure = !liveRes.ok || liveRes.complete === false;
      const entriesToResolve = (liveRes.items || []).slice(0, 24);
      const resolvedList = entriesToResolve.length > 0 ? await mapWithConcurrency(
        entriesToResolve,
        4,
        (e) => resolvePlatformEntryTracked(e, getSearchPrio, flightState.childFlights)
      ) : [];
      const hadSearchFailure = resolvedList.some((r) => r && r.failed);

      await waitForEarlierPages(seenKey, page);
      const seqBeforeFilter = getMaxLowerPageSeq(seenKey, page);
      const persistedPriorIds = await loadPersistedPriorSeenIds(seenKey, page);
      const priorIds = mergePriorSeenUids(getPriorSeenIds(seenKey, page), persistedPriorIds, mediaType === "movie" ? "movie" : "tv");
      const priorTmdbPages = getPriorUsedTmdbPages(seenKey, page);
      const priorStaticEntries = Array.isArray(liveRes.priorEntries)
        ? liveRes.priorEntries.map((pe) => {
          const tt = pe && pe.mediaTypeHint === "movie" ? "movie" : "tv",
          ct = cleanPlatformTitle(pe && pe.title, tt);
          return ct ? { entry: pe, cleanTitle: ct, targetType: tt } : null;
        }).filter(Boolean)
        : [];
      const matchesPriorStatic = (cand, mt) => priorStaticEntries.some((pe) => pe.targetType === mt && scorePlatformTmdbCandidate(pe.entry, pe.cleanTitle, mt, cand) > 0);

      const seenUids = new Set(), primaryCandidates = [];
      const hydrateCandDates = (c) => {
        const rd = normalizeValidISODate(c.mediaType === "tv" ? c.raw.first_air_date : c.raw.release_date);
        c.rawDate = rd; c.firstYear = rd.slice(0, 4); c.latestYear = c.mediaType === "tv" ? todayYear : c.firstYear;
        c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, c.mediaType, null);
      };
      for (let i = 0; i < entriesToResolve.length && primaryCandidates.length < DETAIL_LIMIT; i++) {
        const entry = entriesToResolve[i], match = resolvedList[i] && resolvedList[i].match;
        if (!match || !match.raw || !match.raw.id || !(match.raw.poster_path || match.raw.backdrop_path)) continue;
        const uid = makeMediaUid(match.mediaType, match.raw.id);
        if (priorIds.has(uid) || seenUids.has(uid) || matchesPriorStatic(match.raw, match.mediaType)) continue;
        seenUids.add(uid);
        const mt = match.mediaType, it = match.raw;
        const c = {
          raw: it, mediaType: mt, title: mt === "tv" ? (it.name || it.original_name || entry.title) : (it.title || it.original_title || entry.title),
          orig: mt === "tv" ? (it.original_name || "") : (it.original_title || ""), entryYear: entry.year || "", isAnime: !!entry.isAnime,
          isVariety: (mediaType === "variety") || !!entry.isVariety || (Array.isArray(it.genre_ids) && (it.genre_ids.includes(10764) || it.genre_ids.includes(10767))), isFromPrimary: true
        };
        hydrateCandDates(c); primaryCandidates.push(c);
      }

      const detailConc = flightState.tier === 0 ? 8 : 4;
      const primaryDetails = primaryCandidates.length > 0
        ? await fetchDetailsForCandidates(
          primaryCandidates,
          flightState,
          { detailConc, getDetailPrio: (idx, conc) => getDetailPrioBase() + Math.floor(idx / conc) }
        )
        : [];

      const platNetId = CN_PLATFORM_NETWORK_IDS[platform] || "";
      let candidates = [], details = [];
      for (let i = 0; i < primaryCandidates.length; i++) {
        const c = primaryCandidates[i], det = primaryDetails[i];
        if (c.isFromPrimary && c.mediaType === "tv" && c.entryYear && det) {
          const entryY = parseInt(c.entryYear, 10);
          const firstRaw = det.firstAirDate || c.firstYear || "";
          const firstY = firstRaw ? parseInt(String(firstRaw).slice(0, 4), 10) : NaN;
          const latestAirY = det.airDate ? parseInt(det.airDate.slice(0, 4), 10) : NaN;
          const nextAirY = det.nextAirDate ? parseInt(det.nextAirDate.slice(0, 4), 10) : NaN;
          const maxKnownY = Math.max(isNaN(firstY) ? 0 : firstY, isNaN(latestAirY) ? 0 : latestAirY, isNaN(nextAirY) ? 0 : nextAirY);
          const netIds = Array.isArray(det.networkIds) ? det.networkIds : [];
          const conflictNet = !!(platNetId && netIds.length > 0 && !netIds.includes(platNetId));
          if (!isNaN(entryY) && maxKnownY > 0 && ((entryY - maxKnownY) > 3 || (conflictNet && (entryY - maxKnownY) > 1))) continue;
        }
        candidates.push(c); details.push(det);
      }

      const bandStart = (page - 1) * 2 + 1, bandEnd = Math.min(500, bandStart + 1);
      let hadDiscoverFailure = false, anyFallbackOk = false;
      const usedTmdbPages = [], fallbackCandidates = [];
      for (let nextTp = bandStart; (candidates.length + fallbackCandidates.length) < 12 && nextTp <= bandEnd; nextTp++) {
        if (priorTmdbPages.has(nextTp)) continue;
        const fbRes = await fetchPlatformTmdbFallback(platform, mediaType, nextTp, today, getDiscoverPrio(), discTag);
        if (fbRes.anyOk) anyFallbackOk = true;
        if (!fbRes.ok) hadDiscoverFailure = true; else usedTmdbPages.push(nextTp);
        for (const entry of fbRes.items) {
          if ((candidates.length + fallbackCandidates.length) >= DETAIL_LIMIT) break;
          const it = entry && entry.raw, mt = entry && entry.mediaType;
          if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
          const uid = makeMediaUid(mt, it.id);
          if (priorIds.has(uid) || seenUids.has(uid) || matchesPriorStatic(it, mt)) continue;
          seenUids.add(uid);
          const c = {
            raw: it, mediaType: mt, title: mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || ""),
            orig: mt === "tv" ? (it.original_name || "") : (it.original_title || ""),
            isVariety: (mediaType === "variety") || (Array.isArray(it.genre_ids) && (it.genre_ids.includes(10764) || it.genre_ids.includes(10767))), isFromPrimary: false
          };
          hydrateCandDates(c); fallbackCandidates.push(c);
        }
        if (fbRes.ok && !fbRes.items.length) break;
      }

      const priCount = candidates.length;
      const fallbackDetails = fallbackCandidates.length > 0
        ? await fetchDetailsForCandidates(
          fallbackCandidates,
          flightState,
          { detailConc, getDetailPrio: (idx, conc) => getDetailPrioBase() + Math.floor((priCount + idx) / conc) }
        )
        : [];
      candidates = candidates.concat(fallbackCandidates); details = details.concat(fallbackDetails);
      const hadAnyDetailFailure = details.some((d) => !d || d._partial);

      const { hasPendingUpgrade, minPersistTtl } = await hydrateDoubanPrecision(candidates, details, flightState, {
        precisionLimit: PRECISION_LIMIT, scanAllForQuota: true, getPrecPrio: (orderIdx, conc) => getPrecPrioBase() + Math.floor(orderIdx / conc),
        needEpFn: (c) => c.mediaType === "tv"
      });

      const mapped = candidates.map((c, idx) => buildVideoItem(c, c.mediaType, details[idx] || null, c.dbInfo || null, {
        isVariety: !!c.isVariety, isMixed, catKey: "cnPlatformCharts", _windowTier: 0, minReliableVotes: c.mediaType === "tv" ? 2 : 3, today, yest
      }));
      let finalItems = mapped.map((e) => e.item);
      const defaultMt = mediaType === "movie" ? "movie" : "tv";
      let lowerPageAdvanced = page > 1 && getMaxLowerPageSeq(seenKey, page) > seqBeforeFilter;
      if (page > 1) {
        const freshPersPrior = await loadPersistedPriorSeenIds(seenKey, page);
        const crossVmAdvanced = Array.from(mergePriorSeenUids(null, freshPersPrior, defaultMt)).some((uid) => !priorIds.has(uid));
        if (lowerPageAdvanced || crossVmAdvanced) {
          lowerPageAdvanced = true;
          const latestPriorIds = mergePriorSeenUids(getPriorSeenIds(seenKey, page), freshPersPrior, defaultMt);
          finalItems = finalItems.filter((it) => !latestPriorIds.has(makeMediaUid(it.mediaType, it.id)));
        }
      }
      finalItems = await commitCategoryPageCache({
        seenKey, page, flightKey, items: finalItems,
        getSeenId: (it) => makeMediaUid(it.mediaType, it.id),
        hadDetailFailure: hadLiveHttpFailure || hadSearchFailure || hadDiscoverFailure || hadAnyDetailFailure,
        lowerPageAdvanced, hasPendingUpgrade, minPersistTtl,
        persistOpts: { persistCrossVm: true, abortOnOverlap: true, defaultMediaType: defaultMt, toUid: (it) => makeMediaUid(it.mediaType, it.id) }
      });
      if (finalItems.length > 0) recordUsedTmdbPages(seenKey, page, usedTmdbPages, Date.now());

      if (!finalItems.length && !(liveRes.ok && !hadSearchFailure) && !anyFallbackOk) {
        throw new Error(formatUpstreamFailMessage("平台热榜与 TMDB 兜底请求均失败"));
      }
      return finalItems;
    } finally {
      if (flightState && flightState.childFlights) flightState.childFlights.clear();
      if (CN_PLATFORM_FLIGHT_STATE.get(flightKey) === flightState) CN_PLATFORM_FLIGHT_STATE.delete(flightKey);
    }
  });
}
