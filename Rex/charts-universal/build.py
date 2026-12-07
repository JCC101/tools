#!/usr/bin/env python3
"""Build and verify standalone Rex charts-universal home packages."""

from __future__ import annotations

import argparse
import base64
import copy
import hashlib
import json
from pathlib import Path
import struct
import sys
import uuid
import zipfile

BASE_DIR = Path(__file__).resolve().parent
DIST_DIR = BASE_DIR / "dist"
ORIG_REX = DIST_DIR / "charts-universal-original-category.rex"
OUT_11ROWS_REX = DIST_DIR / "charts-universal-11rows.rex"

EXPECTED_SCRIPT_PATH = "rex-scripts/baranwang.charts.universal.js"
EXPECTED_SCRIPT_SHA256 = "e4b9d1df5bb5baf1c9a037645b95e01fa7379d766f38b44ab82e16353ae9de6d"
EXPECTED_MANIFEST = {"format": "video.fika.rex.home-package", "version": 1}
EXPECTED_ENTRIES = [
    "rex-manifest.json",
    "rex-home.json",
    "rex-layout.json",
    EXPECTED_SCRIPT_PATH,
]

UUID_NS = uuid.UUID("7f3c9c1a-4b2e-4f10-9a61-5c0d8b2e1101")
ZIP_FIXED_DT = (2026, 1, 1, 0, 0, 0)

HOME_11ROWS_TITLE = "五平台影视榜单 · 11栏独立版"
HOME_11ROWS_DESC = "一榜一栏：腾讯视频、爱奇艺、优酷、芒果TV、哔哩哔哩电影榜与电视剧榜 + B站番剧榜"

ROW_SPECS: list[tuple[str, str, str, str]] = [
    ("腾讯视频 · 电影热播榜", "tencent", "movie", "hot_rank:HotPlay"),
    ("爱奇艺 · 电影热播榜", "iqiyi", "movie", "0"),
    ("优酷视频 · 电影热度榜", "youku", "movie", "6905"),
    ("芒果 TV · 电影热播榜", "mgtv", "movie", "pianku:c2:a1:a1:a1"),
    ("哔哩哔哩 · 电影热播榜", "bilibili", "movie", "rank:3"),
    ("腾讯视频 · 电视剧热播榜", "tencent", "tv", "hot_rank:HotPlay"),
    ("爱奇艺 · 电视剧热播榜", "iqiyi", "tv", "0"),
    ("优酷视频 · 电视剧热度榜", "youku", "tv", "6906"),
    ("芒果 TV · 电视剧热播榜", "mgtv", "tv", "pianku:c2:a1:a1:a1"),
    ("哔哩哔哩 · 电视剧热播榜", "bilibili", "tv", "rank:3"),
    ("哔哩哔哩 · 番剧热播榜", "bilibili", "bangumi", "rank:3"),
]


def _dump_json(obj: object) -> bytes:
    """Serialize JSON compactly using UTF-8 without ASCII escaping."""
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def _extract_param_map(item: dict) -> dict[str, str]:
    """Convert a Rex item params array into a key->value mapping."""
    params = item.get("params")
    if not isinstance(params, list):
        raise ValueError(f"Item params must be a list, got {type(params).__name__}")
    out: dict[str, str] = {}
    for entry in params:
        if not isinstance(entry, dict) or "key" not in entry or "value" not in entry:
            raise ValueError(f"Invalid param entry: {entry!r}")
        out[str(entry["key"])] = str(entry["value"])
    return out


def _read_package(path: Path) -> tuple[dict, dict, list[dict], bytes]:
    """Open, integrity-check, and parse a .rex home package archive."""
    if not path.is_file():
        raise FileNotFoundError(f"Missing .rex package: {path}")
    with zipfile.ZipFile(path, "r") as zf:
        bad_entry = zf.testzip()
        if bad_entry is not None:
            raise ValueError(f"{path.name}: CRC failure in entry {bad_entry}")
        names = zf.namelist()
        if names != EXPECTED_ENTRIES:
            raise ValueError(f"{path.name}: unexpected entries {names!r}, expected {EXPECTED_ENTRIES!r}")
        manifest = json.loads(zf.read("rex-manifest.json").decode("utf-8"))
        home = json.loads(zf.read("rex-home.json").decode("utf-8"))
        layout = json.loads(zf.read("rex-layout.json").decode("utf-8"))
        script_bytes = zf.read(EXPECTED_SCRIPT_PATH)
    return manifest, home, layout, script_bytes


def _verify_png_512(avatar_b64: str) -> None:
    """Decode base64 PNG avatarData and assert it is a valid 512x512 PNG."""
    raw = base64.b64decode(avatar_b64, validate=True)
    if len(raw) < 24 or raw[:8] != b"\x89PNG\r\n\x1a\n" or raw[12:16] != b"IHDR":
        raise ValueError("avatarData is not a valid PNG image")
    width, height = struct.unpack(">II", raw[16:24])
    if (width, height) != (512, 512):
        raise ValueError(f"Expected 512x512 avatar PNG, got {width}x{height}")


