// 私人影院数据模块 (jcc.private.cinema.tv) v1.0.0 · tvOS 原生巨幕版
// 作者：JCC101

WidgetMetadata = {
  "id": "jcc.private.cinema.tv",
  "title": "私人影院 (tvOS)",
  "description": "作者：JCC101｜v1.0.0 Apple TV 原生巨幕版：最近更新 + 9大精品分类（含纪录片）+ 全局防403豆瓣高命中引擎 + 双源全集判定",
  "author": "JCC101",
  "site": "https://www.themoviedb.org",
  "version": "1.0.0",
  "requiredVersion": "0.0.1",
  "modules": [
    {
      "id": "homeBanner",
      "title": "首页轮播 · 自选分类",
      "description": "自由选择 10 大片单栏目中的任意一个作为首页顶部轮播图",
      "requiresWebView": false,
      "functionName": "homeBanner",
      "params": [
        {
          "name": "category",
          "title": "轮播分类",
          "type": "enumeration",
          "value": "overseasMovieLatest",
          "enumOptions": [
            {
              "title": "海外电影 · 近期热门（默认推荐）",
              "value": "overseasMovieLatest"
            },
            {
              "title": "最近更新 · 追更与新片",
              "value": "recentUpdatesLatest"
            },
            {
              "title": "海外剧集 · 近期热门",
              "value": "overseasDramaLatest"
            },
            {
              "title": "国产剧 · 近期热门",
              "value": "cnDramaLatest"
            },
            {
              "title": "国产电影 · 近期热门",
              "value": "cnMovieLatest"
            },
            {
              "title": "海外动漫 · 近期热门",
              "value": "overseasAnimeLatest"
            },
            {
              "title": "国产动漫 · 近期热门",
              "value": "cnAnimeLatest"
            },
            {
              "title": "纪录片 · 高分精选",
              "value": "documentaryLatest"
            },
            {
              "title": "国产综艺 · 近期热门",
              "value": "cnVarietyLatest"
            },
            {
              "title": "儿童动画 · 近期热门",
              "value": "kidsAnimationLatest"
            }
          ]
        },
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        }
      ]
    },
    {
      "id": "recentUpdatesLatest",
      "title": "最近更新 · 追更与新片",
      "description": "近期新播剧集与最新上线电影综合时间线（剧集+电影混排，支持筛选范围与天数）",
      "requiresWebView": false,
      "functionName": "recentUpdatesLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "scope",
          "title": "内容范围",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "全部（剧集 + 电影）",
              "value": "all"
            },
            {
              "title": "仅剧集 / 动漫 / 综艺追更",
              "value": "tv"
            },
            {
              "title": "仅最新上映电影",
              "value": "movie"
            }
          ]
        },
        {
          "name": "days",
          "title": "回溯天数",
          "type": "input",
          "value": "21"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "3"
        }
      ]
    },
    {
      "id": "overseasMovieLatest",
      "title": "海外电影 · 近期热门",
      "description": "全球排除中国大陆的电影（近3月热门 + 最新双轨，IMDb直查破除译名差异）",
      "requiresWebView": false,
      "functionName": "overseasMovieLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "8"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近3月热门+最新综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "最新上映日倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    },
    {
      "id": "overseasDramaLatest",
      "title": "海外剧集 · 近期热门",
      "description": "美剧/英剧/日韩剧精选（已过滤每日肥皂剧与新闻，IMDb直查+多季豆瓣评分）",
      "requiresWebView": false,
      "functionName": "overseasDramaLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "5"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近3月热门+最新综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "最新更新日倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    },
    {
      "id": "cnDramaLatest",
      "title": "国产剧 · 近期热门",
      "description": "中国大陆电视剧（近3月热门 + 最新双轨并行，豆瓣高覆盖 + 双源集数校准）",
      "requiresWebView": false,
      "functionName": "cnDramaLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "3"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近3月热门+最新综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "最新更新日倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    },
    {
      "id": "cnMovieLatest",
      "title": "国产电影 · 近期热门",
      "description": "中国大陆电影（近3月热门 + 最新上映双轨并行，豆瓣/TMDB明确评分）",
      "requiresWebView": false,
      "functionName": "cnMovieLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "3"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近3月热门+最新综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "最新上映日倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    },
    {
      "id": "overseasAnimeLatest",
      "title": "海外动漫 · 近期热门",
      "description": "全球排除中国大陆的动画番剧（近3月热门 + 最新双轨，IMDb直查+多季豆瓣评分）",
      "requiresWebView": false,
      "functionName": "overseasAnimeLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "5"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近3月热门+最新综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "最新更新日倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    },
    {
      "id": "cnAnimeLatest",
      "title": "国产动漫 · 近期热门",
      "description": "中国大陆动画番剧（近3月热门 + 最新双轨并行，多季豆瓣评分 + 双源集数）",
      "requiresWebView": false,
      "functionName": "cnAnimeLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "2"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近3月热门+最新综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "最新更新日倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    },
    {
      "id": "documentaryLatest",
      "title": "纪录片 · 高分精选",
      "description": "全球高分纪录片与纪实剧集（支持剧集/电影筛选及高分排序）",
      "requiresWebView": false,
      "functionName": "documentaryLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "doc_type",
          "title": "类型筛选",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "全部纪录片（剧集 + 电影）",
              "value": "all"
            },
            {
              "title": "纪录剧集",
              "value": "tv"
            },
            {
              "title": "纪录电影",
              "value": "movie"
            }
          ]
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "3"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近期热门+豆瓣综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "高分优选（豆瓣 / TMDB）",
              "value": "top_rated"
            },
            {
              "title": "最新上线倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    },
    {
      "id": "cnVarietyLatest",
      "title": "国产综艺 · 近期热门",
      "description": "中国大陆真人秀与脱口秀（近3月热门 + 最新双轨并行，多季豆瓣评分 + 最新期数）",
      "requiresWebView": false,
      "functionName": "cnVarietyLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "1"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近3月热门+最新综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "最新更新日倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    },
    {
      "id": "kidsAnimationLatest",
      "title": "儿童动画 · 近期热门",
      "description": "全球儿童动画（近3月热门 + 最新双轨并行，多季豆瓣评分与完整集数）",
      "requiresWebView": false,
      "functionName": "kidsAnimationLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "3"
        },
        {
          "name": "sort_mode",
          "title": "排序方式",
          "type": "enumeration",
          "value": "hot_recent",
          "enumOptions": [
            {
              "title": "近3月热门+最新综合（推荐）",
              "value": "hot_recent"
            },
            {
              "title": "最新更新日倒序",
              "value": "latest_update"
            }
          ]
        }
      ]
    }
  ]
};

const PLATFORM_TARGET = "tvos";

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
// 缓存与全局限流闸门（防 8 排冷启动并发冲垮豆瓣接口 + 绝不缓存网络超时）
// ==============================================================================
const CACHE_TTL_MS = 30 * 60 * 1000;
const NEG_CACHE_TTL_MS = 5 * 60 * 1000;
const CATEGORY_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 1500;

const TV_DETAIL_CACHE = new Map();
const MOVIE_DETAIL_CACHE = new Map();
const DOUBAN_ITEM_CACHE = new Map();
const DOUBAN_POOL_INDEX = new Map();
const DOUBAN_BATCH_LOADED = new Map();
const CATEGORY_CACHE = new Map();
const IN_FLIGHT = new Map();

let IMDB_POST_FAIL_STREAK = 0;
let IMDB_POST_CIRCUIT_UNTIL = 0;

function createSemaphore(maxConcurrent) {
  let active = 0;
  const queue = [];
  return function runLimited(fn) {
    return new Promise((resolve, reject) => {
      const exec = () => {
        active++;
        Promise.resolve().then(fn).then(resolve, reject).finally(() => {
          active--;
          if (queue.length > 0) {
            const next = queue.shift();
            next();
          }
        });
      };
      if (active < maxConcurrent) exec();
      else queue.push(exec);
    });
  };
}

// 全局跨分类共享并发闸门：豆瓣全局最多 5 并发（杜绝 48 并发触发 403），TMDB 详情全局最多 14 并发
const DOUBAN_GATE = createSemaphore(5);
const TMDB_GATE = createSemaphore(14);

const EXPLORE_HEADERS = {
  Referer: "https://movie.douban.com/explore",
  Origin: "https://movie.douban.com",
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "application/json, text/plain, */*"
};

const MOBILE_HEADERS = {
  Referer: "https://m.douban.com/movie/",
  "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
  Accept: "application/json, text/plain, */*"
};

const WECHAT_HEADERS = {
  Referer: "https://servicewechat.com/wx2f9b06c1de1ccfca/91/page-frame.html",
  "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50",
  Accept: "application/json, text/plain, */*"
};

const FORM_HEADERS = {
  "Content-Type": "application/x-www-form-urlencoded",
  "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50",
  Accept: "application/json, text/plain, */*"
};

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

function cacheSet(map, key, value, customTtl) {
  if (map.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) map.delete(oldestKey);
  }
  map.set(key, { ts: Date.now(), ttl: customTtl || CACHE_TTL_MS, value: value });
}

function dedupeFlight(key, factory) {
  if (IN_FLIGHT.has(key)) return IN_FLIGHT.get(key);
  const p = Promise.resolve().then(factory).finally(() => {
    IN_FLIGHT.delete(key);
  });
  IN_FLIGHT.set(key, p);
  return p;
}

function withTimeout(promise, ms) {
  if (typeof setTimeout !== "function") return promise;
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) { settled = true; resolve(null); }
    }, ms);
    Promise.resolve(promise).then(
      (val) => { if (!settled) { settled = true; clearTimeout(timer); resolve(val); } },
      () => { if (!settled) { settled = true; clearTimeout(timer); resolve(null); } }
    );
  });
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

async function doubanGetJson(url, headers, timeoutMs) {
  if (typeof Widget === "undefined" || !Widget.http || typeof Widget.http.get !== "function") {
    return null;
  }
  const ms = timeoutMs || 2600;
  return DOUBAN_GATE(async () => {
    try {
      const resp = await withTimeout(
        Widget.http.get(url, { headers: headers || EXPLORE_HEADERS, timeout: ms }),
        ms + 300
      );
      return parseJsonSafe(resp);
    } catch (e) {
      return null;
    }
  });
}

async function doubanPostJson(url, body, headers, timeoutMs) {
  if (typeof Widget === "undefined" || !Widget.http || typeof Widget.http.post !== "function") {
    return null;
  }
  const ms = timeoutMs || 2200;
  return DOUBAN_GATE(async () => {
    try {
      const resp = await withTimeout(
        Widget.http.post(url, body, { headers: headers || FORM_HEADERS, timeout: ms }),
        ms + 300
      );
      return parseJsonSafe(resp);
    } catch (e) {
      return null;
    }
  });
}

const IS_TVOS = (typeof PLATFORM_TARGET !== "undefined" && PLATFORM_TARGET === "tvos");

