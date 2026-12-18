#!/usr/bin/env python3
"""Build dual-platform (iOS & tvOS) Rex Home Packages for 私人影院."""

import argparse
import base64
import copy
import hashlib
import json
import math
import os
import re
import shutil
import struct
import subprocess
import tempfile
import zipfile
import zlib
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import urlsplit

try:
    import fcntl
except ImportError:
    fcntl = None

VERSION = "1.6.0"
AUTHOR = "JCC101"
RAW_DIST_BASE = "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist"
BASE_DIR = Path(__file__).resolve().parent
SRC_DIR = BASE_DIR / "src"
ENGINE_DIR = SRC_DIR / "engine"
ENGINE_PARTS: tuple[str, ...] = (
    "01-core-infra.js",
    "02-title-and-pool.js",
    "03-douban-precision.js",
    "04-tmdb-and-card.js",
    "05-catalog-pipelines.js",
    "06-cn-douban-hot.js",
    "07-cn-platform-charts.js",
    "08-module-entries.js",
)
HTML_DIR = SRC_DIR / "html"
HTML_BASE_TEMPLATE = HTML_DIR / "card-template.html"
HTML_STANDARD_TEMPLATE = HTML_DIR / "standard-poster.html"
DIST_DIR = BASE_DIR / "dist"
CUSTOM_ICON_PATH = SRC_DIR / "icon.png"

LITE_SECTION_FNS: dict[str, str | None] = {
    "home-banner": "homeBanner",
    "home-continue": None,
    "row-1-weekly-on-air": "weeklyOnAir",
    "row-2-recent-top-rated": "recentTopRated",
    "row-3-overseas-movie": "overseasMovieLatest",
    "row-4-western-drama": "overseasDramaLatest",
    "row-6-cn-drama": "cnDramaLatest",
}
LITE_SECTION_IDS = tuple(LITE_SECTION_FNS.keys())
LITE_REFERENCED_FNS = {fn for fn in LITE_SECTION_FNS.values() if fn is not None}

_COVER_POSTER_FIRST_JS = (
    "    var rawList=[item.posterPath,item.detailPoster,item.coverUrl,item.backdropPath];\n"
    "    if(Array.isArray(item.backdropPaths)){\n"
    "      for(var b=0;b<item.backdropPaths.length;b++){\n"
    "        rawList.push(item.backdropPaths[b]);\n"
    "      }\n"
    "    }"
)
_COVER_BACKDROP_FIRST_JS = (
    "    var rawList=[item.backdropPath];\n"
    "    if(Array.isArray(item.backdropPaths)){\n"
    "      for(var b=0;b<item.backdropPaths.length;b++){\n"
    "        rawList.push(item.backdropPaths[b]);\n"
    "      }\n"
    "    }\n"
    "    rawList.push(item.coverUrl,item.posterPath,item.detailPoster);"
)

HTML_TEMPLATE_SPECS = {
    "template-1.html": {
        "__COMMENT_LABEL__": "私人影院 · 暗夜鎏金极简风 (2:3 竖版海报卡)",
        "__WIDGET_META__": "type=rail; height=336; item-ratio=2:3",
        "__TITLE__": "私人影院 · 竖版海报卡",
        "__BG_COLOR__": "#141821",
        "__DEFAULT_W__": "224",
        "__DEFAULT_H__": "336",
        "__PILL_INSET__": "10",
        "__SHADE_BG__": "linear-gradient(180deg,rgba(6,8,12,.42) 0%,transparent 22%,transparent 48%,rgba(6,8,12,.28) 68%,rgba(6,8,12,.92) 100%)",
        "__TITLE_CSS__": 'margin:0;font-family:-apple-system,"SF Pro Display","PingFang SC","Hiragino Sans GB",system-ui,sans-serif;font-size:19px;line-height:1.18;font-weight:600;letter-spacing:.4px;color:#fcfcfd;text-shadow:0 2px 12px rgba(0,0,0,.72);max-height:48px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:break-word;word-break:break-word',
        "__COVER_LIST_JS__": _COVER_POSTER_FIRST_JS,
        "__PAD_RATIO__": "0.068",
        "__TITLE_SIZE_EXPR__": "Math.min(23,Math.max(15,w*0.086))",
        "__TITLE_MAX_H_JS__": "    el('title').style.maxHeight=Math.round(titleSz*2.48)+'px';",
        "__LOGO_H_RATIO__": "0.14",
    },
    "template-2.html": {
        "__COMMENT_LABEL__": "私人影院 · 暗夜鎏金极简风 (16:9 宽幅剧照卡)",
        "__WIDGET_META__": "type=rail; height=216; item-ratio=16:9",
        "__TITLE__": "私人影院 · 宽幅剧照卡",
        "__BG_COLOR__": "#13171f",
        "__DEFAULT_W__": "384",
        "__DEFAULT_H__": "216",
        "__PILL_INSET__": "12",
        "__SHADE_BG__": "linear-gradient(180deg,rgba(6,8,12,.42) 0%,transparent 24%,transparent 42%,rgba(6,8,12,.28) 65%,rgba(6,8,12,.92) 100%)",
        "__TITLE_CSS__": 'margin:0;font-family:-apple-system,"SF Pro Display","PingFang SC","Hiragino Sans GB",system-ui,sans-serif;font-size:19px;line-height:1.18;font-weight:600;letter-spacing:.4px;color:#fcfcfd;text-shadow:0 2px 12px rgba(0,0,0,.72);white-space:nowrap;overflow:hidden;text-overflow:ellipsis',
        "__COVER_LIST_JS__": _COVER_BACKDROP_FIRST_JS,
        "__PAD_RATIO__": "0.045",
        "__TITLE_SIZE_EXPR__": "Math.min(25,Math.max(16,h*0.105))",
        "__TITLE_MAX_H_JS__": "",
        "__LOGO_H_RATIO__": "0.2",
    },
    "template-3.html": {
        "__COMMENT_LABEL__": "私人影院 · 暗夜鎏金极简风 (4:3 影院画廊卡)",
        "__WIDGET_META__": "type=rail; height=256; item-ratio=4:3",
        "__TITLE__": "私人影院 · 影院画廊卡",
        "__BG_COLOR__": "#12161e",
        "__DEFAULT_W__": "341",
        "__DEFAULT_H__": "256",
        "__PILL_INSET__": "12",
        "__SHADE_BG__": "linear-gradient(180deg,rgba(6,8,12,.42) 0%,transparent 24%,transparent 42%,rgba(6,8,12,.28) 65%,rgba(6,8,12,.92) 100%)",
        "__TITLE_CSS__": 'margin:0;font-family:-apple-system,"SF Pro Display","PingFang SC","Hiragino Sans GB",system-ui,sans-serif;font-size:19px;line-height:1.18;font-weight:600;letter-spacing:.4px;color:#fcfcfd;text-shadow:0 2px 12px rgba(0,0,0,.72);max-height:52px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:break-word;word-break:break-word',
        "__COVER_LIST_JS__": _COVER_BACKDROP_FIRST_JS,
        "__PAD_RATIO__": "0.05",
        "__TITLE_SIZE_EXPR__": "Math.min(25,Math.max(16,h*0.095))",
        "__TITLE_MAX_H_JS__": "    el('title').style.maxHeight=Math.round(titleSz*2.45)+'px';",
        "__LOGO_H_RATIO__": "0.19",
    },
}


def render_html_template(tpl_name: str, base_html: str) -> bytes:
    spec = HTML_TEMPLATE_SPECS[tpl_name]
    out = base_html
    for token, value in spec.items():
        out = out.replace(token, value)
    leftover = re.findall(r"__[A-Z0-9_]+__", out)
    if leftover:
        raise ValueError(f"{tpl_name}: unresolved template placeholder tokens: {leftover}")
    return out.encode("utf-8")


def _normalize_base_url(raw_url: str) -> str:
    """Validate and normalize an HTTPS base URL without whitespace, control chars, userinfo, query, fragment, traversal, bad host, or bad percent-encoding."""
    if not isinstance(raw_url, str) or not raw_url:
        raise ValueError(f"invalid --base-url (must be non-empty HTTPS URL): {raw_url!r}")
    if re.search(r"[\s\x00-\x1f\x7f?#\\]", raw_url):
        raise ValueError(f"invalid --base-url (forbidden whitespace/control/?/#/backslash): {raw_url!r}")
    if re.search(r"%(?![0-9A-Fa-f]{2})", raw_url):
        raise ValueError(f"invalid --base-url (malformed percent-encoding): {raw_url!r}")
    normalized = raw_url.rstrip("/")
    parts = urlsplit(normalized)
    if parts.scheme != "https" or not parts.netloc or parts.username is not None or parts.password is not None:
        raise ValueError(f"invalid --base-url (must be https:// without credentials): {raw_url!r}")
    hostname = parts.hostname
    if (
        not hostname
        or ".." in hostname
        or hostname.startswith(".")
        or hostname.endswith(".")
        or re.search(r"[\s\x00-\x1f\x7f/?#@\\]", hostname)
    ):
        raise ValueError(f"invalid --base-url hostname: {raw_url!r}")
    if ".." in parts.path.split("/"):
        raise ValueError(f"invalid --base-url path traversal '..': {raw_url!r}")
    try:
        port = parts.port
    except ValueError as exc:
        raise ValueError(f"invalid --base-url port: {raw_url!r}") from exc
    if port is not None and not (1 <= port <= 65535):
        raise ValueError(f"invalid --base-url port out of range: {raw_url!r}")
    if parts.query or parts.fragment:
        raise ValueError(f"invalid --base-url (must not carry query or fragment): {raw_url!r}")
    return normalized


def _validate_asset_url(url: object, expected_base: str, filename: str, label: str) -> None:
    _require(isinstance(url, str) and bool(url), f"{label}: missing URL")
    _require(
        not re.search(r"[\s\x00-\x1f\x7f?#\\]", url),
        f"{label}: URL contains forbidden whitespace/control/?/#/backslash: {url!r}",
    )
    _require(
        not re.search(r"%(?![0-9A-Fa-f]{2})", url),
        f"{label}: URL contains malformed percent-encoding: {url!r}",
    )
    parts = urlsplit(url)
    _require(parts.scheme == "https", f"{label}: URL must use https: {url!r}")
    _require(parts.username is None and parts.password is None, f"{label}: URL must not embed credentials: {url!r}")
    hostname = parts.hostname
    _require(
        bool(hostname) and ".." not in hostname and not hostname.startswith(".") and not hostname.endswith("."),
        f"{label}: URL invalid hostname: {url!r}",
    )
    _require(".." not in parts.path.split("/"), f"{label}: URL contains path traversal '..': {url!r}")
    try:
        port = parts.port
    except ValueError as exc:
        raise ValueError(f"{label}: URL invalid port: {url!r}") from exc
    _require(port is None or (1 <= port <= 65535), f"{label}: URL port out of range: {url!r}")
    _require(not parts.query and not parts.fragment, f"{label}: URL must not carry query or fragment: {url!r}")
    _require(parts.path.endswith(f"/{filename}"), f"{label}: URL path must end with /{filename}: {url!r}")
    _require(url == f"{expected_base}/{filename}", f"{label}: URL mismatch (expected {expected_base}/{filename}): {url!r}")


