# 私人影院 · Rex 双端首页配置包（iOS & tvOS）

基于仓库内 [SKILL.md](../SKILL.md) 规范及参考首页包结构定制的个人片单方案，提供 3 套完整版 `.rex` 整合包——**iOS 暗夜鎏金大卡版**（自定义 HTML 2:3 / 16:9 / 4:3 大卡，21 个区块）、**iOS 鎏金常规小卡版**（自定义 HTML 常规 3 列竖版海报卡，26 个区块：19 大分类 + 国内五大流媒体平台热榜）与 **tvOS 原生巨幕版**（大屏横卡，21 个区块），并额外提供对应的 3 套**精简自主版（Lite）** `.rex` 首页包——`jcc-private-cinema-iOS-lite.rex`（iOS 暗夜鎏金精简版，7 区块）、`jcc-private-cinema-iOS-standard-lite.rex`（iOS 鎏金常规精简版，7 区块）与 `jcc-private-cinema-tvOS-lite.rex`（tvOS 巨幕精简版，7 区块），默认仅保留 7 个核心区块并完整内置全部 21 个导出模块脚本供按需自加。6 套首页包共用同一套 TMDB + 防 403 豆瓣双源片单引擎（`v1.4.3` 起新增 `cnPlatformCharts` 国内五大平台实时热榜直连与 TMDB `with_networks` 自动兜底，`v1.4.5` 将定档专区拆分为电影/国产剧/外国剧三轨并采用严格定档日期升序与无状态分片，`v1.4.6` 起升级国产 4 榜豆瓣热榜优先与四重防污染守卫，`v1.5.0` 完成 KISS 八模块重构与 Storage v3 轻量单键缓存，零额外功能阉割并降低 40% 维护体积，`v1.5.1` 起三大定档专区支持在末尾按需追加近 15 / 30 天已上映与新开播／新季回归作品，`v1.6.0` 新增 `streamingReleases` 数字发行与流媒体开播日历并直连 B 站番剧时间线与 TMDB 兜底），零配置开箱即用，并支持固定 `.rex` 链接、远端 GitHub Raw `widgetURL` 及 `cinema.fwd` 模块订阅在线更新。

## 1. 目录结构

```text
Rex/cinema/
├── README.md
├── build.py                         # 双端打包与结构校验脚本（生成 JS、.rex、.fwd 与 icon.png）
├── test-cinema.js                   # 本地离线回测脚本（Node 沙盒并发、豆瓣校准、模板与 .fwd 测试）
├── src/
│   ├── engine/                      # 双端共享 8 模块化核心引擎（构建时按固定顺序确定性拼装为单文件 dist/*.js）
│   │   ├── 01-core-infra.js             # 常量、缓存容器、全局并发闸门、动态提权与 HTTP/日期工具
│   │   ├── 02-title-and-pool.js         # 多形态标题归一化、片名清洗/消歧、公共匹配与豆瓣评分池
│   │   ├── 03-douban-precision.js       # 豆瓣三通道精查与 Storage v3 轻量单键持久化缓存（300 条容量治理）
│   │   ├── 04-tmdb-and-card.js          # 无字封面、TMDB 详情（含季元数据）、综合打分与 iOS/tvOS 卡片构造
│   │   ├── 05-catalog-pipelines.js      # 跨 VM 分页账本、公共详情/精查/提交原语与常规/混合/经典/定档流水线
│   │   ├── 06-cn-douban-hot.js          # 国内 4 榜豆瓣优先 + 四重防污染守卫 + TMDB 智能兜底与续页
│   │   ├── 07-cn-platform-charts.js     # 国内五大流媒体平台实时热榜 + B站新番首播时间线 + TMDB with_networks 自动兜底
│   │   └── 08-module-entries.js         # runEntry 统一异常包装、1 + 20 导出模块入口与 homeBanner 轮播
│   ├── icon.png                     # 自定义 256×256 首页与模块图标（Rex 播放器图标）
│   ├── layout-ios.json              # iOS 暗夜大卡首页布局（manifest v2 + HTML 模板映射，共 21 个区块；常规小卡版在其后追加 5 个国内平台热榜共 26 个区块）
│   ├── layout-tvos.json             # tvOS 首页布局（manifest v1 + 原生巨幕横卡，共 21 个区块）
│   └── html/
│       ├── card-template.html       # 暗夜鎏金大卡基模板（构建时生成 2:3 / 16:9 / 4:3 三比例模板）
│       └── standard-poster.html     # 鎏金常规 3 列竖版海报卡模板（type=poster-full，供 iOS 常规小卡版使用）
├── smoke-live.js                    # 可选真实网络豆瓣接口冒烟脚本（需手工执行，离线 test 不联网）
└── dist/
    ├── cinema.fwd                               # ForwardWidget 订阅合集索引（指向远端最新 JS 与图标）
    ├── icon.png                                 # 模块 256×256 自托管图标
    ├── jcc.private.cinema.js                    # iOS 独立数据模块（21 个导出函数）
    ├── jcc.private.cinema.tv.js                 # tvOS 独立数据模块（21 个导出函数）
    ├── jcc-private-cinema-iOS.rex               # 固定链接 iOS 暗夜鎏金大卡版首页包（21 区块，内置 2:3 / 16:9 / 4:3 鎏金 HTML 卡片 + 远端 widgetURL）
    ├── jcc-private-cinema-iOS-lite.rex          # 固定链接 iOS 暗夜鎏金精简版首页包（7 区块，仅打包被引用的 template-1.html 与 template-3.html，内置全量 21 模块脚本 + 远端 widgetURL）
    ├── jcc-private-cinema-iOS-standard.rex      # 固定链接 iOS 鎏金常规小卡版首页包（26 区块：19 精品分类 + 5 大平台热榜，内置 standard-poster.html + 远端 widgetURL）
    ├── jcc-private-cinema-iOS-standard-lite.rex # 固定链接 iOS 鎏金常规精简版首页包（7 区块，内置 standard-poster.html 与全量 21 模块脚本 + 远端 widgetURL）
    ├── jcc-private-cinema-tvOS.rex              # 固定链接 tvOS 原生巨幕版首页包（21 区块，内绑远端 widgetURL）
    └── jcc-private-cinema-tvOS-lite.rex         # 固定链接 tvOS 巨幕精简版首页包（7 区块，内置全量 21 模块脚本 + 远端 widgetURL）
```

