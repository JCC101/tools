---
name: writing-forward-widgets
description: Use when creating or editing a ForwardWidget module JS file for rex in this repo (widgets/*.js) — building list/detail/search/danmu modules, defining WidgetMetadata, returning VideoItem data, or wiring detail pages. Covers the non-obvious conventions (fixed danmu ids, loadDetail link mechanism, tmdb id format, VideoItem field names) that are easy to get wrong from intuition.
---

# Writing ForwardWidget Modules

## Overview


A ForwardWidget module is a single JS file: one global `WidgetMetadata` object describing modules + UI params, plus the async handler functions named in it. The App calls handlers by `functionName` with a `params` object.

**Core principle:** The framework wires everything by *exact convention* — module ids, function names, and `VideoItem` field names are not free-form. Intuition gets these wrong. When unsure, copy the shape from an existing widget in `widgets/` (demo.js is the canonical reference) rather than inventing names.

**Authoritative source:** the official repo is **https://github.com/InchStudio/ForwardWidgets** — its `README.md` is the upstream developer documentation. For anything this skill doesn't cover (or to confirm a field/behavior changed), check that repo's README and the widgets under `widgets/`. Use `Widget`'s own behavior in the App as the final word; this skill distills the conventions but the repo is the source of truth.

## Quick Start

To scaffold a new module instead of writing from scratch:
```bash
node scaffold/create-widget.js --interactive   # or with --id --title --modules '[...]' --output widgets
```
`widgets/demo.js` is the living reference for every module type and the full `VideoItem` model. Read it before writing.

> 注意：`demo.js` 在官方仓库中，不在我们本地项目里。
> 可以访问 https://raw.githubusercontent.com/InchStudio/ForwardWidgets/master/widgets/demo.js 在线查看。

### 索引文件生成

官方仓库提供了 `generate-widget-index.js` 脚本，它会遍历 `widgets/` 目录下的所有 JS 文件，提取 `WidgetMetadata` 元数据，自动生成 `forward-widgets.fwd` 索引文件。运行方式：

```bash
node generate-widget-index.js
```

输出 `forward-widgets.fwd` 包含所有 widget 的 id、title、description、version、author 和 CDN URL。

## Metadata Skeleton

```javascript
WidgetMetadata = {
  id: "forward.example",        // globally unique, reverse-dns style
  title: "示例",
  version: "1.0.0",
  requiredVersion: "0.0.1",     // min ForwardWidget version
  description: "...",
  author: "Forward",
  site: "https://github.com/InchStudio/ForwardWidgets",
  icon: "https://assets.vvebo.vip/scripts/icon.png",  // optional
  detailCacheDuration: 60,      // detail-page cache seconds (loadDetail)
  globalParams: [ /* 可选：全局参数，注入到所有 handler 的 params */ ],
  modules: [ /* 必填：模块列表 */ ],
  search: { /* 可选：顶层搜索块 */ },
};
```

`WidgetMetadata` is a bare global assignment (no `var` needed). It must be the first statement.

`globalParams` (optional, top-level array of the same param shape as module `params`) defines params shown once for the whole widget and merged into the `params` of **every** handler call — used e.g. by danmu for a `server` field. Read them off `params` like any other param.

## Module Entry

```javascript
{
  id: "loadList",               // stable id; for danmu it MUST be a fixed value (see below)
  title: "热门影片",
  functionName: "loadList",     // names a global `async function loadList(params)`
  type: "stream",               // omit for list modules; "stream"|"subtitle"|"danmu" for media handlers
  cacheDuration: 3600,          // result cache seconds
  requiresWebView: false,
  sectionMode: false,
  params: [ /* see param types */ ],
}
```

Handlers always receive ONE `params` object and return their result (usually `VideoItem[]`).

## Param Types

| type | UI | Notes |
|------|----|-------|
| `input` | text field | add `placeholders: [{title,value}]` for suggestions |
| `enumeration` | picker | requires `enumOptions: [{title,value}]` |
| `page` | pagination | App passes `params.page` |
| `count` | number | set `value` for default |
| `offset` | position | |
| `constant` | hidden constant | |
| `language` | language picker | use `value: "zh-CN"` |
| `userId` | injects device/user id | for backend rate-limit/Pro detection |

`belongTo: { paramName, value: [...] }` — show a param only when another param's value is in the list (conditional UI).

## VideoItem Model — use these EXACT field names

Intuition invents `stills`/`recommendations`/`childItems` for these — **wrong**. The real names:

```javascript
{
  id: 550,                  // tmdb numeric id. For type "url": any stable string; it may differ from `link` (routing uses `link`, not `id`).
  type: "tmdb",             // "tmdb" | "url" | "douban" | "imdb" | "forward"
  mediaType: "movie",       // "movie" | "tv" — REQUIRED for tmdb items so the App resolves them
  // Normal case: numeric `id` + `mediaType` (what tmdb.js/demo.js actually do).
  // Mixed lists where one row can be either (e.g. trending all): compose id as "tv.123" / "movie.234".
  title: "Fight Club",
  coverUrl: "url",         // 通用兜底封面（横图位排第二、竖图位排最后）。只填它就能在所有位置显示
  posterPath: "url",        // 垂直封面（竖图位优先）。别名 posterUrl / poster_url。tmdb: RAW path ("/abc.jpg")
  detailPoster: "url",      // 可选，详情页海报位专用，覆盖 posterPath
  backdropPath: "url",      // 水平封面（横图位优先）。tmdb: raw path too
  backdropPaths: ["url"],   // 剧照/截图列表（独立字段，不参与回退）。别名 backdropImageUrls
  headers: { "Referer": "https://example.com" },  // 图片加载 HTTP 头，CDN 防盗链用
  relatedItems: [VideoItem],// ← recommendations (NOT "recommendations")
  episodeItems: [VideoItem],// episode list
  trailers: [{ coverUrl: "url", url: "videoUrl" }],  // object form preferred
  genreItems: [{ id: "action", title: "动作" }],  // id REQUIRED to open category list
  genreTitle: "genre",      // 分类文本（不可点击，与 genreItems 互补）
  peoples: [{ id, title, avatar, role }],          // id REQUIRED to open people list
  releaseDate: "2025-01-01",
  rating: 8.4,
  description: "...",
  videoUrl: "url",          // playable url
  previewUrl: "url",
  duration: 123,
  durationText: "00:00",
  episode: 0,               // 集数
  link: "detail-key",       // ← opens detail page via loadDetail (see below)
  playerType: "system",     // "system" | "app"
}
```

`loadList` and `loadDetail` must share ONE `VideoItem` model — `loadDetail` may return a subset of fields, but never rename them.

`childItems` is not a supported `VideoItem` field; do not return it. `playerType` only accepts `"system"` or `"app"` — `"ijk"` is not a valid value.

### Image Field Fallback Chain

App picks images by **display position**, with automatic fallback (left to right, first non-empty wins):

| Position | Fallback chain |
|----------|---------------|
| Detail header / horizontal list thumb (横图位) | `backdropPath` → `coverUrl` → `posterPath` |
| Poster wall (竖图位) | `posterPath` → `backdropPath` → `coverUrl` |
| Detail poster slot | `detailPoster` (falls back to 竖图位 chain if missing) |
| Detail stills carousel | `backdropPaths` (independent, no fallback) |
| Trailer cover | `trailers[].coverUrl` → `coverUrl` → `backdropPath` → `posterPath` |

Key takeaways:
- **`coverUrl` is the universal fallback** — filling only it covers both landscape and portrait positions.
- **Field aliases**: `posterPath` also accepts `posterUrl` / `poster_url`; `backdropPaths` also accepts `backdropImageUrls`.
- **`tmdb`/`douban`/`imdb` types skip this** — they use built-in detail pages; image decisions are platform-side.

## Detail Page — the `link` + `loadDetail` mechanism

This is the part everyone gets wrong. There is **no `detailFunctionName`**. The flow:

1. **`link` is only for your own `type: "url"` items.** Set `type: "url"` + `link: "<your-key>"` on the list item. `tmdb`/`douban`/`imdb` items do **not** carry `link` — the App opens their built-in detail page from the id, and `loadDetail` is never called for them.
2. Tapping a `type:"url"` item calls the **top-level** `loadDetail(link)` function — it is NOT a module, has no `params` object, and receives the `link` **string** directly.
3. The `link` string is yours to design — there is no required relation to `id`. Encode whatever you need to fetch the detail (commonly the id) and parse it back. Route by it; don't hardcode a single key.
4. `loadDetail` returns a `VideoItem` (or `VideoItem[]`) enriching the item: `backdropPaths`, `trailers`, `genreItems`, `peoples`, `relatedItems`, `videoUrl`, etc. Return `null` for an unknown link.

```javascript
async function loadDetail(link) {
  // link e.g. "detail:movie-1" — parse, fetch, return enriched VideoItem
  const key = String(link).split(":")[1];
  const data = await fetchDetail(key);           // your own lookup
  if (!data) return null;
  return {
    id: link, type: "url", title: data.title, link,
    backdropPaths: data.stills,                  // stills list
    relatedItems: data.recs,                     // recommendations
    genreItems: data.genres.map((g) => ({ id: String(g.id), title: g.name })),
  };
}
```

When the user taps a category or person on the detail page, the App reopens the owning **list module** with `params.genreId` / `params.peopleId` set to the **string value you put in `genreItems[].id` / `peoples[].id`** (compare with `String(...)`). Filter the list on it. This only works if those items carried an `id`.

### Forward 类型与 FWID 自动匹配

如果列表项代表一个稳定的 Forward 网盘资源身份，可以返回 `type: "forward"`，并让 `id` 和 `link` 使用同一个资源 ID。客户端识别到 Forward 类型后会自动把该 ID 归一为 `fw-<id>`，在详情页的资源模式里按需匹配对应网盘文件或文件夹。

```javascript
async function loadList(params) {
  return [
    {
      id: "550",
      type: "forward",
      title: "网盘资源匹配测试",
      mediaType: "movie",
      link: "550",
    },
  ];
}

