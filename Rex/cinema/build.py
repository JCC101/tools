#!/usr/bin/env python3
"""Build dual-platform (iOS & tvOS) Rex Home Packages for 私人影院."""

import base64
import json
import math
import os
import re
import struct
import tempfile
import zipfile
import zlib
from pathlib import Path

VERSION = "1.1.3"
AUTHOR = "JCC101"
RAW_DIST_BASE = "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist"
BASE_DIR = Path(__file__).resolve().parent
SRC_DIR = BASE_DIR / "src"
HTML_DIR = SRC_DIR / "html"
DIST_DIR = BASE_DIR / "dist"


def _png_chunk(tag: bytes, data: bytes) -> bytes:
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def _point_to_segment_dist(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    c1 = vx * wx + vy * wy
    if c1 <= 0.0:
        return math.hypot(px - ax, py - ay)
    c2 = vx * vx + vy * vy
    if c2 <= c1:
        return math.hypot(px - bx, py - by)
    t = c1 / c2
    proj_x = ax + t * vx
    proj_y = ay + t * vy
    return math.hypot(px - proj_x, py - proj_y)


def _triangle_sdf(px: float, py: float, verts: list[tuple[float, float]]) -> float:
    """Negative inside triangle, positive outside."""
    (x0, y0), (x1, y1), (x2, y2) = verts
    edges = [((x0, y0), (x1, y1)), ((x1, y1), (x2, y2)), ((x2, y2), (x0, y0))]
    min_d = min(_point_to_segment_dist(px, py, a[0], a[1], b[0], b[1]) for a, b in edges)

    def sign(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])

    d1 = sign((px, py), (x0, y0), (x1, y1))
    d2 = sign((px, py), (x1, y1), (x2, y2))
    d3 = sign((px, py), (x2, y2), (x0, y0))
    has_neg = (d1 < 0) or (d2 < 0) or (d3 < 0)
    has_pos = (d1 > 0) or (d2 > 0) or (d3 > 0)
    inside = not (has_neg and has_pos)
    return -min_d if inside else min_d


def generate_dark_cinema_icon_png(size: int = 256) -> bytes:
    """Render an original 256x256 dark-cinema minimalist PNG icon."""
    cx = cy = (size - 1) / 2.0
    outer_r = size * 0.345
    ring_half = size * 0.017
    inner_glow_r = size * 0.25

    # Slightly shifted right for visual optical centering of a play triangle
    tri_verts = [
        (cx - size * 0.085, cy - size * 0.135),
        (cx - size * 0.085, cy + size * 0.135),
        (cx + size * 0.145, cy),
    ]

    rows = bytearray()
    for y in range(size):
        rows.append(0)  # PNG filter type 0 (None)
        dy = y - cy
        for x in range(size):
            dx = x - cx
            dist = math.hypot(dx, dy)
            norm_d = min(1.0, dist / (size * 0.72))

            # Deep graphite radial gradient background (#171C26 -> #0B0E14)
            r = 23.0 * (1.0 - norm_d) + 11.0 * norm_d
            g = 28.0 * (1.0 - norm_d) + 14.0 * norm_d
            b = 38.0 * (1.0 - norm_d) + 20.0 * norm_d

            # Subtle inner cinema spotlight
            if dist < inner_glow_r:
                glow = (1.0 - dist / inner_glow_r) ** 2 * 0.18
                r += (125.0 - r) * glow
                g += (211.0 - g) * glow
                b += (252.0 - b) * glow

            # Cool-silver aperture ring
            ring_dist = abs(dist - outer_r) - ring_half
            if ring_dist < 1.2:
                alpha = max(0.0, min(1.0, 1.0 - (ring_dist + 0.5) / 1.7)) * 0.86
                r = r * (1.0 - alpha) + 216.0 * alpha
                g = g * (1.0 - alpha) + 226.0 * alpha
                b = b * (1.0 - alpha) + 240.0 * alpha

            # Outer hairline halo
            halo_dist = abs(dist - (outer_r + size * 0.045)) - 0.6
            if halo_dist < 1.0:
                alpha = max(0.0, min(1.0, 1.0 - (halo_dist + 0.5) / 1.5)) * 0.22
                r = r * (1.0 - alpha) + 148.0 * alpha
                g = g * (1.0 - alpha) + 163.0 * alpha
                b = b * (1.0 - alpha) + 184.0 * alpha

            # Minimalist cinema play triangle with soft corner feel
            td = _triangle_sdf(x, y, tri_verts)
            if td < 1.2:
                alpha = max(0.0, min(1.0, 0.5 - td / 1.8)) * 0.96
                r = r * (1.0 - alpha) + 248.0 * alpha
                g = g * (1.0 - alpha) + 250.0 * alpha
                b = b * (1.0 - alpha) + 252.0 * alpha

            rows.extend((int(round(max(0, min(255, r)))),
                         int(round(max(0, min(255, g)))),
                         int(round(max(0, min(255, b)))),
                         255))

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(rows), level=9)
    return b"\x89PNG\r\n\x1a\n" + _png_chunk(b"IHDR", ihdr) + _png_chunk(b"IDAT", idat) + _png_chunk(b"IEND", b"")


