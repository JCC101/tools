# 五平台影视榜单 · Rex 独立首页配置包（@rexnow/charts-universal）

本目录与 `Rex/cinema/` 完全独立，基于上游 `@rexnow/charts-universal@0.2.2`（MIT，作者 `baranwang`，源包地址：`https://unpkg.com/@rexnow/charts-universal`）的加密模块脚本 `rex-scripts/baranwang.charts.universal.js` 整理存档：

- **原包逐字节留档**：完整保留用户提供的 3 栏分类原包 `charts-universal-original-category.rex`（未作重打包或修改）。
- **11 栏独立版（一榜一栏）**：将原包 3 个分类栏目中嵌套的 11 个榜单拆分为 11 个独立的首页可见栏目，平台名与榜单类型直接写入首页栏目标题，保留原包的卡片样式（`posterWall`、`gridSize: [-1, 3]`、`count: 30`）、内置离线脚本与图标，并使用完全独立的 UUID（可与原包及 `私人影院` 共存）。

## 1. 目录结构

```text
Rex/charts-universal/
├── README.md
├── build.py                                           # 从原包确定性生成 11 栏独立版并执行结构/ID 校验
└── dist/
    ├── charts-universal-original-category.rex         # 原包留档（五平台影视榜单 · 分类版，3 栏 11 项）
    └── charts-universal-11rows.rex                    # 五平台影视榜单 · 11栏独立版（一榜一栏）
```

## 2. 导入到 Rex（GitHub Raw 直链）

在 Rex 的「首页配置」中选择导入以下链接（两份包均配置了 `isIndependent: true`，导入时不会覆盖现有的 `私人影院` 首页配置）：

- **11 栏独立版（推荐 · 一榜一栏，保留原包样式与离线内嵌脚本）**：
  `https://raw.githubusercontent.com/JCC101/tools/main/Rex/charts-universal/dist/charts-universal-11rows.rex`
- **原包留档（3 栏分类版，逐字节原样保留）**：
  `https://raw.githubusercontent.com/JCC101/tools/main/Rex/charts-universal/dist/charts-universal-original-category.rex`

> 注：本目录中两份 `.rex` 的 `widgetURL` 均为 `file:///baranwang.charts.universal.js`（离线内嵌 `REXENC v2` 加密脚本），均保留原包的 `posterWall`、`gridSize: [-1, 3]`、`count: 30`；已通过本地打包与结构校验，Rex 客户端实机渲染效果待导入实测确认。

## 3. 11 栏独立版栏目一览

| 序号 | 首页栏目标题 | `functionId` | `params` | 副标题（原包 `subtitle`） |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 腾讯视频 · 电影热播榜 | `tencent` | `channel=movie`, `chart=hot_rank:HotPlay` | 热播榜 |
| 2 | 爱奇艺 · 电影热播榜 | `iqiyi` | `channel=movie`, `chart=0` | 热播榜 |
| 3 | 优酷视频 · 电影热度榜 | `youku` | `channel=movie`, `chart=6905` | 热度榜 |
| 4 | 芒果 TV · 电影热播榜 | `mgtv` | `channel=movie`, `chart=pianku:c2:a1:a1:a1` | 热播榜 |
| 5 | 哔哩哔哩 · 电影热播榜 | `bilibili` | `channel=movie`, `chart=rank:3` | 热播榜（3日） |
| 6 | 腾讯视频 · 电视剧热播榜 | `tencent` | `channel=tv`, `chart=hot_rank:HotPlay` | 热播榜 |
| 7 | 爱奇艺 · 电视剧热播榜 | `iqiyi` | `channel=tv`, `chart=0` | 热播榜 |
| 8 | 优酷视频 · 电视剧热度榜 | `youku` | `channel=tv`, `chart=6906` | 热度榜 |
| 9 | 芒果 TV · 电视剧热播榜 | `mgtv` | `channel=tv`, `chart=pianku:c2:a1:a1:a1` | 热播榜 |
| 10 | 哔哩哔哩 · 电视剧热播榜 | `bilibili` | `channel=tv`, `chart=rank:3` | 热播榜（3日） |
| 11 | 哔哩哔哩 · 番剧热播榜 | `bilibili` | `channel=bangumi`, `chart=rank:3` | 热播榜（3日） |

## 4. 本地重建与校验

修改后可使用 Python 3（仅依赖标准库，建议加 `-BO` 避免生成 `__pycache__`）重跑构建与校验：

```bash
python3 -BO Rex/charts-universal/build.py
# 仅校验现有产物不重新写入：
python3 -BO Rex/charts-universal/build.py --check
```
