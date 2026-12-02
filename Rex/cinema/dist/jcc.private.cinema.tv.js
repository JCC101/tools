// 私人影院数据模块 (jcc.private.cinema.tv) v1.1.3 · tvOS 原生巨幕版
// 作者：JCC101

WidgetMetadata = {
  "id": "jcc.private.cinema.tv",
  "title": "私人影院 (tvOS)",
  "description": "作者：JCC101｜v1.1.3 Apple TV 原生巨幕版：Emby 最近入库 + 9大精品分类（含纪录片）+ 全局防403豆瓣高命中引擎 + 双源全集判定",
  "author": "JCC101",
  "site": "https://www.themoviedb.org",
  "icon": "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/icon.png",
  "version": "1.1.3",
  "requiredVersion": "0.0.1",
  "globalParams": [
    {
      "name": "emby_url",
      "title": "Emby 服务器地址",
      "description": "可选，填写如 https://emby.example.com 或 http://192.168.1.10:8096（公网域名/公网IP默认HTTPS，局域网私网IP/.local/.lan默认HTTP；不填则第1排自动回退全网追更）",
      "type": "input",
      "value": ""
    },
    {
      "name": "emby_api_key",
      "title": "Emby API Key（优先）",
      "description": "可选，在 Emby 后台 API 密钥中生成；与下方账号密码二选一填写即可（兼容 Jellyfin）",
      "type": "input",
      "value": ""
    },
    {
      "name": "emby_username",
      "title": "Emby 用户名",
      "description": "无 API Key 时用于账号密码登录；若同时填了 API Key（包括搭配 Emby 用户 ID），将严格校验并仅读取该用户名对应的库视图",
      "type": "input",
      "value": ""
    },
    {
      "name": "emby_password",
      "title": "Emby 密码",
      "description": "仅在未使用 API Key 时填写；脚本仅在本地缓存登录后的 Token，不保存明文密码",
      "type": "input",
      "value": ""
    },
    {
      "name": "emby_user_id",
      "title": "Emby 用户 ID（可选）",
      "description": "可选，仅在使用无法列出用户的静态 API Key 时填写（未填用户名时可跳过 /Users 列表直接读取该 ID）",
      "type": "input",
      "value": ""
    }
  ],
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
              "title": "Emby 最近入库（未填Emby则显示全网追更）",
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
        },
        {
          "name": "scope",
          "title": "内容范围（最近入库/纪录片用）",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "全部",
              "value": "all"
            },
            {
              "title": "仅剧集 / 动漫",
              "value": "tv"
            },
            {
              "title": "仅电影",
              "value": "movie"
            }
          ]
        },
        {
          "name": "enrich_douban",
          "title": "豆瓣评分增强（Emby 最近入库用）",
          "type": "enumeration",
          "value": "on",
          "enumOptions": [
            {
              "title": "开启（匹配豆瓣评分与双源全集）",
              "value": "on"
            },
            {
              "title": "关闭（仅 TMDB/Emby 元数据，极速）",
              "value": "off"
            }
          ]
        },
        {
          "name": "allow_title_search",
          "title": "允许片名匹配 TMDB（Emby 最近入库用）",
          "type": "enumeration",
          "value": "on",
          "enumOptions": [
            {
              "title": "开启（本地缺 TMDB/IMDb ID 时按片名+年份查找）",
              "value": "on"
            },
            {
              "title": "关闭（仅使用已有 TMDB/IMDb ID，不外发本地自定义片名）",
              "value": "off"
            }
          ]
        }
      ]
    },
    {
      "id": "recentUpdatesLatest",
      "title": "Emby 最近入库",
      "description": "读取本地 Emby/Jellyfin 媒体库最新入库的电影与剧集（自动匹配 TMDB/豆瓣评分）；未配置 Emby 时自动回退为全网追更与新片",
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
              "title": "仅剧集 / 动漫 / 综艺",
              "value": "tv"
            },
            {
              "title": "仅电影",
              "value": "movie"
            }
          ]
        },
        {
          "name": "enrich_douban",
          "title": "豆瓣评分增强",
          "type": "enumeration",
          "value": "on",
          "enumOptions": [
            {
              "title": "开启（匹配豆瓣评分与双源全集）",
              "value": "on"
            },
            {
              "title": "关闭（仅 TMDB/Emby 元数据，极速）",
              "value": "off"
            }
          ]
        },
        {
          "name": "allow_title_search",
          "title": "允许片名匹配 TMDB",
          "type": "enumeration",
          "value": "on",
          "enumOptions": [
            {
              "title": "开启（本地缺 TMDB/IMDb ID 时按片名+年份查找）",
              "value": "on"
            },
            {
              "title": "关闭（仅使用已有 TMDB/IMDb ID，不外发本地自定义片名）",
              "value": "off"
            }
          ]
        },
        {
          "name": "days",
          "title": "回溯天数（未配Emby兜底用）",
          "type": "input",
          "value": "21"
        },
        {
          "name": "min_votes",
          "title": "最低评分数（未配Emby兜底用）",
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
  const out = [];
  for (let i = 0; i < ids.length && out.length < 2; i++) {
    const name = GENRE_MAP[ids[i]];
    if (name && out.indexOf(name) === -1) out.push(name);
  }
  return out.join("/");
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
      title: d.title || d.original_title || "",
      originalTitle: d.original_title || "",
      firstYear: d.release_date ? String(d.release_date).slice(0, 4) : "",
      releaseDate: d.release_date || "",
      overview: d.overview || "",
      genreIds: Array.isArray(d.genres) ? d.genres.map((g) => g && g.id).filter(Boolean) : [],
      voteAverage: typeof d.vote_average === "number" ? d.vote_average : 0,
      voteCount: typeof d.vote_count === "number" ? d.vote_count : 0,
      rawBackdrop: d.backdrop_path || "",
      rawPoster: d.poster_path || "",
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
      title: d.name || d.original_name || "",
      originalTitle: d.original_name || "",
      firstYear: d.first_air_date ? String(d.first_air_date).slice(0, 4) : "",
      overview: d.overview || "",
      genreIds: Array.isArray(d.genres) ? d.genres.map((g) => g && g.id).filter(Boolean) : [],
      voteAverage: typeof d.vote_average === "number" ? d.vote_average : 0,
      voteCount: typeof d.vote_count === "number" ? d.vote_count : 0,
      rawBackdrop: d.backdrop_path || "",
      rawPoster: d.poster_path || "",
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
  if (typeof doubanScore === "number" && isFinite(doubanScore) && doubanScore > 0 && doubanScore <= 10) {
    const val = Number(doubanScore.toFixed(1));
    if (val > 0 && val <= 10) {
      return { score: val, source: "豆瓣", tag: `豆瓣 ${val.toFixed(1)}` };
    }
  }
  const votes = (typeof tmdbVoteCount === "number" && isFinite(tmdbVoteCount)) ? tmdbVoteCount : 0;
  const avg = (typeof tmdbVoteAvg === "number" && isFinite(tmdbVoteAvg)) ? tmdbVoteAvg : 0;
  if (avg > 0 && avg <= 10) {
    const val = Number(avg.toFixed(1));
    if (val > 0 && val <= 10) {
      if (avg < 9.8 && votes >= minReliableVotes) {
        return { score: val, source: "TMDB", tag: `TMDB ${val.toFixed(1)}` };
      }
      if (avg >= 9.8 && votes >= Math.max(15, minReliableVotes * 3)) {
        return { score: val, source: "TMDB", tag: `TMDB ${val.toFixed(1)}` };
      }
    }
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
      mapSetBounded(CATEGORY_CACHE, flightKey, { ts: Date.now(), value: finalItems }, 120);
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
      mapSetBounded(CATEGORY_CACHE, flightKey, { ts: Date.now(), value: finalItems }, 120);
    }
    return finalItems;
  });
}

// ==============================================================================
// Emby / Jellyfin 最近入库引擎（支持 API Key 与 账号密码，本地存储 Token 永不存明文密码）
// ==============================================================================
const EMBY_CATEGORY_TTL_MS = 2 * 60 * 1000;
const EMBY_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const EMBY_SERIES_CACHE = new Map();
const EMBY_SERVER_CACHE = new Map();
const EMBY_SESSION_MEM = new Map();
const EMBY_FEED_STATE = new Map();
const EMBY_FEED_LOCKS = new Map();

