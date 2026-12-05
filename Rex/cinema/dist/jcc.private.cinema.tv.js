// 私人影院数据模块 (jcc.private.cinema.tv) v1.4.1 · tvOS 原生巨幕版
// 作者：JCC101

WidgetMetadata = {
  "id": "jcc.private.cinema.tv",
  "title": "私人影院 (tvOS)",
  "description": "作者：JCC101｜v1.4.1 Apple TV 原生巨幕版：16大精品分类 + 全局防403豆瓣高命中引擎 + 双源全集判定",
  "author": "JCC101",
  "site": "https://www.themoviedb.org",
  "icon": "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/icon.png",
  "version": "1.4.1",
  "requiredVersion": "0.0.1",
  "modules": [
    {
      "id": "homeBanner",
      "title": "首页轮播 · 自选分类",
      "description": "自由选择 16 大片单栏目中的任意一个作为首页顶部轮播图",
      "requiresWebView": false,
      "functionName": "homeBanner",
      "params": [
        {
          "name": "category",
          "title": "轮播分类",
          "type": "enumeration",
          "value": "recentTopRated",
          "enumOptions": [
            {
              "title": "高分口碑 · 近期必看（默认推荐）",
              "value": "recentTopRated"
            },
            {
              "title": "本周追更 · 正在热播",
              "value": "weeklyOnAir"
            },
            {
              "title": "海外电影 · 近期热门",
              "value": "overseasMovieLatest"
            },
            {
              "title": "海外/欧美剧 · 近期热门",
              "value": "overseasDramaLatest"
            },
            {
              "title": "日韩剧 · 近期热门",
              "value": "jpKrDramaLatest"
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
              "title": "港台影视 · 近期热门",
              "value": "hkTwLatest"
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
              "title": "海外综艺 · 近期热门",
              "value": "overseasVarietyLatest"
            },
            {
              "title": "儿童动画 · 近期热门",
              "value": "kidsAnimationLatest"
            },
            {
              "title": "高分经典 · 片荒必看",
              "value": "classicMasterpieces"
            },
            {
              "title": "即将上线 · 近期定档",
              "value": "upcomingReleases"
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
      "id": "weeklyOnAir",
      "title": "本周追更 · 正在热播",
      "description": "过去7天更新与今日/昨日正在热播的新季剧集及番剧（按更新日与开播新鲜度排序）",
      "requiresWebView": false,
      "functionName": "weeklyOnAir",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "scope",
          "title": "追更范围",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "剧集 + 动漫（默认）",
              "value": "all"
            },
            {
              "title": "仅剧集",
              "value": "drama"
            },
            {
              "title": "仅动漫番剧",
              "value": "anime"
            }
          ]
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
      "id": "recentTopRated",
      "title": "高分口碑 · 近期必看",
      "description": "近1年高分必看佳作（严格限定近365天窗口+豆瓣/TMDB高分精选，与轮播共享缓存）",
      "requiresWebView": false,
      "functionName": "recentTopRated",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "media_type",
          "title": "内容类型",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "电影 + 剧集（默认）",
              "value": "all"
            },
            {
              "title": "仅高分电影",
              "value": "movie"
            },
            {
              "title": "仅高分剧集",
              "value": "tv"
            }
          ]
        },
        {
          "name": "min_votes",
          "title": "最低评分数",
          "type": "input",
          "value": "50"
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
      "description": "海外剧集精选（默认全部海外，首页布局限定欧美剧；支持欧美/日韩/日/韩切换，IMDb直查+多季豆瓣评分）",
      "requiresWebView": false,
      "functionName": "overseasDramaLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "region",
          "title": "地区筛选",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "全部海外（默认）",
              "value": "all"
            },
            {
              "title": "欧美剧（美/英/加/澳/欧）",
              "value": "western"
            },
            {
              "title": "日韩剧",
              "value": "jpkr"
            },
            {
              "title": "日剧",
              "value": "jp"
            },
            {
              "title": "韩剧",
              "value": "kr"
            }
          ]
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
      "id": "jpKrDramaLatest",
      "title": "日韩剧 · 近期热门",
      "description": "日本与韩国电视剧精选（近3月热门 + 最新双轨，IMDb直查 + 豆瓣当季高覆盖）",
      "requiresWebView": false,
      "functionName": "jpKrDramaLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "region",
          "title": "地区筛选",
          "type": "enumeration",
          "value": "jpkr",
          "enumOptions": [
            {
              "title": "日韩剧综合（默认）",
              "value": "jpkr"
            },
            {
              "title": "仅韩剧",
              "value": "kr"
            },
            {
              "title": "仅日剧",
              "value": "jp"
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
      "id": "hkTwLatest",
      "title": "港台影视 · 近期热门",
      "description": "香港与台湾高热度电影及剧集精选（近6月热门 + 最新双轨，豆瓣高覆盖）",
      "requiresWebView": false,
      "functionName": "hkTwLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "media_type",
          "title": "内容类型",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "电影 + 剧集（默认）",
              "value": "all"
            },
            {
              "title": "仅港台电影",
              "value": "movie"
            },
            {
              "title": "仅港台剧集",
              "value": "tv"
            }
          ]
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
          "name": "region",
          "title": "地区筛选",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "全部海外（默认）",
              "value": "all"
            },
            {
              "title": "日本番剧",
              "value": "jp"
            }
          ]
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
          "value": "top_rated",
          "enumOptions": [
            {
              "title": "高分优选（豆瓣 / TMDB）",
              "value": "top_rated"
            },
            {
              "title": "近期热门+豆瓣综合（推荐）",
              "value": "hot_recent"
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
      "id": "overseasVarietyLatest",
      "title": "海外综艺 · 近期热门",
      "description": "韩国/欧美/日本高口碑真人秀与访谈节目（近4月热门 + 最新双轨，完整期数标识）",
      "requiresWebView": false,
      "functionName": "overseasVarietyLatest",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "region",
          "title": "地区筛选",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "全部海外（默认）",
              "value": "all"
            },
            {
              "title": "韩综（推荐）",
              "value": "kr"
            },
            {
              "title": "欧美综艺",
              "value": "western"
            },
            {
              "title": "日综",
              "value": "jp"
            }
          ]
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
    },
    {
      "id": "classicMasterpieces",
      "title": "高分经典 · 片荒必看",
      "description": "豆瓣/IMDb/TMDB 高赞历年高分神作（支持按题材筛选与按日轮换片单）",
      "requiresWebView": false,
      "functionName": "classicMasterpieces",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "media_type",
          "title": "内容类型",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "经典影视混合（默认）",
              "value": "all"
            },
            {
              "title": "仅高分经典电影",
              "value": "movie"
            },
            {
              "title": "仅高分经典剧集",
              "value": "tv"
            }
          ]
        },
        {
          "name": "genre",
          "title": "题材筛选",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "全部题材（默认）",
              "value": "all"
            },
            {
              "title": "悬疑 / 犯罪 / 惊悚",
              "value": "crime_mystery"
            },
            {
              "title": "科幻 / 奇幻",
              "value": "scifi_fantasy"
            },
            {
              "title": "剧情佳作",
              "value": "drama"
            },
            {
              "title": "经典喜剧",
              "value": "comedy"
            },
            {
              "title": "高分动画",
              "value": "animation"
            }
          ]
        },
        {
          "name": "daily_rotate",
          "title": "每日轮换",
          "type": "enumeration",
          "value": "on",
          "enumOptions": [
            {
              "title": "每日轮换随机页（推荐）",
              "value": "on"
            },
            {
              "title": "固定高分榜顺序",
              "value": "off"
            }
          ]
        }
      ]
    },
    {
      "id": "upcomingReleases",
      "title": "即将上线 · 近期定档",
      "description": "未来 30~90 天即将上映的电影与定档开播/回归剧集（按热度与临近定档时间综合排序）",
      "requiresWebView": false,
      "functionName": "upcomingReleases",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "media_type",
          "title": "内容类型",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "电影 + 剧集（默认）",
              "value": "all"
            },
            {
              "title": "即将上映电影",
              "value": "movie"
            },
            {
              "title": "即将开播/回归剧集",
              "value": "tv"
            }
          ]
        },
        {
          "name": "days_ahead",
          "title": "定档窗口",
          "type": "enumeration",
          "value": "45",
          "enumOptions": [
            {
              "title": "未来 30 天",
              "value": "30"
            },
            {
              "title": "未来 45 天（推荐）",
              "value": "45"
            },
            {
              "title": "未来 90 天",
              "value": "90"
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
// 缓存与全局限流闸门（防 9 排冷启动并发冲垮豆瓣接口 + 绝不缓存网络超时）
// ==============================================================================
const CACHE_TTL_MS = 30 * 60 * 1000;
const NEG_CACHE_TTL_MS = 5 * 60 * 1000;
const CATEGORY_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 1500;
const PERSIST_ITEM_PREFIX = "jcc_cinema_db_v2:";
const PERSIST_INDEX_KEY = "jcc_cinema_db_v2_idx";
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
const CATEGORY_CACHE = new Map();
const CATEGORY_PAGE_SEEN = new Map();
const IN_FLIGHT = new Map();
const PERSIST_SCORE_MAP = new Map();
const PERSIST_PENDING_WRITES = new Map();
const CLASSIC_SESSION_SEEDS = new Map();
const CLASSIC_USED_FALLBACK_P1 = new Set();

let IMDB_POST_FAIL_STREAK = 0;
let IMDB_POST_CIRCUIT_UNTIL = 0;
let DOUBAN_GET_BACKOFF_UNTIL = 0;
let DOUBAN_GET_LIMIT_STREAK = 0;
let PERSIST_READ_BACKOFF_UNTIL = 0;
let PERSIST_DIRTY = false;
let PERSIST_FLUSH_PROMISE = null;
let PERSIST_WRITE_SEQ = 0;

function createSemaphore(maxConcurrent, hardLeakCapMs = 30000, defaultQueueWaitMs = 10000) {
  let active = 0;
  let nextSeq = 0;
  const queue = [];
  const statsObj = { maxActive: 0, started: 0, queueTimeouts: 0, execTimeouts: 0 };

  function popNext() {
    let bestIdx = -1;
    for (let i = 0; i < queue.length; i++) {
      const e = queue[i];
      if (!e || e.cancelled) continue;
      if (
        bestIdx === -1 ||
        e.priority < queue[bestIdx].priority ||
        (e.priority === queue[bestIdx].priority && e.seq < queue[bestIdx].seq)
      ) {
        bestIdx = i;
      }
    }
    if (bestIdx === -1) {
      queue.length = 0;
      return null;
    }
    const chosen = queue[bestIdx];
    queue.splice(bestIdx, 1);
    for (let j = queue.length - 1; j >= 0; j--) {
      if (!queue[j] || queue[j].cancelled) queue.splice(j, 1);
    }
    return chosen;
  }

  function pump() {
    while (active < maxConcurrent && queue.length > 0) {
      const entry = popNext();
      if (!entry) break;
      if (entry.queueTimer) {
        clearTimeout(entry.queueTimer);
        entry.queueTimer = null;
      }
      active++;
      statsObj.started++;
      if (active > statsObj.maxActive) statsObj.maxActive = active;
      let released = false;
      const releaseSlot = () => {
        if (released) return;
        released = true;
        active = Math.max(0, active - 1);
        pump();
      };
      const leakTimer = (hardLeakCapMs > 0 && typeof setTimeout === "function")
        ? setTimeout(releaseSlot, hardLeakCapMs)
        : null;
      if (entry.execTimeoutMs > 0 && typeof setTimeout === "function") {
        entry.execTimer = setTimeout(() => {
          statsObj.execTimeouts++;
          entry.onResolve(null);
        }, entry.execTimeoutMs);
      }
      Promise.resolve()
        .then(entry.fn)
        .then(entry.onResolve, entry.onReject)
        .finally(() => {
          if (leakTimer) clearTimeout(leakTimer);
          releaseSlot();
        });
    }
  }

  const runLimited = function runLimited(fn, execTimeoutMs, queueWaitMs, priority) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const qMs = (queueWaitMs !== undefined && queueWaitMs !== null) ? queueWaitMs : defaultQueueWaitMs;
      const prio = (typeof priority === "number" && isFinite(priority)) ? priority : 10;
      const entry = {
        fn,
        priority: prio,
        seq: nextSeq++,
        cancelled: false,
        execTimeoutMs: execTimeoutMs || 0,
        queueTimer: null,
        execTimer: null,
        onResolve(val) {
          if (settled) return;
          settled = true;
          if (entry.queueTimer) {
            clearTimeout(entry.queueTimer);
            entry.queueTimer = null;
          }
          if (entry.execTimer) {
            clearTimeout(entry.execTimer);
            entry.execTimer = null;
          }
          resolve(val);
        },
        onReject(err) {
          if (settled) return;
          settled = true;
          if (entry.queueTimer) {
            clearTimeout(entry.queueTimer);
            entry.queueTimer = null;
          }
          if (entry.execTimer) {
            clearTimeout(entry.execTimer);
            entry.execTimer = null;
          }
          reject(err);
        }
      };
      if (qMs > 0 && typeof setTimeout === "function") {
        entry.queueTimer = setTimeout(() => {
          if (settled) return;
          settled = true;
          entry.cancelled = true;
          entry.queueTimer = null;
          statsObj.queueTimeouts++;
          resolve(null);
        }, qMs);
      }
      queue.push(entry);
      pump();
    });
  };
  runLimited.stats = () => ({
    active,
    maxActive: statsObj.maxActive,
    started: statsObj.started,
    queueTimeouts: statsObj.queueTimeouts,
    execTimeouts: statsObj.execTimeouts
  });
  return runLimited;
}