def build_widget_metadata(platform: str) -> dict:
    is_tvos = platform == "tvos"
    widget_id = "jcc.private.cinema.tv" if is_tvos else "jcc.private.cinema"
    title = "私人影院 (tvOS)" if is_tvos else "私人影院 (iOS)"
    description = (
        f"作者：{AUTHOR}｜v{VERSION} "
        + ("Apple TV 原生巨幕版" if is_tvos else "iOS 暗夜极简版")
        + "：Emby 最近入库 + 9大精品分类（含纪录片）+ 全局防403豆瓣高命中引擎 + 双源全集判定"
    )

    banner_options = [
        {"title": "海外电影 · 近期热门（默认推荐）", "value": "overseasMovieLatest"},
        {"title": "Emby 最近入库（未填Emby则显示全网追更）", "value": "recentUpdatesLatest"},
        {"title": "海外剧集 · 近期热门", "value": "overseasDramaLatest"},
        {"title": "国产剧 · 近期热门", "value": "cnDramaLatest"},
        {"title": "国产电影 · 近期热门", "value": "cnMovieLatest"},
        {"title": "海外动漫 · 近期热门", "value": "overseasAnimeLatest"},
        {"title": "国产动漫 · 近期热门", "value": "cnAnimeLatest"},
        {"title": "纪录片 · 高分精选", "value": "documentaryLatest"},
        {"title": "国产综艺 · 近期热门", "value": "cnVarietyLatest"},
        {"title": "儿童动画 · 近期热门", "value": "kidsAnimationLatest"},
    ]

    def std_sort_param(is_movie: bool) -> dict:
        latest_label = "最新上映日倒序" if is_movie else "最新更新日倒序"
        return {
            "name": "sort_mode",
            "title": "排序方式",
            "type": "enumeration",
            "value": "hot_recent",
            "enumOptions": [
                {"title": "近3月热门+最新综合（推荐）", "value": "hot_recent"},
                {"title": latest_label, "value": "latest_update"},
            ],
        }

    return {
        "id": widget_id,
        "title": title,
        "description": description,
        "author": AUTHOR,
        "site": "https://www.themoviedb.org",
        "icon": f"{RAW_DIST_BASE}/icon.png",
        "version": VERSION,
        "requiredVersion": "0.0.1",
        "globalParams": [
            {
                "name": "emby_url",
                "title": "Emby 服务器地址",
                "description": "可选，填写如 https://emby.example.com 或 http://192.168.1.10:8096（公网域名/公网IP默认HTTPS，局域网私网IP/.local/.lan默认HTTP；不填则第1排自动回退全网追更）",
                "type": "input",
                "value": "",
            },
            {
                "name": "emby_api_key",
                "title": "Emby API Key（优先）",
                "description": "可选，在 Emby 后台 API 密钥中生成；与下方账号密码二选一填写即可（兼容 Jellyfin）",
                "type": "input",
                "value": "",
            },
            {
                "name": "emby_username",
                "title": "Emby 用户名",
                "description": "无 API Key 时用于账号密码登录；若同时填了 API Key（包括搭配 Emby 用户 ID），将严格校验并仅读取该用户名对应的库视图",
                "type": "input",
                "value": "",
            },
            {
                "name": "emby_password",
                "title": "Emby 密码",
                "description": "仅在未使用 API Key 时填写；脚本仅在本地缓存登录后的 Token，不保存明文密码",
                "type": "input",
                "value": "",
            },
            {
                "name": "emby_user_id",
                "title": "Emby 用户 ID（可选）",
                "description": "可选，仅在使用无法列出用户的静态 API Key 时填写（未填用户名时可跳过 /Users 列表直接读取该 ID）",
                "type": "input",
                "value": "",
            },
        ],
        "modules": [
            {
                "id": "homeBanner",
                "title": "首页轮播 · 自选分类",
                "description": "自由选择 10 大片单栏目中的任意一个作为首页顶部轮播图",
                "requiresWebView": False,
                "functionName": "homeBanner",
                "params": [
                    {
                        "name": "category",
                        "title": "轮播分类",
                        "type": "enumeration",
                        "value": "overseasMovieLatest",
                        "enumOptions": banner_options,
                    },
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "scope",
                        "title": "内容范围（最近入库/纪录片用）",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "全部", "value": "all"},
                            {"title": "仅剧集 / 动漫", "value": "tv"},
                            {"title": "仅电影", "value": "movie"},
                        ],
                    },
                    {
                        "name": "enrich_douban",
                        "title": "豆瓣评分增强（Emby 最近入库用）",
                        "type": "enumeration",
                        "value": "on",
                        "enumOptions": [
                            {"title": "开启（匹配豆瓣评分与双源全集）", "value": "on"},
                            {"title": "关闭（仅 TMDB/Emby 元数据，极速）", "value": "off"},
                        ],
                    },
                    {
                        "name": "allow_title_search",
                        "title": "允许片名匹配 TMDB（Emby 最近入库用）",
                        "type": "enumeration",
                        "value": "on",
                        "enumOptions": [
                            {"title": "开启（本地缺 TMDB/IMDb ID 时按片名+年份查找）", "value": "on"},
                            {"title": "关闭（仅使用已有 TMDB/IMDb ID，不外发本地自定义片名）", "value": "off"},
                        ],
                    },
                ],
            },
            {
                "id": "recentUpdatesLatest",
                "title": "Emby 最近入库",
                "description": "读取本地 Emby/Jellyfin 媒体库最新入库的电影与剧集（自动匹配 TMDB/豆瓣评分）；未配置 Emby 时自动回退为全网追更与新片",
                "requiresWebView": False,
                "functionName": "recentUpdatesLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "scope",
                        "title": "内容范围",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "全部（剧集 + 电影）", "value": "all"},
                            {"title": "仅剧集 / 动漫 / 综艺", "value": "tv"},
                            {"title": "仅电影", "value": "movie"},
                        ],
                    },
                    {
                        "name": "enrich_douban",
                        "title": "豆瓣评分增强",
                        "type": "enumeration",
                        "value": "on",
                        "enumOptions": [
                            {"title": "开启（匹配豆瓣评分与双源全集）", "value": "on"},
                            {"title": "关闭（仅 TMDB/Emby 元数据，极速）", "value": "off"},
                        ],
                    },
                    {
                        "name": "allow_title_search",
                        "title": "允许片名匹配 TMDB",
                        "type": "enumeration",
                        "value": "on",
                        "enumOptions": [
                            {"title": "开启（本地缺 TMDB/IMDb ID 时按片名+年份查找）", "value": "on"},
                            {"title": "关闭（仅使用已有 TMDB/IMDb ID，不外发本地自定义片名）", "value": "off"},
                        ],
                    },
                    {"name": "days", "title": "回溯天数（未配Emby兜底用）", "type": "input", "value": "21"},
                    {"name": "min_votes", "title": "最低评分数（未配Emby兜底用）", "type": "input", "value": "3"},
                ],
            },
            {
                "id": "overseasMovieLatest",
                "title": "海外电影 · 近期热门",
                "description": "全球排除中国大陆的电影（近3月热门 + 最新双轨，IMDb直查破除译名差异）",
                "requiresWebView": False,
                "functionName": "overseasMovieLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "8"},
                    std_sort_param(True),
                ],
            },
            {
                "id": "overseasDramaLatest",
                "title": "海外剧集 · 近期热门",
                "description": "美剧/英剧/日韩剧精选（已过滤每日肥皂剧与新闻，IMDb直查+多季豆瓣评分）",
                "requiresWebView": False,
                "functionName": "overseasDramaLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "5"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "cnDramaLatest",
                "title": "国产剧 · 近期热门",
                "description": "中国大陆电视剧（近3月热门 + 最新双轨并行，豆瓣高覆盖 + 双源集数校准）",
                "requiresWebView": False,
                "functionName": "cnDramaLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "3"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "cnMovieLatest",
                "title": "国产电影 · 近期热门",
                "description": "中国大陆电影（近3月热门 + 最新上映双轨并行，豆瓣/TMDB明确评分）",
                "requiresWebView": False,
                "functionName": "cnMovieLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "3"},
                    std_sort_param(True),
                ],
            },
            {
                "id": "overseasAnimeLatest",
                "title": "海外动漫 · 近期热门",
                "description": "全球排除中国大陆的动画番剧（近3月热门 + 最新双轨，IMDb直查+多季豆瓣评分）",
                "requiresWebView": False,
                "functionName": "overseasAnimeLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "5"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "cnAnimeLatest",
                "title": "国产动漫 · 近期热门",
                "description": "中国大陆动画番剧（近3月热门 + 最新双轨并行，多季豆瓣评分 + 双源集数）",
                "requiresWebView": False,
                "functionName": "cnAnimeLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "2"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "documentaryLatest",
                "title": "纪录片 · 高分精选",
                "description": "全球高分纪录片与纪实剧集（支持剧集/电影筛选及高分排序）",
                "requiresWebView": False,
                "functionName": "documentaryLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "doc_type",
                        "title": "类型筛选",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "全部纪录片（剧集 + 电影）", "value": "all"},
                            {"title": "纪录剧集", "value": "tv"},
                            {"title": "纪录电影", "value": "movie"},
                        ],
                    },
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "3"},
                    {
                        "name": "sort_mode",
                        "title": "排序方式",
                        "type": "enumeration",
                        "value": "hot_recent",
                        "enumOptions": [
                            {"title": "近期热门+豆瓣综合（推荐）", "value": "hot_recent"},
                            {"title": "高分优选（豆瓣 / TMDB）", "value": "top_rated"},
                            {"title": "最新上线倒序", "value": "latest_update"},
                        ],
                    },
                ],
            },
            {
                "id": "cnVarietyLatest",
                "title": "国产综艺 · 近期热门",
                "description": "中国大陆真人秀与脱口秀（近3月热门 + 最新双轨并行，多季豆瓣评分 + 最新期数）",
                "requiresWebView": False,
                "functionName": "cnVarietyLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "1"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "kidsAnimationLatest",
                "title": "儿童动画 · 近期热门",
                "description": "全球儿童动画（近3月热门 + 最新双轨并行，多季豆瓣评分与完整集数）",
                "requiresWebView": False,
                "functionName": "kidsAnimationLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "3"},
                    std_sort_param(False),
                ],
            },
        ],
    }