async function loadDetail(link) {
  if (link === "550") {
    return {
      id: "550", type: "forward", title: "网盘资源匹配测试",
      mediaType: "movie", link: "550",
    };
  }
  return null;
}
```

`loadList` 和 `loadDetail` 应保持同一组 `id` / `link` / `type`，否则详情页无法稳定绑定同一个网盘资源。普通影视条目仍应继续使用 `tmdb`、`douban`、`imdb` 或 `url`；只有这个 ID 本身就是可匹配的 Forward 网盘资源身份时，才使用 `type: "forward"`。

## Search — top-level `search`, not a module

Do NOT add a `type:"search"` module. Declare a sibling `search` block on `WidgetMetadata`:

```javascript
search: {
  title: "搜索",
  functionName: "search",   // global async function search(params), returns VideoItem[]
  params: [
    { name: "keyword", title: "关键词", type: "input" },   // user query → params.keyword
    { name: "page", title: "页码", type: "page" },         // declare page here to get paginated search
  ],
}
```

The query arrives as `params.keyword`. To paginate search results you MUST declare a `page` param here — otherwise the App never sends `params.page` and your in-code paging is dead.

## Danmu — three fixed-id modules, `type: "danmu"`

Danmu is a **three-stage chain**. Each stage is its own module with a **fixed `id` the App matches on** (you can't rename the `id`; `functionName` is yours). All have `type: "danmu"` and `params: []` — inputs are auto-injected.

| stage | fixed `id` | functionName (yours) | gets (in `params`) | returns |
|------|-----------|---------------------|--------------------|---------|
| 1 search | `searchDanmu` | `searchDanmu` | `title, seriesName, season, type, tmdbId` | `{ animes: [{ animeId, animeTitle, type }] }` |
| 2 episodes | `getDetail` | `getDetailById` | `animeId` (the one you returned) `, seriesName, season, episode` | `[{ episodeId, episodeTitle }]` (a bare array) |
| 3 comments | `getComments` | `getCommentsById` | `commentId` (= the `episodeId` the user picked) | server-native `{ count, comments: [...] }` |

Plus the optional `getDanmuWithSegmentTime` module (also `type:"danmu"`, gets `segmentTime`) for time-segmented loading:

```javascript
{
  id: "getDanmuWithSegmentTime",  // 固定 id
  title: "获取指定时刻弹幕",
  functionName: "getDanmuWithSegmentTime",
  type: "danmu",
  params: [],
}
```

See `widgets/segmentDanmuExample.js` for a complete reference implementation. The `segmentTime` param is automatically injected based on playback progress.

**Data flow (this is the whole trick):** stage 1 returns `animes[].animeId` → user picks an anime → App calls stage 2 with that `animeId` → you return `episodes[].episodeId` → user picks an episode → App calls stage 3 with that `episodeId` **as `params.commentId`**. So whatever id you emit in one stage is the id the next stage receives.

Reference impl is `widgets/danmu.js` (dandanplay/Misaka, multi-source). Minimal dandanplay shape:

```javascript
const SERVER = "https://api.dandanplay.net";   // overridable via globalParams `server`
async function searchDanmu(params = {}) {
  const kw = params.seriesName || params.title;
  const res = await Widget.http.get(`${params.server || SERVER}/api/v2/search/anime?keyword=${encodeURIComponent(kw)}`);
  return { animes: (res.data.animes || []).map((a) => ({ animeId: a.bangumiId || a.animeId, animeTitle: a.animeTitle, type: a.type })) };
}
async function getDetailById(params = {}) {
  const res = await Widget.http.get(`${params.server || SERVER}/api/v2/bangumi/${params.animeId}`);
  const eps = (res.data.bangumi && res.data.bangumi.episodes) || [];
  return eps.map((e) => ({ episodeId: e.episodeId, episodeTitle: e.episodeTitle }));   // bare array
}
async function getCommentsById(params = {}) {
  const res = await Widget.http.get(`${params.server || SERVER}/api/v2/comment/${params.commentId}?withRelated=true&chConvert=1`);
  return res.data;   // { count, comments: [...] } — built-in parser handles dandanplay JSON/XML
}
```

**Comment format:** returning the server's native dandanplay `{ count, comments: [{ cid, p, m }] }` works out of the box (built-in JSON/XML + zlib support). To emit your own, follow one of the two accepted shapes (`{p,m,cid}` objects, or `[time,pos,color,"",text]` arrays).

**Known trap (Misaka/bangumi):** prefer `bangumiId` over `animeId` (shown above) — `animeId` picks the wrong season on multi-season shows. Match stage 2 with the original `seriesName`, not the App-overwritten `title`. (Project memory `danmu_misaka.md` / `danmu_concurrency.md`.)

## 播放资源模块 — `loadResource` (type: "stream")

当播放地址需要在**真正起播时**动态生成时（例如直播签名、短期 token、多 CDN 线路），不要把一次性 URL 固定写在 `loadDetail` 的 `videoUrl` 中。应在 `WidgetMetadata.modules` 中声明 `id: "loadResource"` 且 `type: "stream"` 的模块，客户端会在起播、切换线路或刷新资源时调用它。

```javascript
modules: [
  {
    id: "loadResource",        // id 必须固定为 loadResource
    title: "加载资源",
    functionName: "loadResource",
    type: "stream",
    cacheDuration: 0,
    params: []
  }
]