// 全局跨分类共享并发闸门：豆瓣全局最多 5 并发（杜绝 48 并发触发 403），TMDB 详情全局最多 14 并发
const DOUBAN_GATE = createSemaphore(5, 30000, 18000);
const TMDB_GATE = createSemaphore(14, 30000, 35000);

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
  if (map.has(key)) map.delete(key);
  while (map.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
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

async function doubanRequestRaw(method, url, body, headers, timeoutMs) {
  if (typeof Widget === "undefined" || !Widget.http) {
    return { ok: false, status: 0, data: null, rateLimited: false };
  }
  if (method === "GET") {
    if (typeof Widget.http.get !== "function") {
      return { ok: false, status: 0, data: null, rateLimited: false };
    }
    if (Date.now() < DOUBAN_GET_BACKOFF_UNTIL) {
      return { ok: false, status: 429, data: null, rateLimited: true };
    }
  } else if (typeof Widget.http.post !== "function") {
    return { ok: false, status: 0, data: null, rateLimited: false };
  }

  const ms = timeoutMs || (method === "POST" ? 2200 : 2600);
  try {
    const resp = await DOUBAN_GATE(
      () => {
        if (method === "GET" && Date.now() < DOUBAN_GET_BACKOFF_UNTIL) {
          return { __backoffSkipped: true };
        }
        return method === "POST"
          ? Widget.http.post(url, body, { headers: headers || FORM_HEADERS, timeout: ms })
          : Widget.http.get(url, { headers: headers || EXPLORE_HEADERS, timeout: ms });
      },
      ms + 300
    );
    if (resp && resp.__backoffSkipped) {
      return { ok: false, status: 429, data: null, rateLimited: true };
    }
    if (!resp) {
      return { ok: false, status: 0, data: null, rateLimited: false };
    }
    const status = typeof resp.status === "number" ? resp.status : 0;
    if (status === 403 || status === 429) {
      if (method === "GET") {
        const now = Date.now();
        if (now >= DOUBAN_GET_BACKOFF_UNTIL) {
          DOUBAN_GET_LIMIT_STREAK += 1;
          DOUBAN_GET_BACKOFF_UNTIL = now + Math.min(120000, 15000 * DOUBAN_GET_LIMIT_STREAK);
        }
      }
      return { ok: false, status, data: null, rateLimited: true };
    }
    const parsed = parseJsonSafe(resp);
    if (status === 400 || status === 404) {
      return { ok: false, status, data: parsed, rateLimited: false };
    }
    if (status >= 400 || parsed === null) {
      return { ok: false, status, data: null, rateLimited: false };
    }
    if (method === "GET") {
      DOUBAN_GET_LIMIT_STREAK = 0;
    }
    return { ok: true, status, data: parsed, rateLimited: false };
  } catch (e) {
    return { ok: false, status: 0, data: null, rateLimited: false };
  }
}

async function doubanGetJson(url, headers, timeoutMs) {
  const res = await doubanRequestRaw("GET", url, null, headers, timeoutMs);
  return res.ok ? res.data : null;
}

const IS_TVOS = (typeof PLATFORM_TARGET !== "undefined" && PLATFORM_TARGET === "tvos");
const LOG_PREFIX = IS_TVOS ? "[jcc.private.cinema.tv]" : "[jcc.private.cinema]";

async function tmdbGetSafe(path, params, timeoutMs, priority) {
  const ms = timeoutMs || 3800;
  const cleanPath = String(path || "").replace(/^\/+/, "");
  try {
    return await TMDB_GATE(() => Widget.tmdb.get(cleanPath, { params }), ms, null, priority);
  } catch (e) {
    return null;
  }
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function parseSafePage(val) {
  const raw = val == null ? "" : String(val).trim();
  if (!/^\d+$/.test(raw)) return 1;
  const n = parseInt(raw, 10);
  return (Number.isSafeInteger(n) && n >= 1 && n <= 500) ? n : 1;
}

function parseSafeMinVotes(val, defaultVal) {
  if (val == null) return defaultVal;
  const raw = String(val).trim();
  if (!raw || !/^\d+(?:\.\d+)?$/.test(raw)) return defaultVal;
  const n = Number(raw);
  return (isFinite(n) && n >= 0) ? Math.floor(n) : defaultVal;
}

function parseSafeEnum(val, allowed, fallback) {
  return (typeof val === "string" && Array.isArray(allowed) && allowed.indexOf(val) !== -1) ? val : fallback;
}

function parseSafeRegion(val, allowed) {
  return parseSafeEnum(val, allowed, "all");
}

function isValidISODate(val) {
  if (typeof val !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const y = parseInt(val.slice(0, 4), 10);
  const m = parseInt(val.slice(5, 7), 10);
  const d = parseInt(val.slice(8, 10), 10);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && (dt.getUTCMonth() + 1) === m && dt.getUTCDate() === d;
}

function normalizeValidISODate(val) {
  if (typeof val !== "string") return "";
  const iso = val.slice(0, 10);
  return isValidISODate(iso) ? iso : "";
}

function safeRatingNum(val) {
  return (typeof val === "number" && isFinite(val) && val > 0 && val <= 10) ? val : 0;
}

function beijingDateShifted(daysOffset) {
  const ms = Date.now() + 8 * 3600 * 1000 + (daysOffset || 0) * 86400 * 1000;
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function todayISO() { return beijingDateShifted(0); }
function yesterdayISO() { return beijingDateShifted(-1); }
function tomorrowISO() { return beijingDateShifted(1); }

function monthsAgoISO(months) {
  const nowBj = new Date(Date.now() + 8 * 3600 * 1000);
  const origYear = nowBj.getUTCFullYear();
  const origMonth = nowBj.getUTCMonth();
  const origDay = nowBj.getUTCDate();
  const totalMonths = origYear * 12 + origMonth - months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(origDay, lastDay);
  return `${targetYear}-${pad2(targetMonth + 1)}-${pad2(clampedDay)}`;
}

function daysBetweenISO(olderISO, newerISO) {
  if (!olderISO || !newerISO) return 9999;
  const a = Date.parse(`${olderISO}T00:00:00Z`);
  const b = Date.parse(`${newerISO}T00:00:00Z`);
  if (isNaN(a) || isNaN(b)) return 9999;
  return Math.round((b - a) / 86400000);
}

function isFreshSeries(firstAirDate, today) {
  if (!isValidISODate(firstAirDate) || !isValidISODate(today) || firstAirDate > today) return false;
  const ageDays = daysBetweenISO(firstAirDate, today);
  return ageDays >= 0 && ageDays <= 180;
}

function computeWindowTier(mediaType, fromPrimaryTrack, rawDate, det, windowStart, today) {
  if (mediaType === "movie") {
    return (isValidISODate(rawDate) && rawDate >= windowStart && rawDate <= today) ? 0 : 1;
  }
  if (det && isValidISODate(det.airDate)) {
    return (det.airDate >= windowStart && det.airDate <= today) ? 0 : 1;
  }
  if (fromPrimaryTrack) return 0;
  return (isValidISODate(rawDate) && rawDate >= windowStart && rawDate <= today) ? 0 : 1;
}

function formatGenres(ids) {
  if (!Array.isArray(ids) || !ids.length) return "";
  const out = [];
  for (let i = 0; i < ids.length && out.length < 2; i++) {
    const key = ids[i];
    const name = Object.prototype.hasOwnProperty.call(GENRE_MAP, key) ? GENRE_MAP[key] : "";
    if (name && out.indexOf(name) === -1) out.push(name);
  }
  return out.join("/");
}

// ==============================================================================
// 增强版多形态标题归一化（兼容括号[Re]、空格副标题、冒号、季数、罗马数字）
// ==============================================================================
const CN_NUM_MAP = { "零": 0, "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10 };
const NUM_TO_CN = { 1: "一", 2: "二", 3: "三", 4: "四", 5: "五", 6: "六", 7: "七", 8: "八", 9: "九", 10: "十" };

function cnNumeralToInt(str) {
  if (!str) return null;
  const s = String(str).trim();
  if (!/^[零一二三四五六七八九十]+$/.test(s)) return null;
  if (s === "零") return 0;
  if (s === "十") return 10;
  const tenIdx = s.indexOf("十");
  if (tenIdx !== -1) {
    const left = s.slice(0, tenIdx);
    const right = s.slice(tenIdx + 1);
    const tens = left ? CN_NUM_MAP[left] : 1;
    const ones = right ? CN_NUM_MAP[right] : 0;
    if (!tens || tens >= 10 || ones === undefined || ones >= 10) return null;
    return tens * 10 + ones;
  }
  return (s.length === 1 && CN_NUM_MAP[s] !== undefined) ? CN_NUM_MAP[s] : null;
}

function unifyNumerals(str) {
  if (!str) return "";
  let s = String(str);
  s = s.replace(/第([零一二三四五六七八九十]{1,3})([季部集])/g, (m, cn, u) => {
    const n = cnNumeralToInt(cn);
    return n !== null ? `第${n}${u}` : m;
  });
  s = s.replace(/\bIII\b/gi, "3").replace(/\bII\b/gi, "2").replace(/\bIV\b/gi, "4");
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
  if (!head) return "";
  const hasCjk = /[\u4e00-\u9fff]/.test(head);
  return head.length >= (hasCjk ? 2 : 4) ? head : "";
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
  let best = 0;
  for (const dk of dKeys) {
    for (const tk of tKeys) {
      if (dk === tk && dk.length >= 2) return 2;
      const minLen = Math.min(dk.length, tk.length);
      const maxLen = Math.max(dk.length, tk.length);
      const hasCjk = /[\u4e00-\u9fff]/.test(dk) && /[\u4e00-\u9fff]/.test(tk);
      const minPrefix = hasCjk ? 3 : 4;
      if (minLen >= minPrefix && (minLen / maxLen) >= 0.5 && (dk.startsWith(tk) || tk.startsWith(dk))) {
        best = 1;
      }
    }
  }
  return best;
}

function isNonRegularSeasonTitle(str) {
  if (!str) return false;
  const unified = unifyNumerals(String(str));
  return /(?:第\s*0\s*[季部]|\b(?:season|part|s)\s*0\b|特别篇|番外篇?|总集篇|剧场版|先导片|特典|花絮|幕后|\b(?:ova|oad|sp|special|specials|recap)\b)/i.test(unified);
}

function extractTitleSeasonNums(str) {
  if (!str) return [];
  const unified = unifyNumerals(String(str));
  const explicitRe = /(?:第\s*(\d+)\s*[季部]|\b(?:season|s)\s*(\d+)\b)/gi;
  const out = [];
  let m;
  while ((m = explicitRe.exec(unified)) !== null) {
    const n = parseInt(m[1] || m[2] || "", 10);
    if (n >= 1 && out.indexOf(n) === -1) out.push(n);
  }
  if (out.length > 0) return out;
  const partRe = /\bpart\s*(\d+)\b/gi;
  while ((m = partRe.exec(unified)) !== null) {
    const n = parseInt(m[1] || "", 10);
    if (n >= 1 && out.indexOf(n) === -1) out.push(n);
  }
  return out;
}

function hasSeasonMarker(str) {
  return extractTitleSeasonNums(str).length > 0;
}

function classifyTitleSeason(candTitle, seasonNum, tmdbTitle) {
  const cleaned = candTitle ? String(candTitle).trim() : "";
  if (!cleaned) return "empty";
  if (isNonRegularSeasonTitle(cleaned) && !isNonRegularSeasonTitle(tmdbTitle)) {
    return "non_regular";
  }
  const seasons = extractTitleSeasonNums(cleaned);
  if (seasons.length > 1) return "ambiguous";
  const hasKnown = (typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1);
  const sNum = hasKnown ? Math.floor(seasonNum) : null;
  if (!sNum) {
    return seasons.length === 0 ? "series_fallback" : "unknown_season";
  }
  if (sNum === 1) {
    return (seasons.length === 0 || seasons[0] === 1) ? "exact" : "wrong_season";
  }
  if (seasons.length === 1 && seasons[0] === sNum) return "exact";
  if (seasons.length === 0 || seasons[0] === 1) return "series_fallback";
  return "wrong_season";
}

function isTitleSeasonMatch(candTitle, seasonNum, tmdbTitle) {
  return classifyTitleSeason(candTitle, seasonNum, tmdbTitle) === "exact";
}

function evalImdbCandidate(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1) {
  if (mediaType !== "tv") return { reject: false, exact: true };
  const sNum = (typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const cleaned = candTitle ? String(candTitle).trim() : "";
  if (!cleaned) {
    return { reject: false, exact: !!(sNum === 1 && allowEmptyForS1) };
  }
  const cls = classifyTitleSeason(cleaned, sNum, tmdbTitle);
  if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") {
    return { reject: true, exact: false };
  }
  return { reject: false, exact: cls === "exact" };
}

function evalImdbSeasonExact(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1) {
  return evalImdbCandidate(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1).exact;
}

function isYearCompatible(doubanYear, mediaType, firstYear, latestYear, matchStrength) {
  if (!doubanYear) return true;
  const dy = parseInt(String(doubanYear), 10);
  if (isNaN(dy)) return true;
  const fy = firstYear ? parseInt(String(firstYear), 10) : NaN;
  const ly = latestYear ? parseInt(String(latestYear), 10) : NaN;
  const defaultMaxY = new Date().getUTCFullYear() + 2;

  if (mediaType === "tv") {
    const minY = !isNaN(fy) ? fy - 2 : 1990;
    const maxY = !isNaN(ly) ? ly + 1 : defaultMaxY;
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

async function fetchDiscoverTracked(mediaType, queryParams) {
  const endpoint = mediaType === "tv" ? "discover/tv" : "discover/movie";
  const resp = await tmdbGetSafe(endpoint, queryParams, 4200, 0);
  if (!resp || !Array.isArray(resp.results)) {
    return { ok: false, results: [] };
  }
  return { ok: true, results: resp.results };
}

async function fetchDiscover(mediaType, queryParams) {
  const tracked = await fetchDiscoverTracked(mediaType, queryParams);
  return tracked.results;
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
function isOrigTitleCompatible(aNorm, bNorm, aRaw, bRaw) {
  if (!aNorm || !bNorm) return true;
  if (aNorm === bNorm) return true;
  if (Math.min(aNorm.length, bNorm.length) >= 4 && (aNorm.includes(bNorm) || bNorm.includes(aNorm))) {
    return true;
  }
  return titleMatchStrength(aRaw || aNorm, bRaw || bNorm, "") > 0;
}

function upsertDoubanPool(title, origTitle, mediaType, record, opts) {
  if (!title || !record) return;
  const skipNonStrict = !!(opts && opts.skipNonStrict);
  const rawTitle = String(title || "");
  const rawOrig = String(origTitle || "").trim();
  const recOrigNorm = normalizeStrict(rawOrig);
  const recNonRegular = (mediaType === "tv") && isNonRegularSeasonTitle(rawTitle);
  const recSeasonNums = (mediaType === "tv") ? extractTitleSeasonNums(rawTitle) : [];
  const recSeasonSig = recSeasonNums.join(",");
  const keys = buildTitleKeys(rawTitle, rawOrig);
  const strictSet = new Set();
  if (rawTitle) strictSet.add(normalizeStrict(rawTitle));
  if (
    rawOrig &&
    !recNonRegular &&
    recSeasonNums.length <= 1 &&
    (!hasSeasonMarker(rawTitle) || hasSeasonMarker(rawOrig))
  ) {
    strictSet.add(recOrigNorm);
  }
  strictSet.delete("");

  const now = Date.now();
  const BUCKET_MAX = 6;
  const recScore = safeRatingNum(record.score) ? Number(record.score.toFixed(1)) : null;
  const recYear = record.year ? String(record.year) : "";

  for (const k of keys) {
    const isStrictKey = strictSet.has(k);
    if (!isStrictKey && skipNonStrict) continue;
    if (!isStrictKey && !recScore && !record.inHotPool) continue;

    const fullKey = `${mediaType}:${k}`;
    const rawBucket = DOUBAN_POOL_INDEX.get(fullKey);
    const bucket = Array.isArray(rawBucket)
      ? rawBucket.filter((e) => e && (now - e.ts) < CACHE_TTL_MS)
      : [];

    const slotIdx = bucket.findIndex((e) =>
      e.year === recYear &&
      e.isStrict === isStrictKey &&
      !!e.isNonRegular === recNonRegular &&
      (e.seasonSig || "") === recSeasonSig &&
      (e.origTitle || "") === recOrigNorm
    );
    const prev = slotIdx >= 0 ? bucket[slotIdx] : null;
    let entry;

    if (!isStrictKey) {
      entry = {
        rawTitle: rawTitle || (prev ? prev.rawTitle : ""),
        origTitle: recOrigNorm || (prev ? prev.origTitle : ""),
        origTitleRaw: rawOrig || (prev ? prev.origTitleRaw : ""),
        isNonRegular: recNonRegular,
        seasonSig: recSeasonSig,
        score: recScore || (prev ? prev.score : null),
        airedEp: null,
        totalEp: null,
        isFinished: false,
        year: recYear || (prev ? prev.year : ""),
        inHotPool: !!(record.inHotPool || (prev && prev.inHotPool)),
        isStrict: false,
        ts: now
      };
    } else {
      const recAired = record.airedEp || null;
      const recTotal = record.totalEp || null;
      const recFin = !!record.isFinished;
      const prevAired = prev ? (prev.airedEp || null) : null;
      const prevTotal = prev ? (prev.totalEp || null) : null;
      const prevFin = !!(prev && prev.isFinished);
      const conflict = !!(
        prev && (
          (prevFin && !recFin && recAired && prevTotal && recAired < prevTotal) ||
          (recFin && !prevFin && prevAired && recTotal && prevAired < recTotal)
        )
      );
      if (conflict) {
        entry = {
          rawTitle: rawTitle || (prev ? prev.rawTitle : ""),
          origTitle: recOrigNorm || (prev ? prev.origTitle : ""),
          origTitleRaw: rawOrig || (prev ? prev.origTitleRaw : ""),
          isNonRegular: recNonRegular,
          seasonSig: recSeasonSig,
          score: recScore || (prev ? prev.score : null),
          airedEp: !recFin && recAired ? recAired : (!prevFin && prevAired ? prevAired : null),
          totalEp: !recFin ? recTotal : (!prevFin ? prevTotal : null),
          isFinished: false,
          year: recYear || (prev ? prev.year : ""),
          inHotPool: !!(record.inHotPool || (prev && prev.inHotPool)),
          isStrict: true,
          ts: now
        };
      } else {
        entry = {
          rawTitle: rawTitle || (prev ? prev.rawTitle : ""),
          origTitle: recOrigNorm || (prev ? prev.origTitle : ""),
          origTitleRaw: rawOrig || (prev ? prev.origTitleRaw : ""),
          isNonRegular: recNonRegular,
          seasonSig: recSeasonSig,
          score: recScore || (prev ? prev.score : null),
          airedEp: Math.max(recAired || 0, prevAired || 0) || null,
          totalEp: Math.max(recTotal || 0, prevTotal || 0) || null,
          isFinished: !!(recFin || prevFin),
          year: recYear || (prev ? prev.year : ""),
          inHotPool: !!(record.inHotPool || (prev && prev.inHotPool)),
          isStrict: true,
          ts: now
        };
      }
    }

    if (slotIdx >= 0) {
      bucket[slotIdx] = entry;
    } else {
      bucket.push(entry);
      while (bucket.length > BUCKET_MAX) {
        let evictIdx = -1;
        let oldestTs = Infinity;
        for (let i = 0; i < bucket.length; i++) {
          if (!bucket[i].isStrict && bucket[i].ts < oldestTs) {
            oldestTs = bucket[i].ts;
            evictIdx = i;
          }
        }
        if (evictIdx === -1) {
          oldestTs = Infinity;
          for (let i = 0; i < bucket.length; i++) {
            if (bucket[i].ts < oldestTs) {
              oldestTs = bucket[i].ts;
              evictIdx = i;
            }
          }
        }
        if (evictIdx >= 0) bucket.splice(evictIdx, 1);
        else break;
      }
    }
    mapSetBounded(DOUBAN_POOL_INDEX, fullKey, bucket, CACHE_MAX_ENTRIES);
  }
}

function classifyPoolEntrySeason(item, knownSeason, tmdbTitle) {
  if (item.isNonRegular && !isNonRegularSeasonTitle(tmdbTitle)) return "non_regular";
  if (item.rawTitle) return classifyTitleSeason(item.rawTitle, knownSeason, tmdbTitle);
  const sig = item.seasonSig ? item.seasonSig.split(",").map((x) => parseInt(x, 10)).filter((x) => x >= 1) : [];
  if (sig.length > 1) return "ambiguous";
  if (!knownSeason) return sig.length === 0 ? "series_fallback" : "unknown_season";
  if (knownSeason === 1) return (sig.length === 0 || sig[0] === 1) ? "exact" : "wrong_season";
  if (sig.length === 1 && sig[0] === knownSeason) return "exact";
  if (sig.length === 0 || sig[0] === 1) return "series_fallback";
  return "wrong_season";
}

function lookupDoubanPool(title, origTitle, firstYear, latestYear, mediaType, seasonNum) {
  const seasonTitles = [];
  const fallbackTitles = [];
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1)
    ? Math.floor(seasonNum)
    : null;
  const needSeasonExact = (mediaType === "tv" && knownSeason && knownSeason > 1);
  if (needSeasonExact) {
    if (title) {
      seasonTitles.push(`${title} 第${knownSeason}季`);
      if (NUM_TO_CN[knownSeason]) seasonTitles.push(`${title} 第${NUM_TO_CN[knownSeason]}季`);
      seasonTitles.push(`${title} 第${knownSeason}部`);
      if (NUM_TO_CN[knownSeason]) seasonTitles.push(`${title} 第${NUM_TO_CN[knownSeason]}部`);
      seasonTitles.push(`${title} Season ${knownSeason}`);
    }
    if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) {
      seasonTitles.push(`${origTitle} Season ${knownSeason}`);
    }
  }
  if (title) fallbackTitles.push(title);
  if (origTitle) fallbackTitles.push(origTitle);

  const entries = [];
  const seen = new Set();
  if (needSeasonExact) {
    for (const st of seasonTitles) {
      const sk = normalizeStrict(st);
      if (sk && sk.length >= 2 && !seen.has(sk)) {
        seen.add(sk);
        entries.push({ key: sk, exactSeasonMatch: true });
      }
    }
  }
  for (const qt of fallbackTitles) {
    for (const k of buildTitleKeys(qt, "")) {
      if (!seen.has(k)) {
        seen.add(k);
        const allowFallbackExact = (mediaType !== "tv") || (knownSeason === 1);
        entries.push({ key: k, exactSeasonMatch: allowFallbackExact });
      }
    }
  }

  const targetY = parseInt(String(latestYear || firstYear || ""), 10);
  const qOrigNorm = origTitle ? normalizeStrict(origTitle) : "";
  const now = Date.now();
  let bestHit = null;

  for (const spec of entries) {
    const fullKey = `${mediaType}:${spec.key}`;
    const rawBucket = DOUBAN_POOL_INDEX.get(fullKey);
    if (!Array.isArray(rawBucket) || !rawBucket.length) continue;

    const validBucket = [];
    for (const item of rawBucket) {
      if (item && (now - item.ts) < CACHE_TTL_MS) validBucket.push(item);
    }
    if (validBucket.length === 0) {
      DOUBAN_POOL_INDEX.delete(fullKey);
      continue;
    }
    if (validBucket.length !== rawBucket.length) {
      DOUBAN_POOL_INDEX.set(fullKey, validBucket);
    }

    const candidates = [];
    for (const item of validBucket) {
      if (qOrigNorm && item.origTitle && !isOrigTitleCompatible(item.origTitle, qOrigNorm, item.origTitleRaw || "", origTitle || "")) {
        continue;
      }
      if (mediaType === "tv") {
        const cls = classifyPoolEntrySeason(item, knownSeason, title || origTitle || "");
        if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
        if (knownSeason === 1 && cls !== "exact") continue;
        if (!isYearCompatible(item.year, mediaType, firstYear, latestYear, 2)) continue;
        const iy = item.year ? parseInt(String(item.year), 10) : NaN;
        const yearDist = (!isNaN(targetY) && !isNaN(iy)) ? Math.abs(targetY - iy) : 20;
        candidates.push({ item, yearDist, cls });
      } else {
        if (!isYearCompatible(item.year, mediaType, firstYear, latestYear, 2)) continue;
        const iy = item.year ? parseInt(String(item.year), 10) : NaN;
        const yearDist = (!isNaN(targetY) && !isNaN(iy)) ? Math.abs(targetY - iy) : 20;
        candidates.push({ item, yearDist, cls: "exact" });
      }
    }
    if (!candidates.length) continue;

    if (!qOrigNorm && candidates.length > 1) {
      const distinctOrigs = [];
      let origAmbiguous = false;
      for (const cItem of candidates) {
        const on = cItem.item.origTitle;
        if (!on) continue;
        const compatibleWithAny = distinctOrigs.some((d) => isOrigTitleCompatible(on, d.norm, cItem.item.origTitleRaw || "", d.raw));
        if (distinctOrigs.length > 0 && !compatibleWithAny) {
          origAmbiguous = true;
          break;
        }
        distinctOrigs.push({ norm: on, raw: cItem.item.origTitleRaw || "" });
      }
      if (origAmbiguous) continue;
    }

    candidates.sort((a, b) => {
      if (qOrigNorm) {
        const aOrig = (a.item.origTitle && isOrigTitleCompatible(a.item.origTitle, qOrigNorm, a.item.origTitleRaw || "", origTitle || "")) ? 1 : 0;
        const bOrig = (b.item.origTitle && isOrigTitleCompatible(b.item.origTitle, qOrigNorm, b.item.origTitleRaw || "", origTitle || "")) ? 1 : 0;
        if (aOrig !== bOrig) return bOrig - aOrig;
      }
      if (mediaType === "tv" && knownSeason) {
        const aEx = a.cls === "exact" ? 1 : 0;
        const bEx = b.cls === "exact" ? 1 : 0;
        if (aEx !== bEx) return bEx - aEx;
      }
      if (spec.exactSeasonMatch && a.item.isStrict !== b.item.isStrict) {
        return a.item.isStrict ? -1 : 1;
      }
      if (a.yearDist !== b.yearDist) return a.yearDist - b.yearDist;
      const aScore = a.item.score ? 1 : 0;
      const bScore = b.item.score ? 1 : 0;
      return bScore - aScore;
    });

    const chosenCand = candidates[0];
    const chosen = chosenCand.item;
    const canExact = (mediaType !== "tv")
      ? !!(spec.exactSeasonMatch && chosen.isStrict)
      : !!(knownSeason && chosenCand.cls === "exact" && spec.exactSeasonMatch && chosen.isStrict);
    const chosenScore = chosen.score || null;
    const isScoreExact = (mediaType !== "tv")
      ? !!chosenScore
      : (knownSeason ? !!(canExact && chosenScore) : false);
    const normalized = canExact
      ? {
          score: chosenScore,
          airedEp: chosen.airedEp || null,
          totalEp: chosen.totalEp || null,
          isFinished: !!chosen.isFinished,
          year: chosen.year || "",
          inHotPool: !!chosen.inHotPool,
          exactSeasonMatch: true,
          scoreExactSeason: isScoreExact
        }
      : {
          score: chosenScore,
          airedEp: null,
          totalEp: null,
          isFinished: false,
          year: chosen.year || "",
          inHotPool: !!chosen.inHotPool,
          exactSeasonMatch: false,
          scoreExactSeason: isScoreExact
        };

    if (normalized.score) {
      if (bestHit && bestHit.exactSeasonMatch && !normalized.exactSeasonMatch) {
        return Object.assign({}, bestHit, {
          score: normalized.score,
          scoreExactSeason: !!normalized.scoreExactSeason,
          inHotPool: !!(bestHit.inHotPool || normalized.inHotPool)
        });
      }
      return normalized;
    }
    if (
      (normalized.airedEp || normalized.totalEp || normalized.isFinished || normalized.inHotPool) &&
      (!bestHit || (normalized.exactSeasonMatch && !bestHit.exactSeasonMatch))
    ) {
      bestHit = normalized;
    }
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
        const score = (isFinite(val) && val > 0 && val <= 10 && (cnt === 0 || cnt >= 20)) ? Number(val.toFixed(1)) : null;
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
        const score = (isFinite(val) && val > 0 && val <= 10 && (cnt === 0 || cnt >= 20)) ? Number(val.toFixed(1)) : null;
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
        const score = (!isNaN(r) && isFinite(r) && r > 0 && r <= 10) ? Number(r.toFixed(1)) : null;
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

async function warmDoubanPoolForCategory(catKey, region) {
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
      if (region === "western") {
        tasks.push(
          fetchDoubanExploreBatch("tv", "欧美", "T"),
          fetchDoubanCollectionBatch("tv_american", "tv")
        );
      } else if (region === "jpkr") {
        tasks.push(
          fetchDoubanCollectionBatch("tv_korean", "tv"),
          fetchDoubanCollectionBatch("tv_japanese", "tv")
        );
      } else if (region === "jp") {
        tasks.push(
          fetchDoubanExploreBatch("tv", "日本", "T"),
          fetchDoubanCollectionBatch("tv_japanese", "tv")
        );
      } else if (region === "kr") {
        tasks.push(
          fetchDoubanExploreBatch("tv", "韩国", "T"),
          fetchDoubanCollectionBatch("tv_korean", "tv")
        );
      } else {
        tasks.push(
          fetchDoubanExploreBatch("tv", "欧美", "T"),
          fetchDoubanCollectionBatch("tv_american", "tv"),
          fetchDoubanCollectionBatch("tv_korean", "tv"),
          fetchDoubanCollectionBatch("tv_japanese", "tv")
        );
      }
      break;
    case "jpKrDrama":
      if (region === "jp") {
        tasks.push(
          fetchDoubanExploreBatch("tv", "日本", "T"),
          fetchDoubanCollectionBatch("tv_japanese", "tv")
        );
      } else if (region === "kr") {
        tasks.push(
          fetchDoubanExploreBatch("tv", "韩国", "T"),
          fetchDoubanCollectionBatch("tv_korean", "tv")
        );
      } else {
        tasks.push(
          fetchDoubanCollectionBatch("tv_korean", "tv"),
          fetchDoubanCollectionBatch("tv_japanese", "tv")
        );
      }
      break;
    case "weeklyOnAir":
      tasks.push(
        fetchDoubanCollectionBatch("tv_hot", "tv"),
        fetchDoubanCollectionBatch("tv_domestic", "tv"),
        fetchDoubanCollectionBatch("tv_american", "tv"),
        fetchDoubanCollectionBatch("tv_animation", "tv")
      );
      break;
    case "recentTopRated":
      tasks.push(
        fetchDoubanCollectionBatch("movie_hot_gaia", "movie"),
        fetchDoubanCollectionBatch("tv_hot", "tv"),
        fetchDoubanCollectionBatch("movie_latest", "movie")
      );
      break;
    case "hkTw":
      tasks.push(
        fetchDoubanExploreBatch("movie", "香港", "T"),
        fetchDoubanExploreBatch("movie", "台湾", "T"),
        fetchDoubanExploreBatch("tv", "台湾", "T")
      );
      break;
    case "overseasVariety":
      if (region === "western") {
        tasks.push(
          fetchDoubanExploreBatch("tv", "综艺,欧美", "T"),
          fetchDoubanCollectionBatch("tv_variety_show", "tv")
        );
      } else if (region === "jp") {
        tasks.push(
          fetchDoubanExploreBatch("tv", "综艺,日本", "T"),
          fetchDoubanCollectionBatch("tv_variety_show", "tv")
        );
      } else if (region === "kr") {
        tasks.push(
          fetchDoubanExploreBatch("tv", "综艺,韩国", "T"),
          fetchDoubanCollectionBatch("tv_variety_show", "tv")
        );
      } else {
        tasks.push(
          fetchDoubanExploreBatch("tv", "综艺,韩国", "T"),
          fetchDoubanExploreBatch("tv", "综艺,欧美", "T"),
          fetchDoubanCollectionBatch("tv_variety_show", "tv")
        );
      }
      break;
    case "classicMasterpieces":
      tasks.push(
        fetchDoubanCollectionBatch("movie_top250", "movie"),
        fetchDoubanCollectionBatch("tv_hot", "tv")
      );
      break;
    case "upcoming":
      break;
    case "overseasMovie":
      tasks.push(
        fetchDoubanExploreBatch("movie", "欧美", "T"),
        fetchDoubanExploreBatch("movie", "韩国", "T"),
        fetchDoubanExploreBatch("movie", "日本", "T"),
        fetchDoubanCollectionBatch("movie_latest", "movie"),
        fetchDoubanCollectionBatch("movie_hot_gaia", "movie")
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
    default:
      break;
  }
  if (tasks.length) {
    const allDone = Promise.all(tasks).catch(() => {});
    if (typeof setTimeout === "function") {
      let warmTimer = null;
      await Promise.race([
        allDone,
        new Promise((resolve) => { warmTimer = setTimeout(resolve, WARM_SOFT_WAIT_MS); })
      ]).finally(() => {
        if (warmTimer) clearTimeout(warmTimer);
      });
    } else {
      await allDone;
    }
  }
}

// ==============================================================================
// 通道 1 + 2 + 3：IMDb直查 + 多候选季依次取分 + rexxar单次多季搜索（带全局限流）
// ==============================================================================
async function fetchDoubanDetailBySubjectId(subjectId, mediaType, opts) {
  if (!subjectId) return null;
  const needEp = (mediaType === "tv") && !(opts && opts.needEp === false);
  let score = null;
  let hadValidResp = false;
  let hadSubError = false;
  let subjectTitle = "";
  const epParsed = { airedEp: null, totalEp: null, isFinished: false };

  const absRaw = await doubanRequestRaw(
    "GET",
    `https://movie.douban.com/j/subject_abstract?subject_id=${encodeURIComponent(subjectId)}`,
    null,
    EXPLORE_HEADERS,
    2400
  );
  if (!absRaw.ok && absRaw.status !== 404) {
    hadSubError = true;
  }
  const absData = absRaw.ok ? absRaw.data : null;
  const sub = absData && absData.subject;
  if (sub) {
    hadValidResp = true;
    if (sub.title) subjectTitle = String(sub.title);
    const rNum = sub.rate ? parseFloat(sub.rate) : NaN;
    if (!isNaN(rNum) && isFinite(rNum) && rNum > 0 && rNum <= 10) score = Number(rNum.toFixed(1));
    if (sub.episodes_count) {
      const ec = parseInt(String(sub.episodes_count), 10);
      if (!isNaN(ec) && ec > 0) epParsed.totalEp = ec;
    }
  }

  if (!score || (needEp && !epParsed.airedEp)) {
    const primaryKind = mediaType === "tv" ? "tv" : "movie";
    const altKind = mediaType === "tv" ? "movie" : "tv";
    const subjectHeaders = Object.assign({}, MOBILE_HEADERS, {
      Referer: `https://m.douban.com/movie/subject/${subjectId}/`
    });
    const primaryRaw = await doubanRequestRaw(
      "GET",
      `https://m.douban.com/rexxar/api/v2/${primaryKind}/${encodeURIComponent(subjectId)}`,
      null,
      subjectHeaders,
      2400
    );
    let dData = (primaryRaw.ok && primaryRaw.data && primaryRaw.data.id) ? primaryRaw.data : null;
    let altRaw = null;
    // 豆瓣常将剧场版/OVA/特辑归在 movie 而 TMDB 归在 tv（反之亦然），自动跨类型兜底一次
    if (!dData) {
      altRaw = await doubanRequestRaw(
        "GET",
        `https://m.douban.com/rexxar/api/v2/${altKind}/${encodeURIComponent(subjectId)}`,
        null,
        WECHAT_HEADERS,
        2400
      );
      dData = (altRaw.ok && altRaw.data && altRaw.data.id) ? altRaw.data : null;
    }
    if (!dData) {
      if ((!primaryRaw.ok && primaryRaw.status !== 404) || (altRaw && !altRaw.ok && altRaw.status !== 404)) {
        hadSubError = true;
      }
    } else {
      hadValidResp = true;
      if (!subjectTitle && dData.title) subjectTitle = String(dData.title);
      if (!score && dData.rating && typeof dData.rating.value === "number" && isFinite(dData.rating.value) && dData.rating.value > 0 && dData.rating.value <= 10) {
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
    if (hadSubError) return null;
    return hadValidResp ? { title: subjectTitle, score: null, airedEp: null, totalEp: null, isFinished: false, confirmedEmpty: true } : null;
  }
  return {
    title: subjectTitle,
    score: score,
    airedEp: epParsed.airedEp,
    totalEp: epParsed.totalEp,
    isFinished: epParsed.isFinished,
    confirmedEmpty: false
  };
}

async function fetchDoubanByImdbDirect(imdbId, mediaType, seasonNum, tmdbTitle, opts) {
  if (!imdbId || !/^tt\d+$/i.test(imdbId)) return null;

  let hadPostError = false;
  let hadRejectedPost = false;

  if (Date.now() >= IMDB_POST_CIRCUIT_UNTIL) {
    const url = `https://api.douban.com/v2/movie/imdb/${encodeURIComponent(imdbId)}?apikey=${DOUBAN_API_KEY}`;
    const raw = await doubanRequestRaw("POST", url, `apikey=${DOUBAN_API_KEY}`, FORM_HEADERS, 2200);
    const data = raw.data;
    const isNotFound = raw.status === 404 || (data && (data.code === 5000 || /not_found/i.test(String(data.msg || ""))));
    const isAuthOrRateErr = !!(data && (data.code === 104 || data.code === 112 || data.code === 1998));

    if (raw.ok && data && (data.id || data.rating || data.title) && !isNotFound && !isAuthOrRateErr) {
      IMDB_POST_FAIL_STREAK = 0;
      let score = null;
      if (data.rating) {
        const avg = parseFloat(data.rating.average || data.rating.value || "");
        const cnt = typeof data.rating.numRaters === "number" ? data.rating.numRaters : 999;
        if (!isNaN(avg) && isFinite(avg) && avg > 0 && avg <= 10 && (cnt === 0 || cnt >= 20)) {
          score = Number(avg.toFixed(1));
        }
      }
      let totalEp = null;
      if (data.attrs && Array.isArray(data.attrs.episodes) && data.attrs.episodes[0]) {
        const ec = parseInt(String(data.attrs.episodes[0]), 10);
        if (!isNaN(ec) && ec > 0) totalEp = ec;
      }
      const postTitle = String(data.title || data.alt_title || "");
      const postEv = evalImdbCandidate(mediaType, seasonNum, postTitle, tmdbTitle, true);
      if (postEv.reject) {
        hadRejectedPost = true;
      } else if (score) {
        return {
          score: score,
          airedEp: null,
          totalEp: postEv.exact ? totalEp : null,
          isFinished: false,
          exactSeasonMatch: postEv.exact,
          scoreExactSeason: postEv.exact
        };
      } else {
        const idStr = String(data.id || data.alt || "");
        const mId = idStr.match(/(\d{6,10})/);
        if (mId) {
          const detail = await fetchDoubanDetailBySubjectId(mId[1], mediaType, opts);
          if (!detail) {
            hadPostError = true;
          } else if (detail.score) {
            const detTitle = detail.title || postTitle;
            const detEv = evalImdbCandidate(mediaType, seasonNum, detTitle, tmdbTitle, true);
            if (!detEv.reject) {
              return {
                title: detTitle,
                score: detail.score,
                airedEp: detEv.exact ? detail.airedEp : null,
                totalEp: detEv.exact ? (detail.totalEp || totalEp) : null,
                isFinished: detEv.exact ? detail.isFinished : false,
                exactSeasonMatch: detEv.exact,
                scoreExactSeason: detEv.exact,
                confirmedEmpty: false
              };
            }
            hadRejectedPost = true;
          }
        }
      }
    } else if (isNotFound) {
      IMDB_POST_FAIL_STREAK = 0;
    } else if (!raw.ok || raw.rateLimited || isAuthOrRateErr) {
      hadPostError = true;
      IMDB_POST_FAIL_STREAK += 1;
      if (IMDB_POST_FAIL_STREAK >= 4) {
        IMDB_POST_CIRCUIT_UNTIL = Date.now() + 30 * 60 * 1000;
      }
    }
  }

  const suggestRaw = await doubanRequestRaw(
    "GET",
    `https://movie.douban.com/j/subject_suggest?q=${encodeURIComponent(imdbId)}`,
    null,
    EXPLORE_HEADERS,
    2400
  );
  const suggestList = suggestRaw.ok && Array.isArray(suggestRaw.data) ? suggestRaw.data : null;
  if (suggestList && suggestList.length > 0) {
    const validSuggests = [];
    let sawConfirmedReject = hadRejectedPost;
    for (let i = 0; i < Math.min(suggestList.length, 3); i++) {
      const s = suggestList[i];
      if (!s || !s.id) continue;
      const ev = evalImdbCandidate(mediaType, seasonNum, s.title || "", tmdbTitle, true);
      if (ev.reject) {
        sawConfirmedReject = true;
        continue;
      }
      validSuggests.push({ s, exact: ev.exact });
    }
    validSuggests.sort((a, b) => (a.exact === b.exact ? 0 : (a.exact ? -1 : 1)));
    for (let vi = 0; vi < Math.min(validSuggests.length, 2); vi++) {
      const cand = validSuggests[vi].s;
      const detail = await fetchDoubanDetailBySubjectId(String(cand.id), mediaType, opts);
      if (!detail) continue;
      const finalTitle = detail.title || cand.title || "";
      const finalEv = evalImdbCandidate(mediaType, seasonNum, finalTitle, tmdbTitle, true);
      if (finalEv.reject) {
        sawConfirmedReject = true;
        continue;
      }
      if (!finalEv.exact) {
        detail.airedEp = null;
        detail.totalEp = null;
        detail.isFinished = false;
      } else if (!detail.totalEp && cand.episode) {
        const ec = parseInt(String(cand.episode), 10);
        if (!isNaN(ec) && ec > 0) detail.totalEp = ec;
      }
      detail.exactSeasonMatch = finalEv.exact;
      detail.scoreExactSeason = !!(detail.score && finalEv.exact);
      return detail;
    }
    if (sawConfirmedReject && !hadPostError) {
      return { score: null, airedEp: null, totalEp: null, isFinished: false, exactSeasonMatch: false, scoreExactSeason: false, confirmedEmpty: true };
    }
  } else if (suggestList && suggestList.length === 0 && !hadPostError) {
    return { score: null, airedEp: null, totalEp: null, isFinished: false, exactSeasonMatch: false, scoreExactSeason: false, confirmedEmpty: true };
  }
  return null;
}

// 多候选匹配：返回按「S2+ 当季优先 -> 标题贴合度 -> 年份接近度」排序的前 3 个候选词条
async function queryDoubanSuggestCandidates(queryText, title, origTitle, firstYear, latestYear, mediaType, seasonNum) {
  if (!queryText) return { ok: false, list: [] };
  const raw = await doubanRequestRaw(
    "GET",
    `https://movie.douban.com/j/subject_suggest?q=${encodeURIComponent(queryText)}`,
    null,
    EXPLORE_HEADERS,
    2400
  );
  if (!raw.ok || !Array.isArray(raw.data)) return { ok: false, list: [] };
  const list = raw.data;
  if (!list.length) return { ok: true, list: [] };

  const fallbackYear = new Date().getUTCFullYear();
  const targetYear = parseInt(String(latestYear || firstYear || fallbackYear), 10) || fallbackYear;
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1)
    ? Math.floor(seasonNum)
    : null;
  const matched = [];

  for (const s of list) {
    if (!s || !s.id || !s.title) continue;
    const candTitle = String(s.title || s.sub_title || "");
    let seasonExact = true;
    if (mediaType === "tv") {
      const cls = classifyTitleSeason(candTitle, knownSeason, title);
      if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
      seasonExact = (cls === "exact");
    }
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
      title: candTitle,
      epCount: epCount > 0 ? epCount : null,
      strength: strength,
      yearDist: yearDist,
      year: isNaN(sy) ? 0 : sy,
      seasonExact: seasonExact
    });
  }

  matched.sort((a, b) => {
    if (mediaType === "tv" && knownSeason && knownSeason > 1 && a.seasonExact !== b.seasonExact) {
      return a.seasonExact ? -1 : 1;
    }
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
  return { ok: true, list: out };
}

// 单次 rexxar 搜索直接扫描所有匹配季（1 次请求就能从多季结果里直接挑出有豆瓣分的最新一季！）
async function queryDoubanRexxarSearch(queryText, title, origTitle, firstYear, latestYear, mediaType, seasonNum) {
  if (!queryText) return { ok: false, result: null };
  const raw = await doubanRequestRaw(
    "GET",
    `https://m.douban.com/rexxar/api/v2/search/weixin?q=${encodeURIComponent(queryText)}`,
    null,
    WECHAT_HEADERS,
    2400
  );
  if (!raw.ok) return { ok: false, result: null };
  const wxData = raw.data;
  const items = (wxData && wxData.subjects && Array.isArray(wxData.subjects.items)) ? wxData.subjects.items : [];
  if (!items.length) return { ok: true, result: null };

  const fallbackYear = new Date().getUTCFullYear();
  const targetYear = parseInt(String(latestYear || firstYear || fallbackYear), 10) || fallbackYear;
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1)
    ? Math.floor(seasonNum)
    : null;
  const ratedHits = [];
  let unratedEpHit = null;

  for (const entry of items) {
    const t = entry && entry.target;
    if (!t || !t.id) continue;
    if (t.type === "movie" && mediaType === "tv") continue;
    if (t.type === "tv" && mediaType === "movie") continue;

    let seasonExact = true;
    if (mediaType === "tv") {
      const cls = classifyTitleSeason(t.title, knownSeason, title);
      if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
      seasonExact = (cls === "exact");
    }

    const strength = titleMatchStrength(t.title, title, origTitle);
    if (strength <= 0) continue;
    if (!isYearCompatible(t.year, mediaType, firstYear, latestYear, strength)) continue;

    let sc = null;
    if (t.rating && typeof t.rating.value === "number" && isFinite(t.rating.value) && t.rating.value > 0 && t.rating.value <= 10) {
      const cnt = typeof t.rating.count === "number" ? t.rating.count : 999;
      if (cnt === 0 || cnt >= 20) sc = Number(t.rating.value.toFixed(1));
    }
    const ep = parseDoubanEpisodesText([t.episodes_info, t.card_subtitle, t.abstract].filter(Boolean).join(" "));
    const ty = t.year ? parseInt(String(t.year), 10) : NaN;
    const yearDist = isNaN(ty) ? 20 : Math.abs(targetYear - ty);

    if (sc) {
      ratedHits.push({
        score: sc,
        ep: ep,
        seasonExact: seasonExact,
        strength: strength,
        yearDist: yearDist
      });
    } else if (!unratedEpHit && seasonExact && (ep.airedEp || ep.totalEp || ep.isFinished)) {
      unratedEpHit = {
        score: null,
        airedEp: ep.airedEp,
        totalEp: ep.totalEp,
        isFinished: ep.isFinished,
        exactSeasonMatch: true,
        scoreExactSeason: false
      };
    }
  }

  if (ratedHits.length > 0) {
    ratedHits.sort((a, b) => {
      if (mediaType === "tv" && knownSeason && knownSeason > 1 && a.seasonExact !== b.seasonExact) {
        return a.seasonExact ? -1 : 1;
      }
      if (b.strength !== a.strength) return b.strength - a.strength;
      if (a.seasonExact !== b.seasonExact) return a.seasonExact ? -1 : 1;
      return a.yearDist - b.yearDist;
    });
    const top = ratedHits[0];
    const hasUnratedSeasonEp = !!(unratedEpHit && !top.seasonExact);
    return {
      ok: true,
      result: {
        score: top.score,
        airedEp: top.seasonExact ? top.ep.airedEp : (hasUnratedSeasonEp ? unratedEpHit.airedEp : null),
        totalEp: top.seasonExact ? top.ep.totalEp : (hasUnratedSeasonEp ? unratedEpHit.totalEp : null),
        isFinished: top.seasonExact ? top.ep.isFinished : (hasUnratedSeasonEp ? unratedEpHit.isFinished : false),
        exactSeasonMatch: !!(top.seasonExact || hasUnratedSeasonEp),
        scoreExactSeason: top.seasonExact
      }
    };
  }

  return { ok: true, result: unratedEpHit };
}

function buildPersistScoreKey(mediaType, tmdbId, imdbId, title, origTitle, firstYear, latestYear, seasonNum) {
  const cleanTmdb = (tmdbId != null && /^\d+$/.test(String(tmdbId))) ? String(tmdbId) : "";
  const cleanImdb = (imdbId && /^tt\d+$/i.test(String(imdbId))) ? String(imdbId).toLowerCase() : "";
  const norm = normalizeStrict(title || origTitle || "");
  if (mediaType === "tv") {
    if (typeof seasonNum !== "number" || !isFinite(seasonNum) || seasonNum < 1) return "";
    const sNum = Math.floor(seasonNum);
    if (cleanTmdb) return `tv:tmdb:${cleanTmdb}:s${sNum}`;
    if (cleanImdb) return `tv:imdb:${cleanImdb}:s${sNum}`;
    if (norm) return `tv:t:${norm}:s${sNum}:${sNum > 1 ? (latestYear || firstYear || "") : (firstYear || "")}`;
    return "";
  }
  if (cleanTmdb) return `m:tmdb:${cleanTmdb}`;
  if (cleanImdb) return `m:imdb:${cleanImdb}`;
  if (norm) return `m:t:${norm}:${firstYear || ""}`;
  return "";
}

function parsePersistEntry(raw, now) {
  let obj = null;
  try {
    if (typeof raw === "string" && raw.trim()) {
      obj = JSON.parse(raw);
    } else if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      obj = raw;
    }
  } catch (e) {
    return { valid: false, expired: false, entry: null };
  }
  if (!obj || typeof obj !== "object") return { valid: false, expired: false, entry: null };
  const s = safeRatingNum(obj.s);
  const t = (typeof obj.t === "number" && isFinite(obj.t)) ? obj.t : 0;
  if (!s || !t || t > now + 60 * 1000) return { valid: false, expired: false, entry: null };
  const remainingTtl = PERSIST_TTL_MS - (now - t);
  if (remainingTtl <= 0) {
    return { valid: false, expired: true, entry: null };
  }
  const w = (typeof obj.w === "number" && isFinite(obj.w)) ? obj.w : 0;
  return {
    valid: true,
    expired: false,
    entry: { s: Number(s.toFixed(1)), y: obj.y ? String(obj.y) : "", t, w },
    remainingTtl
  };
}

function persistMemSet(persistKey, entry) {
  if (!persistKey || !entry || !safeRatingNum(entry.s)) return;
  if (PERSIST_SCORE_MAP.has(persistKey)) PERSIST_SCORE_MAP.delete(persistKey);
  PERSIST_SCORE_MAP.set(persistKey, entry);
  const now = Date.now();
  for (const [k, v] of Array.from(PERSIST_SCORE_MAP.entries())) {
    if (!v || (now - v.t) >= PERSIST_TTL_MS) PERSIST_SCORE_MAP.delete(k);
  }
  while (PERSIST_SCORE_MAP.size > PERSIST_MAX_ENTRIES) {
    let oldestKey = null;
    let oldestTs = Infinity;
    for (const [k, v] of PERSIST_SCORE_MAP.entries()) {
      const vt = v && typeof v.t === "number" ? v.t : 0;
      if (vt < oldestTs) {
        oldestTs = vt;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) PERSIST_SCORE_MAP.delete(oldestKey);
    else break;
  }
}

function storageGetWithTimeout(storageKey, timeoutMs) {
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.get !== "function") {
    return { promise: Promise.resolve({ timedOut: false, ok: false, value: null }), rawPromise: null };
  }
  let rawPromise = null;
  try {
    rawPromise = Promise.resolve().then(() => Widget.storage.get(storageKey));
  } catch (e) {
    return { promise: Promise.resolve({ timedOut: false, ok: false, value: null }), rawPromise: null };
  }
  let timer = null;
  const racePromise = new Promise((resolve) => {
    let settled = false;
    const done = (res) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve(res);
    };
    if (timeoutMs > 0 && typeof setTimeout === "function") {
      timer = setTimeout(() => {
        done({ timedOut: true, ok: false, value: null });
      }, timeoutMs);
    }
    rawPromise.then(
      (val) => done({ timedOut: false, ok: true, value: val }),
      () => done({ timedOut: false, ok: false, value: null })
    );
  });
  return { promise: racePromise, rawPromise };
}

function storageSetWithTimeout(storageKey, value, timeoutMs = PERSIST_SET_TIMEOUT_MS) {
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.set !== "function") {
    return Promise.resolve({ timedOut: false, ok: false, rawPromise: null });
  }
  let rawPromise = null;
  try {
    rawPromise = Promise.resolve().then(() => Widget.storage.set(storageKey, value));
  } catch (e) {
    return Promise.resolve({ timedOut: false, ok: false, rawPromise: null });
  }
  let timer = null;
  return new Promise((resolve) => {
    let settled = false;
    const done = (res) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve(res);
    };
    if (timeoutMs > 0 && typeof setTimeout === "function") {
      timer = setTimeout(() => done({ timedOut: true, ok: false, rawPromise }), timeoutMs);
    }
    rawPromise.then(
      () => done({ timedOut: false, ok: true, rawPromise }),
      () => done({ timedOut: false, ok: false, rawPromise })
    );
  });
}

async function readPersistedScore(persistKey) {
  if (!persistKey) return null;
  const now = Date.now();
  const mem = PERSIST_SCORE_MAP.get(persistKey);
  if (mem) {
    const rem = PERSIST_TTL_MS - (now - mem.t);
    if (rem > 0 && safeRatingNum(mem.s)) {
      return { s: mem.s, y: mem.y || "", t: mem.t, remainingTtl: rem };
    }
    PERSIST_SCORE_MAP.delete(persistKey);
  }
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.get !== "function") {
    return null;
  }
  if (Date.now() < PERSIST_READ_BACKOFF_UNTIL) {
    return null;
  }
  const storageKey = `${PERSIST_ITEM_PREFIX}${persistKey}`;
  const req = storageGetWithTimeout(storageKey, PERSIST_READ_TIMEOUT_MS);
  if (req.rawPromise) {
    req.rawPromise.then((lateVal) => {
      const parsedLate = parsePersistEntry(lateVal, Date.now());
      if (parsedLate.valid) {
        const cur = PERSIST_SCORE_MAP.get(persistKey);
        if (!cur || parsedLate.entry.t > cur.t) {
          persistMemSet(persistKey, parsedLate.entry);
        }
      }
    }).catch(() => {});
  }
  const res = await req.promise;
  if (res.timedOut) {
    PERSIST_READ_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
    return null;
  }
  if (!res.ok) return null;
  const resNow = Date.now();
  const parsed = parsePersistEntry(res.value, resNow);
  const cur = PERSIST_SCORE_MAP.get(persistKey);
  const curRem = (cur && safeRatingNum(cur.s)) ? (PERSIST_TTL_MS - (resNow - cur.t)) : 0;
  if (parsed.valid) {
    if (curRem > 0 && cur.t >= parsed.entry.t) {
      return { s: cur.s, y: cur.y || "", t: cur.t, remainingTtl: curRem };
    }
    persistMemSet(persistKey, parsed.entry);
    return { s: parsed.entry.s, y: parsed.entry.y, t: parsed.entry.t, remainingTtl: parsed.remainingTtl };
  }
  return null;
}

function sanitizePersistIndex(raw, now) {
  let obj = null;
  try {
    if (typeof raw === "string" && raw.trim()) obj = JSON.parse(raw);
    else if (raw && typeof raw === "object" && !Array.isArray(raw)) obj = raw;
  } catch (e) {
    return {};
  }
  const entries = (obj && obj.entries && typeof obj.entries === "object" && !Array.isArray(obj.entries)) ? obj.entries : {};
  const out = {};
  for (const k of Object.keys(entries)) {
    const ts = entries[k];
    if (typeof ts === "number" && isFinite(ts) && ts > 0 && ts <= now + 60 * 1000 && (now - ts) < PERSIST_TTL_MS) {
      out[k] = ts;
    }
  }
  return out;
}

function schedulePersistFlush() {
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.set !== "function") return;
  if (PERSIST_FLUSH_PROMISE) return;
  PERSIST_FLUSH_PROMISE = (async () => {
    while (PERSIST_DIRTY || PERSIST_PENDING_WRITES.size > 0) {
      PERSIST_DIRTY = false;
      const batch = new Map(PERSIST_PENDING_WRITES);
      PERSIST_PENDING_WRITES.clear();
      if (batch.size === 0) continue;
      try {
        const writtenTimestamps = {};
        for (const [k, entry] of batch.entries()) {
          const storageKey = `${PERSIST_ITEM_PREFIX}${k}`;
          const setRes = await storageSetWithTimeout(
            storageKey,
            JSON.stringify(entry),
            PERSIST_SET_TIMEOUT_MS
          );
          if (setRes.ok) {
            writtenTimestamps[k] = entry.t;
          } else if (setRes.timedOut && setRes.rawPromise) {
            setRes.rawPromise.then(() => {
              const cur = PERSIST_SCORE_MAP.get(k);
              if (cur && ((cur.w || 0) > (entry.w || 0) || cur.t > entry.t)) {
                Promise.resolve().then(() => Widget.storage.set(storageKey, JSON.stringify(cur))).catch(() => {});
              }
            }, () => {});
          }
        }
        if (Object.keys(writtenTimestamps).length === 0) continue;

        let indexEntries = {};
        let idxReadOk = false;
        if (typeof Widget.storage.get === "function" && Date.now() >= PERSIST_READ_BACKOFF_UNTIL) {
          const idxRes = await storageGetWithTimeout(PERSIST_INDEX_KEY, PERSIST_READ_TIMEOUT_MS).promise;
          if (idxRes.timedOut) {
            PERSIST_READ_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
          } else if (idxRes.ok) {
            indexEntries = sanitizePersistIndex(idxRes.value, Date.now());
            idxReadOk = true;
          }
        }

        if (idxReadOk) {
          for (const k of Object.keys(writtenTimestamps)) {
            indexEntries[k] = Math.max(indexEntries[k] || 0, writtenTimestamps[k]);
          }
          const sortedKeys = Object.keys(indexEntries).sort((a, b) => indexEntries[a] - indexEntries[b]);
          const overflowCount = Math.max(0, sortedKeys.length - PERSIST_MAX_ENTRIES);
          const evicted = sortedKeys.slice(0, overflowCount);
          for (const ek of evicted) {
            if (PERSIST_PENDING_WRITES.has(ek)) continue;
            delete indexEntries[ek];
            PERSIST_SCORE_MAP.delete(ek);
            if (typeof Widget.storage.remove === "function") {
              Promise.resolve().then(() => Widget.storage.remove(`${PERSIST_ITEM_PREFIX}${ek}`)).catch(() => {});
            }
          }
          await storageSetWithTimeout(PERSIST_INDEX_KEY, JSON.stringify({ v: 2, entries: indexEntries }), PERSIST_SET_TIMEOUT_MS);
        }
      } catch (e) {}
    }
  })().finally(() => {
    PERSIST_FLUSH_PROMISE = null;
    if (PERSIST_DIRTY || PERSIST_PENDING_WRITES.size > 0) schedulePersistFlush();
  });
}

async function flushPersistedScores(maxWaitMs = 150) {
  if (!PERSIST_FLUSH_PROMISE) return;
  if (typeof setTimeout !== "function") {
    await PERSIST_FLUSH_PROMISE.catch(() => {});
    return;
  }
  let timer = null;
  try {
    await Promise.race([
      PERSIST_FLUSH_PROMISE.catch(() => {}),
      new Promise((resolve) => { timer = setTimeout(resolve, maxWaitMs); })
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function savePersistedScore(persistKey, score, year, tsOverride) {
  if (!persistKey) return;
  const s = safeRatingNum(score);
  if (!s) return;
  const ts = (typeof tsOverride === "number" && isFinite(tsOverride) && tsOverride > 0) ? tsOverride : Date.now();
  const entry = {
    s: Number(s.toFixed(1)),
    y: year ? String(year) : "",
    t: ts,
    w: Date.now() * 1000 + ((++PERSIST_WRITE_SEQ) % 1000)
  };
  persistMemSet(persistKey, entry);
  PERSIST_PENDING_WRITES.set(persistKey, entry);
  while (PERSIST_PENDING_WRITES.size > PERSIST_MAX_ENTRIES) {
    let oldestKey = null;
    let oldestTs = Infinity;
    for (const [k, v] of PERSIST_PENDING_WRITES.entries()) {
      const vt = v && typeof v.t === "number" ? v.t : 0;
      if (vt < oldestTs) {
        oldestTs = vt;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) PERSIST_PENDING_WRITES.delete(oldestKey);
    else break;
  }
  PERSIST_DIRTY = true;
  schedulePersistFlush();
}

async function fetchDoubanPrecision(ctx) {
  const { title, origTitle, tmdbId, imdbId, firstYear, latestYear, mediaType, seasonNum } = ctx;
  if (!title && !origTitle && !imdbId && tmdbId == null) return null;

  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1)
    ? Math.floor(seasonNum)
    : null;
  const isS2Plus = (mediaType === "tv" && knownSeason && knownSeason > 1);
  const needEp = (mediaType === "tv") && (ctx.needEp !== false);
  const cleanTmdb = (tmdbId != null && /^\d+$/.test(String(tmdbId))) ? String(tmdbId) : "";
  const cleanImdb = (imdbId && /^tt\d+$/i.test(String(imdbId))) ? String(imdbId).toLowerCase() : "";
  const idToken = cleanTmdb ? `id${cleanTmdb}` : (cleanImdb || normalizeStrict(title || origTitle));
  const seasonToken = (mediaType === "tv") ? (knownSeason ? `s${knownSeason}` : "s0") : "s1";
  const cacheKey = `${mediaType}:${idToken}:${seasonToken}:${firstYear || ""}`;
  const cached = cacheGet(DOUBAN_ITEM_CACHE, cacheKey);
  if (cached.hit) return cached.value;

  return dedupeFlight(`dbp:${cacheKey}`, async () => {
    const persistKey = buildPersistScoreKey(mediaType, tmdbId, imdbId, title, origTitle, firstYear, latestYear, knownSeason);
    const pHit = await readPersistedScore(persistKey);
    if (pHit && safeRatingNum(pHit.s) && pHit.remainingTtl > 0) {
      const persistedHit = {
        score: pHit.s,
        year: pHit.y || "",
        airedEp: null,
        totalEp: null,
        isFinished: false,
        exactSeasonMatch: false,
        scoreExactSeason: true,
        _persistRemainingTtl: pHit.remainingTtl
      };
      cacheSet(DOUBAN_ITEM_CACHE, cacheKey, persistedHit, Math.min(CACHE_TTL_MS, pHit.remainingTtl));
      return persistedHit;
    }

    let best = null;
    let hadConfirmedResponse = false;
    let hadDetailFailure = false;
    let seasonUpgradeFailed = false;
    const tmdbTitleRef = title || origTitle || "";

    const mergeBest = (res, allowEp) => {
      if (!res) return;
      hadConfirmedResponse = true;
      if (!res.score && !res.airedEp && !res.totalEp && !res.isFinished) return;
      const useEp = allowEp !== false;
      const nextAired = useEp ? (res.airedEp || null) : null;
      const nextTotal = useEp ? (res.totalEp || null) : null;
      const nextFin = useEp ? !!res.isFinished : false;
      const nextExact = useEp ? (res.exactSeasonMatch !== false) : false;
      const nextScore = res.score || null;
      const nextScoreExact = !!(nextScore && (res.scoreExactSeason !== undefined ? res.scoreExactSeason : useEp));
      if (!nextScore && !nextAired && !nextTotal && !nextFin) return;
      if (!best) {
        best = {
          score: nextScore,
          airedEp: nextAired,
          totalEp: nextTotal,
          isFinished: nextFin,
          exactSeasonMatch: nextExact,
          scoreExactSeason: nextScoreExact
        };
      } else {
        let mergedScore = best.score;
        let mergedScoreExact = !!best.scoreExactSeason;
        if (nextScore && (!mergedScore || (nextScoreExact && !mergedScoreExact))) {
          mergedScore = nextScore;
          mergedScoreExact = nextScoreExact;
        }
        best = {
          score: mergedScore,
          airedEp: Math.max(best.airedEp || 0, nextAired || 0) || null,
          totalEp: Math.max(best.totalEp || 0, nextTotal || 0) || null,
          isFinished: !!(best.isFinished || nextFin),
          exactSeasonMatch: !!(best.exactSeasonMatch || nextExact),
          scoreExactSeason: mergedScoreExact
        };
      }
    };

    // 通道 1：优先用 IMDb ID 精准直查（海外影/剧/漫/儿童动画核心通道，100% 穿透译名差异）
    if (imdbId) {
      const imdbRes = await fetchDoubanByImdbDirect(imdbId, mediaType, knownSeason, tmdbTitleRef, { needEp });
      if (imdbRes) {
        mergeBest(imdbRes, imdbRes.exactSeasonMatch !== false);
      } else {
        hadDetailFailure = true;
      }
    }

    // 通道 2：单次 rexxar/weixin 搜索（对国产综艺/国漫/多季剧极快；若 S2+ 仅拿到系列分则用季号词追查当季分）
    const needSeasonScoreUpgrade = !!(isS2Plus && best && best.score && !best.scoreExactSeason);
    if (!best || !best.score || needSeasonScoreUpgrade) {
      const cleanBaseQ = stripBracketChunks(title || origTitle);
      let primaryQ = cleanBaseQ;
      if (needSeasonScoreUpgrade && cleanBaseQ && !isTitleSeasonMatch(cleanBaseQ, knownSeason, tmdbTitleRef)) {
        primaryQ = NUM_TO_CN[knownSeason]
          ? `${cleanBaseQ} 第${NUM_TO_CN[knownSeason]}季`
          : `${cleanBaseQ} 第${knownSeason}季`;
      }
      const wx = await queryDoubanRexxarSearch(primaryQ, title, origTitle, firstYear, latestYear, mediaType, knownSeason);
      if (wx.ok) {
        hadConfirmedResponse = true;
        if (wx.result) mergeBest(wx.result, wx.result.exactSeasonMatch !== false);
      } else if (primaryQ) {
        hadDetailFailure = true;
        if (isS2Plus) seasonUpgradeFailed = true;
      }
    }

    // 通道 3：多候选 subject_suggest -> 依次检查前 3 个匹配词条（并在 S2+ 仅有系列分时补查当季精确分）
    const isSeasonUpgradeCh3 = !!(isS2Plus && best && best.score && !best.scoreExactSeason);
    if (!best || !best.score || isSeasonUpgradeCh3) {
      const queryVariants = [];
      const pushQ = (q) => {
        const clean = (q || "").trim();
        if (clean && clean.length >= 2 && queryVariants.indexOf(clean) === -1) queryVariants.push(clean);
      };
      if (isSeasonUpgradeCh3) {
        const cleanTitle = stripBracketChunks(title || origTitle);
        if (cleanTitle) {
          pushQ(NUM_TO_CN[knownSeason] ? `${cleanTitle} 第${NUM_TO_CN[knownSeason]}季` : `${cleanTitle} 第${knownSeason}季`);
          pushQ(`${cleanTitle} 第${knownSeason}季`);
        }
        if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) {
          pushQ(`${stripBracketChunks(origTitle)} Season ${knownSeason}`);
        }
      } else {
        if (isS2Plus && title) {
          pushQ(NUM_TO_CN[knownSeason] ? `${title} 第${NUM_TO_CN[knownSeason]}季` : `${title} 第${knownSeason}季`);
          pushQ(`${title} 第${knownSeason}季`);
        }
        pushQ(title);
        pushQ(stripBracketChunks(title));
        pushQ(extractMainBeforeColon(title));
        pushQ(extractFirstSegment(title));
        if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) {
          pushQ(origTitle);
        }
      }

      const maxQueries = isSeasonUpgradeCh3 ? 2 : 3;
      const seenCandIds = new Set();
      let totalDetailChecks = 0;
      const MAX_CH3_DETAILS = 3;
      let hadSuggestOk = false;
      let hadSuggestFail = false;

      for (let qi = 0; qi < Math.min(queryVariants.length, maxQueries); qi++) {
        if (totalDetailChecks >= MAX_CH3_DETAILS) break;
        const found = await queryDoubanSuggestCandidates(queryVariants[qi], title, origTitle, firstYear, latestYear, mediaType, knownSeason);
        if (found.ok) hadSuggestOk = true;
        else hadSuggestFail = true;

        const cands = found.list || [];
        for (const cand of cands) {
          if (totalDetailChecks >= MAX_CH3_DETAILS) break;
          if (!cand || !cand.id || seenCandIds.has(cand.id)) continue;
          if (isSeasonUpgradeCh3 && cand.seasonExact === false) continue;
          seenCandIds.add(cand.id);
          totalDetailChecks++;

          const det = await fetchDoubanDetailBySubjectId(cand.id, mediaType, { needEp });
          if (!det) {
            hadDetailFailure = true;
            if (isS2Plus) seasonUpgradeFailed = true;
            continue;
          }
          let allowEp = true;
          if (mediaType === "tv") {
            const clsCand = cand.title ? classifyTitleSeason(cand.title, knownSeason, tmdbTitleRef) : "empty";
            const clsDet = det.title ? classifyTitleSeason(det.title, knownSeason, tmdbTitleRef) : "empty";
            if (
              clsCand === "non_regular" || clsCand === "wrong_season" || clsCand === "ambiguous" ||
              clsDet === "non_regular" || clsDet === "wrong_season" || clsDet === "ambiguous"
            ) {
              continue;
            }
            const effCls = (clsDet === "exact" || clsCand === "exact")
              ? "exact"
              : (clsDet !== "empty" ? clsDet : clsCand);
            if (isSeasonUpgradeCh3 && effCls !== "exact") continue;
            allowEp = (!!knownSeason && effCls === "exact");
          }
          if (allowEp && !det.totalEp && cand.epCount) det.totalEp = cand.epCount;
          det.exactSeasonMatch = allowEp;
          det.scoreExactSeason = !!(det.score && allowEp);
          mergeBest(det, allowEp);
          if (best && best.score && (!isS2Plus || best.scoreExactSeason)) break;
        }
        if (best && best.score && (!isS2Plus || best.scoreExactSeason)) break;
      }

      if (hadSuggestFail) {
        hadDetailFailure = true;
        if (isS2Plus) seasonUpgradeFailed = true;
      }
      if (hadSuggestOk && !hadSuggestFail) {
        hadConfirmedResponse = true;
      } else if (!hadSuggestOk && queryVariants.length > 0) {
        hadDetailFailure = true;
        if (isS2Plus) seasonUpgradeFailed = true;
      }
    }

    // 关键：拿到有效结果时默认缓存 30 分钟；若 S2+ 当季分追查遇 403/超时仍仅有系列分，用 5 分钟短 TTL 并通知栏目同步短缓存
    if (best && (best.score || best.airedEp || best.totalEp || best.isFinished)) {
      const isShortRetry = !!(isS2Plus && best.score && !best.scoreExactSeason && seasonUpgradeFailed);
      const ttl = isShortRetry ? NEG_CACHE_TTL_MS : CACHE_TTL_MS;
      const resultOut = isShortRetry ? Object.assign({}, best, { _shortTtl: true }) : best;
      cacheSet(DOUBAN_ITEM_CACHE, cacheKey, resultOut, ttl);

      const canPoolWrite = (mediaType !== "tv") || (!!knownSeason && (best.scoreExactSeason || best.exactSeasonMatch));
      if (canPoolWrite) {
        let poolTitle = title || "";
        let poolOrig = origTitle || "";
        if (isS2Plus) {
          if (poolTitle && !isTitleSeasonMatch(poolTitle, knownSeason, tmdbTitleRef)) {
            poolTitle = `${poolTitle} 第${knownSeason}季`;
          }
          if (poolOrig && !isTitleSeasonMatch(poolOrig, knownSeason, tmdbTitleRef)) {
            poolOrig = `${poolOrig} Season ${knownSeason}`;
          }
        }
        const effectiveTitle = poolTitle || poolOrig;
        const effectiveOrig = poolTitle ? poolOrig : "";
        const poolRecord = Object.assign(
          { year: latestYear || firstYear || "" },
          best,
          (mediaType === "tv" && !best.scoreExactSeason) ? { score: null } : null
        );
        upsertDoubanPool(effectiveTitle, effectiveOrig, mediaType, poolRecord, { skipNonStrict: isS2Plus });
      }

      if (best.score && persistKey && (mediaType !== "tv" || (!!knownSeason && best.scoreExactSeason))) {
        savePersistedScore(persistKey, best.score, latestYear || firstYear || "");
      }
      return resultOut;
    } else if (hadConfirmedResponse && !hadDetailFailure) {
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

async function fetchMovieDetailInfo(movieId, opts) {
  const key = String(movieId);
  const cached = cacheGet(MOVIE_DETAIL_CACHE, key);
  if (cached.hit) return cached.value;

  const detailPriority = (opts && typeof opts.priority === "number") ? opts.priority : 10;
  return dedupeFlight(`mdet:${key}`, async () => {
    const d = await tmdbGetSafe(`movie/${movieId}`, {
      language: "zh-CN",
      append_to_response: "external_ids,images",
      include_image_language: "null"
    }, 3600, detailPriority);
    if (!d) return null; // 超时不缓存，下次自动补拉

    const imdbId = d.imdb_id || (d.external_ids && d.external_ids.imdb_id) || "";
    const originCountries = Array.isArray(d.origin_country) ? d.origin_country : [];
    const prodCountries = Array.isArray(d.production_countries)
      ? d.production_countries.map((c) => c && c.iso_3166_1).filter(Boolean)
      : [];
    const isCN = originCountries.includes("CN") || (originCountries.length === 0 && prodCountries.length > 0 && prodCountries.every((c) => c === "CN"));
    const out = {
      imdbId: imdbId,
      isCN: isCN,
      releaseDate: normalizeValidISODate(d.release_date),
      backdropPath: d.images ? pickBestTextlessImage(d.images.backdrops, 1280) : "",
      posterPath: d.images ? pickBestTextlessImage(d.images.posters, 500) : ""
    };
    cacheSet(MOVIE_DETAIL_CACHE, key, out, CACHE_TTL_MS);
    return out;
  });
}

async function fetchTvDetailInfo(tvId, opts) {
  const key = String(tvId);
  const skipSeasonScan = !!(opts && opts.skipSeasonScan);
  const detailPriority = (opts && typeof opts.priority === "number") ? opts.priority : 10;
  const cached = cacheGet(TV_DETAIL_CACHE, key);
  if (cached.hit) return cached.value;

  const flightKey = skipSeasonScan ? `tv_skip:${key}` : `tv:${key}`;
  return dedupeFlight(flightKey, async () => {
    const today = todayISO();
    const d = await tmdbGetSafe(`tv/${tvId}`, {
      language: "zh-CN",
      append_to_response: "external_ids,images",
      include_image_language: "null"
    }, 3800, detailPriority);
    if (!d) return null; // 超时不缓存，避免整排 30 分钟缺失集数

    const originCountries = Array.isArray(d.origin_country) ? d.origin_country : [];
    const prodCountries = Array.isArray(d.production_countries)
      ? d.production_countries.map((c) => c && c.iso_3166_1).filter(Boolean)
      : [];
    const isCN = originCountries.includes("CN") || (originCountries.length === 0 && prodCountries.length > 0 && prodCountries.every((c) => c === "CN"));
    const imdbId = (d.external_ids && d.external_ids.imdb_id) ? d.external_ids.imdb_id : "";
    const lastEp = d.last_episode_to_air || null;
    const nextEp = d.next_episode_to_air || null;
    const status = String(d.status || "");
    const isEnded = (status === "Ended" || status === "Canceled");

    const lastIsRegular = !!(lastEp && typeof lastEp.season_number === "number" && lastEp.season_number > 0);
    const nextIsRegular = !!(nextEp && typeof nextEp.season_number === "number" && nextEp.season_number > 0);
    const lastEpDate = normalizeValidISODate(lastEp && lastEp.air_date);
    const nextEpDate = normalizeValidISODate(nextEp && nextEp.air_date);
    const firstAirDate = normalizeValidISODate(d.first_air_date);
    let activeEp = lastEp;
    let activeEpDate = lastEpDate;
    if (nextEp && nextEpDate && nextEpDate <= today && nextIsRegular) {
      if (!lastIsRegular || !activeEpDate || nextEpDate >= activeEpDate) {
        activeEp = nextEp;
        activeEpDate = nextEpDate;
      }
    }

    const regularActive = (activeEp && typeof activeEp.season_number === "number" && activeEp.season_number > 0)
      ? activeEp
      : null;
    let airDate = (regularActive ? normalizeValidISODate(regularActive.air_date) : "") || firstAirDate;
    let seasonNum = regularActive ? regularActive.season_number : null;
    let epNum = (regularActive && typeof regularActive.episode_number === "number" && regularActive.episode_number > 0)
      ? regularActive.episode_number
      : null;

    let seasonTotal = null;
    const regularSeasons = Array.isArray(d.seasons)
      ? d.seasons
          .filter((s) => s && typeof s.season_number === "number" && s.season_number > 0 && (s.episode_count || 0) > 0)
          .sort((a, b) => a.season_number - b.season_number)
      : [];

    let forceScanSeason = false;
    if (seasonNum) {
      const sObj = regularSeasons.find((s) => s.season_number === seasonNum);
      if (sObj) seasonTotal = sObj.episode_count;
    } else if (regularSeasons.length > 0) {
      // 当 TMDB 缺 last_episode_to_air 或最近一集为 S0 特别篇时，优先挑选已开播（含未填 air_date）的最新常规季，避免误选未开播未来季
      const airedOrStarted = regularSeasons.filter((s) => {
        const sAir = normalizeValidISODate(s.air_date);
        return sAir && sAir <= today;
      });
      const undated = regularSeasons.filter((s) => !normalizeValidISODate(s.air_date));
      const chosenS = airedOrStarted.length > 0
        ? airedOrStarted[airedOrStarted.length - 1]
        : (undated.length > 0 ? undated[undated.length - 1] : regularSeasons[regularSeasons.length - 1]);
      seasonNum = chosenS.season_number;
      seasonTotal = chosenS.episode_count;
      const chosenSAir = normalizeValidISODate(chosenS.air_date);
      if (!airDate && chosenSAir && chosenSAir <= today) {
        airDate = chosenSAir;
      }
      forceScanSeason = true;
    }

    const airAge = (airDate && airDate <= today) ? daysBetweenISO(airDate, today) : -1;
    const shouldScanSeason = !!seasonNum && (
      forceScanSeason ||
      (nextEp && nextEpDate && nextEpDate <= today && nextIsRegular) ||
      (!isEnded && airAge >= 0 && airAge <= 10)
    );

    let seasonScanFailed = false;
    let skippedScanPartial = false;
    if (shouldScanSeason) {
      if (skipSeasonScan) {
        skippedScanPartial = true;
      } else {
        const scanSeason = async (sNum, fallbackTotal, curEpNum, curAirDate) => {
          const sData = await tmdbGetSafe(`tv/${tvId}/season/${sNum}`, { language: "zh-CN" }, 2600, detailPriority);
          if (!sData) return { ok: false, eps: [], total: fallbackTotal, maxAiredNum: curEpNum || 0, maxAirDate: curAirDate || "" };
          const eps = Array.isArray(sData.episodes) ? sData.episodes : [];
          let nextTotal = fallbackTotal;
          let maxAiredNum = curEpNum || 0;
          let maxAirDate = curAirDate || "";
          if (eps.length > 0) {
            if (!nextTotal || eps.length > nextTotal) nextTotal = eps.length;
            for (const e of eps) {
              if (!e || typeof e.episode_number !== "number" || e.episode_number <= 0) continue;
              const eAir = normalizeValidISODate(e.air_date);
              if (eAir && eAir <= today) {
                if (e.episode_number > maxAiredNum) {
                  maxAiredNum = e.episode_number;
                  maxAirDate = eAir;
                } else if (e.episode_number === maxAiredNum && (!maxAirDate || eAir > maxAirDate)) {
                  maxAirDate = eAir;
                }
              }
            }
          }
          return { ok: true, eps, total: nextTotal, maxAiredNum, maxAirDate };
        };

        const res1 = await scanSeason(seasonNum, seasonTotal, epNum, airDate);
        if (!res1.ok) {
          seasonScanFailed = true;
        } else {
          if (res1.total) seasonTotal = res1.total;
          if (res1.maxAiredNum > 0) {
            epNum = res1.maxAiredNum;
            if (res1.maxAirDate) airDate = res1.maxAirDate;
          } else if (forceScanSeason && res1.eps.length > 0 && !regularActive) {
            const curIdx = regularSeasons.findIndex((s) => s.season_number === seasonNum);
            if (curIdx > 0) {
              const prevS = regularSeasons[curIdx - 1];
              const resPrev = await scanSeason(prevS.season_number, prevS.episode_count, 0, "");
              if (!resPrev.ok) {
                seasonScanFailed = true;
              } else if (resPrev.maxAiredNum > 0) {
                seasonNum = prevS.season_number;
                seasonTotal = resPrev.total || prevS.episode_count;
                epNum = resPrev.maxAiredNum;
                if (resPrev.maxAirDate) airDate = resPrev.maxAirDate;
              }
            }
          }
        }
      }
    }

    // 仅当后续排期属于当前活跃常规季时，才视为「本季仍有待播集」
    const hasFutureNextEp = !!(nextEp && nextEpDate && nextEpDate > today && seasonNum && nextEp.season_number === seasonNum);

    const totalEps = (typeof d.number_of_episodes === "number" && d.number_of_episodes > 0)
      ? d.number_of_episodes
      : null;

    const nextEpNum = (nextEp && nextIsRegular && typeof nextEp.episode_number === "number" && nextEp.episode_number > 0)
      ? nextEp.episode_number
      : null;
    let upcomingPremiereDate = "";
    if (firstAirDate && firstAirDate > today) {
      upcomingPremiereDate = firstAirDate;
    } else if (nextEp && nextIsRegular && nextEpDate && nextEpDate > today && nextEpNum === 1) {
      upcomingPremiereDate = nextEpDate;
    } else if (regularSeasons.length > 0) {
      const lastRegularSeasonNum = lastIsRegular ? lastEp.season_number : 0;
      for (const rs of regularSeasons) {
        const rsAir = normalizeValidISODate(rs.air_date);
        if (rsAir && rsAir > today && rs.season_number > lastRegularSeasonNum) {
          upcomingPremiereDate = rsAir;
          break;
        }
      }
    }

    const info = {
      imdbId: imdbId,
      isCN: isCN,
      firstAirDate: firstAirDate,
      airDate: airDate,
      season: seasonNum || undefined,
      episode: epNum || undefined,
      seasonTotal: seasonTotal || undefined,
      totalEps: totalEps || undefined,
      isEnded: isEnded,
      hasFutureNextEp: hasFutureNextEp,
      nextAirDate: (nextEp && nextIsRegular && nextEpDate) ? nextEpDate : "",
      nextSeason: (nextEp && nextIsRegular) ? nextEp.season_number : undefined,
      nextEpisodeNumber: nextEpNum || undefined,
      upcomingPremiereDate: upcomingPremiereDate,
      cleanBackdrop: d.images ? pickBestTextlessImage(d.images.backdrops, 1280) : "",
      cleanPoster: d.images ? pickBestTextlessImage(d.images.posters, 500) : ""
    };
    if (seasonScanFailed || skippedScanPartial) {
      info._partial = true;
      return info;
    }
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

  const canTrustDoubanEp = !!doubanInfo && (!seasonNum || seasonNum === 1 || !!doubanInfo.exactSeasonMatch);
  if (canTrustDoubanEp) {
    const dbAired = doubanInfo.airedEp;
    const dbTotal = doubanInfo.totalEp;
    if (dbTotal && (!seasonTotal || (!seasonNum || seasonNum === 1))) {
      seasonTotal = Math.max(seasonTotal || 0, dbTotal);
    }
    if (dbAired && dbAired > 0) {
      const reasonable = !seasonNum || seasonNum === 1 || !seasonTotal || dbAired <= seasonTotal + 2;
      if (reasonable && (!epNum || dbAired > epNum)) epNum = dbAired;
    }
    if (doubanInfo.isFinished && !hasFutureNextEp && (!seasonNum || seasonNum === 1 || doubanInfo.exactSeasonMatch)) {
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
      ? `${multiSeasonPrefix}全${Math.max(seasonTotal || 0, epNum)}${unit}`
      : `${multiSeasonPrefix}更至${epNum}${unit}`;
  } else if (seasonTotal) {
    epLabel = isEnded ? `${multiSeasonPrefix}全${seasonTotal}${unit}` : `${multiSeasonPrefix}共${seasonTotal}${unit}`;
  } else if (totalEps) {
    epLabel = isEnded ? `全${totalEps}${unit}` : `共${totalEps}${unit}`;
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
function computeHotRecentScore(item, mediaType, dbInfo, displayDate, today, scoreOpts) {
  const exemptOldDecay = !!(scoreOpts && (scoreOpts.catKey === "kidsAnimation" || scoreOpts.catKey === "documentary" || scoreOpts.catKey === "classicMasterpieces"));
  let seriesAgeDays = -1;
  if (mediaType === "tv" && isValidISODate(item.first_air_date) && isValidISODate(today) && item.first_air_date <= today) {
    seriesAgeDays = daysBetweenISO(item.first_air_date, today);
  }

  const rawVotes = item.vote_count || 0;
  const effectiveVotes = (mediaType === "tv" && !exemptOldDecay && seriesAgeDays > 365 * 8)
    ? Math.min(rawVotes, 300)
    : rawVotes;

  const pop = Math.log10((item.popularity || 0) + 1) * 34;
  const votes = Math.log10(effectiveVotes + 1) * 16;
  const ageDays = (isValidISODate(displayDate) && isValidISODate(today))
    ? daysBetweenISO(displayDate, today)
    : -1;

  let recency = 0;
  if (ageDays >= 0 && ageDays <= 14) recency = 20;
  else if (ageDays > 14 && ageDays <= 30) recency = 15;
  else if (ageDays > 30 && ageDays <= 60) recency = 10;
  else if (ageDays > 60 && ageDays <= 95) recency = 5;

  let doubanBoost = 0;
  const safeDbScore = dbInfo ? safeRatingNum(dbInfo.score) : 0;
  const safeTmdbAvg = safeRatingNum(item.vote_average);
  if (dbInfo) {
    if (dbInfo.inHotPool) doubanBoost += 16;
    if (safeDbScore > 0) {
      doubanBoost += 14;
      if (safeDbScore >= 7.2) doubanBoost += (safeDbScore - 7.0) * 3.5;
    }
  } else if (safeTmdbAvg >= 7.2 && item.vote_count >= 20) {
    doubanBoost += (safeTmdbAvg - 7.0) * 2.5;
  }

  let ageAdj = 0;
  if (seriesAgeDays >= 0) {
    if (seriesAgeDays <= 180) {
      ageAdj = 10;
    } else if (!exemptOldDecay && seriesAgeDays > 365 * 15) {
      ageAdj = -10;
    } else if (!exemptOldDecay && seriesAgeDays > 365 * 8) {
      ageAdj = -6;
    }
  }
  const det = scoreOpts && scoreOpts.det ? scoreOpts.det : null;
  if (
    ageAdj < 0 &&
    det &&
    isValidISODate(det.airDate) &&
    isValidISODate(today) &&
    det.airDate <= today &&
    daysBetweenISO(det.airDate, today) <= 14 &&
    det.episode &&
    (safeDbScore >= 8.0 || safeTmdbAvg >= 8.2)
  ) {
    ageAdj = ageAdj * 0.5;
  }

  return pop + votes + recency + doubanBoost + ageAdj;
}

function buildVideoItem(c, mediaType, det, dbInfo, options) {
  const item = c.raw;
  const isTv = mediaType === "tv";
  const isVariety = !!(options && options.isVariety);
  const isMixed = !!(options && options.isMixed);
  const upcomingMode = !!(options && options.upcomingMode);
  const minReliableVotes = (options && options.minReliableVotes) || (isTv ? 2 : 3);
  const today = (options && options.today) || todayISO();
  const yest = (options && options.yest) || yesterdayISO();
  const tomorrow = (options && options.tomorrow) || tomorrowISO();
  const todayYear = today.slice(0, 4);

  const calibratedTv = (!upcomingMode && isTv) ? buildCalibratedTvStatus(det, dbInfo, isVariety) : null;
  const reliable = upcomingMode
    ? { score: undefined, source: "", tag: "" }
    : pickReliableRating(
        dbInfo ? dbInfo.score : null,
        item.vote_average,
        item.vote_count,
        minReliableVotes
      );
  const baseGenres = formatGenres(item.genre_ids);
  const epLabel = (!upcomingMode && calibratedTv && calibratedTv.epLabel) ? calibratedTv.epLabel : "";
  const upcomingOverride = (upcomingMode && options && options.upcomingDate) ? normalizeValidISODate(options.upcomingDate) : "";
  const displayDate = upcomingMode
    ? (upcomingOverride || (isTv
        ? (normalizeValidISODate(det && det.upcomingPremiereDate) || normalizeValidISODate(item.first_air_date))
        : (normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(item.release_date))))
    : (isTv
        ? (normalizeValidISODate(calibratedTv && calibratedTv.airDate) || normalizeValidISODate(item.first_air_date))
        : (normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(item.release_date)));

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
      if (upcomingMode) {
        const suffix = isTv ? "开播" : "上映";
        if (displayDate === tomorrow) dateTag = `明日${suffix}`;
        else if (displayDate.slice(0, 4) === todayYear) dateTag = `${displayDate.slice(5, 10).replace("-", ".")}${suffix}`;
        else dateTag = `${displayDate.replace(/-/g, ".")}${suffix}`;
      } else if (isTv) {
        if (displayDate === today) dateTag = "今日更";
        else if (displayDate === yest) dateTag = "昨日更";
        else dateTag = `${displayDate.slice(5, 10).replace("-", ".")}更`;
      } else {
        if (displayDate === today) dateTag = "今日上映";
        else dateTag = `${displayDate.slice(5, 10).replace("-", ".")}上映`;
      }
    }
    const primaryGenre = baseGenres ? baseGenres.split("/")[0] : "";
    if (upcomingMode) {
      if (dateTag) tagParts.push(dateTag);
      if (primaryGenre) tagParts.push(primaryGenre);
    } else if (isTv) {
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
      if (upcomingMode) {
        const suffix = isTv ? "开播" : "上映";
        if (displayDate === tomorrow) updateTag = `明日${suffix}`;
        else if (displayDate.slice(0, 4) === todayYear) updateTag = `${displayDate.slice(5, 10).replace("-", ".")}${suffix}`;
        else updateTag = `${displayDate.replace(/-/g, ".")}${suffix}`;
      } else if (isTv) {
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

  const finalScore = upcomingMode
    ? (Math.log10((item.popularity || 0) + 1) * 30 - Math.min(Math.max(0, daysBetweenISO(today, displayDate || tomorrow)), 90) * 0.25)
    : computeHotRecentScore(item, mediaType, dbInfo, displayDate, today, {
        catKey: options && options.catKey,
        det
      });

  const safeRawAvg = (typeof item.vote_count === "number" && item.vote_count >= 15) ? safeRatingNum(item.vote_average) : 0;
  const ratingSortVal = reliable.score ? reliable.score : safeRawAvg;

  const numericSingleId = (typeof item.id === "number" && isFinite(item.id))
    ? item.id
    : (/^\d+$/.test(String(item.id)) ? Number(item.id) : String(item.id));

  return {
    _sortDate: displayDate || "",
    _finalScore: finalScore,
    _ratingSort: upcomingMode ? 0 : ratingSortVal,
    _windowTier: (options && typeof options._windowTier === "number") ? options._windowTier : 0,
    item: {
      id: isMixed ? `${mediaType}.${item.id}` : numericSingleId,
      type: "tmdb",
      mediaType: mediaType,
      title: c.title,
      description: item.overview || "",
      releaseDate: displayDate,
      posterPath: finalPoster,
      backdropPath: finalBackdrop,
      rating: upcomingMode ? undefined : reliable.score,
      genreTitle: tagParts.join(" · "),
      // 不向宿主透传 season/episode，避免点进详情页强制聚焦最新一集
      durationText: upcomingMode ? undefined : (epLabel || undefined)
    }
  };
}

let PAGE_WRITE_SEQ = 0;

function getPriorSeenIds(baseKey, page) {
  const out = new Set();
  if (page <= 1) return out;
  const rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (!rec || !(rec.pages instanceof Map)) {
    CATEGORY_PAGE_SEEN.delete(baseKey);
    return out;
  }
  const now = Date.now();
  for (const [pNum, entry] of Array.from(rec.pages.entries())) {
    if (!entry || (now - entry.ts) >= CATEGORY_TTL_MS) {
      rec.pages.delete(pNum);
      continue;
    }
    if (pNum < page && Array.isArray(entry.ids)) {
      for (const id of entry.ids) out.add(id);
    }
  }
  if (rec.pages.size === 0) {
    CATEGORY_PAGE_SEEN.delete(baseKey);
  }
  return out;
}

function getMaxLowerPageSeq(baseKey, page) {
  if (page <= 1) return 0;
  const rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (!rec || !(rec.pages instanceof Map)) return 0;
  let maxSeq = 0;
  for (const [pNum, entry] of rec.pages.entries()) {
    if (pNum < page && entry && typeof entry.seq === "number" && entry.seq > maxSeq) {
      maxSeq = entry.seq;
    }
  }
  return maxSeq;
}

function invalidateLaterPages(baseKey, page) {
  const prefix = `${baseKey}:p`;
  for (const key of Array.from(CATEGORY_CACHE.keys())) {
    if (key.startsWith(prefix)) {
      const rest = key.slice(prefix.length);
      if (/^\d+$/.test(rest) && parseInt(rest, 10) > page) {
        CATEGORY_CACHE.delete(key);
      }
    }
  }
  const rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (rec && rec.pages instanceof Map) {
    for (const pNum of Array.from(rec.pages.keys())) {
      if (pNum > page) rec.pages.delete(pNum);
    }
  }
}

function recordPageSeenIds(baseKey, page, ids, ts) {
  const now = ts || Date.now();
  let rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (!rec || !(rec.pages instanceof Map)) {
    rec = { pages: new Map() };
  }
  if (rec.pages.has(page)) rec.pages.delete(page);
  mapSetBounded(rec.pages, page, { ts: now, seq: ++PAGE_WRITE_SEQ, ids: Array.isArray(ids) ? ids : [] }, 20);
  mapSetBounded(CATEGORY_PAGE_SEEN, baseKey, rec, 120);
  invalidateLaterPages(baseKey, page);
}

async function waitForEarlierPages(baseKey, page) {
  if (page <= 1) return;
  const prefix = `${baseKey}:p`;
  while (true) {
    const pending = [];
    for (const [key, prom] of IN_FLIGHT.entries()) {
      if (key.startsWith(prefix)) {
        const rest = key.slice(prefix.length);
        if (/^\d+$/.test(rest)) {
          const pNum = parseInt(rest, 10);
          if (pNum >= 1 && pNum < page) pending.push(prom);
        }
      }
    }
    if (!pending.length) break;
    await Promise.all(pending.map((p) => p.catch(() => {})));
  }
}

function sortMappedItems(mapped, sortMode, todayRef) {
  if (sortMode === "on_air_recent") {
    const today = todayRef || todayISO();
    const airBucket = (e) => {
      const d = e._sortDate;
      if (!d || !isValidISODate(d) || d > today) return 4;
      const age = daysBetweenISO(d, today);
      if (age === 0) return 0;
      if (age === 1) return 1;
      if (age <= 3) return 2;
      if (age <= 7) return 3;
      return 4;
    };
    mapped.sort((a, b) => {
      const ba = airBucket(a);
      const bb = airBucket(b);
      if (ba !== bb) return ba - bb;
      return b._finalScore - a._finalScore;
    });
  } else if (sortMode === "latest_update") {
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
    mapped.sort((a, b) => {
      const tierA = typeof a._windowTier === "number" ? a._windowTier : 0;
      const tierB = typeof b._windowTier === "number" ? b._windowTier : 0;
      if (tierA !== tierB) return tierA - tierB;
      return b._finalScore - a._finalScore;
    });
  }
}

function balanceMixedCandidates(candidates, limit, equalBalance) {
  if (!Array.isArray(candidates) || candidates.length <= limit) {
    return candidates ? candidates.slice() : [];
  }
  const tvIndices = [];
  const mvIndices = [];
  for (let i = 0; i < candidates.length; i++) {
    const mt = candidates[i] && candidates[i].mediaType;
    if (mt === "tv") tvIndices.push(i);
    else if (mt === "movie") mvIndices.push(i);
  }
  if (!tvIndices.length || !mvIndices.length) return candidates.slice(0, limit);
  const minEach = equalBalance ? Math.floor(limit / 2) : Math.floor(limit / 3);
  const picked = new Set();
  for (let i = 0; i < Math.min(minEach, tvIndices.length); i++) picked.add(tvIndices[i]);
  for (let i = 0; i < Math.min(minEach, mvIndices.length); i++) picked.add(mvIndices[i]);
  for (let i = 0; i < candidates.length && picked.size < limit; i++) {
    picked.add(i);
  }
  return Array.from(picked).sort((a, b) => a - b).map((idx) => candidates[idx]);
}

async function queryHotAndLatest(mediaType, baseParams, options) {
  const catKey = (options && options.catKey) || mediaType;
  const page = parseSafePage(options && options.page);
  const sortMode = (options && options.sortMode) || "hot_recent";
  const region = (options && typeof options.region === "string" && options.region) ? options.region : "all";
  const safeBaseParams = (baseParams && typeof baseParams === "object") ? baseParams : {};
  const baseMinVotes = parseSafeMinVotes(safeBaseParams["vote_count.gte"], 0);
  const today = todayISO();
  const baseKey = (sortMode === "on_air_recent")
    ? `cat:${catKey}:${mediaType}:r${region}:v${baseMinVotes}:${sortMode}:${today}`
    : `cat:${catKey}:${mediaType}:r${region}:v${baseMinVotes}:${sortMode}`;
  const flightKey = `${baseKey}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value;
  }

  return dedupeFlight(flightKey, async () => {
    const excludeCN = !!(options && options.excludeCN);
    const isVariety = !!(options && options.isVariety);
    const preferRecentAirTrack = !!(options && options.preferRecentAirTrack);
    const constrainTopRatedToWindow = !!(options && options.constrainTopRatedToWindow);
    const maxWiderDays = (options && typeof options.maxWiderDays === "number") ? options.maxWiderDays : null;
    const strictWindowDays = (options && typeof options.strictWindowDays === "number" && options.strictWindowDays > 0)
      ? Math.floor(options.strictWindowDays)
      : 0;
    const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8)
      ? Math.min(20, Math.floor(options.detailLimit))
      : 20;
    const skipDouban = !!(options && options.skipDouban);
    const precisionLimit = skipDouban
      ? 0
      : ((options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0)
          ? Math.min(16, Math.floor(options.precisionLimit))
          : 16);
    const minFinalRating = (options && typeof options.minFinalRating === "number" && options.minFinalRating > 0)
      ? options.minFinalRating
      : 0;
    const minFallbackRating = (options && typeof options.minFallbackRating === "number" && options.minFallbackRating > 0)
      ? options.minFallbackRating
      : 0;
    const minReliableVotes = (options && options.minReliableVotes) || (mediaType === "movie" ? 3 : 2);
    const yest = yesterdayISO();
    const todayYear = today.slice(0, 4);
    const mainWindowDays = (options && options.hotWindowDays) || 95;
    const hotWindow = beijingDateShifted(-mainWindowDays);

    // Track A: 主窗口热门（popularity.desc）
    const hotQuery = Object.assign(
      {
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "popularity.desc"
      },
      safeBaseParams,
      { "vote_count.gte": baseMinVotes }
    );
    if (mediaType === "tv") {
      if (constrainTopRatedToWindow) {
        hotQuery["first_air_date.gte"] = hotWindow;
        hotQuery["first_air_date.lte"] = today;
      } else {
        hotQuery["air_date.gte"] = hotWindow;
        hotQuery["air_date.lte"] = today;
      }
    } else {
      hotQuery["primary_release_date.gte"] = hotWindow;
      hotQuery["primary_release_date.lte"] = today;
    }

    // Track B: 主窗口最新上线（在播追更栏改为近 3 天热播更新轨，捕获回归季）
    const dateField = mediaType === "tv" ? "first_air_date" : "primary_release_date";
    const latestQuery = (preferRecentAirTrack && mediaType === "tv")
      ? Object.assign(
          {
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "popularity.desc",
            "air_date.gte": beijingDateShifted(-3),
            "air_date.lte": today
          },
          safeBaseParams,
          { "vote_count.gte": baseMinVotes }
        )
      : Object.assign(
          {
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: `${dateField}.desc`,
            [`${dateField}.gte`]: hotWindow,
            [`${dateField}.lte`]: today
          },
          safeBaseParams,
          { "vote_count.gte": baseMinVotes }
        );

    const topRatedQuery = (sortMode === "top_rated")
      ? Object.assign(
          {
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "vote_average.desc"
          },
          safeBaseParams,
          {
            "vote_count.gte": Math.max(baseMinVotes, 20),
            [`${dateField}.lte`]: today
          },
          constrainTopRatedToWindow ? { [`${dateField}.gte`]: hotWindow } : null
        )
      : null;

    const topRatedPromise = topRatedQuery
      ? fetchDiscoverTracked(mediaType, topRatedQuery)
      : Promise.resolve({ ok: true, results: [] });

    const cnTasks = [];
    if (excludeCN && mediaType === "movie") {
      cnTasks.push(
        fetchDiscover("movie", Object.assign({}, hotQuery, { with_origin_country: "CN", page: page })).catch(() => []),
        fetchDiscover("movie", Object.assign({}, latestQuery, { with_origin_country: "CN", page: page })).catch(() => [])
      );
      if (topRatedQuery) {
        cnTasks.push(
          fetchDiscover("movie", Object.assign({}, topRatedQuery, { with_origin_country: "CN", page: page })).catch(() => [])
        );
      }
      if (page > 1) {
        cnTasks.push(
          fetchDiscover("movie", Object.assign({}, hotQuery, { with_origin_country: "CN", page: 1 })).catch(() => []),
          fetchDiscover("movie", Object.assign({}, latestQuery, { with_origin_country: "CN", page: 1 })).catch(() => [])
        );
        if (topRatedQuery) {
          cnTasks.push(
            fetchDiscover("movie", Object.assign({}, topRatedQuery, { with_origin_country: "CN", page: 1 })).catch(() => [])
          );
        }
      }
    }

    // 阶段 1A：双轨列表 + CN排除集 + 三源豆瓣批量池 并行拉取
    const [hotRes, latestRes, topRatedRes, cnMoviePages] = await Promise.all([
      fetchDiscoverTracked(mediaType, hotQuery),
      fetchDiscoverTracked(mediaType, latestQuery),
      topRatedPromise,
      Promise.all(cnTasks),
      skipDouban ? Promise.resolve() : warmDoubanPoolForCategory(catKey, region).catch(() => {})
    ]);
    let hadDiscoverFailure = !hotRes.ok || !latestRes.ok || !topRatedRes.ok;
    const hotList = hotRes.results;
    const latestList = latestRes.results;
    const topRatedList = topRatedRes.results;

    const cnMovieIds = new Set();
    for (const grp of cnMoviePages) {
      for (const m of grp) {
        if (m && m.id) cnMovieIds.add(m.id);
      }
    }

    // 若前序页仍在拉取中，先等待其完成再读跨页已见集，彻底消除并发乱序导致的跨页重复
    await waitForEarlierPages(baseKey, page);
    const seqBeforeFilter = getMaxLowerPageSeq(baseKey, page);
    const priorIds = getPriorSeenIds(baseKey, page);

    const filterValid = (arr) =>
      arr.filter((item) => {
        if (!item || !item.id) return false;
        if (priorIds.has(item.id)) return false;
        if (excludeCN) {
          if (Array.isArray(item.origin_country) && item.origin_country.includes("CN")) return false;
          if (mediaType === "movie" && cnMovieIds.has(item.id)) return false;
        }
        return !!(item.poster_path || item.backdrop_path);
      });

    const seen = new Set();
    const primaryIds = new Set();
    const hotTrackIds = new Set();
    const recentAirTrackIds = new Set();
    const merged = [];
    for (const it of filterValid(hotList)) {
      primaryIds.add(it.id);
      hotTrackIds.add(it.id);
    }
    for (const it of filterValid(latestList)) {
      primaryIds.add(it.id);
      if (preferRecentAirTrack) recentAirTrackIds.add(it.id);
    }
    for (const it of filterValid(topRatedList).concat(filterValid(hotList), filterValid(latestList))) {
      if (!seen.has(it.id)) {
        seen.add(it.id);
        merged.push(it);
      }
    }

    if (merged.length < 16 && maxWiderDays !== 0) {
      try {
        const widerQuery = Object.assign({}, hotQuery);
        const widerWindowDays = (maxWiderDays !== null && maxWiderDays > 0)
          ? Math.max(mainWindowDays, maxWiderDays)
          : Math.max(mainWindowDays + 90, 185);
        const widerStart = beijingDateShifted(-widerWindowDays);
        if (mediaType === "tv") {
          if (constrainTopRatedToWindow) widerQuery["first_air_date.gte"] = widerStart;
          else widerQuery["air_date.gte"] = widerStart;
        } else {
          widerQuery["primary_release_date.gte"] = widerStart;
        }
        const extraCnTasks = (excludeCN && mediaType === "movie")
          ? [
              fetchDiscover("movie", Object.assign({}, widerQuery, { with_origin_country: "CN" })).catch(() => []),
              ...(page > 1
                ? [fetchDiscover("movie", Object.assign({}, widerQuery, { with_origin_country: "CN", page: 1 })).catch(() => [])]
                : [])
            ]
          : [];
        const [widerRes, ...extraCnGroups] = await Promise.all([
          fetchDiscoverTracked(mediaType, widerQuery),
          ...extraCnTasks
        ]);
        if (!widerRes || !widerRes.ok) hadDiscoverFailure = true;
        const rawExtra = (widerRes && Array.isArray(widerRes.results)) ? widerRes.results : [];
        for (const grp of extraCnGroups) {
          for (const m of grp) {
            if (m && m.id) cnMovieIds.add(m.id);
          }
        }
        if (excludeCN && mediaType === "movie" && cnMovieIds.size > 0) {
          for (let mi = merged.length - 1; mi >= 0; mi--) {
            if (cnMovieIds.has(merged[mi].id)) {
              seen.delete(merged[mi].id);
              merged.splice(mi, 1);
            }
          }
        }
        const extra = filterValid(rawExtra);
        for (const it of extra) {
          if (!seen.has(it.id)) { seen.add(it.id); merged.push(it); }
        }
      } catch (e) {
        hadDiscoverFailure = true;
      }
    }

    let candidates = merged.map((it) => {
      const title = mediaType === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "");
      const orig = mediaType === "tv" ? (it.original_name || "") : (it.original_title || "");
      const rawDate = normalizeValidISODate(mediaType === "tv" ? it.first_air_date : it.release_date);
      const firstYear = rawDate.slice(0, 4);
      const latestYear = mediaType === "tv" ? todayYear : firstYear;
      const poolHit = skipDouban ? null : lookupDoubanPool(title, orig, firstYear, latestYear, mediaType, null);
      const preScore = computeHotRecentScore(it, mediaType, poolHit, rawDate, today, { catKey, det: null });
      const safeRawRating = (typeof it.vote_count === "number" && it.vote_count >= 15) ? safeRatingNum(it.vote_average) : 0;
      const preRating = (poolHit && safeRatingNum(poolHit.score)) ? poolHit.score : safeRawRating;
      const fromPrimary = primaryIds.has(it.id);
      const fromHotTrack = hotTrackIds.has(it.id);
      const fromRecentAirTrack = recentAirTrackIds.has(it.id);
      const windowTier = computeWindowTier(mediaType, fromPrimary, rawDate, null, hotWindow, today);
      return {
        raw: it,
        mediaType,
        title,
        orig,
        rawDate,
        firstYear,
        latestYear,
        dbInfo: poolHit,
        preScore,
        preRating,
        _fromPrimary: fromPrimary,
        _fromHotTrack: fromHotTrack,
        _fromRecentAirTrack: fromRecentAirTrack,
        _windowTier: windowTier,
        _freshProtected: false
      };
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
      candidates.sort((a, b) => {
        if (a._windowTier !== b._windowTier) return a._windowTier - b._windowTier;
        return b.preScore - a.preScore;
      });
    }

    // 预排前 20 新剧名额保护：避免 10+ 年累积万票老剧在截断前挤走全部半年内首播新剧，并优先保障前 16 精查席位
    const exemptOldDecay = (catKey === "kidsAnimation" || catKey === "documentary");
    if (mediaType === "tv" && sortMode === "hot_recent" && !exemptOldDecay) {
      const isProtectedFresh = (c) => c._windowTier === 0 && isFreshSeries(c.raw.first_air_date, today);
      let protectedCount = 0;
      if (candidates.length > 20) {
        const top20 = candidates.slice(0, 20);
        const rest = candidates.slice(20);
        for (const item of top20) {
          if (isProtectedFresh(item) && protectedCount < 4) {
            item._freshProtected = true;
            protectedCount++;
          }
        }
        if (protectedCount < 4) {
          const need = 4 - protectedCount;
          const promotedSet = new Set();
          const promoted = [];
          for (let r = 0; r < rest.length && promoted.length < need; r++) {
            if (isProtectedFresh(rest[r])) {
              promotedSet.add(r);
              promoted.push(rest[r]);
            }
          }
          if (promoted.length > 0) {
            const displaceIndices = [];
            for (let i = top20.length - 1; i >= 0 && displaceIndices.length < promoted.length; i--) {
              if (!isProtectedFresh(top20[i])) {
                displaceIndices.push(i);
              }
            }
            if (displaceIndices.length > 0) {
              const actualCount = displaceIndices.length;
              const displacedSet = new Set(displaceIndices);
              const displaced = [];
              for (let i = 0; i < top20.length; i++) {
                if (displacedSet.has(i)) displaced.push(top20[i]);
              }
              const actuallyPromoted = promoted.slice(0, actualCount);
              for (const pItem of actuallyPromoted) {
                pItem._freshProtected = true;
              }
              const keptTop = top20.filter((_, i) => !displacedSet.has(i)).concat(actuallyPromoted);
              const remainingRest = rest.filter((_, r) => !promotedSet.has(r) || promoted.indexOf(rest[r]) >= actualCount);
              candidates = keptTop.concat(displaced, remainingRest);
            }
          }
        }
      } else {
        for (const item of candidates) {
          if (isProtectedFresh(item) && protectedCount < 4) {
            item._freshProtected = true;
            protectedCount++;
          }
        }
      }
    }

    // 每排精选前 detailLimit 部（TV latest_update / on_air_recent 为更新轨预留配额并按热度多拉最多 8 部老剧详情）
    const allCandidates = candidates;
    const pickedIdxSet = new Set();
    let selectedCandidates = [];
    if (sortMode === "on_air_recent" && preferRecentAirTrack && allCandidates.length > detailLimit) {
      let airReserved = 0;
      for (let i = 0; i < allCandidates.length && airReserved < 10; i++) {
        if (allCandidates[i]._fromRecentAirTrack) {
          pickedIdxSet.add(i);
          selectedCandidates.push(allCandidates[i]);
          airReserved++;
        }
      }
      for (let i = 0; i < allCandidates.length && selectedCandidates.length < detailLimit; i++) {
        if (!pickedIdxSet.has(i)) {
          pickedIdxSet.add(i);
          selectedCandidates.push(allCandidates[i]);
        }
      }
    } else {
      const initCount = Math.min(detailLimit, allCandidates.length);
      for (let i = 0; i < initCount; i++) {
        pickedIdxSet.add(i);
        selectedCandidates.push(allCandidates[i]);
      }
    }
    let nextCursor = 0;
    while (nextCursor < allCandidates.length && pickedIdxSet.has(nextCursor)) nextCursor++;

    candidates = selectedCandidates;
    const extendedLatestTv = (mediaType === "tv" && (sortMode === "latest_update" || sortMode === "on_air_recent") && allCandidates.length > detailLimit);
    if (extendedLatestTv) {
      const hotPoolExtras = [];
      for (let i = 0; i < allCandidates.length; i++) {
        if (pickedIdxSet.has(i)) continue;
        if (allCandidates[i]._fromHotTrack || allCandidates[i]._fromRecentAirTrack || (preferRecentAirTrack && allCandidates[i]._fromPrimary)) {
          hotPoolExtras.push({ idx: i, cand: allCandidates[i] });
        }
      }
      if (hotPoolExtras.length > 0) {
        hotPoolExtras.sort((a, b) => {
          const aAir = a.cand._fromRecentAirTrack ? 1 : 0;
          const bAir = b.cand._fromRecentAirTrack ? 1 : 0;
          if (aAir !== bAir) return bAir - aAir;
          return b.cand.preScore - a.cand.preScore;
        });
        for (const ext of hotPoolExtras.slice(0, 8)) {
          pickedIdxSet.add(ext.idx);
          candidates.push(ext.cand);
        }
      }
    }

    const fetchDetailBatch = (batch) =>
      mapWithConcurrency(batch, 4, (c, idx) => {
        const prio = 1 + Math.floor(idx / 4);
        return mediaType === "tv"
          ? fetchTvDetailInfo(c.raw.id, { priority: prio })
          : fetchMovieDetailInfo(c.raw.id, { priority: prio });
      });

    // 阶段 1B：全量拉取 TMDB 详情（受全局 TMDB_GATE 14 并发分级管控）
    let details = await fetchDetailBatch(candidates);
    let hadAnyDetailFailure = false;

    if (extendedLatestTv && candidates.length > detailLimit) {
      const paired = candidates.map((c, idx) => {
        const det = details[idx];
        const rawEff = (det && isValidISODate(det.airDate)) ? det.airDate : (c.rawDate || "");
        const effDate = (rawEff && rawEff <= today) ? rawEff : "";
        return { c, det, effDate };
      });
      paired.sort((a, b) => {
        if (b.effDate !== a.effDate) return b.effDate.localeCompare(a.effDate);
        return b.c.preScore - a.c.preScore;
      });
      const topPaired = paired.slice(0, detailLimit);
      candidates = topPaired.map((p) => p.c);
      details = topPaired.map((p) => p.det);
    }

    if (excludeCN && mediaType === "movie") {
      const keptCandidates = [];
      const keptDetails = [];
      const consumeBatch = (batchCands, batchDets) => {
        for (let i = 0; i < batchCands.length; i++) {
          const det = batchDets[i];
          if (!det) {
            hadAnyDetailFailure = true;
            continue;
          }
          if (det.isCN) continue;
          keptCandidates.push(batchCands[i]);
          keptDetails.push(det);
        }
      };
      consumeBatch(candidates, details);

      for (let round = 0; round < 2 && keptCandidates.length < detailLimit; round++) {
        const extraBatch = [];
        while (nextCursor < allCandidates.length && keptCandidates.length + extraBatch.length < detailLimit) {
          if (!pickedIdxSet.has(nextCursor)) {
            pickedIdxSet.add(nextCursor);
            extraBatch.push(allCandidates[nextCursor]);
          }
          nextCursor++;
        }
        if (!extraBatch.length) break;
        const extraDets = await fetchDetailBatch(extraBatch);
        consumeBatch(extraBatch, extraDets);
      }

      if (keptCandidates.length === 0 && candidates.length > 0 && hadAnyDetailFailure) {
        for (const c of candidates) {
          if (c.raw && c.raw.original_language !== "zh" && !cnMovieIds.has(c.raw.id)) {
            keptCandidates.push(c);
            keptDetails.push(null);
          }
        }
      }

      candidates = keptCandidates;
      details = keptDetails;
    } else if (excludeCN && mediaType === "tv") {
      const keptCandidates = [];
      const keptDetails = [];
      for (let i = 0; i < candidates.length; i++) {
        const det = details[i];
        if (det && det.isCN) continue;
        keptCandidates.push(candidates[i]);
        keptDetails.push(det);
      }
      if (keptCandidates.length < detailLimit && !extendedLatestTv) {
        const extraBatch = [];
        while (nextCursor < allCandidates.length && keptCandidates.length + extraBatch.length < detailLimit) {
          if (!pickedIdxSet.has(nextCursor)) {
            pickedIdxSet.add(nextCursor);
            extraBatch.push(allCandidates[nextCursor]);
          }
          nextCursor++;
        }
        if (extraBatch.length > 0) {
          const extraDets = await fetchDetailBatch(extraBatch);
          for (let i = 0; i < extraBatch.length; i++) {
            const det = extraDets[i];
            if (det && det.isCN) continue;
            keptCandidates.push(extraBatch[i]);
            keptDetails.push(det);
          }
        }
      }
      candidates = keptCandidates;
      details = keptDetails;
    }

    if (strictWindowDays > 0) {
      const winCandidates = [];
      const winDetails = [];
      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        const det = details[i];
        if (sortMode === "on_air_recent") {
          const effAir = (det && isValidISODate(det.airDate)) ? det.airDate : (!det ? c.rawDate : "");
          if (!effAir || effAir > today || daysBetweenISO(effAir, today) > strictWindowDays) continue;
          if (det && !(typeof det.episode === "number" && det.episode > 0)) {
            const fa = det.firstAirDate;
            if (!fa || fa > today || daysBetweenISO(fa, today) > strictWindowDays) continue;
          }
        } else {
          const relD = mediaType === "tv"
            ? ((det && isValidISODate(det.firstAirDate)) ? det.firstAirDate : c.rawDate)
            : ((det && isValidISODate(det.releaseDate)) ? det.releaseDate : c.rawDate);
          if (!relD || relD > today || daysBetweenISO(relD, today) > strictWindowDays) continue;
        }
        winCandidates.push(c);
        winDetails.push(det);
      }
      candidates = winCandidates;
      details = winDetails;
    }

    // 用精准季号和最新年份复查批量池；按精查配额（最多 16 条）优先分配给获保护的新剧，再补前排其余缺分项
    const missIndices = [];
    const missSeen = new Set();
    const needsPrecisionFlags = new Array(candidates.length).fill(false);
    for (let i = 0; i < candidates.length; i++) {
      const det = details[i];
      const c = candidates[i];
      if (mediaType === "tv") {
        c._windowTier = computeWindowTier("tv", c._fromPrimary, c.rawDate, det, hotWindow, today);
      }
      if (!skipDouban && mediaType === "tv" && det) {
        if (det.airDate) c.latestYear = det.airDate.slice(0, 4) || c.latestYear;
        c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, "tv", det.season || null);
      }
      if (!skipDouban && precisionLimit > 0) {
        const needSeasonScore = (mediaType === "tv" && det && det.season && c.dbInfo && !c.dbInfo.scoreExactSeason);
        needsPrecisionFlags[i] = (!c.dbInfo || !c.dbInfo.score || needSeasonScore);
        if (c._freshProtected && needsPrecisionFlags[i] && missIndices.length < precisionLimit) {
          missIndices.push(i);
          missSeen.add(i);
        }
      }
    }
    if (!skipDouban && precisionLimit > 0) {
      for (let i = 0; i < Math.min(precisionLimit, candidates.length) && missIndices.length < precisionLimit; i++) {
        if (!missSeen.has(i) && needsPrecisionFlags[i]) {
          missIndices.push(i);
          missSeen.add(i);
        }
      }
    }

    // 阶段 2：在全局 DOUBAN_GATE(5并发) 保护下精准查豆瓣（稳拿豆瓣分，不再 403 限流）
    const precisionDouban = missIndices.length > 0
      ? await mapWithConcurrency(missIndices, 3, (idx) => {
          const c = candidates[idx];
          const det = details[idx];
          const needEp = (mediaType === "tv") && (!det || !det.episode || !det.seasonTotal || isVariety || catKey === "cnDrama" || catKey === "cnAnime");
          return fetchDoubanPrecision({
            title: c.title,
            origTitle: c.orig,
            tmdbId: c.raw.id,
            imdbId: det && det.imdbId ? det.imdbId : "",
            firstYear: c.firstYear,
            latestYear: c.latestYear,
            mediaType: mediaType,
            seasonNum: (mediaType === "tv" && det) ? det.season : null,
            needEp: needEp
          });
        })
      : [];

    let hasPendingUpgrade = false;
    let minPersistTtl = Infinity;
    for (let k = 0; k < missIndices.length; k++) {
      const idx = missIndices[k];
      const fb = precisionDouban[k];
      if (!fb) continue;
      if (fb._shortTtl) hasPendingUpgrade = true;
      if (typeof fb._persistRemainingTtl === "number" && fb._persistRemainingTtl > 0) {
        minPersistTtl = Math.min(minPersistTtl, fb._persistRemainingTtl);
      }
      const prev = candidates[idx].dbInfo;
      if (prev) {
        let mergedScore = prev.score || null;
        let mergedScoreExact = !!prev.scoreExactSeason;
        if (fb.score && (fb.scoreExactSeason || !mergedScore || !mergedScoreExact)) {
          mergedScore = fb.score;
          mergedScoreExact = !!fb.scoreExactSeason;
        }
        candidates[idx].dbInfo = {
          score: mergedScore,
          airedEp: Math.max(fb.airedEp || 0, prev.airedEp || 0) || null,
          totalEp: Math.max(fb.totalEp || 0, prev.totalEp || 0) || null,
          isFinished: !!(fb.isFinished || prev.isFinished),
          exactSeasonMatch: !!(fb.exactSeasonMatch || prev.exactSeasonMatch),
          scoreExactSeason: mergedScoreExact,
          inHotPool: !!prev.inHotPool
        };
      } else {
        candidates[idx].dbInfo = fb;
      }
    }

    const mapped = candidates.map((c, idx) => {
      const det = idx < details.length ? details[idx] : null;
      return buildVideoItem(c, mediaType, det, c.dbInfo || null, {
        isVariety,
        isMixed: false,
        catKey,
        _windowTier: typeof c._windowTier === "number" ? c._windowTier : 0,
        minReliableVotes,
        today,
        yest
      });
    });

    sortMappedItems(mapped, sortMode, today);

    let effectiveMapped = mapped;
    if (minFinalRating > 0) {
      const highRated = mapped.filter((e) => e._ratingSort >= minFinalRating);
      if (highRated.length > 0) {
        effectiveMapped = highRated;
      } else if (minFallbackRating > 0) {
        effectiveMapped = mapped.filter((e) => e._ratingSort >= minFallbackRating);
      } else {
        effectiveMapped = [];
      }
    }

    let finalItems = effectiveMapped.map((e) => e.item);
    const seqAfterBuild = getMaxLowerPageSeq(baseKey, page);
    let lowerPageAdvanced = false;
    if (page > 1 && seqAfterBuild > seqBeforeFilter) {
      lowerPageAdvanced = true;
      const latestPriorIds = getPriorSeenIds(baseKey, page);
      finalItems = finalItems.filter((it) => !latestPriorIds.has(it.id));
    }
    const hadDetailFailure = hadDiscoverFailure || hadAnyDetailFailure || details.some((d) => !d || d._partial);
    const cacheNow = Date.now();
    if (finalItems.length > 0) {
      if (!hadDetailFailure && !lowerPageAdvanced) {
        const baseCatTtl = hasPendingUpgrade ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS;
        const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl));
        mapSetBounded(
          CATEGORY_CACHE,
          flightKey,
          { ts: cacheNow, ttl: catTtl, value: finalItems },
          120
        );
      }
      recordPageSeenIds(baseKey, page, finalItems.map((it) => it.id), cacheNow);
    }
    await flushPersistedScores();
    return finalItems;
  });
}

// ==============================================================================
// 混合双媒体类型流水线（用于「纪录片 · 全部类型」）
// ==============================================================================
async function queryMixedCategory(catKey, tvBaseParams, movieBaseParams, options) {
  const scope = (options && options.scope) || ((tvBaseParams && movieBaseParams) ? "all" : (tvBaseParams ? "tv" : "movie"));
  const page = parseSafePage(options && options.page);
  const sortMode = (options && options.sortMode) || "hot_recent";
  const minVotesTv = tvBaseParams ? parseSafeMinVotes(tvBaseParams["vote_count.gte"], 0) : 0;
  const minVotesMv = movieBaseParams ? parseSafeMinVotes(movieBaseParams["vote_count.gte"], 0) : 0;
  const baseKey = `mix:${catKey}:${scope}:v${minVotesTv}-${minVotesMv}:${sortMode}`;
  const flightKey = `${baseKey}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value;
  }

  return dedupeFlight(flightKey, async () => {
    const isMixed = scope === "all";
    const isVariety = !!(options && options.isVariety);
    const constrainTopRatedToWindow = !!(options && options.constrainTopRatedToWindow);
    const maxWiderDays = (options && typeof options.maxWiderDays === "number") ? options.maxWiderDays : null;
    const strictWindowDays = (options && typeof options.strictWindowDays === "number" && options.strictWindowDays > 0)
      ? Math.floor(options.strictWindowDays)
      : 0;
    const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8)
      ? Math.min(20, Math.floor(options.detailLimit))
      : 20;
    const skipDouban = !!(options && options.skipDouban);
    const precisionLimit = skipDouban
      ? 0
      : ((options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0)
          ? Math.min(16, Math.floor(options.precisionLimit))
          : 16);
    const minFinalRating = (options && typeof options.minFinalRating === "number" && options.minFinalRating > 0)
      ? options.minFinalRating
      : 0;
    const minFallbackRating = (options && typeof options.minFallbackRating === "number" && options.minFallbackRating > 0)
      ? options.minFallbackRating
      : 0;
    const minReliableVotes = (options && options.minReliableVotes) || 3;
    const today = todayISO();
    const yest = yesterdayISO();
    const todayYear = today.slice(0, 4);
    const mainWindowDays = (options && options.hotWindowDays) || 150;
    const windowStart = beijingDateShifted(-mainWindowDays);

    const tasks = [];
    const wantTv = (scope === "all" || scope === "tv") && !!tvBaseParams;
    const wantMovie = (scope === "all" || scope === "movie") && !!movieBaseParams;

    let tvHotBase = null;
    let mvHotBase = null;

    if (wantTv) {
      tvHotBase = Object.assign({
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "popularity.desc",
        [constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte"]: windowStart,
        [constrainTopRatedToWindow ? "first_air_date.lte" : "air_date.lte"]: today
      }, tvBaseParams, { "vote_count.gte": minVotesTv });
      const tvLatest = Object.assign({
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "first_air_date.desc",
        "first_air_date.gte": windowStart,
        "first_air_date.lte": today
      }, tvBaseParams, { "vote_count.gte": minVotesTv });
      tasks.push(
        fetchDiscoverTracked("tv", tvHotBase).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, fromPrimary: true, fromHotTrack: true })) })),
        fetchDiscoverTracked("tv", tvLatest).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, fromPrimary: true, fromHotTrack: false })) }))
      );
      if (sortMode === "top_rated") {
        tasks.push(
          fetchDiscoverTracked("tv", Object.assign({
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "vote_average.desc",
            "first_air_date.lte": today
          }, tvBaseParams, { "vote_count.gte": Math.max(minVotesTv, 20) }, constrainTopRatedToWindow ? { "first_air_date.gte": windowStart } : null))
            .then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, fromPrimary: false, fromHotTrack: false })) }))
        );
      }
    }

    if (wantMovie) {
      mvHotBase = Object.assign({
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "popularity.desc",
        "primary_release_date.gte": windowStart,
        "primary_release_date.lte": today
      }, movieBaseParams, { "vote_count.gte": minVotesMv });
      const mvLatest = Object.assign({
        language: "zh-CN",
        include_adult: false,
        page: page,
        sort_by: "primary_release_date.desc",
        "primary_release_date.gte": windowStart,
        "primary_release_date.lte": today
      }, movieBaseParams, { "vote_count.gte": minVotesMv });
      tasks.push(
        fetchDiscoverTracked("movie", mvHotBase).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, fromPrimary: true, fromHotTrack: true })) })),
        fetchDiscoverTracked("movie", mvLatest).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, fromPrimary: true, fromHotTrack: false })) }))
      );
      if (sortMode === "top_rated") {
        tasks.push(
          fetchDiscoverTracked("movie", Object.assign({
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "vote_average.desc",
            "primary_release_date.lte": today
          }, movieBaseParams, { "vote_count.gte": Math.max(minVotesMv, 20) }, constrainTopRatedToWindow ? { "primary_release_date.gte": windowStart } : null))
            .then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, fromPrimary: false, fromHotTrack: false })) }))
        );
      }
    }

    const [taskOutcomes] = await Promise.all([
      Promise.all(tasks),
      skipDouban ? Promise.resolve() : warmDoubanPoolForCategory(catKey, "all").catch(() => {})
    ]);
    let hadDiscoverFailure = taskOutcomes.some((o) => !o || !o.ok);
    const lists = taskOutcomes.map((o) => (o && Array.isArray(o.list) ? o.list : []));

    await waitForEarlierPages(baseKey, page);
    const seqBeforeFilter = getMaxLowerPageSeq(baseKey, page);
    const priorIds = getPriorSeenIds(baseKey, page);
    const seen = new Set();
    const primaryUids = new Set();
    const hotTrackUids = new Set();
    const merged = [];
    for (const group of lists) {
      for (const entry of group) {
        const item = entry && entry.raw;
        if (!item || !item.id || !(item.poster_path || item.backdrop_path)) continue;
        const uid = `${entry.mediaType}:${item.id}`;
        if (entry.fromPrimary) primaryUids.add(uid);
        if (entry.fromHotTrack) hotTrackUids.add(uid);
        if (priorIds.has(uid)) continue;
        if (!seen.has(uid)) {
          seen.add(uid);
          merged.push(entry);
        }
      }
    }

    // 与单类流水线一致：混排主轨不足 16 条时按 max(mainWindowDays + 90, 185) 补宽，并严格区分主窗/补宽层级
    if (merged.length < 16 && maxWiderDays !== 0) {
      const widerWindowDays = (maxWiderDays !== null && maxWiderDays > 0)
        ? Math.max(mainWindowDays, maxWiderDays)
        : Math.max(mainWindowDays + 90, 185);
      const widerStart = beijingDateShifted(-widerWindowDays);
      const widerTasks = [];
      if (wantTv && tvHotBase) {
        const tvWider = Object.assign({}, tvHotBase, {
          [constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte"]: widerStart
        });
        widerTasks.push(
          fetchDiscoverTracked("tv", tvWider)
            .then((res) => ({ ok: res.ok, list: res.results.map((r) => ({ mediaType: "tv", raw: r, fromPrimary: false, fromHotTrack: false })) }))
            .catch(() => ({ ok: false, list: [] }))
        );
      }
      if (wantMovie && mvHotBase) {
        const mvWider = Object.assign({}, mvHotBase, { "primary_release_date.gte": widerStart });
        widerTasks.push(
          fetchDiscoverTracked("movie", mvWider)
            .then((res) => ({ ok: res.ok, list: res.results.map((r) => ({ mediaType: "movie", raw: r, fromPrimary: false, fromHotTrack: false })) }))
            .catch(() => ({ ok: false, list: [] }))
        );
      }
      if (widerTasks.length > 0) {
        const widerOutcomes = await Promise.all(widerTasks);
        if (widerOutcomes.some((o) => !o || !o.ok)) hadDiscoverFailure = true;
        for (const o of widerOutcomes) {
          for (const entry of (o && o.list) || []) {
            const item = entry && entry.raw;
            if (!item || !item.id || !(item.poster_path || item.backdrop_path)) continue;
            const uid = `${entry.mediaType}:${item.id}`;
            if (priorIds.has(uid)) continue;
            if (!seen.has(uid)) {
              seen.add(uid);
              merged.push(entry);
            }
          }
        }
      }
    }

    let candidates = merged.map((entry) => {
      const mt = entry.mediaType;
      const it = entry.raw;
      const uid = `${mt}:${it.id}`;
      const title = mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "");
      const orig = mt === "tv" ? (it.original_name || "") : (it.original_title || "");
      const rawDate = normalizeValidISODate(mt === "tv" ? it.first_air_date : it.release_date);
      const firstYear = rawDate.slice(0, 4);
      const latestYear = mt === "tv" ? todayYear : firstYear;
      const poolHit = skipDouban ? null : lookupDoubanPool(title, orig, firstYear, latestYear, mt, null);
      const preScore = computeHotRecentScore(it, mt, poolHit, rawDate, today, { catKey, det: null });
      const safeRawRating = (typeof it.vote_count === "number" && it.vote_count >= 15) ? safeRatingNum(it.vote_average) : 0;
      const preRating = (poolHit && safeRatingNum(poolHit.score)) ? poolHit.score : safeRawRating;
      const fromPrimary = primaryUids.has(uid);
      const fromHotTrack = hotTrackUids.has(uid);
      const windowTier = computeWindowTier(mt, fromPrimary, rawDate, null, windowStart, today);
      return {
        raw: it,
        mediaType: mt,
        title,
        orig,
        rawDate,
        firstYear,
        latestYear,
        dbInfo: poolHit,
        preScore,
        preRating,
        _fromPrimary: fromPrimary,
        _fromHotTrack: fromHotTrack,
        _windowTier: windowTier
      };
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
      candidates.sort((a, b) => {
        if (a._windowTier !== b._windowTier) return a._windowTier - b._windowTier;
        return b.preScore - a.preScore;
      });
    }

    const allMixed = candidates;
    candidates = isMixed ? balanceMixedCandidates(allMixed, detailLimit, false) : allMixed.slice(0, detailLimit);
    const pickedMixSet = new Set(candidates);
    const extendedMixedLatest = (sortMode === "latest_update" && allMixed.length > detailLimit);
    if (extendedMixedLatest) {
      const hotPoolExtras = [];
      for (let i = 0; i < allMixed.length; i++) {
        if (!pickedMixSet.has(allMixed[i]) && allMixed[i].mediaType === "tv" && allMixed[i]._fromHotTrack) {
          hotPoolExtras.push(allMixed[i]);
        }
      }
      if (hotPoolExtras.length > 0) {
        hotPoolExtras.sort((a, b) => b.preScore - a.preScore);
        candidates = candidates.concat(hotPoolExtras.slice(0, 8));
      }
    }

    let details = await mapWithConcurrency(candidates, 4, (c, idx) => {
      const prio = 1 + Math.floor(idx / 4);
      return c.mediaType === "tv"
        ? fetchTvDetailInfo(c.raw.id, { priority: prio })
        : fetchMovieDetailInfo(c.raw.id, { priority: prio });
    });

    if (extendedMixedLatest && candidates.length > detailLimit) {
      const paired = candidates.map((c, idx) => {
        const det = details[idx];
        const rawEff = (c.mediaType === "tv" && det && isValidISODate(det.airDate)) ? det.airDate : (c.rawDate || "");
        const effDate = (rawEff && rawEff <= today) ? rawEff : "";
        return { c, det, effDate };
      });
      paired.sort((a, b) => {
        if (b.effDate !== a.effDate) return b.effDate.localeCompare(a.effDate);
        return b.c.preScore - a.c.preScore;
      });
      const topPaired = paired.slice(0, detailLimit);
      candidates = topPaired.map((p) => p.c);
      details = topPaired.map((p) => p.det);
    }

    if (strictWindowDays > 0) {
      const winCands = [];
      const winDets = [];
      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        const det = details[i];
        const relD = c.mediaType === "tv"
          ? ((det && isValidISODate(det.firstAirDate)) ? det.firstAirDate : c.rawDate)
          : ((det && isValidISODate(det.releaseDate)) ? det.releaseDate : c.rawDate);
        if (!relD || relD > today || daysBetweenISO(relD, today) > strictWindowDays) continue;
        winCands.push(c);
        winDets.push(det);
      }
      candidates = winCands;
      details = winDets;
    }

    const missIndices = [];
    for (let i = 0; i < candidates.length; i++) {
      const det = details[i];
      const c = candidates[i];
      if (c.mediaType === "tv") {
        c._windowTier = computeWindowTier("tv", c._fromPrimary, c.rawDate, det, windowStart, today);
      }
      if (!skipDouban && c.mediaType === "tv" && det) {
        if (det.airDate) c.latestYear = det.airDate.slice(0, 4) || c.latestYear;
        c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, "tv", det.season || null);
      }
      if (!skipDouban && precisionLimit > 0) {
        const needSeasonScore = (c.mediaType === "tv" && det && det.season && c.dbInfo && !c.dbInfo.scoreExactSeason);
        if (i < precisionLimit && (!c.dbInfo || !c.dbInfo.score || needSeasonScore)) {
          missIndices.push(i);
        }
      }
    }

    const precisionDouban = missIndices.length > 0
      ? await mapWithConcurrency(missIndices, 3, (idx) => {
          const c = candidates[idx];
          const det = details[idx];
          const needEp = (c.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal || isVariety);
          return fetchDoubanPrecision({
            title: c.title,
            origTitle: c.orig,
            tmdbId: c.raw.id,
            imdbId: det && det.imdbId ? det.imdbId : "",
            firstYear: c.firstYear,
            latestYear: c.latestYear,
            mediaType: c.mediaType,
            seasonNum: (c.mediaType === "tv" && det) ? det.season : null,
            needEp: needEp
          });
        })
      : [];

    let hasPendingUpgrade = false;
    let minPersistTtl = Infinity;
    for (let k = 0; k < missIndices.length; k++) {
      const idx = missIndices[k];
      const fb = precisionDouban[k];
      if (!fb) continue;
      if (fb._shortTtl) hasPendingUpgrade = true;
      if (typeof fb._persistRemainingTtl === "number" && fb._persistRemainingTtl > 0) {
        minPersistTtl = Math.min(minPersistTtl, fb._persistRemainingTtl);
      }
      const prev = candidates[idx].dbInfo;
      if (prev) {
        let mergedScore = prev.score || null;
        let mergedScoreExact = !!prev.scoreExactSeason;
        if (fb.score && (fb.scoreExactSeason || !mergedScore || !mergedScoreExact)) {
          mergedScore = fb.score;
          mergedScoreExact = !!fb.scoreExactSeason;
        }
        candidates[idx].dbInfo = {
          score: mergedScore,
          airedEp: Math.max(fb.airedEp || 0, prev.airedEp || 0) || null,
          totalEp: Math.max(fb.totalEp || 0, prev.totalEp || 0) || null,
          isFinished: !!(fb.isFinished || prev.isFinished),
          exactSeasonMatch: !!(fb.exactSeasonMatch || prev.exactSeasonMatch),
          scoreExactSeason: mergedScoreExact,
          inHotPool: !!prev.inHotPool
        };
      } else {
        candidates[idx].dbInfo = fb;
      }
    }

    const mapped = candidates.map((c, idx) => {
      const det = idx < details.length ? details[idx] : null;
      return buildVideoItem(c, c.mediaType, det, c.dbInfo || null, {
        isVariety,
        isMixed,
        catKey,
        _windowTier: typeof c._windowTier === "number" ? c._windowTier : 0,
        minReliableVotes,
        today,
        yest
      });
    });

    sortMappedItems(mapped, sortMode, today);

    let effectiveMapped = mapped;
    if (minFinalRating > 0) {
      const highRated = mapped.filter((e) => e._ratingSort >= minFinalRating);
      if (highRated.length > 0) {
        effectiveMapped = highRated;
      } else if (minFallbackRating > 0) {
        effectiveMapped = mapped.filter((e) => e._ratingSort >= minFallbackRating);
      } else {
        effectiveMapped = [];
      }
    }

    let finalItems = effectiveMapped.map((e) => e.item);
    const seqAfterBuild = getMaxLowerPageSeq(baseKey, page);
    let lowerPageAdvanced = false;
    if (page > 1 && seqAfterBuild > seqBeforeFilter) {
      lowerPageAdvanced = true;
      const latestPriorIds = getPriorSeenIds(baseKey, page);
      finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
    }
    const hadDetailFailure = hadDiscoverFailure || details.some((d) => !d || d._partial);
    const cacheNow = Date.now();
    if (finalItems.length > 0) {
      if (!hadDetailFailure && !lowerPageAdvanced) {
        const baseCatTtl = hasPendingUpgrade ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS;
        const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl));
        mapSetBounded(
          CATEGORY_CACHE,
          flightKey,
          { ts: cacheNow, ttl: catTtl, value: finalItems },
          120
        );
      }
      recordPageSeenIds(baseKey, page, finalItems.map((it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`), cacheNow);
    }
    await flushPersistedScores();
    return finalItems;
  });
}

// ==============================================================================
// 高分经典专场（片荒必看 · 支持类型切换与按日确定性轮换）
// ==============================================================================
const CLASSIC_GENRE_MAP = {
  crime_mystery: { movie: "80|9648|53", tv: "80|9648" },
  scifi_fantasy: { movie: "878|14", tv: "10765" },
  drama: { movie: "18", tv: "18" },
  comedy: { movie: "35", tv: "35" },
  animation: { movie: "16", tv: "16" }
};

async function queryClassicMasterpieces(options) {
  const mediaType = parseSafeEnum(options && options.mediaType, ["all", "movie", "tv"], "all");
  const genre = parseSafeEnum(options && options.genre, ["all", "crime_mystery", "scifi_fantasy", "drama", "comedy", "animation"], "all");
  const dailyRotate = !(options && options.dailyRotate === false);
  const page = parseSafePage(options && options.page);
  const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8)
    ? Math.min(20, Math.floor(options.detailLimit))
    : 16;
  const precisionLimit = (options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0)
    ? Math.min(16, Math.floor(options.precisionLimit))
    : 10;

  let daySeed = Math.floor((Date.now() + 8 * 3600 * 1000) / 86400000);
  if (dailyRotate) {
    const seedKey = `${mediaType}:${genre}`;
    const existing = CLASSIC_SESSION_SEEDS.get(seedKey);
    const nowTs = Date.now();
    if (page === 1) {
      mapSetBounded(CLASSIC_SESSION_SEEDS, seedKey, { seed: daySeed, ts: nowTs }, 64);
    } else if (existing && (nowTs - existing.ts) < CACHE_TTL_MS) {
      daySeed = existing.seed;
    }
  }
  const rotTag = dailyRotate ? `d${daySeed}` : "fixed";
  const baseKey = `classic:classicMasterpieces:${mediaType}:${genre}:${rotTag}`;
  const flightKey = `${baseKey}:p${page}`;

  let tmdbPage = dailyRotate ? (page <= 5 ? (((daySeed + page - 1) % 5) + 1) : page) : page;
  if (dailyRotate && page > 1 && tmdbPage === 1 && CLASSIC_USED_FALLBACK_P1.has(baseKey)) {
    tmdbPage = 6;
  }

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value;
  }

  return dedupeFlight(flightKey, async () => {
    const isMixed = mediaType === "all";
    const today = todayISO();
    const yest = yesterdayISO();
    const todayYear = today.slice(0, 4);
    const classicEnd = beijingDateShifted(-365);
    const gSpec = CLASSIC_GENRE_MAP[genre] || null;
    const wantMovie = (mediaType === "all" || mediaType === "movie");
    const wantTv = (mediaType === "all" || mediaType === "tv");

    const mvVotes = genre === "all" ? 500 : 180;
    const tvVotes = genre === "all" ? 300 : 100;
    const buildMvParams = (pg) => Object.assign(
      {
        language: "zh-CN",
        include_adult: false,
        page: pg,
        sort_by: "vote_average.desc",
        "vote_count.gte": mvVotes,
        "vote_average.gte": 7.6,
        "primary_release_date.lte": classicEnd,
        without_genres: "99,10770"
      },
      gSpec ? { with_genres: gSpec.movie } : null
    );
    const buildTvParams = (pg) => Object.assign(
      {
        language: "zh-CN",
        include_adult: false,
        page: pg,
        sort_by: "vote_average.desc",
        "vote_count.gte": tvVotes,
        "vote_average.gte": 8.0,
        "first_air_date.lte": classicEnd,
        without_genres: "10763,10766,10764,10767,99"
      },
      gSpec ? { with_genres: gSpec.tv } : null
    );

    const discTasks = [];
    if (wantMovie) {
      discTasks.push(
        fetchDiscoverTracked("movie", buildMvParams(tmdbPage)).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x })) }))
      );
    }
    if (wantTv) {
      discTasks.push(
        fetchDiscoverTracked("tv", buildTvParams(tmdbPage)).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x })) }))
      );
    }

    const [discOutcomes] = await Promise.all([
      Promise.all(discTasks),
      warmDoubanPoolForCategory("classicMasterpieces", "all").catch(() => {})
    ]);
    let hadDiscoverFailure = discOutcomes.some((o) => !o || !o.ok);

    await waitForEarlierPages(baseKey, page);
    const seqBeforeFilter = getMaxLowerPageSeq(baseKey, page);
    const priorIds = getPriorSeenIds(baseKey, page);
    const seen = new Set();
    const merged = [];
    let mvCount = 0;
    let tvCount = 0;
    const collectEntries = (outcomes) => {
      for (const o of outcomes) {
        for (const entry of (o && o.list) || []) {
          const it = entry && entry.raw;
          if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
          const uid = `${entry.mediaType}:${it.id}`;
          if (priorIds.has(uid) || seen.has(uid)) continue;
          seen.add(uid);
          merged.push(entry);
          if (entry.mediaType === "movie") mvCount++;
          else if (entry.mediaType === "tv") tvCount++;
        }
      }
    };
    collectEntries(discOutcomes);

    if (tmdbPage > 1 && ((wantMovie && mvCount < 6) || (wantTv && tvCount < 6))) {
      const fbTasks = [];
      if (wantMovie && mvCount < 6) {
        fbTasks.push(
          fetchDiscoverTracked("movie", buildMvParams(1)).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x })) }))
        );
      }
      if (wantTv && tvCount < 6) {
        fbTasks.push(
          fetchDiscoverTracked("tv", buildTvParams(1)).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x })) }))
        );
      }
      if (fbTasks.length > 0) {
        if (CLASSIC_USED_FALLBACK_P1.size >= 64) CLASSIC_USED_FALLBACK_P1.clear();
        CLASSIC_USED_FALLBACK_P1.add(baseKey);
        const fbOutcomes = await Promise.all(fbTasks);
        if (fbOutcomes.some((o) => !o || !o.ok)) hadDiscoverFailure = true;
        collectEntries(fbOutcomes);
      }
    }

    let candidates = merged.map((entry) => {
      const mt = entry.mediaType;
      const it = entry.raw;
      const title = mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "");
      const orig = mt === "tv" ? (it.original_name || "") : (it.original_title || "");
      const rawDate = normalizeValidISODate(mt === "tv" ? it.first_air_date : it.release_date);
      const firstYear = rawDate.slice(0, 4);
      const latestYear = mt === "tv" ? todayYear : firstYear;
      const poolHit = lookupDoubanPool(title, orig, firstYear, latestYear, mt, null);
      const preRating = (poolHit && safeRatingNum(poolHit.score)) ? poolHit.score : safeRatingNum(it.vote_average);
      const popScore = Math.log10((it.popularity || 0) + 1) * 20 + Math.log10((it.vote_count || 0) + 1) * 15;
      return {
        raw: it,
        mediaType: mt,
        title,
        orig,
        rawDate,
        firstYear,
        latestYear,
        dbInfo: poolHit,
        preScore: popScore,
        preRating
      };
    });

    candidates.sort((a, b) => {
      if (b.preRating !== a.preRating) return b.preRating - a.preRating;
      return b.preScore - a.preScore;
    });
    candidates = isMixed ? balanceMixedCandidates(candidates, detailLimit, true) : candidates.slice(0, detailLimit);

    const details = await mapWithConcurrency(candidates, 4, (c, idx) => {
      const prio = 1 + Math.floor(idx / 4);
      return c.mediaType === "tv"
        ? fetchTvDetailInfo(c.raw.id, { priority: prio })
        : fetchMovieDetailInfo(c.raw.id, { priority: prio });
    });

    const missIndices = [];
    for (let i = 0; i < candidates.length; i++) {
      const det = details[i];
      const c = candidates[i];
      if (c.mediaType === "tv" && det) {
        if (det.airDate) c.latestYear = det.airDate.slice(0, 4) || c.latestYear;
        c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, "tv", det.season || null);
      }
      const needSeasonScore = (c.mediaType === "tv" && det && det.season && c.dbInfo && !c.dbInfo.scoreExactSeason);
      if (missIndices.length < precisionLimit && (!c.dbInfo || !c.dbInfo.score || needSeasonScore)) {
        missIndices.push(i);
      }
    }

    const precisionDouban = missIndices.length > 0
      ? await mapWithConcurrency(missIndices, 3, (idx) => {
          const c = candidates[idx];
          const det = details[idx];
          return fetchDoubanPrecision({
            title: c.title,
            origTitle: c.orig,
            tmdbId: c.raw.id,
            imdbId: det && det.imdbId ? det.imdbId : "",
            firstYear: c.firstYear,
            latestYear: c.latestYear,
            mediaType: c.mediaType,
            seasonNum: (c.mediaType === "tv" && det) ? det.season : null,
            needEp: (c.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal)
          });
        })
      : [];

    let hasPendingUpgrade = false;
    let minPersistTtl = Infinity;
    for (let k = 0; k < missIndices.length; k++) {
      const idx = missIndices[k];
      const fb = precisionDouban[k];
      if (!fb) continue;
      if (fb._shortTtl) hasPendingUpgrade = true;
      if (typeof fb._persistRemainingTtl === "number" && fb._persistRemainingTtl > 0) {
        minPersistTtl = Math.min(minPersistTtl, fb._persistRemainingTtl);
      }
      const prev = candidates[idx].dbInfo;
      if (prev) {
        let mergedScore = prev.score || null;
        let mergedScoreExact = !!prev.scoreExactSeason;
        if (fb.score && (fb.scoreExactSeason || !mergedScore || !mergedScoreExact)) {
          mergedScore = fb.score;
          mergedScoreExact = !!fb.scoreExactSeason;
        }
        candidates[idx].dbInfo = {
          score: mergedScore,
          airedEp: Math.max(fb.airedEp || 0, prev.airedEp || 0) || null,
          totalEp: Math.max(fb.totalEp || 0, prev.totalEp || 0) || null,
          isFinished: !!(fb.isFinished || prev.isFinished),
          exactSeasonMatch: !!(fb.exactSeasonMatch || prev.exactSeasonMatch),
          scoreExactSeason: mergedScoreExact,
          inHotPool: !!prev.inHotPool
        };
      } else {
        candidates[idx].dbInfo = fb;
      }
    }

    const mapped = candidates.map((c, idx) => {
      const det = idx < details.length ? details[idx] : null;
      return buildVideoItem(c, c.mediaType, det, c.dbInfo || null, {
        isVariety: false,
        isMixed,
        catKey: "classicMasterpieces",
        _windowTier: 0,
        minReliableVotes: 10,
        today,
        yest
      });
    });

    sortMappedItems(mapped, "top_rated", today);

    let finalItems = mapped.map((e) => e.item);
    const seqAfterBuild = getMaxLowerPageSeq(baseKey, page);
    let lowerPageAdvanced = false;
    if (page > 1 && seqAfterBuild > seqBeforeFilter) {
      lowerPageAdvanced = true;
      const latestPriorIds = getPriorSeenIds(baseKey, page);
      finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
    }
    const hadDetailFailure = hadDiscoverFailure || details.some((d) => !d || d._partial);
    const cacheNow = Date.now();
    if (finalItems.length > 0) {
      if (!hadDetailFailure && !lowerPageAdvanced) {
        const baseCatTtl = hasPendingUpgrade ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS;
        const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl));
        mapSetBounded(CATEGORY_CACHE, flightKey, { ts: cacheNow, ttl: catTtl, value: finalItems }, 120);
      }
      recordPageSeenIds(baseKey, page, finalItems.map((it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`), cacheNow);
    }
    await flushPersistedScores();
    return finalItems;
  });
}