@contextmanager
def _out_dir_lock(out_dir: Path):
    """Serialize concurrent builds targeting the same output directory without writing lockfiles inside it."""
    if fcntl is None:
        yield
        return
    digest = hashlib.sha256(str(out_dir).encode("utf-8")).hexdigest()[:16]
    lock_path = Path(tempfile.gettempdir()) / f"rex_cinema_build_{digest}.lock"
    with open(lock_path, "a+", encoding="utf-8") as lock_file:
        fcntl.flock(lock_file.fileno(), fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(lock_file.fileno(), fcntl.LOCK_UN)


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


def build_widget_metadata(platform: str, base_url: str = RAW_DIST_BASE) -> dict:
    base_url = _normalize_base_url(base_url)
    is_tvos = platform == "tvos"
    widget_id = "jcc.private.cinema.tv" if is_tvos else "jcc.private.cinema"
    title = "私人影院 (tvOS)" if is_tvos else "私人影院 (iOS)"
    description = (
        f"作者：{AUTHOR}｜v{VERSION} "
        + ("Apple TV 原生巨幕版" if is_tvos else "iOS 暗夜极简版")
        + "：19大精品分类 + 国内五大流媒体平台热榜 + 全局防403豆瓣高命中引擎"
    )

    banner_options = [
        {"title": "高分口碑 · 近期必看（默认推荐）", "value": "recentTopRated"},
        {"title": "本周追更 · 正在热播", "value": "weeklyOnAir"},
        {"title": "海外电影 · 近期热门", "value": "overseasMovieLatest"},
        {"title": "海外/欧美剧 · 近期热门", "value": "overseasDramaLatest"},
        {"title": "日韩剧 · 近期热门", "value": "jpKrDramaLatest"},
        {"title": "国产剧 · 近期热门", "value": "cnDramaLatest"},
        {"title": "国产电影 · 近期热门", "value": "cnMovieLatest"},
        {"title": "港台影视 · 近期热门", "value": "hkTwLatest"},
        {"title": "海外动漫 · 近期热门", "value": "overseasAnimeLatest"},
        {"title": "国产动漫 · 近期热门", "value": "cnAnimeLatest"},
        {"title": "纪录片 · 高分精选", "value": "documentaryLatest"},
        {"title": "国产综艺 · 近期热门", "value": "cnVarietyLatest"},
        {"title": "海外综艺 · 近期热门", "value": "overseasVarietyLatest"},
        {"title": "儿童动画 · 近期热门", "value": "kidsAnimationLatest"},
        {"title": "高分经典 · 片荒必看", "value": "classicMasterpieces"},
        {"title": "即将上线 · 近期定档", "value": "upcomingReleases"},
        {"title": "即将开播 · 国产剧", "value": "upcomingCnDrama"},
        {"title": "即将开播 · 外国剧", "value": "upcomingOverseasDrama"},
        {"title": "数字发行 · 流媒体开播", "value": "streamingReleases"},
        {"title": "国内流媒体 · 平台热榜", "value": "cnPlatformCharts"},
    ]

    cn_platform_options = [
        {"title": "腾讯视频", "value": "tencent"},
        {"title": "爱奇艺", "value": "iqiyi"},
        {"title": "优酷视频", "value": "youku"},
        {"title": "芒果 TV", "value": "mgtv"},
        {"title": "哔哩哔哩", "value": "bilibili"},
    ]
    cn_media_type_options = [
        {"title": "综合热播", "value": "all"},
        {"title": "剧集", "value": "tv"},
        {"title": "电影", "value": "movie"},
        {"title": "动漫与番剧", "value": "anime"},
        {"title": "综艺", "value": "variety"},
    ]
    upcoming_media_type_options = [
        {"title": "电影 + 剧集（默认）", "value": "all"},
        {"title": "即将上映电影", "value": "movie"},
        {"title": "即将开播/回归剧集", "value": "tv"},
    ]
    upcoming_days_ahead_options = [
        {"title": "未来 30 天", "value": "30"},
        {"title": "未来 45 天（推荐）", "value": "45"},
        {"title": "未来 90 天", "value": "90"},
    ]
    upcoming_recent_days_options = [
        {"title": "不追加已上映/开播", "value": "0"},
        {"title": "追加近 15 天（推荐）", "value": "15"},
        {"title": "追加近 30 天", "value": "30"},
    ]
    streaming_media_type_options = [
        {"title": "数字电影 + 流媒体剧（默认）", "value": "all"},
        {"title": "数字电影（上线流媒体）", "value": "movie"},
        {"title": "流媒体剧集/番剧", "value": "tv"},
        {"title": "实体碟版（Physical）", "value": "physical"},
    ]
    streaming_platform_options = [
        {"title": "全部流媒体（NF/IT/AMZ/B站）", "value": "all"},
        {"title": "Netflix (NF)", "value": "nf"},
        {"title": "Apple TV+ (IT)", "value": "it"},
        {"title": "Prime Video (AMZ)", "value": "amz"},
        {"title": "哔哩哔哩（番剧/国创直连+兜底）", "value": "bilibili"},
    ]
    streaming_region_options = [
        {"title": "北美（US，数字覆盖最全）", "value": "US"},
        {"title": "中国香港（HK）", "value": "HK"},
        {"title": "中国台湾（TW）", "value": "TW"},
        {"title": "中国大陆（CN）", "value": "CN"},
    ]
    streaming_days_ahead_options = [
        {"title": "未来 14 天", "value": "14"},
        {"title": "未来 30 天（推荐）", "value": "30"},
        {"title": "未来 60 天", "value": "60"},
    ]
    streaming_recent_days_options = [
        {"title": "不追加近期已上线", "value": "0"},
        {"title": "追加近 15 天（推荐）", "value": "15"},
        {"title": "追加近 30 天", "value": "30"},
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
        "icon": f"{base_url}/icon.png",
        "version": VERSION,
        "requiredVersion": "0.0.1",
        "modules": [
            {
                "id": "homeBanner",
                "title": "首页轮播 · 自选分类",
                "description": "自由选择 20 大片单栏目中的任意一个作为首页顶部轮播图",
                "requiresWebView": False,
                "cacheDuration": 600,
                "functionName": "homeBanner",
                "params": [
                    {
                        "name": "category",
                        "title": "轮播分类",
                        "type": "enumeration",
                        "value": "recentTopRated",
                        "enumOptions": banner_options,
                    },
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "platform",
                        "title": "平台",
                        "type": "enumeration",
                        "value": "tencent",
                        "belongTo": {"paramName": "category", "value": ["cnPlatformCharts"]},
                        "enumOptions": cn_platform_options,
                    },
                    {
                        "name": "media_type",
                        "title": "内容类型",
                        "type": "enumeration",
                        "value": "all",
                        "belongTo": {"paramName": "category", "value": ["cnPlatformCharts"]},
                        "enumOptions": cn_media_type_options,
                    },
                    {
                        "name": "upcoming_media_type",
                        "title": "定档类型",
                        "type": "enumeration",
                        "value": "all",
                        "belongTo": {"paramName": "category", "value": ["upcomingReleases"]},
                        "enumOptions": upcoming_media_type_options,
                    },
                    {
                        "name": "days_ahead",
                        "title": "定档窗口",
                        "type": "enumeration",
                        "value": "45",
                        "belongTo": {
                            "paramName": "category",
                            "value": ["upcomingReleases", "upcomingCnDrama", "upcomingOverseasDrama"],
                        },
                        "enumOptions": upcoming_days_ahead_options,
                    },
                    {
                        "name": "streaming_media_type",
                        "title": "发行类型",
                        "type": "enumeration",
                        "value": "all",
                        "belongTo": {"paramName": "category", "value": ["streamingReleases"]},
                        "enumOptions": streaming_media_type_options,
                    },
                    {
                        "name": "streaming_platform",
                        "title": "流媒体平台（仅剧集）",
                        "type": "enumeration",
                        "value": "all",
                        "belongTo": {"paramName": "category", "value": ["streamingReleases"]},
                        "enumOptions": streaming_platform_options,
                    },
                    {
                        "name": "streaming_region",
                        "title": "发行地区（电影/实体）",
                        "type": "enumeration",
                        "value": "US",
                        "belongTo": {"paramName": "category", "value": ["streamingReleases"]},
                        "enumOptions": streaming_region_options,
                    },
                    {
                        "name": "streaming_days_ahead",
                        "title": "发行窗口",
                        "type": "enumeration",
                        "value": "30",
                        "belongTo": {"paramName": "category", "value": ["streamingReleases"]},
                        "enumOptions": streaming_days_ahead_options,
                    },
                ],
            },
            {
                "id": "weeklyOnAir",
                "title": "本周追更 · 正在热播",
                "description": "过去7天更新与今日/昨日正在热播的新季剧集及番剧（按更新日与开播新鲜度排序）",
                "requiresWebView": False,
                "cacheDuration": 600,
                "functionName": "weeklyOnAir",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "scope",
                        "title": "追更范围",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "剧集 + 动漫（默认）", "value": "all"},
                            {"title": "仅剧集", "value": "drama"},
                            {"title": "仅动漫番剧", "value": "anime"},
                        ],
                    },
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "3"},
                ],
            },
            {
                "id": "recentTopRated",
                "title": "高分口碑 · 近期必看",
                "description": "近1年高分必看佳作（严格限定近365天窗口+豆瓣/TMDB高分精选，与轮播共享缓存）",
                "requiresWebView": False,
                "cacheDuration": 900,
                "functionName": "recentTopRated",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "media_type",
                        "title": "内容类型",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "电影 + 剧集（默认）", "value": "all"},
                            {"title": "仅高分电影", "value": "movie"},
                            {"title": "仅高分剧集", "value": "tv"},
                        ],
                    },
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "50"},
                ],
            },
            {
                "id": "overseasMovieLatest",
                "title": "海外电影 · 近期热门",
                "description": "全球排除中国大陆的电影（近3月热门 + 最新双轨，IMDb直查破除译名差异）",
                "requiresWebView": False,
                "cacheDuration": 900,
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
                "description": "海外剧集精选（默认全部海外，首页布局限定欧美剧；支持欧美/日韩/日/韩切换，IMDb直查+多季豆瓣评分）",
                "requiresWebView": False,
                "cacheDuration": 900,
                "functionName": "overseasDramaLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "region",
                        "title": "地区筛选",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "全部海外（默认）", "value": "all"},
                            {"title": "欧美剧（美/英/加/澳/欧）", "value": "western"},
                            {"title": "日韩剧", "value": "jpkr"},
                            {"title": "日剧", "value": "jp"},
                            {"title": "韩剧", "value": "kr"},
                        ],
                    },
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "5"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "jpKrDramaLatest",
                "title": "日韩剧 · 近期热门",
                "description": "日本与韩国电视剧精选（近3月热门 + 最新双轨，IMDb直查 + 豆瓣当季高覆盖）",
                "requiresWebView": False,
                "cacheDuration": 900,
                "functionName": "jpKrDramaLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "region",
                        "title": "地区筛选",
                        "type": "enumeration",
                        "value": "jpkr",
                        "enumOptions": [
                            {"title": "日韩剧综合（默认）", "value": "jpkr"},
                            {"title": "仅韩剧", "value": "kr"},
                            {"title": "仅日剧", "value": "jp"},
                        ],
                    },
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "3"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "cnDramaLatest",
                "title": "国产剧 · 近期热门",
                "description": "中国大陆电视剧（豆瓣国产剧热榜优先 + TMDB 智能兜底与续页 + 双源集数校准）",
                "requiresWebView": False,
                "cacheDuration": 300,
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
                "description": "中国大陆电影（豆瓣华语热榜优先 + TMDB 智能兜底与续页 + 豆瓣/TMDB 明确评分）",
                "requiresWebView": False,
                "cacheDuration": 300,
                "functionName": "cnMovieLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "3"},
                    std_sort_param(True),
                ],
            },
            {
                "id": "hkTwLatest",
                "title": "港台影视 · 近期热门",
                "description": "香港与台湾高热度电影及剧集精选（近6月热门 + 最新双轨，豆瓣高覆盖）",
                "requiresWebView": False,
                "cacheDuration": 900,
                "functionName": "hkTwLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "media_type",
                        "title": "内容类型",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "电影 + 剧集（默认）", "value": "all"},
                            {"title": "仅港台电影", "value": "movie"},
                            {"title": "仅港台剧集", "value": "tv"},
                        ],
                    },
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "2"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "overseasAnimeLatest",
                "title": "海外动漫 · 近期热门",
                "description": "全球排除中国大陆的动画番剧（近3月热门 + 最新双轨，IMDb直查+多季豆瓣评分）",
                "requiresWebView": False,
                "cacheDuration": 900,
                "functionName": "overseasAnimeLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "region",
                        "title": "地区筛选",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "全部海外（默认）", "value": "all"},
                            {"title": "日本番剧", "value": "jp"},
                        ],
                    },
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "5"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "cnAnimeLatest",
                "title": "国产动漫 · 近期热门",
                "description": "中国大陆动画番剧（豆瓣动画华语榜优先 + TMDB 智能兜底与续页 + 多季豆瓣评分）",
                "requiresWebView": False,
                "cacheDuration": 300,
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
                "cacheDuration": 1800,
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
                        "value": "top_rated",
                        "enumOptions": [
                            {"title": "高分优选（豆瓣 / TMDB）", "value": "top_rated"},
                            {"title": "近期热门+豆瓣综合（推荐）", "value": "hot_recent"},
                            {"title": "最新上线倒序", "value": "latest_update"},
                        ],
                    },
                ],
            },
            {
                "id": "cnVarietyLatest",
                "title": "国产综艺 · 近期热门",
                "description": "中国大陆真人秀与脱口秀（豆瓣国产综艺榜优先 + TMDB 智能兜底与续页 + 最新期数）",
                "requiresWebView": False,
                "cacheDuration": 300,
                "functionName": "cnVarietyLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "1"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "overseasVarietyLatest",
                "title": "海外综艺 · 近期热门",
                "description": "韩国/欧美/日本高口碑真人秀与访谈节目（近4月热门 + 最新双轨，完整期数标识）",
                "requiresWebView": False,
                "cacheDuration": 900,
                "functionName": "overseasVarietyLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "region",
                        "title": "地区筛选",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "全部海外（默认）", "value": "all"},
                            {"title": "韩综（推荐）", "value": "kr"},
                            {"title": "欧美综艺", "value": "western"},
                            {"title": "日综", "value": "jp"},
                        ],
                    },
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "2"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "kidsAnimationLatest",
                "title": "儿童动画 · 近期热门",
                "description": "全球儿童动画（近3月热门 + 最新双轨并行，多季豆瓣评分与完整集数）",
                "requiresWebView": False,
                "cacheDuration": 900,
                "functionName": "kidsAnimationLatest",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {"name": "min_votes", "title": "最低评分数", "type": "input", "value": "3"},
                    std_sort_param(False),
                ],
            },
            {
                "id": "classicMasterpieces",
                "title": "高分经典 · 片荒必看",
                "description": "豆瓣/IMDb/TMDB 高赞历年高分神作（支持按题材筛选与按日轮换片单）",
                "requiresWebView": False,
                "cacheDuration": 3600,
                "functionName": "classicMasterpieces",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "media_type",
                        "title": "内容类型",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "经典影视混合（默认）", "value": "all"},
                            {"title": "仅高分经典电影", "value": "movie"},
                            {"title": "仅高分经典剧集", "value": "tv"},
                        ],
                    },
                    {
                        "name": "genre",
                        "title": "题材筛选",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": [
                            {"title": "全部题材（默认）", "value": "all"},
                            {"title": "悬疑 / 犯罪 / 惊悚", "value": "crime_mystery"},
                            {"title": "科幻 / 奇幻", "value": "scifi_fantasy"},
                            {"title": "剧情佳作", "value": "drama"},
                            {"title": "经典喜剧", "value": "comedy"},
                            {"title": "高分动画", "value": "animation"},
                        ],
                    },
                    {
                        "name": "daily_rotate",
                        "title": "每日轮换",
                        "type": "enumeration",
                        "value": "on",
                        "enumOptions": [
                            {"title": "每日轮换随机页（推荐）", "value": "on"},
                            {"title": "固定高分榜顺序", "value": "off"},
                        ],
                    },
                ],
            },
            {
                "id": "upcomingReleases",
                "title": "即将上线 · 近期定档",
                "description": "未来 30~90 天即将上映电影与开播/回归剧集（按定档日升序），末尾可选追加近 15/30 天已上映/已开播作品（默认近 15 天，支持 media_type=all/movie/tv）",
                "requiresWebView": False,
                "cacheDuration": 1800,
                "functionName": "upcomingReleases",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "media_type",
                        "title": "内容类型",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": upcoming_media_type_options,
                    },
                    {
                        "name": "days_ahead",
                        "title": "定档窗口",
                        "type": "enumeration",
                        "value": "45",
                        "enumOptions": upcoming_days_ahead_options,
                    },
                    {
                        "name": "recent_days",
                        "title": "末尾追加已播",
                        "type": "enumeration",
                        "value": "15",
                        "enumOptions": upcoming_recent_days_options,
                    },
                ],
            },
            {
                "id": "upcomingCnDrama",
                "title": "即将开播 · 国产剧",
                "description": "未来 30~90 天即将定档开播或新季回归的国产剧（含中国大陆及港澳台与合拍），末尾可选追加近 15/30 天新开播/新季回归国产剧（默认近 15 天）",
                "requiresWebView": False,
                "cacheDuration": 1800,
                "functionName": "upcomingCnDrama",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "days_ahead",
                        "title": "定档窗口",
                        "type": "enumeration",
                        "value": "45",
                        "enumOptions": upcoming_days_ahead_options,
                    },
                    {
                        "name": "recent_days",
                        "title": "末尾追加已播",
                        "type": "enumeration",
                        "value": "15",
                        "enumOptions": upcoming_recent_days_options,
                    },
                ],
            },
            {
                "id": "upcomingOverseasDrama",
                "title": "即将开播 · 外国剧",
                "description": "未来 30~90 天即将定档开播或新季回归的海外剧集（排除华语及合拍地区），末尾可选追加近 15/30 天新开播/新季回归海外剧（默认近 15 天）",
                "requiresWebView": False,
                "cacheDuration": 1800,
                "functionName": "upcomingOverseasDrama",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "days_ahead",
                        "title": "定档窗口",
                        "type": "enumeration",
                        "value": "45",
                        "enumOptions": upcoming_days_ahead_options,
                    },
                    {
                        "name": "recent_days",
                        "title": "末尾追加已播",
                        "type": "enumeration",
                        "value": "15",
                        "enumOptions": upcoming_recent_days_options,
                    },
                ],
            },
            {
                "id": "streamingReleases",
                "title": "数字发行 · 流媒体开播",
                "description": "数字电影（Digital type=4）/ 实体碟（Physical type=5）与 NF/IT/AMZ/B站 流媒体剧集上线日历（含 B站番剧时间线直连 + TMDB 兜底，末尾可选追加近 15/30 天已上线）",
                "requiresWebView": False,
                "cacheDuration": 1800,
                "functionName": "streamingReleases",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "media_type",
                        "title": "发行类型",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": streaming_media_type_options,
                    },
                    {
                        "name": "platform",
                        "title": "流媒体平台（仅剧集）",
                        "type": "enumeration",
                        "value": "all",
                        "belongTo": {"paramName": "media_type", "value": ["tv"]},
                        "enumOptions": streaming_platform_options,
                    },
                    {
                        "name": "region",
                        "title": "发行地区（电影/实体）",
                        "type": "enumeration",
                        "value": "US",
                        "belongTo": {"paramName": "media_type", "value": ["all", "movie", "physical"]},
                        "enumOptions": streaming_region_options,
                    },
                    {
                        "name": "days_ahead",
                        "title": "上线窗口",
                        "type": "enumeration",
                        "value": "30",
                        "enumOptions": streaming_days_ahead_options,
                    },
                    {
                        "name": "recent_days",
                        "title": "末尾追加已上线",
                        "type": "enumeration",
                        "value": "15",
                        "enumOptions": streaming_recent_days_options,
                    },
                ],
            },
            {
                "id": "cnPlatformCharts",
                "title": "国内流媒体 · 平台热榜",
                "description": "腾讯视频 / 爱奇艺 / 优酷 / 芒果 TV / 哔哩哔哩实时平台热榜（直连零 Cookie 榜单 + TMDB 同平台热播自动兜底）",
                "requiresWebView": False,
                "cacheDuration": 600,
                "functionName": "cnPlatformCharts",
                "params": [
                    {"name": "page", "title": "页码", "type": "page"},
                    {
                        "name": "platform",
                        "title": "平台",
                        "type": "enumeration",
                        "value": "tencent",
                        "enumOptions": cn_platform_options,
                    },
                    {
                        "name": "media_type",
                        "title": "内容类型",
                        "type": "enumeration",
                        "value": "all",
                        "enumOptions": cn_media_type_options,
                    },
                ],
            },
        ],
    }