def generate_script(platform: str, engine_core: str) -> tuple[str, dict]:
    meta = build_widget_metadata(platform)
    meta_json = json.dumps(meta, ensure_ascii=False, indent=2)
    header = (
        f"// 私人影院数据模块 ({meta['id']}) v{VERSION} · "
        + ("tvOS 原生巨幕版" if platform == "tvos" else "iOS 暗夜极简版")
        + f"\n// 作者：{AUTHOR}\n\n"
        + f"WidgetMetadata = {meta_json};\n\n"
        + f'const PLATFORM_TARGET = "{platform}";\n\n'
    )
    return header + engine_core, meta


def _require(cond: bool, msg: str) -> None:
    if not cond:
        raise ValueError(msg)


def validate_rex_package(rex_path: Path, expected_manifest_ver: int, expected_script_name: str) -> None:
    with zipfile.ZipFile(rex_path, "r") as zf:
        names = set(zf.namelist())
        for req in ("rex-manifest.json", "rex-layout.json", "rex-home.json", f"rex-scripts/{expected_script_name}"):
            _require(req in names, f"{rex_path.name}: missing {req}")

        manifest = json.loads(zf.read("rex-manifest.json").decode("utf-8"))
        _require(manifest.get("format") == "video.fika.rex.home-package", "unexpected manifest format")
        _require(manifest.get("version") == expected_manifest_ver, f"manifest version mismatch: {manifest}")

        home = json.loads(zf.read("rex-home.json").decode("utf-8"))
        _require(isinstance(home.get("title"), str) and bool(home["title"]), "missing rex-home title")
        png_bytes = base64.b64decode(home["avatarData"])
        _require(png_bytes.startswith(b"\x89PNG\r\n\x1a\n"), "avatarData is not a valid PNG")
        ihdr_w, ihdr_h = struct.unpack(">II", png_bytes[16:24])
        _require((ihdr_w, ihdr_h) == (256, 256), f"unexpected avatar dimensions: {ihdr_w}x{ihdr_h}")

        script_text = zf.read(f"rex-scripts/{expected_script_name}").decode("utf-8")
        # Verify WidgetMetadata is the first non-comment, non-blank statement
        stripped_lines = [
            ln.strip()
            for ln in script_text.splitlines()
            if ln.strip() and not ln.strip().startswith("//")
        ]
        _require(
            bool(stripped_lines) and stripped_lines[0].startswith("WidgetMetadata = {"),
            f"{expected_script_name}: WidgetMetadata must be first non-comment statement",
        )

        # Extract declared module functionNames from generated metadata JSON
        m_meta = re.search(r"WidgetMetadata\s*=\s*(\{[\s\S]*?\n\});", script_text)
        _require(bool(m_meta), f"failed to parse WidgetMetadata in {expected_script_name}")
        meta_obj = json.loads(m_meta.group(1))
        gparams = meta_obj.get("globalParams")
        _require(isinstance(gparams, list), f"{expected_script_name}: missing globalParams")
        gp_map = {p.get("name"): p for p in gparams}
        for req_gp in ("emby_url", "emby_api_key", "emby_username", "emby_password", "emby_user_id"):
            _require(req_gp in gp_map, f"{expected_script_name}: missing globalParam {req_gp}")
            _require(not gp_map[req_gp].get("value"), f"{expected_script_name}: globalParam {req_gp} must default empty")

        modules_by_fn = {m["functionName"]: m for m in meta_obj["modules"]}

        layout = json.loads(zf.read("rex-layout.json").decode("utf-8"))
        _require(isinstance(layout, list) and len(layout) == 12, f"expected 12 layout sections, got {len(layout)}")

        for section in layout:
            for item in section.get("items", []):
                fn = item.get("functionId", "")
                if fn:
                    _require(fn in modules_by_fn, f"{rex_path.name}: unknown functionId {fn}")
                    _require(item.get("widgetId") == meta_obj["id"], f"{rex_path.name}: widgetId mismatch on {fn}")
                    _require(item.get("widgetBundleId") == meta_obj["id"], f"{rex_path.name}: widgetBundleId mismatch on {fn}")
                    _require(
                        item.get("widgetURL") == f"{RAW_DIST_BASE}/{expected_script_name}",
                        f"{rex_path.name}: widgetURL mismatch on {fn}: {item.get('widgetURL')!r}",
                    )

                    mod_params = {p.get("name"): p for p in modules_by_fn[fn].get("params", [])}
                    for lp in item.get("params", []):
                        pkey = lp.get("key")
                        pval = lp.get("value")
                        _require(pkey in mod_params, f"{rex_path.name}: {fn} layout param {pkey!r} not in WidgetMetadata")
                        spec = mod_params[pkey]
                        if spec.get("type") == "enumeration":
                            valid_vals = {opt.get("value") for opt in spec.get("enumOptions", [])}
                            _require(pval in valid_vals, f"{rex_path.name}: {fn} param {pkey}={pval!r} not in {valid_vals}")
                tpl = item.get("htmlTemplate")
                if tpl:
                    _require(f"rex-html/{tpl}" in names, f"{rex_path.name}: missing rex-html/{tpl}")