## 2. 导入到 Rex 与在线更新

1. **导入固定整合包（无需设置任何全局参数，开箱即用）**：
   - **iPhone / iPad (iOS / iPadOS · 暗夜鎏金大卡版，HTML 2:3 / 16:9 / 4:3 鎏金大卡)**：导入 `dist/jcc-private-cinema-iOS.rex`（`manifest v2`，内置猫兔子暗夜鎏金配色 2:3 / 16:9 / 4:3 HTML 卡片模板，支持豆瓣/TMDB 评分角标、集数/全集高亮、鎏金分割线与更新/定档日期题材）：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc-private-cinema-iOS.rex`
   - **iPhone / iPad (iOS / iPadOS · 鎏金常规小卡版，常规 3 列竖版鎏金海报卡 · 26 区块)**：导入 `dist/jcc-private-cinema-iOS-standard.rex`（`manifest v2`，内置 `standard-poster.html` 自定义 HTML 卡片模板，保留一排 3 张常规竖版海报尺寸与猫兔子鎏金配色；在原有 21 区块基础上于首页底部追加第 20–24 排 **国内五大流媒体平台热榜**（腾讯视频、爱奇艺、优酷、芒果 TV、哔哩哔哩 · 番剧与国创），共 26 个区块；而 iOS 暗夜鎏金大卡版与 tvOS 巨幕版维持 21 个区块）：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc-private-cinema-iOS-standard.rex`
   - **双 iOS 版并存/覆盖说明**：两份 iOS 首页包均配置为 `isIndependent: false` 且前 20 个区块共用同一套区块/卡片 ID 及 `jcc.private.cinema` 模块 ID；按官方 Rex 首页 HTML 卡片作者指南（`rex-home-widget`）说明，通过「导入首页列表」导入 `.rex` 包通常会新增一套首页并切换使用（特定宿主版本下同 ID 包是新增并存还是原地覆盖，**有待在 iOS 实机导入确认**）。
   - **Apple TV (tvOS · 原生巨幕版)**：导入 `dist/jcc-private-cinema-tvOS.rex`：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc-private-cinema-tvOS.rex`
   - **`.fwd` 模块合集订阅**（可在模块订阅中添加，便于检查更新；合集同时列出 `jcc.private.cinema` (iOS) 与 `jcc.private.cinema.tv` (tvOS)，请仅启用/刷新匹配当前设备平台的模块）：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/cinema.fwd`
   - **仅加载数据模块**：也可直接导入 `dist/jcc.private.cinema.js` 或 `dist/jcc.private.cinema.tv.js`。