async function tmdbGetSafe(path, params, timeoutMs) {
  const ms = timeoutMs || 3800;
  const cleanPath = String(path || "").replace(/^\/+/, "");
  return TMDB_GATE(async () => {
    try {
      return await withTimeout(Widget.tmdb.get(cleanPath, { params }), ms);
    } catch (e) {
      return null;
    }
  });
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function beijingDateShifted(daysOffset) {
  const ms = Date.now() + 8 * 3600 * 1000 + (daysOffset || 0) * 86400 * 1000;
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function todayISO() { return beijingDateShifted(0); }
function yesterdayISO() { return beijingDateShifted(-1); }

function monthsAgoISO(months) {
  const d = new Date(Date.now() + 8 * 3600 * 1000);
  d.setUTCMonth(d.getUTCMonth() - months);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function daysBetweenISO(olderISO, newerISO) {
  if (!olderISO || !newerISO) return 9999;
  const a = Date.parse(`${olderISO}T00:00:00Z`);
  const b = Date.parse(`${newerISO}T00:00:00Z`);
  if (isNaN(a) || isNaN(b)) return 9999;
  return Math.round((b - a) / 86400000);
}

function formatGenres(ids) {
  if (!Array.isArray(ids) || !ids.length) return "";
  return ids.slice(0, 2).map((id) => GENRE_MAP[id]).filter(Boolean).join("/");
}

// ==============================================================================
// 增强版多形态标题归一化（兼容括号[Re]、空格副标题、冒号、季数、罗马数字）
// ==============================================================================
const CN_NUM_MAP = { "一": "1", "二": "2", "三": "3", "四": "4", "五": "5", "六": "6", "七": "7", "八": "8", "九": "9", "十": "10" };
const NUM_TO_CN = { 1: "一", 2: "二", 3: "三", 4: "四", 5: "五", 6: "六", 7: "七", 8: "八", 9: "九", 10: "十" };

function unifyNumerals(str) {
  if (!str) return "";
  let s = String(str);
  s = s.replace(/第([一二三四五六七八九十])([季部集])/g, (_, n, u) => `第${CN_NUM_MAP[n] || n}${u}`);
  s = s.replace(/\bIII\b/gi, "3").replace(/\bII\b/gi, "2").replace(/\bIV\b/gi, "4").replace(/\bV\b/gi, "5");
  return s;
}

function stripBracketChunks(str) {
  if (!str) return "";
  return String(str).replace(/\[[^\]]*\]|\([^)]*\)|（[^）]*）|【[^】]*】/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeStrict(str) {
  if (!str) return "";
  return unifyNumerals(str)
    .toLowerCase()
    .replace(/[\s·\-—_:：,，.。!！?？'"“”‘’()（）\[\]【】《》]+/g, "");
}

function normalizeBase(str) {
  if (!str) return "";
  return unifyNumerals(str)
    .toLowerCase()
    .replace(/第\d+[季部]/g, "")
    .replace(/season\s*\d+/gi, "")
    .replace(/part\s*\d+/gi, "")
    .replace(/剧场版/g, "")
    .replace(/[\s·\-—_:：,，.。!！?？'"“”‘’()（）\[\]【】《》]+/g, "");
}

function extractMainBeforeColon(str) {
  if (!str) return "";
  const m = String(str).split(/[:：—\-]\s*/);
  const head = (m[0] || "").trim();
  return head.length >= 2 ? head : "";
}

function extractFirstSegment(str) {
  if (!str) return "";
  const clean = stripBracketChunks(str);
  const segs = clean.split(/\s+/);
  const first = (segs[0] || "").trim();
  // 仅当中文主名 >= 3 字且存在空格后缀（如「密室大逃脱 大神版」「宝可梦 地平线」）时提取主名
  return (segs.length >= 2 && /[一-龥]/.test(first) && first.length >= 3) ? first : "";
}

function buildTitleKeys(title, origTitle) {
  const keys = new Set();
  const rawList = [title, origTitle].filter(Boolean);
  for (const raw of rawList) {
    const variants = [raw, stripBracketChunks(raw), extractMainBeforeColon(raw), extractFirstSegment(raw)];
    for (const v of variants) {
      if (!v) continue;
      const s1 = normalizeStrict(v);
      const s2 = normalizeBase(v);
      if (s1 && s1.length >= 2) keys.add(s1);
      if (s2 && s2.length >= 2) keys.add(s2);
    }
  }
  return Array.from(keys);
}

function titleMatchStrength(doubanTitle, tmdbTitle, tmdbOrigTitle) {
  if (!doubanTitle) return 0;
  const dStrict = normalizeStrict(doubanTitle);
  const dBase = normalizeBase(doubanTitle);
  const tStrictList = [normalizeStrict(tmdbTitle), normalizeStrict(tmdbOrigTitle)].filter(Boolean);
  const tBaseList = [normalizeBase(tmdbTitle), normalizeBase(tmdbOrigTitle)].filter(Boolean);

  for (const ts of tStrictList) {
    if (dStrict && dStrict === ts) return 3;
  }
  for (const tb of tBaseList) {
    if (dBase && dBase === tb) return 3;
  }
  const dKeys = buildTitleKeys(doubanTitle, "");
  const tKeys = buildTitleKeys(tmdbTitle, tmdbOrigTitle);
  for (const dk of dKeys) {
    for (const tk of tKeys) {
      if (dk === tk && dk.length >= 2) return 2;
      const minLen = Math.min(dk.length, tk.length);
      if (minLen >= 2 && (dk.startsWith(tk) || tk.startsWith(dk))) return 1;
    }
  }
  return 0;
}

function isYearCompatible(doubanYear, mediaType, firstYear, latestYear, matchStrength) {
  if (!doubanYear) return true;
  const dy = parseInt(String(doubanYear), 10);
  if (isNaN(dy)) return true;
  const fy = firstYear ? parseInt(String(firstYear), 10) : NaN;
  const ly = latestYear ? parseInt(String(latestYear), 10) : NaN;

  if (mediaType === "tv") {
    // 强同名系列（如 百家讲坛/青蛙军曹/熊出没/小猪佩奇/汪汪队/一念永恒）允许匹配历史主词条或往季
    if (matchStrength >= 2 && dy >= 1990 && dy <= (isNaN(ly) ? 2028 : ly + 1)) {
      return true;
    }
    const minY = !isNaN(fy) ? fy - 2 : 1990;
    const maxY = !isNaN(ly) ? ly + 1 : 2028;
    return dy >= minY && dy <= maxY;
  }
  // 电影允许 ±3 年（兼容电影节首映与院线公映跨年）
  if (!isNaN(fy)) {
    return Math.abs(dy - fy) <= 3;
  }
  return true;
}

async function mapWithConcurrency(list, limit, worker) {
  const results = new Array(list.length);
  let cursor = 0;
  async function run() {
    while (cursor < list.length) {
      const i = cursor++;
      results[i] = await worker(list[i], i);
    }
  }
  const runners = [];
  const count = Math.min(limit, list.length);
  for (let k = 0; k < count; k++) runners.push(run());
  await Promise.all(runners);
  return results;
}

async function fetchDiscover(mediaType, queryParams) {
  const endpoint = mediaType === "tv" ? "discover/tv" : "discover/movie";
  const resp = await tmdbGetSafe(endpoint, queryParams, 3800);
  return (resp && Array.isArray(resp.results)) ? resp.results : [];
}

// ==============================================================================
// 豆瓣集数解析器
// ==============================================================================
function parseDoubanEpisodesText(text) {
  const out = { airedEp: null, totalEp: null, isFinished: false };
  if (!text) return out;
  const s = String(text);

  const mUpd = s.match(/(?:更新至|更至)\s*第?\s*(\d+)\s*(?:集|期)/);
  if (mUpd) out.airedEp = parseInt(mUpd[1], 10);

  const mFull = s.match(/全\s*(\d+)\s*(?:集|期)/);
  if (mFull) {
    const n = parseInt(mFull[1], 10);
    out.totalEp = n;
    out.airedEp = Math.max(out.airedEp || 0, n);
    out.isFinished = true;
  }
  const mTotal = s.match(/共\s*(\d+)\s*(?:集|期)/);
  if (mTotal && !out.totalEp) out.totalEp = parseInt(mTotal[1], 10);
  if (/已完结|完结/.test(s)) out.isFinished = true;
  return out;
}

// ==============================================================================
// 通道 0：全品类豆瓣批量热榜池（Explore 推荐 + 官方榜单 + 经典 search_subjects 三源互补）
// ==============================================================================
function upsertDoubanPool(title, origTitle, mediaType, record) {
  if (!title || !record) return;
  const keys = buildTitleKeys(title, origTitle || "");
  const now = Date.now();
  for (const k of keys) {
    const fullKey = `${mediaType}:${k}`;
    const prev = DOUBAN_POOL_INDEX.get(fullKey);
    let chosenScore = record.score || (prev ? prev.score : null);
    let chosenYear = record.year || (prev ? prev.year : "");
    if (record.score && prev && prev.score && record.year && prev.year) {
      if (parseInt(record.year, 10) < parseInt(prev.year, 10)) {
        chosenScore = prev.score;
        chosenYear = prev.year;
      }
    }
    const merged = {
      score: chosenScore,
      airedEp: Math.max(record.airedEp || 0, prev ? (prev.airedEp || 0) : 0) || null,
      totalEp: Math.max(record.totalEp || 0, prev ? (prev.totalEp || 0) : 0) || null,
      isFinished: !!(record.isFinished || (prev && prev.isFinished)),
      year: chosenYear,
      inHotPool: !!(record.inHotPool || (prev && prev.inHotPool)),
      ts: now
    };
    DOUBAN_POOL_INDEX.set(fullKey, merged);
  }
}

function lookupDoubanPool(title, origTitle, firstYear, latestYear, mediaType, seasonNum) {
  const queryTitles = [];
  if (mediaType === "tv" && seasonNum && seasonNum > 1 && title) {
    queryTitles.push(`${title} 第${seasonNum}季`);
    if (NUM_TO_CN[seasonNum]) queryTitles.push(`${title} 第${NUM_TO_CN[seasonNum]}季`);
  }
  if (title) queryTitles.push(title);
  if (origTitle) queryTitles.push(origTitle);

  const keys = [];
  const seen = new Set();
  for (const qt of queryTitles) {
    for (const k of buildTitleKeys(qt, "")) {
      if (!seen.has(k)) { seen.add(k); keys.push(k); }
    }
  }

  const now = Date.now();
  let bestHit = null;
  for (const k of keys) {
    const entry = DOUBAN_POOL_INDEX.get(`${mediaType}:${k}`);
    if (!entry || (now - entry.ts) >= CACHE_TTL_MS) continue;
    if (!isYearCompatible(entry.year, mediaType, firstYear, latestYear, 2)) continue;
    if (entry.score) return entry;
    if (!bestHit && (entry.airedEp || entry.isFinished || entry.inHotPool)) bestHit = entry;
  }
  return bestHit;
}

async function fetchDoubanExploreBatch(mediaType, tag, sortCode) {
  const kind = mediaType === "tv" ? "tv" : "movie";
  const sort = sortCode || "T";
  const batchKey = `exp:${kind}:${tag}:${sort}`;
  const ts = DOUBAN_BATCH_LOADED.get(batchKey);
  if (ts && (Date.now() - ts) < CACHE_TTL_MS) return;

  return dedupeFlight(batchKey, async () => {
    const url = `https://m.douban.com/rexxar/api/v2/${kind}/recommend?refresh=0&start=0&count=50&selected_categories=%7B%7D&uncollect=false&tags=${encodeURIComponent(tag)}&sort=${encodeURIComponent(sort)}`;
    const data = await doubanGetJson(url, EXPLORE_HEADERS, 2500);
    const list = (data && Array.isArray(data.items)) ? data.items : [];
    if (list.length > 0) {
      DOUBAN_BATCH_LOADED.set(batchKey, Date.now());
      for (const it of list) {
        if (!it || !it.title) continue;
        const val = it.rating && typeof it.rating.value === "number" ? it.rating.value : 0;
        const cnt = it.rating && typeof it.rating.count === "number" ? it.rating.count : 999;
        const score = (val > 0 && (cnt === 0 || cnt >= 20)) ? Number(val.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText([it.episodes_info, it.card_subtitle].filter(Boolean).join(" "));
        const yr = it.year ? String(it.year) : "";
        upsertDoubanPool(it.title, it.original_title || "", mediaType, {
          score: score,
          airedEp: ep.airedEp,
          totalEp: ep.totalEp,
          isFinished: ep.isFinished,
          year: yr,
          inHotPool: true
        });
      }
    }
  });
}

async function fetchDoubanCollectionBatch(collectionId, mediaType) {
  const batchKey = `col:${collectionId}`;
  const ts = DOUBAN_BATCH_LOADED.get(batchKey);
  if (ts && (Date.now() - ts) < CACHE_TTL_MS) return;

  return dedupeFlight(batchKey, async () => {
    const url = `https://m.douban.com/rexxar/api/v2/subject_collection/${encodeURIComponent(collectionId)}/items?start=0&count=50`;
    const data = await doubanGetJson(url, MOBILE_HEADERS, 2500);
    const list = (data && Array.isArray(data.subject_collection_items)) ? data.subject_collection_items : [];
    if (list.length > 0) {
      DOUBAN_BATCH_LOADED.set(batchKey, Date.now());
      for (const it of list) {
        if (!it || !it.title) continue;
        const val = it.rating && typeof it.rating.value === "number" ? it.rating.value : 0;
        const cnt = it.rating && typeof it.rating.count === "number" ? it.rating.count : 999;
        const score = (val > 0 && (cnt === 0 || cnt >= 20)) ? Number(val.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText([it.episodes_info, it.card_subtitle].filter(Boolean).join(" "));
        const yr = it.year ? String(it.year) : "";
        upsertDoubanPool(it.title, it.original_title || "", mediaType, {
          score: score,
          airedEp: ep.airedEp,
          totalEp: ep.totalEp,
          isFinished: ep.isFinished,
          year: yr,
          inHotPool: true
        });
      }
    }
  });
}

async function fetchDoubanSearchSubjectsBatch(mediaType, tag) {
  const type = mediaType === "tv" ? "tv" : "movie";
  const batchKey = `ss:${type}:${tag}`;
  const ts = DOUBAN_BATCH_LOADED.get(batchKey);
  if (ts && (Date.now() - ts) < CACHE_TTL_MS) return;

  return dedupeFlight(batchKey, async () => {
    const url = `https://movie.douban.com/j/search_subjects?type=${type}&tag=${encodeURIComponent(tag)}&sort=recommend&page_limit=50&page_start=0`;
    const data = await doubanGetJson(url, EXPLORE_HEADERS, 2500);
    const list = (data && Array.isArray(data.subjects)) ? data.subjects : [];
    if (list.length > 0) {
      DOUBAN_BATCH_LOADED.set(batchKey, Date.now());
      for (const s of list) {
        if (!s || !s.title) continue;
        const r = s.rate ? parseFloat(s.rate) : NaN;
        const score = (!isNaN(r) && r > 0) ? Number(r.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText(s.episodes_info || "");
        upsertDoubanPool(s.title, "", mediaType, {
          score: score,
          airedEp: ep.airedEp,
          totalEp: ep.totalEp,
          isFinished: ep.isFinished,
          year: "",
          inHotPool: true
        });
      }
    }
  });
}

async function warmDoubanPoolForCategory(catKey) {
  const tasks = [];
  switch (catKey) {
    case "cnDrama":
      tasks.push(
        fetchDoubanExploreBatch("tv", "华语", "T"),
        fetchDoubanCollectionBatch("tv_domestic", "tv"),
        fetchDoubanCollectionBatch("tv_hot", "tv")
      );
      break;
    case "cnVariety":
      tasks.push(
        fetchDoubanExploreBatch("tv", "综艺,华语", "T"),
        fetchDoubanCollectionBatch("tv_variety_show", "tv"),
        fetchDoubanCollectionBatch("show_domestic", "tv"),
        fetchDoubanSearchSubjectsBatch("tv", "综艺")
      );
      break;
    case "cnAnime":
      tasks.push(
        fetchDoubanExploreBatch("tv", "动画,华语", "T"),
        fetchDoubanExploreBatch("tv", "动画,华语", "U"),
        fetchDoubanCollectionBatch("tv_animation", "tv")
      );
      break;
    case "kidsAnimation":
      tasks.push(
        fetchDoubanExploreBatch("tv", "动画", "T"),
        fetchDoubanExploreBatch("tv", "动画,欧美", "U"),
        fetchDoubanCollectionBatch("tv_animation", "tv")
      );
      break;
    case "cnMovie":
      tasks.push(
        fetchDoubanExploreBatch("movie", "华语", "T"),
        fetchDoubanCollectionBatch("movie_showing", "movie"),
        fetchDoubanCollectionBatch("movie_hot_gaia", "movie"),
        fetchDoubanSearchSubjectsBatch("movie", "华语")
      );
      break;
    case "overseasDrama":
      tasks.push(
        fetchDoubanExploreBatch("tv", "欧美", "T"),
        fetchDoubanExploreBatch("tv", "韩国", "T"),
        fetchDoubanExploreBatch("tv", "日本", "T"),
        fetchDoubanCollectionBatch("tv_american", "tv"),
        fetchDoubanCollectionBatch("tv_korean", "tv"),
        fetchDoubanCollectionBatch("tv_japanese", "tv")
      );
      break;
    case "overseasMovie":
      tasks.push(
        fetchDoubanExploreBatch("movie", "欧美", "T"),
        fetchDoubanExploreBatch("movie", "韩国", "T"),
        fetchDoubanExploreBatch("movie", "日本", "T"),
        fetchDoubanCollectionBatch("movie_latest", "movie"),
        fetchDoubanCollectionBatch("movie_hot_gaia", "movie"),
        fetchDoubanSearchSubjectsBatch("movie", "欧美")
      );
      break;
    case "overseasAnime":
      tasks.push(
        fetchDoubanExploreBatch("tv", "动画,日本", "T"),
        fetchDoubanExploreBatch("tv", "动画,日本", "U"),
        fetchDoubanCollectionBatch("tv_animation", "tv"),
        fetchDoubanSearchSubjectsBatch("tv", "日本动画")
      );
      break;
    case "documentary":
      tasks.push(
        fetchDoubanExploreBatch("tv", "纪录片", "T"),
        fetchDoubanExploreBatch("movie", "纪录片", "T"),
        fetchDoubanCollectionBatch("tv_documentary", "tv"),
        fetchDoubanSearchSubjectsBatch("movie", "纪录片")
      );
      break;
    case "recentUpdates":
      tasks.push(
        fetchDoubanCollectionBatch("tv_hot", "tv"),
        fetchDoubanCollectionBatch("tv_domestic", "tv"),
        fetchDoubanCollectionBatch("movie_latest", "movie"),
        fetchDoubanCollectionBatch("movie_hot_gaia", "movie")
      );
      break;
    default:
      break;
  }
  if (tasks.length) {
    await Promise.all(tasks);
  }
}

// ==============================================================================
// 通道 1 + 2 + 3：IMDb直查 + 多候选季依次取分 + rexxar单次多季搜索（带全局限流）
// ==============================================================================
async function fetchDoubanDetailBySubjectId(subjectId, mediaType) {
  if (!subjectId) return null;
  let score = null;
  let hadValidResp = false;
  const epParsed = { airedEp: null, totalEp: null, isFinished: false };

  const absData = await doubanGetJson(
    `https://movie.douban.com/j/subject_abstract?subject_id=${encodeURIComponent(subjectId)}`,
    EXPLORE_HEADERS,
    2400
  );
  const sub = absData && absData.subject;
  if (sub) {
    hadValidResp = true;
    const rNum = sub.rate ? parseFloat(sub.rate) : NaN;
    if (!isNaN(rNum) && rNum > 0) score = Number(rNum.toFixed(1));
    if (sub.episodes_count) {
      const ec = parseInt(String(sub.episodes_count), 10);
      if (!isNaN(ec) && ec > 0) epParsed.totalEp = ec;
    }
  }

  if (!score || (mediaType === "tv" && !epParsed.airedEp)) {
    const primaryKind = mediaType === "tv" ? "tv" : "movie";
    const altKind = mediaType === "tv" ? "movie" : "tv";
    const subjectHeaders = Object.assign({}, MOBILE_HEADERS, {
      Referer: `https://m.douban.com/movie/subject/${subjectId}/`
    });
    let dData = await doubanGetJson(
      `https://m.douban.com/rexxar/api/v2/${primaryKind}/${encodeURIComponent(subjectId)}`,
      subjectHeaders,
      2400
    );
    // 豆瓣常将剧场版/OVA/特辑归在 movie 而 TMDB 归在 tv（反之亦然），自动跨类型兜底一次
    if (!dData || !dData.id) {
      dData = await doubanGetJson(
        `https://m.douban.com/rexxar/api/v2/${altKind}/${encodeURIComponent(subjectId)}`,
        WECHAT_HEADERS,
        2400
      );
    }
    if (dData && dData.id) {
      hadValidResp = true;
      if (!score && dData.rating && typeof dData.rating.value === "number" && dData.rating.value > 0) {
        const cnt = typeof dData.rating.count === "number" ? dData.rating.count : 999;
        if (cnt === 0 || cnt >= 20) score = Number(dData.rating.value.toFixed(1));
      }
      const parsed = parseDoubanEpisodesText(
        [dData.episodes_info, dData.card_subtitle, dData.intro].filter(Boolean).join(" ")
      );
      if (parsed.airedEp) epParsed.airedEp = parsed.airedEp;
      if (parsed.totalEp) epParsed.totalEp = parsed.totalEp;
      if (parsed.isFinished) epParsed.isFinished = true;
      if (!epParsed.totalEp && typeof dData.episodes_count === "number" && dData.episodes_count > 0) {
        epParsed.totalEp = dData.episodes_count;
      }
    }
  }

  if (!score && !epParsed.airedEp && !epParsed.totalEp && !epParsed.isFinished) {
    return hadValidResp ? { score: null, airedEp: null, totalEp: null, isFinished: false, confirmedEmpty: true } : null;
  }
  return {
    score: score,
    airedEp: epParsed.airedEp,
    totalEp: epParsed.totalEp,
    isFinished: epParsed.isFinished,
    confirmedEmpty: false
  };
}

async function fetchDoubanByImdbDirect(imdbId, mediaType) {
  if (!imdbId || !/^tt\d+$/i.test(imdbId)) return null;

  if (Date.now() >= IMDB_POST_CIRCUIT_UNTIL) {
    const url = `https://api.douban.com/v2/movie/imdb/${encodeURIComponent(imdbId)}?apikey=${DOUBAN_API_KEY}`;
    const data = await doubanPostJson(url, `apikey=${DOUBAN_API_KEY}`, FORM_HEADERS, 2200);
    if (data && (data.id || data.rating || data.title)) {
      IMDB_POST_FAIL_STREAK = 0;
      let score = null;
      if (data.rating) {
        const avg = parseFloat(data.rating.average || data.rating.value || "");
        const cnt = typeof data.rating.numRaters === "number" ? data.rating.numRaters : 999;
        if (!isNaN(avg) && avg > 0 && (cnt === 0 || cnt >= 20)) {
          score = Number(avg.toFixed(1));
        }
      }
      let totalEp = null;
      if (data.attrs && Array.isArray(data.attrs.episodes) && data.attrs.episodes[0]) {
        const ec = parseInt(String(data.attrs.episodes[0]), 10);
        if (!isNaN(ec) && ec > 0) totalEp = ec;
      }
      if (score) {
        return { score: score, airedEp: null, totalEp: totalEp, isFinished: false };
      }
      const idStr = String(data.id || data.alt || "");
      const mId = idStr.match(/(\d{6,10})/);
      if (mId) {
        const detail = await fetchDoubanDetailBySubjectId(mId[1], mediaType);
        if (detail && detail.score) return detail;
      }
    } else {
      IMDB_POST_FAIL_STREAK += 1;
      if (IMDB_POST_FAIL_STREAK >= 4) {
        IMDB_POST_CIRCUIT_UNTIL = Date.now() + 30 * 60 * 1000;
      }
    }
  }

  const suggestList = await doubanGetJson(
    `https://movie.douban.com/j/subject_suggest?q=${encodeURIComponent(imdbId)}`,
    EXPLORE_HEADERS,
    2400
  );
  if (Array.isArray(suggestList) && suggestList.length > 0 && suggestList[0] && suggestList[0].id) {
    const first = suggestList[0];
    const detail = await fetchDoubanDetailBySubjectId(String(first.id), mediaType);
    if (detail) {
      if (!detail.totalEp && first.episode) {
        const ec = parseInt(String(first.episode), 10);
        if (!isNaN(ec) && ec > 0) detail.totalEp = ec;
      }
      return detail;
    }
  }
  return null;
}

// 多候选匹配：返回按「标题贴合度 + 年份接近度」排序的前 3 个候选词条，彻底解决最新季未开分直接放弃的问题
async function queryDoubanSuggestCandidates(queryText, title, origTitle, firstYear, latestYear, mediaType) {
  if (!queryText) return [];
  const list = await doubanGetJson(
    `https://movie.douban.com/j/subject_suggest?q=${encodeURIComponent(queryText)}`,
    EXPLORE_HEADERS,
    2400
  );
  if (!Array.isArray(list) || !list.length) return [];

  const targetYear = parseInt(String(latestYear || firstYear || "2026"), 10) || 2026;
  const matched = [];

  for (const s of list) {
    if (!s || !s.id || !s.title) continue;
    const strMain = titleMatchStrength(s.title, title, origTitle);
    const strSub = s.sub_title ? titleMatchStrength(s.sub_title, title, origTitle) : 0;
    const strength = Math.max(strMain, strSub);
    if (strength <= 0) continue;

    const epCount = s.episode ? parseInt(String(s.episode), 10) : 0;
    if (mediaType === "movie" && epCount > 1) continue;
    if (!isYearCompatible(s.year, mediaType, firstYear, latestYear, strength)) continue;

    const sy = s.year ? parseInt(String(s.year), 10) : NaN;
    const yearDist = isNaN(sy) ? 20 : Math.abs(targetYear - sy);
    matched.push({
      id: String(s.id),
      epCount: epCount > 0 ? epCount : null,
      strength: strength,
      yearDist: yearDist,
      year: isNaN(sy) ? 0 : sy
    });
  }

  matched.sort((a, b) => {
    if (b.strength !== a.strength) return b.strength - a.strength;
    return a.yearDist - b.yearDist;
  });

  // 去重并最多返回 3 个最有价值的候选（如：最新季 -> 上一季 -> 第一季）
  const out = [];
  const seen = new Set();
  for (const m of matched) {
    if (!seen.has(m.id)) {
      seen.add(m.id);
      out.push(m);
      if (out.length >= 3) break;
    }
  }
  return out;
}

// 单次 rexxar 搜索直接扫描所有匹配季（1 次请求就能从多季结果里直接挑出有豆瓣分的最新一季！）
async function queryDoubanRexxarSearch(queryText, title, origTitle, firstYear, latestYear, mediaType) {
  if (!queryText) return null;
  const wxData = await doubanGetJson(
    `https://m.douban.com/rexxar/api/v2/search/weixin?q=${encodeURIComponent(queryText)}`,
    WECHAT_HEADERS,
    2400
  );
  const items = (wxData && wxData.subjects && Array.isArray(wxData.subjects.items)) ? wxData.subjects.items : [];
  if (!items.length) return null;

  const targetYear = parseInt(String(latestYear || firstYear || "2026"), 10) || 2026;
  const ratedHits = [];
  let epFallback = null;

  for (const entry of items) {
    const t = entry && entry.target;
    if (!t || !t.id) continue;
    if (t.type === "movie" && mediaType === "tv") continue;
    if (t.type === "tv" && mediaType === "movie") continue;

    const strength = titleMatchStrength(t.title, title, origTitle);
    if (strength <= 0) continue;
    if (!isYearCompatible(t.year, mediaType, firstYear, latestYear, strength)) continue;

    let sc = null;
    if (t.rating && typeof t.rating.value === "number" && t.rating.value > 0) {
      const cnt = typeof t.rating.count === "number" ? t.rating.count : 999;
      if (cnt === 0 || cnt >= 20) sc = Number(t.rating.value.toFixed(1));
    }
    const ep = parseDoubanEpisodesText([t.episodes_info, t.card_subtitle, t.abstract].filter(Boolean).join(" "));
    if (!epFallback && (ep.airedEp || ep.totalEp || ep.isFinished)) epFallback = ep;

    if (sc) {
      const ty = t.year ? parseInt(String(t.year), 10) : NaN;
      ratedHits.push({
        score: sc,
        ep: ep,
        strength: strength,
        yearDist: isNaN(ty) ? 20 : Math.abs(targetYear - ty)
      });
    }
  }

  if (ratedHits.length > 0) {
    ratedHits.sort((a, b) => {
      if (b.strength !== a.strength) return b.strength - a.strength;
      return a.yearDist - b.yearDist;
    });
    const top = ratedHits[0];
    return {
      score: top.score,
      airedEp: Math.max(top.ep.airedEp || 0, epFallback ? (epFallback.airedEp || 0) : 0) || null,
      totalEp: Math.max(top.ep.totalEp || 0, epFallback ? (epFallback.totalEp || 0) : 0) || null,
      isFinished: !!(top.ep.isFinished || (epFallback && epFallback.isFinished))
    };
  }

  if (epFallback) {
    return { score: null, airedEp: epFallback.airedEp, totalEp: epFallback.totalEp, isFinished: epFallback.isFinished };
  }
  return null;
}

async function fetchDoubanPrecision(ctx) {
  const { title, origTitle, imdbId, firstYear, latestYear, mediaType, seasonNum } = ctx;
  if (!title && !origTitle && !imdbId) return null;

  const cacheKey = `${mediaType}:${imdbId || normalizeStrict(title || origTitle)}:s${seasonNum || 1}:${firstYear || ""}`;
  const cached = cacheGet(DOUBAN_ITEM_CACHE, cacheKey);
  if (cached.hit) return cached.value;

  return dedupeFlight(`dbp:${cacheKey}`, async () => {
    let best = null;
    let hadAnyNetworkSuccess = false;

    const mergeBest = (res) => {
      if (!res) return;
      hadAnyNetworkSuccess = true;
      if (!res.score && !res.airedEp && !res.totalEp && !res.isFinished) return;
      best = best ? {
        score: best.score || res.score,
        airedEp: Math.max(best.airedEp || 0, res.airedEp || 0) || null,
        totalEp: Math.max(best.totalEp || 0, res.totalEp || 0) || null,
        isFinished: !!(best.isFinished || res.isFinished)
      } : {
        score: res.score || null,
        airedEp: res.airedEp || null,
        totalEp: res.totalEp || null,
        isFinished: !!res.isFinished
      };
    };

    // 通道 1：优先用 IMDb ID 精准直查（海外影/剧/漫/儿童动画核心通道，100% 穿透译名差异）
    if (imdbId) {
      const imdbRes = await fetchDoubanByImdbDirect(imdbId, mediaType);
      mergeBest(imdbRes);
    }

    // 通道 2：单次 rexxar/weixin 搜索（对国产综艺/国漫/多季剧极快，1 次请求直接从多季里挑出有分季！）
    if (!best || !best.score) {
      const primaryQ = stripBracketChunks(title || origTitle);
      const wxRes = await queryDoubanRexxarSearch(primaryQ, title, origTitle, firstYear, latestYear, mediaType);
      mergeBest(wxRes);
    }

    // 通道 3：多候选 subject_suggest -> 依次检查前 3 个匹配词条（解决最新季未开分直接留白的问题）
    if (!best || !best.score) {
      const queryVariants = [];
      const pushQ = (q) => {
        const clean = (q || "").trim();
        if (clean && clean.length >= 2 && queryVariants.indexOf(clean) === -1) queryVariants.push(clean);
      };
      if (mediaType === "tv" && seasonNum && seasonNum > 1 && title) {
        pushQ(NUM_TO_CN[seasonNum] ? `${title} 第${NUM_TO_CN[seasonNum]}季` : `${title} 第${seasonNum}季`);
      }
      pushQ(title);
      pushQ(stripBracketChunks(title));
      pushQ(extractMainBeforeColon(title));
      pushQ(extractFirstSegment(title));
      if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) {
        pushQ(origTitle);
      }

      let candidates = [];
      for (let qi = 0; qi < Math.min(queryVariants.length, 3); qi++) {
        const found = await queryDoubanSuggestCandidates(queryVariants[qi], title, origTitle, firstYear, latestYear, mediaType);
        if (found.length > 0) {
          hadAnyNetworkSuccess = true;
          candidates = found;
          break;
        }
      }

      // 顺次检查前 3 个候选词条，直到拿到有效豆瓣分（如最新季未开分，自动顺延到上一季或第一季真实豆瓣分）
      for (const cand of candidates) {
        const det = await fetchDoubanDetailBySubjectId(cand.id, mediaType);
        if (det) {
          if (!det.totalEp && cand.epCount) det.totalEp = cand.epCount;
          mergeBest(det);
          if (best && best.score) break;
        }
      }
    }

    // 关键：仅在拿到有效结果时长期缓存(30分钟)；确认无分时短缓存(5分钟)；超时/网络错误绝不缓存！
    if (best && (best.score || best.airedEp || best.totalEp || best.isFinished)) {
      cacheSet(DOUBAN_ITEM_CACHE, cacheKey, best, CACHE_TTL_MS);
      upsertDoubanPool(title || origTitle, origTitle || "", mediaType, Object.assign({ year: latestYear || firstYear || "" }, best));
    } else if (hadAnyNetworkSuccess) {
      cacheSet(DOUBAN_ITEM_CACHE, cacheKey, null, NEG_CACHE_TTL_MS);
    }
    return best;
  });
}

// ==============================================================================
// 无字封面优选 + TMDB 详情（全局限流 + 3.8s 超时 + 不缓存超时失败 + 完结季精准判定）
// ==============================================================================
function pickBestTextlessImage(list, minWidth) {
  if (!Array.isArray(list) || !list.length) return "";
  const clean = list.filter((img) => img && img.file_path && (img.iso_639_1 === null || img.iso_639_1 === "" || img.iso_639_1 === "xx"));
  if (!clean.length) return "";
  clean.sort((a, b) => {
    const aHD = (a.width || 0) >= minWidth ? 1 : 0;
    const bHD = (b.width || 0) >= minWidth ? 1 : 0;
    if (bHD !== aHD) return bHD - aHD;
    const scoreA = (a.vote_average || 0) * 10 + Math.min(a.vote_count || 0, 20);
    const scoreB = (b.vote_average || 0) * 10 + Math.min(b.vote_count || 0, 20);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return (b.width || 0) - (a.width || 0);
  });
  return clean[0].file_path || "";
}

async function fetchMovieDetailInfo(movieId) {
  const key = String(movieId);
  const cached = cacheGet(MOVIE_DETAIL_CACHE, key);
  if (cached.hit) return cached.value;

  return dedupeFlight(`mdet:${key}`, async () => {
    const d = await tmdbGetSafe(`movie/${movieId}`, {
      language: "zh-CN",
      append_to_response: "external_ids,images",
      include_image_language: "null"
    }, 3600);
    if (!d) return null; // 超时不缓存，下次自动补拉

    const imdbId = d.imdb_id || (d.external_ids && d.external_ids.imdb_id) || "";
    const out = {
      imdbId: imdbId,
      backdropPath: d.images ? pickBestTextlessImage(d.images.backdrops, 1280) : "",
      posterPath: d.images ? pickBestTextlessImage(d.images.posters, 500) : ""
    };
    cacheSet(MOVIE_DETAIL_CACHE, key, out, CACHE_TTL_MS);
    return out;
  });
}

async function fetchTvDetailInfo(tvId, isVariety) {
  const key = `${tvId}:${isVariety ? "v" : "t"}`;
  const cached = cacheGet(TV_DETAIL_CACHE, key);
  if (cached.hit) return cached.value;

  return dedupeFlight(`tv:${key}`, async () => {
    const today = todayISO();
    const d = await tmdbGetSafe(`tv/${tvId}`, {
      language: "zh-CN",
      append_to_response: "external_ids,images",
      include_image_language: "null"
    }, 3800);
    if (!d) return null; // 超时不缓存，避免整排 30 分钟缺失集数

    const imdbId = (d.external_ids && d.external_ids.imdb_id) ? d.external_ids.imdb_id : "";
    const lastEp = d.last_episode_to_air || null;
    const nextEp = d.next_episode_to_air || null;
    const status = String(d.status || "");
    const isEnded = (status === "Ended" || status === "Canceled");
    const hasFutureNextEp = !!(nextEp && nextEp.air_date && nextEp.air_date > today);

    let activeEp = lastEp;
    if (nextEp && nextEp.air_date && nextEp.air_date <= today) {
      if (!activeEp || !activeEp.air_date || nextEp.air_date >= activeEp.air_date) {
        activeEp = nextEp;
      }
    }

    let airDate = (activeEp && activeEp.air_date) ? activeEp.air_date : (d.first_air_date || "");
    let seasonNum = (activeEp && typeof activeEp.season_number === "number" && activeEp.season_number > 0)
      ? activeEp.season_number
      : null;
    let epNum = (activeEp && typeof activeEp.episode_number === "number" && activeEp.episode_number > 0)
      ? activeEp.episode_number
      : null;

    let seasonTotal = null;
    const regularSeasons = Array.isArray(d.seasons)
      ? d.seasons.filter((s) => s && typeof s.season_number === "number" && s.season_number > 0 && (s.episode_count || 0) > 0)
      : [];

    if (seasonNum) {
      const sObj = regularSeasons.find((s) => s.season_number === seasonNum);
      if (sObj) seasonTotal = sObj.episode_count;
    } else if (regularSeasons.length > 0) {
      // 当 TMDB 缺 last_episode_to_air 时，自动取最新一季的常规季号与总集数兜底
      const latestS = regularSeasons[regularSeasons.length - 1];
      seasonNum = latestS.season_number;
      seasonTotal = latestS.episode_count;
    }

    const shouldScanSeason = !!seasonNum && (
      (nextEp && nextEp.air_date && nextEp.air_date <= today) ||
      (!isEnded && airDate && daysBetweenISO(airDate, today) <= 10)
    );

    if (shouldScanSeason) {
      const sData = await tmdbGetSafe(`tv/${tvId}/season/${seasonNum}`, { language: "zh-CN" }, 2600);
      const eps = sData && Array.isArray(sData.episodes) ? sData.episodes : [];
      if (eps.length > 0) {
        if (!seasonTotal || eps.length > seasonTotal) seasonTotal = eps.length;
        let maxAiredNum = epNum || 0;
        let maxAirDate = airDate || "";
        for (const e of eps) {
          if (!e || typeof e.episode_number !== "number" || e.episode_number <= 0) continue;
          if (e.air_date && e.air_date <= today) {
            if (e.episode_number > maxAiredNum) {
              maxAiredNum = e.episode_number;
              maxAirDate = e.air_date;
            } else if (e.episode_number === maxAiredNum && e.air_date > maxAirDate) {
              maxAirDate = e.air_date;
            }
          }
        }
        if (maxAiredNum > 0) {
          epNum = maxAiredNum;
          if (maxAirDate) airDate = maxAirDate;
        }
      }
    }

    const totalEps = (typeof d.number_of_episodes === "number" && d.number_of_episodes > 0)
      ? d.number_of_episodes
      : null;

    const info = {
      imdbId: imdbId,
      airDate: airDate,
      season: seasonNum || undefined,
      episode: epNum || undefined,
      seasonTotal: seasonTotal || undefined,
      totalEps: totalEps || undefined,
      status: status,
      isEnded: isEnded,
      hasFutureNextEp: hasFutureNextEp,
      cleanBackdrop: d.images ? pickBestTextlessImage(d.images.backdrops, 1280) : "",
      cleanPoster: d.images ? pickBestTextlessImage(d.images.posters, 500) : ""
    };
    cacheSet(TV_DETAIL_CACHE, key, info, CACHE_TTL_MS);
    return info;
  });
}

// ==============================================================================
// 双源集数校准（精准判定「全X集」vs「更至X集」）+ 明确前缀评分仲裁（豆瓣 / TMDB）
// ==============================================================================
function buildCalibratedTvStatus(tvInfo, doubanInfo, isVariety) {
  const unit = isVariety ? "期" : "集";
  const seasonNum = tvInfo && tvInfo.season ? tvInfo.season : null;
  const multiSeasonPrefix = (seasonNum && seasonNum > 1) ? (IS_TVOS ? `S${seasonNum}` : `S${seasonNum} `) : "";

  let epNum = tvInfo && tvInfo.episode ? tvInfo.episode : null;
  let seasonTotal = tvInfo && tvInfo.seasonTotal ? tvInfo.seasonTotal : null;
  let totalEps = tvInfo && tvInfo.totalEps ? tvInfo.totalEps : null;
  let isEnded = !!(tvInfo && tvInfo.isEnded);
  let hasFutureNextEp = !!(tvInfo && tvInfo.hasFutureNextEp);
  let airDate = tvInfo && tvInfo.airDate ? tvInfo.airDate : "";

  if (doubanInfo) {
    const dbAired = doubanInfo.airedEp;
    const dbTotal = doubanInfo.totalEp;
    if (dbTotal && (!seasonTotal || (!seasonNum || seasonNum === 1))) {
      seasonTotal = Math.max(seasonTotal || 0, dbTotal);
    }
    if (dbAired && dbAired > 0) {
      const reasonable = !seasonNum || seasonNum === 1 || !seasonTotal || dbAired <= seasonTotal + 2;
      if (reasonable && (!epNum || dbAired > epNum)) epNum = dbAired;
    }
    if (doubanInfo.isFinished && (!seasonNum || seasonNum === 1)) {
      isEnded = true;
      if (dbTotal && (!epNum || dbTotal >= epNum)) {
        epNum = dbTotal;
        seasonTotal = dbTotal;
      }
    }
  }

  let epLabel = "";
  if (epNum) {
    // 修复：即使剧集状态为 Returning Series，只要当季已播满且无后续排期，也正确显示「全X集」
    const seasonFinished = isEnded || (seasonTotal && epNum >= seasonTotal && !hasFutureNextEp);
    epLabel = seasonFinished
      ? `${multiSeasonPrefix}全${seasonTotal || epNum}${unit}`
      : `${multiSeasonPrefix}更至${epNum}${unit}`;
  } else if (seasonTotal) {
    epLabel = (isEnded || !hasFutureNextEp) ? `${multiSeasonPrefix}全${seasonTotal}${unit}` : `${multiSeasonPrefix}共${seasonTotal}${unit}`;
  } else if (totalEps) {
    epLabel = (isEnded || !hasFutureNextEp) ? `全${totalEps}${unit}` : `共${totalEps}${unit}`;
  }

  return {
    airDate: airDate,
    season: seasonNum || undefined,
    episode: epNum || undefined,
    epLabel: epLabel
  };
}

function pickReliableRating(doubanScore, tmdbVoteAvg, tmdbVoteCount, minReliableVotes) {
  if (typeof doubanScore === "number" && doubanScore > 0) {
    return { score: doubanScore, source: "豆瓣", tag: `豆瓣 ${doubanScore.toFixed(1)}` };
  }
  const votes = typeof tmdbVoteCount === "number" ? tmdbVoteCount : 0;
  const avg = typeof tmdbVoteAvg === "number" ? tmdbVoteAvg : 0;
  if (avg > 0 && avg < 9.8 && votes >= minReliableVotes) {
    const val = Number(avg.toFixed(1));
    return { score: val, source: "TMDB", tag: `TMDB ${val.toFixed(1)}` };
  }
  if (avg >= 9.8 && votes >= Math.max(15, minReliableVotes * 3)) {
    const val = Number(avg.toFixed(1));
    return { score: val, source: "TMDB", tag: `TMDB ${val.toFixed(1)}` };
  }
  return { score: undefined, source: "", tag: "" };
}

// ==============================================================================
// 核心两阶段流水线：「近3月热门+最新」双轨 + 全品类防限流豆瓣高命中引擎
// ==============================================================================
function computeHotRecentScore(item, mediaType, dbInfo, displayDate, today) {
  const pop = Math.log10((item.popularity || 0) + 1) * 34;
  const votes = Math.log10((item.vote_count || 0) + 1) * 16;
  const ageDays = daysBetweenISO(displayDate, today);

  let recency = 0;
  if (ageDays <= 14) recency = 20;
  else if (ageDays <= 30) recency = 15;
  else if (ageDays <= 60) recency = 10;
  else if (ageDays <= 95) recency = 5;

  let doubanBoost = 0;
  if (dbInfo) {
    if (dbInfo.inHotPool) doubanBoost += 16;
    if (dbInfo.score && dbInfo.score > 0) {
      doubanBoost += 14;
      if (dbInfo.score >= 7.2) doubanBoost += (dbInfo.score - 7.0) * 3.5;
    }
  } else if (item.vote_average >= 7.2 && item.vote_count >= 20) {
    doubanBoost += (item.vote_average - 7.0) * 2.5;
  }

  return pop + votes + recency + doubanBoost;
}


function computeRecencyCompositeScore(item, mediaType, dbInfo, displayDate, today) {
  const base = computeHotRecentScore(item, mediaType, dbInfo, displayDate, today);
  const ageDays = daysBetweenISO(displayDate, today);
  let freshnessBonus = 0;
  if (ageDays <= 1) freshnessBonus = 80;
  else if (ageDays <= 3) freshnessBonus = 55;
  else if (ageDays <= 7) freshnessBonus = 35;
  else if (ageDays <= 14) freshnessBonus = 18;
  else if (ageDays <= 21) freshnessBonus = 8;
  return freshnessBonus + base * 0.45;
}

function buildVideoItem(c, mediaType, det, dbInfo, options) {
  const item = c.raw;
  const isTv = mediaType === "tv";
  const isVariety = !!(options && options.isVariety);
  const isMixed = !!(options && options.isMixed);
  const minReliableVotes = (options && options.minReliableVotes) || (isTv ? 2 : 3);
  const today = (options && options.today) || todayISO();
  const yest = (options && options.yest) || yesterdayISO();
  const todayYear = today.slice(0, 4);

  const calibratedTv = isTv ? buildCalibratedTvStatus(det, dbInfo, isVariety) : null;
  const reliable = pickReliableRating(
    dbInfo ? dbInfo.score : null,
    item.vote_average,
    item.vote_count,
    minReliableVotes
  );
  const baseGenres = formatGenres(item.genre_ids);
  const epLabel = calibratedTv && calibratedTv.epLabel ? calibratedTv.epLabel : "";
  const displayDate = isTv
    ? ((calibratedTv && calibratedTv.airDate) ? calibratedTv.airDate : (item.first_air_date || ""))
    : (item.release_date || "");

  const cleanBackdrop = det ? (isTv ? (det.cleanBackdrop || "") : (det.backdropPath || "")) : "";
  const cleanPoster = det ? (isTv ? (det.cleanPoster || "") : (det.posterPath || "")) : "";

  const finalBackdrop = IS_TVOS
    ? (cleanBackdrop || item.backdrop_path || cleanPoster || item.poster_path || "")
    : (cleanBackdrop || item.backdrop_path || "");
  const finalPoster = IS_TVOS
    ? (cleanPoster || item.poster_path || cleanBackdrop || item.backdrop_path || "")
    : (cleanPoster || item.poster_path || "");

  const tagParts = [];
  if (IS_TVOS) {
    let dateTag = "";
    if (displayDate && /^\d{4}-\d{2}-\d{2}$/.test(displayDate)) {
      if (isTv) {
        if (displayDate === today) dateTag = "今日更";
        else if (displayDate === yest) dateTag = "昨日更";
        else dateTag = `${displayDate.slice(5, 10).replace("-", ".")}更`;
      } else {
        if (displayDate === today) dateTag = "今日上映";
        else dateTag = `${displayDate.slice(5, 10).replace("-", ".")}上映`;
      }
    }
    const primaryGenre = baseGenres ? baseGenres.split("/")[0] : "";
    if (isTv) {
      if (reliable.tag) tagParts.push(reliable.tag);
      if (epLabel) tagParts.push(epLabel);
      if (dateTag) tagParts.push(dateTag);
      if (tagParts.length < 2 && primaryGenre) tagParts.push(primaryGenre);
    } else {
      if (reliable.tag) tagParts.push(reliable.tag);
      if (dateTag) tagParts.push(dateTag);
      if (primaryGenre) tagParts.push(primaryGenre);
    }
  } else {
    let updateTag = "";
    if (displayDate && /^\d{4}-\d{2}-\d{2}$/.test(displayDate)) {
      if (isTv) {
        if (displayDate === today) updateTag = "今日更新";
        else if (displayDate === yest) updateTag = "昨日更新";
        else if (displayDate.slice(0, 4) === todayYear) updateTag = `${displayDate.slice(5, 10).replace("-", ".")}更新`;
        else updateTag = `${displayDate.replace(/-/g, ".")}更新`;
      } else {
        if (displayDate === today) updateTag = "今日上映";
        else if (displayDate.slice(0, 4) === todayYear) updateTag = `${displayDate.slice(5, 10).replace("-", ".")}上映`;
        else updateTag = `${displayDate.replace(/-/g, ".")}上映`;
      }
    }
    if (epLabel) tagParts.push(epLabel);
    if (updateTag) tagParts.push(updateTag);
    if (reliable.tag) tagParts.push(reliable.tag);
    if (baseGenres) tagParts.push(baseGenres);
  }

  const finalScore = (options && options.isRecentUpdates)
    ? computeRecencyCompositeScore(item, mediaType, dbInfo, displayDate, today)
    : computeHotRecentScore(item, mediaType, dbInfo, displayDate, today);

  const ratingSortVal = reliable.score
    ? reliable.score
    : (typeof item.vote_average === "number" && item.vote_count >= 15 ? item.vote_average : 0);

  return {
    _sortDate: displayDate || "",
    _finalScore: finalScore,
    _ratingSort: ratingSortVal,
    item: {
      id: isMixed ? `${mediaType}.${item.id}` : String(item.id),
      type: "tmdb",
      mediaType: mediaType,
      title: c.title,
      description: item.overview || "",
      releaseDate: displayDate,
      posterPath: finalPoster,
      backdropPath: finalBackdrop,
      rating: reliable.score,
      genreTitle: tagParts.join(" · "),
      // 不向宿主透传 season/episode，避免点进详情页强制聚焦最新一集
      durationText: epLabel || undefined
    }
  };
}

function sortMappedItems(mapped, sortMode) {
  if (sortMode === "latest_update") {
    mapped.sort((a, b) => {
      if (b._sortDate !== a._sortDate) return b._sortDate.localeCompare(a._sortDate);
      return b._finalScore - a._finalScore;
    });
  } else if (sortMode === "top_rated") {
    mapped.sort((a, b) => {
      if (b._ratingSort !== a._ratingSort) return b._ratingSort - a._ratingSort;
      return b._finalScore - a._finalScore;
    });
  } else {
    mapped.sort((a, b) => b._finalScore - a._finalScore);
  }
}

async function queryHotAndLatest(mediaType, baseParams, options) {
  const catKey = (options && options.catKey) || mediaType;
  const page = Math.max(1, parseInt((options && options.page) || 1, 10));
  const sortMode = (options && options.sortMode) || "hot_recent";
  const flightKey = `cat:${catKey}:${mediaType}:p${page}:v${baseParams["vote_count.gte"] || 0}:${sortMode}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < CATEGORY_TTL_MS) {
    return catCached.value;
  }

  return dedupeFlight(flightKey, async () => {
    const excludeCN = !!(options && options.excludeCN);
    const isVariety = !!(options && options.isVariety);
    const minReliableVotes = (options && options.minReliableVotes) || (mediaType === "movie" ? 3 : 2);
    const today = todayISO();
    const yest = yesterdayISO();
    const todayYear = today.slice(0, 4);
    const recent90 = beijingDateShifted(-95);
    const hotWindow = (options && options.hotWindowDays) ? beijingDateShifted(-options.hotWindowDays) : recent90;

    // Track A: 近 3 个月热门（popularity.desc）
    const hotQuery = Object.assign(
      {
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "popularity.desc"
      },
      baseParams || {}
    );
    if (mediaType === "tv") {
      hotQuery["air_date.gte"] = hotWindow;
      hotQuery["air_date.lte"] = today;
    } else {
      hotQuery["primary_release_date.gte"] = hotWindow;
      hotQuery["primary_release_date.lte"] = today;
    }

    // Track B: 近 3 个月最新上线
    const dateField = mediaType === "tv" ? "first_air_date" : "primary_release_date";
    const latestQuery = Object.assign(
      {
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: `${dateField}.desc`,
        [`${dateField}.gte`]: recent90,
        [`${dateField}.lte`]: today
      },
      baseParams || {}
    );

    const topRatedPromise = (sortMode === "top_rated")
      ? fetchDiscover(mediaType, Object.assign(
          {
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "vote_average.desc"
          },
          baseParams || {},
          {
            "vote_count.gte": Math.max(Number((baseParams && baseParams["vote_count.gte"]) || 0), 20),
            [`${dateField}.lte`]: today
          }
        )).catch(() => [])
      : Promise.resolve([]);

    const cnMoviePromise = (excludeCN && mediaType === "movie")
      ? Promise.all([
          fetchDiscover("movie", Object.assign({}, hotQuery, { with_origin_country: "CN", page: 1 })).catch(() => []),
          fetchDiscover("movie", Object.assign({}, latestQuery, { with_origin_country: "CN", page: 1 })).catch(() => [])
        ])
      : Promise.resolve([[], []]);

    // 阶段 1A：双轨列表 + CN排除集 + 三源豆瓣批量池 并行拉取
    const [hotList, latestList, topRatedList, cnMoviePages] = await Promise.all([
      fetchDiscover(mediaType, hotQuery).catch(() => []),
      fetchDiscover(mediaType, latestQuery).catch(() => []),
      topRatedPromise,
      cnMoviePromise,
      warmDoubanPoolForCategory(catKey).catch(() => {})
    ]);

    const cnMovieIds = new Set();
    for (const m of cnMoviePages[0].concat(cnMoviePages[1])) cnMovieIds.add(m.id);

    const filterValid = (arr) =>
      arr.filter((item) => {
        if (!item || !item.id) return false;
        if (excludeCN) {
          if (Array.isArray(item.origin_country) && item.origin_country.includes("CN")) return false;
          if (mediaType === "movie" && cnMovieIds.has(item.id)) return false;
        }
        return !!(item.poster_path || item.backdrop_path);
      });

    const seen = new Set();
    const merged = [];
    for (const it of filterValid(topRatedList).concat(filterValid(hotList), filterValid(latestList))) {
      if (!seen.has(it.id)) {
        seen.add(it.id);
        merged.push(it);
      }
    }

    if (merged.length < 16) {
      try {
        const widerQuery = Object.assign({}, hotQuery);
        if (mediaType === "tv") widerQuery["air_date.gte"] = monthsAgoISO(6);
        else widerQuery["primary_release_date.gte"] = monthsAgoISO(6);
        const extra = filterValid(await fetchDiscover(mediaType, widerQuery));
        for (const it of extra) {
          if (!seen.has(it.id)) { seen.add(it.id); merged.push(it); }
        }
      } catch (e) {}
    }

    let candidates = merged.map((it) => {
      const title = mediaType === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "");
      const orig = mediaType === "tv" ? (it.original_name || "") : (it.original_title || "");
      const rawDate = (mediaType === "tv" ? it.first_air_date : it.release_date) || "";
      const firstYear = rawDate.slice(0, 4);
      const latestYear = mediaType === "tv" ? todayYear : firstYear;
      const poolHit = lookupDoubanPool(title, orig, firstYear, latestYear, mediaType, null);
      const preScore = computeHotRecentScore(it, mediaType, poolHit, rawDate, today);
      const preRating = (poolHit && poolHit.score)
        ? poolHit.score
        : (typeof it.vote_average === "number" && it.vote_count >= 15 ? it.vote_average : 0);
      return { raw: it, mediaType, title, orig, rawDate, firstYear, latestYear, dbInfo: poolHit, preScore, preRating };
    });

    if (sortMode === "latest_update") {
      candidates.sort((a, b) => {
        if (b.rawDate !== a.rawDate) return b.rawDate.localeCompare(a.rawDate);
        return b.preScore - a.preScore;
      });
    } else if (sortMode === "top_rated") {
      candidates.sort((a, b) => {
        if (b.preRating !== a.preRating) return b.preRating - a.preRating;
        return b.preScore - a.preScore;
      });
    } else {
      candidates.sort((a, b) => b.preScore - a.preScore);
    }

    // 每排精选前 20 部，全部拉齐 TMDB 详情（确保尾部卡片也不漏「全X集」和 imdb_id）
    candidates = candidates.slice(0, 20);

    // 阶段 1B：全量拉取 TMDB 详情（受全局 TMDB_GATE 统一管控）
    const details = mediaType === "tv"
      ? await Promise.all(candidates.map((c) => fetchTvDetailInfo(c.raw.id, isVariety)))
      : await Promise.all(candidates.map((c) => fetchMovieDetailInfo(c.raw.id)));

    // 用精准季号和最新年份再 0ms 复查批量池，收集仍未拿到豆瓣分的条目（前 16 部）
    const missIndices = [];
    for (let i = 0; i < candidates.length; i++) {
      const det = details[i];
      const c = candidates[i];
      if (mediaType === "tv" && det) {
        if (det.airDate) c.latestYear = det.airDate.slice(0, 4) || c.latestYear;
        if (!c.dbInfo || !c.dbInfo.score) {
          const sPool = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, "tv", det.season);
          if (sPool && sPool.score) c.dbInfo = sPool;
        }
      }
      if (i < 16 && (!c.dbInfo || !c.dbInfo.score)) {
        missIndices.push(i);
      }
    }

    // 阶段 2：在全局 DOUBAN_GATE(5并发) 保护下精准查豆瓣（稳拿豆瓣分，不再 403 限流）
    const precisionDouban = await mapWithConcurrency(missIndices, 3, (idx) => {
      const c = candidates[idx];
      const det = details[idx];
      return fetchDoubanPrecision({
        title: c.title,
        origTitle: c.orig,
        imdbId: det && det.imdbId ? det.imdbId : "",
        firstYear: c.firstYear,
        latestYear: c.latestYear,
        mediaType: mediaType,
        seasonNum: (mediaType === "tv" && det) ? det.season : null
      });
    });

    for (let k = 0; k < missIndices.length; k++) {
      const idx = missIndices[k];
      const fb = precisionDouban[k];
      if (!fb) continue;
      const prev = candidates[idx].dbInfo;
      candidates[idx].dbInfo = prev ? {
        score: fb.score || prev.score,
        airedEp: Math.max(fb.airedEp || 0, prev.airedEp || 0) || null,
        totalEp: Math.max(fb.totalEp || 0, prev.totalEp || 0) || null,
        isFinished: !!(fb.isFinished || prev.isFinished),
        inHotPool: !!prev.inHotPool
      } : fb;
    }

    const mapped = candidates.map((c, idx) => {
      const det = idx < details.length ? details[idx] : null;
      return buildVideoItem(c, mediaType, det, c.dbInfo || null, {
        isVariety,
        isMixed: false,
        minReliableVotes,
        today,
        yest
      });
    });

    sortMappedItems(mapped, sortMode);

    const finalItems = mapped.map((e) => e.item);
    if (finalItems.length > 0) {
      CATEGORY_CACHE.set(flightKey, { ts: Date.now(), value: finalItems });
    }
    return finalItems;
  });
}

// ==============================================================================
// 混合双媒体类型流水线（用于「最近更新 · 追更与新片」及「纪录片 · 全部类型」）
// ==============================================================================
async function queryMixedCategory(catKey, tvBaseParams, movieBaseParams, options) {
  const scope = (options && options.scope) || ((tvBaseParams && movieBaseParams) ? "all" : (tvBaseParams ? "tv" : "movie"));
  const page = Math.max(1, parseInt((options && options.page) || 1, 10));
  const sortMode = (options && options.sortMode) || "hot_recent";
  const isRecentUpdates = !!(options && options.isRecentUpdates);
  const recentDays = Math.max(3, Math.min(90, parseInt((options && options.recentDays) || 21, 10)));
  const minVotesTv = tvBaseParams ? (tvBaseParams["vote_count.gte"] || 0) : 0;
  const minVotesMv = movieBaseParams ? (movieBaseParams["vote_count.gte"] || 0) : 0;
  const flightKey = `mix:${catKey}:${scope}:p${page}:d${recentDays}:v${minVotesTv}-${minVotesMv}:${sortMode}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < CATEGORY_TTL_MS) {
    return catCached.value;
  }

  return dedupeFlight(flightKey, async () => {
    const isMixed = scope === "all";
    const isVariety = !!(options && options.isVariety);
    const minReliableVotes = (options && options.minReliableVotes) || 3;
    const today = todayISO();
    const yest = yesterdayISO();
    const todayYear = today.slice(0, 4);
    const windowDays = isRecentUpdates ? recentDays : ((options && options.hotWindowDays) || 150);
    const windowStart = beijingDateShifted(-windowDays);

    const tasks = [];
    const wantTv = (scope === "all" || scope === "tv") && !!tvBaseParams;
    const wantMovie = (scope === "all" || scope === "movie") && !!movieBaseParams;

    if (wantTv) {
      const tvHot = Object.assign({
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "popularity.desc",
        "air_date.gte": windowStart,
        "air_date.lte": today
      }, tvBaseParams);
      const tvLatest = Object.assign({
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "first_air_date.desc",
        "first_air_date.gte": windowStart,
        "first_air_date.lte": today
      }, tvBaseParams);
      tasks.push(
        fetchDiscover("tv", tvHot).then((arr) => arr.map((r) => ({ mediaType: "tv", raw: r }))).catch(() => []),
        fetchDiscover("tv", tvLatest).then((arr) => arr.map((r) => ({ mediaType: "tv", raw: r }))).catch(() => [])
      );
      if (sortMode === "top_rated") {
        tasks.push(
          fetchDiscover("tv", Object.assign({
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "vote_average.desc",
            "first_air_date.lte": today
          }, tvBaseParams, { "vote_count.gte": Math.max(minVotesTv, 20) }))
            .then((arr) => arr.map((r) => ({ mediaType: "tv", raw: r }))).catch(() => [])
        );
      }
    }

    if (wantMovie) {
      const mvHot = Object.assign({
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "popularity.desc",
        "primary_release_date.gte": windowStart,
        "primary_release_date.lte": today
      }, movieBaseParams);
      const mvLatest = Object.assign({
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "primary_release_date.desc",
        "primary_release_date.gte": windowStart,
        "primary_release_date.lte": today
      }, movieBaseParams);
      tasks.push(
        fetchDiscover("movie", mvHot).then((arr) => arr.map((r) => ({ mediaType: "movie", raw: r }))).catch(() => []),
        fetchDiscover("movie", mvLatest).then((arr) => arr.map((r) => ({ mediaType: "movie", raw: r }))).catch(() => [])
      );
      if (sortMode === "top_rated") {
        tasks.push(
          fetchDiscover("movie", Object.assign({
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "vote_average.desc",
            "primary_release_date.lte": today
          }, movieBaseParams, { "vote_count.gte": Math.max(minVotesMv, 20) }))
            .then((arr) => arr.map((r) => ({ mediaType: "movie", raw: r }))).catch(() => [])
        );
      }
    }

    const [lists] = await Promise.all([
      Promise.all(tasks),
      warmDoubanPoolForCategory(catKey).catch(() => {})
    ]);

    const seen = new Set();
    const merged = [];
    for (const group of lists) {
      for (const entry of group) {
        const item = entry && entry.raw;
        if (!item || !item.id || !(item.poster_path || item.backdrop_path)) continue;
        const uid = `${entry.mediaType}:${item.id}`;
        if (!seen.has(uid)) {
          seen.add(uid);
          merged.push(entry);
        }
      }
    }

    let candidates = merged.map((entry) => {
      const mt = entry.mediaType;
      const it = entry.raw;
      const title = mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "");
      const orig = mt === "tv" ? (it.original_name || "") : (it.original_title || "");
      const rawDate = (mt === "tv" ? it.first_air_date : it.release_date) || "";
      const firstYear = rawDate.slice(0, 4);
      const latestYear = mt === "tv" ? todayYear : firstYear;
      const poolHit = lookupDoubanPool(title, orig, firstYear, latestYear, mt, null);
      const preScore = isRecentUpdates
        ? computeRecencyCompositeScore(it, mt, poolHit, rawDate, today)
        : computeHotRecentScore(it, mt, poolHit, rawDate, today);
      const preRating = (poolHit && poolHit.score)
        ? poolHit.score
        : (typeof it.vote_average === "number" && it.vote_count >= 15 ? it.vote_average : 0);
      return { raw: it, mediaType: mt, title, orig, rawDate, firstYear, latestYear, dbInfo: poolHit, preScore, preRating };
    });

    if (isRecentUpdates) {
      candidates.sort((a, b) => {
        if (b.preScore !== a.preScore) return b.preScore - a.preScore;
        return b.rawDate.localeCompare(a.rawDate);
      });
    } else if (sortMode === "latest_update") {
      candidates.sort((a, b) => {
        if (b.rawDate !== a.rawDate) return b.rawDate.localeCompare(a.rawDate);
        return b.preScore - a.preScore;
      });
    } else if (sortMode === "top_rated") {
      candidates.sort((a, b) => {
        if (b.preRating !== a.preRating) return b.preRating - a.preRating;
        return b.preScore - a.preScore;
      });
    } else {
      candidates.sort((a, b) => b.preScore - a.preScore);
    }

    candidates = candidates.slice(0, 20);

    const details = await Promise.all(candidates.map((c) => (
      c.mediaType === "tv"
        ? fetchTvDetailInfo(c.raw.id, isVariety)
        : fetchMovieDetailInfo(c.raw.id)
    )));

    const missIndices = [];
    for (let i = 0; i < candidates.length; i++) {
      const det = details[i];
      const c = candidates[i];
      if (c.mediaType === "tv" && det) {
        if (det.airDate) c.latestYear = det.airDate.slice(0, 4) || c.latestYear;
        if (!c.dbInfo || !c.dbInfo.score) {
          const sPool = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, "tv", det.season);
          if (sPool && sPool.score) c.dbInfo = sPool;
        }
      }
      if (i < 16 && (!c.dbInfo || !c.dbInfo.score)) {
        missIndices.push(i);
      }
    }

    const precisionDouban = await mapWithConcurrency(missIndices, 3, (idx) => {
      const c = candidates[idx];
      const det = details[idx];
      return fetchDoubanPrecision({
        title: c.title,
        origTitle: c.orig,
        imdbId: det && det.imdbId ? det.imdbId : "",
        firstYear: c.firstYear,
        latestYear: c.latestYear,
        mediaType: c.mediaType,
        seasonNum: (c.mediaType === "tv" && det) ? det.season : null
      });
    });

    for (let k = 0; k < missIndices.length; k++) {
      const idx = missIndices[k];
      const fb = precisionDouban[k];
      if (!fb) continue;
      const prev = candidates[idx].dbInfo;
      candidates[idx].dbInfo = prev ? {
        score: fb.score || prev.score,
        airedEp: Math.max(fb.airedEp || 0, prev.airedEp || 0) || null,
        totalEp: Math.max(fb.totalEp || 0, prev.totalEp || 0) || null,
        isFinished: !!(fb.isFinished || prev.isFinished),
        inHotPool: !!prev.inHotPool
      } : fb;
    }

    let mapped = candidates.map((c, idx) => {
      const det = idx < details.length ? details[idx] : null;
      return buildVideoItem(c, c.mediaType, det, c.dbInfo || null, {
        isVariety,
        isMixed,
        isRecentUpdates,
        minReliableVotes,
        today,
        yest
      });
    });

    if (isRecentUpdates) {
      mapped = mapped.filter((e) => !e._sortDate || e._sortDate <= today);
      mapped.sort((a, b) => {
        if (b._finalScore !== a._finalScore) return b._finalScore - a._finalScore;
        return b._sortDate.localeCompare(a._sortDate);
      });
    } else {
      sortMappedItems(mapped, sortMode);
    }

    const finalItems = mapped.map((e) => e.item);
    if (finalItems.length > 0) {
      CATEGORY_CACHE.set(flightKey, { ts: Date.now(), value: finalItems });
    }
    return finalItems;
  });
}

// ==============================================================================
// 1 + 10 私人影院模块入口（全部带异常日志，遵循 ForwardWidget 规范）
// ==============================================================================
async function recentUpdatesLatest(params = {}) {
  try {
    const scope = (params && (params.scope === "tv" || params.scope === "movie" || params.scope === "all"))
      ? params.scope
      : "all";
    const days = Math.max(3, Math.min(90, parseInt((params && params.days) || 21, 10) || 21));
    const minVotes = Math.max(0, Number((params && params.min_votes) != null ? params.min_votes : 3));
    return await queryMixedCategory(
      "recentUpdates",
      { without_genres: "10763,10766", "vote_count.gte": minVotes },
      { "vote_count.gte": Math.max(minVotes, 5) },
      {
        scope,
        page: params.page,
        isRecentUpdates: true,
        recentDays: days,
        minReliableVotes: 2,
        sortMode: "hot_recent"
      }
    );
  } catch (error) {
    console.error("[jcc.private.cinema][recentUpdatesLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function overseasMovieLatest(params = {}) {
  try {
    return await queryHotAndLatest("movie", {
      "vote_count.gte": Number(params.min_votes != null ? params.min_votes : 8)
    }, { catKey: "overseasMovie", page: params.page, excludeCN: true, minReliableVotes: 4, sortMode: params.sort_mode });
  } catch (error) {
    console.error("[jcc.private.cinema][overseasMovieLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function overseasDramaLatest(params = {}) {
  try {
    return await queryHotAndLatest("tv", {
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": Number(params.min_votes != null ? params.min_votes : 5)
    }, { catKey: "overseasDrama", page: params.page, excludeCN: true, minReliableVotes: 3, sortMode: params.sort_mode });
  } catch (error) {
    console.error("[jcc.private.cinema][overseasDramaLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function cnDramaLatest(params = {}) {
  try {
    return await queryHotAndLatest("tv", {
      with_origin_country: "CN",
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": Number(params.min_votes != null ? params.min_votes : 3)
    }, { catKey: "cnDrama", page: params.page, excludeCN: false, minReliableVotes: 2, sortMode: params.sort_mode });
  } catch (error) {
    console.error("[jcc.private.cinema][cnDramaLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function cnMovieLatest(params = {}) {
  try {
    return await queryHotAndLatest("movie", {
      with_origin_country: "CN",
      "vote_count.gte": Number(params.min_votes != null ? params.min_votes : 3)
    }, { catKey: "cnMovie", page: params.page, excludeCN: false, minReliableVotes: 3, sortMode: params.sort_mode });
  } catch (error) {
    console.error("[jcc.private.cinema][cnMovieLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function overseasAnimeLatest(params = {}) {
  try {
    return await queryHotAndLatest("tv", {
      with_genres: "16",
      without_genres: "10763,10766",
      "vote_count.gte": Number(params.min_votes != null ? params.min_votes : 5)
    }, { catKey: "overseasAnime", page: params.page, excludeCN: true, minReliableVotes: 3, sortMode: params.sort_mode });
  } catch (error) {
    console.error("[jcc.private.cinema][overseasAnimeLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function cnAnimeLatest(params = {}) {
  try {
    return await queryHotAndLatest("tv", {
      with_origin_country: "CN",
      with_genres: "16",
      "vote_count.gte": Number(params.min_votes != null ? params.min_votes : 2)
    }, { catKey: "cnAnime", page: params.page, excludeCN: false, minReliableVotes: 2, sortMode: params.sort_mode });
  } catch (error) {
    console.error("[jcc.private.cinema][cnAnimeLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function documentaryLatest(params = {}) {
  try {
    const docType = (params && (params.doc_type === "tv" || params.doc_type === "movie" || params.doc_type === "all"))
      ? params.doc_type
      : "all";
    const minVotes = Math.max(0, Number((params && params.min_votes) != null ? params.min_votes : 3));
    const sortMode = (params && params.sort_mode) || "hot_recent";
    if (docType === "tv") {
      return await queryHotAndLatest("tv", {
        with_genres: "99",
        without_genres: "10763,10766",
        "vote_count.gte": minVotes
      }, { catKey: "documentary", page: params.page, hotWindowDays: 365, minReliableVotes: 2, sortMode });
    }
    if (docType === "movie") {
      return await queryHotAndLatest("movie", {
        with_genres: "99",
        "vote_count.gte": minVotes
      }, { catKey: "documentary", page: params.page, hotWindowDays: 365, minReliableVotes: 2, sortMode });
    }
    return await queryMixedCategory(
      "documentary",
      { with_genres: "99", without_genres: "10763,10766", "vote_count.gte": minVotes },
      { with_genres: "99", "vote_count.gte": minVotes },
      { scope: "all", page: params.page, hotWindowDays: 365, minReliableVotes: 2, sortMode }
    );
  } catch (error) {
    console.error("[jcc.private.cinema][documentaryLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function cnVarietyLatest(params = {}) {
  try {
    return await queryHotAndLatest("tv", {
      with_origin_country: "CN",
      with_genres: "10764|10767",
      "vote_count.gte": Number(params.min_votes != null ? params.min_votes : 1)
    }, { catKey: "cnVariety", page: params.page, excludeCN: false, isVariety: true, minReliableVotes: 2, sortMode: params.sort_mode });
  } catch (error) {
    console.error("[jcc.private.cinema][cnVarietyLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function kidsAnimationLatest(params = {}) {
  try {
    return await queryHotAndLatest("tv", {
      with_genres: "16,10762",
      without_genres: "10763,10766",
      "vote_count.gte": Number(params.min_votes != null ? params.min_votes : 3)
    }, { catKey: "kidsAnimation", page: params.page, excludeCN: false, hotWindowDays: 150, minReliableVotes: 2, sortMode: params.sort_mode });
  } catch (error) {
    console.error("[jcc.private.cinema][kidsAnimationLatest] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}

async function homeBanner(params = {}) {
  try {
    const handlers = {
      recentUpdatesLatest,
      overseasMovieLatest,
      overseasDramaLatest,
      cnDramaLatest,
      cnMovieLatest,
      overseasAnimeLatest,
      cnAnimeLatest,
      documentaryLatest,
      cnVarietyLatest,
      kidsAnimationLatest
    };
    const category = (params && params.category && handlers[params.category])
      ? params.category
      : "overseasMovieLatest";
    const items = await handlers[category]({ page: (params && params.page) || 1 });
    const withBackdrop = items.filter((it) => !!it.backdropPath);
    const chosen = withBackdrop.length >= 5 ? withBackdrop : items;
    return chosen.slice(0, 12);
  } catch (error) {
    console.error("[jcc.private.cinema][homeBanner] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}