async function loadResource(params = {}) {
  // params 会自动携带 tmdbId / imdbId / id / type / season / episode / link / videoUrl 等上下文
  // 本示例为本站专用模块：先确认来源，再解析线路，不能把任意 id 当作本站 ID。
  const raw = params.link != null ? params.link : params.id;
  const ownedLink = parseOwnedLink(raw);
  if (!ownedLink) return [];
  const liveUrl = await getFreshPlaybackUrl(ownedLink);
  if (!liveUrl) return [];
  return [
    {
      name: "直播线路",
      description: "HTTP-FLV | 4K | HDR | 5.1",  // 可包含分辨率、编码、音频等信息
      url: liveUrl,
      customHeaders: {
        "User-Agent": "Mozilla/5.0 ...",
        Referer: "https://example.com/",
        "X-Forward-Skip-Redirect-Probe": "1"  // 跳过起播前重定向探测
      },
      playerType: "app"
    }
  ];
}
```

`loadResource` 返回 `VideoResource[]`：
- `name`: 线路名称，会显示在资源列表中。
- `description`: 可选，线路说明，可写分辨率、编码、音频、来源等信息。
- `url`: 必填，最终播放地址。
- `customHeaders` / `headers`: 可选，播放请求头。
- `playerType`: 可选，仅支持 `system` 或 `app`，不支持 `ijk`。

`User-Agent` 是否设置取决于具体模块和源站要求，应通过该模块的实际播放测试验证。上面的示例允许设置它，但并非所有模块都需要；不要把某个站点的经验推广成统一添加或统一禁止的规则。

### 来源隔离与真实匹配（避免跨模块乱出源）

`loadResource` 可能收到其他模块的影片上下文。收到调用、有非空 `link` / `id`、或 `type: "url"`，都不能证明条目属于本站。**返回了播放线路 ≠ 找到了这部影片 ≠ 已验证可以播放。**

先明确模块的职责，不能把下面两种实现混为一谈：

- **本站专用解析模块**：只解析本模块生成的条目，不承担其他模块影片的自动匹配。
- **跨模块匹配器**：有意接收外部影片信息，但必须有真实的检索、身份核对和资源解析流程。

#### 本站专用模块：先校验归属，再解析资源

- 为本模块的 `link` / `id` 使用明确的命名空间，如 `rou:<本站ID>`；前缀和 ID 格式都要校验。`rou:` 只是示例，各模块使用自己的约定，不能给外部裸 ID 自动补前缀。
- 如需兼容本站详情 URL，严格校验 HTTP(S) 协议、完整主机名白名单及详情路径。不能仅检查字符串包含本站域名或 `/v/`；外站查询参数中的本站 URL、`本站域名.evil.test` 等都不算本站链接。别名域名仅在模块明确支持时加入白名单。
- 裸数字（如 TMDB `550`）、IMDb / 豆瓣 ID、其他模块前缀、外站 URL、空值及格式错误的标识，均不能直接当作本站资源 ID。未实现跨模块匹配时，`loadResource` 返回 `[]`；`loadDetail` 遇到不支持的链接返回 `null`，不发起无关请求。
- 明确 `link` / `id` / 嵌套 item 的取值优先级，并复用同一套严格解析器。已提供但不合法的高优先级链接不能在校验失败后又靠其他字段“兜底通过”；也不能从 `title`、`description` 或任意 `videoUrl` 猜测本站身份。
- 上例中的 `parseOwnedLink` 是需自行实现的模块函数，不是框架 API：成功返回规范化的本站链接，失败返回 `null`。`getFreshPlaybackUrl` 同样需自行实现，只接收已通过来源校验的链接。

#### 跨模块匹配器：检索与核验不可省略

1. 根据外部影片信息搜索本站或使用可信的 ID 映射；不能把外部 `id` 直接塞入本站播放 URL 模板。
2. 核对候选身份：优先使用来源可核验的 TMDB / IMDb 等 ID；否则结合规范化片名、年份、电影 / 剧集类型及季集信息判断。不能只取第一个搜索结果；信息不足、歧义或不匹配时返回 `[]`。
3. 从已确认候选的详情 / 资源接口解析对应线路，检查响应确实对应目标且包含资源。HTTP 200、非空 URL 或固定返回两条线路，都不能单独证明匹配成功。剧集必须核对到所请求的季和集，不能用其他集或默认线路替代。

本站条目在来源明确、ID 与线路映射可靠时，可以直接构造稳定播放地址；已核验的缓存也可以复用。**零网络请求本身不是错误，未经归属或影片核验就对任意输入出源才是错误。** 对一次性签名、HTTP-FLV 等资源，不要为了“验证”而额外 GET 消耗播放链接，参见下一节。

#### 回归测试与验收

- **反例**：覆盖 `{ id: 550 }`、IMDb ID、其他模块前缀、外站 URL、伪造本站主机名、查询参数内嵌本站链接、空值 / 坏格式，以及无效高优先级 `link` 搭配合法 `id`。本站专用模块应返回 `[]`，且 `calls.length === 0`。
- **正例**：覆盖本模块前缀、受支持的本站详情 URL，以及列表 → 详情 → 分集 → 资源的身份传递；核对实际请求和最终 URL 中的本站 ID，保留同一条目刷新线路的能力。
- **若支持跨模块匹配**：mock 相似但错误的影片、同名不同年份、错误季集、空搜索结果及无资源响应，断言返回 `[]`；正确候选才返回对应线路。记录请求，确认检索和核验确实发生，或检查可信映射 / 缓存的依据。
- 验收分别说明“来源隔离通过”“影片匹配通过”“rex 实播通过”；只跑离线测试不能宣称已经实际播放成功。

### 跳过起播前重定向探测

`X-Forward-Skip-Redirect-Probe: "1"` 是给播放器的内部控制 header。它适用于 HTTP-FLV 直播、一次性签名 URL、长连接直播流等**不能被起播前 GET 探测消耗**的资源。客户端识别后会跳过重定向探测，并在真正播放请求前过滤掉这个 header，不会把它发送给 CDN。

不要给所有资源都加这个 header：普通 mp4、稳定直链、m3u8/HLS 通常应保持默认重定向探测；m3u8 的播放列表刷新由播放器处理，不需要用这个 header 做轮询或持续刷新。

## 字幕模块 — `loadSubtitle` (type: "subtitle") + `resolveSubtitleArchive`

在 `WidgetMetadata.modules` 中声明 `id: "loadSubtitle"` 且 `type: "subtitle"` 的模块来提供字幕。

```javascript
modules: [
  {
    id: "loadSubtitle",        // id 必须固定为 loadSubtitle
    title: "加载字幕",
    functionName: "loadSubtitle",
    type: "subtitle",
    params: []
  }
]