2. **精简自主版 `.rex`（默认 7 排核心，其余模块按需自加）**：
   - **iPhone / iPad (iOS / iPadOS · 暗夜鎏金精简版，7 区块)**：导入 `dist/jcc-private-cinema-iOS-lite.rex`（`manifest v2`，仅打包被引用的 `template-1.html` 与 `template-3.html` 鎏金大卡模板）：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc-private-cinema-iOS-lite.rex`
   - **iPhone / iPad (iOS / iPadOS · 鎏金常规精简版，7 区块)**：导入 `dist/jcc-private-cinema-iOS-standard-lite.rex`（`manifest v2`，内置 `standard-poster.html` 常规 3 列竖版鎏金海报卡模板）：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc-private-cinema-iOS-standard-lite.rex`
   - **Apple TV (tvOS · 巨幕精简版，7 区块)**：导入 `dist/jcc-private-cinema-tvOS-lite.rex`（`manifest v1`，原生巨幕样式）：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc-private-cinema-tvOS-lite.rex`
   - **默认 7 个核心区块**：首页轮播（支持自选全部 20 个分类）、继续观看、本周追更 · 正在热播、高分口碑 · 近期必看、海外电影 · 近期热门、欧美剧 · 近期热门、国产剧 · 近期热门。
   - **完整内置全量 21 模块脚本**：三套精简版均共用同一套脚本引擎（`jcc.private.cinema` / `jcc.private.cinema.tv`）与 `cinema.fwd` 订阅，脚本库仍**完整内置全部 21 个导出模块**，可在 Rex 首页编辑中随时手动添加任意模块（如日韩剧、国产电影、港台影视、动漫、纪录片、综艺、高分经典、定档三轨、数字发行 · 流媒体开播及 `cnPlatformCharts` 国内五大平台热榜）。
   - **重要样式提示**：`tvOS 精简版`在 Rex 中手动添加模块时与原版原生巨幕视觉完全一致；而两个 `iOS` 精简版由于受当前 Rex 客户端限制（「向现有首页直接追加 HTML 卡片尚无操作入口」），默认 7 排之外由用户在客户端手动「+ 添加」的新行将采用 Rex 原生卡片样式展示（如需全套鎏金 HTML 卡片排布，请直接导入完整版 `.rex`）。
3. **升级与日常更新机制**：
   - **新增板块需重导一次 `.rex`（`v1.6.0` 升级必读）**：
     - `v1.6.0` 在三端完整版布局第 19 排（`row-19-streaming-releases`）新增「数字发行 · 流媒体开播」（`streamingReleases`，首页默认展示北美近未来 30 天 + 近 15 天已上线的数字电影；模块支持数字电影/流媒体剧集/实体碟切换与 NF/IT/AMZ/B站直连），模块总数增至 **21 个**（`homeBanner` 可选 **20** 大分类），三端完整版首页布局升级为 **`21 · 26 · 21`** 区块（Lite 精简版保持 7 区块）。
     - **从 `v1.5.x` 及更早旧版 `.rex` 升级**：由于首页新增了第 19 排 `row-19-streaming-releases`，请务必在 Rex「导入首页列表」中粘贴上方对应设备的固定 `.rex` 直链**重新导入一次**以获取新排布与 HTML 卡片数字/发行状态角标支持，并在模块管理中刷新 JS。
     - **旧版 `.rex` 向后兼容**：若暂不重导旧 `.rex` 仅刷新 JS，原有 20 个模块与布局均正常兼容，并可在模块管理或 `homeBanner` 轮播中直接选用 `streamingReleases`。
   - **日常 JS 引擎更新**：`.rex` 各栏目内置 `rex-scripts/` 兜底脚本并绑定了固定的 GitHub Raw `widgetURL`（同时在 `cinema.fwd` 中声明版本）。同构版本后续调整榜单或豆瓣逻辑时，可在 Rex 中尝试刷新更新（不重导 `.rex`）；其中内置脚本与远端 `widgetURL` 的实际覆盖优先级以 iOS / tvOS 宿主实机表现为准，且远端更新与 `icon.png` 加载均依赖设备可公开访问 `raw.githubusercontent.com`。
   - **修改首页图标（`avatarData`）、栏目结构或 iOS 卡片样式时**：通过「导入首页列表」粘贴 `.rex` 固定直链重新导入更新；按官方指南通常新增一套首页后切换启用并按需删除旧首页（同 ID 包是否触发原地覆盖需以真机表现为准）。

## 3. 首页栏目一览（轮播 + 原生继续观看 + 19 大精品分类 + 常规版第 20–24 排国内平台热榜）

| 顺序 | 栏目名称 | 模块 `functionName` | 说明与可调参数 |
| :--- | :--- | :--- | :--- |
| 顶部 | 首页轮播 · 自选分类 | `homeBanner` | 支持切换以下全部 20 个分类模块，默认 `recentTopRated`（高分口碑）；通过 `belongTo` 按分类条件显隐 `cnPlatformCharts` 参数（`platform`/`media_type`）、院线定档参数（`upcoming_media_type`/`days_ahead`）与数字流媒体参数（`streaming_media_type`/`streaming_platform`/`streaming_region`/`streaming_days_ahead`） |
| 原生 | 继续观看 | — | Rex 原生观看进度行（`fullWidthWatchProgress` / `history`） |
| 第 1 排 | 本周追更 · 正在热播 | `weeklyOnAir` | 过去7天有新集播出的热播剧与番剧；`scope`（`all` 剧集+动漫 / `drama` 仅剧集 / `anime` 仅番剧）、`min_votes` |
| 第 2 排 | 高分口碑 · 近期必看 | `recentTopRated` | 近365天严格窗口高分电影/剧集（豆瓣+TMDB双源高分筛选，与轮播共享缓存）；`media_type`（`all`/`movie`/`tv`）、`min_votes` |
| 第 3 排 | 海外电影 · 近期热门 | `overseasMovieLatest` | 全球排除中国大陆电影；`min_votes`、`sort_mode`（综合 / 最新上映） |
| 第 4 排 | 欧美剧 · 近期热门 | `overseasDramaLatest` | 首页布局默认 `region="western"`（美/英/加/澳/欧）；模块本身兼容 `all` 全部 / `western` / `jpkr` / `jp` / `kr`、`min_votes`、`sort_mode` |
| 第 5 排 | 日韩剧 · 近期热门 | `jpKrDramaLatest` | 日本与韩国电视剧独立榜单；`region`（默认 `jpkr` 综合 / `kr` 韩剧 / `jp` 日剧）、`min_votes`、`sort_mode` |
| 第 6 排 | 国产剧 · 近期热门 | `cnDramaLatest` | 豆瓣国产剧热榜优先（`tv_domestic` + `华语` 补位），`latest_update` 走时间倒序；`min_votes`、`sort_mode`（`cacheDuration: 300`） |
| 第 7 排 | 国产电影 · 近期热门 | `cnMovieLatest` | 豆瓣华语电影热榜优先，严格大陆地区与电影 ±1 年（强原名匹配 ±2 年）守卫 + TMDB 兜底；`min_votes`、`sort_mode`（`cacheDuration: 300`） |
| 第 8 排 | 港台影视 · 近期热门 | `hkTwLatest` | 香港与台湾近半年热门影视；`media_type`（`all` 电影+剧集 / `movie` / `tv`）、`min_votes`、`sort_mode` |
| 第 9 排 | 海外动漫 · 近期热门 | `overseasAnimeLatest` | `region`（`all` 全部 / `jp` 日本番剧）、`min_votes`、`sort_mode` |
| 第 10 排 | 国产动漫 · 近期热门 | `cnAnimeLatest` | 豆瓣动画华语榜优先，支持连载多年国漫近3月新集放行 + 未播新季防借壳；`min_votes`、`sort_mode`（`cacheDuration: 300`） |
| 第 11 排 | 纪录片 · 高分精选 | `documentaryLatest` | `doc_type`（`all` 全部 / `tv` 纪录剧集 / `movie` 纪录电影）、`min_votes`、`sort_mode`（默认 `top_rated` 高分优选） |
| 第 12 排 | 国产综艺 · 近期热门 | `cnVarietyLatest` | 豆瓣国产综艺榜优先 + 期数识别与 TMDB 智能补位；`min_votes`、`sort_mode`（`cacheDuration: 300`） |
| 第 13 排 | 海外综艺 · 近期热门 | `overseasVarietyLatest` | 韩国/欧美/日本高口碑真人秀与访谈节目（`期` 单位）；`region`（`all`/`kr`/`western`/`jp`）、`min_votes`、`sort_mode` |
| 第 14 排 | 儿童动画 · 近期热门 | `kidsAnimationLatest` | `min_votes`、`sort_mode` |
| 第 15 排 | 高分经典 · 片荒必看 | `classicMasterpieces` | 严格距今 >1 年的历年高分经典电影/剧集；`media_type`、`genre`（全部/悬疑犯罪/科幻奇幻/剧情/喜剧/动画）、`daily_rotate`（`on` 每日轮换 / `off` 固定高分榜） |
| 第 16 排 | 即将上映 · 电影 | `upcomingReleases` | 首页布局默认传入 `media_type="movie"`，专显未来 30~90 天定档院线电影（严格按定档日期升序排列，卡片展示 `明日上映`/`MM.DD上映`），末尾可选追加近 15/30 天已上映作品（`recent_days`：`0`/`15`/`30`，默认 `15`，按首映日倒序排在定档之后，卡片展示 `今日已上映`/`MM.DD已上映`，跨年带年份，零豆瓣请求）；模块自身向后兼容 `media_type`（`all`/`movie`/`tv`）与 `days_ahead`（`30`/`45`/`90`） |
| 第 17 排 | 即将开播 · 国产剧 | `upcomingCnDrama` | 未来 30~90 天即将定档开播或新季回归的国产剧（严格包含 `CN`/`HK`/`TW`/`MO` 及含华语合拍，排除动画，严格按定档日期升序排列），末尾可选追加近 15/30 天全新首播与新季回归国产剧（`recent_days`：`0`/`15`/`30`，默认 `15`，卡片展示 `今日已开播`/`MM.DD已开播`，跨年带年份，零豆瓣请求）；`days_ahead`（`30`/`45`/`90`） |
| 第 18 排 | 即将开播 · 外国剧 | `upcomingOverseasDrama` | 未来 30~90 天即将定档开播或新季回归的海外剧集（严格排除 `CN`/`HK`/`TW`/`MO` 及合拍并剔除地区未知条目，排除动画，严格按定档日期升序排列，带平台角标），末尾可选追加近 15/30 天全新首播与新季回归海外剧（`recent_days`：`0`/`15`/`30`，默认 `15`，卡片展示 `今日已开播`/`MM.DD已开播`，跨年带年份，零豆瓣请求）；`days_ahead`（`30`/`45`/`90`） |
| 第 19 排 | 数字发行 · 流媒体开播 | `streamingReleases` | 首页布局默认传入 `media_type="movie"`、`region="US"`、`days_ahead="30"`、`recent_days="15"`；模块支持 `media_type`（`all` 混排 / `movie` TMDB 数字发行 `type=4` / `tv` NF·IT·AMZ·B站流媒体剧 / `physical` 实体版 `type=5`）、`platform`（`tv` 模式下可选 `all`/`nf`/`it`/`amz`/`bilibili`；选 `bilibili` 时并行直连 B 站新番首播时间线并由 TMDB `with_networks=1605` 兜底）、`region`（`movie`/`physical` 下可选 `US`/`HK`/`TW`/`CN`）、`days_ahead`（`14`/`30`/`60`）与 `recent_days`（`0`/`15`/`30`），零豆瓣请求 |
| 第 20 排 *(仅 iOS 常规版)* | 腾讯视频 · 热门精选 | `cnPlatformCharts` | `platform="tencent"`, `media_type="all"`（Route A 腾讯公开热榜接口直连 + TMDB `with_networks=2007` 自动兜底，按原始榜序混排并注入豆瓣评分与集数） |
| 第 21 排 *(仅 iOS 常规版)* | 爱奇艺 · 热门精选 | `cnPlatformCharts` | `platform="iqiyi"`, `media_type="all"`（Route A 爱奇艺热榜接口直连 + TMDB `with_networks=1330` 自动兜底） |
| 第 22 排 *(仅 iOS 常规版)* | 优酷 · 热门精选 | `cnPlatformCharts` | `platform="youku"`, `media_type="all"`（Route A 优酷 SSR 榜单解析并过滤广告/VIP噪音 + TMDB `with_networks=1419` 自动兜底） |
| 第 23 排 *(仅 iOS 常规版)* | 芒果 TV · 热门精选 | `cnPlatformCharts` | `platform="mgtv"`, `media_type="all"`（Route A 芒果片库热榜接口直连 + TMDB `with_networks=1631` 自动兜底） |
| 第 24 排 *(仅 iOS 常规版)* | 哔哩哔哩 · 番剧与国创 | `cnPlatformCharts` | `platform="bilibili"`, `media_type="anime"`（Route A B站番剧 `season_type=1` 与国创 `4` 交错混排 + 后缀清洗与跨年续作校准 + TMDB `with_networks=1605` 自动兜底；模块本身亦支持 `all`/`tv`/`movie`/`variety` 切换） |

## 4. 本地修改、构建与验证（支持 `--base-url` 镜像构建）

修改 `src/` 下任意脚本、布局或 HTML 模板后，执行：

```bash
python3 -BO Rex/cinema/build.py
node Rex/cinema/test-cinema.js
node --check Rex/cinema/dist/jcc.private.cinema.js
node --check Rex/cinema/dist/jcc.private.cinema.tv.js
```

如需构建指向自建镜像站点的包而不覆盖仓库默认 `dist/`：

```bash
python3 -BO Rex/cinema/build.py --base-url https://mirror.example.com/rex/dist --out-dir /tmp/rex-mirror
REX_DIST_DIR=/tmp/rex-mirror REX_BASE_URL=https://mirror.example.com/rex/dist node Rex/cinema/test-cinema.js
```

### `v1.6.0` 数字发行与流媒体开播日历（`streamingReleases` + B站时间线直连 + 平台角标）
- **新增第 21 个模块 `streamingReleases`（「数字发行 · 流媒体开播」）**：以纯 TMDB（`discover/movie` 的 `with_release_type=4/5` 联动 `append_to_response=release_dates` + `discover/tv` 的 `with_networks=213|1024|2552|1605`）为核心骨干，支持数字电影（`movie`）、流媒体剧集/番剧（`tv`，含动画，可按 NF / IT / AMZ / B站筛选）、实体碟版（`physical`）与电影+剧集混排（`all`），默认未来 30 天升序 + 懒加载近 15 天已上线倒序，保持零豆瓣请求与 `Tier 5` 冷启动优先级；三端完整版首页新增第 19 排（`21 · 26 · 21`），`homeBanner` 扩至 20 大分类并新增带 `belongTo` 隔离的 `streaming_*` 前缀参数。
- **B 站新番时间线直连 + TMDB `1605` 自动兜底与精细防误标**：仅在 `media_type="tv" & platform="bilibili"` 下并行直连 B 站 `pgc/web/timeline`（`types=1` 番剧与 `types=4` 国创），严格过滤 `delay=1`/预告/PV/番外/总集篇并仅保留第 1 话/全集首播条目（上限 6 条 TMDB 匹配校准），异常/412 自动无缝退回 TMDB `with_networks=1605` 并写入 3 分钟短缓存快速恢复；电影严格按 `(region, type, date)` 绑定单平台白名单（防跨事件、跨平台与 `IT` 误匹配），双端 HTML 模板在独立 `#epBadge` 槽位优雅渲染 `NF`/`IT`/`AMZ`/`B站`/`数字版`/`实体版` 角标与 `上线`/`发行` 日期标签（不影响集数与评分判定，且既有定档剧集行零额外请求自动显示平台角标）。