def validate_fwd_index(fwd_path: Path) -> dict:
    fwd_obj = json.loads(fwd_path.read_text(encoding="utf-8"))
    _require(isinstance(fwd_obj, dict), "cinema.fwd must be a JSON object")
    _require(fwd_obj.get("icon") == f"{RAW_DIST_BASE}/icon.png", "cinema.fwd icon mismatch")
    widgets = fwd_obj.get("widgets")
    _require(isinstance(widgets, list) and len(widgets) == 2, f"cinema.fwd must contain 2 widgets, got {widgets}")
    for w in widgets:
        for req_key in ("id", "title", "description", "requiredVersion", "version", "author", "url"):
            _require(isinstance(w.get(req_key), str) and bool(w[req_key]), f"cinema.fwd widget missing {req_key}")
        _require(w["version"] == VERSION, f"cinema.fwd widget version mismatch: {w['version']!r}")
        _require(w["author"] == AUTHOR, f"cinema.fwd widget author mismatch: {w['author']!r}")
        _require(w["url"].startswith(f"{RAW_DIST_BASE}/"), f"cinema.fwd unexpected url: {w['url']!r}")
    return fwd_obj


def main() -> None:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    engine_core = (SRC_DIR / "engine-core.js").read_text(encoding="utf-8")
    icon_bytes = generate_dark_cinema_icon_png(256)
    icon_b64 = base64.b64encode(icon_bytes).decode("ascii")

    specs = [
        {
            "platform": "ios",
            "manifest_version": 2,
            "script_name": "jcc.private.cinema.js",
            "rex_name": "jcc-private-cinema-iOS.rex",
            "layout_file": SRC_DIR / "layout-ios.json",
            "home_title": "私人影院 (iOS)",
            "home_desc": f"作者：{AUTHOR}｜v{VERSION} iOS 暗夜极简版：Emby 最近入库 + 9大精品分类(含纪录片) + 防403豆瓣高命中 + 双源全集判定",
            "include_html": True,
        },
        {
            "platform": "tvos",
            "manifest_version": 1,
            "script_name": "jcc.private.cinema.tv.js",
            "rex_name": "jcc-private-cinema-tvOS.rex",
            "layout_file": SRC_DIR / "layout-tvos.json",
            "home_title": "私人影院 (tvOS)",
            "home_desc": f"作者：{AUTHOR}｜v{VERSION} Apple TV 巨幕版：Emby 最近入库 + 9大精品分类(含纪录片) + 防403豆瓣高命中 + 双源全集判定",
            "include_html": False,
        },
    ]

    with tempfile.TemporaryDirectory(prefix=".rex_stage_", dir=DIST_DIR) as tmp:
        stage_dir = Path(tmp)
        staged_outputs = []
        fwd_widgets = []

        icon_stage = stage_dir / "icon.png"
        icon_stage.write_bytes(icon_bytes)

        for spec in specs:
            script_code, meta = generate_script(spec["platform"], engine_core)
            script_stage = stage_dir / spec["script_name"]
            script_stage.write_text(script_code, encoding="utf-8")

            fwd_widgets.append(
                {
                    "id": meta["id"],
                    "title": meta["title"],
                    "description": meta["description"],
                    "requiredVersion": meta["requiredVersion"],
                    "version": meta["version"],
                    "author": meta["author"],
                    "url": f"{RAW_DIST_BASE}/{spec['script_name']}",
                }
            )

            manifest_bytes = json.dumps(
                {"format": "video.fika.rex.home-package", "version": spec["manifest_version"]},
                ensure_ascii=False,
                separators=(",", ":"),
            ).encode("utf-8")
            layout_obj = json.loads(spec["layout_file"].read_text(encoding="utf-8"))
            layout_bytes = json.dumps(layout_obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
            home_bytes = json.dumps(
                {
                    "avatar": "avatar-22",
                    "avatarData": icon_b64,
                    "description": spec["home_desc"],
                    "isIndependent": False,
                    "title": spec["home_title"],
                },
                ensure_ascii=False,
                separators=(",", ":"),
            ).encode("utf-8")

            rex_stage = stage_dir / spec["rex_name"]
            with zipfile.ZipFile(rex_stage, "w", compression=zipfile.ZIP_DEFLATED) as zf:
                zf.writestr("rex-manifest.json", manifest_bytes)
                zf.writestr("rex-layout.json", layout_bytes)
                zf.writestr("rex-home.json", home_bytes)
                zf.writestr(f"rex-scripts/{spec['script_name']}", script_code.encode("utf-8"))
                if spec["include_html"]:
                    for tpl_name in ("template-1.html", "template-2.html", "template-3.html"):
                        tpl_bytes = (HTML_DIR / tpl_name).read_bytes()
                        zf.writestr(f"rex-html/{tpl_name}", tpl_bytes)

            validate_rex_package(rex_stage, spec["manifest_version"], spec["script_name"])
            staged_outputs.append((script_stage, DIST_DIR / spec["script_name"], rex_stage, DIST_DIR / spec["rex_name"]))

        fwd_stage = stage_dir / "cinema.fwd"
        fwd_payload = {
            "title": "私人影院 · JCC101",
            "description": "私人影院双端（iOS & tvOS）数据模块订阅合集：Emby/Jellyfin 最近入库 + 9大精品分类",
            "icon": f"{RAW_DIST_BASE}/icon.png",
            "widgets": fwd_widgets,
        }
        fwd_stage.write_text(json.dumps(fwd_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        validate_fwd_index(fwd_stage)

        # Stage in same filesystem (DIST_DIR) so os.replace performs atomic swaps after all validations pass
        os.replace(icon_stage, DIST_DIR / "icon.png")
        os.replace(fwd_stage, DIST_DIR / "cinema.fwd")
        new_rex_names = {rex_dst.name for _, _, _, rex_dst in staged_outputs}
        for script_src, script_dst, rex_src, rex_dst in staged_outputs:
            os.replace(script_src, script_dst)
            os.replace(rex_src, rex_dst)
            print(
                f"✅ Validation passed: {rex_dst.name} "
                f"({rex_dst.stat().st_size} bytes, script {script_dst.stat().st_size} bytes)"
            )
        print(f"✅ Validation passed: cinema.fwd ({(DIST_DIR / 'cinema.fwd').stat().st_size} bytes, icon.png {(DIST_DIR / 'icon.png').stat().st_size} bytes)")
        for old_rex in DIST_DIR.glob("jcc-private-cinema-v*-*.rex"):
            if old_rex.name not in new_rex_names:
                old_rex.unlink()


if __name__ == "__main__":
    main()