def generate_script(platform: str, engine_core: str, base_url: str = RAW_DIST_BASE) -> tuple[str, dict]:
    base_url = _normalize_base_url(base_url)
    meta = build_widget_metadata(platform, base_url=base_url)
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


LEGACY_REX_WIDGET_TYPES = {
    "stack-small",
    "stack-wide",
    "stack-medium",
    "cover-small",
    "cover-medium",
    "cover-wide",
    "list-large",
    "list-huge",
    "list-compact",
    "poster-collage",
    "poster-full",
    "backdrop-full",
    "watch-progress-full",
    "poster-wall",
    "backdrop-feature",
    "person-rail",
    "home-banner",
    "portrait-image",
}

_HTML_TAG_SCAN_RE = re.compile(
    r'<!--[\s\S]*?(?:-->|$)|<(script|style|textarea|title|template)(?=[\s/>])(?:"[^"]*"|\'[^\']*\'|[^\'">])*?>[\s\S]*?(?:</\1\s*>|$)|<(?:"[^"]*"|\'[^\']*\'|[^\'">])*>',
    re.IGNORECASE,
)
_HTML_ATTR_RE = re.compile(
    r'([^\s=<>/\'"`]+)\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s"\'=<>`]+))'
)


def _parse_rex_widget_meta(html_text: str, label: str) -> tuple[str, dict[str, str]]:
    """Parse and validate <meta name="rex-widget"> against official Rex template.js sizing rules."""
    _require("\x00" not in html_text, f"{label}: HTML contains NUL byte")
    entries: list[str] = []
    for match in _HTML_TAG_SCAN_RE.finditer(html_text):
        tag_str = match.group(0)
        if not re.match(r"^<meta(?=[\s/>])", tag_str, re.IGNORECASE):
            continue
        attrs: dict[str, str] = {}
        for attr_m in _HTML_ATTR_RE.finditer(tag_str):
            key = attr_m.group(1).lower()
            if key not in attrs:
                val = attr_m.group(2) if attr_m.group(2) is not None else (
                    attr_m.group(3) if attr_m.group(3) is not None else (attr_m.group(4) or "")
                )
                attrs[key] = val
        if attrs.get("name", "").lower() == "rex-widget":
            entries.append(attrs.get("content", ""))

    _require(len(entries) > 0, f'{label} missing valid <meta name="rex-widget">')
    _require(len(entries) == 1, f'{label} duplicate <meta name="rex-widget"> declarations ({len(entries)})')

    raw_content = entries[0]
    fields: dict[str, str] = {}
    for entry in re.split(r"[;,]", raw_content):
        sep = entry.find("=")
        key = (entry if sep < 0 else entry[:sep]).strip().lower()
        if not key:
            continue
        _require(sep >= 0 and key not in fields, f"{label} invalid or duplicate rex-widget field: {entry!r}")
        fields[key] = entry[sep + 1 :].strip()

    kind = fields.get("type", "")
    _require(bool(re.fullmatch(r"[a-z][a-z0-9-]{0,63}", kind)), f"{label} invalid rex-widget type: {kind!r}")

    if kind not in ("card", "full-width", "rail"):
        _require(kind in LEGACY_REX_WIDGET_TYPES, f"{label} unknown legacy rex-widget type: {kind!r}")
        for forbidden in ("width", "height", "item-ratio"):
            _require(forbidden not in fields, f"{label} legacy type {kind!r} forbids sizing field {forbidden!r}")
        return raw_content, fields

    permitted = {"type", "background", "height"}
    if kind == "card":
        permitted.add("width")
    elif kind == "rail":
        permitted.add("item-ratio")
    extra_keys = set(fields.keys()) - permitted
    _require(not extra_keys, f"{label} rex-widget {kind!r} contains unsupported fields: {sorted(extra_keys)}")

    if kind == "card":
        _require(
            bool(re.fullmatch(r"x[1-4]", fields.get("width", "")))
            and bool(re.fullmatch(r"x[1-4]", fields.get("height", ""))),
            f"{label} card rex-widget width/height must be x1..x4",
        )
    else:
        h_raw = fields.get("height", "")
        _require(
            bool(re.fullmatch(r"[0-9]{2,3}", h_raw)) and 96 <= int(h_raw) <= 960,
            f"{label} {kind!r} height must be integer 96..960, got {h_raw!r}",
        )
        if kind == "rail":
            ratio_raw = fields.get("item-ratio", "")
            m_ratio = re.fullmatch(r"([1-9][0-9]?):([1-9][0-9]?)", ratio_raw)
            _require(bool(m_ratio), f"{label} rail rex-widget missing valid item-ratio: {ratio_raw!r}")
            ratio_val = int(m_ratio.group(1)) / int(m_ratio.group(2))
            _require(
                (1.0 / 3.0) <= ratio_val <= 3.0,
                f"{label} rail rex-widget item-ratio out of range 1:3..3:1: {ratio_raw!r}",
            )
    return raw_content, fields