def _flatten_and_validate_orig_items(orig_layout: list[dict]) -> list[dict]:
    """Flatten sections from the original layout and verify each matches ROW_SPECS."""
    if not isinstance(orig_layout, list) or len(orig_layout) != 3:
        raise ValueError(f"Expected 3 sections in original layout, got {len(orig_layout) if isinstance(orig_layout, list) else type(orig_layout).__name__}")
    flat: list[dict] = []
    for section in orig_layout:
        items = section.get("items")
        if not isinstance(items, list):
            raise ValueError(f"Section {section.get('title')!r} items must be a list")
        flat.extend(items)
    if len(flat) != len(ROW_SPECS):
        raise ValueError(f"Expected {len(ROW_SPECS)} items in original layout, got {len(flat)}")

    for idx, (item, (_, exp_fn, exp_channel, exp_chart)) in enumerate(zip(flat, ROW_SPECS), start=1):
        fn = item.get("functionId")
        pmap = _extract_param_map(item)
        actual = (fn, pmap.get("channel"), pmap.get("chart"))
        expected = (exp_fn, exp_channel, exp_chart)
        if actual != expected:
            raise ValueError(f"Row {idx} mismatch in original package: got {actual!r}, expected {expected!r}")
    return flat


def _collect_layout_ids(layout: list[dict]) -> set[str]:
    """Collect all section and item IDs from a layout list and ensure uniqueness."""
    ids: list[str] = []
    for section in layout:
        sid = section.get("id")
        if not isinstance(sid, str) or not sid:
            raise ValueError(f"Missing section id in {section.get('title')!r}")
        ids.append(sid)
        for item in section.get("items", []):
            iid = item.get("id")
            if not isinstance(iid, str) or not iid:
                raise ValueError(f"Missing item id in {item.get('title')!r}")
            ids.append(iid)
    id_set = set(ids)
    if len(id_set) != len(ids):
        raise ValueError(f"Duplicate IDs found in layout (total={len(ids)}, unique={len(id_set)})")
    return id_set


def build() -> None:
    """Build the standalone 11-row .rex package from the preserved original package."""
    manifest, orig_home, orig_layout, script_bytes = _read_package(ORIG_REX)
    if manifest != EXPECTED_MANIFEST:
        raise ValueError(f"Unexpected original manifest: {manifest!r}")

    script_sha = hashlib.sha256(script_bytes).hexdigest()
    if script_sha != EXPECTED_SCRIPT_SHA256:
        raise ValueError(f"Embedded script SHA-256 mismatch: got {script_sha}, expected {EXPECTED_SCRIPT_SHA256}")

    flat_items = _flatten_and_validate_orig_items(orig_layout)

    home_11rows = {
        "title": HOME_11ROWS_TITLE,
        "description": HOME_11ROWS_DESC,
        "isIndependent": True,
        "avatar": orig_home["avatar"],
        "avatarData": orig_home["avatarData"],
    }

    layout_11rows: list[dict] = []
    for idx, (orig_item, (sec_title, fn, channel, chart)) in enumerate(zip(flat_items, ROW_SPECS), start=1):
        section_id = str(uuid.uuid5(UUID_NS, f"section:{idx}:{fn}:{channel}:{chart}")).upper()
        item_id = str(uuid.uuid5(UUID_NS, f"item:{idx}:{fn}:{channel}:{chart}")).upper()
        new_item = copy.deepcopy(orig_item)
        new_item["id"] = item_id
        layout_11rows.append(
            {
                "id": section_id,
                "isActive": True,
                "title": sec_title,
                "items": [new_item],
            }
        )

    entries = [
        ("rex-manifest.json", _dump_json(EXPECTED_MANIFEST)),
        ("rex-home.json", _dump_json(home_11rows)),
        ("rex-layout.json", _dump_json(layout_11rows)),
        (EXPECTED_SCRIPT_PATH, script_bytes),
    ]

    OUT_11ROWS_REX.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUT_11ROWS_REX, "w") as zf:
        for name, payload in entries:
            zinfo = zipfile.ZipInfo(filename=name, date_time=ZIP_FIXED_DT)
            zinfo.compress_type = zipfile.ZIP_DEFLATED
            zinfo.create_system = 3
            zinfo.external_attr = 0o644 << 16
            zf.writestr(zinfo, payload)