### `v1.5.1` 定档专区末尾追加近 15 / 30 天已上映与新季开播
- **按需懒加载与连续分页**：三大定档模块（`upcomingReleases`、`upcomingCnDrama`、`upcomingOverseasDrama`）新增 `recent_days` 参数（`0` 关闭 / `15` 近 15 天默认 / `30` 近 30 天，精确含当日 `[today-(N-1), today]`），单轨上限扩至 `48` 条（3 页）、混合 `all` 上限扩至 `56` 条（4 页）；仅当翻至末页或前段未来定档不足当前页时才触发独立近期池 `upcoming:recent:v1:*`（每轨 1 页 Discover + 硬限制 16 个详情预算），首页第 1 页在未来定档充足时保持 0 额外请求，`homeBanner` 轮播强制传 `recent_days="0"` 保持纯粹未来定档。
- **保守新季首播判定、排序与双端卡片兼容**：前段未来定档严格升序，后段近期已映/已播（含 `today` 首位）按首播日期倒序并在跨段 UID 冲突时优先保留在前段；TV 仅收录全新首播及第 2 季及以上常规新季开播（排除特别篇、未来 S(k)E1 排期冲突及普通中途连载更新集）；同步升级 `card-template.html` 与 `standard-poster.html` 兼容 `今日已上映`、`今日已开播`、`MM.DD已上映`、`MM.DD已开播`、120px 矮卡及 45 天内跨年短日期显示，保留纯 TMDB 零豆瓣简洁首播视觉。