def _validate_rex_widget_meta(html_text: str, label: str) -> str:
    raw_content, _ = _parse_rex_widget_meta(html_text, label)
    return raw_content


def _zip_write_deterministic(zf: zipfile.ZipFile, arcname: str, data: bytes) -> None:
    info = zipfile.ZipInfo(filename=arcname, date_time=(2026, 1, 1, 0, 0, 0))
    info.compress_type = zipfile.ZIP_DEFLATED
    info.create_system = 3
    info.external_attr = 0o644 << 16
    zf.writestr(info, data)


def _validate_png_bytes(png_bytes: bytes, expected_size: tuple[int, int] = (256, 256)) -> None:
    _require(png_bytes.startswith(b"\x89PNG\r\n\x1a\n") and len(png_bytes) > 8, "avatarData is not a valid PNG")
    offset = 8
    chunks: list[tuple[bytes, bytes]] = []
    while offset < len(png_bytes):
        _require(offset + 12 <= len(png_bytes), "truncated PNG chunk header")
        length = struct.unpack(">I", png_bytes[offset : offset + 4])[0]
        tag = png_bytes[offset + 4 : offset + 8]
        data_end = offset + 8 + length
        _require(data_end + 4 <= len(png_bytes), f"truncated PNG chunk {tag!r}")
        chunk_data = png_bytes[offset + 8 : data_end]
        expected_crc = struct.unpack(">I", png_bytes[data_end : data_end + 4])[0]
        actual_crc = zlib.crc32(tag + chunk_data) & 0xFFFFFFFF
        _require(actual_crc == expected_crc, f"PNG CRC mismatch in chunk {tag!r}")
        chunks.append((tag, chunk_data))
        offset = data_end + 4

    _require(len(chunks) >= 3 and chunks[0][0] == b"IHDR" and chunks[-1][0] == b"IEND", "invalid PNG chunk structure")
    _require(sum(1 for tag, _ in chunks if tag == b"IHDR") == 1, "expected exactly one PNG IHDR chunk")
    _require(sum(1 for tag, _ in chunks if tag == b"IEND") == 1, "expected exactly one PNG IEND chunk")
    _require(len(chunks[-1][1]) == 0, "non-empty PNG IEND chunk")
    ihdr = chunks[0][1]
    _require(len(ihdr) == 13, "invalid PNG IHDR length")
    ihdr_w, ihdr_h, bit_depth, color_type, comp_method, filter_method, interlace = struct.unpack(">IIBBBBB", ihdr)
    _require((ihdr_w, ihdr_h) == expected_size, f"unexpected avatar dimensions: {ihdr_w}x{ihdr_h}")
    _require(bit_depth == 8, f"unsupported PNG bit depth: {bit_depth}")
    _require(color_type in (2, 6), f"unsupported PNG color type: {color_type}")
    _require(
        comp_method == 0 and filter_method == 0 and interlace == 0,
        f"unsupported PNG IHDR compression/filter/interlace: {(comp_method, filter_method, interlace)}",
    )

    idat_raw = b"".join(data for tag, data in chunks if tag == b"IDAT")
    _require(bool(idat_raw), "missing PNG IDAT chunks")
    try:
        decompressed = zlib.decompress(idat_raw)
    except zlib.error as exc:
        raise ValueError(f"corrupted PNG IDAT stream: {exc}") from exc
    channels = 4 if color_type == 6 else 3
    expected_raw_len = ihdr_h * (1 + ihdr_w * channels)
    _require(
        len(decompressed) == expected_raw_len,
        f"unexpected decompressed PNG scanline bytes: {len(decompressed)} != {expected_raw_len}",
    )