function runWithFeedLock(feedKey, fn) {
  const prev = EMBY_FEED_LOCKS.get(feedKey) || Promise.resolve();
  const next = prev.catch(() => {}).then(fn);
  const cleanup = next.catch(() => {}).finally(() => {
    if (EMBY_FEED_LOCKS.get(feedKey) === cleanup) {
      EMBY_FEED_LOCKS.delete(feedKey);
    }
  });
  EMBY_FEED_LOCKS.set(feedKey, cleanup);
  return next;
}

function storageGetJson(key) {
  try {
    if (typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.get === "function") {
      const val = Widget.storage.get(key);
      if (!val) return null;
      if (typeof val === "string") {
        try { return JSON.parse(val); } catch (e) { return null; }
      }
      return (typeof val === "object") ? val : null;
    }
  } catch (e) {}
  return null;
}

function storageSetJson(key, obj) {
  try {
    if (typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.set === "function") {
      Widget.storage.set(key, JSON.stringify(obj));
    }
  } catch (e) {}
}

function storageRemoveSafe(key) {
  try {
    if (typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.remove === "function") {
      Widget.storage.remove(key);
    }
  } catch (e) {}
}

function simpleFingerprint(str) {
  const s = String(str || "");
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}`;
}

function parseStrictIpv4(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(host || ""));
  if (!m) return null;
  const parts = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  for (let i = 0; i < 4; i++) {
    if (parts[i] < 0 || parts[i] > 255) return null;
  }
  return parts;
}

function isLanOrLoopbackHost(hostNoPort) {
  const h = String(hostNoPort || "").toLowerCase();
  if (!h) return false;
  if (h === "localhost" || h === "[::1]" || h === "::1") return true;
  if (/\.local$|\.lan$/i.test(h)) return true;
  const bare6 = h.replace(/^\[|\]$/g, "");
  if (bare6 === "::1" || /^(?:f[cd][0-9a-f]{2}|fe80):/i.test(bare6)) return true;
  const ip = parseStrictIpv4(h);
  if (ip) {
    if (ip[0] === 127) return true;
    if (ip[0] === 10) return true;
    if (ip[0] === 192 && ip[1] === 168) return true;
    if (ip[0] === 172 && ip[1] >= 16 && ip[1] <= 31) return true;
    if (ip[0] === 169 && ip[1] === 254) return true;
    if (ip[0] === 100 && ip[1] >= 64 && ip[1] <= 127) return true;
    return false;
  }
  return false;
}

function normalizeEmbyServerUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return { serverKey: "", candidates: [] };
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return { serverKey: "", candidates: [] };
  }
  let base = trimmed.replace(/[?#][\s\S]*$/, "").replace(/\/+$/, "");
  if (!base || /^https?:$/i.test(base)) return { serverKey: "", candidates: [] };
  if (!/^https?:\/\//i.test(base)) {
    const firstSeg = base.split("/")[0];
    const noAuth = firstSeg.includes("@") ? firstSeg.slice(firstSeg.lastIndexOf("@") + 1) : firstSeg;
    const hostNoPort = noAuth.startsWith("[")
      ? noAuth.replace(/(\]).*$/, "$1")
      : noAuth.replace(/:\d+$/, "");
    if (!hostNoPort || /^[.:]+$/.test(hostNoPort) || /^https?:$/i.test(hostNoPort)) {
      return { serverKey: "", candidates: [] };
    }
    base = `${isLanOrLoopbackHost(hostNoPort) ? "http" : "https"}://${base}`;
  }
  const m = base.match(/^(https?):\/\/([^/\s]+)(.*)$/i);
  if (!m) return { serverKey: "", candidates: [] };
  const scheme = m[1].toLowerCase();
  const rawAuthority = m[2];
  const authority = rawAuthority.includes("@")
    ? rawAuthority.slice(rawAuthority.lastIndexOf("@") + 1)
    : rawAuthority;
  const hostCheck = authority.startsWith("[")
    ? authority.replace(/(\]).*$/, "$1")
    : authority.replace(/:\d+$/, "");
  const nonV6PortTail = authority.replace(/^\[[^\]]+\]/, "");
  if (!authority || !hostCheck || /^[.:]+$/.test(hostCheck) || /^https?:$/i.test(authority)) {
    return { serverKey: "", candidates: [] };
  }
  if (authority.startsWith("[") ? (!/^\[\S+\](?::\d+)?$/.test(authority)) : (nonV6PortTail.includes(":") && !/:\d+$/.test(nonV6PortTail))) {
    return { serverKey: "", candidates: [] };
  }
  const pathPart = (m[3] || "").replace(/\/+$/, "");
  const cleanBase = `${scheme}://${authority}${pathPart}`;
  // Preserve URL path case sensitivity while normalizing scheme & host for cache key
  const serverKey = `${scheme}://${authority.toLowerCase()}${pathPart}`;
  const pathNoEmby = pathPart.replace(/\/emby$/i, "");
  const rootBase = `${scheme}://${authority}${pathNoEmby}`;
  const embyBase = `${rootBase}/emby`;
  const candidates = /\/emby$/i.test(pathPart)
    ? [cleanBase, rootBase]
    : [embyBase, cleanBase];
  return { serverKey, candidates };
}