// ==============================================================================
// 即将上线 · 近期定档（纯 TMDB 预告片单，零豆瓣开销）
// ==============================================================================
async function queryUpcomingReleases(options) {
  const mediaType = parseSafeEnum(options && options.mediaType, ["all", "movie", "tv"], "all");
  const daysRaw = options && options.daysAhead ? String(options.daysAhead).trim() : "45";
  const daysAhead = (daysRaw === "30" || daysRaw === "45" || daysRaw === "90") ? parseInt(daysRaw, 10) : 45;
  const page = parseSafePage(options && options.page);
  const today = todayISO();
  const baseKey = `upcoming:upcomingReleases:${mediaType}:d${daysAhead}:${today}`;
  const flightKey = `${baseKey}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value;
  }

  return dedupeFlight(flightKey, async () => {
    const isMixed = mediaType === "all";
    const yest = yesterdayISO();
    const tomorrow = tomorrowISO();
    const futureEnd = beijingDateShifted(daysAhead);
    const wantMovie = (mediaType === "all" || mediaType === "movie");
    const wantTv = (mediaType === "all" || mediaType === "tv");

    const tasks = [];
    if (wantMovie) {
      tasks.push(
        fetchDiscoverTracked("movie", {
          language: "zh-CN",
          include_adult: false,
          page: page,
          sort_by: "popularity.desc",
          "primary_release_date.gte": tomorrow,
          "primary_release_date.lte": futureEnd
        }).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, isBrandNew: false })) }))
      );
    }
    if (wantTv) {
      tasks.push(
        fetchDiscoverTracked("tv", {
          language: "zh-CN",
          include_adult: false,
          page: page,
          sort_by: "popularity.desc",
          without_genres: "10763,10766,10764,10767",
          "first_air_date.gte": tomorrow,
          "first_air_date.lte": futureEnd
        }).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, isBrandNew: true })) })),
        fetchDiscoverTracked("tv", {
          language: "zh-CN",
          include_adult: false,
          page: page,
          sort_by: "popularity.desc",
          without_genres: "10763,10766,10764,10767",
          "air_date.gte": tomorrow,
          "air_date.lte": futureEnd
        }).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, isBrandNew: false })) }))
      );
    }

    const outcomes = await Promise.all(tasks);
    const hadDiscoverFailure = outcomes.some((o) => !o || !o.ok);

    await waitForEarlierPages(baseKey, page);
    const seqBeforeFilter = getMaxLowerPageSeq(baseKey, page);
    const priorIds = getPriorSeenIds(baseKey, page);
    const seen = new Set();
    const movieEntries = [];
    const tvEntries = [];
    for (const o of outcomes) {
      for (const entry of (o && o.list) || []) {
        const it = entry && entry.raw;
        if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
        const uid = `${entry.mediaType}:${it.id}`;
        if (priorIds.has(uid) || seen.has(uid)) continue;
        if (entry.mediaType === "movie") {
          const mvDate = normalizeValidISODate(it.release_date);
          if (!mvDate || mvDate < tomorrow || mvDate > futureEnd) continue;
          seen.add(uid);
          movieEntries.push(entry);
        } else {
          const fa = normalizeValidISODate(it.first_air_date);
          const brandNew = !!(entry.isBrandNew || (fa && fa >= tomorrow && fa <= futureEnd));
          seen.add(uid);
          tvEntries.push({ mediaType: "tv", raw: it, isBrandNew: brandNew });
        }
      }
    }

    movieEntries.sort((a, b) => Number(b.raw.popularity || 0) - Number(a.raw.popularity || 0));
    tvEntries.sort((a, b) => {
      if (a.isBrandNew !== b.isBrandNew) return a.isBrandNew ? -1 : 1;
      return Number(b.raw.popularity || 0) - Number(a.raw.popularity || 0);
    });

    let chosenEntries;
    if (isMixed) {
      const mvHead = movieEntries.slice(0, 12);
      const tvHead = tvEntries.slice(0, 12);
      chosenEntries = mvHead.concat(tvHead);
      if (chosenEntries.length < 24) {
        const remMv = movieEntries.slice(12);
        const remTv = tvEntries.slice(12);
        for (const extra of remMv.concat(remTv)) {
          if (chosenEntries.length >= 24) break;
          chosenEntries.push(extra);
        }
      }
    } else {
      chosenEntries = (wantMovie ? movieEntries : tvEntries).slice(0, 24);
    }

    const candidates = chosenEntries.map((entry) => {
      const mt = entry.mediaType;
      const it = entry.raw;
      return {
        raw: it,
        mediaType: mt,
        title: mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || ""),
        orig: mt === "tv" ? (it.original_name || "") : (it.original_title || ""),
        prePop: Number(it.popularity || 0)
      };
    });

    const details = await mapWithConcurrency(candidates, 4, (c, idx) => {
      const prio = 1 + Math.floor(idx / 4);
      return c.mediaType === "tv"
        ? fetchTvDetailInfo(c.raw.id, { priority: prio, skipSeasonScan: true })
        : fetchMovieDetailInfo(c.raw.id, { priority: prio });
    });

    const qualified = [];
    let hadNullDetail = false;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      const det = details[i];
      if (!det) {
        hadNullDetail = true;
        continue;
      }
      let upDate = "";
      if (c.mediaType === "movie") {
        const rel = normalizeValidISODate(det.releaseDate || c.raw.release_date);
        if (rel && rel >= tomorrow && rel <= futureEnd) upDate = rel;
      } else {
        const firstAir = normalizeValidISODate(det.firstAirDate || c.raw.first_air_date);
        if (firstAir && firstAir >= tomorrow && firstAir <= futureEnd) {
          upDate = firstAir;
        } else if (det.upcomingPremiereDate && det.upcomingPremiereDate >= tomorrow && det.upcomingPremiereDate <= futureEnd) {
          upDate = det.upcomingPremiereDate;
        }
      }
      if (!upDate) continue;
      qualified.push({ c, det, upDate });
    }

    const mapped = qualified.map(({ c, det, upDate }) =>
      buildVideoItem(c, c.mediaType, det, null, {
        upcomingMode: true,
        upcomingDate: upDate,
        isMixed,
        catKey: "upcoming",
        today,
        yest,
        tomorrow
      })
    );
    mapped.sort((a, b) => b._finalScore - a._finalScore);

    let finalItems = mapped.slice(0, 16).map((e) => e.item);
    const seqAfterBuild = getMaxLowerPageSeq(baseKey, page);
    let lowerPageAdvanced = false;
    if (page > 1 && seqAfterBuild > seqBeforeFilter) {
      lowerPageAdvanced = true;
      const latestPriorIds = getPriorSeenIds(baseKey, page);
      finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
    }
    const hadDetailFailure = hadDiscoverFailure || hadNullDetail;
    const cacheNow = Date.now();
    if (finalItems.length > 0) {
      if (!hadDetailFailure && !lowerPageAdvanced) {
        mapSetBounded(CATEGORY_CACHE, flightKey, { ts: cacheNow, ttl: CATEGORY_TTL_MS, value: finalItems }, 120);
      }
      recordPageSeenIds(baseKey, page, finalItems.map((it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`), cacheNow);
    }
    return finalItems;
  });
}