def validate_rex_package(
    rex_path: Path,
    expected_manifest_ver: int,
    expected_script_name: str,
    expected_icon_bytes: bytes | None = None,
    expect_html: bool | None = None,
    expected_html_names: set[str] | None = None,
    expected_base_url: str = RAW_DIST_BASE,
    expected_section_count: int = 21,
    expected_section_ids: list[str] | tuple[str, ...] | None = None,
    expected_referenced_fns: set[str] | None = None,
    expected_section_fns: dict[str, str | None] | None = None,
) -> dict:
    if expected_section_ids is not None:
        expected_id_list = list(expected_section_ids)
        _require(
            len(expected_id_list) >= 3,
            f"{rex_path.name}: expected_section_ids must contain at least 3 sections, got {len(expected_id_list)}",
        )
        _require(
            all(isinstance(sid, str) and bool(sid) for sid in expected_id_list),
            f"{rex_path.name}: expected_section_ids must contain non-empty strings",
        )
        _require(
            len(set(expected_id_list)) == len(expected_id_list),
            f"{rex_path.name}: duplicate entries in expected_section_ids",
        )
        _require(
            expected_section_count == len(expected_id_list),
            f"{rex_path.name}: expected_section_count={expected_section_count!r} does not match len(expected_section_ids)={len(expected_id_list)}",
        )
        if expected_section_fns is not None:
            _require(
                isinstance(expected_section_fns, dict),
                f"{rex_path.name}: expected_section_fns must be a dict",
            )
            _require(
                set(expected_section_fns.keys()) == set(expected_id_list),
                f"{rex_path.name}: expected_section_fns keys must match expected_section_ids",
            )
    else:
        _require(
            expected_section_fns is None,
            f"{rex_path.name}: expected_section_fns requires expected_section_ids",
        )
        expected_id_list = None
        _require(
            expected_section_count in (21, 26),
            f"{rex_path.name}: unsupported expected_section_count={expected_section_count!r}",
        )
    expected_base = _normalize_base_url(expected_base_url)
    if expect_html is True:
        target_html_names: set[str] | None = (
            set(HTML_TEMPLATE_SPECS.keys()) if expected_html_names is None else set(expected_html_names)
        )
        _require(bool(target_html_names), f"{rex_path.name}: expect_html=True requires non-empty expected_html_names")
    elif expect_html is False:
        _require(not expected_html_names, f"{rex_path.name}: expect_html=False forbids expected_html_names")
        target_html_names = set()
    else:
        target_html_names = set(expected_html_names) if expected_html_names is not None else None

    with zipfile.ZipFile(rex_path, "r") as zf:
        _require(zf.testzip() is None, f"{rex_path.name}: corrupted ZIP CRC")
        raw_names = zf.namelist()
        names = set(raw_names)
        _require(len(raw_names) == len(names), f"{rex_path.name}: duplicate ZIP entries detected")
        for req in ("rex-manifest.json", "rex-layout.json", "rex-home.json", f"rex-scripts/{expected_script_name}"):
            _require(req in names, f"{rex_path.name}: missing {req}")

        manifest = json.loads(zf.read("rex-manifest.json").decode("utf-8"))
        _require(manifest.get("format") == "video.fika.rex.home-package", "unexpected manifest format")
        _require(manifest.get("version") == expected_manifest_ver, f"manifest version mismatch: {manifest}")

        home = json.loads(zf.read("rex-home.json").decode("utf-8"))
        _require(isinstance(home.get("title"), str) and bool(home["title"].strip()), "missing rex-home title")
        _require(
            home.get("isIndependent") is False,
            f"{rex_path.name}: rex-home isIndependent must be False, got {home.get('isIndependent')!r}",
        )
        _require(
            home.get("avatar") == "avatar-22",
            f"{rex_path.name}: rex-home avatar must be 'avatar-22', got {home.get('avatar')!r}",
        )
        _require(
            isinstance(home.get("description"), str) and bool(home["description"].strip()),
            f"{rex_path.name}: missing rex-home description",
        )
        png_bytes = base64.b64decode(home["avatarData"])
        _validate_png_bytes(png_bytes, (256, 256))
        if expected_icon_bytes is not None:
            _require(png_bytes == expected_icon_bytes, f"{rex_path.name}: avatarData mismatch vs icon.png")

        script_text = zf.read(f"rex-scripts/{expected_script_name}").decode("utf-8")
        expected_platform = "tvos" if expected_script_name.endswith(".tv.js") else "ios"
        _require(
            f'const PLATFORM_TARGET = "{expected_platform}";' in script_text,
            f"{expected_script_name}: missing or mismatched PLATFORM_TARGET ({expected_platform})",
        )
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
        _require(meta_obj.get("version") == VERSION, f"{expected_script_name}: metadata version mismatch")
        _require(meta_obj.get("author") == AUTHOR, f"{expected_script_name}: metadata author mismatch")
        _require(
            isinstance(meta_obj.get("requiredVersion"), str) and bool(meta_obj["requiredVersion"].strip()),
            f"{expected_script_name}: missing requiredVersion",
        )
        _validate_asset_url(meta_obj.get("icon"), expected_base, "icon.png", f"{expected_script_name}: icon")
        _require(not meta_obj.get("globalParams"), f"{expected_script_name}: unexpected globalParams")
        modules = meta_obj.get("modules")
        _require(
            isinstance(modules, list) and len(modules) == 21,
            f"{expected_script_name}: expected 21 modules, got {len(modules) if isinstance(modules, list) else type(modules).__name__}",
        )

        modules_by_fn = {}
        seen_mod_ids: set[str] = set()
        for mod in modules:
            mod_id = mod.get("id")
            _require(isinstance(mod_id, str) and bool(mod_id.strip()), f"{expected_script_name}: empty module id")
            _require(mod_id not in seen_mod_ids, f"{expected_script_name}: duplicate module id {mod_id}")
            seen_mod_ids.add(mod_id)
            fn_name = mod.get("functionName")
            _require(isinstance(fn_name, str) and bool(fn_name), f"{expected_script_name}: empty module functionName")
            _require(fn_name not in modules_by_fn, f"{expected_script_name}: duplicate functionName {fn_name}")
            _require(
                bool(re.search(rf"(?m)^(?:async\s+)?function\s+{re.escape(fn_name)}\s*\(", script_text)),
                f"{expected_script_name}: missing JS handler function {fn_name}",
            )
            cd = mod.get("cacheDuration")
            _require(
                isinstance(cd, int) and not isinstance(cd, bool) and 60 <= cd <= 7200,
                f"{expected_script_name}: module {fn_name} cacheDuration must be int 60..7200, got {cd!r}",
            )
            modules_by_fn[fn_name] = mod

        if shutil.which("node"):
            with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8") as tmp_js:
                tmp_js.write(script_text)
                tmp_js.flush()
                proc = subprocess.run(["node", "--check", tmp_js.name], capture_output=True, text=True)
                _require(proc.returncode == 0, f"{expected_script_name}: JS syntax check failed: {proc.stderr.strip()}")

        banner_params = {p.get("name"): p for p in modules_by_fn.get("homeBanner", {}).get("params", [])}
        banner_cat = banner_params.get("category", {})
        banner_opts = banner_cat.get("enumOptions", [])
        _require(isinstance(banner_opts, list) and len(banner_opts) == 20, f"{expected_script_name}: invalid homeBanner enumOptions")
        banner_vals: list[str] = []
        for opt in banner_opts:
            oval = opt.get("value")
            _require(
                isinstance(oval, str) and oval != "homeBanner" and oval in modules_by_fn,
                f"{expected_script_name}: invalid homeBanner category option {oval!r}",
            )
            banner_vals.append(oval)
        _require(len(banner_vals) == len(set(banner_vals)), f"{expected_script_name}: duplicate homeBanner category options")
        expected_banner_set = {fn for fn in modules_by_fn if fn != "homeBanner"}
        _require(set(banner_vals) == expected_banner_set, f"{expected_script_name}: homeBanner category set mismatch")
        _require(
            banner_cat.get("value") == "recentTopRated" and banner_cat.get("value") in banner_vals,
            f"{expected_script_name}: invalid homeBanner category default {banner_cat.get('value')!r}",
        )
        cn_params = {p.get("name"): p for p in modules_by_fn.get("cnPlatformCharts", {}).get("params", [])}
        up_plist = modules_by_fn.get("upcomingReleases", {}).get("params", [])
        up_params = {p.get("name"): p for p in up_plist}
        _require(
            isinstance(up_plist, list)
            and len(up_plist) == 4
            and set(up_params.keys()) == {"page", "media_type", "days_ahead", "recent_days"},
            f"{expected_script_name}: upcomingReleases must declare exact params ['page', 'media_type', 'days_ahead', 'recent_days']",
        )
        _require(up_params["page"].get("type") == "page", f"{expected_script_name}: upcomingReleases.page must have type 'page'")
        _require(
            up_params.get("media_type", {}).get("value") == "all"
            and [o.get("value") for o in up_params.get("media_type", {}).get("enumOptions", [])] == ["all", "movie", "tv"],
            f"{expected_script_name}: upcomingReleases.media_type params mismatch",
        )
        _require(
            up_params.get("days_ahead", {}).get("value") == "45"
            and [o.get("value") for o in up_params.get("days_ahead", {}).get("enumOptions", [])] == ["30", "45", "90"],
            f"{expected_script_name}: upcomingReleases.days_ahead params mismatch",
        )
        _require(
            up_params.get("recent_days", {}).get("type") == "enumeration"
            and up_params.get("recent_days", {}).get("value") == "15"
            and [o.get("value") for o in up_params.get("recent_days", {}).get("enumOptions", [])] == ["0", "15", "30"],
            f"{expected_script_name}: upcomingReleases.recent_days params mismatch",
        )
        for up_fn in ("upcomingCnDrama", "upcomingOverseasDrama"):
            up_mod = modules_by_fn[up_fn]
            _require(up_mod.get("requiresWebView") is False, f"{expected_script_name}: {up_fn}.requiresWebView must be False")
            up_plist = up_mod.get("params", [])
            up_pmap = {p.get("name"): p for p in up_plist}
            _require(
                isinstance(up_plist, list) and len(up_plist) == 3 and set(up_pmap.keys()) == {"page", "days_ahead", "recent_days"},
                f"{expected_script_name}: {up_fn} must declare exact params ['page', 'days_ahead', 'recent_days']",
            )
            _require(up_pmap["page"].get("type") == "page", f"{expected_script_name}: {up_fn}.page must have type 'page'")
            da_param = up_pmap["days_ahead"]
            _require(
                da_param.get("type") == "enumeration" and da_param.get("value") == "45",
                f"{expected_script_name}: {up_fn}.days_ahead must default to '45'",
            )
            _require(
                da_param.get("enumOptions") == up_params.get("days_ahead", {}).get("enumOptions"),
                f"{expected_script_name}: {up_fn}.days_ahead enumOptions mismatch vs upcomingReleases",
            )
            rd_param = up_pmap["recent_days"]
            _require(
                rd_param.get("type") == "enumeration" and rd_param.get("value") == "15",
                f"{expected_script_name}: {up_fn}.recent_days must default to '15'",
            )
            _require(
                rd_param.get("enumOptions") == up_params.get("recent_days", {}).get("enumOptions"),
                f"{expected_script_name}: {up_fn}.recent_days enumOptions mismatch vs upcomingReleases",
            )
        st_mod = modules_by_fn.get("streamingReleases", {})
        _require(st_mod.get("requiresWebView") is False, f"{expected_script_name}: streamingReleases.requiresWebView must be False")
        _require(st_mod.get("cacheDuration") == 1800, f"{expected_script_name}: streamingReleases.cacheDuration must be 1800")
        st_plist = st_mod.get("params", [])
        st_params = {p.get("name"): p for p in st_plist}
        _require(
            isinstance(st_plist, list)
            and len(st_plist) == 6
            and set(st_params.keys()) == {"page", "media_type", "platform", "region", "days_ahead", "recent_days"},
            f"{expected_script_name}: streamingReleases must declare exact 6 params",
        )
        _require(st_params["page"].get("type") == "page", f"{expected_script_name}: streamingReleases.page must have type 'page'")
        _require(
            st_params["media_type"].get("value") == "all"
            and [o.get("value") for o in st_params["media_type"].get("enumOptions", [])] == ["all", "movie", "tv", "physical"],
            f"{expected_script_name}: streamingReleases.media_type mismatch",
        )
        _require(
            st_params["platform"].get("value") == "all"
            and st_params["platform"].get("belongTo") == {"paramName": "media_type", "value": ["tv"]}
            and [o.get("value") for o in st_params["platform"].get("enumOptions", [])] == ["all", "nf", "it", "amz", "bilibili"],
            f"{expected_script_name}: streamingReleases.platform mismatch",
        )
        _require(
            st_params["region"].get("value") == "US"
            and st_params["region"].get("belongTo") == {"paramName": "media_type", "value": ["all", "movie", "physical"]}
            and [o.get("value") for o in st_params["region"].get("enumOptions", [])] == ["US", "HK", "TW", "CN"],
            f"{expected_script_name}: streamingReleases.region mismatch",
        )
        _require(
            st_params["days_ahead"].get("value") == "30"
            and [o.get("value") for o in st_params["days_ahead"].get("enumOptions", [])] == ["14", "30", "60"],
            f"{expected_script_name}: streamingReleases.days_ahead mismatch",
        )
        _require(
            st_params["recent_days"].get("value") == "15"
            and [o.get("value") for o in st_params["recent_days"].get("enumOptions", [])] == ["0", "15", "30"],
            f"{expected_script_name}: streamingReleases.recent_days mismatch",
        )
        banner_conditional_specs = [
            ("platform", "tencent", {"paramName": "category", "value": ["cnPlatformCharts"]}, cn_params.get("platform", {}).get("enumOptions"), "cnPlatformCharts"),
            ("media_type", "all", {"paramName": "category", "value": ["cnPlatformCharts"]}, cn_params.get("media_type", {}).get("enumOptions"), "cnPlatformCharts"),
            ("upcoming_media_type", "all", {"paramName": "category", "value": ["upcomingReleases"]}, up_params.get("media_type", {}).get("enumOptions"), "upcomingReleases"),
            ("days_ahead", "45", {"paramName": "category", "value": ["upcomingReleases", "upcomingCnDrama", "upcomingOverseasDrama"]}, up_params.get("days_ahead", {}).get("enumOptions"), "upcomingReleases"),
            ("streaming_media_type", "all", {"paramName": "category", "value": ["streamingReleases"]}, st_params.get("media_type", {}).get("enumOptions"), "streamingReleases"),
            ("streaming_platform", "all", {"paramName": "category", "value": ["streamingReleases"]}, st_params.get("platform", {}).get("enumOptions"), "streamingReleases"),
            ("streaming_region", "US", {"paramName": "category", "value": ["streamingReleases"]}, st_params.get("region", {}).get("enumOptions"), "streamingReleases"),
            ("streaming_days_ahead", "30", {"paramName": "category", "value": ["streamingReleases"]}, st_params.get("days_ahead", {}).get("enumOptions"), "streamingReleases"),
        ]
        for bp_name, exp_default, exp_belong, exp_opts, src_mod in banner_conditional_specs:
            bp = banner_params.get(bp_name)
            _require(isinstance(bp, dict), f"{expected_script_name}: homeBanner missing {bp_name} param")
            _require(bp.get("type") == "enumeration", f"{expected_script_name}: homeBanner.{bp_name} must be enumeration")
            _require(bp.get("value") == exp_default, f"{expected_script_name}: homeBanner.{bp_name} default mismatch")
            _require(
                bp.get("belongTo") == exp_belong,
                f"{expected_script_name}: homeBanner.{bp_name} belongTo mismatch: {bp.get('belongTo')!r}",
            )
            _require(
                bp.get("enumOptions") == exp_opts,
                f"{expected_script_name}: homeBanner.{bp_name} enumOptions mismatch vs {src_mod}",
            )

        layout = json.loads(zf.read("rex-layout.json").decode("utf-8"))
        _require(
            isinstance(layout, list) and len(layout) == expected_section_count,
            f"{rex_path.name}: expected {expected_section_count} layout sections, got {len(layout) if isinstance(layout, list) else type(layout).__name__}",
        )

        seen_section_ids: set[str] = set()
        seen_item_ids: set[str] = set()
        referenced_fns: set[str] = set()
        banner_count = 0
        native_continue_count = 0
        content_row_count = 0
        valid_content_styles = {"fullWidthPoster", "backdropFeature", "fullWidthBackdrop"}
        tpl_bindings: dict[str, list[tuple[str, str, list]]] = {}

        for section in layout:
            sec_id = section.get("id")
            _require(isinstance(sec_id, str) and bool(sec_id), f"{rex_path.name}: missing section id")
            _require(sec_id != "row-1-recent-updates", f"{rex_path.name}: legacy row-1-recent-updates present")
            _require(sec_id not in seen_section_ids, f"{rex_path.name}: duplicate section id {sec_id}")
            seen_section_ids.add(sec_id)

            items = section.get("items")
            _require(isinstance(items, list) and len(items) > 0, f"{rex_path.name}: empty items in section {sec_id}")

            for item in items:
                item_id = item.get("id")
                _require(isinstance(item_id, str) and bool(item_id), f"{rex_path.name}: missing item id in {sec_id}")
                _require(item_id not in seen_item_ids, f"{rex_path.name}: duplicate item id {item_id}")
                seen_item_ids.add(item_id)

                if sec_id == "home-continue":
                    native_continue_count += 1
                    _require(
                        item.get("style") == "fullWidthWatchProgress",
                        f"{rex_path.name}: home-continue invalid style {item.get('style')!r}",
                    )
                    _require(
                        item.get("gridSize") == [-1, 2],
                        f"{rex_path.name}: home-continue invalid gridSize {item.get('gridSize')!r}",
                    )
                    _require(
                        item.get("params") == [{"key": "type", "value": "history"}],
                        f"{rex_path.name}: home-continue invalid params {item.get('params')!r}",
                    )
                    _require("htmlTemplate" not in item, f"{rex_path.name}: native home-continue must not contain htmlTemplate")
                    for empty_field in ("functionId", "widgetId", "widgetBundleId", "widgetURL"):
                        _require(not item.get(empty_field), f"{rex_path.name}: native home-continue must not set {empty_field}")
                    continue

                fn = item.get("functionId")
                _require(isinstance(fn, str) and bool(fn), f"{rex_path.name}: empty functionId on item {item_id}")
                _require(fn in modules_by_fn, f"{rex_path.name}: unknown functionId {fn}")
                referenced_fns.add(fn)
                _require(item.get("widgetId") == meta_obj["id"], f"{rex_path.name}: widgetId mismatch on {fn}")
                _require(item.get("widgetBundleId") == meta_obj["id"], f"{rex_path.name}: widgetBundleId mismatch on {fn}")
                _validate_asset_url(
                    item.get("widgetURL"),
                    expected_base,
                    expected_script_name,
                    f"{rex_path.name}: widgetURL ({fn})",
                )

                mod_params = {p.get("name"): p for p in modules_by_fn[fn].get("params", [])}
                seen_lp_keys: set[str] = set()
                for lp in item.get("params", []):
                    pkey = lp.get("key")
                    pval = lp.get("value")
                    _require(pkey not in seen_lp_keys, f"{rex_path.name}: {fn} duplicate layout param {pkey!r}")
                    seen_lp_keys.add(pkey)
                    _require(pkey in mod_params, f"{rex_path.name}: {fn} layout param {pkey!r} not in WidgetMetadata")
                    spec = mod_params[pkey]
                    if spec.get("type") == "enumeration":
                        valid_vals = {opt.get("value") for opt in spec.get("enumOptions", [])}
                        _require(pval in valid_vals, f"{rex_path.name}: {fn} param {pkey}={pval!r} not in {valid_vals}")

                style = item.get("style")
                grid_size = item.get("gridSize")
                if sec_id == "home-banner":
                    banner_count += 1
                    _require(fn == "homeBanner", f"{rex_path.name}: home-banner must use homeBanner, got {fn!r}")
                    _require(style == "banner", f"{rex_path.name}: home-banner invalid style {style!r}")
                    _require(grid_size == [-1, 3], f"{rex_path.name}: home-banner invalid gridSize {grid_size!r}")
                    _require("htmlTemplate" not in item, f"{rex_path.name}: home-banner must not contain htmlTemplate")
                    continue

                content_row_count += 1
                _require(style in valid_content_styles, f"{rex_path.name}: invalid content style {style!r} on {sec_id}")
                _require(
                    isinstance(grid_size, list)
                    and len(grid_size) == 2
                    and all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in grid_size)
                    and grid_size[0] == -1
                    and grid_size[1] > 0,
                    f"{rex_path.name}: invalid content gridSize {grid_size!r} on {sec_id}",
                )

                if expect_html is False:
                    _require("htmlTemplate" not in item, f"{rex_path.name}: native layout {sec_id} must not contain htmlTemplate")
                else:
                    tpl = item.get("htmlTemplate")
                    if expect_html is True:
                        _require(isinstance(tpl, str) and bool(tpl), f"{rex_path.name}: missing htmlTemplate on {fn}")
                        _require(
                            tpl in target_html_names,
                            f"{rex_path.name}: htmlTemplate {tpl!r} on {fn} not in {sorted(target_html_names)}",
                        )
                    elif "htmlTemplate" in item:
                        _require(isinstance(tpl, str) and bool(tpl), f"{rex_path.name}: invalid htmlTemplate {tpl!r} on {fn}")
                        if target_html_names is not None:
                            _require(
                                tpl in target_html_names,
                                f"{rex_path.name}: htmlTemplate {tpl!r} on {fn} not in {sorted(target_html_names)}",
                            )
                    if isinstance(tpl, str) and tpl:
                        _require(f"rex-html/{tpl}" in names, f"{rex_path.name}: missing rex-html/{tpl}")
                        tpl_bindings.setdefault(tpl, []).append((sec_id, style, grid_size))
                        if tpl == "standard-poster.html":
                            _require(
                                style == "fullWidthPoster",
                                f"{rex_path.name}: {sec_id} with standard-poster.html must use style 'fullWidthPoster', got {style!r}",
                            )
                            _require(
                                grid_size == [-1, 2.3],
                                f"{rex_path.name}: {sec_id} with standard-poster.html must use gridSize [-1, 2.3], got {grid_size!r}",
                            )

        expected_content_rows = expected_section_count - 2
        _require(banner_count == 1, f"{rex_path.name}: expected 1 home-banner item, got {banner_count}")
        _require(native_continue_count == 1, f"{rex_path.name}: expected 1 native home-continue item, got {native_continue_count}")
        _require(
            content_row_count == expected_content_rows,
            f"{rex_path.name}: expected {expected_content_rows} content rows, got {content_row_count}",
        )
        if expected_id_list is not None:
            actual_section_ids = [sec.get("id") for sec in layout]
            _require(
                actual_section_ids == expected_id_list,
                f"{rex_path.name}: layout section IDs mismatch: expected {expected_id_list}, got {actual_section_ids}",
            )
            for sec in layout:
                _require(
                    sec.get("isActive") is True,
                    f"{rex_path.name}: section {sec.get('id')!r} must have isActive=True",
                )
            if expected_section_fns is not None:
                for sec in layout:
                    sec_id = sec.get("id")
                    exp_fn = expected_section_fns[sec_id]
                    sec_items = sec.get("items", [])
                    _require(len(sec_items) == 1, f"{rex_path.name}: section {sec_id!r} must have exactly 1 item")
                    actual_fn = sec_items[0].get("functionId") or None
                    _require(
                        actual_fn == exp_fn,
                        f"{rex_path.name}: section {sec_id!r} functionId mismatch: expected {exp_fn!r}, got {actual_fn!r}",
                    )
            if expected_referenced_fns is not None:
                _require(
                    referenced_fns == expected_referenced_fns,
                    f"{rex_path.name}: referenced_fns mismatch: expected {sorted(expected_referenced_fns)}, got {sorted(referenced_fns)}",
                )
        else:
            sections_by_id = {sec.get("id"): sec for sec in layout}
            upcoming_row_specs = [
                ("row-16-upcoming", "row-16-upcoming-card", "upcomingReleases", "即将上映 · 电影", {"media_type": "movie", "days_ahead": "45"}),
                ("row-17-upcoming-cn-drama", "row-17-upcoming-cn-drama-card", "upcomingCnDrama", "即将开播 · 国产剧", {"days_ahead": "45"}),
                ("row-18-upcoming-overseas-drama", "row-18-upcoming-overseas-drama-card", "upcomingOverseasDrama", "即将开播 · 外国剧", {"days_ahead": "45"}),
                ("row-19-streaming-releases", "row-19-streaming-releases-card", "streamingReleases", "数字发行 · 流媒体开播", {"media_type": "movie", "region": "US", "days_ahead": "30", "recent_days": "15"}),
            ]
            for req_sec_id, req_item_id, req_fn, req_title, req_params in upcoming_row_specs:
                sec = sections_by_id.get(req_sec_id)
                _require(sec is not None, f"{rex_path.name}: missing required section {req_sec_id}")
                _require(
                    sec.get("title") == req_title,
                    f"{rex_path.name}: {req_sec_id} title mismatch: expected {req_title!r}, got {sec.get('title')!r}",
                )
                _require(sec.get("isActive") is True, f"{rex_path.name}: {req_sec_id} must have isActive=True")
                sec_items = sec.get("items", [])
                _require(len(sec_items) == 1, f"{rex_path.name}: {req_sec_id} must have exactly 1 item")
                it = sec_items[0]
                _require(
                    it.get("id") == req_item_id,
                    f"{rex_path.name}: {req_sec_id} item id mismatch: expected {req_item_id!r}, got {it.get('id')!r}",
                )
                _require(
                    it.get("title") == req_title,
                    f"{rex_path.name}: {req_sec_id} item title mismatch: expected {req_title!r}, got {it.get('title')!r}",
                )
                _require(
                    it.get("functionId") == req_fn,
                    f"{rex_path.name}: {req_sec_id} must use functionId {req_fn!r}, got {it.get('functionId')!r}",
                )
                param_map = {lp.get("key"): lp.get("value") for lp in it.get("params", [])}
                _require(
                    param_map == req_params,
                    f"{rex_path.name}: {req_sec_id} params mismatch: expected {req_params!r}, got {param_map!r}",
                )

            if expected_section_count == 21:
                expected_fns = set(modules_by_fn.keys()) - {"cnPlatformCharts"}
                _require(
                    referenced_fns == expected_fns,
                    f"{rex_path.name}: 21-section layout must cover {sorted(expected_fns)}, missing={expected_fns - referenced_fns}, extra={referenced_fns - expected_fns}",
                )
                _require(
                    [sec.get("id") for sec in layout[-4:]] == [s[0] for s in upcoming_row_specs],
                    f"{rex_path.name}: last 4 sections must be {[s[0] for s in upcoming_row_specs]}",
                )
            else:
                expected_fns = set(modules_by_fn.keys())
                _require(
                    referenced_fns == expected_fns,
                    f"{rex_path.name}: 26-section layout must cover all 21 modules, missing={expected_fns - referenced_fns}",
                )
                _require(
                    [sec.get("id") for sec in layout[-9:-5]] == [s[0] for s in upcoming_row_specs],
                    f"{rex_path.name}: sections 18-21 must be {[s[0] for s in upcoming_row_specs]}",
                )
                appended_rows = layout[-5:]
                expected_row_ids = [
                    "row-17-cn-tencent",
                    "row-18-cn-iqiyi",
                    "row-19-cn-youku",
                    "row-20-cn-mgtv",
                    "row-21-cn-bilibili",
                ]
                _require(
                    [sec.get("id") for sec in appended_rows] == expected_row_ids,
                    f"{rex_path.name}: expected appended CN platform rows {expected_row_ids}, got {[sec.get('id') for sec in appended_rows]}",
                )
                cn_platforms: list[str] = []
                expected_cn_specs = [
                    ("row-17-cn-tencent", "row-17-cn-tencent-card", "tencent", "all"),
                    ("row-18-cn-iqiyi", "row-18-cn-iqiyi-card", "iqiyi", "all"),
                    ("row-19-cn-youku", "row-19-cn-youku-card", "youku", "all"),
                    ("row-20-cn-mgtv", "row-20-cn-mgtv-card", "mgtv", "all"),
                    ("row-21-cn-bilibili", "row-21-cn-bilibili-card", "bilibili", "anime"),
                ]
                for sec, (exp_row_id, exp_card_id, exp_plat, exp_mt) in zip(appended_rows, expected_cn_specs):
                    _require(sec.get("isActive") is True, f"{rex_path.name}: {sec.get('id')} must have isActive=True")
                    sec_items = sec.get("items", [])
                    _require(len(sec_items) == 1, f"{rex_path.name}: {sec.get('id')} must have exactly 1 item")
                    it = sec_items[0]
                    _require(
                        it.get("id") == exp_card_id,
                        f"{rex_path.name}: {exp_row_id} card id mismatch: expected {exp_card_id!r}, got {it.get('id')!r}",
                    )
                    _require(
                        it.get("functionId") == "cnPlatformCharts",
                        f"{rex_path.name}: {sec.get('id')} must use functionId 'cnPlatformCharts', got {it.get('functionId')!r}",
                    )
                    _require(
                        it.get("name") == "私人影院 (iOS)"
                        and it.get("count") == 0
                        and it.get("iconUrl") == ""
                        and it.get("subtitle") == "",
                        f"{rex_path.name}: {sec.get('id')} item metadata fields mismatch",
                    )
                    param_map = {lp.get("key"): lp.get("value") for lp in it.get("params", [])}
                    _require(
                        param_map == {"platform": exp_plat, "media_type": exp_mt},
                        f"{rex_path.name}: {exp_row_id} params mismatch: expected {{platform={exp_plat!r}, media_type={exp_mt!r}}}, got {param_map!r}",
                    )
                    cn_platforms.append(param_map.get("platform"))
                expected_platforms = ["tencent", "iqiyi", "youku", "mgtv", "bilibili"]
                _require(
                    cn_platforms == expected_platforms and len(set(cn_platforms)) == 5,
                    f"{rex_path.name}: appended CN platform rows must cover all 5 distinct CN platforms {expected_platforms}, got {cn_platforms}",
                )
        html_members = sorted(n for n in names if n.startswith("rex-html/"))
        if expect_html is True or target_html_names is not None:
            expected_member_paths = sorted(f"rex-html/{name}" for name in target_html_names)
            _require(
                html_members == expected_member_paths,
                f"{rex_path.name}: expected rex-html entries {expected_member_paths}, got {html_members}",
            )
        elif expect_html is False:
            _require(len(html_members) == 0, f"{rex_path.name}: unexpected rex-html templates in native package: {html_members}")
        if expected_id_list is not None and html_members:
            bundled_html_names = {hm.removeprefix("rex-html/") for hm in html_members}
            _require(
                set(tpl_bindings.keys()) == bundled_html_names,
                f"{rex_path.name}: bundled HTML templates {sorted(bundled_html_names)} must match layout-referenced templates {sorted(tpl_bindings.keys())}",
            )

        has_node = bool(shutil.which("node"))
        for hm in html_members:
            html_bytes = zf.read(hm)
            _require(
                len(html_bytes) <= 32768,
                f"{rex_path.name}:{hm} exceeds 32768 UTF-8 bytes ({len(html_bytes)})",
            )
            html_text = html_bytes.decode("utf-8")
            leftover = re.findall(r"__[A-Z0-9_]+__", html_text)
            _require(not leftover, f"{rex_path.name}:{hm} unresolved placeholders: {leftover}")
            _require("backdrop-filter" not in html_text.lower(), f"{rex_path.name}:{hm} must not use backdrop-filter")
            _require("calc(" not in html_text.lower(), f"{rex_path.name}:{hm} must not use CSS calc()")
            widget_meta_content, widget_fields = _parse_rex_widget_meta(html_text, f"{rex_path.name}:{hm}")
            tpl_name = hm.removeprefix("rex-html/")
            kind = widget_fields.get("type", "")
            if tpl_name in HTML_TEMPLATE_SPECS:
                _require(
                    kind == "rail",
                    f"{rex_path.name}:{hm} large card template must declare rex-widget type='rail', got {kind!r}",
                )
            for bound_sec, bound_style, bound_grid in tpl_bindings.get(tpl_name, []):
                is_rail_row = (bound_style in valid_content_styles) or (
                    isinstance(bound_grid, list) and len(bound_grid) == 2 and bound_grid[0] == -1
                )
                if is_rail_row:
                    _require(
                        kind in {"rail", "poster-full", "poster-compact", "poster-square", "poster-wide"},
                        f"{rex_path.name}:{hm} bound by rail section {bound_sec} ({bound_style}, {bound_grid}) cannot use rex-widget type={kind!r}",
                    )
            if hm == "rex-html/standard-poster.html":
                _require(
                    widget_meta_content.strip() == "type=poster-full",
                    f"{rex_path.name}:{hm} rex-widget content must be 'type=poster-full', got {widget_meta_content!r}",
                )
            m_style = re.search(r"<style>([\s\S]*?)</style>", html_text, re.IGNORECASE)
            _require(bool(m_style), f"{rex_path.name}:{hm} missing <style> block")
            for pill_body in re.findall(r"\.pill[^{]*\{([^}]*)\}", m_style.group(1)):
                _require(
                    not re.search(r"text-overflow\s*:\s*ellipsis", pill_body, re.IGNORECASE),
                    f"{rex_path.name}:{hm} .pill rule must not use text-overflow:ellipsis",
                )
            m_js = re.search(r"<script>([\s\S]*?)</script>", html_text)
            _require(bool(m_js), f"{rex_path.name}:{hm} missing inline <script>")
            if has_node:
                with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8") as tmp_tpl_js:
                    tmp_tpl_js.write(m_js.group(1))
                    tmp_tpl_js.flush()
                    proc = subprocess.run(["node", "--check", tmp_tpl_js.name], capture_output=True, text=True)
                    _require(proc.returncode == 0, f"{rex_path.name}:{hm} JS syntax check failed: {proc.stderr.strip()}")

        return meta_obj


