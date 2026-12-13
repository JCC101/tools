// 私人影院数据模块 (jcc.private.cinema.tv) v1.4.5 · tvOS 原生巨幕版
// 作者：JCC101

WidgetMetadata = {
  "id": "jcc.private.cinema.tv",
  "title": "私人影院 (tvOS)",
  "description": "作者：JCC101｜v1.4.5 Apple TV 原生巨幕版：18大精品分类 + 国内五大流媒体平台热榜 + 全局防403豆瓣高命中引擎",
  "author": "JCC101",
  "site": "https://www.themoviedb.org",
  "icon": "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/icon.png",
  "version": "1.4.5",
  "requiredVersion": "0.0.1",
  "modules": [
    {
      "id": "homeBanner",
      "title": "首页轮播 · 自选分类",
      "description": "自由选择 19 大片单栏目中的任意一个作为首页顶部轮播图",
      "requiresWebView": false,
      "cacheDuration": 600,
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
            },
            {
              "title": "即将开播 · 国产剧",
              "value": "upcomingCnDrama"
            },
            {
              "title": "即将开播 · 外国剧",
              "value": "upcomingOverseasDrama"
            },
            {
              "title": "国内流媒体 · 平台热榜",
              "value": "cnPlatformCharts"
            }
          ]
        },
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "platform",
          "title": "平台",
          "type": "enumeration",
          "value": "tencent",
          "belongTo": {
            "paramName": "category",
            "value": [
              "cnPlatformCharts"
            ]
          },
          "enumOptions": [
            {
              "title": "腾讯视频",
              "value": "tencent"
            },
            {
              "title": "爱奇艺",
              "value": "iqiyi"
            },
            {
              "title": "优酷视频",
              "value": "youku"
            },
            {
              "title": "芒果 TV",
              "value": "mgtv"
            },
            {
              "title": "哔哩哔哩",
              "value": "bilibili"
            }
          ]
        },
        {
          "name": "media_type",
          "title": "内容类型",
          "type": "enumeration",
          "value": "all",
          "belongTo": {
            "paramName": "category",
            "value": [
              "cnPlatformCharts"
            ]
          },
          "enumOptions": [
            {
              "title": "综合热播",
              "value": "all"
            },
            {
              "title": "剧集",
              "value": "tv"
            },
            {
              "title": "电影",
              "value": "movie"
            },
            {
              "title": "动漫与番剧",
              "value": "anime"
            },
            {
              "title": "综艺",
              "value": "variety"
            }
          ]
        },
        {
          "name": "upcoming_media_type",
          "title": "定档类型",
          "type": "enumeration",
          "value": "all",
          "belongTo": {
            "paramName": "category",
            "value": [
              "upcomingReleases"
            ]
          },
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
          "belongTo": {
            "paramName": "category",
            "value": [
              "upcomingReleases",
              "upcomingCnDrama",
              "upcomingOverseasDrama"
            ]
          },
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
    },
    {
      "id": "weeklyOnAir",
      "title": "本周追更 · 正在热播",
      "description": "过去7天更新与今日/昨日正在热播的新季剧集及番剧（按更新日与开播新鲜度排序）",
      "requiresWebView": false,
      "cacheDuration": 600,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 1800,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 900,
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
      "cacheDuration": 3600,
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
      "description": "未来 30~90 天即将上映的电影与定档开播/回归剧集（严格按定档日期升序排列，支持 media_type=all/movie/tv 向后兼容）",
      "requiresWebView": false,
      "cacheDuration": 1800,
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
    },
    {
      "id": "upcomingCnDrama",
      "title": "即将开播 · 国产剧",
      "description": "未来 30~90 天即将定档开播或新季回归的国产剧（含中国大陆及港澳台与合拍，按定档日期升序）",
      "requiresWebView": false,
      "cacheDuration": 1800,
      "functionName": "upcomingCnDrama",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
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
    },
    {
      "id": "upcomingOverseasDrama",
      "title": "即将开播 · 外国剧",
      "description": "未来 30~90 天即将定档开播或新季回归的海外剧集（排除华语及合拍地区，按定档日期升序）",
      "requiresWebView": false,
      "cacheDuration": 1800,
      "functionName": "upcomingOverseasDrama",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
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
    },
    {
      "id": "cnPlatformCharts",
      "title": "国内流媒体 · 平台热榜",
      "description": "腾讯视频 / 爱奇艺 / 优酷 / 芒果 TV / 哔哩哔哩实时平台热榜（直连零 Cookie 榜单 + TMDB 同平台热播自动兜底）",
      "requiresWebView": false,
      "cacheDuration": 600,
      "functionName": "cnPlatformCharts",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "platform",
          "title": "平台",
          "type": "enumeration",
          "value": "tencent",
          "enumOptions": [
            {
              "title": "腾讯视频",
              "value": "tencent"
            },
            {
              "title": "爱奇艺",
              "value": "iqiyi"
            },
            {
              "title": "优酷视频",
              "value": "youku"
            },
            {
              "title": "芒果 TV",
              "value": "mgtv"
            },
            {
              "title": "哔哩哔哩",
              "value": "bilibili"
            }
          ]
        },
        {
          "name": "media_type",
          "title": "内容类型",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "综合热播",
              "value": "all"
            },
            {
              "title": "剧集",
              "value": "tv"
            },
            {
              "title": "电影",
              "value": "movie"
            },
            {
              "title": "动漫与番剧",
              "value": "anime"
            },
            {
              "title": "综艺",
              "value": "variety"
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
const PERSIST_BAK_PREFIX = "jcc_cinema_db_v2_bak:";
const PERSIST_BAK2_PREFIX = "jcc_cinema_db_v2_bak2:";
const PERSIST_INDEX_KEY = "jcc_cinema_db_v2_idx";
const PERSIST_PAGE_SEEN_PREFIX = "jcc_cinema_pseen_v1:";
const PERSIST_VM_SALT = Math.floor(Math.random() * 900) + 1;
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
const UPCOMING_DISCOVER_CACHE = new Map();
const CATEGORY_PAGE_SEEN = new Map();
const PERSIST_PAGE_SEEN_SAVE_CHAINS = new Map();
const IN_FLIGHT = new Map();
const PERSIST_SCORE_MAP = new Map();
const PERSIST_PENDING_WRITES = new Map();
const CLASSIC_SESSION_SEEDS = new Map();
const CLASSIC_CONSUMED_PAGES = new Map();
const PLATFORM_CHART_CACHE = new Map();
const PLATFORM_TMDB_MATCH_CACHE = new Map();
const CN_PLATFORM_NETWORK_IDS = {
  tencent: "2007",
  iqiyi: "1330",
  youku: "1419",
  mgtv: "1631",
  bilibili: "1605"
};
const CATEGORY_PRIORITY_TIER = {
  recentTopRated: 0,
  weeklyOnAir: 1,
  overseasMovie: 2,
  overseasDrama: 2,
  jpKrDrama: 2,
  cnDrama: 3,
  cnMovie: 3,
  hkTw: 4,
  overseasAnime: 4,
  cnAnime: 4,
  documentary: 5,
  cnVariety: 5,
  overseasVariety: 5,
  kidsAnimation: 5,
  classicMasterpieces: 5,
  upcoming: 5,
  upcomingCnDrama: 5,
  upcomingOverseasDrama: 5,
  cnPlatformCharts: 5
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
let PERSIST_DIRTY = false;
let PERSIST_FLUSH_PROMISE = null;
let PERSIST_LAST_W = 0;
const PERSIST_LATEST_BY_KEY = new Map();
const PERSIST_INFLIGHT_COUNT = new Map();
const PERSIST_EVICTED_W = new Map();
const PERSIST_INDEX_PENDING = new Map();
const PERSIST_COMMITTED_SNAPSHOTS = new Map();
const PERSIST_PENDING_REMOVES = new Map();
let PERSIST_INDEX_REPAIR_NEEDED = false;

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

  const runLimited = function runLimited(fn, execTimeoutMs, queueWaitMs, priority, tag) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const qMs = (queueWaitMs !== undefined && queueWaitMs !== null) ? queueWaitMs : defaultQueueWaitMs;
      const prio = (typeof priority === "number" && isFinite(priority)) ? priority : 10;
      const entry = {
        fn,
        priority: prio,
        tag: tag || null,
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
  runLimited.promote = (matchTag, newPriority) => {
    if (!matchTag || typeof newPriority !== "number" || !isFinite(newPriority)) return;
    for (const e of queue) {
      if (e && !e.cancelled && e.tag === matchTag && newPriority < e.priority) {
        e.priority = newPriority;
      }
    }
  };
  return runLimited;
}

// 全局跨分类共享并发闸门：豆瓣全局最多 5 并发（杜绝 48 并发触发 403），TMDB 详情全局最多 14 并发
const DOUBAN_GATE = createSemaphore(5, 30000, 120000);
const TMDB_GATE = createSemaphore(14, 30000, 90000);
// 优先由宿主 Widget.http.request 按秒级 timeout 控制单请求超时，30s 泄漏上限 + 18s 排队等待适配多平台冷启动并发
const CN_PLATFORM_SEM = createSemaphore(3, 30000, 18000);

const EXPLORE_HEADERS = {
  Referer: "https://movie.douban.com/explore",
  Origin: "https://movie.douban.com",
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "application/json, text/plain, */*"
};
const PC_UA = EXPLORE_HEADERS["User-Agent"];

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

const FLIGHT_PRIO_REGISTRY = new Map();

function readFlightPriority(innerKey, fallback) {
  const fb = (typeof fallback === "number" && isFinite(fallback)) ? fallback : 60;
  const rec = innerKey ? FLIGHT_PRIO_REGISTRY.get(innerKey) : null;
  if (!rec) return fb;
  let best = (typeof rec.minPrio === "number" && isFinite(rec.minPrio)) ? rec.minPrio : Infinity;
  if (rec.getters && rec.getters.size > 0) {
    for (const g of rec.getters) {
      if (typeof g !== "function") continue;
      let v;
      try {
        v = g();
      } catch (e) {
        continue;
      }
      if (typeof v === "number" && isFinite(v) && v < best) {
        best = v;
      }
    }
  }
  if (isFinite(best)) {
    if (best < rec.minPrio) rec.minPrio = best;
    return best;
  }
  return fb;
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
    let curVal;
    try {
      curVal = prioOrGetter();
    } catch (e) {
      curVal = undefined;
    }
    if (typeof curVal === "number" && isFinite(curVal) && curVal < rec.minPrio) {
      rec.minPrio = curVal;
    }
  } else if (typeof prioOrGetter === "number" && isFinite(prioOrGetter) && prioOrGetter < rec.minPrio) {
    rec.minPrio = prioOrGetter;
  }
  if (ownerChildSet && typeof ownerChildSet.add === "function") {
    ownerChildSet.add(innerKey);
  }
  const best = readFlightPriority(innerKey, Infinity);
  if (isFinite(best) && rec.gate && typeof rec.gate.promote === "function") {
    rec.gate.promote(innerKey, best);
  }
}

function promoteJoinedInnerFlights(ownerChildSet) {
  if (!ownerChildSet || typeof ownerChildSet[Symbol.iterator] !== "function") return;
  for (const innerKey of ownerChildSet) {
    const rec = FLIGHT_PRIO_REGISTRY.get(innerKey);
    if (!rec) continue;
    const best = readFlightPriority(innerKey, Infinity);
    if (isFinite(best) && rec.gate && typeof rec.gate.promote === "function") {
      rec.gate.promote(innerKey, best);
    }
  }
}

const CATEGORY_FLIGHT_STATE = new Map();

function acquireCategoryFlight(flightKey, catTier) {
  const existingFlight = IN_FLIGHT.has(flightKey);
  let flightState = CATEGORY_FLIGHT_STATE.get(flightKey);
  if (flightState && existingFlight) {
    if (catTier < flightState.tier) {
      flightState.tier = catTier;
      if (typeof TMDB_GATE.promote === "function") {
        TMDB_GATE.promote(flightState.discTag, catTier);
      }
      if (typeof DOUBAN_GATE.promote === "function") {
        DOUBAN_GATE.promote(flightState.warmTag, catTier * 10);
      }
      promoteJoinedInnerFlights(flightState.childFlights);
    }
    return flightState;
  }
  if (!existingFlight) {
    flightState = {
      tier: catTier,
      childFlights: new Set(),
      discTag: `disc:${flightKey}`,
      warmTag: `warm:${flightKey}`
    };
    CATEGORY_FLIGHT_STATE.set(flightKey, flightState);
    return flightState;
  }
  return {
    tier: catTier,
    childFlights: new Set(),
    discTag: `disc:${flightKey}`,
    warmTag: `warm:${flightKey}`
  };
}

function releaseCategoryFlight(flightKey, flightState) {
  if (flightState && flightState.childFlights) {
    flightState.childFlights.clear();
  }
  if (CATEGORY_FLIGHT_STATE.get(flightKey) === flightState) {
    CATEGORY_FLIGHT_STATE.delete(flightKey);
  }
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
  if (typeof resp.status === "number" && isFinite(resp.status)) return resp.status;
  return 0;
}

function extractHttpStatusFromError(err) {
  if (!err) return 0;
  if (typeof err === "object") {
    const cands = [
      err.statusCode,
      err.status,
      err.response && err.response.statusCode,
      err.response && err.response.status
    ];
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
    const timeoutSec = Math.min(40, Math.max(3, Math.ceil(ms / 1000)));
    const req = {
      url,
      method,
      headers: hdrs,
      timeout: timeoutSec,
      decodable: o.responseType !== "text"
    };
    if (o.params && typeof o.params === "object") {
      req.params = o.params;
    }
    if (method === "POST" && body !== undefined && body !== null) {
      req.data = body;
    }
    return Widget.http.request(req);
  }
  if (method === "POST") {
    return Widget.http.post(url, body, { headers: hdrs, timeout: ms });
  }
  const getOpts = { headers: hdrs, timeout: ms };
  if (o.params && typeof o.params === "object") {
    getOpts.params = o.params;
  }
  return Widget.http.get(url, getOpts);
}

async function doubanRequestRaw(method, url, body, headers, timeoutMs, priority, tag) {
  if (typeof Widget === "undefined" || !Widget.http) {
    return { ok: false, status: 0, data: null, rateLimited: false };
  }
  const hasReqApi = typeof Widget.http.request === "function";
  if (method === "GET") {
    if (!hasReqApi && typeof Widget.http.get !== "function") {
      return { ok: false, status: 0, data: null, rateLimited: false };
    }
    if (Date.now() < DOUBAN_GET_BACKOFF_UNTIL) {
      return { ok: false, status: 429, data: null, rateLimited: true };
    }
  } else if (!hasReqApi && typeof Widget.http.post !== "function") {
    return { ok: false, status: 0, data: null, rateLimited: false };
  }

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
    return { ok: false, status, data: null, rateLimited: true };
  };
  try {
    const gateRes = await DOUBAN_GATE(
      async () => {
        if (method === "GET" && Date.now() < DOUBAN_GET_BACKOFF_UNTIL) {
          return { ok: false, status: 429, data: null, rateLimited: true };
        }
        try {
          const resp = await widgetHttpRequest(
            method,
            url,
            body,
            { headers: headers || (method === "POST" ? FORM_HEADERS : EXPLORE_HEADERS) },
            ms
          );
          if (!resp) {
            return { ok: false, status: 0, data: null, rateLimited: false };
          }
          const status = extractHttpStatusFromResp(resp);
          if (status === 403 || status === 429) {
            return recordRateLimit(status);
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
        } catch (err) {
          const errStatus = extractHttpStatusFromError(err);
          if (errStatus === 403 || errStatus === 429) {
            return recordRateLimit(errStatus);
          }
          if (errStatus === 400 || errStatus === 404) {
            return { ok: false, status: errStatus, data: null, rateLimited: false };
          }
          return { ok: false, status: errStatus, data: null, rateLimited: false };
        }
      },
      effectiveMs + 500,
      null,
      priority,
      tag
    );
    if (!gateRes) {
      return { ok: false, status: 0, data: null, rateLimited: false };
    }
    return gateRes;
  } catch (e) {
    return { ok: false, status: 0, data: null, rateLimited: false };
  }
}

async function doubanGetJson(url, headers, timeoutMs, priority, tag) {
  const res = await doubanRequestRaw("GET", url, null, headers, timeoutMs, priority, tag);
  return res.ok ? res.data : null;
}

const IS_TVOS = (typeof PLATFORM_TARGET !== "undefined" && PLATFORM_TARGET === "tvos");
const LOG_PREFIX = IS_TVOS ? "[jcc.private.cinema.tv]" : "[jcc.private.cinema]";
let LAST_TMDB_ERROR = { msg: "", ts: 0 };

function formatUpstreamFailMessage(prefix) {
  if (LAST_TMDB_ERROR.msg && (Date.now() - LAST_TMDB_ERROR.ts) < 15000) {
    return `${prefix}: ${LAST_TMDB_ERROR.msg}`;
  }
  return prefix;
}

async function tmdbGetSafe(path, params, timeoutMs, priority, tag) {
  const ms = timeoutMs || 3800;
  const cleanPath = String(path || "").replace(/^\/+/, "");
  try {
    return await TMDB_GATE(() => Widget.tmdb.get(cleanPath, { params }), ms, null, priority, tag);
  } catch (e) {
    LAST_TMDB_ERROR = { msg: (e && e.message) ? String(e.message) : String(e || "unknown"), ts: Date.now() };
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

const UPCOMING_CN_REGIONS = new Set(["CN", "HK", "TW", "MO"]);

function normalizeCountryCodes(list) {
  if (!Array.isArray(list) || list.length === 0) return [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < list.length; i++) {
    const raw = list[i];
    if (typeof raw !== "string") continue;
    const code = raw.trim().toUpperCase();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    out.push(code);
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
  if (codes.length === 0) return "unknown";
  for (let i = 0; i < codes.length; i++) {
    if (UPCOMING_CN_REGIONS.has(codes[i])) return "cn";
  }
  return "overseas";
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
function shiftDateISO(isoDate, daysOffset) {
  if (!isValidISODate(isoDate)) return beijingDateShifted(daysOffset || 0);
  const ms = Date.parse(`${isoDate}T00:00:00Z`) + (daysOffset || 0) * 86400 * 1000;
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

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

function safeTrimString(val) {
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" && isFinite(val)) return String(val);
  return "";
}

function stripBracketChunks(str) {
  const s = safeTrimString(str);
  if (!s) return "";
  if (!/[\[\(\uFF08\u3010]/.test(s)) return s.replace(/\s+/g, " ").trim();
  const openToClose = { "[": "]", "(": ")", "（": "）", "【": "】" };
  const noClose = { "[": false, "(": false, "（": false, "【": false };
  const out = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    const closeCh = openToClose[ch];
    if (closeCh && !noClose[ch]) {
      const closeIdx = s.indexOf(closeCh, i + 1);
      if (closeIdx !== -1) {
        out.push(" ");
        i = closeIdx + 1;
        continue;
      }
      noClose[ch] = true;
    }
    out.push(ch);
    i++;
  }
  return out.join("").replace(/\s+/g, " ").trim();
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

function extractTitlePartNums(str) {
  if (!str) return [];
  const unified = unifyNumerals(String(str));
  const out = [];
  const partRe = /(?:\b(?:part|pt\.?|cour)\s*(\d+)\b|第\s*(\d+)\s*部分)/gi;
  let m;
  while ((m = partRe.exec(unified)) !== null) {
    const n = parseInt(m[1] || m[2] || "", 10);
    if (n >= 1 && out.indexOf(n) === -1) out.push(n);
  }
  return out;
}

function hasConflictingPartOrSequel(candTitle, queryTitle) {
  if (!candTitle || !queryTitle) return false;
  const pCand = extractTitlePartNums(candTitle);
  const pQ = extractTitlePartNums(queryTitle);
  if (pCand.length > 0 && pQ.length > 0 && pCand.join(",") !== pQ.join(",")) return true;
  const sCand = extractTitleSeasonNums(candTitle);
  const sQ = extractTitleSeasonNums(queryTitle);
  if (sCand.length > 0 && sQ.length > 0 && sCand.join(",") !== sQ.join(",")) return true;
  return false;
}

function hasMultiEpisodeMarker(rawEpVal, extraText) {
  if (rawEpVal !== undefined && rawEpVal !== null && rawEpVal !== "") {
    const s = String(rawEpVal).trim();
    if (/^\d+$/.test(s)) {
      const n = parseInt(s, 10);
      if (!isNaN(n) && n > 1) return true;
    }
  }
  const txt = [rawEpVal, extraText].filter((x) => x !== undefined && x !== null && x !== "").join(" ");
  if (!txt) return false;
  const mUnit = txt.match(/(\d+)\s*[集期]/);
  if (mUnit && parseInt(mUnit[1], 10) > 1) return true;
  const ep = parseDoubanEpisodesText(txt);
  return !!((ep.totalEp && ep.totalEp > 1) || (ep.airedEp && ep.airedEp > 1));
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
  const pCand = extractTitlePartNums(cleaned);
  const pTmdb = extractTitlePartNums(tmdbTitle);
  if (pCand.length > 0 && pTmdb.length > 0 && pCand.join(",") !== pTmdb.join(",")) {
    return "wrong_season";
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
  if (mediaType !== "tv") {
    if (hasConflictingPartOrSequel(candTitle, tmdbTitle)) {
      return { reject: true, exact: false };
    }
    return { reject: false, exact: true };
  }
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

async function fetchDiscoverTracked(mediaType, queryParams, priority, tag) {
  const endpoint = mediaType === "tv" ? "discover/tv" : "discover/movie";
  const prioVal = typeof priority === "function" ? priority() : priority;
  const prio = (typeof prioVal === "number" && isFinite(prioVal)) ? prioVal : 0;
  const resp = await tmdbGetSafe(endpoint, queryParams, 4200, prio, tag);
  if (!resp || !Array.isArray(resp.results)) {
    return { ok: false, results: [], totalPages: 0 };
  }
  const totalPages = (typeof resp.total_pages === "number" && isFinite(resp.total_pages) && resp.total_pages >= 0)
    ? Math.floor(resp.total_pages)
    : null;
  return { ok: true, results: resp.results, totalPages: totalPages };
}

async function fetchDiscover(mediaType, queryParams, priority) {
  const tracked = await fetchDiscoverTracked(mediaType, queryParams, priority);
  return tracked.results;
}

// ==============================================================================
// 豆瓣集数解析器
// ==============================================================================
function parseDoubanEpisodesText(text) {
  const out = { airedEp: null, totalEp: null, isFinished: false };
  if (!text) return out;
  const s = String(text);

  const hasNegFinish = /(?:未|尚未|暂未|还未|没|没有|非|不)\s*完结|连载中|更新中/.test(s);
  const mUpd = s.match(/(?:更新至|更至)\s*第?\s*(\d+)\s*(?:集|期)/);
  if (mUpd) out.airedEp = parseInt(mUpd[1], 10);

  const mFull = s.match(/全\s*(\d+)\s*(?:集|期)/);
  if (mFull) {
    const n = parseInt(mFull[1], 10);
    out.totalEp = n;
    if (!hasNegFinish && !(out.airedEp && out.airedEp < n)) {
      out.airedEp = Math.max(out.airedEp || 0, n);
      out.isFinished = true;
    }
  }
  const mTotal = s.match(/共\s*(\d+)\s*(?:集|期)/);
  if (mTotal && !out.totalEp) out.totalEp = parseInt(mTotal[1], 10);
  const sWithoutNeg = s.replace(/(?:未|尚未|暂未|还未|没|没有|非|不)\s*完结/g, "");
  if (!hasNegFinish && /(?:已)?完结/.test(sWithoutNeg) && !(out.airedEp && out.totalEp && out.airedEp < out.totalEp)) {
    out.isFinished = true;
  }
  return out;
}

// ==============================================================================
// 通道 0：全品类豆瓣批量热榜池（Explore 推荐 + 官方榜单 + 经典 search_subjects 三源互补）
// ==============================================================================
function isReliableDoubanCount(rawCount) {
  if (rawCount === undefined || rawCount === null || rawCount === "") return true;
  const n = typeof rawCount === "number" ? rawCount : Number(String(rawCount).trim());
  if (!isFinite(n)) return false;
  return n >= 20;
}

function isOrigTitleCompatible(aNorm, bNorm, aRaw, bRaw, mediaType) {
  if (!aNorm || !bNorm) return true;
  if (aNorm === bNorm) return true;
  if (mediaType === "movie") return false;
  const aSrc = aRaw || aNorm;
  const bSrc = bRaw || bNorm;
  const sA = extractTitleSeasonNums(aSrc);
  const sB = extractTitleSeasonNums(bSrc);
  if (sA.length > 0 && sB.length > 0 && sA.join(",") !== sB.join(",")) return false;
  const pA = extractTitlePartNums(aSrc);
  const pB = extractTitlePartNums(bSrc);
  if (pA.length > 0 && pB.length > 0 && pA.join(",") !== pB.join(",")) return false;
  const aBase = normalizeBase(aSrc);
  const bBase = normalizeBase(bSrc);
  if (aBase && bBase && aBase === bBase) return true;
  return false;
}

function hasMultiEpisodeMarker(rawEpVal, extraText) {
  if (rawEpVal !== undefined && rawEpVal !== null && rawEpVal !== "") {
    const s = String(rawEpVal).trim();
    if (/^\d+$/.test(s)) {
      const n = parseInt(s, 10);
      if (!isNaN(n) && n > 1) return true;
    }
  }
  const txt = [rawEpVal, extraText].filter((x) => x !== undefined && x !== null && x !== "").join(" ");
  if (!txt) return false;
  const mUnit = txt.match(/(\d+)\s*[集期]/);
  if (mUnit && parseInt(mUnit[1], 10) > 1) return true;
  const ep = parseDoubanEpisodesText(txt);
  return !!((ep.totalEp && ep.totalEp > 1) || (ep.airedEp && ep.airedEp > 1));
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
  const recPartSig = extractTitlePartNums([rawTitle, rawOrig].filter(Boolean).join(" ")).join(",");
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
      (e.partSig || "") === recPartSig &&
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
        partSig: recPartSig,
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
          partSig: recPartSig,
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
          partSig: recPartSig,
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
  if (item.rawTitle) {
    const rawCls = classifyTitleSeason(item.rawTitle, knownSeason, tmdbTitle);
    if (rawCls === "non_regular" || rawCls === "wrong_season" || rawCls === "ambiguous") return rawCls;
    if (item.partSig) {
      const pTmdb = extractTitlePartNums(tmdbTitle);
      if (pTmdb.length > 0 && item.partSig !== pTmdb.join(",")) return "wrong_season";
    }
    return rawCls;
  }
  if (item.partSig) {
    const pTmdb = extractTitlePartNums(tmdbTitle);
    if (pTmdb.length > 0 && item.partSig !== pTmdb.join(",")) return "wrong_season";
  }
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

    const qTitleCombined = [title, origTitle].filter(Boolean).join(" ");
    const candidates = [];
    let hadOrigConflict = false;
    for (const item of validBucket) {
      if (qOrigNorm && item.origTitle && !isOrigTitleCompatible(item.origTitle, qOrigNorm, item.origTitleRaw || "", origTitle || "", mediaType)) {
        hadOrigConflict = true;
        continue;
      }
      if (mediaType === "tv") {
        const cls = classifyPoolEntrySeason(item, knownSeason, qTitleCombined);
        if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
        if (knownSeason === 1 && cls !== "exact") continue;
        if (!isYearCompatible(item.year, mediaType, firstYear, latestYear, 2)) continue;
        const iy = item.year ? parseInt(String(item.year), 10) : NaN;
        const yearDist = (!isNaN(targetY) && !isNaN(iy)) ? Math.abs(targetY - iy) : 20;
        candidates.push({ item, yearDist, cls });
      } else {
        const itemTitleCombined = [item.rawTitle, item.origTitleRaw].filter(Boolean).join(" ");
        if (hasConflictingPartOrSequel(itemTitleCombined, qTitleCombined)) continue;
        if (!isYearCompatible(item.year, mediaType, firstYear, latestYear, 2)) continue;
        const iy = item.year ? parseInt(String(item.year), 10) : NaN;
        const yearDist = (!isNaN(targetY) && !isNaN(iy)) ? Math.abs(targetY - iy) : 20;
        candidates.push({ item, yearDist, cls: "exact" });
      }
    }
    const effectiveCandidates = (qOrigNorm && hadOrigConflict)
      ? candidates.filter((c) => !!c.item.origTitle)
      : candidates;
    if (!effectiveCandidates.length) continue;

    if (!qOrigNorm && effectiveCandidates.length > 1) {
      const distinctOrigs = [];
      let origAmbiguous = false;
      for (const cItem of effectiveCandidates) {
        const on = cItem.item.origTitle;
        if (!on) continue;
        const compatibleWithAny = distinctOrigs.some((d) => isOrigTitleCompatible(on, d.norm, cItem.item.origTitleRaw || "", d.raw, mediaType));
        if (distinctOrigs.length > 0 && !compatibleWithAny) {
          origAmbiguous = true;
          break;
        }
        distinctOrigs.push({ norm: on, raw: cItem.item.origTitleRaw || "" });
      }
      if (origAmbiguous) continue;
    }

    effectiveCandidates.sort((a, b) => {
      if (qOrigNorm) {
        const aOrig = (a.item.origTitle && isOrigTitleCompatible(a.item.origTitle, qOrigNorm, a.item.origTitleRaw || "", origTitle || "", mediaType)) ? 1 : 0;
        const bOrig = (b.item.origTitle && isOrigTitleCompatible(b.item.origTitle, qOrigNorm, b.item.origTitleRaw || "", origTitle || "", mediaType)) ? 1 : 0;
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

    const chosenCand = effectiveCandidates[0];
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

async function fetchDoubanExploreBatch(mediaType, tag, sortCode, opts) {
  const kind = mediaType === "tv" ? "tv" : "movie";
  const sort = sortCode || "T";
  const batchKey = `exp:${kind}:${tag}:${sort}`;
  const ts = DOUBAN_BATCH_LOADED.get(batchKey);
  if (ts && (Date.now() - ts) < CACHE_TTL_MS) return;

  const isCnPool = !!(opts && opts.isCnPool);
  registerFlightCaller(batchKey, opts && opts.priority, DOUBAN_GATE, opts && opts.childFlights);
  return dedupeFlight(batchKey, async () => {
    const url = `https://m.douban.com/rexxar/api/v2/${kind}/recommend?refresh=0&start=0&count=50&selected_categories=%7B%7D&uncollect=false&tags=${encodeURIComponent(tag)}&sort=${encodeURIComponent(sort)}`;
    const data = await doubanGetJson(url, EXPLORE_HEADERS, 2500, readFlightPriority(batchKey, 30), batchKey);
    const list = (data && Array.isArray(data.items)) ? data.items : [];
    if (list.length > 0) {
      DOUBAN_BATCH_LOADED.set(batchKey, Date.now());
      for (const it of list) {
        if (!it || !it.title) continue;
        const val = it.rating && typeof it.rating.value === "number" ? it.rating.value : 0;
        const cntRaw = it.rating ? it.rating.count : undefined;
        const score = (isFinite(val) && val > 0 && val <= 10 && isReliableDoubanCount(cntRaw)) ? Number(val.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText([it.episodes_info, it.card_subtitle].filter(Boolean).join(" "));
        const yr = it.year ? String(it.year) : "";
        const origForPool = it.original_title || (isCnPool ? it.title : "");
        upsertDoubanPool(it.title, origForPool, mediaType, {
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

async function fetchDoubanCollectionBatch(collectionId, mediaType, opts) {
  const batchKey = `col:${collectionId}`;
  const ts = DOUBAN_BATCH_LOADED.get(batchKey);
  if (ts && (Date.now() - ts) < CACHE_TTL_MS) return;

  const isCnPool = !!(opts && opts.isCnPool);
  registerFlightCaller(batchKey, opts && opts.priority, DOUBAN_GATE, opts && opts.childFlights);
  return dedupeFlight(batchKey, async () => {
    const url = `https://m.douban.com/rexxar/api/v2/subject_collection/${encodeURIComponent(collectionId)}/items?start=0&count=50`;
    const data = await doubanGetJson(url, MOBILE_HEADERS, 2500, readFlightPriority(batchKey, 30), batchKey);
    const list = (data && Array.isArray(data.subject_collection_items)) ? data.subject_collection_items : [];
    if (list.length > 0) {
      DOUBAN_BATCH_LOADED.set(batchKey, Date.now());
      for (const it of list) {
        if (!it || !it.title) continue;
        const val = it.rating && typeof it.rating.value === "number" ? it.rating.value : 0;
        const cntRaw = it.rating ? it.rating.count : undefined;
        const score = (isFinite(val) && val > 0 && val <= 10 && isReliableDoubanCount(cntRaw)) ? Number(val.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText([it.episodes_info, it.card_subtitle].filter(Boolean).join(" "));
        const yr = it.year ? String(it.year) : "";
        const origForPool = it.original_title || (isCnPool ? it.title : "");
        upsertDoubanPool(it.title, origForPool, mediaType, {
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

async function fetchDoubanSearchSubjectsBatch(mediaType, tag, opts) {
  const type = mediaType === "tv" ? "tv" : "movie";
  const batchKey = `ss:${type}:${tag}`;
  const ts = DOUBAN_BATCH_LOADED.get(batchKey);
  if (ts && (Date.now() - ts) < CACHE_TTL_MS) return;

  const isCnPool = !!(opts && opts.isCnPool);
  registerFlightCaller(batchKey, opts && opts.priority, DOUBAN_GATE, opts && opts.childFlights);
  return dedupeFlight(batchKey, async () => {
    const url = `https://movie.douban.com/j/search_subjects?type=${type}&tag=${encodeURIComponent(tag)}&sort=recommend&page_limit=50&page_start=0`;
    const data = await doubanGetJson(url, EXPLORE_HEADERS, 2500, readFlightPriority(batchKey, 30), batchKey);
    const list = (data && Array.isArray(data.subjects)) ? data.subjects : [];
    if (list.length > 0) {
      DOUBAN_BATCH_LOADED.set(batchKey, Date.now());
      for (const s of list) {
        if (!s || !s.title) continue;
        const r = s.rate ? parseFloat(s.rate) : NaN;
        const score = (!isNaN(r) && isFinite(r) && r > 0 && r <= 10) ? Number(r.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText(s.episodes_info || "");
        const origForPool = isCnPool ? s.title : "";
        upsertDoubanPool(s.title, origForPool, mediaType, {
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

async function warmDoubanPoolForCategory(catKey, region, warmPriority, childFlights) {
  const prio = (typeof warmPriority === "function" || (typeof warmPriority === "number" && isFinite(warmPriority)))
    ? warmPriority
    : 30;
  const cSet = childFlights || null;
  const wExp = (mt, tag, sortCode, extra) => fetchDoubanExploreBatch(mt, tag, sortCode, Object.assign({ priority: prio, childFlights: cSet }, extra));
  const wCol = (cid, mt, extra) => fetchDoubanCollectionBatch(cid, mt, Object.assign({ priority: prio, childFlights: cSet }, extra));
  const wSs = (mt, tag, extra) => fetchDoubanSearchSubjectsBatch(mt, tag, Object.assign({ priority: prio, childFlights: cSet }, extra));
  const tasks = [];
  switch (catKey) {
    case "cnDrama":
      tasks.push(
        wExp("tv", "华语", "T", { isCnPool: true }),
        wCol("tv_domestic", "tv", { isCnPool: true }),
        wCol("tv_hot", "tv")
      );
      break;
    case "cnVariety":
      tasks.push(
        wExp("tv", "综艺,华语", "T", { isCnPool: true }),
        wCol("tv_variety_show", "tv"),
        wCol("show_domestic", "tv", { isCnPool: true }),
        wSs("tv", "综艺")
      );
      break;
    case "cnAnime":
      tasks.push(
        wExp("tv", "动画,华语", "T", { isCnPool: true }),
        wExp("tv", "动画,华语", "U", { isCnPool: true }),
        wCol("tv_animation", "tv")
      );
      break;
    case "kidsAnimation":
      tasks.push(
        wExp("tv", "动画", "T"),
        wExp("tv", "动画,欧美", "U"),
        wCol("tv_animation", "tv")
      );
      break;
    case "cnMovie":
      tasks.push(
        wExp("movie", "华语", "T", { isCnPool: true }),
        wCol("movie_showing", "movie"),
        wCol("movie_hot_gaia", "movie"),
        wSs("movie", "华语", { isCnPool: true })
      );
      break;
    case "overseasDrama":
      if (region === "western") {
        tasks.push(
          wExp("tv", "欧美", "T"),
          wCol("tv_american", "tv")
        );
      } else if (region === "jpkr") {
        tasks.push(
          wCol("tv_korean", "tv"),
          wCol("tv_japanese", "tv")
        );
      } else if (region === "jp") {
        tasks.push(
          wExp("tv", "日本", "T"),
          wCol("tv_japanese", "tv")
        );
      } else if (region === "kr") {
        tasks.push(
          wExp("tv", "韩国", "T"),
          wCol("tv_korean", "tv")
        );
      } else {
        tasks.push(
          wExp("tv", "欧美", "T"),
          wCol("tv_american", "tv"),
          wCol("tv_korean", "tv"),
          wCol("tv_japanese", "tv")
        );
      }
      break;
    case "jpKrDrama":
      if (region === "jp") {
        tasks.push(
          wExp("tv", "日本", "T"),
          wCol("tv_japanese", "tv")
        );
      } else if (region === "kr") {
        tasks.push(
          wExp("tv", "韩国", "T"),
          wCol("tv_korean", "tv")
        );
      } else {
        tasks.push(
          wCol("tv_korean", "tv"),
          wCol("tv_japanese", "tv")
        );
      }
      break;
    case "weeklyOnAir":
      tasks.push(
        wCol("tv_hot", "tv"),
        wCol("tv_domestic", "tv", { isCnPool: true }),
        wCol("tv_american", "tv"),
        wCol("tv_animation", "tv")
      );
      break;
    case "recentTopRated":
      tasks.push(
        wCol("movie_hot_gaia", "movie"),
        wCol("tv_hot", "tv"),
        wCol("movie_latest", "movie")
      );
      break;
    case "hkTw":
      tasks.push(
        wExp("movie", "香港", "T"),
        wExp("movie", "台湾", "T"),
        wExp("tv", "台湾", "T")
      );
      break;
    case "overseasVariety":
      if (region === "western") {
        tasks.push(
          wExp("tv", "综艺,欧美", "T"),
          wCol("tv_variety_show", "tv")
        );
      } else if (region === "jp") {
        tasks.push(
          wExp("tv", "综艺,日本", "T"),
          wCol("tv_variety_show", "tv")
        );
      } else if (region === "kr") {
        tasks.push(
          wExp("tv", "综艺,韩国", "T"),
          wCol("tv_variety_show", "tv")
        );
      } else {
        tasks.push(
          wExp("tv", "综艺,韩国", "T"),
          wExp("tv", "综艺,欧美", "T"),
          wCol("tv_variety_show", "tv")
        );
      }
      break;
    case "classicMasterpieces":
      tasks.push(
        wCol("movie_top250", "movie"),
        wCol("tv_hot", "tv")
      );
      break;
    case "upcoming":
    case "upcomingCnDrama":
    case "upcomingOverseasDrama":
      break;
    case "overseasMovie":
      tasks.push(
        wExp("movie", "欧美", "T"),
        wExp("movie", "韩国", "T"),
        wExp("movie", "日本", "T"),
        wCol("movie_latest", "movie"),
        wCol("movie_hot_gaia", "movie")
      );
      break;
    case "overseasAnime":
      tasks.push(
        wExp("tv", "动画,日本", "T"),
        wExp("tv", "动画,日本", "U"),
        wCol("tv_animation", "tv"),
        wSs("tv", "日本动画")
      );
      break;
    case "documentary":
      tasks.push(
        wExp("tv", "纪录片", "T"),
        wExp("movie", "纪录片", "T"),
        wCol("tv_documentary", "tv"),
        wSs("movie", "纪录片")
      );
      break;
    default:
      break;
  }
  if (tasks.length) {
    let settled = false;
    const allDone = Promise.all(tasks).catch(() => {}).finally(() => {
      settled = true;
    });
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
    return { timedOut: !settled, allDone };
  }
  return { timedOut: false, allDone: Promise.resolve() };
}

// ==============================================================================
// 通道 1 + 2 + 3：IMDb直查 + 多候选季依次取分 + rexxar单次多季搜索（带全局限流）
// ==============================================================================
async function fetchDoubanDetailBySubjectId(subjectId, mediaType, opts) {
  if (!subjectId) return null;
  const needEp = (mediaType === "tv") && !(opts && opts.needEp === false);
  const readPrio = () => {
    const v = opts && (typeof opts.priority === "function" ? opts.priority() : opts.priority);
    return (typeof v === "number" && isFinite(v)) ? v : undefined;
  };
  const tag = (opts && opts.tag) ? opts.tag : null;
  let score = null;
  let hadValidResp = false;
  let hadSubError = false;
  let subjectTitle = "";
  let subjectOrigTitle = "";
  let subjectSubTitle = "";
  const subjectOrigTitles = [];
  const subjectSubTitles = [];
  const pushUniqueStr = (arr, val) => {
    const s = safeTrimString(val);
    if (s && arr.indexOf(s) === -1) arr.push(s);
  };
  const epParsed = { airedEp: null, totalEp: null, isFinished: false };

  const absRaw = await doubanRequestRaw(
    "GET",
    `https://movie.douban.com/j/subject_abstract?subject_id=${encodeURIComponent(subjectId)}`,
    null,
    EXPLORE_HEADERS,
    2400,
    readPrio(),
    tag
  );
  if (!absRaw.ok && absRaw.status !== 404) {
    hadSubError = true;
  }
  const absData = absRaw.ok ? absRaw.data : null;
  const sub = absData && absData.subject;
  if (sub) {
    hadValidResp = true;
    if (sub.title) subjectTitle = String(sub.title);
    pushUniqueStr(subjectOrigTitles, sub.original_title);
    pushUniqueStr(subjectSubTitles, sub.sub_title);
    subjectOrigTitle = subjectOrigTitles[0] || "";
    subjectSubTitle = subjectSubTitles[0] || "";
    const rNum = sub.rate ? parseFloat(sub.rate) : NaN;
    if (!isNaN(rNum) && isFinite(rNum) && rNum > 0 && rNum <= 10) score = Number(rNum.toFixed(1));
    if (sub.episodes_count) {
      const ec = parseInt(String(sub.episodes_count), 10);
      if (!isNaN(ec) && ec > 0) epParsed.totalEp = ec;
    }
  }

  const needOrigCheck = !!(opts && opts.needOrigTitle) && !subjectOrigTitle;
  if (!score || (needEp && !epParsed.airedEp) || needOrigCheck) {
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
      2400,
      readPrio(),
      tag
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
        2400,
        readPrio(),
        tag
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
      pushUniqueStr(subjectOrigTitles, dData.original_title);
      pushUniqueStr(subjectSubTitles, dData.sub_title);
      if (!subjectOrigTitle && subjectOrigTitles.length > 0) subjectOrigTitle = subjectOrigTitles[0];
      if (!subjectSubTitle && subjectSubTitles.length > 0) subjectSubTitle = subjectSubTitles[0];
      if (!score && dData.rating && typeof dData.rating.value === "number" && isFinite(dData.rating.value) && dData.rating.value > 0 && dData.rating.value <= 10) {
        if (isReliableDoubanCount(dData.rating.count)) score = Number(dData.rating.value.toFixed(1));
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
    if (hadSubError) {
      if ((opts && opts.preserveEvidence) && hadValidResp && (subjectTitle || subjectOrigTitles.length > 0 || subjectSubTitles.length > 0)) {
        return {
          title: subjectTitle,
          origTitle: subjectOrigTitle,
          subTitle: subjectSubTitle,
          origTitles: subjectOrigTitles,
          subTitles: subjectSubTitles,
          score: null,
          airedEp: null,
          totalEp: null,
          isFinished: false,
          confirmedEmpty: false,
          partialError: true,
          hadSubError: true
        };
      }
      return null;
    }
    return hadValidResp ? { title: subjectTitle, origTitle: subjectOrigTitle, subTitle: subjectSubTitle, origTitles: subjectOrigTitles, subTitles: subjectSubTitles, score: null, airedEp: null, totalEp: null, isFinished: false, confirmedEmpty: true, hadSubError: false } : null;
  }
  return {
    title: subjectTitle,
    origTitle: subjectOrigTitle,
    subTitle: subjectSubTitle,
    origTitles: subjectOrigTitles,
    subTitles: subjectSubTitles,
    score: score,
    airedEp: epParsed.airedEp,
    totalEp: epParsed.totalEp,
    isFinished: epParsed.isFinished,
    confirmedEmpty: false,
    hadSubError: hadSubError
  };
}

async function fetchDoubanByImdbDirect(imdbId, mediaType, seasonNum, tmdbTitle, opts) {
  if (!imdbId || !/^tt\d+$/i.test(imdbId)) return null;

  const readPrio = () => {
    const v = opts && (typeof opts.priority === "function" ? opts.priority() : opts.priority);
    return (typeof v === "number" && isFinite(v)) ? v : undefined;
  };
  const tag = (opts && opts.tag) ? opts.tag : null;
  const needOrigTitle = (opts && typeof opts.needOrigTitle === "boolean")
    ? opts.needOrigTitle
    : ((mediaType === "movie")
        ? (extractTitlePartNums(tmdbTitle).length > 0 || extractTitleSeasonNums(tmdbTitle).length > 0)
        : (extractTitlePartNums(tmdbTitle).length > 0));
  const targetTitle = safeTrimString(opts && opts.targetTitle);
  const targetOrig = safeTrimString(opts && opts.targetOrig);
  const rejectedIds = (opts && opts.rejectedIds instanceof Set) ? opts.rejectedIds : null;
  const hasDistinctTargetOrig = !!(targetOrig && normalizeStrict(targetOrig) && normalizeStrict(targetOrig) !== normalizeStrict(targetTitle));
  const qTargetOrigNorm = targetOrig ? normalizeStrict(targetOrig) : "";
  const isTargetOrigVerified = (origVal, subVal) => {
    if (!hasDistinctTargetOrig) return true;
    for (const cf of [origVal, subVal]) {
      const cfRaw = safeTrimString(cf);
      const cfNorm = normalizeStrict(cfRaw);
      if (cfNorm && isOrigTitleCompatible(cfNorm, qTargetOrigNorm, cfRaw, targetOrig, mediaType)) {
        return true;
      }
    }
    return false;
  };
  const detailOpts = Object.assign({}, opts, needOrigTitle ? { needOrigTitle: true, preserveEvidence: true } : { preserveEvidence: true });
  let hadPostError = false;
  let hadRejectedPost = false;

  if (Date.now() >= IMDB_POST_CIRCUIT_UNTIL) {
    const url = `https://api.douban.com/v2/movie/imdb/${encodeURIComponent(imdbId)}?apikey=${DOUBAN_API_KEY}`;
    const raw = await doubanRequestRaw("POST", url, `apikey=${DOUBAN_API_KEY}`, FORM_HEADERS, 3000, readPrio(), tag);
    const data = raw.data;
    const isNotFound = raw.status === 404 || (data && (data.code === 5000 || /not_found/i.test(String(data.msg || ""))));
    const isAuthOrRateErr = !!(data && (data.code === 104 || data.code === 112 || data.code === 1998));

    if (raw.ok && data && (data.id || data.rating || data.title) && !isNotFound && !isAuthOrRateErr) {
      IMDB_POST_FAIL_STREAK = 0;
      let score = null;
      if (data.rating) {
        const avg = parseFloat(data.rating.average || data.rating.value || "");
        const cntRaw = (data.rating.numRaters !== undefined && data.rating.numRaters !== null)
          ? data.rating.numRaters
          : data.rating.count;
        if (!isNaN(avg) && isFinite(avg) && avg > 0 && avg <= 10 && isReliableDoubanCount(cntRaw)) {
          score = Number(avg.toFixed(1));
        }
      }
      let totalEp = null;
      if (data.attrs && Array.isArray(data.attrs.episodes) && data.attrs.episodes[0]) {
        const ec = parseInt(String(data.attrs.episodes[0]), 10);
        if (!isNaN(ec) && ec > 0) totalEp = ec;
      }
      const idStr = String(data.id || data.alt || "");
      const mId = idStr.match(/(\d{6,10})/);
      const postTitle = [data.title, data.original_title, data.alt_title, data.sub_title].filter(Boolean).join(" ");
      const postEv = evalImdbCandidate(mediaType, seasonNum, postTitle, tmdbTitle, true);
      const postOrigConflict = hasConflictingDoubanOrigTitle(data.title, data.original_title, data.sub_title, targetTitle, targetOrig, mediaType);
      const postEpConflict = (mediaType === "movie" && hasMultiEpisodeMarker(totalEp));
      if (postEv.reject || postOrigConflict || postEpConflict) {
        if (rejectedIds && mId) rejectedIds.add(String(mId[1]));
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
        if (mId) {
          const postNeedOrig = needOrigTitle || (hasDistinctTargetOrig && !isTargetOrigVerified(data.original_title, data.sub_title) && (mediaType === "movie" || normalizeStrict(targetTitle).length <= 4));
          const postDetailOpts = postNeedOrig ? Object.assign({}, detailOpts, { needOrigTitle: true }) : detailOpts;
          const detail = await fetchDoubanDetailBySubjectId(mId[1], mediaType, postDetailOpts);
          if (!detail) {
            hadPostError = true;
          } else {
            const postDetOrigs = [data.original_title].concat(detail.origTitles || (detail.origTitle ? [detail.origTitle] : [])).filter(Boolean);
            const postDetSubs = [data.sub_title].concat(detail.subTitles || (detail.subTitle ? [detail.subTitle] : [])).filter(Boolean);
            const detTitle = detail.title || data.title || data.alt_title || "";
            const detEvalTitle = [detail.title, postTitle].concat(postDetOrigs, postDetSubs).filter(Boolean).join(" ");
            const detEv = evalImdbCandidate(mediaType, seasonNum, detEvalTitle, tmdbTitle, true);
            const detOrigConflict = hasConflictingDoubanOrigTitle(detTitle, postDetOrigs, postDetSubs, targetTitle, targetOrig, mediaType);
            const detEpConflict = (mediaType === "movie" && (hasMultiEpisodeMarker(detail.totalEp) || hasMultiEpisodeMarker(detail.airedEp)));
            if (detail.partialError || detail.hadSubError) {
              hadPostError = true;
            }
            if (detEv.reject || detOrigConflict || detEpConflict) {
              if (rejectedIds) rejectedIds.add(String(mId[1]));
              hadRejectedPost = true;
            } else if (!detail.partialError && detail.score) {
              return {
                title: detTitle,
                origTitle: detail.origTitle || "",
                score: detail.score,
                airedEp: detEv.exact ? detail.airedEp : null,
                totalEp: detEv.exact ? (detail.totalEp || totalEp) : null,
                isFinished: detEv.exact ? detail.isFinished : false,
                exactSeasonMatch: detEv.exact,
                scoreExactSeason: detEv.exact,
                confirmedEmpty: false
              };
            }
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
    2400,
    readPrio(),
    tag
  );
  const suggestList = suggestRaw.ok && Array.isArray(suggestRaw.data) ? suggestRaw.data : null;
  if (suggestList && suggestList.length > 0) {
    const validSuggests = [];
    const seenSuggestIds = new Set();
    const localRejectedIds = new Set(rejectedIds ? Array.from(rejectedIds, String) : []);
    let sawConfirmedReject = hadRejectedPost;
    let sawConfirmedEmpty = false;
    let hadSuggestDetailErr = false;
    for (const s of suggestList) {
      if (!s || !s.id) continue;
      const sid = String(s.id);
      const sugEvalTitle = [s.title, s.original_title, s.sub_title].filter(Boolean).join(" ");
      const ev = evalImdbCandidate(mediaType, seasonNum, sugEvalTitle, tmdbTitle, true);
      const sugOrigConflict = hasConflictingDoubanOrigTitle(s.title || "", s.original_title, s.sub_title, targetTitle, targetOrig, mediaType);
      const sugEpConflict = (mediaType === "movie" && hasMultiEpisodeMarker(s.episode));
      if (ev.reject || sugOrigConflict || sugEpConflict) {
        localRejectedIds.add(sid);
        if (rejectedIds) rejectedIds.add(sid);
        sawConfirmedReject = true;
      }
    }
    for (let i = 0; i < Math.min(suggestList.length, 3); i++) {
      const s = suggestList[i];
      if (!s || !s.id) continue;
      const sid = String(s.id);
      if (localRejectedIds.has(sid) || (rejectedIds && rejectedIds.has(sid))) {
        sawConfirmedReject = true;
        continue;
      }
      if (seenSuggestIds.has(sid)) continue;
      seenSuggestIds.add(sid);
      const sugEvalTitle = [s.title, s.original_title, s.sub_title].filter(Boolean).join(" ");
      const ev = evalImdbCandidate(mediaType, seasonNum, sugEvalTitle, tmdbTitle, true);
      validSuggests.push({ s, exact: ev.exact, origVerified: isTargetOrigVerified(s.original_title, s.sub_title) });
    }
    validSuggests.sort((a, b) => (a.exact === b.exact ? 0 : (a.exact ? -1 : 1)));
    for (let vi = 0; vi < Math.min(validSuggests.length, 2); vi++) {
      const entry = validSuggests[vi];
      const cand = entry.s;
      const cid = String(cand.id);
      if (localRejectedIds.has(cid) || (rejectedIds && rejectedIds.has(cid))) {
        sawConfirmedReject = true;
        continue;
      }
      const candNeedOrig = needOrigTitle || (hasDistinctTargetOrig && !entry.origVerified && (mediaType === "movie" || normalizeStrict(targetTitle).length <= 4));
      const candDetailOpts = candNeedOrig ? Object.assign({}, detailOpts, { needOrigTitle: true }) : detailOpts;
      const detail = await fetchDoubanDetailBySubjectId(cid, mediaType, candDetailOpts);
      if (!detail) {
        hadSuggestDetailErr = true;
        continue;
      }
      const candOrigs = [cand.original_title].concat(detail.origTitles || (detail.origTitle ? [detail.origTitle] : [])).filter(Boolean);
      const candSubs = [cand.sub_title].concat(detail.subTitles || (detail.subTitle ? [detail.subTitle] : [])).filter(Boolean);
      const finalEvalTitle = [detail.title, cand.title].concat(candOrigs, candSubs).filter(Boolean).join(" ");
      const finalEv = evalImdbCandidate(mediaType, seasonNum, finalEvalTitle, tmdbTitle, true);
      const detOrigConflict = hasConflictingDoubanOrigTitle(detail.title || cand.title, candOrigs, candSubs, targetTitle, targetOrig, mediaType);
      const detEpConflict = (mediaType === "movie" && (hasMultiEpisodeMarker(detail.totalEp) || hasMultiEpisodeMarker(detail.airedEp) || hasMultiEpisodeMarker(cand.episode)));
      if (detail.partialError || detail.hadSubError) {
        hadSuggestDetailErr = true;
      }
      if (finalEv.reject || detOrigConflict || detEpConflict) {
        localRejectedIds.add(cid);
        if (rejectedIds) rejectedIds.add(cid);
        sawConfirmedReject = true;
        continue;
      }
      if (detail.partialError) {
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
      const hasUsefulData = !!(detail.score || detail.airedEp || detail.totalEp || detail.isFinished);
      if (!hasUsefulData) {
        if (detail.confirmedEmpty) sawConfirmedEmpty = true;
        continue;
      }
      detail.exactSeasonMatch = finalEv.exact;
      detail.scoreExactSeason = !!(detail.score && finalEv.exact);
      return detail;
    }
    if ((sawConfirmedReject || sawConfirmedEmpty) && !hadPostError && !hadSuggestDetailErr) {
      return { score: null, airedEp: null, totalEp: null, isFinished: false, exactSeasonMatch: false, scoreExactSeason: false, confirmedEmpty: true };
    }
  } else if (suggestList && suggestList.length === 0 && !hadPostError) {
    return { score: null, airedEp: null, totalEp: null, isFinished: false, exactSeasonMatch: false, scoreExactSeason: false, confirmedEmpty: true };
  }
  return null;
}

function hasConflictingDoubanOrigTitle(candTitle, candOrig, candSub, targetTitle, targetOrig, mediaType) {
  if (!targetOrig || !normalizeStrict(targetOrig)) return false;
  const qOrigNorm = normalizeStrict(targetOrig);
  const qTitleNorm = normalizeStrict(targetTitle || "");
  const hasDistinctOrig = !!(qOrigNorm && qOrigNorm !== qTitleNorm);
  const origList = Array.isArray(candOrig) ? candOrig : [candOrig];
  for (const co of origList) {
    if (!co) continue;
    const oRaw = safeTrimString(co);
    const oNorm = normalizeStrict(oRaw);
    if (oNorm && !isOrigTitleCompatible(oNorm, qOrigNorm, oRaw, targetOrig, mediaType)) {
      return true;
    }
  }
  if (hasDistinctOrig) {
    const candTitleNorm = normalizeStrict(candTitle || "");
    const subList = Array.isArray(candSub) ? candSub : [candSub];
    for (const cs of subList) {
      if (!cs) continue;
      const sRaw = safeTrimString(cs);
      const sNorm = normalizeStrict(sRaw);
      if (
        sNorm &&
        sNorm !== candTitleNorm &&
        titleMatchStrength(sRaw, targetTitle || "", "") === 0 &&
        !isOrigTitleCompatible(sNorm, qOrigNorm, sRaw, targetOrig, mediaType)
      ) {
        return true;
      }
    }
  }
  return false;
}

function hasMultiEpisodeMarker(rawEpVal, extraText) {
  if (rawEpVal !== undefined && rawEpVal !== null && rawEpVal !== "") {
    const s = String(rawEpVal).trim();
    if (/^\d+$/.test(s)) {
      const n = parseInt(s, 10);
      if (!isNaN(n) && n > 1) return true;
    }
  }
  const txt = [rawEpVal, extraText].filter((x) => x !== undefined && x !== null && x !== "").join(" ");
  if (!txt) return false;
  const mUnit = txt.match(/(\d+)\s*[集期]/);
  if (mUnit && parseInt(mUnit[1], 10) > 1) return true;
  const ep = parseDoubanEpisodesText(txt);
  return !!((ep.totalEp && ep.totalEp > 1) || (ep.airedEp && ep.airedEp > 1));
}

// 多候选匹配：返回按「S2+ 当季优先 -> 标题贴合度 -> 年份接近度」排序的前 3 个候选词条
async function queryDoubanSuggestCandidates(queryText, title, origTitle, firstYear, latestYear, mediaType, seasonNum, priority, tag) {
  if (!queryText) return { ok: false, list: [] };
  const raw = await doubanRequestRaw(
    "GET",
    `https://movie.douban.com/j/subject_suggest?q=${encodeURIComponent(queryText)}`,
    null,
    EXPLORE_HEADERS,
    2400,
    priority,
    tag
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
  const qTitleCombined = [title, origTitle].filter(Boolean).join(" ");
  const qOrigNorm = origTitle ? normalizeStrict(origTitle) : "";
  const qTitleNorm = title ? normalizeStrict(title) : "";
  const hasDistinctOrig = !!(qOrigNorm && qOrigNorm !== qTitleNorm);

  const rejectedSet = new Set();
  for (const s of list) {
    if (!s || !s.id) continue;
    const preFull = [s.title, s.original_title, s.sub_title].filter(Boolean).join(" ");
    let seasonOrPartConflict = false;
    if (preFull) {
      if (mediaType === "tv") {
        const clsPre = classifyTitleSeason(preFull, knownSeason, qTitleCombined);
        seasonOrPartConflict = (clsPre === "non_regular" || clsPre === "wrong_season" || clsPre === "ambiguous");
      } else {
        seasonOrPartConflict = hasConflictingPartOrSequel(preFull, qTitleCombined);
      }
    }
    const epTypeConflict = (mediaType === "movie" && hasMultiEpisodeMarker(s.episode));
    if (
      hasConflictingDoubanOrigTitle(s.title || "", s.original_title, s.sub_title, title, origTitle, mediaType) ||
      seasonOrPartConflict ||
      epTypeConflict
    ) {
      rejectedSet.add(String(s.id));
    }
  }
  for (const s of list) {
    if (!s || !s.id || !s.title) continue;
    if (rejectedSet.has(String(s.id))) continue;
    let origVerified = false;
    if (hasDistinctOrig) {
      for (const cf of [s.original_title, s.sub_title]) {
        if (!cf) continue;
        const cfRaw = safeTrimString(cf);
        const cfNorm = normalizeStrict(cfRaw);
        if (cfNorm && isOrigTitleCompatible(cfNorm, qOrigNorm, cfRaw, origTitle, mediaType)) {
          origVerified = true;
          break;
        }
      }
    }
    const candTitle = [s.title, s.original_title, s.sub_title].filter(Boolean).join(" ");
    let seasonExact = true;
    if (mediaType === "tv") {
      const cls = classifyTitleSeason(candTitle, knownSeason, qTitleCombined);
      if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
      seasonExact = (cls === "exact");
    } else if (hasConflictingPartOrSequel(candTitle, qTitleCombined)) {
      continue;
    }
    const strMain = titleMatchStrength(s.title, title, origTitle);
    const strSub = s.sub_title ? titleMatchStrength(s.sub_title, title, origTitle) : 0;
    const strength = Math.max(strMain, strSub);
    if (strength <= 0) continue;

    const epCount = s.episode ? parseInt(String(s.episode), 10) : 0;
    if (mediaType === "movie" && hasMultiEpisodeMarker(s.episode)) continue;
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
      seasonExact: seasonExact,
      origVerified: origVerified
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
  return { ok: true, list: out, rejectedIds: Array.from(rejectedSet) };
}

// 单次 rexxar 搜索直接扫描所有匹配季（1 次请求就能从多季结果里直接挑出有豆瓣分的最新一季！）
async function queryDoubanRexxarSearch(queryText, title, origTitle, firstYear, latestYear, mediaType, seasonNum, priority, tag, rejectedIds) {
  if (!queryText) return { ok: false, result: null, rejectedIds: [] };
  const raw = await doubanRequestRaw(
    "GET",
    `https://m.douban.com/rexxar/api/v2/search/weixin?q=${encodeURIComponent(queryText)}`,
    null,
    WECHAT_HEADERS,
    2400,
    priority,
    tag
  );
  if (!raw.ok) return { ok: false, result: null, rejectedIds: [] };
  const wxData = raw.data;
  const items = (wxData && wxData.subjects && Array.isArray(wxData.subjects.items)) ? wxData.subjects.items : [];
  if (!items.length) return { ok: true, result: null, rejectedIds: [] };

  const fallbackYear = new Date().getUTCFullYear();
  const targetYear = parseInt(String(latestYear || firstYear || fallbackYear), 10) || fallbackYear;
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1)
    ? Math.floor(seasonNum)
    : null;
  const ratedHits = [];
  const localRejectedSet = new Set(rejectedIds instanceof Set ? Array.from(rejectedIds, String) : []);
  const nextRejectedSet = new Set();
  let unratedEpHit = null;
  const qTitleCombined = [title, origTitle].filter(Boolean).join(" ");
  const qOrigNorm = origTitle ? normalizeStrict(origTitle) : "";
  const qTitleNorm = title ? normalizeStrict(title) : "";
  const hasDistinctOrig = !!(qOrigNorm && qOrigNorm !== qTitleNorm);

  for (const entry of items) {
    const t = entry && entry.target;
    if (!t || !t.id) continue;
    const preFull = [t.title, t.original_title, t.sub_title].filter(Boolean).join(" ");
    let seasonOrPartConflict = false;
    if (preFull) {
      if (mediaType === "tv") {
        const clsPre = classifyTitleSeason(preFull, knownSeason, qTitleCombined);
        seasonOrPartConflict = (clsPre === "non_regular" || clsPre === "wrong_season" || clsPre === "ambiguous");
      } else {
        seasonOrPartConflict = hasConflictingPartOrSequel(preFull, qTitleCombined);
      }
    }
    const epTypeConflict = (mediaType === "movie" && hasMultiEpisodeMarker(t.episodes_count, [t.episodes_info, t.card_subtitle, t.abstract].filter(Boolean).join(" ")));
    if (
      hasConflictingDoubanOrigTitle(t.title || "", t.original_title, t.sub_title, title, origTitle, mediaType) ||
      seasonOrPartConflict ||
      epTypeConflict
    ) {
      const rid = String(t.id);
      localRejectedSet.add(rid);
      nextRejectedSet.add(rid);
    }
  }

  for (const entry of items) {
    const t = entry && entry.target;
    if (!t || !t.id) continue;
    if (localRejectedSet.has(String(t.id))) continue;
    if (t.type === "movie" && mediaType === "tv") continue;
    if (t.type === "tv" && mediaType === "movie") continue;

    const candFullTitle = [t.title, t.original_title, t.sub_title].filter(Boolean).join(" ");
    let seasonExact = true;
    if (mediaType === "tv") {
      const cls = classifyTitleSeason(candFullTitle, knownSeason, qTitleCombined);
      if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
      seasonExact = (cls === "exact");
    } else if (hasConflictingPartOrSequel(candFullTitle, qTitleCombined)) {
      continue;
    }

    const strength = titleMatchStrength(t.title, title, origTitle);
    if (strength <= 0) continue;
    if (!isYearCompatible(t.year, mediaType, firstYear, latestYear, strength)) continue;

    let sc = null;
    if (t.rating && typeof t.rating.value === "number" && isFinite(t.rating.value) && t.rating.value > 0 && t.rating.value <= 10) {
      if (isReliableDoubanCount(t.rating.count)) sc = Number(t.rating.value.toFixed(1));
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
      },
      rejectedIds: Array.from(nextRejectedSet)
    };
  }

  return { ok: true, result: unratedEpHit, rejectedIds: Array.from(nextRejectedSet) };
}

function nextPersistWriteSeq() {
  const base = Date.now() * 1000 + PERSIST_VM_SALT;
  const w = base > PERSIST_LAST_W ? base : (PERSIST_LAST_W + 1);
  PERSIST_LAST_W = w;
  return w;
}

function comparePersistVer(a, b) {
  if (!a && !b) return 0;
  if (!a) return -1;
  if (!b) return 1;
  const aw = (typeof a.w === "number" && isFinite(a.w)) ? a.w : 0;
  const bw = (typeof b.w === "number" && isFinite(b.w)) ? b.w : 0;
  if (aw !== bw) return aw > bw ? 1 : -1;
  const at = (typeof a.t === "number" && isFinite(a.t)) ? a.t : 0;
  const bt = (typeof b.t === "number" && isFinite(b.t)) ? b.t : 0;
  if (at !== bt) return at > bt ? 1 : -1;
  const as = (typeof a.s === "number" && isFinite(a.s)) ? a.s : 0;
  const bs = (typeof b.s === "number" && isFinite(b.s)) ? b.s : 0;
  if (as !== bs) return as > bs ? 1 : -1;
  return 0;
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

function storageRemoveWithTimeout(storageKey, timeoutMs = PERSIST_SET_TIMEOUT_MS) {
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.remove !== "function") {
    return Promise.resolve({ timedOut: false, ok: false, rawPromise: null });
  }
  let rawPromise = null;
  try {
    rawPromise = Promise.resolve().then(() => Widget.storage.remove(storageKey));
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

function parsePersistIndexBundle(raw, now) {
  let obj = null;
  try {
    if (typeof raw === "string" && raw.trim()) obj = JSON.parse(raw);
    else if (raw && typeof raw === "object" && !Array.isArray(raw)) obj = raw;
  } catch (e) {
    return { entries: {}, snapshots: {}, expiredMap: new Map() };
  }
  const rawEntries = (obj && obj.entries && typeof obj.entries === "object" && !Array.isArray(obj.entries)) ? obj.entries : {};
  const rawSnapshots = (obj && obj.snapshots && typeof obj.snapshots === "object" && !Array.isArray(obj.snapshots)) ? obj.snapshots : {};
  const entries = {};
  const snapshots = {};
  const expiredMap = new Map();
  const recordExpired = (k, wVal) => {
    const prevW = expiredMap.get(k) || 0;
    const nw = (typeof wVal === "number" && isFinite(wVal) && wVal > 0) ? wVal : 0;
    if (!expiredMap.has(k) || nw > prevW) expiredMap.set(k, nw);
  };
  for (const k of Object.keys(rawEntries)) {
    const ts = rawEntries[k];
    if (typeof ts === "number" && isFinite(ts) && ts > 0 && ts <= now + 60 * 1000 && (now - ts) < PERSIST_TTL_MS) {
      entries[k] = ts;
    } else {
      recordExpired(k, 0);
    }
  }
  for (const k of Object.keys(rawSnapshots)) {
    const rawSnap = rawSnapshots[k];
    const parsedSnap = parsePersistEntry(rawSnap, now);
    if (parsedSnap.valid && Object.prototype.hasOwnProperty.call(entries, k)) {
      snapshots[k] = parsedSnap.entry;
      entries[k] = Math.max(entries[k] || 0, parsedSnap.entry.t);
    } else if (!Object.prototype.hasOwnProperty.call(entries, k)) {
      let snapW = 0;
      if (rawSnap && typeof rawSnap === "object" && typeof rawSnap.w === "number" && isFinite(rawSnap.w)) {
        snapW = rawSnap.w;
      } else if (typeof rawSnap === "string" && rawSnap.trim()) {
        try {
          const tmpObj = JSON.parse(rawSnap);
          if (tmpObj && typeof tmpObj === "object" && typeof tmpObj.w === "number" && isFinite(tmpObj.w)) snapW = tmpObj.w;
        } catch (e) {}
      }
      recordExpired(k, snapW);
    }
  }
  return { entries, snapshots, expiredMap };
}

function sanitizePersistIndex(raw, now) {
  return parsePersistIndexBundle(raw, now).entries;
}

function recordPersistLastW(entry) {
  if (entry && typeof entry.w === "number" && isFinite(entry.w) && entry.w > PERSIST_LAST_W) {
    PERSIST_LAST_W = entry.w;
  }
}

async function readPersistIndexSnapshots() {
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.get !== "function") {
    return null;
  }
  if (Date.now() < PERSIST_READ_BACKOFF_UNTIL) {
    return null;
  }
  return dedupeFlight("persist_idx_read", async () => {
    const idxReq = storageGetWithTimeout(PERSIST_INDEX_KEY, PERSIST_READ_TIMEOUT_MS);
    if (idxReq.rawPromise) {
      idxReq.rawPromise.then((lateIdxVal) => {
        const bundle = parsePersistIndexBundle(lateIdxVal, Date.now());
        for (const k of Object.keys(bundle.snapshots)) {
          const snap = bundle.snapshots[k];
          if (!snap) continue;
          recordPersistLastW(snap);
          const evW = PERSIST_EVICTED_W.get(k) || 0;
          const latest = PERSIST_LATEST_BY_KEY.get(k);
          if ((evW === 0 || snap.w > evW) && (!latest || comparePersistVer(snap, latest) > 0)) {
            const cur = PERSIST_SCORE_MAP.get(k);
            if (!cur || comparePersistVer(snap, cur) > 0) {
              persistMemSet(k, snap);
            }
          }
        }
      }).catch(() => {});
    }
    const idxRes = await idxReq.promise;
    if (idxRes.timedOut) {
      PERSIST_READ_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
      return null;
    }
    if (!idxRes.ok) return null;
    const snaps = parsePersistIndexBundle(idxRes.value, Date.now()).snapshots;
    for (const k of Object.keys(snaps)) {
      recordPersistLastW(snaps[k]);
    }
    return snaps;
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
  const bakStorageKey = `${PERSIST_BAK_PREFIX}${persistKey}`;
  const bak2StorageKey = `${PERSIST_BAK2_PREFIX}${persistKey}`;
  const req = storageGetWithTimeout(storageKey, PERSIST_READ_TIMEOUT_MS);
  const bakReq = storageGetWithTimeout(bakStorageKey, PERSIST_READ_TIMEOUT_MS);
  const bak2Req = storageGetWithTimeout(bak2StorageKey, PERSIST_READ_TIMEOUT_MS);
  const attachLateRead = (rawP) => {
    if (!rawP) return;
    rawP.then((lateVal) => {
      const parsedLate = parsePersistEntry(lateVal, Date.now());
      if (parsedLate.valid) {
        const lateEntry = parsedLate.entry;
        recordPersistLastW(lateEntry);
        const evW = PERSIST_EVICTED_W.get(persistKey) || 0;
        const latest = PERSIST_LATEST_BY_KEY.get(persistKey);
        if ((evW === 0 || lateEntry.w > evW) && (!latest || comparePersistVer(lateEntry, latest) > 0)) {
          const cur = PERSIST_SCORE_MAP.get(persistKey);
          if (!cur || comparePersistVer(lateEntry, cur) > 0) {
            persistMemSet(persistKey, lateEntry);
          }
        }
      }
    }).catch(() => {});
  };
  attachLateRead(req.rawPromise);
  attachLateRead(bakReq.rawPromise);
  attachLateRead(bak2Req.rawPromise);
  const [res, bakRes, bak2Res, idxSnaps] = await Promise.all([
    req.promise,
    bakReq.promise,
    bak2Req.promise,
    readPersistIndexSnapshots()
  ]);
  if (res.timedOut) {
    PERSIST_READ_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
    if (bakRes.timedOut && bak2Res.timedOut && !idxSnaps) return null;
  }
  const resNow = Date.now();
  const parsedPrimary = res.ok ? parsePersistEntry(res.value, resNow) : { valid: false, entry: null };
  const parsedBak = bakRes.ok ? parsePersistEntry(bakRes.value, resNow) : { valid: false, entry: null };
  const parsedBak2 = bak2Res.ok ? parsePersistEntry(bak2Res.value, resNow) : { valid: false, entry: null };
  const idxSnapRaw = (idxSnaps && Object.prototype.hasOwnProperty.call(idxSnaps, persistKey)) ? idxSnaps[persistKey] : null;
  const idxSnap = (idxSnapRaw && safeRatingNum(idxSnapRaw.s) && (PERSIST_TTL_MS - (resNow - idxSnapRaw.t)) > 0)
    ? idxSnapRaw
    : null;
  let bestDisk = null;
  for (const cand of [
    parsedPrimary.valid ? parsedPrimary.entry : null,
    parsedBak.valid ? parsedBak.entry : null,
    parsedBak2.valid ? parsedBak2.entry : null,
    idxSnap
  ]) {
    if (cand && (!bestDisk || comparePersistVer(cand, bestDisk) > 0)) {
      bestDisk = cand;
    }
  }
  const cur = PERSIST_SCORE_MAP.get(persistKey);
  const curRem = (cur && safeRatingNum(cur.s)) ? (PERSIST_TTL_MS - (resNow - cur.t)) : 0;
  if (bestDisk) {
    recordPersistLastW(bestDisk);
    if (curRem > 0 && comparePersistVer(cur, bestDisk) >= 0) {
      return { s: cur.s, y: cur.y || "", t: cur.t, remainingTtl: curRem };
    }
    const remTtl = PERSIST_TTL_MS - (resNow - bestDisk.t);
    if (remTtl > 0) {
      persistMemSet(persistKey, bestDisk);
      return { s: bestDisk.s, y: bestDisk.y, t: bestDisk.t, remainingTtl: remTtl };
    }
  }
  return null;
}

function schedulePersistFlush() {
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.set !== "function") return;
  if (PERSIST_FLUSH_PROMISE) return;
  const decPersistInFlight = (k) => {
    const left = Math.max(0, (PERSIST_INFLIGHT_COUNT.get(k) || 1) - 1);
    if (left === 0) PERSIST_INFLIGHT_COUNT.delete(k);
    else PERSIST_INFLIGHT_COUNT.set(k, left);
    return left;
  };
  const cleanupPersistLatest = (k, left) => {
    if (left === 0 && !PERSIST_SCORE_MAP.has(k) && !PERSIST_PENDING_WRITES.has(k)) {
      PERSIST_LATEST_BY_KEY.delete(k);
    }
  };
  const queuePersistWrite = (k, entry) => {
    const queued = PERSIST_PENDING_WRITES.get(k);
    if (!queued || comparePersistVer(entry, queued) > 0) {
      PERSIST_PENDING_WRITES.set(k, entry);
    }
    PERSIST_DIRTY = true;
  };
  const adoptPersistBest = (k, best) => {
    const memCur = PERSIST_SCORE_MAP.get(k);
    if (!memCur || comparePersistVer(best, memCur) > 0) {
      persistMemSet(k, best);
    }
    const latestCur = PERSIST_LATEST_BY_KEY.get(k);
    if (!latestCur || comparePersistVer(best, latestCur) > 0) {
      mapSetBounded(PERSIST_LATEST_BY_KEY, k, best, PERSIST_MAX_ENTRIES * 2);
    }
    const comCur = PERSIST_COMMITTED_SNAPSHOTS.get(k);
    if (!comCur || comparePersistVer(best, comCur) > 0) {
      mapSetBounded(PERSIST_COMMITTED_SNAPSHOTS, k, best, PERSIST_MAX_ENTRIES * 2);
    }
    queuePersistWrite(k, best);
  };
  const attachLateSlotRepair = (k, entry, rawPromise) => {
    rawPromise.then(() => {
      const left = decPersistInFlight(k);
      const latest = PERSIST_LATEST_BY_KEY.get(k) || PERSIST_SCORE_MAP.get(k);
      const evW = PERSIST_EVICTED_W.get(k) || 0;
      const evictedFromMem = !PERSIST_SCORE_MAP.has(k);
      if ((evW >= entry.w || evictedFromMem) && (!latest || comparePersistVer(latest, entry) <= 0)) {
        const dropW = Math.max(evW, entry.w);
        mapSetBounded(PERSIST_EVICTED_W, k, dropW, PERSIST_MAX_ENTRIES * 2);
        const prevRemW = PERSIST_PENDING_REMOVES.get(k) || 0;
        if (dropW > prevRemW) PERSIST_PENDING_REMOVES.set(k, dropW);
        PERSIST_DIRTY = true;
        schedulePersistFlush();
      } else if (latest && comparePersistVer(latest, entry) > 0) {
        queuePersistWrite(k, latest);
        schedulePersistFlush();
      } else {
        const idxCur = PERSIST_INDEX_PENDING.get(k);
        if (!idxCur || comparePersistVer(entry, idxCur) > 0) {
          PERSIST_INDEX_PENDING.set(k, entry);
        }
        PERSIST_DIRTY = true;
        schedulePersistFlush();
      }
      cleanupPersistLatest(k, left);
    }, () => {
      cleanupPersistLatest(k, decPersistInFlight(k));
    });
  };
  PERSIST_FLUSH_PROMISE = (async () => {
    while (PERSIST_DIRTY || PERSIST_PENDING_WRITES.size > 0 || PERSIST_INDEX_PENDING.size > 0 || PERSIST_PENDING_REMOVES.size > 0 || PERSIST_INDEX_REPAIR_NEEDED) {
      PERSIST_DIRTY = false;
      const batch = new Map(PERSIST_PENDING_WRITES);
      PERSIST_PENDING_WRITES.clear();
      const idxSeedBatch = new Map(PERSIST_INDEX_PENDING);
      PERSIST_INDEX_PENDING.clear();
      const pendingRemBatch = new Map(PERSIST_PENDING_REMOVES);
      PERSIST_PENDING_REMOVES.clear();
      const needIdxRepair = PERSIST_INDEX_REPAIR_NEEDED;
      PERSIST_INDEX_REPAIR_NEEDED = false;
      try {
        for (const [rk, evW] of pendingRemBatch.entries()) {
          const curLatest = PERSIST_LATEST_BY_KEY.get(rk) || PERSIST_SCORE_MAP.get(rk);
          if (curLatest && curLatest.w > evW) continue;
          if (typeof Widget.storage.remove === "function") {
            const cleanupKey = `${PERSIST_ITEM_PREFIX}${rk}`;
            const cleanupBakKey = `${PERSIST_BAK_PREFIX}${rk}`;
            const cleanupBak2Key = `${PERSIST_BAK2_PREFIX}${rk}`;
            const [cleanupRes, cleanupBakRes, cleanupBak2Res] = await Promise.all([
              storageRemoveWithTimeout(cleanupKey, PERSIST_SET_TIMEOUT_MS),
              storageRemoveWithTimeout(cleanupBakKey, PERSIST_SET_TIMEOUT_MS),
              storageRemoveWithTimeout(cleanupBak2Key, PERSIST_SET_TIMEOUT_MS)
            ]);
            const afterLatest = PERSIST_LATEST_BY_KEY.get(rk) || PERSIST_SCORE_MAP.get(rk);
            if (afterLatest && afterLatest.w > evW) {
              queuePersistWrite(rk, afterLatest);
            } else {
              for (const rRes of [cleanupRes, cleanupBakRes, cleanupBak2Res]) {
                if (rRes.timedOut && rRes.rawPromise) {
                  rRes.rawPromise.then(() => {
                    const lateLatest = PERSIST_LATEST_BY_KEY.get(rk) || PERSIST_SCORE_MAP.get(rk);
                    if (lateLatest && lateLatest.w > evW) {
                      queuePersistWrite(rk, lateLatest);
                      schedulePersistFlush();
                    }
                  }, () => {});
                }
              }
            }
          }
        }

        const writtenEntries = {};
        for (const [k, entry] of idxSeedBatch.entries()) {
          if (entry && safeRatingNum(entry.s)) writtenEntries[k] = entry;
        }
        for (const [k, entry] of batch.entries()) {
          const storageKey = `${PERSIST_ITEM_PREFIX}${k}`;
          const prevInFlight = PERSIST_INFLIGHT_COUNT.get(k) || 0;
          PERSIST_INFLIGHT_COUNT.set(k, prevInFlight + 1);
          const payloadStr = JSON.stringify(entry);
          const setRes = await storageSetWithTimeout(
            storageKey,
            payloadStr,
            PERSIST_SET_TIMEOUT_MS
          );
          if (setRes.ok) {
            const bakSetRes = await storageSetWithTimeout(`${PERSIST_BAK_PREFIX}${k}`, payloadStr, PERSIST_SET_TIMEOUT_MS);
            if (bakSetRes.timedOut && bakSetRes.rawPromise) {
              attachLateSlotRepair(k, entry, bakSetRes.rawPromise);
            } else {
              const bak2SetRes = await storageSetWithTimeout(`${PERSIST_BAK2_PREFIX}${k}`, payloadStr, PERSIST_SET_TIMEOUT_MS);
              if (bak2SetRes.timedOut && bak2SetRes.rawPromise) {
                attachLateSlotRepair(k, entry, bak2SetRes.rawPromise);
              } else {
                cleanupPersistLatest(k, decPersistInFlight(k));
                const curWritten = writtenEntries[k];
                if (!curWritten || comparePersistVer(entry, curWritten) > 0) {
                  writtenEntries[k] = entry;
                }
                const curCommitted = PERSIST_COMMITTED_SNAPSHOTS.get(k);
                if (!curCommitted || comparePersistVer(entry, curCommitted) > 0) {
                  mapSetBounded(PERSIST_COMMITTED_SNAPSHOTS, k, entry, PERSIST_MAX_ENTRIES * 2);
                }
              }
            }
          } else if (setRes.timedOut && setRes.rawPromise) {
            attachLateSlotRepair(k, entry, setRes.rawPromise);
          } else {
            cleanupPersistLatest(k, decPersistInFlight(k));
          }
        }
        const writtenKeys = Object.keys(writtenEntries);
        if (writtenKeys.length === 0 && !needIdxRepair) continue;

        const repairKeySet = new Set(idxSeedBatch.keys());
        if (needIdxRepair) {
          for (const ck of PERSIST_COMMITTED_SNAPSHOTS.keys()) {
            if (repairKeySet.size >= 24) break;
            repairKeySet.add(ck);
          }
        }

        let indexEntries = {};
        let indexSnapshots = {};
        let expiredFromIndex = new Map();
        let idxReadOk = false;
        let idxTimedOut = false;
        let idxReq = null;
        const repairSlotMap = new Map();
        const canReadDisk = (typeof Widget.storage.get === "function" && Date.now() >= PERSIST_READ_BACKOFF_UNTIL);

        if (canReadDisk) {
          idxReq = storageGetWithTimeout(PERSIST_INDEX_KEY, PERSIST_READ_TIMEOUT_MS);

          const repairReadProm = (repairKeySet.size > 0)
            ? mapWithConcurrency(Array.from(repairKeySet), 6, async (rk) => {
                const pReq = storageGetWithTimeout(`${PERSIST_ITEM_PREFIX}${rk}`, PERSIST_READ_TIMEOUT_MS);
                const bReq = storageGetWithTimeout(`${PERSIST_BAK_PREFIX}${rk}`, PERSIST_READ_TIMEOUT_MS);
                const b2Req = storageGetWithTimeout(`${PERSIST_BAK2_PREFIX}${rk}`, PERSIST_READ_TIMEOUT_MS);
                const [pRes, bRes, b2Res] = await Promise.all([pReq.promise, bReq.promise, b2Req.promise]);
                const slotNow = Date.now();
                const parsedP = pRes.ok ? parsePersistEntry(pRes.value, slotNow) : { valid: false, entry: null };
                const parsedB = bRes.ok ? parsePersistEntry(bRes.value, slotNow) : { valid: false, entry: null };
                const parsedB2 = b2Res.ok ? parsePersistEntry(b2Res.value, slotNow) : { valid: false, entry: null };
                repairSlotMap.set(rk, {
                  pReq,
                  bReq,
                  b2Req,
                  pRes,
                  bRes,
                  b2Res,
                  pEntry: parsedP.valid ? parsedP.entry : null,
                  bEntry: parsedB.valid ? parsedB.entry : null,
                  b2Entry: parsedB2.valid ? parsedB2.entry : null
                });
              })
            : Promise.resolve();

          const [idxRes] = await Promise.all([idxReq.promise, repairReadProm]);
          if (idxRes.timedOut) {
            idxTimedOut = true;
            PERSIST_READ_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
          } else if (idxRes.ok) {
            const bundle = parsePersistIndexBundle(idxRes.value, Date.now());
            indexEntries = bundle.entries;
            indexSnapshots = bundle.snapshots;
            expiredFromIndex = bundle.expiredMap || new Map();
            idxReadOk = true;
          }
        }

        const deferredRepairKeys = new Set();
        const deferredStates = new Map();
        for (const [rk, info] of repairSlotMap.entries()) {
          const evW = PERSIST_EVICTED_W.get(rk) || 0;
          const idxEntry = idxReadOk ? (indexSnapshots[rk] || null) : null;
          let bestSlot = null;
          for (const cand of [info.pEntry, info.bEntry, info.b2Entry, idxEntry]) {
            if (cand && (!bestSlot || comparePersistVer(cand, bestSlot) > 0)) {
              bestSlot = cand;
            }
          }
          if (bestSlot) recordPersistLastW(bestSlot);

          const timedOutSlotReqs = [];
          if (info.pRes.timedOut && info.pReq && info.pReq.rawPromise) timedOutSlotReqs.push(info.pReq.rawPromise);
          if (info.bRes.timedOut && info.bReq && info.bReq.rawPromise) timedOutSlotReqs.push(info.bReq.rawPromise);
          if (info.b2Res.timedOut && info.b2Req && info.b2Req.rawPromise) timedOutSlotReqs.push(info.b2Req.rawPromise);
          const hasTimedOutRead = !!(info.pRes.timedOut || info.bRes.timedOut || info.b2Res.timedOut || idxTimedOut);

          if (hasTimedOutRead) {
            deferredRepairKeys.add(rk);
            const memCur = PERSIST_SCORE_MAP.get(rk);
            const comCur = PERSIST_COMMITTED_SNAPSHOTS.get(rk);
            let curLocal = writtenEntries[rk] || null;
            for (const lc of [memCur, comCur]) {
              if (lc && (!curLocal || comparePersistVer(lc, curLocal) > 0)) curLocal = lc;
            }
            let stateBest = curLocal;
            if (bestSlot && (evW === 0 || bestSlot.w > evW)) {
              if (!stateBest || comparePersistVer(bestSlot, stateBest) > 0) {
                stateBest = bestSlot;
              }
              if (!memCur || comparePersistVer(bestSlot, memCur) > 0) {
                persistMemSet(rk, bestSlot);
              }
            }
            const totalWaiters = timedOutSlotReqs.length + (idxTimedOut && idxReq && idxReq.rawPromise ? 1 : 0);
            if (totalWaiters > 0) {
              const st = {
                remaining: totalWaiters,
                best: stateBest,
                wasIdxSeed: idxSeedBatch.has(rk),
                sawUpgrade: !!(bestSlot && curLocal && comparePersistVer(bestSlot, curLocal) > 0 && (evW === 0 || bestSlot.w > evW)),
                hasDiskMismatch: !!(
                  stateBest && (
                    (info.pRes.ok && (!info.pEntry || comparePersistVer(stateBest, info.pEntry) > 0)) ||
                    (info.bRes.ok && (!info.bEntry || comparePersistVer(stateBest, info.bEntry) > 0)) ||
                    (info.b2Res.ok && (!info.b2Entry || comparePersistVer(stateBest, info.b2Entry) > 0)) ||
                    (idxReadOk && (!idxEntry || comparePersistVer(stateBest, idxEntry) > 0))
                  )
                ),
                finishLateWaiter: null
              };
              const finishLateWaiter = (candidateEntry, didResolveOk) => {
                if (didResolveOk) {
                  PERSIST_READ_BACKOFF_UNTIL = 0;
                }
                const latestEvW = PERSIST_EVICTED_W.get(rk) || 0;
                const latestMem = PERSIST_LATEST_BY_KEY.get(rk) || PERSIST_SCORE_MAP.get(rk);
                if (latestMem && (latestEvW === 0 || latestMem.w > latestEvW) && (!st.best || comparePersistVer(latestMem, st.best) > 0)) {
                  st.best = latestMem;
                }
                if (candidateEntry && (latestEvW === 0 || candidateEntry.w > latestEvW)) {
                  recordPersistLastW(candidateEntry);
                  if (!st.best || comparePersistVer(candidateEntry, st.best) > 0) {
                    st.best = candidateEntry;
                    st.sawUpgrade = true;
                  } else if (comparePersistVer(st.best, candidateEntry) > 0) {
                    st.hasDiskMismatch = true;
                  }
                } else if (didResolveOk && st.best) {
                  st.hasDiskMismatch = true;
                }
                st.remaining = Math.max(0, st.remaining - 1);
                if (st.remaining === 0 && st.best && (latestEvW === 0 || st.best.w > latestEvW)) {
                  if (st.sawUpgrade) {
                    adoptPersistBest(rk, st.best);
                    schedulePersistFlush();
                  } else if (st.wasIdxSeed || st.hasDiskMismatch) {
                    const idxCur = PERSIST_INDEX_PENDING.get(rk);
                    if (!idxCur || comparePersistVer(st.best, idxCur) > 0) {
                      PERSIST_INDEX_PENDING.set(rk, st.best);
                    }
                    PERSIST_DIRTY = true;
                    schedulePersistFlush();
                  }
                }
              };
              st.finishLateWaiter = finishLateWaiter;
              deferredStates.set(rk, st);
              for (const rawP of timedOutSlotReqs) {
                rawP.then((lateVal) => {
                  const parsedLate = parsePersistEntry(lateVal, Date.now());
                  finishLateWaiter(parsedLate.valid ? parsedLate.entry : null, true);
                }, () => finishLateWaiter(null, false));
              }
            }
            continue;
          }

          if (!bestSlot) continue;
          if (evW > 0 && bestSlot.w <= evW) continue;
          if (idxReadOk && (!idxEntry || comparePersistVer(bestSlot, idxEntry) > 0)) {
            indexEntries[rk] = Math.max(indexEntries[rk] || 0, bestSlot.t);
            indexSnapshots[rk] = bestSlot;
          }
          const slotNeedsHeal =
            (info.pRes.ok && (!info.pEntry || comparePersistVer(bestSlot, info.pEntry) > 0)) ||
            (info.bRes.ok && (!info.bEntry || comparePersistVer(bestSlot, info.bEntry) > 0)) ||
            (info.b2Res.ok && (!info.b2Entry || comparePersistVer(bestSlot, info.b2Entry) > 0));
          if (slotNeedsHeal) {
            adoptPersistBest(rk, bestSlot);
          }
        }

        if (idxTimedOut && idxReq && idxReq.rawPromise) {
          const snapshotWritten = Object.assign({}, writtenEntries);
          const snapshotIdxSeedKeys = new Set(idxSeedBatch.keys());
          const snapshotNeedRepair = needIdxRepair;
          const snapshotDeferred = Array.from(deferredStates.entries());
          idxReq.rawPromise.then((lateIdxVal) => {
            PERSIST_READ_BACKOFF_UNTIL = 0;
            const bundle = parsePersistIndexBundle(lateIdxVal, Date.now());
            for (const sk of Object.keys(bundle.snapshots)) {
              recordPersistLastW(bundle.snapshots[sk]);
            }
            const handledKeys = new Set();
            for (const [rk, st] of snapshotDeferred) {
              handledKeys.add(rk);
              if (st && typeof st.finishLateWaiter === "function") {
                st.finishLateWaiter(bundle.snapshots[rk] || null, true);
              }
            }
            let needTrigger = false;
            for (const wk of Object.keys(snapshotWritten)) {
              if (handledKeys.has(wk)) continue;
              const wEntry = snapshotWritten[wk];
              const localBest = PERSIST_SCORE_MAP.get(wk) || wEntry;
              const snap = bundle.snapshots[wk];
              const evW = PERSIST_EVICTED_W.get(wk) || 0;
              if (snap && (evW === 0 || snap.w > evW) && comparePersistVer(snap, localBest) > 0) {
                adoptPersistBest(wk, snap);
                needTrigger = true;
              } else if (snapshotIdxSeedKeys.has(wk) && (evW === 0 || localBest.w > evW)) {
                const idxCur = PERSIST_INDEX_PENDING.get(wk);
                if (!idxCur || comparePersistVer(localBest, idxCur) > 0) {
                  PERSIST_INDEX_PENDING.set(wk, localBest);
                }
                PERSIST_DIRTY = true;
                needTrigger = true;
              }
            }
            if (snapshotNeedRepair) {
              PERSIST_INDEX_REPAIR_NEEDED = true;
              needTrigger = true;
            }
            if (needTrigger) {
              schedulePersistFlush();
            }
          }, () => {
            for (const [, st] of snapshotDeferred) {
              if (st && typeof st.finishLateWaiter === "function") {
                st.finishLateWaiter(null, false);
              }
            }
          });
        }

        if (idxReadOk) {
          const activeWrittenCount = writtenKeys.filter((k) => !deferredRepairKeys.has(k)).length;
          if (activeWrittenCount === 0 && !needIdxRepair) continue;

          for (const k of writtenKeys) {
            if (deferredRepairKeys.has(k)) continue;
            const wEntry = writtenEntries[k];
            const diskSnap = indexSnapshots[k];
            recordPersistLastW(diskSnap);
            if (diskSnap && comparePersistVer(diskSnap, wEntry) > 0) {
              indexEntries[k] = Math.max(indexEntries[k] || 0, diskSnap.t);
              adoptPersistBest(k, diskSnap);
            } else {
              indexEntries[k] = Math.max(indexEntries[k] || 0, wEntry.t);
              indexSnapshots[k] = wEntry;
              if (idxSeedBatch.has(k)) {
                const comCur = PERSIST_COMMITTED_SNAPSHOTS.get(k);
                if (!comCur || comparePersistVer(wEntry, comCur) > 0) {
                  mapSetBounded(PERSIST_COMMITTED_SNAPSHOTS, k, wEntry, PERSIST_MAX_ENTRIES * 2);
                }
              }
            }
          }
          const idxNow = Date.now();
          for (const [ck, cv] of PERSIST_COMMITTED_SNAPSHOTS.entries()) {
            if (deferredRepairKeys.has(ck)) continue;
            if (!cv || !safeRatingNum(cv.s) || (idxNow - cv.t) >= PERSIST_TTL_MS) {
              PERSIST_COMMITTED_SNAPSHOTS.delete(ck);
              if (!Object.prototype.hasOwnProperty.call(indexEntries, ck)) {
                const prevEw = expiredFromIndex.get(ck) || 0;
                const cw = (cv && typeof cv.w === "number" && isFinite(cv.w)) ? cv.w : 0;
                if (!expiredFromIndex.has(ck) || cw > prevEw) expiredFromIndex.set(ck, cw);
              }
              continue;
            }
            const evW = PERSIST_EVICTED_W.get(ck) || 0;
            if (evW > 0 && cv.w <= evW) continue;
            const diskSnap = indexSnapshots[ck];
            if (!diskSnap || comparePersistVer(cv, diskSnap) > 0) {
              indexEntries[ck] = Math.max(indexEntries[ck] || 0, cv.t);
              indexSnapshots[ck] = cv;
            }
          }
          for (const [mk, mv] of PERSIST_SCORE_MAP.entries()) {
            if (deferredRepairKeys.has(mk)) continue;
            if (mv && safeRatingNum(mv.s) && Object.prototype.hasOwnProperty.call(indexEntries, mk)) {
              const diskSnap = indexSnapshots[mk];
              if (!diskSnap || comparePersistVer(mv, diskSnap) > 0) {
                indexEntries[mk] = Math.max(indexEntries[mk] || 0, mv.t);
                indexSnapshots[mk] = mv;
              }
            }
          }
          const failedCleanupKeys = new Set();
          const expiredToClean = [];
          for (const [ek, expW] of expiredFromIndex.entries()) {
            if (
              Object.prototype.hasOwnProperty.call(indexEntries, ek) ||
              PERSIST_PENDING_WRITES.has(ek) ||
              deferredRepairKeys.has(ek)
            ) {
              continue;
            }
            const curMem = PERSIST_LATEST_BY_KEY.get(ek) || PERSIST_SCORE_MAP.get(ek);
            if (curMem && safeRatingNum(curMem.s) && (idxNow - curMem.t) < PERSIST_TTL_MS && curMem.w > expW) {
              const evW = PERSIST_EVICTED_W.get(ek) || 0;
              if ((evW === 0 || curMem.w > evW) && !(PERSIST_INFLIGHT_COUNT.get(ek) > 0)) {
                recordPersistLastW(curMem);
                persistMemSet(ek, curMem);
                mapSetBounded(PERSIST_COMMITTED_SNAPSHOTS, ek, curMem, PERSIST_MAX_ENTRIES * 2);
                indexEntries[ek] = Math.max(indexEntries[ek] || 0, curMem.t);
                const curIdxSnap = indexSnapshots[ek];
                if (!curIdxSnap || comparePersistVer(curMem, curIdxSnap) > 0) {
                  indexSnapshots[ek] = curMem;
                }
              }
              continue;
            }
            expiredToClean.push({ ek, expW });
          }
          if (expiredToClean.length > 0) {
            await mapWithConcurrency(expiredToClean, 8, async ({ ek, expW }) => {
              if (!canReadDisk) {
                failedCleanupKeys.add(ek);
                return;
              }
              const [pRes, bRes, b2Res] = await Promise.all([
                storageGetWithTimeout(`${PERSIST_ITEM_PREFIX}${ek}`, PERSIST_READ_TIMEOUT_MS).promise,
                storageGetWithTimeout(`${PERSIST_BAK_PREFIX}${ek}`, PERSIST_READ_TIMEOUT_MS).promise,
                storageGetWithTimeout(`${PERSIST_BAK2_PREFIX}${ek}`, PERSIST_READ_TIMEOUT_MS).promise
              ]);
              if (!pRes.ok || !bRes.ok || !b2Res.ok) {
                failedCleanupKeys.add(ek);
                return;
              }
              const slotNow = Date.now();
              let bestFresh = null;
              for (const rawSlot of [pRes.value, bRes.value, b2Res.value]) {
                const parsedSlot = parsePersistEntry(rawSlot, slotNow);
                if (parsedSlot.valid && (!bestFresh || comparePersistVer(parsedSlot.entry, bestFresh) > 0)) {
                  bestFresh = parsedSlot.entry;
                }
              }
              const latestRace = PERSIST_LATEST_BY_KEY.get(ek) || PERSIST_SCORE_MAP.get(ek);
              if (latestRace && safeRatingNum(latestRace.s) && (slotNow - latestRace.t) < PERSIST_TTL_MS && (!bestFresh || comparePersistVer(latestRace, bestFresh) > 0)) {
                bestFresh = latestRace;
              }
              if (bestFresh) {
                recordPersistLastW(bestFresh);
                persistMemSet(ek, bestFresh);
                mapSetBounded(PERSIST_COMMITTED_SNAPSHOTS, ek, bestFresh, PERSIST_MAX_ENTRIES * 2);
                indexEntries[ek] = Math.max(indexEntries[ek] || 0, bestFresh.t);
                const curIdxSnap = indexSnapshots[ek];
                if (!curIdxSnap || comparePersistVer(bestFresh, curIdxSnap) > 0) {
                  indexSnapshots[ek] = bestFresh;
                }
                return;
              }
              const evictedW = Math.max(expW || 0, nextPersistWriteSeq());
              mapSetBounded(PERSIST_EVICTED_W, ek, evictedW, PERSIST_MAX_ENTRIES);
              PERSIST_SCORE_MAP.delete(ek);
              PERSIST_COMMITTED_SNAPSHOTS.delete(ek);
              if (!(PERSIST_INFLIGHT_COUNT.get(ek) > 0)) PERSIST_LATEST_BY_KEY.delete(ek);
              if (typeof Widget.storage.remove === "function") {
                const [remRes, remBakRes, remBak2Res] = await Promise.all([
                  storageRemoveWithTimeout(`${PERSIST_ITEM_PREFIX}${ek}`, PERSIST_SET_TIMEOUT_MS),
                  storageRemoveWithTimeout(`${PERSIST_BAK_PREFIX}${ek}`, PERSIST_SET_TIMEOUT_MS),
                  storageRemoveWithTimeout(`${PERSIST_BAK2_PREFIX}${ek}`, PERSIST_SET_TIMEOUT_MS)
                ]);
                if (!remRes.ok || !remBakRes.ok || !remBak2Res.ok) {
                  failedCleanupKeys.add(ek);
                }
                const latestImmediate = PERSIST_LATEST_BY_KEY.get(ek) || PERSIST_SCORE_MAP.get(ek);
                if (latestImmediate && latestImmediate.w > evictedW) {
                  queuePersistWrite(ek, latestImmediate);
                }
                for (const rRes of [remRes, remBakRes, remBak2Res]) {
                  if (rRes.timedOut && rRes.rawPromise) {
                    rRes.rawPromise.then(() => {
                      const latestAfter = PERSIST_LATEST_BY_KEY.get(ek) || PERSIST_SCORE_MAP.get(ek);
                      if (latestAfter && latestAfter.w > evictedW) {
                        queuePersistWrite(ek, latestAfter);
                        schedulePersistFlush();
                      }
                    }, () => {});
                  }
                }
              }
            });
          }

          const sortedKeys = Object.keys(indexEntries).sort((a, b) => indexEntries[a] - indexEntries[b]);
          const overflowCount = Math.max(0, sortedKeys.length - PERSIST_MAX_ENTRIES);
          const evicted = sortedKeys.slice(0, overflowCount);
          for (const ek of evicted) {
            if (PERSIST_PENDING_WRITES.has(ek) || deferredRepairKeys.has(ek)) continue;
            const curMem = PERSIST_LATEST_BY_KEY.get(ek) || PERSIST_SCORE_MAP.get(ek);
            const idxRef = indexSnapshots[ek] || { t: indexEntries[ek] || 0, w: 0 };
            if (curMem && comparePersistVer(curMem, idxRef) > 0) continue;

            const evictedW = Math.max(idxRef.w || 0, nextPersistWriteSeq());
            mapSetBounded(PERSIST_EVICTED_W, ek, evictedW, PERSIST_MAX_ENTRIES);
            delete indexEntries[ek];
            delete indexSnapshots[ek];
            PERSIST_SCORE_MAP.delete(ek);
            PERSIST_COMMITTED_SNAPSHOTS.delete(ek);
            if (!(PERSIST_INFLIGHT_COUNT.get(ek) > 0)) PERSIST_LATEST_BY_KEY.delete(ek);
            if (typeof Widget.storage.remove === "function") {
              const [remRes, remBakRes, remBak2Res] = await Promise.all([
                storageRemoveWithTimeout(`${PERSIST_ITEM_PREFIX}${ek}`, PERSIST_SET_TIMEOUT_MS),
                storageRemoveWithTimeout(`${PERSIST_BAK_PREFIX}${ek}`, PERSIST_SET_TIMEOUT_MS),
                storageRemoveWithTimeout(`${PERSIST_BAK2_PREFIX}${ek}`, PERSIST_SET_TIMEOUT_MS)
              ]);
              if (!remRes.ok || !remBakRes.ok || !remBak2Res.ok) {
                failedCleanupKeys.add(ek);
              }
              const latestImmediate = PERSIST_LATEST_BY_KEY.get(ek) || PERSIST_SCORE_MAP.get(ek);
              if (latestImmediate && latestImmediate.w > evictedW) {
                queuePersistWrite(ek, latestImmediate);
              }
              for (const rRes of [remRes, remBakRes, remBak2Res]) {
                if (rRes.timedOut && rRes.rawPromise) {
                  rRes.rawPromise.then(() => {
                    const latestAfter = PERSIST_LATEST_BY_KEY.get(ek) || PERSIST_SCORE_MAP.get(ek);
                    if (latestAfter && latestAfter.w > evictedW) {
                      queuePersistWrite(ek, latestAfter);
                      schedulePersistFlush();
                    }
                  }, () => {});
                }
              }
            }
          }
          for (const fk of failedCleanupKeys) {
            if (!Object.prototype.hasOwnProperty.call(indexEntries, fk)) {
              indexEntries[fk] = 1;
            }
          }
          const idxSetRes = await storageSetWithTimeout(
            PERSIST_INDEX_KEY,
            JSON.stringify({ v: 2, entries: indexEntries, snapshots: indexSnapshots }),
            PERSIST_SET_TIMEOUT_MS
          );
          if (idxSetRes.timedOut && idxSetRes.rawPromise) {
            idxSetRes.rawPromise.then(() => {
              PERSIST_INDEX_REPAIR_NEEDED = true;
              schedulePersistFlush();
            }, () => {});
          }
        }
      } catch (e) {}
    }
  })().finally(() => {
    PERSIST_FLUSH_PROMISE = null;
    if (PERSIST_DIRTY || PERSIST_PENDING_WRITES.size > 0 || PERSIST_INDEX_PENDING.size > 0 || PERSIST_PENDING_REMOVES.size > 0 || PERSIST_INDEX_REPAIR_NEEDED) {
      schedulePersistFlush();
    }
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
    w: nextPersistWriteSeq()
  };
  persistMemSet(persistKey, entry);
  PERSIST_LATEST_BY_KEY.set(persistKey, entry);
  if (PERSIST_LATEST_BY_KEY.size > PERSIST_MAX_ENTRIES * 2) {
    for (const lk of Array.from(PERSIST_LATEST_BY_KEY.keys())) {
      if (PERSIST_LATEST_BY_KEY.size <= PERSIST_MAX_ENTRIES) break;
      if (lk !== persistKey && !PERSIST_SCORE_MAP.has(lk) && !(PERSIST_INFLIGHT_COUNT.get(lk) > 0) && !PERSIST_PENDING_WRITES.has(lk)) {
        PERSIST_LATEST_BY_KEY.delete(lk);
      }
    }
  }
  const evW = PERSIST_EVICTED_W.get(persistKey) || 0;
  if (evW > 0 && entry.w > evW) {
    PERSIST_EVICTED_W.delete(persistKey);
  }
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

  const innerKey = `dbp:${cacheKey}`;
  const readInnerPrio = () => readFlightPriority(innerKey, 130);
  registerFlightCaller(innerKey, ctx && ctx.priority, DOUBAN_GATE, ctx && ctx.childFlights);
  return dedupeFlight(innerKey, async () => {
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
    const rejectedSubjectIds = new Set();
    const tmdbTitleRef = title || origTitle || "";
    const tmdbTitleCombined = [title, origTitle].filter(Boolean).join(" ");
    const needOrigTitle = (mediaType === "movie")
      ? (extractTitlePartNums(tmdbTitleCombined).length > 0 || extractTitleSeasonNums(tmdbTitleCombined).length > 0)
      : (extractTitlePartNums(tmdbTitleCombined).length > 0);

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
      const imdbRes = await fetchDoubanByImdbDirect(imdbId, mediaType, knownSeason, tmdbTitleCombined, {
        needEp,
        needOrigTitle,
        targetTitle: title,
        targetOrig: origTitle,
        rejectedIds: rejectedSubjectIds,
        priority: readInnerPrio,
        tag: innerKey
      });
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
      const wx = await queryDoubanRexxarSearch(primaryQ, title, origTitle, firstYear, latestYear, mediaType, knownSeason, readInnerPrio(), innerKey, rejectedSubjectIds);
      if (wx && Array.isArray(wx.rejectedIds)) {
        for (const rId of wx.rejectedIds) rejectedSubjectIds.add(String(rId));
      }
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
        const found = await queryDoubanSuggestCandidates(queryVariants[qi], title, origTitle, firstYear, latestYear, mediaType, knownSeason, readInnerPrio(), innerKey);
        if (found.ok) hadSuggestOk = true;
        else hadSuggestFail = true;
        if (found && Array.isArray(found.rejectedIds)) {
          for (const rId of found.rejectedIds) rejectedSubjectIds.add(String(rId));
        }

        const cands = found.list || [];
        for (const cand of cands) {
          if (totalDetailChecks >= MAX_CH3_DETAILS) break;
          if (!cand || !cand.id || seenCandIds.has(cand.id) || rejectedSubjectIds.has(String(cand.id))) continue;
          if (isSeasonUpgradeCh3 && cand.seasonExact === false) continue;
          seenCandIds.add(cand.id);
          totalDetailChecks++;

          const hasDistinctOrig = !!(origTitle && normalizeStrict(origTitle) && normalizeStrict(origTitle) !== normalizeStrict(title || ""));
          const checkDetOrig = needOrigTitle || (hasDistinctOrig && !cand.origVerified && (mediaType === "movie" || normalizeStrict(title || "").length <= 4));
          const det = await fetchDoubanDetailBySubjectId(cand.id, mediaType, { needEp, needOrigTitle: checkDetOrig, preserveEvidence: true, priority: readInnerPrio, tag: innerKey });
          if (!det) {
            hadDetailFailure = true;
            if (isS2Plus) seasonUpgradeFailed = true;
            continue;
          }
          const detAllOrigs = det.origTitles || (det.origTitle ? [det.origTitle] : []);
          const detAllSubs = det.subTitles || (det.subTitle ? [det.subTitle] : []);
          const detFullTitle = [det.title].concat(detAllOrigs, detAllSubs).filter(Boolean).join(" ");
          let allowEp = true;
          if (det.partialError || det.hadSubError) {
            hadDetailFailure = true;
            if (isS2Plus) seasonUpgradeFailed = true;
          }
          if (hasConflictingDoubanOrigTitle(det.title || cand.title, detAllOrigs, detAllSubs, title, origTitle, mediaType)) {
            rejectedSubjectIds.add(String(cand.id));
            continue;
          }
          if (mediaType === "tv") {
            const clsCand = cand.title ? classifyTitleSeason(cand.title, knownSeason, tmdbTitleCombined) : "empty";
            const clsDet = detFullTitle ? classifyTitleSeason(detFullTitle, knownSeason, tmdbTitleCombined) : "empty";
            if (
              clsCand === "non_regular" || clsCand === "wrong_season" || clsCand === "ambiguous" ||
              clsDet === "non_regular" || clsDet === "wrong_season" || clsDet === "ambiguous"
            ) {
              rejectedSubjectIds.add(String(cand.id));
              continue;
            }
            if (det.partialError) {
              continue;
            }
            const effCls = (clsDet === "exact" || clsCand === "exact")
              ? "exact"
              : (clsDet !== "empty" ? clsDet : clsCand);
            if (isSeasonUpgradeCh3 && effCls !== "exact") continue;
            allowEp = (!!knownSeason && effCls === "exact");
          } else {
            if (
              hasConflictingPartOrSequel(cand.title, tmdbTitleCombined) ||
              hasConflictingPartOrSequel(detFullTitle, tmdbTitleCombined) ||
              hasMultiEpisodeMarker(det.totalEp) ||
              hasMultiEpisodeMarker(det.airedEp) ||
              hasMultiEpisodeMarker(cand.epCount)
            ) {
              rejectedSubjectIds.add(String(cand.id));
              continue;
            }
            if (det.partialError) {
              continue;
            }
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

  const innerKey = `mdet:${key}`;
  registerFlightCaller(innerKey, opts && opts.priority, TMDB_GATE, opts && opts.childFlights);
  return dedupeFlight(innerKey, async () => {
    const d = await tmdbGetSafe(`movie/${movieId}`, {
      language: "zh-CN",
      append_to_response: "external_ids,images",
      include_image_language: "null"
    }, 3600, readFlightPriority(innerKey, 10), innerKey);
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
  const today = todayISO();
  const cacheKey = `${key}:${today}`;
  const cached = cacheGet(TV_DETAIL_CACHE, cacheKey);
  if (cached.hit) return cached.value;

  const flightKey = skipSeasonScan ? `tv_skip:${key}:${today}` : `tv:${key}:${today}`;
  registerFlightCaller(flightKey, opts && opts.priority, TMDB_GATE, opts && opts.childFlights);
  return dedupeFlight(flightKey, async () => {
    const d = await tmdbGetSafe(`tv/${tvId}`, {
      language: "zh-CN",
      append_to_response: "external_ids,images",
      include_image_language: "null"
    }, 3800, readFlightPriority(flightKey, 10), flightKey);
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
    const allRegularSeasons = Array.isArray(d.seasons)
      ? d.seasons
          .filter((s) => s && typeof s.season_number === "number" && s.season_number > 0)
          .sort((a, b) => a.season_number - b.season_number)
      : [];
    const regularSeasons = allRegularSeasons.filter((s) => (s.episode_count || 0) > 0);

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
    const hasPendingNextInShow = !!(nextEp && nextEpDate && nextEpDate > today && nextIsRegular);
    const shouldScanSeason = !!seasonNum && (
      forceScanSeason ||
      (nextEp && nextEpDate && nextEpDate <= today && nextIsRegular) ||
      ((!isEnded || hasPendingNextInShow) && airAge >= 0 && airAge <= 10)
    );

    let seasonScanFailed = false;
    let skippedScanPartial = false;
    if (shouldScanSeason) {
      if (skipSeasonScan) {
        skippedScanPartial = true;
      } else {
        const scanSeason = async (sNum, fallbackTotal, curEpNum, curAirDate) => {
          const sData = await tmdbGetSafe(`tv/${tvId}/season/${sNum}`, { language: "zh-CN" }, 2600, readFlightPriority(flightKey, 10), flightKey);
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
    if (status !== "Canceled") {
      if (firstAirDate && firstAirDate > today) {
        upcomingPremiereDate = firstAirDate;
      } else if (nextEp && nextIsRegular && nextEpDate && nextEpDate > today && nextEpNum === 1) {
        upcomingPremiereDate = nextEpDate;
      } else if (allRegularSeasons.length > 0) {
        const lastRegularSeasonNum = lastIsRegular ? lastEp.season_number : 0;
        const nextKnownMidSeason = (nextEp && nextIsRegular && nextEpNum && nextEpNum > 1)
          ? nextEp.season_number
          : 0;
        const minPremiereSeason = Math.max(lastRegularSeasonNum, nextKnownMidSeason);
        for (const rs of allRegularSeasons) {
          const rsAir = normalizeValidISODate(rs.air_date);
          if (rsAir && rsAir > today && rs.season_number > minPremiereSeason) {
            upcomingPremiereDate = rsAir;
            break;
          }
        }
      }
    }

    const genreIds = Array.isArray(d.genres)
      ? d.genres.map((g) => (g && typeof g.id === "number" && isFinite(g.id) && g.id > 0) ? Math.floor(g.id) : 0).filter(Boolean)
      : [];
    const hasEpScheduleField = (ep) => !!(
      ep &&
      (
        normalizeValidISODate(ep.air_date) ||
        (Number.isInteger(ep.season_number) && ep.season_number >= 0) ||
        (Number.isInteger(ep.episode_number) && ep.episode_number > 0)
      )
    );
    const hasAnySeasonAir = Array.isArray(d.seasons) && d.seasons.some((s) => s && !!normalizeValidISODate(s.air_date));
    const hasDetailScheduleEvidence = !!(
      firstAirDate ||
      upcomingPremiereDate ||
      hasEpScheduleField(nextEp) ||
      hasEpScheduleField(lastEp) ||
      hasAnySeasonAir
    );

    const info = {
      imdbId: imdbId,
      isCN: isCN,
      originCountries: normalizeCountryCodes(originCountries),
      productionCountries: normalizeCountryCodes(prodCountries),
      genreIds: genreIds,
      hasDetailScheduleEvidence: hasDetailScheduleEvidence,
      isCanceled: status === "Canceled",
      networkIds: Array.isArray(d.networks)
        ? d.networks.map((n) => (n && n.id != null ? String(n.id) : "")).filter(Boolean)
        : [],
      firstAirDate: firstAirDate,
      airDate: airDate,
      season: seasonNum || undefined,
      episode: epNum || undefined,
      seasonTotal: seasonTotal || undefined,
      totalEps: totalEps || undefined,
      isEnded: isEnded && !hasFutureNextEp,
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
    cacheSet(TV_DETAIL_CACHE, cacheKey, info, CACHE_TTL_MS);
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
  let hasFutureNextEp = !!(tvInfo && tvInfo.hasFutureNextEp);
  const isCanceled = !!(tvInfo && tvInfo.isCanceled);
  const isTmdbIncompleteCancel = !!(isCanceled && tvInfo && tvInfo.episode && tvInfo.seasonTotal && tvInfo.episode < tvInfo.seasonTotal);
  let isEnded = !!(tvInfo && tvInfo.isEnded) && !hasFutureNextEp;
  let airDate = tvInfo && tvInfo.airDate ? tvInfo.airDate : "";

  const canTrustDoubanEp = !!doubanInfo && (!seasonNum || seasonNum === 1 || !!doubanInfo.exactSeasonMatch);
  if (canTrustDoubanEp) {
    const dbAired = doubanInfo.airedEp;
    const dbTotal = doubanInfo.totalEp;
    if (dbTotal && (!seasonTotal || (!seasonNum || seasonNum === 1))) {
      seasonTotal = Math.max(seasonTotal || 0, dbTotal);
    }
    if (!isTmdbIncompleteCancel && dbAired && dbAired > 0) {
      const reasonable = !seasonNum || seasonNum === 1 || !seasonTotal || dbAired <= seasonTotal + 2;
      if (reasonable && (!epNum || dbAired > epNum)) epNum = dbAired;
    }
    if (doubanInfo.isFinished && !hasFutureNextEp && !isTmdbIncompleteCancel && (!seasonNum || seasonNum === 1 || doubanInfo.exactSeasonMatch)) {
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
    const isIncompleteCancel = !!(isCanceled && seasonTotal && epNum < seasonTotal);
    const seasonFinished = !hasFutureNextEp && !isIncompleteCancel && (isEnded || (seasonTotal && epNum >= seasonTotal));
    epLabel = seasonFinished
      ? `${multiSeasonPrefix}全${Math.max(seasonTotal || 0, epNum)}${unit}`
      : `${multiSeasonPrefix}更至${epNum}${unit}`;
  } else if (seasonTotal) {
    epLabel = (isEnded && !hasFutureNextEp && !isCanceled) ? `${multiSeasonPrefix}全${seasonTotal}${unit}` : `${multiSeasonPrefix}共${seasonTotal}${unit}`;
  } else if (totalEps) {
    epLabel = (isEnded && !hasFutureNextEp && !isCanceled) ? `全${totalEps}${unit}` : `共${totalEps}${unit}`;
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
        else if (displayDate.slice(0, 4) === todayYear) dateTag = `${displayDate.slice(5, 10).replace("-", ".")}更`;
        else dateTag = `${displayDate.replace(/-/g, ".")}更`;
      } else {
        if (displayDate === today) dateTag = "今日上映";
        else if (displayDate.slice(0, 4) === todayYear) dateTag = `${displayDate.slice(5, 10).replace("-", ".")}上映`;
        else dateTag = `${displayDate.replace(/-/g, ".")}上映`;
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

function parsePersistedPageSeen(rawVal, nowTs) {
  const out = {};
  if (!rawVal || typeof rawVal !== "string") return out;
  let obj = null;
  try {
    obj = JSON.parse(rawVal);
  } catch (e) {
    return out;
  }
  const pages = obj && obj.pages;
  if (!pages || typeof pages !== "object") return out;
  const now = nowTs || Date.now();
  for (const key of Object.keys(pages)) {
    const pNum = parseInt(key, 10);
    if (isNaN(pNum) || pNum < 1) continue;
    const entry = pages[key];
    if (!entry || typeof entry.ts !== "number" || !isFinite(entry.ts) || (now - entry.ts) >= CATEGORY_TTL_MS) continue;
    if (!Array.isArray(entry.ids)) continue;
    out[String(pNum)] = { ts: entry.ts, ids: entry.ids.map((id) => String(id)).filter(Boolean) };
  }
  return out;
}

async function loadPersistedPriorSeenIds(baseKey, page) {
  const out = new Set();
  if (page <= 1 || !baseKey) return out;
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.get !== "function") return out;
  const storageKey = `${PERSIST_PAGE_SEEN_PREFIX}${baseKey}`;
  const req = storageGetWithTimeout(storageKey, PERSIST_READ_TIMEOUT_MS);
  const res = await req.promise;
  if (!res || !res.ok || !res.value) return out;
  const parsed = parsePersistedPageSeen(res.value, Date.now());
  for (const key of Object.keys(parsed)) {
    const pNum = parseInt(key, 10);
    if (!isNaN(pNum) && pNum < page) {
      for (const id of parsed[key].ids) out.add(id);
    }
  }
  return out;
}

function savePersistedPageSeenIds(baseKey, page, ids, ts) {
  if (!baseKey || page < 1) return Promise.resolve();
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.set !== "function") return Promise.resolve();
  const storageKey = `${PERSIST_PAGE_SEEN_PREFIX}${baseKey}`;
  const prev = PERSIST_PAGE_SEEN_SAVE_CHAINS.get(storageKey) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    const now = ts || Date.now();
    let existing = {};
    if (typeof Widget.storage.get === "function") {
      const gRes = await storageGetWithTimeout(storageKey, PERSIST_READ_TIMEOUT_MS).promise;
      if (gRes && gRes.ok && gRes.value) {
        existing = parsePersistedPageSeen(gRes.value, now);
      }
    }
    for (const key of Object.keys(existing)) {
      const pNum = parseInt(key, 10);
      if (isNaN(pNum) || pNum > page) delete existing[key];
    }
    existing[String(page)] = { ts: now, ids: Array.isArray(ids) ? ids.map((id) => String(id)).filter(Boolean) : [] };
    const keptKeys = Object.keys(existing).sort((a, b) => parseInt(b, 10) - parseInt(a, 10)).slice(0, 20);
    const trimmed = {};
    for (const k of keptKeys) trimmed[k] = existing[k];
    await storageSetWithTimeout(storageKey, JSON.stringify({ v: 1, pages: trimmed }), PERSIST_SET_TIMEOUT_MS);
  });
  PERSIST_PAGE_SEEN_SAVE_CHAINS.set(storageKey, next);
  next.finally(() => {
    if (PERSIST_PAGE_SEEN_SAVE_CHAINS.get(storageKey) === next) {
      PERSIST_PAGE_SEEN_SAVE_CHAINS.delete(storageKey);
    }
  });
  return next;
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

function extractPageNumFromKey(key, baseKey) {
  const prefix = `${baseKey}:`;
  if (!key.startsWith(prefix)) return null;
  const rest = key.slice(prefix.length);
  const m = rest.match(/^(?:\d{4}-\d{2}-\d{2}:)?p(\d+)$/);
  return m ? parseInt(m[1], 10) : null;
}

function invalidateLaterPages(baseKey, page) {
  for (const key of Array.from(CATEGORY_CACHE.keys())) {
    const pNum = extractPageNumFromKey(key, baseKey);
    if (pNum !== null && pNum > page) {
      CATEGORY_CACHE.delete(key);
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
  while (true) {
    const pending = [];
    for (const [key, prom] of IN_FLIGHT.entries()) {
      const pNum = extractPageNumFromKey(key, baseKey);
      if (pNum !== null && pNum >= 1 && pNum < page) {
        pending.push(prom);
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
  const catTier = resolveCategoryTier(catKey, options);
  const page = parseSafePage(options && options.page);
  const sortMode = (options && options.sortMode) || "hot_recent";
  const region = (options && typeof options.region === "string" && options.region) ? options.region : "all";
  const safeBaseParams = (baseParams && typeof baseParams === "object") ? baseParams : {};
  const baseMinVotes = parseSafeMinVotes(safeBaseParams["vote_count.gte"], 0);
  const strictWindowDays = (options && typeof options.strictWindowDays === "number" && options.strictWindowDays > 0)
    ? Math.floor(options.strictWindowDays)
    : 0;
  const today = todayISO();
  const seenKey = `cat:${catKey}:${mediaType}:r${region}:v${baseMinVotes}:${sortMode}`;
  const flightKey = `${seenKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value;
  }

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
    const excludeCN = !!(options && options.excludeCN);
    const isVariety = !!(options && options.isVariety);
    const preferRecentAirTrack = !!(options && options.preferRecentAirTrack);
    const constrainTopRatedToWindow = !!(options && options.constrainTopRatedToWindow);
    const maxWiderDays = (options && typeof options.maxWiderDays === "number") ? options.maxWiderDays : null;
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
      ? fetchDiscoverTracked(mediaType, topRatedQuery, () => flightState.tier, flightState.discTag)
      : Promise.resolve({ ok: true, results: [] });

    const cnTasks = [];
    if (excludeCN && mediaType === "movie") {
      cnTasks.push(
        fetchDiscoverTracked("movie", Object.assign({}, hotQuery, { with_origin_country: "CN", page: page }), () => flightState.tier, flightState.discTag).catch(() => ({ ok: false, results: [] })),
        fetchDiscoverTracked("movie", Object.assign({}, latestQuery, { with_origin_country: "CN", page: page }), () => flightState.tier, flightState.discTag).catch(() => ({ ok: false, results: [] }))
      );
      if (topRatedQuery) {
        cnTasks.push(
          fetchDiscoverTracked("movie", Object.assign({}, topRatedQuery, { with_origin_country: "CN", page: page }), () => flightState.tier, flightState.discTag).catch(() => ({ ok: false, results: [] }))
        );
      }
      if (page > 1) {
        cnTasks.push(
          fetchDiscoverTracked("movie", Object.assign({}, hotQuery, { with_origin_country: "CN", page: 1 }), () => flightState.tier, flightState.discTag).catch(() => ({ ok: false, results: [] })),
          fetchDiscoverTracked("movie", Object.assign({}, latestQuery, { with_origin_country: "CN", page: 1 }), () => flightState.tier, flightState.discTag).catch(() => ({ ok: false, results: [] }))
        );
        if (topRatedQuery) {
          cnTasks.push(
            fetchDiscoverTracked("movie", Object.assign({}, topRatedQuery, { with_origin_country: "CN", page: 1 }), () => flightState.tier, flightState.discTag).catch(() => ({ ok: false, results: [] }))
          );
        }
      }
    }

    // 阶段 1A：双轨列表 + CN排除集 + 三源豆瓣批量池 并行拉取
    const [hotRes, latestRes, topRatedRes, cnMovieResList, warmRes] = await Promise.all([
      fetchDiscoverTracked(mediaType, hotQuery, () => flightState.tier, flightState.discTag),
      fetchDiscoverTracked(mediaType, latestQuery, () => flightState.tier, flightState.discTag),
      topRatedPromise,
      Promise.all(cnTasks),
      skipDouban
        ? Promise.resolve({ timedOut: false, allDone: null })
        : warmDoubanPoolForCategory(catKey, region, () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
    ]);
    let hadDiscoverFailure = !hotRes.ok || !latestRes.ok || !topRatedRes.ok || cnMovieResList.some((r) => !r || !r.ok);
    let widerOk = false;
    const hotList = hotRes.results;
    const latestList = latestRes.results;
    const topRatedList = topRatedRes.results;

    const cnMovieIds = new Set();
    for (const res of cnMovieResList) {
      for (const m of (res && Array.isArray(res.results) ? res.results : [])) {
        if (m && m.id) cnMovieIds.add(m.id);
      }
    }

    // 若前序页仍在拉取中，先等待其完成再读跨页已见集，彻底消除并发乱序导致的跨页重复
    await waitForEarlierPages(seenKey, page);
    const seqBeforeFilter = getMaxLowerPageSeq(seenKey, page);
    const priorIds = getPriorSeenIds(seenKey, page);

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
              fetchDiscoverTracked("movie", Object.assign({}, widerQuery, { with_origin_country: "CN" }), () => flightState.tier, flightState.discTag).catch(() => ({ ok: false, results: [] })),
              ...(page > 1
                ? [fetchDiscoverTracked("movie", Object.assign({}, widerQuery, { with_origin_country: "CN", page: 1 }), () => flightState.tier, flightState.discTag).catch(() => ({ ok: false, results: [] }))]
                : [])
            ]
          : [];
        const [widerRes, ...extraCnResList] = await Promise.all([
          fetchDiscoverTracked(mediaType, widerQuery, () => flightState.tier, flightState.discTag),
          ...extraCnTasks
        ]);
        if (widerRes && widerRes.ok) widerOk = true;
        if (!widerRes || !widerRes.ok || extraCnResList.some((r) => !r || !r.ok)) hadDiscoverFailure = true;
        const rawExtra = (widerRes && Array.isArray(widerRes.results)) ? widerRes.results : [];
        for (const res of extraCnResList) {
          for (const m of (res && Array.isArray(res.results) ? res.results : [])) {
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

    // 预排前 detailLimit 新剧名额保护：避免 10+ 年累积万票老剧在截断前挤走全部半年内首播新剧，并优先保障精查席位
    const exemptOldDecay = (catKey === "kidsAnimation" || catKey === "documentary");
    if (mediaType === "tv" && sortMode === "hot_recent" && !exemptOldDecay) {
      const isProtectedFresh = (c) => c._windowTier === 0 && isFreshSeries(c.raw.first_air_date, today);
      let protectedCount = 0;
      const protectLimit = detailLimit;
      if (candidates.length > protectLimit) {
        const topHead = candidates.slice(0, protectLimit);
        const rest = candidates.slice(protectLimit);
        for (const item of topHead) {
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
            for (let i = topHead.length - 1; i >= 0 && displaceIndices.length < promoted.length; i--) {
              if (!isProtectedFresh(topHead[i])) {
                displaceIndices.push(i);
              }
            }
            if (displaceIndices.length > 0) {
              const actualCount = displaceIndices.length;
              const displacedSet = new Set(displaceIndices);
              const displaced = [];
              for (let i = 0; i < topHead.length; i++) {
                if (displacedSet.has(i)) displaced.push(topHead[i]);
              }
              const actuallyPromoted = promoted.slice(0, actualCount);
              for (const pItem of actuallyPromoted) {
                pItem._freshProtected = true;
              }
              const keptTop = topHead.filter((_, i) => !displacedSet.has(i)).concat(actuallyPromoted);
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

    const detailConc = flightState.tier === 0 ? 8 : 4;
    const fetchDetailBatch = (batch) =>
      mapWithConcurrency(batch, detailConc, (c, idx) => {
        const getDetPrio = () => 10 + flightState.tier * 10 + Math.floor(idx / detailConc);
        return mediaType === "tv"
          ? fetchTvDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights })
          : fetchMovieDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights });
      });

    // 阶段 1B：全量拉取 TMDB 详情（受全局 TMDB_GATE 14 并发分层分波管控）
    let details = await fetchDetailBatch(candidates);
    let hadAnyDetailFailure = details.some((d) => !d || d._partial);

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
        if (extraDets.some((d) => !d || d._partial)) hadAnyDetailFailure = true;
        consumeBatch(extraBatch, extraDets);
      }

      if (keptCandidates.length === 0 && candidates.length > 0 && hadAnyDetailFailure) {
        for (let i = 0; i < candidates.length; i++) {
          const c = candidates[i];
          const det = details[i];
          if (det && det.isCN) continue;
          if (c.raw && c.raw.original_language !== "zh" && !cnMovieIds.has(c.raw.id)) {
            keptCandidates.push(c);
            keptDetails.push(det || null);
          }
        }
      }

      candidates = keptCandidates;
      details = keptDetails;
    } else if (excludeCN && mediaType === "tv") {
      const keptCandidates = [];
      const keptDetails = [];
      const consumeTvBatch = (batchCands, batchDets) => {
        for (let i = 0; i < batchCands.length; i++) {
          const c = batchCands[i];
          const det = batchDets[i];
          if (det && det.isCN) continue;
          if (!det) {
            hadAnyDetailFailure = true;
            const hasDiscOrigin = Array.isArray(c.raw && c.raw.origin_country) && c.raw.origin_country.length > 0;
            if (!hasDiscOrigin) continue;
          } else if (det._partial) {
            hadAnyDetailFailure = true;
          }
          keptCandidates.push(c);
          keptDetails.push(det);
        }
      };
      consumeTvBatch(candidates, details);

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
        consumeTvBatch(extraBatch, extraDets);
      }

      candidates = keptCandidates;
      details = keptDetails;
    }

    if (strictWindowDays > 0) {
      const isWithinStrictWindow = (c, det) => {
        if (sortMode === "on_air_recent") {
          const effAir = (det && isValidISODate(det.airDate)) ? det.airDate : (!det ? c.rawDate : "");
          if (!effAir || effAir > today || daysBetweenISO(effAir, today) > strictWindowDays) return false;
          if (det && !(typeof det.episode === "number" && det.episode > 0)) {
            const fa = det.firstAirDate;
            if (!fa || fa > today || daysBetweenISO(fa, today) > strictWindowDays) return false;
          }
          return true;
        }
        const relD = mediaType === "tv"
          ? ((det && isValidISODate(det.firstAirDate)) ? det.firstAirDate : c.rawDate)
          : ((det && isValidISODate(det.releaseDate)) ? det.releaseDate : c.rawDate);
        return !!(relD && relD <= today && daysBetweenISO(relD, today) <= strictWindowDays);
      };

      const winCandidates = [];
      const winDetails = [];
      const consumeStrictBatch = (batchCands, batchDets) => {
        for (let i = 0; i < batchCands.length; i++) {
          const c = batchCands[i];
          const det = batchDets[i];
          if (det && det._partial) hadAnyDetailFailure = true;
          if (!det) {
            hadAnyDetailFailure = true;
            if (excludeCN && mediaType === "movie") continue;
            if (excludeCN && mediaType === "tv") {
              const hasDiscOrigin = Array.isArray(c.raw && c.raw.origin_country) && c.raw.origin_country.length > 0;
              if (!hasDiscOrigin) continue;
            }
          } else if (excludeCN && det.isCN) {
            continue;
          }
          if (!isWithinStrictWindow(c, det)) continue;
          winCandidates.push(c);
          winDetails.push(det);
        }
      };

      for (let i = 0; i < candidates.length; i++) {
        if (isWithinStrictWindow(candidates[i], details[i])) {
          winCandidates.push(candidates[i]);
          winDetails.push(details[i]);
        }
      }

      for (let round = 0; round < 2 && winCandidates.length < detailLimit; round++) {
        const extraBatch = [];
        const takeLimit = Math.min(12, detailLimit - winCandidates.length);
        while (nextCursor < allCandidates.length && extraBatch.length < takeLimit) {
          if (!pickedIdxSet.has(nextCursor)) {
            pickedIdxSet.add(nextCursor);
            extraBatch.push(allCandidates[nextCursor]);
          }
          nextCursor++;
        }
        if (!extraBatch.length) break;
        const extraDets = await fetchDetailBatch(extraBatch);
        consumeStrictBatch(extraBatch, extraDets);
      }

      candidates = winCandidates;
      details = winDetails;
    }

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
    const precConc = flightState.tier === 0 ? 5 : 3;
    const precisionDouban = missIndices.length > 0
      ? await mapWithConcurrency(missIndices, precConc, (idx, orderIdx) => {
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
            needEp: needEp,
            priority: () => 100 + flightState.tier * 10 + Math.floor(orderIdx / precConc),
            childFlights: flightState.childFlights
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
    const seqAfterBuild = getMaxLowerPageSeq(seenKey, page);
    let lowerPageAdvanced = false;
    if (page > 1 && seqAfterBuild > seqBeforeFilter) {
      lowerPageAdvanced = true;
      const latestPriorIds = getPriorSeenIds(seenKey, page);
      finalItems = finalItems.filter((it) => !latestPriorIds.has(it.id));
    }
    const hadDetailFailure = hadDiscoverFailure || hadAnyDetailFailure || details.some((d) => !d || d._partial);
    const cacheNow = Date.now();
    if (finalItems.length > 0) {
      if (!hadDetailFailure && !lowerPageAdvanced) {
        const baseCatTtl = (hasPendingUpgrade || (warmRes && warmRes.timedOut)) ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS;
        const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl));
        mapSetBounded(
          CATEGORY_CACHE,
          flightKey,
          { ts: cacheNow, ttl: catTtl, value: finalItems },
          120
        );
        if (warmRes && warmRes.timedOut && warmRes.allDone && typeof warmRes.allDone.then === "function") {
          warmRes.allDone.then(() => {
            const cur = CATEGORY_CACHE.get(flightKey);
            if (cur && cur.ts === cacheNow) CATEGORY_CACHE.delete(flightKey);
          }).catch(() => {});
        }
      }
      recordPageSeenIds(seenKey, page, finalItems.map((it) => it.id), cacheNow);
    }
    await flushPersistedScores();
    const anyListOk = hotRes.ok || latestRes.ok || (topRatedQuery ? topRatedRes.ok : false) || widerOk;
    if (finalItems.length === 0 && !anyListOk) {
      throw new Error(formatUpstreamFailMessage("TMDB 列表请求失败"));
    }
    return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}

// ==============================================================================
// 混合双媒体类型流水线（用于「纪录片 · 全部类型」）
// ==============================================================================
async function queryMixedCategory(catKey, tvBaseParams, movieBaseParams, options) {
  const catTier = resolveCategoryTier(catKey, options);
  const scope = (options && options.scope) || ((tvBaseParams && movieBaseParams) ? "all" : (tvBaseParams ? "tv" : "movie"));
  const page = parseSafePage(options && options.page);
  const sortMode = (options && options.sortMode) || "hot_recent";
  const minVotesTv = tvBaseParams ? parseSafeMinVotes(tvBaseParams["vote_count.gte"], 0) : 0;
  const minVotesMv = movieBaseParams ? parseSafeMinVotes(movieBaseParams["vote_count.gte"], 0) : 0;
  const strictWindowDays = (options && typeof options.strictWindowDays === "number" && options.strictWindowDays > 0)
    ? Math.floor(options.strictWindowDays)
    : 0;
  const today = todayISO();
  const seenKey = `mix:${catKey}:${scope}:v${minVotesTv}-${minVotesMv}:${sortMode}`;
  const flightKey = `${seenKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value;
  }

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
    const isMixed = scope === "all";
    const isVariety = !!(options && options.isVariety);
    const constrainTopRatedToWindow = !!(options && options.constrainTopRatedToWindow);
    const maxWiderDays = (options && typeof options.maxWiderDays === "number") ? options.maxWiderDays : null;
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
        fetchDiscoverTracked("tv", tvHotBase, () => flightState.tier, flightState.discTag).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, fromPrimary: true, fromHotTrack: true })) })),
        fetchDiscoverTracked("tv", tvLatest, () => flightState.tier, flightState.discTag).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, fromPrimary: true, fromHotTrack: false })) }))
      );
      if (sortMode === "top_rated") {
        tasks.push(
          fetchDiscoverTracked("tv", Object.assign({
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "vote_average.desc",
            "first_air_date.lte": today
          }, tvBaseParams, { "vote_count.gte": Math.max(minVotesTv, 20) }, constrainTopRatedToWindow ? { "first_air_date.gte": windowStart } : null), () => flightState.tier, flightState.discTag)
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
        fetchDiscoverTracked("movie", mvHotBase, () => flightState.tier, flightState.discTag).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, fromPrimary: true, fromHotTrack: true })) })),
        fetchDiscoverTracked("movie", mvLatest, () => flightState.tier, flightState.discTag).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, fromPrimary: true, fromHotTrack: false })) }))
      );
      if (sortMode === "top_rated") {
        tasks.push(
          fetchDiscoverTracked("movie", Object.assign({
            language: "zh-CN",
            include_adult: false,
            page: page,
            sort_by: "vote_average.desc",
            "primary_release_date.lte": today
          }, movieBaseParams, { "vote_count.gte": Math.max(minVotesMv, 20) }, constrainTopRatedToWindow ? { "primary_release_date.gte": windowStart } : null), () => flightState.tier, flightState.discTag)
            .then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, fromPrimary: false, fromHotTrack: false })) }))
        );
      }
    }

    const [taskOutcomes, warmRes] = await Promise.all([
      Promise.all(tasks),
      skipDouban
        ? Promise.resolve({ timedOut: false, allDone: null })
        : warmDoubanPoolForCategory(catKey, "all", () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
    ]);
    let hadDiscoverFailure = taskOutcomes.some((o) => !o || !o.ok);
    let widerOk = false;
    const lists = taskOutcomes.map((o) => (o && Array.isArray(o.list) ? o.list : []));

    await waitForEarlierPages(seenKey, page);
    const seqBeforeFilter = getMaxLowerPageSeq(seenKey, page);
    const priorIds = getPriorSeenIds(seenKey, page);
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
          fetchDiscoverTracked("tv", tvWider, () => flightState.tier, flightState.discTag)
            .then((res) => ({ ok: res.ok, list: res.results.map((r) => ({ mediaType: "tv", raw: r, fromPrimary: false, fromHotTrack: false })) }))
            .catch(() => ({ ok: false, list: [] }))
        );
      }
      if (wantMovie && mvHotBase) {
        const mvWider = Object.assign({}, mvHotBase, { "primary_release_date.gte": widerStart });
        widerTasks.push(
          fetchDiscoverTracked("movie", mvWider, () => flightState.tier, flightState.discTag)
            .then((res) => ({ ok: res.ok, list: res.results.map((r) => ({ mediaType: "movie", raw: r, fromPrimary: false, fromHotTrack: false })) }))
            .catch(() => ({ ok: false, list: [] }))
        );
      }
      if (widerTasks.length > 0) {
        const widerOutcomes = await Promise.all(widerTasks);
        if (widerOutcomes.some((o) => o && o.ok)) widerOk = true;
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

    const detailConc = flightState.tier === 0 ? 8 : 4;
    let details = await mapWithConcurrency(candidates, detailConc, (c, idx) => {
      const getDetPrio = () => 10 + flightState.tier * 10 + Math.floor(idx / detailConc);
      return c.mediaType === "tv"
        ? fetchTvDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights })
        : fetchMovieDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights });
    });
    const hadAnyDetailFailure = details.some((d) => !d || d._partial);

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

    const precConc = flightState.tier === 0 ? 5 : 3;
    const precisionDouban = missIndices.length > 0
      ? await mapWithConcurrency(missIndices, precConc, (idx, orderIdx) => {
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
            needEp: needEp,
            priority: () => 100 + flightState.tier * 10 + Math.floor(orderIdx / precConc),
            childFlights: flightState.childFlights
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
    const seqAfterBuild = getMaxLowerPageSeq(seenKey, page);
    let lowerPageAdvanced = false;
    if (page > 1 && seqAfterBuild > seqBeforeFilter) {
      lowerPageAdvanced = true;
      const latestPriorIds = getPriorSeenIds(seenKey, page);
      finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
    }
    const hadDetailFailure = hadDiscoverFailure || hadAnyDetailFailure || details.some((d) => !d || d._partial);
    const cacheNow = Date.now();
    if (finalItems.length > 0) {
      if (!hadDetailFailure && !lowerPageAdvanced) {
        const baseCatTtl = (hasPendingUpgrade || (warmRes && warmRes.timedOut)) ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS;
        const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl));
        mapSetBounded(
          CATEGORY_CACHE,
          flightKey,
          { ts: cacheNow, ttl: catTtl, value: finalItems },
          120
        );
        if (warmRes && warmRes.timedOut && warmRes.allDone && typeof warmRes.allDone.then === "function") {
          warmRes.allDone.then(() => {
            const cur = CATEGORY_CACHE.get(flightKey);
            if (cur && cur.ts === cacheNow) CATEGORY_CACHE.delete(flightKey);
          }).catch(() => {});
        }
      }
      recordPageSeenIds(seenKey, page, finalItems.map((it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`), cacheNow);
    }
    await flushPersistedScores();
    const anyListOk = taskOutcomes.some((o) => o && o.ok) || widerOk;
    if (finalItems.length === 0 && !anyListOk) {
      throw new Error(formatUpstreamFailMessage("TMDB 混合片单请求失败"));
    }
    return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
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
  const catTier = resolveCategoryTier("classicMasterpieces", options);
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
    } else {
      mapSetBounded(CLASSIC_SESSION_SEEDS, seedKey, { seed: daySeed, ts: nowTs }, 64);
    }
  }
  const today = todayISO();
  const rotTag = dailyRotate ? `d${daySeed}` : "fixed";
  const baseKey = `classic:classicMasterpieces:${mediaType}:${genre}:${rotTag}`;
  const flightKey = `${baseKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value;
  }

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
    const isMixed = mediaType === "all";
    const yest = yesterdayISO();
    const todayYear = today.slice(0, 4);
    const classicEnd = beijingDateShifted(-365);
    const gSpec = CLASSIC_GENRE_MAP[genre] || null;
    const wantMovie = (mediaType === "all" || mediaType === "movie");
    const wantTv = (mediaType === "all" || mediaType === "tv");

    // 关键：并发多页时必须先等前序页写入已消费页账本与已见集，再分配各媒体的唯一上游页
    await waitForEarlierPages(baseKey, page);
    const seqBeforeFilter = getMaxLowerPageSeq(baseKey, page);
    const priorIds = getPriorSeenIds(baseKey, page);

    const nowLedger = Date.now();
    let ledger = CLASSIC_CONSUMED_PAGES.get(baseKey);
    if (!ledger || !(ledger.assignedMovie instanceof Map) || (nowLedger - ledger.ts) >= CATEGORY_TTL_MS || (page === 1 && !ledger.assignedMovie.has(1) && !ledger.assignedTv.has(1))) {
      ledger = { ts: nowLedger, assignedMovie: new Map(), assignedTv: new Map() };
      mapSetBounded(CLASSIC_CONSUMED_PAGES, baseKey, ledger, 64);
    } else {
      ledger.ts = nowLedger;
    }
    const buildConsumedBefore = (assignedMap) => {
      const s = new Set();
      for (const [pNum, rec] of assignedMap.entries()) {
        if (pNum < page && rec) {
          if (rec.main > 0) s.add(rec.main);
          if (rec.fb1) s.add(1);
        }
      }
      return s;
    };
    const consumedMvBefore = buildConsumedBefore(ledger.assignedMovie);
    const consumedTvBefore = buildConsumedBefore(ledger.assignedTv);
    const pickNextClassicPage = (consumedSet) => {
      const pref = dailyRotate ? (page <= 5 ? (((daySeed + page - 1) % 5) + 1) : page) : page;
      if (!consumedSet.has(pref)) return pref;
      if (dailyRotate && page <= 5) {
        for (let offset = 1; offset < 5; offset++) {
          const cand = ((pref - 1 + offset) % 5) + 1;
          if (!consumedSet.has(cand)) return cand;
        }
      }
      let nextP = Math.max(pref + 1, dailyRotate ? 6 : page + 1);
      while (consumedSet.has(nextP)) nextP++;
      return nextP;
    };
    const pickPageForMedia = (assignedMap, consumedBefore) => {
      const existing = assignedMap.get(page);
      if (existing && existing.main > 0 && !consumedBefore.has(existing.main)) {
        return existing.main;
      }
      return pickNextClassicPage(consumedBefore);
    };
    const mvTmdbPage = wantMovie ? pickPageForMedia(ledger.assignedMovie, consumedMvBefore) : 0;
    const tvTmdbPage = wantTv ? pickPageForMedia(ledger.assignedTv, consumedTvBefore) : 0;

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
        fetchDiscoverTracked("movie", buildMvParams(mvTmdbPage), () => flightState.tier, flightState.discTag).then((r) => ({ mediaType: "movie", pg: mvTmdbPage, ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x })) }))
      );
    }
    if (wantTv) {
      discTasks.push(
        fetchDiscoverTracked("tv", buildTvParams(tvTmdbPage), () => flightState.tier, flightState.discTag).then((r) => ({ mediaType: "tv", pg: tvTmdbPage, ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x })) }))
      );
    }

    const [discOutcomes, warmRes] = await Promise.all([
      Promise.all(discTasks),
      warmDoubanPoolForCategory("classicMasterpieces", "all", () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
    ]);
    let hadDiscoverFailure = discOutcomes.some((o) => !o || !o.ok);
    let fbOk = false;
    const recordAssignedMain = (assignedMap, pgVal) => {
      const prevRec = assignedMap.get(page);
      assignedMap.set(page, { main: pgVal, fb1: !!(prevRec && prevRec.main === pgVal && prevRec.fb1) });
      for (const pNum of Array.from(assignedMap.keys())) {
        if (pNum > page) assignedMap.delete(pNum);
      }
    };
    for (const o of discOutcomes) {
      if (o && o.ok && o.pg > 0) {
        if (o.mediaType === "movie") recordAssignedMain(ledger.assignedMovie, o.pg);
        else if (o.mediaType === "tv") recordAssignedMain(ledger.assignedTv, o.pg);
      }
    }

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

    const needMvFb = wantMovie && mvCount < 6 && mvTmdbPage > 1 && !consumedMvBefore.has(1);
    const needTvFb = wantTv && tvCount < 6 && tvTmdbPage > 1 && !consumedTvBefore.has(1);
    if (needMvFb || needTvFb) {
      const fbTasks = [];
      if (needMvFb) {
        fbTasks.push(
          fetchDiscoverTracked("movie", buildMvParams(1), () => flightState.tier, flightState.discTag).then((r) => ({ mediaType: "movie", pg: 1, ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x })) }))
        );
      }
      if (needTvFb) {
        fbTasks.push(
          fetchDiscoverTracked("tv", buildTvParams(1), () => flightState.tier, flightState.discTag).then((r) => ({ mediaType: "tv", pg: 1, ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x })) }))
        );
      }
      if (fbTasks.length > 0) {
        const fbOutcomes = await Promise.all(fbTasks);
        if (fbOutcomes.some((o) => o && o.ok)) fbOk = true;
        if (fbOutcomes.some((o) => !o || !o.ok)) hadDiscoverFailure = true;
        for (const o of fbOutcomes) {
          if (o && o.ok && o.pg === 1) {
            const targetMap = o.mediaType === "movie" ? ledger.assignedMovie : ledger.assignedTv;
            const rec = targetMap.get(page);
            if (rec) rec.fb1 = true;
            else targetMap.set(page, { main: o.mediaType === "movie" ? mvTmdbPage : tvTmdbPage, fb1: true });
          }
        }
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

    const detailConc = flightState.tier === 0 ? 8 : 4;
    const details = await mapWithConcurrency(candidates, detailConc, (c, idx) => {
      const getDetPrio = () => 10 + flightState.tier * 10 + Math.floor(idx / detailConc);
      return c.mediaType === "tv"
        ? fetchTvDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights })
        : fetchMovieDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights });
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

    const precConc = flightState.tier === 0 ? 5 : 3;
    const precisionDouban = missIndices.length > 0
      ? await mapWithConcurrency(missIndices, precConc, (idx, orderIdx) => {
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
            needEp: (c.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal),
            priority: () => 100 + flightState.tier * 10 + Math.floor(orderIdx / precConc),
            childFlights: flightState.childFlights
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
        const baseCatTtl = (hasPendingUpgrade || (warmRes && warmRes.timedOut)) ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS;
        const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl));
        mapSetBounded(CATEGORY_CACHE, flightKey, { ts: cacheNow, ttl: catTtl, value: finalItems }, 120);
        if (warmRes && warmRes.timedOut && warmRes.allDone && typeof warmRes.allDone.then === "function") {
          warmRes.allDone.then(() => {
            const cur = CATEGORY_CACHE.get(flightKey);
            if (cur && cur.ts === cacheNow) CATEGORY_CACHE.delete(flightKey);
          }).catch(() => {});
        }
      }
      recordPageSeenIds(baseKey, page, finalItems.map((it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`), cacheNow);
    }
    await flushPersistedScores();
    const anyListOk = discOutcomes.some((o) => o && o.ok) || fbOk;
    if (finalItems.length === 0 && !anyListOk) {
      throw new Error(formatUpstreamFailMessage("TMDB 经典片单请求失败"));
    }
    return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}

// ==============================================================================
// 即将上线 · 近期定档（纯 TMDB 预告片单，零豆瓣开销）
// ==============================================================================
async function queryUpcomingReleases(options) {
  const regionMode = parseSafeEnum(options && options.regionMode, ["all", "cn", "overseas"], "all");
  const mediaType = regionMode === "all"
    ? parseSafeEnum(options && options.mediaType, ["all", "movie", "tv"], "all")
    : "tv";
  const tvWithoutGenres = regionMode === "all"
    ? "10763,10766,10764,10767"
    : "16,10764,10767,10766,10763";
  const catKey = regionMode === "cn"
    ? "upcomingCnDrama"
    : (regionMode === "overseas" ? "upcomingOverseasDrama" : "upcoming");
  const catTier = resolveCategoryTier(catKey, options);
  const daysRaw = options && options.daysAhead ? String(options.daysAhead).trim() : "45";
  const daysAhead = (daysRaw === "30" || daysRaw === "45" || daysRaw === "90") ? parseInt(daysRaw, 10) : 45;
  const page = parseUpcomingPage(options && options.page);
  const isMixed = mediaType === "all";
  const maxItems = isMixed ? 40 : 32;
  const maxPages = Math.ceil(maxItems / 16);
  if (page > maxPages) return [];

  const today = todayISO();
  const yest = shiftDateISO(today, -1);
  const tomorrow = shiftDateISO(today, 1);
  const futureEnd = shiftDateISO(today, daysAhead);
  const poolFlightKey = `upcoming:v2:${regionMode}:${mediaType}:d${daysAhead}:${today}`;

  const catCached = CATEGORY_CACHE.get(poolFlightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value.slice((page - 1) * 16, page * 16);
  }

  const flightState = acquireCategoryFlight(poolFlightKey, catTier);
  const flightOutcome = await dedupeFlight(poolFlightKey, async () => {
    try {
      const wantMovie = (mediaType === "all" || mediaType === "movie");
      const wantTv = (mediaType === "all" || mediaType === "tv");
      const pendingTrackCacheWrites = [];

      const fetchDiscoverTrack = async (trackMediaType, baseQuery, isBrandNew, fromCnTrack) => {
        const trackKind = trackMediaType === "movie" ? "mv" : (isBrandNew ? "bn" : "ret");
        const trackOrigin = baseQuery.with_origin_country || "global";
        const discCacheKey = `updisc:${trackMediaType}:${trackKind}:${today}:${tomorrow}:${futureEnd}:${baseQuery.without_genres || ""}:${trackOrigin}`;
        const cachedTrack = cacheGet(UPCOMING_DISCOVER_CACHE, discCacheKey);
        if (cachedTrack.hit && cachedTrack.value) {
          return {
            mediaType: trackMediaType,
            isBrandNew,
            fromCnTrack: !!fromCnTrack,
            list: cachedTrack.value.slice(),
            anyOk: true,
            hadFailure: false
          };
        }
        const discFlightKey = `f_${discCacheKey}`;
        registerFlightCaller(discFlightKey, () => flightState.tier, TMDB_GATE, flightState.childFlights);
        const fetched = await dedupeFlight(discFlightKey, async () => {
          const list = [];
          let trackAnyOk = false;
          let trackHadFailure = false;
          const r1 = await fetchDiscoverTracked(
            trackMediaType,
            Object.assign({}, baseQuery, { page: 1 }),
            () => readFlightPriority(discFlightKey, flightState.tier),
            discFlightKey
          );
          if (!r1 || !r1.ok) {
            trackHadFailure = true;
            return { list, anyOk: false, hadFailure: true, fresh: false };
          }
          trackAnyOk = true;
          for (let i = 0; i < r1.results.length; i++) list.push(r1.results[i]);
          if (r1.results.length > 0 && (r1.totalPages === null || r1.totalPages >= 2)) {
            const r2 = await fetchDiscoverTracked(
              trackMediaType,
              Object.assign({}, baseQuery, { page: 2 }),
              () => readFlightPriority(discFlightKey, flightState.tier),
              discFlightKey
            );
            if (!r2 || !r2.ok) {
              trackHadFailure = true;
            } else {
              for (let i = 0; i < r2.results.length; i++) list.push(r2.results[i]);
            }
          }
          return { list, anyOk: trackAnyOk, hadFailure: trackHadFailure, fresh: !trackHadFailure };
        });
        if (fetched && fetched.fresh && Array.isArray(fetched.list)) {
          pendingTrackCacheWrites.push({ key: discCacheKey, list: fetched.list });
        }
        return {
          mediaType: trackMediaType,
          isBrandNew,
          fromCnTrack: !!fromCnTrack,
          list: fetched ? fetched.list : [],
          anyOk: !!(fetched && fetched.anyOk),
          hadFailure: !fetched || !!fetched.hadFailure
        };
      };

      const tasks = [];
      if (wantMovie) {
        tasks.push(
          fetchDiscoverTrack("movie", {
            language: "zh-CN",
            include_adult: false,
            sort_by: "popularity.desc",
            "primary_release_date.gte": tomorrow,
            "primary_release_date.lte": futureEnd
          }, false, false)
        );
      }
      if (wantTv) {
        const makeTvBrandNewQuery = (withOrigin) => {
          const q = {
            language: "zh-CN",
            include_adult: false,
            sort_by: "popularity.desc",
            without_genres: tvWithoutGenres,
            "first_air_date.gte": tomorrow,
            "first_air_date.lte": futureEnd
          };
          if (withOrigin) q.with_origin_country = withOrigin;
          return q;
        };
        const makeTvReturningQuery = (withOrigin) => {
          const q = {
            language: "zh-CN",
            include_adult: false,
            sort_by: "popularity.desc",
            without_genres: tvWithoutGenres,
            "air_date.gte": tomorrow,
            "air_date.lte": futureEnd
          };
          if (withOrigin) q.with_origin_country = withOrigin;
          return q;
        };
        if (regionMode === "cn") {
          tasks.push(
            fetchDiscoverTrack("tv", makeTvBrandNewQuery("CN|HK|TW|MO"), true, true),
            fetchDiscoverTrack("tv", makeTvReturningQuery("CN|HK|TW|MO"), false, true),
            fetchDiscoverTrack("tv", makeTvBrandNewQuery(""), true, false),
            fetchDiscoverTrack("tv", makeTvReturningQuery(""), false, false)
          );
        } else {
          tasks.push(
            fetchDiscoverTrack("tv", makeTvBrandNewQuery(""), true, false),
            fetchDiscoverTrack("tv", makeTvReturningQuery(""), false, false)
          );
        }
      }

      const outcomes = await Promise.all(tasks);
      const anyListOk = outcomes.some((o) => o && o.anyOk);
      const hadDiscoverFailure = outcomes.some((o) => !o || o.hadFailure);

      const mergeUniqueCodes = (target, codes) => {
        for (let i = 0; i < codes.length; i++) {
          if (target.indexOf(codes[i]) === -1) target.push(codes[i]);
        }
      };
      const mergedByUid = new Map();
      for (const o of outcomes) {
        if (!o || !Array.isArray(o.list)) continue;
        for (const it of o.list) {
          const numId = Number(it && it.id);
          if (!it || it.id === null || it.id === undefined || it.id === "" || !Number.isFinite(numId) || numId <= 0) continue;
          const title = o.mediaType === "tv"
            ? String(it.name || it.original_name || "").trim()
            : String(it.title || it.original_title || "").trim();
          if (!title) continue;
          if (!(it.poster_path || it.backdrop_path)) continue;
          const rawOrigins = o.mediaType === "tv" ? normalizeCountryCodes(it.origin_country) : [];
          const rawGenreIds = (o.mediaType === "tv" && Array.isArray(it.genre_ids))
            ? it.genre_ids.map((gid) => (typeof gid === "number" && isFinite(gid) && gid > 0) ? Math.floor(gid) : 0).filter(Boolean)
            : [];
          const uid = `${o.mediaType}:${numId}`;
          const pop = Number.isFinite(Number(it.popularity)) ? Number(it.popularity) : 0;
          const fa = o.mediaType === "tv" ? normalizeValidISODate(it.first_air_date) : "";
          const entryIsBrandNew = o.mediaType === "tv" && !!(o.isBrandNew || (fa && fa >= tomorrow && fa <= futureEnd));
          const prev = mergedByUid.get(uid);
          if (!prev) {
            const globalOrigins = o.fromCnTrack ? [] : rawOrigins.slice();
            const cnOrigins = o.fromCnTrack ? rawOrigins.slice() : [];
            const mergedGenreIds = [];
            mergeUniqueCodes(mergedGenreIds, rawGenreIds);
            mergedByUid.set(uid, {
              mediaType: o.mediaType,
              numId,
              raw: it,
              pop,
              isBrandNew: entryIsBrandNew,
              fromCnTrack: !!o.fromCnTrack,
              globalOrigins,
              cnOrigins,
              mergedGenreIds
            });
          } else {
            if (pop > prev.pop) {
              prev.raw = it;
              prev.pop = pop;
            }
            if (entryIsBrandNew) prev.isBrandNew = true;
            if (o.fromCnTrack) prev.fromCnTrack = true;
            mergeUniqueCodes(o.fromCnTrack ? prev.cnOrigins : prev.globalOrigins, rawOrigins);
            mergeUniqueCodes(prev.mergedGenreIds, rawGenreIds);
          }
        }
      }

      const movieEntries = [];
      const tvBrandNew = [];
      const tvReturning = [];
      for (const entry of mergedByUid.values()) {
        if (entry.mediaType === "movie") {
          movieEntries.push(entry);
        } else {
          // 全球轨地区优先于 CN 定向轨作为 Discover 地区兜底，确保详情地区缺失时国产剧与外国剧严格互斥
          const effOrigins = entry.globalOrigins.length > 0 ? entry.globalOrigins : entry.cnOrigins;
          entry.effectiveDiscOrigins = effOrigins;
          entry.rawLooksCn = effOrigins.some((c) => UPCOMING_CN_REGIONS.has(c));
          if (entry.isBrandNew) tvBrandNew.push(entry);
          else tvReturning.push(entry);
        }
      }

      const cmpPool = (a, b) => {
        if (b.pop !== a.pop) return b.pop - a.pop;
        return a.numId - b.numId;
      };
      movieEntries.sort(cmpPool);
      tvBrandNew.sort(cmpPool);
      tvReturning.sort(cmpPool);

      let mvIdx = 0;
      let bnIdx = 0;
      let retIdx = 0;
      const pickedEntries = [];
      const pullFrom = (arr, getIdx, setIdx, limit) => {
        let taken = 0;
        let idx = getIdx();
        while (idx < arr.length && taken < limit) {
          pickedEntries.push(arr[idx]);
          idx++;
          taken++;
        }
        setIdx(idx);
        return taken;
      };
      const pickBalancedPair = (bnArr, retArr, limit, bnCap, retCap) => {
        const out = [];
        let iBn = 0;
        let iRet = 0;
        while (iBn < bnArr.length && iBn < bnCap && out.length < limit) out.push(bnArr[iBn++]);
        while (iRet < retArr.length && iRet < retCap && out.length < limit) out.push(retArr[iRet++]);
        while (iBn < bnArr.length && out.length < limit) out.push(bnArr[iBn++]);
        while (iRet < retArr.length && out.length < limit) out.push(retArr[iRet++]);
        return out;
      };

      if (isMixed) {
        pullFrom(movieEntries, () => mvIdx, (v) => { mvIdx = v; }, 10);
        pullFrom(tvBrandNew, () => bnIdx, (v) => { bnIdx = v; }, 10);
        pullFrom(tvReturning, () => retIdx, (v) => { retIdx = v; }, 20);
        if (pickedEntries.length < maxItems) {
          pullFrom(tvReturning, () => retIdx, (v) => { retIdx = v; }, maxItems - pickedEntries.length);
        }
        if (pickedEntries.length < maxItems) {
          pullFrom(tvBrandNew, () => bnIdx, (v) => { bnIdx = v; }, maxItems - pickedEntries.length);
        }
        if (pickedEntries.length < maxItems) {
          pullFrom(movieEntries, () => mvIdx, (v) => { mvIdx = v; }, maxItems - pickedEntries.length);
        }
      } else if (regionMode === "cn" || regionMode === "overseas") {
        const isPrimaryFn = regionMode === "cn"
          ? ((e) => !!(e.fromCnTrack || e.rawLooksCn))
          : ((e) => !e.rawLooksCn);
        const primBn = tvBrandNew.filter(isPrimaryFn);
        const primRet = tvReturning.filter(isPrimaryFn);
        const secBn = tvBrandNew.filter((e) => !isPrimaryFn(e));
        const secRet = tvReturning.filter((e) => !isPrimaryFn(e));
        const primPicked = pickBalancedPair(primBn, primRet, maxItems, 16, 16);
        for (let i = 0; i < primPicked.length; i++) pickedEntries.push(primPicked[i]);
        // 统一反向纠错核验配额（至少 8 条），消除主池 31 条与 32 条间的边界突变
        const secBudget = Math.max(maxItems - primPicked.length, 8);
        const secHalf = Math.ceil(secBudget / 2);
        const secFill = pickBalancedPair(secBn, secRet, secBudget, secHalf, secBudget - secHalf);
        for (let i = 0; i < secFill.length; i++) pickedEntries.push(secFill[i]);
      } else if (wantTv) {
        pullFrom(tvBrandNew, () => bnIdx, (v) => { bnIdx = v; }, 16);
        pullFrom(tvReturning, () => retIdx, (v) => { retIdx = v; }, 16);
        if (pickedEntries.length < maxItems) {
          pullFrom(tvBrandNew, () => bnIdx, (v) => { bnIdx = v; }, maxItems - pickedEntries.length);
        }
        if (pickedEntries.length < maxItems) {
          pullFrom(tvReturning, () => retIdx, (v) => { retIdx = v; }, maxItems - pickedEntries.length);
        }
      } else {
        pullFrom(movieEntries, () => mvIdx, (v) => { mvIdx = v; }, maxItems);
      }

      const detailConc = flightState.tier === 0 ? 8 : 4;
      const qualified = [];
      let hadNullDetail = false;
      if (pickedEntries.length > 0) {
        const cands = pickedEntries.map((entry) => {
          const mt = entry.mediaType;
          const it = entry.raw;
          return {
            raw: it,
            mediaType: mt,
            numId: entry.numId,
            pop: entry.pop,
            isBrandNew: !!entry.isBrandNew,
            effectiveDiscOrigins: entry.effectiveDiscOrigins,
            mergedGenreIds: entry.mergedGenreIds,
            title: mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || ""),
            orig: mt === "tv" ? (it.original_name || "") : (it.original_title || ""),
            prePop: entry.pop
          };
        });
        const dets = await mapWithConcurrency(cands, detailConc, (c, idx) => {
          const getDetPrio = () => 10 + flightState.tier * 10 + Math.floor(idx / detailConc);
          return c.mediaType === "tv"
            ? fetchTvDetailInfo(c.raw.id, { priority: getDetPrio, skipSeasonScan: true, childFlights: flightState.childFlights })
            : fetchMovieDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights });
        });
        for (let i = 0; i < cands.length; i++) {
          const c = cands[i];
          const det = dets[i];
          if (!det) {
            hadNullDetail = true;
            continue;
          }
          let upDate = "";
          if (c.mediaType === "movie") {
            const detRel = normalizeValidISODate(det.releaseDate);
            if (detRel) {
              if (detRel >= tomorrow && detRel <= futureEnd) upDate = detRel;
            } else {
              const rawRel = normalizeValidISODate(c.raw.release_date);
              if (rawRel && rawRel >= tomorrow && rawRel <= futureEnd) upDate = rawRel;
            }
          } else {
            if (det.isCanceled) continue;
            if (regionMode !== "all") {
              if (classifyUpcomingDramaRegion(c.raw, det, c.effectiveDiscOrigins) !== regionMode) continue;
              const detGenres = (det && Array.isArray(det.genreIds)) ? det.genreIds : [];
              const discGenres = (c && Array.isArray(c.mergedGenreIds)) ? c.mergedGenreIds : [];
              if (detGenres.indexOf(16) !== -1 || discGenres.indexOf(16) !== -1) continue;
            }
            const detFirstAir = normalizeValidISODate(det.firstAirDate);
            const detPrem = normalizeValidISODate(det.upcomingPremiereDate);
            if (detFirstAir && detFirstAir > today) {
              if (detFirstAir >= tomorrow && detFirstAir <= futureEnd) upDate = detFirstAir;
            } else if (detFirstAir && detFirstAir <= today) {
              if (detPrem && detPrem >= tomorrow && detPrem <= futureEnd) upDate = detPrem;
            } else if (detPrem) {
              if (detPrem >= tomorrow && detPrem <= futureEnd) upDate = detPrem;
            } else if (!det.hasDetailScheduleEvidence && c.isBrandNew) {
              const rawFirstAir = normalizeValidISODate(c.raw.first_air_date);
              if (rawFirstAir && rawFirstAir >= tomorrow && rawFirstAir <= futureEnd) upDate = rawFirstAir;
            }
          }
          if (!upDate) continue;
          qualified.push({ c, det, upDate });
        }
      }

      const hadPartial = hadDiscoverFailure || hadNullDetail;
      if (!anyListOk || hadPartial) {
        throw new Error(formatUpstreamFailMessage("TMDB 定档片单请求失败"));
      }

      const mapped = qualified.map(({ c, det, upDate }) => ({
        built: buildVideoItem(c, c.mediaType, det, null, {
          upcomingMode: true,
          upcomingDate: upDate,
          isMixed,
          catKey,
          today,
          yest,
          tomorrow
        }),
        _sortDate: upDate,
        _pop: Number.isFinite(Number(c.raw.popularity)) ? Number(c.raw.popularity) : 0,
        _mediaType: c.mediaType,
        _numId: c.numId
      }));
      mapped.sort((a, b) => {
        if (a._sortDate !== b._sortDate) return a._sortDate < b._sortDate ? -1 : 1;
        if (b._pop !== a._pop) return b._pop - a._pop;
        if (a._mediaType !== b._mediaType) return a._mediaType === "movie" ? -1 : 1;
        return a._numId - b._numId;
      });

      const fullItems = mapped.slice(0, maxItems).map((e) => e.built.item);
      for (let i = 0; i < pendingTrackCacheWrites.length; i++) {
        const w = pendingTrackCacheWrites[i];
        cacheSet(UPCOMING_DISCOVER_CACHE, w.key, w.list, CATEGORY_TTL_MS);
      }
      if (fullItems.length > 0) {
        mapSetBounded(CATEGORY_CACHE, poolFlightKey, { ts: Date.now(), ttl: CATEGORY_TTL_MS, value: fullItems }, 120);
      }
      return fullItems;
    } finally {
      releaseCategoryFlight(poolFlightKey, flightState);
    }
  });

  return flightOutcome.slice((page - 1) * 16, page * 16);
}

// ==============================================================================
// Route A: 国内五大流媒体平台热榜（直连零 Cookie 热榜 API + TMDB with_networks 自动兜底）
// ==============================================================================
const PLATFORM_HTTP_TIMEOUT_MS = 5500;
const YOUKU_PROMO_NOISE_RE = /(?:热度榜|排行榜|正在热播|猜你在追|为你推荐|广告推荐|^广告$|限时免费|限免专区|VIP(?:会员|专享|限免|限时免费|抢先看)|开通(?:VIP|会员)|优酷会员|会员抢先看|(?:^|[\s·:：])会员专享|独播首播|新上线|付费超前点播|超前点播|限时特惠|首月特惠|连续包月|客户端下载|立即下载|扫码下载|优酷下载|传奇游戏|小游戏|游戏中心|游戏下载|页游|手游|(?:宠爱|悬疑|港|白夜|生花|优酷|合家欢|都市|喜剧|独播)剧场$)/i;
const YOUKU_SKIP_COMP_RE = /(?:即将上线|新片·即将|预告|片花|猜你在追|每日更新|广告)/;
const SPINOFF_WORD_RE = /(?:外传|前传|后传|别传|新传|大电影|剧场版)/;
const STATIC_CHART_PLATFORMS = new Set(["iqiyi", "youku", "bilibili"]);
const PLATFORM_TMDB_USED_PAGES = new Map();
const CN_PLATFORM_FLIGHT_STATE = new Map();

async function platformRequestRaw(method, url, body, opts, timeoutMs, priority, tag) {
  if (typeof Widget === "undefined" || !Widget.http) return null;
  const hasReqApi = typeof Widget.http.request === "function";
  if (method === "POST") {
    if (!hasReqApi && typeof Widget.http.post !== "function") return null;
  } else if (!hasReqApi && typeof Widget.http.get !== "function") {
    return null;
  }
  const ms = (typeof timeoutMs === "number" && isFinite(timeoutMs) && timeoutMs > 0)
    ? timeoutMs
    : PLATFORM_HTTP_TIMEOUT_MS;
  const execCapMs = hasReqApi ? (Math.min(40, Math.max(3, Math.ceil(ms / 1000))) * 1000 + 300) : ms;
  const prio = (typeof priority === "number" && isFinite(priority)) ? priority : 50;
  const effectiveTag = tag || (opts && opts._semTag) || null;
  const reqOpts = {
    headers: (opts && opts.headers) ? opts.headers : { "User-Agent": PC_UA },
    responseType: opts && opts.responseType
  };
  if (method === "GET" && opts && opts.params && typeof opts.params === "object") {
    reqOpts.params = opts.params;
  }
  try {
    const resp = await CN_PLATFORM_SEM(
      () => widgetHttpRequest(method, url, body, reqOpts, ms),
      execCapMs,
      null,
      prio,
      effectiveTag
    );
    if (!resp) return null;
    const status = extractHttpStatusFromResp(resp);
    if (status >= 400 || status < 0) return null;
    if (opts && opts.responseType === "text") {
      const raw = (resp.data !== undefined) ? resp.data : resp;
      return (typeof raw === "string" && raw.trim()) ? raw : null;
    }
    return parseJsonSafe(resp);
  } catch (e) {
    return null;
  }
}

async function platformHttpGet(url, opts, timeoutMs, priority, tag) {
  return platformRequestRaw("GET", url, null, opts, timeoutMs, priority, tag);
}

async function platformHttpPost(url, body, opts, timeoutMs, priority, tag) {
  return platformRequestRaw("POST", url, body, opts, timeoutMs, priority, tag);
}

function extractYear4(val) {
  const s = safeTrimString(val);
  if (!s) return "";
  const m = s.match(/(?:19|20)\d{2}/);
  return m ? m[0] : "";
}

function finalizeChartEntries(rawList) {
  const out = [];
  const seen = new Set();
  for (const entry of rawList || []) {
    const title = safeTrimString(entry && entry.title);
    if (!title) continue;
    const hint = entry.mediaTypeHint === "movie" ? "movie" : "tv";
    const key = `${hint}:${normalizeBase(title) || title}`;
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
    const arr = (b && Array.isArray(b.items)) ? b.items : [];
    const q = (b && b.quota > 0) ? b.quota : 0;
    if (arr.length > 0 && q > 0) {
      cleanBuckets.push({ items: arr, quota: q, idx: 0, taken: 0 });
    }
  }
  const out = [];
  const seenKeys = new Set();
  const pushUnique = (entry) => {
    const title = safeTrimString(entry && entry.title);
    if (!title) return false;
    const key = `${entry.mediaTypeHint || "tv"}:${normalizeBase(title) || title}`;
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    out.push(entry);
    return true;
  };

  while (out.length < maxTotal) {
    let bestBucket = null;
    let bestRatio = Infinity;
    for (const b of cleanBuckets) {
      if (b.taken < b.quota && b.idx < b.items.length) {
        const ratio = b.taken / b.quota;
        if (ratio < bestRatio) {
          bestRatio = ratio;
          bestBucket = b;
        }
      }
    }
    if (!bestBucket) break;
    const candidate = bestBucket.items[bestBucket.idx++];
    if (pushUnique(candidate)) {
      bestBucket.taken++;
    }
  }

  while (out.length < maxTotal) {
    let added = false;
    for (const b of cleanBuckets) {
      if (out.length >= maxTotal) break;
      if (b.idx < b.items.length) {
        const candidate = b.items[b.idx++];
        added = true;
        pushUnique(candidate);
      }
    }
    if (!added) break;
  }

  return out.map((entry, idx) => ({
    title: entry.title,
    year: entry.year || "",
    mediaTypeHint: entry.mediaTypeHint === "movie" ? "movie" : "tv",
    isAnime: !!entry.isAnime,
    isVariety: !!entry.isVariety,
    rankIdx: idx
  }));
}

function interleaveAllStaticBuckets(bucketSpecs) {
  let totalCap = 0;
  let weightSum = 0;
  for (const b of bucketSpecs || []) {
    if (!b || !Array.isArray(b.items)) continue;
    totalCap += b.items.length;
    weightSum += (b.weight || 0);
  }
  if (totalCap === 0 || weightSum === 0) return [];
  const scale = Math.max(1, Math.ceil(totalCap / weightSum));
  return interleavePlatformBuckets(
    bucketSpecs.map((b) => ({ items: b.items, quota: (b.weight || 0) * scale })),
    totalCap
  );
}

async function fetchTencentChannel(cid, mediaTypeHint, isAnime, isVariety, page, prio, semTag) {
  const url = "https://pbaccess.video.qq.com/trpc.universal_backend_service.page_server_rpc.PageServer/GetPageData?video_appid=1000005&vplatform=2";
  const pageIdx = String(Math.max(0, page - 1));
  const pageParams = {
    page_id: "channel_list_second_page",
    page_type: "operation",
    channel_id: cid,
    filter_params: "itype=-1&iarea=-1&iyear=-1&sort=75",
    page: pageIdx
  };
  const payload = {
    page_context: {},
    page_params: pageParams,
    page_bypass_params: {
      params: Object.assign({}, pageParams),
      scene: "operation",
      abtest_bypass_id: ""
    }
  };
  const headers = {
    "Content-Type": "application/json",
    Referer: "https://v.qq.com/",
    Origin: "https://v.qq.com",
    "User-Agent": PC_UA
  };
  const json = await platformHttpPost(url, JSON.stringify(payload), { headers }, PLATFORM_HTTP_TIMEOUT_MS, prio, semTag);
  if (!json || typeof json !== "object") return { ok: false, complete: false, items: [] };
  if (json.ret !== 0 && json.ret !== "0") {
    return { ok: false, complete: false, items: [] };
  }
  const modules = (json.data && json.data.module_list_datas !== undefined)
    ? json.data.module_list_datas
    : json.module_list_datas;
  if (!Array.isArray(modules)) return { ok: false, complete: false, items: [] };

  const items = [];
  for (const mod of modules) {
    const mdatas = (mod && Array.isArray(mod.module_datas)) ? mod.module_datas : [];
    for (const md of mdatas) {
      const idatas = (md && md.item_data_lists && Array.isArray(md.item_data_lists.item_datas))
        ? md.item_data_lists.item_datas
        : [];
      for (const item of idatas) {
        const ip = item && item.item_params;
        const title = safeTrimString(ip && ip.title);
        const itemCid = safeTrimString(ip && ip.cid);
        if (!title || !itemCid) continue;
        const year = extractYear4(ip.year) || extractYear4(ip.publish_date);
        items.push({ title, year, mediaTypeHint, isAnime, isVariety });
      }
    }
  }
  return { ok: true, complete: true, items: finalizeChartEntries(items) };
}

async function fetchTencentChart(mediaType, page, prio, semTag) {
  if (mediaType === "all") {
    const [tvRes, animeRes, varRes, mvRes] = await Promise.all([
      fetchTencentChannel("100113", "tv", false, false, page, prio, semTag),
      fetchTencentChannel("100119", "tv", true, false, page, prio, semTag),
      fetchTencentChannel("100109", "tv", false, true, page, prio, semTag),
      fetchTencentChannel("100173", "movie", false, false, page, prio, semTag)
    ]);
    const ok = tvRes.ok || animeRes.ok || varRes.ok || mvRes.ok;
    const complete = !!(tvRes.ok && animeRes.ok && varRes.ok && mvRes.ok);
    const items = interleavePlatformBuckets([
      { items: tvRes.items, quota: 8 },
      { items: animeRes.items, quota: 4 },
      { items: varRes.items, quota: 3 },
      { items: mvRes.items, quota: 5 }
    ], 20);
    return { ok, complete, items };
  }
  const specMap = {
    tv: ["100113", "tv", false, false],
    movie: ["100173", "movie", false, false],
    anime: ["100119", "tv", true, false],
    variety: ["100109", "tv", false, true]
  };
  const [cid, hint, isAnime, isVariety] = specMap[mediaType] || specMap.tv;
  const res = await fetchTencentChannel(cid, hint, isAnime, isVariety, page, prio, semTag);
  return { ok: res.ok, complete: res.ok, items: res.items.slice(0, 24) };
}

async function fetchIqiyiChart(mediaType, prio, semTag) {
  const catMap = { all: "-1", tv: "2", movie: "1", anime: "4", variety: "6" };
  const category_id = catMap[mediaType] || "-1";
  const url = "https://mesh.if.iqiyi.com/portal/pcw/rankList/comSecRankList";
  const json = await platformHttpGet(
    url,
    {
      params: { category_id },
      headers: { Referer: "https://www.iqiyi.com/", "User-Agent": PC_UA }
    },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  if (!json || typeof json !== "object") return { ok: false, complete: false, items: [] };
  if (json.code !== 0 && json.code !== "0" && json.code !== "A00000") {
    return { ok: false, complete: false, items: [] };
  }
  if (!json.data || !Array.isArray(json.data.items) || !json.data.items[0] || !Array.isArray(json.data.items[0].contents)) {
    return { ok: false, complete: false, items: [] };
  }
  const contents = json.data.items[0].contents;
  const rawItems = [];
  for (const it of contents) {
    if (!it) continue;
    const title = safeTrimString(it.title);
    if (!title) continue;
    const tagsText = Array.isArray(it.tags)
      ? it.tags.map(safeTrimString).filter(Boolean).join(" ")
      : safeTrimString(it.tags);
    const year = extractYear4(tagsText) || extractYear4(it.year);
    const channelId = Number(it.channelId || it.channel_id || 0);
    const mediaTypeHint = (mediaType === "movie" || channelId === 1 || /\b电影\b|电影/.test(tagsText)) ? "movie" : "tv";
    const isAnime = (mediaType === "anime" || channelId === 4);
    const isVariety = (mediaType === "variety" || channelId === 6);
    rawItems.push({ title, year, mediaTypeHint, isAnime, isVariety });
  }
  return { ok: true, complete: true, items: finalizeChartEntries(rawItems) };
}

function sanitizeJsonUndefined(str) {
  if (typeof str !== "string" || !str) return str;
  const out = [];
  let inString = false;
  let escaped = false;
  const len = str.length;
  for (let i = 0; i < len; ) {
    const ch = str[i];
    if (inString) {
      out.push(ch);
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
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
      while (j < len && /\s/.test(str[j])) j++;
      if (str[j] === "u" && str.slice(j, j + 9) === "undefined") {
        const after = str[j + 9];
        if (j + 9 === len || after === "," || after === "}" || after === "]" || /\s/.test(after)) {
          out.push(":null");
          i = j + 9;
          continue;
        }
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
  const eqIdx = html.indexOf("=", markerIdx + "window.__INITIAL_DATA__".length);
  if (eqIdx === -1) return null;
  const rest = html.slice(eqIdx + 1);
  const closeMatch = /<\/script\b/i.exec(rest);
  if (!closeMatch) return null;
  const rawBody = rest
    .slice(0, closeMatch.index)
    .trim()
    .replace(/;\s*$/, "")
    .trim();
  const jsonStr = sanitizeJsonUndefined(rawBody);
  if (!jsonStr) return null;
  try {
    const data = JSON.parse(jsonStr);
    return (data && typeof data === "object" && Array.isArray(data.moduleList)) ? data : null;
  } catch (e) {
    return null;
  }
}

async function fetchYoukuChannel(path, mediaTypeHint, isAnime, isVariety, prio, semTag) {
  const url = "https://www.youku.com/ku/" + path;
  const html = await platformHttpGet(
    url,
    {
      headers: { Referer: "https://www.youku.com/", "User-Agent": PC_UA },
      responseType: "text"
    },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  if (!html) return { ok: false, complete: false, items: [] };
  const data = parseYoukuInitialData(html);
  if (!data) return { ok: false, complete: false, items: [] };

  const expectedCat = {
    webtv: "电视剧",
    webmovie: "电影",
    webcomic: "动漫",
    webvariety: "综艺"
  }[path] || "";
  const rawItems = [];
  for (const mod of data.moduleList) {
    const comps = (mod && Array.isArray(mod.components)) ? mod.components : [];
    for (const comp of comps) {
      if (!comp) continue;
      const compTitle = safeTrimString(comp.title);
      if (compTitle && YOUKU_SKIP_COMP_RE.test(compTitle)) continue;
      const list = Array.isArray(comp.itemList)
        ? comp.itemList
        : (Array.isArray(comp.data) ? comp.data : []);
      for (const item of list) {
        if (!item || !item.action || item.action.type !== "JUMP_TO_SHOW") continue;
        const cat = safeTrimString(item.action.extra && item.action.extra.category);
        if (cat && expectedCat && cat !== expectedCat) continue;
        const title = safeTrimString(item.title);
        if (!title || !/[\u4e00-\u9fffA-Za-z0-9]/.test(title)) continue;
        if (YOUKU_PROMO_NOISE_RE.test(title)) continue;
        rawItems.push({ title, year: "", mediaTypeHint, isAnime, isVariety });
      }
    }
  }
  return { ok: true, complete: true, items: finalizeChartEntries(rawItems) };
}

async function fetchYoukuChart(mediaType, prio, semTag) {
  if (mediaType === "all") {
    const [tvRes, mvRes] = await Promise.all([
      fetchYoukuChannel("webtv", "tv", false, false, prio, semTag),
      fetchYoukuChannel("webmovie", "movie", false, false, prio, semTag)
    ]);
    const ok = tvRes.ok || mvRes.ok;
    const complete = !!(tvRes.ok && mvRes.ok);
    const items = interleaveAllStaticBuckets([
      { items: tvRes.items, weight: 12 },
      { items: mvRes.items, weight: 8 }
    ]);
    return { ok, complete, items };
  }
  const specMap = {
    tv: ["webtv", "tv", false, false],
    movie: ["webmovie", "movie", false, false],
    anime: ["webcomic", "tv", true, false],
    variety: ["webvariety", "tv", false, true]
  };
  const [path, hint, isAnime, isVariety] = specMap[mediaType] || specMap.tv;
  const res = await fetchYoukuChannel(path, hint, isAnime, isVariety, prio, semTag);
  return { ok: res.ok, complete: res.ok, items: res.items };
}

async function fetchMgtvChannel(cid, mediaTypeHint, isAnime, isVariety, page, prio, semTag) {
  const url = "https://pianku.api.mgtv.com/rider/list/pcweb/v3";
  const json = await platformHttpGet(
    url,
    {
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
    },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  if (!json || typeof json !== "object") return { ok: false, complete: false, items: [] };
  if (json.code !== 200 && json.code !== "200") {
    return { ok: false, complete: false, items: [] };
  }
  if (!json.data || !Array.isArray(json.data.hitDocs)) {
    return { ok: false, complete: false, items: [] };
  }
  const rawItems = [];
  for (const doc of json.data.hitDocs) {
    if (!doc) continue;
    const title = safeTrimString(doc.title);
    if (!title) continue;
    const year = extractYear4(doc.year);
    rawItems.push({ title, year, mediaTypeHint, isAnime, isVariety });
  }
  return { ok: true, complete: true, items: finalizeChartEntries(rawItems) };
}

async function fetchMgtvChart(mediaType, page, prio, semTag) {
  if (mediaType === "all") {
    const [varRes, tvRes, mvRes] = await Promise.all([
      fetchMgtvChannel("1", "tv", false, true, page, prio, semTag),
      fetchMgtvChannel("2", "tv", false, false, page, prio, semTag),
      fetchMgtvChannel("3", "movie", false, false, page, prio, semTag)
    ]);
    const ok = varRes.ok || tvRes.ok || mvRes.ok;
    const complete = !!(varRes.ok && tvRes.ok && mvRes.ok);
    const items = interleavePlatformBuckets([
      { items: varRes.items, quota: 8 },
      { items: tvRes.items, quota: 8 },
      { items: mvRes.items, quota: 4 }
    ], 20);
    return { ok, complete, items };
  }
  const specMap = {
    tv: ["2", "tv", false, false],
    movie: ["3", "movie", false, false],
    variety: ["1", "tv", false, true],
    anime: ["50", "tv", true, false]
  };
  const [cid, hint, isAnime, isVariety] = specMap[mediaType] || specMap.tv;
  const res = await fetchMgtvChannel(cid, hint, isAnime, isVariety, page, prio, semTag);
  return { ok: res.ok, complete: res.ok, items: res.items.slice(0, 24) };
}

async function fetchBilibiliChannel(seasonType, mediaTypeHint, isAnime, isVariety, prio, semTag) {
  const url = "https://api.bilibili.com/pgc/web/rank/list";
  const json = await platformHttpGet(
    url,
    {
      params: { day: "3", season_type: String(seasonType) },
      headers: { Referer: "https://www.bilibili.com/", "User-Agent": PC_UA }
    },
    PLATFORM_HTTP_TIMEOUT_MS,
    prio,
    semTag
  );
  if (!json || typeof json !== "object") return { ok: false, complete: false, items: [] };
  if (json.code !== 0 && json.code !== "0") {
    return { ok: false, complete: false, items: [] };
  }
  const list = (json.result && json.result.list !== undefined)
    ? json.result.list
    : (json.data && json.data.list);
  if (!Array.isArray(list)) return { ok: false, complete: false, items: [] };
  const rawItems = [];
  for (const it of list) {
    if (!it) continue;
    const title = safeTrimString(it.title);
    if (!title) continue;
    const year = extractYear4(it.year) || extractYear4(it.publish_time);
    rawItems.push({ title, year, mediaTypeHint, isAnime, isVariety });
  }
  return { ok: true, complete: true, items: finalizeChartEntries(rawItems) };
}

async function fetchBilibiliChart(mediaType, prio, semTag) {
  if (mediaType === "variety") {
    return { ok: true, complete: true, items: [] };
  }
  if (mediaType === "anime") {
    const [bangumiRes, guochuangRes] = await Promise.all([
      fetchBilibiliChannel("1", "tv", true, false, prio, semTag),
      fetchBilibiliChannel("4", "tv", true, false, prio, semTag)
    ]);
    const ok = bangumiRes.ok || guochuangRes.ok;
    const complete = !!(bangumiRes.ok && guochuangRes.ok);
    const items = interleaveAllStaticBuckets([
      { items: bangumiRes.items, weight: 10 },
      { items: guochuangRes.items, weight: 10 }
    ]);
    return { ok, complete, items };
  }
  if (mediaType === "all") {
    const [b1Res, b4Res, b5Res, b2Res] = await Promise.all([
      fetchBilibiliChannel("1", "tv", true, false, prio, semTag),
      fetchBilibiliChannel("4", "tv", true, false, prio, semTag),
      fetchBilibiliChannel("5", "tv", false, false, prio, semTag),
      fetchBilibiliChannel("2", "movie", false, false, prio, semTag)
    ]);
    const ok = b1Res.ok || b4Res.ok || b5Res.ok || b2Res.ok;
    const complete = !!(b1Res.ok && b4Res.ok && b5Res.ok && b2Res.ok);
    const items = interleaveAllStaticBuckets([
      { items: b1Res.items, weight: 7 },
      { items: b4Res.items, weight: 5 },
      { items: b5Res.items, weight: 4 },
      { items: b2Res.items, weight: 4 }
    ]);
    return { ok, complete, items };
  }
  const specMap = {
    tv: ["5", "tv", false, false],
    movie: ["2", "movie", false, false]
  };
  const [stype, hint, isAnime, isVariety] = specMap[mediaType] || specMap.tv;
  const res = await fetchBilibiliChannel(stype, hint, isAnime, isVariety, prio, semTag);
  return { ok: res.ok, complete: res.ok, items: res.items };
}

const PLATFORM_CHART_FETCHERS = {
  tencent: fetchTencentChart,
  iqiyi: fetchIqiyiChart,
  youku: fetchYoukuChart,
  mgtv: fetchMgtvChart,
  bilibili: fetchBilibiliChart
};

async function fetchLivePlatformChart(platform, mediaType, page, prioOrGetter, tagOrOpts) {
  if (platform === "bilibili" && mediaType === "variety") {
    return { ok: true, complete: true, items: [] };
  }
  const fetcher = PLATFORM_CHART_FETCHERS[platform];
  if (typeof fetcher !== "function") return { ok: false, complete: false, items: [] };

  const childSet = (tagOrOpts instanceof Set)
    ? tagOrOpts
    : ((tagOrOpts && typeof tagOrOpts === "object" && tagOrOpts.childFlights instanceof Set) ? tagOrOpts.childFlights : null);
  const semTag = (typeof tagOrOpts === "string")
    ? tagOrOpts
    : ((tagOrOpts && typeof tagOrOpts === "object" && typeof tagOrOpts.tag === "string") ? tagOrOpts.tag : null);

  if (STATIC_CHART_PLATFORMS.has(platform)) {
    const fullCacheKey = `pchartfull:${platform}:${mediaType}`;
    const start = (page - 1) * 20;
    const sliceForPage = (fullItems) =>
      fullItems.slice(start, start + 20).map((e, i) => Object.assign({}, e, { rankIdx: i }));
    const slicePriorEntries = (fullItems) =>
      start > 0 ? fullItems.slice(0, start).map((e) => Object.assign({}, e)) : [];

    const cached = cacheGet(PLATFORM_CHART_CACHE, fullCacheKey);
    if (cached.hit && Array.isArray(cached.value)) {
      return {
        ok: true,
        complete: true,
        fullCount: cached.value.length,
        items: sliceForPage(cached.value),
        priorEntries: slicePriorEntries(cached.value)
      };
    }

    const innerKey = `pf:${fullCacheKey}`;
    registerFlightCaller(innerKey, prioOrGetter, CN_PLATFORM_SEM, childSet);
    const flightRes = await dedupeFlight(innerKey, async () => {
      const recheck = cacheGet(PLATFORM_CHART_CACHE, fullCacheKey);
      if (recheck.hit && Array.isArray(recheck.value)) {
        return { ok: true, complete: true, fullItems: recheck.value };
      }
      let res;
      try {
        res = await fetcher(mediaType, readFlightPriority(innerKey, 50), innerKey);
      } catch (e) {
        return { ok: false, complete: false, fullItems: [] };
      }
      const ok = !!(res && res.ok);
      const complete = !!(res && res.ok && res.complete !== false);
      const fullItems = (res && Array.isArray(res.items)) ? res.items : [];
      if (ok && complete && fullItems.length > 0) {
        cacheSet(PLATFORM_CHART_CACHE, fullCacheKey, fullItems, CATEGORY_TTL_MS);
      }
      return { ok, complete, fullItems };
    });

    const fullItems = (flightRes && Array.isArray(flightRes.fullItems)) ? flightRes.fullItems : [];
    return {
      ok: !!(flightRes && flightRes.ok),
      complete: !!(flightRes && flightRes.complete),
      fullCount: fullItems.length,
      items: sliceForPage(fullItems),
      priorEntries: slicePriorEntries(fullItems)
    };
  }

  const cacheKey = `pchart:${platform}:${mediaType}:p${page}`;
  const cached = cacheGet(PLATFORM_CHART_CACHE, cacheKey);
  if (cached.hit && Array.isArray(cached.value)) {
    return { ok: true, complete: true, items: cached.value };
  }

  const prioVal = typeof prioOrGetter === "function" ? prioOrGetter() : prioOrGetter;
  let res;
  try {
    res = await fetcher(mediaType, page, prioVal, semTag);
  } catch (e) {
    return { ok: false, complete: false, items: [] };
  }
  const ok = !!(res && res.ok);
  const complete = !!(res && res.ok && res.complete !== false);
  const items = (res && Array.isArray(res.items)) ? res.items : [];
  if (ok && complete && items.length > 0) {
    cacheSet(PLATFORM_CHART_CACHE, cacheKey, items, CATEGORY_TTL_MS);
  }
  return { ok, complete, items };
}

function cleanPlatformTitle(rawTitle, mediaTypeHint) {
  let s = safeTrimString(rawTitle);
  if (!s) return "";
  s = stripBracketChunks(s);
  if (!s) return "";
  const preStrip = s;
  const extraSepMatch = s.match(/^(.{2,}?)[\s:：·\-—]+(?:特别篇|番外篇?|总集篇|先导片|花絮|幕后)[\s\S]*$/i);
  if (extraSepMatch && extraSepMatch[1].replace(/\s+/g, "").length >= 2) {
    s = extraSepMatch[1];
  } else {
    const compoundMatch = s.match(/^(.{2,}?)(?:特别篇|番外篇?|总集篇|先导片|幕后花絮|幕后特辑)[\s\S]*$/i);
    if (compoundMatch && compoundMatch[1].replace(/\s+/g, "").length >= 2) {
      s = compoundMatch[1];
    }
  }
  s = s.replace(/\s*(?:精编版|加长版|会员版|纯享版|完整版|未删减版|粤语版|国语版|中配版|原声版|配音版|重制版|抢先版|TV版|网络版|4K版|蓝光版|HD版)\s*$/gi, "");
  s = s.replace(/\s*年番(?:\s*\d+)?\s*$/i, "");
  if (mediaTypeHint === "movie") {
    s = s.replace(/\s*第\s*[零一二三四五六七八九十百\d]+\s*季[\s\S]*$/i, "");
  } else {
    s = s.replace(/\s*第\s*[零一二三四五六七八九十百\d]+\s*[季部][\s\S]*$/i, "");
    s = s.replace(/\s*(?:Season|Part|S)\s*\d+\s*$/i, "");
  }
  s = s.replace(/^[\s:：\-·—]+|[\s:：\-·—]+$/g, "").replace(/\s+/g, " ").trim();
  if (!s) {
    return preStrip.replace(/^[\s:：\-·—]+|[\s:：\-·—]+$/g, "").replace(/\s+/g, " ").trim();
  }
  return s;
}

function extractTrailingSequelNum(str) {
  const base = normalizeBase(str);
  if (!base || /(?:19|20)\d{2}$/.test(base)) return null;
  const m = base.match(/(\d{1,2})$/);
  return m ? parseInt(m[1], 10) : null;
}

function hasSequelMismatch(aStr, bStr, targetType) {
  if (hasConflictingPartOrSequel(aStr, bStr)) return true;
  const na = extractTrailingSequelNum(aStr);
  const nb = extractTrailingSequelNum(bStr);
  if (na !== null && nb !== null && na !== nb) return true;
  if (targetType === "movie" && ((na !== null) !== (nb !== null))) return true;
  return false;
}

function hasMultiEpisodeMarker(rawEpVal, extraText) {
  if (rawEpVal !== undefined && rawEpVal !== null && rawEpVal !== "") {
    const s = String(rawEpVal).trim();
    if (/^\d+$/.test(s)) {
      const n = parseInt(s, 10);
      if (!isNaN(n) && n > 1) return true;
    }
  }
  const txt = [rawEpVal, extraText].filter((x) => x !== undefined && x !== null && x !== "").join(" ");
  if (!txt) return false;
  const mUnit = txt.match(/(\d+)\s*[集期]/);
  if (mUnit && parseInt(mUnit[1], 10) > 1) return true;
  const ep = parseDoubanEpisodesText(txt);
  return !!((ep.totalEp && ep.totalEp > 1) || (ep.airedEp && ep.airedEp > 1));
}

function hasSpinoffMarker(str) {
  const s = safeTrimString(str);
  if (!s) return false;
  return /^.{2,}之[\u4e00-\u9fffA-Za-z0-9]{2,}/.test(s) || SPINOFF_WORD_RE.test(s);
}

function splitSubtitlePair(str) {
  const s = safeTrimString(str);
  if (!s) return null;
  const m = s.match(/^([^:：—\-]+?)\s*[:：—\-]\s*(.+)$/);
  if (m) {
    const head = m[1].trim();
    const tail = m[2].trim();
    return (head && tail) ? { head, tail } : null;
  }
  const stripped = stripBracketChunks(s).trim();
  if (!stripped) return null;
  const segs = stripped.split(/\s+/).filter(Boolean);
  if (segs.length >= 2) {
    const head = segs[0];
    const tail = segs.slice(1).join(" ").trim();
    if (/[\u4e00-\u9fff]/.test(head) && head.length >= 3 && tail) {
      return { head, tail };
    }
  }
  return null;
}

function hasSpinoffQualifierMismatch(queryStr, candTitle, candOrig) {
  const qStr = safeTrimString(queryStr);
  const cTitle = safeTrimString(candTitle);
  const cOrig = safeTrimString(candOrig);
  if (!qStr) return false;

  const zhiMatch = qStr.match(/^.{2,}之([\u4e00-\u9fffA-Za-z0-9]{2,})/);
  if (zhiMatch) {
    const suffixNorm = normalizeStrict(zhiMatch[1]);
    const cTitleNorm = normalizeStrict(cTitle);
    const cOrigNorm = normalizeStrict(cOrig);
    if (suffixNorm && !cTitleNorm.includes(suffixNorm) && !cOrigNorm.includes(suffixNorm)) {
      return true;
    }
  }

  const qHasWord = SPINOFF_WORD_RE.test(qStr);
  const cHasWord = SPINOFF_WORD_RE.test(cTitle) || SPINOFF_WORD_RE.test(cOrig);
  if (qHasWord && !cHasWord) return true;
  if (!qHasWord && SPINOFF_WORD_RE.test(cTitle)) return true;

  const subQ = splitSubtitlePair(qStr);
  if (subQ) {
    const hQ = normalizeBase(subQ.head);
    const tQ = normalizeBase(subQ.tail);
    if (hQ && tQ) {
      for (const candStr of [cTitle, cOrig]) {
        const subC = splitSubtitlePair(candStr);
        if (!subC) continue;
        const hC = normalizeBase(subC.head);
        const tC = normalizeBase(subC.tail);
        if (hC && hQ === hC && tC && !tQ.includes(tC) && !tC.includes(tQ)) {
          return true;
        }
      }
    }
  }
  return false;
}

function hasMultiEpisodeMarker(rawEpVal, extraText) {
  if (rawEpVal !== undefined && rawEpVal !== null && rawEpVal !== "") {
    const s = String(rawEpVal).trim();
    if (/^\d+$/.test(s)) {
      const n = parseInt(s, 10);
      if (!isNaN(n) && n > 1) return true;
    }
  }
  const txt = [rawEpVal, extraText].filter((x) => x !== undefined && x !== null && x !== "").join(" ");
  if (!txt) return false;
  const mUnit = txt.match(/(\d+)\s*[集期]/);
  if (mUnit && parseInt(mUnit[1], 10) > 1) return true;
  const ep = parseDoubanEpisodesText(txt);
  return !!((ep.totalEp && ep.totalEp > 1) || (ep.airedEp && ep.airedEp > 1));
}

function scorePlatformTmdbCandidate(entry, cleanTitle, targetType, cand) {
  if (!cand || !cand.id || !(cand.poster_path || cand.backdrop_path)) return 0;

  const gids = Array.isArray(cand.genre_ids) ? cand.genre_ids.map(Number) : [];
  const gidSet = new Set(gids);
  if (entry.isVariety) {
    if (!gidSet.has(10764) && !gidSet.has(10767)) return 0;
  } else if (entry.isAnime) {
    if (!gidSet.has(16)) return 0;
  } else if (targetType === "tv") {
    if (gidSet.has(16) || gidSet.has(10764) || gidSet.has(10767)) return 0;
  }

  const entryYear = entry.year ? parseInt(String(entry.year), 10) : NaN;
  const candDate = normalizeValidISODate(targetType === "movie" ? cand.release_date : cand.first_air_date);
  const candYear = candDate ? parseInt(candDate.slice(0, 4), 10) : NaN;
  if (!isNaN(entryYear) && !isNaN(candYear)) {
    if (targetType === "movie") {
      if (Math.abs(candYear - entryYear) > 2) return 0;
    } else {
      if (candYear > entryYear + 1) return 0;
      if (!entry.isAnime && !entry.isVariety && (entryYear - candYear) > 15) return 0;
    }
  }

  const candTitle = safeTrimString(targetType === "movie" ? cand.title : cand.name);
  const candOrig = safeTrimString(targetType === "movie" ? cand.original_title : cand.original_name);
  if (
    hasSequelMismatch(cleanTitle, candTitle, targetType) &&
    (!candOrig || hasSequelMismatch(cleanTitle, candOrig, targetType))
  ) {
    return 0;
  }

  const rawClean = stripBracketChunks(entry.title);
  const matchTier = Math.max(
    titleMatchStrength(cleanTitle, candTitle, candOrig),
    rawClean ? titleMatchStrength(rawClean, candTitle, candOrig) : 0
  );
  if (matchTier <= 0) return 0;

  const qStrict = normalizeStrict(cleanTitle);
  const isStrictExact = !!(qStrict && (qStrict === normalizeStrict(candTitle) || (candOrig && qStrict === normalizeStrict(candOrig))));
  if (!isStrictExact && hasSpinoffQualifierMismatch(cleanTitle, candTitle, candOrig)) {
    return 0;
  }

  if (matchTier === 1) {
    if (isNaN(entryYear) || isNaN(candYear) || Math.abs(candYear - entryYear) > 1) {
      return 0;
    }
    const qBase = normalizeBase(cleanTitle);
    const cBases = [normalizeBase(candTitle), normalizeBase(candOrig)].filter(Boolean);
    let bestRatio = 0;
    for (const cb of cBases) {
      const minLen = Math.min(qBase.length, cb.length);
      const maxLen = Math.max(qBase.length, cb.length);
      if (maxLen > 0) bestRatio = Math.max(bestRatio, minLen / maxLen);
    }
    if (bestRatio < 0.78) return 0;
  }

  let score = matchTier * 100;
  if (!isNaN(entryYear) && !isNaN(candYear)) {
    const yearDiff = Math.abs(entryYear - candYear);
    if (yearDiff === 0) score += 25;
    else if (yearDiff <= 1) score += 18;
    else if (yearDiff <= 3) score += 10;
    else score += 2;
  } else if (!isNaN(candYear)) {
    score += 5;
  }
  score += Math.min(15, Math.log10((cand.popularity || 0) + 1) * 5);
  if (cand.vote_count > 0) score += 2;
  return score;
}

async function resolvePlatformEntryTracked(entry, priorityOrGetter, tagOrOpts) {
  const entryTitle = safeTrimString(entry && entry.title);
  if (!entryTitle) return { match: null, failed: false };
  const targetType = entry.mediaTypeHint === "movie" ? "movie" : "tv";
  const cleanTitle = cleanPlatformTitle(entryTitle, targetType);
  if (!cleanTitle) return { match: null, failed: false };

  const entryYear = safeTrimString(entry.year);
  const cacheKey = `${targetType}:${normalizeStrict(cleanTitle)}:${entryYear}:${entry.isAnime ? 1 : 0}:${entry.isVariety ? 1 : 0}`;
  const cached = cacheGet(PLATFORM_TMDB_MATCH_CACHE, cacheKey);
  if (cached.hit) return { match: cached.value, failed: false };

  const innerKey = `ptmdb:${cacheKey}`;
  const childSet = (tagOrOpts instanceof Set)
    ? tagOrOpts
    : ((tagOrOpts && typeof tagOrOpts === "object" && tagOrOpts.childFlights instanceof Set) ? tagOrOpts.childFlights : null);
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
    if (!resp || !Array.isArray(resp.results)) {
      return { match: null, failed: true };
    }
    const pickBest = (list) => {
      let best = null;
      let bestScore = 0;
      for (const cand of list) {
        const s = scorePlatformTmdbCandidate(entry, cleanTitle, targetType, cand);
        if (s > bestScore) {
          bestScore = s;
          best = cand;
        }
      }
      return best;
    };

    let bestCand = pickBest(resp.results);
    if (bestCand === null && targetType === "tv" && !hasSpinoffMarker(cleanTitle)) {
      const qStrict = normalizeStrict(cleanTitle);
      const colonHead = extractMainBeforeColon(cleanTitle);
      const segHead = extractFirstSegment(cleanTitle);
      const mainPrefix = (colonHead && normalizeStrict(colonHead) !== qStrict)
        ? colonHead
        : ((segHead && normalizeStrict(segHead) !== qStrict) ? segHead : "");
      if (mainPrefix) {
        const resp2 = await tmdbGetSafe(
          endpoint,
          { query: mainPrefix, language: "zh-CN", include_adult: false, page: 1 },
          6000,
          readFlightPriority(innerKey, 60),
          innerKey
        );
        if (!resp2 || !Array.isArray(resp2.results)) {
          return { match: null, failed: true };
        }
        bestCand = pickBest(resp2.results);
      }
    }

    const match = bestCand ? { mediaType: targetType, raw: bestCand } : null;
    cacheSet(
      PLATFORM_TMDB_MATCH_CACHE,
      cacheKey,
      match,
      match ? CACHE_TTL_MS : NEG_CACHE_TTL_MS
    );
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
    if (pNum < page && Array.isArray(entry.tmdbPages)) {
      for (const tp of entry.tmdbPages) used.add(tp);
    }
  }
  if (rec.pages.size === 0) PLATFORM_TMDB_USED_PAGES.delete(seenKey);
  return used;
}

function recordUsedTmdbPages(seenKey, page, tmdbPages, ts) {
  const now = ts || Date.now();
  let rec = PLATFORM_TMDB_USED_PAGES.get(seenKey);
  if (!rec || !(rec.pages instanceof Map)) {
    rec = { pages: new Map() };
  }
  if (rec.pages.has(page)) rec.pages.delete(page);
  for (const pNum of Array.from(rec.pages.keys())) {
    if (pNum > page) rec.pages.delete(pNum);
  }
  mapSetBounded(rec.pages, page, { ts: now, tmdbPages: Array.isArray(tmdbPages) ? tmdbPages : [] }, 500);
  mapSetBounded(PLATFORM_TMDB_USED_PAGES, seenKey, rec, 120);
}

async function fetchPlatformTmdbFallback(platform, mediaType, tmdbPage, today, discoverPrio, tag) {
  const netId = CN_PLATFORM_NETWORK_IDS[platform] || CN_PLATFORM_NETWORK_IDS.tencent;
  const semTag = tag || null;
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
    const tvQuery = {
      language: "zh-CN",
      include_adult: false,
      with_networks: netId,
      sort_by: "popularity.desc",
      page: tmdbPage
    };
    const [tvRes, mvRes] = await Promise.all([
      fetchDiscoverTracked("tv", tvQuery, discoverPrio, semTag),
      fetchDiscoverTracked("movie", movieQuery, discoverPrio, semTag)
    ]);
    const tvItems = (tvRes && Array.isArray(tvRes.results))
      ? tvRes.results.filter((r) => r && r.id && (r.poster_path || r.backdrop_path)).map((r) => ({ mediaType: "tv", raw: r }))
      : [];
    const mvItems = (mvRes && Array.isArray(mvRes.results))
      ? mvRes.results.filter((r) => r && r.id && (r.poster_path || r.backdrop_path)).map((r) => ({ mediaType: "movie", raw: r }))
      : [];
    const pickedTv = tvItems.slice(0, 14);
    const pickedMv = mvItems.slice(0, 6);
    const combined = [];
    let ti = 0;
    let mi = 0;
    while (ti < pickedTv.length || mi < pickedMv.length) {
      if (ti < pickedTv.length && (mi >= pickedMv.length || (ti * 6) <= (mi * 14))) {
        combined.push(pickedTv[ti++]);
      } else if (mi < pickedMv.length) {
        combined.push(pickedMv[mi++]);
      }
    }
    let extraTv = 14;
    let extraMv = 6;
    while (combined.length < 20 && (extraTv < tvItems.length || extraMv < mvItems.length)) {
      if (extraTv < tvItems.length) combined.push(tvItems[extraTv++]);
      if (combined.length < 20 && extraMv < mvItems.length) combined.push(mvItems[extraMv++]);
    }
    return {
      ok: !!(tvRes && tvRes.ok && mvRes && mvRes.ok),
      anyOk: !!((tvRes && tvRes.ok) || (mvRes && mvRes.ok)),
      items: combined
    };
  }
  const genreFilter = mediaType === "anime"
    ? { with_genres: "16" }
    : (mediaType === "variety"
        ? { with_genres: "10764|10767" }
        : { without_genres: "16,10764,10767" });
  const query = Object.assign({
    language: "zh-CN",
    include_adult: false,
    with_networks: netId,
    sort_by: "popularity.desc",
    page: tmdbPage
  }, genreFilter);
  const res = await fetchDiscoverTracked("tv", query, discoverPrio, semTag);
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
  const page = parseSafePage(options && options.page);
  const today = todayISO();
  const yest = yesterdayISO();
  const todayYear = today.slice(0, 4);
  const seenKey = `cnplat:${platform}:${mediaType}`;
  const flightKey = `${seenKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) {
    return catCached.value;
  }

  const platTag = `plat:${flightKey}`;
  const discTag = `disc:${flightKey}`;

  const existingFlight = IN_FLIGHT.has(flightKey);
  let flightState = CN_PLATFORM_FLIGHT_STATE.get(flightKey);
  if (flightState && existingFlight) {
    if (catTier < flightState.tier) {
      flightState.tier = catTier;
      if (typeof CN_PLATFORM_SEM.promote === "function") {
        CN_PLATFORM_SEM.promote(platTag, catTier * 10);
      }
      if (typeof TMDB_GATE.promote === "function") {
        TMDB_GATE.promote(discTag, catTier === 0 ? 0 : (10 + catTier * 10));
      }
      promoteJoinedInnerFlights(flightState.childFlights);
    }
  } else if (!existingFlight) {
    flightState = { tier: catTier, childFlights: new Set() };
    CN_PLATFORM_FLIGHT_STATE.set(flightKey, flightState);
  }

  return dedupeFlight(flightKey, async () => {
    try {
      const isMixed = mediaType === "all";
      const DETAIL_LIMIT = 20;
      const PRECISION_LIMIT = 16;
      const getPlatPrio = () => flightState.tier * 10;
      const getSearchPrio = () => (flightState.tier === 0 ? 5 : (10 + flightState.tier * 10));
      const getDiscoverPrio = () => (flightState.tier === 0 ? 0 : (10 + flightState.tier * 10));
      const getDetailPrioBase = () => (flightState.tier === 0 ? 10 : (11 + flightState.tier * 10));
      const getPrecPrioBase = () => 100 + flightState.tier * 10;

      const liveRes = await fetchLivePlatformChart(platform, mediaType, page, getPlatPrio, {
        tag: platTag,
        childFlights: flightState.childFlights
      });
      const hadLiveHttpFailure = !liveRes.ok || liveRes.complete === false;
      const entriesToResolve = (liveRes.items || []).slice(0, 24);

      const resolvedList = entriesToResolve.length > 0
        ? await mapWithConcurrency(
            entriesToResolve,
            4,
            (entry) => resolvePlatformEntryTracked(entry, getSearchPrio, flightState.childFlights)
          )
        : [];
      const hadSearchFailure = resolvedList.some((r) => r && r.failed);

      await waitForEarlierPages(seenKey, page);
      const seqBeforeFilter = getMaxLowerPageSeq(seenKey, page);
      const priorIds = getPriorSeenIds(seenKey, page);
      const persistedPriorIds = await loadPersistedPriorSeenIds(seenKey, page);
      for (const pid of persistedPriorIds) priorIds.add(pid);
      const priorTmdbPages = getPriorUsedTmdbPages(seenKey, page);
      const priorStaticEntries = Array.isArray(liveRes.priorEntries)
        ? liveRes.priorEntries.map((pe) => {
            const targetType = pe && pe.mediaTypeHint === "movie" ? "movie" : "tv";
            const cleanT = cleanPlatformTitle(pe && pe.title, targetType);
            return cleanT ? { entry: pe, cleanTitle: cleanT, targetType } : null;
          }).filter(Boolean)
        : [];
      const matchesPriorStaticEntry = (cand, mt) => {
        if (!priorStaticEntries.length || !cand) return false;
        for (let pi = 0; pi < priorStaticEntries.length; pi++) {
          const pe = priorStaticEntries[pi];
          if (pe.targetType !== mt) continue;
          if (scorePlatformTmdbCandidate(pe.entry, pe.cleanTitle, mt, cand) > 0) return true;
        }
        return false;
      };

      const seenUids = new Set();
      const primaryCandidates = [];

      for (let i = 0; i < entriesToResolve.length && primaryCandidates.length < DETAIL_LIMIT; i++) {
        const entry = entriesToResolve[i];
        const res = resolvedList[i];
        const match = res && res.match;
        if (!match || !match.raw || !match.raw.id) continue;
        if (!(match.raw.poster_path || match.raw.backdrop_path)) continue;
        const uid = `${match.mediaType}:${match.raw.id}`;
        if (priorIds.has(uid) || seenUids.has(uid) || matchesPriorStaticEntry(match.raw, match.mediaType)) continue;
        seenUids.add(uid);
        const mt = match.mediaType;
        const it = match.raw;
        primaryCandidates.push({
          raw: it,
          mediaType: mt,
          title: mt === "tv" ? (it.name || it.original_name || entry.title) : (it.title || it.original_title || entry.title),
          orig: mt === "tv" ? (it.original_name || "") : (it.original_title || ""),
          entryYear: entry.year || "",
          isAnime: !!entry.isAnime,
          isVariety: (mediaType === "variety") || !!entry.isVariety || (Array.isArray(it.genre_ids) && (it.genre_ids.includes(10764) || it.genre_ids.includes(10767))),
          isFromPrimary: true
        });
      }

      for (const c of primaryCandidates) {
        const rawDate = normalizeValidISODate(c.mediaType === "tv" ? c.raw.first_air_date : c.raw.release_date);
        c.rawDate = rawDate;
        c.firstYear = rawDate.slice(0, 4);
        c.latestYear = c.mediaType === "tv" ? todayYear : c.firstYear;
        c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, c.mediaType, null);
      }

      const detailConc = flightState.tier === 0 ? 8 : 4;
      const primaryDetails = primaryCandidates.length > 0
        ? await mapWithConcurrency(primaryCandidates, detailConc, (c, idx) => {
            const getDetPrio = () => getDetailPrioBase() + Math.floor(idx / detailConc);
            return c.mediaType === "tv"
              ? fetchTvDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights })
              : fetchMovieDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights });
          })
        : [];

      const platNetId = CN_PLATFORM_NETWORK_IDS[platform] || "";
      let candidates = [];
      let details = [];
      for (let i = 0; i < primaryCandidates.length; i++) {
        const c = primaryCandidates[i];
        const det = primaryDetails[i];
        if (c.isFromPrimary && c.mediaType === "tv" && c.entryYear && det) {
          const entryY = parseInt(c.entryYear, 10);
          const firstRaw = det.firstAirDate || c.firstYear || "";
          const firstY = firstRaw ? parseInt(String(firstRaw).slice(0, 4), 10) : NaN;
          const latestAirY = det.airDate ? parseInt(det.airDate.slice(0, 4), 10) : NaN;
          const nextAirY = det.nextAirDate ? parseInt(det.nextAirDate.slice(0, 4), 10) : NaN;
          const maxKnownY = Math.max(
            isNaN(firstY) ? 0 : firstY,
            isNaN(latestAirY) ? 0 : latestAirY,
            isNaN(nextAirY) ? 0 : nextAirY
          );
          const netIds = Array.isArray(det.networkIds) ? det.networkIds : [];
          const hasConflictingNet = !!(platNetId && netIds.length > 0 && !netIds.includes(platNetId));
          if (
            !isNaN(entryY) &&
            maxKnownY > 0 &&
            ((entryY - maxKnownY) > 3 || (hasConflictingNet && (entryY - maxKnownY) > 1))
          ) {
            continue;
          }
        }
        candidates.push(c);
        details.push(det);
      }

      const bandStart = (page - 1) * 2 + 1;
      const bandEnd = Math.min(500, bandStart + 1);
      let hadDiscoverFailure = false;
      let anyFallbackOk = false;
      const usedTmdbPages = [];
      const fallbackCandidates = [];
      for (let nextTp = bandStart; (candidates.length + fallbackCandidates.length) < 12 && nextTp <= bandEnd; nextTp++) {
        if (priorTmdbPages.has(nextTp)) continue;
        const fbRes = await fetchPlatformTmdbFallback(platform, mediaType, nextTp, today, getDiscoverPrio(), discTag);
        if (fbRes.anyOk) anyFallbackOk = true;
        if (!fbRes.ok) hadDiscoverFailure = true;
        else usedTmdbPages.push(nextTp);
        for (const entry of fbRes.items) {
          if ((candidates.length + fallbackCandidates.length) >= DETAIL_LIMIT) break;
          const it = entry && entry.raw;
          if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
          const mt = entry.mediaType;
          const uid = `${mt}:${it.id}`;
          if (priorIds.has(uid) || seenUids.has(uid) || matchesPriorStaticEntry(it, mt)) continue;
          const fbTitle = mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "");
          const fbOrig = mt === "tv" ? (it.original_name || "") : (it.original_title || "");
          seenUids.add(uid);
          fallbackCandidates.push({
            raw: it,
            mediaType: mt,
            title: fbTitle,
            orig: fbOrig,
            isVariety: (mediaType === "variety") || (Array.isArray(it.genre_ids) && (it.genre_ids.includes(10764) || it.genre_ids.includes(10767))),
            isFromPrimary: false
          });
        }
        if (fbRes.ok && fbRes.items.length === 0) break;
      }

      for (const c of fallbackCandidates) {
        const rawDate = normalizeValidISODate(c.mediaType === "tv" ? c.raw.first_air_date : c.raw.release_date);
        c.rawDate = rawDate;
        c.firstYear = rawDate.slice(0, 4);
        c.latestYear = c.mediaType === "tv" ? todayYear : c.firstYear;
        c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, c.mediaType, null);
      }

      const fallbackDetails = fallbackCandidates.length > 0
        ? await mapWithConcurrency(fallbackCandidates, detailConc, (c, idx) => {
            const getDetPrio = () => getDetailPrioBase() + Math.floor((candidates.length + idx) / detailConc);
            return c.mediaType === "tv"
              ? fetchTvDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights })
              : fetchMovieDetailInfo(c.raw.id, { priority: getDetPrio, childFlights: flightState.childFlights });
          })
        : [];
      candidates = candidates.concat(fallbackCandidates);
      details = details.concat(fallbackDetails);
      const hadAnyDetailFailure = details.some((d) => !d || d._partial);

      const missIndices = [];
      for (let i = 0; i < candidates.length; i++) {
        const det = details[i];
        const c = candidates[i];
        if (c.mediaType === "tv" && det) {
          if (det.airDate) c.latestYear = det.airDate.slice(0, 4) || c.latestYear;
          c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, "tv", det.season || null);
        }
        const needSeasonScore = (c.mediaType === "tv" && det && det.season && c.dbInfo && !c.dbInfo.scoreExactSeason);
        if (missIndices.length < PRECISION_LIMIT && (!c.dbInfo || !c.dbInfo.score || needSeasonScore)) {
          missIndices.push(i);
        }
      }

      const precConc = flightState.tier === 0 ? 5 : 3;
      const precisionDouban = missIndices.length > 0
        ? await mapWithConcurrency(missIndices, precConc, (idx, orderIdx) => {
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
              needEp: c.mediaType === "tv",
              priority: () => getPrecPrioBase() + Math.floor(orderIdx / precConc),
              childFlights: flightState.childFlights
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
          isVariety: !!c.isVariety,
          isMixed,
          catKey: "cnPlatformCharts",
          _windowTier: 0,
          minReliableVotes: c.mediaType === "tv" ? 2 : 3,
          today,
          yest
        });
      });

      let finalItems = mapped.map((e) => e.item);
      const seqAfterBuild = getMaxLowerPageSeq(seenKey, page);
      let lowerPageAdvanced = false;
      if (page > 1 && seqAfterBuild > seqBeforeFilter) {
        lowerPageAdvanced = true;
        const latestPriorIds = getPriorSeenIds(seenKey, page);
        for (const pid of persistedPriorIds) latestPriorIds.add(pid);
        finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
      }

      const cacheNow = Date.now();
      if (finalItems.length > 0) {
        if (!hadLiveHttpFailure && !hadSearchFailure && !hadDiscoverFailure && !hadAnyDetailFailure && !lowerPageAdvanced) {
          const baseCatTtl = hasPendingUpgrade ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS;
          const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl));
          mapSetBounded(CATEGORY_CACHE, flightKey, { ts: cacheNow, ttl: catTtl, value: finalItems }, 120);
        }
        const finalPageIds = finalItems.map((it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`);
        recordPageSeenIds(seenKey, page, finalPageIds, cacheNow);
        recordUsedTmdbPages(seenKey, page, usedTmdbPages, cacheNow);
        await savePersistedPageSeenIds(seenKey, page, finalPageIds, cacheNow);
      }
      await flushPersistedScores();
      const livePathOk = !!(liveRes.ok && !hadSearchFailure);
      if (finalItems.length === 0 && !livePathOk && !anyFallbackOk) {
        throw new Error(formatUpstreamFailMessage("平台热榜与 TMDB 兜底请求均失败"));
      }
      return finalItems;
    } finally {
      if (flightState && flightState.childFlights) {
        flightState.childFlights.clear();
      }
      if (CN_PLATFORM_FLIGHT_STATE.get(flightKey) === flightState) {
        CN_PLATFORM_FLIGHT_STATE.delete(flightKey);
      }
    }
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
      precisionLimit: 12,
      priorityTier: p._priorityTier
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
        precisionLimit: 12,
        priorityTier: p._priorityTier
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
        precisionLimit: 12,
        priorityTier: p._priorityTier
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
        precisionLimit: 12,
        priorityTier: p._priorityTier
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
    }, { catKey: "overseasMovie", page: p.page, excludeCN: true, minReliableVotes: 4, sortMode: p.sort_mode, precisionLimit: 14, priorityTier: p._priorityTier });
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
      precisionLimit: 12,
      priorityTier: p._priorityTier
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
      precisionLimit: 12,
      priorityTier: p._priorityTier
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
    }, { catKey: "cnDrama", page: p.page, excludeCN: false, minReliableVotes: 2, sortMode: p.sort_mode, precisionLimit: 12, priorityTier: p._priorityTier });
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
    }, { catKey: "cnMovie", page: p.page, excludeCN: false, minReliableVotes: 3, sortMode: p.sort_mode, precisionLimit: 12, priorityTier: p._priorityTier });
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
        precisionLimit: 12,
        priorityTier: p._priorityTier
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
        precisionLimit: 12,
        priorityTier: p._priorityTier
      });
    }
    return await queryMixedCategory(
      "hkTw",
      tvBase,
      movieBase,
      { scope: "all", page: p.page, hotWindowDays: 180, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 12, priorityTier: p._priorityTier }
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
      precisionLimit: 10,
      priorityTier: p._priorityTier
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
    }, { catKey: "cnAnime", page: p.page, excludeCN: false, minReliableVotes: 2, sortMode: p.sort_mode, detailLimit: 16, precisionLimit: 10, priorityTier: p._priorityTier });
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
      }, { catKey: "documentary", page: p.page, hotWindowDays: 365, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 10, priorityTier: p._priorityTier });
    }
    if (docType === "movie") {
      return await queryHotAndLatest("movie", {
        with_genres: "99",
        "vote_count.gte": minVotes
      }, { catKey: "documentary", page: p.page, hotWindowDays: 365, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 10, priorityTier: p._priorityTier });
    }
    return await queryMixedCategory(
      "documentary",
      { with_genres: "99", without_genres: "10763,10766", "vote_count.gte": minVotes },
      { with_genres: "99", "vote_count.gte": minVotes },
      { scope: "all", page: p.page, hotWindowDays: 365, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 10, priorityTier: p._priorityTier }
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
    }, { catKey: "cnVariety", page: p.page, excludeCN: false, isVariety: true, minReliableVotes: 2, sortMode: p.sort_mode, detailLimit: 16, precisionLimit: 10, priorityTier: p._priorityTier });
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
      precisionLimit: 10,
      priorityTier: p._priorityTier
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
    }, { catKey: "kidsAnimation", page: p.page, excludeCN: false, hotWindowDays: 150, minReliableVotes: 2, sortMode: p.sort_mode, detailLimit: 16, precisionLimit: 10, priorityTier: p._priorityTier });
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
      precisionLimit: 10,
      priorityTier: p._priorityTier
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[classicMasterpieces] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function upcomingCnDrama(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryUpcomingReleases({
      page: p.page,
      mediaType: "tv",
      regionMode: "cn",
      daysAhead: p.days_ahead,
      priorityTier: p._priorityTier
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[upcomingCnDrama] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function upcomingOverseasDrama(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryUpcomingReleases({
      page: p.page,
      mediaType: "tv",
      regionMode: "overseas",
      daysAhead: p.days_ahead,
      priorityTier: p._priorityTier
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[upcomingOverseasDrama] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function upcomingReleases(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryUpcomingReleases({
      page: p.page,
      mediaType: p.media_type,
      regionMode: "all",
      daysAhead: p.days_ahead,
      priorityTier: p._priorityTier
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[upcomingReleases] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

async function cnPlatformCharts(params = {}) {
  try {
    const p = (params && typeof params === "object") ? params : {};
    return await queryCnPlatformCharts({
      page: p.page,
      platform: p.platform,
      mediaType: p.media_type,
      priorityTier: p._priorityTier
    });
  } catch (error) {
    console.error(`${LOG_PREFIX}[cnPlatformCharts] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

const BANNER_PARAM_WHITELIST = {
  weeklyOnAir: ["scope", "min_votes"],
  recentTopRated: ["min_votes"],
  overseasMovieLatest: ["min_votes", "sort_mode"],
  overseasDramaLatest: ["region", "min_votes", "sort_mode"],
  jpKrDramaLatest: ["region", "min_votes", "sort_mode"],
  cnDramaLatest: ["min_votes", "sort_mode"],
  cnMovieLatest: ["min_votes", "sort_mode"],
  hkTwLatest: ["min_votes", "sort_mode"],
  overseasAnimeLatest: ["region", "min_votes", "sort_mode"],
  cnAnimeLatest: ["min_votes", "sort_mode"],
  documentaryLatest: ["doc_type", "min_votes", "sort_mode"],
  cnVarietyLatest: ["min_votes", "sort_mode"],
  overseasVarietyLatest: ["region", "min_votes", "sort_mode"],
  kidsAnimationLatest: ["min_votes", "sort_mode"],
  classicMasterpieces: ["genre", "daily_rotate"],
  upcomingCnDrama: ["days_ahead"],
  upcomingOverseasDrama: ["days_ahead"],
  upcomingReleases: ["days_ahead"],
  cnPlatformCharts: ["platform", "media_type"]
};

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
      upcomingCnDrama,
      upcomingOverseasDrama,
      upcomingReleases,
      cnPlatformCharts
    };
    const reqCat = p.category;
    const category = (typeof reqCat === "string" && Object.prototype.hasOwnProperty.call(handlers, reqCat))
      ? reqCat
      : "recentTopRated";
    const forwardParams = {
      page: p.page || 1,
      _priorityTier: 0
    };
    const allowedKeys = Object.prototype.hasOwnProperty.call(BANNER_PARAM_WHITELIST, category)
      ? BANNER_PARAM_WHITELIST[category]
      : [];
    for (let i = 0; i < allowedKeys.length; i++) {
      const k = allowedKeys[i];
      if (p[k] !== undefined) forwardParams[k] = p[k];
    }
    if (category === "upcomingReleases" && p.upcoming_media_type !== undefined) {
      forwardParams.media_type = p.upcoming_media_type;
    }
    const items = await handlers[category](forwardParams);
    const withBackdrop = items.filter((it) => !!it.backdropPath);
    const chosen = withBackdrop.length >= 5 ? withBackdrop : items;
    return chosen.slice(0, 12);
  } catch (error) {
    console.error(`${LOG_PREFIX}[homeBanner] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}