### `v1.5.0` 八模块 KISS 精简架构与 Storage v3 轻量单键缓存
- **引擎八模块精简与公共管线抽象**：将核心引擎由 10 个模块（`10,021` 行）收敛为 `src/engine/01..08*.js` 共 **8 个高内聚模块（约 `6,000` 行）**——合并标题消歧/评分池 (`02`)、TMDB 详情与卡片构造 (`04`)、四大主榜单流水线 (`05`)，抽取公共匹配 (`evalBaseTmdbCandidateMatch`)、详情校验 (`validateDoubanSubjectCandidate`)、管线三原语 (`fetchDetailsForCandidates` / `hydrateDoubanPrecision` / `commitCategoryPageCache`) 及入口统一异常包装 (`runEntry`)；保留全部 20 个导出模块、`homeBanner` 参数白名单、双端排版及并发上限。
- **Storage v3 轻量单键持久化与受限 Ch3 兜底**：以约 150 行单键缓存 (`jcc_cinema_db_v3:` + 24h TTL + `Widget.storage.keys()` / 有界 `jcc_cinema_db_v3_idx` 双模 300 条容量治理) 替代旧版 1,000+ 行 4 槽位自愈墓碑队列；保留 Ch1 IMDb 30m 熔断、Ch2 Rexxar 搜索与 Ch3 Suggest 兜底（收口至 `maxQueries = 2` / `MAX_CH3_DETAILS = 2`）；跨 VM 分页采用单 32-bit FNV-1a 链式签名与写入前后重叠复核。

### `v1.4.6` 核心引擎模块化拆分与国内 4 榜豆瓣优先（+ TMDB 兜底）
- **引擎模块化拆分与共享外部榜单基础设施**：将原 8,584 行单文件 `engine-core.js` 按职责拆分为 `src/engine/01..10*.js` 10 个独立模块，通过 `build.py` 确定性拼装为单文件 `dist/jcc.private.cinema(.tv).js`（零额外构建依赖）；抽取 `07-cn-chart-shared.js` 沉淀片名清洗、续作/番外校验、`makeMediaUid` / `mergePriorSeenUids` 统一 UID 账本及 `mergePrecisionDoubanResults` 等共享能力，消除与五大平台榜的重复逻辑。
- **国产剧 / 国产电影 / 国产动漫 / 国产综艺升级豆瓣热榜优先**：首页（第 1 页）并行发起豆瓣有序榜单快照（并与 `weeklyOnAir` 共享 `tv_domestic` 请求与快照）及轻量热门 TMDB Discover（本地强匹配零 Search 复用并维持 `homeBanner` 动态提权契约）；有效豆瓣命中严格保持原始豆瓣榜序，未开分/TMDB 默认低票高热国产新片自动放行（用户手动调高 `min_votes` 时严格过滤），切换 `sort_mode="latest_update"`（兼容 `latest` 别名）仍走最新更新时间倒序管线。
- **四重防污染守卫、智能兜底与快恢复短缓存**：对豆瓣映射与 TMDB 补位执行统一大陆地区（放行含 `CN` 原产地或无原产地且含 `CN` 制作地区的合拍作品，拒纯港台/海外/无地区元数据）、详情优先题材、95/185 天已播窗口（拒绝未来电影、未开播新剧与未播新季借旧季日期，放行连载剧与老牌国漫新集）、电影 ±1 年（强原名匹配 ±2 年）/多季季号校对；主榜遇 403/429 退避期 0ms 跳过豆瓣 GET 与 IMDb POST、2800ms 等待预算自动切换 TMDB 兜底排序补位并写入 180s 短缓存（四栏目宿主 `cacheDuration` 同步设为 `300s`），第 2 页起由 TMDB 正常页码 `page=p` 结合统一 UID 前页账本无重续页；完整版 `20/25/20` 与 Lite `7` 区块布局契约完全不变。