def validate_fwd_index(
    fwd_path: Path,
    expected_metas: dict | None = None,
    expected_base_url: str = RAW_DIST_BASE,
) -> dict:
    expected_base = _normalize_base_url(expected_base_url)
    fwd_obj = json.loads(fwd_path.read_text(encoding="utf-8"))
    _require(isinstance(fwd_obj, dict), "cinema.fwd must be a JSON object")
    _require(isinstance(fwd_obj.get("title"), str) and bool(fwd_obj["title"].strip()), "cinema.fwd missing title")
    _require(isinstance(fwd_obj.get("description"), str) and bool(fwd_obj["description"].strip()), "cinema.fwd missing description")
    _validate_asset_url(fwd_obj.get("icon"), expected_base, "icon.png", "cinema.fwd: icon")
    widgets = fwd_obj.get("widgets")
    _require(isinstance(widgets, list) and len(widgets) == 2, f"cinema.fwd must contain 2 widgets, got {widgets}")

    expected_scripts = {
        "jcc.private.cinema": "jcc.private.cinema.js",
        "jcc.private.cinema.tv": "jcc.private.cinema.tv.js",
    }
    if expected_metas is not None:
        _require(
            set(expected_metas.keys()) == set(expected_scripts.keys()),
            f"cinema.fwd incomplete expected_metas: {sorted(expected_metas.keys())}",
        )
    seen_ids: set[str] = set()
    for w in widgets:
        for req_key in ("id", "title", "description", "requiredVersion", "version", "author", "url"):
            _require(isinstance(w.get(req_key), str) and bool(w[req_key]), f"cinema.fwd widget missing {req_key}")
        wid = w["id"]
        _require(wid in expected_scripts, f"cinema.fwd unexpected widget id: {wid!r}")
        _require(wid not in seen_ids, f"cinema.fwd duplicate widget id: {wid!r}")
        seen_ids.add(wid)
        _require(w["version"] == VERSION, f"cinema.fwd widget version mismatch: {w['version']!r}")
        _require(w["author"] == AUTHOR, f"cinema.fwd widget author mismatch: {w['author']!r}")
        _validate_asset_url(w.get("url"), expected_base, expected_scripts[wid], f"cinema.fwd ({wid})")
        if expected_metas is not None:
            meta = expected_metas[wid]
            for cmp_key in ("title", "description", "requiredVersion", "version", "author"):
                _require(
                    w[cmp_key] == meta.get(cmp_key),
                    f"cinema.fwd {wid}.{cmp_key} mismatch vs WidgetMetadata",
                )
    _require(seen_ids == set(expected_scripts.keys()), f"cinema.fwd incomplete widget set: {seen_ids}")
    return fwd_obj