async function loadSubtitle(params) {
  // params 自动携带 tmdbId / imdbId / id / type / season / episode / link 等
  return [
    {
      id: "sub-1",
      title: "测试字幕",
      lang: "en",               // 语言代码
      count: 100,               // 字幕条数
      url: "https://example.com/sub.srt",  // 字幕文件 URL，支持 .zip 压缩包
    },
  ];
}
```

### 字幕压缩包选择

`loadSubtitle` 可以返回 `.zip` 字幕压缩包 URL。客户端下载后会解压；如果脚本定义了顶层函数 `resolveSubtitleArchive(params)`，客户端会在使用字幕前把解压后的文件列表传给它，由脚本返回真正要使用的文件相对路径。这个函数不需要写进 `WidgetMetadata.modules`。

```javascript
async function resolveSubtitleArchive(params) {
  const subtitleFiles = JSON.parse(params.subtitleFiles || "[]");
  // 优先选择简体中文字幕
  const best = subtitleFiles.find(file => file.name.includes("简体")) || subtitleFiles[0];
  return best ? best.path : null;
}
```

新增参数：
- `archiveName`: 压缩包文件名。
- `archiveUrl`: 压缩包下载 URL。
- `subtitleId` / `subtitleName` / `subtitleLanguage`: 当前字幕候选信息。
- `files`: JSON 字符串，所有解压后的普通文件。
- `subtitleFiles`: JSON 字符串，仅包含客户端支持的字幕文件。

每个元素包含：
- `path`: 解压目录内的真实相对路径，例如 `Season 1/E02.zh.ass`。返回时应使用这个值。
- `name`: 文件名。
- `extension`: 小写扩展名。
- `size`: 文件大小。

返回值可以是相对路径字符串、字符串数组、`{ path: "..." }`，或 `{ files: ["..."] }`。如果函数不存在、返回空、或返回的路径不在解压目录内，客户端会回退到默认自动选择逻辑。

## Runtime APIs

```javascript
const res = await Widget.http.get(url, { headers: {...}, params: {...}, allow_redirects: false });
const res = await Widget.http.post(url, body, { headers: {...} });
const data = res.data;                       // ← http.* wraps the body in `.data`

