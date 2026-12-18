// 私人影院数据模块 (jcc.private.cinema.tv) v1.6.0 · tvOS 原生巨幕版
// 作者：JCC101

WidgetMetadata = {
  "id": "jcc.private.cinema.tv",
  "title": "私人影院 (tvOS)",
  "description": "作者：JCC101｜v1.6.0 Apple TV 原生巨幕版：19大精品分类 + 国内五大流媒体平台热榜 + 全局防403豆瓣高命中引擎",
  "author": "JCC101",
  "site": "https://www.themoviedb.org",
  "icon": "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/icon.png",
  "version": "1.6.0",
  "requiredVersion": "0.0.1",
  "modules": [
    {
      "id": "homeBanner",
      "title": "首页轮播 · 自选分类",
      "description": "自由选择 20 大片单栏目中的任意一个作为首页顶部轮播图",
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
              "title": "数字发行 · 流媒体开播",
              "value": "streamingReleases"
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
        },
        {
          "name": "streaming_media_type",
          "title": "发行类型",
          "type": "enumeration",
          "value": "all",
          "belongTo": {
            "paramName": "category",
            "value": [
              "streamingReleases"
            ]
          },
          "enumOptions": [
            {
              "title": "数字电影 + 流媒体剧（默认）",
              "value": "all"
            },
            {
              "title": "数字电影（上线流媒体）",
              "value": "movie"
            },
            {
              "title": "流媒体剧集/番剧",
              "value": "tv"
            },
            {
              "title": "实体碟版（Physical）",
              "value": "physical"
            }
          ]
        },
        {
          "name": "streaming_platform",
          "title": "流媒体平台（仅剧集）",
          "type": "enumeration",
          "value": "all",
          "belongTo": {
            "paramName": "category",
            "value": [
              "streamingReleases"
            ]
          },
          "enumOptions": [
            {
              "title": "全部流媒体（NF/IT/AMZ/B站）",
              "value": "all"
            },
            {
              "title": "Netflix (NF)",
              "value": "nf"
            },
            {
              "title": "Apple TV+ (IT)",
              "value": "it"
            },
            {
              "title": "Prime Video (AMZ)",
              "value": "amz"
            },
            {
              "title": "哔哩哔哩（番剧/国创直连+兜底）",
              "value": "bilibili"
            }
          ]
        },
        {
          "name": "streaming_region",
          "title": "发行地区（电影/实体）",
          "type": "enumeration",
          "value": "US",
          "belongTo": {
            "paramName": "category",
            "value": [
              "streamingReleases"
            ]
          },
          "enumOptions": [
            {
              "title": "北美（US，数字覆盖最全）",
              "value": "US"
            },
            {
              "title": "中国香港（HK）",
              "value": "HK"
            },
            {
              "title": "中国台湾（TW）",
              "value": "TW"
            },
            {
              "title": "中国大陆（CN）",
              "value": "CN"
            }
          ]
        },
        {
          "name": "streaming_days_ahead",
          "title": "发行窗口",
          "type": "enumeration",
          "value": "30",
          "belongTo": {
            "paramName": "category",
            "value": [
              "streamingReleases"
            ]
          },
          "enumOptions": [
            {
              "title": "未来 14 天",
              "value": "14"
            },
            {
              "title": "未来 30 天（推荐）",
              "value": "30"
            },
            {
              "title": "未来 60 天",
              "value": "60"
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
      "description": "中国大陆电视剧（豆瓣国产剧热榜优先 + TMDB 智能兜底与续页 + 双源集数校准）",
      "requiresWebView": false,
      "cacheDuration": 300,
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
      "description": "中国大陆电影（豆瓣华语热榜优先 + TMDB 智能兜底与续页 + 豆瓣/TMDB 明确评分）",
      "requiresWebView": false,
      "cacheDuration": 300,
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
      "description": "中国大陆动画番剧（豆瓣动画华语榜优先 + TMDB 智能兜底与续页 + 多季豆瓣评分）",
      "requiresWebView": false,
      "cacheDuration": 300,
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
      "description": "中国大陆真人秀与脱口秀（豆瓣国产综艺榜优先 + TMDB 智能兜底与续页 + 最新期数）",
      "requiresWebView": false,
      "cacheDuration": 300,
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
      "description": "未来 30~90 天即将上映电影与开播/回归剧集（按定档日升序），末尾可选追加近 15/30 天已上映/已开播作品（默认近 15 天，支持 media_type=all/movie/tv）",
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
        },
        {
          "name": "recent_days",
          "title": "末尾追加已播",
          "type": "enumeration",
          "value": "15",
          "enumOptions": [
            {
              "title": "不追加已上映/开播",
              "value": "0"
            },
            {
              "title": "追加近 15 天（推荐）",
              "value": "15"
            },
            {
              "title": "追加近 30 天",
              "value": "30"
            }
          ]
        }
      ]
    },
    {
      "id": "upcomingCnDrama",
      "title": "即将开播 · 国产剧",
      "description": "未来 30~90 天即将定档开播或新季回归的国产剧（含中国大陆及港澳台与合拍），末尾可选追加近 15/30 天新开播/新季回归国产剧（默认近 15 天）",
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
        },
        {
          "name": "recent_days",
          "title": "末尾追加已播",
          "type": "enumeration",
          "value": "15",
          "enumOptions": [
            {
              "title": "不追加已上映/开播",
              "value": "0"
            },
            {
              "title": "追加近 15 天（推荐）",
              "value": "15"
            },
            {
              "title": "追加近 30 天",
              "value": "30"
            }
          ]
        }
      ]
    },
    {
      "id": "upcomingOverseasDrama",
      "title": "即将开播 · 外国剧",
      "description": "未来 30~90 天即将定档开播或新季回归的海外剧集（排除华语及合拍地区），末尾可选追加近 15/30 天新开播/新季回归海外剧（默认近 15 天）",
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
        },
        {
          "name": "recent_days",
          "title": "末尾追加已播",
          "type": "enumeration",
          "value": "15",
          "enumOptions": [
            {
              "title": "不追加已上映/开播",
              "value": "0"
            },
            {
              "title": "追加近 15 天（推荐）",
              "value": "15"
            },
            {
              "title": "追加近 30 天",
              "value": "30"
            }
          ]
        }
      ]
    },
    {
      "id": "streamingReleases",
      "title": "数字发行 · 流媒体开播",
      "description": "数字电影（Digital type=4）/ 实体碟（Physical type=5）与 NF/IT/AMZ/B站 流媒体剧集上线日历（含 B站番剧时间线直连 + TMDB 兜底，末尾可选追加近 15/30 天已上线）",
      "requiresWebView": false,
      "cacheDuration": 1800,
      "functionName": "streamingReleases",
      "params": [
        {
          "name": "page",
          "title": "页码",
          "type": "page"
        },
        {
          "name": "media_type",
          "title": "发行类型",
          "type": "enumeration",
          "value": "all",
          "enumOptions": [
            {
              "title": "数字电影 + 流媒体剧（默认）",
              "value": "all"
            },
            {
              "title": "数字电影（上线流媒体）",
              "value": "movie"
            },
            {
              "title": "流媒体剧集/番剧",
              "value": "tv"
            },
            {
              "title": "实体碟版（Physical）",
              "value": "physical"
            }
          ]
        },
        {
          "name": "platform",
          "title": "流媒体平台（仅剧集）",
          "type": "enumeration",
          "value": "all",
          "belongTo": {
            "paramName": "media_type",
            "value": [
              "tv"
            ]
          },
          "enumOptions": [
            {
              "title": "全部流媒体（NF/IT/AMZ/B站）",
              "value": "all"
            },
            {
              "title": "Netflix (NF)",
              "value": "nf"
            },
            {
              "title": "Apple TV+ (IT)",
              "value": "it"
            },
            {
              "title": "Prime Video (AMZ)",
              "value": "amz"
            },
            {
              "title": "哔哩哔哩（番剧/国创直连+兜底）",
              "value": "bilibili"
            }
          ]
        },
        {
          "name": "region",
          "title": "发行地区（电影/实体）",
          "type": "enumeration",
          "value": "US",
          "belongTo": {
            "paramName": "media_type",
            "value": [
              "all",
              "movie",
              "physical"
            ]
          },
          "enumOptions": [
            {
              "title": "北美（US，数字覆盖最全）",
              "value": "US"
            },
            {
              "title": "中国香港（HK）",
              "value": "HK"
            },
            {
              "title": "中国台湾（TW）",
              "value": "TW"
            },
            {
              "title": "中国大陆（CN）",
              "value": "CN"
            }
          ]
        },
        {
          "name": "days_ahead",
          "title": "上线窗口",
          "type": "enumeration",
          "value": "30",
          "enumOptions": [
            {
              "title": "未来 14 天",
              "value": "14"
            },
            {
              "title": "未来 30 天（推荐）",
              "value": "30"
            },
            {
              "title": "未来 60 天",
              "value": "60"
            }
          ]
        },
        {
          "name": "recent_days",
          "title": "末尾追加已上线",
          "type": "enumeration",
          "value": "15",
          "enumOptions": [
            {
              "title": "不追加近期已上线",
              "value": "0"
            },
            {
              "title": "追加近 15 天（推荐）",
              "value": "15"
            },
            {
              "title": "追加近 30 天",
              "value": "30"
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
// ==============================================================================
// 标题归一化、季号/衍生/续集消歧、豆瓣批量热榜池与外部榜单共享匹配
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
    const left = s.slice(0, tenIdx), right = s.slice(tenIdx + 1);
    const tens = left ? CN_NUM_MAP[left] : 1;
    const ones = right ? CN_NUM_MAP[right] : 0;
    if (!tens || tens >= 10 || ones === undefined || ones >= 10) return null;
    return tens * 10 + ones;
  }
  return (s.length === 1 && CN_NUM_MAP[s] !== undefined) ? CN_NUM_MAP[s] : null;
}

function unifyNumerals(str) {
  if (!str) return "";
  let s = String(str).replace(/[０-９Ａ-Ｚａ-ｚ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0));
  s = s.replace(/第([零一二三四五六七八九十]{1,3})([季部集期])/g, (m, cn, u) => {
    const n = cnNumeralToInt(cn);
    return n !== null ? `第${n}${u}` : m;
  });
  return s.replace(/\bIII\b/gi, "3").replace(/\bII\b/gi, "2").replace(/\bIV\b/gi, "4").replace(/Ⅱ/g, "2").replace(/Ⅲ/g, "3").replace(/Ⅳ/g, "4");
}

function safeTrimString(val) {
  if (typeof val === "string") return val.trim();
  return (typeof val === "number" && isFinite(val)) ? String(val) : "";
}

function stripBracketChunks(str) {
  const s = safeTrimString(str);
  if (!s) return "";
  if (!/[\[\(\uFF08\u3010]/.test(s)) return s.replace(/\s+/g, " ").trim();
  const openToClose = { "[": "]", "(": ")", "（": "）", "【": "】" };
  const noClose = { "[": false, "(": false, "（": false, "【": false };
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i], closeCh = openToClose[ch];
    if (closeCh && !noClose[ch]) {
      const closeIdx = s.indexOf(closeCh, i + 1);
      if (closeIdx !== -1) { out.push(" "); i = closeIdx; continue; }
      noClose[ch] = true;
    }
    out.push(ch);
  }
  return out.join("").replace(/\s+/g, " ").trim();
}

function extractBracketChunks(str) {
  const s = safeTrimString(str);
  if (!s || !/[\[\(\uFF08\u3010]/.test(s)) return [];
  const openToClose = { "[": "]", "(": ")", "（": "）", "【": "】" };
  const noClose = { "[": false, "(": false, "（": false, "【": false };
  const chunks = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i], closeCh = openToClose[ch];
    if (closeCh && !noClose[ch]) {
      const closeIdx = s.indexOf(closeCh, i + 1);
      if (closeIdx !== -1) {
        const inner = s.slice(i + 1, closeIdx).trim();
        if (inner) chunks.push(inner);
        i = closeIdx;
        continue;
      }
      noClose[ch] = true;
    }
  }
  return chunks;
}

const TITLE_PUNCT_RE = /[\s·\-—_:：,，.。!！?？'"“”‘’()（）\[\]【】《》]+/g;
function normalizeStrict(str) {
  return str ? unifyNumerals(str).toLowerCase().replace(TITLE_PUNCT_RE, "") : "";
}

function normalizeBase(str) {
  if (!str) return "";
  return unifyNumerals(str)
    .toLowerCase()
    .replace(/第\d+[季部]/g, "")
    .replace(/season\s*\d+/gi, "")
    .replace(/part\s*\d+/gi, "")
    .replace(/剧场版/g, "")
    .replace(TITLE_PUNCT_RE, "");
}

function extractMainBeforeColon(str) {
  if (!str) return "";
  const head = (String(str).split(/[:：—\-]\s*/)[0] || "").trim();
  if (!head) return "";
  return head.length >= (/[\u4e00-\u9fff]/.test(head) ? 2 : 4) ? head : "";
}

function extractFirstSegment(str) {
  if (!str) return "";
  const segs = stripBracketChunks(str).split(/\s+/);
  const first = (segs[0] || "").trim();
  return (segs.length >= 2 && /[一-龥]/.test(first) && first.length >= 3) ? first : "";
}

function buildTitleKeys(title, origTitle) {
  const keys = new Set();
  for (const raw of [title, origTitle].filter(Boolean)) {
    for (const v of [raw, stripBracketChunks(raw), extractMainBeforeColon(raw), extractFirstSegment(raw)]) {
      if (!v) continue;
      const s1 = normalizeStrict(v), s2 = normalizeBase(v);
      if (s1 && s1.length >= 2) keys.add(s1);
      if (s2 && s2.length >= 2) keys.add(s2);
    }
  }
  return Array.from(keys);
}

function titleMatchStrength(doubanTitle, tmdbTitle, tmdbOrigTitle) {
  if (!doubanTitle) return 0;
  const dStrict = normalizeStrict(doubanTitle), dBase = normalizeBase(doubanTitle);
  const tStrictList = [normalizeStrict(tmdbTitle), normalizeStrict(tmdbOrigTitle)].filter(Boolean);
  const tBaseList = [normalizeBase(tmdbTitle), normalizeBase(tmdbOrigTitle)].filter(Boolean);
  if (dStrict && tStrictList.some((ts) => dStrict === ts)) return 3;
  if (dBase && tBaseList.some((tb) => dBase === tb)) return 3;

  const dKeys = buildTitleKeys(doubanTitle, ""), tKeys = buildTitleKeys(tmdbTitle, tmdbOrigTitle);
  let best = 0;
  for (const dk of dKeys) {
    for (const tk of tKeys) {
      if (dk === tk && dk.length >= 2) return 2;
      const minLen = Math.min(dk.length, tk.length), maxLen = Math.max(dk.length, tk.length);
      const minPrefix = (/[\u4e00-\u9fff]/.test(dk) && /[\u4e00-\u9fff]/.test(tk)) ? 3 : 4;
      if (minLen >= minPrefix && (minLen / maxLen) >= 0.5 && (dk.startsWith(tk) || tk.startsWith(dk))) best = 1;
    }
  }
  return best;
}

const SPINOFF_WORD_RE = /(?:外[传傳]|前[传傳]|后传|後傳|[别別][传傳]|新[传傳]|大[电電]影|[剧劇][场場]版)/;
const SPINOFF_WORD_MAP = {
  "外传": "wz", "外傳": "wz", "前传": "qz", "前傳": "qz", "后传": "hz", "後傳": "hz",
  "别传": "bz", "別傳": "bz", "新传": "xz", "新傳": "xz", "大电影": "ddy", "大電影": "ddy", "剧场版": "jcb", "劇場版": "jcb"
};

function extractSpinoffWordSig(fields) {
  const tags = [];
  for (const raw of (Array.isArray(fields) ? fields : [fields])) {
    const s = safeTrimString(raw);
    if (!s) continue;
    const re = /(外[传傳]|前[传傳]|后传|後傳|[别別][传傳]|新[传傳]|大[电電]影|[剧劇][场場]版)/g;
    let m;
    while ((m = re.exec(s)) !== null) {
      const t = SPINOFF_WORD_MAP[m[1]] || "";
      if (t && tags.indexOf(t) === -1) tags.push(t);
    }
  }
  return tags.sort().join("_");
}

function extractYear4(val) {
  const m = safeTrimString(val).match(/(?:19|20)\d{2}/);
  return m ? m[0] : "";
}

function cleanPlatformTitle(rawTitle, mediaTypeHint) {
  let s = stripBracketChunks(safeTrimString(rawTitle));
  if (!s) return "";
  const preStrip = s;
  const extraSepMatch = s.match(/^(.{2,}?)[\s:：·\-—]+(?:特别篇|番外篇?|总集篇|先导片|花絮|幕后)[\s\S]*$/i);
  if (extraSepMatch && extraSepMatch[1].replace(/\s+/g, "").length >= 2) {
    s = extraSepMatch[1];
  } else {
    const compoundMatch = s.match(/^(.{2,}?)(?:特别篇|番外篇?|总集篇|先导片|幕后花絮|幕后特辑)[\s\S]*$/i);
    if (compoundMatch && compoundMatch[1].replace(/\s+/g, "").length >= 2) s = compoundMatch[1];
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
  return s || preStrip.replace(/^[\s:：\-·—]+|[\s:：\-·—]+$/g, "").replace(/\s+/g, " ").trim();
}

function extractTrailingSequelNum(str) {
  const base = normalizeBase(str);
  if (!base || /(?:19|20)\d{2}$/.test(base) || /\d{3,}$/.test(base)) return null;
  const m = base.match(/^(.{2,}?)(\d{1,2})$/);
  return m ? parseInt(m[2], 10) : null;
}

function extractMovieSequelNum(str) {
  const raw = safeTrimString(str);
  if (!raw) return null;
  const brkMatch = unifyNumerals(raw).match(/[\[\(\uFF08\u3010]\s*(\d{1,2})\s*[\]\)\uFF09\u3011]/);
  if (brkMatch) {
    const bn = parseInt(brkMatch[1], 10);
    if (bn >= 1) return bn;
  }
  const s = stripBracketChunks(raw);
  if (!s) return null;
  const n = extractTrailingSequelNum(s);
  if (n !== null) return n;
  const head = extractMainBeforeColon(s);
  return head ? extractTrailingSequelNum(head) : null;
}

function hasSequelMismatch(aStr, bStr, targetType) {
  if (hasConflictingPartOrSequel(aStr, bStr)) return true;
  const na = extractTrailingSequelNum(aStr), nb = extractTrailingSequelNum(bStr);
  if (na !== null && nb !== null && na !== nb) return true;
  return targetType === "movie" && ((na !== null) !== (nb !== null));
}

function hasSpinoffMarker(str) {
  const s = safeTrimString(str);
  return !!s && (/^.{2,}之[\u4e00-\u9fffA-Za-z0-9]{2,}/.test(s) || SPINOFF_WORD_RE.test(s));
}

const EXTRA_KEYWORD_MAP = {
  "特别篇": "tb", "特別篇": "tb", "番外": "fw", "番外篇": "fw",
  "总集篇": "recap", "總集篇": "recap", "recap": "recap", "先导片": "pilot", "先導片": "pilot", "特典": "bonus",
  "花絮": "bts", "幕后": "bts", "幕後": "bts", "幕后花絮": "bts", "幕後花絮": "bts", "幕后特辑": "bts", "幕後特輯": "bts",
  "ova": "ova", "oad": "ova", "sp": "sp", "special": "sp", "specials": "sp"
};
function classifyExtraKeyword(kw) {
  const k = safeTrimString(kw).toLowerCase().replace(/\s+/g, "");
  if (!k) return "";
  if (/^(?:第0+[季部]|(?:season|part|s)0+)$/.test(k)) return "s0";
  return Object.prototype.hasOwnProperty.call(EXTRA_KEYWORD_MAP, k) ? EXTRA_KEYWORD_MAP[k] : "";
}

function extractExtraMarkerSig(fields) {
  const tags = [];
  const addTag = (t) => { if (t && tags.indexOf(t) === -1) tags.push(t); };
  const tailBoundary = "(?:$|[\\s:：·\\-—_\\/,，.、\\d]|第\\s*(?:\\d+|[零一二三四五六七八九十]+)|[上中下前后後](?:$|[\\s:：·\\-—\\d篇集期部回话])|[一二三四五六七八九十]+(?:$|[\\s:：·\\-—篇集期部])|(?:ep\\.?|sp|ova|part|pt\\.?)\\s*\\d+|合集|特[辑輯集]|篇)";
  const leadRe = new RegExp(`^(特别篇|特別篇|番外篇?|总集篇|總集篇|先导片|先導片|特典|幕后花絮|幕後花絮|幕后特辑|幕後特輯|花絮|幕后|幕後)${tailBoundary}`, "i");
  const btsTailRe = new RegExp(`(花絮|幕后|幕後)${tailBoundary}`, "gi");
  for (const rawField of (Array.isArray(fields) ? fields : [fields])) {
    const raw = safeTrimString(rawField);
    if (!raw) continue;
    const unifiedRaw = unifyNumerals(raw);
    for (const inner of extractBracketChunks(unifiedRaw)) {
      const cnBracketRe = /(特[别別]篇|番外篇?|[总總]集篇|先[导導]片|特典|花絮|幕[后後])/gi;
      let km;
      while ((km = cnBracketRe.exec(inner)) !== null) addTag(classifyExtraKeyword(km[1]));
    }
    let m;
    const s0Re = /(第\s*0+\s*[季部])|(?:^|[^A-Za-z0-9])((?:season|part|s)\s*0+)(?=$|[^A-Za-z0-9])/gi;
    const enRe = /(?:^|[^A-Za-z])(ova|oad|sp|specials?|recap)(?=$|[^A-Za-z])/gi;
    while ((m = s0Re.exec(unifiedRaw)) !== null) addTag(classifyExtraKeyword(m[1] || m[2]));
    while ((m = enRe.exec(unifiedRaw)) !== null) addTag(classifyExtraKeyword(m[1]));
    const s = stripBracketChunks(unifiedRaw);
    if (!s) continue;
    const leadMatch = s.match(leadRe);
    if (leadMatch) addTag(classifyExtraKeyword(leadMatch[1]));
    const sepRe = /[\s:：·\-—]+(特别篇|特別篇|番外篇?|总集篇|總集篇|先导片|先導片|特典|幕后花絮|幕後花絮|幕后特辑|幕後特輯|花絮|幕后|幕後)/gi;
    const compRe = /(特别篇|特別篇|番外篇?|总集篇|總集篇|先导片|先導片|特典|幕后花絮|幕後花絮|幕后特辑|幕後特輯)/gi;
    while ((m = sepRe.exec(s)) !== null) { if (m.index >= 2) addTag(classifyExtraKeyword(m[1])); }
    while ((m = compRe.exec(s)) !== null) { if (m.index >= 2) addTag(classifyExtraKeyword(m[1])); }
    while ((m = btsTailRe.exec(s)) !== null) { if (m.index >= 2) addTag(classifyExtraKeyword(m[1])); }
  }
  return tags.sort().join("_");
}

function hasTrailingExtraMarker(rawTitle) { return extractExtraMarkerSig([rawTitle]) !== ""; }

function splitSubtitlePair(str) {
  const s = safeTrimString(str);
  if (!s) return null;
  const m = s.match(/^([^:：—\-]+?)\s*[:：—\-]\s*(.+)$/);
  if (m) {
    const head = m[1].trim(), tail = m[2].trim();
    return (head && tail) ? { head, tail } : null;
  }
  const segs = stripBracketChunks(s).trim().split(/\s+/).filter(Boolean);
  if (segs.length >= 2) {
    const head = segs[0], tail = segs.slice(1).join(" ").trim();
    if (/[\u4e00-\u9fff]/.test(head) && head.length >= 3 && tail) return { head, tail };
  }
  return null;
}

function hasSpinoffQualifierMismatch(queryStr, candTitle, candOrig, rawQueryStr) {
  const qStr = safeTrimString(queryStr);
  if (!qStr) return false;
  const qRaw = safeTrimString(rawQueryStr) || qStr;
  const cTitle = safeTrimString(candTitle), cOrig = safeTrimString(candOrig);
  const zhiMatch = qStr.match(/^.{2,}之([\u4e00-\u9fffA-Za-z0-9]{2,})/);
  if (zhiMatch) {
    const suffixNorm = normalizeStrict(zhiMatch[1]);
    if (suffixNorm && !normalizeStrict(cTitle).includes(suffixNorm) && !normalizeStrict(cOrig).includes(suffixNorm)) return true;
  }
  if (extractSpinoffWordSig([qRaw, qStr]) !== extractSpinoffWordSig([cTitle, cOrig])) return true;
  const subQ = splitSubtitlePair(qStr);
  if (subQ) {
    const hQ = normalizeBase(subQ.head), tQ = normalizeBase(subQ.tail);
    if (hQ && tQ) {
      for (const candStr of [cTitle, cOrig]) {
        const subC = splitSubtitlePair(candStr);
        if (!subC) continue;
        const hC = normalizeBase(subC.head), tC = normalizeBase(subC.tail);
        if (hC && hQ === hC && tC && !tQ.includes(tC) && !tC.includes(tQ)) return true;
      }
    }
  }
  return false;
}

function resolveSecondaryMainPrefix(cleanTitle) {
  if (!cleanTitle || hasSpinoffMarker(cleanTitle)) return "";
  const qStrict = normalizeStrict(cleanTitle);
  const colonHead = extractMainBeforeColon(cleanTitle);
  if (colonHead && normalizeStrict(colonHead) !== qStrict) return colonHead;
  const segHead = extractFirstSegment(cleanTitle);
  return (segHead && normalizeStrict(segHead) !== qStrict) ? segHead : "";
}

function makeMediaUid(mediaType, rawId) {
  const cleanId = String(rawId == null ? "" : rawId).replace(/^(?:tv|movie)[:.]/, "").trim();
  return cleanId ? `${mediaType === "movie" ? "movie" : "tv"}:${cleanId}` : "";
}

function mergePriorSeenUids(memSet, persistedSet, defaultMediaType) {
  const out = new Set();
  const fallbackType = defaultMediaType === "movie" ? "movie" : "tv";
  const addOne = (val) => {
    if (val === undefined || val === null) return;
    const s = String(val).trim();
    if (!s) return;
    if (/^(?:tv|movie):\d+$/.test(s)) { out.add(s); return; }
    const clean = s.replace(/^(?:tv|movie)\./, "");
    if (clean) out.add(`${fallbackType}:${clean}`);
  };
  if (memSet) for (const v of memSet) addOne(v);
  if (persistedSet) for (const v of persistedSet) addOne(v);
  return out;
}

function mergePrecisionDoubanResults(candidates, missIndices, precisionDouban) {
  let hasPendingUpgrade = false, minPersistTtl = Infinity;
  for (let k = 0; k < missIndices.length; k++) {
    const idx = missIndices[k], fb = precisionDouban[k];
    if (!fb) continue;
    if (fb._shortTtl) hasPendingUpgrade = true;
    if (typeof fb._persistRemainingTtl === "number" && fb._persistRemainingTtl > 0) minPersistTtl = Math.min(minPersistTtl, fb._persistRemainingTtl);
    const prev = candidates[idx].dbInfo;
    if (prev) {
      let mergedScore = prev.score || null, mergedScoreExact = !!prev.scoreExactSeason;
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
  return { hasPendingUpgrade, minPersistTtl };
}

function evalBaseTmdbCandidateMatch(entryFields, rawTitle, cleanTitle, targetType, cand, opts) {
  const o = opts || {};
  const candTitle = safeTrimString(targetType === "movie" ? cand.title : cand.name);
  const candOrig = safeTrimString(targetType === "movie" ? cand.original_title : cand.original_name);
  const rawClean = stripBracketChunks(rawTitle);
  const sequelConflict = (q) => q && hasSequelMismatch(q, candTitle, targetType) && (!candOrig || hasSequelMismatch(q, candOrig, targetType));
  if (sequelConflict(cleanTitle) || (o.checkRawCleanSequel && sequelConflict(rawClean))) return { ok: false };
  if (hasConflictingPartOrSequel(entryFields, [candTitle, candOrig], targetType)) return { ok: false };
  if (extractExtraMarkerSig(entryFields) !== extractExtraMarkerSig([candTitle, candOrig])) return { ok: false };
  if (extractSpinoffWordSig(entryFields) !== extractSpinoffWordSig([candTitle, candOrig])) return { ok: false };

  let matchTier = Math.max(
    titleMatchStrength(cleanTitle, candTitle, candOrig),
    rawClean ? titleMatchStrength(rawClean, candTitle, candOrig) : 0,
    rawTitle ? titleMatchStrength(rawTitle, candTitle, candOrig) : 0
  );
  let origMatched = false;
  if (o.entryOrigRaw && normalizeStrict(o.entryOrigRaw) !== normalizeStrict(cleanTitle)) {
    const origStrength = titleMatchStrength(o.entryOrigRaw, candTitle, candOrig);
    if (origStrength >= 2) { origMatched = true; matchTier = Math.max(matchTier, origStrength); }
  }
  if (matchTier <= 0) return { ok: false };

  const cTitleStrict = normalizeStrict(candTitle), cOrigStrict = normalizeStrict(candOrig);
  const isStrictExact = [rawTitle, rawClean || cleanTitle, o.entryOrigRaw || ""].some((s) => {
    const n = normalizeStrict(s);
    return n && (n === cTitleStrict || (cOrigStrict && n === cOrigStrict));
  });
  const spinoffRawRef = entryFields.join(" ");
  if (
    !isStrictExact &&
    (hasSpinoffQualifierMismatch(cleanTitle, candTitle, candOrig, spinoffRawRef) ||
      (o.checkRawCleanSpinoff && hasSpinoffQualifierMismatch(rawClean || cleanTitle, candTitle, candOrig, spinoffRawRef)))
  ) {
    return { ok: false };
  }
  if (matchTier === 1) {
    if (isNaN(o.entryYear) || isNaN(o.candYear) || Math.abs(o.candYear - o.entryYear) > 1) return { ok: false };
    const qBase = normalizeBase(cleanTitle);
    const cBases = [normalizeBase(candTitle), normalizeBase(candOrig)].filter(Boolean);
    const bestRatio = cBases.reduce((best, cb) => {
      const mx = Math.max(qBase.length, cb.length);
      return mx > 0 ? Math.max(best, Math.min(qBase.length, cb.length) / mx) : best;
    }, 0);
    if (bestRatio < 0.78) return { ok: false };
  }
  return { ok: true, matchTier, origMatched };
}

function isNonRegularSeasonTitle(str) {
  return !!str && (extractExtraMarkerSig([str]) !== "" || /剧场版|劇場版/.test(String(str)));
}

function extractTitleSeasonNums(str) {
  if (!str) return [];
  const unified = unifyNumerals(String(str)), out = [];
  const explicitRe = /(?:第\s*(\d+)\s*[季部]|\b(?:season|s)\s*(\d+)\b)/gi;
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

function extractFieldSeasonNums(fields) {
  const out = [];
  for (const raw of (Array.isArray(fields) ? fields : [fields])) {
    const s = safeTrimString(raw);
    if (!s) continue;
    for (const seg of s.split(/\s+\/\s+/)) {
      for (const n of extractTitleSeasonNums(seg)) if (out.indexOf(n) === -1) out.push(n);
    }
  }
  return out;
}

function extractCombinedSeasonNums(title, origTitle) { return extractFieldSeasonNums([title, origTitle]); }

function hasDerivativeMarkerMismatch(candFields, queryFields) {
  const cList = (Array.isArray(candFields) ? candFields : [candFields]).map(safeTrimString).filter(Boolean);
  const qList = (Array.isArray(queryFields) ? queryFields : [queryFields]).map(safeTrimString).filter(Boolean);
  if (!cList.length || !qList.length) return false;
  return extractExtraMarkerSig(cList) !== extractExtraMarkerSig(qList) || extractSpinoffWordSig(cList) !== extractSpinoffWordSig(qList);
}

function extractTitlePartNums(str) {
  if (!str) return [];
  const unified = unifyNumerals(String(str)), out = [], partRe = /(?:\b(?:part|pt\.?|cour)\s*(\d+)\b|第\s*(\d+)\s*部分)/gi;
  let m;
  while ((m = partRe.exec(unified)) !== null) {
    const n = parseInt(m[1] || m[2] || "", 10);
    if (n >= 1 && out.indexOf(n) === -1) out.push(n);
  }
  return out;
}

function hasConflictingPartOrSequel(candTitle, queryTitle, mediaType) {
  const cFields = (Array.isArray(candTitle) ? candTitle : [candTitle]).map(safeTrimString).filter(Boolean);
  const qFields = (Array.isArray(queryTitle) ? queryTitle : [queryTitle]).map(safeTrimString).filter(Boolean);
  if (!cFields.length || !qFields.length) return false;
  const pCand = extractTitlePartNums(cFields.join(" ")), pQ = extractTitlePartNums(qFields.join(" "));
  if (pCand.length > 0 && pQ.length > 0 && pCand.join(",") !== pQ.join(",")) return true;
  const sCand = extractFieldSeasonNums(cFields), sQ = extractFieldSeasonNums(qFields);
  if (sCand.length > 0 && sQ.length > 0 && sCand.join(",") !== sQ.join(",")) return true;
  if (mediaType !== "movie") return false;
  const cCheck = cFields.filter((f, idx) => idx === 0 || !/\s+\/\s+/.test(f));
  const cNums = cCheck.map(extractMovieSequelNum), qNums = qFields.map(extractMovieSequelNum);
  const cNonNull = cNums.filter((n) => n !== null), qNonNull = qNums.filter((n) => n !== null);
  if (cNonNull.length > 0 && qNonNull.length > 0) return !cNonNull.some((n) => qNonNull.includes(n));
  if (cNonNull.length > 0 && qNonNull.length === 0) return true;
  if (cNonNull.length === 0 && qNonNull.length > 0) {
    if (qNums[0] !== null || qNums.every((n) => n !== null)) return true;
    const isCjk = (s) => /[\u4e00-\u9fff]/.test(s);
    if (qFields.some((qf, qi) => qNums[qi] !== null && cCheck.some((cf) => isCjk(qf) === isCjk(cf)))) return true;
  }
  const pStrict = normalizeStrict(cFields[0]);
  if (pStrict && pStrict === normalizeStrict(qFields[0])) return false;
  if ((pCand.length > 0) !== (pQ.length > 0)) return true;
  if ((sCand.length > 0) !== (sQ.length > 0)) return true;
  return false;
}

function hasMultiEpisodeMarker(rawEpVal, extraText) {
  if (rawEpVal !== undefined && rawEpVal !== null && rawEpVal !== "") {
    const s = String(rawEpVal).trim();
    if (/^\d+$/.test(s) && parseInt(s, 10) > 1) return true;
  }
  const txt = [rawEpVal, extraText].filter((x) => x !== undefined && x !== null && x !== "").join(" ");
  if (!txt) return false;
  const mUnit = txt.match(/(\d+)\s*[集期]/);
  if (mUnit && parseInt(mUnit[1], 10) > 1) return true;
  const ep = parseDoubanEpisodesText(txt);
  return !!((ep.totalEp && ep.totalEp > 1) || (ep.airedEp && ep.airedEp > 1));
}

function hasSeasonMarker(str) { return extractTitleSeasonNums(str).length > 0; }

function classifyTitleSeason(candTitle, seasonNum, tmdbTitle) {
  const fields = (Array.isArray(candTitle) ? candTitle : [candTitle]).map(safeTrimString).filter(Boolean);
  if (!fields.length) return "empty";
  const tmdbFields = (Array.isArray(tmdbTitle) ? tmdbTitle : [tmdbTitle]).map(safeTrimString).filter(Boolean);
  if (fields.some((f) => isNonRegularSeasonTitle(f)) && !tmdbFields.some((f) => isNonRegularSeasonTitle(f))) return "non_regular";
  const pCand = extractTitlePartNums(fields.join(" ")), pTmdb = extractTitlePartNums(tmdbFields.join(" "));
  if (pCand.length > 0 && pTmdb.length > 0 && pCand.join(",") !== pTmdb.join(",")) return "wrong_season";
  const seasons = extractFieldSeasonNums(fields);
  if (seasons.length > 1) return "ambiguous";
  const sNum = (typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  if (!sNum) return seasons.length === 0 ? "series_fallback" : "unknown_season";
  if (sNum === 1) return (seasons.length === 0 || seasons[0] === 1) ? "exact" : "wrong_season";
  if (seasons.length === 1 && seasons[0] === sNum) return "exact";
  return seasons.length === 0 ? "series_fallback" : "wrong_season";
}

function isTitleSeasonMatch(candTitle, seasonNum, tmdbTitle) { return classifyTitleSeason(candTitle, seasonNum, tmdbTitle) === "exact"; }

function evalImdbCandidate(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1) {
  if (mediaType !== "tv") return hasConflictingPartOrSequel(candTitle, tmdbTitle, "movie") ? { reject: true, exact: false } : { reject: false, exact: true };
  const sNum = (typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const fields = (Array.isArray(candTitle) ? candTitle : [candTitle]).map(safeTrimString).filter(Boolean);
  if (!fields.length) return { reject: false, exact: !!(sNum === 1 && allowEmptyForS1) };
  const cls = classifyTitleSeason(fields, sNum, tmdbTitle);
  if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") return { reject: true, exact: false };
  return { reject: false, exact: cls === "exact" };
}

function evalImdbSeasonExact(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1) {
  return evalImdbCandidate(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1).exact;
}

function isYearCompatible(doubanYear, mediaType, firstYear, latestYear) {
  if (!doubanYear) return true;
  const dy = parseInt(String(doubanYear), 10);
  if (isNaN(dy)) return true;
  const fy = firstYear ? parseInt(String(firstYear), 10) : NaN;
  const ly = latestYear ? parseInt(String(latestYear), 10) : NaN;
  if (mediaType === "tv") {
    const minY = !isNaN(fy) ? fy - 2 : 1990, maxY = !isNaN(ly) ? ly + 1 : (new Date().getUTCFullYear() + 2);
    return dy >= minY && dy <= maxY;
  }
  return !isNaN(fy) ? Math.abs(dy - fy) <= 3 : true;
}

async function mapWithConcurrency(list, limit, worker) {
  const results = new Array(list.length);
  let cursor = 0;
  async function run() {
    while (cursor < list.length) { const i = cursor++; results[i] = await worker(list[i], i); }
  }
  const runners = [], count = Math.min(limit, list.length);
  for (let k = 0; k < count; k++) runners.push(run());
  await Promise.all(runners);
  return results;
}

async function fetchDiscoverTracked(mediaType, queryParams, priority, tag) {
  const prioVal = typeof priority === "function" ? priority() : priority;
  const prio = (typeof prioVal === "number" && isFinite(prioVal)) ? prioVal : 0;
  const resp = await tmdbGetSafe(mediaType === "tv" ? "discover/tv" : "discover/movie", queryParams, 4200, prio, tag);
  if (!resp || !Array.isArray(resp.results)) return { ok: false, results: [], totalPages: 0 };
  const totalPages = (typeof resp.total_pages === "number" && isFinite(resp.total_pages) && resp.total_pages >= 0) ? Math.floor(resp.total_pages) : null;
  return { ok: true, results: resp.results, totalPages };
}

async function fetchDiscover(mediaType, queryParams, priority) {
  return (await fetchDiscoverTracked(mediaType, queryParams, priority)).results;
}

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
    if (!hasNegFinish && !(out.airedEp && out.airedEp < n)) { out.airedEp = Math.max(out.airedEp || 0, n); out.isFinished = true; }
  }
  const mTotal = s.match(/共\s*(\d+)\s*(?:集|期)/);
  if (mTotal && !out.totalEp) out.totalEp = parseInt(mTotal[1], 10);
  const sWithoutNeg = s.replace(/(?:未|尚未|暂未|还未|没|没有|非|不)\s*完结/g, "");
  if (!hasNegFinish && /(?:已)?完结/.test(sWithoutNeg) && !(out.airedEp && out.totalEp && out.airedEp < out.totalEp)) out.isFinished = true;
  return out;
}

function isReliableDoubanCount(rawCount) {
  if (rawCount === undefined || rawCount === null || rawCount === "") return true;
  const n = typeof rawCount === "number" ? rawCount : Number(String(rawCount).trim());
  return isFinite(n) && n >= 20;
}

function isOrigTitleCompatible(aNorm, bNorm, aRaw, bRaw, mediaType) {
  if (!aNorm || !bNorm || aNorm === bNorm) return true;
  if (mediaType === "movie") return false;
  const aSrc = aRaw || aNorm, bSrc = bRaw || bNorm;
  const sA = extractTitleSeasonNums(aSrc), sB = extractTitleSeasonNums(bSrc);
  if (sA.length > 0 && sB.length > 0 && sA.join(",") !== sB.join(",")) return false;
  const pA = extractTitlePartNums(aSrc), pB = extractTitlePartNums(bSrc);
  if (pA.length > 0 && pB.length > 0 && pA.join(",") !== pB.join(",")) return false;
  const aBase = normalizeBase(aSrc), bBase = normalizeBase(bSrc);
  return !!(aBase && bBase && aBase === bBase);
}

function upsertDoubanPool(title, origTitle, mediaType, record, opts) {
  if (!title || !record) return;
  const skipNonStrict = !!(opts && opts.skipNonStrict);
  const rawTitle = String(title || ""), rawOrig = String(origTitle || "").trim(), rawSub = safeTrimString(record.subTitle);
  const recRawNorm = normalizeStrict(rawTitle), recSeqSig = (mediaType === "movie") ? String(extractMovieSequelNum(rawTitle) || "") : "";
  const recFields = [rawTitle, rawOrig, rawSub].filter(Boolean), recOrigNorm = normalizeStrict(rawOrig);
  const recNonRegular = (mediaType === "tv") && recFields.some((f) => isNonRegularSeasonTitle(f));
  const recExtraSig = extractExtraMarkerSig(recFields), recSpinoffSig = extractSpinoffWordSig(recFields);
  const recExtraSpinoff = (recExtraSig || recSpinoffSig) ? `${recExtraSig}|${recSpinoffSig}` : "";
  const recSeasonNums = (mediaType === "tv") ? extractFieldSeasonNums(recFields) : [];
  const recSeasonSig = recSeasonNums.join(","), recPartSig = extractTitlePartNums(recFields.join(" ")).join(",");
  const keys = buildTitleKeys(rawTitle, rawOrig), strictSet = new Set();
  if (rawTitle) strictSet.add(recRawNorm);
  if (rawOrig && !recNonRegular && !recExtraSpinoff && recSeasonNums.length <= 1 && (!extractFieldSeasonNums([rawTitle, rawSub]).length || hasSeasonMarker(rawOrig)) && (mediaType !== "movie" || !recSeqSig || extractMovieSequelNum(rawOrig) !== null)) {
    strictSet.add(recOrigNorm);
  }
  strictSet.delete("");

  const now = Date.now(), BUCKET_MAX = 6;
  const recScore = safeRatingNum(record.score) ? Number(record.score.toFixed(1)) : null;
  const recYear = record.year ? String(record.year) : "";

  for (const k of keys) {
    const isStrictKey = strictSet.has(k);
    if (!isStrictKey && (skipNonStrict || (!recScore && !record.inHotPool))) continue;
    const fullKey = `${mediaType}:${k}`;
    const rawBucket = DOUBAN_POOL_INDEX.get(fullKey);
    const bucket = Array.isArray(rawBucket) ? rawBucket.filter((e) => e && (now - e.ts) < CACHE_TTL_MS) : [];
    const slotIdx = bucket.findIndex((e) =>
      e.year === recYear && e.isStrict === isStrictKey && !!e.isNonRegular === recNonRegular &&
      (e.extraSpinoff || "") === recExtraSpinoff && (e.seasonSig || "") === recSeasonSig &&
      (e.partSig || "") === recPartSig && (e.sequelSig || "") === recSeqSig &&
      normalizeStrict(e.rawTitle || "") === recRawNorm && (e.origTitle || "") === recOrigNorm && (e.subTitleRaw || "") === rawSub
    );
    const prev = slotIdx >= 0 ? bucket[slotIdx] : null;
    const entry = {
      rawTitle: rawTitle || (prev ? prev.rawTitle : ""),
      origTitle: recOrigNorm || (prev ? prev.origTitle : ""),
      origTitleRaw: rawOrig || (prev ? prev.origTitleRaw : ""),
      subTitleRaw: rawSub || (prev ? (prev.subTitleRaw || "") : ""),
      isNonRegular: recNonRegular, extraSpinoff: recExtraSpinoff, seasonSig: recSeasonSig, partSig: recPartSig, sequelSig: recSeqSig,
      score: recScore || (prev ? prev.score : null),
      airedEp: null, totalEp: null, isFinished: false,
      year: recYear || (prev ? prev.year : ""),
      inHotPool: !!(record.inHotPool || (prev && prev.inHotPool)),
      isStrict: isStrictKey, ts: now
    };
    if (isStrictKey) {
      const rA = record.airedEp || null, rT = record.totalEp || null, rF = !!record.isFinished;
      const pA = prev ? (prev.airedEp || null) : null, pT = prev ? (prev.totalEp || null) : null, pF = !!(prev && prev.isFinished);
      const conflict = !!(prev && ((pF && !rF && rA && pT && rA < pT) || (rF && !pF && pA && rT && pA < rT)));
      if (conflict) {
        entry.airedEp = !rF && rA ? rA : (!pF && pA ? pA : null);
        entry.totalEp = !rF ? rT : (!pF ? pT : null);
      } else {
        entry.airedEp = Math.max(rA || 0, pA || 0) || null;
        entry.totalEp = Math.max(rT || 0, pT || 0) || null;
        entry.isFinished = !!(rF || pF);
      }
    }
    if (slotIdx >= 0) bucket[slotIdx] = entry;
    else {
      bucket.push(entry);
      while (bucket.length > BUCKET_MAX) {
        let evictIdx = -1, oldestTs = Infinity;
        for (let i = 0; i < bucket.length; i++) if (!bucket[i].isStrict && bucket[i].ts < oldestTs) { oldestTs = bucket[i].ts; evictIdx = i; }
        if (evictIdx === -1) for (let i = 0; i < bucket.length; i++) if (bucket[i].ts < oldestTs) { oldestTs = bucket[i].ts; evictIdx = i; }
        if (evictIdx >= 0) bucket.splice(evictIdx, 1); else break;
      }
    }
    mapSetBounded(DOUBAN_POOL_INDEX, fullKey, bucket, CACHE_MAX_ENTRIES);
  }
}

function classifyPoolEntrySeason(item, knownSeason, tmdbTitle) {
  if (item.isNonRegular && !isNonRegularSeasonTitle(tmdbTitle)) return "non_regular";
  if (item.partSig) {
    const pTmdb = extractTitlePartNums(tmdbTitle);
    if (pTmdb.length > 0 && item.partSig !== pTmdb.join(",")) return "wrong_season";
  }
  const combinedFields = [item.rawTitle, item.origTitleRaw, item.subTitleRaw].filter(Boolean);
  if (combinedFields.length > 0) return classifyTitleSeason(combinedFields, knownSeason, tmdbTitle);
  const sig = item.seasonSig ? item.seasonSig.split(",").map((x) => parseInt(x, 10)).filter((x) => x >= 1) : [];
  if (sig.length > 1) return "ambiguous";
  if (!knownSeason) return sig.length === 0 ? "series_fallback" : "unknown_season";
  if (knownSeason === 1) return (sig.length === 0 || sig[0] === 1) ? "exact" : "wrong_season";
  if (sig.length === 1 && sig[0] === knownSeason) return "exact";
  return sig.length === 0 ? "series_fallback" : "wrong_season";
}

function lookupDoubanPool(title, origTitle, firstYear, latestYear, mediaType, seasonNum) {
  const seasonTitles = [], fallbackTitles = [];
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  if (mediaType === "tv" && knownSeason && knownSeason > 1) {
    if (title) {
      seasonTitles.push(`${title} 第${knownSeason}季`, `${title} 第${knownSeason}部`, `${title} Season ${knownSeason}`);
      if (NUM_TO_CN[knownSeason]) seasonTitles.push(`${title} 第${NUM_TO_CN[knownSeason]}季`, `${title} 第${NUM_TO_CN[knownSeason]}部`);
    }
    if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) seasonTitles.push(`${origTitle} Season ${knownSeason}`);
  }
  if (title) fallbackTitles.push(title);
  if (origTitle) fallbackTitles.push(origTitle);

  const entries = [], seen = new Set();
  for (const st of seasonTitles) {
    const sk = normalizeStrict(st);
    if (sk && sk.length >= 2 && !seen.has(sk)) { seen.add(sk); entries.push({ key: sk, exactSeasonMatch: true }); }
  }
  for (const qt of fallbackTitles) {
    for (const k of buildTitleKeys(qt, "")) {
      if (!seen.has(k)) { seen.add(k); entries.push({ key: k, exactSeasonMatch: (mediaType !== "tv") || (knownSeason === 1) }); }
    }
  }

  const targetY = parseInt(String(latestYear || firstYear || ""), 10);
  const qOrigNorm = origTitle ? normalizeStrict(origTitle) : "", now = Date.now();
  const qTitleCombined = [title, origTitle].filter(Boolean).join(" ");
  let bestHit = null;

  for (const spec of entries) {
    const fullKey = `${mediaType}:${spec.key}`, rawBucket = DOUBAN_POOL_INDEX.get(fullKey);
    if (!Array.isArray(rawBucket) || !rawBucket.length) continue;
    const validBucket = rawBucket.filter((item) => item && (now - item.ts) < CACHE_TTL_MS);
    if (!validBucket.length) { DOUBAN_POOL_INDEX.delete(fullKey); continue; }
    if (validBucket.length !== rawBucket.length) DOUBAN_POOL_INDEX.set(fullKey, validBucket);

    const candidates = [];
    let hadOrigConflict = false;
    for (const item of validBucket) {
      if (qOrigNorm && item.origTitle && !isOrigTitleCompatible(item.origTitle, qOrigNorm, item.origTitleRaw || "", origTitle || "", mediaType)) {
        hadOrigConflict = true; continue;
      }
      if (hasDerivativeMarkerMismatch([item.rawTitle, item.origTitleRaw, item.subTitleRaw], [title, origTitle])) continue;
      if (mediaType === "tv") {
        const cls = classifyPoolEntrySeason(item, knownSeason, qTitleCombined);
        if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
        if (knownSeason === 1 && cls !== "exact") continue;
        if (!isYearCompatible(item.year, mediaType, firstYear, latestYear, 2)) continue;
        const iy = item.year ? parseInt(String(item.year), 10) : NaN;
        candidates.push({ item, yearDist: (!isNaN(targetY) && !isNaN(iy)) ? Math.abs(targetY - iy) : 20, cls });
      } else {
        if (hasConflictingPartOrSequel([item.rawTitle, item.origTitleRaw, item.subTitleRaw], [title, origTitle], "movie")) continue;
        if (!isYearCompatible(item.year, mediaType, firstYear, latestYear, 2)) continue;
        const iy = item.year ? parseInt(String(item.year), 10) : NaN;
        candidates.push({ item, yearDist: (!isNaN(targetY) && !isNaN(iy)) ? Math.abs(targetY - iy) : 20, cls: "exact" });
      }
    }
    const eff = (qOrigNorm && hadOrigConflict) ? candidates.filter((c) => !!c.item.origTitle) : candidates;
    if (!eff.length) continue;
    if (!qOrigNorm && eff.length > 1) {
      const distinctOrigs = [];
      let origAmbiguous = false;
      for (const cItem of eff) {
        const on = cItem.item.origTitle;
        if (!on) continue;
        if (distinctOrigs.length > 0 && !distinctOrigs.some((d) => isOrigTitleCompatible(on, d.norm, cItem.item.origTitleRaw || "", d.raw, mediaType))) {
          origAmbiguous = true; break;
        }
        distinctOrigs.push({ norm: on, raw: cItem.item.origTitleRaw || "" });
      }
      if (origAmbiguous) continue;
    }

    eff.sort((a, b) => {
      if (qOrigNorm) {
        const aO = (a.item.origTitle && isOrigTitleCompatible(a.item.origTitle, qOrigNorm, a.item.origTitleRaw || "", origTitle || "", mediaType)) ? 1 : 0;
        const bO = (b.item.origTitle && isOrigTitleCompatible(b.item.origTitle, qOrigNorm, b.item.origTitleRaw || "", origTitle || "", mediaType)) ? 1 : 0;
        if (aO !== bO) return bO - aO;
      }
      if (mediaType === "tv" && knownSeason) {
        const aEx = a.cls === "exact" ? 1 : 0, bEx = b.cls === "exact" ? 1 : 0;
        if (aEx !== bEx) return bEx - aEx;
      }
      if (spec.exactSeasonMatch && a.item.isStrict !== b.item.isStrict) return a.item.isStrict ? -1 : 1;
      if (a.yearDist !== b.yearDist) return a.yearDist - b.yearDist;
      return (b.item.score ? 1 : 0) - (a.item.score ? 1 : 0);
    });

    const chosenCand = eff[0], chosen = chosenCand.item;
    const canExact = (mediaType !== "tv")
      ? !!(spec.exactSeasonMatch && chosen.isStrict)
      : !!(knownSeason && chosenCand.cls === "exact" && spec.exactSeasonMatch && chosen.isStrict);
    const chosenScore = chosen.score || null;
    const isScoreExact = (mediaType !== "tv") ? !!chosenScore : !!(knownSeason && canExact && chosenScore);
    const normalized = {
      score: chosenScore,
      airedEp: canExact ? (chosen.airedEp || null) : null,
      totalEp: canExact ? (chosen.totalEp || null) : null,
      isFinished: canExact ? !!chosen.isFinished : false,
      year: chosen.year || "",
      inHotPool: !!chosen.inHotPool,
      exactSeasonMatch: canExact,
      scoreExactSeason: isScoreExact
    };
    if (normalized.score) {
      if (bestHit && bestHit.exactSeasonMatch && !normalized.exactSeasonMatch) {
        return { ...bestHit, score: normalized.score, scoreExactSeason: !!normalized.scoreExactSeason, inHotPool: !!(bestHit.inHotPool || normalized.inHotPool) };
      }
      return normalized;
    }
    if ((normalized.airedEp || normalized.totalEp || normalized.isFinished || normalized.inHotPool) && (!bestHit || (normalized.exactSeasonMatch && !bestHit.exactSeasonMatch))) {
      bestHit = normalized;
    }
  }
  return bestHit;
}

function parseDoubanChartBatchSpec(spec) {
  const s = (spec && typeof spec === "object") ? spec : {};
  const kind = s.kind === "collection" ? "collection" : "explore";
  const start = (typeof s.start === "number" && isFinite(s.start) && s.start >= 0) ? Math.floor(s.start) : 0;
  const count = (typeof s.count === "number" && isFinite(s.count) && s.count > 0) ? Math.floor(s.count) : 50;
  const isDefaultSlice = (start === 0 && count === 50);
  const mediaType = s.mediaType === "movie" ? "movie" : "tv";
  if (kind === "collection") {
    const collectionId = safeTrimString(s.collectionId);
    const batchKey = isDefaultSlice ? `col:${collectionId}` : `col:${collectionId}:s${start}:c${count}`;
    return {
      kind, collectionId, mediaType, start, count, isCnPool: !!s.isCnPool,
      snapshotKey: `col:${collectionId}:s${start}:c${count}`, batchKey, flightKey: batchKey,
      source: `col:${collectionId}`, headers: MOBILE_HEADERS,
      url: `https://m.douban.com/rexxar/api/v2/subject_collection/${encodeURIComponent(collectionId)}/items?start=${start}&count=${count}`
    };
  }
  const tag = safeTrimString(s.tag), sort = safeTrimString(s.sort || "T") || "T";
  const batchKey = isDefaultSlice ? `exp:${mediaType}:${tag}:${sort}` : `exp:${mediaType}:${tag}:${sort}:s${start}:c${count}`;
  return {
    kind, mediaType, tag, sort, start, count, isCnPool: !!s.isCnPool,
    snapshotKey: `exp:${mediaType}:${tag}:${sort}:s${start}:c${count}`, batchKey, flightKey: batchKey,
    source: `exp:${mediaType}:${tag}:${sort}`, headers: EXPLORE_HEADERS,
    url: `https://m.douban.com/rexxar/api/v2/${mediaType}/recommend?refresh=0&start=${start}&count=${count}&selected_categories=%7B%7D&uncollect=false&tags=${encodeURIComponent(tag)}&sort=${encodeURIComponent(sort)}`
  };
}

async function fetchDoubanChartBatch(spec, opts) {
  const cfg = parseDoubanChartBatchSpec(spec), o = (opts && typeof opts === "object") ? opts : {};
  const needSnapshot = !o.forPoolWarm;
  const deadlineTs = (typeof o.deadlineTs === "number" && isFinite(o.deadlineTs)) ? o.deadlineTs : 0;
  if (needSnapshot) {
    const snapHit = cacheGet(DOUBAN_CHART_SNAPSHOTS, cfg.snapshotKey);
    if (snapHit.hit) return { ok: true, status: 200, reason: "cache", items: snapHit.value, rateLimited: false, fromCache: true };
  } else {
    const ts = DOUBAN_BATCH_LOADED.get(cfg.batchKey);
    if (ts && (Date.now() - ts) < CACHE_TTL_MS) return { ok: true, status: 200, reason: "pool_cache", items: [], rateLimited: false, fromCache: true };
  }
  if (isDoubanGetBackoffActive()) return { ok: false, status: 403, reason: "backoff", items: [], rateLimited: true, fromCache: false };
  if (deadlineTs && Date.now() >= deadlineTs) return { ok: false, status: 0, reason: "deadline", items: [], rateLimited: false, fromCache: false };

  const isCnPool = !!(o.isCnPool !== undefined ? o.isCnPool : cfg.isCnPool);
  registerFlightCaller(cfg.flightKey, o.priority, DOUBAN_GATE, o.childFlights);
  const flightProm = dedupeFlight(cfg.flightKey, async () => {
    const res = await doubanGetJsonDetailed(cfg.url, cfg.headers, 2500, readFlightPriority(cfg.flightKey, 30), cfg.flightKey, deadlineTs ? { deadlineTs } : null);
    if (!res.ok) return { ok: false, status: res.status || 0, reason: res.reason || "error", items: [], rateLimited: !!res.rateLimited, fromCache: false };
    const rawList = cfg.kind === "collection"
      ? ((res.data && Array.isArray(res.data.subject_collection_items)) ? res.data.subject_collection_items : [])
      : ((res.data && Array.isArray(res.data.items)) ? res.data.items : []);
    const entries = [];
    if (rawList.length > 0) {
      DOUBAN_BATCH_LOADED.set(cfg.batchKey, Date.now());
      for (const it of rawList) {
        if (!it || !it.title) continue;
        const val = it.rating && typeof it.rating.value === "number" ? it.rating.value : 0;
        const cntRaw = it.rating ? it.rating.count : undefined;
        const cntParsed = (cntRaw !== undefined && cntRaw !== null && cntRaw !== "") ? Number(String(cntRaw).trim()) : NaN;
        const score = (isFinite(val) && val > 0 && val <= 10 && isReliableDoubanCount(cntRaw)) ? Number(val.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText([it.episodes_info, it.card_subtitle].filter(Boolean).join(" "));
        const yr = it.year ? String(it.year).trim() : "", titleStr = String(it.title).trim();
        const origStr = it.original_title ? String(it.original_title).trim() : "", subStr = it.sub_title ? String(it.sub_title).trim() : "";
        const subjectId = it.id != null ? String(it.id) : (it.subject_id != null ? String(it.subject_id) : "");
        upsertDoubanPool(titleStr, origStr || (isCnPool ? titleStr : ""), cfg.mediaType, { subTitle: subStr, score, airedEp: ep.airedEp, totalEp: ep.totalEp, isFinished: ep.isFinished, year: yr, inHotPool: true });
        entries.push({ subjectId, title: titleStr, originalTitle: origStr, subTitle: subStr, year: yr, source: cfg.source, rank: entries.length + 1, score, ratingCount: isFinite(cntParsed) ? cntParsed : null, airedEp: ep.airedEp, totalEp: ep.totalEp, isFinished: ep.isFinished, mediaTypeHint: cfg.mediaType });
      }
      if (entries.length > 0) cacheSet(DOUBAN_CHART_SNAPSHOTS, cfg.snapshotKey, entries, DOUBAN_CHART_SNAPSHOT_TTL_MS);
    }
    return { ok: true, status: res.status || 200, reason: entries.length > 0 ? "ok" : "empty", items: entries, rateLimited: false, fromCache: false };
  });
  return deadlineTs ? raceWithDeadline(flightProm, deadlineTs, { ok: false, status: 0, reason: "deadline", items: [], rateLimited: false, fromCache: false }) : flightProm;
}

async function fetchDoubanExploreBatch(mediaType, tag, sortCode, opts) {
  await fetchDoubanChartBatch({ kind: "explore", mediaType: mediaType === "tv" ? "tv" : "movie", tag, sort: sortCode || "T", isCnPool: !!(opts && opts.isCnPool) }, { ...opts, forPoolWarm: true });
}

async function fetchDoubanCollectionBatch(collectionId, mediaType, opts) {
  await fetchDoubanChartBatch({ kind: "collection", collectionId, mediaType, isCnPool: !!(opts && opts.isCnPool) }, { ...opts, forPoolWarm: true });
}

async function fetchDoubanSearchSubjectsBatch(mediaType, tag, opts) {
  const type = mediaType === "tv" ? "tv" : "movie", batchKey = `ss:${type}:${tag}`, ts = DOUBAN_BATCH_LOADED.get(batchKey);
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
        upsertDoubanPool(s.title, isCnPool ? s.title : "", mediaType, { subTitle: s.sub_title ? String(s.sub_title).trim() : "", score, airedEp: ep.airedEp, totalEp: ep.totalEp, isFinished: ep.isFinished, year: "", inHotPool: true });
      }
    }
  });
}

const DOUBAN_WARM_SPECS = {
  cnDrama: () => [["e", "tv", "华语", "T", 1], ["c", "tv_domestic", "tv", 1], ["c", "tv_hot", "tv"]],
  cnVariety: () => [["e", "tv", "综艺,华语", "T", 1], ["c", "tv_variety_show", "tv"], ["c", "show_domestic", "tv", 1], ["s", "tv", "综艺"]],
  cnAnime: () => [["e", "tv", "动画,华语", "T", 1], ["e", "tv", "动画,华语", "U", 1], ["c", "tv_animation", "tv"]],
  kidsAnimation: () => [["e", "tv", "动画", "T"], ["e", "tv", "动画,欧美", "U"], ["c", "tv_animation", "tv"]],
  cnMovie: () => [["e", "movie", "华语", "T", 1], ["c", "movie_showing", "movie"], ["c", "movie_hot_gaia", "movie"], ["s", "movie", "华语", 1]],
  overseasDrama: (r) => r === "western" ? [["e", "tv", "欧美", "T"], ["c", "tv_american", "tv"]]
    : r === "jpkr" ? [["c", "tv_korean", "tv"], ["c", "tv_japanese", "tv"]]
    : r === "jp" ? [["e", "tv", "日本", "T"], ["c", "tv_japanese", "tv"]]
    : r === "kr" ? [["e", "tv", "韩国", "T"], ["c", "tv_korean", "tv"]]
    : [["e", "tv", "欧美", "T"], ["c", "tv_american", "tv"], ["c", "tv_korean", "tv"], ["c", "tv_japanese", "tv"]],
  jpKrDrama: (r) => r === "jp" ? [["e", "tv", "日本", "T"], ["c", "tv_japanese", "tv"]]
    : r === "kr" ? [["e", "tv", "韩国", "T"], ["c", "tv_korean", "tv"]]
    : [["c", "tv_korean", "tv"], ["c", "tv_japanese", "tv"]],
  weeklyOnAir: () => [["c", "tv_hot", "tv"], ["c", "tv_domestic", "tv", 1], ["c", "tv_american", "tv"], ["c", "tv_animation", "tv"]],
  recentTopRated: () => [["c", "movie_hot_gaia", "movie"], ["c", "tv_hot", "tv"], ["c", "movie_latest", "movie"]],
  hkTw: () => [["e", "movie", "香港", "T"], ["e", "movie", "台湾", "T"], ["e", "tv", "台湾", "T"]],
  overseasVariety: (r) => r === "western" ? [["e", "tv", "综艺,欧美", "T"], ["c", "tv_variety_show", "tv"]]
    : r === "jp" ? [["e", "tv", "综艺,日本", "T"], ["c", "tv_variety_show", "tv"]]
    : r === "kr" ? [["e", "tv", "综艺,韩国", "T"], ["c", "tv_variety_show", "tv"]]
    : [["e", "tv", "综艺,韩国", "T"], ["e", "tv", "综艺,欧美", "T"], ["c", "tv_variety_show", "tv"]],
  classicMasterpieces: () => [["c", "movie_top250", "movie"], ["c", "tv_hot", "tv"]],
  overseasMovie: () => [["e", "movie", "欧美", "T"], ["e", "movie", "韩国", "T"], ["e", "movie", "日本", "T"], ["c", "movie_latest", "movie"], ["c", "movie_hot_gaia", "movie"]],
  overseasAnime: () => [["e", "tv", "动画,日本", "T"], ["e", "tv", "动画,日本", "U"], ["c", "tv_animation", "tv"], ["s", "tv", "日本动画"]],
  documentary: () => [["e", "tv", "纪录片", "T"], ["e", "movie", "纪录片", "T"], ["c", "tv_documentary", "tv"], ["s", "movie", "纪录片"]]
};

async function warmDoubanPoolForCategory(catKey, region, warmPriority, childFlights) {
  const prio = (typeof warmPriority === "function" || (typeof warmPriority === "number" && isFinite(warmPriority))) ? warmPriority : 30;
  const specFn = DOUBAN_WARM_SPECS[catKey];
  const defs = specFn ? specFn(region) : [];
  if (!defs.length) return { timedOut: false, allDone: Promise.resolve() };
  const tasks = defs.map((d) => {
    const base = { priority: prio, childFlights: childFlights || null };
    if (d[0] === "e") return fetchDoubanExploreBatch(d[1], d[2], d[3], { ...base, isCnPool: !!d[4] });
    if (d[0] === "c") return fetchDoubanCollectionBatch(d[1], d[2], { ...base, isCnPool: !!d[3] });
    return fetchDoubanSearchSubjectsBatch(d[1], d[2], { ...base, isCnPool: !!d[3] });
  });
  let settled = false;
  const allDone = Promise.all(tasks).catch(() => {}).finally(() => { settled = true; });
  if (typeof setTimeout === "function") {
    let warmTimer = null;
    await Promise.race([allDone, new Promise((resolve) => { warmTimer = setTimeout(resolve, WARM_SOFT_WAIT_MS); })])
      .finally(() => { if (warmTimer) clearTimeout(warmTimer); });
  } else {
    await allDone;
  }
  return { timedOut: !settled, allDone };
}
// ==============================================================================
// 通道 1 + 2 + 3：IMDb 直查 + rexxar 单次多季搜索 + subject_suggest 受限兜底 & v3 持久化
// ==============================================================================
function pushUniqueTrimmed(arr, val) {
  const s = safeTrimString(val);
  if (s && arr.indexOf(s) === -1) arr.push(s);
}

async function fetchDoubanDetailBySubjectId(subjectId, mediaType, opts) {
  if (!subjectId) return null;
  const needEp = (mediaType === "tv") && !(opts && opts.needEp === false);
  const readPrio = () => {
    const v = opts && (typeof opts.priority === "function" ? opts.priority() : opts.priority);
    return (typeof v === "number" && isFinite(v)) ? v : undefined;
  };
  const tag = (opts && opts.tag) ? opts.tag : null;
  let score = null, hadValidResp = false, hadSubError = false;
  const subjectTitles = [], subjectOrigTitles = [], subjectSubTitles = [];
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
  if (!absRaw.ok && absRaw.status !== 404) hadSubError = true;
  const sub = absRaw.ok && absRaw.data && absRaw.data.subject;
  if (sub) {
    hadValidResp = true;
    pushUniqueTrimmed(subjectTitles, sub.title);
    pushUniqueTrimmed(subjectOrigTitles, sub.original_title);
    pushUniqueTrimmed(subjectSubTitles, sub.sub_title);
    const rNum = sub.rate ? parseFloat(sub.rate) : NaN;
    if (!isNaN(rNum) && isFinite(rNum) && rNum > 0 && rNum <= 10) score = Number(rNum.toFixed(1));
    if (sub.episodes_count) {
      const ec = parseInt(String(sub.episodes_count), 10);
      if (!isNaN(ec) && ec > 0) epParsed.totalEp = ec;
    }
  }

  const needOrigCheck = !!(opts && opts.needOrigTitle) && !subjectOrigTitles.length;
  if (!score || (needEp && !epParsed.airedEp) || needOrigCheck) {
    const primaryKind = mediaType === "tv" ? "tv" : "movie", altKind = mediaType === "tv" ? "movie" : "tv";
    const subjectHeaders = { ...MOBILE_HEADERS, Referer: `https://m.douban.com/movie/subject/${subjectId}/` };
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
      if ((!primaryRaw.ok && primaryRaw.status !== 404) || (altRaw && !altRaw.ok && altRaw.status !== 404)) hadSubError = true;
    } else {
      hadValidResp = true;
      pushUniqueTrimmed(subjectTitles, dData.title);
      pushUniqueTrimmed(subjectOrigTitles, dData.original_title);
      pushUniqueTrimmed(subjectSubTitles, dData.sub_title);
      if (!score && dData.rating && typeof dData.rating.value === "number" && isFinite(dData.rating.value) && dData.rating.value > 0 && dData.rating.value <= 10) {
        if (isReliableDoubanCount(dData.rating.count)) score = Number(dData.rating.value.toFixed(1));
      }
      const parsed = parseDoubanEpisodesText([dData.episodes_info, dData.card_subtitle, dData.intro].filter(Boolean).join(" "));
      if (parsed.airedEp) epParsed.airedEp = parsed.airedEp;
      if (parsed.totalEp) epParsed.totalEp = parsed.totalEp;
      if (parsed.isFinished) epParsed.isFinished = true;
      if (!epParsed.totalEp && typeof dData.episodes_count === "number" && dData.episodes_count > 0) epParsed.totalEp = dData.episodes_count;
    }
  }

  const base = {
    title: subjectTitles[0] || "", titles: subjectTitles,
    origTitle: subjectOrigTitles[0] || "", subTitle: subjectSubTitles[0] || "",
    origTitles: subjectOrigTitles, subTitles: subjectSubTitles
  };
  if (!score && !epParsed.airedEp && !epParsed.totalEp && !epParsed.isFinished) {
    if (hadSubError) {
      if ((opts && opts.preserveEvidence) && hadValidResp && (base.titles.length || base.origTitles.length || base.subTitles.length)) {
        return { ...base, score: null, airedEp: null, totalEp: null, isFinished: false, confirmedEmpty: false, partialError: true, hadSubError: true };
      }
      return null;
    }
    return hadValidResp ? { ...base, score: null, airedEp: null, totalEp: null, isFinished: false, confirmedEmpty: true, hadSubError: false } : null;
  }
  return { ...base, score, airedEp: epParsed.airedEp, totalEp: epParsed.totalEp, isFinished: epParsed.isFinished, confirmedEmpty: false, hadSubError };
}

function hasConflictingDoubanOrigTitle(candTitle, candOrig, candSub, targetTitle, targetOrig, mediaType) {
  if (!targetOrig || !normalizeStrict(targetOrig)) return false;
  const qOrigNorm = normalizeStrict(targetOrig), qTitleNorm = normalizeStrict(targetTitle || "");
  const hasDistinctOrig = !!(qOrigNorm && qOrigNorm !== qTitleNorm);
  for (const co of (Array.isArray(candOrig) ? candOrig : [candOrig])) {
    if (!co) continue;
    const oRaw = safeTrimString(co), oNorm = normalizeStrict(oRaw);
    if (oNorm && !isOrigTitleCompatible(oNorm, qOrigNorm, oRaw, targetOrig, mediaType)) return true;
  }
  if (hasDistinctOrig) {
    const candTitleNorm = normalizeStrict(candTitle || "");
    for (const cs of (Array.isArray(candSub) ? candSub : [candSub])) {
      if (!cs) continue;
      const sRaw = safeTrimString(cs), sNorm = normalizeStrict(sRaw);
      if (sNorm && sNorm !== candTitleNorm && titleMatchStrength(sRaw, targetTitle || "", "") === 0 && !isOrigTitleCompatible(sNorm, qOrigNorm, sRaw, targetOrig, mediaType)) {
        return true;
      }
    }
  }
  return false;
}

function isTargetOrigVerified(origVal, subVal, targetTitle, targetOrig, mediaType) {
  if (!targetOrig || !normalizeStrict(targetOrig) || normalizeStrict(targetOrig) === normalizeStrict(targetTitle)) return true;
  const qTargetOrigNorm = normalizeStrict(targetOrig);
  for (const cf of [origVal, subVal]) {
    const cfRaw = safeTrimString(cf), cfNorm = normalizeStrict(cfRaw);
    if (cfNorm && isOrigTitleCompatible(cfNorm, qTargetOrigNorm, cfRaw, targetOrig, mediaType)) return true;
  }
  return false;
}

function validateDoubanSubjectCandidate({
  mediaType,
  seasonNum,
  detail,
  fallbackTitle,
  candFields,
  candOrigs,
  candSubs,
  candEp,
  targetTitle,
  targetOrig,
  qTitleFields,
  qDerivFields,
  imdbMode
}) {
  const detTitles = (Array.isArray(detail.titles) && detail.titles.length) ? detail.titles : (detail.title ? [detail.title] : []);
  const allOrigs = (candOrigs || []).concat(detail.origTitles || (detail.origTitle ? [detail.origTitle] : [])).filter(Boolean);
  const allSubs = (candSubs || []).concat(detail.subTitles || (detail.subTitle ? [detail.subTitle] : [])).filter(Boolean);
  const detFields = detTitles.concat(allOrigs, allSubs).filter(Boolean);
  const finalFields = detTitles.concat(candFields || [], allOrigs, allSubs).filter(Boolean);
  const origConflict = hasConflictingDoubanOrigTitle(detail.title || fallbackTitle || "", allOrigs, allSubs, targetTitle, targetOrig, mediaType);
  const derivConflict = hasDerivativeMarkerMismatch(candFields || [], qDerivFields) || hasDerivativeMarkerMismatch(finalFields, qDerivFields);
  const movieEpConflict = mediaType === "movie" && (hasMultiEpisodeMarker(detail.totalEp) || hasMultiEpisodeMarker(detail.airedEp) || hasMultiEpisodeMarker(candEp));

  if (origConflict || derivConflict || movieEpConflict) return { reject: true, exact: false };
  if (imdbMode) {
    const ev = evalImdbCandidate(mediaType, seasonNum, finalFields, qTitleFields, true);
    return { reject: ev.reject, exact: ev.exact };
  }
  if (mediaType === "tv") {
    const cF = (candFields || []).filter(Boolean), dF = detFields;
    const clsCand = cF.length ? classifyTitleSeason(cF, seasonNum, qTitleFields) : "empty";
    const clsDet = dF.length ? classifyTitleSeason(dF, seasonNum, qTitleFields) : "empty";
    const clsBoth = (cF.length || dF.length) ? classifyTitleSeason(cF.concat(dF), seasonNum, qTitleFields) : "empty";
    if ([clsCand, clsDet, clsBoth].some((c) => c === "non_regular" || c === "wrong_season" || c === "ambiguous")) {
      return { reject: true, exact: false };
    }
    const effCls = (clsDet === "exact" || clsCand === "exact") ? "exact" : (clsDet !== "empty" ? clsDet : clsCand);
    return { reject: false, exact: !!(seasonNum && effCls === "exact") };
  }
  if (hasConflictingPartOrSequel(candFields || [], qTitleFields, "movie") || hasConflictingPartOrSequel(detFields, qTitleFields, "movie")) {
    return { reject: true, exact: false };
  }
  return { reject: false, exact: true };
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
  const targetTitle = safeTrimString(opts && opts.targetTitle), targetOrig = safeTrimString(opts && opts.targetOrig);
  const qTitleFields = (targetTitle || targetOrig) ? [targetTitle, targetOrig] : (tmdbTitle ? [tmdbTitle] : []);
  const rejectedIds = (opts && opts.rejectedIds instanceof Set) ? opts.rejectedIds : null;
  const hasDistinctTargetOrig = !!(targetOrig && normalizeStrict(targetOrig) && normalizeStrict(targetOrig) !== normalizeStrict(targetTitle));
  const skipOnGetBackoff = !!(opts && opts.skipOnGetBackoff);
  const detailOpts = { ...opts, preserveEvidence: true, ...(needOrigTitle ? { needOrigTitle: true } : {}) };
  let hadPostError = false, hadRejectedPost = false;

  if (skipOnGetBackoff && isDoubanGetBackoffActive()) return null;

  if (Date.now() >= IMDB_POST_CIRCUIT_UNTIL) {
    const url = `https://api.douban.com/v2/movie/imdb/${encodeURIComponent(imdbId)}?apikey=${DOUBAN_API_KEY}`;
    const raw = await doubanRequestRaw(
      "POST",
      url,
      `apikey=${DOUBAN_API_KEY}`,
      FORM_HEADERS,
      3000,
      readPrio(),
      tag,
      skipOnGetBackoff ? { skipOnGetBackoff: true } : null
    );
    const data = raw.data;
    const isNotFound = raw.status === 404 || (data && (data.code === 5000 || /not_found/i.test(String(data.msg || ""))));
    const isAuthOrRateErr = !!(data && (data.code === 104 || data.code === 112 || data.code === 1998));

    if (raw.ok && data && (data.id || data.rating || data.title) && !isNotFound && !isAuthOrRateErr) {
      IMDB_POST_FAIL_STREAK = 0;
      let score = null;
      if (data.rating) {
        const avg = parseFloat(data.rating.average || data.rating.value || "");
        const cntRaw = (data.rating.numRaters !== undefined && data.rating.numRaters !== null) ? data.rating.numRaters : data.rating.count;
        if (!isNaN(avg) && isFinite(avg) && avg > 0 && avg <= 10 && isReliableDoubanCount(cntRaw)) score = Number(avg.toFixed(1));
      }
      let totalEp = null;
      if (data.attrs && Array.isArray(data.attrs.episodes) && data.attrs.episodes[0]) {
        const ec = parseInt(String(data.attrs.episodes[0]), 10);
        if (!isNaN(ec) && ec > 0) totalEp = ec;
      }
      const mId = String(data.id || data.alt || "").match(/(\d{6,10})/);
      const postFields = [data.title, data.original_title, data.alt_title, data.sub_title].filter(Boolean);
      const postEv = evalImdbCandidate(mediaType, seasonNum, postFields, qTitleFields, true);
      const postBad = postEv.reject ||
        hasConflictingDoubanOrigTitle(data.title, data.original_title, data.sub_title, targetTitle, targetOrig, mediaType) ||
        (mediaType === "movie" && hasMultiEpisodeMarker(totalEp)) ||
        hasDerivativeMarkerMismatch(postFields, qTitleFields);
      if (postBad) {
        if (rejectedIds && mId) rejectedIds.add(String(mId[1]));
        hadRejectedPost = true;
      } else if (score) {
        return {
          score,
          airedEp: null,
          totalEp: postEv.exact ? totalEp : null,
          isFinished: false,
          exactSeasonMatch: postEv.exact,
          scoreExactSeason: postEv.exact
        };
      } else if (mId) {
        const postNeedOrig = needOrigTitle || (hasDistinctTargetOrig && !isTargetOrigVerified(data.original_title, data.sub_title, targetTitle, targetOrig, mediaType) && (mediaType === "movie" || normalizeStrict(targetTitle).length <= 4));
        const detail = await fetchDoubanDetailBySubjectId(mId[1], mediaType, postNeedOrig ? { ...detailOpts, needOrigTitle: true } : detailOpts);
        if (!detail) hadPostError = true;
        else {
          if (detail.partialError || detail.hadSubError) hadPostError = true;
          const vRes = validateDoubanSubjectCandidate({
            mediaType, seasonNum, detail, fallbackTitle: data.title || data.alt_title || "",
            candFields: postFields, candOrigs: [data.original_title], candSubs: [data.sub_title],
            targetTitle, targetOrig, qTitleFields, qDerivFields: qTitleFields, imdbMode: true
          });
          if (vRes.reject) {
            if (rejectedIds) rejectedIds.add(String(mId[1]));
            hadRejectedPost = true;
          }
          else if (!detail.partialError && detail.score) {
            return {
              title: detail.title || data.title || data.alt_title || "", origTitle: detail.origTitle || "",
              score: detail.score, airedEp: vRes.exact ? detail.airedEp : null,
              totalEp: vRes.exact ? (detail.totalEp || totalEp) : null, isFinished: vRes.exact ? detail.isFinished : false,
              exactSeasonMatch: vRes.exact, scoreExactSeason: vRes.exact, confirmedEmpty: false
            };
          }
        }
      }
    } else if (isNotFound) {
      IMDB_POST_FAIL_STREAK = 0;
    } else if (raw.reason === "backoff") {
      return null;
    } else if (!raw.ok || raw.rateLimited || isAuthOrRateErr) {
      hadPostError = true;
      if (++IMDB_POST_FAIL_STREAK >= 4) IMDB_POST_CIRCUIT_UNTIL = Date.now() + 30 * 60 * 1000;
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
    const validSuggests = [], seenSuggestIds = new Set();
    const localRejectedIds = new Set(rejectedIds ? Array.from(rejectedIds, String) : []);
    let sawConfirmedReject = hadRejectedPost, sawConfirmedEmpty = false, hadSuggestDetailErr = false;
    for (const s of suggestList) {
      if (!s || !s.id) continue;
      const sid = String(s.id), sugFields = [s.title, s.original_title, s.sub_title].filter(Boolean);
      const ev = evalImdbCandidate(mediaType, seasonNum, sugFields, qTitleFields, true);
      if (ev.reject || hasConflictingDoubanOrigTitle(s.title || "", s.original_title, s.sub_title, targetTitle, targetOrig, mediaType) ||
          (mediaType === "movie" && hasMultiEpisodeMarker(s.episode)) || hasDerivativeMarkerMismatch(sugFields, qTitleFields)) {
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
      const ev = evalImdbCandidate(mediaType, seasonNum, [s.title, s.original_title, s.sub_title].filter(Boolean), qTitleFields, true);
      validSuggests.push({ s, exact: ev.exact, origVerified: isTargetOrigVerified(s.original_title, s.sub_title, targetTitle, targetOrig, mediaType) });
    }
    validSuggests.sort((a, b) => (a.exact === b.exact ? 0 : (a.exact ? -1 : 1)));
    for (let vi = 0; vi < Math.min(validSuggests.length, 2); vi++) {
      const entry = validSuggests[vi], cand = entry.s, cid = String(cand.id);
      if (localRejectedIds.has(cid) || (rejectedIds && rejectedIds.has(cid))) {
        sawConfirmedReject = true;
        continue;
      }
      const candNeedOrig = needOrigTitle || (hasDistinctTargetOrig && !entry.origVerified && (mediaType === "movie" || normalizeStrict(targetTitle).length <= 4));
      const detail = await fetchDoubanDetailBySubjectId(cid, mediaType, candNeedOrig ? { ...detailOpts, needOrigTitle: true } : detailOpts);
      if (!detail) {
        hadSuggestDetailErr = true;
        continue;
      }
      if (detail.partialError || detail.hadSubError) hadSuggestDetailErr = true;
      const vRes = validateDoubanSubjectCandidate({
        mediaType, seasonNum, detail, fallbackTitle: cand.title || "",
        candFields: [cand.title, cand.original_title, cand.sub_title].filter(Boolean),
        candOrigs: [cand.original_title], candSubs: [cand.sub_title], candEp: cand.episode,
        targetTitle, targetOrig, qTitleFields, qDerivFields: qTitleFields, imdbMode: true
      });
      if (vRes.reject) {
        localRejectedIds.add(cid);
        if (rejectedIds) rejectedIds.add(cid);
        sawConfirmedReject = true;
        continue;
      }
      if (detail.partialError) continue;
      if (!vRes.exact) {
        detail.airedEp = null;
        detail.totalEp = null;
        detail.isFinished = false;
      }
      else if (!detail.totalEp && cand.episode) {
        const ec = parseInt(String(cand.episode), 10);
        if (!isNaN(ec) && ec > 0) detail.totalEp = ec;
      }
      if (!detail.score && !detail.airedEp && !detail.totalEp && !detail.isFinished) {
        if (detail.confirmedEmpty) sawConfirmedEmpty = true;
        continue;
      }
      detail.exactSeasonMatch = vRes.exact;
      detail.scoreExactSeason = !!(detail.score && vRes.exact);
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
  if (!raw.data.length) return { ok: true, list: [] };

  const fallbackYear = new Date().getUTCFullYear();
  const targetYear = parseInt(String(latestYear || firstYear || fallbackYear), 10) || fallbackYear;
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const matched = [], rejectedSet = new Set();

  for (const s of raw.data) {
    if (!s || !s.id) continue;
    const f = [s.title, s.original_title, s.sub_title].filter(Boolean);
    const conflict = f.length > 0 && (mediaType === "tv"
      ? ["non_regular", "wrong_season", "ambiguous"].includes(classifyTitleSeason(f, knownSeason, [title, origTitle]))
      : hasConflictingPartOrSequel(f, [title, origTitle], "movie"));
    if (hasConflictingDoubanOrigTitle(s.title || "", s.original_title, s.sub_title, title, origTitle, mediaType) ||
        conflict || (mediaType === "movie" && hasMultiEpisodeMarker(s.episode)) || hasDerivativeMarkerMismatch(f, [title, origTitle])) {
      rejectedSet.add(String(s.id));
    }
  }
  for (const s of raw.data) {
    if (!s || !s.id || !s.title || rejectedSet.has(String(s.id))) continue;
    const f = [s.title, s.original_title, s.sub_title].filter(Boolean);
    if (hasDerivativeMarkerMismatch(f, [title, origTitle])) continue;
    let seasonExact = true;
    if (mediaType === "tv") {
      const cls = classifyTitleSeason(f, knownSeason, [title, origTitle]);
      if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
      seasonExact = (cls === "exact");
    } else if (hasConflictingPartOrSequel(f, [title, origTitle], "movie") || hasMultiEpisodeMarker(s.episode)) continue;
    const strength = Math.max(titleMatchStrength(s.title, title, origTitle), s.sub_title ? titleMatchStrength(s.sub_title, title, origTitle) : 0);
    if (strength <= 0 || !isYearCompatible(s.year, mediaType, firstYear, latestYear, strength)) continue;
    const sy = s.year ? parseInt(String(s.year), 10) : NaN;
    const epCount = s.episode ? parseInt(String(s.episode), 10) : 0;
    matched.push({
      id: String(s.id), title: f.join(" "), titleFields: f,
      epCount: epCount > 0 ? epCount : null, strength,
      yearDist: isNaN(sy) ? 20 : Math.abs(targetYear - sy), year: isNaN(sy) ? 0 : sy,
      seasonExact, origVerified: isTargetOrigVerified(s.original_title, s.sub_title, title, origTitle, mediaType)
    });
  }
  matched.sort((a, b) => {
    if (mediaType === "tv" && knownSeason && knownSeason > 1 && a.seasonExact !== b.seasonExact) return a.seasonExact ? -1 : 1;
    if (b.strength !== a.strength) return b.strength - a.strength;
    return a.yearDist - b.yearDist;
  });
  const out = [], seen = new Set();
  for (const m of matched) {
    if (!seen.has(m.id)) {
      seen.add(m.id);
      out.push(m);
      if (out.length >= 2) break;
    }
  }
  return { ok: true, list: out, rejectedIds: Array.from(rejectedSet) };
}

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
  const items = (raw.data && raw.data.subjects && Array.isArray(raw.data.subjects.items)) ? raw.data.subjects.items : [];
  if (!items.length) return { ok: true, result: null, rejectedIds: [] };

  const fallbackYear = new Date().getUTCFullYear();
  const targetYear = parseInt(String(latestYear || firstYear || fallbackYear), 10) || fallbackYear;
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const ratedHits = [], localRejected = new Set(rejectedIds instanceof Set ? Array.from(rejectedIds, String) : []), nextRejected = new Set();
  let unratedEpHit = null;

  for (const entry of items) {
    const t = entry && entry.target;
    if (!t || !t.id) continue;
    const f = [t.title, t.original_title, t.sub_title].filter(Boolean);
    const conflict = f.length > 0 && (mediaType === "tv"
      ? ["non_regular", "wrong_season", "ambiguous"].includes(classifyTitleSeason(f, knownSeason, [title, origTitle]))
      : hasConflictingPartOrSequel(f, [title, origTitle], "movie"));
    const epConflict = mediaType === "movie" && hasMultiEpisodeMarker(t.episodes_count, [t.episodes_info, t.card_subtitle, t.abstract].filter(Boolean).join(" "));
    if (hasConflictingDoubanOrigTitle(t.title || "", t.original_title, t.sub_title, title, origTitle, mediaType) || conflict || epConflict || hasDerivativeMarkerMismatch(f, [title, origTitle])) {
      const rid = String(t.id);
      localRejected.add(rid);
      nextRejected.add(rid);
    }
  }
  for (const entry of items) {
    const t = entry && entry.target;
    if (!t || !t.id || localRejected.has(String(t.id)) || (t.type === "movie" && mediaType === "tv") || (t.type === "tv" && mediaType === "movie")) continue;
    const f = [t.title, t.original_title, t.sub_title].filter(Boolean);
    if (hasDerivativeMarkerMismatch(f, [title, origTitle])) continue;
    let seasonExact = true;
    if (mediaType === "tv") {
      const cls = classifyTitleSeason(f, knownSeason, [title, origTitle]);
      if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
      seasonExact = (cls === "exact");
    } else if (hasConflictingPartOrSequel(f, [title, origTitle], "movie")) continue;
    const strength = titleMatchStrength(t.title, title, origTitle);
    if (strength <= 0 || !isYearCompatible(t.year, mediaType, firstYear, latestYear, strength)) continue;

    let sc = null;
    if (t.rating && typeof t.rating.value === "number" && isFinite(t.rating.value) && t.rating.value > 0 && t.rating.value <= 10 && isReliableDoubanCount(t.rating.count)) {
      sc = Number(t.rating.value.toFixed(1));
    }
    const ep = parseDoubanEpisodesText([t.episodes_info, t.card_subtitle, t.abstract].filter(Boolean).join(" "));
    const ty = t.year ? parseInt(String(t.year), 10) : NaN;
    if (sc) ratedHits.push({ score: sc, ep, seasonExact, strength, yearDist: isNaN(ty) ? 20 : Math.abs(targetYear - ty) });
    else if (!unratedEpHit && seasonExact && (ep.airedEp || ep.totalEp || ep.isFinished)) {
      unratedEpHit = { score: null, airedEp: ep.airedEp, totalEp: ep.totalEp, isFinished: ep.isFinished, exactSeasonMatch: true, scoreExactSeason: false };
    }
  }
  if (ratedHits.length > 0) {
    ratedHits.sort((a, b) => {
      if (mediaType === "tv" && knownSeason && knownSeason > 1 && a.seasonExact !== b.seasonExact) return a.seasonExact ? -1 : 1;
      if (b.strength !== a.strength) return b.strength - a.strength;
      if (a.seasonExact !== b.seasonExact) return a.seasonExact ? -1 : 1;
      return a.yearDist - b.yearDist;
    });
    const top = ratedHits[0], hasUnratedSeasonEp = !!(unratedEpHit && !top.seasonExact);
    return {
      ok: true,
      result: {
        score: top.score,
        airedEp: top.seasonExact ? top.ep.airedEp : (hasUnratedSeasonEp ? unratedEpHit.airedEp : null),
        totalEp: top.seasonExact ? top.ep.totalEp : (hasUnratedSeasonEp ? unratedEpHit.totalEp : null),
        isFinished: top.seasonExact ? top.ep.isFinished : (hasUnratedSeasonEp ? unratedEpHit.isFinished : false),
        exactSeasonMatch: !!(top.seasonExact || hasUnratedSeasonEp), scoreExactSeason: top.seasonExact
      },
      rejectedIds: Array.from(nextRejected)
    };
  }
  return { ok: true, result: unratedEpHit, rejectedIds: Array.from(nextRejected) };
}

// ==============================================================================
// v3 轻量单键持久化缓存（24h TTL + 300 条容量治理，无 4 槽位复杂队列）
// ==============================================================================
const PERSIST_PENDING_IDX = new Map();
let PERSIST_IDX_CHAIN = Promise.resolve();
let PERSIST_IDX_QUEUED = false;
let PERSIST_KEYS_GOV_INFLIGHT = false;
let PERSIST_KEYS_GOV_PENDING = false;
let PERSIST_KEYS_GOV_QUEUED = false;
let PERSIST_KEYS_GOV_BACKOFF_UNTIL = 0;
let PERSIST_KEYS_GOV_WRITE_GEN = 0;
const PERSIST_KEYS_PENDING_SETS = new Set();
const PERSIST_UNSETTLED_RAW = new Set();
let PERSIST_KEY_SEQ = 0;
const PERSIST_KEY_LATEST = new Map();

function attachUnsettledTail(rawPromise, onSettled) {
  if (!rawPromise) return;
  const tail = rawPromise.then(onSettled, () => {});
  PERSIST_UNSETTLED_RAW.add(tail);
  tail.finally(() => PERSIST_UNSETTLED_RAW.delete(tail));
}

function trackPersistPromise(p) {
  PERSIST_INFLIGHT_WRITES.add(p);
  p.finally(() => PERSIST_INFLIGHT_WRITES.delete(p));
  return p;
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
    return norm ? `tv:t:${norm}:s${sNum}:${sNum > 1 ? (latestYear || firstYear || "") : (firstYear || "")}` : "";
  }
  if (cleanTmdb) return `m:tmdb:${cleanTmdb}`;
  if (cleanImdb) return `m:imdb:${cleanImdb}`;
  return norm ? `m:t:${norm}:${firstYear || ""}` : "";
}

function parsePersistEntry(raw, now) {
  let obj = null;
  try {
    obj = (typeof raw === "string" && raw.trim()) ? JSON.parse(raw) : ((raw && typeof raw === "object" && !Array.isArray(raw)) ? raw : null);
  } catch (e) {
    return { valid: false, expired: false, entry: null };
  }
  if (!obj || typeof obj !== "object") return { valid: false, expired: false, entry: null };
  const s = safeRatingNum(obj.s), t = (typeof obj.t === "number" && isFinite(obj.t)) ? obj.t : 0;
  if (!s || !t || t > now + 60000) return { valid: false, expired: false, entry: null };
  const remainingTtl = PERSIST_TTL_MS - (now - t);
  if (remainingTtl <= 0) return { valid: false, expired: true, entry: null };
  return { valid: true, expired: false, entry: { s: Number(s.toFixed(1)), y: obj.y ? String(obj.y) : "", t }, remainingTtl };
}

function persistMemSet(persistKey, entry) {
  if (!persistKey || !entry || !safeRatingNum(entry.s)) return false;
  if (PERSIST_SCORE_MAP.has(persistKey)) PERSIST_SCORE_MAP.delete(persistKey);
  PERSIST_SCORE_MAP.set(persistKey, entry);
  const now = Date.now();
  for (const [k, v] of PERSIST_SCORE_MAP.entries()) {
    if (!v || (now - v.t) >= PERSIST_TTL_MS) PERSIST_SCORE_MAP.delete(k);
  }
  let evicted = false;
  while (PERSIST_SCORE_MAP.size > PERSIST_MAX_ENTRIES) {
    let oldestKey = null, oldestTs = Infinity;
    for (const [k, v] of PERSIST_SCORE_MAP.entries()) {
      const vt = v && typeof v.t === "number" ? v.t : 0;
      if (vt < oldestTs) {
        oldestTs = vt;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) {
      PERSIST_SCORE_MAP.delete(oldestKey);
      evicted = true;
    } else {
      break;
    }
  }
  return evicted;
}

function storageCallWithTimeout(methodName, args, timeoutMs, fallbackRes, immediate = false) {
  const state = { timedOut: false };
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage[methodName] !== "function") {
    return { promise: Promise.resolve(fallbackRes), rawPromise: null, state };
  }
  let rawPromise;
  try {
    rawPromise = (immediate || methodName === "set")
      ? Promise.resolve(Widget.storage[methodName](...args))
      : Promise.resolve().then(() => Widget.storage[methodName](...args));
  } catch (e) {
    return { promise: Promise.resolve(fallbackRes), rawPromise: null, state };
  }
  let timer = null;
  const promise = new Promise((resolve) => {
    let settled = false;
    const done = (res) => { if (settled) return; settled = true; if (timer) clearTimeout(timer); resolve(res); };
    if (timeoutMs > 0 && typeof setTimeout === "function") timer = setTimeout(() => { state.timedOut = true; done({ ...fallbackRes, timedOut: true, rawPromise }); }, timeoutMs);
    rawPromise.then((value) => done({ timedOut: false, ok: true, value, rawPromise }), () => done({ ...fallbackRes, rawPromise }));
  });
  return { promise, rawPromise, state };
}

function writePersistItemWithGuard(persistKey, entry, mySeq, replayDepth = 0) {
  const call = storageCallWithTimeout(
    "set",
    [PERSIST_ITEM_PREFIX + persistKey, JSON.stringify(entry)],
    PERSIST_SET_TIMEOUT_MS,
    { timedOut: false, ok: false, rawPromise: null },
    true
  );
  trackPersistPromise(call.promise);
  if (replayDepth > 0 && typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.keys === "function") {
    PERSIST_KEYS_GOV_WRITE_GEN++;
    PERSIST_KEYS_PENDING_SETS.add(call.promise);
    call.promise.finally(() => PERSIST_KEYS_PENDING_SETS.delete(call.promise));
    schedulePersistKeysGovernance();
  }
  attachUnsettledTail(call.rawPromise, () => {
    const latest = PERSIST_KEY_LATEST.get(persistKey);
    if (latest && latest.seq > mySeq && replayDepth < 4) {
      writePersistItemWithGuard(persistKey, latest.entry, latest.seq, replayDepth + 1);
    } else if (call.state.timedOut && typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.keys === "function") {
      PERSIST_KEYS_GOV_WRITE_GEN++;
      schedulePersistKeysGovernance();
    }
  });
  return call.promise;
}

function removePersistItemWithGuard(pk, seqBeforeOverride) {
  const seqBefore = (typeof seqBeforeOverride === "number") ? seqBeforeOverride : ((PERSIST_KEY_LATEST.get(pk) || {}).seq || 0);
  const call = storageCallWithTimeout(
    "remove",
    [PERSIST_ITEM_PREFIX + pk],
    PERSIST_SET_TIMEOUT_MS,
    { timedOut: false, ok: false, rawPromise: null },
    true
  );
  trackPersistPromise(call.promise);
  attachUnsettledTail(call.rawPromise, () => {
    const latest = PERSIST_KEY_LATEST.get(pk);
    if (latest && latest.seq > seqBefore && (Date.now() - latest.entry.t) < PERSIST_TTL_MS) {
      writePersistItemWithGuard(pk, latest.entry, latest.seq, 1);
    }
  });
  return call.promise;
}

function storageGetWithTimeout(storageKey, timeoutMs = PERSIST_READ_TIMEOUT_MS) {
  return storageCallWithTimeout("get", [storageKey], timeoutMs, { timedOut: false, ok: false, value: null });
}
function storageSetWithTimeout(storageKey, value, timeoutMs = PERSIST_SET_TIMEOUT_MS) {
  return storageCallWithTimeout("set", [storageKey, value], timeoutMs, { timedOut: false, ok: false, rawPromise: null }).promise;
}
function storageRemoveWithTimeout(storageKey, timeoutMs = PERSIST_SET_TIMEOUT_MS) {
  return storageCallWithTimeout("remove", [storageKey], timeoutMs, { timedOut: false, ok: false, rawPromise: null }).promise;
}

async function readPersistedScore(persistKey) {
  if (!persistKey) return null;
  const now = Date.now(), memHit = PERSIST_SCORE_MAP.get(persistKey);
  if (memHit) {
    const rem = PERSIST_TTL_MS - (now - memHit.t);
    if (rem > 0 && memHit.t <= now + 60000) return { ...memHit, remainingTtl: rem };
    PERSIST_SCORE_MAP.delete(persistKey);
  }
  if (now < PERSIST_READ_BACKOFF_UNTIL) return null;
  const res = await storageGetWithTimeout(PERSIST_ITEM_PREFIX + persistKey, PERSIST_READ_TIMEOUT_MS).promise;
  if (res.timedOut) {
    PERSIST_READ_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
    return null;
  }
  if (!res.ok) return null;
  const afterNow = Date.now(), parsed = parsePersistEntry(res.value, afterNow);
  const memNow = PERSIST_SCORE_MAP.get(persistKey);
  if (memNow && (afterNow - memNow.t) < PERSIST_TTL_MS && (!parsed.valid || memNow.t >= parsed.entry.t)) {
    return { ...memNow, remainingTtl: PERSIST_TTL_MS - (afterNow - memNow.t) };
  }
  if (!parsed.valid) return null;
  persistMemSet(persistKey, parsed.entry);
  return { ...parsed.entry, remainingTtl: parsed.remainingTtl };
}

async function runPersistGovernanceByKeys() {
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.keys !== "function") return;
  if (Date.now() < PERSIST_KEYS_GOV_BACKOFF_UNTIL) return;
  if (PERSIST_KEYS_GOV_INFLIGHT) {
    PERSIST_KEYS_GOV_PENDING = true;
    return;
  }
  PERSIST_KEYS_GOV_INFLIGHT = true;
  try {
    let evictRetries = 0, genAtStart = 0;
    do {
      genAtStart = PERSIST_KEYS_GOV_WRITE_GEN;
      PERSIST_KEYS_GOV_PENDING = false;
      while (PERSIST_KEYS_PENDING_SETS.size > 0) {
        await Promise.all(Array.from(PERSIST_KEYS_PENDING_SETS).map((sp) => sp.catch(() => {})));
      }
      if (Date.now() < PERSIST_KEYS_GOV_BACKOFF_UNTIL) return;
      const keysRes = await storageCallWithTimeout("keys", [], PERSIST_READ_TIMEOUT_MS, { timedOut: false, ok: false, value: null }).promise;
      if (keysRes.timedOut) {
        PERSIST_KEYS_GOV_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
        return;
      }
      if (!keysRes.ok) return;
      const rawKeys = keysRes.value;
      const itemKeys = Array.isArray(rawKeys) ? rawKeys.filter((k) => typeof k === "string" && k.startsWith(PERSIST_ITEM_PREFIX)) : [];
      if (itemKeys.length <= PERSIST_MAX_ENTRIES) { evictRetries = 0; continue; }
      const now = Date.now(), valid = [];
      await mapWithConcurrency(itemKeys, 12, async (fullKey) => {
        const pk = fullKey.slice(PERSIST_ITEM_PREFIX.length), mem = PERSIST_SCORE_MAP.get(pk);
        if (mem && (now - mem.t) < PERSIST_TTL_MS) {
          valid.push({ fullKey, t: mem.t });
          return;
        }
        const r = await storageGetWithTimeout(fullKey, PERSIST_READ_TIMEOUT_MS).promise;
        if (!r.ok) return;
        const parsed = parsePersistEntry(r.value, now);
        if (!parsed.valid) {
          const seqAtStart = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
          const memNow = PERSIST_SCORE_MAP.get(pk);
          if (memNow && (Date.now() - memNow.t) < PERSIST_TTL_MS) { valid.push({ fullKey, t: memNow.t }); return; }
          const recheck = await storageGetWithTimeout(fullKey, PERSIST_READ_TIMEOUT_MS).promise;
          if (!recheck.ok) return;
          const reParsed = parsePersistEntry(recheck.value, Date.now());
          if (reParsed.valid) { valid.push({ fullKey, t: reParsed.entry.t }); return; }
          const memAfter = PERSIST_SCORE_MAP.get(pk);
          const seqNow = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
          if ((memAfter && (Date.now() - memAfter.t) < PERSIST_TTL_MS) || seqNow > seqAtStart) valid.push({ fullKey, t: (memAfter && memAfter.t) || Date.now() });
          else await removePersistItemWithGuard(pk, seqAtStart);
        } else {
          valid.push({ fullKey, t: parsed.entry.t });
        }
      });
      if (valid.length > PERSIST_MAX_ENTRIES) {
        valid.sort((a, b) => a.t - b.t);
        const excess = valid.slice(0, valid.length - PERSIST_MAX_ENTRIES);
        let refreshedDuringEvict = false;
        await mapWithConcurrency(excess, 12, async (x) => {
          const pk = x.fullKey.slice(PERSIST_ITEM_PREFIX.length), memNow = PERSIST_SCORE_MAP.get(pk);
          const seqAtStart = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
          if (memNow && memNow.t > x.t && (Date.now() - memNow.t) < PERSIST_TTL_MS) {
            refreshedDuringEvict = true;
            return;
          }
          const latestRes = await storageGetWithTimeout(x.fullKey, PERSIST_READ_TIMEOUT_MS).promise;
          if (!latestRes.ok) return;
          const memAfter = PERSIST_SCORE_MAP.get(pk);
          const seqNow = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
          if ((memAfter && memAfter.t > x.t && (Date.now() - memAfter.t) < PERSIST_TTL_MS) || seqNow > seqAtStart) {
            refreshedDuringEvict = true;
            return;
          }
          const latestParsed = parsePersistEntry(latestRes.value, Date.now());
          if (latestParsed.valid && latestParsed.entry.t > x.t) {
            if (!memAfter || latestParsed.entry.t > memAfter.t) persistMemSet(pk, latestParsed.entry);
            refreshedDuringEvict = true;
            return;
          }
          await removePersistItemWithGuard(pk, seqAtStart);
          const curMem = PERSIST_SCORE_MAP.get(pk);
          if (curMem && curMem.t <= x.t && ((PERSIST_KEY_LATEST.get(pk) || {}).seq || 0) === seqAtStart) PERSIST_SCORE_MAP.delete(pk);
        });
        if (refreshedDuringEvict) { PERSIST_KEYS_GOV_PENDING = true; evictRetries++; }
        else evictRetries = 0;
      } else {
        evictRetries = 0;
      }
    } while (PERSIST_KEYS_GOV_WRITE_GEN !== genAtStart || (PERSIST_KEYS_GOV_PENDING && evictRetries < 4));
  } catch (e) {} finally {
    PERSIST_KEYS_GOV_PENDING = false;
    PERSIST_KEYS_GOV_INFLIGHT = false;
  }
}

function schedulePersistKeysGovernance() {
  if (Date.now() < PERSIST_KEYS_GOV_BACKOFF_UNTIL) return;
  if (PERSIST_KEYS_GOV_INFLIGHT) {
    PERSIST_KEYS_GOV_PENDING = true;
    return;
  }
  if (PERSIST_KEYS_GOV_QUEUED) return;
  PERSIST_KEYS_GOV_QUEUED = true;
  const govP = Promise.resolve().then(async () => {
    PERSIST_KEYS_GOV_QUEUED = false;
    if (PERSIST_KEYS_PENDING_SETS.size > 0) {
      await Promise.all(Array.from(PERSIST_KEYS_PENDING_SETS).map((sp) => sp.catch(() => {})));
    }
    await runPersistGovernanceByKeys();
  });
  trackPersistPromise(govP);
}

function schedulePersistIdxFlush() {
  if (PERSIST_IDX_QUEUED || !PERSIST_PENDING_IDX.size) return Promise.resolve();
  PERSIST_IDX_QUEUED = true;
  const run = async () => {
    PERSIST_IDX_QUEUED = false;
    if (!PERSIST_PENDING_IDX.size) return;
    const batch = Array.from(PERSIST_PENDING_IDX.entries());
    PERSIST_PENDING_IDX.clear();
    const res = await storageGetWithTimeout(PERSIST_INDEX_KEY, PERSIST_READ_TIMEOUT_MS).promise;
    if (!res.ok) return;
    let rawMap = {};
    try {
      const parsed = (typeof res.value === "string" && res.value.trim()) ? JSON.parse(res.value) : res.value;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        rawMap = (parsed.entries && typeof parsed.entries === "object") ? parsed.entries : parsed;
      }
    } catch (e) { rawMap = {}; }
    const now = Date.now(), clean = {}, rmCandidates = new Map();
    for (const [k, ts] of Object.entries(rawMap)) {
      if (typeof ts === "number" && isFinite(ts) && ts > 0 && ts <= now + 60000 && (now - ts) < PERSIST_TTL_MS) clean[k] = ts;
      else rmCandidates.set(k, (typeof ts === "number" && isFinite(ts)) ? ts : 0);
    }
    for (const [k, ts] of batch) {
      if (typeof ts === "number" && isFinite(ts) && ts > 0 && ts <= now + 60000 && (now - ts) < PERSIST_TTL_MS) {
        clean[k] = Math.max(clean[k] || 0, ts);
        rmCandidates.delete(k);
      }
    }
    const sorted = Object.entries(clean).sort((a, b) => a[1] - b[1]);
    while (sorted.length > PERSIST_MAX_ENTRIES) {
      const [evKey, evTs] = sorted.shift();
      delete clean[evKey];
      rmCandidates.set(evKey, evTs);
    }
    const writeIdxP = storageSetWithTimeout(PERSIST_INDEX_KEY, JSON.stringify({ v: 3, entries: clean }), PERSIST_SET_TIMEOUT_MS);
    const pruneRmP = mapWithConcurrency(Array.from(rmCandidates.entries()), 12, async ([pk, oldTs]) => {
      if (Object.prototype.hasOwnProperty.call(clean, pk) || PERSIST_PENDING_IDX.has(pk)) return;
      const seqAtStart = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
      const mem = PERSIST_SCORE_MAP.get(pk);
      if (mem && mem.t > oldTs && (Date.now() - mem.t) < PERSIST_TTL_MS) return;
      const fk = PERSIST_ITEM_PREFIX + pk;
      const r = await storageGetWithTimeout(fk, PERSIST_READ_TIMEOUT_MS).promise;
      if (r.ok) {
        const parsed = parsePersistEntry(r.value, Date.now());
        if (parsed.valid && parsed.entry.t > oldTs) return;
      }
      if (PERSIST_PENDING_IDX.has(pk) || ((PERSIST_KEY_LATEST.get(pk) || {}).seq || 0) > seqAtStart) return;
      const memAfter = PERSIST_SCORE_MAP.get(pk);
      if (memAfter && memAfter.t > oldTs && (Date.now() - memAfter.t) < PERSIST_TTL_MS) return;
      await removePersistItemWithGuard(pk, seqAtStart);
    });
    await Promise.all([writeIdxP, pruneRmP]);
  };
  PERSIST_IDX_CHAIN = trackPersistPromise(PERSIST_IDX_CHAIN.then(run, run));
  return PERSIST_IDX_CHAIN;
}

function savePersistedScore(persistKey, score, year, tsOverride) {
  const s = safeRatingNum(score);
  if (!persistKey || !s) return;
  const ts = (typeof tsOverride === "number" && isFinite(tsOverride) && tsOverride > 0) ? tsOverride : Date.now();
  const prevMem = PERSIST_SCORE_MAP.get(persistKey);
  if (prevMem && prevMem.t > ts) return;
  const entry = { s: Number(s.toFixed(1)), y: year ? String(year) : "", t: ts };
  persistMemSet(persistKey, entry);
  const mySeq = ++PERSIST_KEY_SEQ;
  mapSetBounded(PERSIST_KEY_LATEST, persistKey, { seq: mySeq, entry }, 600);
  if (typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.set === "function") {
    const setP = writePersistItemWithGuard(persistKey, entry, mySeq, 0);
    if (typeof Widget.storage.keys === "function") {
      PERSIST_KEYS_GOV_WRITE_GEN++;
      PERSIST_KEYS_PENDING_SETS.add(setP);
      setP.finally(() => PERSIST_KEYS_PENDING_SETS.delete(setP));
      schedulePersistKeysGovernance();
    } else {
      PERSIST_PENDING_IDX.set(persistKey, ts);
      schedulePersistIdxFlush();
    }
  }
}

async function drainUnsettledRaw() {
  if (!PERSIST_UNSETTLED_RAW.size) return;
  if (typeof setTimeout !== "function") {
    for (let i = 0; i < 6 && PERSIST_UNSETTLED_RAW.size > 0; i++) await Promise.resolve();
    return;
  }
  let timer = null;
  await Promise.race([
    Promise.all(Array.from(PERSIST_UNSETTLED_RAW).map((p) => p.catch(() => {}))),
    new Promise((resolve) => { timer = setTimeout(resolve, 0); })
  ]).finally(() => { if (timer) clearTimeout(timer); });
}

async function flushPersistedScores(maxWaitMs = 150) {
  if (PERSIST_PENDING_IDX.size > 0) schedulePersistIdxFlush();
  await drainUnsettledRaw();
  if (!PERSIST_INFLIGHT_WRITES.size) return;
  const deadline = Date.now() + maxWaitMs;
  const waitBatch = () => Promise.all(Array.from(PERSIST_INFLIGHT_WRITES).map((p) => p.catch(() => {})));
  if (typeof setTimeout !== "function") {
    while (PERSIST_INFLIGHT_WRITES.size > 0) {
      await waitBatch();
      if (!PERSIST_INFLIGHT_WRITES.size && PERSIST_UNSETTLED_RAW.size > 0) await drainUnsettledRaw();
    }
    return;
  }
  while (PERSIST_INFLIGHT_WRITES.size > 0) {
    const rem = deadline - Date.now();
    if (rem <= 0) break;
    let timer = null;
    await Promise.race([waitBatch(), new Promise((resolve) => { timer = setTimeout(resolve, rem); })])
      .finally(() => { if (timer) clearTimeout(timer); });
    if (!PERSIST_INFLIGHT_WRITES.size && PERSIST_UNSETTLED_RAW.size > 0) await drainUnsettledRaw();
  }
}

async function fetchDoubanPrecision(ctx) {
  const { title, origTitle, tmdbId, imdbId, firstYear, latestYear, mediaType, seasonNum } = ctx;
  if (!title && !origTitle && !imdbId && tmdbId == null) return null;

  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const isS2Plus = !!(mediaType === "tv" && knownSeason && knownSeason > 1);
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
    if (ctx && ctx.skipOnGetBackoff && isDoubanGetBackoffActive()) return null;

    let best = null, hadConfirmedResponse = false, hadDetailFailure = false, seasonUpgradeFailed = false;
    const rejectedSubjectIds = new Set();
    const tmdbTitleRef = title || origTitle || "", tmdbTitleCombined = [title, origTitle].filter(Boolean).join(" ");
    const needOrigTitle = (mediaType === "movie")
      ? (extractTitlePartNums(tmdbTitleCombined).length > 0 || extractTitleSeasonNums(tmdbTitleCombined).length > 0)
      : (extractTitlePartNums(tmdbTitleCombined).length > 0);

    const mergeBest = (res, allowEp) => {
      if (!res) return;
      hadConfirmedResponse = true;
      if (!res.score && !res.airedEp && !res.totalEp && !res.isFinished) return;
      const useEp = allowEp !== false, nA = useEp ? (res.airedEp || null) : null, nT = useEp ? (res.totalEp || null) : null;
      const nFin = useEp ? !!res.isFinished : false, nEx = useEp ? (res.exactSeasonMatch !== false) : false;
      const nScore = res.score || null, nScoreEx = !!(nScore && (res.scoreExactSeason !== undefined ? res.scoreExactSeason : useEp));
      if (!nScore && !nA && !nT && !nFin) return;
      if (!best) {
        best = { score: nScore, airedEp: nA, totalEp: nT, isFinished: nFin, exactSeasonMatch: nEx, scoreExactSeason: nScoreEx };
        return;
      }
      let mergedScore = best.score, mergedScoreExact = !!best.scoreExactSeason;
      if (nScore && (!mergedScore || (nScoreEx && !mergedScoreExact))) { mergedScore = nScore; mergedScoreExact = nScoreEx; }
      best = {
        score: mergedScore,
        airedEp: Math.max(best.airedEp || 0, nA || 0) || null,
        totalEp: Math.max(best.totalEp || 0, nT || 0) || null,
        isFinished: !!(best.isFinished || nFin),
        exactSeasonMatch: !!(best.exactSeasonMatch || nEx),
        scoreExactSeason: mergedScoreExact
      };
    };

    if (imdbId) {
      const imdbRes = await fetchDoubanByImdbDirect(imdbId, mediaType, knownSeason, tmdbTitleCombined, {
        needEp, needOrigTitle, targetTitle: title, targetOrig: origTitle,
        rejectedIds: rejectedSubjectIds, skipOnGetBackoff: !!(ctx && ctx.skipOnGetBackoff), priority: readInnerPrio, tag: innerKey
      });
      if (imdbRes) mergeBest(imdbRes, imdbRes.exactSeasonMatch !== false);
      else hadDetailFailure = true;
    }

    const needSeasonScoreUpgrade = !!(isS2Plus && best && best.score && !best.scoreExactSeason);
    if (!best || !best.score || needSeasonScoreUpgrade) {
      if (ctx && ctx.skipOnGetBackoff && isDoubanGetBackoffActive()) {
        hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true;
      } else {
        const cleanBaseQ = stripBracketChunks(title || origTitle);
        let primaryQ = cleanBaseQ;
        if (needSeasonScoreUpgrade && cleanBaseQ && !isTitleSeasonMatch(cleanBaseQ, knownSeason, tmdbTitleRef)) {
          primaryQ = NUM_TO_CN[knownSeason] ? `${cleanBaseQ} 第${NUM_TO_CN[knownSeason]}季` : `${cleanBaseQ} 第${knownSeason}季`;
        }
        const wx = await queryDoubanRexxarSearch(
          primaryQ,
          title,
          origTitle,
          firstYear,
          latestYear,
          mediaType,
          knownSeason,
          readInnerPrio(),
          innerKey,
          rejectedSubjectIds
        );
        if (wx && Array.isArray(wx.rejectedIds)) for (const rId of wx.rejectedIds) rejectedSubjectIds.add(String(rId));
        if (wx.ok) { hadConfirmedResponse = true; if (wx.result) mergeBest(wx.result, wx.result.exactSeasonMatch !== false); }
        else if (primaryQ) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; }
      }
    }

    const isSeasonUpgradeCh3 = !!(isS2Plus && best && best.score && !best.scoreExactSeason);
    if (!best || !best.score || isSeasonUpgradeCh3) {
      if (ctx && ctx.skipOnGetBackoff && isDoubanGetBackoffActive()) {
        hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true;
      } else {
        const queryVariants = [], pushQ = (q) => { const c = (q || "").trim(); if (c && c.length >= 2 && queryVariants.indexOf(c) === -1) queryVariants.push(c); };
        if (isSeasonUpgradeCh3) {
          const cleanTitle = stripBracketChunks(title || origTitle);
          if (cleanTitle) {
            pushQ(NUM_TO_CN[knownSeason] ? `${cleanTitle} 第${NUM_TO_CN[knownSeason]}季` : `${cleanTitle} 第${knownSeason}季`);
            pushQ(`${cleanTitle} 第${knownSeason}季`);
          }
          if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) pushQ(`${stripBracketChunks(origTitle)} Season ${knownSeason}`);
        } else {
          if (isS2Plus && title) {
            pushQ(NUM_TO_CN[knownSeason] ? `${title} 第${NUM_TO_CN[knownSeason]}季` : `${title} 第${knownSeason}季`);
            pushQ(`${title} 第${knownSeason}季`);
          }
          pushQ(title); pushQ(stripBracketChunks(title)); pushQ(extractMainBeforeColon(title));
          if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) pushQ(origTitle);
        }

        const seenCandIds = new Set(), maxQueries = 2, MAX_CH3_DETAILS = 2;
        let totalDetailChecks = 0, hadSuggestOk = false, hadSuggestFail = false;
        const hasDistinctOrig = !!(origTitle && normalizeStrict(origTitle) && normalizeStrict(origTitle) !== normalizeStrict(title || ""));

        for (let qi = 0; qi < Math.min(queryVariants.length, maxQueries) && totalDetailChecks < MAX_CH3_DETAILS; qi++) {
          const found = await queryDoubanSuggestCandidates(
            queryVariants[qi],
            title,
            origTitle,
            firstYear,
            latestYear,
            mediaType,
            knownSeason,
            readInnerPrio(),
            innerKey
          );
          if (found.ok) hadSuggestOk = true; else hadSuggestFail = true;
          if (found && Array.isArray(found.rejectedIds)) for (const rId of found.rejectedIds) rejectedSubjectIds.add(String(rId));
          for (const cand of (found.list || [])) {
            if (totalDetailChecks >= MAX_CH3_DETAILS) break;
            if (!cand || !cand.id || seenCandIds.has(cand.id) || rejectedSubjectIds.has(String(cand.id))) continue;
            if (isSeasonUpgradeCh3 && cand.seasonExact === false) continue;
            seenCandIds.add(cand.id); totalDetailChecks++;
            const checkDetOrig = needOrigTitle || (hasDistinctOrig && !cand.origVerified && (mediaType === "movie" || normalizeStrict(title || "").length <= 4));
            const det = await fetchDoubanDetailBySubjectId(
              cand.id,
              mediaType,
              { needEp, needOrigTitle: checkDetOrig, preserveEvidence: true, priority: readInnerPrio, tag: innerKey }
            );
            if (!det) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; continue; }
            if (det.partialError || det.hadSubError) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; }
            const candFields = (Array.isArray(cand.titleFields) && cand.titleFields.length) ? cand.titleFields : (cand.title ? [cand.title] : []);
            const vRes = validateDoubanSubjectCandidate({
              mediaType, seasonNum: knownSeason, detail: det, fallbackTitle: cand.title || "", candFields,
              candEp: cand.epCount, targetTitle: title, targetOrig: origTitle, qTitleFields: [title, origTitle], qDerivFields: [title, origTitle], imdbMode: false
            });
            if (vRes.reject) { rejectedSubjectIds.add(String(cand.id)); continue; }
            if (det.partialError || (isSeasonUpgradeCh3 && mediaType === "tv" && !vRes.exact)) continue;
            const allowEp = mediaType === "tv" ? vRes.exact : true;
            if (allowEp && !det.totalEp && cand.epCount) det.totalEp = cand.epCount;
            det.exactSeasonMatch = allowEp; det.scoreExactSeason = !!(det.score && allowEp);
            mergeBest(det, allowEp);
            if (best && best.score && (!isS2Plus || best.scoreExactSeason)) break;
          }
          if (best && best.score && (!isS2Plus || best.scoreExactSeason)) break;
        }
        if (hadSuggestFail) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; }
        if (hadSuggestOk && !hadSuggestFail) hadConfirmedResponse = true;
        else if (!hadSuggestOk && queryVariants.length > 0) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; }
      }
    }

    if (best && (best.score || best.airedEp || best.totalEp || best.isFinished)) {
      const isShortRetry = !!(isS2Plus && best.score && !best.scoreExactSeason && seasonUpgradeFailed);
      const resultOut = isShortRetry ? { ...best, _shortTtl: true } : best;
      cacheSet(DOUBAN_ITEM_CACHE, cacheKey, resultOut, isShortRetry ? NEG_CACHE_TTL_MS : CACHE_TTL_MS);
      if ((mediaType !== "tv") || (!!knownSeason && (best.scoreExactSeason || best.exactSeasonMatch))) {
        let poolTitle = title || "", poolOrig = origTitle || "";
        if (isS2Plus) {
          if (poolTitle && !isTitleSeasonMatch(poolTitle, knownSeason, tmdbTitleRef)) poolTitle = `${poolTitle} 第${knownSeason}季`;
          if (poolOrig && !isTitleSeasonMatch(poolOrig, knownSeason, tmdbTitleRef)) poolOrig = `${poolOrig} Season ${knownSeason}`;
        }
        upsertDoubanPool(poolTitle || poolOrig, poolTitle ? poolOrig : "", mediaType, {
          year: latestYear || firstYear || "", ...best, ...((mediaType === "tv" && !best.scoreExactSeason) ? { score: null } : null)
        }, { skipNonStrict: isS2Plus });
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
// 无字封面优选、TMDB 详情/完结季校准、综合打分与 iOS/tvOS 卡片构造
// ==============================================================================
function pickBestTextlessImage(list, minWidth) {
  if (!Array.isArray(list) || !list.length) return "";
  const clean = list.filter((img) => img && img.file_path && (img.iso_639_1 === null || img.iso_639_1 === "" || img.iso_639_1 === "xx"));
  if (!clean.length) return "";
  clean.sort((a, b) => {
    const aHD = (a.width || 0) >= minWidth ? 1 : 0, bHD = (b.width || 0) >= minWidth ? 1 : 0;
    if (bHD !== aHD) return bHD - aHD;
    const scoreA = (a.vote_average || 0) * 10 + Math.min(a.vote_count || 0, 20);
    const scoreB = (b.vote_average || 0) * 10 + Math.min(b.vote_count || 0, 20);
    return scoreB !== scoreA ? scoreB - scoreA : ((b.width || 0) - (a.width || 0));
  });
  return clean[0].file_path || "";
}

function extractGenreIds(genres) {
  return Array.isArray(genres)
    ? genres.map((g) => (g && typeof g.id === "number" && isFinite(g.id) && g.id > 0) ? Math.floor(g.id) : 0).filter(Boolean)
    : [];
}

function detectCnOrigin(originCountries, prodCountries) {
  return originCountries.includes("CN") || (!originCountries.length && prodCountries.length > 0 && prodCountries.every((c) => c === "CN"));
}

function parseStrictPosInt(v) {
  if (typeof v === "number") return (Number.isSafeInteger(v) && v > 0) ? v : 0;
  if (typeof v === "string" && /^\d+$/.test(v.trim())) {
    const n = Number(v.trim());
    return (Number.isSafeInteger(n) && n > 0) ? n : 0;
  }
  return 0;
}

function isValidDetailResponse(d, reqId) {
  if (!d || typeof d !== "object" || Array.isArray(d) || d.success === false) return false;
  const numId = parseStrictPosInt(d.id), expId = parseStrictPosInt(reqId);
  return numId > 0 && expId > 0 && numId === expId;
}

function parseReleaseNotePlatformDetail(note) {
  const s = typeof note === "string" ? note.trim() : "";
  if (!s) return { plat: "", ambiguous: false };
  const matches = [];
  if (/(?:^|[^A-Za-z0-9])netflix(?=$|[^A-Za-z0-9])|网飞/i.test(s)) matches.push("NF");
  if (/(?:^|[^A-Za-z0-9])(?:apple\s*tv\+?|itunes)(?=$|[^A-Za-z0-9])/i.test(s)) matches.push("IT");
  if (/(?:^|[^A-Za-z0-9])(?:amazon(?:\s+prime)?(?:\s+video)?|prime\s+video|freevee)(?=$|[^A-Za-z0-9])/i.test(s)) matches.push("AMZ");
  if (/(?:^|[^A-Za-z0-9])(?:bilibili(?=$|[^A-Za-z0-9])|b站)|哔哩哔哩/i.test(s)) matches.push("B站");
  return matches.length === 1 ? { plat: matches[0], ambiguous: false } : { plat: "", ambiguous: matches.length > 1 };
}

function parseReleaseNotePlatform(note) {
  return parseReleaseNotePlatformDetail(note).plat;
}

function extractCompactMovieReleaseEvents(releaseDatesObj) {
  const valid = !!(releaseDatesObj && typeof releaseDatesObj === "object" && !Array.isArray(releaseDatesObj) && Array.isArray(releaseDatesObj.results));
  if (!valid) return { valid: false, events: null };
  const buckets = new Map();
  for (const regBlock of releaseDatesObj.results) {
    if (!regBlock || typeof regBlock !== "object" || Array.isArray(regBlock) || typeof regBlock.iso_3166_1 !== "string" || !regBlock.iso_3166_1.trim() || !Array.isArray(regBlock.release_dates)) {
      return { valid: false, events: null };
    }
    const region = regBlock.iso_3166_1.trim().toUpperCase();
    const keepRegion = STREAMING_REGION_SET.has(region);
    let regBucket = keepRegion ? buckets.get(region) : null;
    if (keepRegion && !regBucket) {
      regBucket = { d: new Map(), p: new Map() };
      buckets.set(region, regBucket);
    }
    for (const rd of regBlock.release_dates) {
      if (!rd || typeof rd !== "object" || Array.isArray(rd)) return { valid: false, events: null };
      if (typeof rd.type !== "number" || !Number.isInteger(rd.type) || rd.type < 1 || rd.type > 6) return { valid: false, events: null };
      if (typeof rd.release_date !== "string" || !/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(rd.release_date)) return { valid: false, events: null };
      const date = normalizeValidISODate(rd.release_date);
      if (!date) return { valid: false, events: null };
      if (rd.note !== undefined && rd.note !== null && typeof rd.note !== "string") return { valid: false, events: null };
      if (!keepRegion || (rd.type !== 4 && rd.type !== 5)) continue;
      const targetMap = rd.type === 5 ? regBucket.p : regBucket.d;
      const noteRes = rd.type === 5 ? { plat: "", ambiguous: false } : parseReleaseNotePlatformDetail(rd.note);
      const prev = targetMap.get(date);
      if (!prev) {
        targetMap.set(date, { plat: noteRes.ambiguous ? "" : noteRes.plat, conflict: noteRes.ambiguous });
      } else if (rd.type === 4) {
        if (noteRes.ambiguous || (noteRes.plat && prev.plat && prev.plat !== noteRes.plat)) {
          prev.conflict = true;
          prev.plat = "";
        } else if (noteRes.plat && !prev.plat && !prev.conflict) {
          prev.plat = noteRes.plat;
        }
      }
    }
  }
  const events = {};
  for (const [region, regBucket] of buckets.entries()) {
    const toList = (m) => Array.from(m.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : (a[0] > b[0] ? 1 : 0)))
      .map(([date, info]) => ({ date, plat: info.plat || "" }));
    const dList = toList(regBucket.d), pList = toList(regBucket.p);
    if (dList.length || pList.length) events[region] = { d: dList, p: pList };
  }
  return { valid: true, events };
}

function resolveTvStreamingPlatformLabel(det, preferredPlatform) {
  const ids = det && Array.isArray(det.networkIds) ? det.networkIds : [];
  if (!ids.length) return "";
  if (preferredPlatform && Object.prototype.hasOwnProperty.call(STREAMING_TV_NETWORKS, preferredPlatform)) {
    const prefNet = STREAMING_TV_NETWORKS[preferredPlatform];
    if (ids.includes(prefNet)) return STREAMING_NETWORK_LABELS[prefNet] || "";
  }
  for (const id of ids) {
    if (Object.prototype.hasOwnProperty.call(STREAMING_NETWORK_LABELS, id)) return STREAMING_NETWORK_LABELS[id];
  }
  return "";
}

async function fetchMovieDetailInfo(movieId, opts) {
  const key = String(movieId), requireRd = !!(opts && opts.requireReleaseDates);
  const cached = cacheGet(MOVIE_DETAIL_CACHE, key);
  if (cached.hit && (!requireRd || (cached.value && cached.value.releaseDatesValid))) return cached.value;
  const innerKey = (cached.hit && requireRd) ? `mdet_rd:${key}` : `mdet:${key}`;
  registerFlightCaller(innerKey, opts && opts.priority, TMDB_GATE, opts && opts.childFlights);
  return dedupeFlight(innerKey, async () => {
    const d = await tmdbGetSafe(
      `movie/${movieId}`,
      { language: "zh-CN", append_to_response: "external_ids,images,release_dates", include_image_language: "null" },
      4000,
      readFlightPriority(innerKey, 10),
      innerKey
    );
    if (!isValidDetailResponse(d, movieId)) return null;
    const originCountries = Array.isArray(d.origin_country) ? d.origin_country : [];
    const prodCountries = Array.isArray(d.production_countries) ? d.production_countries.map((c) => c && c.iso_3166_1).filter(Boolean) : [];
    const rdParsed = extractCompactMovieReleaseEvents(d.release_dates);
    const out = {
      imdbId: d.imdb_id || (d.external_ids && d.external_ids.imdb_id) || "",
      isCN: detectCnOrigin(originCountries, prodCountries),
      originCountries: normalizeCountryCodes(originCountries),
      productionCountries: normalizeCountryCodes(prodCountries),
      genreIds: extractGenreIds(d.genres),
      releaseDate: normalizeValidISODate(d.release_date),
      releaseDatesValid: rdParsed.valid,
      releaseEvents: rdParsed.events,
      backdropPath: d.images ? pickBestTextlessImage(d.images.backdrops, 1280) : "",
      posterPath: d.images ? pickBestTextlessImage(d.images.posters, 500) : ""
    };
    const existing = cacheGet(MOVIE_DETAIL_CACHE, key);
    if (rdParsed.valid || (!requireRd && !(existing.hit && existing.value && existing.value.releaseDatesValid))) {
      cacheSet(MOVIE_DETAIL_CACHE, key, out, CACHE_TTL_MS);
    }
    return out;
  });
}

async function fetchTvDetailInfo(tvId, opts) {
  const key = String(tvId), skipSeasonScan = !!(opts && opts.skipSeasonScan), today = (opts && normalizeValidISODate(opts.today)) || todayISO(), cacheKey = `${key}:${today}`;
  const cached = cacheGet(TV_DETAIL_CACHE, cacheKey);
  if (cached.hit) return cached.value;

  const flightKey = skipSeasonScan ? `tv_skip:${key}:${today}` : `tv:${key}:${today}`;
  registerFlightCaller(flightKey, opts && opts.priority, TMDB_GATE, opts && opts.childFlights);
  return dedupeFlight(flightKey, async () => {
    const d = await tmdbGetSafe(
      `tv/${tvId}`,
      { language: "zh-CN", append_to_response: "external_ids,images", include_image_language: "null" },
      3800,
      readFlightPriority(flightKey, 10),
      flightKey
    );
    if (!isValidDetailResponse(d, tvId)) return null;

    const originCountries = Array.isArray(d.origin_country) ? d.origin_country : [];
    const prodCountries = Array.isArray(d.production_countries) ? d.production_countries.map((c) => c && c.iso_3166_1).filter(Boolean) : [];
    const isCN = detectCnOrigin(originCountries, prodCountries);
    const imdbId = (d.external_ids && d.external_ids.imdb_id) ? d.external_ids.imdb_id : "";
    const lastEp = d.last_episode_to_air || null, nextEp = d.next_episode_to_air || null, status = String(d.status || "");
    const isEnded = (status === "Ended" || status === "Canceled");
    const lastIsRegular = !!(lastEp && typeof lastEp.season_number === "number" && lastEp.season_number > 0);
    const nextIsRegular = !!(nextEp && typeof nextEp.season_number === "number" && nextEp.season_number > 0);
    const lastEpNum = (lastEp && lastIsRegular && typeof lastEp.episode_number === "number" && lastEp.episode_number > 0) ? lastEp.episode_number : null;
    const nextEpNum = (nextEp && nextIsRegular && typeof nextEp.episode_number === "number" && nextEp.episode_number > 0) ? nextEp.episode_number : null;
    const lastEpDate = normalizeValidISODate(lastEp && lastEp.air_date), nextEpDate = normalizeValidISODate(nextEp && nextEp.air_date);
    const firstAirDate = normalizeValidISODate(d.first_air_date);
    const lastAiredRegular = (lastIsRegular && lastEpDate && lastEpDate <= today)
      ? { season: lastEp.season_number, episode: lastEpNum, airDate: lastEpDate }
      : null;
    const nextAiredRegular = (nextIsRegular && nextEpDate && nextEpDate <= today)
      ? { season: nextEp.season_number, episode: nextEpNum, airDate: nextEpDate }
      : null;
    const confirmedAiredEp = (nextAiredRegular && (!lastAiredRegular || nextAiredRegular.airDate >= lastAiredRegular.airDate))
      ? nextAiredRegular
      : lastAiredRegular;
    const airedRegularEps = [];
    if (lastAiredRegular) airedRegularEps.push(lastAiredRegular);
    if (nextAiredRegular) airedRegularEps.push(nextAiredRegular);
    let activeEp = lastEp, activeEpDate = lastEpDate;
    if (nextEp && nextEpDate && nextEpDate <= today && nextIsRegular && (!lastIsRegular || !activeEpDate || activeEpDate > today || nextEpDate >= activeEpDate)) {
      activeEp = nextEp; activeEpDate = nextEpDate;
    }

    const regularActive = (activeEp && typeof activeEp.season_number === "number" && activeEp.season_number > 0) ? activeEp : null;
    const regActiveEpNum = (regularActive && typeof regularActive.episode_number === "number" && regularActive.episode_number > 0) ? regularActive.episode_number : null;
    const regActiveDate = regularActive ? normalizeValidISODate(regularActive.air_date) : "";
    let airDate = (regularActive ? regActiveDate : "") || firstAirDate;
    let seasonNum = regularActive ? regularActive.season_number : null;
    let epNum = regActiveEpNum;
    let activeSeasonAired = !!regularActive, seasonTotal = null, forceScanSeason = false;
    const scannedFutureSeasonDates = new Map();
    const allRegularSeasons = Array.isArray(d.seasons)
      ? d.seasons.filter((s) => s && typeof s.season_number === "number" && s.season_number > 0).sort((a, b) => a.season_number - b.season_number)
      : [];
    const regularSeasons = allRegularSeasons.filter((s) => (s.episode_count || 0) > 0);
    const s1PremiereFuture = !!(nextEp && nextIsRegular && nextEpDate && nextEpDate > today && nextEp.season_number === 1 && nextEp.episode_number === 1);

    if (seasonNum) {
      const sObj = regularSeasons.find((s) => s.season_number === seasonNum);
      if (sObj) seasonTotal = sObj.episode_count;
    } else if (regularSeasons.length > 0) {
      const airedOrStarted = regularSeasons.filter((s) => { const sAir = normalizeValidISODate(s.air_date); return sAir && sAir <= today; });
      const undated = regularSeasons.filter((s) => !normalizeValidISODate(s.air_date));
      const chosenS = airedOrStarted.length > 0 ? airedOrStarted[airedOrStarted.length - 1]
        : (undated.length > 0 ? undated[undated.length - 1] : regularSeasons[regularSeasons.length - 1]);
      seasonNum = chosenS.season_number; seasonTotal = chosenS.episode_count;
      const chosenSAir = normalizeValidISODate(chosenS.air_date);
      activeSeasonAired = !!((chosenSAir && chosenSAir <= today) || (!chosenSAir && !s1PremiereFuture && chosenS.season_number === 1 && firstAirDate && firstAirDate <= today));
      if (!airDate && chosenSAir && chosenSAir <= today) airDate = chosenSAir;
      forceScanSeason = true;
    } else if (!allRegularSeasons.length && !s1PremiereFuture && firstAirDate && firstAirDate <= today) {
      activeSeasonAired = true;
    }

    const airAge = (airDate && airDate <= today) ? daysBetweenISO(airDate, today) : -1;
    const hasPendingNextInShow = !!(nextEp && nextEpDate && nextEpDate > today && nextIsRegular);
    const shouldScanSeason = !!seasonNum && (
      forceScanSeason || (nextEp && nextEpDate && nextEpDate <= today && nextIsRegular) || ((!isEnded || hasPendingNextInShow) && airAge >= 0 && airAge <= 10)
    );

    let seasonScanFailed = false, skippedScanPartial = false;
    if (shouldScanSeason) {
      if (skipSeasonScan) skippedScanPartial = true;
      else {
        const scanSeason = async (sNum, fallbackTotal, curEpNum, curAirDate) => {
          const sData = await tmdbGetSafe(`tv/${tvId}/season/${sNum}`, { language: "zh-CN" }, 2600, readFlightPriority(flightKey, 10), flightKey);
          if (!sData) return { ok: false, eps: [], total: fallbackTotal, maxAiredNum: curEpNum || 0, maxAirDate: curAirDate || "", minFutureAirDate: "" };
          const eps = Array.isArray(sData.episodes) ? sData.episodes : [];
          let nextTotal = fallbackTotal, maxAiredNum = curEpNum || 0, maxAirDate = curAirDate || "", minFutureAirDate = "";
          if (eps.length > 0) {
            if (!nextTotal || eps.length > nextTotal) nextTotal = eps.length;
            for (const e of eps) {
              if (!e || typeof e.episode_number !== "number" || e.episode_number <= 0) continue;
              const eAir = normalizeValidISODate(e.air_date);
              if (eAir && eAir <= today) {
                if (e.episode_number > maxAiredNum) { maxAiredNum = e.episode_number; maxAirDate = eAir; }
                else if (e.episode_number === maxAiredNum && (!maxAirDate || eAir > maxAirDate)) maxAirDate = eAir;
              } else if (eAir && eAir > today && (!minFutureAirDate || eAir < minFutureAirDate)) {
                minFutureAirDate = eAir;
              }
            }
          }
          return { ok: true, eps, total: nextTotal, maxAiredNum, maxAirDate, minFutureAirDate };
        };

        const res1 = await scanSeason(seasonNum, seasonTotal, epNum, regularActive ? airDate : "");
        if (!res1.ok) seasonScanFailed = true;
        else {
          if (res1.total) seasonTotal = res1.total;
          if (res1.maxAiredNum > 0) {
            epNum = res1.maxAiredNum; if (res1.maxAirDate) airDate = res1.maxAirDate; activeSeasonAired = true;
          } else if (forceScanSeason && !regularActive && res1.eps.length > 0) {
            if (res1.minFutureAirDate) scannedFutureSeasonDates.set(seasonNum, res1.minFutureAirDate);
            const curIdx = regularSeasons.findIndex((s) => s.season_number === seasonNum);
            const fallbackFromPrev = async () => {
              const prevS = regularSeasons[curIdx - 1];
              const resPrev = await scanSeason(prevS.season_number, prevS.episode_count, 0, "");
              if (!resPrev.ok) {
                seasonScanFailed = true;
                if (res1.minFutureAirDate) { seasonNum = null; seasonTotal = null; epNum = null; activeSeasonAired = false; }
                return;
              }
              if (resPrev.maxAiredNum > 0) {
                seasonNum = prevS.season_number; seasonTotal = resPrev.total || prevS.episode_count;
                epNum = resPrev.maxAiredNum; if (resPrev.maxAirDate) airDate = resPrev.maxAirDate; activeSeasonAired = true;
              } else if (res1.minFutureAirDate) {
                if (resPrev.eps.length > 0 && resPrev.minFutureAirDate) scannedFutureSeasonDates.set(prevS.season_number, resPrev.minFutureAirDate);
                if (resPrev.eps.length > 0 && resPrev.minFutureAirDate) {
                  seasonNum = null;
                  seasonTotal = null;
                  epNum = null;
                  airDate = "";
                  activeSeasonAired = false;
                }
                else {
                  seasonNum = prevS.season_number; seasonTotal = resPrev.total || prevS.episode_count; epNum = null;
                  const prevSAir = normalizeValidISODate(prevS.air_date);
                  activeSeasonAired = !!((prevSAir && prevSAir <= today) || (!prevSAir && !s1PremiereFuture && prevS.season_number === 1 && firstAirDate && firstAirDate <= today));
                }
              }
            };
            if (curIdx > 0) await fallbackFromPrev();
            else if (res1.minFutureAirDate) {
              seasonNum = null;
              seasonTotal = null;
              epNum = null;
              airDate = "";
              activeSeasonAired = false;
            }
          }
        }
      }
    }

    const hasFutureNextEp = !!(nextEp && nextEpDate && nextEpDate > today && seasonNum && nextEp.season_number === seasonNum);
    const totalEps = (typeof d.number_of_episodes === "number" && d.number_of_episodes > 0) ? d.number_of_episodes : null;
    let rawUpcomingPremiereDate = "";
    if (status !== "Canceled") {
      if (firstAirDate && firstAirDate > today) rawUpcomingPremiereDate = firstAirDate;
      else if (nextEp && nextIsRegular && nextEpDate && nextEpDate > today && nextEpNum === 1) rawUpcomingPremiereDate = nextEpDate;
      else if (lastIsRegular && lastEpDate && lastEpDate > today && lastEpNum === 1 && !(nextAiredRegular && nextAiredRegular.season >= lastEp.season_number)) {
        rawUpcomingPremiereDate = lastEpDate;
      } else if (allRegularSeasons.length > 0) {
        const lastBlocksSeason = !!(lastIsRegular && (!lastEpDate || lastEpDate <= today || (lastEpNum && lastEpNum > 1)));
        const minPremiereSeason = Math.max(
          lastBlocksSeason ? lastEp.season_number : 0,
          (nextEp && nextIsRegular && nextEpNum && nextEpNum > 1) ? nextEp.season_number : 0
        );
        for (const rs of allRegularSeasons) {
          const rsAir = normalizeValidISODate(rs.air_date);
          if (rsAir && rsAir > today && rs.season_number > minPremiereSeason) { rawUpcomingPremiereDate = rsAir; break; }
        }
      }
    }
    let upcomingPremiereDate = rawUpcomingPremiereDate;
    if (status !== "Canceled" && !upcomingPremiereDate && scannedFutureSeasonDates.size > 0) {
      for (const fDate of scannedFutureSeasonDates.values()) {
        if (fDate && fDate > today && (!upcomingPremiereDate || fDate < upcomingPremiereDate)) upcomingPremiereDate = fDate;
      }
    }

    const hasEpSchedule = (ep) => !!(ep && (normalizeValidISODate(ep.air_date) || (Number.isInteger(ep.season_number) && ep.season_number >= 0) || (Number.isInteger(ep.episode_number) && ep.episode_number > 0)));
    const hasAnySeasonAir = Array.isArray(d.seasons) && d.seasons.some((s) => s && !!normalizeValidISODate(s.air_date));
    const hasSpecialEvidence = (Array.isArray(d.seasons) && d.seasons.some((s) => s && s.season_number === 0))
      || !!(lastEp && lastEp.season_number === 0)
      || !!(nextEp && nextEp.season_number === 0);
    const hasSubstantiveRegularSeason = allRegularSeasons.some((s) => (s.episode_count || 0) > 0 || !!normalizeValidISODate(s.air_date));
    const hasSpecialOnly = hasSpecialEvidence && !hasSubstantiveRegularSeason && !lastIsRegular && !nextIsRegular;
    const info = {
      imdbId, isCN, originCountries: normalizeCountryCodes(originCountries), productionCountries: normalizeCountryCodes(prodCountries),
      genreIds: extractGenreIds(d.genres),
      hasDetailScheduleEvidence: !!(firstAirDate || upcomingPremiereDate || hasEpSchedule(nextEp) || hasEpSchedule(lastEp) || hasAnySeasonAir),
      rawHasDetailScheduleEvidence: !!(firstAirDate || rawUpcomingPremiereDate || hasEpSchedule(nextEp) || hasEpSchedule(lastEp) || hasAnySeasonAir),
      hasSpecialOnly,
      isCanceled: status === "Canceled",
      networkIds: Array.isArray(d.networks) ? d.networks.map((n) => (n && n.id != null ? String(n.id) : "")).filter(Boolean) : [],
      firstAirDate, airDate, season: seasonNum || undefined, episode: epNum || undefined,
      seasonTotal: seasonTotal || undefined, totalEps: totalEps || undefined,
      isEnded: isEnded && !hasFutureNextEp, hasFutureNextEp, activeSeasonAired,
      nextAirDate: (nextEp && nextIsRegular && nextEpDate) ? nextEpDate : "",
      nextSeason: (nextEp && nextIsRegular) ? nextEp.season_number : undefined,
      nextEpisodeNumber: nextEpNum || undefined, upcomingPremiereDate, rawUpcomingPremiereDate,
      airedEp: confirmedAiredEp,
      airedRegularEps,
      futureEpConflict: (lastIsRegular && lastEpDate && lastEpDate > today)
        ? { season: lastEp.season_number, episode: lastEpNum, airDate: lastEpDate }
        : null,
      seasonsMeta: allRegularSeasons.map((s) => {
        const rawAirDate = normalizeValidISODate(s.air_date);
        return {
          seasonNumber: s.season_number,
          airDate: scannedFutureSeasonDates.get(s.season_number) || rawAirDate,
          rawAirDate,
          episodeCount: (typeof s.episode_count === "number" && isFinite(s.episode_count)) ? s.episode_count : 0
        };
      }),
      cleanBackdrop: d.images ? pickBestTextlessImage(d.images.backdrops, 1280) : "",
      cleanPoster: d.images ? pickBestTextlessImage(d.images.posters, 500) : ""
    };
    if (seasonScanFailed || skippedScanPartial) { info._partial = true; return info; }
    cacheSet(TV_DETAIL_CACHE, cacheKey, info, CACHE_TTL_MS);
    return info;
  });
}

function buildCalibratedTvStatus(tvInfo, doubanInfo, isVariety) {
  const unit = isVariety ? "期" : "集", seasonNum = tvInfo && tvInfo.season ? tvInfo.season : null;
  const prefix = (seasonNum && seasonNum > 1) ? (IS_TVOS ? `S${seasonNum}` : `S${seasonNum} `) : "";
  let epNum = tvInfo && tvInfo.episode ? tvInfo.episode : null, seasonTotal = tvInfo && tvInfo.seasonTotal ? tvInfo.seasonTotal : null;
  const totalEps = tvInfo && tvInfo.totalEps ? tvInfo.totalEps : null, hasFutureNextEp = !!(tvInfo && tvInfo.hasFutureNextEp);
  const isCanceled = !!(tvInfo && tvInfo.isCanceled);
  const isTmdbIncompleteCancel = !!(isCanceled && tvInfo && tvInfo.episode && tvInfo.seasonTotal && tvInfo.episode < tvInfo.seasonTotal);
  let isEnded = !!(tvInfo && tvInfo.isEnded) && !hasFutureNextEp;

  if (doubanInfo && (!seasonNum || seasonNum === 1 || !!doubanInfo.exactSeasonMatch)) {
    const dbAired = doubanInfo.airedEp, dbTotal = doubanInfo.totalEp;
    if (dbTotal && (!seasonTotal || !seasonNum || seasonNum === 1)) seasonTotal = Math.max(seasonTotal || 0, dbTotal);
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
    const seasonFinished = !hasFutureNextEp && !(isCanceled && seasonTotal && epNum < seasonTotal) && (isEnded || (seasonTotal && epNum >= seasonTotal));
    epLabel = seasonFinished ? `${prefix}全${Math.max(seasonTotal || 0, epNum)}${unit}` : `${prefix}更至${epNum}${unit}`;
  } else if (seasonTotal) {
    epLabel = (isEnded && !hasFutureNextEp && !isCanceled) ? `${prefix}全${seasonTotal}${unit}` : `${prefix}共${seasonTotal}${unit}`;
  } else if (totalEps) {
    epLabel = (isEnded && !hasFutureNextEp && !isCanceled) ? `全${totalEps}${unit}` : `共${totalEps}${unit}`;
  }
  return { airDate: (tvInfo && tvInfo.airDate) || "", season: seasonNum || undefined, episode: epNum || undefined, epLabel };
}

function pickReliableRating(doubanScore, tmdbVoteAvg, tmdbVoteCount, minReliableVotes) {
  if (typeof doubanScore === "number" && isFinite(doubanScore) && doubanScore > 0 && doubanScore <= 10) {
    const val = Number(doubanScore.toFixed(1));
    if (val > 0 && val <= 10) return { score: val, source: "豆瓣", tag: `豆瓣 ${val.toFixed(1)}` };
  }
  const votes = (typeof tmdbVoteCount === "number" && isFinite(tmdbVoteCount)) ? tmdbVoteCount : 0;
  const avg = (typeof tmdbVoteAvg === "number" && isFinite(tmdbVoteAvg)) ? tmdbVoteAvg : 0;
  if (avg > 0 && avg <= 10) {
    const val = Number(avg.toFixed(1));
    if (val > 0 && val <= 10 && ((avg < 9.8 && votes >= minReliableVotes) || (avg >= 9.8 && votes >= Math.max(15, minReliableVotes * 3)))) {
      return { score: val, source: "TMDB", tag: `TMDB ${val.toFixed(1)}` };
    }
  }
  return { score: undefined, source: "", tag: "" };
}

function computeHotRecentScore(item, mediaType, dbInfo, displayDate, today, scoreOpts) {
  const exemptOldDecay = !!(scoreOpts && (scoreOpts.catKey === "kidsAnimation" || scoreOpts.catKey === "documentary" || scoreOpts.catKey === "classicMasterpieces"));
  const seriesAgeDays = (mediaType === "tv" && isValidISODate(item.first_air_date) && isValidISODate(today) && item.first_air_date <= today)
    ? daysBetweenISO(item.first_air_date, today) : -1;
  const rawVotes = item.vote_count || 0;
  const effectiveVotes = (mediaType === "tv" && !exemptOldDecay && seriesAgeDays > 365 * 8) ? Math.min(rawVotes, 300) : rawVotes;
  const pop = Math.log10((item.popularity || 0) + 1) * 34, votes = Math.log10(effectiveVotes + 1) * 16;
  const ageDays = (isValidISODate(displayDate) && isValidISODate(today)) ? daysBetweenISO(displayDate, today) : -1;
  let recency = 0;
  if (ageDays >= 0 && ageDays <= 14) recency = 20;
  else if (ageDays > 14 && ageDays <= 30) recency = 15;
  else if (ageDays > 30 && ageDays <= 60) recency = 10;
  else if (ageDays > 60 && ageDays <= 95) recency = 5;

  let doubanBoost = 0;
  const safeDbScore = dbInfo ? safeRatingNum(dbInfo.score) : 0, safeTmdbAvg = safeRatingNum(item.vote_average);
  if (dbInfo) {
    if (dbInfo.inHotPool) doubanBoost += 16;
    if (safeDbScore > 0) doubanBoost += 14 + (safeDbScore >= 7.2 ? (safeDbScore - 7.0) * 3.5 : 0);
  } else if (safeTmdbAvg >= 7.2 && item.vote_count >= 20) {
    doubanBoost += (safeTmdbAvg - 7.0) * 2.5;
  }

  let ageAdj = 0;
  if (seriesAgeDays >= 0) {
    if (seriesAgeDays <= 180) ageAdj = 10;
    else if (!exemptOldDecay && seriesAgeDays > 365 * 15) ageAdj = -10;
    else if (!exemptOldDecay && seriesAgeDays > 365 * 8) ageAdj = -6;
  }
  const det = scoreOpts && scoreOpts.det ? scoreOpts.det : null;
  if (ageAdj < 0 && det && isValidISODate(det.airDate) && isValidISODate(today) && det.airDate <= today &&
      daysBetweenISO(det.airDate, today) <= 14 && det.episode && (safeDbScore >= 8.0 || safeTmdbAvg >= 8.2)) {
    ageAdj *= 0.5;
  }
  return pop + votes + recency + doubanBoost + ageAdj;
}

function buildDateTagLabel(displayDate, { upcomingMode, recentReleaseMode, isTv, streamingKind, today, yest, tomorrow, todayYear }) {
  if (!displayDate || !/^\d{4}-\d{2}-\d{2}$/.test(displayDate)) return "";
  const shortD = displayDate.slice(0, 4) === todayYear ? displayDate.slice(5, 10).replace("-", ".") : displayDate.replace(/-/g, ".");
  if (recentReleaseMode) {
    const s = streamingKind === "digital" ? "已上线" : (streamingKind === "physical" ? "已发行" : (isTv ? "已开播" : "已上映"));
    return displayDate === today ? `今日${s}` : `${shortD}${s}`;
  }
  if (upcomingMode) {
    const s = streamingKind === "digital" ? "上线" : (streamingKind === "physical" ? "发行" : (isTv ? "开播" : "上映"));
    return displayDate === tomorrow ? `明日${s}` : `${shortD}${s}`;
  }
  if (!isTv) return displayDate === today ? "今日上映" : `${shortD}上映`;
  const upd = IS_TVOS ? "更" : "更新";
  if (displayDate === today) return `今日${upd}`;
  return displayDate === yest ? `昨日${upd}` : `${shortD}${upd}`;
}

function buildVideoItem(c, mediaType, det, dbInfo, options) {
  const item = c.raw, isTv = mediaType === "tv", isVariety = !!(options && options.isVariety), isMixed = !!(options && options.isMixed);
  const upcomingMode = !!(options && options.upcomingMode), recentReleaseMode = !!(options && options.recentReleaseMode), minReliableVotes = (options && options.minReliableVotes) || (isTv ? 2 : 3);
  const platformTag = (options && typeof options.platformTag === "string") ? options.platformTag.trim() : "";
  const streamingKind = (options && options.streamingKind) || "";
  const today = (options && options.today) || todayISO(), yest = (options && options.yest) || yesterdayISO();
  const tomorrow = (options && options.tomorrow) || tomorrowISO(), todayYear = today.slice(0, 4);
  const calibratedTv = (!upcomingMode && isTv) ? buildCalibratedTvStatus(det, dbInfo, isVariety) : null;
  const reliable = upcomingMode ? { score: undefined, source: "", tag: "" } : pickReliableRating(dbInfo ? dbInfo.score : null, item.vote_average, item.vote_count, minReliableVotes);
  const baseGenres = formatGenres(item.genre_ids), epLabel = (!upcomingMode && calibratedTv && calibratedTv.epLabel) ? calibratedTv.epLabel : "";
  const upcomingOverride = (upcomingMode && options && options.upcomingDate) ? normalizeValidISODate(options.upcomingDate) : "";
  const displayDate = upcomingMode
    ? (upcomingOverride || (isTv ? (normalizeValidISODate(det && det.upcomingPremiereDate) || normalizeValidISODate(item.first_air_date)) : (normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(item.release_date))))
    : (isTv ? (normalizeValidISODate(calibratedTv && calibratedTv.airDate) || normalizeValidISODate(item.first_air_date)) : (normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(item.release_date)));

  const cleanBackdrop = det ? (isTv ? (det.cleanBackdrop || "") : (det.backdropPath || "")) : "";
  const cleanPoster = det ? (isTv ? (det.cleanPoster || "") : (det.posterPath || "")) : "";
  const finalBackdrop = IS_TVOS ? (cleanBackdrop || item.backdrop_path || cleanPoster || item.poster_path || "") : (cleanBackdrop || item.backdrop_path || "");
  const finalPoster = IS_TVOS ? (cleanPoster || item.poster_path || cleanBackdrop || item.backdrop_path || "") : (cleanPoster || item.poster_path || "");
  const dateTag = buildDateTagLabel(displayDate, { upcomingMode, recentReleaseMode, isTv, streamingKind, today, yest, tomorrow, todayYear });

  const tagParts = [];
  if (IS_TVOS) {
    const primaryGenre = baseGenres ? baseGenres.split("/")[0] : "";
    if (upcomingMode) {
      if (platformTag) tagParts.push(platformTag);
      if (dateTag) tagParts.push(dateTag);
      if (primaryGenre) tagParts.push(primaryGenre);
    }
    else if (isTv) {
      if (reliable.tag) tagParts.push(reliable.tag);
      if (epLabel) tagParts.push(epLabel);
      if (dateTag) tagParts.push(dateTag);
      if (tagParts.length < 2 && primaryGenre) tagParts.push(primaryGenre);
    }
    else {
      if (reliable.tag) tagParts.push(reliable.tag);
      if (dateTag) tagParts.push(dateTag);
      if (primaryGenre) tagParts.push(primaryGenre);
    }
  } else {
    if (epLabel) tagParts.push(epLabel);
    if (platformTag) tagParts.push(platformTag);
    if (dateTag) tagParts.push(dateTag);
    if (reliable.tag) tagParts.push(reliable.tag);
    if (baseGenres) tagParts.push(baseGenres);
  }

  const finalScore = upcomingMode
    ? (Math.log10((item.popularity || 0) + 1) * 30 - Math.min(Math.max(0, daysBetweenISO(today, displayDate || tomorrow)), 90) * 0.25)
    : computeHotRecentScore(item, mediaType, dbInfo, displayDate, today, { catKey: options && options.catKey, det });
  const ratingSortVal = reliable.score || ((typeof item.vote_count === "number" && item.vote_count >= 15) ? safeRatingNum(item.vote_average) : 0);
  const numericSingleId = (typeof item.id === "number" && isFinite(item.id)) ? item.id : (/^\d+$/.test(String(item.id)) ? Number(item.id) : String(item.id));

  return {
    _sortDate: displayDate || "", _finalScore: finalScore, _ratingSort: upcomingMode ? 0 : ratingSortVal,
    _windowTier: (options && typeof options._windowTier === "number") ? options._windowTier : 0,
    item: {
      id: isMixed ? `${mediaType}.${item.id}` : numericSingleId,
      type: "tmdb", mediaType, title: c.title, description: item.overview || "", releaseDate: displayDate,
      posterPath: finalPoster, backdropPath: finalBackdrop,
      rating: upcomingMode ? undefined : reliable.score,
      genreTitle: tagParts.join(" · "),
      durationText: upcomingMode ? undefined : (epLabel || undefined)
    }
  };
}

function sortMappedItems(mapped, sortMode, todayRef) {
  if (sortMode === "on_air_recent") {
    const today = todayRef || todayISO();
    const airBucket = (e) => {
      const d = e._sortDate;
      if (!d || !isValidISODate(d) || d > today) return 4;
      const age = daysBetweenISO(d, today);
      return age === 0 ? 0 : age === 1 ? 1 : age <= 3 ? 2 : age <= 7 ? 3 : 4;
    };
    mapped.sort((a, b) => (airBucket(a) - airBucket(b)) || (b._finalScore - a._finalScore));
  } else if (sortMode === "latest_update") {
    mapped.sort((a, b) => b._sortDate.localeCompare(a._sortDate) || (b._finalScore - a._finalScore));
  } else if (sortMode === "top_rated") {
    mapped.sort((a, b) => (b._ratingSort - a._ratingSort) || (b._finalScore - a._finalScore));
  } else {
    mapped.sort((a, b) => ((a._windowTier || 0) - (b._windowTier || 0)) || (b._finalScore - a._finalScore));
  }
}

function balanceMixedCandidates(candidates, limit, equalBalance) {
  if (!Array.isArray(candidates) || candidates.length <= limit) return candidates ? candidates.slice() : [];
  const tvIndices = [], mvIndices = [];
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
  for (let i = 0; i < candidates.length && picked.size < limit; i++) picked.add(i);
  return Array.from(picked).sort((a, b) => a - b).map((idx) => candidates[idx]);
}
// ==============================================================================
// 跨 VM 分页账本 + 公共详情/豆瓣精查/提交管线 + 常规双轨/混合/经典/定档四大流水线
// ==============================================================================
let PAGE_WRITE_SEQ = 0;
const PERSIST_PAGE_MAX = 20;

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
    if (pNum < page && Array.isArray(entry.ids)) for (const id of entry.ids) out.add(id);
  }
  if (!rec.pages.size) CATEGORY_PAGE_SEEN.delete(baseKey);
  return out;
}

function fnv1aHex(str) {
  let h = 0x811c9dc5;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

function extendPageChainSig(prevSig, pageNum, ids) {
  return fnv1aHex(`${prevSig || ""}|${pageNum}:${Array.isArray(ids) ? ids.join(",") : ""}`);
}

function persistedPageKey(baseKey, page) { return `${PERSIST_PAGE_SEEN_PREFIX}${baseKey}:p${page}`; }

function parsePersistedSinglePage(rawVal, nowTs) {
  if (!rawVal || typeof rawVal !== "string") return null;
  let obj = null;
  try { obj = JSON.parse(rawVal); } catch (e) { return null; }
  if (!obj || typeof obj !== "object" || !Array.isArray(obj.ids)) return null;
  if (typeof obj.ts !== "number" || !isFinite(obj.ts) || ((nowTs || Date.now()) - obj.ts) >= CATEGORY_TTL_MS || typeof obj.priorSig !== "string") return null;
  return { ts: obj.ts, ids: obj.ids.map((id) => String(id)).filter(Boolean), priorSig: obj.priorSig };
}

async function loadPersistedPriorState(baseKey, page, nowTs) {
  const ids = new Set();
  if (page <= 1 || !baseKey || typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.get !== "function") return { ids, sig: "" };
  const now = nowTs || Date.now(), maxPrior = Math.min(page - 1, PERSIST_PAGE_MAX), reads = [];
  for (let p = 1; p <= maxPrior; p++) reads.push(storageGetWithTimeout(persistedPageKey(baseKey, p), PERSIST_READ_TIMEOUT_MS).promise);
  const results = await Promise.all(reads);
  let sig = "";
  for (let p = 1; p <= maxPrior; p++) {
    const res = results[p - 1], entry = (res && res.ok && res.value) ? parsePersistedSinglePage(res.value, now) : null;
    if (!entry || entry.priorSig !== (p === 1 ? "" : sig)) continue;
    for (const id of entry.ids) ids.add(id);
    sig = extendPageChainSig(sig, p, entry.ids);
  }
  return { ids, sig };
}

async function loadPersistedPriorSeenIds(baseKey, page) {
  return (await loadPersistedPriorState(baseKey, page, Date.now())).ids;
}

function savePersistedPageSeenIds(baseKey, page, ids, ts, opts) {
  const emptyRes = { written: false, overlap: false, priorIds: [] };
  if (!baseKey || page < 1 || page > PERSIST_PAGE_MAX || typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.set !== "function") {
    return Promise.resolve(emptyRes);
  }
  const storageKey = persistedPageKey(baseKey, page);
  const abortIfPriorOverlap = !!(opts && opts.abortIfPriorOverlap);
  const defaultMediaType = (opts && opts.defaultMediaType) ? opts.defaultMediaType : "";
  const nextIds = Array.isArray(ids) ? ids.map((id) => String(id)).filter(Boolean) : [];
  const prev = PERSIST_PAGE_SEEN_SAVE_CHAINS.get(storageKey) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    const now = ts || Date.now();
    if (page === 1) {
      await storageSetWithTimeout(storageKey, JSON.stringify({ v: 2, ts: now, ids: nextIds, priorSig: "" }), PERSIST_SET_TIMEOUT_MS);
      return { written: true, overlap: false, priorIds: [] };
    }
    const hasOverlap = (rawSet) => {
      if (!abortIfPriorOverlap || !rawSet || !rawSet.size || !nextIds.length) return false;
      const priorSet = defaultMediaType ? mergePriorSeenUids(null, rawSet, defaultMediaType) : rawSet;
      return nextIds.some((id) => priorSet.has(id));
    };
    let prior = await loadPersistedPriorState(baseKey, page, now);
    if (hasOverlap(prior.ids)) return { written: false, overlap: true, priorIds: Array.from(prior.ids) };
    for (let attempt = 0; attempt < 2; attempt++) {
      await storageSetWithTimeout(storageKey, JSON.stringify({ v: 2, ts: now, ids: nextIds, priorSig: prior.sig }), PERSIST_SET_TIMEOUT_MS);
      if (!abortIfPriorOverlap) return { written: true, overlap: false, priorIds: [] };
      const after = await loadPersistedPriorState(baseKey, page, Date.now());
      if (hasOverlap(after.ids)) return { written: false, overlap: true, priorIds: Array.from(after.ids) };
      if (after.sig === prior.sig) return { written: true, overlap: false, priorIds: [] };
      prior = after;
    }
    return { written: false, overlap: true, priorIds: Array.from(prior.ids) };
  });
  PERSIST_PAGE_SEEN_SAVE_CHAINS.set(storageKey, next);
  next.finally(() => { if (PERSIST_PAGE_SEEN_SAVE_CHAINS.get(storageKey) === next) PERSIST_PAGE_SEEN_SAVE_CHAINS.delete(storageKey); });
  return next;
}

function getMaxLowerPageSeq(baseKey, page) {
  if (page <= 1) return 0;
  const rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (!rec || !(rec.pages instanceof Map)) return 0;
  let maxSeq = 0;
  for (const [pNum, entry] of rec.pages.entries()) if (pNum < page && entry && typeof entry.seq === "number" && entry.seq > maxSeq) maxSeq = entry.seq;
  return maxSeq;
}

function extractPageNumFromKey(key, baseKey) {
  const prefix = `${baseKey}:`;
  if (!key.startsWith(prefix)) return null;
  const m = key.slice(prefix.length).match(/^(?:\d{4}-\d{2}-\d{2}:)?p(\d+)$/);
  return m ? parseInt(m[1], 10) : null;
}

function invalidateLaterPages(baseKey, page) {
  for (const key of Array.from(CATEGORY_CACHE.keys())) {
    const pNum = extractPageNumFromKey(key, baseKey);
    if (pNum !== null && pNum > page) CATEGORY_CACHE.delete(key);
  }
  const rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (rec && rec.pages instanceof Map) {
    for (const pNum of Array.from(rec.pages.keys())) if (pNum > page) rec.pages.delete(pNum);
  }
}

function recordPageSeenIds(baseKey, page, ids, ts) {
  const now = ts || Date.now();
  let rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (!rec || !(rec.pages instanceof Map)) rec = { pages: new Map() };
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
      if (pNum !== null && pNum >= 1 && pNum < page) pending.push(prom);
    }
    if (!pending.length) break;
    await Promise.all(pending.map((p) => p.catch(() => {})));
  }
}

async function getValidCrossVmCachedPage(flightKey, seenKey, page, defaultMediaType) {
  const catCached = CATEGORY_CACHE.get(flightKey);
  if (!catCached || (Date.now() - catCached.ts) >= (catCached.ttl || CATEGORY_TTL_MS)) return null;
  if (page === 1) return catCached.value;
  const memPrior = mergePriorSeenUids(getPriorSeenIds(seenKey, page), null, defaultMediaType);
  if (!Array.isArray(catCached.value) || !catCached.value.some((it) => memPrior.has(makeMediaUid(it.mediaType, it.id)))) {
    const cachedUids = Array.isArray(catCached.value) ? catCached.value.map((it) => makeMediaUid(it.mediaType, it.id)).filter(Boolean) : [];
    if (!cachedUids.length) return catCached.value;
    const restoreRes = await savePersistedPageSeenIds(
      seenKey,
      page,
      cachedUids,
      Date.now(),
      { abortIfPriorOverlap: true, defaultMediaType }
    );
    if (!restoreRes || !restoreRes.overlap) return catCached.value;
  }
  CATEGORY_CACHE.delete(flightKey);
  return null;
}

// ==============================================================================
// 三大公共管线原语：批量拉取详情 / 豆瓣精查与池复用 / 分类缓存提交
// ==============================================================================
function fetchDetailsForCandidates(candidates, flightState, opts) {
  const o = opts || {};
  const detailConc = o.detailConc || (flightState.tier === 0 ? 8 : 4);
  const skipSeasonScan = !!o.skipSeasonScan;
  return mapWithConcurrency(candidates, detailConc, (c, idx) => {
    const getDetPrio = (typeof o.getDetailPrio === "function")
      ? () => o.getDetailPrio(idx, detailConc)
      : (() => 10 + flightState.tier * 10 + Math.floor(idx / detailConc));
    const mt = (typeof o.getMediaType === "function") ? o.getMediaType(c) : (c.mediaType || o.mediaType);
    const tid = (typeof o.getTmdbId === "function") ? o.getTmdbId(c) : c.raw.id;
    return mt === "tv"
      ? fetchTvDetailInfo(tid, { priority: getDetPrio, skipSeasonScan, today: o.today, childFlights: flightState.childFlights })
      : fetchMovieDetailInfo(tid, { priority: getDetPrio, childFlights: flightState.childFlights, requireReleaseDates: !!o.requireReleaseDates });
  });
}

async function hydrateDoubanPrecision(candidates, details, flightState, opts) {
  const o = opts || {};
  const skipDouban = !!o.skipDouban;
  const precisionLimit = skipDouban ? 0 : (typeof o.precisionLimit === "number" ? o.precisionLimit : 16);
  const missIndices = [], missSeen = new Set(), needsFlags = new Array(candidates.length).fill(false);

  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i], det = details[i], mt = c.mediaType || o.mediaType;
    if (o.hotWindow && mt === "tv") {
      c._windowTier = computeWindowTier("tv", c._fromPrimary, c.rawDate, det, o.hotWindow, o.today);
    }
    if (!skipDouban && o.recheckPool !== false && mt === "tv" && det) {
      if (det.airDate) c.latestYear = det.airDate.slice(0, 4) || c.latestYear;
      c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, "tv", det.season || null);
    }
    if (!skipDouban && precisionLimit > 0) {
      const needS = (mt === "tv" && det && det.season && c.dbInfo && !c.dbInfo.scoreExactSeason);
      needsFlags[i] = (typeof o.shouldFetch === "function")
        ? !!o.shouldFetch(c, det, i)
        : (!c.dbInfo || !c.dbInfo.score || needS);
      if (c._freshProtected && needsFlags[i] && missIndices.length < precisionLimit) {
        missIndices.push(i);
        missSeen.add(i);
      }
    }
  }
  if (!skipDouban && precisionLimit > 0) {
    const scanCap = o.scanAllForQuota ? candidates.length : Math.min(precisionLimit, candidates.length);
    for (let i = 0; i < scanCap && missIndices.length < precisionLimit; i++) {
      if (!missSeen.has(i) && needsFlags[i]) {
        missIndices.push(i);
        missSeen.add(i);
      }
    }
  }
  if (!missIndices.length) return { hasPendingUpgrade: false, minPersistTtl: Infinity };

  const precConc = o.precConc || (flightState.tier === 0 ? 5 : 3);
  const basePrio = (typeof o.basePrio === "number") ? o.basePrio : 100;
  const precisionDouban = await mapWithConcurrency(missIndices, precConc, (idx, orderIdx) => {
    if (o.skipOnGetBackoff && isDoubanGetBackoffActive()) return null;
    const c = candidates[idx], det = details[idx], mt = c.mediaType || o.mediaType;
    const needEp = (typeof o.needEpFn === "function")
      ? o.needEpFn(c, det, idx)
      : ((mt === "tv") && (!det || !det.episode || !det.seasonTotal || !!o.isVariety || o.catKey === "cnDrama" || o.catKey === "cnAnime"));
    const getPrio = (typeof o.getPrecPrio === "function")
      ? () => o.getPrecPrio(orderIdx, precConc)
      : (() => basePrio + flightState.tier * 10 + Math.floor(orderIdx / precConc));
    return fetchDoubanPrecision({
      title: c.title, origTitle: c.orig,
      tmdbId: c.raw.id, imdbId: det && det.imdbId ? det.imdbId : "",
      firstYear: c.firstYear, latestYear: c.latestYear, mediaType: mt,
      seasonNum: (mt === "tv" && det) ? det.season : null,
      needEp, skipOnGetBackoff: !!o.skipOnGetBackoff,
      priority: getPrio,
      childFlights: flightState.childFlights
    });
  });
  return mergePrecisionDoubanResults(candidates, missIndices, precisionDouban);
}

async function commitCategoryPageCache(opts) {
  const {
    seenKey,
    page,
    flightKey,
    items,
    getSeenId,
    hadDetailFailure,
    lowerPageAdvanced,
    hasPendingUpgrade,
    warmRes,
    minPersistTtl,
    baseCatTtlOverride,
    maxCacheSize = 120,
    persistOpts
  } = opts;
  const cacheNow = Date.now();
  let pageItems = items;
  let pageAdvanced = !!lowerPageAdvanced;
  if (pageItems.length > 0) {
    const extractIds = () => pageItems.map(getSeenId || ((it) => it.id)).filter(Boolean);
    if (persistOpts && persistOpts.persistCrossVm) {
      let displayedIds = [];
      for (let pass = 0; pass < 2 && pageItems.length > 0; pass++) {
        displayedIds = extractIds();
        const saveRes = await savePersistedPageSeenIds(seenKey, page, displayedIds, cacheNow, {
          abortIfPriorOverlap: (persistOpts.abortOnOverlap !== false) && page > 1,
          defaultMediaType: persistOpts.defaultMediaType || ""
        });
        if (!(page > 1 && saveRes && saveRes.overlap)) break;
        pageAdvanced = true;
        const overlapPrior = mergePriorSeenUids(getPriorSeenIds(seenKey, page), saveRes.priorIds, persistOpts.defaultMediaType);
        pageItems = pageItems.filter((it) => !overlapPrior.has(persistOpts.toUid(it)));
        displayedIds = extractIds();
      }
      if (pageItems.length > 0) {
        if (!hadDetailFailure && !pageAdvanced) {
          const baseCatTtl = baseCatTtlOverride || ((hasPendingUpgrade || (warmRes && warmRes.timedOut)) ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS);
          const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl !== undefined ? minPersistTtl : Infinity));
          mapSetBounded(CATEGORY_CACHE, flightKey, { ts: cacheNow, ttl: catTtl, value: pageItems }, maxCacheSize);
        }
        recordPageSeenIds(seenKey, page, displayedIds.length ? displayedIds : extractIds(), cacheNow);
      }
    } else {
      recordPageSeenIds(seenKey, page, extractIds(), cacheNow);
      if (!hadDetailFailure && !pageAdvanced) {
        const baseCatTtl = baseCatTtlOverride || ((hasPendingUpgrade || (warmRes && warmRes.timedOut)) ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS);
        const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl !== undefined ? minPersistTtl : Infinity));
        mapSetBounded(CATEGORY_CACHE, flightKey, { ts: cacheNow, ttl: catTtl, value: pageItems }, maxCacheSize);
        if (warmRes && warmRes.timedOut && warmRes.allDone && typeof warmRes.allDone.then === "function") {
          warmRes.allDone.then(() => { const cur = CATEGORY_CACHE.get(flightKey); if (cur && cur.ts === cacheNow) CATEGORY_CACHE.delete(flightKey); }).catch(() => {});
        }
      }
    }
  }
  await flushPersistedScores();
  return pageItems;
}

function buildDiscoverCandidate(it, mt, primaryIds, hotTrackIds, recentAirTrackIds, windowStart, today, todayYear, catKey, skipDouban, rawIdKey) {
  const title = mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "");
  const orig = mt === "tv" ? (it.original_name || "") : (it.original_title || "");
  const rawDate = normalizeValidISODate(mt === "tv" ? it.first_air_date : it.release_date);
  const firstYear = rawDate.slice(0, 4), latestYear = mt === "tv" ? todayYear : firstYear;
  const poolHit = skipDouban ? null : lookupDoubanPool(title, orig, firstYear, latestYear, mt, null);
  const preScore = computeHotRecentScore(it, mt, poolHit, rawDate, today, { catKey, det: null });
  const safeRawRating = (typeof it.vote_count === "number" && it.vote_count >= 15) ? safeRatingNum(it.vote_average) : 0;
  const fromPrimary = primaryIds.has(rawIdKey);
  return {
    raw: it, mediaType: mt, title, orig, rawDate, firstYear, latestYear, dbInfo: poolHit,
    preScore, preRating: (poolHit && safeRatingNum(poolHit.score)) ? poolHit.score : safeRawRating,
    _fromPrimary: fromPrimary, _fromHotTrack: hotTrackIds.has(rawIdKey),
    _fromRecentAirTrack: recentAirTrackIds ? recentAirTrackIds.has(rawIdKey) : false,
    _windowTier: computeWindowTier(mt, fromPrimary, rawDate, null, windowStart, today),
    _freshProtected: false
  };
}

function sortDiscoverCandidates(candidates, sortMode) {
  if (sortMode === "latest_update") candidates.sort((a, b) => b.rawDate.localeCompare(a.rawDate) || (b.preScore - a.preScore));
  else if (sortMode === "top_rated") candidates.sort((a, b) => (b.preRating - a.preRating) || (b.preScore - a.preScore));
  else candidates.sort((a, b) => (a._windowTier - b._windowTier) || (b.preScore - a.preScore));
}

function applyMinRatingFilter(mapped, minFinalRating, minFallbackRating) {
  if (minFinalRating <= 0) return mapped;
  const highRated = mapped.filter((e) => e._ratingSort >= minFinalRating);
  if (highRated.length > 0) return highRated;
  return minFallbackRating > 0 ? mapped.filter((e) => e._ratingSort >= minFallbackRating) : [];
}

// ==============================================================================
// 1. 常规单媒体双轨流水线（国内电影/电视剧/动漫/综艺 + 海外电影/剧集/日韩/港台等）
// ==============================================================================
async function queryHotAndLatest(mediaType, baseParams, options) {
  const catKey = (options && options.catKey) || mediaType, catTier = resolveCategoryTier(catKey, options);
  const page = parseSafePage(options && options.page), sortMode = (options && options.sortMode) || "hot_recent";
  const region = (options && typeof options.region === "string" && options.region) ? options.region : "all";
  const safeBaseParams = (baseParams && typeof baseParams === "object") ? baseParams : {};
  const baseMinVotes = parseSafeMinVotes(safeBaseParams["vote_count.gte"], 0);
  const strictWindowDays = (options && typeof options.strictWindowDays === "number" && options.strictWindowDays > 0) ? Math.floor(options.strictWindowDays) : 0;
  const today = todayISO(), seenKey = `cat:${catKey}:${mediaType}:r${region}:v${baseMinVotes}:${sortMode}`, flightKey = `${seenKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
      const excludeCN = !!(options && options.excludeCN), isVariety = !!(options && options.isVariety);
      const preferRecentAirTrack = !!(options && options.preferRecentAirTrack), constrainTopRatedToWindow = !!(options && options.constrainTopRatedToWindow);
      const maxWiderDays = (options && typeof options.maxWiderDays === "number") ? options.maxWiderDays : null;
      const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8) ? Math.min(20, Math.floor(options.detailLimit)) : 20;
      const skipDouban = !!(options && options.skipDouban);
      const precisionLimit = skipDouban ? 0 : ((options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0) ? Math.min(16, Math.floor(options.precisionLimit)) : 16);
      const minFinalRating = (options && typeof options.minFinalRating === "number" && options.minFinalRating > 0) ? options.minFinalRating : 0;
      const minFallbackRating = (options && typeof options.minFallbackRating === "number" && options.minFallbackRating > 0) ? options.minFallbackRating : 0;
      const minReliableVotes = (options && options.minReliableVotes) || (mediaType === "movie" ? 3 : 2);
      const yest = yesterdayISO(), todayYear = today.slice(0, 4);
      const mainWindowDays = (options && options.hotWindowDays) || 95, hotWindow = beijingDateShifted(-mainWindowDays);
      const dateField = mediaType === "tv" ? "first_air_date" : "primary_release_date";

      const hotQuery = { language: "zh-CN", include_adult: false, page, sort_by: "popularity.desc", ...safeBaseParams, "vote_count.gte": baseMinVotes };
      if (mediaType === "tv") {
        hotQuery[constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte"] = hotWindow;
        hotQuery[constrainTopRatedToWindow ? "first_air_date.lte" : "air_date.lte"] = today;
      } else {
        hotQuery["primary_release_date.gte"] = hotWindow; hotQuery["primary_release_date.lte"] = today;
      }
      const latestQuery = (preferRecentAirTrack && mediaType === "tv")
        ? {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: "popularity.desc",
          "air_date.gte": beijingDateShifted(-3),
          "air_date.lte": today,
          ...safeBaseParams,
          "vote_count.gte": baseMinVotes
        }
        : {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: `${dateField}.desc`,
          [`${dateField}.gte`]: hotWindow,
          [`${dateField}.lte`]: today,
          ...safeBaseParams,
          "vote_count.gte": baseMinVotes
        };
      const topRatedQuery = (sortMode === "top_rated")
        ? {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: "vote_average.desc",
          ...safeBaseParams,
          "vote_count.gte": Math.max(baseMinVotes, 20),
          [`${dateField}.lte`]: today,
          ...(constrainTopRatedToWindow ? { [`${dateField}.gte`]: hotWindow } : null)
        }
        : null;

      const cnTasks = [];
      if (excludeCN && mediaType === "movie") {
        const pushCn = (q, pg) => cnTasks.push(fetchDiscoverTracked(
          "movie",
          { ...q, with_origin_country: "CN", page: pg },
          () => flightState.tier,
          flightState.discTag
        ).catch(() => ({ ok: false, results: [] })));
        pushCn(hotQuery, page); pushCn(latestQuery, page); if (topRatedQuery) pushCn(topRatedQuery, page);
        if (page > 1) { pushCn(hotQuery, 1); pushCn(latestQuery, 1); if (topRatedQuery) pushCn(topRatedQuery, 1); }
      }

      const [hotRes, latestRes, topRatedRes, cnMovieResList, warmRes] = await Promise.all([
        fetchDiscoverTracked(mediaType, hotQuery, () => flightState.tier, flightState.discTag),
        fetchDiscoverTracked(mediaType, latestQuery, () => flightState.tier, flightState.discTag),
        topRatedQuery ? fetchDiscoverTracked(mediaType, topRatedQuery, () => flightState.tier, flightState.discTag) : Promise.resolve({ ok: true, results: [] }),
        Promise.all(cnTasks),
        skipDouban ? Promise.resolve({ timedOut: false, allDone: null }) : warmDoubanPoolForCategory(catKey, region, () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
      ]);
      let hadDiscoverFailure = !hotRes.ok || !latestRes.ok || !topRatedRes.ok || cnMovieResList.some((r) => !r || !r.ok), widerOk = false;
      const cnMovieIds = new Set();
      for (const res of cnMovieResList) for (const m of (res && Array.isArray(res.results) ? res.results : [])) if (m && m.id) cnMovieIds.add(m.id);

      await waitForEarlierPages(seenKey, page);
      const seqBeforeFilter = getMaxLowerPageSeq(seenKey, page), priorIds = getPriorSeenIds(seenKey, page);
      const filterValid = (arr) => arr.filter((it) => it && it.id && !priorIds.has(it.id) &&
        !(excludeCN && ((Array.isArray(it.origin_country) && it.origin_country.includes("CN")) || (mediaType === "movie" && cnMovieIds.has(it.id)))) &&
        !!(it.poster_path || it.backdrop_path));

      const seen = new Set(), primaryIds = new Set(), hotTrackIds = new Set(), recentAirTrackIds = new Set(), merged = [];
      for (const it of filterValid(hotRes.results)) { primaryIds.add(it.id); hotTrackIds.add(it.id); }
      for (const it of filterValid(latestRes.results)) {
        primaryIds.add(it.id);
        if (preferRecentAirTrack) recentAirTrackIds.add(it.id);
      }
      for (const it of filterValid(topRatedRes.results).concat(filterValid(hotRes.results), filterValid(latestRes.results))) {
        if (!seen.has(it.id)) { seen.add(it.id); merged.push(it); }
      }

      if (merged.length < 16 && maxWiderDays !== 0) {
        try {
          const widerDays = (maxWiderDays !== null && maxWiderDays > 0) ? Math.max(mainWindowDays, maxWiderDays) : Math.max(mainWindowDays + 90, 185);
          const widerStart = beijingDateShifted(-widerDays);
          const widerQuery = {
            ...hotQuery,
            [mediaType === "tv" ? (constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte") : "primary_release_date.gte"]: widerStart
          };
          const extraCnTasks = (excludeCN && mediaType === "movie")
            ? [fetchDiscoverTracked(
              "movie",
              { ...widerQuery, with_origin_country: "CN" },
              () => flightState.tier,
              flightState.discTag
            ).catch(() => ({ ok: false, results: [] })),
               ...(page > 1 ? [fetchDiscoverTracked(
                 "movie",
                 { ...widerQuery, with_origin_country: "CN", page: 1 },
                 () => flightState.tier,
                 flightState.discTag
               ).catch(() => ({ ok: false, results: [] }))] : [])]
            : [];
          const [widerRes, ...extraCnResList] = await Promise.all([fetchDiscoverTracked(mediaType, widerQuery, () => flightState.tier, flightState.discTag), ...extraCnTasks]);
          if (widerRes && widerRes.ok) widerOk = true;
          if (!widerRes || !widerRes.ok || extraCnResList.some((r) => !r || !r.ok)) hadDiscoverFailure = true;
          for (const res of extraCnResList) for (const m of (res && Array.isArray(res.results) ? res.results : [])) if (m && m.id) cnMovieIds.add(m.id);
          if (excludeCN && mediaType === "movie" && cnMovieIds.size > 0) {
            for (let mi = merged.length - 1; mi >= 0; mi--) if (cnMovieIds.has(merged[mi].id)) {
              seen.delete(merged[mi].id);
              merged.splice(mi, 1);
            }
          }
          for (const it of filterValid((widerRes && Array.isArray(widerRes.results)) ? widerRes.results : [])) {
            if (!seen.has(it.id)) { seen.add(it.id); merged.push(it); }
          }
        } catch (e) { hadDiscoverFailure = true; }
      }

      let candidates = merged.map((it) => buildDiscoverCandidate(
        it,
        mediaType,
        primaryIds,
        hotTrackIds,
        recentAirTrackIds,
        hotWindow,
        today,
        todayYear,
        catKey,
        skipDouban,
        it.id
      ));
      sortDiscoverCandidates(candidates, sortMode);

      if (mediaType === "tv" && sortMode === "hot_recent" && catKey !== "kidsAnimation" && catKey !== "documentary") {
        const isProtectedFresh = (c) => c._windowTier === 0 && isFreshSeries(c.raw.first_air_date, today);
        let protectedCount = 0;
        if (candidates.length > detailLimit) {
          const topHead = candidates.slice(0, detailLimit), rest = candidates.slice(detailLimit);
          for (const item of topHead) if (isProtectedFresh(item) && protectedCount < 4) {
            item._freshProtected = true;
            protectedCount++;
          }
          if (protectedCount < 4) {
            const promotedSet = new Set(), promoted = [], displaceIndices = [];
            for (let r = 0; r < rest.length && promoted.length < (4 - protectedCount); r++) if (isProtectedFresh(rest[r])) {
              promotedSet.add(r);
              promoted.push(rest[r]);
            }
            if (promoted.length > 0) {
              for (let i = topHead.length - 1; i >= 0 && displaceIndices.length < promoted.length; i--) if (!isProtectedFresh(topHead[i])) displaceIndices.push(i);
              if (displaceIndices.length > 0) {
                const actual = displaceIndices.length, dSet = new Set(displaceIndices), displaced = topHead.filter((_, i) => dSet.has(i));
                const accProm = promoted.slice(0, actual); accProm.forEach((p) => { p._freshProtected = true; });
                candidates = topHead.filter((_, i) => !dSet.has(i)).concat(
                  accProm,
                  displaced,
                  rest.filter((_, r) => !promotedSet.has(r) || promoted.indexOf(rest[r]) >= actual)
                );
              }
            }
          }
        } else {
          for (const item of candidates) if (isProtectedFresh(item) && protectedCount < 4) {
            item._freshProtected = true;
            protectedCount++;
          }
        }
      }

      const allCandidates = candidates, pickedIdxSet = new Set();
      let selectedCandidates = [];
      if (sortMode === "on_air_recent" && preferRecentAirTrack && allCandidates.length > detailLimit) {
        let airReserved = 0;
        for (let i = 0; i < allCandidates.length && airReserved < 10; i++) if (allCandidates[i]._fromRecentAirTrack) {
          pickedIdxSet.add(i);
          selectedCandidates.push(allCandidates[i]);
          airReserved++;
        }
        for (let i = 0; i < allCandidates.length && selectedCandidates.length < detailLimit; i++) if (!pickedIdxSet.has(i)) {
          pickedIdxSet.add(i);
          selectedCandidates.push(allCandidates[i]);
        }
      } else {
        for (let i = 0; i < Math.min(detailLimit, allCandidates.length); i++) {
          pickedIdxSet.add(i);
          selectedCandidates.push(allCandidates[i]);
        }
      }
      let nextCursor = 0;
      const takeNextExtra = (maxTake) => {
        const batch = [];
        while (nextCursor < allCandidates.length && batch.length < maxTake) {
          if (!pickedIdxSet.has(nextCursor)) { pickedIdxSet.add(nextCursor); batch.push(allCandidates[nextCursor]); }
          nextCursor++;
        }
        return batch;
      };
      while (nextCursor < allCandidates.length && pickedIdxSet.has(nextCursor)) nextCursor++;

      candidates = selectedCandidates;
      const extendedLatestTv = (mediaType === "tv" && (sortMode === "latest_update" || sortMode === "on_air_recent") && allCandidates.length > detailLimit);
      if (extendedLatestTv) {
        const hotExtras = [];
        for (let i = 0; i < allCandidates.length; i++) if (!pickedIdxSet.has(i) && (allCandidates[i]._fromHotTrack || allCandidates[i]._fromRecentAirTrack || (preferRecentAirTrack && allCandidates[i]._fromPrimary))) hotExtras.push({ idx: i, cand: allCandidates[i] });
        hotExtras.sort((a, b) => ((b.cand._fromRecentAirTrack ? 1 : 0) - (a.cand._fromRecentAirTrack ? 1 : 0)) || (b.cand.preScore - a.cand.preScore));
        for (const ext of hotExtras.slice(0, 8)) { pickedIdxSet.add(ext.idx); candidates.push(ext.cand); }
      }

      const fetchDetailBatch = (batch) => fetchDetailsForCandidates(batch, flightState, { mediaType });
      let details = await fetchDetailBatch(candidates), hadAnyDetailFailure = details.some((d) => !d || d._partial);

      if (excludeCN) {
        const keptC = [], keptD = [];
        const consumeCn = (bC, bD) => {
          for (let i = 0; i < bC.length; i++) {
            const c = bC[i], det = bD[i];
            if (det && det.isCN) continue;
            if (!det) {
              hadAnyDetailFailure = true;
              if (mediaType === "movie" || !(Array.isArray(c.raw && c.raw.origin_country) && c.raw.origin_country.length)) continue;
            } else if (det._partial) hadAnyDetailFailure = true;
            keptC.push(c); keptD.push(det);
          }
        };
        consumeCn(candidates, details);
        for (let r = 0; r < 2 && keptC.length < detailLimit; r++) {
          const extra = takeNextExtra(detailLimit - keptC.length);
          if (!extra.length) break;
          consumeCn(extra, await fetchDetailBatch(extra));
        }
        if (mediaType === "movie" && !keptC.length && candidates.length > 0 && hadAnyDetailFailure) {
          for (let i = 0; i < candidates.length; i++) {
            const c = candidates[i], det = details[i];
            if (!(det && det.isCN) && c.raw && c.raw.original_language !== "zh" && !cnMovieIds.has(c.raw.id)) {
              keptC.push(c);
              keptD.push(det || null);
            }
          }
        }
        candidates = keptC; details = keptD;
      }

      if (strictWindowDays > 0) {
        const inWin = (c, det) => {
          if (sortMode === "on_air_recent") {
            const effAir = (det && isValidISODate(det.airDate)) ? det.airDate : (!det ? c.rawDate : "");
            if (!effAir || effAir > today || daysBetweenISO(effAir, today) > strictWindowDays) return false;
            return !(det && !(typeof det.episode === "number" && det.episode > 0) && (!det.firstAirDate || det.firstAirDate > today || daysBetweenISO(det.firstAirDate, today) > strictWindowDays));
          }
          const relD = mediaType === "tv" ? ((det && isValidISODate(det.firstAirDate)) ? det.firstAirDate : c.rawDate) : ((det && isValidISODate(det.releaseDate)) ? det.releaseDate : c.rawDate);
          return !!(relD && relD <= today && daysBetweenISO(relD, today) <= strictWindowDays);
        };
        const winC = [], winD = [];
        for (let i = 0; i < candidates.length; i++) if (inWin(candidates[i], details[i])) {
          winC.push(candidates[i]);
          winD.push(details[i]);
        }
        for (let r = 0; r < 2 && winC.length < detailLimit; r++) {
          const extra = takeNextExtra(Math.min(12, detailLimit - winC.length));
          if (!extra.length) break;
          const extraDets = await fetchDetailBatch(extra);
          for (let i = 0; i < extra.length; i++) {
            const c = extra[i], det = extraDets[i];
            if (det && det._partial) hadAnyDetailFailure = true;
            if (!det) {
              hadAnyDetailFailure = true;
              if (excludeCN && (mediaType === "movie" || !(Array.isArray(c.raw && c.raw.origin_country) && c.raw.origin_country.length))) continue;
            } else if (excludeCN && det.isCN) continue;
            if (inWin(c, det)) { winC.push(c); winD.push(det); }
          }
        }
        candidates = winC; details = winD;
      }

      if (extendedLatestTv && candidates.length > detailLimit) {
        const paired = candidates.map((c, i) => {
          const det = details[i], r = (det && isValidISODate(det.airDate)) ? det.airDate : (c.rawDate || "");
          return { c, det, effDate: (r && r <= today) ? r : "" };
        }).sort((a, b) => b.effDate.localeCompare(a.effDate) || (b.c.preScore - a.c.preScore)).slice(0, detailLimit);
        candidates = paired.map((p) => p.c); details = paired.map((p) => p.det);
      }

      const { hasPendingUpgrade, minPersistTtl } = await hydrateDoubanPrecision(
        candidates,
        details,
        flightState,
        { skipDouban, precisionLimit, hotWindow, today, isVariety, catKey, mediaType }
      );
      const mapped = candidates.map((c, i) => buildVideoItem(
        c,
        mediaType,
        details[i] || null,
        c.dbInfo || null,
        { isVariety, isMixed: false, catKey, _windowTier: c._windowTier || 0, minReliableVotes, today, yest }
      ));
      sortMappedItems(mapped, sortMode, today);

      let finalItems = applyMinRatingFilter(mapped, minFinalRating, minFallbackRating).map((e) => e.item);
      const lowerPageAdvanced = page > 1 && getMaxLowerPageSeq(seenKey, page) > seqBeforeFilter;
      if (lowerPageAdvanced) {
        const latestPriorIds = getPriorSeenIds(seenKey, page);
        finalItems = finalItems.filter((it) => !latestPriorIds.has(it.id));
      }
      await commitCategoryPageCache({
        seenKey, page, flightKey, items: finalItems,
        hadDetailFailure: hadDiscoverFailure || hadAnyDetailFailure || details.some((d) => !d || d._partial),
        lowerPageAdvanced, hasPendingUpgrade, warmRes, minPersistTtl
      });
      const anyListOk = hotRes.ok || latestRes.ok || (topRatedQuery ? topRatedRes.ok : false) || widerOk;
      if (!finalItems.length && !anyListOk) throw new Error(formatUpstreamFailMessage("TMDB 列表请求失败"));
      return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}

// ==============================================================================
// 2. 混合双媒体类型流水线（用于「纪录片 · 全部类型」）
// ==============================================================================
async function queryMixedCategory(catKey, tvBaseParams, movieBaseParams, options) {
  const catTier = resolveCategoryTier(catKey, options);
  const scope = (options && options.scope) || ((tvBaseParams && movieBaseParams) ? "all" : (tvBaseParams ? "tv" : "movie"));
  const page = parseSafePage(options && options.page), sortMode = (options && options.sortMode) || "hot_recent";
  const minVotesTv = tvBaseParams ? parseSafeMinVotes(tvBaseParams["vote_count.gte"], 0) : 0;
  const minVotesMv = movieBaseParams ? parseSafeMinVotes(movieBaseParams["vote_count.gte"], 0) : 0;
  const strictWindowDays = (options && typeof options.strictWindowDays === "number" && options.strictWindowDays > 0) ? Math.floor(options.strictWindowDays) : 0;
  const today = todayISO(), seenKey = `mix:${catKey}:${scope}:v${minVotesTv}-${minVotesMv}:${sortMode}`, flightKey = `${seenKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
      const isMixed = scope === "all", isVariety = !!(options && options.isVariety), constrainTopRatedToWindow = !!(options && options.constrainTopRatedToWindow);
      const maxWiderDays = (options && typeof options.maxWiderDays === "number") ? options.maxWiderDays : null;
      const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8) ? Math.min(20, Math.floor(options.detailLimit)) : 20;
      const skipDouban = !!(options && options.skipDouban);
      const precisionLimit = skipDouban ? 0 : ((options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0) ? Math.min(16, Math.floor(options.precisionLimit)) : 16);
      const minFinalRating = (options && typeof options.minFinalRating === "number" && options.minFinalRating > 0) ? options.minFinalRating : 0;
      const minFallbackRating = (options && typeof options.minFallbackRating === "number" && options.minFallbackRating > 0) ? options.minFallbackRating : 0;
      const minReliableVotes = (options && options.minReliableVotes) || 3, yest = yesterdayISO(), todayYear = today.slice(0, 4);
      const mainWindowDays = (options && options.hotWindowDays) || 150, windowStart = beijingDateShifted(-mainWindowDays);

      const tasks = [], wantTv = (scope === "all" || scope === "tv") && !!tvBaseParams, wantMovie = (scope === "all" || scope === "movie") && !!movieBaseParams;
      let tvHotBase = null, mvHotBase = null;
      const pushMixTrack = (mt, q, fromPrimary, fromHotTrack) => tasks.push(
        fetchDiscoverTracked(mt, q, () => flightState.tier, flightState.discTag).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: mt, raw: x, fromPrimary, fromHotTrack })) }))
      );
      if (wantTv) {
        tvHotBase = {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: "popularity.desc",
          [constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte"]: windowStart,
          [constrainTopRatedToWindow ? "first_air_date.lte" : "air_date.lte"]: today,
          ...tvBaseParams,
          "vote_count.gte": minVotesTv
        };
        pushMixTrack("tv", tvHotBase, true, true);
        pushMixTrack(
          "tv",
          {
            language: "zh-CN",
            include_adult: false,
            page,
            sort_by: "first_air_date.desc",
            "first_air_date.gte": windowStart,
            "first_air_date.lte": today,
            ...tvBaseParams,
            "vote_count.gte": minVotesTv
          },
          true,
          false
        );
        if (sortMode === "top_rated") pushMixTrack(
          "tv",
          {
            language: "zh-CN",
            include_adult: false,
            page,
            sort_by: "vote_average.desc",
            "first_air_date.lte": today,
            ...tvBaseParams,
            "vote_count.gte": Math.max(minVotesTv, 20),
            ...(constrainTopRatedToWindow ? { "first_air_date.gte": windowStart } : null)
          },
          false,
          false
        );
      }
      if (wantMovie) {
        mvHotBase = {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: "popularity.desc",
          "primary_release_date.gte": windowStart,
          "primary_release_date.lte": today,
          ...movieBaseParams,
          "vote_count.gte": minVotesMv
        };
        pushMixTrack("movie", mvHotBase, true, true);
        pushMixTrack(
          "movie",
          {
            language: "zh-CN",
            include_adult: false,
            page,
            sort_by: "primary_release_date.desc",
            "primary_release_date.gte": windowStart,
            "primary_release_date.lte": today,
            ...movieBaseParams,
            "vote_count.gte": minVotesMv
          },
          true,
          false
        );
        if (sortMode === "top_rated") pushMixTrack(
          "movie",
          {
            language: "zh-CN",
            include_adult: false,
            page,
            sort_by: "vote_average.desc",
            "primary_release_date.lte": today,
            ...movieBaseParams,
            "vote_count.gte": Math.max(minVotesMv, 20),
            ...(constrainTopRatedToWindow ? { "primary_release_date.gte": windowStart } : null)
          },
          false,
          false
        );
      }

      const [taskOutcomes, warmRes] = await Promise.all([
        Promise.all(tasks),
        skipDouban ? Promise.resolve({ timedOut: false, allDone: null }) : warmDoubanPoolForCategory(catKey, "all", () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
      ]);
      let hadDiscoverFailure = taskOutcomes.some((o) => !o || !o.ok), widerOk = false;

      await waitForEarlierPages(seenKey, page);
      const seqBeforeFilter = getMaxLowerPageSeq(seenKey, page), priorIds = getPriorSeenIds(seenKey, page);
      const seen = new Set(), primaryUids = new Set(), hotTrackUids = new Set(), merged = [];
      for (const o of taskOutcomes) for (const entry of (o && o.list) || []) {
        const it = entry && entry.raw;
        if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
        const uid = `${entry.mediaType}:${it.id}`;
        if (entry.fromPrimary) primaryUids.add(uid);
        if (entry.fromHotTrack) hotTrackUids.add(uid);
        if (!priorIds.has(uid) && !seen.has(uid)) { seen.add(uid); merged.push(entry); }
      }

      if (merged.length < 16 && maxWiderDays !== 0) {
        const widerStart = beijingDateShifted(-((maxWiderDays !== null && maxWiderDays > 0) ? Math.max(mainWindowDays, maxWiderDays) : Math.max(mainWindowDays + 90, 185)));
        const widerTasks = [];
        if (wantTv && tvHotBase) widerTasks.push(fetchDiscoverTracked(
          "tv",
          { ...tvHotBase, [constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte"]: widerStart },
          () => flightState.tier,
          flightState.discTag
        ).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, fromPrimary: false, fromHotTrack: false })) })).catch(() => ({ ok: false, list: [] })));
        if (wantMovie && mvHotBase) widerTasks.push(fetchDiscoverTracked(
          "movie",
          { ...mvHotBase, "primary_release_date.gte": widerStart },
          () => flightState.tier,
          flightState.discTag
        ).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, fromPrimary: false, fromHotTrack: false })) })).catch(() => ({ ok: false, list: [] })));
        if (widerTasks.length > 0) {
          const wOut = await Promise.all(widerTasks);
          if (wOut.some((o) => o && o.ok)) widerOk = true;
          if (wOut.some((o) => !o || !o.ok)) hadDiscoverFailure = true;
          for (const o of wOut) for (const entry of (o && o.list) || []) {
            const it = entry && entry.raw;
            if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
            const uid = `${entry.mediaType}:${it.id}`;
            if (!priorIds.has(uid) && !seen.has(uid)) { seen.add(uid); merged.push(entry); }
          }
        }
      }

      let candidates = merged.map((e) => buildDiscoverCandidate(
        e.raw,
        e.mediaType,
        primaryUids,
        hotTrackUids,
        null,
        windowStart,
        today,
        todayYear,
        catKey,
        skipDouban,
        `${e.mediaType}:${e.raw.id}`
      ));
      sortDiscoverCandidates(candidates, sortMode);

      const allMixed = candidates;
      candidates = isMixed ? balanceMixedCandidates(allMixed, detailLimit, false) : allMixed.slice(0, detailLimit);
      const pickedMixSet = new Set(candidates), extendedMixedLatest = (sortMode === "latest_update" && allMixed.length > detailLimit);
      if (extendedMixedLatest) {
        const hotExtras = allMixed.filter((x) => !pickedMixSet.has(x) && x.mediaType === "tv" && x._fromHotTrack).sort((a, b) => b.preScore - a.preScore);
        candidates = candidates.concat(hotExtras.slice(0, 8));
      }

      let details = await fetchDetailsForCandidates(candidates, flightState);
      const hadAnyDetailFailure = details.some((d) => !d || d._partial);

      if (strictWindowDays > 0) {
        const winC = [], winD = [];
        for (let i = 0; i < candidates.length; i++) {
          const c = candidates[i], det = details[i];
          const relD = c.mediaType === "tv" ? ((det && isValidISODate(det.firstAirDate)) ? det.firstAirDate : c.rawDate) : ((det && isValidISODate(det.releaseDate)) ? det.releaseDate : c.rawDate);
          if (relD && relD <= today && daysBetweenISO(relD, today) <= strictWindowDays) { winC.push(c); winD.push(det); }
        }
        candidates = winC; details = winD;
      }
      if (extendedMixedLatest && candidates.length > detailLimit) {
        const paired = candidates.map((c, i) => {
          const det = details[i], r = (c.mediaType === "tv" && det && isValidISODate(det.airDate)) ? det.airDate : (c.rawDate || "");
          return { c, det, effDate: (r && r <= today) ? r : "" };
        }).sort((a, b) => b.effDate.localeCompare(a.effDate) || (b.c.preScore - a.c.preScore)).slice(0, detailLimit);
        candidates = paired.map((p) => p.c); details = paired.map((p) => p.det);
      }

      const { hasPendingUpgrade, minPersistTtl } = await hydrateDoubanPrecision(candidates, details, flightState, {
        skipDouban, precisionLimit, hotWindow: windowStart, today, isVariety, catKey, scanAllForQuota: false,
        needEpFn: (c, det) => (c.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal || isVariety)
      });
      const mapped = candidates.map((c, i) => buildVideoItem(
        c,
        c.mediaType,
        details[i] || null,
        c.dbInfo || null,
        { isVariety, isMixed, catKey, _windowTier: c._windowTier || 0, minReliableVotes, today, yest }
      ));
      sortMappedItems(mapped, sortMode, today);

      let finalItems = applyMinRatingFilter(mapped, minFinalRating, minFallbackRating).map((e) => e.item);
      const lowerPageAdvanced = page > 1 && getMaxLowerPageSeq(seenKey, page) > seqBeforeFilter;
      if (lowerPageAdvanced) {
        const latestPriorIds = getPriorSeenIds(seenKey, page);
        finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
      }
      await commitCategoryPageCache({
        seenKey, page, flightKey, items: finalItems,
        getSeenId: (it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`,
        hadDetailFailure: hadDiscoverFailure || hadAnyDetailFailure || details.some((d) => !d || d._partial),
        lowerPageAdvanced, hasPendingUpgrade, warmRes, minPersistTtl
      });
      if (!finalItems.length && !(taskOutcomes.some((o) => o && o.ok) || widerOk)) throw new Error(formatUpstreamFailMessage("TMDB 混合片单请求失败"));
      return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}

// ==============================================================================
// 3. 高分经典专场（片荒必看 · 按日确定性轮换 + 已消费页账本）
// ==============================================================================
const CLASSIC_GENRE_MAP = {
  crime_mystery: { movie: "80|9648|53", tv: "80|9648" },
  scifi_fantasy: { movie: "878|14", tv: "10765" },
  drama: { movie: "18", tv: "18" }, comedy: { movie: "35", tv: "35" }, animation: { movie: "16", tv: "16" }
};

async function queryClassicMasterpieces(options) {
  const catTier = resolveCategoryTier("classicMasterpieces", options);
  const mediaType = parseSafeEnum(options && options.mediaType, ["all", "movie", "tv"], "all");
  const genre = parseSafeEnum(options && options.genre, ["all", "crime_mystery", "scifi_fantasy", "drama", "comedy", "animation"], "all");
  const dailyRotate = !(options && options.dailyRotate === false), page = parseSafePage(options && options.page);
  const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8) ? Math.min(20, Math.floor(options.detailLimit)) : 16;
  const precisionLimit = (options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0) ? Math.min(16, Math.floor(options.precisionLimit)) : 10;

  let daySeed = Math.floor((Date.now() + 8 * 3600 * 1000) / 86400000);
  if (dailyRotate) {
    const seedKey = `${mediaType}:${genre}`, existing = CLASSIC_SESSION_SEEDS.get(seedKey), nowTs = Date.now();
    if (page !== 1 && existing && (nowTs - existing.ts) < CACHE_TTL_MS) daySeed = existing.seed;
    else mapSetBounded(CLASSIC_SESSION_SEEDS, seedKey, { seed: daySeed, ts: nowTs }, 64);
  }
  const today = todayISO(), baseKey = `classic:classicMasterpieces:${mediaType}:${genre}:${dailyRotate ? `d${daySeed}` : "fixed"}`, flightKey = `${baseKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
      const isMixed = mediaType === "all", yest = yesterdayISO(), todayYear = today.slice(0, 4), classicEnd = beijingDateShifted(-365);
      const gSpec = CLASSIC_GENRE_MAP[genre] || null, wantMovie = (mediaType === "all" || mediaType === "movie"), wantTv = (mediaType === "all" || mediaType === "tv");

      await waitForEarlierPages(baseKey, page);
      const seqBeforeFilter = getMaxLowerPageSeq(baseKey, page), priorIds = getPriorSeenIds(baseKey, page), nowLedger = Date.now();
      let ledger = CLASSIC_CONSUMED_PAGES.get(baseKey);
      if (!ledger || !(ledger.assignedMovie instanceof Map) || (nowLedger - ledger.ts) >= CATEGORY_TTL_MS || (page === 1 && !ledger.assignedMovie.has(1) && !ledger.assignedTv.has(1))) {
        ledger = { ts: nowLedger, assignedMovie: new Map(), assignedTv: new Map() };
        mapSetBounded(CLASSIC_CONSUMED_PAGES, baseKey, ledger, 64);
      } else ledger.ts = nowLedger;

      const buildConsumedBefore = (assignedMap) => {
        const s = new Set();
        for (const [pNum, rec] of assignedMap.entries()) if (pNum < page && rec) {
          if (rec.main > 0) s.add(rec.main);
          if (rec.fb1) s.add(1);
        }
        return s;
      };
      const consumedMvBefore = buildConsumedBefore(ledger.assignedMovie), consumedTvBefore = buildConsumedBefore(ledger.assignedTv);
      const pickPageForMedia = (assignedMap, consumedBefore) => {
        const existing = assignedMap.get(page);
        if (existing && existing.main > 0 && !consumedBefore.has(existing.main)) return existing.main;
        const pref = dailyRotate ? (page <= 5 ? (((daySeed + page - 1) % 5) + 1) : page) : page;
        if (!consumedBefore.has(pref)) return pref;
        if (dailyRotate && page <= 5) for (let off = 1; off < 5; off++) {
          const c = ((pref - 1 + off) % 5) + 1;
          if (!consumedBefore.has(c)) return c;
        }
        let nextP = Math.max(pref + 1, dailyRotate ? 6 : page + 1);
        while (consumedBefore.has(nextP)) nextP++;
        return nextP;
      };
      const mvTmdbPage = wantMovie ? pickPageForMedia(ledger.assignedMovie, consumedMvBefore) : 0;
      const tvTmdbPage = wantTv ? pickPageForMedia(ledger.assignedTv, consumedTvBefore) : 0;

      const buildParams = (mt, pg) => mt === "movie"
        ? {
          language: "zh-CN",
          include_adult: false,
          page: pg,
          sort_by: "vote_average.desc",
          "vote_count.gte": genre === "all" ? 500 : 180,
          "vote_average.gte": 7.6,
          "primary_release_date.lte": classicEnd,
          without_genres: "99,10770",
          ...(gSpec ? { with_genres: gSpec.movie } : null)
        }
        : {
          language: "zh-CN",
          include_adult: false,
          page: pg,
          sort_by: "vote_average.desc",
          "vote_count.gte": genre === "all" ? 300 : 100,
          "vote_average.gte": 8.0,
          "first_air_date.lte": classicEnd,
          without_genres: "10763,10766,10764,10767,99",
          ...(gSpec ? { with_genres: gSpec.tv } : null)
        };
      const fetchClassic = (mt, pg) => fetchDiscoverTracked(mt, buildParams(mt, pg), () => flightState.tier, flightState.discTag).then((r) => ({ mediaType: mt, pg, ok: r.ok, list: r.results.map((x) => ({ mediaType: mt, raw: x })) }));

      const discTasks = [];
      if (wantMovie) discTasks.push(fetchClassic("movie", mvTmdbPage));
      if (wantTv) discTasks.push(fetchClassic("tv", tvTmdbPage));
      const [discOutcomes, warmRes] = await Promise.all([
        Promise.all(discTasks),
        warmDoubanPoolForCategory("classicMasterpieces", "all", () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
      ]);
      let hadDiscoverFailure = discOutcomes.some((o) => !o || !o.ok), fbOk = false;
      for (const o of discOutcomes) if (o && o.ok && o.pg > 0) {
        const m = o.mediaType === "movie" ? ledger.assignedMovie : ledger.assignedTv, prevRec = m.get(page);
        m.set(page, { main: o.pg, fb1: !!(prevRec && prevRec.main === o.pg && prevRec.fb1) });
        for (const pNum of Array.from(m.keys())) if (pNum > page) m.delete(pNum);
      }

      const seen = new Set(), merged = []; let mvCount = 0, tvCount = 0;
      const collectEntries = (outcomes) => {
        for (const o of outcomes) for (const entry of (o && o.list) || []) {
          const it = entry && entry.raw;
          if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
          const uid = `${entry.mediaType}:${it.id}`;
          if (priorIds.has(uid) || seen.has(uid)) continue;
          seen.add(uid); merged.push(entry); if (entry.mediaType === "movie") mvCount++; else tvCount++;
        }
      };
      collectEntries(discOutcomes);

      const fbTasks = [];
      if (wantMovie && mvCount < 6 && mvTmdbPage > 1 && !consumedMvBefore.has(1)) fbTasks.push(fetchClassic("movie", 1));
      if (wantTv && tvCount < 6 && tvTmdbPage > 1 && !consumedTvBefore.has(1)) fbTasks.push(fetchClassic("tv", 1));
      if (fbTasks.length > 0) {
        const fbOutcomes = await Promise.all(fbTasks);
        if (fbOutcomes.some((o) => o && o.ok)) fbOk = true;
        if (fbOutcomes.some((o) => !o || !o.ok)) hadDiscoverFailure = true;
        for (const o of fbOutcomes) if (o && o.ok && o.pg === 1) {
          const m = o.mediaType === "movie" ? ledger.assignedMovie : ledger.assignedTv, rec = m.get(page);
          if (rec) rec.fb1 = true; else m.set(page, { main: o.mediaType === "movie" ? mvTmdbPage : tvTmdbPage, fb1: true });
        }
        collectEntries(fbOutcomes);
      }

      let candidates = merged.map((entry) => {
        const mt = entry.mediaType, it = entry.raw, title = mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || ""), orig = mt === "tv" ? (it.original_name || "") : (it.original_title || "");
        const rawDate = normalizeValidISODate(mt === "tv" ? it.first_air_date : it.release_date), firstYear = rawDate.slice(0, 4), latestYear = mt === "tv" ? todayYear : firstYear;
        const poolHit = lookupDoubanPool(title, orig, firstYear, latestYear, mt, null);
        return {
          raw: it,
          mediaType: mt,
          title,
          orig,
          rawDate,
          firstYear,
          latestYear,
          dbInfo: poolHit,
          preScore: Math.log10((it.popularity || 0) + 1) * 20 + Math.log10((it.vote_count || 0) + 1) * 15,
          preRating: (poolHit && safeRatingNum(poolHit.score)) ? poolHit.score : safeRatingNum(it.vote_average)
        };
      }).sort((a, b) => (b.preRating - a.preRating) || (b.preScore - a.preScore));
      candidates = isMixed ? balanceMixedCandidates(candidates, detailLimit, true) : candidates.slice(0, detailLimit);

      const details = await fetchDetailsForCandidates(candidates, flightState);
      const { hasPendingUpgrade, minPersistTtl } = await hydrateDoubanPrecision(candidates, details, flightState, {
        precisionLimit, needEpFn: (c, det) => (c.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal)
      });
      const mapped = candidates.map((c, i) => buildVideoItem(
        c,
        c.mediaType,
        details[i] || null,
        c.dbInfo || null,
        { isVariety: false, isMixed, catKey: "classicMasterpieces", _windowTier: 0, minReliableVotes: 10, today, yest }
      ));
      sortMappedItems(mapped, "top_rated", today);

      let finalItems = mapped.map((e) => e.item);
      const lowerPageAdvanced = page > 1 && getMaxLowerPageSeq(baseKey, page) > seqBeforeFilter;
      if (lowerPageAdvanced) {
        const latestPriorIds = getPriorSeenIds(baseKey, page);
        finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
      }
      await commitCategoryPageCache({
        seenKey: baseKey, page, flightKey, items: finalItems,
        getSeenId: (it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`,
        hadDetailFailure: hadDiscoverFailure || details.some((d) => !d || d._partial),
        lowerPageAdvanced, hasPendingUpgrade, warmRes, minPersistTtl
      });
      if (!finalItems.length && !(discOutcomes.some((o) => o && o.ok) || fbOk)) throw new Error(formatUpstreamFailMessage("TMDB 经典片单请求失败"));
      return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}

// ==============================================================================
// 4. 即将上线 · 近期定档 + 尾部近期已映/已播（纯 TMDB，零豆瓣开销）
// ==============================================================================
function serializeCanonicalQuery(query) {
  if (!query || typeof query !== "object") return "";
  const keys = Object.keys(query).filter((k) => query[k] !== undefined && query[k] !== null && query[k] !== "").sort();
  return keys.map((k) => `${k}=${query[k]}`).join("&");
}

async function fetchUpcomingDiscoverTrack(trackMediaType, baseQuery, isBrandNew, fromCnTrack, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites) {
  const trackKind = trackMediaType === "movie" ? "mv" : (isBrandNew ? "bn" : "ret");
  const discCacheKey = `updisc:v2:${trackMediaType}:${trackKind}:p${maxPages}:${today}:${winStart}:${winEnd}:${serializeCanonicalQuery(baseQuery)}`;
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
    const r1 = await fetchDiscoverTracked(
      trackMediaType,
      { ...baseQuery, page: 1 },
      () => readFlightPriority(discFlightKey, flightState.tier),
      discFlightKey
    );
    if (!r1 || !r1.ok) return { list, anyOk: false, hadFailure: true, fresh: false };
    list.push(...r1.results);
    let trackHadFailure = false;
    if (maxPages >= 2 && r1.results.length > 0 && (r1.totalPages === null || r1.totalPages >= 2)) {
      const r2 = await fetchDiscoverTracked(
        trackMediaType,
        { ...baseQuery, page: 2 },
        () => readFlightPriority(discFlightKey, flightState.tier),
        discFlightKey
      );
      if (!r2 || !r2.ok) trackHadFailure = true; else list.push(...r2.results);
    }
    return { list, anyOk: true, hadFailure: trackHadFailure, fresh: !trackHadFailure };
  });
  if (fetched && fetched.fresh && Array.isArray(fetched.list)) pendingTrackCacheWrites.push({ key: discCacheKey, list: fetched.list });
  return {
    mediaType: trackMediaType,
    isBrandNew,
    fromCnTrack: !!fromCnTrack,
    list: fetched ? fetched.list : [],
    anyOk: !!(fetched && fetched.anyOk),
    hadFailure: !fetched || !!fetched.hadFailure
  };
}

function mergeUpcomingDiscoverOutcomes(outcomes, winStart, winEnd) {
  const mergeUnique = (target, codes) => { for (const c of codes) if (target.indexOf(c) === -1) target.push(c); };
  const mergedByUid = new Map();
  for (const o of outcomes) for (const it of (o && o.list) || []) {
    const numId = Number(it && it.id);
    if (!it || it.id == null || it.id === "" || !Number.isSafeInteger(numId) || numId <= 0) continue;
    const title = (o.mediaType === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "")).trim();
    if (!title || !(it.poster_path || it.backdrop_path)) continue;
    const rawOrigins = o.mediaType === "tv" ? normalizeCountryCodes(it.origin_country) : [];
    const rawGenreIds = (o.mediaType === "tv" && Array.isArray(it.genre_ids))
      ? it.genre_ids.map((g) => (typeof g === "number" && isFinite(g) && g > 0) ? Math.floor(g) : 0).filter(Boolean)
      : [];
    const uid = `${o.mediaType}:${numId}`, pop = Number.isFinite(Number(it.popularity)) ? Number(it.popularity) : 0;
    const fa = o.mediaType === "tv" ? normalizeValidISODate(it.first_air_date) : "";
    const entryIsBrandNew = o.mediaType === "tv" && !!(o.isBrandNew || (fa && fa >= winStart && fa <= winEnd));
    const prev = mergedByUid.get(uid);
    if (!prev) {
      mergedByUid.set(uid, {
        mediaType: o.mediaType,
        numId,
        raw: it,
        pop,
        isBrandNew: entryIsBrandNew,
        fromCnTrack: !!o.fromCnTrack,
        globalOrigins: o.fromCnTrack ? [] : rawOrigins.slice(),
        cnOrigins: o.fromCnTrack ? rawOrigins.slice() : [],
        mergedGenreIds: rawGenreIds.slice()
      });
    } else {
      if (pop > prev.pop) { prev.raw = it; prev.pop = pop; }
      if (entryIsBrandNew) prev.isBrandNew = true;
      if (o.fromCnTrack) prev.fromCnTrack = true;
      mergeUnique(o.fromCnTrack ? prev.cnOrigins : prev.globalOrigins, rawOrigins);
      mergeUnique(prev.mergedGenreIds, rawGenreIds);
    }
  }
  const movieEntries = [], tvBrandNew = [], tvReturning = [];
  for (const e of mergedByUid.values()) {
    if (e.mediaType === "movie") movieEntries.push(e);
    else {
      e.effectiveDiscOrigins = e.globalOrigins.length > 0 ? e.globalOrigins : e.cnOrigins;
      e.rawLooksCn = e.effectiveDiscOrigins.some((c) => UPCOMING_CN_REGIONS.has(c));
      (e.isBrandNew ? tvBrandNew : tvReturning).push(e);
    }
  }
  const cmpPool = (a, b) => (b.pop - a.pop) || (a.numId - b.numId);
  movieEntries.sort(cmpPool); tvBrandNew.sort(cmpPool); tvReturning.sort(cmpPool);
  return { movieEntries, tvBrandNew, tvReturning };
}

function pickBalancedPair(bnArr, retArr, limit, bnCap, retCap) {
  const out = [];
  let iB = 0, iR = 0;
  while (iB < bnArr.length && iB < bnCap && out.length < limit) out.push(bnArr[iB++]);
  while (iR < retArr.length && iR < retCap && out.length < limit) out.push(retArr[iR++]);
  while (iB < bnArr.length && out.length < limit) out.push(bnArr[iB++]);
  while (iR < retArr.length && out.length < limit) out.push(retArr[iR++]);
  return out;
}

function toUpcomingDetailCandidates(pickedEntries) {
  return pickedEntries.map((entry) => ({
    raw: entry.raw,
    mediaType: entry.mediaType,
    numId: entry.numId,
    pop: entry.pop,
    isBrandNew: !!entry.isBrandNew,
    effectiveDiscOrigins: entry.effectiveDiscOrigins,
    mergedGenreIds: entry.mergedGenreIds,
    title: entry.mediaType === "tv" ? (entry.raw.name || entry.raw.original_name || "") : (entry.raw.title || entry.raw.original_title || ""),
    orig: entry.mediaType === "tv" ? (entry.raw.original_name || "") : (entry.raw.original_title || ""),
    prePop: entry.pop
  }));
}

function compareUpcomingMapped(a, b, descDate) {
  if (a._sortDate !== b._sortDate) {
    return descDate ? (a._sortDate > b._sortDate ? -1 : 1) : (a._sortDate < b._sortDate ? -1 : 1);
  }
  return (b._pop - a._pop) || (a._mediaType !== b._mediaType ? (a._mediaType === "movie" ? -1 : 1) : (a._numId - b._numId));
}

function resolveFuturePremiereDate(c, det, regionMode, today, tomorrow, futureEnd) {
  if (!det) return "";
  if (c.mediaType === "movie") {
    const d = normalizeValidISODate(det.releaseDate) || normalizeValidISODate(c.raw.release_date);
    return (d && d >= tomorrow && d <= futureEnd) ? d : "";
  }
  if (det.isCanceled || det.hasSpecialOnly) return "";
  if (regionMode !== "all") {
    if (classifyUpcomingDramaRegion(c.raw, det, c.effectiveDiscOrigins) !== regionMode) return "";
    if ((det.genreIds || []).includes(16) || (c.mergedGenreIds || []).includes(16)) return "";
  }
  const detFirstAir = normalizeValidISODate(det.firstAirDate);
  const detPrem = normalizeValidISODate(det.rawUpcomingPremiereDate !== undefined ? det.rawUpcomingPremiereDate : det.upcomingPremiereDate);
  const hasRawEvidence = det.rawHasDetailScheduleEvidence !== undefined ? det.rawHasDetailScheduleEvidence : det.hasDetailScheduleEvidence;
  if (detFirstAir && detFirstAir > today) return (detFirstAir >= tomorrow && detFirstAir <= futureEnd) ? detFirstAir : "";
  if (detFirstAir && detFirstAir <= today) return (detPrem && detPrem >= tomorrow && detPrem <= futureEnd) ? detPrem : "";
  if (detPrem) return (detPrem >= tomorrow && detPrem <= futureEnd) ? detPrem : "";
  if (!hasRawEvidence && c.isBrandNew) {
    const rawFirstAir = normalizeValidISODate(c.raw.first_air_date);
    if (rawFirstAir && rawFirstAir >= tomorrow && rawFirstAir <= futureEnd) return rawFirstAir;
  }
  return "";
}

function resolveRecentPremiereDate(c, det, regionMode, recentStart, today) {
  if (!det) return "";
  if (c.mediaType === "movie") {
    const d = normalizeValidISODate(det.releaseDate) || normalizeValidISODate(c.raw.release_date);
    return (d && d >= recentStart && d <= today) ? d : "";
  }
  if (det.isCanceled || det.hasSpecialOnly) return "";
  if (regionMode !== "all") {
    if (classifyUpcomingDramaRegion(c.raw, det, c.effectiveDiscOrigins) !== regionMode) return "";
    if ((det.genreIds || []).includes(16) || (c.mergedGenreIds || []).includes(16)) return "";
  }
  const seasonsMeta = Array.isArray(det.seasonsMeta) ? det.seasonsMeta : [];
  const detFirstAir = normalizeValidISODate(det.firstAirDate);
  if (detFirstAir && detFirstAir > today) return "";

  const rawAiredList = Array.isArray(det.airedRegularEps)
    ? det.airedRegularEps
    : (det.airedEp ? [det.airedEp] : []);
  const airedEps = rawAiredList.filter((e) => e && e.airDate && e.airDate <= today);
  const getAiredE1 = (sn) => airedEps.find((e) => e.season === sn && e.episode === 1) || null;
  const getSeasonRawAir = (s) => normalizeValidISODate(s && (s.rawAirDate !== undefined ? s.rawAirDate : s.airDate));
  const hasFutureE1ForSeason = (sn) => !!(
    (det.nextSeason === sn && det.nextEpisodeNumber === 1 && det.nextAirDate && det.nextAirDate > today)
    || (det.futureEpConflict && det.futureEpConflict.season === sn && det.futureEpConflict.episode === 1)
  );

  let bestDate = "";
  const consider = (d) => {
    if (d && d >= recentStart && d <= today && (!bestDate || d > bestDate)) bestDate = d;
  };
  const s1Meta = seasonsMeta.find((s) => s && s.seasonNumber === 1);
  const s1Air = getSeasonRawAir(s1Meta);
  const s1E1 = getAiredE1(1);
  const s1Aired = airedEps.filter((e) => e.season === 1);
  const s1Conflict = hasFutureE1ForSeason(1)
    || !!(s1Air && (s1Air > today || s1Air < recentStart))
    || !!(s1Meta && s1Meta.episodeCount === 0 && !airedEps.length && det.futureEpConflict && det.futureEpConflict.season === 1)
    || !!(s1E1 && s1E1.airDate < recentStart)
    || s1Aired.some((e) => e.airDate < (detFirstAir || s1Air || ""));
  if (detFirstAir && detFirstAir >= recentStart && detFirstAir <= today) {
    if (!s1Conflict) consider(detFirstAir);
  } else if (!detFirstAir && !s1Conflict) {
    if (s1Air && s1Air >= recentStart && s1Air <= today && ((s1Meta && s1Meta.episodeCount > 0) || airedEps.some((e) => e.season >= 1))) {
      consider(s1Air);
    } else if (!s1Air && s1E1) {
      consider(s1E1.airDate);
    }
  }
  for (const s of seasonsMeta) {
    if (!s || s.seasonNumber < 2) continue;
    const sAir = getSeasonRawAir(s);
    const sE1 = getAiredE1(s.seasonNumber);
    const sAired = airedEps.filter((e) => e.season === s.seasonNumber);
    if (hasFutureE1ForSeason(s.seasonNumber)) continue;
    if (sAir && sAir > today) continue;
    if (sE1 && sE1.airDate < recentStart) continue;
    if (sAir && sAired.some((e) => e.episode > 1 && e.airDate < sAir)) continue;
    if (sAir && sAir >= recentStart && sAir <= today) {
      if (s.episodeCount > 0 || airedEps.some((e) => e.season >= s.seasonNumber)) consider(sAir);
    } else if (!sAir && sE1) {
      consider(sE1.airDate);
    }
  }
  for (const e of airedEps) {
    if (e.season >= 2 && e.episode === 1 && !hasFutureE1ForSeason(e.season) && !seasonsMeta.some((s) => s && s.seasonNumber === e.season)) {
      consider(e.airDate);
    }
  }
  const hasRawEvidence = det.rawHasDetailScheduleEvidence !== undefined ? det.rawHasDetailScheduleEvidence : det.hasDetailScheduleEvidence;
  if (!bestDate && !detFirstAir && !hasRawEvidence && c.isBrandNew) {
    const rawFirstAir = normalizeValidISODate(c.raw.first_air_date);
    consider(rawFirstAir);
  }
  return bestDate;
}

function buildUpcomingDiscoverTasks(wantMovie, wantTv, regionMode, tvWithoutGenres, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites) {
  const tasks = [];
  if (wantMovie) tasks.push(fetchUpcomingDiscoverTrack(
    "movie",
    { language: "zh-CN", include_adult: false, sort_by: "popularity.desc", "primary_release_date.gte": winStart, "primary_release_date.lte": winEnd },
    false, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites
  ));
  if (wantTv) {
    const mkTv = (dateKey, withOrigin) => ({
      language: "zh-CN", include_adult: false, sort_by: "popularity.desc", without_genres: tvWithoutGenres,
      [`${dateKey}.gte`]: winStart, [`${dateKey}.lte`]: winEnd, ...(withOrigin ? { with_origin_country: withOrigin } : null)
    });
    if (regionMode === "cn") {
      tasks.push(
        fetchUpcomingDiscoverTrack("tv", mkTv("first_air_date", "CN|HK|TW|MO"), true, true, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites),
        fetchUpcomingDiscoverTrack("tv", mkTv("air_date", "CN|HK|TW|MO"), false, true, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites)
      );
    }
    tasks.push(
      fetchUpcomingDiscoverTrack("tv", mkTv("first_air_date", ""), true, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites),
      fetchUpcomingDiscoverTrack("tv", mkTv("air_date", ""), false, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites)
    );
  }
  return tasks;
}

async function queryUpcomingReleases(options) {
  const regionMode = parseSafeEnum(options && options.regionMode, ["all", "cn", "overseas"], "all");
  const mediaType = regionMode === "all" ? parseSafeEnum(options && options.mediaType, ["all", "movie", "tv"], "all") : "tv";
  const tvWithoutGenres = regionMode === "all" ? "10763,10766,10764,10767" : "16,10764,10767,10766,10763";
  const catKey = regionMode === "cn" ? "upcomingCnDrama" : (regionMode === "overseas" ? "upcomingOverseasDrama" : "upcoming");
  const catTier = resolveCategoryTier(catKey, options);
  const daysRaw = (options && options.daysAhead != null) ? String(options.daysAhead).trim() : "45";
  const daysAhead = (daysRaw === "30" || daysRaw === "45" || daysRaw === "90") ? parseInt(daysRaw, 10) : 45;
  const recentRaw = (options && options.recentDays != null) ? String(options.recentDays).trim() : "15";
  const recentDays = (recentRaw === "0" || recentRaw === "15" || recentRaw === "30") ? parseInt(recentRaw, 10) : 15;

  const isMixed = mediaType === "all", futureMaxItems = isMixed ? 40 : 32, recentMaxItems = recentDays > 0 ? 16 : 0;
  const totalMaxItems = futureMaxItems + recentMaxItems;
  const page = parseUpcomingPage(options && options.page);
  if (page > Math.ceil(totalMaxItems / 16)) return [];
  const pageStart = (page - 1) * 16, pageEnd = page * 16;

  const today = todayISO(), yest = shiftDateISO(today, -1), tomorrow = shiftDateISO(today, 1), futureEnd = shiftDateISO(today, daysAhead);
  const recentStart = recentDays > 0 ? shiftDateISO(today, -(recentDays - 1)) : "";
  const wantMovie = (mediaType === "all" || mediaType === "movie"), wantTv = (mediaType === "all" || mediaType === "tv");
  const poolFlightKey = `upcoming:v2:${regionMode}:${mediaType}:d${daysAhead}:${today}`;

  const loadFuturePool = async () => {
    const catCached = CATEGORY_CACHE.get(poolFlightKey);
    if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;
    const flightState = acquireCategoryFlight(poolFlightKey, catTier);
    return dedupeFlight(poolFlightKey, async () => {
      try {
        const pendingTrackCacheWrites = [];
        const outcomes = await Promise.all(buildUpcomingDiscoverTasks(
          wantMovie, wantTv, regionMode, tvWithoutGenres, today, tomorrow, futureEnd, 2, flightState, pendingTrackCacheWrites
        ));
        const anyListOk = outcomes.some((o) => o && o.anyOk), hadDiscoverFailure = outcomes.some((o) => !o || o.hadFailure);
        const { movieEntries, tvBrandNew, tvReturning } = mergeUpcomingDiscoverOutcomes(outcomes, tomorrow, futureEnd);

        let pickedEntries = [];
        if (isMixed) {
          const take = (arr, n, used) => { const r = arr.slice(used, used + n); pickedEntries.push(...r); return used + r.length; };
          const uM = take(movieEntries, 10, 0), uB = take(tvBrandNew, 10, 0), uR = take(tvReturning, 20, 0);
          if (pickedEntries.length < futureMaxItems) take(tvReturning, futureMaxItems - pickedEntries.length, uR);
          if (pickedEntries.length < futureMaxItems) take(tvBrandNew, futureMaxItems - pickedEntries.length, uB);
          if (pickedEntries.length < futureMaxItems) take(movieEntries, futureMaxItems - pickedEntries.length, uM);
        } else if (regionMode === "cn" || regionMode === "overseas") {
          const isPrim = regionMode === "cn" ? ((e) => !!(e.fromCnTrack || e.rawLooksCn)) : ((e) => !e.rawLooksCn);
          const primPicked = pickBalancedPair(tvBrandNew.filter(isPrim), tvReturning.filter(isPrim), futureMaxItems, 16, 16);
          const secBudget = Math.max(futureMaxItems - primPicked.length, 8), secHalf = Math.ceil(secBudget / 2);
          pickedEntries = primPicked.concat(pickBalancedPair(
            tvBrandNew.filter((e) => !isPrim(e)), tvReturning.filter((e) => !isPrim(e)), secBudget, secHalf, secBudget - secHalf
          ));
        } else if (wantTv) {
          pickedEntries = pickBalancedPair(tvBrandNew, tvReturning, futureMaxItems, 16, 16);
        } else {
          pickedEntries = movieEntries.slice(0, futureMaxItems);
        }

        const qualified = []; let hadNullDetail = false;
        if (pickedEntries.length > 0) {
          const cands = toUpcomingDetailCandidates(pickedEntries);
          const dets = await fetchDetailsForCandidates(cands, flightState, { skipSeasonScan: true, today });
          for (let i = 0; i < cands.length; i++) {
            if (!dets[i]) { hadNullDetail = true; continue; }
            const upDate = resolveFuturePremiereDate(cands[i], dets[i], regionMode, today, tomorrow, futureEnd);
            if (upDate) qualified.push({ c: cands[i], det: dets[i], upDate });
          }
        }

        if (!anyListOk || hadDiscoverFailure || hadNullDetail) throw new Error(formatUpstreamFailMessage("TMDB 定档片单请求失败"));
        const mapped = qualified.map(({ c, det, upDate }) => ({
          built: buildVideoItem(c, c.mediaType, det, null, { upcomingMode: true, upcomingDate: upDate, platformTag: c.mediaType === "tv" ? resolveTvStreamingPlatformLabel(det) : "", isMixed, catKey, today, yest, tomorrow }),
          _sortDate: upDate, _pop: Number.isFinite(Number(c.raw.popularity)) ? Number(c.raw.popularity) : 0, _mediaType: c.mediaType, _numId: c.numId
        })).sort((a, b) => compareUpcomingMapped(a, b, false));

        const fullItems = mapped.slice(0, futureMaxItems).map((e) => e.built.item);
        for (const w of pendingTrackCacheWrites) cacheSet(UPCOMING_DISCOVER_CACHE, w.key, w.list, CATEGORY_TTL_MS);
        if (fullItems.length > 0) mapSetBounded(CATEGORY_CACHE, poolFlightKey, { ts: Date.now(), ttl: CATEGORY_TTL_MS, value: fullItems }, 120);
        return fullItems;
      } finally {
        releaseCategoryFlight(poolFlightKey, flightState);
      }
    });
  };

  const futureItems = await loadFuturePool();
  if (recentDays === 0 || futureItems.length >= pageEnd) return futureItems.slice(pageStart, pageEnd);
  if (futureItems.length + recentMaxItems <= pageStart) return [];

  const recentPoolKey = `upcoming:recent:v1:${regionMode}:${mediaType}:r${recentDays}:${today}`;
  const loadRecentPool = async () => {
    const recCached = CATEGORY_CACHE.get(recentPoolKey);
    if (recCached && (Date.now() - recCached.ts) < (recCached.ttl || CATEGORY_TTL_MS)) return recCached.value;
    const recentFlightState = acquireCategoryFlight(recentPoolKey, catTier);
    return dedupeFlight(recentPoolKey, async () => {
      try {
        const pendingTrackCacheWrites = [];
        const outcomes = await Promise.all(buildUpcomingDiscoverTasks(
          wantMovie, wantTv, regionMode, tvWithoutGenres, today, recentStart, today, 1, recentFlightState, pendingTrackCacheWrites
        ));
        const anyListOk = outcomes.some((o) => o && o.anyOk), hadDiscoverFailure = outcomes.some((o) => !o || o.hadFailure);
        const { movieEntries, tvBrandNew, tvReturning } = mergeUpcomingDiscoverOutcomes(outcomes, recentStart, today);

        const RECENT_DETAIL_BUDGET = 16;
        let pickedEntries = [];
        if (isMixed) {
          const takeFrom = (arr, limit, used) => {
            const r = arr.slice(used, used + limit);
            pickedEntries.push(...r);
            return used + r.length;
          };
          let uM = takeFrom(movieEntries, 6, 0), uB = takeFrom(tvBrandNew, 5, 0), uR = takeFrom(tvReturning, 5, 0);
          if (pickedEntries.length < RECENT_DETAIL_BUDGET) uB = takeFrom(tvBrandNew, RECENT_DETAIL_BUDGET - pickedEntries.length, uB);
          if (pickedEntries.length < RECENT_DETAIL_BUDGET) uM = takeFrom(movieEntries, RECENT_DETAIL_BUDGET - pickedEntries.length, uM);
          if (pickedEntries.length < RECENT_DETAIL_BUDGET) takeFrom(tvReturning, RECENT_DETAIL_BUDGET - pickedEntries.length, uR);
        } else if (regionMode === "cn" || regionMode === "overseas") {
          const isPrim = regionMode === "cn" ? ((e) => !!(e.fromCnTrack || e.rawLooksCn)) : ((e) => !e.rawLooksCn);
          const primPoolBn = tvBrandNew.filter(isPrim), primPoolRet = tvReturning.filter(isPrim);
          const secPoolBn = tvBrandNew.filter((e) => !isPrim(e)), secPoolRet = tvReturning.filter((e) => !isPrim(e));
          const primTarget = Math.min(12, primPoolBn.length + primPoolRet.length);
          const secTarget = Math.min(RECENT_DETAIL_BUDGET - primTarget, secPoolBn.length + secPoolRet.length);
          const primFinalCap = RECENT_DETAIL_BUDGET - secTarget;
          const primBnCap = Math.ceil(primFinalCap / 2), primRetCap = primFinalCap - primBnCap;
          const secBnCap = Math.ceil(secTarget / 2), secRetCap = secTarget - secBnCap;
          pickedEntries = pickBalancedPair(primPoolBn, primPoolRet, primFinalCap, primBnCap, primRetCap)
            .concat(pickBalancedPair(secPoolBn, secPoolRet, secTarget, secBnCap, secRetCap));
        } else if (wantTv) {
          pickedEntries = pickBalancedPair(tvBrandNew, tvReturning, RECENT_DETAIL_BUDGET, 8, 8);
        } else {
          pickedEntries = movieEntries.slice(0, RECENT_DETAIL_BUDGET);
        }

        const qualified = []; let hadNullDetail = false;
        if (pickedEntries.length > 0) {
          const cands = toUpcomingDetailCandidates(pickedEntries);
          const dets = await fetchDetailsForCandidates(cands, recentFlightState, { skipSeasonScan: true, today });
          for (let i = 0; i < cands.length; i++) {
            if (!dets[i]) { hadNullDetail = true; continue; }
            const recentDate = resolveRecentPremiereDate(cands[i], dets[i], regionMode, recentStart, today);
            if (recentDate) qualified.push({ c: cands[i], det: dets[i], recentDate });
          }
        }

        if (!anyListOk || hadDiscoverFailure || hadNullDetail) throw new Error(formatUpstreamFailMessage("TMDB 近期已播片单请求失败"));
        const mapped = qualified.map(({ c, det, recentDate }) => ({
          built: buildVideoItem(c, c.mediaType, det, null, { upcomingMode: true, recentReleaseMode: true, upcomingDate: recentDate, platformTag: c.mediaType === "tv" ? resolveTvStreamingPlatformLabel(det) : "", isMixed, catKey, today, yest, tomorrow }),
          _sortDate: recentDate, _pop: Number.isFinite(Number(c.raw.popularity)) ? Number(c.raw.popularity) : 0, _mediaType: c.mediaType, _numId: c.numId
        })).sort((a, b) => compareUpcomingMapped(a, b, true));

        const recentItems = mapped.slice(0, recentMaxItems).map((e) => e.built.item);
        for (const w of pendingTrackCacheWrites) cacheSet(UPCOMING_DISCOVER_CACHE, w.key, w.list, CATEGORY_TTL_MS);
        if (recentItems.length > 0) mapSetBounded(CATEGORY_CACHE, recentPoolKey, { ts: Date.now(), ttl: CATEGORY_TTL_MS, value: recentItems }, 120);
        return recentItems;
      } finally {
        releaseCategoryFlight(recentPoolKey, recentFlightState);
      }
    });
  };

  const futureSlice = futureItems.slice(pageStart, pageEnd);
  let recentItems = [];
  try {
    recentItems = await loadRecentPool();
  } catch (err) {
    if (futureSlice.length > 0) return futureSlice;
    throw err;
  }
  const futureUids = new Set(futureItems.map((it) => makeMediaUid(it.mediaType, it.id)));
  const dedupedRecent = recentItems.filter((it) => !futureUids.has(makeMediaUid(it.mediaType, it.id)));
  return futureItems.concat(dedupedRecent).slice(pageStart, pageEnd);
}

function resolveMovieReleaseEvent(det, region, releaseType, winStart, winEnd, pickLatest) {
  if (!det || !det.releaseDatesValid || !det.releaseEvents) return null;
  const reg = Object.prototype.hasOwnProperty.call(det.releaseEvents, region) ? det.releaseEvents[region] : null;
  const list = reg ? (releaseType === 5 ? reg.p : reg.d) : null;
  if (!Array.isArray(list) || !list.length) return null;
  let picked = null;
  for (const ev of list) {
    if (!ev || !ev.date || ev.date < winStart || ev.date > winEnd) continue;
    if (!picked || (pickLatest ? ev.date > picked.date : ev.date < picked.date)) picked = ev;
  }
  return picked;
}

const BILI_TIMELINE_MATCH_CAP = 6;

async function queryStreamingReleases(options) {
  const mediaType = parseSafeEnum((options && (options.mediaType !== undefined ? options.mediaType : options.media_type)), ["all", "movie", "tv", "physical"], "all");
  const rawPlatform = parseSafeEnum(options && options.platform, ["all", "nf", "it", "amz", "bilibili"], "all");
  const platform = mediaType === "tv" ? rawPlatform : "all";
  const rawRegion = parseSafeEnum(options && options.region, STREAMING_REGIONS, "US");
  const region = mediaType === "tv" ? "US" : rawRegion;
  const daysRaw = (options && options.daysAhead != null) ? String(options.daysAhead).trim() : "30";
  const daysAhead = (daysRaw === "14" || daysRaw === "30" || daysRaw === "60") ? parseInt(daysRaw, 10) : 30;
  const recentRaw = (options && options.recentDays != null) ? String(options.recentDays).trim() : "15";
  const recentDays = (recentRaw === "0" || recentRaw === "15" || recentRaw === "30") ? parseInt(recentRaw, 10) : 15;

  const isMixed = mediaType === "all", isPhysical = mediaType === "physical";
  const wantMovie = mediaType !== "tv", wantTv = isMixed || mediaType === "tv";
  const movieReleaseType = isPhysical ? 5 : 4, movieStreamingKind = isPhysical ? "physical" : "digital";
  const tvNetworksParam = platform === "all" ? STREAMING_ALL_TV_NETWORKS : STREAMING_TV_NETWORKS[platform];
  const useBilibiliTimeline = (mediaType === "tv" && platform === "bilibili");
  const catKey = "streamingReleases", catTier = resolveCategoryTier(catKey, options);

  const wantRecent = recentDays > 0;
  const futureMaxItems = isMixed ? 40 : 32, recentMaxItems = wantRecent ? 16 : 0;
  const page = parseUpcomingPage(options && options.page);
  if (page > Math.ceil((futureMaxItems + recentMaxItems) / 16)) return [];
  const pageStart = (page - 1) * 16, pageEnd = page * 16;

  const today = todayISO(), yest = shiftDateISO(today, -1), tomorrow = shiftDateISO(today, 1);
  const futureEnd = shiftDateISO(today, daysAhead);
  const recentStart = wantRecent ? shiftDateISO(today, -(recentDays - 1)) : "";

  let biliSnapProm = null;
  const getBiliSnapshot = (flightState) => {
    if (!useBilibiliTimeline) return Promise.resolve(null);
    if (biliSnapProm) return biliSnapProm;
    const snapCacheKey = `bili_tl_res:v1:${today}:d${daysAhead}:r${recentDays}`;
    const snapCached = cacheGet(BILIBILI_TIMELINE_CACHE, snapCacheKey);
    if (snapCached.hit && snapCached.value) {
      biliSnapProm = Promise.resolve(snapCached.value);
      return biliSnapProm;
    }
    const snapFlightKey = `f_${snapCacheKey}`;
    registerFlightCaller(snapFlightKey, () => flightState.tier * 10 + 1, CN_PLATFORM_SEM, flightState.childFlights);
    biliSnapProm = dedupeFlight(snapFlightKey, async () => {
      const recheck = cacheGet(BILIBILI_TIMELINE_CACHE, snapCacheKey);
      if (recheck.hit && recheck.value) return recheck.value;
      const biliRes = await fetchBilibiliPremiereTimeline(today, () => readFlightPriority(snapFlightKey, flightState.tier * 10 + 1), flightState.childFlights);
      const byTitle = new Map();
      for (const item of (biliRes && Array.isArray(biliRes.items)) ? biliRes.items : []) {
        if (!item || !item.date) continue;
        const dk = buildPlatformEntryDedupKey("tv", item.cleanTitle || item.title);
        const prev = byTitle.get(dk);
        if (!prev || item.date < prev.date) byTitle.set(dk, { ...item, _dk: dk });
      }
      const allTimelineItems = Array.from(byTitle.values());
      const futureCands = allTimelineItems
        .filter((it) => it.date >= tomorrow && it.date <= futureEnd)
        .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : (a._dk < b._dk ? -1 : (a._dk > b._dk ? 1 : 0))));
      const recentCands = wantRecent
        ? allTimelineItems
          .filter((it) => it.date >= recentStart && it.date <= today)
          .sort((a, b) => (a.date !== b.date ? (a.date > b.date ? -1 : 1) : (a._dk < b._dk ? -1 : (a._dk > b._dk ? 1 : 0))))
        : [];
      const selectedCands = wantRecent
        ? pickBalancedPair(futureCands, recentCands, BILI_TIMELINE_MATCH_CAP, 3, 3)
        : futureCands.slice(0, BILI_TIMELINE_MATCH_CAP);

      let biliMatchFailed = false;
      const verifiedList = [];
      const resolvedBili = await mapWithConcurrency(selectedCands, 3, async (bc) => {
        const mRes = await resolvePlatformEntryTracked(
          { title: bc.title, year: bc.date.slice(0, 4), mediaTypeHint: "tv", isAnime: true, isVariety: false },
          () => readFlightPriority(snapFlightKey, flightState.tier * 10 + 1),
          { childFlights: flightState.childFlights, singleQuery: true }
        );
        if (!mRes || mRes.failed) return { bc, failed: true, match: null, det: null };
        if (!mRes.match || !mRes.match.raw || !mRes.match.raw.id) return { bc, failed: false, match: null, det: null };
        const det = await fetchTvDetailInfo(mRes.match.raw.id, {
          skipSeasonScan: true, today, priority: () => readFlightPriority(snapFlightKey, flightState.tier * 10 + 1), childFlights: flightState.childFlights
        });
        if (!det) return { bc, failed: true, match: mRes.match, det: null };
        return { bc, failed: false, match: mRes.match, det };
      });
      for (const rb of resolvedBili) {
        if (!rb) continue;
        if (rb.failed) { biliMatchFailed = true; continue; }
        if (!rb.match || !rb.det) continue;
        const raw = rb.match.raw, numId = parseStrictPosInt(raw.id), det = rb.det, bcDate = rb.bc.date;
        if (!numId || !(raw.poster_path || raw.backdrop_path || det.cleanPoster || det.cleanBackdrop)) continue;
        if (det.isCanceled || det.hasSpecialOnly) continue;
        if (det.isEnded && det.airDate && daysBetweenISO(det.airDate, bcDate) > 90) continue;
        const candObj = {
          raw, mediaType: "tv", numId,
          pop: Number.isFinite(Number(raw.popularity)) ? Number(raw.popularity) : 0,
          title: raw.name || raw.original_name || rb.bc.title,
          orig: raw.original_name || "",
          prePop: Number.isFinite(Number(raw.popularity)) ? Number(raw.popularity) : 0
        };
        verifiedList.push({ numId, uid: makeMediaUid("tv", numId), c: candObj, det, eventDate: bcDate });
      }
      const snap = {
        ok: !!(biliRes && biliRes.ok),
        complete: !!(biliRes && biliRes.complete),
        expiresAt: (biliRes && typeof biliRes.expiresAt === "number" && isFinite(biliRes.expiresAt)) ? biliRes.expiresAt : 0,
        biliMatchFailed,
        verifiedList,
        allTimelineItems
      };
      if (snap.complete && !snap.biliMatchFailed) cacheSet(BILIBILI_TIMELINE_CACHE, snapCacheKey, snap, CATEGORY_TTL_MS);
      return snap;
    });
    return biliSnapProm;
  };

  const buildMappedEntry = (c, det, eventDate, platformTag, streamingKind, targetRecent) => ({
    item: buildVideoItem(c, c.mediaType, det, null, {
      upcomingMode: true, recentReleaseMode: targetRecent, upcomingDate: eventDate,
      platformTag, streamingKind, isMixed, catKey, today, yest, tomorrow
    }).item,
    _sortDate: eventDate,
    _pop: Number.isFinite(Number(c.raw.popularity)) ? Number(c.raw.popularity) : 0,
    _mediaType: c.mediaType,
    _numId: c.numId
  });

  const getPoolKey = (isRecent) => isRecent
    ? `streaming:recent:v1:${mediaType}:${platform}:${region}:r${recentDays}${useBilibiliTimeline ? `:d${daysAhead}` : ""}:${today}`
    : `streaming:v1:${mediaType}:${platform}:${region}:d${daysAhead}:${today}${useBilibiliTimeline && wantRecent ? `:r${recentDays}:bfr` : ""}`;

  const loadPool = async (isRecent) => {
    const poolKey = getPoolKey(isRecent);
    const catCached = CATEGORY_CACHE.get(poolKey);
    if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;
    const winStart = isRecent ? recentStart : tomorrow, winEnd = isRecent ? today : futureEnd;
    const maxPages = isRecent ? 1 : 2, poolLimit = isRecent ? recentMaxItems : futureMaxItems;
    const flightState = acquireCategoryFlight(poolKey, catTier);

    return dedupeFlight(poolKey, async () => {
      try {
        const pendingTrackCacheWrites = [], tasks = [];
        if (wantMovie) tasks.push(fetchUpcomingDiscoverTrack(
          "movie",
          {
            language: "zh-CN", include_adult: false, sort_by: "popularity.desc",
            region, with_release_type: movieReleaseType,
            "release_date.gte": winStart, "release_date.lte": winEnd
          },
          false, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites
        ));
        if (wantTv) {
          const mkTv = (dateKey) => ({
            language: "zh-CN", include_adult: false, sort_by: "popularity.desc",
            with_networks: tvNetworksParam, without_genres: "10763,10766,10764,10767",
            [`${dateKey}.gte`]: winStart, [`${dateKey}.lte`]: winEnd
          });
          tasks.push(
            fetchUpcomingDiscoverTrack("tv", mkTv("first_air_date"), true, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites),
            fetchUpcomingDiscoverTrack("tv", mkTv("air_date"), false, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites)
          );
        }

        const [outcomes, biliSnap] = await Promise.all([Promise.all(tasks), getBiliSnapshot(flightState)]);
        const anyListOk = outcomes.some((o) => o && o.anyOk), hadDiscoverFailure = outcomes.some((o) => !o || o.hadFailure);
        const { movieEntries, tvBrandNew, tvReturning } = mergeUpcomingDiscoverOutcomes(outcomes, winStart, winEnd);

        let pickedEntries = [];
        if (isMixed) {
          const take = (arr, n, used) => { const r = arr.slice(used, used + n); pickedEntries.push(...r); return used + r.length; };
          const mvCap = isRecent ? 8 : 20, bnCap = isRecent ? 4 : 10, retCap = isRecent ? 4 : 10;
          const uM = take(movieEntries, mvCap, 0), uB = take(tvBrandNew, bnCap, 0), uR = take(tvReturning, retCap, 0);
          if (pickedEntries.length < poolLimit) take(movieEntries, poolLimit - pickedEntries.length, uM);
          if (pickedEntries.length < poolLimit) take(tvBrandNew, poolLimit - pickedEntries.length, uB);
          if (pickedEntries.length < poolLimit) take(tvReturning, poolLimit - pickedEntries.length, uR);
        } else if (wantTv) {
          pickedEntries = pickBalancedPair(tvBrandNew, tvReturning, poolLimit, isRecent ? 8 : 16, isRecent ? 8 : 16);
        } else {
          pickedEntries = movieEntries.slice(0, poolLimit);
        }

        const qualifiedByUid = new Map();
        const rehomed = [];
        let hadNullDetail = false;
        if (pickedEntries.length > 0) {
          const cands = toUpcomingDetailCandidates(pickedEntries);
          const dets = await fetchDetailsForCandidates(cands, flightState, { skipSeasonScan: true, today, requireReleaseDates: wantMovie });
          for (let i = 0; i < cands.length; i++) {
            const c = cands[i], det = dets[i];
            if (!det || (c.mediaType === "movie" && !det.releaseDatesValid)) { hadNullDetail = true; continue; }
            if (c.mediaType === "movie") {
              const ev = resolveMovieReleaseEvent(det, region, movieReleaseType, winStart, winEnd, isRecent);
              if (ev) qualifiedByUid.set(makeMediaUid("movie", c.numId), {
                c, det, eventDate: ev.date,
                platformTag: isPhysical ? "实体版" : (ev.plat || "数字版"),
                streamingKind: movieStreamingKind
              });
            } else {
              const reqNet = platform === "all" ? "" : STREAMING_TV_NETWORKS[platform];
              const pTag = resolveTvStreamingPlatformLabel(det, platform);
              if (reqNet && (!Array.isArray(det.networkIds) || !det.networkIds.includes(reqNet))) continue;
              if (!reqNet && !pTag) continue;
              const tvDate = isRecent
                ? resolveRecentPremiereDate(c, det, "all", recentStart, today)
                : resolveFuturePremiereDate(c, det, "all", today, tomorrow, futureEnd);
              if (tvDate) qualifiedByUid.set(makeMediaUid("tv", c.numId), { c, det, eventDate: tvDate, platformTag: pTag, streamingKind: "" });
            }
          }
        }

        let biliMatchFailed = false, biliVerifiedCount = 0;
        const biliOk = !!(biliSnap && biliSnap.ok), biliComplete = !!(biliSnap && biliSnap.complete);
        if (useBilibiliTimeline && biliSnap) {
          biliMatchFailed = !!biliSnap.biliMatchFailed;
          const verifiedUids = new Set();
          for (const v of biliSnap.verifiedList) {
            verifiedUids.add(v.uid);
            if (v.eventDate >= winStart && v.eventDate <= winEnd) {
              biliVerifiedCount++;
              qualifiedByUid.set(v.uid, { c: v.c, det: v.det, eventDate: v.eventDate, platformTag: "B站", streamingKind: "" });
            } else {
              qualifiedByUid.delete(v.uid);
            }
          }
          if (biliSnap.allTimelineItems.length > 0 && qualifiedByUid.size > 0) {
            for (const [uid, entry] of Array.from(qualifiedByUid.entries())) {
              if (verifiedUids.has(uid) || !entry || entry.c.mediaType !== "tv") continue;
              const rawForMatch = {
                ...entry.c.raw,
                genre_ids: (Array.isArray(entry.c.raw.genre_ids) && entry.c.raw.genre_ids.length)
                  ? entry.c.raw.genre_ids
                  : ((entry.det && entry.det.genreIds) || [])
              };
              let matchedTl = null;
              for (const tl of biliSnap.allTimelineItems) {
                if (scorePlatformTmdbCandidate({ title: tl.title, year: tl.date.slice(0, 4), mediaTypeHint: "tv", isAnime: true, isVariety: false }, tl.cleanTitle, "tv", rawForMatch) > 0) {
                  matchedTl = tl;
                  break;
                }
              }
              if (matchedTl) {
                if (matchedTl.date >= winStart && matchedTl.date <= winEnd) {
                  entry.eventDate = matchedTl.date;
                } else {
                  qualifiedByUid.delete(uid);
                  const d = entry.det;
                  if (d && !d.isCanceled && !d.hasSpecialOnly && !(d.isEnded && d.airDate && daysBetweenISO(d.airDate, matchedTl.date) > 90)) {
                    if (!isRecent && wantRecent && matchedTl.date <= today) {
                      rehomed.push({ uid, eventDate: matchedTl.date, entry: buildMappedEntry(entry.c, d, matchedTl.date, "B站", "", true) });
                    } else if (isRecent && matchedTl.date >= tomorrow) {
                      rehomed.push({ uid, eventDate: matchedTl.date, entry: buildMappedEntry(entry.c, d, matchedTl.date, "B站", "", false) });
                    }
                  }
                }
              }
            }
          }
        }

        const hasInWindowRehomed = rehomed.some((rh) =>
          isRecent ? (rh.eventDate >= tomorrow && rh.eventDate <= futureEnd)
                   : (wantRecent && rh.eventDate >= recentStart && rh.eventDate <= today));
        const tmdbFailed = !anyListOk || hadDiscoverFailure || hadNullDetail;
        if (!useBilibiliTimeline) {
          if (tmdbFailed) throw new Error(formatUpstreamFailMessage(isRecent ? "TMDB 近期已上线片单请求失败" : "TMDB 流媒体上线片单请求失败"));
        } else if (tmdbFailed && (!biliOk || biliVerifiedCount === 0) && !hasInWindowRehomed) {
          throw new Error(formatUpstreamFailMessage(isRecent ? "TMDB/B站 近期已上线片单请求失败" : "TMDB/B站 流媒体上线片单请求失败"));
        }

        const mapped = Array.from(qualifiedByUid.values())
          .map(({ c, det, eventDate, platformTag, streamingKind }) =>
            buildMappedEntry(c, det, eventDate, platformTag, streamingKind, isRecent))
          .sort((a, b) => compareUpcomingMapped(a, b, isRecent));

        const mappedEntries = mapped.slice(0, poolLimit);
        if (!tmdbFailed) for (const w of pendingTrackCacheWrites) cacheSet(UPCOMING_DISCOVER_CACHE, w.key, w.list, CATEGORY_TTL_MS);
        const degraded = tmdbFailed || (useBilibiliTimeline && (!biliComplete || biliMatchFailed));
        let poolTtl = degraded ? DEGRADED_CATEGORY_TTL_MS : CATEGORY_TTL_MS;
        if (degraded && useBilibiliTimeline && biliSnap && !biliComplete && biliSnap.expiresAt > 0) {
          poolTtl = Math.min(poolTtl, Math.max(0, biliSnap.expiresAt - Date.now()));
        }
        const poolResult = { mapped: mappedEntries, rehomed };
        if ((mappedEntries.length > 0 || rehomed.length > 0) && poolTtl > 0) {
          mapSetBounded(CATEGORY_CACHE, poolKey, { ts: Date.now(), ttl: poolTtl, value: poolResult }, 120);
        }
        return poolResult;
      } finally {
        releaseCategoryFlight(poolKey, flightState);
      }
    });
  };

  const stitchPools = (futureRes, recentRes) => {
    const futureMapped = (futureRes && Array.isArray(futureRes.mapped)) ? futureRes.mapped : [];
    const futureByUid = new Map();
    for (const e of futureMapped) {
      if (e && e.item) futureByUid.set(makeMediaUid(e._mediaType, e.item.id), e);
    }
    const extraFutureByUid = new Map();
    if (recentRes && Array.isArray(recentRes.rehomed)) {
      for (const rh of recentRes.rehomed) {
        if (!rh || !rh.uid || !rh.entry || rh.eventDate < tomorrow || rh.eventDate > futureEnd || futureByUid.has(rh.uid) || extraFutureByUid.has(rh.uid)) continue;
        extraFutureByUid.set(rh.uid, rh.entry);
      }
    }
    let mergedFuture = futureMapped;
    if (extraFutureByUid.size > 0) {
      if (futureRes && futureRes.servedWithoutRecent) {
        const extraSorted = Array.from(extraFutureByUid.values()).sort((a, b) => compareUpcomingMapped(a, b, false));
        mergedFuture = futureMapped.concat(extraSorted);
      } else {
        for (const [uid, entry] of extraFutureByUid.entries()) futureByUid.set(uid, entry);
        mergedFuture = Array.from(futureByUid.values()).sort((a, b) => compareUpcomingMapped(a, b, false)).slice(0, futureMaxItems);
        if (futureRes) futureRes.servedWithRecent = true;
      }
    }

    const futureUids = new Set(mergedFuture.map((e) => makeMediaUid(e._mediaType, e.item.id)));
    const recentMapped = (recentRes && Array.isArray(recentRes.mapped)) ? recentRes.mapped : [];
    const recentByUid = new Map();
    for (const e of recentMapped) {
      if (!e || !e.item) continue;
      const uid = makeMediaUid(e._mediaType, e.item.id);
      if (!futureUids.has(uid)) recentByUid.set(uid, e);
    }
    let recentAdded = false;
    if (futureRes && Array.isArray(futureRes.rehomed)) {
      for (const rh of futureRes.rehomed) {
        if (!rh || !rh.uid || !rh.entry || rh.eventDate < recentStart || rh.eventDate > today || futureUids.has(rh.uid)) continue;
        recentByUid.set(rh.uid, rh.entry);
        recentAdded = true;
      }
    }
    const mergedRecent = recentAdded
      ? Array.from(recentByUid.values()).sort((a, b) => compareUpcomingMapped(a, b, true)).slice(0, recentMaxItems)
      : Array.from(recentByUid.values());
    return mergedFuture.concat(mergedRecent).slice(pageStart, pageEnd).map((e) => e.item);
  };

  if (useBilibiliTimeline && wantRecent) {
    const [futureSettled, recentSettled] = await Promise.allSettled([loadPool(false), loadPool(true)]);
    if (futureSettled.status !== "fulfilled") throw futureSettled.reason;
    const futureRes = futureSettled.value;
    if (recentSettled.status !== "fulfilled") {
      const futureSlice = ((futureRes && Array.isArray(futureRes.mapped)) ? futureRes.mapped : []).slice(pageStart, pageEnd).map((e) => e.item);
      if (futureSlice.length > 0 && !(futureRes && futureRes.servedWithRecent)) {
        if (futureRes) futureRes.servedWithoutRecent = true;
        const futCache = CATEGORY_CACHE.get(getPoolKey(false));
        if (futCache) futCache.ttl = Math.min(futCache.ttl || CATEGORY_TTL_MS, DEGRADED_CATEGORY_TTL_MS);
        return futureSlice;
      }
      throw recentSettled.reason;
    }
    return stitchPools(futureRes, recentSettled.value);
  }

  const futureRes = await loadPool(false);
  const futureMapped = (futureRes && Array.isArray(futureRes.mapped)) ? futureRes.mapped : [];
  if (!wantRecent || futureMapped.length >= pageEnd) return futureMapped.slice(pageStart, pageEnd).map((e) => e.item);
  if (futureMapped.length + recentMaxItems <= pageStart) return [];

  const futureSlice = futureMapped.slice(pageStart, pageEnd).map((e) => e.item);
  let recentRes = null;
  try {
    recentRes = await loadPool(true);
  } catch (err) {
    if (futureSlice.length > 0) return futureSlice;
    throw err;
  }
  return stitchPools(futureRes, recentRes);
}
// ==============================================================================
// 国内四大核心榜单：豆瓣热榜优先 + 四重防污染守卫 + TMDB 智能兜底与续页管线
// 覆盖：cnDramaLatest / cnMovieLatest / cnAnimeLatest / cnVarietyLatest
// ==============================================================================
const CN_DOUBAN_HOT_CONFIGS = {
  cnDrama: {
    catKey: "cnDrama", mediaType: "tv", defaultMinVotes: 3, minReliableVotes: 2, minUsable: 12, pageCap: 20, isVariety: false,
    excludeGenres: [16, 10764, 10767, 10766, 10763], withoutGenresParam: "16,10764,10767,10766,10763",
    primary: { kind: "collection", collectionId: "tv_domestic", mediaType: "tv", isCnPool: true },
    supplement: { kind: "explore", mediaType: "tv", tag: "华语", sort: "T", isCnPool: true }
  },
  cnMovie: {
    catKey: "cnMovie", mediaType: "movie", defaultMinVotes: 3, minReliableVotes: 3, minUsable: 12, pageCap: 20, isVariety: false,
    excludeGenres: [],
    primary: { kind: "explore", mediaType: "movie", tag: "华语", sort: "T", isCnPool: true },
    supplement: { kind: "explore", mediaType: "movie", tag: "华语", sort: "U", isCnPool: true }
  },
  cnAnime: {
    catKey: "cnAnime", mediaType: "tv", defaultMinVotes: 2, minReliableVotes: 2, minUsable: 12, pageCap: 16, isVariety: false,
    requireAnyGenre: [16], withGenresParam: "16",
    primary: { kind: "explore", mediaType: "tv", tag: "动画,华语", sort: "T", isCnPool: true },
    supplement: { kind: "explore", mediaType: "tv", tag: "动画,华语", sort: "U", isCnPool: true }
  },
  cnVariety: {
    catKey: "cnVariety", mediaType: "tv", defaultMinVotes: 1, minReliableVotes: 2, minUsable: 12, pageCap: 16, isVariety: true,
    requireAnyGenre: [10764, 10767], withGenresParam: "10764|10767",
    primary: { kind: "collection", collectionId: "show_domestic", mediaType: "tv", isCnPool: true },
    supplement: { kind: "explore", mediaType: "tv", tag: "综艺,华语", sort: "T", isCnPool: true }
  }
};

function buildCnDiscoverQuery(cfg, windowDays, track, page, minVotes, today) {
  const startDate = shiftDateISO(today, -windowDays);
  const dateKey = cfg.mediaType === "movie" ? "primary_release_date" : (track === "latest" ? "first_air_date" : "air_date");
  const q = {
    language: "zh-CN",
    include_adult: false,
    with_origin_country: "CN",
    page,
    "vote_count.gte": minVotes,
    sort_by: track === "latest" ? `${dateKey}.desc` : "popularity.desc",
    [`${dateKey}.gte`]: startDate,
    [`${dateKey}.lte`]: today
  };
  if (cfg.withGenresParam) q.with_genres = cfg.withGenresParam;
  if (cfg.withoutGenresParam) q.without_genres = cfg.withoutGenresParam;
  return q;
}

function getDoubanEntryFields(entry) {
  return entry ? [safeTrimString(entry.title), safeTrimString(entry.originalTitle), safeTrimString(entry.subTitle)].filter(Boolean) : [];
}

function scoreDoubanTmdbCandidate(cfg, entry, cleanTitle, cand, opts) {
  if (!cand || !cand.id) return 0;
  const origins = normalizeCountryCodes(cand.origin_country);
  if (origins.length > 0 && !origins.includes("CN")) return 0;

  const gids = Array.isArray(cand.genre_ids) ? cand.genre_ids.map(Number).filter(Boolean) : [];
  let genreDelta = 0;
  if (gids.length > 0) {
    const gidSet = new Set(gids);
    const hasReq = Array.isArray(cfg.requireAnyGenre) && cfg.requireAnyGenre.length > 0;
    const hasExc = Array.isArray(cfg.excludeGenres) && cfg.excludeGenres.length > 0;
    const bad = (hasReq && !cfg.requireAnyGenre.some((g) => gidSet.has(g))) || (hasExc && cfg.excludeGenres.some((g) => gidSet.has(g)));
    if (bad) genreDelta = -45;
    else if (hasReq || hasExc) genreDelta = 35;
  }

  const entryYear = entry && entry.year ? parseInt(String(entry.year), 10) : NaN;
  const candDate = normalizeValidISODate(cfg.mediaType === "movie" ? cand.release_date : cand.first_air_date);
  const candYear = candDate ? parseInt(candDate.slice(0, 4), 10) : NaN;
  const entryFields = getDoubanEntryFields(entry);
  const entrySeasons = (cfg.mediaType === "tv" && entry) ? extractFieldSeasonNums(entryFields) : [];
  const maxEntrySeason = entrySeasons.length > 0 ? Math.max(...entrySeasons) : null;
  if (!isNaN(entryYear) && !isNaN(candYear)) {
    if (cfg.mediaType === "movie") { if (Math.abs(candYear - entryYear) > 2) return 0; }
    else {
      if (candYear > entryYear + 1) return 0;
      const isLongCapable = (cfg.catKey === "cnAnime" || cfg.isVariety || (maxEntrySeason && maxEntrySeason > 1));
      if ((entryYear - candYear) > (isLongCapable ? 25 : 12)) return 0;
    }
  }

  const baseEval = evalBaseTmdbCandidateMatch(entryFields, safeTrimString(entry && entry.title), cleanTitle, cfg.mediaType, cand, {
    entryOrigRaw: safeTrimString(entry && entry.originalTitle),
    entryYear, candYear, checkRawCleanSequel: true, checkRawCleanSpinoff: true
  });
  if (!baseEval.ok) return 0;

  const origLang = safeTrimString(cand.original_language).toLowerCase();
  let score = baseEval.matchTier * 100 + (baseEval.origMatched ? 25 : 0) + (origins.includes("CN") ? 20 : (origLang === "zh" ? 8 : 0)) + genreDelta;
  if (!isNaN(entryYear) && !isNaN(candYear)) {
    const yearDiff = Math.abs(entryYear - candYear);
    if (yearDiff === 0) score += 30;
    else if (yearDiff === 1) score += 20;
    else if (yearDiff <= 3) score += 8;
  } else if (!isNaN(candYear)) score += 4;
  if (cand.poster_path || cand.backdrop_path) score += 6;
  score += Math.min(12, Math.log10((cand.popularity || 0) + 1) * 4);
  if (cand.vote_count > 0) score += 2;
  if (score <= 0 || (opts && opts.requireMinScore && score < opts.requireMinScore)) return 0;
  return score;
}

function hasCnRegionOk(cand, det) {
  const detOrigin = normalizeCountryCodes(det && det.originCountries), detProd = normalizeCountryCodes(det && det.productionCountries), candOrigin = normalizeCountryCodes(cand && cand.origin_country);
  if (detOrigin.length > 0) return detOrigin.includes("CN");
  if (detProd.length > 0) return !(candOrigin.length > 0 && !candOrigin.includes("CN")) && detProd.includes("CN");
  return candOrigin.length > 0 && candOrigin.includes("CN");
}

function hasCnGenreOk(cfg, cand, det) {
  const effGenres = (det && Array.isArray(det.genreIds) && det.genreIds.length > 0)
    ? det.genreIds : (Array.isArray(cand && cand.genre_ids) ? cand.genre_ids.map(Number).filter((g) => isFinite(g) && g > 0) : []);
  const gidSet = new Set(effGenres);
  if (Array.isArray(cfg.requireAnyGenre) && cfg.requireAnyGenre.length > 0 && (!effGenres.length || !cfg.requireAnyGenre.some((g) => gidSet.has(g)))) return false;
  if (Array.isArray(cfg.excludeGenres) && cfg.excludeGenres.length > 0 && cfg.excludeGenres.some((g) => gidSet.has(g))) return false;
  return true;
}

function validateCnWindowAndAirStatus(cfg, entry, cand, det, today, windowDays, entrySeason) {
  if (cfg.mediaType === "movie") {
    const relDate = normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(cand && cand.release_date);
    if (!relDate || relDate > today) return { ok: false, effDate: "", reason: "future_or_undated_movie" };
    if (daysBetweenISO(relDate, today) > windowDays) return { ok: false, effDate: relDate, reason: "outside_window" };
    return { ok: true, effDate: relDate, reason: "ok" };
  }
  const firstAir = normalizeValidISODate(det && det.firstAirDate) || normalizeValidISODate(cand && cand.first_air_date), detAir = normalizeValidISODate(det && det.airDate);
  if (firstAir && firstAir > today) return { ok: false, effDate: "", reason: "future_series" };
  if (det && det.activeSeasonAired === false && !(det.episode && det.episode > 0)) return { ok: false, effDate: "", reason: "unaired_active_season" };
  if (det && det.upcomingPremiereDate && det.upcomingPremiereDate > today && !det.episode && ((det.nextSeason === 1 && det.nextEpisodeNumber === 1) || (det.activeSeasonAired === false && !det.season))) {
    return { ok: false, effDate: "", reason: "unaired_s1" };
  }
  const effDate = (detAir && detAir <= today) ? detAir : ((firstAir && firstAir <= today) ? firstAir : "");
  if (!effDate) return { ok: false, effDate: "", reason: "no_aired_date" };
  if (daysBetweenISO(effDate, today) > windowDays) return { ok: false, effDate, reason: "outside_window" };

  if (entry && entrySeason && entrySeason >= 1 && det) {
    const seasonsMeta = Array.isArray(det.seasonsMeta) ? det.seasonsMeta : [], targetMeta = seasonsMeta.find((s) => s.seasonNumber === entrySeason);
    const missReason = targetMeta ? "unaired_requested_season" : "missing_requested_season";
    if (det.season && det.season < entrySeason) return { ok: false, effDate, reason: missReason };
    if (targetMeta && targetMeta.airDate && targetMeta.airDate > today) return { ok: false, effDate, reason: "unaired_requested_season" };
    if (entrySeason > 1) {
      const airedEv = !!((targetMeta && targetMeta.airDate && targetMeta.airDate <= today) || (det.season && det.season > entrySeason) || (det.season === entrySeason && ((det.episode && det.episode > 0) || det.activeSeasonAired === true)));
      if (!airedEv) return { ok: false, effDate, reason: missReason };
    }
    if (det.nextSeason === entrySeason && det.nextEpisodeNumber === 1 && det.nextAirDate && det.nextAirDate > today) return { ok: false, effDate, reason: "unaired_requested_season" };
  }
  return { ok: true, effDate, reason: "ok" };
}

function hasCnYearAndSeasonOk(cfg, entry, cand, det, today, entrySeason) {
  if (!entry || !entry.year) return true;
  const entryY = parseInt(String(entry.year), 10);
  if (isNaN(entryY)) return true;
  if (cfg.mediaType === "movie") {
    const relD = normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(cand && cand.release_date), relY = relD ? parseInt(relD.slice(0, 4), 10) : NaN;
    if (isNaN(relY)) return true;
    const dOrig = safeTrimString(entry.originalTitle), cOrig = safeTrimString(cand && cand.original_title);
    const strongOrig = !!(dOrig && cOrig && normalizeStrict(dOrig) === normalizeStrict(cOrig) && normalizeStrict(dOrig) !== normalizeStrict(entry.title));
    return Math.abs(relY - entryY) <= (strongOrig ? 2 : 1);
  }
  const firstAir = normalizeValidISODate(det && det.firstAirDate) || normalizeValidISODate(cand && cand.first_air_date), firstY = firstAir ? parseInt(firstAir.slice(0, 4), 10) : NaN;
  const airedDate = normalizeValidISODate(det && det.airDate), airedY = (airedDate && airedDate <= today) ? parseInt(airedDate.slice(0, 4), 10) : NaN;
  const seasonsMeta = (det && Array.isArray(det.seasonsMeta)) ? det.seasonsMeta : [];
  if (!isNaN(firstY) && firstY > entryY + 1) return false;
  if (entrySeason && entrySeason >= 1) {
    const targetMeta = seasonsMeta.find((s) => s.seasonNumber === entrySeason);
    if (targetMeta && targetMeta.airDate) {
      const sy = parseInt(targetMeta.airDate.slice(0, 4), 10);
      return isNaN(sy) || Math.abs(sy - entryY) <= 1;
    }
    if (entrySeason > 1) return !!(det && det.season === entrySeason && ((det.episode && det.episode > 0) || det.activeSeasonAired === true) && !isNaN(airedY) && Math.abs(airedY - entryY) <= 1);
    if ((!det || !det.season || det.season === 1) && !isNaN(airedY) && Math.abs(airedY - entryY) <= 1) return true;
    return (!isNaN(firstY) && Math.abs(firstY - entryY) <= 1) || (isNaN(airedY) && isNaN(firstY));
  }
  if (seasonsMeta.length <= 1 && cfg.catKey !== "cnAnime" && !cfg.isVariety) return isNaN(firstY) || Math.abs(firstY - entryY) <= 1;
  const airedYears = [];
  if (!isNaN(firstY)) airedYears.push(firstY);
  if (!isNaN(airedY)) airedYears.push(airedY);
  for (const sm of seasonsMeta) if (sm && sm.airDate && sm.airDate <= today) {
    const sy = parseInt(sm.airDate.slice(0, 4), 10);
    if (!isNaN(sy)) airedYears.push(sy);
  }
  return !airedYears.length || airedYears.some((y) => Math.abs(y - entryY) <= 1);
}

function validateCnHotContent(cfg, entry, cand, det, today, windowDays, fromDouban) {
  if (!cand || !cand.id) return { ok: false, reason: "no_cand" };
  if (!(cand.poster_path || cand.backdrop_path || (det && (det.posterPath || det.backdropPath || det.cleanPoster || det.cleanBackdrop)))) return { ok: false, reason: "no_art" };
  if (!hasCnRegionOk(cand, det)) return { ok: false, reason: "non_cn_region" };
  if (!hasCnGenreOk(cfg, cand, det)) return { ok: false, reason: "genre_mismatch" };
  const entrySeasons = (cfg.mediaType === "tv" && entry) ? extractFieldSeasonNums(getDoubanEntryFields(entry)) : [];
  const seasonsToCheck = entrySeasons.length > 0 ? entrySeasons : [0];
  let lastReason = "year_season_mismatch";
  for (const sCandidate of seasonsToCheck) {
    const winRes = validateCnWindowAndAirStatus(cfg, entry, cand, det, today, windowDays, sCandidate);
    if (!winRes.ok) {
      lastReason = winRes.reason;
      continue;
    }
    if (fromDouban && !hasCnYearAndSeasonOk(cfg, entry, cand, det, today, sCandidate)) {
      lastReason = "year_season_mismatch";
      continue;
    }
    return { ok: true, effDate: winRes.effDate, reason: "ok" };
  }
  return { ok: false, reason: lastReason };
}

function passesCnHotVotes(cand, minVotes, strictMinVotes, fromDouban) {
  if (minVotes <= 0 || (fromDouban && !strictMinVotes)) return true;
  return ((cand && typeof cand.vote_count === "number" && isFinite(cand.vote_count)) ? cand.vote_count : 0) >= minVotes;
}

function buildCnChartCandidate(cfg, cand, entry, det, today, fromDouban, windowTier) {
  const isTv = cfg.mediaType === "tv";
  const title = isTv ? (cand.name || cand.original_name || (entry && entry.title) || "") : (cand.title || cand.original_title || (entry && entry.title) || "");
  const orig = isTv ? (cand.original_name || "") : (cand.original_title || "");
  const rawDate = normalizeValidISODate(isTv ? cand.first_air_date : cand.release_date), firstYear = rawDate.slice(0, 4);
  const latestYear = (isTv && det && det.airDate) ? det.airDate.slice(0, 4) : (isTv ? today.slice(0, 4) : firstYear);
  const seasonNum = (isTv && det && det.season) ? det.season : null;
  const poolHit = lookupDoubanPool(title, orig, firstYear, latestYear, cfg.mediaType, seasonNum);
  let dbInfo = poolHit ? { ...poolHit } : null, applyLowCountVeto = false;

  if (fromDouban && entry) {
    const knownBelowMin = (entry.ratingCount !== null && entry.ratingCount !== undefined && entry.ratingCount < 20);
    const entrySeasons = isTv ? extractFieldSeasonNums(getDoubanEntryFields(entry)) : [];
    const isAmbiguousSeason = !!(isTv && entrySeasons.length > 1), entrySeason = (isTv && entrySeasons.length === 1) ? entrySeasons[0] : 0;
    const isExactSeason = !isTv || (!isAmbiguousSeason && (seasonNum ? (entrySeason > 0 ? entrySeason === seasonNum : seasonNum === 1) : entrySeason === 0));
    const isSeasonConflict = !!(isTv && (isAmbiguousSeason || (entrySeason > 0 && !isExactSeason)));
    applyLowCountVeto = !!(knownBelowMin && !isSeasonConflict);
    if (dbInfo && ((isSeasonConflict && !dbInfo.scoreExactSeason) || applyLowCountVeto)) {
      dbInfo.score = null;
      dbInfo.scoreExactSeason = false;
    }
    const chartScore = (!applyLowCountVeto && !isSeasonConflict && safeRatingNum(entry.score) && (!isTv || isExactSeason || entrySeason === 0)) ? Number(entry.score.toFixed(1)) : null;

    if (!dbInfo) {
      dbInfo = {
        score: chartScore, airedEp: (!isSeasonConflict && isExactSeason) ? (entry.airedEp || null) : null,
        totalEp: (!isSeasonConflict && isExactSeason) ? (entry.totalEp || null) : null,
        isFinished: (!isSeasonConflict && isExactSeason) ? !!entry.isFinished : false,
        year: entry.year || "", inHotPool: true, exactSeasonMatch: !isSeasonConflict && isExactSeason, scoreExactSeason: !!(!isSeasonConflict && isExactSeason && chartScore)
      };
    } else {
      if (!isSeasonConflict) {
        if (!applyLowCountVeto && !dbInfo.score && chartScore && (!isTv || isExactSeason || !dbInfo.scoreExactSeason)) {
          dbInfo.score = chartScore;
          if (isExactSeason) dbInfo.scoreExactSeason = true;
        }
        if (isExactSeason) {
          dbInfo.airedEp = Math.max(dbInfo.airedEp || 0, entry.airedEp || 0) || null;
          dbInfo.totalEp = Math.max(dbInfo.totalEp || 0, entry.totalEp || 0) || null;
          dbInfo.isFinished = !!(dbInfo.isFinished || entry.isFinished);
          dbInfo.exactSeasonMatch = true;
        }
      }
      dbInfo.inHotPool = true;
    }
  }
  return {
    raw: cand,
    mediaType: cfg.mediaType,
    title,
    orig,
    rawDate,
    firstYear,
    latestYear,
    dbInfo,
    _windowTier: typeof windowTier === "number" ? windowTier : 0,
    _knownDoubanBelowMinCount: applyLowCountVeto,
    _chartRank: entry ? entry.rank : 9999
  };
}

async function searchTmdbTracked(endpoint, query, priority, childFlights) {
  const qKey = `tsearch:${endpoint}:${query}`;
  registerFlightCaller(qKey, priority, TMDB_GATE, childFlights);
  return dedupeFlight(qKey, () => tmdbGetSafe(
    endpoint,
    { query, language: "zh-CN", include_adult: false, page: 1 },
    6000,
    readFlightPriority(qKey, 95),
    qKey
  ));
}

async function resolveDoubanEntryTracked(cfg, entry, opts) {
  const entryTitle = safeTrimString(entry && entry.title);
  if (!entryTitle) return { match: null, det: null, searchFailed: false, detailFailed: false };
  const targetType = cfg.mediaType, cleanTitle = cleanPlatformTitle(entryTitle, targetType);
  if (!cleanTitle) return { match: null, det: null, searchFailed: false, detailFailed: false };

  const today = opts.today, windowDays = opts.windowDays || 95;
  const minVotes = (typeof opts.minVotes === "number" && isFinite(opts.minVotes)) ? opts.minVotes : cfg.defaultMinVotes;
  const strictMinVotes = (opts.strictMinVotes !== undefined) ? !!opts.strictMinVotes : (minVotes > cfg.defaultMinVotes);
  const entryFields = getDoubanEntryFields(entry), rawSeasonNums = extractFieldSeasonNums(entryFields), partNums = extractTitlePartNums(entryFields.join(" "));
  const extraSig = extractExtraMarkerSig(entryFields), spinoffSig = extractSpinoffWordSig(entryFields);
  const matchCacheKey = `v1:${cfg.catKey}:${targetType}:v${minVotes}:${normalizeStrict(cleanTitle)}:${normalizeStrict(entry.originalTitle || "")}:${safeTrimString(entry.year)}:s${rawSeasonNums.length ? rawSeasonNums.join("_") : "0"}${partNums.length ? `:pt_${partNums.join("_")}` : ""}${extraSig ? `:ex_${extraSig}` : ""}${spinoffSig ? `:sp_${spinoffSig}` : ""}`;
  const fetchDet = (candId) => targetType === "tv" ? fetchTvDetailInfo(candId, { priority: opts.detailPrio, childFlights: opts.childFlights }) : fetchMovieDetailInfo(candId, { priority: opts.detailPrio, childFlights: opts.childFlights });

  const cached = cacheGet(DOUBAN_TMDB_MATCH_CACHE, matchCacheKey);
  if (cached.hit && cached.value && cached.value.raw && passesCnHotVotes(cached.value.raw, minVotes, strictMinVotes, true)) {
    const det = await fetchDet(cached.value.raw.id);
    if (!det) return { match: null, det: null, searchFailed: false, detailFailed: true };
    return validateCnHotContent(cfg, entry, cached.value.raw, det, today, windowDays, true).ok
      ? { match: cached.value, det, searchFailed: false, detailFailed: !!det._partial }
      : { match: null, det: null, searchFailed: false, detailFailed: !!det._partial };
  }

  const pickTop = (list, minScore) => {
    const seenIds = new Set(), scored = [];
    for (const cand of (list || [])) {
      if (!cand || !cand.id || seenIds.has(cand.id)) continue;
      seenIds.add(cand.id);
      if (!passesCnHotVotes(cand, minVotes, strictMinVotes, true)) continue;
      const s = scoreDoubanTmdbCandidate(cfg, entry, cleanTitle, cand, { requireMinScore: minScore });
      if (s > 0) scored.push({ cand, score: s });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, 2).map((x) => x.cand);
  };

  let detailFailed = false;
  const tryCandidates = async (cands) => {
    for (const cand of (cands || [])) {
      const det = await fetchDet(cand.id);
      if (!det) {
        detailFailed = true;
        continue;
      }
      if (det._partial) detailFailed = true;
      if (validateCnHotContent(cfg, entry, cand, det, today, windowDays, true).ok) {
        const matchObj = { mediaType: targetType, raw: cand };
        if (!detailFailed) cacheSet(DOUBAN_TMDB_MATCH_CACHE, matchCacheKey, matchObj, CACHE_TTL_MS);
        return { match: matchObj, det, searchFailed: false, detailFailed };
      }
    }
    return null;
  };

  if (Array.isArray(opts.localPool) && opts.localPool.length > 0) {
    const localHit = await tryCandidates(pickTop(opts.localPool, 200));
    if (localHit) return localHit;
  }
  const endpoint = targetType === "movie" ? "search/movie" : "search/tv";
  const resp = await searchTmdbTracked(endpoint, cleanTitle, opts.searchPrio, opts.childFlights);
  if (!resp || !Array.isArray(resp.results)) return { match: null, det: null, searchFailed: true, detailFailed };
  let topCands = pickTop(resp.results, 1);
  if (!topCands.length && targetType === "tv" && opts.allowSecondarySearch !== false) {
    const mainPrefix = resolveSecondaryMainPrefix(cleanTitle);
    if (mainPrefix) {
      const resp2 = await searchTmdbTracked(endpoint, mainPrefix, opts.searchPrio, opts.childFlights);
      if (!resp2 || !Array.isArray(resp2.results)) return { match: null, det: null, searchFailed: true, detailFailed };
      topCands = pickTop(resp2.results, 1);
    }
  }
  return (await tryCandidates(topCands)) || { match: null, det: null, searchFailed: false, detailFailed };
}

async function fetchCnHotFallback(cfg, opts) {
  const { page, today, minVotes, seenUids, priorUids } = opts;
  const needCount = Math.max(0, cfg.pageCap - opts.primaryCount);
  if (needCount <= 0) return { pairs: [], anyDiscoverOk: false, hadDiscoverFailure: false, hadDetailFailure: false };

  let hadDiscoverFailure = !!opts.hotDiscFailed, anyDiscoverOk = !!opts.hotDiscOk, hadDetailFailure = false;
  const validPairs = [], evaluatedWindowById = new Map(), deferredFor185 = [], detailConc = opts.isPromoted() ? 6 : 4;
  const fState = { tier: opts.isPromoted() ? 0 : 1, childFlights: opts.childFlights };

  const evaluateRawBatch = async (list, windowTier, windowDays) => {
    const remaining = Math.max(0, cfg.pageCap - (opts.primaryCount + validPairs.length));
    if (remaining <= 0) return;
    const batch = [], batchSeen = new Set();
    for (const it of (list || [])) {
      if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
      const uid = makeMediaUid(cfg.mediaType, it.id);
      if (seenUids.has(uid) || priorUids.has(uid) || batchSeen.has(it.id)) continue;
      if ((evaluatedWindowById.get(it.id) || 0) >= windowDays) continue;
      if (!passesCnHotVotes(it, minVotes, opts.strictMinVotes, false)) continue;
      batchSeen.add(it.id);
      batch.push({ it, windowTier, windowDays });
    }
    if (!batch.length) return;
    const sliceBatch = batch.slice(0, Math.min(batch.length, remaining + 8));
    const dets = await fetchDetailsForCandidates(sliceBatch, fState, {
      detailConc, getMediaType: () => cfg.mediaType, getTmdbId: (e) => e.it.id,
      getDetailPrio: (idx, conc) => opts.detailPrioBase() + Math.floor(idx / conc)
    });
    for (let i = 0; i < sliceBatch.length; i++) {
      const entry = sliceBatch[i], det = dets[i];
      if (!det || det._partial) hadDetailFailure = true;
      if (!det) continue;
      evaluatedWindowById.set(entry.it.id, Math.max(evaluatedWindowById.get(entry.it.id) || 0, entry.windowDays));
      const v = validateCnHotContent(cfg, null, entry.it, det, today, entry.windowDays, false);
      if (!v.ok || !passesCnHotVotes(entry.it, minVotes, opts.strictMinVotes, false)) {
        if (entry.windowDays < 185) deferredFor185.push({ it: entry.it, det });
        continue;
      }
      const uid = makeMediaUid(cfg.mediaType, entry.it.id);
      if (seenUids.has(uid) || priorUids.has(uid)) continue;
      seenUids.add(uid);
      validPairs.push({ c: buildCnChartCandidate(cfg, entry.it, null, det, today, false, entry.windowTier), det, effDate: v.effDate });
    }
  };

  await evaluateRawBatch(opts.hotDiscResults, 0, 95);
  if ((opts.primaryCount + validPairs.length) < cfg.minUsable || page > 1) {
    const latestRes = opts.latestDiscRes || await fetchDiscoverTracked(
      cfg.mediaType,
      buildCnDiscoverQuery(cfg, 95, "latest", page, minVotes, today),
      opts.discPrio,
      opts.discTag
    );
    if (latestRes && latestRes.ok) anyDiscoverOk = true;
    else hadDiscoverFailure = true;
    await evaluateRawBatch(latestRes && latestRes.results, 0, 95);
  }
  if ((opts.primaryCount + validPairs.length) < cfg.minUsable) {
    const widerRes = await fetchDiscoverTracked(cfg.mediaType, buildCnDiscoverQuery(cfg, 185, "hot", page, minVotes, today), opts.discPrio, opts.discTag);
    if (widerRes && widerRes.ok) anyDiscoverOk = true;
    else hadDiscoverFailure = true;
    await evaluateRawBatch(widerRes && widerRes.results, 1, 185);
    for (const d of deferredFor185) {
      if ((opts.primaryCount + validPairs.length) >= cfg.pageCap) break;
      const uid = makeMediaUid(cfg.mediaType, d.it.id);
      if (seenUids.has(uid) || priorUids.has(uid)) continue;
      const v = validateCnHotContent(cfg, null, d.it, d.det, today, 185, false);
      if (!v.ok || !passesCnHotVotes(d.it, minVotes, opts.strictMinVotes, false)) continue;
      seenUids.add(uid);
      validPairs.push({ c: buildCnChartCandidate(cfg, d.it, null, d.det, today, false, 1), det: d.det, effDate: v.effDate });
    }
  }
  if (!validPairs.length) return { pairs: [], anyDiscoverOk, hadDiscoverFailure, hadDetailFailure };

  const mappedForSort = validPairs.map((pair) => {
    const displayDate = pair.effDate || pair.c.rawDate;
    return {
      pair,
      _sortDate: displayDate || "",
      _finalScore: computeHotRecentScore(pair.c.raw, cfg.mediaType, pair.c.dbInfo, displayDate, today, { catKey: cfg.catKey, det: pair.det }),
      _ratingSort: 0,
      _windowTier: pair.c._windowTier
    };
  });
  sortMappedItems(mappedForSort, "hot_recent", today);
  return { pairs: mappedForSort.slice(0, needCount).map((m) => m.pair), anyDiscoverOk, hadDiscoverFailure, hadDetailFailure };
}

async function queryCnDoubanHot(catKey, rawParams) {
  const cfg = CN_DOUBAN_HOT_CONFIGS[catKey];
  if (!cfg) throw new Error(`Unknown CN category config: ${catKey}`);
  const p = (rawParams && typeof rawParams === "object") ? rawParams : {}, minVotes = parseSafeMinVotes(p.min_votes, cfg.defaultMinVotes);
  if (safeTrimString(p.sort_mode) === "latest" || safeTrimString(p.sort_mode) === "latest_update") {
    const discBase = {
      with_origin_country: "CN",
      "vote_count.gte": minVotes,
      ...(cfg.withGenresParam ? { with_genres: cfg.withGenresParam } : null),
      ...(cfg.withoutGenresParam ? { without_genres: cfg.withoutGenresParam } : null)
    };
    return await queryHotAndLatest(
      cfg.mediaType,
      discBase,
      {
        catKey: cfg.catKey,
        page: p.page,
        excludeCN: false,
        isVariety: cfg.isVariety,
        minReliableVotes: cfg.minReliableVotes,
        sortMode: "latest_update",
        detailLimit: cfg.pageCap,
        precisionLimit: cfg.pageCap >= 20 ? 12 : 10,
        priorityTier: p._priorityTier
      }
    );
  }

  const page = parseSafePage(p.page), catTier = resolveCategoryTier(cfg.catKey, { priorityTier: p._priorityTier });
  const strictMinVotes = minVotes > cfg.defaultMinVotes, today = todayISO(), yest = yesterdayISO();
  const seenKey = `cnhot:v1:${cfg.catKey}:${cfg.mediaType}:v${minVotes}:hot_recent`, flightKey = `${seenKey}:${today}:p${page}`;

  const cachedPage = await getValidCrossVmCachedPage(flightKey, seenKey, page, cfg.mediaType);
  if (cachedPage !== null) return cachedPage;

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
      const isPromoted = () => flightState.tier === 0;
      const getDiscPrio = () => flightState.tier;
      const getDoubanChartPrio = () => (flightState.tier === 0 ? 0 : 120 + flightState.tier * 10);
      const getSearchPrio = () => (flightState.tier === 0 ? 15 : 65 + flightState.tier * 10);
      const getDetailPrioBase = () => (flightState.tier === 0 ? 10 : 50 + flightState.tier * 10);
      const getPrecPrioBase = () => (flightState.tier === 0 ? 90 : 150 + flightState.tier * 10);

      let dbDegraded = false, dbUpstreamOk = false, dbRawEntries = [], hotDiscRes = null, latestDiscRes = null, seqBeforeFilter = 0, priorUids = new Set();
      if (page === 1) {
        const doubanDeadlineTs = Date.now() + DOUBAN_CN_DEADLINE_MS;
        const dbState = { priOk: false, priCount: 0, supFailed: false, rateLimited: false, entries: [] }, dedupKeys = new Set();
        const appendItems = (list) => {
          for (const item of (list || [])) {
            if (!item || !item.title) continue;
            const dk = item.subjectId ? `id:${item.subjectId}` : `t:${normalizeStrict(item.title)}:${item.year || ""}`;
            if (!dedupKeys.has(dk)) { dedupKeys.add(dk); dbState.entries.push(item); }
          }
        };
        const buildDbOutcome = (timedOut) => {
          const entries = dbState.entries.slice(), anyOk = (dbState.priOk && dbState.priCount > 0) || entries.length > 0;
          return {
            ok: anyOk,
            degraded: !anyOk || dbState.rateLimited || isDoubanGetBackoffActive() || (!dbState.priOk && entries.length < 12) || ((dbState.supFailed || timedOut) && entries.length < 12),
            entries
          };
        };
        const loadDoubanCn = async () => {
          if (isDoubanGetBackoffActive()) return buildDbOutcome(false);
          const priRes = await fetchDoubanChartBatch(cfg.primary, {
            priority: getDoubanChartPrio,
            childFlights: flightState.childFlights,
            deadlineTs: doubanDeadlineTs
          });
          if (priRes && priRes.rateLimited) dbState.rateLimited = true;
          if (priRes && priRes.ok) {
            dbState.priOk = true;
            dbState.priCount = Array.isArray(priRes.items) ? priRes.items.length : 0;
            appendItems(priRes.items);
          }
          if (cfg.supplement && dbState.entries.length < 15 && !isDoubanGetBackoffActive() && (!priRes || (!priRes.rateLimited && priRes.reason !== "deadline")) && (doubanDeadlineTs - Date.now()) > 400) {
            const supRes = await fetchDoubanChartBatch(cfg.supplement, {
              priority: () => getDoubanChartPrio() + 5,
              childFlights: flightState.childFlights,
              deadlineTs: doubanDeadlineTs
            });
            if (supRes && supRes.rateLimited) dbState.rateLimited = true;
            if (supRes && supRes.ok) appendItems(supRes.items); else dbState.supFailed = true;
          }
          return buildDbOutcome(false);
        };
        const [dbOutcome, discOutcome] = await Promise.all([
          raceWithDeadline(loadDoubanCn(), doubanDeadlineTs, { __deadline: true }).then((r) => (r && !r.__deadline ? r : buildDbOutcome(true))),
          fetchDiscoverTracked(cfg.mediaType, buildCnDiscoverQuery(cfg, 95, "hot", 1, minVotes, today), getDiscPrio, flightState.discTag)
        ]);
        dbUpstreamOk = !!(dbOutcome && dbOutcome.ok);
        dbDegraded = !!(dbOutcome && dbOutcome.degraded);
        dbRawEntries = (dbOutcome && dbOutcome.entries) || [];
        hotDiscRes = discOutcome;
      } else {
        const waitTask = waitForEarlierPages(seenKey, page).then(async () => {
          seqBeforeFilter = getMaxLowerPageSeq(seenKey, page);
          priorUids = mergePriorSeenUids(getPriorSeenIds(seenKey, page), await loadPersistedPriorSeenIds(seenKey, page), cfg.mediaType);
        });
        [hotDiscRes, latestDiscRes] = await Promise.all([
          fetchDiscoverTracked(cfg.mediaType, buildCnDiscoverQuery(cfg, 95, "hot", page, minVotes, today), getDiscPrio, flightState.discTag),
          fetchDiscoverTracked(cfg.mediaType, buildCnDiscoverQuery(cfg, 95, "latest", page, minVotes, today), getDiscPrio, flightState.discTag),
          waitTask
        ]);
      }

      const localPool = (hotDiscRes && hotDiscRes.ok && Array.isArray(hotDiscRes.results)) ? hotDiscRes.results : [];
      const seenUids = new Set(), primaryPairs = [];
      let hadSearchFailure = false, hadDetailFailure = false;

      if (page === 1 && dbRawEntries.length > 0) {
        const maxDbCand = Math.min(24, dbRawEntries.length);
        const processDbSlice = async (slice, offset) => {
          const searchConc = isPromoted() ? 4 : 2;
          const resolved = await mapWithConcurrency(slice, searchConc, (entry, i) => resolveDoubanEntryTracked(cfg, entry, {
            localPool, today, windowDays: 95, minVotes, strictMinVotes, allowSecondarySearch: true,
            searchPrio: () => getSearchPrio() + Math.floor((offset + i) / searchConc),
            detailPrio: () => getDetailPrioBase() + Math.floor((offset + i) / (isPromoted() ? 6 : 4)),
            childFlights: flightState.childFlights
          }));
          for (let i = 0; i < slice.length; i++) {
            const res = resolved[i];
            if (!res) continue;
            if (res.searchFailed) hadSearchFailure = true;
            if (res.detailFailed) hadDetailFailure = true;
            if (!res.match || !res.match.raw || !res.det) continue;
            const cand = res.match.raw;
            if (!passesCnHotVotes(cand, minVotes, strictMinVotes, true)) continue;
            const uid = makeMediaUid(cfg.mediaType, cand.id);
            if (!uid || seenUids.has(uid) || priorUids.has(uid)) continue;
            seenUids.add(uid);
            primaryPairs.push({ c: buildCnChartCandidate(cfg, cand, slice[i], res.det, today, true, 0), det: res.det });
          }
        };
        const initEnd = Math.min(12, maxDbCand);
        if (initEnd > 0) await processDbSlice(dbRawEntries.slice(0, initEnd), 0);
        for (let cursor = initEnd; primaryPairs.length < cfg.pageCap && cursor < maxDbCand; cursor += 4) {
          await processDbSlice(dbRawEntries.slice(cursor, Math.min(cursor + 4, maxDbCand)), cursor);
        }
      }

      const fbOutcome = await fetchCnHotFallback(cfg, {
        page, today, minVotes, strictMinVotes, primaryCount: primaryPairs.length, seenUids, priorUids,
        hotDiscResults: localPool, hotDiscOk: !!(hotDiscRes && hotDiscRes.ok), hotDiscFailed: !(hotDiscRes && hotDiscRes.ok),
        latestDiscRes, discPrio: getDiscPrio, discTag: flightState.discTag, detailPrioBase: getDetailPrioBase, isPromoted, childFlights: flightState.childFlights
      });
      if (fbOutcome.hadDetailFailure) hadDetailFailure = true;

      const combinedPairs = primaryPairs.concat(fbOutcome.pairs).slice(0, cfg.pageCap);
      const anyDiscoverOk = !!(hotDiscRes && hotDiscRes.ok) || !!fbOutcome.anyDiscoverOk;
      const hadDiscoverFailure = !(hotDiscRes && hotDiscRes.ok) || !!fbOutcome.hadDiscoverFailure;

      let hasPendingUpgrade = false, minPersistTtl = Infinity;
      if (page === 1 && isDoubanGetBackoffActive()) dbDegraded = true;
      if (!(isDoubanGetBackoffActive() || (page === 1 && dbDegraded)) && combinedPairs.length > 0) {
        const precRes = await hydrateDoubanPrecision(combinedPairs.map((pair) => pair.c), combinedPairs.map((pair) => pair.det), flightState, {
          precisionLimit: 4, scanAllForQuota: true, recheckPool: false, precConc: isPromoted() ? 4 : 2, skipOnGetBackoff: true,
          getPrecPrio: (orderIdx, conc) => getPrecPrioBase() + Math.floor(orderIdx / conc),
          shouldFetch: (c, det) => !c._knownDoubanBelowMinCount && (!c.dbInfo || !c.dbInfo.score || (cfg.mediaType === "tv" && det && det.season && c.dbInfo && !c.dbInfo.scoreExactSeason)),
          needEpFn: (c, det) => (cfg.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal || cfg.isVariety || cfg.catKey === "cnDrama" || cfg.catKey === "cnAnime")
        });
        if (isDoubanGetBackoffActive()) dbDegraded = true;
        hasPendingUpgrade = precRes.hasPendingUpgrade; minPersistTtl = precRes.minPersistTtl;
      }

      let finalItems = combinedPairs.map((pair) => buildVideoItem(pair.c, cfg.mediaType, pair.det, pair.c.dbInfo || null, {
        isVariety: cfg.isVariety, isMixed: false, catKey: cfg.catKey, _windowTier: pair.c._windowTier || 0, minReliableVotes: cfg.minReliableVotes, today, yest
      }).item);

      let lowerPageAdvanced = false;
      if (page > 1) {
        const freshPersPrior = await loadPersistedPriorSeenIds(seenKey, page);
        const crossVmAdvanced = Array.from(mergePriorSeenUids(null, freshPersPrior, cfg.mediaType)).some((uid) => !priorUids.has(uid));
        if (getMaxLowerPageSeq(seenKey, page) > seqBeforeFilter || crossVmAdvanced) {
          lowerPageAdvanced = true;
          const latestPriorUids = mergePriorSeenUids(getPriorSeenIds(seenKey, page), freshPersPrior, cfg.mediaType);
          finalItems = finalItems.filter((it) => !latestPriorUids.has(makeMediaUid(it.mediaType, it.id)));
        }
      }
      finalItems = finalItems.slice(0, cfg.pageCap);

      finalItems = await commitCategoryPageCache({
        seenKey, page, flightKey, items: finalItems,
        getSeenId: (it) => makeMediaUid(it.mediaType, it.id),
        hadDetailFailure: hadSearchFailure || hadDetailFailure || (hadDiscoverFailure && primaryPairs.length < cfg.pageCap),
        lowerPageAdvanced, hasPendingUpgrade, minPersistTtl,
        baseCatTtlOverride: (page === 1 && (dbDegraded || isDoubanGetBackoffActive())) ? DEGRADED_CATEGORY_TTL_MS : (hasPendingUpgrade ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS),
        persistOpts: { persistCrossVm: true, abortOnOverlap: true, defaultMediaType: cfg.mediaType, toUid: (it) => makeMediaUid(it.mediaType, it.id) }
      });

      if (!finalItems.length && !((page === 1 && dbUpstreamOk && !hadSearchFailure && !hadDetailFailure) || anyDiscoverOk)) {
        throw new Error(formatUpstreamFailMessage("豆瓣热榜与 TMDB 列表请求均失败"));
      }
      return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}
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
// ==============================================================================
// 1 + 19 私人影院模块入口（统一异常日志包装，遵循 ForwardWidget / Rex 规范）
// ==============================================================================
async function runEntry(name, fn) {
  try {
    return await fn();
  } catch (error) {
    console.error(`${LOG_PREFIX}[${name}] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

const safeParamsObj = (params) => (params && typeof params === "object") ? params : {};

function weeklyOnAir(params = {}) {
  return runEntry("weeklyOnAir", async () => {
    const p = safeParamsObj(params);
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
    return queryHotAndLatest("tv", discoverParams, {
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
  });
}

function recentTopRated(params = {}) {
  return runEntry("recentTopRated", async () => {
    const p = safeParamsObj(params);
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
    const commonOpts = {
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
    };
    if (mediaType === "movie") return queryHotAndLatest("movie", movieBase, { catKey: "recentTopRated", ...commonOpts });
    if (mediaType === "tv") return queryHotAndLatest("tv", tvBase, { catKey: "recentTopRated", ...commonOpts });
    return queryMixedCategory("recentTopRated", tvBase, movieBase, { scope: "all", ...commonOpts });
  });
}

function overseasMovieLatest(params = {}) {
  return runEntry("overseasMovieLatest", () => {
    const p = safeParamsObj(params);
    return queryHotAndLatest(
      "movie",
      { "vote_count.gte": parseSafeMinVotes(p.min_votes, 8) },
      { catKey: "overseasMovie", page: p.page, excludeCN: true, minReliableVotes: 4, sortMode: p.sort_mode, precisionLimit: 14, priorityTier: p._priorityTier }
    );
  });
}

function overseasDramaLatest(params = {}) {
  return runEntry("overseasDramaLatest", () => {
    const p = safeParamsObj(params);
    const region = parseSafeRegion(p.region, ["all", "western", "jpkr", "jp", "kr"]);
    const originMap = { western: "US|GB|CA|AU|DE|FR|ES|IT", jpkr: "JP|KR", jp: "JP", kr: "KR" };
    const discoverParams = {
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 5)
    };
    if (originMap[region]) discoverParams.with_origin_country = originMap[region];
    return queryHotAndLatest("tv", discoverParams, {
      catKey: "overseasDrama",
      page: p.page,
      excludeCN: true,
      minReliableVotes: 3,
      sortMode: p.sort_mode,
      region,
      precisionLimit: 12,
      priorityTier: p._priorityTier
    });
  });
}

function jpKrDramaLatest(params = {}) {
  return runEntry("jpKrDramaLatest", () => {
    const p = safeParamsObj(params);
    const region = parseSafeEnum(p.region, ["jpkr", "kr", "jp"], "jpkr");
    const discoverParams = {
      with_origin_country: region === "jp" ? "JP" : (region === "kr" ? "KR" : "JP|KR"),
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 3)
    };
    return queryHotAndLatest("tv", discoverParams, {
      catKey: "jpKrDrama",
      page: p.page,
      excludeCN: true,
      minReliableVotes: 3,
      sortMode: p.sort_mode,
      region,
      precisionLimit: 12,
      priorityTier: p._priorityTier
    });
  });
}

function cnDramaLatest(params = {}) {
  return runEntry("cnDramaLatest", () => queryCnDoubanHot("cnDrama", safeParamsObj(params)));
}

function cnMovieLatest(params = {}) {
  return runEntry("cnMovieLatest", () => queryCnDoubanHot("cnMovie", safeParamsObj(params)));
}

function hkTwLatest(params = {}) {
  return runEntry("hkTwLatest", () => {
    const p = safeParamsObj(params);
    const mediaType = parseSafeEnum(p.media_type, ["all", "movie", "tv"], "all");
    const minVotes = parseSafeMinVotes(p.min_votes, 2);
    const sortMode = p.sort_mode || "hot_recent";
    const tvBase = { with_origin_country: "HK|TW", without_genres: "16,10764,10767,10766,10763", "vote_count.gte": minVotes };
    const movieBase = { with_origin_country: "HK|TW", "vote_count.gte": minVotes };
    const opts = { page: p.page, hotWindowDays: 180, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 12, priorityTier: p._priorityTier };
    if (mediaType === "tv") return queryHotAndLatest("tv", tvBase, { catKey: "hkTw", ...opts });
    if (mediaType === "movie") return queryHotAndLatest("movie", movieBase, { catKey: "hkTw", ...opts });
    return queryMixedCategory("hkTw", tvBase, movieBase, { scope: "all", ...opts });
  });
}

function overseasAnimeLatest(params = {}) {
  return runEntry("overseasAnimeLatest", () => {
    const p = safeParamsObj(params);
    const region = parseSafeRegion(p.region, ["all", "jp"]);
    const discoverParams = { with_genres: "16", without_genres: "10763,10766", "vote_count.gte": parseSafeMinVotes(p.min_votes, 5) };
    if (region === "jp") discoverParams.with_origin_country = "JP";
    return queryHotAndLatest("tv", discoverParams, {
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
  });
}

function cnAnimeLatest(params = {}) {
  return runEntry("cnAnimeLatest", () => queryCnDoubanHot("cnAnime", safeParamsObj(params)));
}

function documentaryLatest(params = {}) {
  return runEntry("documentaryLatest", () => {
    const p = safeParamsObj(params);
    const docType = (p.doc_type === "tv" || p.doc_type === "movie" || p.doc_type === "all") ? p.doc_type : "all";
    const minVotes = parseSafeMinVotes(p.min_votes, 3);
    const sortMode = p.sort_mode || "top_rated";
    const opts = { page: p.page, hotWindowDays: 365, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 10, priorityTier: p._priorityTier };
    const tvBase = { with_genres: "99", without_genres: "10763,10766", "vote_count.gte": minVotes };
    const mvBase = { with_genres: "99", "vote_count.gte": minVotes };
    if (docType === "tv") return queryHotAndLatest("tv", tvBase, { catKey: "documentary", ...opts });
    if (docType === "movie") return queryHotAndLatest("movie", mvBase, { catKey: "documentary", ...opts });
    return queryMixedCategory("documentary", tvBase, mvBase, { scope: "all", ...opts });
  });
}

function cnVarietyLatest(params = {}) {
  return runEntry("cnVarietyLatest", () => queryCnDoubanHot("cnVariety", safeParamsObj(params)));
}

function overseasVarietyLatest(params = {}) {
  return runEntry("overseasVarietyLatest", () => {
    const p = safeParamsObj(params);
    const region = parseSafeRegion(p.region, ["all", "kr", "western", "jp"]);
    const originMap = { kr: "KR", jp: "JP", western: "US|GB|AU|CA" };
    const discoverParams = { with_genres: "10764|10767", without_genres: "10763,10766", "vote_count.gte": parseSafeMinVotes(p.min_votes, 2) };
    if (originMap[region]) discoverParams.with_origin_country = originMap[region];
    return queryHotAndLatest("tv", discoverParams, {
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
  });
}

function kidsAnimationLatest(params = {}) {
  return runEntry("kidsAnimationLatest", () => {
    const p = safeParamsObj(params);
    return queryHotAndLatest("tv", {
      with_genres: "16,10762",
      without_genres: "10763,10766",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 3)
    }, {
      catKey: "kidsAnimation",
      page: p.page,
      excludeCN: false,
      hotWindowDays: 150,
      minReliableVotes: 2,
      sortMode: p.sort_mode,
      detailLimit: 16,
      precisionLimit: 10,
      priorityTier: p._priorityTier
    });
  });
}

function classicMasterpieces(params = {}) {
  return runEntry("classicMasterpieces", () => {
    const p = safeParamsObj(params);
    return queryClassicMasterpieces({
      page: p.page,
      mediaType: p.media_type,
      genre: p.genre,
      dailyRotate: p.daily_rotate !== "off",
      detailLimit: 16,
      precisionLimit: 10,
      priorityTier: p._priorityTier
    });
  });
}

function upcomingCnDrama(params = {}) {
  return runEntry("upcomingCnDrama", () => {
    const p = safeParamsObj(params);
    return queryUpcomingReleases({ page: p.page, mediaType: "tv", regionMode: "cn", daysAhead: p.days_ahead, recentDays: p.recent_days, priorityTier: p._priorityTier });
  });
}

function upcomingOverseasDrama(params = {}) {
  return runEntry("upcomingOverseasDrama", () => {
    const p = safeParamsObj(params);
    return queryUpcomingReleases({ page: p.page, mediaType: "tv", regionMode: "overseas", daysAhead: p.days_ahead, recentDays: p.recent_days, priorityTier: p._priorityTier });
  });
}

function upcomingReleases(params = {}) {
  return runEntry("upcomingReleases", () => {
    const p = safeParamsObj(params);
    return queryUpcomingReleases({ page: p.page, mediaType: p.media_type, regionMode: "all", daysAhead: p.days_ahead, recentDays: p.recent_days, priorityTier: p._priorityTier });
  });
}

function streamingReleases(params = {}) {
  return runEntry("streamingReleases", () => {
    const p = safeParamsObj(params);
    return queryStreamingReleases({
      page: p.page,
      mediaType: p.media_type,
      platform: p.platform,
      region: p.region,
      daysAhead: p.days_ahead,
      recentDays: p.recent_days,
      priorityTier: p._priorityTier
    });
  });
}

function cnPlatformCharts(params = {}) {
  return runEntry("cnPlatformCharts", () => {
    const p = safeParamsObj(params);
    return queryCnPlatformCharts({ page: p.page, platform: p.platform, mediaType: p.media_type, priorityTier: p._priorityTier });
  });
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
  streamingReleases: [],
  cnPlatformCharts: ["platform", "media_type"]
};

const BANNER_HANDLERS = {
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
  streamingReleases,
  cnPlatformCharts
};

function homeBanner(params = {}) {
  return runEntry("homeBanner", async () => {
    const p = safeParamsObj(params);
    const reqCat = p.category;
    const category = (typeof reqCat === "string" && Object.prototype.hasOwnProperty.call(BANNER_HANDLERS, reqCat))
      ? reqCat
      : "recentTopRated";
    const forwardParams = { page: p.page || 1, _priorityTier: 0 };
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
    if (category === "upcomingReleases" || category === "upcomingCnDrama" || category === "upcomingOverseasDrama") {
      forwardParams.recent_days = "0";
    }
    if (category === "streamingReleases") {
      if (p.streaming_media_type !== undefined) forwardParams.media_type = p.streaming_media_type;
      if (p.streaming_platform !== undefined) forwardParams.platform = p.streaming_platform;
      if (p.streaming_region !== undefined) forwardParams.region = p.streaming_region;
      if (p.streaming_days_ahead !== undefined) forwardParams.days_ahead = p.streaming_days_ahead;
      forwardParams.recent_days = "0";
    }
    const items = await BANNER_HANDLERS[category](forwardParams);
    const withBackdrop = items.filter((it) => !!it.backdropPath);
    return (withBackdrop.length >= 5 ? withBackdrop : items).slice(0, 12);
  });
}
