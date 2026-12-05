# 私人影院 · Rex 双端首页配置包（iOS & tvOS）

基于仓库内 [SKILL.md](../SKILL.md) 规范及参考首页包结构定制的个人片单方案，提供 **iOS 暗夜影院极简版**（自定义 HTML 卡片）与 **tvOS 原生巨幕版**（大屏横卡）双端 `.rex` 整合包，共用同一套 TMDB + 防 403 豆瓣双源片单引擎，零配置开箱即用，并支持固定 `.rex` 链接、远端 GitHub Raw `widgetURL` 及 `cinema.fwd` 模块订阅在线更新（`v1.2.0` 起移除内置 Emby 接入与全局设置，纯享 `轮播 + 原生继续观看 + 9 大分类`，本地片库可直接使用 Rex 原生资源库）。

## 1. 目录结构

```text
Rex/cinema/
├── README.md
├── build.py                         # 双端打包与结构校验脚本（生成 JS、.rex、.fwd 与 icon.png）
├── test-cinema.js                   # 本地离线回测脚本（Node 沙盒并发、豆瓣校准、模板与 .fwd 测试）
├── src/
│   ├── engine-core.js               # 双端共享核心引擎（近3月热门+最新双轨 + 防403豆瓣高命中 + TMDB无字剧照）
│   ├── icon.png                     # 自定义 256×256 首页与模块图标（Rex 播放器图标）
│   ├── layout-ios.json              # iOS 首页布局（manifest v2 + HTML 模板映射）
│   ├── layout-tvos.json             # tvOS 首页布局（manifest v1 + 原生巨幕横卡）
│   └── html/
│       └── card-template.html       # 统一样式与逻辑的 iOS 卡片基模板（构建时生成 2:3 / 16:9 / 4:3 三比例模板）
├── smoke-live.js                    # 可选真实网络豆瓣接口冒烟脚本（需手工执行，离线 test 不联网）
└── dist/
    ├── cinema.fwd                   # ForwardWidget 订阅合集索引（指向远端最新 JS 与图标）
    ├── icon.png                     # 模块 256×256 自托管图标
    ├── jcc.private.cinema.js        # iOS 独立数据模块
    ├── jcc.private.cinema.tv.js     # tvOS 独立数据模块
    ├── jcc-private-cinema-iOS.rex   # 固定链接 iOS 首页包（内绑远端 widgetURL）
    └── jcc-private-cinema-tvOS.rex  # 固定链接 tvOS 首页包（内绑远端 widgetURL）
```

## 2. 导入到 Rex 与在线更新

1. **导入固定整合包（无需设置任何全局参数，开箱即用）**：
   - **iPhone / iPad (iOS / iPadOS)**：导入 `dist/jcc-private-cinema-iOS.rex`：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc-private-cinema-iOS.rex`
   - **Apple TV (tvOS)**：导入 `dist/jcc-private-cinema-tvOS.rex`：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc-private-cinema-tvOS.rex`
   - **`.fwd` 模块合集订阅**（可在模块订阅中添加，便于检查更新；合集同时列出 `jcc.private.cinema` (iOS) 与 `jcc.private.cinema.tv` (tvOS)，请仅启用/刷新匹配当前设备平台的模块）：
     `https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/cinema.fwd`
   - **仅加载数据模块**：也可直接导入 `dist/jcc.private.cinema.js` 或 `dist/jcc.private.cinema.tv.js`。
2. **`v1.1.x -> v1.2.x` 升级必读与后续更新机制**：
   - **重要迁移提示（从 `v1.1.3` 或更早版本升级）**：`v1.2.0` 起已从远端 `main` 分支脚本中移除 `recentUpdatesLatest`（原第 1 排）与 Emby 全局设置。若旧版本仅在 Rex 模块管理里刷新 JS 而不重导 `.rex`，已导入首页的原第 1 排会因找不到入口而失效，原轮播若选过「最近更新」也会静默回退到「海外电影」。**所有 `v1.1.x` 用户升级请务必重新导入一次上方固定 `.rex` 链接覆盖首页布局**。
   - **日常 JS 引擎更新**：`.rex` 各栏目内置 `rex-scripts/` 兜底脚本并绑定了固定的 GitHub Raw `widgetURL`（同时在 `cinema.fwd` 中声明版本）。同构版本后续调整榜单或豆瓣逻辑时，可在 Rex 中尝试刷新更新（不重导 `.rex`）；其中内置脚本与远端 `widgetURL` 的实际覆盖优先级以 iOS / tvOS 宿主实机表现为准，且远端更新与 `icon.png` 加载均依赖设备可公开访问 `raw.githubusercontent.com`。
   - **修改首页图标（`avatarData`）、栏目结构或 iOS 卡片样式时**：请直接用上方同一个固定 `.rex` 链接重新导入一次覆盖外观与布局。

## 3. 首页栏目一览（轮播 + 原生继续观看 + 9 大精品分类）