### `v1.4.5` 定档栏目拆分、严格按定档日期升序与无状态分片（Issue #1）
- **定档三轨拆分与 `20 · 25 · 20` 全端布局（20 模块 / 19 轮播分类）**：解决 GitHub Issue #1 反馈的「即将上线」混合排序倒挂与华语/海外剧集混杂问题。将原第 16 排定档专区拆分为「即将上映 · 电影」（`upcomingReleases` 布局传入 `media_type="movie"`）、「即将开播 · 国产剧」（新增 `upcomingCnDrama`）与「即将开播 · 外国剧」（新增 `upcomingOverseasDrama`），三端总区块数升级为 **iOS 暗夜大卡 20 区块 / iOS 常规版 25 区块 / tvOS 巨幕版 20 区块**；`upcomingReleases` 在 `WidgetMetadata` 中仍保持 `media_type="all"` 默认值（支持 `all`/`movie`/`tv`）以全面兼容旧版 `.rex` 包与独立调用。
- **华语（`CN/HK/TW/MO`）vs 海外严格二分与动画/未知地区治理**：`classifyUpcomingDramaRegion` 按「详情 `origin_country` → 详情 `production_countries` → 全球 Discover `origin_country` → 定向 Discover `origin_country`」优先级判定地区（不依赖 Discover 阶段预丢弃，即使 Discover 与详情地区冲突也能在详查后纠偏归入正确栏目）；`upcomingCnDrama` 同时融合 `with_origin_country: "CN|HK|TW|MO"` 定向双轨与全球双轨，归入任意包含 `CN`/`HK`/`TW`/`MO` 的剧集（含中港台及中外合拍），`upcomingOverseasDrama` 仅保留地区非空且完全不含 `CN`/`HK`/`TW`/`MO` 的海外剧集（含未标地区 `unknown` 条目均在两个拆分栏目中被剔除，仅在向后兼容的 `upcomingReleases` 中保留）。两个拆分剧集栏目除上行传参外还在本地二次过滤排除 `genre=16` 动画，而 `upcomingReleases` 保留动画兼容性。
- **固定候选题池全量精查与严格定档日期升序**：废除旧版早停截断与热度权重混排。纯电影或纯剧集 `upcomingReleases` 精查与输出上限均为 **32 条**（最多 2 页 × 16 条）；拆分剧集 `upcomingCnDrama` 与 `upcomingOverseasDrama` 主池配额 **32 条** 并固定追加 **8 条**反向地区纠错核验槽（单次最多精查 **40 条**，最终截断输出上限 **32 条** / 最多 2 页）；混合 `media_type="all"` 精查与输出上限均为 **40 条**（最多 3 页，按 10 电影 + 10 新剧 + 20 回归剧配额分配并自动顺次补位）；超页（含超大整数 `page > 500`）直接返回 `[]` 且 **0 HTTP 请求**。全量精查所有入选候选后，**严格按定档日期升序**排列（同日依次按 `popularity` 降序 → `movie` 先于 `tv` → TMDB 数字 `id` 升序决胜）；详情明确改期出窗或已存在明确常规续播/S0/有效集号排期证据的条目直接淘汰，严禁回退使用 Discover 陈旧日期。
- **`upcoming:v2` 无状态池缓存、完整性契约与 `homeBanner` 白名单透传**：定档缓存键去除了 `page` 维度（`upcoming:v2:<regionMode>:<mediaType>:d<daysAhead>:<today>`）。同一北京时间日期、相同且完整成功的 TMDB 上游响应下，不同 VM、乱序先翻第 2 页或并发冷启动均产出确定性、零重复、日期严格单调非降的分片；若 Discover 或详情发生局部失败，直接抛出可重试错误且不写入池或 Discover 缓存，杜绝不完整候选池恢复后产生跨页重复（若 TMDB 在两次请求间实际改档或变更上游榜序，无状态分页不提供绝对服务端快照锁定）。三定档栏目统一维持 `Tier 5` 后台优先级（被 `homeBanner` 选中时动态提权至 `Tier 0`）与零豆瓣请求（`warmDoubanPoolForCategory` 跳过）。`homeBanner` 新增带 `belongTo` 条件显隐的 `upcoming_media_type`（仅 `upcomingReleases`）与 `days_ahead`（仅 3 个定档栏目），并通过按分类白名单映射参数防止跨分类污染；旧版 `.rex` 用户需通过「导入首页列表」重新导入新版 `.rex` 以获取新增第 17–18 排。

### `v1.4.4` 官方 Rex 协议对齐与全面加固
- **官方 Rex HTTP 协议与并发限流对齐**：`doubanRequestRaw` / `platformRequestRaw` 统一兼容官方 `Widget.http.request`（3–40s 秒级 `timeout`、`decodable: false`）、`statusCode` 与非 2xx 抛错状态码提取；对齐 IMDb POST 请求 3s/3.5s 等待预算（避免慢 HTTP 404 提前超时误触 30 分钟熔断）并修好真实宿主下豆瓣 403/429 限流退避；`CN_PLATFORM_SEM` 泄漏上限升至 30s 防止慢请求突破 3 并发；仅当平台主通道（含条目标题检索）与 TMDB 兜底全部失败时才向上抛出错误并写日志，局部成功或平台合法返回空榜时仍宽容返回结果。
- **平台跨 VM 无重叠分页、先详查后兜底与缓存对齐**：`cnPlatformCharts` 兜底页码按每业务页互不相交的步长 2 区间（`[(page-1)*2+1, (page-1)*2+2]`）结合 500 页账本分配，叠加跨 VM 持久化已看 ID（`jcc_cinema_pseen_v1:`）与静态榜前页标题兜底防重，彻底消除跨 VM 混排 / 局部缺口 / 静态榜全失配下的兜底重复与第 22 页回绕；前置执行平台剧集年份下界与 `networks` 后置核验后再决定是否触发 TMDB 兜底；扩展优酷推广词过滤并保留《我是传奇》《饥饿游戏》《剧场版》等片名；全部 18 个入口声明 `cacheDuration`（600–3600s），避免官方宿主默认缓存 86400s。
- **豆瓣双向原名防串分、完结判定、存储自愈与 HTML 模板交叉校验**：IMDb / Rexxar / Suggest / Abstract / Detail 全通道收集原名与副标题全量数组并跨通道共享已拒绝 `rejectedIds` 严防同名错分；修复「未完结/尚未完结」及未播满 `Canceled` 剧集被豆瓣完结信息覆盖误标「全X集」；Storage v2 清理过期索引前复核三副本槽位与内存预读新写入版本以保留索引，且移除 `remove()` 失败重试标记的 500 条截断限制；普通栏目加入跨午夜日期键并在 `homeBanner` 并发加入时实时提权、`homeBanner` 隔离隐藏条件参数；大卡模板接入 `canOpen()` / `onStateChanged`，小卡错误提示避让 `.meta` 防裁切，`build.py` 补齐 `<meta name="rex-widget">` 与布局绑定交叉校验。