def _atomic_swap_files(swap_pairs: list[tuple[Path, Path]], backup_dir: Path) -> None:
    """Replace staged output pairs into dst paths, restoring backups and surfacing rollback errors on failure."""
    backup_dir.mkdir(exist_ok=True)
    applied: list[tuple[Path, Path | None]] = []
    try:
        for src, dst in swap_pairs:
            backup_path = None
            if dst.exists():
                backup_path = backup_dir / dst.name
                shutil.copy2(dst, backup_path)
            os.replace(src, dst)
            applied.append((dst, backup_path))
    except OSError as swap_err:
        rollback_errors: list[str] = []
        for dst, backup_path in reversed(applied):
            try:
                if backup_path is not None and backup_path.exists():
                    os.replace(backup_path, dst)
                elif dst.exists():
                    dst.unlink()
            except OSError as rb_err:
                rollback_errors.append(f"{dst.name}: {rb_err}")
        if rollback_errors:
            raise OSError(
                f"dist swap failed ({swap_err}); rollback errors: {'; '.join(rollback_errors)}"
            ) from swap_err
        raise


def _rewrite_layout_widget_urls(layout_obj: list, script_url: str) -> list:
    """Update non-native script items in-memory to point at the chosen script_url."""
    for section in layout_obj:
        sec_id = section.get("id")
        for item in section.get("items", []):
            if sec_id == "home-continue" and item.get("style") == "fullWidthWatchProgress":
                continue
            item["widgetURL"] = script_url
    return layout_obj


def _apply_standard_poster_cards(layout_obj: list) -> list:
    """Apply standard-poster.html card settings to content rows while keeping home-banner and home-continue native."""
    for section in layout_obj:
        sec_id = section.get("id")
        for item in section.get("items", []):
            if sec_id == "home-banner":
                item.pop("htmlTemplate", None)
                item["gridSize"] = [-1, 3]
                continue
            if sec_id == "home-continue" and item.get("style") == "fullWidthWatchProgress":
                item.pop("htmlTemplate", None)
                item["gridSize"] = [-1, 2]
                continue
            item["style"] = "fullWidthPoster"
            item["gridSize"] = [-1, 2.3]
            item["htmlTemplate"] = "standard-poster.html"
    return layout_obj


def _make_ios_standard_layout(layout_obj: list) -> list:
    """Derive standard-size vertical-poster HTML card iOS layout (26 sections with 5 appended CN platform rows) from layout-ios.json."""
    _apply_standard_poster_cards(layout_obj)

    cn_platform_rows = [
        ("row-17-cn-tencent", "腾讯视频 · 热门精选", "row-17-cn-tencent-card", "tencent", "all"),
        ("row-18-cn-iqiyi", "爱奇艺 · 热门精选", "row-18-cn-iqiyi-card", "iqiyi", "all"),
        ("row-19-cn-youku", "优酷 · 热门精选", "row-19-cn-youku-card", "youku", "all"),
        ("row-20-cn-mgtv", "芒果 TV · 热门精选", "row-20-cn-mgtv-card", "mgtv", "all"),
        ("row-21-cn-bilibili", "哔哩哔哩 · 番剧与国创", "row-21-cn-bilibili-card", "bilibili", "anime"),
    ]
    for row_id, title, item_id, platform_val, media_type_val in cn_platform_rows:
        layout_obj.append(
            {
                "id": row_id,
                "title": title,
                "items": [
                    {
                        "name": "私人影院 (iOS)",
                        "functionId": "cnPlatformCharts",
                        "widgetId": "jcc.private.cinema",
                        "title": title,
                        "id": item_id,
                        "subtitle": "",
                        "htmlTemplate": "standard-poster.html",
                        "gridSize": [-1, 2.3],
                        "params": [
                            {"key": "platform", "value": platform_val},
                            {"key": "media_type", "value": media_type_val},
                        ],
                        "widgetURL": f"{RAW_DIST_BASE}/jcc.private.cinema.js",
                        "iconUrl": "",
                        "style": "fullWidthPoster",
                        "count": 0,
                        "widgetBundleId": "jcc.private.cinema",
                    }
                ],
                "isActive": True,
            }
        )
    return layout_obj


def _make_lite_layout(layout_obj: list, section_ids: tuple[str, ...] = LITE_SECTION_IDS) -> list:
    """Deep-copy and filter layout_obj to strictly preserve the requested section_ids order."""
    if not isinstance(layout_obj, list):
        raise ValueError(f"layout_obj must be a list, got {type(layout_obj).__name__}")
    req_ids = list(section_ids)
    if len(set(req_ids)) != len(req_ids):
        raise ValueError("duplicate section IDs in section_ids")
    required = set(req_ids)
    matched: dict[str, dict] = {}
    for section in layout_obj:
        if not isinstance(section, dict):
            continue
        sec_id = section.get("id")
        if isinstance(sec_id, str) and sec_id in required:
            if sec_id in matched:
                raise ValueError(f"duplicate required section id in layout: {sec_id!r}")
            matched[sec_id] = section
    missing = [sid for sid in req_ids if sid not in matched]
    if missing:
        raise ValueError(f"missing required section ids in layout: {missing}")
    return [copy.deepcopy(matched[sid]) for sid in req_ids]


