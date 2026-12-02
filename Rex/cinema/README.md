# 私人影院 · Rex 双端首页配置包（iOS & tvOS）

基于仓库内 [SKILL.md](../SKILL.md) 规范及参考首页包结构定制的个人片单方案，提供 **iOS 暗夜影院极简版**（自定义 HTML 卡片）与 **tvOS 原生巨幕版**（大屏横卡）双端 `.rex` 整合包，共用同一套双源片单引擎（`v1.1.0` 起第 1 排支持直连本地 **Emby / Jellyfin 最近入库**）。

## 1. 目录结构

```text
Rex/cinema/
├── README.md
├── build.py                         # 双端打包与结构校验脚本（生成 JS 与 .rex）
├── test-cinema.js                   # 本地离线回测脚本（Node 沙盒并发、Emby/Jellyfin、模板桥接测试）
├── src/
│   ├── engine-core.js               # 双端共享核心引擎（Emby 最近入库 + 防 403 豆瓣高命中 + TMDB 无字剧照）
│   ├── layout-ios.json              # iOS 首页布局（manifest v2 + HTML 模板映射）
│   ├── layout-tvos.json             # tvOS 首页布局（manifest v1 + 原生巨幕横卡）
│   └── html/
│       ├── template-1.html          # 2:3 竖版海报卡（剧集 / 动漫 / 儿童动画）
│       ├── template-2.html          # 16:9 宽幅剧照卡（Emby 最近入库 / 纪录片 / 综艺）
│       └── template-3.html          # 4:3 影院画廊卡（海外电影 / 国产电影）
└── dist/
    ├── jcc.private.cinema.js        # iOS 独立数据模块
    ├── jcc.private.cinema.tv.js     # tvOS 独立数据模块
    ├── jcc-private-cinema-v1.1.0-iOS.rex
    └── jcc-private-cinema-v1.1.0-tvOS.rex
```

## 2. 导入到 Rex 与配置本地 Emby

1. **导入整合包**：
   - **iPhone / iPad (iOS / iPadOS)**：导入 `dist/jcc-private-cinema-v1.1.0-iOS.rex`。
   - **Apple TV (tvOS)**：导入 `dist/jcc-private-cinema-v1.1.0-tvOS.rex`。
   - **仅加载数据模块**：也可单独导入 `dist/jcc.private.cinema.js` 或 `dist/jcc.private.cinema.tv.js`。
2. **填写 Emby / Jellyfin 参数（仅存在本机 Rex，不写入仓库）**：
   导入后打开模块的**全局参数设置**，按以下任一方式填写：
   - **方式 A（推荐 · API Key）**：填写 `Emby 服务器地址`（例如 `http://192.168.1.10:8096` 或 `https://emby.example.com`）和 `Emby API Key`；若有多用户可按需填 `Emby 用户名` 指定读取哪个用户的库视图。
   - **方式 B（账号密码）**：填写 `Emby 服务器地址`、`Emby 用户名` 和 `Emby 密码`（API Key 留空）。脚本仅在本地 `Widget.storage` 缓存登录后的临时 Token（12 小时有效，401 自动刷新），不保存明文密码。
   - **未配置 Emby 时**：如果 `Emby 服务器地址` 留空，第 1 排自动回退为基于 TMDB + 豆瓣的全网近期追更与新片。
   - **网络连通提示**：若在移动蜂窝网络或外网使用，请填写公网反代域名（如 `https://emby.example.com`）；局域网 IP（如 `http://192.168.x.x:8096`）仅在家中内网或已连通内网的 VPN/组网环境下可访问。

## 3. 首页栏目一览（1 + 原生继续观看 + 10 排片单）

| 顺序 | 栏目名称 | 模块 `functionName` | 说明与可调参数 |
| :--- | :--- | :--- | :--- |
| 顶部 | 首页轮播 · 自选分类 | `homeBanner` | 支持切换以下全部 10 个栏目，默认 `overseasMovieLatest` |
| 原生 | 继续观看 | — | Rex 原生观看进度行（`fullWidthWatchProgress` / `history`） |
| 第 1 排 | Emby 最近入库 | `recentUpdatesLatest` | 读取 Emby/Jellyfin 最新入库电影与剧集（自动匹配 TMDB/豆瓣评分，未填 Emby 时回退全网追更）；参数：`scope`（全部 / 仅剧集 / 仅电影）、`enrich_douban`（开启 / 关闭豆瓣增强） |
| 第 2 排 | 海外电影 · 近期热门 | `overseasMovieLatest` | `min_votes`、`sort_mode`（综合 / 最新上映） |
| 第 3 排 | 海外剧集 · 近期热门 | `overseasDramaLatest` | `min_votes`、`sort_mode`（综合 / 最新更新） |
| 第 4 排 | 国产剧 · 近期热门 | `cnDramaLatest` | `min_votes`、`sort_mode` |
| 第 5 排 | 国产电影 · 近期热门 | `cnMovieLatest` | `min_votes`、`sort_mode` |
| 第 6 排 | 海外动漫 · 近期热门 | `overseasAnimeLatest` | `min_votes`、`sort_mode` |
| 第 7 排 | 国产动漫 · 近期热门 | `cnAnimeLatest` | `min_votes`、`sort_mode` |
| 第 8 排 | 纪录片 · 高分精选 | `documentaryLatest` | `doc_type`（全部 / 纪录剧集 / 纪录电影）、`sort_mode`（支持 `top_rated` 高分优选） |
| 第 9 排 | 国产综艺 · 近期热门 | `cnVarietyLatest` | `min_votes`、`sort_mode` |
| 第 10 排 | 儿童动画 · 近期热门 | `kidsAnimationLatest` | `min_votes`、`sort_mode` |

## 4. 本地修改、构建与验证

修改 `src/` 下任意脚本、布局或 HTML 模板后，执行：

```bash
python3 Rex/cinema/build.py
node Rex/cinema/test-cinema.js
node --check Rex/cinema/dist/jcc.private.cinema.js
node --check Rex/cinema/dist/jcc.private.cinema.tv.js
```

> 说明：`test-cinema.js` 为纯离线 Node 沙盒回测；真实 Emby 服务端连通性与 Rex 界面渲染效果需在 iOS / tvOS 版 Rex 中导入 `dist/` 内的 `.rex` 包实机测试确认。