// TMDB convenience: auto key/host. `api` is a path WITHOUT a leading slash ("movie/now_playing", `trending/all/${w}`).
const res = await Widget.tmdb.get(api, { params });
const list = res.results;                    // ⚠️ tmdb.get returns the TMDB body DIRECTLY — `res.results`, NOT `res.data.results`

const $ = Widget.html.load(htmlContent);     // cheerio handle for scraping

// 也可用 Widget.dom 的两步式 DOM API（与 Widget.html.load 等价但风格不同）：
// const docId = Widget.dom.parse(response.data);
// const elements = Widget.dom.select(docId, "selector");

// 模块内键值存储（同一脚本的多个模块共享，不与其他脚本共享）
Widget.storage.get(key);
Widget.storage.set(key, value);
Widget.storage.remove(key);   // 删除指定键

// 显式共享缓存（多个官方模块或多个脚本可复用同一份数据）
// 必须带 namespace，避免互相覆盖
const SHARED_CACHE_NS = "forward.example.catalog";
const cached = Widget.sharedCache.get(SHARED_CACHE_NS, "featured");
if (cached) { return cached; }
const items = await loadFeaturedItems();
Widget.sharedCache.set(SHARED_CACHE_NS, "featured", items);
// Widget.sharedCache.remove(namespace, key)  // 删除指定项
// 共享缓存不会自动过期；需要失效时可写入带版本号的 key
// App 设置里的「模块缓存」清理会一并清除共享缓存
// 兼容旧版客户端：调用前先判断 Widget.sharedCache 是否存在
```

Do **not** assume `fetch`, `URLSearchParams`, or Node APIs exist — use `Widget.http` and pass query via the `params` option.

## Handler Pattern

```javascript
async function loadList(params = {}) {
  try {
    const page = Number(params.page || 1);
    const res = await Widget.tmdb.get("movie/popular", { params: { page, language: params.language || "zh-CN" } });
    if (!res || !res.results) throw new Error("空响应");
    return res.results.map((m) => ({
      id: m.id, type: "tmdb", mediaType: "movie",   // numeric id + mediaType (see VideoItem notes)
      title: m.title, posterPath: m.poster_path, rating: m.vote_average,
    }));
  } catch (error) {
    console.error("[loadList] 失败:", error.message || error);
    throw error;          // surface to App; log for the in-app module tester
  }
}
```

## Backtesting Locally (本地回测)

There is no test runner / `package.json`. The App runs modules inside a JS bridge that injects the `Widget` global; locally you reproduce that with a Node script that **mocks `Widget`, `eval`s the module file, then calls handlers directly**. This is the established pattern — see `test-new-flow.js`, `test-danmu-multi-source.js`, `widgets/test-danmu.js`.

Two mock styles:
- **Live** — proxy `Widget.http` to real `fetch` (returns `{ data, status, headers }`). Verifies the real endpoint end-to-end. Pattern: `test-new-flow.js`.
- **Offline / assertion** — return hardcoded responses keyed by URL, use `assert/strict`, and track the `calls[]` array / `maxInFlight` to assert request shape, ordering, or concurrency. No network, deterministic, CI-safe. Pattern: `test-danmu-multi-source.js`.

```javascript
// test-mywidget.js  — run with:  node test-mywidget.js
const fs = require("fs");
const assert = require("assert/strict");