| 顺序 | 栏目名称 | 模块 `functionName` | 说明与可调参数 |
| :--- | :--- | :--- | :--- |
| 顶部 | 首页轮播 · 自选分类 | `homeBanner` | 支持切换以下全部 9 个分类，默认 `overseasMovieLatest` |
| 原生 | 继续观看 | — | Rex 原生观看进度行（`fullWidthWatchProgress` / `history`） |
| 第 1 排 | 海外电影 · 近期热门 | `overseasMovieLatest` | `min_votes`、`sort_mode`（综合 / 最新上映） |
| 第 2 排 | 海外剧集 · 近期热门 | `overseasDramaLatest` | `region`（`all` 全部 / `jp` 日剧 / `kr` 韩剧）、`min_votes`、`sort_mode`（综合 / 最新更新） |
| 第 3 排 | 国产剧 · 近期热门 | `cnDramaLatest` | `min_votes`、`sort_mode` |
| 第 4 排 | 国产电影 · 近期热门 | `cnMovieLatest` | `min_votes`、`sort_mode` |
| 第 5 排 | 海外动漫 · 近期热门 | `overseasAnimeLatest` | `region`（`all` 全部 / `jp` 日本番剧）、`min_votes`、`sort_mode` |
| 第 6 排 | 国产动漫 · 近期热门 | `cnAnimeLatest` | `min_votes`、`sort_mode` |
| 第 7 排 | 纪录片 · 高分精选 | `documentaryLatest` | `doc_type`（全部 / 纪录剧集 / 纪录电影）、`min_votes`、`sort_mode`（默认 `top_rated` 高分优选） |
| 第 8 排 | 国产综艺 · 近期热门 | `cnVarietyLatest` | `min_votes`、`sort_mode` |
| 第 9 排 | 儿童动画 · 近期热门 | `kidsAnimationLatest` | `min_votes`、`sort_mode` |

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

`v1.3.2`（及 `v1.3.0` / `v1.3.1`）主要升级特性：
- **单源 HTML 卡片模板与窄卡角标防重叠**：`src/html/card-template.html` 单源生成三比例卡片模板；在保持原生 CSS 无 `calc()`/`max-width`/`ellipsis` 截断的前提下，通过 JS 预算左/右角标宽度，在极窄卡片或大字体缩放时分级收紧为紧凑标签并在极端宽度下自动把集数折叠进底部元数据，避免角标相互遮挡。
- **豆瓣分季防串分与 Ch3 追查加固**：统一 IMDb / Suggest / Rexxar / Pool 四通道分季判定与入池原名证据保存，严禁 S2+ / 特别篇 / OVA / 第0季混入 S1 或跨季串分，支持中文两位季号（如第十二季）并修正 `Season X Part Y` 解析；Ch3 补查在首组候选全部被过滤时会继续执行后续季号变体查询。
- **Storage v2 并发安全与冷启动限流隔离**：移除读路径对过期键的跨 VM 误删并保护慢读不返旧值、索引读取失败不写空覆盖、为 `Widget.storage.set` 增加 400ms 超时防死队列并将剩余 TTL 透传到栏目缓存（单 VM 内存缓存上限 300 条，双 VM 独立条目键无覆盖写）；信号量分离「排队等待」与「执行超时」并裁剪地区热榜预热、按需跳过冗余剧集页请求，同时在 `overseasMovieLatest` 全详情超时时保留非中文保底。
- **选片、排序与默认对齐**：`documentaryLatest` 默认排序对齐标题设为 `top_rated`；TV `latest_update` `+8` 老剧扩召按热度排序取前 8；全链路统一清洗非法日期（如 `2026-02-30`）；Discover 失败时不缓存残缺结果；`build.py` 补充 URL `..` 与非法百分号编码拦截并校验打包 HTML 内联脚本语法。
- **选片与排序细节**：`hot_recent` 下对 >8 / >15 年长寿剧集施加温和年龄衰减与 300 票封顶，同时为半年度内首播新剧保留前 20 名额保底与前 16 精查优先席位，并对近 14 天仍有常规集更新的高口碑老 IP 衰减减半（`kidsAnimation` / `documentary` 豁免衰减）；补宽召回（含混合纪录片 `doc_type=all`）旧片严格排入主窗口之后。

> 说明：`test-cinema.js` 为纯离线 Node 沙盒回测；若需手动探测真实网络下豆瓣 5 个公开接口连通性与结构，可执行 `node Rex/cinema/smoke-live.js`。真实 Rex 界面渲染效果与远端模块刷新需在 iOS / tvOS 版 Rex 中导入 `dist/` 内的 `.rex` 包实机确认。
>
> 外部常量说明：源码中的 `DOUBAN_API_KEY`（`0ac44ae016490db2204ce0a042db2916`）沿用自原参考模块自带的公开豆瓣客户端标识常量，并非个人密钥。

## 5. 版本回退指南（`v1.2.5` 独立备份）

仓库已永久保留不可变标签 `v1.2.5`（提交 `14b9db8`）与独立回退分支 `backup/v1.2.5`（该分支产物内嵌脚本、`widgetURL`、模块图标与 `.fwd` 均已全链路锁定到不可变历史提交，绝不含 `/main/` 引用，不会因后续 `main` 更新而被覆盖）。

- **Rex App 直接导入回退包**：
  - **iOS 回退包 (`v1.2.5`)**：`https://raw.githubusercontent.com/JCC101/tools/backup/v1.2.5/Rex/cinema/dist/jcc-private-cinema-iOS.rex`
  - **tvOS 回退包 (`v1.2.5`)**：`https://raw.githubusercontent.com/JCC101/tools/backup/v1.2.5/Rex/cinema/dist/jcc-private-cinema-tvOS.rex`
  - **注意**：`v1.2.5` 回退包与 `v1.3.x` 共用模块 ID（`jcc.private.cinema` / `jcc.private.cinema.tv`）；回退前请先暂停或移除指向 `main` 的 `cinema.fwd` 模块订阅（防止同 ID 模块被自动刷回新版），再用上方对应链接重新导入覆盖原首页，刷新模块并在完全重启 Rex 后确认模块版本号显示为 `1.2.5`。
- **Git 仓库一键回退**：
  - 撤销 `main` 上的单次发布提交：`git revert <commit-sha>`
  - 或直接检出 `v1.2.5` 标签源码：`git checkout v1.2.5`