def verify() -> dict[str, object]:
    """Verify both the original package and the generated 11-row package."""
    orig_manifest, orig_home, orig_layout, orig_script = _read_package(ORIG_REX)
    if orig_manifest != EXPECTED_MANIFEST:
        raise AssertionError(f"Original manifest mismatch: {orig_manifest!r}")
    if orig_home.get("isIndependent") is not True:
        raise AssertionError(f"Original isIndependent must be True, got {orig_home.get('isIndependent')!r}")
    _verify_png_512(orig_home["avatarData"])
    if hashlib.sha256(orig_script).hexdigest() != EXPECTED_SCRIPT_SHA256:
        raise AssertionError("Original script SHA-256 mismatch")
    orig_flat = _flatten_and_validate_orig_items(orig_layout)
    orig_ids = _collect_layout_ids(orig_layout)
    if len(orig_ids) != 14:
        raise AssertionError(f"Expected 14 unique IDs in original layout, got {len(orig_ids)}")

    out_manifest, out_home, out_layout, out_script = _read_package(OUT_11ROWS_REX)
    if out_manifest != EXPECTED_MANIFEST:
        raise AssertionError(f"11-row manifest mismatch: {out_manifest!r}")
    if out_home.get("title") != HOME_11ROWS_TITLE:
        raise AssertionError(f"11-row title mismatch: {out_home.get('title')!r}")
    if out_home.get("description") != HOME_11ROWS_DESC:
        raise AssertionError(f"11-row description mismatch: {out_home.get('description')!r}")
    if out_home.get("isIndependent") is not True:
        raise AssertionError(f"11-row isIndependent must be True, got {out_home.get('isIndependent')!r}")
    if out_home.get("avatar") != orig_home.get("avatar"):
        raise AssertionError("11-row avatar mismatch with original package")
    if out_home.get("avatarData") != orig_home.get("avatarData"):
        raise AssertionError("11-row avatarData mismatch with original package")
    if hashlib.sha256(out_script).hexdigest() != EXPECTED_SCRIPT_SHA256:
        raise AssertionError("11-row script SHA-256 mismatch")

    if not isinstance(out_layout, list) or len(out_layout) != len(ROW_SPECS):
        raise AssertionError(f"Expected {len(ROW_SPECS)} sections in 11-row layout, got {len(out_layout) if isinstance(out_layout, list) else type(out_layout).__name__}")

    preserved_fields = (
        "title",
        "subtitle",
        "style",
        "gridSize",
        "count",
        "widgetId",
        "widgetBundleId",
        "widgetURL",
        "functionId",
        "name",
        "iconUrl",
        "params",
    )
    for idx, (sec, orig_item, (exp_title, exp_fn, exp_channel, exp_chart)) in enumerate(
        zip(out_layout, orig_flat, ROW_SPECS), start=1
    ):
        if sec.get("isActive") is not True:
            raise AssertionError(f"Section {idx} isActive is not True")
        if sec.get("title") != exp_title:
            raise AssertionError(f"Section {idx} title mismatch: got {sec.get('title')!r}, expected {exp_title!r}")
        items = sec.get("items")
        if not isinstance(items, list) or len(items) != 1:
            raise AssertionError(f"Section {idx} expected 1 item, got {len(items) if isinstance(items, list) else items!r}")
        item = items[0]
        if item.get("style") != "posterWall" or item.get("gridSize") != [-1, 3] or item.get("count") != 30:
            raise AssertionError(f"Section {idx} card layout altered unexpectedly: {item!r}")
        for field in preserved_fields:
            if item.get(field) != orig_item.get(field):
                raise AssertionError(f"Section {idx} item field {field!r} mismatch: {item.get(field)!r} != {orig_item.get(field)!r}")
        pmap = _extract_param_map(item)
        if (item.get("functionId"), pmap.get("channel"), pmap.get("chart")) != (exp_fn, exp_channel, exp_chart):
            raise AssertionError(f"Section {idx} binding mismatch")

    out_ids = _collect_layout_ids(out_layout)
    if len(out_ids) != 22:
        raise AssertionError(f"Expected 22 unique IDs in 11-row layout, got {len(out_ids)}")
    if not out_ids.isdisjoint(orig_ids):
        overlap = out_ids & orig_ids
        raise AssertionError(f"ID collision with original package: {overlap!r}")

    return {
        "orig_sha256": hashlib.sha256(ORIG_REX.read_bytes()).hexdigest(),
        "out_sha256": hashlib.sha256(OUT_11ROWS_REX.read_bytes()).hexdigest(),
        "out_bytes": OUT_11ROWS_REX.stat().st_size,
        "sections": len(out_layout),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build and verify standalone Rex charts-universal packages.")
    parser.add_argument("--check", action="store_true", help="Verify existing .rex packages without rebuilding.")
    args = parser.parse_args(argv)

    if not args.check:
        build()
    summary = verify()
    print(f"VERIFY_OK sections={summary['sections']} out_bytes={summary['out_bytes']} out_sha256={summary['out_sha256']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