const calls = [];
global.Widget = {
  http: {                                          // http.* WRAPS the body in `.data`
    get: async (url) => {
      calls.push(url);
      if (url.includes("/search/anime")) return { data: { animes: [{ animeId: 42, animeTitle: "X", type: "tv" }] } };
      if (url.includes("/bangumi/"))     return { data: { bangumi: { episodes: [{ episodeId: 4201, episodeTitle: "第1集" }] } } };
      if (url.includes("/comment/"))     return { data: { count: 1, comments: [{ cid: 1, p: "1.0,1,16777215", m: "hi" }] } };
      // … live: return { data: await (await fetch(url)).json() };
      throw new Error("unmocked url: " + url);
    },
    post: async (url) => { calls.push(url); return { data: {} }; },
  },
  tmdb: {                                          // tmdb.get returns the TMDB body DIRECTLY (no `.data`)
    get: async (api) => {
      calls.push("tmdb:" + api);
      if (api.includes("movie/popular")) return { results: [{ id: 550, title: "Fight Club", poster_path: "/x.jpg" }] };
      throw new Error("unmocked tmdb: " + api);
    },
  },
  storage: { _m: {}, get(k){return this._m[k];}, set(k,v){this._m[k]=v;} },
  html: { load: (h) => { /* stub, or require('cheerio').load(h) for live scraping */ } },
};
global.WidgetMetadata = {};   // placeholder; eval needs the global to exist

eval(fs.readFileSync("./widgets/mywidget.js", "utf8"));   // loads loadList/loadDetail/searchDanmu/... into scope

(async () => {
  const list = await loadList({ page: 1, language: "zh-CN" });
  assert.equal(list[0].id, 550);                   // numeric id (NOT "movie.550" here)
  assert.equal(list[0].type, "tmdb");
  assert.equal(list[0].mediaType, "movie");

  const detail = await loadDetail("detail:movie-1");        // loadDetail takes the link STRING
  assert.ok(Array.isArray(detail.backdropPaths));          // stills under the real field name
  assert.equal(detail.stills, undefined);                  // NOT "stills"

  const { animes } = await searchDanmu({ seriesName: "X", season: 1, type: "tv" });
  const eps = await getDetailById({ animeId: animes[0].animeId });          // stage2: array
  const cmt = await getCommentsById({ commentId: eps[0].episodeId });       // stage3: episodeId→commentId
  assert.ok(cmt.comments.length > 0);

  console.log("✅ ok", { calls });
})().catch((e) => { console.error("❌", e); process.exit(1); });
```

Put the test script at the **repo root** (where `node_modules` resolves, so a live test's `require('cheerio')` works); offline tests need no deps. Run with `node test-mywidget.js`.

Checklist before saying a module works: list returns `VideoItem[]` with correct field names; `loadDetail(link)` enriches via `backdropPaths`/`relatedItems`; the danmu chain `searchDanmu → getDetailById → getCommentsById` threads its ids correctly and returns comments; `search` returns results. Assert these, don't eyeball.

### Tests that actually catch bugs

A test that only checks the happy-path return value passes even when the module is broken in a way that happens not to crash. Make the catching deliberate:

- **Assert the request you SENT, not just the value you got back.** For id-threading bugs (the danmu chain, detail routing), record `calls[]` in the mock and assert the upstream id appears in the next stage's URL — e.g. `assert.ok(calls.some((u) => u.includes("/comment/" + episodeId)))`. A return-only assert misses a wrong-id request that still returns *something*.
- **Pair positive + negative asserts for every renamed-field trap.** For each row in Common Mistakes, assert the real name is present AND the wrong name is absent: `assert.ok(Array.isArray(d.backdropPaths)); assert.equal(d.stills, undefined);`. Also assert raw API keys don't leak (`assert.equal(item.poster_path, undefined)`).
- **Make mocks return *plausible-wrong* data, not `undefined`.** If a mock returns `undefined` the module throws and the test goes red by accident — you've tested nothing. Return a well-formed-but-incorrect body so it's your *assertion* that fails, proving the assertion has teeth.
- **Self-check by mutation: flip one thing, confirm red.** Before trusting a test, temporarily break one field name or one threaded id in the module and rerun — if the test still passes, the test is too weak. Revert once confirmed.
- Parameterize the target (`fs.readFileSync(process.argv[2] || "./widgets/x.js")`) so you can point the same test at a mutated copy.

## Common Mistakes

| Mistake | Fix |
|---------|-----|
| Inventing a `type:"search"` module | Use the top-level `search` block |
| Danmu as 1–2 modules / renamed ids / object functionName | Three modules, fixed ids `searchDanmu`→`getDetail`→`getComments`, each `type:"danmu"`; thread `animeId`→`episodeId`(→`commentId`) |
| `res.data.results` on a `Widget.tmdb.get` call | `tmdb.get` returns the body directly → `res.results`. Only `Widget.http.*` wraps in `.data` |
| Leading slash in tmdb api path | `Widget.tmdb.get("movie/popular", ...)` — no leading slash |
| `stills`/`recommendations`/`detailFunctionName` | Real names: `backdropPaths`, `relatedItems`; detail via `link` + top-level `loadDetail(link)` |
| `loadDetail(params)` | It takes the `link` **string**, not a params object |
| Putting `link` on a tmdb/douban/imdb item | `link`+`loadDetail` is only for your own `type:"url"` items; id-based items use the built-in detail page |
| Composing `"movie.123"` everywhere | Normal: numeric `id` + `mediaType`. Only mixed lists need `"tv.123"`/`"movie.234"` |
| `genreItems`/`peoples` without `id` | Detail page can't open their lists — always include `id`; `params.genreId` equals that id (string compare) |
| Using `fetch`/`URLSearchParams` | Use `Widget.http` with the `params` option |
| New `var WidgetMetadata` mid-file | Single bare `WidgetMetadata = {...}` assignment, first statement |
| Not using `Widget.storage.remove` | `Widget.storage.remove(key)` to delete specific keys |
| Not checking `Widget.sharedCache` exists | Guard with `if (Widget.sharedCache && typeof Widget.sharedCache.get === "function")` for old client compat |
| Return plain array when danmu expects `{animes:[]}` stage 1 | stage 1 (`searchDanmu`) must return `{ animes: [...] }`, stage 2 (`getDetail`) returns bare array |
| Treating any non-empty `link` / `id` as a matched resource | Site-only modules validate their namespace / detail URL and reject unrelated inputs; cross-module matchers must search or use trusted mappings, then verify the target before resolving resources |

## Encrypt（模块加密）

加密是可选的，App 会自动解密；未加密的模块也能正常工作。

### 在线加密工具

访问 [Encryption Tool](https://forward.vvebo.vip/encrypt/) 在浏览器中加密。

### API 加密

```bash
curl -X POST https://widgetencrypt.inchmade.ai --data-binary @widgets/tmdb.js -o widgets/tmdb.js
```

### 本地命令

本仓库内置了 `/fw-encrypt` 命令，直接在 Claude Code 中使用：

```
/fw-encrypt widgets/tmdb.js
/fw-encrypt widgets/tmdb.js widgets/bangumi.js   # 批量加密
```

加密后的文件以 `FWENC1` 开头，App 导入时自动解密。

## 模块制作流程（从零到一）

### 第 1 步：网站评估

在写任何代码之前，先判断网站可行性：

```bash
# 测试网站是否可访问
curl -sI <url> | head -5