### `v1.4.3` 国内五大流媒体平台热榜（Route A + iOS 常规版 23 区块）
- **新增 `cnPlatformCharts` 模块（18 模块 / 17 轮播可选）**：采用 Route A 架构直连腾讯视频、爱奇艺、优酷、芒果 TV、哔哩哔哩零 Cookie 公开热榜接口（专用 `CN_PLATFORM_SEM` 3 路并发信号量、5.5s 安全超时、Tier 5 最低冷启动优先级确保零抢占首屏），经严格片名后缀清洗、类型守卫与年份/续集校验映射至 TMDB 后，复用引擎原有详情、防 403 豆瓣校准、集数/期数标签与 `standard-poster.html` 鎏金卡片管线；当直连异常、超时、空榜或有效命中不足 12 条及翻页回补时，自动无缝回退 TMDB `with_networks`（`2007`/`1330`/`1419`/`1631`/`1605`）与国产电影兜底。
- **仅对 iOS 常规版追加 5 行**：`jcc-private-cinema-iOS-standard.rex` 在保留前 18 区块的基础上于末尾追加第 17–21 排（共 23 区块），`jcc-private-cinema-iOS.rex`（暗夜鎏金大卡版）与 `jcc-private-cinema-tvOS.rex`（tvOS 巨幕版）维持 18 区块不变。

### `v1.4.2` 联合审查深修与冷启动提速
- **首屏优先分档调度**：`TMDB_GATE` 与 `DOUBAN_GATE` 全面接入按栏目首屏等级（`Tier 0..5`）+ 精查/详情分级优先级排队，首页轮播（`_priorityTier = 0`）与首屏「高分口碑」「本周追更」优先拿槽并发，不再被后排次要栏目挤慢；扩展队列等待预算消除高延迟超时。
- **定档/追更/高分口碑/经典边界闭环**：`upcomingReleases` 改为首播轨与回归轨双配额预检 + 详情后有限回补（最多 2 轮/+16 条），支持 `episode_count: 0` 的未来定档季并阻止 `next_episode_to_air` 已知非首集时的误回退；`overseasAnime`/`cnAnime`/`cnVariety`/`overseasVariety` 新剧保护上限与 `detailLimit = 16` 对齐；`classicMasterpieces` 按媒体独立记录已消费 TMDB 页并严格在 `waitForEarlierPages` 后分配与回退、任意起始页冻结会话种子；跨北京时间午夜隔离 `TV_DETAIL_CACHE`、严格窗口缓存与无缝翻页去重集合，海外 TV 在 `extendedLatestTv` 截断前完成详查 `isCN` 与窗口过滤并回补；海外电影 CN 辅助补宽失败同样阻断坏缓存。
- **豆瓣池抗串分与 Storage v2 全链路版本序列化**：`isOrigTitleCompatible` 去掉冒号前缀误兼容，华语批量池兜底绑定自身原名，存在原名冲突时拒绝空原名候选，统一拒绝 `count: 0` / 非数字 / `< 20` 低票噪分，并支持超 2.2s 迟到预热自动失效缓存；Storage v2 引入单调写序号 `w`、索引快照 `snapshots` 跨 VM 比新自愈、迟到修复重入队列串行落盘与版本化淘汰防护；同步修正 tvOS 跨年日期展示及无评分新片短卡 `isUpcoming` 误判。

### `v1.4.1` 核心加固与修复
- **定档与追更语义严检**：`upcomingReleases` 对 TV 增加 `first_air_date.gte` + `air_date.gte` 双轨并与 `nextEpisodeNumber === 1` / 未播常规季日期联动，严防连载老剧普通续播集标为「明日开播」并清除超窗回退与综艺杂项；`weeklyOnAir` 禁用 185 天补宽、为近 3 天更新轨保留独立详情名额并按已播常规集严控 7 天窗口；定档缓存按北京时间换日自动过期、统一 tvOS 跨年日期格式、短卡（`height >= 110`）保留即将上线日期展示。
- **高分口碑与高分经典精准性**：`recentTopRated` 关闭 455 天跨窗补宽并统一 TV 首播窗口与 `>= 7.0` / `>= 6.5` 门槛；`classicMasterpieces` 混排改为双媒体均衡保留名额、跨北京时间午夜冻结同会话轮换种子、规避稀疏第 1 页回落撞页并豁免老剧年龄衰减。
- **18 区块冷启动分层调度与双端健壮性**：升级 `TMDB_GATE`（14 并发、35s 队列等待）与优先级分波详情调度（每批 4 并发 + 首/次批队列限额 20/16），消除满页并发冷启动排队超时；补宽 Discover 失败纳入短缓存防污染，TV 详情增加 `isCN` 合拍复核，豆瓣池增加 `origTitle` 冲突隔离并补充台湾/欧美综艺预热，Storage v2 增加写序号与迟到超时写入自动修复；`build.py` 强制校验轮播 16 项去重集合一致。