// ==============================================================================
// 1 + 16 私人影院模块入口（全部带异常日志，遵循 ForwardWidget 规范）
// ==============================================================================
async function weeklyOnAir(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const scope = parseSafeEnum(p.scope, ["all", "drama", "anime"], "all");
    const minVotes = parseSafeMinVotes(p.min_votes, 3);
    const discoverParams = { "vote_count.gte": minVotes };
    if (scope === "anime") {
      discoverParams.with_genres = "16";
      discoverParams.without_genres = "10763,10766,10764,10767";
    } else if (scope === "drama") {
      discoverParams.without_genres = "16,10763,10766,10764,10767";
    } else {
      discoverParams.without_genres = "10763,10766,10764,10767";
    }
    return await queryHotAndLatest("tv", discoverParams, {
      catKey: "weeklyOnAir",
      page: p.page,
      region: scope,
      excludeCN: false,
      hotWindowDays: 7,
      maxWiderDays: 0,
      strictWindowDays: 7,
      minReliableVotes: 2,
      sortMode: "on_air_recent",
      preferRecentAirTrack: true,
      detailLimit: 20,
      precisionLimit: 12
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[weeklyOnAir] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function recentTopRated(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const mediaType = parseSafeEnum(p.media_type, ["all", "movie", "tv"], "all");
    const minVotes = parseSafeMinVotes(p.min_votes, 50);
    const movieBase = {
      "vote_average.gte": 7.2,
      "vote_count.gte": minVotes,
      without_genres: "99,10770"
    };
    const tvBase = {
      "vote_average.gte": 7.5,
      "vote_count.gte": Math.max(20, Math.floor(minVotes * 0.6)),
      without_genres: "10763,10766,10764,10767,99"
    };
    if (mediaType === "movie") {
      return await queryHotAndLatest("movie", movieBase, {
        catKey: "recentTopRated",
        page: p.page,
        hotWindowDays: 365,
        maxWiderDays: 0,
        strictWindowDays: 365,
        minReliableVotes: 5,
        sortMode: "top_rated",
        constrainTopRatedToWindow: true,
        minFinalRating: 7.0,
        minFallbackRating: 6.5,
        detailLimit: 20,
        precisionLimit: 12
      });
    }
    if (mediaType === "tv") {
      return await queryHotAndLatest("tv", tvBase, {
        catKey: "recentTopRated",
        page: p.page,
        hotWindowDays: 365,
        maxWiderDays: 0,
        strictWindowDays: 365,
        minReliableVotes: 5,
        sortMode: "top_rated",
        constrainTopRatedToWindow: true,
        minFinalRating: 7.0,
        minFallbackRating: 6.5,
        detailLimit: 20,
        precisionLimit: 12
      });
    }
    return await queryMixedCategory(
      "recentTopRated",
      tvBase,
      movieBase,
      {
        scope: "all",
        page: p.page,
        hotWindowDays: 365,
        maxWiderDays: 0,
        strictWindowDays: 365,
        minReliableVotes: 5,
        sortMode: "top_rated",
        constrainTopRatedToWindow: true,
        minFinalRating: 7.0,
        minFallbackRating: 6.5,
        detailLimit: 20,
        precisionLimit: 12
      }
    );
  } catch (error) {
    console.error(`${LOG_PREFIX}[recentTopRated] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function overseasMovieLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryHotAndLatest("movie", {
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 8)
    }, { catKey: "overseasMovie", page: p.page, excludeCN: true, minReliableVotes: 4, sortMode: p.sort_mode, precisionLimit: 14 });
  } catch (error) {
    console.error(`${LOG_PREFIX}[overseasMovieLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function overseasDramaLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const region = parseSafeRegion(p.region, ["all", "western", "jpkr", "jp", "kr"]);
    const discoverParams = {
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 5)
    };
    if (region === "western") discoverParams.with_origin_country = "US|GB|CA|AU|DE|FR|ES|IT";
    else if (region === "jpkr") discoverParams.with_origin_country = "JP|KR";
    else if (region === "jp") discoverParams.with_origin_country = "JP";
    else if (region === "kr") discoverParams.with_origin_country = "KR";
    return await queryHotAndLatest("tv", discoverParams, {
      catKey: "overseasDrama",
      page: p.page,
      excludeCN: true,
      minReliableVotes: 3,
      sortMode: p.sort_mode,
      region,
      precisionLimit: 12
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[overseasDramaLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function jpKrDramaLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const region = parseSafeEnum(p.region, ["jpkr", "kr", "jp"], "jpkr");
    const discoverParams = {
      with_origin_country: region === "jp" ? "JP" : (region === "kr" ? "KR" : "JP|KR"),
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 3)
    };
    return await queryHotAndLatest("tv", discoverParams, {
      catKey: "jpKrDrama",
      page: p.page,
      excludeCN: true,
      minReliableVotes: 3,
      sortMode: p.sort_mode,
      region,
      precisionLimit: 12
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[jpKrDramaLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function cnDramaLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryHotAndLatest("tv", {
      with_origin_country: "CN",
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 3)
    }, { catKey: "cnDrama", page: p.page, excludeCN: false, minReliableVotes: 2, sortMode: p.sort_mode, precisionLimit: 12 });
  } catch (error) {
    console.error(`${LOG_PREFIX}[cnDramaLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function cnMovieLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryHotAndLatest("movie", {
      with_origin_country: "CN",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 3)
    }, { catKey: "cnMovie", page: p.page, excludeCN: false, minReliableVotes: 3, sortMode: p.sort_mode, precisionLimit: 12 });
  } catch (error) {
    console.error(`${LOG_PREFIX}[cnMovieLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function hkTwLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const mediaType = parseSafeEnum(p.media_type, ["all", "movie", "tv"], "all");
    const minVotes = parseSafeMinVotes(p.min_votes, 2);
    const sortMode = p.sort_mode || "hot_recent";
    const tvBase = {
      with_origin_country: "HK|TW",
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": minVotes
    };
    const movieBase = {
      with_origin_country: "HK|TW",
      "vote_count.gte": minVotes
    };
    if (mediaType === "tv") {
      return await queryHotAndLatest("tv", tvBase, {
        catKey: "hkTw",
        page: p.page,
        hotWindowDays: 180,
        minReliableVotes: 2,
        sortMode,
        detailLimit: 16,
        precisionLimit: 12
      });
    }
    if (mediaType === "movie") {
      return await queryHotAndLatest("movie", movieBase, {
        catKey: "hkTw",
        page: p.page,
        hotWindowDays: 180,
        minReliableVotes: 2,
        sortMode,
        detailLimit: 16,
        precisionLimit: 12
      });
    }
    return await queryMixedCategory(
      "hkTw",
      tvBase,
      movieBase,
      { scope: "all", page: p.page, hotWindowDays: 180, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 12 }
    );
  } catch (error) {
    console.error(`${LOG_PREFIX}[hkTwLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function overseasAnimeLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const region = parseSafeRegion(p.region, ["all", "jp"]);
    const discoverParams = {
      with_genres: "16",
      without_genres: "10763,10766",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 5)
    };
    if (region === "jp") discoverParams.with_origin_country = "JP";
    return await queryHotAndLatest("tv", discoverParams, {
      catKey: "overseasAnime",
      page: p.page,
      excludeCN: true,
      minReliableVotes: 3,
      sortMode: p.sort_mode,
      region,
      detailLimit: 16,
      precisionLimit: 10
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[overseasAnimeLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function cnAnimeLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryHotAndLatest("tv", {
      with_origin_country: "CN",
      with_genres: "16",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 2)
    }, { catKey: "cnAnime", page: p.page, excludeCN: false, minReliableVotes: 2, sortMode: p.sort_mode, detailLimit: 16, precisionLimit: 10 });
  } catch (error) {
    console.error(`${LOG_PREFIX}[cnAnimeLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function documentaryLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const docType = (p.doc_type === "tv" || p.doc_type === "movie" || p.doc_type === "all")
      ? p.doc_type
      : "all";
    const minVotes = parseSafeMinVotes(p.min_votes, 3);
    const sortMode = p.sort_mode || "top_rated";
    if (docType === "tv") {
      return await queryHotAndLatest("tv", {
        with_genres: "99",
        without_genres: "10763,10766",
        "vote_count.gte": minVotes
      }, { catKey: "documentary", page: p.page, hotWindowDays: 365, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 10 });
    }
    if (docType === "movie") {
      return await queryHotAndLatest("movie", {
        with_genres: "99",
        "vote_count.gte": minVotes
      }, { catKey: "documentary", page: p.page, hotWindowDays: 365, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 10 });
    }
    return await queryMixedCategory(
      "documentary",
      { with_genres: "99", without_genres: "10763,10766", "vote_count.gte": minVotes },
      { with_genres: "99", "vote_count.gte": minVotes },
      { scope: "all", page: p.page, hotWindowDays: 365, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 10 }
    );
  } catch (error) {
    console.error(`${LOG_PREFIX}[documentaryLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function cnVarietyLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryHotAndLatest("tv", {
      with_origin_country: "CN",
      with_genres: "10764|10767",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 1)
    }, { catKey: "cnVariety", page: p.page, excludeCN: false, isVariety: true, minReliableVotes: 2, sortMode: p.sort_mode, detailLimit: 16, precisionLimit: 10 });
  } catch (error) {
    console.error(`${LOG_PREFIX}[cnVarietyLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function overseasVarietyLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const region = parseSafeRegion(p.region, ["all", "kr", "western", "jp"]);
    const discoverParams = {
      with_genres: "10764|10767",
      without_genres: "10763,10766",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 2)
    };
    if (region === "kr") discoverParams.with_origin_country = "KR";
    else if (region === "jp") discoverParams.with_origin_country = "JP";
    else if (region === "western") discoverParams.with_origin_country = "US|GB|AU|CA";
    return await queryHotAndLatest("tv", discoverParams, {
      catKey: "overseasVariety",
      page: p.page,
      excludeCN: true,
      isVariety: true,
      hotWindowDays: 120,
      minReliableVotes: 2,
      sortMode: p.sort_mode,
      region,
      detailLimit: 16,
      precisionLimit: 10
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[overseasVarietyLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function kidsAnimationLatest(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryHotAndLatest("tv", {
      with_genres: "16,10762",
      without_genres: "10763,10766",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 3)
    }, { catKey: "kidsAnimation", page: p.page, excludeCN: false, hotWindowDays: 150, minReliableVotes: 2, sortMode: p.sort_mode, detailLimit: 16, precisionLimit: 10 });
  } catch (error) {
    console.error(`${LOG_PREFIX}[kidsAnimationLatest] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function classicMasterpieces(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryClassicMasterpieces({
      page: p.page,
      mediaType: p.media_type,
      genre: p.genre,
      dailyRotate: p.daily_rotate !== "off",
      detailLimit: 16,
      precisionLimit: 10
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[classicMasterpieces] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function upcomingReleases(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryUpcomingReleases({
      page: p.page,
      mediaType: p.media_type,
      daysAhead: p.days_ahead
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[upcomingReleases] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function homeBanner(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    const handlers = {
      weeklyOnAir,
      recentTopRated,
      overseasMovieLatest,
      overseasDramaLatest,
      jpKrDramaLatest,
      cnDramaLatest,
      cnMovieLatest,
      hkTwLatest,
      overseasAnimeLatest,
      cnAnimeLatest,
      documentaryLatest,
      cnVarietyLatest,
      overseasVarietyLatest,
      kidsAnimationLatest,
      classicMasterpieces,
      upcomingReleases
    };
    const reqCat = p.category;
    const category = (typeof reqCat === "string" && Object.prototype.hasOwnProperty.call(handlers, reqCat))
      ? reqCat
      : "recentTopRated";
    const items = await handlers[category]({
      page: p.page || 1,
      min_votes: p.min_votes,
      sort_mode: p.sort_mode,
      doc_type: p.doc_type,
      region: p.region,
      scope: p.scope,
      media_type: p.media_type,
      genre: p.genre,
      daily_rotate: p.daily_rotate,
      days_ahead: p.days_ahead
    });
    const withBackdrop = items.filter((it) => !!it.backdropPath);
    const chosen = withBackdrop.length >= 5 ? withBackdrop : items;
    return chosen.slice(0, 12);
  } catch (error) {
    console.error(`${LOG_PREFIX}[homeBanner] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}