# 查看 HTML 结构（判断 SSR / SPA / CF）
curl -s <url> | head -50
```

快速判断：
- Cloudflare 返回 403 → ❌ 放弃
- HTML 是 `<div id="app"></div>` 空壳 → ❌ 放弃（React SPA）
- HTML 无 `__NEXT_DATA__` 但页面是 JS 渲染 → ❌ CSR，放弃
- HTML 含列表数据 / `__NEXT_DATA__` / 有独立 JSON API → ✅ 可做

### 第 2 步：确定模块功能

决定要做什么模块：
- **列表模块**（必须）：`modules[]` 中定义一个，实现 `loadList`
- **详情页**（可选）：实现顶层 `loadDetail(link)` 函数
- **搜索**（可选）：`WidgetMetadata.search` 块 + `search` 函数
- **多分类**（可选）：多个模块共用同一个 `loadList`，通过不同 `constant` 参数区分
- **播放资源**（可选）：`loadResource` 模块，`type: "stream"`
- **字幕**（可选）：`loadSubtitle` 模块，`type: "subtitle"`

### 第 3 步：创建文件

```bash
# 方法一：从现有模块复制（推荐）
cp widgets/123av.js widgets/mynew.js

# 方法二：手动创建空白文件
touch widgets/mynew.js
```

**文件必须放在 `widgets/` 目录下**，以 `.js` 结尾。

> 官方仓库提供了 `scaffold/create-widget.js` 脚手架，但在我们本地项目中没有。
> 如果想用脚手架，可以去官方仓库拉取。

### 第 4 步：编辑 WidgetMetadata

复制后**修改** `WidgetMetadata` 的字段：

```javascript
WidgetMetadata = {                          // ← 必须是文件第一个非注释语句
  id: "mysite.mywidget",                    // 全局唯一，反向域名风格
  title: "我的模块",
  version: "1.0.0",
  requiredVersion: "0.0.1",
  description: "...",
  author: "Me",
  site: "https://example.com",
  detailCacheDuration: 60,                  // 详情缓存秒数
  modules: [ /* ... */ ],
  search: { /* 可选 */ },
};
```

### 第 5 步：实现处理函数

从最简单的列表模块开始，逐步增加：

1. **先写 `loadList`** — 能拿到列表数据、正确返回 `VideoItem[]`
2. **测试列表能否正常显示** — 在 rex 模块测试工具中验证
3. **写 `loadDetail`** — 补充详情页数据
4. **写 `search`** — 如果需要搜索功能
5. **写 `loadResource`** — 如果需要动态播放地址

每个函数都要用 try-catch 包裹，错误信息输出到 console。

```javascript
async function loadList(params = {}) {
  try {
    const page = Number(params.page || 1);
    const res = await Widget.http.get(url);
    // ... 解析数据
    return items;
  } catch (error) {
    console.error("[loadList] 失败:", error.message || error);
    throw error;
  }
}
```

### 第 6 步：本地测试

在项目根目录创建测试脚本 `test-mywidget.js`，mock `Widget` 全局对象：

```javascript
const fs = require("fs");
const assert = require("assert/strict");

global.Widget = {
  http: {
    get: async (url, opts) => {
      return { data: await (await fetch(url)).json() };
    },
  },
  html: { load: (h) => require("cheerio").load(h) },
  storage: { _m:{}, get(k){return this._m[k];}, set(k,v){this._m[k]=v;} },
  sharedCache: {                             // 如果模块用了 sharedCache
    _m: {},
    get(ns, k) { return this._m[ns+":"+k]; },
    set(ns, k, v) { this._m[ns+":"+k] = v; },
  },
};
global.WidgetMetadata = {};

eval(fs.readFileSync("./widgets/mywidget.js", "utf8"));