let EMBY_DEVICE_ID_MEM = "";
function getEmbyDeviceId() {
  if (EMBY_DEVICE_ID_MEM) return EMBY_DEVICE_ID_MEM;
  const prefix = IS_TVOS ? "rex-cinema-tvos-" : "rex-cinema-ios-";
  const key = IS_TVOS ? "emby_dev_id_tvos" : "emby_dev_id_ios";
  const saved = storageGetJson(key);
  if (saved && typeof saved.id === "string" && saved.id) {
    EMBY_DEVICE_ID_MEM = saved.id;
    return EMBY_DEVICE_ID_MEM;
  }
  const created = `${prefix}${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  EMBY_DEVICE_ID_MEM = created;
  storageSetJson(key, { id: created });
  return created;
}

function buildEmbyHeaders(token, isJson, product) {
  const scheme = product === "jellyfin" ? "MediaBrowser" : "Emby";
  const devId = getEmbyDeviceId();
  const cleanToken = String(token || "").replace(/[\r\n"]/g, "").trim();
  const authHeader = cleanToken
    ? `${scheme} Client="Rex", Device="RexWidget", DeviceId="${devId}", Version="1.1.3", Token="${cleanToken}"`
    : `${scheme} Client="Rex", Device="RexWidget", DeviceId="${devId}", Version="1.1.3"`;
  const headers = {
    Accept: "application/json",
    "X-Emby-Authorization": authHeader,
    Authorization: authHeader
  };
  if (cleanToken) headers["X-Emby-Token"] = cleanToken;
  if (isJson) headers["Content-Type"] = "application/json";
  return headers;
}

async function embyRequestJson(method, url, body, headers, timeoutMs, params) {
  if (typeof Widget === "undefined" || !Widget.http) {
    return { ok: false, status: 0, data: null };
  }
  const fn = method === "POST" ? Widget.http.post : Widget.http.get;
  if (typeof fn !== "function") {
    return { ok: false, status: 0, data: null };
  }
  const ms = timeoutMs || 4500;
  try {
    const reqOpts = { headers: headers || {}, timeout: ms };
    if (params) reqOpts.params = params;
    const rawPromise = (method === "POST")
      ? Widget.http.post(url, body, reqOpts)
      : Widget.http.get(url, reqOpts);

    let resp;
    if (typeof setTimeout === "function") {
      resp = await new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
          if (!settled) { settled = true; resolve({ __timeout: true }); }
        }, ms + 400);
        Promise.resolve(rawPromise).then(
          (val) => { if (!settled) { settled = true; clearTimeout(timer); resolve(val); } },
          (err) => { if (!settled) { settled = true; clearTimeout(timer); reject(err); } }
        );
      });
    } else {
      resp = await rawPromise;
    }
    if (resp && resp.__timeout) {
      return { ok: false, status: 0, timeout: true, data: null };
    }
    if (!resp || typeof resp !== "object") {
      return { ok: false, status: 0, data: null };
    }
    const rawStatus = resp.status !== undefined ? resp.status : resp.statusCode;
    const status = rawStatus === undefined ? 200 : Number(rawStatus);
    if (!isFinite(status) || status <= 0) {
      return { ok: false, status: 0, data: null };
    }
    const data = parseJsonSafe(resp);
    return { ok: status >= 200 && status < 300, status, data };
  } catch (err) {
    const msg = err && err.message ? String(err.message) : "";
    let errStatus = Number(err && (err.status || err.statusCode || (err.response && err.response.status)) || 0);
    if ((!isFinite(errStatus) || errStatus <= 0) && msg) {
      const m = msg.match(/(?:^|\b(?:http|status|code)[\s:=]+)([45]\d\d)\b/i);
      if (m) errStatus = parseInt(m[1], 10);
    }
    if (!isFinite(errStatus) || errStatus < 0) errStatus = 0;
    const isTimeout = /timeout|timed\s*out|abort/i.test(msg);
    return { ok: false, status: errStatus, timeout: isTimeout, data: null, error: err };
  }
}

async function probeEmbyServer(candidates, serverKey) {
  const cached = cacheGet(EMBY_SERVER_CACHE, serverKey);
  if (cached.hit && cached.value && cached.value.probed) {
    return cached.value;
  }
  return dedupeFlight(`eprobe:${serverKey}`, async () => {
    for (const apiBase of candidates) {
      const res = await embyRequestJson(
        "GET",
        `${apiBase}/System/Info/Public`,
        null,
        { Accept: "application/json" },
        3500
      );
      if (res.ok && res.data && (res.data.Id || res.data.ServerName || res.data.ProductName)) {
        const prodName = String(res.data.ProductName || "");
        const srvName = String(res.data.ServerName || "");
        let product = "emby";
        if (/jellyfin/i.test(prodName) || /jellyfin/i.test(srvName)) product = "jellyfin";
        else if (/emby/i.test(prodName) || /emby/i.test(srvName)) product = "emby";
        else if (res.data.StartupWizardCompleted !== undefined && res.data.WanAddress === undefined) product = "jellyfin";
        const info = { apiBase, product, probed: true };
        cacheSet(EMBY_SERVER_CACHE, serverKey, info, CACHE_TTL_MS);
        return info;
      }
    }
    return { apiBase: null, product: "emby", probed: false };
  });
}

function invalidateEmbySessionIfMatches(sessKey, failedToken) {
  if (!sessKey || !failedToken) return;
  const mem = EMBY_SESSION_MEM.get(sessKey);
  if (mem && mem.token === failedToken) {
    EMBY_SESSION_MEM.delete(sessKey);
  }
  const stored = storageGetJson(sessKey);
  if (stored && stored.token === failedToken) {
    storageRemoveSafe(sessKey);
  }
}

function parseIsoMs(isoStr) {
  if (!isoStr) return 0;
  const ms = Date.parse(String(isoStr).trim());
  return isNaN(ms) ? 0 : ms;
}

function isoToBeijingDate(isoStr) {
  if (!isoStr) return "";
  const s = String(isoStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const ms = Date.parse(s);
  if (!isNaN(ms)) {
    const d = new Date(ms + 8 * 3600 * 1000);
    return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  }
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : "";
}

function getEmbyProviderId(item, keyName) {
  if (!item || !item.ProviderIds || typeof item.ProviderIds !== "object") return "";
  const target = keyName.toLowerCase();
  for (const k of Object.keys(item.ProviderIds)) {
    if (k.toLowerCase() === target && item.ProviderIds[k] != null) {
      return String(item.ProviderIds[k]).trim();
    }
  }
  return "";
}

async function resolveEmbySession(cfg, failedToken) {
  const { serverKey, candidates } = normalizeEmbyServerUrl(cfg.serverUrl);
  if (!candidates.length) {
    throw new Error("未配置 Emby 服务器地址或地址格式无效");
  }

  const probe = await probeEmbyServer(candidates, serverKey);
  const basesToTry = (probe.probed && probe.apiBase) ? [probe.apiBase] : candidates;
  const inferProduct = (apiBase) => (probe.probed ? probe.product : (/\/emby$/i.test(apiBase) ? "emby" : "jellyfin"));

  if (cfg.apiKey) {
    if (cfg.username) {
      const staleKey = `emby_sess:${serverKey}:${cfg.username.toLowerCase()}`;
      if (EMBY_SESSION_MEM.has(staleKey) || storageGetJson(staleKey)) {
        EMBY_SESSION_MEM.delete(staleKey);
        storageRemoveSafe(staleKey);
      }
    }
    let lastAuthStatus = 0;
    let lastHttpStatus = 0;
    let sawTimeout = false;

    if (cfg.userId) {
      if (probe.probed && !cfg.username) {
        return { apiBase: probe.apiBase, product: probe.product, token: cfg.apiKey, userId: String(cfg.userId), authMode: "apikey" };
      }
      for (const apiBase of basesToTry) {
        const product = inferProduct(apiBase);
        const headers = buildEmbyHeaders(cfg.apiKey, false, product);
        const userRes = await embyRequestJson("GET", `${apiBase}/Users/${encodeURIComponent(cfg.userId)}`, null, headers, 4000);
        if (userRes.ok && userRes.data && userRes.data.Id) {
          if (cfg.username) {
            const actualName = String(userRes.data.Name || "");
            if (actualName.toLowerCase() !== cfg.username.toLowerCase()) {
              throw new Error(`Emby 用户 ID "${cfg.userId}" 对应用户 "${actualName || "未知"}" 与指定的 "${cfg.username}" 不匹配`);
            }
          }
          return { apiBase, product, token: cfg.apiKey, userId: String(cfg.userId), authMode: "apikey" };
        }
        if (userRes.timeout) sawTimeout = true;
        if (userRes.status === 401 || userRes.status === 403) {
          lastAuthStatus = userRes.status;
          if (cfg.username) {
            const meRes = await embyRequestJson("GET", `${apiBase}/Users/Me`, null, headers, 4000);
            if (meRes.ok && meRes.data && meRes.data.Id) {
              const actualName = String(meRes.data.Name || "");
              if (String(meRes.data.Id) !== String(cfg.userId) || actualName.toLowerCase() !== cfg.username.toLowerCase()) {
                throw new Error(`Emby 密钥所属用户 "${actualName || "未知"}" 与指定的用户或 ID 不匹配`);
              }
              return { apiBase, product, token: cfg.apiKey, userId: String(cfg.userId), authMode: "apikey" };
            }
            if (meRes.status === 400) {
              throw new Error("静态 API Key 无法校验用户名（HTTP 400），请清空用户名或改用管理员 Key");
            }
            if (meRes.status === 401 || meRes.status === 403) lastAuthStatus = meRes.status;
            else if (meRes.status >= 500 || meRes.status === 429) lastHttpStatus = meRes.status;
            if (meRes.timeout) sawTimeout = true;
            if (probe.probed) break;
          } else {
            const itemsProbe = await embyRequestJson("GET", `${apiBase}/Users/${encodeURIComponent(cfg.userId)}/Items`, null, headers, 3500, { Limit: 1, Recursive: "false" });
            if (itemsProbe.ok) {
              return { apiBase, product, token: cfg.apiKey, userId: String(cfg.userId), authMode: "apikey" };
            }
            if (itemsProbe.status === 401 || itemsProbe.status === 403) {
              lastAuthStatus = itemsProbe.status;
              if (probe.probed) break;
            } else if (itemsProbe.status >= 500 || itemsProbe.status === 429 || itemsProbe.status === 400) {
              lastHttpStatus = itemsProbe.status;
            }
            if (itemsProbe.timeout) sawTimeout = true;
          }
        } else if (userRes.status === 404 && !cfg.username) {
          const itemsProbe = await embyRequestJson("GET", `${apiBase}/Users/${encodeURIComponent(cfg.userId)}/Items`, null, headers, 3500, { Limit: 1, Recursive: "false" });
          if (itemsProbe.ok) {
            return { apiBase, product, token: cfg.apiKey, userId: String(cfg.userId), authMode: "apikey" };
          }
          if (itemsProbe.status === 401 || itemsProbe.status === 403) lastAuthStatus = itemsProbe.status;
          else if (itemsProbe.status >= 500 || itemsProbe.status === 429 || itemsProbe.status === 400) lastHttpStatus = itemsProbe.status;
          if (itemsProbe.timeout) sawTimeout = true;
        } else if (userRes.status >= 500 || userRes.status === 429 || userRes.status === 400) {
          lastHttpStatus = userRes.status;
        }
      }
      if (lastHttpStatus >= 500 || lastHttpStatus === 429 || lastHttpStatus === 400) {
        throw new Error(`Emby 认证请求失败（HTTP ${lastHttpStatus}）`);
      }
      if (lastAuthStatus === 401 || lastAuthStatus === 403) {
        throw new Error(`Emby API Key 无效或无权限（${lastAuthStatus}）`);
      }
      if (sawTimeout) {
        throw new Error("连接 Emby 服务器超时，请检查地址与网络连通性");
      }
      throw new Error("无法连接 Emby 服务器，请检查地址与网络连通性");
    }

    for (const apiBase of basesToTry) {
      const product = inferProduct(apiBase);
      const headers = buildEmbyHeaders(cfg.apiKey, false, product);
      const usersRes = await embyRequestJson("GET", `${apiBase}/Users`, null, headers, 4000);
      if (usersRes.ok && Array.isArray(usersRes.data)) {
        let chosen = null;
        if (cfg.username) {
          const uname = cfg.username.toLowerCase();
          chosen = usersRes.data.find((u) => u && u.Name && String(u.Name).toLowerCase() === uname) || null;
          if (!chosen || !chosen.Id) {
            throw new Error(`Emby 未找到指定用户 "${cfg.username}"`);
          }
        } else {
          chosen = usersRes.data.find((u) => u && u.Id && !(u.Policy && u.Policy.IsDisabled)) || usersRes.data[0];
          if (!chosen || !chosen.Id) {
            throw new Error("Emby 未找到可用用户，请在全局参数中填写 Emby 用户 ID");
          }
        }
        return { apiBase, product, token: cfg.apiKey, userId: String(chosen.Id), authMode: "apikey" };
      }
      if (usersRes.timeout) sawTimeout = true;
      if (usersRes.status === 401 || usersRes.status === 403) {
        lastAuthStatus = usersRes.status;
        const meRes = await embyRequestJson("GET", `${apiBase}/Users/Me`, null, headers, 4000);
        if (meRes.ok && meRes.data && meRes.data.Id) {
          if (cfg.username) {
            const actualName = String(meRes.data.Name || "");
            if (actualName.toLowerCase() !== cfg.username.toLowerCase()) {
              throw new Error(`Emby 密钥所属用户 "${actualName || "未知"}" 与指定的 "${cfg.username}" 不匹配`);
            }
          }
          return { apiBase, product, token: cfg.apiKey, userId: String(meRes.data.Id), authMode: "apikey" };
        }
        if (meRes.timeout) sawTimeout = true;
        if (meRes.status === 400) {
          throw new Error("静态 API Key 未绑定用户且无法列出用户（HTTP 400），请填写 Emby 用户 ID 或改用管理员 Key / 账号密码");
        }
        if (meRes.status === 401 || meRes.status === 403) {
          lastAuthStatus = meRes.status;
          if (probe.probed) break;
        } else if (meRes.status >= 500 || meRes.status === 429) {
          lastHttpStatus = meRes.status;
        } else if (meRes.status === 404 && probe.probed) {
          break;
        }
      } else if (usersRes.status >= 500 || usersRes.status === 429 || usersRes.status === 400) {
        lastHttpStatus = usersRes.status;
      }
    }
    if (lastHttpStatus >= 500 || lastHttpStatus === 429 || lastHttpStatus === 400) {
      throw new Error(`Emby 认证请求失败（HTTP ${lastHttpStatus}）`);
    }
    if (lastAuthStatus === 401 || lastAuthStatus === 403) {
      throw new Error(`Emby API Key 无效或无权限（${lastAuthStatus}）`);
    }
    if (sawTimeout) {
      throw new Error("连接 Emby 服务器超时，请检查地址与网络连通性");
    }
    throw new Error("无法连接 Emby 服务器，请检查地址与网络连通性");
  }

  if (cfg.username) {
    const sessKey = `emby_sess:${serverKey}:${cfg.username.toLowerCase()}`;
    const makeCredHash = (salt) => simpleFingerprint(`${sessKey}|${salt}|${cfg.password || ""}`);
    const badTok = (typeof failedToken === "string" && failedToken) ? failedToken : "";

    const readValidCached = () => {
      const mem = EMBY_SESSION_MEM.get(sessKey);
      if (mem) {
        const expired = !mem.ts || (Date.now() - mem.ts) >= EMBY_SESSION_TTL_MS;
        const hashOk = !!(mem.credSalt && mem.credHash === makeCredHash(mem.credSalt));
        if (expired || !hashOk) {
          EMBY_SESSION_MEM.delete(sessKey);
          storageRemoveSafe(sessKey);
        } else if (mem.token && mem.userId && mem.apiBase) {
          return mem;
        }
      }
      const stored = storageGetJson(sessKey);
      if (stored) {
        const expired = !stored.ts || (Date.now() - stored.ts) >= EMBY_SESSION_TTL_MS;
        const hashOk = !!(stored.credSalt && stored.credHash === makeCredHash(stored.credSalt));
        if (expired || !hashOk) {
          storageRemoveSafe(sessKey);
        } else if (stored.token && stored.userId && stored.apiBase) {
          mapSetBounded(EMBY_SESSION_MEM, sessKey, stored, 32);
          return stored;
        }
      }
      return null;
    };

    const hitNow = readValidCached();
    if (hitNow && (!badTok || hitNow.token !== badTok) && failedToken !== true) {
      return {
        apiBase: hitNow.apiBase,
        product: hitNow.product || inferProduct(hitNow.apiBase),
        token: hitNow.token,
        userId: String(hitNow.userId),
        authMode: "password",
        sessKey
      };
    }
    if (badTok) {
      invalidateEmbySessionIfMatches(sessKey, badTok);
    } else if (failedToken === true) {
      EMBY_SESSION_MEM.delete(sessKey);
      storageRemoveSafe(sessKey);
    }

    return dedupeFlight(`emby_auth:${sessKey}`, async () => {
      const hitAgain = readValidCached();
      if (hitAgain && (!badTok || hitAgain.token !== badTok)) {
        return {
          apiBase: hitAgain.apiBase,
          product: hitAgain.product || inferProduct(hitAgain.apiBase),
          token: hitAgain.token,
          userId: String(hitAgain.userId),
          authMode: "password",
          sessKey
        };
      }

      let lastAuthStatus = 0;
      let lastHttpStatus = 0;
      let sawTimeout = false;
      const payload = JSON.stringify({ Username: cfg.username, Pw: cfg.password || "" });
      for (const apiBase of basesToTry) {
        const product = inferProduct(apiBase);
        const authRes = await embyRequestJson(
          "POST",
          `${apiBase}/Users/AuthenticateByName`,
          payload,
          buildEmbyHeaders("", true, product),
          4500
        );
        if (authRes.ok && authRes.data && authRes.data.AccessToken && authRes.data.User && authRes.data.User.Id) {
          const credSalt = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
          const record = {
            token: String(authRes.data.AccessToken),
            userId: String(authRes.data.User.Id),
            apiBase,
            product,
            credSalt,
            credHash: makeCredHash(credSalt),
            ts: Date.now()
          };
          mapSetBounded(EMBY_SESSION_MEM, sessKey, record, 32);
          storageSetJson(sessKey, record);
          return {
            apiBase: record.apiBase,
            product: record.product,
            token: record.token,
            userId: record.userId,
            authMode: "password",
            sessKey
          };
        }
        if (authRes.timeout) sawTimeout = true;
        if (authRes.status === 401 || authRes.status === 403) {
          lastAuthStatus = authRes.status;
          if (probe.probed) break;
        } else if (authRes.status >= 500 || authRes.status === 429 || authRes.status === 400) {
          lastHttpStatus = authRes.status;
        }
      }
      if (lastHttpStatus >= 500 || lastHttpStatus === 429 || lastHttpStatus === 400) {
        throw new Error(`Emby 登录失败（HTTP ${lastHttpStatus}）`);
      }
      if (lastAuthStatus === 403) {
        throw new Error("Emby 账号被禁用或无权限登录（403）");
      }
      if (lastAuthStatus === 401) {
        throw new Error("Emby 用户名或密码错误（401）");
      }
      if (sawTimeout) {
        throw new Error("Emby 登录超时：请检查服务器状态或网络连通性");
      }
      throw new Error("Emby 登录失败：无法连接服务器，请检查地址与网络连通性");
    });
  }

  throw new Error("已填写 Emby 地址，请在模块设置中补全 API Key 或用户名密码");
}

async function fetchEmbyItemsBatch(session, scope, startIndex, limit) {
  const includeTypes = scope === "movie" ? "Movie" : (scope === "tv" ? "Episode" : "Movie,Episode");
  const fields = "ProviderIds,Overview,Genres,DateCreated,PremiereDate,ProductionYear,CommunityRating,SeriesId,SeriesName,SeriesPrimaryImageTag,ParentIndexNumber,IndexNumber";
  const headers = buildEmbyHeaders(session.token, false, session.product);
  const url = `${session.apiBase}/Users/${encodeURIComponent(session.userId)}/Items`;

  const res = await embyRequestJson("GET", url, null, headers, 4500, {
    Recursive: "true",
    IncludeItemTypes: includeTypes,
    IsVirtualItem: "false",
    SortBy: "DateCreated,SortName",
    SortOrder: "Descending",
    StartIndex: startIndex,
    Limit: limit,
    EnableImages: "true",
    Fields: fields
  });
  if (res.status === 401) return { unauthorized: true };
  if (res.status === 403) return { forbidden: true };
  if (!res.ok || !res.data || !Array.isArray(res.data.Items)) {
    return { error: true, status: res.status || 0, timeout: !!res.timeout };
  }
  return {
    ok: true,
    items: res.data.Items,
    total: typeof res.data.TotalRecordCount === "number" ? res.data.TotalRecordCount : null
  };
}

async function fetchEmbySeriesMeta(session, seriesId) {
  const cacheKey = `${session.apiBase}:${session.userId}:${seriesId}`;
  const cached = cacheGet(EMBY_SERIES_CACHE, cacheKey);
  if (cached.hit && cached.value && cached.value.Id) {
    return { ok: true, data: cached.value };
  }

  return dedupeFlight(`eseries:${cacheKey}:${simpleFingerprint(session.token)}`, async () => {
    const res = await embyRequestJson(
      "GET",
      `${session.apiBase}/Users/${encodeURIComponent(session.userId)}/Items/${encodeURIComponent(seriesId)}`,
      null,
      buildEmbyHeaders(session.token, false, session.product),
      3600,
      { Fields: "ProviderIds,Overview,Genres,DateCreated,PremiereDate,ProductionYear,CommunityRating" }
    );
    if (res.ok && res.data && res.data.Id) {
      cacheSet(EMBY_SERIES_CACHE, cacheKey, res.data, CACHE_TTL_MS);
      return { ok: true, data: res.data };
    }
    if (res.status === 404) return { ok: false, notFound: true };
    if (res.status === 401) return { ok: false, unauthorized: true };
    if (res.status === 403) return { ok: false, forbidden: true };
    return { ok: false, transientError: true, status: res.status || 0, timeout: !!res.timeout };
  });
}

async function resolveTmdbIdForEmbyEntry(entry, allowTitleSearch) {
  if (entry.tmdbId && /^\d+$/.test(String(entry.tmdbId))) {
    return String(entry.tmdbId);
  }
  if (entry.imdbId && /^tt\d+$/i.test(entry.imdbId)) {
    const findData = await tmdbGetSafe(`find/${encodeURIComponent(entry.imdbId)}`, {
      external_source: "imdb_id",
      language: "zh-CN"
    }, 3200);
    if (findData) {
      const arr = entry.mediaType === "tv" ? findData.tv_results : findData.movie_results;
      if (Array.isArray(arr) && arr[0] && arr[0].id) {
        return String(arr[0].id);
      }
    }
  }
  if (!allowTitleSearch) return "";

  const queries = [];
  if (entry.title) queries.push(entry.title);
  if (entry.originalTitle && normalizeStrict(entry.originalTitle) !== normalizeStrict(entry.title)) {
    queries.push(entry.originalTitle);
  }
  const hasEntryYear = !!(entry.year && /^\d{4}$/.test(entry.year));
  const entryYearNum = hasEntryYear ? Number(entry.year) : NaN;

  for (const q of queries) {
    const searchParams = {
      query: q,
      language: "zh-CN",
      page: 1
    };
    if (hasEntryYear) {
      if (entry.mediaType === "tv") searchParams.first_air_date_year = entry.year;
      else searchParams.year = entry.year;
    }
    const searchData = await tmdbGetSafe(`search/${entry.mediaType}`, searchParams, 3000);
    const results = (searchData && Array.isArray(searchData.results)) ? searchData.results : [];
    const scored = [];
    for (const r of results.slice(0, 10)) {
      if (!r || !r.id) continue;
      const rTitle = entry.mediaType === "tv" ? (r.name || r.original_name || "") : (r.title || r.original_title || "");
      const rOrig = entry.mediaType === "tv" ? (r.original_name || "") : (r.original_title || "");
      const strength = Math.max(
        titleMatchStrength(rTitle, entry.title, entry.originalTitle),
        titleMatchStrength(rOrig, entry.title, entry.originalTitle)
      );
      if (strength < 2) continue;
      const rDate = (entry.mediaType === "tv" ? r.first_air_date : r.release_date) || "";
      const rYear = /^\d{4}/.test(rDate) ? rDate.slice(0, 4) : "";
      if (hasEntryYear) {
        if (!rYear || Math.abs(Number(rYear) - entryYearNum) > 1) continue;
      }
      const yearDist = (hasEntryYear && rYear) ? Math.abs(Number(rYear) - entryYearNum) : 0;
      scored.push({
        id: String(r.id),
        strength,
        year: rYear,
        yearDist,
        voteCount: typeof r.vote_count === "number" ? r.vote_count : 0
      });
    }
    if (scored.length === 0) continue;
    scored.sort((a, b) => {
      if (a.yearDist !== b.yearDist) return a.yearDist - b.yearDist;
      if (b.strength !== a.strength) return b.strength - a.strength;
      return b.voteCount - a.voteCount;
    });
    if (!hasEntryYear && scored.length >= 2) {
      const topStrength = scored[0].strength;
      const sameStrength = scored.filter((c) => c.strength === topStrength);
      const distinctYears = new Set(sameStrength.map((c) => c.year).filter(Boolean));
      if (distinctYears.size >= 2) {
        // Reject ambiguous matches across multiple candidate years when local entry lacks a release year
        return "";
      }
    }
    return scored[0].id;
  }
  return "";
}

function buildEmbyImageUrl(session, itemId, imageType, tag, maxWidth) {
  if (!session || !session.apiBase || !itemId || !tag) return "";
  if (imageType === "Backdrop") {
    return `${session.apiBase}/Items/${encodeURIComponent(itemId)}/Images/Backdrop/0?maxWidth=${maxWidth}&quality=90&tag=${encodeURIComponent(tag)}`;
  }
  return `${session.apiBase}/Items/${encodeURIComponent(itemId)}/Images/Primary?maxWidth=${maxWidth}&quality=90&tag=${encodeURIComponent(tag)}`;
}

function buildEmbyVideoItem(entry, det, dbInfo, options) {
  const isTv = entry.mediaType === "tv";
  const isMixed = !!(options && options.isMixed);
  const minReliableVotes = (options && options.minReliableVotes) || 2;
  const today = (options && options.today) || todayISO();
  const yest = (options && options.yest) || yesterdayISO();
  const todayYear = today.slice(0, 4);

  const calibratedTv = isTv ? buildCalibratedTvStatus(det, dbInfo, false) : null;
  const isBackfillOlderSeason = !!(isTv && entry.seasonNum && det && det.season && entry.seasonNum !== det.season);
  const showSeasonPrefix = !!(entry.seasonNum && (entry.seasonNum > 1 || (isBackfillOlderSeason && det && det.season > 1)));
  const sPrefix = showSeasonPrefix
    ? (IS_TVOS ? `S${entry.seasonNum}` : `S${entry.seasonNum} `)
    : "";

  let epLabel = "";
  if (isTv) {
    if (isBackfillOlderSeason) {
      if (entry.addedChildCount && entry.addedChildCount > 1) {
        epLabel = `${sPrefix}新入${entry.addedChildCount}集`;
      } else if (entry.epNum) {
        epLabel = `${sPrefix}更至${entry.epNum}集`;
      } else {
        epLabel = `${sPrefix}新入1集`;
      }
    } else {
      epLabel = calibratedTv && calibratedTv.epLabel ? calibratedTv.epLabel : "";
      if (!epLabel) {
        if (entry.epNum) epLabel = `${sPrefix}更至${entry.epNum}集`;
        else if (entry.addedChildCount && entry.addedChildCount > 0) epLabel = `${sPrefix}新入${entry.addedChildCount}集`;
      }
    }
  }

  let reliable = pickReliableRating(
    dbInfo ? dbInfo.score : null,
    det ? det.voteAverage : 0,
    det ? det.voteCount : 0,
    minReliableVotes
  );
  if (!reliable.score && typeof entry.communityRating === "number" && isFinite(entry.communityRating) && entry.communityRating > 0 && entry.communityRating <= 10) {
    const val = Number(entry.communityRating.toFixed(1));
    if (val > 0 && val <= 10) {
      reliable = { score: val, source: "媒体库", tag: `媒体库 ${val.toFixed(1)}` };
    }
  }

  const baseGenres = formatGenres(det && det.genreIds)
    || (Array.isArray(entry.genres) ? entry.genres.slice(0, 2).join("/") : "");
  const addedDate = isoToBeijingDate(entry.dateAdded) || isoToBeijingDate(entry.premiereDate) || "";

  const cleanBackdrop = det ? (isTv ? (det.cleanBackdrop || "") : (det.backdropPath || "")) : "";
  const cleanPoster = det ? (isTv ? (det.cleanPoster || "") : (det.posterPath || "")) : "";
  const tmdbRawBackdrop = det ? (det.rawBackdrop || "") : "";
  const tmdbRawPoster = det ? (det.rawPoster || "") : "";
  const embyBackdrop = entry.embyBackdropUrl || "";
  const embyPoster = entry.embyPosterUrl || "";

  const finalBackdrop = IS_TVOS
    ? (cleanBackdrop || tmdbRawBackdrop || embyBackdrop || cleanPoster || tmdbRawPoster || embyPoster || "")
    : (cleanBackdrop || tmdbRawBackdrop || embyBackdrop || "");
  const finalPoster = IS_TVOS
    ? (cleanPoster || tmdbRawPoster || embyPoster || cleanBackdrop || tmdbRawBackdrop || embyBackdrop || "")
    : (cleanPoster || tmdbRawPoster || embyPoster || "");

  const tagParts = [];
  if (IS_TVOS) {
    let dateTag = "";
    if (addedDate && /^\d{4}-\d{2}-\d{2}$/.test(addedDate)) {
      if (addedDate === today) dateTag = "今日入库";
      else if (addedDate === yest) dateTag = "昨日入库";
      else if (addedDate.slice(0, 4) === todayYear) dateTag = `${addedDate.slice(5, 10).replace("-", ".")}入库`;
      else dateTag = `${addedDate.replace(/-/g, ".")}入库`;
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
    if (addedDate && /^\d{4}-\d{2}-\d{2}$/.test(addedDate)) {
      if (addedDate === today) updateTag = "今日入库";
      else if (addedDate === yest) updateTag = "昨日入库";
      else if (addedDate.slice(0, 4) === todayYear) updateTag = `${addedDate.slice(5, 10).replace("-", ".")}入库`;
      else updateTag = `${addedDate.replace(/-/g, ".")}入库`;
    }
    if (epLabel) tagParts.push(epLabel);
    if (updateTag) tagParts.push(updateTag);
    if (reliable.tag) tagParts.push(reliable.tag);
    if (baseGenres) tagParts.push(baseGenres);
  }

  return {
    // Keep String(tmdbId) for single-type rows (matches Rex iOS HTML open() & reference widgets); mixed uses movie.<id>/tv.<id>
    id: isMixed ? `${entry.mediaType}.${entry.tmdbId}` : String(entry.tmdbId),
    type: "tmdb",
    mediaType: entry.mediaType,
    title: entry.title || (det && det.title) || "",
    description: entry.overview || (det && det.overview) || "",
    releaseDate: addedDate,
    posterPath: finalPoster,
    backdropPath: finalBackdrop,
    rating: reliable.score,
    genreTitle: tagParts.join(" · "),
    // 不向宿主透传 season/episode，避免点进详情页强制聚焦最新一集
    durationText: epLabel || undefined
  };
}

async function queryEmbyRecentlyAdded(params = {}) {
  const cfg = {
    serverUrl: String(params.emby_url || "").trim(),
    apiKey: String(params.emby_api_key || "").trim(),
    username: String(params.emby_username || "").trim(),
    password: String(params.emby_password || ""),
    userId: String(params.emby_user_id || "").trim()
  };
  const scope = (params.scope === "tv" || params.scope === "movie" || params.scope === "all")
    ? params.scope
    : "all";
  const page = Math.max(1, parseInt(params.page || 1, 10) || 1);
  const enrichDouban = String(params.enrich_douban || "on").toLowerCase() !== "off";
  const allowTitleSearch = String(params.allow_title_search || "on").toLowerCase() !== "off";
  const { serverKey } = normalizeEmbyServerUrl(cfg.serverUrl);
  const authFp = simpleFingerprint(`${cfg.apiKey}|${cfg.username}|${cfg.password}|${cfg.userId}`);
  const feedKey = `${serverKey}:${authFp}:${scope}:ts${allowTitleSearch ? "1" : "0"}`;
  const pageCacheKey = `p${page}:${enrichDouban ? "db1" : "db0"}`;
  const flightKey = `emby:${feedKey}:${pageCacheKey}`;

  return dedupeFlight(flightKey, async () => {
    const locked = await runWithFeedLock(feedKey, async () => {
      let feedState = EMBY_FEED_STATE.get(feedKey);
      if (!feedState || (Date.now() - feedState.ts) >= EMBY_CATEGORY_TTL_MS) {
        feedState = {
          ts: Date.now(),
          rawCursor: 0,
          totalCount: null,
          exhausted: false,
          seenEpisodeIds: new Set(),
          entryByKey: new Map(),
          pendingRawQueue: [],
          seenFinalIds: new Set(),
          resolvedEntries: [],
          pageRanges: new Map(),
          pageCache: new Map(),
          servedOffset: 0,
          scanOrderCounter: 0
        };
        mapSetBounded(EMBY_FEED_STATE, feedKey, feedState, 32);
      }

      if (feedState.pageCache.has(pageCacheKey)) {
        return { cachedResult: feedState.pageCache.get(pageCacheKey) };
      }

      let session = await resolveEmbySession(cfg, "");

      const pageSize = 20;
      let sliceStart;
      let targetEnd;
      if (feedState.pageRanges.has(page)) {
        const r = feedState.pageRanges.get(page);
        sliceStart = r.start;
        targetEnd = (r.end === r.start && !feedState.exhausted) ? (r.start + pageSize) : r.end;
      } else if (page === 1) {
        sliceStart = 0;
        targetEnd = pageSize;
      } else if (feedState.pageRanges.has(page - 1)) {
        sliceStart = feedState.servedOffset;
        targetEnd = sliceStart + pageSize;
      } else {
        sliceStart = (page - 1) * pageSize;
        targetEnd = page * pageSize;
      }

      const batchLimit = 40;
      const maxBatches = Math.min(25, page * 6 + 6);
      let batchesUsed = 0;
      let resolveSteps = 0;
      const maxResolveSteps = 120;

      while (
        feedState.resolvedEntries.length < targetEnd &&
        resolveSteps < maxResolveSteps &&
        (feedState.pendingRawQueue.length > 0 || (!feedState.exhausted && batchesUsed < maxBatches))
      ) {
        if (feedState.pendingRawQueue.length === 0) {
          batchesUsed++;
          let res = await fetchEmbyItemsBatch(session, scope, feedState.rawCursor, batchLimit);
          if (res.unauthorized) {
            if (session.authMode === "password") {
              session = await resolveEmbySession(cfg, session.token);
              res = await fetchEmbyItemsBatch(session, scope, feedState.rawCursor, batchLimit);
            }
            if (res.unauthorized) {
              if (session.authMode === "password" && session.sessKey) {
                invalidateEmbySessionIfMatches(session.sessKey, session.token);
              }
              throw new Error("Emby 认证失效（401），请检查 API Key 或用户名密码");
            }
          }
          if (res.forbidden) {
            throw new Error("Emby 权限不足（403），当前账号无权访问媒体库");
          }
          if (res.error) {
            if (res.timeout || res.status === 0) {
              throw new Error("Emby 请求超时或网络不可达");
            }
            throw new Error(`Emby 请求失败（HTTP ${res.status}）`);
          }

          const rawItems = res.items;
          const seriesIdsToFetch = [];
          const seenSeriesFetch = new Set();
          for (const raw of rawItems) {
            if (!raw || raw.IsVirtualItem === true || raw.LocationType === "Virtual") continue;
            if (raw.Type === "Episode" && raw.SeriesId && !seenSeriesFetch.has(String(raw.SeriesId))) {
              seenSeriesFetch.add(String(raw.SeriesId));
              seriesIdsToFetch.push(String(raw.SeriesId));
            }
          }

          let fetchedSeriesList = await mapWithConcurrency(seriesIdsToFetch, 6, (sid) => fetchEmbySeriesMeta(session, sid));
          const unauthIndices = [];
          for (let i = 0; i < fetchedSeriesList.length; i++) {
            if (fetchedSeriesList[i] && fetchedSeriesList[i].unauthorized) unauthIndices.push(i);
          }
          if (unauthIndices.length > 0 && session.authMode === "password") {
            session = await resolveEmbySession(cfg, session.token);
            const retried = await mapWithConcurrency(unauthIndices, 6, (idx) => fetchEmbySeriesMeta(session, seriesIdsToFetch[idx]));
            for (let k = 0; k < unauthIndices.length; k++) {
              fetchedSeriesList[unauthIndices[k]] = retried[k];
            }
          }

          const seriesMetaMap = new Map();
          for (let i = 0; i < seriesIdsToFetch.length; i++) {
            const sr = fetchedSeriesList[i];
            if (!sr) {
              throw new Error("Emby 获取剧集父信息失败");
            }
            if (sr.unauthorized) {
              if (session.authMode === "password" && session.sessKey) {
                invalidateEmbySessionIfMatches(session.sessKey, session.token);
              }
              throw new Error("Emby 认证失效（401），请检查 API Key 或用户名密码");
            }
            if (sr.forbidden) {
              throw new Error("Emby 权限不足（403），无权读取剧集信息");
            }
            if (sr.transientError) {
              if (sr.timeout || sr.status === 0) {
                throw new Error("Emby 获取剧集父信息超时或网络不可达");
              }
              throw new Error(`Emby 获取剧集父信息失败（HTTP ${sr.status}）`);
            }
            if (sr.ok && sr.data) {
              seriesMetaMap.set(seriesIdsToFetch[i], sr.data);
            }
          }

          // Advance cursor ONLY after parent metadata fetches succeed (transient failures never skip items)
          if (res.total !== null) feedState.totalCount = res.total;
          feedState.rawCursor += rawItems.length;
          if (rawItems.length < batchLimit || (feedState.totalCount !== null && feedState.rawCursor >= feedState.totalCount)) {
            feedState.exhausted = true;
          }
          if (rawItems.length === 0) {
            feedState.exhausted = true;
            if (feedState.pendingRawQueue.length === 0) break;
          }

          const batchNewEntries = [];
          for (const raw of rawItems) {
            if (!raw || !raw.Id) continue;
            if (raw.IsVirtualItem === true || raw.LocationType === "Virtual") continue;
            if (raw.Type === "Movie") {
              if (scope === "tv") continue;
              const key = `movie:${raw.Id}`;
              if (feedState.entryByKey.has(key)) continue;
              const primaryTag = raw.ImageTags && raw.ImageTags.Primary ? raw.ImageTags.Primary : "";
              const backdropTag = Array.isArray(raw.BackdropImageTags) && raw.BackdropImageTags[0] ? raw.BackdropImageTags[0] : "";
              const rawDate = raw.DateCreated || raw.PremiereDate || "";
              const entry = {
                mediaType: "movie",
                embyId: String(raw.Id),
                title: raw.Name || raw.OriginalTitle || "",
                originalTitle: raw.OriginalTitle || "",
                year: raw.ProductionYear ? String(raw.ProductionYear) : (raw.PremiereDate ? String(raw.PremiereDate).slice(0, 4) : ""),
                overview: raw.Overview || "",
                genres: Array.isArray(raw.Genres) ? raw.Genres : [],
                communityRating: typeof raw.CommunityRating === "number" ? raw.CommunityRating : 0,
                dateAdded: rawDate,
                dateAddedMs: parseIsoMs(rawDate),
                scanOrder: feedState.scanOrderCounter++,
                premiereDate: raw.PremiereDate || "",
                tmdbId: getEmbyProviderId(raw, "Tmdb"),
                imdbId: getEmbyProviderId(raw, "Imdb"),
                embyPosterUrl: buildEmbyImageUrl(session, raw.Id, "Primary", primaryTag, 600),
                embyBackdropUrl: buildEmbyImageUrl(session, raw.Id, "Backdrop", backdropTag, 1280)
              };
              feedState.entryByKey.set(key, entry);
              batchNewEntries.push(entry);
            } else if (raw.Type === "Episode") {
              if (scope === "movie") continue;
              const epId = String(raw.Id);
              if (feedState.seenEpisodeIds.has(epId)) continue;
              feedState.seenEpisodeIds.add(epId);

              const seriesId = raw.SeriesId ? String(raw.SeriesId) : "";
              if (!seriesId) continue;
              const parent = seriesMetaMap.get(seriesId) || null;
              const rawDate = raw.DateCreated || raw.PremiereDate || (parent && (parent.DateCreated || parent.PremiereDate)) || "";
              const rawDateMs = parseIsoMs(rawDate);
              const epSeason = (typeof raw.ParentIndexNumber === "number" && raw.ParentIndexNumber > 0) ? raw.ParentIndexNumber : null;
              const epNumber = (typeof raw.IndexNumber === "number" && raw.IndexNumber > 0) ? raw.IndexNumber : null;
              const key = `tv:${seriesId}`;

              if (feedState.entryByKey.has(key)) {
                const existing = feedState.entryByKey.get(key);
                if (rawDateMs > existing.dateAddedMs) {
                  existing.dateAddedMs = rawDateMs;
                  existing.dateAdded = rawDate;
                  if (epSeason && existing.seasonNum && epSeason !== existing.seasonNum) {
                    existing.seasonNum = epSeason;
                    existing.epNum = epNumber;
                    existing.addedChildCount = 1;
                  } else {
                    existing.addedChildCount = (existing.addedChildCount || 1) + 1;
                    if (epSeason && !existing.seasonNum) existing.seasonNum = epSeason;
                    if (epNumber && (!existing.epNum || epNumber > existing.epNum)) {
                      existing.epNum = epNumber;
                    }
                  }
                } else if (!epSeason || !existing.seasonNum || epSeason === existing.seasonNum) {
                  existing.addedChildCount = (existing.addedChildCount || 1) + 1;
                  if (epNumber && (!existing.epNum || epNumber > existing.epNum)) {
                    existing.epNum = epNumber;
                  }
                }
                continue;
              }

              // Strictly resolve TV ProviderIds and images from parent Series only (never Episode TMDB ID or Episode ImageTags)
              const parentTmdb = parent ? getEmbyProviderId(parent, "Tmdb") : "";
              const parentImdb = parent ? getEmbyProviderId(parent, "Imdb") : "";
              const embyPosterUrl = (parent && parent.Id && parent.ImageTags && parent.ImageTags.Primary)
                ? buildEmbyImageUrl(session, parent.Id, "Primary", parent.ImageTags.Primary, 600)
                : (raw.SeriesPrimaryImageTag ? buildEmbyImageUrl(session, seriesId, "Primary", raw.SeriesPrimaryImageTag, 600) : "");
              const embyBackdropUrl = (parent && parent.Id && Array.isArray(parent.BackdropImageTags) && parent.BackdropImageTags[0])
                ? buildEmbyImageUrl(session, parent.Id, "Backdrop", parent.BackdropImageTags[0], 1280)
                : "";
              const yearVal = parent
                ? ((parent.ProductionYear ? String(parent.ProductionYear) : "") || (parent.PremiereDate ? String(parent.PremiereDate).slice(0, 4) : ""))
                : "";

              const entry = {
                mediaType: "tv",
                embyId: seriesId,
                title: (parent && parent.Name) || raw.SeriesName || "",
                originalTitle: (parent && parent.OriginalTitle) || "",
                year: yearVal,
                overview: (parent && parent.Overview) || "",
                genres: (parent && Array.isArray(parent.Genres)) ? parent.Genres : [],
                communityRating: (parent && typeof parent.CommunityRating === "number") ? parent.CommunityRating : 0,
                dateAdded: rawDate,
                dateAddedMs: rawDateMs,
                scanOrder: feedState.scanOrderCounter++,
                premiereDate: (parent && parent.PremiereDate) || "",
                tmdbId: parentTmdb,
                imdbId: parentImdb,
                seasonNum: epSeason,
                epNum: epNumber,
                addedChildCount: 1,
                embyPosterUrl,
                embyBackdropUrl
              };
              feedState.entryByKey.set(key, entry);
              batchNewEntries.push(entry);
            }
          }

          // Sort newly discovered entries chronologically without mutating earlier resolved pages
          batchNewEntries.sort((a, b) => {
            if (b.dateAddedMs !== a.dateAddedMs) return b.dateAddedMs - a.dateAddedMs;
            return a.scanOrder - b.scanOrder;
          });
          for (const entry of batchNewEntries) {
            feedState.pendingRawQueue.push(entry);
          }
          if (feedState.pendingRawQueue.length === 0 && feedState.exhausted) break;
          continue;
        }

        resolveSteps++;
        const need = targetEnd - feedState.resolvedEntries.length;
        const chunk = feedState.pendingRawQueue.splice(0, need);
        const resolvedTmdbIds = await Promise.all(chunk.map((e) => resolveTmdbIdForEmbyEntry(e, allowTitleSearch)));
        for (let i = 0; i < chunk.length; i++) {
          const tid = resolvedTmdbIds[i];
          if (!tid) continue;
          const finalKey = `${chunk[i].mediaType}:${tid}`;
          if (feedState.seenFinalIds.has(finalKey)) continue;
          feedState.seenFinalIds.add(finalKey);
          chunk[i].tmdbId = tid;
          feedState.resolvedEntries.push(chunk[i]);
        }
      }

      const validEntries = feedState.resolvedEntries.slice(sliceStart, targetEnd).map((e) => Object.assign({}, e));
      const sliceEnd = sliceStart + validEntries.length;
      if (!feedState.pageRanges.has(page) || sliceEnd > feedState.pageRanges.get(page).end) {
        feedState.pageRanges.set(page, { start: sliceStart, end: sliceEnd });
      }
      if (sliceEnd > feedState.servedOffset) {
        feedState.servedOffset = sliceEnd;
      }
      return { validEntries, feedState };
    });

    if (locked.cachedResult) return locked.cachedResult;
    const { validEntries, feedState } = locked;
    if (validEntries.length === 0) return [];

    const [details] = await Promise.all([
      Promise.all(validEntries.map((e) => (
        e.mediaType === "tv"
          ? fetchTvDetailInfo(e.tmdbId, false)
          : fetchMovieDetailInfo(e.tmdbId)
      ))),
      enrichDouban ? warmDoubanPoolForCategory("recentUpdates").catch(() => {}) : Promise.resolve()
    ]);

    const dbInfos = new Array(validEntries.length).fill(null);
    if (enrichDouban) {
      const todayYear = todayISO().slice(0, 4);
      const missIndices = [];
      for (let i = 0; i < validEntries.length; i++) {
        const e = validEntries[i];
        const det = details[i];
        const title = allowTitleSearch ? (e.title || (det && det.title) || "") : ((det && det.title) || "");
        const orig = allowTitleSearch ? (e.originalTitle || (det && det.originalTitle) || "") : ((det && det.originalTitle) || "");
        const firstYear = e.year || (det && det.firstYear) || "";
        const latestYear = (e.mediaType === "tv" && det && det.airDate)
          ? (det.airDate.slice(0, 4) || todayYear)
          : firstYear;
        const seasonNum = (e.mediaType === "tv" && det) ? det.season : e.seasonNum;
        const poolHit = lookupDoubanPool(title, orig, firstYear, latestYear, e.mediaType, seasonNum);
        if (poolHit && poolHit.score) {
          dbInfos[i] = poolHit;
        } else {
          if (poolHit) dbInfos[i] = poolHit;
          if (i < 16) missIndices.push(i);
        }
      }

      const precisionDouban = await mapWithConcurrency(missIndices, 3, (idx) => {
        const e = validEntries[idx];
        const det = details[idx];
        const title = allowTitleSearch ? (e.title || (det && det.title) || "") : ((det && det.title) || "");
        const orig = allowTitleSearch ? (e.originalTitle || (det && det.originalTitle) || "") : ((det && det.originalTitle) || "");
        const firstYear = e.year || (det && det.firstYear) || "";
        const latestYear = (e.mediaType === "tv" && det && det.airDate)
          ? (det.airDate.slice(0, 4) || todayYear)
          : firstYear;
        const imdbId = (det && det.imdbId) ? det.imdbId : e.imdbId;
        return fetchDoubanPrecision({
          title,
          origTitle: orig,
          imdbId,
          firstYear,
          latestYear,
          mediaType: e.mediaType,
          seasonNum: (e.mediaType === "tv" && det) ? det.season : e.seasonNum
        });
      });

      for (let k = 0; k < missIndices.length; k++) {
        const idx = missIndices[k];
        const fb = precisionDouban[k];
        if (!fb) continue;
        const prev = dbInfos[idx];
        dbInfos[idx] = prev ? {
          score: fb.score || prev.score,
          airedEp: Math.max(fb.airedEp || 0, prev.airedEp || 0) || null,
          totalEp: Math.max(fb.totalEp || 0, prev.totalEp || 0) || null,
          isFinished: !!(fb.isFinished || prev.isFinished),
          inHotPool: !!prev.inHotPool
        } : fb;
      }
    }

    const isMixed = scope === "all";
    const today = todayISO();
    const yest = yesterdayISO();
    const finalItems = validEntries.map((e, idx) => buildEmbyVideoItem(e, details[idx], dbInfos[idx], {
      isMixed,
      minReliableVotes: 2,
      today,
      yest
    }));

    if (finalItems.length > 0 && (Date.now() - feedState.ts) < EMBY_CATEGORY_TTL_MS) {
      feedState.pageCache.set(pageCacheKey, finalItems);
    }
    return finalItems;
  });
}

// ==============================================================================
// 1 + 10 私人影院模块入口（全部带异常日志，遵循 ForwardWidget 规范）
// ==============================================================================
async function recentUpdatesLatest(params = {}) {
  try {
    if (params && String(params.emby_url || "").trim()) {
      return await queryEmbyRecentlyAdded(params);
    }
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
    const reqCat = params && params.category;
    const category = (typeof reqCat === "string" && Object.prototype.hasOwnProperty.call(handlers, reqCat))
      ? reqCat
      : "overseasMovieLatest";
    const items = await handlers[category]({
      page: (params && params.page) || 1,
      emby_url: params && params.emby_url,
      emby_api_key: params && params.emby_api_key,
      emby_username: params && params.emby_username,
      emby_password: params && params.emby_password,
      emby_user_id: params && params.emby_user_id,
      scope: params && params.scope,
      enrich_douban: params && params.enrich_douban,
      allow_title_search: params && params.allow_title_search,
      days: params && params.days,
      min_votes: params && params.min_votes,
      sort_mode: params && params.sort_mode,
      doc_type: params && params.doc_type
    });
    const withBackdrop = items.filter((it) => !!it.backdropPath);
    const chosen = withBackdrop.length >= 5 ? withBackdrop : items;
    return chosen.slice(0, 12);
  } catch (error) {
    console.error("[jcc.private.cinema][homeBanner] 失败:", error && error.message ? error.message : error);
    throw error;
  }
}