### `v1.4.0` 主要升级特性
- **6 大需求 / 16 分类全景首页布局**：新增「本周追更 (`weeklyOnAir`)」「高分口碑 (`recentTopRated`)」「日韩剧 (`jpKrDramaLatest`)」「港台影视 (`hkTwLatest`)」「海外综艺 (`overseasVarietyLatest`)」「高分经典 (`classicMasterpieces`)」「即将上线 (`upcomingReleases`)」7 个导出模块，并为原「海外剧集 (`overseasDramaLatest`)」增加 `western`（欧美剧）与 `jpkr` 区域选项（首页第 4 排限定欧美剧、同时保留函数默认 `region="all"` 后向兼容）。
- **首页轮播默认与缓存零重复**：`homeBanner` 支持切换全部分类 16 项并默认指向 `recentTopRated`，与首页第 2 排「高分口碑」共享 `CATEGORY_CACHE` 与 in-flight 去重，冷启动零多余请求。
- **高分经典按日轮换 + 定档倒计时角标**：`classicMasterpieces` 以北京时间按日确定性轮换 `1..5` 页高分片单（稀疏页自动保底回落第 1 页）；`upcomingReleases` 跳过豆瓣查询直接按定档日期排序，`card-template.html` 支持 `明日上映`、`明日开播`、`MM.DD开播` 高亮显示。
- **信号量排队预算扩展 & 分层精查限额**：保留 5 路豆瓣 / 14 路 TMDB 硬并发上限，排队等待预算扩至 14s / 18s，二次分类精查上限设为 `10~14` 以确保 18 区块并发冷启动顺滑不超时。

### 历史版本摘要（`v1.3.0` – `v1.3.2`）
- **单源 HTML 卡片模板与窄卡防重叠**：`src/html/card-template.html` 单源生成三比例卡片模板；JS 预算左右角标宽度并自动折叠极窄卡片集数。
- **豆瓣分季防串分与 Storage v2**：统一四通道分季校验与原名证据保存，400ms Storage v2 超时防卡死，老剧温和年龄衰减与半年度新剧保底、`documentaryLatest` 默认 `top_rated`、非法日期清洗与 URL 校验加固。

> 说明：`test-cinema.js` 为纯离线 Node 沙盒回测（含 `card-template.html` 与 `standard-poster.html` 模板逻辑检查）；若需手动探测真实网络下豆瓣 5 个公开接口连通性与结构，可执行 `node Rex/cinema/smoke-live.js`。真实 Rex 界面渲染效果、双 `isIndependent: false` iOS 包并存或覆盖行为及远端模块刷新需在 iOS / tvOS 版 Rex 中导入 `dist/` 内的 `.rex` 包实机确认。
>
> 外部常量说明：源码中的 `DOUBAN_API_KEY`（`0ac44ae016490db2204ce0a042db2916`）沿用自原参考模块自带的公开豆瓣客户端标识常量，并非个人密钥。

## 5. 版本回退指南（`v1.3.2` 与 `v1.2.5` 双版本不可变备份）

仓库同时保留了两个完全独立的不可变历史版本回退包，所有内嵌脚本、`widgetURL`、模块图标与 `.fwd` 均已全链路双跳锁定到历史提交 SHA，绝不含 `/main/` 引用，后续 `main` 更新不会影响历史回退包：

### A. 回退到 `v1.3.2`（原 9 大经典分类版，推荐优先回退基线）
- 不可变标签：`v1.3.2`（源码提交 `10416c2c3ec1e101de4b026eea0f39c5da04f257` / `10416c2`）
- 独立回退分支：`backup/v1.3.2`（分支 HEAD 双跳锁定提交 `86205d98e4aa5273d6e32972684a20536b1ac24b`）
- **Rex App 直接导入 `v1.3.2` 回退包（任选分支链接或彻底不可变 SHA 链接）**：
  - **iOS 回退包 (`v1.3.2` 分支链接)**：`https://raw.githubusercontent.com/JCC101/tools/backup/v1.3.2/Rex/cinema/dist/jcc-private-cinema-iOS.rex`
  - **iOS 回退包 (`v1.3.2` 不可变 SHA)**：`https://raw.githubusercontent.com/JCC101/tools/86205d98e4aa5273d6e32972684a20536b1ac24b/Rex/cinema/dist/jcc-private-cinema-iOS.rex`
  - **tvOS 回退包 (`v1.3.2` 分支链接)**：`https://raw.githubusercontent.com/JCC101/tools/backup/v1.3.2/Rex/cinema/dist/jcc-private-cinema-tvOS.rex`
  - **tvOS 回退包 (`v1.3.2` 不可变 SHA)**：`https://raw.githubusercontent.com/JCC101/tools/86205d98e4aa5273d6e32972684a20536b1ac24b/Rex/cinema/dist/jcc-private-cinema-tvOS.rex`

### B. 回退到 `v1.2.5`（早期稳定版）
- 不可变标签：`v1.2.5`（提交 `14b9db8`），独立回退分支：`backup/v1.2.5`
- **iOS 回退包 (`v1.2.5`)**：`https://raw.githubusercontent.com/JCC101/tools/backup/v1.2.5/Rex/cinema/dist/jcc-private-cinema-iOS.rex`
- **tvOS 回退包 (`v1.2.5`)**：`https://raw.githubusercontent.com/JCC101/tools/backup/v1.2.5/Rex/cinema/dist/jcc-private-cinema-tvOS.rex`

### 回退操作注意与 Git 回退
- **Rex 导入注意**：所有版本共用模块 ID（`jcc.private.cinema` / `jcc.private.cinema.tv`）；回退前请先暂停或移除指向 `main` 的 `cinema.fwd` 模块订阅（防止同 ID 模块被自动刷回 `v1.4.5`），再用上方对应链接通过「导入首页列表」导入目标版本（按官方指南通常新增一套目标版本的首页，切换过去并按需删除较高版本首页；同 ID 包实际新增或覆盖行为需以真机为准），刷新模块并在完全重启 Rex 后确认模块版本号已切回目标版本（`1.3.2` 或 `1.2.5`）。
- **Git 仓库一键回退**：
  - 撤销 `main` 上的单次发布提交：`git revert <commit-sha>`
  - 或直接检出历史标签源码：`git checkout v1.3.2`（或 `git checkout v1.2.5`）
