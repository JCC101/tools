# 私人影院 · Rex 双端首页配置包（iOS & tvOS）

基于仓库内 [SKILL.md](../SKILL.md) 规范及参考首页包结构定制的个人片单方案，提供 **iOS 暗夜影院极简版**（自定义 HTML 卡片）与 **tvOS 原生巨幕版**（大屏横卡）双端 `.rex` 整合包，共用同一套双源片单引擎。

## 1. 目录结构

```text
Rex/cinema/
├── README.md
├── build.py                         # 双端打包与结构校验脚本（生成 JS 与 .rex）
├── test-cinema.js                   # 本地离线回测脚本（Node 沙盒并发、数据模型与模板桥接测试）
├── src/
│   ├── engine-core.js               # 双端共享核心引擎（防 403 豆瓣高命中 + TMDB 无字剧照 + 双源集数校准）
│   ├── layout-ios.json              # iOS 首页布局（manifest v2 + HTML 模板映射）
│   ├── layout-tvos.json             # tvOS 首页布局（manifest v1 + 原生巨幕横卡）
│   └── html/
│       ├── template-1.html          # 2:3 竖版海报卡（剧集 / 动漫 / 儿童动画）
│       ├── template-2.html          # 16:9 宽幅剧照卡（最近更新 / 纪录片 / 综艺）
│       └── template-3.html          # 4:3 影院画廊卡（海外电影 / 国产电影）
└── dist/
    ├── jcc.private.cinema.js        # iOS 独立数据模块
    ├── jcc.private.cinema.tv.js     # tvOS 独立数据模块
    ├── jcc-private-cinema-v1.0.0-iOS.rex
    └── jcc-private-cinema-v1.0.0-tvOS.rex
```

## 2. 导入到 Rex

- **iPhone / iPad (iOS / iPadOS)**：将 `dist/jcc-private-cinema-v1.0.0-iOS.rex` 传至设备并在 Rex 中导入首页配置包。
- **Apple TV (tvOS)**：通过隔空投送、文件共享或配套方式将 `dist/jcc-private-cinema-v1.0.0-tvOS.rex` 导入 tvOS 版 Rex。
- **仅加载数据模块**：也可单独导入 `dist/jcc.private.cinema.js` 或 `dist/jcc.private.cinema.tv.js`。

## 3. 首页栏目一览（1 + 原生继续观看 + 10 排片单）

| 顺序 | 栏目名称 | 模块 `functionName` | 说明与可调参数 |
| :--- | :--- | :--- | :--- |
| 顶部 | 首页轮播 · 自选分类 | `homeBanner` | 支持切换以下全部 10 个栏目，默认 `overseasMovieLatest` |
| 原生 | 继续观看 | — | Rex 原生观看进度行（`fullWidthWatchProgress` / `history`） |
| 第 1 排 | 最近更新 · 追更与新片 | `recentUpdatesLatest` | `scope`（全部 / 仅剧集 / 仅电影）、`days`（默认 21 天）、`min_votes` |
| 第 2 排 | 海外电影 · 近期热门 | `overseasMovieLatest` | `min_votes`、`sort_mode`（综合 / 最新上映） |
| 第 3 排 | 海外剧集 · 近期热门 | `overseasDramaLatest` | `min_votes`、`sort_mode`（综合 / 最新更新） |
| 第 4 排 | 国产剧 · 近期热门 | `cnDramaLatest` | `min_votes`、`sort_mode` |
| 第 5 排 | 国产电影 · 近期热门 | `cnMovieLatest` | `min_votes`、`sort_mode` |
| 第 6 排 | 海外动漫 · 近期热门 | `overseasAnimeLatest` | `min_votes`、`sort_mode` |
| 第 7 排 | 国产动漫 · 近期热门 | `cnAnimeLatest` | `min_votes`、`sort_mode` |
| 第 8 排 | 纪录片 · 高分精选 | `documentaryLatest` | `doc_type`（全部 / 纪录剧集 / 纪录电影）、`sort_mode`（支持 `top_rated` 高分优选） |
| 第 9 排 | 国产综艺 · 近期热门 | `cnVarietyLatest` | `min_votes`、`sort_mode` |
| 第 10 排 | 儿童动画 · 近期热门 | `kidsAnimationLatest` | `min_votes`、`sort_mode` |

### 关于「最近入库」与「最近更新」

ForwardWidget / Rex JS 模块沙盒**无法直接读取本地 Emby、Plex 或网盘媒体库**的真实入库记录：
- 第 1 排「最近更新 · 追更与新片」提供的是基于 TMDB + 豆瓣的近期热播追更与新片上线综合流。
- 如果你在 Rex 中挂载了自己的媒体库，可在 Rex 的首页编辑界面额外添加或开启 Rex 原生媒体库的「最近添加 / 最近入库」分区放在顶部。

## 4. 本地修改、构建与验证

修改 `src/` 下任意脚本、布局或 HTML 模板后，执行：

```bash
python3 Rex/cinema/build.py
node Rex/cinema/test-cinema.js
node --check Rex/cinema/dist/jcc.private.cinema.js
node --check Rex/cinema/dist/jcc.private.cinema.tv.js
```

> 说明：`test-cinema.js` 为纯离线 Node 沙盒回测；实际列表渲染与播放交互需将 `dist/` 中的 `.rex` 包导入 iOS / tvOS 版 Rex 后进行实机验证。