def _make_ios_standard_lite_layout(layout_obj: list) -> list:
    """Derive standard-size vertical-poster HTML card iOS Lite layout (7 sections) from layout-ios.json."""
    return _apply_standard_poster_cards(_make_lite_layout(layout_obj))


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Build dual-platform Rex Home Packages for 私人影院.")
    parser.add_argument(
        "--base-url",
        default=RAW_DIST_BASE,
        help=f"HTTPS base URL for dist assets and layout widgetURL (default: {RAW_DIST_BASE})",
    )
    parser.add_argument(
        "--out-dir",
        default=str(DIST_DIR),
        help=f"Output directory for generated artifacts (default: {DIST_DIR})",
    )
    parser.add_argument(
        "--clean-legacy",
        action="store_true",
        help="Remove legacy versioned jcc-private-cinema-v*-*.rex files in out-dir (off by default)",
    )
    return parser.parse_args(argv)


def load_engine_core() -> str:
    """Assemble engine parts deterministically in fixed order."""
    if not ENGINE_DIR.is_dir():
        raise FileNotFoundError(f"Engine directory not found: {ENGINE_DIR}")
    actual_files = {p.name for p in ENGINE_DIR.iterdir() if p.is_file() and p.suffix == ".js"}
    expected_files = set(ENGINE_PARTS)
    if len(expected_files) != len(ENGINE_PARTS):
        raise ValueError("ENGINE_PARTS contains duplicate filenames")
    if actual_files != expected_files:
        missing = sorted(expected_files - actual_files)
        extra = sorted(actual_files - expected_files)
        raise ValueError(f"Engine module mismatch: missing={missing}, extra={extra}")
    chunks = []
    for name in ENGINE_PARTS:
        with (ENGINE_DIR / name).open("r", encoding="utf-8", newline="") as fh:
            chunks.append(fh.read())
    return "".join(chunks)


def main(argv: list[str] | None = None) -> None:
    args = parse_args(argv)
    base_url = _normalize_base_url(args.base_url)
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    engine_core = load_engine_core()
    base_card_html = HTML_BASE_TEMPLATE.read_text(encoding="utf-8")
    standard_card_html = HTML_STANDARD_TEMPLATE.read_bytes()
    if CUSTOM_ICON_PATH.exists():
        icon_bytes = CUSTOM_ICON_PATH.read_bytes()
        _validate_png_bytes(icon_bytes, (256, 256))
    else:
        icon_bytes = generate_dark_cinema_icon_png(256)
    icon_b64 = base64.b64encode(icon_bytes).decode("ascii")

    specs = [
        {
            "platform": "ios",
            "manifest_version": 2,
            "script_name": "jcc.private.cinema.js",
            "rex_name": "jcc-private-cinema-iOS.rex",
            "layout_file": SRC_DIR / "layout-ios.json",
            "expected_section_count": 21,
            "home_title": "私人影院 (iOS)",
            "home_desc": f"作者：{AUTHOR}｜v{VERSION} iOS 暗夜鎏金版：19大精品分类 + 防403豆瓣高命中 + 双源全集判定",
            "expect_html": True,
            "expected_html_names": set(HTML_TEMPLATE_SPECS.keys()),
            "html_files": {
                tpl_name: render_html_template(tpl_name, base_card_html)
                for tpl_name in ("template-1.html", "template-2.html", "template-3.html")
            },
        },
        {
            "platform": "ios",
            "manifest_version": 2,
            "script_name": "jcc.private.cinema.js",
            "rex_name": "jcc-private-cinema-iOS-standard.rex",
            "layout_file": SRC_DIR / "layout-ios.json",
            "layout_transform": _make_ios_standard_layout,
            "expected_section_count": 26,
            "home_title": "私人影院 (iOS 常规版)",
            "home_desc": f"作者：{AUTHOR}｜v{VERSION} iOS 鎏金标准卡版：常规3列竖版海报 + 豆瓣/TMDB评分、集数与日期题材 + 19大精品分类 + 国内五大流媒体平台热榜",
            "expect_html": True,
            "expected_html_names": {"standard-poster.html"},
            "html_files": {"standard-poster.html": standard_card_html},
        },
        {
            "platform": "tvos",
            "manifest_version": 1,
            "script_name": "jcc.private.cinema.tv.js",
            "rex_name": "jcc-private-cinema-tvOS.rex",
            "layout_file": SRC_DIR / "layout-tvos.json",
            "expected_section_count": 21,
            "home_title": "私人影院 (tvOS)",
            "home_desc": f"作者：{AUTHOR}｜v{VERSION} Apple TV 巨幕版：19大精品分类 + 防403豆瓣高命中 + 双源全集判定",
            "expect_html": False,
            "expected_html_names": set(),
            "html_files": {},
        },
        {
            "platform": "ios",
            "manifest_version": 2,
            "script_name": "jcc.private.cinema.js",
            "rex_name": "jcc-private-cinema-iOS-lite.rex",
            "layout_file": SRC_DIR / "layout-ios.json",
            "layout_transform": _make_lite_layout,
            "expected_section_count": len(LITE_SECTION_IDS),
            "expected_section_ids": LITE_SECTION_IDS,
            "expected_referenced_fns": LITE_REFERENCED_FNS,
            "expected_section_fns": LITE_SECTION_FNS,
            "home_title": "私人影院 (iOS 精简版)",
            "home_desc": f"作者：{AUTHOR}｜v{VERSION} iOS 暗夜鎏金精简版：默认7排核心片单，内置全量21模块按需自由添加",
            "expect_html": True,
            "expected_html_names": {"template-1.html", "template-3.html"},
            "html_files": {
                tpl_name: render_html_template(tpl_name, base_card_html)
                for tpl_name in ("template-1.html", "template-3.html")
            },
        },
        {
            "platform": "ios",
            "manifest_version": 2,
            "script_name": "jcc.private.cinema.js",
            "rex_name": "jcc-private-cinema-iOS-standard-lite.rex",
            "layout_file": SRC_DIR / "layout-ios.json",
            "layout_transform": _make_ios_standard_lite_layout,
            "expected_section_count": len(LITE_SECTION_IDS),
            "expected_section_ids": LITE_SECTION_IDS,
            "expected_referenced_fns": LITE_REFERENCED_FNS,
            "expected_section_fns": LITE_SECTION_FNS,
            "home_title": "私人影院 (iOS 常规精简版)",
            "home_desc": f"作者：{AUTHOR}｜v{VERSION} iOS 鎏金标准卡精简版：默认7排核心片单，内置全量21模块按需自由添加",
            "expect_html": True,
            "expected_html_names": {"standard-poster.html"},
            "html_files": {"standard-poster.html": standard_card_html},
        },
        {
            "platform": "tvos",
            "manifest_version": 1,
            "script_name": "jcc.private.cinema.tv.js",
            "rex_name": "jcc-private-cinema-tvOS-lite.rex",
            "layout_file": SRC_DIR / "layout-tvos.json",
            "layout_transform": _make_lite_layout,
            "expected_section_count": len(LITE_SECTION_IDS),
            "expected_section_ids": LITE_SECTION_IDS,
            "expected_referenced_fns": LITE_REFERENCED_FNS,
            "expected_section_fns": LITE_SECTION_FNS,
            "home_title": "私人影院 (tvOS 精简版)",
            "home_desc": f"作者：{AUTHOR}｜v{VERSION} Apple TV 巨幕精简版：默认7排核心片单，内置全量21模块按需自由添加",
            "expect_html": False,
            "expected_html_names": set(),
            "html_files": {},
        },
    ]

    with _out_dir_lock(out_dir), tempfile.TemporaryDirectory(prefix=".rex_stage_", dir=out_dir) as tmp:
        stage_dir = Path(tmp)
        generated_scripts: dict[str, tuple[str, str, dict, Path]] = {}
        script_swaps: list[tuple[Path, Path]] = []
        rex_swaps: list[tuple[Path, Path]] = []
        rex_report: list[tuple[Path, Path]] = []
        fwd_widgets = []
        expected_metas = {}

        icon_stage = stage_dir / "icon.png"
        icon_stage.write_bytes(icon_bytes)

        for spec in specs:
            script_name = spec["script_name"]
            script_url = f"{base_url}/{script_name}"
            if script_name not in generated_scripts:
                script_code, meta = generate_script(spec["platform"], engine_core, base_url=base_url)
                script_stage = stage_dir / script_name
                script_stage.write_text(script_code, encoding="utf-8")
                generated_scripts[script_name] = (spec["platform"], script_code, meta, script_stage)
                script_swaps.append((script_stage, out_dir / script_name))
                fwd_widgets.append(
                    {
                        "id": meta["id"],
                        "title": meta["title"],
                        "description": meta["description"],
                        "requiredVersion": meta["requiredVersion"],
                        "version": meta["version"],
                        "author": meta["author"],
                        "url": script_url,
                    }
                )
            else:
                cached_platform, script_code, meta, script_stage = generated_scripts[script_name]
                _require(
                    cached_platform == spec["platform"],
                    f"{spec['rex_name']}: script {script_name} platform mismatch ({spec['platform']} != {cached_platform})",
                )

            manifest_bytes = json.dumps(
                {"format": "video.fika.rex.home-package", "version": spec["manifest_version"]},
                ensure_ascii=False,
                separators=(",", ":"),
            ).encode("utf-8")
            layout_obj = json.loads(spec["layout_file"].read_text(encoding="utf-8"))
            if "layout_transform" in spec:
                layout_obj = spec["layout_transform"](layout_obj)
            layout_obj = _rewrite_layout_widget_urls(layout_obj, script_url)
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
                _zip_write_deterministic(zf, "rex-manifest.json", manifest_bytes)
                _zip_write_deterministic(zf, "rex-layout.json", layout_bytes)
                _zip_write_deterministic(zf, "rex-home.json", home_bytes)
                _zip_write_deterministic(zf, f"rex-scripts/{script_name}", script_code.encode("utf-8"))
                for html_name, html_bytes in spec["html_files"].items():
                    _zip_write_deterministic(zf, f"rex-html/{html_name}", html_bytes)

            meta_obj = validate_rex_package(
                rex_stage,
                spec["manifest_version"],
                script_name,
                expected_icon_bytes=icon_bytes,
                expect_html=spec["expect_html"],
                expected_html_names=spec["expected_html_names"],
                expected_base_url=base_url,
                expected_section_count=spec["expected_section_count"],
                expected_section_ids=spec.get("expected_section_ids"),
                expected_referenced_fns=spec.get("expected_referenced_fns"),
                expected_section_fns=spec.get("expected_section_fns"),
            )
            expected_metas[meta_obj["id"]] = meta_obj
            rex_swaps.append((rex_stage, out_dir / spec["rex_name"]))
            rex_report.append((out_dir / script_name, out_dir / spec["rex_name"]))

        fwd_stage = stage_dir / "cinema.fwd"
        fwd_payload = {
            "title": "私人影院 · JCC101",
            "description": "私人影院双端（iOS & tvOS）数据模块订阅合集：19大精品分类 + 国内五大流媒体平台热榜（TMDB + 豆瓣双源引擎）",
            "icon": f"{base_url}/icon.png",
            "widgets": fwd_widgets,
        }
        fwd_stage.write_text(json.dumps(fwd_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        validate_fwd_index(fwd_stage, expected_metas=expected_metas, expected_base_url=base_url)

        # Artifacts-first, index-last swap in same filesystem with rollback on OSError
        swap_pairs = [(icon_stage, out_dir / "icon.png")] + script_swaps + rex_swaps + [(fwd_stage, out_dir / "cinema.fwd")]
        _atomic_swap_files(swap_pairs, stage_dir / "_backup")

        for script_dst, rex_dst in rex_report:
            print(
                f"✅ Validation passed: {rex_dst.name} "
                f"({rex_dst.stat().st_size} bytes, script {script_dst.stat().st_size} bytes)"
            )
        print(f"✅ Validation passed: cinema.fwd ({(out_dir / 'cinema.fwd').stat().st_size} bytes, icon.png {(out_dir / 'icon.png').stat().st_size} bytes)")
        if args.clean_legacy:
            new_rex_names = {rex_dst.name for _, rex_dst in rex_swaps}
            for old_rex in out_dir.glob("jcc-private-cinema-v*-*.rex"):
                if old_rex.name not in new_rex_names:
                    old_rex.unlink()


if __name__ == "__main__":
    main()