(async () => {
  const list = await loadList({ page: 1 });
  assert.ok(Array.isArray(list), "loadList 应返回数组");
  if (list.length > 0) {
    assert.ok(list[0].title, "每项应有 title");
    assert.ok(list[0].id, "每项应有 id");
    assert.ok(list[0].type, "每项应有 type");
  }

  if (typeof loadDetail === "function" && list[0] && list[0].link) {
    const detail = await loadDetail(list[0].link);
    assert.ok(detail, "loadDetail 应返回数据");
  }

  console.log("✅ 测试通过");
})().catch((e) => { console.error("❌", e); process.exit(1); });
```

```bash
node test-mywidget.js
```

### 第 7 步：rex 内测试（实际软件）

实际调用软件前，先通过当前可用的应用列表或本机应用信息确认 rex 的显示名、bundle ID 或安装路径，再使用已确认的标识打开 / 连接应用。不要继续按旧名称 `Forward` 查找或启动，也不要猜测 rex 的 bundle ID、安装路径或 URL scheme。

将模块文件导入 rex，使用内置模块测试工具：

1. 检查列表是否正常显示
2. 检查翻页是否正常
3. 点开详情页检查数据是否完整
4. 测试搜索功能
5. 测试播放功能

如果无法定位 rex、缺少可用的原生应用自动化能力，或无法完成实际操作，应明确标注“rex 内测试 / 实播未验证”；不能用浏览器测试、HTTP 请求成功或离线 mock 通过替代实际软件测试。

### 第 8 步：发布

如果是在官方仓库中，运行以下命令生成索引：

```bash
node generate-widget-index.js
```

这会更新 `forward-widgets.fwd`，把新模块加入官方索引。

如果是我们自己项目中的模块，直接提交到 GitHub 即可：

```bash
git add widgets/mynew.js
git commit -m "add mynew widget"
git push
```

---

## 模块校验清单（发布前检查）

写完之后，逐项检查：

### 基础结构
- [ ] `WidgetMetadata` 是文件第一个非注释语句（没有 `var`）
- [ ] `id` 全局唯一（反向域名风格）
- [ ] `version` + `requiredVersion` 已设置
- [ ] `modules[]` 每个模块有 `id`, `title`, `functionName`

### 数据模型
- [ ] `loadList` 返回 `VideoItem[]`，字段名完全正确
- [ ] `type` 值正确（`url` / `tmdb` / `forward` / `douban` / `imdb`）
- [ ] `mediaType` 存在（`movie` / `tv`）
- [ ] `id` 类型正确（tmdb 用数字，url/forward 用字符串）
- [ ] 图片字段至少填了 `coverUrl`（兜底）
- [ ] 横图位（详情页顶部）填了 `backdropPath`
- [ ] 竖图位（海报）填了 `posterPath`
- [ ] `detailPoster` 在详情页海报与列表海报不同时设置
- [ ] `link` 只在 `type:"url"` 或 `type:"forward"` 时设置
- [ ] `genreItems` 和 `peoples` 有 `id`（否则详情页点不开）

### Forward 类型
- [ ] `loadList` 和 `loadDetail` 的 `type` / `id` / `link` 一致
- [ ] 网盘文件名包含 `fw-<id>` 模式

### 详情页
- [ ] `loadDetail(link)` 是顶层函数，接收 link 字符串，不是 params 对象
- [ ] `loadDetail` 和 `loadList` 用同一套 VideoItem 模型
- [ ] 返回 `null` 处理未知 link

### 搜索
- [ ] 使用顶层 `WidgetMetadata.search` 块，不是 `type:"search"` 模块
- [ ] `search` 块中声明了 `page` 参数（才能翻页）
- [ ] 搜索函数名为 `functionName` 指定的值

### 弹幕
- [ ] 三个固定 id：`searchDanmu` / `getDetail` / `getComments`
- [ ] 每个都是 `type:"danmu"`
- [ ] stage 1 返回 `{ animes: [...] }`（不是裸数组）
- [ ] stage 2 返回裸数组
- [ ] stage 3 返回 `{ count, comments: [...] }`

### 播放
- [ ] `playerType` 如有设置，仅使用 `system` 或 `app`，不使用 `ijk`
- [ ] 是否设置 `User-Agent` 已根据具体模块和源站要求确定，并经过实际播放测试
- [ ] `loadResource` 的 `id` 固定为 `loadResource`
- [ ] 已区分本站专用解析与跨模块匹配；没有把任意 `link` / `id` 直接当本站 ID 拼线路
- [ ] 本站专用模块严格校验前缀 / 主机名 / 详情路径，外部及无效输入返回 `[]` 且不发请求
- [ ] 若支持跨模块匹配，已核验候选影片及季集；无结果、歧义或不匹配返回 `[]`
- [ ] 来源隔离正反例已测试；影片匹配与 rex 实播的验证状态分别记录

### 代码质量
- [ ] 每个 handler 有 try-catch
- [ ] 错误信息有模块名前缀（如 `[mywidget]`）
- [ ] 没有使用 `fetch` / `URLSearchParams`（用 `Widget.http`）
- [ ] `Widget.tmdb.get` 没有 `.data`（返回 results 直接）
- [ ] `Widget.http.get` 有 `.data`（包裹在 data 里）
- [ ] 兼容旧版客户端时检查 `Widget.sharedCache` 是否存在

### 测试
- [ ] 本地测试脚本通过
- [ ] 实际软件测试已确认目标为 rex，使用已核实的应用标识而非旧名称 Forward
- [ ] rex 内列表显示正常
- [ ] 翻页正常
- [ ] 详情页数据完整
- [ ] 搜索有结果
- [ ] 视频能播放
