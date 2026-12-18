#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert/strict");
const { execFileSync } = require("child_process");

const BASE_DIR = __dirname;
const DIST_DIR = process.env.REX_DIST_DIR
  ? path.resolve(process.env.REX_DIST_DIR)
  : path.join(BASE_DIR, "dist");
const EXPECTED_BASE_URL = (
  process.env.REX_BASE_URL || "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist"
).replace(/\/+$/, "");
const IOS_JS = path.join(DIST_DIR, "jcc.private.cinema.js");
const TVOS_JS = path.join(DIST_DIR, "jcc.private.cinema.tv.js");
const HTML_DIR = path.join(BASE_DIR, "src", "html");

const TENCENT_URL = "https://pbaccess.video.qq.com/trpc.universal_backend_service.page_server_rpc.PageServer/GetPageData?video_appid=1000005&vplatform=2";
const IQIYI_URL = "https://mesh.if.iqiyi.com/portal/pcw/rankList/comSecRankList";
const YOUKU_BASE = "https://www.youku.com/ku/";
const MGTV_URL = "https://pianku.api.mgtv.com/rider/list/pcweb/v3";
const BILI_URL = "https://api.bilibili.com/pgc/web/rank/list";

function pad2(n) {
  return String(n).padStart(2, "0");
}
function bjDateShift(daysOffset) {
  const d = new Date(Date.now() + 8 * 3600 * 1000 + (daysOffset || 0) * 86400 * 1000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}
function shiftIsoDate(baseIso, daysOffset) {
  const d = new Date(Date.parse(`${baseIso}T00:00:00Z`) + (daysOffset || 0) * 86400 * 1000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

const TODAY = bjDateShift(0);
const YEST = bjDateShift(-1);
const DAYS_10_AGO = bjDateShift(-10);
const DAYS_20_AGO = bjDateShift(-20);
const DAYS_120_AGO = bjDateShift(-120);
const TOMORROW = bjDateShift(1);
const CUR_YEAR = TODAY.slice(0, 4);
const PREV_1_YEAR = String(Number(CUR_YEAR) - 1);
const PREV_2_YEAR = String(Number(CUR_YEAR) - 2);
const PREV_4_YEAR = String(Number(CUR_YEAR) - 4);
const NEXT_1_YEAR = String(Number(CUR_YEAR) + 1);

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function emptyDoubanGet(url) {
  const u = String(url || "");
  if (u.includes("subject_suggest")) return { status: 200, data: [] };
  if (u.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
  if (u.includes("subject_collection/")) return { status: 200, data: { subject_collection_items: [] } };
  if (u.includes("/recommend?")) return { status: 200, data: { items: [] } };
  return { status: 200, data: {} };
}
function emptyImdbPost() {
  return { status: 404, data: { code: 5000, msg: "movie_not_found" } };
}
function makeBackingStorage(isAsync = false, opts = {}) {
  const rawMap = new Map(opts.initial || []);
  const calls = { get: 0, set: 0, remove: 0, keys: 0 };
  const msGet = opts.getDelayMs != null ? opts.getDelayMs : (isAsync ? 4 : 0);
  const msSet = opts.setDelayMs != null ? opts.setDelayMs : (isAsync ? 5 : 0);
  const api = {
    get: (k) => {
      calls.get++;
      if (opts.onGet) return opts.onGet(k, rawMap);
      const v = rawMap.has(k) ? rawMap.get(k) : null;
      return isAsync ? delay(msGet).then(() => v) : v;
    },
    set: (k, v) => {
      calls.set++;
      if (opts.onSet) return opts.onSet(k, v, rawMap);
      if (isAsync) return delay(msSet).then(() => { rawMap.set(k, v); });
      rawMap.set(k, v);
    },
    remove: (k) => {
      calls.remove++;
      if (opts.onRemove) return opts.onRemove(k, rawMap);
      if (isAsync) return delay(msSet).then(() => { rawMap.delete(k); });
      rawMap.delete(k);
    }
  };
  if (opts.withKeys) {
    api.keys = () => {
      calls.keys++;
      if (opts.onKeys) return opts.onKeys(rawMap);
      const ks = Array.from(rawMap.keys());
      return isAsync ? delay(msGet).then(() => ks) : ks;
    };
  }
  return { rawMap, calls, api };
}
function matchesGenreFilter(genreIds, withGenres, withoutGenres) {
  const gids = Array.isArray(genreIds) ? genreIds.map(String) : [];
  if (withoutGenres) {
    for (const b of String(withoutGenres).split(",").map((s) => s.trim()).filter(Boolean)) {
      if (gids.includes(b)) return false;
    }
  }
  if (withGenres) {
    const expr = String(withGenres).trim();
    if (expr.includes("|")) {
      return expr.split("|").map((s) => s.trim()).filter(Boolean).some((req) => gids.includes(req));
    }
    return expr.split(",").map((s) => s.trim()).filter(Boolean).every((req) => gids.includes(req));
  }
  return true;
}

function buildDefaultMockCatalog() {
  const cnMovieDiscoverIds = new Set([1002, 5002]);
  const cnMovieAllIds = new Set([1002, 5002, 5003]);
  const cnTvIds = new Set([2002, 2010, 2011]);
  const mockMoviesPage1 = [
    {
      id: 1001, title: "星际回声", original_title: "Echoes of Space",
      release_date: TODAY, popularity: 180,
      vote_average: 8.1, vote_count: 120, genre_ids: [878, 99],
      poster_path: "/m1001_p.jpg", backdrop_path: "/m1001_b.jpg",
      overview: "测试海外电影今日上映"
    },
    {
      id: 1002, title: "归途风雪", original_title: "Snowbound",
      release_date: DAYS_20_AGO, popularity: 95,
      vote_average: 7.4, vote_count: 45, genre_ids: [18],
      poster_path: "/m1002_p.jpg", backdrop_path: "/m1002_b.jpg",
      overview: "测试国产电影"
    },
    {
      id: 1003, title: "深海纪录：暗影", original_title: "Abyss Shadows",
      release_date: DAYS_10_AGO, popularity: 75,
      vote_average: 8.9, vote_count: 88, genre_ids: [99],
      poster_path: "/m1003_p.jpg", backdrop_path: "/m1003_b.jpg",
      overview: "高分纪录电影"
    },
    {
      id: 1004, title: "明日未映片", original_title: "Future Film",
      release_date: TOMORROW, popularity: 260,
      vote_average: 9.1, vote_count: 300, genre_ids: [28],
      poster_path: "/m1004_p.jpg", backdrop_path: "/m1004_b.jpg",
      overview: "未来上映"
    },
    {
      id: 1005, title: "无横图海报片", original_title: "Poster Only Film",
      release_date: YEST, popularity: 60, vote_average: 7.2,
      vote_count: 25, genre_ids: [35], poster_path: "/m1005_p.jpg",
      backdrop_path: "", overview: "验证回退"
    }
  ];
  const mockMoviesPage2 = [
    mockMoviesPage1[0],
    {
      id: 5001, title: "第二页海外片", original_title: "Overseas Page Two",
      release_date: DAYS_10_AGO, popularity: 140,
      vote_average: 7.9, vote_count: 65, genre_ids: [18],
      poster_path: "/m5001_p.jpg", backdrop_path: "/m5001_b.jpg",
      overview: "第2页海外"
    },
    {
      id: 5002, title: "第二页国产片A", original_title: "CN Page Two A",
      release_date: DAYS_10_AGO, popularity: 210,
      vote_average: 7.5, vote_count: 90, genre_ids: [18],
      poster_path: "/m5002_p.jpg", backdrop_path: "/m5002_b.jpg",
      overview: "第2页国产A"
    },
    {
      id: 5003, title: "第二页国产片B", original_title: "CN Page Two B",
      release_date: DAYS_20_AGO, popularity: 220,
      vote_average: 7.6, vote_count: 95, genre_ids: [18],
      poster_path: "/m5003_p.jpg", backdrop_path: "/m5003_b.jpg",
      overview: "第2页国产B"
    }
  ];
  const mockTvsPage1 = [
    {
      id: 2001, name: "暗夜追凶", original_name: "Night Tracker",
      first_air_date: YEST, popularity: 220,
      vote_average: 8.3, vote_count: 60, genre_ids: [80, 9648],
      origin_country: ["US"], poster_path: "/t2001_p.jpg",
      backdrop_path: "/t2001_b.jpg", overview: "完结S2"
    },
    {
      id: 2002, name: "长安长风", original_name: "长安长风",
      first_air_date: TODAY, popularity: 190,
      vote_average: 7.8, vote_count: 42, genre_ids: [18],
      origin_country: ["CN"], poster_path: "/t2002_p.jpg",
      backdrop_path: "/t2002_b.jpg", overview: "连载国产"
    },
    {
      id: 2003, name: "地球脉动：极境", original_name: "Planet Pulse",
      first_air_date: DAYS_10_AGO, popularity: 150,
      vote_average: 9.3, vote_count: 110, genre_ids: [99],
      origin_country: ["GB"], poster_path: "/t2003_p.jpg",
      backdrop_path: "/t2003_b.jpg", overview: "高分纪录"
    },
    {
      id: 2004, name: "明日新番", original_name: "Future Show",
      first_air_date: TOMORROW, popularity: 310,
      vote_average: 9.0, vote_count: 120, genre_ids: [16],
      origin_country: ["JP"], poster_path: "/t2004_p.jpg",
      backdrop_path: "/t2004_b.jpg", overview: "未来"
    },
    {
      id: 2010, name: "山河剑心", original_name: "山河剑心",
      first_air_date: YEST, popularity: 165,
      vote_average: 8.0, vote_count: 25, genre_ids: [16],
      origin_country: ["CN"], poster_path: "/t2010_p.jpg",
      backdrop_path: "/t2010_b.jpg", overview: "国漫"
    },
    {
      id: 2011, name: "快乐远行季", original_name: "快乐远行季",
      first_air_date: TODAY, popularity: 170,
      vote_average: 7.6, vote_count: 20, genre_ids: [10764],
      origin_country: ["CN"], poster_path: "/t2011_p.jpg",
      backdrop_path: "/t2011_b.jpg", overview: "国综"
    },
    {
      id: 2012, name: "奇妙童话岛", original_name: "Wonder Tales",
      first_air_date: DAYS_10_AGO, popularity: 130,
      vote_average: 7.7, vote_count: 50, genre_ids: [16, 10762],
      origin_country: ["US"], poster_path: "/t2012_p.jpg",
      backdrop_path: "/t2012_b.jpg", overview: "少儿"
    },
    {
      id: 2013, name: "苍穹异闻录", original_name: "Sky Chronicles",
      first_air_date: DAYS_10_AGO, popularity: 155,
      vote_average: 8.2, vote_count: 55, genre_ids: [16],
      origin_country: ["JP"], poster_path: "/t2013_p.jpg",
      backdrop_path: "/t2013_b.jpg", overview: "日漫"
    }
  ];
  const mockTvsPage2 = [
    mockTvsPage1[2],
    {
      id: 6001, name: "深空观测站", original_name: "Deep Sky Observatory",
      first_air_date: DAYS_20_AGO, popularity: 145,
      vote_average: 8.5, vote_count: 70, genre_ids: [99],
      origin_country: ["GB"], poster_path: "/t6001_p.jpg",
      backdrop_path: "/t6001_b.jpg", overview: "第2页纪录"
    }
  ];
  const extraMovies = [
    {
      id: 1099, title: "星际跃迁", original_title: "Star Leap",
      release_date: TOMORROW, popularity: 240,
      vote_average: 0, vote_count: 0, genre_ids: [878, 12],
      poster_path: "/m1099_p.jpg", backdrop_path: "/m1099_b.jpg",
      overview: "明日上映"
    },
    {
      id: 1097, title: "星际穿越：经典", original_title: "Interstellar Classic",
      release_date: "2014-11-07", popularity: 310,
      vote_average: 8.7, vote_count: 35000,
      genre_ids: [878, 18], poster_path: "/m1097_p.jpg",
      backdrop_path: "/m1097_b.jpg", overview: "经典"
    },
    {
      id: 1096, title: "港岛风云", original_title: "HK Noir",
      release_date: DAYS_10_AGO, popularity: 160,
      vote_average: 7.9, vote_count: 35, genre_ids: [80, 18],
      poster_path: "/m1096_p.jpg", backdrop_path: "/m1096_b.jpg",
      overview: "港片"
    }
  ];
  const extraTvs = [
    {
      id: 2099, name: "未来都市：第2季", original_name: "Future City",
      first_air_date: TOMORROW, popularity: 260,
      vote_average: 0, vote_count: 0, genre_ids: [18, 10765],
      origin_country: ["US"], poster_path: "/t2099_p.jpg",
      backdrop_path: "/t2099_b.jpg", overview: "明日开播"
    },
    {
      id: 2098, name: "长安定档季", original_name: "ChangAn Upcoming",
      first_air_date: TOMORROW, popularity: 220,
      vote_average: 0, vote_count: 0, genre_ids: [18],
      origin_country: ["CN"], poster_path: "/t2098_p.jpg",
      backdrop_path: "/t2098_b.jpg", overview: "明日开播国产剧"
    },
    {
      id: 2097, name: "毒师经典", original_name: "Breaking Classic",
      first_air_date: "2008-01-20", popularity: 420,
      vote_average: 9.2, vote_count: 14000,
      genre_ids: [80, 18], origin_country: ["US"], poster_path: "/t2097_p.jpg",
      backdrop_path: "/t2097_b.jpg", overview: "经典"
    },
    {
      id: 2096, name: "维港档案", original_name: "Victoria Files",
      first_air_date: DAYS_10_AGO, popularity: 140,
      vote_average: 7.8, vote_count: 25, genre_ids: [80, 18],
      origin_country: ["HK"], poster_path: "/t2096_p.jpg",
      backdrop_path: "/t2096_b.jpg", overview: "港剧"
    },
    {
      id: 2095, name: "东京夜话", original_name: "Tokyo Midnight",
      first_air_date: YEST, popularity: 145,
      vote_average: 8.2, vote_count: 35, genre_ids: [18],
      origin_country: ["JP"], poster_path: "/t2095_p.jpg",
      backdrop_path: "/t2095_b.jpg", overview: "日剧"
    },
    {
      id: 2094, name: "首尔迷雾", original_name: "Seoul Mist",
      first_air_date: TODAY, popularity: 155,
      vote_average: 8.4, vote_count: 40, genre_ids: [80, 18],
      origin_country: ["KR"], poster_path: "/t2094_p.jpg",
      backdrop_path: "/t2094_b.jpg", overview: "韩剧"
    },
    {
      id: 2093, name: "海岛奇旅", original_name: "Island Trip",
      first_air_date: TODAY, popularity: 175,
      vote_average: 8.1, vote_count: 25, genre_ids: [10764],
      origin_country: ["KR"], poster_path: "/t2093_p.jpg",
      backdrop_path: "/t2093_b.jpg", overview: "韩综"
    }
  ];
  const allMoviesById = new Map(mockMoviesPage1.concat(mockMoviesPage2, extraMovies).map((m) => [m.id, m]));
  const allTvsById = new Map(mockTvsPage1.concat(mockTvsPage2, extraTvs).map((t) => [t.id, t]));
  return {
    cnMovieDiscoverIds, cnMovieAllIds, cnTvIds,
    mockMoviesPage1, mockMoviesPage2, mockTvsPage1,
    mockTvsPage2, extraMovies, extraTvs,
    allMoviesById, allTvsById
  };
}
const DEFAULT_MOCK_CATALOG = buildDefaultMockCatalog();

function createCatalogSandbox(scriptPath, opts = {}) {
  const code = fs.readFileSync(scriptPath, "utf8");
  const strippedLines = code.split("\n").map((s) => s.trim()).filter((s) => s && !s.startsWith("//"));
  assert.ok(strippedLines[0] && strippedLines[0].startsWith("WidgetMetadata = {"), `${path.basename(scriptPath)}: WidgetMetadata must be first non-comment statement`);

  const useVClock = !!opts.virtualClock;
  let now = opts.startMs || Date.UTC(2026, 11, 5, 12, 0, 0);
  let nextTimerId = 1;
  const timers = new Map();
  const vSetTimeout = (fn, ms) => {
    const id = nextTimerId++;
    timers.set(id, { id, at: now + Math.max(0, Number(ms) || 0), fn });
    return id;
  };
  const vClearTimeout = (id) => { timers.delete(id); };
  const flushMicrotasks = async () => { for (let i = 0; i < 1500; i++) await Promise.resolve(); };
  const runUntilIdle = async (stepMs = 300000) => {
    const stopAt = now + stepMs;
    await flushMicrotasks();
    while (timers.size > 0) {
      let earliest = null;
      for (const t of timers.values()) {
        if (!earliest || t.at < earliest.at || (t.at === earliest.at && t.id < earliest.id)) earliest = t;
      }
      if (!earliest || earliest.at > stopAt) break;
      timers.delete(earliest.id);
      now = earliest.at;
      earliest.fn();
      await flushMicrotasks();
    }
  };
  const OrigDate = Date;
  class VirtualDate extends OrigDate {
    constructor(...args) { super(...(args.length === 0 ? [now] : args)); }
    static now() { return now; }
  }
  const waitMs = (ms, fn) => useVClock
    ? new Promise((resolve) => { vSetTimeout(() => resolve(fn ? fn() : undefined), ms); })
    : (ms > 0 ? delay(ms).then(() => (fn ? fn() : undefined)) : Promise.resolve().then(() => (fn ? fn() : undefined)));

  let tmdbInFlight = 0, maxTmdbInFlight = 0;
  let doubanInFlight = 0, maxDoubanInFlight = 0;
  let doubanHttpActive = 0, doubanHttpMax = 0;
  let platformHttpActive = 0, platformHttpMax = 0;
  let failOnceUsed = false, retryDetailCount = 0;
  const failOnceTvId = opts.failOnceTvId || null;
  const tmdbDelayMs = opts.tmdbDelayMs != null ? opts.tmdbDelayMs : (useVClock ? 0 : 12);
  const httpDelayMs = opts.httpDelayMs != null ? opts.httpDelayMs : (useVClock ? 0 : 15);
  const onTmdbGet = typeof opts.onTmdbGet === "function" ? opts.onTmdbGet : null;
  const onHttpGet = typeof opts.onHttpGet === "function" ? opts.onHttpGet : null;
  const onHttpPost = typeof opts.onHttpPost === "function" ? opts.onHttpPost : null;
  const isDoubanUrl = (u) => /douban\.com|doubanio\.com/i.test(String(u || ""));
  const errorLogs = [], tmdbCalls = [], httpCalls = [];
  const sandboxConsole = opts.captureErrors
    ? { log: () => {}, warn: () => {}, error: (...a) => errorLogs.push(a.map(String).join(" ")) }
    : (opts.silent || useVClock ? { log: () => {}, warn: () => {}, error: () => {} } : console);

  const C = DEFAULT_MOCK_CATALOG;
  const defaultTmdbHandler = async (apiPath, p) => {
    if (apiPath === "discover/movie") {
      const pg = Number(p.page || 1);
      let list = [];
      if (p["primary_release_date.gte"] && p["primary_release_date.gte"] >= TODAY) list = pg === 1 ? [C.extraMovies[0]] : [];
      else if (p["release_date.gte"] && p["release_date.gte"] >= TODAY) list = pg === 1 ? [C.extraMovies[0]] : [];
      else if (p["release_date.gte"] && p["release_date.lte"]) list = pg === 1 ? [C.mockMoviesPage1[0]] : [];
      else if (!p["primary_release_date.gte"] && p["primary_release_date.lte"] && p["primary_release_date.lte"] < DAYS_120_AGO) list = pg === 1 ? [C.extraMovies[1]] : [];
      else if (p.with_origin_country === "HK|TW") list = pg === 1 ? [C.extraMovies[2]] : [];
      else {
        list = (pg === 2 ? C.mockMoviesPage2 : (pg === 1 ? C.mockMoviesPage1 : [])).slice();
        if (p.with_origin_country === "CN") list = list.filter((m) => C.cnMovieDiscoverIds.has(m.id));
      }
      const minV = Number(p["vote_count.gte"] || 0);
      if (minV > 0) list = list.filter((m) => (m.vote_count || 0) >= minV);
      list = list.filter((m) => matchesGenreFilter(m.genre_ids, p.with_genres, p.without_genres));
      if (p["primary_release_date.lte"]) list = list.filter((m) => m.release_date <= p["primary_release_date.lte"]);
      if (p["primary_release_date.gte"]) list = list.filter((m) => m.release_date >= p["primary_release_date.gte"]);
      if (p.sort_by === "vote_average.desc") list.sort((a, b) => b.vote_average - a.vote_average);
      return { results: list.map((m) => { const c = Object.assign({}, m); delete c.origin_country; return c; }) };
    }
    if (apiPath === "discover/tv") {
      const pg = Number(p.page || 1);
      let list = [];
      if ((p["air_date.gte"] && p["air_date.gte"] >= TODAY) || (p["first_air_date.gte"] && p["first_air_date.gte"] >= TODAY)) {
        list = pg === 1 ? [C.extraTvs[0], C.extraTvs[1]] : [];
      } else if (!p["first_air_date.gte"] && p["first_air_date.lte"] && p["first_air_date.lte"] < DAYS_120_AGO) {
        list = pg === 1 ? [C.extraTvs[2]] : [];
      } else if (p.with_origin_country === "HK|TW") {
        list = pg === 1 ? [C.extraTvs[3]] : [];
      } else {
        list = (pg === 2 ? C.mockTvsPage2 : (pg === 1 ? C.mockTvsPage1 : [])).slice();
        if (pg === 1) {
          if (p.with_origin_country && p.with_origin_country !== "CN" && (p.with_origin_country.includes("JP") || p.with_origin_country.includes("KR"))) list.push(C.extraTvs[4], C.extraTvs[5]);
          if (p.with_genres && String(p.with_genres).includes("10764") && p.with_origin_country !== "CN") list.push(C.extraTvs[6]);
        }
      }
      if (p.with_origin_country === "CN") {
        list = list.filter((t) => C.cnTvIds.has(t.id) || (Array.isArray(t.origin_country) && t.origin_country.includes("CN")));
      } else if (p.with_origin_country) {
        const allow = new Set(String(p.with_origin_country).split("|"));
        list = list.filter((t) => Array.isArray(t.origin_country) && t.origin_country.some((c) => allow.has(c)));
      }
      const minV = Number(p["vote_count.gte"] || 0);
      if (minV > 0) list = list.filter((t) => (t.vote_count || 0) >= minV);
      list = list.filter((t) => matchesGenreFilter(t.genre_ids, p.with_genres, p.without_genres));
      if (p["first_air_date.lte"]) list = list.filter((t) => t.first_air_date <= p["first_air_date.lte"]);
      if (p["first_air_date.gte"]) list = list.filter((t) => t.first_air_date >= p["first_air_date.gte"]);
      if (p["air_date.lte"]) list = list.filter((t) => t.first_air_date <= p["air_date.lte"]);
      if (p.sort_by === "vote_average.desc") list.sort((a, b) => b.vote_average - a.vote_average);
      return { results: list };
    }
    if (apiPath.startsWith("search/")) {
      const q = String(p.query || "").trim().toLowerCase(), isTv = apiPath === "search/tv";
      const src = isTv ? C.allTvsById : C.allMoviesById, hits = [];
      for (const item of src.values()) {
        const t1 = String((isTv ? item.name : item.title) || "").toLowerCase();
        const t2 = String((isTv ? item.original_name : item.original_title) || "").toLowerCase();
        if (q && (t1.includes(q) || q.includes(t1) || (t2 && (t2.includes(q) || q.includes(t2))))) hits.push(item);
      }
      return { results: hits };
    }
    if (apiPath.startsWith("movie/")) {
      const id = Number(apiPath.split("/")[1]), m = C.allMoviesById.get(id);
      if (id === 1005) {
        return {
          id, title: m.title, original_title: m.original_title,
          release_date: m.release_date, overview: m.overview,
          origin_country: ["FR"], genres: [{ id: 35, name: "喜剧" }],
          vote_average: m.vote_average, vote_count: m.vote_count,
          imdb_id: "tt1005005", images: {
            backdrops: [], posters: [
              {
                file_path: "/clean_m1005_p.jpg", iso_639_1: null,
                width: 1000, vote_average: 5, vote_count: 10
              }
            ]
          }
        };
      }
      if (m) {
        return {
          id, title: m.title, original_title: m.original_title, release_date: m.release_date, overview: m.overview,
          origin_country: C.cnMovieAllIds.has(id) ? ["CN"] : (id === 1096 ? ["HK"] : ["US"]),
          genres: (m.genre_ids || []).map((gid) => ({ id: gid })), vote_average: m.vote_average, vote_count: m.vote_count,
          backdrop_path: m.backdrop_path, poster_path: m.poster_path, imdb_id: id === 1001 ? "tt1001001" : `tt${id}`,
          release_dates: {
            results: [{ iso_3166_1: "US", release_dates: [{ type: 4, release_date: m.release_date, note: id === 1099 ? "Netflix" : "" }, { type: 5, release_date: m.release_date, note: "" }] }]
          },
          images: { backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920, vote_average: 6, vote_count: 10 }], posters: [{ file_path: `/clean_${id}_p.jpg`, iso_639_1: null, width: 1000, vote_average: 6, vote_count: 10 }] }
        };
      }
      return { id, title: `Slow Movie ${id}`, original_title: `Slow Movie ${id}`, release_date: DAYS_10_AGO, origin_country: ["US"], vote_average: 7.0, vote_count: 30, imdb_id: "", release_dates: { results: [] }, images: { backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920 }], posters: [] } };
    }
    if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) {
      const parts = apiPath.split("/"), id = Number(parts[1]), sNum = Number(parts[3]);
      if (id === 2002) return { episodes: [{ episode_number: 6, air_date: TODAY }, { episode_number: 7, air_date: TOMORROW }] };
      if (id === 2011) return { episodes: [{ episode_number: 4, air_date: TODAY }, { episode_number: 5, air_date: TOMORROW }] };
      if (id === 7001 && sNum === 2) return { episodes: [] };
      return { episodes: Array.from({ length: 12 }, (_, idx) => ({ episode_number: idx + 1, air_date: YEST })) };
    }
    if (/^tv\/\d+$/.test(apiPath)) {
      const id = Number(apiPath.split("/")[1]);
      if (failOnceTvId && id === failOnceTvId && !failOnceUsed) { failOnceUsed = true; throw new Error("simulated network timeout"); }
      if (id === 2001) return { id, name: "暗夜追凶", original_name: "Night Tracker", overview: "Returning S2完结", genres: [{ id: 80 }, { id: 9648 }], vote_average: 8.3, vote_count: 60, status: "Returning Series", first_air_date: `${CUR_YEAR}-01-01`, last_episode_to_air: { season_number: 2, episode_number: 12, air_date: YEST }, next_episode_to_air: null, seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 12 }], number_of_episodes: 22, external_ids: { imdb_id: "tt2001001" }, images: { backdrops: [{ file_path: "/clean_2001_b.jpg", iso_639_1: null, width: 1920, vote_average: 8, vote_count: 12 }], posters: [{ file_path: "/clean_2001_p.jpg", iso_639_1: null, width: 1000, vote_average: 8, vote_count: 12 }] } };
      if (id === 2002) return {
        id, name: "长安长风", original_name: "长安长风",
        origin_country: ["CN"], overview: "连载中", genres: [{ id: 18 }],
        vote_average: 7.8, vote_count: 42, status: "Returning Series",
        first_air_date: DAYS_10_AGO, last_episode_to_air: { season_number: 1, episode_number: 6, air_date: TODAY },
        next_episode_to_air: { season_number: 1, episode_number: 7, air_date: TOMORROW },
        seasons: [{ season_number: 1, episode_count: 24 }], number_of_episodes: 24,
        external_ids: { imdb_id: "tt2002002" }, images: {
          backdrops: [
            {
              file_path: "/clean_2002_b.jpg", iso_639_1: null,
              width: 1920, vote_average: 7, vote_count: 10
            }
          ], posters: [
            {
              file_path: "/clean_2002_p.jpg", iso_639_1: null,
              width: 1000, vote_average: 7, vote_count: 10
            }
          ]
        }
      };
      if (id === 2011) return {
        id, name: "快乐远行季", original_name: "快乐远行季",
        origin_country: ["CN"], overview: "国综", genres: [{ id: 10764 }],
        vote_average: 7.6, vote_count: 20, status: "Returning Series",
        first_air_date: DAYS_10_AGO, last_episode_to_air: { season_number: 1, episode_number: 4, air_date: TODAY },
        next_episode_to_air: { season_number: 1, episode_number: 5, air_date: TOMORROW },
        seasons: [{ season_number: 1, episode_count: 10 }], number_of_episodes: 10,
        external_ids: {}, images: {
          backdrops: [
            {
              file_path: "/clean_2011_b.jpg", iso_639_1: null,
              width: 1920, vote_average: 7, vote_count: 10
            }
          ], posters: [
            {
              file_path: "/clean_2011_p.jpg", iso_639_1: null,
              width: 1000, vote_average: 7, vote_count: 10
            }
          ]
        }
      };
      if (id === 7001) return {
        id, name: "特别篇剧", original_name: "Special Zero Show",
        status: "Returning Series", first_air_date: DAYS_20_AGO,
        last_episode_to_air: { season_number: 0, episode_number: 3, air_date: YEST },
        next_episode_to_air: null, seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 12 }],
        number_of_episodes: 22, external_ids: {},
        images: { backdrops: [], posters: [] }
      };
      const t = C.allTvsById.get(id), isUp2099 = id === 2099 || id === 2098;
      return { id, name: t ? t.name : `剧集${id}`, original_name: t ? t.original_name : `Show ${id}`, overview: t ? t.overview : "测试剧集", origin_country: (t && t.origin_country) || (C.cnTvIds.has(id) ? ["CN"] : ["US"]), genres: ((t && t.genre_ids) || [99]).map((gid) => ({ id: gid })), vote_average: t ? t.vote_average : 8.5, vote_count: t ? t.vote_count : 50, networks: id === 2099 ? [{ id: 213, name: "Netflix" }] : (id === 2098 ? [{ id: 1605, name: "bilibili" }] : []), status: isUp2099 ? (id === 2098 ? "Planned" : "Returning Series") : "Ended", first_air_date: (t && t.first_air_date) || DAYS_10_AGO, last_episode_to_air: isUp2099 ? null : { season_number: 1, episode_number: 5, air_date: (t && t.first_air_date) || DAYS_10_AGO }, next_episode_to_air: isUp2099 ? { season_number: id === 2098 ? 1 : 2, episode_number: 1, air_date: TOMORROW } : null, seasons: [{ season_number: id === 2098 ? 1 : 2, episode_count: isUp2099 ? 16 : 5, air_date: TOMORROW }], number_of_episodes: 5, external_ids: { imdb_id: `tt${id}` }, images: { backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920, vote_average: 8, vote_count: 15 }], posters: [{ file_path: `/clean_${id}_p.jpg`, iso_639_1: null, width: 1000, vote_average: 8, vote_count: 15 }] } };
    }
    return { results: [] };
  };
  const defaultHttpGetHandler = async (url) => {
    if (url.includes("m.douban.com/rexxar/api/v2/tv/recommend") || url.includes("m.douban.com/rexxar/api/v2/movie/recommend")) {
      return {
        status: 200, data: {
          items: [
            {
              title: "地球脉动：极境", original_title: "Planet Pulse",
              year: CUR_YEAR, rating: { value: 9.6, count: 5000 },
              episodes_info: "全5集"
            }, {
              title: "星际回声", original_title: "Echoes of Space",
              year: CUR_YEAR, rating: { value: 8.6, count: 4000 },
              episodes_info: ""
            }
          ]
        }
      };
    }
    if (url.includes("m.douban.com/rexxar/api/v2/subject_collection/")) {
      return {
        status: 200, data: {
          subject_collection_items: [
            {
              title: "暗夜追凶 第2季", original_title: "Night Tracker",
              year: CUR_YEAR, rating: { value: 8.9, count: 3200 },
              episodes_info: "全12集"
            }
          ]
        }
      };
    }
    if (url.includes("movie.douban.com/j/search_subjects")) return {
      status: 200, data: { subjects: [{ title: "深海纪录：暗影", rate: "9.1", episodes_info: "" }] }
    };
    if (url.includes("m.douban.com/rexxar/api/v2/search/weixin")) {
      if (url.includes(encodeURIComponent("长安长风"))) return { status: 200, data: { subjects: { items: [] } } };
      if (url.includes(encodeURIComponent("归途风雪"))) return {
        status: 200, data: {
          subjects: {
            items: [
              {
                target: {
                  id: "35002", type: "movie", title: "归途风雪",
                  year: CUR_YEAR, rating: { value: 7.9, count: 1200 }
                }
              }
            ]
          }
        }
      };
      return { status: 200, data: { subjects: { items: [] } } };
    }
    if (url.includes("movie.douban.com/j/subject_suggest")) {
      if (url.includes("tt2001001")) return { status: 200, data: [{ id: "36001", title: "暗夜追凶 第二季", year: CUR_YEAR, episode: "12" }] };
      if (url.includes(encodeURIComponent("详情超时剧"))) return {
        status: 200, data: [{ id: "99001", title: "详情超时剧", year: CUR_YEAR, episode: "10" }]
      };
      return { status: 200, data: [] };
    }
    if (url.includes("movie.douban.com/j/subject_abstract")) {
      if (url.includes("36001")) return { status: 200, data: { subject: { title: "暗夜追凶 第二季", rate: "8.9", episodes_count: "12" } } };
      if (url.includes("99001")) {
        retryDetailCount++;
        return retryDetailCount === 1 ? { status: 503, data: {} } : {
          status: 200, data: { subject: { title: "详情超时剧", rate: "8.4", episodes_count: "10" } }
        };
      }
      return { status: 200, data: { subject: { rate: "", episodes_count: "" } } };
    }
    if (url.includes("m.douban.com/rexxar/api/v2/")) {
      if (url.includes("99001")) {
        return retryDetailCount === 1 ? { status: 503, data: {} } : {
          status: 200, data: {
            id: "99001", title: "详情超时剧", rating: { value: 8.4, count: 1500 },
            episodes_info: "全10集"
          }
        };
      }
      return { status: 200, data: { id: "36001", title: "暗夜追凶 第二季", rating: { value: 8.9, count: 3200 }, episodes_info: "全12集" } };
    }
    return emptyDoubanGet(url);
  };
  const defaultHttpPostHandler = async (url) => {
    if (url.includes("tt1001001")) return {
      status: 200, data: {
        id: "https://api.douban.com/v2/movie/1001",
        rating: { average: "8.6", numRaters: 4000 }
      }
    };
    if (url.includes("tt2001001")) return {
      status: 200, data: {
        id: "https://api.douban.com/v2/movie/2001",
        rating: { average: "8.9", numRaters: 3200 }, attrs: { episodes: ["12"] }
      }
    };
    if (url.includes("tt1003003") || url.includes("tt1003")) return {
      status: 200, data: {
        id: "https://api.douban.com/v2/movie/1003",
        rating: { average: "9.1", numRaters: 2500 }
      }
    };
    if (/tt888000[1-4]/.test(url)) return emptyImdbPost();
    if (url.includes("tt8880005")) return {
      status: 200, data: {
        id: "https://api.douban.com/v2/movie/8880005",
        rating: { average: "8.8", numRaters: 2000 }
      }
    };
    return { status: 200, data: {} };
  };

  const Widget = {
    tmdb: {
      get: async (apiPath, reqOpts = {}) => {
        tmdbInFlight++;
        maxTmdbInFlight = Math.max(maxTmdbInFlight, tmdbInFlight);
        const params = reqOpts.params || {};
        tmdbCalls.push({ path: apiPath, params });
        try {
          if (tmdbDelayMs > 0) await waitMs(tmdbDelayMs);
          if (onTmdbGet) {
            const custom = await onTmdbGet(apiPath, params);
            if (custom !== undefined) return custom;
          }
          return await defaultTmdbHandler(apiPath, params);
        } finally {
          tmdbInFlight--;
        }
      }
    },
    http: {
      get: async (url, reqOpts = {}) => {
        const hdrs = (reqOpts && reqOpts.headers) || {}, qparams = (reqOpts && reqOpts.params) || {};
        httpCalls.push({ method: "GET", url, headers: hdrs, params: qparams });
        doubanInFlight++;
        maxDoubanInFlight = Math.max(maxDoubanInFlight, doubanInFlight);
        const isDb = isDoubanUrl(url);
        if (isDb) { doubanHttpActive++; doubanHttpMax = Math.max(doubanHttpMax, doubanHttpActive); }
        else { platformHttpActive++; platformHttpMax = Math.max(platformHttpMax, platformHttpActive); }
        try {
          if (useVClock && httpDelayMs > 0) {
            return await waitMs(httpDelayMs, () => (onHttpGet ? onHttpGet(url, reqOpts, vSetTimeout) : defaultHttpGetHandler(url)));
          }
          if (onHttpGet) {
            const custom = await onHttpGet(url, reqOpts, useVClock ? vSetTimeout : setTimeout);
            if (custom !== undefined) return custom;
          }
          if (httpDelayMs > 0) await delay(httpDelayMs);
          return await defaultHttpGetHandler(url);
        } finally {
          doubanInFlight--;
          if (isDb) doubanHttpActive--;
          else platformHttpActive--;
        }
      },
      post: async (url, body, reqOpts = {}) => {
        const hdrs = (reqOpts && reqOpts.headers) || {};
        httpCalls.push({ method: "POST", url, body, headers: hdrs });
        doubanInFlight++;
        maxDoubanInFlight = Math.max(maxDoubanInFlight, doubanInFlight);
        const isDb = isDoubanUrl(url);
        if (isDb) { doubanHttpActive++; doubanHttpMax = Math.max(doubanHttpMax, doubanHttpActive); }
        else { platformHttpActive++; platformHttpMax = Math.max(platformHttpMax, platformHttpActive); }
        try {
          if (useVClock && httpDelayMs > 0) {
            return await waitMs(httpDelayMs, () => (onHttpPost ? onHttpPost(url, body, reqOpts, vSetTimeout) : defaultHttpPostHandler(url)));
          }
          if (onHttpPost) {
            const custom = await onHttpPost(url, body, reqOpts, useVClock ? vSetTimeout : setTimeout);
            if (custom !== undefined) return custom;
          }
          if (httpDelayMs > 0) await delay(httpDelayMs);
          return await defaultHttpPostHandler(url);
        } finally {
          doubanInFlight--;
          if (isDb) doubanHttpActive--;
          else platformHttpActive--;
        }
      }
    }
  };
  if (opts.storage !== null) {
    Widget.storage = (opts.storage && typeof opts.storage === "object") ? opts.storage : makeBackingStorage(false).api;
  }

  const sandbox = {
    Widget, WidgetMetadata: {}, console: sandboxConsole,
    setTimeout: useVClock ? vSetTimeout : setTimeout,
    clearTimeout: useVClock ? vClearTimeout : clearTimeout,
    Date: useVClock ? VirtualDate : Date,
    Math, JSON, Promise, Map, Set, Array, Object, String, Number, Boolean, RegExp, Error,
    encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isNaN, isFinite
  };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(code, ctx, { filename: scriptPath });
  return {
    ctx, tmdbCalls, httpCalls, errorLogs, runUntilIdle,
    getNow: () => now,
    setNow: (ms) => { now = ms; },
    evalInSandbox: (expr) => vm.runInContext(expr, ctx),
    stats: () => ({
      maxTmdbInFlight, maxDoubanInFlight, tmdbMax: maxTmdbInFlight,
      dbMax: maxDoubanInFlight, doubanHttpMax,
      platformHttpMax
    })
  };
}
function createVirtualClockSandbox(scriptCode, opts = {}) {
  return createCatalogSandbox(scriptCode, { ...opts, virtualClock: true });
}

function assertValidVideoItems(items, { expectMixed, expectPlatform }) {
  assert.ok(Array.isArray(items) && items.length > 0, "expected non-empty VideoItem[]");
  const forbidden = ["stills", "recommendations", "childItems", "poster_path", "backdrop_path", "link", "season", "episode"];
  for (const it of items) {
    assert.equal(it.type, "tmdb", `item.type should be tmdb, got ${it.type}`);
    assert.ok(it.mediaType === "tv" || it.mediaType === "movie", `bad mediaType ${it.mediaType}`);
    assert.ok(typeof it.title === "string" && it.title.length > 0, "title required");
    if (expectMixed) assert.match(it.id, /^(tv|movie)\.\d+$/, `mixed id must be prefixed: ${it.id}`);
    else assert.ok(typeof it.id === "number" && Number.isFinite(it.id), `numeric id expected, got ${it.id}`);
    for (const bad of forbidden) assert.equal(it[bad], undefined, `forbidden field "${bad}" on ${it.title}`);
    if (it.rating !== undefined) assert.ok(typeof it.rating === "number" && it.rating > 0 && it.rating <= 10, `bad rating ${it.rating}`);
    if (expectPlatform === "ios" && (it.id === 1005 || it.id === "movie.1005")) {
      assert.ok(it.posterPath, "iOS poster-only movie must keep posterPath");
      assert.equal(it.backdropPath, "", "iOS must not cross-fill backdropPath");
    } else if (expectPlatform === "tvos" && (it.id === 1005 || it.id === "movie.1005")) {
      assert.ok(it.backdropPath, "tvOS must fallback backdropPath from posterPath");
    }
  }
}
function assertSortedAndUnique(items, label) {
  const seenIds = new Set();
  for (let i = 0; i < items.length; i++) {
    assert.ok(!seenIds.has(items[i].id), `${label}: duplicate id ${items[i].id}`);
    seenIds.add(items[i].id);
    if (i > 0) assert.ok(items[i - 1].releaseDate <= items[i].releaseDate, `${label}: date inversion ${items[i - 1].releaseDate} > ${items[i].releaseDate}`);
  }
}

function readPackagedTemplate(templateName, rexFile = path.join(DIST_DIR, "jcc-private-cinema-iOS.rex")) {
  return execFileSync("python3", ["-BO", "-c", "import sys, zipfile; sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))", rexFile, `rex-html/${templateName}`], { encoding: "utf8" });
}
const GILDED_PALETTE_HEX = ["#f3d285", "#fde7ac", "#eed08c", "#f5d68a", "#fcfcfd"];
function assertHtmlSafetyAndGildedStyle(templateName, html, { requireArtworkMeta, expectedWidgetContent } = {}) {
  assert.ok(Buffer.byteLength(html, "utf8") <= 32768, `${templateName} > 32KB`);
  assert.ok(!html.includes("\0") && !html.toLowerCase().includes("calc(") && !html.toLowerCase().includes("backdrop-filter"), `${templateName} forbidden tokens`);
  const widgetMetaTags = html.match(/<meta\b[^>]*\bname\s*=\s*["']rex-widget["'][^>]*>/gi) || [];
  assert.equal(widgetMetaTags.length, 1, `${templateName} must contain 1 rex-widget meta`);
  const widgetMetaMatch = html.match(/<meta\s+name="rex-widget"\s+content="([^"]*)"/i);
  assert.ok(widgetMetaMatch && widgetMetaMatch[1].trim());
  if (expectedWidgetContent) assert.equal(widgetMetaMatch[1].trim(), expectedWidgetContent);
  if (requireArtworkMeta) assert.ok(html.includes('name="rex-artwork" content="palette,bottom-blur"'));
  else assert.ok(!/name="rex-artwork"/i.test(html));
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
  assert.ok(styleMatch && !styleMatch[1].includes("::before") && !html.includes(".pill-rate.is-local"));
  const styleCss = styleMatch[1];
  const pillRules = styleCss.match(/\.pill[^{]*\{([^}]*)\}/g) || [];
  assert.ok(pillRules.length >= 3);
  for (const r of pillRules) {
    const body = (r.match(/\{([^}]*)\}/) || [])[1] || "";
    assert.ok(!body.includes("max-width") && !/overflow\s*:\s*hidden/i.test(body) && !/text-overflow\s*:\s*ellipsis/i.test(body));
  }
  for (const hex of GILDED_PALETTE_HEX) assert.ok(styleCss.toLowerCase().includes(hex), `${templateName} missing ${hex}`);
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch);
  return { styleCss, scriptSource: scriptMatch[1] };
}
function mountHtmlCardSandbox(templateName, scriptSource, elementIds, item, opts = {}) {
  const elements = {};
  for (const id of elementIds) {
    const attrs = {};
    elements[id] = {
      id, style: {}, className: "", textContent: "", disabled: false, _listeners: {},
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k]; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener(ev, fn) { this._listeners[ev] = fn; }
    };
  }
  let contentCb = null, layoutCb = null, artworkCb = null, stateCb = null, nextTimerId = 1;
  let openMode = opts.openShouldThrow ? "sync-throw" : (opts.openMode || "resolve");
  let artworkThrows = !!opts.artworkThrows;
  let artworkFn = opts.customArtwork || ((src) => ({ background: "#10141c", bottomBlur: src + "?blur=1" }));
  const openCalls = [], pendingResolvers = [], activeTimers = new Map();
  const RexWidget = {
    content: { items: Array.isArray(item) ? item : (item ? [item] : []) },
    layout: opts.layout || { width: 240, height: 320, fontScale: 1, cornerRadius: 14 },
    state: opts.state || { focused: false },
    artwork: (src) => { if (artworkThrows) throw new Error("sim artwork throw"); return artworkFn(src); },
    onContentChanged: (cb) => { contentCb = cb; },
    onLayoutChanged: (cb) => { layoutCb = cb; },
    onArtworkChanged: (cb) => { artworkCb = cb; },
    onStateChanged: (cb) => { stateCb = cb; },
    open: (target, id) => {
      openCalls.push({ target, id });
      if (openMode === "sync-throw") throw new Error("sim sync open fail");
      if (openMode === "async-reject") return Promise.reject(new Error("sim async open reject"));
      if (openMode === "async-pending") return new Promise((resolve, reject) => pendingResolvers.push({ resolve, reject }));
      return Promise.resolve();
    }
  };
  if (opts.canOpen !== undefined) RexWidget.canOpen = opts.canOpen;
  const SandboxDate = (typeof opts.nowMs === "number")
    ? class extends Date {
        constructor(...a) { super(...(a.length ? a : [opts.nowMs])); }
        static now() { return opts.nowMs; }
      }
    : Date;
  const domSandbox = {
    window: { RexWidget },
    document: { getElementById: (id) => elements[id] },
    setTimeout: (fn, ms) => { const id = nextTimerId++; activeTimers.set(id, { fn, ms: Number(ms) || 0 }); return id; },
    clearTimeout: (id) => { activeTimers.delete(id); },
    Date: SandboxDate, Math, Promise, Array, String, RegExp, isNaN, isFinite
  };
  vm.runInNewContext(scriptSource, domSandbox, { filename: templateName });
  assert.ok(typeof contentCb === "function" && typeof layoutCb === "function" && typeof artworkCb === "function");
  return {
    elements, openCalls,
    pendingCount: () => pendingResolvers.length,
    activeTimerCount: () => activeTimers.size,
    flushTimers: (minMs = 0) => {
      for (const [id, e] of Array.from(activeTimers.entries())) {
        if (e.ms >= minMs) { activeTimers.delete(id); e.fn(); }
      }
    },
    setOpenMode: (m) => { openMode = m; },
    setArtworkThrows: (v) => { artworkThrows = !!v; },
    setCustomArtwork: (fn) => { artworkFn = fn; },
    rejectPendingOpen: (idx = 0) => { pendingResolvers[idx].reject(new Error("late reject")); },
    triggerContent: (items) => { RexWidget.content = { items }; contentCb(); },
    triggerLayout: (layoutObj) => { RexWidget.layout = layoutObj; layoutCb(); },
    triggerArtwork: () => artworkCb(),
    triggerState: (nextState) => { RexWidget.state = nextState; if (stateCb) stateCb(nextState); }
  };
}
function runHtmlTemplateCheck(templateName, item, opts = {}) {
  const html = readPackagedTemplate(templateName);
  const { styleCss, scriptSource } = assertHtmlSafetyAndGildedStyle(templateName, html, { requireArtworkMeta: true });
  assert.ok(styleCss.includes("rgba(6,8,12,.42)"));
  return mountHtmlCardSandbox(templateName, scriptSource, [
    "card", "art", "epBadge", "rateBadge",
    "info", "logo", "title", "rule", "meta",
    "notice", "empty", "focusRing", "open"
  ], item, opts);
}
function runStandardPosterCheck(item, opts = {}) {
  const html = readPackagedTemplate("standard-poster.html", path.join(DIST_DIR, "jcc-private-cinema-iOS-standard.rex"));
  const { scriptSource } = assertHtmlSafetyAndGildedStyle("standard-poster.html", html, { requireArtworkMeta: false, expectedWidgetContent: "type=poster-full" });
  return mountHtmlCardSandbox("standard-poster.html", scriptSource, [
    "frame", "posterBox", "art", "posterShade",
    "rateBadge", "epBadge", "empty", "railCopy",
    "rule", "title", "meta", "notice", "focusRing",
    "open"
  ], item, {
    ...opts, layout: opts.layout || { width: 107, height: 206.5, fontScale: 1, cornerRadius: 12 }
  });
}

(async () => {
  // --------------------------------------------------------------------------
  // Section 1: Full 21-Module Contract Sweep (iOS & tvOS) + Concurrency & Params
  // --------------------------------------------------------------------------
  const ios = createCatalogSandbox(IOS_JS);
  const metaIos = ios.ctx.WidgetMetadata;
  assert.equal(metaIos.id, "jcc.private.cinema");
  assert.equal(metaIos.version, "1.6.0");
  assert.ok(!metaIos.globalParams, "globalParams must be omitted");
  assert.equal(metaIos.modules.length, 21);
  for (const mod of metaIos.modules) {
    assert.equal(typeof ios.ctx[mod.functionName], "function", `missing iOS global fn ${mod.functionName}`);
    assert.ok(Number.isInteger(mod.cacheDuration) && mod.cacheDuration >= 60 && mod.cacheDuration <= 7200, `bad cacheDuration on ${mod.functionName}`);
  }

  const iosSweepCalls = [
    ["homeBanner", {}, true],
    ["weeklyOnAir", {}, false],
    ["recentTopRated", {}, true],
    ["overseasMovieLatest", {}, false],
    ["overseasDramaLatest", {}, false],
    ["jpKrDramaLatest", {}, false],
    ["cnDramaLatest", {}, false],
    ["cnMovieLatest", {}, false],
    ["hkTwLatest", {}, true],
    ["overseasAnimeLatest", {}, false],
    ["cnAnimeLatest", {}, false],
    ["documentaryLatest", { doc_type: "all" }, true],
    ["cnVarietyLatest", {}, false],
    ["overseasVarietyLatest", {}, false],
    ["kidsAnimationLatest", {}, false],
    ["classicMasterpieces", {}, true],
    ["upcomingReleases", {}, true],
    ["upcomingCnDrama", {}, false],
    ["upcomingOverseasDrama", {}, false],
    ["streamingReleases", {}, true]
  ];
  const iosSweepResults = await Promise.all(iosSweepCalls.map(([fn, prm]) => ios.ctx[fn](prm)));
  for (let i = 0; i < iosSweepCalls.length; i++) {
    assertValidVideoItems(iosSweepResults[i], { expectMixed: iosSweepCalls[i][2], expectPlatform: "ios" });
  }
  // cnPlatformCharts sweeps cleanly on non-platform fallback too
  const iosPlatRes = await ios.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all" });
  assertValidVideoItems(iosPlatRes, { expectMixed: true, expectPlatform: "ios" });

  const iosStats = ios.stats();
  assert.ok(iosStats.maxTmdbInFlight <= 14, `TMDB concurrency exceeded 14: ${iosStats.maxTmdbInFlight}`);
  assert.ok(iosStats.maxDoubanInFlight <= 5, `Douban concurrency exceeded 5: ${iosStats.maxDoubanInFlight}`);
  const nightTrackerIos = iosSweepResults[4].find((it) => it.id === 2001);
  assert.equal(nightTrackerIos.rating, 8.9);
  assert.ok(nightTrackerIos.genreTitle.includes("S2 全12集") && nightTrackerIos.genreTitle.includes("豆瓣 8.9"));
  const changAnIos = iosSweepResults[6].find((it) => it.id === 2002);
  assert.equal(changAnIos.rating, 7.8);
  assert.ok(changAnIos.genreTitle.includes("更至6集") && changAnIos.genreTitle.includes("TMDB 7.8"));

  // tvOS full 21-module contract sweep
  const tvos = createCatalogSandbox(TVOS_JS);
  const metaTv = tvos.ctx.WidgetMetadata;
  assert.equal(metaTv.id, "jcc.private.cinema.tv");
  assert.equal(metaTv.version, "1.6.0");
  assert.equal(metaTv.modules.length, 21);
  for (const mod of metaTv.modules) {
    assert.equal(typeof tvos.ctx[mod.functionName], "function");
    assert.ok(Number.isInteger(mod.cacheDuration) && mod.cacheDuration >= 60 && mod.cacheDuration <= 7200);
  }
  const tvosSweepResults = await Promise.all(iosSweepCalls.map(([fn, prm]) => tvos.ctx[fn](prm)));
  for (let i = 0; i < iosSweepCalls.length; i++) {
    assertValidVideoItems(tvosSweepResults[i], { expectMixed: iosSweepCalls[i][2], expectPlatform: "tvos" });
  }
  const tvPlatRes = await tvos.ctx.cnPlatformCharts({ platform: "tencent", media_type: "tv" });
  assertValidVideoItems(tvPlatRes, { expectMixed: false, expectPlatform: "tvos" });
  const nightTrackerTv = tvosSweepResults[4].find((it) => it.id === 2001);
  assert.ok(nightTrackerTv.genreTitle.startsWith("豆瓣 8.9 · S2全12集 · 昨日更"), `bad tvOS genreTitle: ${nightTrackerTv.genreTitle}`);

  // Slow TMDB semaphore cap <= 14 under burst
  const slowSemBox = createCatalogSandbox(IOS_JS, { tmdbDelayMs: 120 });
  const slowOuts = await Promise.all(Array.from({ length: 40 }, (_, i) => slowSemBox.ctx.tmdbGetSafe(`movie/${90000 + i}`, {}, 20)));
  assert.ok(slowOuts.every((r) => r === null));
  assert.ok(slowSemBox.stats().maxTmdbInFlight <= 14);
  await delay(150);

  // Param sanitization, prototype guard, rating bounds, short-title guard, documentary default top_rated
  assertValidVideoItems(await ios.ctx.overseasMovieLatest(null), { expectMixed: false, expectPlatform: "ios" });
  assertValidVideoItems(await ios.ctx.documentaryLatest(null), { expectMixed: true, expectPlatform: "ios" });
  const paramBox = createCatalogSandbox(IOS_JS);
  await paramBox.ctx.overseasMovieLatest({ page: "abc", min_votes: "" });
  const badParamCall = paramBox.tmdbCalls.find((c) => c.path === "discover/movie");
  assert.equal(badParamCall.params.page, 1);
  assert.equal(badParamCall.params["vote_count.gte"], 8);
  const callsAfterInit = paramBox.tmdbCalls.length;
  await paramBox.ctx.overseasMovieLatest({ min_votes: "abc" });
  await paramBox.ctx.overseasMovieLatest({ min_votes: "-5" });
  assert.equal(paramBox.tmdbCalls.length, callsAfterInit);
  await paramBox.ctx.overseasMovieLatest({ min_votes: "0" });
  assert.ok(paramBox.tmdbCalls.slice(callsAfterInit).some((c) => c.path === "discover/movie" && c.params["vote_count.gte"] === 0));
  assertValidVideoItems(await ios.ctx.homeBanner({ category: "toString" }), { expectMixed: true, expectPlatform: "ios" });
  assert.equal(ios.ctx.formatGenres(["toString", "constructor", 28, 10759]), "动作");
  assert.equal(ios.ctx.pickReliableRating(11, 0, 0, 2).score, undefined);
  assert.equal(ios.ctx.pickReliableRating(null, 0.01, 100, 2).score, undefined);
  assert.equal(ios.ctx.pickReliableRating(NaN, 8.1, 50, 2).tag, "TMDB 8.1");
  assert.equal(ios.ctx.safeRatingNum(11), 0);
  const overRated = ios.ctx.buildVideoItem({
    title: "OverRated", raw: {
      id: 9991, vote_average: 11, vote_count: 200,
      release_date: DAYS_10_AGO, genre_ids: [18]
    }
  }, "movie", null, null, { today: TODAY, yest: YEST });
  assert.equal(overRated._ratingSort, 0);
  assert.equal(overRated.item.rating, undefined);
  assert.equal(ios.ctx.titleMatchStrength("Italian Job", "It", ""), 0);
  assert.equal(ios.ctx.titleMatchStrength("英雄本色", "英雄", ""), 0);

  // Genre filters + doc top_rated default + pagination CN exclusion (5002 discover + 5003 detail isCN) + TV_DETAIL_CACHE dedupe
  const classicCrime = await ios.ctx.classicMasterpieces({ genre: "crime_mystery" });
  assert.ok(classicCrime.some((x) => x.id === "tv.2097") && !classicCrime.some((x) => x.id === "movie.1097"));
  const regionWestern = await ios.ctx.overseasDramaLatest({ region: "western" });
  assert.ok(regionWestern.some((x) => x.id === 2001));
  const movieP1 = await ios.ctx.overseasMovieLatest({ page: 1 });
  const movieP2 = await ios.ctx.overseasMovieLatest({ page: 2 });
  const p1Ids = new Set(movieP1.map((x) => x.id));
  assert.ok(movieP2.some((x) => x.id === 5001) && !movieP2.some((x) => x.id === 5002 || x.id === 5003) && !movieP2.some((x) => p1Ids.has(x.id)));
  const docP1 = await ios.ctx.documentaryLatest({ doc_type: "all", page: 1 });
  const docP2 = await ios.ctx.documentaryLatest({ doc_type: "all", page: 2 });
  assert.ok(docP2.some((x) => x.id === "tv.6001") && !docP2.some((x) => new Set(docP1.map((y) => y.id)).has(x.id)));
  const detCallsBefore = ios.tmdbCalls.filter((c) => c.path === "tv/2001").length;
  await ios.ctx.fetchTvDetailInfo(2001);
  assert.equal(ios.tmdbCalls.filter((c) => c.path === "tv/2001").length, detCallsBefore);

  // Category detail failure non-caching
  const catTimeoutBox = createCatalogSandbox(IOS_JS, { failOnceTvId: 2001 });
  const dFail1 = await catTimeoutBox.ctx.overseasDramaLatest({});
  assert.ok(!dFail1.find((it) => it.id === 2001).genreTitle.includes("S2 全12集"));
  const dFail2 = await catTimeoutBox.ctx.overseasDramaLatest({});
  assert.ok(dFail2.find((it) => it.id === 2001).genreTitle.includes("S2 全12集"));

  // --------------------------------------------------------------------------
  // Section 2: Packaging, 6 .rex Archives, cinema.fwd, & HTML Templates
  // --------------------------------------------------------------------------
  const fwdPath = path.join(DIST_DIR, "cinema.fwd");
  const iconPath = path.join(DIST_DIR, "icon.png");
  const iosRexPath = path.join(DIST_DIR, "jcc-private-cinema-iOS.rex");
  const iosStandardRexPath = path.join(DIST_DIR, "jcc-private-cinema-iOS-standard.rex");
  const tvosRexPath = path.join(DIST_DIR, "jcc-private-cinema-tvOS.rex");
  const iosLiteRexPath = path.join(DIST_DIR, "jcc-private-cinema-iOS-lite.rex");
  const iosStandardLiteRexPath = path.join(DIST_DIR, "jcc-private-cinema-iOS-standard-lite.rex");
  const tvosLiteRexPath = path.join(DIST_DIR, "jcc-private-cinema-tvOS-lite.rex");
  for (const p of [fwdPath, iconPath, iosRexPath, iosStandardRexPath, tvosRexPath, iosLiteRexPath, iosStandardLiteRexPath, tvosLiteRexPath]) {
    assert.ok(fs.existsSync(p), `missing dist artifact ${path.basename(p)}`);
  }
  assert.equal(fs.readdirSync(DIST_DIR).filter((f) => /^jcc-private-cinema-v.*\.rex$/.test(f)).length, 0);
  assert.equal(fs.readFileSync(iconPath).subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.ok(fs.readFileSync(iconPath).equals(fs.readFileSync(path.join(BASE_DIR, "src", "icon.png"))));

  const fwd = JSON.parse(fs.readFileSync(fwdPath, "utf8"));
  assert.equal(fwd.icon, `${EXPECTED_BASE_URL}/icon.png`);
  assert.equal(metaIos.icon, `${EXPECTED_BASE_URL}/icon.png`);
  assert.equal(metaTv.icon, `${EXPECTED_BASE_URL}/icon.png`);
  assert.equal(fwd.widgets.find((w) => w.id === "jcc.private.cinema").url, `${EXPECTED_BASE_URL}/jcc.private.cinema.js`);
  assert.equal(fwd.widgets.find((w) => w.id === "jcc.private.cinema.tv").url, `${EXPECTED_BASE_URL}/jcc.private.cinema.tv.js`);

  const inspectRex = (rexFile, expectedScript) => JSON.parse(execFileSync("python3", [
    "-BO", "-c",
    "import json,re,sys,zipfile; zf=zipfile.ZipFile(sys.argv[1]); man=json.loads(zf.read('rex-manifest.json').decode()); home=json.loads(zf.read('rex-home.json').decode()); lay=json.loads(zf.read('rex-layout.json').decode()); sc=zf.read(f'rex-scripts/{sys.argv[2]}').decode(); meta=json.loads(re.search(r'WidgetMetadata\\s*=\\s*(\\{[\\s\\S]*?\\n\\});', sc).group(1)); print(json.dumps({'manifest':man,'home':home,'names':zf.namelist(),'scriptText':sc,'layout':lay,'meta':meta}, ensure_ascii=False))",
    rexFile, expectedScript
  ], { encoding: "utf8" }));

  for (const [rexPathPkg, scriptNm, expSections] of [[iosRexPath, "jcc.private.cinema.js", 21], [iosStandardRexPath, "jcc.private.cinema.js", 26], [tvosRexPath, "jcc.private.cinema.tv.js", 21]]) {
    const pkg = inspectRex(rexPathPkg, scriptNm);
    assert.equal(pkg.layout.length, expSections);
    assert.equal(pkg.meta.version, "1.6.0");
    assert.equal(pkg.meta.modules.length, 21);
    const hb = pkg.meta.modules.find((m) => m.functionName === "homeBanner");
    assert.equal(hb.params.find((p) => p.name === "category").enumOptions.length, 20);
    assert.deepEqual(hb.params.find((p) => p.name === "days_ahead").belongTo, {
      paramName: "category", value: ["upcomingReleases", "upcomingCnDrama", "upcomingOverseasDrama"]
    });
    for (const upFn of ["upcomingReleases", "upcomingCnDrama", "upcomingOverseasDrama"]) {
      const rdP = pkg.meta.modules.find((m) => m.functionName === upFn).params.find((p) => p.name === "recent_days");
      assert.equal(rdP.value, "15");
      assert.deepEqual(rdP.enumOptions.map((o) => o.value), ["0", "15", "30"]);
    }
  }
  const stdPkg = inspectRex(iosStandardRexPath, "jcc.private.cinema.js");
  assert.deepEqual(stdPkg.names.filter((n) => n.startsWith("rex-html/")).sort(), ["rex-html/standard-poster.html"]);
  assert.deepEqual(stdPkg.layout.slice(21).map((s) => s.items[0].params.find((p) => p.key === "platform").value), ["tencent", "iqiyi", "youku", "mgtv", "bilibili"]);
  for (const [label, rexPath, scName, scFile, expLen, htmlNames] of [
    ["iOS-lite", iosLiteRexPath, "jcc.private.cinema.js", IOS_JS, 7, ["rex-html/template-1.html", "rex-html/template-3.html"]],
    ["iOS-std-lite", iosStandardLiteRexPath, "jcc.private.cinema.js", IOS_JS, 7, ["rex-html/standard-poster.html"]],
    ["tvOS-lite", tvosLiteRexPath, "jcc.private.cinema.tv.js", TVOS_JS, 7, []]
  ]) {
    const pkg = inspectRex(rexPath, scName);
    assert.equal(pkg.layout.length, expLen, `${label} section count`);
    assert.equal(pkg.scriptText, fs.readFileSync(scFile, "utf8"));
    assert.equal(pkg.meta.modules.length, 21);
    assert.deepEqual(pkg.names.filter((n) => n.startsWith("rex-html/")).sort(), htmlNames);
  }

  // build.py validate_rex_package full/lite/HTML tamper rejection
  const tamperOk = execFileSync("python3", [
    "-BO", "-c",
    [
      "import importlib.util, json, re, sys, tempfile, zipfile",
      "from pathlib import Path",
      "spec = importlib.util.spec_from_file_location('bmod', sys.argv[1]); bmod = importlib.util.module_from_spec(spec); spec.loader.exec_module(bmod)",
      "ios_full, ios_std, ios_lite, ios_std_lite, tvos_lite = (Path(p) for p in sys.argv[2:7])",
      "base_url, icon_bytes = sys.argv[7], Path(sys.argv[8]).read_bytes()",
      "for rp, mv, sn, eh, ehn, scnt in [(ios_full,2,'jcc.private.cinema.js',True,{'template-1.html','template-2.html','template-3.html'},21),(ios_std,2,'jcc.private.cinema.js',True,{'standard-poster.html'},26),(ios_lite,2,'jcc.private.cinema.js',True,{'template-1.html','template-3.html'},7),(ios_std_lite,2,'jcc.private.cinema.js',True,{'standard-poster.html'},7),(tvos_lite,1,'jcc.private.cinema.tv.js',False,set(),7)]:",
      "  kw = {'expected_section_ids': bmod.LITE_SECTION_IDS, 'expected_referenced_fns': bmod.LITE_REFERENCED_FNS, 'expected_section_fns': bmod.LITE_SECTION_FNS} if scnt == 7 else {}",
      "  bmod.validate_rex_package(rp, mv, sn, expected_icon_bytes=icon_bytes, expect_html=eh, expected_html_names=ehn, expected_base_url=base_url, expected_section_count=scnt, **kw)",
      "def tamper(src, dst, sc_fn=None, lay_fn=None, extra=None):",
      "  with zipfile.ZipFile(src) as zi, zipfile.ZipFile(dst, 'w') as zo:",
      "    for nm in zi.namelist():",
      "      d = zi.read(nm)",
      "      if sc_fn and nm.startswith('rex-scripts/'): d = sc_fn(d.decode()).encode()",
      "      if lay_fn and nm == 'rex-layout.json': d = json.dumps(lay_fn(json.loads(d.decode())), ensure_ascii=False).encode()",
      "      zo.writestr(nm, d)",
      "    if extra:",
      "      for k, v in extra.items(): zo.writestr(k, v)",
      "def expect_err(fn):",
      "  try: fn(); raise SystemExit('expected ValueError')",
      "  except ValueError: pass",
      "with tempfile.TemporaryDirectory() as td:",
      "  td = Path(td)",
      "  tamper(ios_full, td / 'dup.rex', sc_fn=lambda t: t.replace('\"value\": \"upcomingReleases\"', '\"value\": \"recentTopRated\"', 1))",
      "  expect_err(lambda: bmod.validate_rex_package(td / 'dup.rex', 2, 'jcc.private.cinema.js', expected_base_url=base_url))",
      "  tamper(ios_std, td / 'std.rex', lay_fn=lambda l: (l[-1]['items'][0]['params'][0].update({'value': 'tencent'}) or l))",
      "  expect_err(lambda: bmod.validate_rex_package(td / 'std.rex', 2, 'jcc.private.cinema.js', expect_html=True, expected_html_names={'standard-poster.html'}, expected_base_url=base_url, expected_section_count=26))",
      "  with zipfile.ZipFile(ios_full) as zf: tpl2 = zf.read('rex-html/template-2.html')",
      "  tamper(ios_lite, td / 'exh.rex', extra={'rex-html/template-2.html': tpl2})",
      "  expect_err(lambda: bmod.validate_rex_package(td / 'exh.rex', 2, 'jcc.private.cinema.js', expect_html=True, expected_html_names={'template-1.html','template-3.html'}, expected_base_url=base_url, expected_section_count=7, expected_section_ids=bmod.LITE_SECTION_IDS))",
      "  expect_err(lambda: bmod._validate_rex_widget_meta('<meta name=\"rex-widget\" content=\"type=full-width;height=1\">', 'h1'))",
      "print('TAMPER_ALL_OK')"
    ].join("\n"),
    path.join(BASE_DIR, "build.py"), iosRexPath, iosStandardRexPath, iosLiteRexPath, iosStandardLiteRexPath, tvosLiteRexPath, EXPECTED_BASE_URL, iconPath
  ], { encoding: "utf8" });
  assert.ok(tamperOk.includes("TAMPER_ALL_OK"));

  // HTML card-template.html & standard-poster.html checks
  assert.ok(fs.existsSync(path.join(HTML_DIR, "card-template.html")));
  for (const oldTpl of ["template-1.html", "template-2.html", "template-3.html"]) assert.equal(fs.existsSync(path.join(HTML_DIR, oldTpl)), false);

  const t1Done = runHtmlTemplateCheck("template-1.html", nightTrackerIos);
  assert.equal(t1Done.elements.epBadge.textContent, "S2 全12集");
  assert.equal(t1Done.elements.rateBadge.textContent, "豆瓣 8.9");
  assert.ok(t1Done.elements.meta.className.includes("is-fresh") && t1Done.elements.art.getAttribute("src").includes("clean_2001_p.jpg"));
  const t2Movie = runHtmlTemplateCheck("template-2.html", iosSweepResults[3].find((it) => it.id === 1001));
  assert.ok(t2Movie.elements.art.getAttribute("src").includes("clean_1001_b.jpg"));
  t2Movie.elements.open._listeners.click();
  await delay(0);
  assert.deepEqual(t2Movie.openCalls, [{ target: "item", id: 1001 }]);

  for (const tpl of ["template-1.html", "template-2.html", "template-3.html"]) {
    const t = runHtmlTemplateCheck(tpl, {
      id: "tv.2005", type: "tmdb", mediaType: "tv",
      title: "精选<img onerror=alert(1)>", posterPath: "https://img.test/p.jpg",
      backdropPath: "https://img.test/b.jpg",
      genreTitle: "S1 更至3集 · 今日更新 · 豆瓣 8.8 · 剧情"
    }, { openShouldThrow: true });
    assert.equal(t.elements.title.textContent, "精选<img onerror=alert(1)>");
    t.elements.open._listeners.click();
    t.setOpenMode("async-reject");
    t.elements.open._listeners.click();
    await delay(5);
    assert.equal(t.elements.notice.textContent, "暂时无法打开");
    t.setOpenMode("async-pending");
    t.elements.open._listeners.click();
    t.triggerContent([
      {
        id: "tv.2005", type: "tmdb", mediaType: "tv",
        title: "刷新", posterPath: "https://img.test/p.jpg",
        backdropPath: "https://img.test/b.jpg",
        genreTitle: "更至4集"
      }
    ]);
    t.elements.open._listeners.click();
    assert.equal(t.openCalls.length, 3);
    t.triggerContent([
      {
        id: 1001, type: "tmdb", mediaType: "movie",
        title: 12345, rating: 15, posterPath: "https://img.test/p1.jpg",
        backdropPath: "https://img.test/b1.jpg"
      }
    ]);
    t.rejectPendingOpen(0);
    await delay(5);
    assert.equal(t.elements.notice.style.display, "none");
    // Cross-media numeric ID isolation & 10s timer unlock
    t.setOpenMode("async-pending");
    t.triggerContent([{ id: 100, type: "tmdb", mediaType: "movie", title: "M100", posterPath: "/m.jpg" }]);
    t.elements.open._listeners.click();
    assert.equal(t.activeTimerCount(), 1);
    t.triggerContent([{ id: 100, type: "tmdb", mediaType: "tv", title: "T100", posterPath: "/t.jpg" }]);
    t.setOpenMode("resolve");
    t.elements.open._listeners.click();
    await delay(5);
    assert.equal(t.activeTimerCount(), 0);
    t.setOpenMode("async-pending");
    t.elements.open._listeners.click();
    t.flushTimers(10000);
    t.setOpenMode("resolve");
    t.elements.open._listeners.click();
    await delay(5);
    // canOpen + onStateChanged + compact height & narrow badges
    let allowOpen = false;
    const perm = runHtmlTemplateCheck(tpl, { id: "c100", title: "权限测试", mediaType: "movie" }, { canOpen: () => allowOpen });
    assert.equal(perm.elements.open.disabled, true);
    allowOpen = true;
    perm.triggerState({ focused: true });
    assert.equal(perm.elements.open.disabled, false);
    assert.ok(perm.elements.card.className.includes("is-focused"));
  }
  const tNarrow = runHtmlTemplateCheck("template-1.html", {
    id: 91001, type: "tmdb", mediaType: "tv",
    title: "窄卡", posterPath: "/p.jpg", genreTitle: "S37 更至18集 · 豆瓣 8.9 · 今日更新 · 动画"
  });
  tNarrow.triggerLayout({ width: 170, height: 250, fontScale: 1.1 });
  assert.equal(tNarrow.elements.epBadge.textContent, "S37·18集");
  assert.equal(tNarrow.elements.rateBadge.textContent, "豆 8.9");
  tNarrow.triggerLayout({ width: 125, height: 190, fontScale: 1.35 });
  assert.equal(tNarrow.elements.epBadge.style.display, "none");
  assert.ok(tNarrow.elements.meta.textContent.includes("S37·18集"));
  // Height 120px upcoming vs released/past
  const tPast120 = runHtmlTemplateCheck("template-3.html", {
    id: 39901, type: "tmdb", mediaType: "movie",
    title: "今日新片", releaseDate: TODAY, posterPath: "/p1.jpg",
    genreTitle: "今日上映 · 剧情"
  });
  tPast120.triggerLayout({ width: 160, height: 120 });
  assert.equal(tPast120.elements.meta.style.display, "none");
  const tFut120 = runHtmlTemplateCheck("template-3.html", { id: 39903, type: "tmdb", mediaType: "movie", title: "未来电影", releaseDate: bjDateShift(10), posterPath: "/p3.jpg", genreTitle: `${bjDateShift(10).slice(5).replace("-", ".")}上映 · 科幻` });
  tFut120.triggerLayout({ width: 160, height: 120 });
  assert.equal(tFut120.elements.meta.style.display, "block");
  for (const [tagLabel, expectFresh] of [
    ["今日已上映 · 科幻", true],
    ["今日已开播 · 剧情", true],
    ["今日开播 · 剧情", true],
    [`${DAYS_10_AGO.slice(5).replace("-", ".")}已上映 · 科幻`, false],
    [`${DAYS_10_AGO.slice(5).replace("-", ".")}已开播 · 悬疑`, false]
  ]) {
    const tRec120 = runHtmlTemplateCheck("template-3.html", {
      id: 39905, type: "tmdb", mediaType: tagLabel.includes("上映") ? "movie" : "tv",
      title: "近期已播", releaseDate: expectFresh ? TODAY : DAYS_10_AGO, posterPath: "/pr.jpg", genreTitle: tagLabel
    });
    tRec120.triggerLayout({ width: 160, height: 120 });
    assert.equal(tRec120.elements.meta.style.display, "block");
    assert.equal(tRec120.elements.meta.className.includes("is-fresh"), expectFresh);
  }

  // standard-poster.html checks
  const assertZeroClip = (t, lay, lbl) => {
    const fH = parseFloat(t.elements.frame.style.height), pH = parseFloat(t.elements.posterBox.style.height);
    const cTop = parseFloat(t.elements.railCopy.style.top), tSz = parseFloat(t.elements.title.style.fontSize);
    const mVis = t.elements.meta.style.display !== "none", rVis = t.elements.rule.style.display !== "none";
    const cBot = cTop + tSz * 1.28 + (mVis ? parseFloat(t.elements.meta.style.fontSize) * 1.25 + 2 : 0) + (rVis ? 5 : 0);
    assert.ok(fH === lay.height && pH >= 60 && cTop > pH && cBot <= lay.height, `${lbl}: vertical clipping`);
  };
  const iosLay = { width: 107, height: 206.5, fontScale: 1, cornerRadius: 12 };
  const iosLay13 = { width: 107, height: 206.5, fontScale: 1.3, cornerRadius: 12 };
  const ipadLay = { width: 155, height: 278.5, fontScale: 1, cornerRadius: 12 };
  const sp = runStandardPosterCheck({
    id: 98001, type: "tmdb", mediaType: "tv",
    title: "暗夜追更剧", posterPath: "/p.jpg",
    releaseDate: TODAY, rating: 7.4, genreTitle: "更至12集 · 今日更新 · 豆瓣 8.6 · 悬疑/犯罪"
  }, { layout: iosLay });
  assert.equal(sp.elements.rateBadge.textContent, "豆 8.6");
  assert.equal(sp.elements.meta.textContent, "• 今日更新 · 悬疑");
  assertZeroClip(sp, iosLay, "iOS 1x");
  sp.triggerLayout(iosLay13);
  assert.equal(sp.elements.meta.textContent, "• 今日更新");
  assertZeroClip(sp, iosLay13, "iOS 1.3x");
  sp.triggerLayout(ipadLay);
  assert.equal(sp.elements.rateBadge.textContent, "豆瓣 8.6");
  assert.equal(sp.elements.meta.textContent, "• 今日更新 · 悬疑 · 犯罪");
  sp.triggerLayout(iosLay);
  sp.triggerContent([
    {
      id: 98004, type: "tmdb", mediaType: "movie",
      title: "经典", posterPath: "/p4.jpg", releaseDate: "2014-11-07",
      rating: 8.7, genreTitle: "2014.11.07上映 · 豆瓣 9.4 · 科幻/剧情"
    }
  ]);
  assert.equal(sp.elements.meta.textContent, "2014 · 科幻");
  sp.triggerContent([{ id: "tv.98008", type: "tmdb", mediaType: "tv", title: "菜鸟老警", posterPath: "/p8.jpg", releaseDate: `${NEXT_1_YEAR}-01-06`, genreTitle: `${NEXT_1_YEAR}.01.06开播 · 剧情` }]);
  assert.equal(sp.elements.meta.textContent, `${NEXT_1_YEAR.slice(2)}.01.06 开播`);
  sp.setOpenMode("async-reject");
  sp.elements.open._listeners.click();
  await delay(5);
  assert.equal(sp.elements.notice.style.display, "block");
  assert.equal(sp.elements.meta.style.display, "none");
  {
    const spRec = runStandardPosterCheck({
      id: 98009, type: "tmdb", mediaType: "tv", title: "今日已开播剧", posterPath: "/p9.jpg",
      releaseDate: TODAY, rating: 7.9, genreTitle: "今日已开播 · 剧情"
    }, { layout: iosLay });
    assert.equal(spRec.elements.rateBadge.textContent, "7.9");
    assert.equal(spRec.elements.meta.textContent, "• 今日已开播");
    assertZeroClip(spRec, iosLay, "iOS 1x recent today tv");
    spRec.triggerLayout(ipadLay);
    assert.equal(spRec.elements.meta.textContent, "• 今日已开播 · 剧情");
    spRec.triggerLayout(iosLay13);
    assert.equal(spRec.elements.meta.textContent, "• 今日已开播");
    assertZeroClip(spRec, iosLay13, "iOS 1.3x recent today tv");
    spRec.triggerLayout(iosLay);
    spRec.triggerContent([{ id: 98013, type: "tmdb", mediaType: "movie", title: "今日已映片", posterPath: "/p13.jpg", releaseDate: TODAY, genreTitle: "今日已上映 · 科幻" }]);
    assert.equal(spRec.elements.meta.textContent, "• 今日已上映");
    spRec.triggerLayout(ipadLay);
    assert.equal(spRec.elements.meta.textContent, "• 今日已上映 · 科幻");
    spRec.triggerLayout(iosLay);
    spRec.triggerContent([{ id: 98010, type: "tmdb", mediaType: "movie", title: "已映片", posterPath: "/p10.jpg", releaseDate: DAYS_10_AGO, genreTitle: `${DAYS_10_AGO.slice(5).replace("-", ".")}已上映 · 科幻` }]);
    assert.equal(spRec.elements.meta.textContent, `${DAYS_10_AGO.slice(5).replace("-", ".")} 已上映`);
    spRec.triggerLayout(ipadLay);
    assert.equal(spRec.elements.meta.textContent, `${DAYS_10_AGO.slice(5).replace("-", ".")} 已上映 · 科幻`);
    const spNy = runStandardPosterCheck({
      id: 98011, type: "tmdb", mediaType: "tv", title: "跨年已开播剧", posterPath: "/p11.jpg",
      releaseDate: "2026-12-31", genreTitle: "2026.12.31已开播 · 剧情"
    }, { layout: iosLay, nowMs: Date.UTC(2027, 0, 5, 12, 0, 0) });
    assert.equal(spNy.elements.meta.textContent, "26.12.31 已开播");
    spNy.triggerLayout(iosLay13);
    assert.equal(spNy.elements.meta.textContent, "12.31 已开播");
    spNy.triggerContent([{ id: 98012, type: "tmdb", mediaType: "movie", title: "旧片", posterPath: "/p12.jpg", releaseDate: "2014-11-07", genreTitle: "2014.11.07上映 · 科幻" }]);
    assert.equal(spNy.elements.meta.textContent, "2014 · 科幻");
  }

  // Also verify backdropPaths multi-entry fallback, onArtworkChanged retry cap (2), & rating normalization
  {
    const tCover = runHtmlTemplateCheck("template-2.html", {
      id: 2, type: "tmdb", mediaType: "movie",
      title: "CoverFlow", coverUrl: "https://img.test/c1.jpg",
      backdropPaths: ["https://img.test/b0.jpg", "https://img.test/b1.jpg"],
      genreTitle: "动作"
    }, {
      customArtwork: (src) => (src.includes("c1") ? { background: "#abcdef", bottomBlur: src + "?blur=1" } : null)
    });
    assert.equal(tCover.elements.art.getAttribute("src"), "https://img.test/b0.jpg");
    tCover.elements.art.onerror();
    assert.equal(tCover.elements.art.getAttribute("src"), "https://img.test/b1.jpg");
    tCover.elements.art.onerror();
    assert.equal(tCover.elements.card.style.backgroundColor, "#abcdef");
    tCover.elements.art.onerror();
    tCover.elements.art.onerror();
    assert.equal(tCover.elements.art.style.display, "none");
    tCover.triggerArtwork();
    assert.equal(tCover.elements.art.style.display, "block");
    for (let r = 0; r < 2; r++) {
      while (tCover.elements.art.style.display !== "none") tCover.elements.art.onerror();
      tCover.triggerArtwork();
    }
    assert.equal(tCover.elements.art.style.display, "none", "artwork retries must cap at 2");
    tCover.setArtworkThrows(true);
    tCover.triggerContent([{ id: 3, type: "tmdb", mediaType: "movie", title: "Ok", posterPath: "https://img.test/ok.jpg", backdropPath: "https://img.test/ok.jpg", genreTitle: `TMDB 7.8${"0".repeat(25)} · 科幻` }]);
    assert.equal(tCover.elements.rateBadge.textContent, "TMDB 7.8");
    tCover.triggerLayout({ width: 240, cornerRadius: 0 });
    assert.equal(tCover.elements.focusRing.style.borderRadius, "0px");
    tCover.triggerLayout({ width: 240, height: 140 });
    assert.equal(tCover.elements.meta.style.display, "none");
  }

  // --------------------------------------------------------------------------
  // Section 3: Douban Precision, TV Calibration, Pool Isolation, & Storage v3
  // --------------------------------------------------------------------------
  // 3A. TV episode calibration edge cases (S3 unmatched, ongoing null ep, ep > total, Special S0, 未完结, Canceled future)
  assert.equal(ios.ctx.buildCalibratedTvStatus({
    season: 3, episode: 2, seasonTotal: 12,
    isEnded: false, hasFutureNextEp: true,
    airDate: TODAY
  }, { score: 8.5, airedEp: 12, totalEp: 12, isFinished: true, exactSeasonMatch: false }, false).epLabel, "S3 更至2集");
  assert.equal(ios.ctx.buildCalibratedTvStatus({
    season: 1, seasonTotal: 24, isEnded: false,
    hasFutureNextEp: false, airDate: TODAY
  }, null, false).epLabel, "共24集");
  assert.equal(ios.ctx.buildCalibratedTvStatus({
    season: 1, episode: 12, seasonTotal: 10,
    isEnded: true, hasFutureNextEp: false,
    airDate: YEST
  }, null, false).epLabel, "全12集");
  const spTv = await ios.ctx.fetchTvDetailInfo(7001);
  assert.equal(ios.ctx.buildCalibratedTvStatus(spTv, null, false).epLabel, "S2 共12集");
  const parsedUnfin = ios.ctx.parseDoubanEpisodesText("更新至4集 / 共12集 / 未完结");
  assert.equal(parsedUnfin.isFinished, false);
  assert.equal(ios.ctx.buildCalibratedTvStatus({ episode: 4, seasonTotal: 12, isEnded: false }, parsedUnfin, false).epLabel, "更至4集");
  assert.equal(ios.ctx.buildCalibratedTvStatus({
    episode: 4, seasonTotal: 12, isCanceled: true,
    isEnded: true, hasFutureNextEp: false
  }, null, false).epLabel, "更至4集");
  assert.equal(ios.ctx.buildCalibratedTvStatus({
    episode: 12, seasonTotal: 12, isCanceled: true,
    isEnded: true, hasFutureNextEp: false
  }, null, false).epLabel, "全12集");

  // 3B. Douban pool homonym/season isolation, circuit breaker, Ch2/Ch3 S2+ upgrade, zero negative cache
  ios.ctx.upsertDoubanPool("重名测试剧", "", "tv", { score: 8.0, airedEp: 24, totalEp: 24, isFinished: true, year: "2020" });
  ios.ctx.upsertDoubanPool("重名测试剧", "", "tv", { score: 7.5, airedEp: 2, totalEp: null, isFinished: false, year: "2026" });
  const h2026 = ios.ctx.lookupDoubanPool("重名测试剧", "", "2026", "2026", "tv", 1);
  assert.ok(h2026 && h2026.airedEp === 2 && h2026.isFinished === false);
  for (let i = 0; i < 1600; i++) ios.ctx.upsertDoubanPool(`批量压测_${i}`, "", "tv", { score: 8.1, year: CUR_YEAR });
  assert.ok(ios.evalInSandbox("DOUBAN_POOL_INDEX.size") <= 1500);
  const capMap = new Map();
  for (let i = 0; i < 1500; i++) ios.ctx.cacheSet(capMap, `k${i}`, i, 60000);
  ios.ctx.cacheSet(capMap, "k500", 999, 60000);
  assert.equal(capMap.size, 1500);
  assert.equal(ios.evalInSandbox("typeof DOUBAN_SEARCH_JOINERS"), "undefined");

  // IMDb 404/movie_not_found must NOT trip circuit breaker; Channel 3 detail 503 must NOT negative-cache
  for (const tid of ["tt8880001", "tt8880002", "tt8880003", "tt8880004"]) await ios.ctx.fetchDoubanByImdbDirect(tid, "movie");
  assert.equal((await ios.ctx.fetchDoubanByImdbDirect("tt8880005", "movie")).score, 8.8);
  assert.equal(await ios.ctx.fetchDoubanPrecision({
    title: "详情超时剧", origTitle: "", imdbId: "",
    firstYear: CUR_YEAR, latestYear: CUR_YEAR,
    mediaType: "tv", seasonNum: 1
  }), null);
  assert.equal((await ios.ctx.fetchDoubanPrecision({
    title: "详情超时剧", origTitle: "", imdbId: "",
    firstYear: CUR_YEAR, latestYear: CUR_YEAR,
    mediaType: "tv", seasonNum: 1
  })).score, 8.4);

  // S1 rejects S2+, S2+ rejects Specials, unknown season never exact, Ch3 S2+ advances second variant (追分剧 第2季 -> 9.0), & original_title conflict rejected
  {
    const s2Store = makeBackingStorage(false);
    const ch3Queries = [];
    const s2Box = createCatalogSandbox(IOS_JS, {
      storage: s2Store.api,
      onHttpPost: async (url) => url.includes("tt9910011")
        ? {
          status: 200, data: {
            id: "https://api.douban.com/v2/movie/99100",
            title: "测试剧 第二季 OVA", rating: { average: "9.0", numRaters: 2000 }
          }
        }
        : emptyImdbPost(),
      onHttpGet: async (url) => {
        if (url.includes("subject_suggest")) {
          ch3Queries.push(decodeURIComponent(url.split("?q=")[1] || ""));
          if (url.includes(encodeURIComponent("追分剧 第二季"))) return {
            status: 200, data: [{ id: "5021", title: "追分剧", year: PREV_2_YEAR, episode: "10" }]
          };
          if (url.includes(encodeURIComponent("追分剧 第2季"))) return {
            status: 200, data: [{ id: "5022", title: "追分剧 第2季", year: CUR_YEAR, episode: "12" }]
          };
          if (url.includes(encodeURIComponent("未知季测试"))) return {
            status: 200, data: [{ id: "99203", title: "未知季测试", year: CUR_YEAR, episode: "12" }]
          };
          return { status: 200, data: [] };
        }
        if (url.includes("subject_abstract?subject_id=5022")) return {
          status: 200, data: { subject: { title: "追分剧 第2季", rate: "9.0", episodes_count: "12" } }
        };
        if (url.includes("subject_abstract?subject_id=99203")) return {
          status: 200, data: { subject: { title: "未知季测试", rate: "8.4", episodes_count: "12" } }
        };
        if (url.includes("search/weixin") && url.includes(encodeURIComponent("追分剧"))) return {
          status: 200, data: {
            subjects: {
              items: [
                {
                  target: {
                    id: "5020", type: "tv", title: "追分剧",
                    year: PREV_2_YEAR, rating: { value: 7.1, count: 1000 }
                  }
                }
              ]
            }
          }
        };
        if (url.includes("search/weixin") && url.includes(encodeURIComponent("系列剧"))) return {
          status: 200, data: {
            subjects: {
              items: [
                {
                  target: {
                    id: "99202", type: "tv", title: "系列剧 第二季 特别篇",
                    year: CUR_YEAR, rating: { value: 8.8, count: 1500 }
                  }
                }
              ]
            }
          }
        };
        if (url.includes("search/weixin") && url.includes(encodeURIComponent("同名异作"))) return {
          status: 200, data: {
            subjects: {
              items: [
                {
                  target: {
                    id: "99205", type: "movie", title: "同名异作",
                    original_title: "Wrong Origin Film",
                    year: CUR_YEAR, rating: { value: 9.1, count: 2000 }
                  }
                }
              ]
            }
          }
        };
        return emptyDoubanGet(url);
      }
    });
    assert.equal(await s2Box.ctx.fetchDoubanPrecision({
      title: "测试剧A", origTitle: "", tmdbId: 9910011,
      imdbId: "tt9910011", firstYear: CUR_YEAR,
      latestYear: CUR_YEAR, mediaType: "tv",
      seasonNum: 1
    }), null);
    assert.equal(await s2Box.ctx.fetchDoubanPrecision({
      title: "系列剧", origTitle: "", tmdbId: 99202,
      imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR,
      mediaType: "tv", seasonNum: 2
    }), null);
    const unkS = await s2Box.ctx.fetchDoubanPrecision({
      title: "未知季测试", origTitle: "", tmdbId: 99203,
      imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR,
      mediaType: "tv", seasonNum: null
    });
    assert.equal(unkS.score, 8.4);
    assert.equal(unkS.exactSeasonMatch, false);
    assert.equal(await s2Box.ctx.fetchDoubanPrecision({
      title: "同名异作", origTitle: "True Original Title",
      tmdbId: 99205, imdbId: "", firstYear: CUR_YEAR,
      latestYear: CUR_YEAR, mediaType: "movie"
    }), null);

    // Ch3 S2+ upgrade advances from "追分剧 第二季" -> "追分剧 第2季"
    s2Box.ctx.upsertDoubanPool("追分剧", "", "tv", { score: 7.1, year: PREV_2_YEAR });
    const ch3Out = await s2Box.ctx.fetchDoubanPrecision({
      title: "追分剧", origTitle: "", tmdbId: 9910020,
      imdbId: "", firstYear: PREV_2_YEAR, latestYear: CUR_YEAR,
      mediaType: "tv", seasonNum: 2
    });
    assert.equal(ch3Out && ch3Out.score, 9.0, "Ch3 upgrade must advance to second Arabic-digit S2 variant");
    assert.equal(ch3Out.scoreExactSeason, true);
    assert.ok(ch3Queries.includes("追分剧 第二季") && ch3Queries.includes("追分剧 第2季"));
    assert.equal(s2Box.ctx.classifyTitleSeason("美国恐怖故事 第十二季", 12, "美国恐怖故事"), "exact");
    assert.equal(s2Box.ctx.classifyTitleSeason("测试剧 第一季 第二季", 2, "测试剧"), "ambiguous");
    assert.equal(s2Box.ctx.unifyNumerals("Gen V"), "Gen V");

    // 403/429 queued storm short-circuits inside DOUBAN_GATE + Channel 3 S2 upgrade skips >2 queries
    s2Box.evalInSandbox("DOUBAN_ITEM_CACHE.clear();");
    await s2Box.ctx.flushPersistedScores(500);
    assert.equal(s2Store.rawMap.has("jcc_cinema_db_v3:tv:tmdb:99203"), false, "unknown seasonNum must NOT persist");
  }

  // Movie trailing sequel rejection (#2): 无间道 (2002) rejects 无间道2 (shared/distinct origTitle, precision & pool) and 无间道（Ⅱ）; 第九区 stays valid
  {
    let seqVariant = "sharedOrig";
    const seqSt = makeBackingStorage(false);
    const seqBox = createCatalogSandbox(IOS_JS, {
      storage: seqSt.api,
      onHttpPost: emptyImdbPost,
      onHttpGet: async (url) => {
        if (url.includes("search/weixin") && url.includes(encodeURIComponent("无间道"))) {
          if (seqVariant === "origOnly") return {
            status: 200, data: { subjects: { items: [{ target: { id: "1307913", type: "movie", title: "无间道", year: "", rating: { value: 9.1, count: 50000 } } }] } }
          };
          const title = seqVariant === "roman" ? "无间道（Ⅱ）" : "无间道2";
          const orig = seqVariant === "sharedOrig" ? "Infernal Affairs" : "Infernal Affairs II";
          return {
            status: 200, data: { subjects: { items: [{ target: { id: "1307914", type: "movie", title, original_title: orig, year: "2003", rating: { value: 8.7, count: 50000 } } }] } }
          };
        }
        if (url.includes("subject_suggest") && url.includes(encodeURIComponent("无间道"))) {
          if (seqVariant === "origOnly") return { status: 200, data: [{ id: "1307913", title: "无间道", year: "" }] };
          const title = seqVariant === "roman" ? "无间道（Ⅱ）" : "无间道2";
          const orig = seqVariant === "sharedOrig" ? "Infernal Affairs" : "Infernal Affairs II";
          return { status: 200, data: [{ id: "1307914", title, original_title: orig, year: "2003" }] };
        }
        if (url.includes("subject_abstract") && url.includes("1307913")) return {
          status: 200, data: { subject: { id: "1307913", title: "无间道", rate: "9.1" } }
        };
        if (url.includes("rexxar/api/v2/movie/1307913")) return {
          status: 200, data: { id: "1307913", title: "无间道", rating: { value: 9.1, count: 50000 } }
        };
        if (url.includes("subject_suggest") && url.includes(encodeURIComponent("第九区"))) return {
          status: 200, data: [{ id: "3006772", title: "第九区", original_title: "District 9", year: "2009" }]
        };
        if (url.includes("subject_abstract") && url.includes("3006772")) return {
          status: 200, data: { subject: { id: "3006772", title: "第九区", rate: "8.4" } }
        };
        if (url.includes("rexxar/api/v2/movie/3006772")) return {
          status: 200, data: { id: "3006772", title: "第九区", original_title: "District 9", rating: { value: 8.4, count: 5000 } }
        };
        return emptyDoubanGet(url);
      }
    });
    for (const [vMode, tid] of [["sharedOrig", 10775], ["roman", 10776]]) {
      seqVariant = vMode;
      assert.equal(await seqBox.ctx.fetchDoubanPrecision({
        title: "无间道", origTitle: "Infernal Affairs", tmdbId: tid,
        imdbId: "", firstYear: "2002", latestYear: "2002", mediaType: "movie"
      }), null, `movie 无间道 must reject ${vMode} sequel`);
      await seqBox.ctx.flushPersistedScores(300);
      assert.equal(seqSt.rawMap.has(`jcc_cinema_db_v3:m:tmdb:${tid}`), false);
    }
    seqBox.evalInSandbox("DOUBAN_POOL_INDEX.clear();");
    seqBox.ctx.upsertDoubanPool("无间道2", "Infernal Affairs", "movie", { score: 8.7, year: "" });
    seqBox.ctx.upsertDoubanPool("无间道", "Infernal Affairs", "movie", { score: null, year: "" });
    const poolNoYear = seqBox.ctx.lookupDoubanPool("无间道", "Infernal Affairs", "", "", "movie", null);
    assert.ok(!poolNoYear || !poolNoYear.score, "yearless sequel must NOT pollute unrated original in pool");
    seqBox.evalInSandbox("DOUBAN_POOL_INDEX.clear();");
    seqBox.ctx.upsertDoubanPool("无间道", "无间道", "movie", { score: 9.1, year: "" });
    assert.equal(seqBox.ctx.lookupDoubanPool("无间道2", "无间道", "", "", "movie", null), null, "original movie 9.1 must NOT bleed into unrated sequel sharing origTitle");
    assert.equal(seqBox.ctx.lookupDoubanPool("Infernal Affairs II", "无间道", "", "", "movie", null), null, "cross-script sequel must NOT inherit original 9.1 via origTitle");
    seqVariant = "origOnly";
    assert.equal(await seqBox.ctx.fetchDoubanPrecision({
      title: "Infernal Affairs II", origTitle: "无间道", tmdbId: 10777,
      imdbId: "", firstYear: "", latestYear: "", mediaType: "movie"
    }), null, "cross-script sequel must reject unnumbered original in precision channels");
    await seqBox.ctx.flushPersistedScores(300);
    assert.equal(seqSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:10777"), false);
    assert.equal(seqBox.ctx.hasConflictingPartOrSequel(["超能陆战队"], ["超能陆战队", "Big Hero 6"], "movie"), false);
    const dist9 = await seqBox.ctx.fetchDoubanPrecision({
      title: "第九区", origTitle: "District 9", tmdbId: 17654,
      imdbId: "", firstYear: "2009", latestYear: "2009", mediaType: "movie"
    });
    assert.equal(dist9 && dist9.score, 8.4);
  }

  // 3C. Storage v3: sync/async cold reload 0 HTTP, concurrent serialize, race safety, & BOTH LRU governance paths (idx + keys())
  for (const asyncMode of [false, true]) {
    const store = makeBackingStorage(asyncMode);
    let tvEp = 12, precCalls = 0;
    const mkPBox = (count) => createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1, storage: store.api,
      onTmdbGet: async (p, prm) => {
        if (p === "discover/movie") return prm.with_origin_country === "CN" ? { results: [] } : {
          results: [
            {
              id: 8801, title: "冷启片", original_title: "Cold Movie",
              release_date: DAYS_10_AGO, popularity: 120,
              vote_count: 60, vote_average: 7.4, genre_ids: [18],
              poster_path: "/pm.jpg", backdrop_path: "/bm.jpg"
            }
          ]
        };
        if (p === "discover/tv") return {
          results: [
            {
              id: 8802, name: "冷启剧", original_name: "Cold Show",
              origin_country: ["US"], first_air_date: DAYS_20_AGO,
              popularity: 110, vote_count: 50, vote_average: 7.5,
              genre_ids: [18], poster_path: "/pt.jpg"
            }
          ]
        };
        if (p === "movie/8801") return {
          id: 8801, title: "冷启片", original_title: "Cold Movie",
          release_date: DAYS_10_AGO, origin_country: ["US"],
          vote_average: 7.4, vote_count: 60, imdb_id: "tt8801001",
          images: {
            backdrops: [{ file_path: "/bm.jpg", width: 1920 }],
            posters: [{ file_path: "/pm.jpg", width: 1000 }]
          }
        };
        if (p === "tv/8802") return {
          id: 8802, name: "冷启剧", original_name: "Cold Show",
          first_air_date: DAYS_20_AGO, status: "Returning Series",
          last_episode_to_air: { season_number: 1, episode_number: tvEp, air_date: TODAY },
          next_episode_to_air: { season_number: 1, episode_number: tvEp + 1, air_date: TOMORROW },
          seasons: [{ season_number: 1, episode_count: 20 }],
          external_ids: { imdb_id: "tt8802001" }, images: { backdrops: [], posters: [{ file_path: "/pt.jpg", width: 1000 }] }
        };
        if (p === "tv/8802/season/1") return { episodes: [{ episode_number: tvEp, air_date: TODAY }] };
        return { results: [] };
      },
      onHttpPost: async (u) => {
        if (count) precCalls++;
        if (u.includes("tt8801001")) return {
          status: 200, data: {
            id: "https://api.douban.com/v2/movie/8801",
            rating: { average: "8.3", numRaters: 1500 }
          }
        };
        if (u.includes("tt8802001")) return {
          status: 200, data: {
            id: "https://api.douban.com/v2/movie/8802",
            title: "冷启剧", rating: { average: "8.6", numRaters: 1200 },
            attrs: { episodes: ["12"] }
          }
        };
        return emptyImdbPost();
      },
      onHttpGet: async (u) => {
        if (count && (u.includes("search/weixin") || u.includes("subject_suggest") || u.includes("subject_abstract"))) {
          precCalls++;
        }
        return emptyDoubanGet(u);
      }
    });
    const b1 = mkPBox(false);
    const [m1, t1] = await Promise.all([b1.ctx.overseasMovieLatest({}), b1.ctx.overseasDramaLatest({})]);
    assert.equal(m1[0].rating, 8.3);
    assert.equal(t1[0].rating, 8.6);
    assert.equal(JSON.parse(store.rawMap.get("jcc_cinema_db_v3:tv:tmdb:8802:s1")).airedEp, undefined);
    tvEp = 14;
    precCalls = 0;
    const b2 = mkPBox(true);
    const [m2, t2] = await Promise.all([b2.ctx.overseasMovieLatest({}), b2.ctx.overseasDramaLatest({})]);
    assert.equal(precCalls, 0, "cold restart must issue 0 Douban calls");
    assert.equal(m2[0].rating, 8.3);
    assert.equal(t2[0].rating, 8.6);
    assert.ok(t2[0].genreTitle.includes("更至14集"));
  }

  // Dual VM writes + remaining-TTL caps memory & category TTL + hung get/set/rejected idx + broken storages
  {
    const dualSt = makeBackingStorage(true);
    const vmA = createCatalogSandbox(IOS_JS, { storage: dualSt.api }), vmB = createCatalogSandbox(IOS_JS, { storage: dualSt.api });
    vmA.ctx.savePersistedScore("m:tmdb:99501", 8.1, CUR_YEAR);
    vmB.ctx.savePersistedScore("m:tmdb:99502", 8.5, CUR_YEAR);
    await Promise.all([vmA.ctx.flushPersistedScores(1000), vmB.ctx.flushPersistedScores(1000)]);
    const vmC = createCatalogSandbox(IOS_JS, { storage: dualSt.api });
    assert.equal((await vmC.ctx.readPersistedScore("m:tmdb:99501")).s, 8.1);
    assert.equal((await vmC.ctx.readPersistedScore("m:tmdb:99502")).s, 8.5);
    dualSt.rawMap.set("jcc_cinema_db_v3:m:tmdb:99503", JSON.stringify({ s: 7.9, y: CUR_YEAR, t: Date.now() - (24 * 3600 * 1000 - 1000) }));
    assert.equal((await vmC.ctx.fetchDoubanPrecision({
      title: "临期", origTitle: "", tmdbId: 99503,
      firstYear: CUR_YEAR, mediaType: "movie"
    })).score, 7.9);
    assert.ok(vmC.evalInSandbox(`DOUBAN_ITEM_CACHE.get("movie:id99503:s1:${CUR_YEAR}").ttl`) <= 1000);

    for (const badSt of [{ get: () => "{bad", set: () => {}, remove: () => {} }, { get: () => { throw new Error("g"); }, set: () => { throw new Error("s"); }, remove: () => {} }, null]) {
      const ok = await createCatalogSandbox(IOS_JS, { storage: badSt, tmdbDelayMs: 1 }).ctx.overseasMovieLatest({});
      assert.ok(ok.length > 0);
    }

    // Hung get (250ms timeout + late resolve non-clobber) & hung set (400ms timeout) & rejected idx preservation
    let resolveHungGet = null;
    const hangGetBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      storage: {
        get: (k) => k === "jcc_cinema_db_v3:m:tmdb:99301" ? new Promise((r) => { resolveHungGet = r; }) : null,
        set: () => {}, remove: () => {}
      },
      onTmdbGet: async (p, prm) => p === "discover/movie" ? (prm.with_origin_country === "CN" ? { results: [] } : {
        results: [
          {
            id: 99301, title: "挂读", original_title: "Hang",
            release_date: DAYS_10_AGO, popularity: 100,
            vote_count: 50, vote_average: 7.0, genre_ids: [18],
            poster_path: "/p.jpg"
          }
        ]
      }) : (p === "movie/99301" ? {
        id: 99301, origin_country: ["US"], release_date: DAYS_10_AGO,
        imdb_id: "tt99301", images: { backdrops: [], posters: [{ file_path: "/p.jpg", width: 1000 }] }
      } : { results: [] }),
      onHttpPost: async (u) => u.includes("tt99301") ? { status: 200, data: { id: "1", rating: { average: "8.4", numRaters: 1200 } } } : emptyImdbPost(),
      onHttpGet: emptyDoubanGet
    });
    const hangOut = await hangGetBox.ctx.overseasMovieLatest({});
    assert.equal(hangOut[0].rating, 8.4);
    resolveHungGet(JSON.stringify({ s: 5.0, y: CUR_YEAR, t: Date.now() }));
    await delay(5);
    assert.equal(hangGetBox.evalInSandbox('PERSIST_SCORE_MAP.get("m:tmdb:99301").s'), 8.4);

    const rejIdxStore = makeBackingStorage(false, {
      initial: [["jcc_cinema_db_v3_idx", JSON.stringify({ v: 3, entries: { "m:tmdb:77000": Date.now() } })]],
      onGet: (k, m) => k === "jcc_cinema_db_v3_idx" ? Promise.reject(new Error("idx read fail")) : (m.get(k) || null)
    });
    const rejIdxBox = createCatalogSandbox(IOS_JS, { storage: rejIdxStore.api });
    rejIdxBox.ctx.savePersistedScore("m:tmdb:77001", 8.2, CUR_YEAR);
    await rejIdxBox.ctx.flushPersistedScores(1000);
    assert.ok(JSON.parse(rejIdxStore.rawMap.get("jcc_cinema_db_v3_idx")).entries["m:tmdb:77000"]);

    const hungSetMap = new Map();
    const hungSetBox = createCatalogSandbox(IOS_JS, {
      storage: {
        get: (k) => hungSetMap.get(k) || null,
        set: (k, v) => k.endsWith(":77020") ? new Promise(() => {}) : hungSetMap.set(k, v),
        remove: () => {}
      }
    });
    hungSetBox.ctx.savePersistedScore("m:tmdb:77020", 7.9, CUR_YEAR);
    await hungSetBox.ctx.flushPersistedScores(1200);
    hungSetBox.ctx.savePersistedScore("m:tmdb:77021", 8.5, CUR_YEAR);
    await hungSetBox.ctx.flushPersistedScores(1000);
    assert.equal(JSON.parse(hungSetMap.get("jcc_cinema_db_v3:m:tmdb:77021")).s, 8.5);
  }

  // No-.keys() v3 index 300-entry eviction vs WITH-.keys() runPersistGovernanceByKeys() 300-entry eviction & hung .keys()
  {
    const ts0 = Date.now();
    const noKeysSt = makeBackingStorage(false, {
      withKeys: false,
      initial: [
        ["jcc_cinema_db_v3:m:tmdb:100001", JSON.stringify({ s: 7.1, y: PREV_1_YEAR, t: ts0 - 25 * 3600 * 1000 })],
        ["jcc_cinema_db_v3:m:tmdb:100002", JSON.stringify({ s: 8.2, y: CUR_YEAR, t: ts0 - 600000 })],
        [
          "jcc_cinema_db_v3_idx", JSON.stringify({
            v: 3, entries: { "m:tmdb:100001": ts0 - 25 * 3600 * 1000, "m:tmdb:100002": ts0 - 600000 }
          })
        ]
      ]
    });
    const noKeysBox = createCatalogSandbox(IOS_JS, { storage: noKeysSt.api });
    assert.equal(await noKeysBox.ctx.readPersistedScore("m:tmdb:100001"), null);
    assert.equal((await noKeysBox.ctx.readPersistedScore("m:tmdb:100002")).s, 8.2);
    for (let i = 0; i < 305; i++) noKeysBox.ctx.savePersistedScore(`m:tmdb:${200000 + i}`, 8.0, CUR_YEAR, ts0 - 500000 + i * 100);
    noKeysBox.ctx.savePersistedScore("m:tmdb:299999", 8.5, CUR_YEAR);
    await noKeysBox.ctx.flushPersistedScores(2000);
    assert.equal(noKeysBox.evalInSandbox("PERSIST_SCORE_MAP.size"), 300);
    assert.equal(Object.keys(JSON.parse(noKeysSt.rawMap.get("jcc_cinema_db_v3_idx")).entries).length, 300);
    assert.equal(noKeysSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:100002"), false);
    assert.equal(noKeysSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:299999"), true);

    // With Widget.storage.keys(): purge expired/corrupt keys, cap valid keys <= 300 without jcc_cinema_db_v3_idx
    const keysSt = makeBackingStorage(true, {
      withKeys: true,
      initial: [
        ["jcc_cinema_db_v3:m:tmdb:9001", JSON.stringify({ s: 7.0, y: PREV_1_YEAR, t: ts0 - 25 * 3600 * 1000 })],
        ["jcc_cinema_db_v3:m:tmdb:9002", "{corrupt"],
        ["jcc_cinema_db_v3:m:tmdb:9003", JSON.stringify({ s: 7.9, y: CUR_YEAR, t: ts0 - 800000 })]
      ]
    });
    const keysBox = createCatalogSandbox(IOS_JS, { storage: keysSt.api });
    for (let i = 0; i < 305; i++) keysBox.ctx.savePersistedScore(`m:tmdb:${300000 + i}`, 8.1, CUR_YEAR, ts0 - 500000 + i * 100);
    await keysBox.ctx.flushPersistedScores(4000);
    assert.equal(keysSt.rawMap.has("jcc_cinema_db_v3_idx"), false, "keys()-enabled storage must NOT create v3 index");
    assert.equal(keysSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:9001"), false, "keys() governance must delete expired entry");
    assert.equal(keysSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:9002"), false, "keys() governance must delete corrupt entry");
    assert.equal(keysSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:9003"), false, "keys() governance must evict oldest valid entry");
    const remItemKeys = Array.from(keysSt.rawMap.keys()).filter((k) => k.startsWith("jcc_cinema_db_v3:"));
    assert.ok(remItemKeys.length <= 300, `keys() governance must cap stored items <= 300, got ${remItemKeys.length}`);
    assert.ok(keysSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:300304"), "newest item must survive keys() governance");

    // Hung Widget.storage.keys() degrades within timeout without stalling flushPersistedScores
    const hungKeysSt = makeBackingStorage(false, { withKeys: true, onKeys: () => new Promise(() => {}) });
    const hungKeysBox = createCatalogSandbox(IOS_JS, { storage: hungKeysSt.api });
    const tHungKeys = Date.now();
    for (let i = 0; i < 20; i++) hungKeysBox.ctx.savePersistedScore(`m:tmdb:${310000 + i}`, 8.0, CUR_YEAR);
    await hungKeysBox.ctx.flushPersistedScores(1200);
    assert.ok(Date.now() - tHungKeys < 1200, "hung Widget.storage.keys() must timeout cleanly");

    // #1 Cross-VM 300-entry cap across 32 cold VMs, 5+ continuous governance scans, & timed-out write settling late
    const cap32St = makeBackingStorage(false, { withKeys: true });
    for (let n = 0; n < 32; n++) {
      const cVm = createCatalogSandbox(IOS_JS, { storage: cap32St.api });
      for (let i = 1; i <= 12; i++) cVm.ctx.savePersistedScore(`m:tmdb:${400000 + n * 12 + i}`, 8.0, CUR_YEAR);
      await cVm.ctx.flushPersistedScores(500);
    }
    assert.equal(cap32St.rawMap.size, 300, "32 cold VMs x 12 writes with keys() must cap at 300");
    assert.ok(cap32St.calls.keys >= 32);

    let keysScanRound = 0;
    let contBox = null;
    const contSeed = Array.from({ length: 300 }, (_, i) => [
      `jcc_cinema_db_v3:m:tmdb:${510001 + i}`,
      JSON.stringify({ s: 7.5, y: CUR_YEAR, t: ts0 - 800000 + i * 100 })
    ]);
    const contSt = makeBackingStorage(false, {
      withKeys: true,
      initial: contSeed,
      onKeys: (rawMap) => {
        if (keysScanRound < 5) {
          keysScanRound++;
          contBox.ctx.savePersistedScore(`m:tmdb:${510500 + keysScanRound}`, 8.1, CUR_YEAR, ts0 + keysScanRound * 100);
        }
        return Array.from(rawMap.keys());
      }
    });
    contBox = createCatalogSandbox(IOS_JS, { storage: contSt.api });
    contBox.ctx.savePersistedScore("m:tmdb:510400", 8.1, CUR_YEAR, ts0 + 50);
    await contBox.ctx.flushPersistedScores(4000);
    assert.equal(keysScanRound, 5);
    assert.equal(Array.from(contSt.rawMap.keys()).filter((k) => k.startsWith("jcc_cinema_db_v3:")).length, 300);

    let relLateCap = null;
    const lateCapSt = makeBackingStorage(false, {
      withKeys: true,
      initial: Array.from({ length: 300 }, (_, i) => [
        `jcc_cinema_db_v3:m:tmdb:${520001 + i}`,
        JSON.stringify({ s: 7.2, y: CUR_YEAR, t: ts0 - 800000 + i * 100 })
      ]),
      onSet: (k, v, rawMap) => {
        if (k.endsWith(":520301")) {
          return new Promise((resolve) => { relLateCap = () => { rawMap.set(k, v); resolve(); }; });
        }
        rawMap.set(k, v);
        return Promise.resolve();
      }
    });
    const lateCapBox = createCatalogSandbox(IOS_JS, { storage: lateCapSt.api });
    lateCapBox.ctx.savePersistedScore("m:tmdb:520301", 8.6, CUR_YEAR, ts0 + 500);
    await delay(430);
    await lateCapBox.ctx.flushPersistedScores(300);
    relLateCap();
    await lateCapBox.ctx.flushPersistedScores(1000);
    assert.equal(lateCapSt.rawMap.size, 300);
    assert.equal(lateCapSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:520301"), true);

    // #3 No-keys() refreshing an expired entry (including paused remove()) must preserve the new score
    const refExpSt = makeBackingStorage(false, {
      withKeys: false,
      initial: [
        ["jcc_cinema_db_v3:m:tmdb:410001", JSON.stringify({ s: 5.1, y: PREV_1_YEAR, t: ts0 - 25 * 3600 * 1000 })],
        ["jcc_cinema_db_v3_idx", JSON.stringify({ v: 3, entries: { "m:tmdb:410001": ts0 - 25 * 3600 * 1000 } })]
      ]
    });
    const refExpBox = createCatalogSandbox(IOS_JS, { storage: refExpSt.api });
    refExpBox.ctx.savePersistedScore("m:tmdb:410001", 8.3, CUR_YEAR);
    await refExpBox.ctx.flushPersistedScores(1000);
    assert.equal((await createCatalogSandbox(IOS_JS, { storage: refExpSt.api }).ctx.readPersistedScore("m:tmdb:410001") || {}).s, 8.3);

    let markRemHold, relRemHold;
    const atRemHold = new Promise((r) => { markRemHold = r; });
    const holdRemP = new Promise((r) => { relRemHold = r; });
    const remRaceSt = makeBackingStorage(false, {
      withKeys: false,
      initial: [
        ["jcc_cinema_db_v3:m:tmdb:410002", JSON.stringify({ s: 5.1, y: PREV_1_YEAR, t: ts0 - 25 * 3600 * 1000 })],
        ["jcc_cinema_db_v3_idx", JSON.stringify({ v: 3, entries: { "m:tmdb:410002": ts0 - 25 * 3600 * 1000 } })]
      ],
      onRemove: async (k, rawMap) => {
        if (k === "jcc_cinema_db_v3:m:tmdb:410002") { markRemHold(); await holdRemP; }
        rawMap.delete(k);
      }
    });
    const remRaceBox = createCatalogSandbox(IOS_JS, { storage: remRaceSt.api });
    remRaceBox.ctx.savePersistedScore("m:tmdb:410099", 8.0, CUR_YEAR);
    await atRemHold;
    remRaceBox.ctx.savePersistedScore("m:tmdb:410002", 8.3, CUR_YEAR, ts0 + 500);
    relRemHold();
    await remRaceBox.ctx.flushPersistedScores(1000);
    assert.equal((await createCatalogSandbox(IOS_JS, { storage: remRaceSt.api }).ctx.readPersistedScore("m:tmdb:410002") || {}).s, 8.3);

    // #4 Timed-out old write (with VM-native .finally() & 15ms async replay) must flush before flushPersistedScores returns
    let releaseStale65 = null, delayNext88 = false, lateBox = null;
    const lateSt = makeBackingStorage(false, {
      onSet: (k, v, rawMap) => {
        if (String(v).includes("6.5")) {
          delayNext88 = true;
          return new lateBox.ctx.Promise((resolve) => { releaseStale65 = () => { rawMap.set(k, v); resolve(); }; }).finally(() => {});
        }
        if (delayNext88 && String(v).includes("8.8")) {
          return delay(15).then(() => { rawMap.set(k, v); });
        }
        rawMap.set(k, v);
        return Promise.resolve();
      }
    });
    lateBox = createCatalogSandbox(IOS_JS, { storage: lateSt.api });
    lateBox.ctx.savePersistedScore("m:tmdb:420001", 6.5, CUR_YEAR, ts0);
    await delay(430);
    delayNext88 = false;
    lateBox.ctx.savePersistedScore("m:tmdb:420001", 8.8, CUR_YEAR, ts0 + 500);
    await lateBox.ctx.flushPersistedScores(500);
    delayNext88 = true;
    releaseStale65();
    await lateBox.ctx.flushPersistedScores(500);
    assert.equal((await createCatalogSandbox(IOS_JS, { storage: lateSt.api }).ctx.readPersistedScore("m:tmdb:420001") || {}).s, 8.8);

    // #6 keys() governance eviction must NOT delete valid or expired entries refreshed concurrently by VM B
    const govSeed = Array.from({ length: 300 }, (_, i) => [
      `jcc_cinema_db_v3:m:tmdb:${500001 + i}`,
      JSON.stringify({ s: i === 0 ? 6.1 : 7.5, y: CUR_YEAR, t: ts0 - 900000 + i * 100 })
    ]);
    let triggeredMidScan = false;
    let govVmB = null;
    const govRaceSt = makeBackingStorage(false, {
      withKeys: true,
      initial: govSeed,
      onGet: async (k, rawMap) => {
        const val = rawMap.has(k) ? rawMap.get(k) : null;
        if (!triggeredMidScan && k === "jcc_cinema_db_v3:m:tmdb:500150") {
          triggeredMidScan = true;
          govVmB.ctx.savePersistedScore("m:tmdb:500001", 9.8, CUR_YEAR, ts0 + 2000);
          await govVmB.ctx.flushPersistedScores(500);
        }
        return val;
      }
    });
    govVmB = createCatalogSandbox(IOS_JS, { storage: { get: govRaceSt.api.get, set: govRaceSt.api.set, remove: govRaceSt.api.remove } });
    const govVmA = createCatalogSandbox(IOS_JS, { storage: govRaceSt.api });
    govVmA.ctx.savePersistedScore("m:tmdb:500301", 8.4, CUR_YEAR, ts0 + 1000);
    await govVmA.ctx.flushPersistedScores(3000);
    assert.equal(triggeredMidScan, true);
    assert.equal(Array.from(govRaceSt.rawMap.keys()).filter((k) => k.startsWith("jcc_cinema_db_v3:")).length, 300);
    assert.equal(JSON.parse(govRaceSt.rawMap.get("jcc_cinema_db_v3:m:tmdb:500001")).s, 9.8);
    assert.equal(govRaceSt.rawMap.has("jcc_cinema_db_v3:m:tmdb:500002"), false);

    let firstExpGet = false, expVmB = null;
    const expSeed = Array.from({ length: 301 }, (_, i) => [
      `jcc_cinema_db_v3:m:tmdb:${530001 + i}`,
      JSON.stringify({ s: i === 0 ? 5.2 : 7.6, y: CUR_YEAR, t: i === 0 ? (ts0 - 25 * 3600 * 1000) : (ts0 - 900000 + i * 100) })
    ]);
    const expRaceSt = makeBackingStorage(false, {
      withKeys: true,
      initial: expSeed,
      onGet: async (k, rawMap) => {
        const snap = rawMap.has(k) ? rawMap.get(k) : null;
        if (!firstExpGet && k === "jcc_cinema_db_v3:m:tmdb:530001") {
          firstExpGet = true;
          expVmB.ctx.savePersistedScore("m:tmdb:530001", 9.8, CUR_YEAR, ts0 + 2000);
          await expVmB.ctx.flushPersistedScores(500);
        }
        return snap;
      }
    });
    expVmB = createCatalogSandbox(IOS_JS, { storage: { get: expRaceSt.api.get, set: expRaceSt.api.set, remove: expRaceSt.api.remove } });
    const expVmA = createCatalogSandbox(IOS_JS, { storage: expRaceSt.api });
    expVmA.ctx.savePersistedScore("m:tmdb:530302", 8.5, CUR_YEAR, ts0 + 3000);
    await expVmA.ctx.flushPersistedScores(3000);
    assert.equal(firstExpGet, true);
    assert.equal(JSON.parse(expRaceSt.rawMap.get("jcc_cinema_db_v3:m:tmdb:530001")).s, 9.8);
    assert.equal(Array.from(expRaceSt.rawMap.keys()).filter((k) => k.startsWith("jcc_cinema_db_v3:")).length, 300);

    // #3 Same-VM refresh during paused eviction re-check get() must preserve in-memory & stored score
    let get54Cnt = 0, markReGet, relReGet;
    const atReGet = new Promise((r) => { markReGet = r; });
    const holdReGet = new Promise((r) => { relReGet = r; });
    const reGetSt = makeBackingStorage(false, {
      withKeys: true,
      initial: Array.from({ length: 300 }, (_, i) => [
        `jcc_cinema_db_v3:m:tmdb:${540001 + i}`,
        JSON.stringify({ s: i === 0 ? 7.1 : 7.5, y: CUR_YEAR, t: ts0 - 900000 + i * 100 })
      ]),
      onGet: async (k, rawMap) => {
        const snap = rawMap.has(k) ? rawMap.get(k) : null;
        if (k === "jcc_cinema_db_v3:m:tmdb:540001" && ++get54Cnt === 2) {
          markReGet();
          await holdReGet;
          return JSON.stringify({ s: 7.9, y: CUR_YEAR, t: ts0 - 800000 });
        }
        return snap;
      }
    });
    const reGetVm = createCatalogSandbox(IOS_JS, { storage: reGetSt.api });
    assert.equal((await reGetVm.ctx.readPersistedScore("m:tmdb:540001") || {}).s, 7.1);
    reGetVm.ctx.savePersistedScore("m:tmdb:540301", 8.2, CUR_YEAR, ts0 + 1000);
    await atReGet;
    reGetVm.ctx.savePersistedScore("m:tmdb:540001", 9.8, CUR_YEAR, ts0 + 5000);
    relReGet();
    await reGetVm.ctx.flushPersistedScores(3000);
    assert.equal((await reGetVm.ctx.readPersistedScore("m:tmdb:540001") || {}).s, 9.8);
    assert.equal((await createCatalogSandbox(IOS_JS, { storage: reGetSt.api }).ctx.readPersistedScore("m:tmdb:540001") || {}).s, 9.8);
    assert.equal(Array.from(reGetSt.rawMap.keys()).filter((k) => k.startsWith("jcc_cinema_db_v3:")).length, 300);

    // #1 Paused remove() + same-VM refresh + 15ms async replay under keys() must re-trim to <=300
    let markRem55, relRem55, replay55 = false;
    const atRem55 = new Promise((r) => { markRem55 = r; });
    const holdRem55 = new Promise((r) => { relRem55 = r; });
    const rem55St = makeBackingStorage(false, {
      withKeys: true,
      initial: Array.from({ length: 300 }, (_, i) => [
        `jcc_cinema_db_v3:m:tmdb:${550001 + i}`,
        JSON.stringify({ s: 7.4, y: CUR_YEAR, t: ts0 - 900000 + i * 100 })
      ]),
      onRemove: async (k, rawMap) => {
        if (k === "jcc_cinema_db_v3:m:tmdb:550001") { markRem55(); await holdRem55; }
        rawMap.delete(k);
      },
      onSet: (k, v, rawMap) => {
        if (replay55 && k.endsWith(":550001")) return delay(15).then(() => { rawMap.set(k, v); });
        rawMap.set(k, v);
        return Promise.resolve();
      }
    });
    const rem55Box = createCatalogSandbox(IOS_JS, { storage: rem55St.api });
    rem55Box.ctx.savePersistedScore("m:tmdb:550301", 8.3, CUR_YEAR, ts0 + 1000);
    await atRem55;
    rem55Box.ctx.savePersistedScore("m:tmdb:550001", 9.7, CUR_YEAR, ts0 + 2000);
    replay55 = true;
    relRem55();
    await rem55Box.ctx.flushPersistedScores(3000);
    assert.equal(Array.from(rem55St.rawMap.keys()).filter((k) => k.startsWith("jcc_cinema_db_v3:")).length, 300);
    assert.equal(JSON.parse(rem55St.rawMap.get("jcc_cinema_db_v3:m:tmdb:550001")).s, 9.7);
  }

  // --------------------------------------------------------------------------
  // Section 4: Core Pipelines, Ranking, Classic, Upcoming Split, & homeBanner
  // --------------------------------------------------------------------------
  // 4A. Official Widget.http.request contract (403/429 short-circuit, IMDb 404 non-trip, sec timeout, CN_PLATFORM_SEM leak check)
  {
    const reqs = [];
    let dbMode = "throw403", imdbCount = 0;
    const offCtx = {
      Promise, Map, Set, Array, String, Number, Boolean, RegExp, Object, Math, Date, JSON, Error,
      encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isNaN, isFinite,
      console: { log() {}, warn() {}, error() {} },
      Widget: {
        tmdb: { async get() { return { results: [] }; } },
        storage: { async get() { return null; }, async set() {}, async remove() {} },
        http: {
          async request(req) {
            reqs.push(req);
            if (req.url.includes("/v2/movie/imdb/")) {
              imdbCount++;
              if (req.url.includes("tt9010099")) return {
                statusCode: 200, data: { id: "555099", title: "Ok99", rating: { average: "8.4", numRaters: 5000 } }
              };
              throw new Error("HTTP 404: not found");
            }
            if (req.url.includes("douban.com")) {
              if (dbMode === "throw403") throw new Error("HTTP 403: forbidden");
              return { statusCode: 200, data: req.url.includes("subject_suggest") ? [] : { subjects: { items: [] } } };
            }
            return { statusCode: 200, data: req.url.includes("youku") ? "<html></html>" : { ret: 0, data: {} } };
          }
        }
      }
    };
    vm.createContext(offCtx);
    vm.runInContext(fs.readFileSync(IOS_JS, "utf8"), offCtx);
    const r403 = await Promise.all(Array.from({ length: 25 }, (_, i) => offCtx.doubanRequestRaw("GET", `https://m.douban.com/rexxar/api/v2/search/weixin?q=b_${i}`, null, null, 2600, 100)));
    assert.ok(reqs.filter((r) => r.url.includes("douban.com")).length <= 5 && r403.slice(5).every((x) => x.rateLimited));
    vm.runInContext("DOUBAN_GET_BACKOFF_UNTIL = 0; DOUBAN_GET_LIMIT_STREAK = 0;", offCtx);
    dbMode = "ok";
    for (let i = 0; i < 5; i++) await offCtx.fetchDoubanPrecision({ title: `M${i}`, origTitle: `M${i}`, tmdbId: 90100 + i, imdbId: `tt901000${i}`, firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "movie" });
    assert.equal(vm.runInContext("IMDB_POST_FAIL_STREAK", offCtx), 0);
    assert.equal((await offCtx.fetchDoubanPrecision({
      title: "Ok99", origTitle: "Ok99", tmdbId: 90199,
      imdbId: "tt9010099", firstYear: CUR_YEAR,
      latestYear: CUR_YEAR, mediaType: "movie"
    })).score, 8.4);
    await offCtx.platformHttpGet("https://www.youku.com/ku/webtv", { responseType: "text" }, 5500, 50, "yk");
    await offCtx.platformHttpPost("https://pbaccess.video.qq.com/trpc", "{}", {}, 5500, 50, "tx");
    assert.ok(reqs.find((r) => r.url.includes("youku")).decodable === false && reqs.find((r) => r.url.includes("qq.com")).timeout === 6);

    // Virtual-clock 19.9s slow CN_PLATFORM_SEM holds concurrency <= 3 without leaking
    const slowSem = createVirtualClockSandbox(IOS_JS, { httpDelayMs: 19900, onHttpGet: () => ({ status: 200, data: {} }) });
    const ps1 = Promise.all([0, 1, 2].map((i) => slowSem.ctx.platformHttpGet(`https://a.test/${i}`, {}, 5500, 10, `s${i}`)));
    await slowSem.runUntilIdle(10000);
    const ps2 = Promise.all([3, 4, 5].map((i) => slowSem.ctx.platformHttpGet(`https://a.test/${i}`, {}, 5500, 10, `s${i}`)));
    await slowSem.runUntilIdle(50000);
    await Promise.all([ps1, ps2]);
    assert.equal(slowSem.stats().dbMax, 3);
  }

  // 4B. Ranking boundaries, fresh top-4 protection (detailLimit=16), latest_update stale downgrade, wider/doc/date boundaries
  {
    const mkOld = (id, pop, score) => ({ id, name: `老剧${id}`, original_name: `Old ${id}`, origin_country: ["US"], first_air_date: `${PREV_4_YEAR}-01-01`, popularity: pop, vote_count: 150, vote_average: score, genre_ids: [18], poster_path: `/p${id}.jpg` });
    const legacy16 = Array.from({ length: 16 }, (_, i) => mkOld(9600 + i, 500 - i, 7.2));
    const fresh4 = [0, 1, 2, 3].map((i) => ({ id: 9701 + i, name: `新剧${i}`, original_name: `Fresh ${i}`, origin_country: ["US"], first_air_date: DAYS_10_AGO, popularity: 30 - i, vote_count: 25, vote_average: 7.4, genre_ids: [18], poster_path: `/f${i}.jpg` }));
    const all20 = legacy16.concat(fresh4), byId20 = new Map(all20.map((s) => [s.id, s]));
    let protPrecCount = 0;
    const rankBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1, onHttpGet: emptyDoubanGet,
      onHttpPost: async (u) => {
        protPrecCount++;
        return /tt970[1-4]/.test(u) ? { status: 200, data: { id: "1", title: "新剧", rating: { average: "8.8", numRaters: 1500 } } } : emptyImdbPost(); },
      onTmdbGet: async (p) => {
        if (p === "discover/tv") return { results: all20 };
        if (/^tv\/\d+$/.test(p)) {
          const id = Number(p.split("/")[1]), s = byId20.get(id);
          return { id, name: s.name, original_name: s.original_name, first_air_date: s.first_air_date, vote_average: s.vote_average, vote_count: s.vote_count, status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 3, air_date: DAYS_10_AGO }, seasons: [{ season_number: 1, episode_count: 10 }], external_ids: { imdb_id: `tt${id}` }, images: { backdrops: [], posters: [{ file_path: s.poster_path, width: 1000 }] } };
        }
        return /^tv\/\d+\/season\/1$/.test(p) ? { episodes: [{ episode_number: 3, air_date: DAYS_10_AGO }] } : { results: [] };
      }
    });
    const rRes = await rankBox.ctx.overseasDramaLatest({ sort_mode: "hot_recent" });
    assert.ok(protPrecCount <= 16);
    for (const fid of [9701, 9702, 9703, 9704]) assert.equal(rRes.find((x) => x.id === fid).rating, 8.8);
    // 15-year boundary & invalid/future displayDate recency=0
    const sBase = rankBox.ctx.computeHotRecentScore({ popularity: 50, vote_count: 50, vote_average: 7.5 }, "movie", null, "", TODAY, {});
    assert.equal(rankBox.ctx.computeHotRecentScore({ popularity: 50, vote_count: 50, vote_average: 7.5 }, "movie", null, TOMORROW, TODAY, {}), sBase);
    assert.equal(rankBox.ctx.computeHotRecentScore({ popularity: 50, vote_count: 50, vote_average: 7.5 }, "movie", null, "2026-02-30", TODAY, {}), sBase);
    const s15y = rankBox.ctx.computeHotRecentScore({
      popularity: 60, vote_count: 100, vote_average: 7.5,
      first_air_date: bjDateShift(-(365 * 15))
    }, "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null });
    const s15y1 = rankBox.ctx.computeHotRecentScore({
      popularity: 60, vote_count: 100, vote_average: 7.5,
      first_air_date: bjDateShift(-(365 * 15 + 1))
    }, "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null });
    assert.equal(Number((s15y - s15y1).toFixed(4)), 4);
  }

  // 4C. weeklyOnAir (7d strict + today > yesterday), recentTopRated (365d + >=7.0/6.5), jp/kr isolation, & cross-midnight
  {
    const midBox = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 5, 1, 15, 59, 50), // 2026-06-01 23:59:50 BJT
      onTmdbGet: (p) => {
        if (p === "discover/tv") return {
          results: [
            {
              id: 93101, name: "跨夜追剧", origin_country: ["US"],
              first_air_date: "2026-05-30", popularity: 90,
              vote_count: 40, vote_average: 8.1, genre_ids: [18],
              poster_path: "/p.jpg"
            }
          ]
        };
        if (p === "tv/93101") return {
          id: 93101, name: "跨夜追剧", origin_country: ["US"],
          first_air_date: "2026-05-30", status: "Returning Series",
          last_episode_to_air: { season_number: 1, episode_number: 5, air_date: "2026-06-01" },
          seasons: [{ season_number: 1, episode_count: 10 }],
          images: { backdrops: [], posters: [{ file_path: "/p.jpg", width: 1000 }] }
        };
        if (p === "tv/93101/season/1") return { episodes: [{ episode_number: 5, air_date: "2026-06-01" }] };
        return { results: [] };
      },
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const wp1 = midBox.ctx.weeklyOnAir({});
    await midBox.runUntilIdle(10000);
    const w1 = await wp1;
    assert.ok(w1[0].genreTitle.includes("今日更新"));
    midBox.setNow(Date.UTC(2026, 5, 1, 16, 1, 0));
    const wp2 = midBox.ctx.weeklyOnAir({});
    await midBox.runUntilIdle(10000);
    assert.ok((await wp2)[0].genreTitle.includes("昨日更新"));

    // jpKr region isolation + [JP,CN] exclusion + recentTopRated >=7.0
    const jkRes = await ios.ctx.jpKrDramaLatest({ region: "kr" });
    assert.ok(jkRes.some((x) => x.id === 2094) && !jkRes.some((x) => x.id === 2095));
    const topRes = await ios.ctx.recentTopRated({});
    assert.ok(topRes.every((x) => !x.rating || x.rating >= 6.5));
  }

  // 4D. classicMasterpieces (-365d cutoff, balance, daily rotate + cross-midnight seed freeze, >20 non-wrapping)
  {
    const clBox = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 11, 5, 15, 59, 50),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost,
      onTmdbGet: (p, prm) => {
        if (p === "discover/movie") {
          const pg = Number(prm.page || 1);
          return { results: Array.from({ length: 20 }, (_, i) => ({ id: 31000 + pg * 100 + i, title: `经典影P${pg}_${i}`, release_date: "2010-05-01", popularity: 200 - i, vote_average: 8.8, vote_count: 5000, genre_ids: [18], poster_path: `/c${i}.jpg` })) };
        }
        if (p === "discover/tv") return {
          results: [
            {
              id: 32001, name: "经典剧", origin_country: ["US"],
              first_air_date: "2009-01-01", popularity: 300,
              vote_average: 9.0, vote_count: 4000,
              genre_ids: [18], poster_path: "/ct.jpg"
            }
          ]
        };
        if (p.startsWith("movie/")) return {
          id: Number(p.split("/")[1]), release_date: "2010-05-01",
          origin_country: ["US"], images: { backdrops: [], posters: [{ file_path: "/cm.jpg", width: 1000 }] }
        };
        if (p === "tv/32001") return {
          id: 32001, first_air_date: "2009-01-01",
          origin_country: ["US"], status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2009-05-01" },
          seasons: [{ season_number: 1, episode_count: 10 }],
          images: { backdrops: [], posters: [{ file_path: "/ct.jpg", width: 1000 }] }
        };
        return { results: [] };
      }
    });
    const cp1 = clBox.ctx.classicMasterpieces({ sort_mode: "daily_rotate", page: 1 });
    await clBox.runUntilIdle(10000);
    const cr1 = await cp1;
    clBox.setNow(Date.UTC(2026, 11, 5, 16, 1, 0)); // crosses midnight
    const cp2 = clBox.ctx.classicMasterpieces({ sort_mode: "daily_rotate", page: 2 });
    await clBox.runUntilIdle(10000);
    const cr2 = await cp2;
    assert.ok(cr1.length >= 16 && cr2.length >= 16, `expected >=16 classic items per page, got ${cr1.length}/${cr2.length}`);
    const cr1Ids = new Set(cr1.map((x) => x.id));
    assert.ok(cr2.every((x) => !cr1Ids.has(x.id)), "classicMasterpieces p2 across midnight must keep frozen seed with 0 overlap");
    const tvCl = await ios.ctx.classicMasterpieces({ media_type: "movie", page: 1 });
    assert.ok(tvCl.length > 0);
  }

  // 4E. upcomingReleases / upcomingCnDrama / upcomingOverseasDrama + homeBanner 19 categories & belongTo
  {
    const dec13Ms = Date.UTC(2026, 11, 13, 12, 0, 0);
    const upMock = (p, prm) => {
      if (p === "discover/movie") return {
        page: 1, total_pages: 1, results: [
          {
            id: 17001, title: "高热晚映片", release_date: "2027-01-13",
            popularity: 980, poster_path: "/m1.jpg"
          }, {
            id: 17002, title: "低热早映片", release_date: "2026-12-16",
            popularity: 12, poster_path: "/m2.jpg"
          }
        ]
      };
      if (p === "discover/tv") {
        const list = prm["first_air_date.gte"]
          ? [
            {
              id: 17003, name: "晚播国剧", origin_country: ["CN"],
              first_air_date: "2027-01-13", popularity: 990,
              poster_path: "/t3.jpg"
            }, {
              id: 17004, name: "早播美剧", origin_country: ["US"],
              first_air_date: "2026-12-16", popularity: 8,
              poster_path: "/t4.jpg"
            }, {
              id: 17009, name: "取消剧", origin_country: ["US"],
              first_air_date: "2026-12-18", popularity: 500,
              poster_path: "/t9.jpg"
            }, {
              id: 17010, name: "漫番", origin_country: ["JP"],
              genre_ids: [16], first_air_date: "2026-12-19",
              popularity: 500, poster_path: "/t10.jpg"
            }
          ]
          : [
            {
              id: 17005, name: "晚回美剧", origin_country: ["US"],
              first_air_date: "2024-01-01", popularity: 900,
              poster_path: "/t5.jpg"
            }, {
              id: 17006, name: "早回国剧", origin_country: ["CN"],
              first_air_date: "2024-02-01", popularity: 5,
              poster_path: "/t6.jpg"
            }
          ];
        return {
          page: 1, total_pages: 1, results: prm.with_origin_country ? list.filter((x) => x.origin_country.includes("CN")) : list
        };
      }
      if (p === "movie/17001") return {
        id: 17001, release_date: "2027-01-13",
        origin_country: ["US"], images: { backdrops: [], posters: [{ file_path: "/m1.jpg", width: 1000 }] }
      };
      if (p === "movie/17002") return {
        id: 17002, release_date: "2026-12-16",
        origin_country: ["US"], images: { backdrops: [], posters: [{ file_path: "/m2.jpg", width: 1000 }] }
      };
      if (p === "tv/17003") return {
        id: 17003, origin_country: ["CN"], first_air_date: "2027-01-13",
        status: "Planned", seasons: [{ season_number: 1, episode_count: 24, air_date: "2027-01-13" }],
        images: { backdrops: [], posters: [{ file_path: "/t3.jpg", width: 1000 }] }
      };
      if (p === "tv/17004") return {
        id: 17004, origin_country: ["US"], first_air_date: "2026-12-16",
        status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-16" }],
        images: { backdrops: [], posters: [{ file_path: "/t4.jpg", width: 1000 }] }
      };
      if (p === "tv/17005") return {
        id: 17005, origin_country: ["US"], first_air_date: "2024-01-01",
        status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" },
        next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-10" },
        seasons: [{ season_number: 2, episode_count: 10, air_date: "2027-01-10" }],
        images: { backdrops: [], posters: [{ file_path: "/t5.jpg", width: 1000 }] }
      };
      if (p === "tv/17006") return {
        id: 17006, origin_country: ["CN"], first_air_date: "2024-02-01",
        status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 20, air_date: "2024-04-01" },
        next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2026-12-15" },
        seasons: [{ season_number: 2, episode_count: 20, air_date: "2026-12-15" }],
        images: { backdrops: [], posters: [{ file_path: "/t6.jpg", width: 1000 }] }
      };
      if (p === "tv/17009") return {
        id: 17009, origin_country: ["US"], first_air_date: "2026-12-18",
        status: "Canceled", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-18" }]
      };
      if (p === "tv/17010") return {
        id: 17010, origin_country: ["JP"], genres: [{ id: 16 }],
        first_air_date: "2026-12-19", status: "Planned",
        seasons: [{ season_number: 1, episode_count: 12, air_date: "2026-12-19" }]
      };
      return { results: [] };
    };
    const upBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec13Ms, tmdbDelayMs: 1, onTmdbGet: upMock,
      onHttpGet: () => { throw new Error("upcoming must make 0 Douban HTTP calls"); },
      onHttpPost: emptyImdbPost
    });
    const pMix = upBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
    const pCn = upBox.ctx.upcomingCnDrama({ days_ahead: "45" });
    const pOv = upBox.ctx.upcomingOverseasDrama({ days_ahead: "45" });
    await upBox.runUntilIdle(10000);
    const [rMix, rCn, rOv] = await Promise.all([pMix, pCn, pOv]);
    assert.deepEqual(Array.from(rMix, (x) => x.id), [
      "tv.17006", "movie.17002", "tv.17004",
      "tv.17010", "tv.17005", "tv.17003", "movie.17001"
    ]);
    assert.deepEqual(Array.from(rCn, (x) => x.id), [17006, 17003]);
    assert.deepEqual(Array.from(rOv, (x) => x.id), [17004, 17005]);
    assertSortedAndUnique(rMix, "upcoming mixed");
    // Out-of-range / unsafe-integer pages make 0 HTTP calls
    const callsPre = upBox.tmdbCalls.length;
    assert.deepEqual(Array.from(await upBox.ctx.upcomingCnDrama({ page: "9007199254740992" })), []);
    assert.deepEqual(Array.from(await upBox.ctx.upcomingReleases({ page: "501" })), []);
    assert.equal(upBox.tmdbCalls.length, callsPre);

    // Partial discover failure rejects upcomingReleases without caching stale partial state
    let failUpOnce = true;
    const upFailBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec13Ms, storage: null,
      onTmdbGet: (p, prm) => (p === "discover/movie" && failUpOnce) ? null : upMock(p, prm),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const fp1 = upFailBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
    await upFailBox.runUntilIdle(10000);
    await assert.rejects(() => fp1);
    assert.equal(upFailBox.evalInSandbox("UPCOMING_DISCOVER_CACHE.size"), 0);
    failUpOnce = false;
    const okRec = upFailBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
    await upFailBox.runUntilIdle(10000);
    assert.equal((await okRec).length, 7);

    // homeBanner belongTo isolation: stale upcoming/platform params ignored on recentTopRated & forwarded cleanly on upcoming/cnPlatformCharts
    const hbBox = createCatalogSandbox(IOS_JS, { onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost });
    await hbBox.ctx.homeBanner({ category: "recentTopRated", media_type: "movie", platform: "iqiyi", upcoming_media_type: "movie" });
    assert.ok(hbBox.tmdbCalls.some((c) => c.path === "discover/tv") && hbBox.tmdbCalls.some((c) => c.path === "discover/movie") && !hbBox.httpCalls.some((c) => c.url.includes("iqiyi")));
  }

  // --------------------------------------------------------------------------
  // Section 4F: Deep Cold-Start Stress, Classic Balance, Upcoming Tie-Breakers & Region Split
  // --------------------------------------------------------------------------
  // Virtual-clock 20-call iOS cold start (1.5s TMDB / 0.75s Douban) + concurrency peak caps
  {
    const layoutIos = JSON.parse(fs.readFileSync(path.join(BASE_DIR, "src", "layout-ios.json"), "utf8"));
    let nextId13A = 300000;
    const pool13A = new Map();
    const meta13A = new Map();
    const vRecent = "2026-12-02", vClassic = "2018-05-01", vFuture = "2026-12-20";
    const mkItem13A = (kind, role, extra = {}) => {
      const id = nextId13A++;
      const dStr = role === "upcoming" ? vFuture : (role === "classic" ? vClassic : vRecent);
      const obj = {
        id,
        title: `压测影_${id}`,
        name: `压测剧_${id}`,
        original_title: `Stress Film ${id}`,
        original_name: `Stress Show ${id}`,
        release_date: dStr,
        first_air_date: dStr,
        popularity: 200 - (id % 50),
        vote_average: role === "classic" ? 8.8 : 8.2,
        vote_count: role === "classic" ? 5000 : 150,
        genre_ids: extra.genre_ids || [18],
        origin_country: extra.origin_country || ["US"],
        poster_path: `/s_${id}.jpg`,
        backdrop_path: `/sb_${id}.jpg`
      };
      meta13A.set(id, { kind, role, ...obj });
      return obj;
    };
    const vBox = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
      tmdbDelayMs: 1500,
      httpDelayMs: 750,
      onTmdbGet: (apiPath, p) => {
        if (apiPath === "discover/movie" || apiPath === "discover/tv") {
          const isTv = apiPath === "discover/tv";
          const key = `${apiPath}:${JSON.stringify(p)}`;
          if (!pool13A.has(key)) {
            const gids = p.with_genres ? String(p.with_genres).split(/[,|]/).map(Number).filter(Boolean).slice(0, 1) : [18];
            const orig = p.with_origin_country ? String(p.with_origin_country).split("|").slice(0, 1) : ["US"];
            const minGte = p["primary_release_date.gte"] || p["release_date.gte"] || p["first_air_date.gte"] || p["air_date.gte"] || "";
            const maxLte = p["primary_release_date.lte"] || p["release_date.lte"] || p["first_air_date.lte"] || "";
            const role = minGte > "2026-12-05" ? "upcoming" : ((maxLte && maxLte < "2025-01-01") ? "classic" : "recent");
            pool13A.set(key, Array.from({ length: 6 }, () => mkItem13A(isTv ? "tv" : "movie", role, { genre_ids: gids, origin_country: orig })));
          }
          return { page: 1, total_pages: 1, results: pool13A.get(key) };
        }
        if (/^(movie|tv)\/\d+$/.test(apiPath)) {
          const id = Number(apiPath.split("/")[1]);
          const m = meta13A.get(id) || { role: "recent", origin_country: ["US"], genre_ids: [18] };
          const isUp = m.role === "upcoming", isCl = m.role === "classic";
          const dStr = isUp ? vFuture : (isCl ? vClassic : vRecent);
          return apiPath.startsWith("movie/")
            ? {
                id,
                origin_country: m.origin_country,
                release_date: dStr,
                genres: m.genre_ids.map((g) => ({ id: g })),
                imdb_id: `tt${id}`,
                release_dates: { results: [{ iso_3166_1: "US", release_dates: [{ type: 4, release_date: dStr, note: "Netflix" }] }] },
                images: { backdrops: [], posters: [{ file_path: `/s_${id}.jpg`, width: 1000 }] }
              }
            : {
                id,
                origin_country: m.origin_country,
                genres: m.genre_ids.map((g) => ({ id: g })),
                first_air_date: dStr,
                networks: [{ id: 213, name: "Netflix" }],
                status: isUp ? "Planned" : (isCl ? "Ended" : "Returning Series"),
                last_episode_to_air: isUp ? null : { season_number: 1, episode_number: 5, air_date: dStr },
                next_episode_to_air: isUp ? { season_number: 1, episode_number: 1, air_date: vFuture } : null,
                seasons: [{ season_number: 1, episode_count: 10, air_date: dStr }],
                external_ids: { imdb_id: `tt${id}` },
                images: { backdrops: [], posters: [{ file_path: `/s_${id}.jpg`, width: 1000 }] }
              };
        }
        if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) {
          return { episodes: [{ episode_number: 5, air_date: vRecent }] };
        }
        return { results: [] };
      },
      onHttpGet: emptyDoubanGet,
      onHttpPost: (u) => {
        if (u.includes("/v2/movie/imdb/tt")) {
          return { status: 200, data: { id: "1", rating: { average: "8.4", numRaters: 1200 } } };
        }
        return emptyImdbPost();
      }
    });
    const layoutCalls = [], layoutNames = [];
    for (const sec of layoutIos) {
      const it = sec.items && sec.items[0];
      if (!it || !it.functionId || typeof vBox.ctx[it.functionId] !== "function") continue;
      const arg = {};
      for (const lp of (it.params || [])) arg[lp.key] = lp.value;
      layoutNames.push(it.functionId);
      layoutCalls.push(vBox.ctx[it.functionId](arg));
    }
    await vBox.runUntilIdle(180000);
    assert.equal(layoutCalls.length, 20, "iOS layout must invoke all 20 widget modules");
    const layoutOuts = await Promise.all(layoutCalls);
    layoutOuts.forEach((arr, idx) => {
      assert.ok(Array.isArray(arr) && arr.length > 0, `cold-start ${layoutNames[idx]} must resolve non-empty array`);
    });
    assert.ok(vBox.stats().tmdbMax <= 14, `cold-start TMDB max ${vBox.stats().tmdbMax} > 14`);
    assert.ok(vBox.stats().dbMax <= 5, `cold-start Douban max ${vBox.stats().dbMax} > 5`);
  }

  // Same-day tie-breakers, monotonic multi-page (1..2 CN drama, 1..3 mixed upcoming), stateless VMs, & strict region split
  {
    const dec13Ms = Date.UTC(2026, 11, 13, 12, 0, 0);
    const tieDate = "2026-12-20";
    const tieBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec13Ms,
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(p, prm) {
        if (p === "discover/movie") {
          return {
            page: 1,
            total_pages: 1,
            results: [
              { id: 70010, title: "同日电影B", release_date: tieDate, popularity: 50, poster_path: "/m70010.jpg" },
              { id: 7009, title: "同日电影A", release_date: tieDate, popularity: 50, poster_path: "/m7009.jpg" },
              { id: 7098, title: "同日低热影", release_date: tieDate, popularity: 10, poster_path: "/m7098.jpg" }
            ]
          };
        }
        if (p === "discover/tv") {
          if (!prm["first_air_date.gte"]) return { page: 1, total_pages: 1, results: [] };
          return {
            page: 1,
            total_pages: 1,
            results: [
              { id: 70010, name: "同日剧B", origin_country: ["CN"], first_air_date: tieDate, popularity: 50, poster_path: "/t70010.jpg" },
              { id: 7009, name: "同日剧A", origin_country: ["CN"], first_air_date: tieDate, popularity: 50, poster_path: "/t7009.jpg" },
              { id: 7099, name: "同日高热剧", origin_country: ["CN"], first_air_date: tieDate, popularity: 100, poster_path: "/t7099.jpg" }
            ]
          };
        }
        if (p.startsWith("movie/")) return { id: Number(p.split("/")[1]), release_date: tieDate, origin_country: ["US"] };
        if (p.startsWith("tv/")) {
          return {
            id: Number(p.split("/")[1]),
            origin_country: ["CN"],
            first_air_date: tieDate,
            status: "Planned",
            seasons: [{ season_number: 1, episode_count: 10, air_date: tieDate }]
          };
        }
        return { results: [] };
      }
    });
    const tieMixP = tieBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
    const tieCnP = tieBox.ctx.upcomingCnDrama({ days_ahead: "45" });
    await tieBox.runUntilIdle(10000);
    const [tieMix, tieCn] = await Promise.all([tieMixP, tieCnP]);
    assert.deepEqual(
      Array.from(tieMix, (x) => x.id),
      ["tv.7099", "movie.7009", "movie.70010", "tv.7009", "tv.70010", "movie.7098"]
    );
    assert.deepEqual(Array.from(tieCn, (x) => x.id), [7099, 7009, 70010]);

    const mkMonoHandler = () => (p, prm) => {
      const pg = Number(prm.page || 1);
      if (p === "discover/movie") {
        if (pg > 1) return { page: pg, total_pages: 1, results: [] };
        return {
          page: 1,
          total_pages: 1,
          results: Array.from({ length: 10 }, (_, i) => ({
            id: 72000 + i,
            title: `无状态影${i}`,
            release_date: shiftIsoDate("2026-12-14", i * 3 + 1),
            popularity: 120 + i * 3,
            poster_path: `/sm${i}.jpg`
          }))
        };
      }
      if (p === "discover/tv") {
        if (pg > 1) return { page: pg, total_pages: 1, results: [] };
        if (prm["first_air_date.gte"]) {
          return {
            page: 1,
            total_pages: 1,
            results: Array.from({ length: 16 }, (_, i) => ({
              id: 72100 + i,
              name: `无状态首剧${i}`,
              origin_country: ["CN"],
              first_air_date: shiftIsoDate("2026-12-14", i * 2),
              popularity: 80 + i * 7,
              poster_path: `/sbn${i}.jpg`
            }))
          };
        }
        return {
          page: 1,
          total_pages: 1,
          results: Array.from({ length: 20 }, (_, i) => ({
            id: 72200 + i,
            name: `无状态回剧${i}`,
            origin_country: ["CN"],
            first_air_date: "2024-01-01",
            popularity: 200 + i * 4,
            poster_path: `/sret${i}.jpg`
          }))
        };
      }
      if (p.startsWith("movie/")) {
        const id = Number(p.split("/")[1]);
        return { id, origin_country: ["US"], release_date: shiftIsoDate("2026-12-14", (id - 72000) * 3 + 1) };
      }
      if (p.startsWith("tv/")) {
        const id = Number(p.split("/")[1]);
        if (id < 72200) {
          const dt = shiftIsoDate("2026-12-14", (id - 72100) * 2);
          return {
            id, origin_country: ["CN"], first_air_date: dt,
            status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: dt }]
          };
        }
        const dt = shiftIsoDate("2026-12-15", (id - 72200) * 2);
        return {
          id,
          origin_country: ["CN"],
          first_air_date: "2024-01-01",
          status: "Returning Series",
          last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2024-05-01" },
          next_episode_to_air: { season_number: 2, episode_number: 1, air_date: dt },
          seasons: [{ season_number: 2, episode_count: 10, air_date: dt }]
        };
      }
      return { results: [] };
    };
    const boxP1 = createVirtualClockSandbox(IOS_JS, {
      startMs: dec13Ms, storage: null, onTmdbGet: mkMonoHandler(),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const boxP2 = createVirtualClockSandbox(IOS_JS, {
      startMs: dec13Ms, storage: null, onTmdbGet: mkMonoHandler(),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const p1Promise = boxP1.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" });
    const p2Promise = boxP2.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
    await Promise.all([boxP1.runUntilIdle(10000), boxP2.runUntilIdle(10000)]);
    const [statP1, statP2] = await Promise.all([p1Promise, p2Promise]);
    assert.equal(statP1.length, 16);
    assert.equal(statP2.length, 16);
    assertSortedAndUnique([...statP1, ...statP2], "stateless independent VMs p1+p2");

    // Strict region split: [CN, US] & [HK, JP] -> CN; [US] / [JP] / [KR] -> Overseas; missing region -> excluded
    const regBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec13Ms,
      storage: null,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(p) {
        if (p === "discover/tv") {
          return {
            results: [
              {
                id: 73001, name: "中美合拍", origin_country: ["CN", "US"],
                first_air_date: "2026-12-16", popularity: 90,
                poster_path: "/r1.jpg"
              },
              {
                id: 73002, name: "港日合拍", origin_country: ["HK", "JP"],
                first_air_date: "2026-12-17", popularity: 80,
                poster_path: "/r2.jpg"
              },
              {
                id: 73003, name: "纯美新剧", origin_country: ["US"],
                first_air_date: "2026-12-18", popularity: 70,
                poster_path: "/r3.jpg"
              },
              { id: 73004, name: "未知地区", first_air_date: "2026-12-19", popularity: 60, poster_path: "/r4.jpg" }
            ]
          };
        }
        if (p === "tv/73001") return {
          id: 73001, origin_country: ["CN", "US"], first_air_date: "2026-12-16",
          status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: "2026-12-16" }]
        };
        if (p === "tv/73002") return {
          id: 73002, origin_country: ["HK", "JP"], first_air_date: "2026-12-17",
          status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: "2026-12-17" }]
        };
        if (p === "tv/73003") return {
          id: 73003, origin_country: ["US"], first_air_date: "2026-12-18",
          status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: "2026-12-18" }]
        };
        if (p === "tv/73004") return {
          id: 73004, first_air_date: "2026-12-19",
          status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: "2026-12-19" }]
        };
        return { results: [] };
      }
    });
    const cnRegP = regBox.ctx.upcomingCnDrama({ days_ahead: "45" });
    const ovRegP = regBox.ctx.upcomingOverseasDrama({ days_ahead: "45" });
    await regBox.runUntilIdle(10000);
    assert.deepEqual(Array.from(await cnRegP, (x) => x.id), [73001, 73002]);
    assert.deepEqual(Array.from(await ovRegP, (x) => x.id), [73003]);
  }

  // Upcoming recent-tail (v1.5.1): boundaries, conservative season rules, lazy 3-4p pagination, failure isolation, homeBanner off, & tvOS tags
  {
    const dec16Ms = Date.UTC(2026, 11, 16, 12, 0, 0);
    const inRange = (d, gte, lte) => !!d && (!gte || d >= gte) && (!lte || d <= lte);
    const recHandler = ({ futureMovies = [], futureTvs = [], recentMovies = [], recentTvs = [], tvDetails = {} } = {}) => (p, prm) => {
      if (p === "discover/movie") {
        const pg = Number(prm.page || 1), gte = prm["primary_release_date.gte"], lte = prm["primary_release_date.lte"];
        const matched = futureMovies.concat(recentMovies).filter((m) => inRange(m.release_date, gte, lte));
        return { page: pg, total_pages: 1, results: pg === 1 ? matched : [] };
      }
      if (p === "discover/tv") {
        const pg = Number(prm.page || 1), gte = prm["first_air_date.gte"] || prm["air_date.gte"], lte = prm["first_air_date.lte"] || prm["air_date.lte"];
        const all = futureTvs.concat(recentTvs).filter((t) => {
          if (prm.with_origin_country && !(t.origin_country || []).includes("CN")) return false;
          if (prm.without_genres && prm.without_genres.split(",").some((g) => (t.genre_ids || []).includes(Number(g)))) return false;
          const ev = prm["first_air_date.gte"] ? t.first_air_date : (t._airDate || t.first_air_date);
          return inRange(ev, gte, lte);
        });
        return { page: pg, total_pages: 1, results: pg === 1 ? all : [] };
      }
      if (p.startsWith("movie/")) {
        const id = Number(p.split("/")[1]);
        const m = futureMovies.concat(recentMovies).find((x) => x.id === id);
        return m ? { id, origin_country: ["US"], genres: (m.genre_ids || [878]).map((g) => ({ id: g })), release_date: m.release_date } : null;
      }
      if (p.startsWith("tv/")) {
        const id = Number(p.split("/")[1]);
        if (Object.prototype.hasOwnProperty.call(tvDetails, id)) return tvDetails[id];
        const t = futureTvs.concat(recentTvs).find((x) => x.id === id);
        return t ? {
          id, origin_country: t.origin_country || ["CN"], genres: (t.genre_ids || [18]).map((g) => ({ id: g })),
          first_air_date: t.first_air_date, status: "Returning Series",
          seasons: [{ season_number: 1, episode_count: 16, air_date: t.first_air_date }]
        } : null;
      }
      return { results: [] };
    };

    // Window [today-14, today] vs [today-29, today], sort order, tie-breaker, cross-segment UID dedupe & season validation
    const futMvs = [{ id: 81001, title: "明映", release_date: "2026-12-17", popularity: 90, poster_path: "/81001.jpg", genre_ids: [878] }];
    const recMvs = [
      { id: 81010, title: "今映低热", release_date: "2026-12-16", popularity: 20, poster_path: "/81010.jpg", genre_ids: [878] },
      { id: 81011, title: "今映高热", release_date: "2026-12-16", popularity: 80, poster_path: "/81011.jpg", genre_ids: [878] },
      { id: 81012, title: "15天内边界电影", release_date: "2026-12-02", popularity: 50, poster_path: "/81012.jpg", genre_ids: [18] },
      { id: 81013, title: "第16天超界电影", release_date: "2026-12-01", popularity: 95, poster_path: "/81013.jpg", genre_ids: [18] },
      { id: 81014, title: "30天内边界电影", release_date: "2026-11-17", popularity: 60, poster_path: "/81014.jpg", genre_ids: [18] },
      { id: 81015, title: "第31天超界电影", release_date: "2026-11-16", popularity: 99, poster_path: "/81015.jpg", genre_ids: [18] }
    ];
    const futTvs = [
      { id: 81020, name: "跨段重复剧", origin_country: ["CN"], first_air_date: "2026-12-14", _airDate: "2027-01-10", popularity: 90, poster_path: "/81020.jpg" }
    ];
    const recTvs = [
      { id: 81021, name: "今播新国剧", origin_country: ["CN"], genre_ids: [18], first_air_date: "2026-12-16", popularity: 40, poster_path: "/81021.jpg" },
      { id: 81022, name: "S2新季含E2", origin_country: ["CN"], genre_ids: [80], first_air_date: "2024-01-01", _airDate: "2026-12-12", popularity: 70, poster_path: "/81022.jpg" },
      { id: 81023, name: "无季日S2E1", origin_country: ["CN"], genre_ids: [18], first_air_date: "2025-03-01", _airDate: "2026-12-11", popularity: 65, poster_path: "/81023.jpg" },
      { id: 81024, name: "常规连载S2E12", origin_country: ["CN"], first_air_date: "2024-01-01", _airDate: "2026-12-15", popularity: 99, poster_path: "/81024.jpg" },
      { id: 81025, name: "无季日S2E5", origin_country: ["CN"], first_air_date: "2025-01-01", _airDate: "2026-12-15", popularity: 98, poster_path: "/81025.jpg" },
      { id: 81026, name: "仅S0特别篇", origin_country: ["CN"], first_air_date: "2024-01-01", _airDate: "2026-12-15", popularity: 97, poster_path: "/81026.jpg" },
      { id: 81027, name: "S2E1改期未来", origin_country: ["CN"], first_air_date: "2024-01-01", _airDate: "2026-12-14", popularity: 96, poster_path: "/81027.jpg" },
      { id: 81028, name: "已取消剧", origin_country: ["CN"], first_air_date: "2026-12-14", _airDate: "2026-12-14", popularity: 95, poster_path: "/81028.jpg" },
      { id: 81029, name: "海外已开播", origin_country: ["US"], first_air_date: "2026-12-13", _airDate: "2026-12-13", popularity: 85, poster_path: "/81029.jpg" },
      { id: 81030, name: "国漫番外", origin_country: ["CN"], genre_ids: [16], first_air_date: "2026-12-13", popularity: 88, poster_path: "/81030.jpg" }
    ];
    const recTvDets = {
      81020: { id: 81020, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2026-12-14", status: "Returning Series", next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-10" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2026-12-14" }, { season_number: 2, episode_count: 10, air_date: "2027-01-10" }] },
      81021: { id: 81021, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2026-12-16", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 2, air_date: "2026-12-16" }, seasons: [{ season_number: 1, episode_count: 24, air_date: "2026-12-16" }] },
      81022: { id: 81022, origin_country: ["CN"], genres: [{ id: 80 }], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 2, air_date: "2026-12-12" }, seasons: [{ season_number: 1, episode_count: 12, air_date: "2024-01-01" }, { season_number: 2, episode_count: 12, air_date: "2026-12-10" }] },
      81023: { id: 81023, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2025-03-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2026-12-11" }, seasons: [{ season_number: 1, episode_count: 12, air_date: "2025-03-01" }, { season_number: 2, episode_count: 12, air_date: null }] },
      81024: { id: 81024, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 12, air_date: "2026-12-15" }, seasons: [{ season_number: 2, episode_count: 24, air_date: "2026-09-20" }] },
      81025: { id: 81025, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2025-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 5, air_date: "2026-12-15" }, seasons: [{ season_number: 2, episode_count: 16, air_date: null }] },
      81026: { id: 81026, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2024-01-01", status: "Ended", last_episode_to_air: { season_number: 0, episode_number: 1, air_date: "2026-12-15" }, seasons: [{ season_number: 0, episode_count: 1, air_date: "2026-12-15" }, { season_number: 1, episode_count: 12, air_date: "2024-01-01" }] },
      81027: { id: 81027, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2024-01-01", status: "Returning Series", next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-05" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2024-01-01" }, { season_number: 2, episode_count: 10, air_date: "2026-12-14" }] },
      81028: { id: 81028, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2026-12-14", status: "Canceled", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-14" }] },
      81029: { id: 81029, origin_country: ["US"], genres: [{ id: 18 }], first_air_date: "2026-12-13", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 1, air_date: "2026-12-13" }, seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-13" }] },
      81030: { id: 81030, origin_country: ["CN"], genres: [{ id: 16 }], first_air_date: "2026-12-13", status: "Returning Series", seasons: [{ season_number: 1, episode_count: 12, air_date: "2026-12-13" }] }
    };
    const rBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec16Ms, storage: null, tmdbDelayMs: 1,
      onTmdbGet: recHandler({ futureMovies: futMvs, futureTvs: futTvs, recentMovies: recMvs, recentTvs: recTvs, tvDetails: recTvDets }),
      onHttpGet: () => { throw new Error("upcoming recent must make 0 Douban calls"); },
      onHttpPost: emptyImdbPost
    });
    const rMov15P = rBox.ctx.upcomingReleases({ media_type: "movie", days_ahead: "45", recent_days: "15" });
    const rMov30P = rBox.ctx.upcomingReleases({ media_type: "movie", days_ahead: "45", recent_days: "30" });
    const rCn15P = rBox.ctx.upcomingCnDrama({ days_ahead: "45", recent_days: "15" });
    const rOv15P = rBox.ctx.upcomingOverseasDrama({ days_ahead: "45", recent_days: "15" });
    const rMix15P = rBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45", recent_days: "15" });
    await rBox.runUntilIdle(10000);
    const [rMov15, rMov30, rCn15, rOv15, rMix15] = await Promise.all([rMov15P, rMov30P, rCn15P, rOv15P, rMix15P]);
    assert.deepEqual(Array.from(rMov15, (x) => x.id), [81001, 81011, 81010, 81012]);
    assert.equal(rMov15[1].genreTitle, "今日已上映 · 科幻");
    assert.equal(rMov15[3].genreTitle, "12.02已上映 · 剧情");
    const tRealTodayMov120 = runHtmlTemplateCheck("template-3.html", rMov15[1]);
    tRealTodayMov120.triggerLayout({ width: 160, height: 120 });
    assert.equal(tRealTodayMov120.elements.meta.style.display, "block");
    assert.ok(tRealTodayMov120.elements.meta.className.includes("is-fresh"));
    assert.deepEqual(Array.from(rMov30, (x) => x.id), [81001, 81011, 81010, 81012, 81013, 81014]);
    assert.deepEqual(Array.from(rCn15, (x) => x.id), [81020, 81021, 81023, 81022]);
    assert.equal(rCn15[1].genreTitle, "今日已开播 · 剧情");
    assert.equal(rCn15[2].releaseDate, "2026-12-11");
    assert.equal(rCn15[2].genreTitle, "12.11已开播 · 剧情");
    assert.equal(rCn15[3].releaseDate, "2026-12-10");
    assert.equal(rCn15[3].genreTitle, "12.10已开播 · 犯罪");
    assert.deepEqual(Array.from(rOv15, (x) => x.id), [81029]);
    assert.equal(rMix15.filter((x) => x.id === "tv.81020").length, 1);

    // Lazy tail: 32 future items => p1 & p2 make 0 recent discover calls; p3 loads tail (maxPages=1, details<=16)
    const mk32Mvs = Array.from({ length: 32 }, (_, i) => ({ id: 82000 + i, title: `F${i}`, release_date: shiftIsoDate("2026-12-17", i), popularity: 500 - i, poster_path: `/f${i}.jpg` }));
    const mk20RecMvs = Array.from({ length: 20 }, (_, i) => ({ id: 82100 + i, title: `R${i}`, release_date: shiftIsoDate("2026-12-16", -(i % 10)), popularity: 400 - i, poster_path: `/r${i}.jpg` }));
    const lazyHandler = (failRecent = false) => (p, prm) => {
      if (p === "discover/movie") {
        const gte = prm["primary_release_date.gte"];
        if (gte <= "2026-12-16") {
          if (failRecent) return null;
          return { page: prm.page, total_pages: 3, results: prm.page === 1 ? mk20RecMvs : [] };
        }
        return { page: prm.page, total_pages: 2, results: prm.page === 1 ? mk32Mvs.slice(0, 16) : mk32Mvs.slice(16) };
      }
      if (p.startsWith("movie/")) {
        const id = Number(p.split("/")[1]);
        const item = mk32Mvs.concat(mk20RecMvs).find((x) => x.id === id);
        return item ? { id, origin_country: ["US"], release_date: item.release_date } : null;
      }
      return { results: [] };
    };
    const lazyBox = createVirtualClockSandbox(IOS_JS, { startMs: dec16Ms, storage: null, tmdbDelayMs: 1, onTmdbGet: lazyHandler(false), onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost });
    const lp1P = lazyBox.ctx.upcomingReleases({ media_type: "movie", page: 1 });
    const lp2P = lazyBox.ctx.upcomingReleases({ media_type: "movie", page: 2 });
    await lazyBox.runUntilIdle(10000);
    const [lp1, lp2] = await Promise.all([lp1P, lp2P]);
    assert.equal(lp1.length, 16); assert.equal(lp2.length, 16);
    assert.equal(lazyBox.tmdbCalls.filter((c) => c.path === "discover/movie" && c.params["primary_release_date.lte"] === "2026-12-16").length, 0);
    const detPreP3 = lazyBox.tmdbCalls.filter((c) => c.path.startsWith("movie/")).length;
    const lp3P = lazyBox.ctx.upcomingReleases({ media_type: "movie", page: 3 });
    await lazyBox.runUntilIdle(10000);
    const lp3 = await lp3P;
    assert.equal(lp3.length, 16);
    assert.equal(lazyBox.tmdbCalls.filter((c) => c.path === "discover/movie" && c.params["primary_release_date.lte"] === "2026-12-16").length, 1);
    assert.ok(lazyBox.tmdbCalls.filter((c) => c.path.startsWith("movie/")).length - detPreP3 <= 16);
    assert.equal(new Set(lp1.concat(lp2, lp3).map((x) => x.id)).size, 48);
    // Out-of-range page 4 single-track or recent_days="0" page 3 make 0 tail calls
    const beforeDisabled = lazyBox.tmdbCalls.length;
    assert.deepEqual(Array.from(await lazyBox.ctx.upcomingReleases({ media_type: "movie", page: 4 })), []);
    assert.deepEqual(Array.from(await lazyBox.ctx.upcomingReleases({ media_type: "movie", page: 3, recent_days: "0" })), []);
    assert.equal(lazyBox.tmdbCalls.length, beforeDisabled);

    // Partial fill: 6 future + 14 recent across p1 & p2, p3 makes 0 tail calls and returns []
    const partBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec16Ms, storage: null, tmdbDelayMs: 1,
      onTmdbGet: recHandler({ futureMovies: mk32Mvs.slice(0, 6), recentMovies: mk20RecMvs.slice(0, 14) }),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const pp1P = partBox.ctx.upcomingReleases({ media_type: "movie", page: 1 });
    const pp2P = partBox.ctx.upcomingReleases({ media_type: "movie", page: 2 });
    await partBox.runUntilIdle(10000);
    const [pp1, pp2] = await Promise.all([pp1P, pp2P]);
    assert.equal(pp1.length, 16); assert.equal(pp2.length, 4);
    assert.equal(new Set(pp1.concat(pp2).map((x) => x.id)).size, 20);
    const preP3Part = partBox.tmdbCalls.length;
    assert.deepEqual(Array.from(await partBox.ctx.upcomingReleases({ media_type: "movie", page: 3 })), []);
    assert.equal(partBox.tmdbCalls.length, preP3Part);

    // Failure isolation: mixed p1 degrades to future items without caching failed tail; pure-tail p3 rejects without caching & recovers
    let failTail = true;
    const failMixBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec16Ms, storage: null, tmdbDelayMs: 1,
      onTmdbGet: (p, prm) => (p === "discover/movie" && prm["primary_release_date.lte"] === "2026-12-16" && failTail)
        ? null : recHandler({ futureMovies: mk32Mvs.slice(0, 6), recentMovies: mk20RecMvs.slice(0, 10) })(p, prm),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const degP1P = failMixBox.ctx.upcomingReleases({ media_type: "movie", page: 1 });
    await failMixBox.runUntilIdle(10000);
    assert.equal((await degP1P).length, 6);
    failTail = false;
    const recP1P = failMixBox.ctx.upcomingReleases({ media_type: "movie", page: 1 });
    await failMixBox.runUntilIdle(10000);
    assert.equal((await recP1P).length, 16);

    let failPure = true;
    const failPureBox = createVirtualClockSandbox(IOS_JS, { startMs: dec16Ms, storage: null, tmdbDelayMs: 1, onTmdbGet: (p, prm) => lazyHandler(failPure)(p, prm), onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost });
    const fp3P = failPureBox.ctx.upcomingReleases({ media_type: "movie", page: 3 });
    await failPureBox.runUntilIdle(10000);
    await assert.rejects(() => fp3P);
    failPure = false;
    const okP3P = failPureBox.ctx.upcomingReleases({ media_type: "movie", page: 3 });
    await failPureBox.runUntilIdle(10000);
    assert.equal((await okP3P).length, 16);

    // homeBanner forces recent_days="0" (returns 3 future only & 0 recent discover calls)
    const hbUpBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec16Ms, storage: null, tmdbDelayMs: 1,
      onTmdbGet: recHandler({ futureTvs: futTvs, recentTvs: recTvs.slice(0, 3), tvDetails: recTvDets }),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const hbUpP = hbUpBox.ctx.homeBanner({ category: "upcomingCnDrama" });
    await hbUpBox.runUntilIdle(10000);
    const hbUp = await hbUpP;
    assert.deepEqual(Array.from(hbUp, (x) => x.id), [81020]);
    assert.equal(hbUpBox.tmdbCalls.filter((c) => c.path === "discover/tv" && (c.params["first_air_date.lte"] === "2026-12-16" || c.params["air_date.lte"] === "2026-12-16")).length, 0);

    // tvOS recent-tail labels
    const tvRecBox = createVirtualClockSandbox(TVOS_JS, {
      startMs: dec16Ms, storage: null, tmdbDelayMs: 1,
      onTmdbGet: recHandler({ futureMovies: futMvs, recentMovies: recMvs.slice(0, 3), futureTvs: futTvs, recentTvs: recTvs.slice(0, 2), tvDetails: recTvDets }),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const tvMovP = tvRecBox.ctx.upcomingReleases({ media_type: "movie", recent_days: "15" });
    const tvCnP = tvRecBox.ctx.upcomingCnDrama({ recent_days: "15" });
    await tvRecBox.runUntilIdle(10000);
    const [tvMov, tvCn] = await Promise.all([tvMovP, tvCnP]);
    assert.equal(tvMov[1].genreTitle, "今日已上映 · 科幻");
    assert.equal(tvMov[3].genreTitle, "12.02已上映 · 剧情");
    assert.equal(tvMov[3].rating, undefined);
    assert.equal(tvCn[1].genreTitle, "今日已开播 · 剧情");
    assert.equal(tvCn[2].genreTitle, "12.10已开播 · 犯罪");
    assert.equal(tvCn[2].durationText, undefined);

    // H1: weeklyOnAir TV_DETAIL_CACHE warm-up + scannedFutureSeasonDates must not diverge cross-VM upcoming pagination
    const jan05Ms = Date.UTC(2027, 0, 5, 12, 0, 0);
    const h1FutTvs = [
      { id: 90101, name: "未来A", origin_country: ["US"], first_air_date: "2027-01-07", popularity: 900, poster_path: "/90101.jpg", genre_ids: [18] },
      { id: 90102, name: "未来B", origin_country: ["US"], first_air_date: "2027-01-08", popularity: 890, poster_path: "/90102.jpg", genre_ids: [18] }
    ];
    const h1RecTvs = Array.from({ length: 16 }, (_, i) => ({
      id: 90110 + i, name: `近期海外_${i}`, origin_country: ["US"],
      first_air_date: i === 0 ? "2025-01-01" : "2027-01-05", _airDate: "2027-01-05",
      popularity: 500 - i * 10, poster_path: `/9011_${i}.jpg`, genre_ids: [18]
    }));
    const h1Mock = (p, prm) => {
      if (p === "discover/tv") {
        const gte = prm["first_air_date.gte"] || prm["air_date.gte"];
        const lte = prm["first_air_date.lte"] || prm["air_date.lte"];
        const all = h1FutTvs.concat(h1RecTvs).filter((t) => {
          const ev = prm["first_air_date.gte"] ? t.first_air_date : (t._airDate || t.first_air_date);
          return ev >= gte && ev <= lte;
        });
        return { page: prm.page, total_pages: 1, results: Number(prm.page || 1) === 1 ? all : [] };
      }
      if (p === "tv/90110") {
        return {
          id: 90110, origin_country: ["US"], genres: [{ id: 18 }], first_air_date: "2025-01-01",
          status: "Returning Series",
          seasons: [
            { season_number: 1, episode_count: 10, air_date: "2025-01-01" },
            { season_number: 2, episode_count: 10, air_date: "2027-01-05" }
          ]
        };
      }
      if (p === "tv/90110/season/2") return { episodes: [{ episode_number: 1, air_date: "2027-04-07" }] };
      if (p.startsWith("tv/")) {
        const id = Number(p.split("/")[1]);
        const t = h1FutTvs.concat(h1RecTvs).find((x) => x.id === id);
        return t ? {
          id, origin_country: ["US"], genres: [{ id: 18 }], first_air_date: t.first_air_date,
          status: "Returning Series", seasons: [{ season_number: 1, episode_count: 10, air_date: t.first_air_date }]
        } : null;
      }
      return { results: [] };
    };
    const h1WarmBox = createVirtualClockSandbox(IOS_JS, { startMs: jan05Ms, storage: null, tmdbDelayMs: 1, onTmdbGet: h1Mock, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost });
    const h1ColdBox = createVirtualClockSandbox(IOS_JS, { startMs: jan05Ms, storage: null, tmdbDelayMs: 1, onTmdbGet: h1Mock, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost });
    const h1RefBox = createVirtualClockSandbox(IOS_JS, { startMs: jan05Ms, storage: null, tmdbDelayMs: 1, onTmdbGet: h1Mock, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost });
    const wPre = h1WarmBox.ctx.weeklyOnAir({});
    await h1WarmBox.runUntilIdle(10000);
    await wPre;
    assert.ok(h1WarmBox.tmdbCalls.some((c) => c.path === "tv/90110/season/2"));
    const wp1P = h1WarmBox.ctx.upcomingOverseasDrama({ page: 1 });
    const cp2P = h1ColdBox.ctx.upcomingOverseasDrama({ page: 2 });
    const rp1P = h1RefBox.ctx.upcomingOverseasDrama({ page: 1 });
    const rp2P = h1RefBox.ctx.upcomingOverseasDrama({ page: 2 });
    await Promise.all([h1WarmBox.runUntilIdle(10000), h1ColdBox.runUntilIdle(10000), h1RefBox.runUntilIdle(10000)]);
    const [wp1, cp2, rp1, rp2] = await Promise.all([wp1P, cp2P, rp1P, rp2P]);
    assert.deepEqual(Array.from(wp1, (x) => x.id), Array.from(rp1, (x) => x.id));
    assert.deepEqual(Array.from(cp2, (x) => x.id), Array.from(rp2, (x) => x.id));
    assert.equal(new Set(wp1.concat(cp2).map((x) => x.id)).size, 18);
    assert.ok(wp1.concat(cp2).some((x) => x.id === 90110));

    // M1 & M2: S0-only exclusion, S1 past-season conflict, first_air_date=null + S1E1 today, future/null lastEp on 0-ep season, & future S2E1 lastEp conflict
    const edgeTvs = [
      { id: 90201, name: "仅S0特辑", origin_country: ["CN"], first_air_date: "2027-01-05", popularity: 90, poster_path: "/90201.jpg", genre_ids: [18] },
      { id: 90202, name: "旧S1今日E6", origin_country: ["CN"], first_air_date: "2027-01-05", popularity: 89, poster_path: "/90202.jpg", genre_ids: [18] },
      { id: 90203, name: "空首播日S1E1", origin_country: ["CN"], first_air_date: "2027-01-05", popularity: 88, poster_path: "/90203.jpg", genre_ids: [18] },
      { id: 90301, name: "零集未来E2", origin_country: ["CN"], first_air_date: "2025-01-01", _airDate: "2026-12-31", popularity: 87, poster_path: "/90301.jpg", genre_ids: [18] },
      { id: 90302, name: "零集空日E2", origin_country: ["CN"], first_air_date: "2025-01-01", _airDate: "2026-12-31", popularity: 86, poster_path: "/90302.jpg", genre_ids: [18] },
      { id: 90303, name: "未来S2E1冲突", origin_country: ["CN"], first_air_date: "2025-01-01", _airDate: "2026-12-31", popularity: 85, poster_path: "/90303.jpg", genre_ids: [18] }
    ];
    const edgeDets = {
      90201: { id: 90201, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2027-01-05", status: "Returning Series", last_episode_to_air: { season_number: 0, episode_number: 1, air_date: "2027-01-05" }, seasons: [{ season_number: 0, episode_count: 1, air_date: "2027-01-05" }] },
      90202: { id: 90202, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2027-01-05", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 6, air_date: "2027-01-05" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2024-01-01" }] },
      90203: { id: 90203, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: null, status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 1, air_date: "2027-01-05" }, seasons: [{ season_number: 1, episode_count: 12, air_date: "2027-01-05" }] },
      90301: { id: 90301, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2025-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 2, air_date: "2027-01-13" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2025-01-01" }, { season_number: 2, episode_count: 0, air_date: "2026-12-31" }] },
      90302: { id: 90302, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2025-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 2, air_date: null }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2025-01-01" }, { season_number: 2, episode_count: 0, air_date: "2026-12-31" }] },
      90303: { id: 90303, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2025-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-13" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2025-01-01" }, { season_number: 2, episode_count: 10, air_date: "2026-12-31" }] }
    };
    const m12Box = createVirtualClockSandbox(IOS_JS, {
      startMs: jan05Ms, storage: null, tmdbDelayMs: 1,
      onTmdbGet: recHandler({ recentTvs: edgeTvs, tvDetails: edgeDets }),
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const m12P = m12Box.ctx.upcomingCnDrama({});
    await m12Box.runUntilIdle(10000);
    const m12Out = await m12P;
    assert.deepEqual(Array.from(m12Out, (x) => x.id), [90203]);
    assert.equal(m12Out[0].genreTitle, "今日已开播 · 剧情");

    // M3: Beijing midnight crossing (start 2027-01-05 23:59:59.999 BJ, tmdbDelayMs=3, S2E1 2027-01-06) freezes entry today
    const m3Mock = recHandler({
      futureTvs: [{ id: 90399, name: "跨零点新季", origin_country: ["CN"], first_air_date: "2025-01-01", _airDate: "2027-01-06", popularity: 99, poster_path: "/90399.jpg", genre_ids: [18] }],
      tvDetails: { 90399: { id: 90399, origin_country: ["CN"], genres: [{ id: 18 }], first_air_date: "2025-01-01", status: "Returning Series", next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-06" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2025-01-01" }, { season_number: 2, episode_count: 12, air_date: "2027-01-06" }] } }
    });
    const m3Box = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2027, 0, 5, 15, 59, 59, 999), storage: null, tmdbDelayMs: 3,
      onTmdbGet: m3Mock, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const m3P = m3Box.ctx.upcomingCnDrama({});
    await m3Box.runUntilIdle(10000);
    const m3Out = await m3P;
    assert.deepEqual(Array.from(m3Out, (x) => x.id), [90399]);
    assert.equal(m3Out[0].genreTitle, "明日开播 · 剧情");

    // Mixed 4-page (56 items = 40 future + 16 recent) & 3 independent stateless VMs for single-track 3 pages (48 items)
    const mixFutTvs = Array.from({ length: 30 }, (_, i) => ({ id: 83100 + i, name: `MF${i}`, origin_country: ["US"], first_air_date: shiftIsoDate("2026-12-17", i), popularity: 600 - i, poster_path: `/mf${i}.jpg` }));
    const mixHandler = recHandler({ futureMovies: mk32Mvs.slice(0, 10), futureTvs: mixFutTvs, recentMovies: mk20RecMvs.slice(0, 6), recentTvs: Array.from({ length: 10 }, (_, i) => ({ id: 83200 + i, name: `MR${i}`, origin_country: ["US"], first_air_date: shiftIsoDate("2026-12-16", -i), popularity: 300 - i, poster_path: `/mr${i}.jpg` })) });
    const mix4Box = createVirtualClockSandbox(IOS_JS, { startMs: dec16Ms, storage: null, tmdbDelayMs: 1, onTmdbGet: mixHandler, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost });
    const mp1P = mix4Box.ctx.upcomingReleases({ media_type: "all", page: 1 });
    const mp2P = mix4Box.ctx.upcomingReleases({ media_type: "all", page: 2 });
    const mp3P = mix4Box.ctx.upcomingReleases({ media_type: "all", page: 3 });
    const mp4P = mix4Box.ctx.upcomingReleases({ media_type: "all", page: 4 });
    const mp5P = mix4Box.ctx.upcomingReleases({ media_type: "all", page: 5 });
    await mix4Box.runUntilIdle(10000);
    const [mp1, mp2, mp3, mp4, mp5] = await Promise.all([mp1P, mp2P, mp3P, mp4P, mp5P]);
    assert.deepEqual([mp1.length, mp2.length, mp3.length, mp4.length, mp5.length], [16, 16, 16, 8, 0]);
    assert.equal(new Set(mp1.concat(mp2, mp3, mp4).map((x) => x.id)).size, 56);

    const svmBoxes = [1, 2, 3].map(() => createVirtualClockSandbox(IOS_JS, { startMs: dec16Ms, storage: null, tmdbDelayMs: 1, onTmdbGet: lazyHandler(false), onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost }));
    const svmPs = svmBoxes.map((b, idx) => b.ctx.upcomingReleases({ media_type: "movie", page: idx + 1 }));
    await Promise.all(svmBoxes.map((b) => b.runUntilIdle(10000)));
    const svmRes = await Promise.all(svmPs);
    assert.deepEqual(svmRes.map((r) => r.length), [16, 16, 16]);
    assert.equal(new Set(svmRes.flat().map((x) => x.id)).size, 48);

    // Reject abnormal TMDB detail bodies ({ success: false, status_code: 34 }, {}, bool/array/float/mismatched id, or float reqId) without caching
    const badIds = {
      "tv/90403": true, "tv/90404": [42], "tv/90405": 1.5, "tv/90406": 99999,
      "movie/90407": true, "movie/90408": 1.5, "movie/90409": 99999,
      "tv/1.5": 42, "movie/1.5": 42
    };
    const badDetBox = createVirtualClockSandbox(IOS_JS, {
      startMs: dec16Ms, storage: null, tmdbDelayMs: 1,
      onTmdbGet: (p, prm) => {
        if (p === "discover/tv") return { page: 1, total_pages: 1, results: prm["first_air_date.gte"] && prm["first_air_date.gte"] > "2026-12-16" ? [{ id: 90401, name: "错体剧", origin_country: ["CN"], first_air_date: "2026-12-20", popularity: 50, poster_path: "/bad.jpg" }] : [] };
        if (p === "discover/movie") return { page: 1, total_pages: 1, results: [{ id: 2.5, title: "浮影", release_date: "2026-12-20", popularity: 99, poster_path: "/flt.jpg" }, { id: 90402, title: "空体影", release_date: "2026-12-20", popularity: 50, poster_path: "/badm.jpg" }] };
        if (p === "tv/90401") return { success: false, status_code: 34, status_message: "The resource you requested could not be found." };
        if (p === "movie/90402") return {};
        if (Object.prototype.hasOwnProperty.call(badIds, p)) return { id: badIds[p], origin_country: ["CN"], first_air_date: "2026-12-20", release_date: "2026-12-20" };
        return { results: [] };
      },
      onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
    });
    const badTvP = badDetBox.ctx.upcomingCnDrama({});
    const badMvP = badDetBox.ctx.upcomingReleases({ media_type: "movie" });
    const badChecks = Object.keys(badIds).map((ep) => ep.startsWith("tv/")
      ? badDetBox.ctx.fetchTvDetailInfo(Number(ep.split("/")[1]), { skipSeasonScan: true })
      : badDetBox.ctx.fetchMovieDetailInfo(Number(ep.split("/")[1])));
    await badDetBox.runUntilIdle(10000);
    await assert.rejects(() => badTvP);
    await assert.rejects(() => badMvP);
    assert.ok((await Promise.all(badChecks)).every((v) => v === null));
    assert.ok(!badDetBox.tmdbCalls.some((c) => c.path === "movie/2.5"));
    assert.equal(badDetBox.evalInSandbox("TV_DETAIL_CACHE.size + MOVIE_DETAIL_CACHE.size + CATEGORY_CACHE.size"), 0);

    // M1-R2, M2-R2, M1-R3 & future special-only dual-platform (iOS & tvOS) across all 3 upcoming entries
    for (const bundleJs of [IOS_JS, TVOS_JS]) {
      for (const [entryFn, regionCode, extraPrm] of [
        ["upcomingCnDrama", "CN", {}],
        ["upcomingOverseasDrama", "US", {}],
        ["upcomingReleases", "CN", { media_type: "all" }]
      ]) {
        const r2Tvs = [
          { id: 90501, name: "无季S2E1今+S0明", origin_country: [regionCode], first_air_date: "2025-01-01", _airDate: "2027-01-05", popularity: 95, poster_path: "/90501.jpg", genre_ids: [18] },
          { id: 90502, name: "无季S0昨+S2E1今", origin_country: [regionCode], first_air_date: "2025-01-01", _airDate: "2027-01-05", popularity: 94, poster_path: "/90502.jpg", genre_ids: [18] },
          { id: 90503, name: "仅S0今+零集占位S1", origin_country: [regionCode], first_air_date: "2027-01-05", _airDate: "2027-01-05", popularity: 99, poster_path: "/90503.jpg", genre_ids: [18] },
          { id: 90504, name: "空季日next今E1+last明E2", origin_country: [regionCode], first_air_date: "2024-01-01", _airDate: "2027-01-05", popularity: 93, poster_path: "/90504.jpg", genre_ids: [18] },
          { id: 90505, name: "S2明+last明E1无next", origin_country: [regionCode], first_air_date: "2024-01-01", _airDate: "2027-01-06", popularity: 92, poster_path: "/90505.jpg", genre_ids: [18] },
          { id: 90506, name: "空季last04E1+next05E2", origin_country: [regionCode], first_air_date: "2024-01-01", _airDate: "2027-01-05", popularity: 90, poster_path: "/90506.jpg", genre_ids: [18] },
          { id: 90507, name: "空季last05E1+next05E2", origin_country: [regionCode], first_air_date: "2024-01-01", _airDate: "2027-01-05", popularity: 91, poster_path: "/90507.jpg", genre_ids: [18] },
          { id: 90508, name: "无季last04E1+next05E2", origin_country: [regionCode], first_air_date: "2024-01-01", _airDate: "2027-01-05", popularity: 89, poster_path: "/90508.jpg", genre_ids: [18] },
          { id: 90509, name: "未来仅S0特辑", origin_country: [regionCode], first_air_date: "2027-01-06", _airDate: "2027-01-06", popularity: 98, poster_path: "/90509.jpg", genre_ids: [18] }
        ];
        const r2Dets = {
          90501: { id: 90501, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2025-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-05" }, next_episode_to_air: { season_number: 0, episode_number: 1, air_date: "2027-01-06" }, seasons: [] },
          90502: { id: 90502, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2025-01-01", status: "Returning Series", last_episode_to_air: { season_number: 0, episode_number: 1, air_date: "2027-01-04" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-05" }, seasons: [] },
          90503: { id: 90503, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2027-01-05", status: "Returning Series", last_episode_to_air: { season_number: 0, episode_number: 1, air_date: "2027-01-05" }, seasons: [{ season_number: 0, episode_count: 1, air_date: "2027-01-05" }, { season_number: 1, episode_count: 0, air_date: null }] },
          90504: { id: 90504, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 2, air_date: "2027-01-06" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-05" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2024-01-01" }, { season_number: 2, episode_count: 12, air_date: null }] },
          90505: { id: 90505, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-06" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2024-01-01" }, { season_number: 2, episode_count: 12, air_date: "2027-01-06" }] },
          90506: { id: 90506, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-04" }, next_episode_to_air: { season_number: 2, episode_number: 2, air_date: "2027-01-05" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2024-01-01" }, { season_number: 2, episode_count: 12, air_date: null }] },
          90507: { id: 90507, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-05" }, next_episode_to_air: { season_number: 2, episode_number: 2, air_date: "2027-01-05" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2024-01-01" }, { season_number: 2, episode_count: 12, air_date: null }] },
          90508: { id: 90508, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-04" }, next_episode_to_air: { season_number: 2, episode_number: 2, air_date: "2027-01-05" }, seasons: [] },
          90509: { id: 90509, origin_country: [regionCode], genres: [{ id: 18 }], first_air_date: "2027-01-06", status: "Planned", next_episode_to_air: { season_number: 0, episode_number: 1, air_date: "2027-01-06" }, seasons: [{ season_number: 0, episode_count: 1, air_date: "2027-01-06" }] }
        };
        const r2Box = createVirtualClockSandbox(bundleJs, {
          startMs: jan05Ms, storage: null, tmdbDelayMs: 1,
          onTmdbGet: recHandler({ futureTvs: [r2Tvs[4], r2Tvs[8]], recentTvs: r2Tvs.slice(0, 4).concat(r2Tvs.slice(5, 8)), tvDetails: r2Dets }),
          onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost
        });
        const r2P = r2Box.ctx[entryFn](extraPrm);
        await r2Box.runUntilIdle(10000);
        const r2Out = await r2P;
        const expPrefix = extraPrm.media_type === "all" ? "tv." : "";
        assert.deepEqual(Array.from(r2Out, (x) => String(x.id)), [90505, 90501, 90502, 90504, 90507, 90506, 90508].map((id) => `${expPrefix}${id}`));
        assert.equal(r2Out[0].releaseDate, "2027-01-06");
        assert.equal(r2Out[0].genreTitle, "明日开播 · 剧情");
        assert.equal(r2Out[4].releaseDate, "2027-01-05");
        assert.equal(r2Out[4].genreTitle, "今日已开播 · 剧情");
        assert.equal(r2Out[5].releaseDate, "2027-01-04");
        assert.equal(r2Out[5].genreTitle, "01.04已开播 · 剧情");
        assert.equal(r2Out[6].releaseDate, "2027-01-04");
        assert.equal(r2Out[6].genreTitle, "01.04已开播 · 剧情");
      }
    }
  }

  // latest_update today-updated pulling past pre-slice 20, stale det.airDate tier downgrade, doc wider 455d track, & wider-track 503 recovery
  {
    const latest20New = Array.from({ length: 20 }, (_, i) => ({
      id: 99750 + i,
      name: `五日前剧${i}`,
      original_name: `5d Show ${i}`,
      origin_country: ["US"],
      first_air_date: bjDateShift(-5),
      popularity: 300 - i,
      vote_count: 50,
      vote_average: 7.5,
      genre_ids: [18],
      poster_path: `/p${99750 + i}.jpg`
    }));
    const todayOldHot = { id: 99701, name: "今日更新老剧", original_name: "Today Old Show", origin_country: ["US"], first_air_date: `${PREV_2_YEAR}-01-01`, popularity: 200, vote_count: 400, vote_average: 8.2, genre_ids: [18], poster_path: "/p99701.jpg" };
    const tierOld = { id: 99710, name: "主轨超窗剧", original_name: "Stale Det Show", origin_country: ["US"], first_air_date: `${PREV_1_YEAR}-01-01`, popularity: 950, vote_count: 500, vote_average: 8.4, genre_ids: [18], poster_path: "/p99710.jpg" };
    const tierFresh = {
      id: 99711, name: "主轨当期剧", original_name: "Fresh Tier0 Show",
      origin_country: ["US"], first_air_date: DAYS_20_AGO,
      popularity: 15, vote_count: 15, vote_average: 7.4,
      genre_ids: [18], poster_path: "/p99711.jpg"
    };
    const m9gTvMap = new Map(latest20New.concat([todayOldHot, tierOld, tierFresh]).map((s) => [s.id, s]));
    const docWiderDates = [];
    let m9gMode = "latest", failWiderOnce = true;
    const m9gBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => {
        if (p === "discover/tv") {
          if (prm.with_genres === "99") {
            if (prm["air_date.gte"]) docWiderDates.push(prm["air_date.gte"]);
            if (prm.sort_by === "vote_average.desc" || (prm["air_date.gte"] && prm["air_date.gte"] < bjDateShift(-365))) return { results: [] };
            return {
              results: [
                {
                  id: 99720, name: "近窗纪录", first_air_date: DAYS_10_AGO,
                  popularity: 20, vote_count: 10, vote_average: 7.3,
                  genre_ids: [99], poster_path: "/pd1.jpg"
                }
              ]
            };
          }
          if (m9gMode === "latest") return {
            results: prm.sort_by === "popularity.desc" ? [todayOldHot].concat(latest20New) : latest20New
          };
          return { results: [tierOld, tierFresh] };
        }
        if (p === "discover/movie") {
          if (prm.with_genres === "99") {
            if (prm["primary_release_date.gte"]) docWiderDates.push(prm["primary_release_date.gte"]);
            if (prm.sort_by === "vote_average.desc" || (prm["primary_release_date.gte"] && prm["primary_release_date.gte"] < bjDateShift(-365))) {
              return {
                results: [
                  {
                    id: 99722, title: "超窗高分纪录", release_date: bjDateShift(-400),
                    popularity: 800, vote_count: 2000, vote_average: 9.4,
                    genre_ids: [99], poster_path: "/pd2.jpg"
                  }
                ]
              };
            }
            return {
              results: [
                {
                  id: 99721, title: "近窗电影纪录", release_date: DAYS_20_AGO,
                  popularity: 18, vote_count: 10, vote_average: 7.2,
                  genre_ids: [99], poster_path: "/pd3.jpg"
                }
              ]
            };
          }
          if (prm["primary_release_date.gte"] && prm["primary_release_date.gte"] < bjDateShift(-100) && failWiderOnce) {
            failWiderOnce = false;
            throw new Error("wider 503");
          }
          return { results: [] };
        }
        if (/^tv\/\d+$/.test(p)) {
          const id = Number(p.split("/")[1]);
          if (id === 99720) return {
            id, name: "近窗纪录", first_air_date: DAYS_10_AGO,
            status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 2, air_date: DAYS_10_AGO },
            seasons: [{ season_number: 1, episode_count: 2 }],
            images: { backdrops: [], posters: [{ file_path: "/pd1.jpg", width: 1000 }] }
          };
          const s = m9gTvMap.get(id);
          const air = (id === 99701 || id === 99711) ? TODAY : (id === 99710 ? bjDateShift(-150) : bjDateShift(-5));
          return {
            id, name: s.name, original_name: s.original_name,
            first_air_date: s.first_air_date, status: "Returning Series",
            last_episode_to_air: { season_number: 1, episode_number: 10, air_date: air },
            seasons: [{ season_number: 1, episode_count: 10 }],
            images: { backdrops: [], posters: [{ file_path: s.poster_path, width: 1000 }] }
          };
        }
        if (/^tv\/\d+\/season\/1$/.test(p)) {
          const id = Number(p.split("/")[1]);
          const air = (id === 99701 || id === 99711) ? TODAY : (id === 99710 ? bjDateShift(-150) : (id === 99720 ? DAYS_10_AGO : bjDateShift(-5)));
          return { episodes: [{ episode_number: 10, air_date: air }] };
        }
        if (/^movie\/9972[12]$/.test(p)) {
          const id = Number(p.split("/")[1]);
          return { id, title: `Doc${id}`, release_date: id === 99722 ? bjDateShift(-400) : DAYS_20_AGO, origin_country: ["US"], images: { backdrops: [], posters: [{ file_path: "/pd.jpg", width: 1000 }] } };
        }
        return { results: [] };
      }
    });
    assert.equal((await m9gBox.ctx.overseasDramaLatest({ sort_mode: "latest_update" }))[0].id, 99701);
    m9gMode = "tierDowngrade";
    assert.deepEqual(Array.from(await m9gBox.ctx.overseasDramaLatest({ sort_mode: "hot_recent" }), (x) => x.id), [99711, 99710]);
    const docHot = await m9gBox.ctx.documentaryLatest({ doc_type: "all", sort_mode: "hot_recent" });
    assert.ok(docWiderDates.includes(bjDateShift(-(365 + 90))) && docHot[docHot.length - 1].id === "movie.99722");
    assert.equal((await m9gBox.ctx.documentaryLatest({ doc_type: "all", sort_mode: "top_rated" }))[0].id, "movie.99722");
  }

  // --------------------------------------------------------------------------
  // Section 5A: CN 4-Category Douban-First, 4-Layer Guards, Fallback, & Backoff
  // --------------------------------------------------------------------------
  {
    const mkCnDet = (id, extra = {}) => Object.assign({
      id,
      origin_country: ["CN"],
      genres: [{ id: 18 }],
      first_air_date: YEST,
      status: "Returning Series",
      last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
      seasons: [{ season_number: 1, episode_count: 16, air_date: YEST }],
      external_ids: {},
      images: { backdrops: [{ file_path: `/cb_${id}.jpg`, width: 1920 }], posters: [{ file_path: `/cp_${id}.jpg`, width: 1000 }] }
    }, extra);

    // 18A: 4 CN categories Douban-first order preservation, tvOS parity, & cacheDuration=300
    for (const scriptPath of [IOS_JS, TVOS_JS]) {
      const m = JSON.parse(fs.readFileSync(scriptPath, "utf8").match(/WidgetMetadata\s*=\s*(\{[\s\S]*?\n\});/)[1]);
      for (const fn of ["cnDramaLatest", "cnMovieLatest", "cnAnimeLatest", "cnVarietyLatest"]) {
        assert.equal(m.modules.find((x) => x.functionName === fn).cacheDuration, 300);
      }
    }
    const sc18A = new Map([
      [
        "search/tv:热剧榜一", {
          id: 81001, name: "热剧榜一", origin_country: ["CN"],
          first_air_date: YEST, genre_ids: [18], popularity: 10,
          vote_average: 7.1, vote_count: 5, poster_path: "/d1.jpg"
        }
      ],
      [
        "search/tv:热剧榜二", {
          id: 81002, name: "热剧榜二", origin_country: ["CN"],
          first_air_date: TODAY, genre_ids: [18],
          popularity: 900, vote_average: 8.5, vote_count: 500,
          poster_path: "/d2.jpg"
        }
      ],
      [
        "search/movie:华语片一", {
          id: 81101, title: "华语片一", release_date: YEST,
          genre_ids: [18], popularity: 12, vote_average: 7.3,
          vote_count: 8, poster_path: "/m1.jpg"
        }
      ],
      [
        "search/movie:华语片二", {
          id: 81102, title: "华语片二", release_date: DAYS_10_AGO,
          genre_ids: [28], popularity: 950, vote_average: 8.2,
          vote_count: 600, poster_path: "/m2.jpg"
        }
      ],
      [
        "search/tv:国漫榜一", {
          id: 81201, name: "国漫榜一", origin_country: ["CN"],
          first_air_date: YEST, genre_ids: [16], popularity: 20,
          vote_average: 8.0, vote_count: 15, poster_path: "/a1.jpg"
        }
      ],
      [
        "search/tv:国漫榜二", {
          id: 81202, name: "国漫榜二", origin_country: ["CN"],
          first_air_date: DAYS_10_AGO, genre_ids: [16],
          popularity: 800, vote_average: 7.9, vote_count: 300,
          poster_path: "/a2.jpg"
        }
      ],
      [
        "search/tv:国综榜一", {
          id: 81301, name: "国综榜一", origin_country: ["CN"],
          first_air_date: YEST, genre_ids: [10764], popularity: 15,
          vote_average: 7.5, vote_count: 10, poster_path: "/v1.jpg"
        }
      ],
      [
        "search/tv:国综榜二", {
          id: 81302, name: "国综榜二", origin_country: ["CN"],
          first_air_date: TODAY, genre_ids: [10767],
          popularity: 880, vote_average: 8.1, vote_count: 450,
          poster_path: "/v2.jpg"
        }
      ]
    ]);
    const mkBox18A = (sp) => createCatalogSandbox(sp, {
      tmdbDelayMs: 1,
      onHttpGet: async (url) => {
        if (url.includes("subject_collection/tv_domestic/")) return {
          status: 200, data: {
            subject_collection_items: [
              {
                title: "热剧榜一", year: CUR_YEAR, rating: { value: 9.0, count: 8000 },
                episodes_info: "全12集"
              }, {
                title: "热剧榜二 第2季", year: CUR_YEAR, rating: { value: 8.4, count: 5000 },
                episodes_info: "全16集"
              }
            ]
          }
        };
        if (url.includes("subject_collection/show_domestic/")) return {
          status: 200, data: {
            subject_collection_items: [
              {
                title: "国综榜一", year: CUR_YEAR, rating: { value: 8.7, count: 1500 },
                episodes_info: "更新至5期"
              }, {
                title: "国综榜二", year: CUR_YEAR, rating: { value: 7.9, count: 2000 },
                episodes_info: "全10期"
              }
            ]
          }
        };
        if (url.includes("/movie/recommend?") && url.includes("sort=T")) return {
          status: 200, data: {
            items: [
              { title: "华语片一", year: CUR_YEAR, rating: { value: 8.8, count: 9000 } },
              { title: "华语片二", year: CUR_YEAR, rating: { value: 7.5, count: 4000 } }
            ]
          }
        };
        if (url.includes("/tv/recommend?") && url.includes(encodeURIComponent("动画,华语")) && url.includes("sort=T")) return {
          status: 200, data: {
            items: [
              {
                title: "国漫榜一", year: CUR_YEAR, rating: { value: 9.2, count: 6000 },
                episodes_info: "更新至8集"
              }, {
                title: "国漫榜二", year: CUR_YEAR, rating: { value: 8.0, count: 2500 },
                episodes_info: "全24集"
              }
            ]
          }
        };
        return emptyDoubanGet(url);
      },
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => {
        if (p.startsWith("discover/")) return { results: [] };
        if (p.startsWith("search/")) return { results: sc18A.get(`${p}:${prm.query}`) ? [sc18A.get(`${p}:${prm.query}`)] : [] };
        if (/^tv\/\d+$/.test(p)) {
          const id = Number(p.split("/")[1]);
          return mkCnDet(id, {
            genres: [{ id: id >= 81300 ? 10764 : (id >= 81200 ? 16 : 18) }],
            last_episode_to_air: { season_number: id === 81002 ? 2 : 1, episode_number: id === 81002 ? 16 : 6, air_date: YEST },
            seasons: id === 81002 ? [{ season_number: 1, episode_count: 16, air_date: `${PREV_1_YEAR}-05-01` }, { season_number: 2, episode_count: 16, air_date: DAYS_20_AGO }] : [{ season_number: 1, episode_count: 16, air_date: YEST }]
          });
        }
        if (/^tv\/\d+\/season\/\d+$/.test(p)) {
          const cnt = Number(p.split("/")[1]) === 81002 ? 16 : 6;
          return { episodes: Array.from({ length: cnt }, (_, idx) => ({ episode_number: idx + 1, air_date: YEST })) };
        }
        if (/^movie\/\d+$/.test(p)) return {
          id: Number(p.split("/")[1]), origin_country: ["CN"],
          genres: [{ id: 18 }], release_date: YEST, images: { backdrops: [], posters: [{ file_path: "/m.jpg", width: 1000 }] }
        };
        return { results: [] };
      }
    });
    const b18Ios = mkBox18A(IOS_JS);
    const [d18, m18, a18, v18] = await Promise.all([
      b18Ios.ctx.cnDramaLatest({}), b18Ios.ctx.cnMovieLatest({}),
      b18Ios.ctx.cnAnimeLatest({}), b18Ios.ctx.cnVarietyLatest({})
    ]);
    assert.deepEqual(Array.from(d18, (x) => x.id), [81001, 81002]);
    assert.deepEqual(Array.from(m18, (x) => x.id), [81101, 81102]);
    assert.deepEqual(Array.from(a18, (x) => x.id), [81201, 81202]);
    assert.deepEqual(Array.from(v18, (x) => x.id), [81301, 81302]);
    assert.ok(d18[1].genreTitle.includes("S2 全16集") && v18[0].genreTitle.includes("期"));
    assert.deepEqual(Array.from(await mkBox18A(TVOS_JS).ctx.cnDramaLatest({}), (x) => x.id), [81001, 81002]);

    // 18B & 18C: min_votes exemption/fractional filter + <20 Douban sample veto + sort_mode latest_update routing
    let prec18B = 0, domCalls18C = 0, allowDisc18C = false;
    const b18BC = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: async (url) => {
        if (url.includes("subject_collection/tv_domestic/")) {
          domCalls18C++;
          return {
            status: 200,
            data: {
              subject_collection_items: [
                { title: "零票剧", year: CUR_YEAR, rating: { value: 0, count: 0 } },
                { title: "低样本剧", year: CUR_YEAR, rating: { value: 7.5, count: 5 } },
                { title: "高票大剧", year: CUR_YEAR, rating: { value: 8.9, count: 5000 } }
              ]
            }
          };
        }
        if (url.includes("subject_suggest") || url.includes("search/weixin")) { prec18B++; return emptyDoubanGet(url); }
        return emptyDoubanGet(url);
      },
      onHttpPost: async () => { prec18B++; return emptyImdbPost(); },
      onTmdbGet: async (p, prm) => {
        if (p === "discover/tv") return allowDisc18C ? {
          results: [
            {
              id: 82099, name: "最新发现剧", origin_country: ["CN"],
              first_air_date: TODAY, popularity: 40,
              vote_count: 15, genre_ids: [18], poster_path: "/82099.jpg"
            }
          ]
        } : { results: [] };
        if (p === "search/tv") {
          const tbl = {
            "零票剧": { id: 82001, name: "零票剧", origin_country: ["CN"], first_air_date: YEST, genre_ids: [18], vote_average: 0, vote_count: 0, poster_path: "/1.jpg" },
            "低样本剧": { id: 82004, name: "低样本剧", origin_country: ["CN"], first_air_date: YEST, genre_ids: [18], vote_average: 6.5, vote_count: 1, poster_path: "/4.jpg" },
            "高票大剧": { id: 82003, name: "高票大剧", origin_country: ["CN"], first_air_date: DAYS_10_AGO, genre_ids: [18], vote_average: 8.4, vote_count: 50, poster_path: "/3.jpg" }
          };
          return { results: tbl[prm.query] ? [tbl[prm.query]] : [] };
        }
        if (/^tv\/\d+$/.test(p)) return mkCnDet(Number(p.split("/")[1]));
        return { results: [] };
      }
    });
    const out18B = await b18BC.ctx.cnDramaLatest({ min_votes: "3" });
    assert.deepEqual(Array.from(out18B, (x) => x.id), [82001, 82004, 82003]);
    assert.equal(out18B[1].rating, undefined, "<20 Douban sample count must veto rating");
    assert.equal(prec18B, 0);
    assert.deepEqual(Array.from(await b18BC.ctx.cnDramaLatest({ min_votes: "3.5" }), (x) => x.id), [82003]);
    allowDisc18C = true;
    assert.deepEqual(Array.from(await b18BC.ctx.cnDramaLatest({ sort_mode: "latest" }), (x) => x.id), [82099]);
    assert.equal((await b18BC.ctx.cnDramaLatest({ sort_mode: "invalid_xyz" }))[0].id, 82001);
    assert.equal(domCalls18C, 1);

    // 18D & 18E: 4-layer region/genre/window/season guards, cross-season S3 non-bleeding, Top-1 -> Top-2 fallback, & partial _partial no-cache
    const b18D = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: async (url) => {
        if (url.includes("subject_collection/tv_domestic/")) {
          return {
            status: 200,
            data: {
              subject_collection_items: [
                { title: "纯港剧污染", year: CUR_YEAR, rating: { value: 8.5, count: 1000 } },
                { title: "未开播新剧", year: CUR_YEAR, rating: { value: 8.0, count: 100 } },
                { title: "未播新季借旧 第2季", year: CUR_YEAR, rating: { value: 8.8, count: 800 } },
                { title: "已播三季剧 第2季", year: PREV_1_YEAR, rating: { value: 8.8, count: 3000 }, episodes_info: "全12集" },
                { title: "合拍真国剧", year: CUR_YEAR, rating: { value: 8.6, count: 2500 }, episodes_info: "更新至6集" },
                { title: "同名双胞", year: CUR_YEAR, rating: { value: 8.5, count: 1000 } }
              ]
            }
          };
        }
        if (url.includes("iqiyi.com")) return {
          status: 200, data: {
            code: "A00000", data: { items: [{ contents: [{ title: "同名双胞", year: CUR_YEAR, channelId: 2 }] }] }
          }
        };
        if (url.includes("/movie/recommend?") && url.includes("sort=T")) {
          return {
            status: 200,
            data: {
              items: [
                { title: "港产合拍拒绝片", year: CUR_YEAR, rating: { value: 8.2, count: 1000 } },
                { title: "合拍缺origin国片", year: CUR_YEAR, rating: { value: 8.1, count: 1000 } }
              ]
            }
          };
        }
        if (url.includes("/tv/recommend?") && url.includes(encodeURIComponent("动画,华语"))) {
          return {
            status: 200, data: {
              items: [
                { title: "常青国漫", year: CUR_YEAR, rating: { value: 9.3, count: 12000 } },
                { title: "详情纠偏真国漫", year: CUR_YEAR, rating: { value: 8.6, count: 2000 } }
              ]
            }
          };
        }
        return emptyDoubanGet(url);
      },
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => {
        if (p.startsWith("discover/")) return { results: [] };
        if (p === "search/tv") {
          const tbl = {
            "纯港剧污染": [{ id: 84001, name: "纯港剧污染", first_air_date: YEST, genre_ids: [18], poster_path: "/1.jpg" }],
            "未开播新剧": [{ id: 84004, name: "未开播新剧", origin_country: ["CN"], first_air_date: TOMORROW, genre_ids: [18], poster_path: "/4.jpg" }],
            "未播新季借旧": [{ id: 84005, name: "未播新季借旧", origin_country: ["CN"], first_air_date: DAYS_20_AGO, genre_ids: [18], poster_path: "/5.jpg" }],
            "已播三季剧": [{ id: 84013, name: "已播三季剧", origin_country: ["CN"], first_air_date: `${PREV_2_YEAR}-01-01`, genre_ids: [18], poster_path: "/13.jpg" }],
            "合拍真国剧": [{ id: 84007, name: "合拍真国剧", origin_country: ["CN", "HK"], first_air_date: DAYS_10_AGO, genre_ids: [18], poster_path: "/7.jpg" }],
            "同名双胞": [
              { id: 85001, name: "同名双胞", first_air_date: YEST, popularity: 500, genre_ids: [18], poster_path: "/501.jpg" },
              { id: 85002, name: "同名双胞", first_air_date: YEST, popularity: 100, genre_ids: [18], poster_path: "/502.jpg" }
            ],
            "常青国漫": [{ id: 84009, name: "常青国漫", origin_country: ["CN"], first_air_date: "2019-06-01", genre_ids: [16], poster_path: "/9.jpg" }],
            "详情纠偏真国漫": [{ id: 84016, name: "详情纠偏真国漫", origin_country: ["CN"], first_air_date: YEST, genre_ids: [18], poster_path: "/16.jpg" }]
          };
          return { results: tbl[prm.query] || [] };
        }
        if (p === "search/movie") {
          const m = {
            "港产合拍拒绝片": [{ id: 84107, title: "港产合拍拒绝片", release_date: YEST, genre_ids: [18], poster_path: "/7.jpg" }],
            "合拍缺origin国片": [{ id: 84106, title: "合拍缺origin国片", release_date: YEST, genre_ids: [18], poster_path: "/6.jpg" }]
          };
          return { results: m[prm.query] || [] };
        }
        if (p === "tv/84001") return mkCnDet(84001, { origin_country: ["HK"] });
        if (p === "tv/84004") return mkCnDet(84004, {
          first_air_date: TOMORROW, status: "Planned",
          last_episode_to_air: null, next_episode_to_air: { season_number: 1, episode_number: 1, air_date: TOMORROW },
          seasons: [{ season_number: 1, episode_count: 12, air_date: TOMORROW }]
        });
        if (p === "tv/84005") return mkCnDet(84005, {
          next_episode_to_air: { season_number: 2, episode_number: 1, air_date: TOMORROW },
          seasons: [
            { season_number: 1, episode_count: 12, air_date: DAYS_20_AGO },
            { season_number: 2, episode_count: 12, air_date: TOMORROW }
          ]
        });
        if (p === "tv/84013") return mkCnDet(84013, { first_air_date: `${PREV_2_YEAR}-01-01`, status: "Ended", last_episode_to_air: { season_number: 3, episode_number: 5, air_date: YEST }, seasons: [{ season_number: 1, episode_count: 10, air_date: `${PREV_2_YEAR}-01-01` }, { season_number: 2, episode_count: 12, air_date: `${PREV_1_YEAR}-06-01` }, { season_number: 3, episode_count: 5, air_date: DAYS_10_AGO }] });
        if (p === "tv/84007") return mkCnDet(84007, { origin_country: ["CN", "HK"] });
        if (p === "tv/85001") return mkCnDet(85001, { origin_country: ["TW"] });
        if (p === "tv/85002") return mkCnDet(85002, { origin_country: ["CN"] });
        if (p === "tv/84009") return mkCnDet(84009, { genres: [{ id: 16 }], first_air_date: "2019-06-01", last_episode_to_air: { season_number: 5, episode_number: 150, air_date: YEST }, seasons: [{ season_number: 1, episode_count: 26, air_date: "2019-06-01" }, { season_number: 5, episode_count: 52, air_date: `${CUR_YEAR}-01-01` }] });
        if (p === "tv/84016") return mkCnDet(84016, { genres: [{ id: 16 }] });
        if (/^tv\/84013\/season\/\d+$/.test(p)) return {
          episodes: Array.from({ length: 5 }, (_, idx) => ({ episode_number: idx + 1, air_date: YEST }))
        };
        if (/^tv\/\d+\/season\/\d+$/.test(p)) return { episodes: [{ episode_number: 6, air_date: YEST }] };
        if (p === "movie/84106") return {
          id: 84106, origin_country: [], production_countries: [{ iso_3166_1: "CN" }, { iso_3166_1: "HK" }],
          release_date: YEST, genres: [{ id: 18 }], images: { backdrops: [], posters: [{ file_path: "/6.jpg", width: 1000 }] }
        };
        if (p === "movie/84107") return {
          id: 84107, origin_country: ["HK"], production_countries: [{ iso_3166_1: "CN" }, { iso_3166_1: "HK" }],
          release_date: YEST, genres: [{ id: 18 }], images: { backdrops: [], posters: [{ file_path: "/7.jpg", width: 1000 }] }
        };
        return { results: [] };
      }
    });
    // Platform chart hits 85001 first; cnDramaLatest must isolate cache & fall back Top-1(TW 85001) -> Top-2(CN 85002)
    assert.equal((await b18D.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 })).find((x) => x.id === 85001).id, 85001);
    const d18D = await b18D.ctx.cnDramaLatest({});
    assert.deepEqual(Array.from(d18D, (x) => x.id), [84013, 84007, 85002]);
    assert.equal(d18D[0].rating, undefined, "Douban S2 score must NOT bleed onto TMDB S3");
    assert.ok(d18D[0].genreTitle.includes("S3 全5集"));
    assert.deepEqual(Array.from(await b18D.ctx.cnMovieLatest({}), (x) => x.id), [84106]);
    assert.deepEqual(Array.from(await b18D.ctx.cnAnimeLatest({}), (x) => x.id), [84009, 84016]);

    // 18F: Shared tv_domestic single fetch + 600s snapshot expiry
    let tvDomCalls = 0;
    const b18F = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: async (url) => {
        if (url.includes("subject_collection/tv_domestic/")) {
          tvDomCalls++;
          return {
            status: 200, data: {
              subject_collection_items: [{ title: "共享热剧", year: CUR_YEAR, rating: { value: 8.7, count: 2000 } }]
            }
          };
        }
        return emptyDoubanGet(url);
      },
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => p === "search/tv" && prm.query === "共享热剧" ? {
        results: [
          {
            id: 86001, name: "共享热剧", origin_country: ["CN"],
            first_air_date: YEST, genre_ids: [18], poster_path: "/86.jpg"
          }
        ]
      } : (/^tv\/86001$/.test(p) ? mkCnDet(86001) : { results: [] })
    });
    await Promise.all([b18F.ctx.weeklyOnAir({}), b18F.ctx.cnDramaLatest({})]);
    assert.equal(tvDomCalls, 1);
    b18F.evalInSandbox("CATEGORY_CACHE.clear(); for (const [k,v] of DOUBAN_CHART_SNAPSHOTS.entries()) v.ts -= 610000;");
    await b18F.ctx.cnDramaLatest({});
    assert.equal(tvDomCalls, 2);

    // 18G: 403 backoff 0ms skip, 180s short TTL recovery, 2800ms deadline truncation, & 18H failure matrix
    let dbGetCnt = 0, imdbPostCnt = 0, ret403 = true;
    const start18G = Date.UTC(2026, 11, 5, 12, 0, 0);
    const b18G = createVirtualClockSandbox(IOS_JS, {
      startMs: start18G,
      tmdbDelayMs: 5,
      httpDelayMs: 5,
      onHttpGet(u) {
        dbGetCnt++;
        return ret403 ? { status: 403, data: {} } : (u.includes("tv_domestic") ? {
          status: 200, data: {
            subject_collection_items: [{ title: "恢复热剧", year: CUR_YEAR, rating: { value: 9.1, count: 2000 } }]
          }
        } : emptyDoubanGet(u));
      },
      onHttpPost() { imdbPostCnt++; return emptyImdbPost(); },
      onTmdbGet(p, prm) {
        if (p === "discover/tv") return {
          results: [
            {
              id: 87001, name: "兜底剧", first_air_date: "2026-12-03",
              popularity: 100, vote_count: 40, origin_country: ["CN"],
              genre_ids: [18], poster_path: "/1.jpg"
            }
          ]
        };
        if (p === "discover/movie") return {
          results: [
            {
              id: 87002, title: "兜底片", release_date: "2026-12-03",
              popularity: 100, vote_count: 40, genre_ids: [18],
              poster_path: "/2.jpg"
            }
          ]
        };
        if (p === "search/tv" && prm.query === "恢复热剧") return {
          results: [
            {
              id: 87003, name: "恢复热剧", origin_country: ["CN"],
              first_air_date: "2026-12-03", genre_ids: [18],
              poster_path: "/3.jpg"
            }
          ]
        };
        if (/^tv\/\d+$/.test(p)) return mkCnDet(Number(p.split("/")[1]), { first_air_date: "2026-12-03" });
        if (p === "movie/87002") return {
          id: 87002, origin_country: ["CN"], release_date: "2026-12-03",
          genres: [{ id: 18 }], imdb_id: "tt87002", images: { backdrops: [], posters: [{ file_path: "/2.jpg", width: 1000 }] }
        };
        return { results: [] };
      }
    });
    const p18g1 = b18G.ctx.cnDramaLatest({});
    await b18G.runUntilIdle(15000);
    assert.deepEqual(Array.from(await p18g1, (x) => x.id), [87001]);
    assert.equal(imdbPostCnt, 0);
    const snapGets = dbGetCnt;
    b18G.setNow(start18G + 5000);
    const p18gMv = b18G.ctx.cnMovieLatest({});
    await b18G.runUntilIdle(15000);
    await p18gMv;
    assert.equal(dbGetCnt, snapGets);
    ret403 = false;
    b18G.setNow(start18G + 185000);
    const p18gRec = b18G.ctx.cnDramaLatest({});
    await b18G.runUntilIdle(15000);
    assert.deepEqual(Array.from(await p18gRec, (x) => x.id), [87003, 87001]);

    // 18H: both fail throws Error, valid empty returns []
    const failBoth = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1, captureErrors: true,
      onHttpGet: async () => ({ status: 500, data: {} }), onHttpPost: emptyImdbPost,
      onTmdbGet: async () => { throw new Error("down"); }
    });
    await assert.rejects(() => failBoth.ctx.cnMovieLatest({}), /豆瓣热榜与 TMDB 列表请求均失败/);
    const emptyBoth = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1, onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost, onTmdbGet: async () => ({ results: [] })
    });
    assert.deepEqual(Array.from(await emptyBoth.ctx.cnMovieLatest({})), []);

    // #8 CN 4-category 185-day wider window must re-evaluate 95d detail-rejected items even with 11 valid items & 20 invalid 185d candidates
    const wider185Box = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => {
        if (p === "discover/movie") {
          const is95 = String(prm["primary_release_date.gte"] || "") >= DAYS_120_AGO;
          if (is95) {
            const items95 = Array.from({ length: 11 }, (_, i) => ({
              id: 88171 + i, title: `近片_${i}`, origin_country: ["CN"], release_date: DAYS_10_AGO,
              popularity: 120 - i, vote_count: 50, genre_ids: [18], poster_path: `/p${i}.jpg`
            }));
            items95.push({ id: 88185, title: "百廿天补宽片", origin_country: ["CN"], release_date: DAYS_10_AGO, popularity: 100, vote_count: 50, genre_ids: [18], poster_path: "/88185.jpg" });
            return { results: items95 };
          }
          return {
            results: Array.from({ length: 20 }, (_, i) => ({
              id: 88201 + i, title: `干扰外片_${i}`, origin_country: ["US"], release_date: DAYS_120_AGO,
              popularity: 200 - i, vote_count: 100, genre_ids: [18], poster_path: `/u${i}.jpg`
            }))
          };
        }
        const mid = Number(p.split("/")[1] || 0);
        if (mid === 88185) return { id: 88185, origin_country: ["CN"], release_date: DAYS_120_AGO, genres: [{ id: 18 }], images: { backdrops: [], posters: [{ file_path: "/88185.jpg", width: 1000 }] } };
        if (mid >= 88171 && mid <= 88181) return { id: mid, origin_country: ["CN"], release_date: DAYS_10_AGO, genres: [{ id: 18 }], images: { backdrops: [], posters: [{ file_path: "/p.jpg", width: 1000 }] } };
        if (mid >= 88201 && mid <= 88220) return { id: mid, origin_country: ["US"], release_date: DAYS_120_AGO, genres: [{ id: 18 }], images: { backdrops: [], posters: [{ file_path: "/u.jpg", width: 1000 }] } };
        return { results: [] };
      }
    });
    const w185Out = await wider185Box.ctx.cnMovieLatest({});
    assert.equal(w185Out.length, 12);
    assert.ok(w185Out.some((x) => x.id === 88185), "120-day deferred item must not be truncated by 20 invalid 185d items");
  }

  // --------------------------------------------------------------------------
  // Section 5B: Cross-VM Pagination (pseen) & Precision Derivative / Season / Part Matrix
  // --------------------------------------------------------------------------
  {
    const mkCnTvDet = (id, extra = {}) => Object.assign({
      id,
      origin_country: ["CN"],
      genres: [{ id: 18 }],
      first_air_date: YEST,
      status: "Ended",
      last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
      seasons: [{ season_number: 1, episode_count: 8, air_date: YEST }],
      external_ids: {},
      images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, width: 1000 }] }
    }, extra);

    // Window 1: In-flight VM B page-2 races VM A page-1 refresh -> excludes new p1 item (71)
    const storeW1 = makeBackingStorage(false);
    let w1Stage = "init";
    let releaseW171;
    const holdW171 = new Promise((r) => { releaseW171 = r; });
    let markW171;
    const startedW171 = new Promise((r) => { markW171 = r; });
    const mkW1Box = (pause71) => createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      storage: storeW1.api,
      onHttpGet: async () => ({ status: 500, data: {} }),
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => {
        if (p === "discover/tv") {
          const pg = Number(prm.page || 1);
          if (pg === 1) {
            const id = w1Stage === "init" ? 70 : 71;
            return { results: [{ id, name: `W1_${id}`, origin_country: ["CN"], first_air_date: YEST, popularity: 100, vote_count: 30, genre_ids: [18], poster_path: `/${id}.jpg` }] };
          }
          if (pg === 2) {
            return { results: [71, 72].map((id, idx) => ({ id, name: `W1_${id}`, origin_country: ["CN"], first_air_date: YEST, popularity: 90 - idx * 10, vote_count: 30, genre_ids: [18], poster_path: `/${id}.jpg` })) };
          }
          return { results: [] };
        }
        if (p === "tv/71" && pause71) {
          markW171();
          await holdW171;
        }
        return /^tv\/\d+$/.test(p) ? mkCnTvDet(Number(p.split("/")[1])) : { results: [] };
      }
    });
    const w1A = mkW1Box(false);
    const w1B = mkW1Box(true);
    assert.deepEqual(Array.from(await w1A.ctx.cnDramaLatest({ page: 1 }), (x) => x.id), [70]);
    const w1BP2Prom = w1B.ctx.cnDramaLatest({ page: 2 });
    await startedW171;
    w1Stage = "refreshed";
    w1A.evalInSandbox("CATEGORY_CACHE.clear();");
    assert.deepEqual(Array.from(await w1A.ctx.cnDramaLatest({ page: 1 }), (x) => x.id), [71]);
    releaseW171();
    assert.deepEqual(Array.from(await w1BP2Prom, (x) => x.id), [72]);
    assert.equal(w1B.evalInSandbox("CATEGORY_CACHE.size"), 0);

    // Window 2 + R3 unchanged p1 rebuild preservation across 4 independent VMs
    const storeW2 = makeBackingStorage(false);
    let w2Stage = "init";
    const mkW2Box = () => createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      storage: storeW2.api,
      onHttpGet: async () => ({ status: 500, data: {} }),
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => {
        if (p === "discover/tv") {
          const pg = Number(prm.page || 1);
          if (pg === 1) {
            const id = w2Stage === "init" ? 70 : 71;
            return { results: [{ id, name: `W2_${id}`, origin_country: ["CN"], first_air_date: YEST, popularity: 100, vote_count: 30, genre_ids: [18], poster_path: `/${id}.jpg` }] };
          }
          if (pg === 2) return {
            results: [
              {
                id: 72, name: "W2_72", origin_country: ["CN"],
                first_air_date: YEST, popularity: 90,
                vote_count: 30, genre_ids: [18], poster_path: "/72.jpg"
              }
            ]
          };
          if (pg === 3) return { results: [72, 73].map((id, idx) => ({ id, name: `W2_${id}`, origin_country: ["CN"], first_air_date: YEST, popularity: 90 - idx * 10, vote_count: 30, genre_ids: [18], poster_path: `/${id}.jpg` })) };
          return { results: [] };
        }
        return /^tv\/\d+$/.test(p) ? mkCnTvDet(Number(p.split("/")[1])) : { results: [] };
      }
    });
    const w2A = mkW2Box(), w2B = mkW2Box(), w2C = mkW2Box();
    assert.deepEqual(Array.from(await w2A.ctx.cnDramaLatest({ page: 1 }), (x) => x.id), [70]);
    assert.deepEqual(Array.from(await w2B.ctx.cnDramaLatest({ page: 2 }), (x) => x.id), [72]);
    w2Stage = "refreshed";
    w2A.evalInSandbox("CATEGORY_CACHE.clear();");
    assert.deepEqual(Array.from(await w2A.ctx.cnDramaLatest({ page: 1 }), (x) => x.id), [71]);
    assert.deepEqual(Array.from(await w2B.ctx.cnDramaLatest({ page: 2 }), (x) => x.id), [72]);
    assert.deepEqual(Array.from(await w2C.ctx.cnDramaLatest({ page: 3 }), (x) => x.id), [73]);

    // Causal ledger race matrix across reads & set + zero IN_FLIGHT/FLIGHT_PRIO_REGISTRY leak checks
    for (const mode of ["cache", "build"]) {
      const triggers = mode === "cache" ? ["read:1", "set:p2", "read:2"] : ["read:1", "read:3", "set:p2", "read:4"];
      for (const tp of triggers) {
        const storeRace = makeBackingStorage(false);
        let stage = "init", armed = false, rCnt = 0, vmA = null;
        const mkRace = (hook) => createCatalogSandbox(IOS_JS, {
          tmdbDelayMs: 1,
          storage: hook
            ? {
                get: async (k) => {
                  const v = await storeRace.api.get(k);
                  if (armed && String(k).includes("jcc_cinema_pseen_v1:")) {
                    rCnt++;
                    if (tp === `read:${rCnt}`) {
                      armed = false;
                      await vmA.ctx.cnDramaLatest({ page: 1 });
                    }
                  }
                  return v;
                },
                set: async (k, v) => {
                  await storeRace.api.set(k, v);
                  if (armed && tp === "set:p2" && String(k).endsWith(":p2")) {
                    armed = false;
                    await vmA.ctx.cnDramaLatest({ page: 1 });
                  }
                },
                remove: storeRace.api.remove
              }
            : storeRace.api,
          onHttpGet: async () => ({ status: 500, data: {} }),
          onHttpPost: emptyImdbPost,
          onTmdbGet: async (p, prm) => {
            if (p === "discover/tv") {
              const pg = Number(prm.page || 1);
              if (pg === 1) {
                const id = stage === "init" ? 70 : 71;
                return { results: [{ id, name: `R4_${id}`, origin_country: ["CN"], first_air_date: YEST, popularity: 100, vote_count: 30, genre_ids: [18], poster_path: `/${id}.jpg` }] };
              }
              if (pg === 2) return { results: [71, 72].map((id, idx) => ({ id, name: `R4_${id}`, origin_country: ["CN"], first_air_date: YEST, popularity: 90 - idx * 10, vote_count: 30, genre_ids: [18], poster_path: `/${id}.jpg` })) };
              if (pg === 3) return { results: [71, 72, 73].map((id, idx) => ({ id, name: `R4_${id}`, origin_country: ["CN"], first_air_date: YEST, popularity: 90 - idx * 10, vote_count: 30, genre_ids: [18], poster_path: `/${id}.jpg` })) };
            }
            return /^tv\/\d+$/.test(p) ? mkCnTvDet(Number(p.split("/")[1])) : { results: [] };
          }
        });
        vmA = mkRace(false);
        const vmB = mkRace(true), vmC = mkRace(false);
        assert.deepEqual(Array.from(await vmA.ctx.cnDramaLatest({ page: 1 }), (x) => x.id), [70]);
        if (mode === "cache") assert.deepEqual(Array.from(await vmB.ctx.cnDramaLatest({ page: 2 }), (x) => x.id), [71, 72]);
        stage = "refreshed";
        vmA.evalInSandbox("CATEGORY_CACHE.clear();");
        armed = true;
        const p2R = Array.from(await vmB.ctx.cnDramaLatest({ page: 2 }), (x) => x.id);
        const isFinal = (mode === "cache" && tp === "read:2") || (mode === "build" && tp === "read:4");
        if (!isFinal) assert.deepEqual(p2R, [72]);
        else assert.deepEqual(Array.from(await vmC.ctx.cnDramaLatest({ page: 3 }), (x) => x.id), [72, 73]);
      }
    }

    // Zero IN_FLIGHT & FLIGHT_PRIO_REGISTRY leaks on Search failure race + warm detail cache hit
    const leakBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      captureErrors: true,
      onTmdbGet: async (p) => (p === "search/tv" ? (() => { throw new Error("fail"); })() : { results: [] })
    });
    leakBox.evalInSandbox(`
      const _origDel = IN_FLIGHT.delete.bind(IN_FLIGHT);
      globalThis.__racedGap = false;
      globalThis.__lateGap = null;
      IN_FLIGHT.delete = function(k) {
        if (!globalThis.__racedGap && String(k).includes("竞态清理剧")) {
          globalThis.__racedGap = true;
          globalThis.__lateGap = resolveDoubanEntryTracked(
            {
              catKey: "cnDrama", mediaType: "tv", defaultMinVotes: 3,
              minReliableVotes: 2, minUsable: 12, pageCap: 20,
              isVariety: false
            },
            { title: "竞态清理剧", year: ${JSON.stringify(CUR_YEAR)} },
            {
              localPool: [], today: ${JSON.stringify(TODAY)},
              windowDays: 95, searchPrio: 95, detailPrio: 80,
              allowSecondarySearch: false
            }
          );
        }
        return _origDel(k);
      };
    `);
    const p14Cfg = {
      catKey: "cnDrama", mediaType: "tv", defaultMinVotes: 3,
      minReliableVotes: 2, minUsable: 12, pageCap: 20,
      isVariety: false
    };
    await leakBox.ctx.resolveDoubanEntryTracked(p14Cfg, { title: "竞态清理剧", year: CUR_YEAR }, {
      localPool: [], today: TODAY, windowDays: 95,
      searchPrio: 95, detailPrio: 80, allowSecondarySearch: false
    });
    if (leakBox.evalInSandbox("globalThis.__lateGap")) await leakBox.evalInSandbox("globalThis.__lateGap");
    assert.equal(leakBox.evalInSandbox("IN_FLIGHT.size"), 0);
    assert.equal(leakBox.evalInSandbox("FLIGHT_PRIO_REGISTRY.size"), 0);

    // 18L Precision derivative, sub_title, [S02] vs [S0], numbered extras, & Part matrix on BOTH iOS & tvOS
    for (const [platName, PLAT_JS] of [["iOS", IOS_JS], ["tvOS", TVOS_JS]]) {
      // 18L-1: Precision Rexxar / Suggest / Abstract+RexxarDetail / IMDb POST+Detail / IMDb Suggest+Detail derivative isolation
      for (const variant of ["北岸微光（番外）", "北岸微光（剧场版）", "北岸微光（外传）", "北岸微光 [SP]"]) {
        for (const ch of ["rexxar", "suggest_abstract", "suggest_rexxar_merge", "imdb_post_detail", "imdb_suggest_detail"]) {
          const stL1 = makeBackingStorage(false);
          let coldL1 = false;
          const mkL1 = () => createCatalogSandbox(PLAT_JS, {
            tmdbDelayMs: 1,
            storage: stL1.api,
            onHttpGet: async (url) => {
              if (url.includes("/movie/recommend?")) return {
                status: 200, data: { items: [{ title: "__占位__", year: CUR_YEAR, rating: { value: 7.0, count: 100 } }] }
              };
              if (coldL1) return emptyDoubanGet(url);
              if (ch === "rexxar" && url.includes("search/weixin")) return {
                status: 200, data: {
                  subjects: {
                    items: [
                      {
                        target: {
                          id: "92101", type: "movie", title: variant,
                          year: CUR_YEAR, rating: { value: 8.9, count: 2000 }
                        }
                      }
                    ]
                  }
                }
              };
              if (ch === "suggest_abstract" && url.includes("subject_suggest")) return { status: 200, data: [{ id: "92103", title: "北岸微光", year: CUR_YEAR }] };
              if (ch === "suggest_abstract" && url.includes("subject_abstract")) return { status: 200, data: { subject: { id: "92103", title: variant, rate: "8.9" } } };
              if (ch === "suggest_rexxar_merge" && url.includes("subject_suggest")) return { status: 200, data: [{ id: "92104", title: "北岸微光", year: CUR_YEAR }] };
              if (ch === "suggest_rexxar_merge" && url.includes("subject_abstract")) return { status: 200, data: { subject: { id: "92104", title: "北岸微光", rate: "" } } };
              if (ch === "suggest_rexxar_merge" && url.includes("rexxar/api/v2/movie/92104")) return {
                status: 200, data: { id: "92104", title: variant, rating: { value: 8.9, count: 2000 } }
              };
              if (ch === "imdb_post_detail" && url.includes("subject_abstract") && url.includes("9210501")) return { status: 200, data: { subject: { id: "9210501", title: "北岸微光", rate: "" } } };
              if (ch === "imdb_post_detail" && url.includes("rexxar/api/v2/movie/9210501")) return {
                status: 200, data: { id: "9210501", title: variant, rating: { value: 8.9, count: 2000 } }
              };
              if (ch === "imdb_suggest_detail" && url.includes("subject_suggest") && url.includes("tt92001")) return { status: 200, data: [{ id: "9210601", title: "北岸微光", year: CUR_YEAR }] };
              if (ch === "imdb_suggest_detail" && url.includes("subject_abstract") && url.includes("9210601")) return { status: 200, data: { subject: { id: "9210601", title: "北岸微光", rate: "" } } };
              if (ch === "imdb_suggest_detail" && url.includes("rexxar/api/v2/movie/9210601")) return {
                status: 200, data: { id: "9210601", title: variant, rating: { value: 8.9, count: 2000 } }
              };
              return emptyDoubanGet(url);
            },
            onHttpPost: async () => (!coldL1 && ch === "imdb_post_detail") ? {
              status: 200, data: { id: "https://api.douban.com/v2/movie/9210501", title: "北岸微光" }
            } : emptyImdbPost(),
            onTmdbGet: async (p) => {
              if (p === "discover/movie") return {
                results: [
                  {
                    id: 92001, title: "北岸微光", origin_country: ["CN"],
                    release_date: YEST, genre_ids: [18], vote_average: 6.2,
                    vote_count: 20, poster_path: "/92001.jpg"
                  }
                ]
              };
              if (p === "movie/92001") return {
                id: 92001, origin_country: ["CN"], release_date: YEST,
                genres: [{ id: 18 }], vote_average: 6.2, imdb_id: ch.startsWith("imdb_") ? "tt92001" : "",
                images: { backdrops: [], posters: [{ file_path: "/p92001.jpg", width: 1000 }] }
              };
              return { results: [] };
            }
          });
          const bHot = mkL1();
          const rHot = await bHot.ctx.cnMovieLatest({});
          assert.ok(rHot[0].rating !== 8.9 && !rHot[0].genreTitle.includes("8.9"), `${platName}/${ch}/${variant} leaked`);
          assert.equal(bHot.ctx.lookupDoubanPool("北岸微光", "", CUR_YEAR, CUR_YEAR, "movie", null), null);
          coldL1 = true;
          const rCold = await mkL1().ctx.cnMovieLatest({});
          assert.ok(rCold[0].rating !== 8.9);
        }
      }

      // 18L-2 & 18L-8 & 18L-9 & 18L-10: Cross-field Season vs Part, [S02] vs [S0], Numbered/R9 Extras vs Spider-Man positive controls, Movie Part conflict
      const sampleBox = createCatalogSandbox(PLAT_JS, { tmdbDelayMs: 1 });
      assert.equal(sampleBox.ctx.classifyTitleSeason("迷雾之上 第二季 Part 1", 2, "迷雾之上"), "exact");
      assert.equal(sampleBox.ctx.classifyTitleSeason(["迷雾之上 第二季", "Mist Part 1"], 2, ["迷雾之上", "Above the Mist"]), "ambiguous");
      for (const s02 of ["迷雾之上 [S2]", "迷雾之上 [S02]", "迷雾之上 [Season 02]", "迷雾之上 [Part 02]"]) {
        assert.equal(sampleBox.ctx.extractExtraMarkerSig([s02]), "");
      }
      for (const [mIn, exSig] of [["迷雾之上 [S0]", "s0"], ["迷雾之上 [S00]", "s0"], ["迷雾之上 [SP1]", "sp"], ["迷雾之上 [OVA2]", "ova"], ["番外篇第1集", "fw"], ["特别篇第2集", "tb"], ["【新春ＳＰ１】", "sp"], ["【新春OVA2】", "ova"], ["SP_1", "sp"], ["迷雾之上 第二季花絮", "bts"]]) {
        assert.equal(sampleBox.ctx.extractExtraMarkerSig([mIn]), exSig);
        assert.equal(sampleBox.ctx.isNonRegularSeasonTitle(mIn), true);
      }
      for (const posSub of ["幕后玩家", "幕后之王", "花絮大赏", "特别篇剧", "Spider-Man", "[Spider-Man]", "Space", "(Space)", "Specialist", "迷雾之上 S02", "[S02]"]) {
        assert.equal(sampleBox.ctx.extractExtraMarkerSig([posSub]), "");
        assert.equal(sampleBox.ctx.isNonRegularSeasonTitle(posSub), false);
      }

      // End-to-end TV check: [S02] adopts 8.9, while sub_title "番外篇第1集" / "[SP_1]" / "[S0]" reject 8.9 and preserve TMDB S2 ep
      const expectedEp5 = platName === "tvOS" ? "S2全5集" : "S2 全5集";
      for (const tc of [
        { sub: "", detTitle: "迷雾之上 [S02]", adopt: true },
        { sub: "Spider-Man", detTitle: "迷雾之上 第二季", adopt: true },
        { sub: "番外篇第1集", detTitle: "迷雾之上 第二季", adopt: false },
        { sub: "[SP_1]", detTitle: "迷雾之上 第二季", adopt: false },
        { sub: "", detTitle: "迷雾之上 [S0]", adopt: false }
      ]) {
        const boxTc = createCatalogSandbox(PLAT_JS, {
          tmdbDelayMs: 1,
          onHttpGet: async (url) => {
            if (url.includes("subject_collection/tv_domestic/")) return {
              status: 200, data: { subject_collection_items: [{ title: "__占位__", year: CUR_YEAR }] }
            };
            if (url.includes("rexxar/api/v2/search/weixin") && tc.sub) return {
              status: 200, data: {
                subjects: {
                  items: [
                    {
                      target: {
                        id: "9220901", type: "tv", title: "迷雾之上 第二季",
                        sub_title: tc.sub, year: CUR_YEAR, rating: { value: 8.9, count: 2000 },
                        episodes_info: "全12集"
                      }
                    }
                  ]
                }
              }
            };
            if (!tc.sub && url.includes("subject_suggest")) return { status: 200, data: [{ id: "9220801", title: "迷雾之上 第二季", year: CUR_YEAR }] };
            if (!tc.sub && url.includes("subject_abstract")) return { status: 200, data: { subject: { id: "9220801", title: "迷雾之上 第二季", rate: "" } } };
            if (!tc.sub && url.includes("rexxar/api/v2/tv/9220801")) return {
              status: 200, data: {
                id: "9220801", title: tc.detTitle, rating: { value: 8.9, count: 2000 },
                episodes_info: "全12集"
              }
            };
            return emptyDoubanGet(url);
          },
          onHttpPost: emptyImdbPost,
          onTmdbGet: async (p) => {
            if (p === "discover/tv") return { results: [{ id: 92002, name: "迷雾之上", original_name: "", origin_country: ["CN"], first_air_date: `${PREV_1_YEAR}-01-01`, genre_ids: [18], vote_average: 6.2, vote_count: 20, poster_path: "/92002.jpg" }] };
            if (p === "tv/92002") return mkCnTvDet(92002, { first_air_date: `${PREV_1_YEAR}-01-01`, vote_average: 6.2, last_episode_to_air: { season_number: 2, episode_number: 5, air_date: YEST }, seasons: [{ season_number: 1, episode_count: 10, air_date: `${PREV_1_YEAR}-01-01` }, { season_number: 2, episode_count: 5, air_date: YEST }] });
            return { results: [] };
          }
        });
        const rTc = await boxTc.ctx.cnDramaLatest({});
        if (tc.adopt) assert.equal(rTc[0].rating, 8.9);
        else assert.ok(rTc[0].rating !== 8.9 && rTc[0].genreTitle.includes(expectedEp5));
      }

      // Movie bidirectional warm Part 1 <-> Part 2 match-cache isolation
      const partLocal = [
        {
          id: 92001, title: "北岸微光", original_title: "Northern Light Part 1",
          origin_country: ["CN"], release_date: YEST,
          genre_ids: [18], vote_average: 7.5, vote_count: 20,
          poster_path: "/1.jpg"
        },
        {
          id: 92002, title: "北岸微光", original_title: "Northern Light Part 2",
          origin_country: ["CN"], release_date: YEST,
          genre_ids: [18], vote_average: 7.8, vote_count: 20,
          poster_path: "/2.jpg"
        }
      ];
      const boxWarmPart = createCatalogSandbox(PLAT_JS, {
        tmdbDelayMs: 1,
        onHttpGet: async (u) => emptyDoubanGet(u),
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (p) => /^movie\/9200[12]$/.test(p) ? {
          id: Number(p.split("/")[1]), origin_country: ["CN"],
          release_date: YEST, genres: [{ id: 18 }], imdb_id: "",
          images: { backdrops: [], posters: [{ file_path: "/p.jpg", width: 1000 }] }
        } : { results: [] }
      });
      const mvCfg = {
        catKey: "cnMovie", mediaType: "movie",
        defaultMinVotes: 3, minReliableVotes: 2,
        minUsable: 12, pageCap: 20, isVariety: false,
        excludeGenres: []
      };
      const h1 = await boxWarmPart.ctx.resolveDoubanEntryTracked(mvCfg, {
        title: "北岸微光", sub_title: "Northern Light Part 1",
        subTitle: "Northern Light Part 1", year: CUR_YEAR
      }, { localPool: partLocal, today: TODAY, windowDays: 95, allowSecondarySearch: false });
      const h2 = await boxWarmPart.ctx.resolveDoubanEntryTracked(mvCfg, {
        title: "北岸微光", sub_title: "Northern Light Part 2",
        subTitle: "Northern Light Part 2", year: CUR_YEAR
      }, { localPool: partLocal, today: TODAY, windowDays: 95, allowSecondarySearch: false });
      assert.deepEqual([h1.match.raw.id, h2.match.raw.id], [92001, 92002]);
      const ptKeys = boxWarmPart.evalInSandbox("Array.from(DOUBAN_TMDB_MATCH_CACHE.keys())");
      assert.ok(ptKeys.some((k) => k.includes(":pt_1")) && ptKeys.some((k) => k.includes(":pt_2")));
    }
  }

  // --------------------------------------------------------------------------
  // Section 5C: CN 5-Platform Route A Charts, Business Error & Dedup Guards, Static/Stateless Paging
  // --------------------------------------------------------------------------
  {
    const platCatalog = [];
    const addPlat = (e) => { platCatalog.push(e); return e; };
    addPlat({ id: 150101, mt: "tv", title: "腾讯剧王", year: CUR_YEAR, pop: 20, gids: [18], db: 8.8, ended: true, ep: 24, tot: 24 });
    addPlat({
      id: 150102, mt: "tv", title: "腾讯悬疑",
      year: CUR_YEAR, pop: 400, gids: [18, 9648], db: 8.1,
      ended: false, ep: 10, tot: 20
    });
    addPlat({ id: 150105, mt: "tv", title: "腾讯国漫A", year: CUR_YEAR, pop: 120, gids: [16], db: 8.4, ended: false, ep: 12, tot: 26 });
    addPlat({ id: 150108, mt: "tv", title: "腾讯综艺A", year: CUR_YEAR, pop: 110, gids: [10764], db: 7.8, ended: false, ep: 7, tot: 12 });
    addPlat({ id: 150110, mt: "movie", title: "腾讯大片A", year: CUR_YEAR, pop: 500, gids: [28], db: 7.6 });
    addPlat({ id: 150201, mt: "tv", title: "爱奇艺剧王", year: CUR_YEAR, pop: 15, gids: [18], db: 8.9, ended: true, ep: 18, tot: 18 });
    addPlat({ id: 150202, mt: "movie", title: "爱奇艺影王", year: CUR_YEAR, pop: 600, gids: [80], db: 7.7 });
    addPlat({ id: 150301, mt: "tv", title: "雪迷宫", year: CUR_YEAR, pop: 25, gids: [80, 18], db: 8.3, ended: true, ep: 32, tot: 32 });
    addPlat({ id: 150321, mt: "movie", title: "优酷电影_1", year: CUR_YEAR, pop: 180, gids: [28], db: 7.3 });
    const ykVarWrong = {
      id: 150390, mt: "tv", title: "火星情报局",
      year: CUR_YEAR, pop: 999, gids: [18], db: 5.0,
      ended: true, ep: 1, tot: 1
    };
    const ykVarRight = addPlat({
      id: 150391, mt: "tv", title: "火星情报局",
      year: CUR_YEAR, pop: 55, gids: [10764], db: 8.1,
      ended: false, ep: 9, tot: 12
    });
    addPlat({ id: 150401, mt: "tv", title: "芒果综艺_1", year: CUR_YEAR, pop: 150, gids: [10764], db: 8.0, ended: false, ep: 8, tot: 12 });
    addPlat({ id: 150411, mt: "tv", title: "芒果剧集_1", year: CUR_YEAR, pop: 140, gids: [18], db: 7.6, ended: true, ep: 24, tot: 24 });
    addPlat({ id: 150421, mt: "movie", title: "芒果电影_1", year: CUR_YEAR, pop: 130, gids: [18], db: 7.1 });
    addPlat({ id: 150501, mt: "tv", title: "葬送的芙莉莲", year: CUR_YEAR, pop: 30, gids: [16], db: 9.5, ended: true, ep: 28, tot: 28 });
    addPlat({
      id: 150503, mt: "tv", title: "名侦探柯南",
      year: "1996", firstAirDate: "1996-01-08",
      pop: 240, gids: [16], db: 9.2, ended: false,
      ep: 1140, tot: 1200
    });
    addPlat({ id: 150511, mt: "tv", title: "凡人修仙传", year: CUR_YEAR, pop: 200, gids: [16], db: 8.6, ended: false, ep: 108, tot: 120 });
    addPlat({ id: 150512, mt: "tv", title: "时光代理人", year: CUR_YEAR, pop: 190, gids: [16], db: 8.8, ended: true, ep: 12, tot: 12 });

    const platById = new Map(platCatalog.map((e) => [e.id, e]));
    const platByTitleMt = new Map();
    for (const e of platCatalog) platByTitleMt.set(`${e.mt}:${e.title}`, [...(platByTitleMt.get(`${e.mt}:${e.title}`) || []), e]);
    const mkYoukuHtml = (moduleList) => `<html><script>window.__INITIAL_DATA__ = ${JSON.stringify({ moduleList }).replace(/\}$/, ',"extraFlag": undefined}')};</script></html>`;

    const platBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onTmdbGet: async (apiPath, p) => {
        if (apiPath === "search/tv" || apiPath === "search/movie") {
          const mt = apiPath === "search/movie" ? "movie" : "tv", q = String(p.query || "");
          if (q === "火星情报局") {
            return {
              results: [ykVarWrong, ykVarRight].map((e) => ({
                id: e.id, name: e.title, original_name: e.title, first_air_date: `${e.year}-02-01`,
                popularity: e.pop, vote_average: 7.5, vote_count: 50, genre_ids: e.gids, poster_path: `/p${e.id}.jpg`
              }))
            };
          }
          if (q === "时光代理人") {
            const real = platById.get(150512);
            return {
              results: [
                { id: 999990, name: "完全无关动画", first_air_date: `${CUR_YEAR}-01-01`, popularity: 999, genre_ids: [16], poster_path: "/bad.jpg" },
                { id: real.id, name: real.title, first_air_date: `${real.year}-01-01`, popularity: real.pop, vote_average: 8.2, vote_count: 80, genre_ids: real.gids, poster_path: `/p${real.id}.jpg` }
              ]
            };
          }
          if (q === "不存在的番剧") return { results: [{ id: 999991, name: "无关高热番", first_air_date: `${CUR_YEAR}-01-01`, popularity: 999, genre_ids: [16], poster_path: "/b.jpg" }] };
          if (q === "笔记:undefined") return {
            results: [
              {
                id: 158001, name: "笔记:undefined", first_air_date: YEST,
                popularity: 120, genre_ids: [18], poster_path: "/note.jpg"
              }
            ]
          };
          const ms = platByTitleMt.get(`${mt}:${q}`) || [];
          return {
            results: ms.map((e) => mt === "movie"
              ? { id: e.id, title: e.title, release_date: `${e.year}-02-01`, popularity: e.pop, genre_ids: e.gids, poster_path: `/p${e.id}.jpg` }
              : { id: e.id, name: e.title, first_air_date: e.firstAirDate || `${e.year}-02-01`, popularity: e.pop, genre_ids: e.gids, poster_path: `/p${e.id}.jpg` })
          };
        }
        if (/^(movie|tv)\/15\d+$/.test(apiPath)) {
          const [mt, idStr] = apiPath.split("/"), id = Number(idStr), e = platById.get(id);
          if (id === 158001) return {
            id, origin_country: ["CN"], genres: [{ id: 18 }],
            first_air_date: YEST, status: "Ended",
            last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
            seasons: [{ season_number: 1, episode_count: 8 }],
            images: { backdrops: [], posters: [{ file_path: "/note.jpg", width: 1000 }] }
          };
          if (!e) return null;
          return mt === "movie"
            ? { id, title: e.title, release_date: `${e.year}-02-01`, origin_country: ["CN"], genres: e.gids.map((g) => ({ id: g })), imdb_id: `tt${id}`, images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, width: 1000 }] } }
            : { id, name: e.title, origin_country: ["CN"], genres: e.gids.map((g) => ({ id: g })), status: e.ended ? "Ended" : "Returning Series", first_air_date: e.firstAirDate || `${e.year}-02-01`, last_episode_to_air: { season_number: 1, episode_number: e.ep, air_date: TODAY }, next_episode_to_air: e.ended ? null : { season_number: 1, episode_number: e.ep + 1, air_date: TOMORROW }, seasons: [{ season_number: 1, episode_count: e.tot }], images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, width: 1000 }] } };
        }
        if (/^tv\/15\d+\/season\/1$/.test(apiPath)) return { episodes: [{ episode_number: 8, air_date: TODAY }] };
        return { results: [] };
      },
      onHttpPost: async (u, body) => {
        if (u === TENCENT_URL) {
          const cid = JSON.parse(body).page_params.channel_id;
          const mapArr = {
            "100113": platCatalog.slice(0, 2), "100119": [platCatalog[2]],
            "100109": [platCatalog[3]], "100173": [platCatalog[4]]
          }[cid] || [];
          return { status: 200, data: { ret: 0, data: { module_list_datas: [{ module_datas: [{ item_data_lists: { item_datas: mapArr.map((e, i) => ({ item_params: { cid: `${e.id}_${i}`, title: e.title, year: e.year } })) } }] }] } } };
        }
        return emptyImdbPost();
      },
      onHttpGet: async (url, reqOpts) => {
        const qp = (reqOpts && reqOpts.params) || {};
        if (url === IQIYI_URL) {
          const pool = [platCatalog[5], platCatalog[6]];
          return {
            status: 200, data: {
              code: "A00000", data: {
                items: [
                  {
                    contents: pool.map((e) => ({ title: e.title, channelId: e.mt === "movie" ? 1 : 2, tags: [e.year] }))
                  }
                ]
              }
            }
          };
        }
        if (url === `${YOUKU_BASE}webtv`) return { status: 200, data: mkYoukuHtml([{ components: [{ title: "热播剧", itemList: [{ title: "热度榜", action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } }, { title: "VIP限时免费", action: { type: "JUMP_TO_URL", extra: { category: "电视剧" } } }, { title: "雪迷宫", action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } }, { title: "笔记:undefined", action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } }] }] }]) };
        if (url === `${YOUKU_BASE}webvariety`) return { status: 200, data: mkYoukuHtml([{ components: [{ title: "热门综艺", itemList: [{ title: "为你推荐", action: { type: "JUMP_TO_SHOW", extra: { category: "综艺" } } }, { title: "火星情报局", action: { type: "JUMP_TO_SHOW", extra: { category: "综艺" } } }] }] }]) };
        if (url === MGTV_URL) {
          const docs = String(qp.channelId || "2") === "1" ? [platCatalog[10]] : (String(qp.channelId) === "3" ? [platCatalog[12]] : [platCatalog[11]]);
          return { status: 200, data: { code: 200, data: { hitDocs: docs.map((e) => ({ title: e.title, year: e.year })) } } };
        }
        if (url === BILI_URL) {
          const st = String(qp.season_type || "1");
          const list = st === "1"
            ? [{ title: "葬送的芙莉莲（中配）", year: CUR_YEAR }, { title: "名侦探柯南", year: CUR_YEAR }, { title: "不存在的番剧", year: CUR_YEAR }]
            : (st === "4" ? [{ title: "凡人修仙传 年番", year: CUR_YEAR }, { title: "时光代理人 精编版", year: CUR_YEAR }] : []);
          return { status: 200, data: { code: 0, result: { list } } };
        }
        if (url.includes("search/weixin")) {
          const m = url.match(/[?&]q=([^&]+)/), q = m ? decodeURIComponent(m[1]) : "";
          const f = platCatalog.find((e) => e.title === q);
          if (f) return {
            status: 200, data: {
              subjects: {
                items: [
                  {
                    target: {
                      id: String(700000 + f.id % 10000), type: f.mt,
                      title: f.title, year: CUR_YEAR, rating: { value: f.db, count: 5000 }
                    }
                  }
                ]
              }
            }
          };
        }
        return emptyDoubanGet(url);
      }
    });

    const [qqAll, iqAll, ykTv, ykVar, mgVar, blAnime] = await Promise.all([
      platBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "all" }),
      platBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all" }),
      platBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "tv" }),
      platBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "variety" }),
      platBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "variety" }),
      platBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime" })
    ]);
    assert.equal(qqAll.length, 5);
    assert.deepEqual(Array.from(iqAll, (x) => x.id), ["tv.150201", "movie.150202"]);
    assert.deepEqual(Array.from(ykTv, (x) => x.id), [150301, 158001]);
    assert.ok(ykTv.some((x) => x.title === "笔记:undefined"), "Youku string-aware :undefined must preserve title literal");
    const ykSan = JSON.parse(platBox.ctx.sanitizeJsonUndefined('{"title":"a\\"x:undefined\\"b","path":"c\\\\","bad":undefined}'));
    assert.deepEqual(ykSan, { title: 'a"x:undefined"b', path: "c\\", bad: null });
    assert.deepEqual(Array.from(ykVar, (x) => x.id), [150391]);
    assert.deepEqual(Array.from(mgVar, (x) => x.id), [150401]);
    assert.deepEqual(Array.from(blAnime, (x) => x.id), [150501, 150511, 150503, 150512]);
    assert.ok(platBox.stats().maxDoubanInFlight <= 5);

    // Omitted/error business codes rejected & failed discover p1 recovers on p1 retry + disjoint 20-item slices
    let failDiscP1 = true;
    const errPlatBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpPost: async (u) => u === TENCENT_URL ? { status: 200, data: { data: { module_list_datas: [] } } } : emptyImdbPost(),
      onHttpGet: async (u) => {
        if (u === IQIYI_URL) return { status: 200, data: { data: { items: [{ contents: [{ title: "无码剧", channelId: 2 }] }] } } };
        if (u === MGTV_URL) return { status: 200, data: { code: 500, data: { hitDocs: [] } } };
        if (u === BILI_URL) return { status: 200, data: { code: -400, result: { list: [] } } };
        return emptyDoubanGet(u);
      },
      onTmdbGet: async (p, prm) => {
        if (p === "discover/tv") {
          const pg = Number(prm.page || 1);
          if (prm.with_networks === "1330" && pg === 1 && failDiscP1) { failDiscP1 = false; return null; }
          const id = Number(prm.with_networks) * 100 + pg;
          return { results: [{ id, name: `FB_${id}`, first_air_date: YEST, origin_country: ["CN"], genre_ids: [18], poster_path: "/fb.jpg" }] };
        }
        return /^tv\/\d+$/.test(p) ? {
          id: Number(p.split("/")[1]), origin_country: ["CN"],
          genres: [{ id: 18 }], first_air_date: YEST, status: "Ended",
          last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
          seasons: [{ season_number: 1, episode_count: 8 }], images: { backdrops: [], posters: [{ file_path: "/fb.jpg", width: 1000 }] }
        } : { results: [] };
      }
    });
    assert.equal((await errPlatBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "tv" }))[0].id, 200701);
    assert.equal((await errPlatBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" }))[0].id, 133002);
    assert.equal(errPlatBox.evalInSandbox("PLATFORM_CHART_CACHE.size"), 0);
    errPlatBox.evalInSandbox("CATEGORY_PAGE_SEEN.clear();");
    assert.ok((await errPlatBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 })).some((x) => x.id === 133001));

    // Concurrent cold static chart pages + disjoint 20-item slices [0..20), [20..40), [40..60)
    let coldBiliCalls = 0;
    const sliceBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpPost: emptyImdbPost,
      onHttpGet: async (u, reqOpts) => {
        if (u === BILI_URL) {
          coldBiliCalls++;
          await delay(10);
          const st = String((reqOpts && reqOpts.params && reqOpts.params.season_type) || "1");
          return { status: 200, data: { code: 0, result: { list: Array.from({ length: 25 }, (_, i) => ({ title: `${st === "1" ? "日" : "国"}_${i}`, year: CUR_YEAR })) } } };
        }
        if (u === IQIYI_URL) return { status: 200, data: { code: "A00000", data: { items: [{ contents: Array.from({ length: 60 }, (_, i) => ({ title: `爱_${i}`, channelId: 2, tags: [CUR_YEAR] })) }] } } };
        return emptyDoubanGet(u);
      },
      onTmdbGet: async (p, prm) => {
        if (p === "search/tv") {
          const q = String(prm.query || ""), id = (q.startsWith("日_") ? 157000 : 157100) + (Number(q.split("_")[1]) || 0);
          return { results: [{ id, name: q, first_air_date: YEST, popularity: 100, genre_ids: [16], poster_path: `/p${id}.jpg` }] };
        }
        return /^tv\/\d+$/.test(p) ? {
          id: Number(p.split("/")[1]), origin_country: ["CN"],
          genres: [{ id: 16 }], status: "Ended", first_air_date: YEST,
          last_episode_to_air: { season_number: 1, episode_number: 12, air_date: YEST },
          seasons: [{ season_number: 1, episode_count: 12 }],
          images: { backdrops: [], posters: [{ file_path: "/p.jpg", width: 1000 }] }
        } : { results: [] };
      }
    });
    const [cp1, cp2, cp3] = await Promise.all([1, 2, 3].map((page) => sliceBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime", page })));
    assert.equal(coldBiliCalls, 2);
    assert.equal(new Set([...cp1, ...cp2, ...cp3].map((x) => x.id)).size, 50);
    const [iqS1, iqS2, iqS3] = await Promise.all([1, 2, 3].map((page) => sliceBox.ctx.fetchLivePlatformChart("iqiyi", "tv", page, 50)));
    assert.equal(iqS1.items.length, 20);
    assert.equal(iqS2.items[0].title, "爱_20");
    assert.equal(iqS3.items[0].title, "爱_40");

    // #5 Platform charts cross-VM Page 1 refresh mid Page 2 flight prevents overlap & skips dirty Page 2 cache
    {
      const platRaceSt = makeBackingStorage(false);
      let p1Mode = "init", relP2Det, markP2Det;
      const holdP2Det = new Promise((r) => { relP2Det = r; });
      const atP2Det = new Promise((r) => { markP2Det = r; });
      const mkPlatRace = (delayDet) => createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        storage: platRaceSt.api,
        onHttpPost: emptyImdbPost,
        onHttpGet: async (u) => {
          if (u === IQIYI_URL) {
            const p1Name = p1Mode === "init" ? "榜剧_70" : "榜剧_71";
            const items = Array.from({ length: 20 }, (_, i) => ({
              title: i === 0 ? p1Name : `占位_${i}`, channelId: 2, tags: [CUR_YEAR]
            }));
            items.push({ title: "榜剧_71", channelId: 2, tags: [CUR_YEAR] }, { title: "榜剧_72", channelId: 2, tags: [CUR_YEAR] });
            return { status: 200, data: { code: "A00000", data: { items: [{ contents: items }] } } };
          }
          return emptyDoubanGet(u);
        },
        onTmdbGet: async (p, prm) => {
          if (p === "search/tv") {
            const m = String(prm.query || "").match(/^榜剧_(\d+)$/);
            const id = m ? Number(m[1]) : 0;
            return id ? { results: [{ id: 159000 + id, name: prm.query, origin_country: ["CN"], first_air_date: YEST, genre_ids: [18], poster_path: `/p${id}.jpg` }] } : { results: [] };
          }
          if (/^tv\/1590(70|71|72)$/.test(p)) {
            if (delayDet && p === "tv/159071") { markP2Det(); await holdP2Det; }
            return {
              id: Number(p.split("/")[1]), origin_country: ["CN"], genres: [{ id: 18 }],
              first_air_date: YEST, status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
              seasons: [{ season_number: 1, episode_count: 8 }], images: { backdrops: [], posters: [{ file_path: "/p.jpg", width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });
      const prVm1 = mkPlatRace(false), prVm2 = mkPlatRace(true), prVm3 = mkPlatRace(false);
      assert.deepEqual(Array.from(await prVm1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 }), (x) => x.id), [159070]);
      const prP2Prom = prVm2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 2 });
      await atP2Det;
      p1Mode = "refreshed";
      prVm1.evalInSandbox("CATEGORY_CACHE.clear(); PLATFORM_CHART_CACHE.clear();");
      assert.deepEqual(Array.from(await prVm1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 }), (x) => x.id), [159071]);
      relP2Det();
      assert.deepEqual(Array.from(await prP2Prom, (x) => x.id), [159072]);
      assert.equal(prVm2.evalInSandbox("CATEGORY_CACHE.size"), 0);
      assert.deepEqual(Array.from(await prVm3.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 2 }), (x) => x.id), [159072]);

      // Cached Page 2 [159071, 159072] in VM A must invalidate when VM B refreshes Page 1 to [159071]
      platRaceSt.rawMap.clear();
      p1Mode = "init";
      const prCacheA = mkPlatRace(false), prCacheB = mkPlatRace(false);
      assert.deepEqual(Array.from(await prCacheA.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 }), (x) => x.id), [159070]);
      assert.deepEqual(Array.from(await prCacheA.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 2 }), (x) => x.id), [159071, 159072]);
      p1Mode = "refreshed";
      assert.deepEqual(Array.from(await prCacheB.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 }), (x) => x.id), [159071]);
      assert.deepEqual(Array.from(await prCacheA.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 2 }), (x) => x.id), [159072]);
    }

    // Cross-VM stateless fallback page 1..22 (Stride-2 page 43, non-wrapping) + space/Part/第一部 isolation
    const mkH4Box = () => createCatalogSandbox(IOS_JS, {
      onHttpGet: async (u) => (u.includes("iqiyi.com") ? { status: 500, data: {} } : emptyDoubanGet(u)),
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => {
        if (p === "discover/movie") {
          const pg = Number(prm.page || 1);
          return { results: Array.from({ length: 20 }, (_, i) => ({ id: 200000 + pg * 100 + i, title: `P${pg}_${i}`, release_date: TODAY, genre_ids: [18], popularity: 100 - i, poster_path: `/m_${pg}_${i}.jpg` })) };
        }
        return /^movie\/\d+$/.test(p) ? {
          id: Number(p.split("/")[1]), origin_country: ["CN"],
          release_date: TODAY, images: { backdrops: [], posters: [{ file_path: "/m.jpg", width: 1000 }] }
        } : { results: [] };
      }
    });
    const [h1, h2, h3] = await Promise.all([mkH4Box(), mkH4Box(), mkH4Box()].map((b, i) => b.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: i + 1 })));
    assert.equal(new Set([...h1, ...h2, ...h3].map((x) => x.id)).size, 60);
    const seqBox = mkH4Box();
    let p22 = [];
    for (let pg = 1; pg <= 22; pg++) p22 = await seqBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: pg });
    assert.ok(seqBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params.page === 43));
    assert.ok(p22.every((x) => !new Set(h1.map((y) => y.id)).has(x.id)));

    // Part 1/Part 2 & 第一部/第二部 same-page dedup & warm cache isolation + spinoff & colon & space-subtitle rejection
    const partBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: async (u) => u.includes("iqiyi.com")
        ? {
          status: 200, data: {
            code: "A00000", data: {
              items: [
                {
                  contents: ["北岸微光（Part 1）", "北岸微光（Part 2）", "南山故事（第一部）", "南山故事（第二部）"].map((t) => ({ title: t, tags: [CUR_YEAR], channelId: 1 }))
                }
              ]
            }
          }
        }
        : emptyDoubanGet(u),
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p, prm) => {
        if (p === "search/movie" && String(prm.query).includes("北岸")) return {
          results: [
            {
              id: 92001, title: "北岸微光", original_title: "Northern Light Part 1",
              release_date: YEST, poster_path: "/1.jpg"
            }, {
              id: 92002, title: "北岸微光", original_title: "Northern Light Part 2",
              release_date: YEST, poster_path: "/2.jpg"
            }
          ]
        };
        if (p === "search/movie" && String(prm.query).includes("南山")) return {
          results: [
            { id: 92011, title: "南山故事 第一部", release_date: YEST, poster_path: "/11.jpg" },
            { id: 92012, title: "南山故事 第二部", release_date: YEST, poster_path: "/12.jpg" }
          ]
        };
        return /^movie\/920/.test(p) ? {
          id: Number(p.split("/")[1]), origin_country: ["CN"],
          release_date: YEST, genres: [{ id: 18 }], images: { backdrops: [], posters: [{ file_path: "/p.jpg", width: 1000 }] }
        } : { results: [] };
      }
    });
    assert.deepEqual(Array.from(await partBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie" }), (x) => x.id), [92001, 92002, 92011, 92012]);
    assert.equal(partBox.ctx.scorePlatformTmdbCandidate({ title: "JOJO的奇妙冒险 不灭钻石", year: "2016", mediaTypeHint: "tv" }, "JOJO的奇妙冒险 不灭钻石", "tv", {
      id: 1, name: "JOJO的奇妙冒险 星尘斗士", first_air_date: "2014-04-05",
      genre_ids: [16], poster_path: "/j.jpg"
    }), 0);
    assert.equal(partBox.ctx.scorePlatformTmdbCandidate({ title: "喜羊羊与灰太狼之羊村守护者", year: "2019", mediaTypeHint: "tv", isAnime: true }, "喜羊羊与灰太狼之羊村守护者", "tv", {
      id: 2, name: "喜羊羊与灰太狼", first_air_date: "2005-08-03",
      genre_ids: [16], poster_path: "/x.jpg"
    }), 0);
  }

  // --------------------------------------------------------------------------
  // Section 5D: Shared-Flight Dynamic Priority Inheritance & Queue Preemption
  // --------------------------------------------------------------------------
  {
    const crossBox = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
      tmdbDelayMs: 400,
      httpDelayMs: 50,
      onHttpPost: async () => emptyImdbPost(),
      onHttpGet: async (url) => {
        if (url === IQIYI_URL) return {
          status: 200, data: {
            code: "A00000", data: { items: [{ contents: [{ title: "星汉灿烂 月升沧海", channelId: 2, tags: ["2026"] }] }] }
          }
        };
        if (url.includes("subject_suggest")) return {
          status: 200, data: [{ id: "2595010", title: "星汉灿烂 月升沧海", year: "2026", episode: "12" }]
        };
        if (url.includes("subject_abstract")) return {
          status: 200, data: { subject: { title: "星汉灿烂 月升沧海", rate: "8.8", episodes_count: "12" } }
        };
        return emptyDoubanGet(url);
      },
      onTmdbGet: async (p, prm) => {
        if (p === "movie/77001") return {
          id: 77001, title: "抢占电影", release_date: "2026-12-01",
          images: { backdrops: [], posters: [] }
        };
        if (p === "search/tv" && prm.query === "星汉灿烂") return {
          results: [
            {
              id: 259501, name: "星汉灿烂 月升沧海", first_air_date: "2026-12-01",
              popularity: 150, genre_ids: [18], poster_path: "/p.jpg"
            }
          ]
        };
        if (p === "tv/259501") return {
          id: 259501, name: "星汉灿烂 月升沧海", origin_country: ["CN"],
          genres: [{ id: 18 }], status: "Returning Series",
          first_air_date: "2026-12-01", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2026-12-03" },
          next_episode_to_air: { season_number: 1, episode_number: 11, air_date: "2026-12-10" },
          seasons: [{ season_number: 1, episode_count: 27 }],
          external_ids: { imdb_id: "tt259501" }, images: { backdrops: [], posters: [{ file_path: "/p.jpg", width: 1000 }] }
        };
        if (p === "tv/259501/season/1") return { episodes: [{ episode_number: 10, air_date: "2026-12-03" }] };
        return { results: [] };
      }
    });
    crossBox.evalInSandbox(`
      globalThis.__crTmdb = [];
      globalThis.__crDb = [];
      const _ot = tmdbGetSafe, _od = doubanRequestRaw;
      tmdbGetSafe = function(p, prm, ms, prio, tag) { globalThis.__crTmdb.push({ p, prio, tag }); return _ot(p, prm, ms, prio, tag); };
      doubanRequestRaw = function(m, u, b, h, ms, prio, tag) {
        globalThis.__crDb.push({ m, u, prio, tag });
        return _od(m, u, b, h, ms, prio, tag);
      };
    `);
    const pAll = crossBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all" });
    const pTv = new Promise((r) => crossBox.ctx.setTimeout(() => r(crossBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" })), 80));
    const pHb = new Promise((r) => crossBox.ctx.setTimeout(() => r(crossBox.ctx.homeBanner({ category: "cnPlatformCharts", platform: "iqiyi", media_type: "tv" })), 200));
    await crossBox.runUntilIdle(30000);
    await Promise.all([pAll, pTv, pHb]);
    const crT = crossBox.evalInSandbox("globalThis.__crTmdb");
    const crD = crossBox.evalInSandbox("globalThis.__crDb");
    const searches = crT.filter((x) => x.p === "search/tv");
    assert.equal(searches[0].prio, 60);
    assert.equal(searches[1].prio, 5, "bare-series fallback must inherit Tier-0 priority 5 after homeBanner joins");
    assert.equal(crT.find((x) => x.p === "tv/259501/season/1").prio, 10);
    assert.ok(crD.some((x) => x.u.includes("subject_abstract") && x.prio === 100));

    // Semaphore queue preemption across TMDB_GATE, DOUBAN_GATE, & CN_PLATFORM_SEM
    crossBox.evalInSandbox(`
      globalThis.__ord = [];
      globalThis.__dbOrd = [];
      const _wgT = Widget.tmdb.get;
      Widget.tmdb.get = function(p, o) {
        globalThis.__ord.push(p);
        return _wgT.call(this, p, o);
      };
      const _wgG = Widget.http.get;
      Widget.http.get = function(u, o) {
        globalThis.__dbOrd.push(u);
        return _wgG.call(this, u, o);
      };
      TV_DETAIL_CACHE.clear();
      for (let i = 0; i < 14; i++) {
        TMDB_GATE(() => Widget.tmdb.get("movie/" + (99000 + i), { params: {} }), 5000, 10000, 1, "blk");
      }
    `);
    let w40, m1, m2;
    crossBox.ctx.setTimeout(() => { w40 = crossBox.ctx.tmdbGetSafe("movie/99400", {}, 5000, 40, "w40"); }, 20);
    crossBox.ctx.setTimeout(() => { m1 = crossBox.ctx.fetchMovieDetailInfo(77001, { priority: 61 }); }, 30);
    crossBox.ctx.setTimeout(() => { m2 = crossBox.ctx.fetchMovieDetailInfo(77001, { priority: 10 }); }, 60);
    await crossBox.runUntilIdle(30000);
    await Promise.all([w40, m1, m2]);
    const tOrd = crossBox.evalInSandbox("globalThis.__ord");
    assert.ok(tOrd.indexOf("movie/77001") < tOrd.indexOf("movie/99400"), "promoted mdet must preempt prio-40 task");

    // DOUBAN_GATE preemption on dbp:
    crossBox.evalInSandbox(`
      globalThis.__dbOrd = [];
      DOUBAN_ITEM_CACHE.clear();
      PERSIST_SCORE_MAP.clear();
      for (let i = 0; i < 5; i++) {
        DOUBAN_GATE(() => new Promise((r) => setTimeout(r, 400)), 5000, 10000, 10, "dbfill");
      }
    `);
    let dbWait, db1, db2;
    crossBox.ctx.setTimeout(() => {
      dbWait = crossBox.ctx.doubanRequestRaw("GET", "https://movie.douban.com/wait140", null, {}, 5000, 140, "dbw");
    }, 20);
    crossBox.ctx.setTimeout(() => {
      db1 = crossBox.ctx.fetchDoubanPrecision({
        title: "星汉灿烂 月升沧海", tmdbId: 77002, mediaType: "movie",
        firstYear: "2026", priority: 150
      });
    }, 30);
    crossBox.ctx.setTimeout(() => {
      db2 = crossBox.ctx.fetchDoubanPrecision({
        title: "星汉灿烂 月升沧海", tmdbId: 77002, mediaType: "movie",
        firstYear: "2026", priority: 100
      });
    }, 60);
    await crossBox.runUntilIdle(30000);
    await Promise.all([dbWait, db1, db2]);
    const dOrd = crossBox.evalInSandbox("globalThis.__dbOrd");
    const wxIdx = dOrd.findIndex((u) => u.includes("rexxar/api/v2/search/weixin") || u.includes("subject_suggest"));
    assert.ok(wxIdx >= 0 && wxIdx < dOrd.indexOf("https://movie.douban.com/wait140"), "promoted dbp must preempt prio-140");

    // CN_PLATFORM_SEM preemption on pf:
    crossBox.evalInSandbox(`
      globalThis.__dbOrd = [];
      PLATFORM_CHART_CACHE.clear();
      for (let i = 0; i < 3; i++) {
        CN_PLATFORM_SEM(() => new Promise((r) => setTimeout(r, 400)), 5000, 10000, 10, "pffill");
      }
    `);
    let pfWait, pf1, pf2;
    crossBox.ctx.setTimeout(() => {
      pfWait = crossBox.ctx.platformHttpGet("https://wait.platform.test/p30", {}, 5000, 30, "pfw");
    }, 20);
    crossBox.ctx.setTimeout(() => {
      pf1 = crossBox.ctx.fetchLivePlatformChart("iqiyi", "tv", 1, () => 50);
    }, 30);
    crossBox.ctx.setTimeout(() => {
      pf2 = crossBox.ctx.fetchLivePlatformChart("iqiyi", "tv", 1, () => 0);
    }, 60);
    await crossBox.runUntilIdle(30000);
    await Promise.all([pfWait, pf1, pf2]);
    const pOrd = crossBox.evalInSandbox("globalThis.__dbOrd");
    assert.ok(pOrd.indexOf(IQIYI_URL) >= 0 && pOrd.indexOf(IQIYI_URL) < pOrd.indexOf("https://wait.platform.test/p30"), "promoted pf must preempt prio-30");

    // Ordinary category mid-flight homeBanner promotion (CATEGORY_FLIGHT_STATE)
    const l1Ord = [];
    const l1Box = createCatalogSandbox(IOS_JS, {
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (p) => {
        if (p === "discover/tv") {
          l1Ord.push("drama_discover");
          return {
            results: [
              {
                id: 92001, name: "提权剧", origin_country: ["CN"],
                first_air_date: TODAY, popularity: 90,
                vote_count: 30, genre_ids: [18], poster_path: "/92001.jpg"
              }
            ]
          };
        }
        return /^tv\/92001$/.test(p) ? {
          id: 92001, name: "提权剧", origin_country: ["CN"],
          first_air_date: TODAY, status: "Returning Series",
          images: { backdrops: [], posters: [{ file_path: "/92001.jpg", width: 1000 }] }
        } : { results: [] };
      }
    });
    l1Box.ctx.__l1Push = (s) => l1Ord.push(s);
    l1Box.evalInSandbox(`
      globalThis.__rels = [];
      for (let i = 0; i < 14; i++) TMDB_GATE(() => new Promise((r) => globalThis.__rels.push(r)), 30000, 30000, 0, "fill");
      TMDB_GATE(() => { __l1Push("sentinel_prio1"); return Promise.resolve(); }, 30000, 30000, 1, "sent");
    `);
    const dProm = l1Box.ctx.cnDramaLatest({ page: 1 });
    for (let i = 0; i < 20; i++) await Promise.resolve();
    assert.equal(l1Box.evalInSandbox("CATEGORY_FLIGHT_STATE.size"), 1);
    const hbProm = l1Box.ctx.homeBanner({ category: "cnDramaLatest" });
    for (let i = 0; i < 20; i++) await Promise.resolve();
    assert.equal(l1Box.evalInSandbox("Array.from(CATEGORY_FLIGHT_STATE.values())[0].tier"), 0);
    l1Box.evalInSandbox("globalThis.__rels[0]()");
    await delay(25);
    l1Box.evalInSandbox("globalThis.__rels.slice(1).forEach((fn) => fn())");
    await Promise.all([dProm, hbProm]);
    assert.ok(l1Ord.indexOf("drama_discover") >= 0 && l1Ord.indexOf("drama_discover") < l1Ord.indexOf("sentinel_prio1"));
    assert.equal(l1Box.evalInSandbox("CATEGORY_FLIGHT_STATE.size"), 0);

    // Non-clamping readFlightPriority, cache-hit non-insertion into FLIGHT_PRIO_REGISTRY, & zero leaked map state
    const warmP = Promise.all([
      crossBox.ctx.fetchTvDetailInfo(259501, { priority: 61 }),
      crossBox.ctx.fetchMovieDetailInfo(77001, { priority: 61 }),
      crossBox.ctx.fetchLivePlatformChart("iqiyi", "tv", 1, () => 50)
    ]);
    await crossBox.runUntilIdle(30000);
    await warmP;
    const regCacheHits = crossBox.evalInSandbox(`
      (() => {
        FLIGHT_PRIO_REGISTRY.clear();
        fetchLivePlatformChart("iqiyi", "tv", 1, () => 0);
        fetchTvDetailInfo(259501, { priority: 10 });
        fetchMovieDetailInfo(77001, { priority: 10 });
        return FLIGHT_PRIO_REGISTRY.size;
      })()
    `);
    await crossBox.runUntilIdle(30000);
    assert.equal(regCacheHits, 0);
    const nonClamp = crossBox.evalInSandbox(`
      (() => {
        registerFlightCaller("u:nc", () => 60, null, null);
        const v = readFlightPriority("u:nc", 10);
        FLIGHT_PRIO_REGISTRY.delete("u:nc");
        return v;
      })()
    `);
    assert.equal(nonClamp, 60);
    assert.equal(crossBox.evalInSandbox("FLIGHT_PRIO_REGISTRY.size"), 0);
    assert.equal(crossBox.evalInSandbox("IN_FLIGHT.size"), 0);
    assert.equal(crossBox.evalInSandbox("CN_PLATFORM_FLIGHT_STATE.size"), 0);
    assert.equal(crossBox.evalInSandbox("CATEGORY_FLIGHT_STATE.size"), 0);
  }

  // --------------------------------------------------------------------------
  // Section 5: streamingReleases (v1.6.0) — Per-Event release_dates, Key Isolation,
  // Bilibili Timeline + TMDB 1605 Fallback, Param Isolation, Pagination & HTML Cards
  // --------------------------------------------------------------------------
  {
    const baseMs = Date.UTC(2026, 11, 18, 12, 0, 0); // 2026-12-18 Beijing
    const BILI_TL_URL = "https://api.bilibili.com/pgc/web/timeline";
    const mkRd = (iso, type, note = "") => ({ type, release_date: `${iso}T00:00:00.000Z`, note });

    // 5A. Unit checks: parseReleaseNotePlatform (no bare IT, multi-platform conflict) & extractCompactMovieReleaseEvents
    assert.equal(ios.ctx.parseReleaseNotePlatform("Netflix"), "NF");
    assert.equal(ios.ctx.parseReleaseNotePlatform("Apple TV+"), "IT");
    assert.equal(ios.ctx.parseReleaseNotePlatform("iTunes Digital"), "IT");
    assert.equal(ios.ctx.parseReleaseNotePlatform("Amazon Prime Video"), "AMZ");
    assert.equal(ios.ctx.parseReleaseNotePlatform("bilibili"), "B站");
    assert.equal(ios.ctx.parseReleaseNotePlatform("IT Premiere"), "");
    assert.equal(ios.ctx.parseReleaseNotePlatform("Netflix / Apple TV+"), "");
    const rdRes = ios.ctx.extractCompactMovieReleaseEvents({
      results: [
        { iso_3166_1: "FR", release_dates: [mkRd("2026-12-20", 4, "Netflix")] },
        { iso_3166_1: "US", release_dates: [mkRd("2026-12-22", 4, "Netflix"), mkRd("2026-12-20", 4, "Apple TV+"), mkRd("2026-12-20", 4, "Amazon")] },
        { iso_3166_1: "US", release_dates: [mkRd("2026-12-28", 5, "Netflix 4K Blu-ray"), mkRd("2026-12-19", 3, "Netflix")] }
      ]
    });
    assert.equal(rdRes.valid, true);
    assert.equal(rdRes.events.FR, undefined);
    assert.deepEqual(JSON.parse(JSON.stringify(rdRes.events.US.d)), [
      { date: "2026-12-20", plat: "" },
      { date: "2026-12-22", plat: "NF" }
    ]);
    assert.deepEqual(JSON.parse(JSON.stringify(rdRes.events.US.p)), [{ date: "2026-12-28", plat: "" }]);
    assert.equal(ios.ctx.extractCompactMovieReleaseEvents(null).valid, false);
    assert.equal(ios.ctx.extractCompactMovieReleaseEvents([]).valid, false);
    assert.equal(ios.ctx.extractCompactMovieReleaseEvents({ results: [] }).valid, true);
    // P1-3 + P2-4 unit assertions
    assert.equal(ios.ctx.extractCompactMovieReleaseEvents({ results: [null] }).valid, false);
    assert.equal(ios.ctx.extractCompactMovieReleaseEvents({ results: [{ iso_3166_1: "US", release_dates: null }] }).valid, false);
    assert.equal(ios.ctx.extractCompactMovieReleaseEvents({ results: [{ iso_3166_1: "US", release_dates: [null] }] }).valid, false);
    const conflictA = ios.ctx.extractCompactMovieReleaseEvents({
      results: [{ iso_3166_1: "US", release_dates: [mkRd("2026-12-20", 4, "Netflix / Apple TV+"), mkRd("2026-12-20", 4, "Netflix")] }]
    });
    assert.equal(conflictA.events.US.d[0].plat, "");
    const conflictB = ios.ctx.extractCompactMovieReleaseEvents({
      results: [{ iso_3166_1: "US", release_dates: [mkRd("2026-12-20", 4, "Apple TV+"), mkRd("2026-12-20", 4, "Netflix / Apple TV+")] }]
    });
    assert.equal(conflictB.events.US.d[0].plat, "");
    const mergeSingle = ios.ctx.extractCompactMovieReleaseEvents({
      results: [{ iso_3166_1: "US", release_dates: [mkRd("2026-12-20", 4, "Netflix"), mkRd("2026-12-20", 4, "")] }]
    });
    assert.equal(mergeSingle.events.US.d[0].plat, "NF");
    // P2-5 unit assertions
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("第1话"), true);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("第1-2话"), true);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("第1话~第2话"), true);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("全12话"), true);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("EP01"), true);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("01-02"), true);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("全0话"), false);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("共0集"), false);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("第1话-第0话"), false);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("EP1-0"), false);
    assert.equal(ios.ctx.isBilibiliFirstEpisodeIndex("01-00"), false);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海奇航（中配版）"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海奇航（中文配音版）"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海（普通话 配音版）"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海（简体中文配音版）"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海（粵語版）"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海（國語）"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海國語"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海国语"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海粵語"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海普通话"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海 中文配音"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海·普通话 配音版"), true);
    assert.equal(ios.ctx.isBilibiliDubTitle("星海（第一季）"), false);
    assert.equal(ios.ctx.isBilibiliDubTitle("中国奇谭"), false);
    assert.equal(ios.ctx.isBilibiliDubTitle("NOVA 新星"), false);
    assert.equal(ios.ctx.isBilibiliDubTitle("国语课堂"), false);
    assert.equal(ios.ctx.isBilibiliDubTitle("学中文"), false);
    const redosT0 = Date.now();
    assert.equal(ios.ctx.isBilibiliDubTitle("(".repeat(20000) + "星海"), false);
    assert.ok(Date.now() - redosT0 < 200);
    assert.equal(ios.ctx.extractExtraMarkerSig(["星海（特别篇）"]), "tb");
    assert.equal(ios.ctx.extractExtraMarkerSig(["星海（2026 [特别篇]）"]), "tb");
    assert.equal(ios.ctx.extractExtraMarkerSig(["星海（特别篇 [2026]）"]), "tb");
    assert.equal(ios.ctx.extractExtraMarkerSig(["星海（特別篇 [2026]）"]), "tb");
    assert.equal(ios.ctx.extractExtraMarkerSig(["星海（特典 [2026]）"]), "bonus");
    assert.equal(ios.ctx.extractExtraMarkerSig(["星海（特别篇（2026））"]), "tb");
    assert.equal(ios.ctx.extractExtraMarkerSig(["星海（（2026）特别篇）"]), "tb");
    assert.equal(ios.ctx.extractExtraMarkerSig(["星海（第一季 [2026]）"]), "");

    // 5B. Movie per-event binding, physical labeling, updisc:v2 isolation, and malformed release_dates recovery
    let returnMalformedRd = false;
    const keyIsoBox = createVirtualClockSandbox(IOS_JS, {
      startMs: baseMs,
      tmdbDelayMs: 1,
      onHttpGet: () => { throw new Error("streamingReleases must make 0 Douban calls"); },
      onHttpPost: emptyImdbPost,
      onTmdbGet(p, prm) {
        if (p === "discover/movie") {
          if (prm["release_date.gte"] && prm.region === "HK" && String(prm.with_release_type) === "4") {
            return {
              page: 1, total_pages: 1,
              results: [{ id: 88101, title: "港区数字片", release_date: "2026-12-21", popularity: 80, genre_ids: [18], poster_path: "/m88101.jpg" }]
            };
          }
          if (prm["release_date.gte"] && prm.region === "US" && String(prm.with_release_type) === "5") {
            return {
              page: 1, total_pages: 1,
              results: [{ id: 88102, title: "北美实体片", release_date: "2026-12-23", popularity: 75, genre_ids: [28], poster_path: "/m88102.jpg" }]
            };
          }
          if (prm["release_date.gte"] && prm.region === "US" && String(prm.with_release_type) === "4") {
            return {
              page: 1, total_pages: 1,
              results: [
                { id: 88101, title: "北美数字片A", release_date: "2026-12-24", popularity: 95, genre_ids: [878], poster_path: "/m88101u.jpg" },
                { id: 88103, title: "空结果电影", release_date: "2026-12-25", popularity: 60, genre_ids: [18], poster_path: "/m88103.jpg" },
                { id: 88104, title: "裸IT误标片", release_date: "2026-12-26", popularity: 55, genre_ids: [18], poster_path: "/m88104.jpg" }
              ]
            };
          }
          if (prm["primary_release_date.gte"]) {
            return { page: 1, total_pages: 1, results: [{ id: 88105, title: "普通院线片", release_date: "2026-12-20", popularity: 90, genre_ids: [18], poster_path: "/m88105.jpg" }] };
          }
          return { page: 1, total_pages: 1, results: [] };
        }
        if (p === "discover/tv") {
          const isNew = !!prm["first_air_date.gte"];
          if (!isNew) return { page: 1, total_pages: 1, results: [] };
          if (prm.with_networks === "2552") {
            return {
              page: 1, total_pages: 1,
              results: [{ id: 88201, name: "果台动画番剧", origin_country: ["US"], genre_ids: [16], first_air_date: "2026-12-22", popularity: 85, poster_path: "/t88201.jpg" }]
            };
          }
          return {
            page: 1, total_pages: 1,
            results: [{ id: 88202, name: "网飞新剧", origin_country: ["US"], genre_ids: [18], first_air_date: "2026-12-19", popularity: 90, poster_path: "/t88202.jpg" }]
          };
        }
        if (p === "movie/88101") {
          if (returnMalformedRd) return { id: 88101, release_date: "2026-12-24", origin_country: ["US"] };
          return {
            id: 88101, origin_country: ["US"], release_date: "2026-12-24",
            release_dates: {
              results: [
                { iso_3166_1: "US", release_dates: [mkRd("2026-12-24", 4, "Apple TV+"), mkRd("2026-12-30", 5, "Netflix")] },
                { iso_3166_1: "HK", release_dates: [mkRd("2026-12-21", 4, "Netflix")] }
              ]
            }
          };
        }
        if (p === "movie/88102") return {
          id: 88102, origin_country: ["US"], release_date: "2026-12-23",
          release_dates: { results: [{ iso_3166_1: "US", release_dates: [mkRd("2026-12-23", 5, "Netflix")] }] }
        };
        if (p === "movie/88103") return { id: 88103, origin_country: ["US"], release_date: "2026-12-25", release_dates: { results: [] } };
        if (p === "movie/88104") return {
          id: 88104, origin_country: ["US"], release_date: "2026-12-26",
          release_dates: { results: [{ iso_3166_1: "US", release_dates: [mkRd("2026-12-26", 4, "IT release")] }] }
        };
        if (p === "movie/88105") return { id: 88105, origin_country: ["US"], release_date: "2026-12-20", release_dates: { results: [] } };
        if (p === "tv/88201") return {
          id: 88201, origin_country: ["US"], genres: [{ id: 16 }], networks: [{ id: 2552, name: "Apple TV+" }],
          first_air_date: "2026-12-22", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-22" }]
        };
        if (p === "tv/88202") return {
          id: 88202, origin_country: ["US"], genres: [{ id: 18 }], networks: [{ id: 213, name: "Netflix" }],
          first_air_date: "2026-12-19", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-19" }]
        };
        return { results: [] };
      }
    });
    const hkP = keyIsoBox.ctx.streamingReleases({ media_type: "movie", region: "HK", recent_days: "0" });
    const usP = keyIsoBox.ctx.streamingReleases({ media_type: "movie", region: "US", recent_days: "0" });
    const physP = keyIsoBox.ctx.streamingReleases({ media_type: "physical", region: "US", recent_days: "0" });
    const itTvP = keyIsoBox.ctx.streamingReleases({ media_type: "tv", platform: "it", recent_days: "0" });
    const upMovP = keyIsoBox.ctx.upcomingReleases({ media_type: "movie", days_ahead: "30", recent_days: "0" });
    const upTvP = keyIsoBox.ctx.upcomingOverseasDrama({ days_ahead: "30", recent_days: "0" });
    await keyIsoBox.runUntilIdle(15000);
    const [hkR, usR, physR, itTvR, upMovR, upTvR] = await Promise.all([hkP, usP, physP, itTvP, upMovP, upTvP]);
    assert.equal(hkR.length, 1);
    assert.ok(hkR[0].genreTitle.includes("NF") && hkR[0].genreTitle.includes("12.21上线"));
    assert.equal(usR.length, 2);
    assert.ok(usR[0].genreTitle.includes("IT") && usR[0].genreTitle.includes("12.24上线"));
    assert.ok(usR[1].genreTitle.includes("数字版") && !usR[1].genreTitle.includes("IT") && usR[1].genreTitle.includes("12.26上线"));
    assert.equal(physR.length, 1);
    assert.ok(physR[0].genreTitle.includes("实体版") && physR[0].genreTitle.includes("12.23发行") && !physR[0].genreTitle.includes("NF"));
    assert.equal(itTvR.length, 1);
    assert.ok(itTvR[0].id === 88201 && itTvR[0].genreTitle.includes("IT") && itTvR[0].genreTitle.includes("12.22开播"));
    assert.equal(upMovR.length, 1);
    assert.equal(upMovR[0].genreTitle, "12.20上映 · 剧情"); // theatrical movie card stays clean
    assert.ok(upTvR.length === 1 && upTvR[0].genreTitle.includes("NF") && upTvR[0].genreTitle.includes("明日开播"));

    // Malformed release_dates from an earlier non-streaming movie detail cache must be upgraded or fail-fast cleanly
    returnMalformedRd = true;
    const malBox = createVirtualClockSandbox(IOS_JS, {
      startMs: baseMs,
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(p) {
        if (p === "discover/movie") return {
          page: 1, total_pages: 1,
          results: [{ id: 88101, title: "坏数据电影", release_date: "2026-12-24", popularity: 95, poster_path: "/m.jpg" }]
        };
        if (p === "movie/88101") return returnMalformedRd
          ? { id: 88101, release_date: "2026-12-24", origin_country: ["US"] }
          : { id: 88101, release_date: "2026-12-24", origin_country: ["US"], release_dates: { results: [{ iso_3166_1: "US", release_dates: [mkRd("2026-12-24", 4, "Netflix")] }] } };
        return { results: [] };
      }
    });
    const warmNormalP = malBox.ctx.fetchMovieDetailInfo(88101);
    await malBox.runUntilIdle(5000);
    assert.equal((await warmNormalP).releaseDatesValid, false);
    const malFailP = malBox.ctx.streamingReleases({ media_type: "movie", region: "US", recent_days: "0" });
    await malBox.runUntilIdle(5000);
    await assert.rejects(() => malFailP);
    returnMalformedRd = false;
    const malRecoverP = malBox.ctx.streamingReleases({ media_type: "movie", region: "US", recent_days: "0" });
    await malBox.runUntilIdle(5000);
    const malRec = await malRecoverP;
    assert.ok(malRec.length === 1 && malRec[0].genreTitle.includes("NF"));

    // 5C. Bilibili pgc/web/timeline direct integration + hard cap 6 + TMDB 1605 fallback & short TTL recovery
    const tsBili = (iso) => Math.floor((Date.parse(`${iso}T16:00:00Z`) - 8 * 3600 * 1000) / 1000);
    let biliFailMode = false;
    let biliCalls = 0;
    let tmdbBiliSearchCalls = 0;
    const mkBiliBox = () => createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 11, 30, 12, 0, 0), // 2026-12-30 (tests year boundary -> 2027-01-01)
      tmdbDelayMs: 1,
      httpDelayMs: 1,
      onHttpPost: emptyImdbPost,
      onHttpGet(url, opts) {
        if (!url.startsWith(BILI_TL_URL)) throw new Error("unexpected non-bilibili http get: " + url);
        biliCalls++;
        if (biliFailMode) return { status: 412, data: { code: -412 } };
        const t = opts && opts.params && String(opts.params.types);
        if (t === "1") {
          return {
            status: 200,
            data: {
              code: 0,
              result: [{
                date: "01-01",
                episodes: [
                  { title: "跨年新番A", pub_index: "第1话", pub_ts: tsBili("2027-01-01"), delay: 0 },
                  { title: "跨年新番A（中配）", pub_index: "第1话", pub_ts: tsBili("2027-01-01"), delay: 0 },
                  { title: "延迟新番", pub_index: "第1话", pub_ts: tsBili("2027-01-02"), delay: 1 },
                  { title: "老番第5话", pub_index: "第5话", pub_ts: tsBili("2027-01-01"), delay: 0 },
                  { title: "新番预告PV", pub_index: "第1话", pub_ts: tsBili("2027-01-02"), delay: 0 },
                  { title: "跨年新番（特别篇）", pub_index: "第1话", pub_ts: tsBili("2027-01-02"), delay: 0 },
                  { title: "多集完结番", pub_index: "全12话", pub_ts: tsBili("2027-01-03"), delay: 0 },
                  { title: "新番B", pub_index: "EP1", pub_ts: tsBili("2027-01-04"), delay: 0 },
                  { title: "新番C", pub_index: "第1话", pub_ts: tsBili("2027-01-05"), delay: 0 },
                  { title: "新番D", pub_index: "第1话", pub_ts: tsBili("2027-01-06"), delay: 0 },
                  { title: "新番E", pub_index: "第1话", pub_ts: tsBili("2027-01-07"), delay: 0 }
                ]
              }]
            }
          };
        }
        return {
          status: 200,
          data: {
            code: 0,
            result: [{
              date: "01-02",
              episodes: [
                { title: "重播老国创", pub_index: "第1话", pub_ts: tsBili("2027-01-02"), delay: 0 },
                { title: "国创超额7号", pub_index: "第1话", pub_ts: tsBili("2027-01-12"), delay: 0 }
              ]
            }]
          }
        };
      },
      onTmdbGet(p, prm) {
        if (p === "discover/tv") {
          return {
            page: 1, total_pages: 1,
            results: prm["first_air_date.gte"]
              ? [
                { id: 89101, name: "跨年新番A", genre_ids: [16], origin_country: ["JP"], first_air_date: "2027-01-05", popularity: 70, poster_path: "/b1.jpg" },
                { id: 89199, name: "TMDB原生B站剧", genre_ids: [16], origin_country: ["CN"], first_air_date: "2027-01-08", popularity: 90, poster_path: "/b99.jpg" }
              ]
              : []
          };
        }
        if (p === "search/tv") {
          tmdbBiliSearchCalls++;
          const q = prm.query;
          const mapQ = {
            "跨年新番A": { id: 89101, name: "跨年新番A", genre_ids: [16], first_air_date: "2027-01-01", poster_path: "/b1.jpg", popularity: 70 },
            "多集完结番": { id: 89102, name: "多集完结番", genre_ids: [16], first_air_date: "2027-01-03", poster_path: "/b2.jpg", popularity: 65 },
            "新番B": { id: 89103, name: "新番B", genre_ids: [16], first_air_date: "2027-01-04", poster_path: "/b3.jpg", popularity: 60 },
            "新番C": { id: 89104, name: "新番C", genre_ids: [16], first_air_date: "2027-01-05", poster_path: "/b4.jpg", popularity: 55 },
            "新番D": { id: 89105, name: "新番D", genre_ids: [16], first_air_date: "2027-01-06", poster_path: "/b5.jpg", popularity: 50 },
            "重播老国创": { id: 89106, name: "重播老国创", genre_ids: [16], first_air_date: "2020-01-01", poster_path: "/b6.jpg", popularity: 80 },
            "新番E": { id: 89107, name: "新番E", genre_ids: [16], first_air_date: "2027-01-07", poster_path: "/b7.jpg", popularity: 45 },
            "国创超额7号": { id: 89108, name: "国创超额7号", genre_ids: [16], first_air_date: "2027-01-12", poster_path: "/b8.jpg", popularity: 40 }
          };
          return { results: mapQ[q] ? [mapQ[q]] : [] };
        }
        if (/^tv\/\d+$/.test(p)) {
          const id = Number(p.split("/")[1]);
          if (id === 89106) return {
            id, origin_country: ["CN"], genres: [{ id: 16 }], status: "Ended",
            first_air_date: "2020-01-01", last_episode_to_air: { season_number: 1, episode_number: 12, air_date: "2020-03-20" },
            seasons: [{ season_number: 1, episode_count: 12, air_date: "2020-01-01" }]
          };
          if (id === 89199) return {
            id, origin_country: ["CN"], genres: [{ id: 16 }], networks: [{ id: 1605 }], status: "Planned",
            first_air_date: "2027-01-08", seasons: [{ season_number: 1, episode_count: 12, air_date: "2027-01-08" }]
          };
          return {
            id, origin_country: ["JP"], genres: [{ id: 16 }], networks: [], // does not require 1605 on Bili direct timeline match
            status: "Planned", first_air_date: "2027-01-01", seasons: [{ season_number: 1, episode_count: 12, air_date: "2027-01-01" }]
          };
        }
        return { results: [] };
      }
    });
    const biliBox = mkBiliBox();
    // Non-bilibili calls must invoke 0 Bilibili HTTP requests
    const nonBiliP = biliBox.ctx.streamingReleases({ media_type: "tv", platform: "nf", recent_days: "0" });
    await biliBox.runUntilIdle(5000);
    await nonBiliP;
    assert.equal(biliCalls, 0);

    // Bilibili TV mode merges timeline (strictly <= 6 search/tv calls) + TMDB 1605, Bilibili date wins on deduped ID
    const biliP = biliBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "0" });
    await biliBox.runUntilIdle(5000);
    const biliOut = await biliP;
    assert.equal(biliCalls, 2); // types=1 & types=4
    assert.equal(tmdbBiliSearchCalls, 6); // strictly capped at 6 despite 7+ valid candidates
    const dupA = biliOut.filter((x) => x.id === 89101);
    assert.equal(dupA.length, 1);
    assert.equal(dupA[0].releaseDate, "2027-01-01"); // Bilibili timeline date overrides discover 01-05
    assert.ok(!biliOut.some((x) => x.id === 89106)); // back-catalog ended rerun rejected
    assert.ok(biliOut.some((x) => x.id === 89199)); // TMDB 1605 item retained

    // Bilibili 412 falls back to TMDB 1605 with 3-min short TTL, then recovers after 181s
    biliFailMode = true;
    const degBox = mkBiliBox();
    const degP = degBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "0" });
    await degBox.runUntilIdle(5000);
    const degOut = await degP;
    assert.ok(degOut.length >= 1 && degOut.some((x) => x.id === 89199));
    biliFailMode = false;
    degBox.setNow(degBox.getNow() + 181000);
    const recP = degBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "0" });
    await degBox.runUntilIdle(5000);
    const recOut = await recP;
    assert.ok(recOut.some((x) => x.id === 89102));

    // 5D. Param sanitization, homeBanner prefixed params & forced recent_days="0", stateless 4-page & reverse-order 4-VM pagination
    const normTmdbHandler = (p, prm) => {
      if (p === "discover/movie") {
        const isRecent = prm["release_date.lte"] <= "2026-12-18";
        const count = isRecent ? 18 : 22;
        return {
          page: 1, total_pages: 1,
          results: Array.from({ length: count }, (_, i) => ({
            id: (isRecent ? 93000 : 92000) + i,
            title: `${isRecent ? "近上" : "将上"}片${i}`,
            release_date: isRecent ? shiftIsoDate("2026-12-18", -i) : shiftIsoDate("2026-12-19", i),
            popularity: 100 - i, poster_path: `/st${i}.jpg`
          }))
        };
      }
      if (p === "discover/tv") {
        const isRecent = (prm["first_air_date.lte"] || prm["air_date.lte"]) <= "2026-12-18";
        if (prm["air_date.gte"]) return { page: 1, total_pages: 1, results: [] };
        const count = isRecent ? 10 : 22;
        return {
          page: 1, total_pages: 1,
          results: Array.from({ length: count }, (_, i) => ({
            id: (isRecent ? 95000 : 94000) + i,
            name: `${isRecent ? "近播" : "将播"}剧${i}`,
            origin_country: ["US"],
            first_air_date: isRecent ? shiftIsoDate("2026-12-18", -i) : shiftIsoDate("2026-12-19", i),
            popularity: 100 - i, poster_path: `/stv${i}.jpg`
          }))
        };
      }
      if (p.startsWith("movie/")) {
        const id = Number(p.split("/")[1]);
        const isRec = id >= 93000;
        const d = isRec ? shiftIsoDate("2026-12-18", -(id - 93000)) : shiftIsoDate("2026-12-19", id - 92000);
        return { id, origin_country: ["US"], release_date: d, release_dates: { results: [{ iso_3166_1: "US", release_dates: [mkRd(d, 4, "Netflix")] }] } };
      }
      if (p.startsWith("tv/")) {
        const id = Number(p.split("/")[1]);
        const isRec = id >= 95000;
        const d = isRec ? shiftIsoDate("2026-12-18", -(id - 95000)) : shiftIsoDate("2026-12-19", id - 94000);
        return {
          id, origin_country: ["US"], networks: [{ id: 213 }], status: isRec ? "Ended" : "Planned",
          first_air_date: d, last_episode_to_air: isRec ? { season_number: 1, episode_number: 8, air_date: d } : null,
          seasons: [{ season_number: 1, episode_count: 8, air_date: d }]
        };
      }
      return { results: [] };
    };
    const normBox = createVirtualClockSandbox(IOS_JS, {
      startMs: baseMs, tmdbDelayMs: 1, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost,
      onTmdbGet: normTmdbHandler
    });
    // homeBanner forces recent_days="0" and honors streaming_* params cleanly
    const hbStP = normBox.ctx.homeBanner({
      category: "streamingReleases", streaming_media_type: "movie", streaming_region: "HK",
      streaming_days_ahead: "60", recent_days: "30", media_type: "tv", platform: "bilibili"
    });
    await normBox.runUntilIdle(10000);
    await hbStP;
    assert.ok(normBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params.region === "HK"));
    assert.ok(!normBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params["release_date.lte"] <= "2026-12-18"));
    // Hidden platform param on movie mode is ignored cleanly (shares single pool, no 404/network error)
    const movIgnP = normBox.ctx.streamingReleases({ media_type: "movie", region: "US", platform: "bilibili", recent_days: "0" });
    await normBox.runUntilIdle(10000);
    assert.equal((await movIgnP).length, 16);

    // Mixed 4-page stateless pagination (40 future + 16 recent = 56) & independent 4-VM reverse-order check
    const m3Box = normBox;
    const p1 = m3Box.ctx.streamingReleases({ media_type: "all", days_ahead: "30", recent_days: "15", page: 1 });
    const p2 = m3Box.ctx.streamingReleases({ media_type: "all", days_ahead: "30", recent_days: "15", page: 2 });
    const p3 = m3Box.ctx.streamingReleases({ media_type: "all", days_ahead: "30", recent_days: "15", page: 3 });
    const p4 = m3Box.ctx.streamingReleases({ media_type: "all", days_ahead: "30", recent_days: "15", page: 4 });
    const p5 = m3Box.ctx.streamingReleases({ media_type: "all", days_ahead: "30", recent_days: "15", page: 5 });
    await m3Box.runUntilIdle(10000);
    const [m1, m2, m3, m4, m5] = await Promise.all([p1, p2, p3, p4, p5]);
    const allMixIds = m1.concat(m2, m3, m4).map((x) => x.id);
    assert.equal(m1.length, 16);
    assert.equal(m2.length, 16);
    assert.equal(m3.length, 16);
    assert.equal(m4.length, 8);
    assert.equal(allMixIds.length, 56);
    assert.equal(new Set(allMixIds).size, 56);
    assert.deepEqual(Array.from(m5), []);

    const revPages = [];
    for (const revPg of [4, 3, 2, 1]) {
      const vmBox = createVirtualClockSandbox(IOS_JS, {
        startMs: baseMs, tmdbDelayMs: 1, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost,
        onTmdbGet: normTmdbHandler
      });
      const rp = vmBox.ctx.streamingReleases({ media_type: "all", days_ahead: "30", recent_days: "15", page: revPg });
      await vmBox.runUntilIdle(10000);
      revPages[revPg - 1] = await rp;
    }
    assert.deepEqual(revPages.map((pg) => pg.map((x) => x.id)), [m1, m2, m3, m4].map((pg) => pg.map((x) => x.id)));

    // 5F. R1 Regression Suite: P1-1 (<=6 search/tv across both windows + singleQuery no 2nd search & no neg-cache poison),
    // P1-2 (cross-window Bili real premiere date overrides future TMDB date), P1-3 (malformed block recovery), P2-6 (412 cooldown across empty/non-empty repeated calls)
    {
      const r1NowMs = Date.UTC(2026, 11, 30, 12, 0, 0); // 2026-12-30 Beijing
      const mkTs = (iso) => Math.floor((Date.parse(`${iso}T16:00:00Z`) - 8 * 3600 * 1000) / 1000);
      let r1SearchCount = 0;
      const r1CapBox = createVirtualClockSandbox(IOS_JS, {
        startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
        onHttpGet(u, opts) {
          if (!u.startsWith(BILI_TL_URL)) throw new Error("unexpected http get: " + u);
          if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
          return {
            status: 200,
            data: {
              code: 0,
              result: [{
                date: "12-30",
                episodes: [
                  { title: "跨窗实播番", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                  { title: "近期番A", pub_index: "第1话", pub_ts: mkTs("2026-12-28"), delay: 0 },
                  { title: "近期番B", pub_index: "第1话", pub_ts: mkTs("2026-12-27"), delay: 0 },
                  { title: "近期番C", pub_index: "第1话", pub_ts: mkTs("2026-12-26"), delay: 0 },
                  { title: "近期番D", pub_index: "第1话", pub_ts: mkTs("2026-12-25"), delay: 0 },
                  { title: "近期番E", pub_index: "第1话", pub_ts: mkTs("2026-12-24"), delay: 0 },
                  { title: "星海奇航（中配版）", pub_index: "第1话", pub_ts: mkTs("2026-12-31"), delay: 0 },
                  { title: "零集番", pub_index: "全0话", pub_ts: mkTs("2026-12-31"), delay: 0 },
                  { title: "零区间番", pub_index: "第1话-第0话", pub_ts: mkTs("2026-12-31"), delay: 0 },
                  { title: "未来番A", pub_index: "第1话", pub_ts: mkTs("2026-12-31"), delay: 0 },
                  { title: "未来番B", pub_index: "第1话", pub_ts: mkTs("2027-01-01"), delay: 0 },
                  { title: "未来番C", pub_index: "第1话", pub_ts: mkTs("2027-01-02"), delay: 0 },
                  { title: "未来番D", pub_index: "第1话", pub_ts: mkTs("2027-01-03"), delay: 0 },
                  { title: "未来番E", pub_index: "第1话", pub_ts: mkTs("2027-01-04"), delay: 0 },
                  { title: "未来番F", pub_index: "第1话", pub_ts: mkTs("2027-01-05"), delay: 0 }
                ]
              }]
            }
          };
        },
        onTmdbGet(p, prm) {
          if (p === "discover/tv") {
            return prm["first_air_date.gte"] && prm["first_air_date.gte"] >= "2026-12-31"
              ? { page: 1, total_pages: 1, results: [{ id: 97001, name: "跨窗实播番", genre_ids: [16], first_air_date: "2027-01-01", popularity: 95, poster_path: "/x97001.jpg" }] }
              : { page: 1, total_pages: 1, results: [] };
          }
          if (p === "search/tv") {
            r1SearchCount++;
            const ids = { "跨窗实播番": 97001, "近期番A": 97002, "近期番B": 97003, "未来番A": 97004, "未来番B": 97005, "未来番C": 97006 };
            const hitId = ids[prm.query];
            return { results: hitId ? [{ id: hitId, name: prm.query, genre_ids: [16], first_air_date: "2026-12-28", poster_path: `/x${hitId}.jpg`, popularity: 80 }] : [] };
          }
          if (/^tv\/\d+$/.test(p)) {
            const id = Number(p.split("/")[1]);
            const d = id === 97001 ? "2026-12-29" : "2026-12-31";
            return {
              id, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }],
              status: id <= 97003 ? "Returning Series" : "Planned", first_air_date: d,
              seasons: [{ season_number: 1, episode_count: 12, air_date: d }]
            };
          }
          return { results: [] };
        }
      });
      const r1CapP = r1CapBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
      await r1CapBox.runUntilIdle(10000);
      const r1CapOut = await r1CapP;
      assert.ok(r1SearchCount <= 6, `expected <=6 total search/tv calls across future+recent, got ${r1SearchCount}`);
      const crossShowHits = r1CapOut.filter((x) => x.id === 97001);
      assert.equal(crossShowHits.length, 1);
      assert.equal(crossShowHits[0].releaseDate, "2026-12-29");
      assert.ok(crossShowHits[0].genreTitle.includes("12.29已开播"));

      // Under recent_days="0", discover 2027-01-01 must STILL be suppressed by Bili real premiere 2026-12-29 via local title match
      const r1FutOnlyP = r1CapBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "0" });
      await r1CapBox.runUntilIdle(10000);
      const r1FutOnlyOut = await r1FutOnlyP;
      assert.ok(!r1FutOnlyOut.some((x) => x.id === 97001));

      // P1-1b: 6 subtitle titles with recent_days="0" -> strictly 6 search/tv calls (no 2nd prefix query) and no neg-cache poisoning
      let subSearchCount = 0;
      const subTitles = ["星云传说：第一章", "星云传说：第二章", "星云传说：第三章", "星云传说：第四章", "星云传说：第五章", "星云传说：第六章"];
      const subBox = createVirtualClockSandbox(IOS_JS, {
        startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
        onHttpGet(u, opts) {
          if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
          return {
            status: 200,
            data: { code: 0, result: [{ date: "12-31", episodes: subTitles.map((t, i) => ({ title: t, pub_index: "第1话", pub_ts: mkTs(`2027-01-0${i + 1}`), delay: 0 })) }] }
          };
        },
        onTmdbGet(p, prm) {
          if (p === "discover/tv") return { page: 1, total_pages: 1, results: [] };
          if (p === "search/tv") {
            subSearchCount++;
            return prm.query === "星云传说"
              ? { results: [{ id: 97100, name: "星云传说", genre_ids: [16], first_air_date: "2027-01-01", poster_path: "/x97100.jpg" }] }
              : { results: [] };
          }
          return { results: [] };
        }
      });
      const subP = subBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "0" });
      await subBox.runUntilIdle(10000);
      await subP;
      assert.equal(subSearchCount, 6);
      const chartMatchP = subBox.ctx.resolvePlatformEntryTracked({ title: "星云传说：第一章", year: "2027", mediaTypeHint: "tv", isAnime: true, isVariety: false }, 50);
      await subBox.runUntilIdle(5000);
      const chartMatch = await chartMatchP;
      assert.equal(chartMatch.match.raw.id, 97100);

      // P1-3: Nested + inner malformed release_dates ({results:[null]}, release_dates:null, [null], {}, bad date, string type) pre-warmed fail fast and recover cleanly
      let badIdx = 0;
      for (const badPayload of [
        { results: [null] },
        { results: [{ iso_3166_1: "US", release_dates: null }] },
        { results: [{ iso_3166_1: "US", release_dates: [null] }] },
        { results: [{ iso_3166_1: "US", release_dates: [{}] }] },
        { results: [{ iso_3166_1: "US", release_dates: [{ type: 4, release_date: null }] }] },
        { results: [{ iso_3166_1: "US", release_dates: [{ type: 4, release_date: "2027-02-30" }] }] },
        { results: [{ iso_3166_1: "US", release_dates: [{ type: "4", release_date: "2027-01-01" }] }] }
      ]) {
        const curId = 97200 + (++badIdx);
        let badNestedNow = true;
        const malRecBox = createVirtualClockSandbox(IOS_JS, {
          startMs: baseMs, tmdbDelayMs: 1, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost,
          onTmdbGet(p) {
            if (p === "discover/movie") return {
              page: 1, total_pages: 1,
              results: [{ id: curId, title: "坏区块恢复", release_date: "2026-12-24", popularity: 90, poster_path: "/m.jpg" }]
            };
            if (p === `movie/${curId}`) return badNestedNow
              ? { id: curId, release_date: "2026-12-24", origin_country: ["US"], release_dates: badPayload }
              : { id: curId, release_date: "2026-12-24", origin_country: ["US"], release_dates: { results: [{ iso_3166_1: "US", release_dates: [mkRd("2026-12-24", 4, "Netflix")] }] } };
            return { results: [] };
          }
        });
        const preBadP = malRecBox.ctx.fetchMovieDetailInfo(curId);
        await malRecBox.runUntilIdle(5000);
        assert.equal((await preBadP).releaseDatesValid, false);
        const failBadP = malRecBox.ctx.streamingReleases({ media_type: "movie", region: "US", recent_days: "0" });
        await malRecBox.runUntilIdle(5000);
        await assert.rejects(() => failBadP);
        badNestedNow = false;
        const recGoodP = malRecBox.ctx.streamingReleases({ media_type: "movie", region: "US", recent_days: "0" });
        await malRecBox.runUntilIdle(5000);
        const recGood = await recGoodP;
        assert.ok(recGood.length === 1 && recGood[0].id === curId && recGood[0].genreTitle.includes("NF"));
      }

      // P2-6: Persistent 412 with both future & recent empty pools only hits Bili twice (types=1,4), repeats 0 hits within 180s, then recovers at 181s
      let p26Calls = 0, p26Fail = true;
      const p26Box = createVirtualClockSandbox(IOS_JS, {
        startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
        onHttpGet(u, opts) {
          p26Calls++;
          if (p26Fail) return { status: 412, data: { code: -412 } };
          if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
          return { status: 200, data: { code: 0, result: [{ date: "01-01", episodes: [{ title: "恢复新番", pub_index: "第1话", pub_ts: mkTs("2027-01-01"), delay: 0 }] }] } };
        },
        onTmdbGet(p) {
          if (p === "discover/tv") return { page: 1, total_pages: 1, results: [] };
          if (p === "search/tv") return { results: [{ id: 97301, name: "恢复新番", genre_ids: [16], first_air_date: "2027-01-01", poster_path: "/r.jpg" }] };
          if (p === "tv/97301") return { id: 97301, origin_country: ["JP"], genres: [{ id: 16 }], status: "Planned", first_air_date: "2027-01-01", seasons: [{ season_number: 1, episode_count: 12, air_date: "2027-01-01" }] };
          return { results: [] };
        }
      });
      const c1 = p26Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
      await p26Box.runUntilIdle(5000);
      assert.deepEqual(Array.from(await c1), []);
      assert.equal(p26Calls, 2);
      const c2 = p26Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
      await p26Box.runUntilIdle(5000);
      assert.deepEqual(Array.from(await c2), []);
      assert.equal(p26Calls, 2);
      p26Fail = false;
      p26Box.setNow(p26Box.getNow() + 181000);
      const c3 = p26Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
      await p26Box.runUntilIdle(5000);
      assert.ok((await c3).some((x) => x.id === 97301));

      // R2 Regression Suite: P1-1 (singleQuery no shared neg-cache even without mainPrefix),
      // P1-2 (exceed-quota bidirectional re-homing), P2-5 (普通话配音版/粤语/国语/delay:"1"),
      // P2-6 (degraded pool inherits remaining timeline TTL across days_ahead switches), R2-8 (NOVA/ROAD allowed, PV1/OVA rejected)
      {
        // R2-P1-1: singleQuery miss without colon must NOT write negative cache blocking colon-bearing chart title
        const sqNegBox = createVirtualClockSandbox(IOS_JS, {
          startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
          onHttpGet(u, opts) {
            if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
            return { status: 200, data: { code: 0, result: [{ date: "01-01", episodes: [{ title: "星云传说终章", pub_index: "第1话", pub_ts: mkTs("2027-01-01"), delay: 0 }] }] } };
          },
          onTmdbGet(p, prm) {
            if (p === "discover/tv") return { page: 1, total_pages: 1, results: [] };
            if (p === "search/tv") {
              return prm.query === "星云传说"
                ? { results: [{ id: 97001, name: "星云传说", genre_ids: [16], first_air_date: "2026-01-01", poster_path: "/x97001.jpg" }] }
                : { results: [] };
            }
            return { results: [] };
          }
        });
        const sqP = sqNegBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "0" });
        await sqNegBox.runUntilIdle(5000);
        await sqP;
        const chartP = sqNegBox.ctx.resolvePlatformEntryTracked({ title: "星云传说：终章", year: "2027", mediaTypeHint: "tv", isAnime: true, isVariety: false }, 50);
        await sqNegBox.runUntilIdle(5000);
        assert.equal((await chartP).match.raw.id, 97001);

        // R2-P1-2 + R2-P2-5 + R2-8: exceed-quota bidirectional re-homing + NOVA/ROAD pass + PV1/OVA/dubs/delay:"1" rejected
        const rehomeBox = createVirtualClockSandbox(IOS_JS, {
          startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
          onHttpGet(u, opts) {
            if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
            return {
              status: 200,
              data: {
                code: 0,
                result: [{
                  date: "12-30",
                  episodes: [
                    { title: "当日番1", pub_index: "第1话", pub_ts: mkTs("2026-12-30"), delay: 0 },
                    { title: "当日番2", pub_index: "第1话", pub_ts: mkTs("2026-12-30"), delay: 0 },
                    { title: "当日番3", pub_index: "第1话", pub_ts: mkTs("2026-12-30"), delay: 0 },
                    { title: "NOVA 新星", pub_index: "第1话", pub_ts: mkTs("2026-12-31"), delay: 0 },
                    { title: "ROAD 远行", pub_index: "第1话", pub_ts: mkTs("2027-01-01"), delay: 0 },
                    { title: "NOVA 新星（普通话配音版）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                    { title: "NOVA 新星（粤语）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                    { title: "NOVA 新星（国语）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                    { title: "延播String", pub_index: "第1话", pub_ts: mkTs("2027-01-01"), delay: "1" },
                    { title: "新番 PV1", pub_index: "第1话", pub_ts: mkTs("2027-01-01"), delay: 0 },
                    { title: "新番（OVA）", pub_index: "第1话", pub_ts: mkTs("2027-01-01"), delay: 0 },
                    { title: "未来占位4", pub_index: "第1话", pub_ts: mkTs("2027-01-03"), delay: 0 },
                    { title: "超额跨窗A", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                    { title: "超额跨窗B", pub_index: "第1话", pub_ts: mkTs("2027-01-02"), delay: 0 }
                  ]
                }]
              }
            };
          },
          onTmdbGet(p, prm) {
            if (p === "discover/tv") {
              if (prm["first_air_date.gte"] === "2026-12-31") {
                return { page: 1, total_pages: 1, results: [{ id: 97401, name: "超额跨窗A", genre_ids: [16], first_air_date: "2027-01-01", popularity: 90, poster_path: "/ra.jpg" }] };
              }
              if (prm["first_air_date.lte"] === "2026-12-30") {
                return { page: 1, total_pages: 1, results: [{ id: 97402, name: "超额跨窗B", genre_ids: [16], first_air_date: "2026-12-29", popularity: 85, poster_path: "/rb.jpg" }] };
              }
              return { page: 1, total_pages: 1, results: [] };
            }
            if (p === "search/tv") {
              const m = { "NOVA 新星": 97403, "ROAD 远行": 97404, "延播String": 97405, "新番 PV1": 97406, "新番（OVA）": 97407 };
              const hid = m[prm.query];
              return { results: hid ? [{ id: hid, name: prm.query, genre_ids: [16], first_air_date: "2026-12-31", poster_path: `/rh${hid}.jpg`, popularity: 70 }] : [] };
            }
            if (/^tv\/\d+$/.test(p)) {
              const id = Number(p.split("/")[1]);
              const d = id === 97401 ? "2027-01-01" : (id === 97402 ? "2026-12-29" : "2026-12-31");
              return {
                id, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }],
                status: id === 97402 ? "Returning Series" : "Planned", first_air_date: d,
                seasons: [{ season_number: 1, episode_count: 12, air_date: d }]
              };
            }
            return { results: [] };
          }
        });
        const rhP = rehomeBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
        await rehomeBox.runUntilIdle(10000);
        const rhOut = await rhP;
        const rhA = rhOut.find((x) => x.id === 97401), rhB = rhOut.find((x) => x.id === 97402);
        const rhNova = rhOut.find((x) => x.id === 97403), rhRoad = rhOut.find((x) => x.id === 97404);
        assert.ok(rhA && rhA.releaseDate === "2026-12-29" && rhA.genreTitle.includes("12.29已开播"), "Direction A overflow re-home failed");
        assert.ok(rhB && rhB.releaseDate === "2027-01-02" && rhB.genreTitle.includes("2027.01.02开播"), "Direction B overflow re-home failed");
        assert.ok(rhNova && rhNova.releaseDate === "2026-12-31" && rhNova.genreTitle.includes("明日开播"), "NOVA false promo or dub override");
        assert.ok(rhRoad && rhRoad.releaseDate === "2027-01-01", "ROAD false promo");
        assert.ok(!rhOut.some((x) => x.id === 97405 || x.id === 97406 || x.id === 97407));

        // R2-P2-6: degraded classification pool inherits remaining timeline TTL across days_ahead switches
        let p26bCalls = 0, p26bFail = true;
        const p26bBox = createVirtualClockSandbox(IOS_JS, {
          startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
          onHttpGet(u, opts) {
            p26bCalls++;
            if (p26bFail) return { status: 412, data: { code: -412 } };
            if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
            return { status: 200, data: { code: 0, result: [{ date: "01-01", episodes: [{ title: "跨窗恢复番", pub_index: "第1话", pub_ts: mkTs("2027-01-01"), delay: 0 }] }] } };
          },
          onTmdbGet(p) {
            if (p === "discover/tv") return {
              page: 1, total_pages: 1,
              results: [{ id: 97501, name: "TMDB兜底番", genre_ids: [16], first_air_date: "2027-01-05", popularity: 80, poster_path: "/d97501.jpg" }]
            };
            if (p === "search/tv") return { results: [{ id: 97502, name: "跨窗恢复番", genre_ids: [16], first_air_date: "2027-01-01", poster_path: "/d97502.jpg" }] };
            if (/^tv\/\d+$/.test(p)) {
              const id = Number(p.split("/")[1]);
              const d = id === 97502 ? "2027-01-01" : "2027-01-05";
              return { id, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }], status: "Planned", first_air_date: d, seasons: [{ season_number: 1, episode_count: 12, air_date: d }] };
            }
            return { results: [] };
          }
        });
        const d14p = p26bBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "14", recent_days: "0" });
        await p26bBox.runUntilIdle(5000);
        assert.ok((await d14p).some((x) => x.id === 97501));
        assert.equal(p26bCalls, 2);
        p26bFail = false;
        p26bBox.setNow(p26bBox.getNow() + 179000);
        const d30aP = p26bBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "0" });
        await p26bBox.runUntilIdle(5000);
        assert.equal(p26bCalls, 2); // still within 180s backoff
        assert.ok(!(await d30aP).some((x) => x.id === 97502));
        p26bBox.setNow(p26bBox.getNow() + 2000); // now at t=181s -> days_ahead=30 must refresh cleanly (NOT extend to 359s)
        const d30bP = p26bBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "0" });
        await p26bBox.runUntilIdle(5000);
        assert.equal(p26bCalls, 4);
        assert.ok((await d30bP).some((x) => x.id === 97502));
      }

      // R3 Regression Suite:
      // R3-P1: full future page 1 (16 items) must still run parallel recent pool for Bilibili re-homing (cross-page parity & 0 dupes),
      // R3-P2-1: future recovery after 180s degraded TTL surfaces futureRes.rehomed even while recent pool (600s TTL) hits cache,
      // R3-P2-2: spaced/Simplified/Traditional Chinese dub titles filtered end-to-end
      {
        // R3-P1: Page 1 (forward) vs Page 2->1 (cold VM) consistency when future=16 items & recent re-homes 97402 ahead of 81001
        const mkR3P1Sandbox = () => createVirtualClockSandbox(IOS_JS, {
          startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
          onHttpGet(u, opts) {
            if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
            return {
              status: 200,
              data: {
                code: 0,
                result: [{
                  date: "12-30",
                  episodes: [
                    { title: "占定番1", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番2", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番3", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番4", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番5", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番6", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "跨窗回流前置番", pub_index: "第1话", pub_ts: mkTs("2026-12-31"), delay: 0 }
                  ]
                }]
              }
            };
          },
          onTmdbGet(p, prm) {
            if (p === "discover/tv") {
              if (prm["first_air_date.gte"] === "2026-12-31") {
                const results = [];
                for (let k = 1; k <= 16; k++) {
                  const day = String(k + 2).padStart(2, "0");
                  results.push({ id: 81000 + k, name: `未来番${k}`, genre_ids: [16], first_air_date: `2027-01-${day}`, popularity: 200 - k, poster_path: `/f${k}.jpg` });
                }
                return { page: 1, total_pages: 1, results };
              }
              if (prm["first_air_date.lte"] === "2026-12-30") {
                return {
                  page: 1, total_pages: 1,
                  results: [
                    { id: 97402, name: "跨窗回流前置番", genre_ids: [16], first_air_date: "2026-12-28", popularity: 95, poster_path: "/r97402.jpg" },
                    { id: 97401, name: "近期普通番", genre_ids: [16], first_air_date: "2026-12-27", popularity: 90, poster_path: "/r97401.jpg" }
                  ]
                };
              }
              return { page: 1, total_pages: 1, results: [] };
            }
            if (p === "search/tv") return { results: [] };
            if (/^tv\/\d+$/.test(p)) {
              const id = Number(p.split("/")[1]);
              let d = "2027-01-03";
              if (id >= 81001 && id <= 81016) d = `2027-01-${String((id - 81000) + 2).padStart(2, "0")}`;
              else if (id === 97402) d = "2026-12-28";
              else if (id === 97401) d = "2026-12-27";
              return {
                id, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }],
                status: id === 97402 ? "Returning Series" : "Planned", first_air_date: d,
                seasons: [{ season_number: 1, episode_count: 12, air_date: d }]
              };
            }
            return { results: [] };
          }
        });
        const fwdBox = mkR3P1Sandbox();
        const fp1P = fwdBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 1 });
        await fwdBox.runUntilIdle(10000);
        const fp1 = await fp1P;
        const fp2P = fwdBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 2 });
        await fwdBox.runUntilIdle(10000);
        const fp2 = await fp2P;

        const revBox = mkR3P1Sandbox();
        const rp2P = revBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 2 });
        await revBox.runUntilIdle(10000);
        const rp2 = await rp2P;
        const rp1P = revBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 1 });
        await revBox.runUntilIdle(10000);
        const rp1 = await rp1P;

        const expectedP1Ids = [97402];
        for (let k = 1; k <= 15; k++) expectedP1Ids.push(81000 + k);
        assert.deepEqual(fp1.map((x) => x.id), expectedP1Ids);
        assert.deepEqual(fp2.map((x) => x.id), [81016, 97401]);
        assert.deepEqual(rp1.map((x) => x.id), fp1.map((x) => x.id));
        assert.deepEqual(rp2.map((x) => x.id), fp2.map((x) => x.id));
        assert.equal(new Set([...fp1, ...fp2].map((x) => x.id)).size, 18);

        // R3-P2-1: future degrades (180s TTL) while recent caches cleanly (600s TTL without 97401, with non-empty 97902);
        // at t=181s future recovers and re-homes 97401 (2026-12-29) so stitchPools surfaces 97401 immediately while recent hits cache
        let failFuturePage2 = true;
        let recentDiscoverCalls = 0;
        const p21Box = createVirtualClockSandbox(IOS_JS, {
          startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
          onHttpGet(u, opts) {
            if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
            return {
              status: 200,
              data: {
                code: 0,
                result: [{
                  date: "12-30",
                  episodes: [
                    { title: "占定番1", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番2", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番3", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番4", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番5", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番6", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "滞后回流近期番", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 }
                  ]
                }]
              }
            };
          },
          onTmdbGet(p, prm) {
            if (p === "discover/tv") {
              if (prm["first_air_date.gte"] === "2026-12-31") {
                if (Number(prm.page) === 2) {
                  if (failFuturePage2) throw new Error("Simulated transient TMDB page-2 error");
                  return { page: 2, total_pages: 2, results: [{ id: 97401, name: "滞后回流近期番", genre_ids: [16], first_air_date: "2027-01-03", popularity: 95, poster_path: "/r97401b.jpg" }] };
                }
                return { page: 1, total_pages: 2, results: [{ id: 97901, name: "未来正常番", genre_ids: [16], first_air_date: "2027-01-05", popularity: 100, poster_path: "/f97901.jpg" }] };
              }
              if (prm["first_air_date.lte"] === "2026-12-30" || prm["air_date.lte"] === "2026-12-30") {
                recentDiscoverCalls++;
                if (prm["first_air_date.lte"] === "2026-12-30") {
                  return { page: 1, total_pages: 1, results: [{ id: 97902, name: "近期常驻番", genre_ids: [16], first_air_date: "2026-12-28", popularity: 88, poster_path: "/r97902.jpg" }] };
                }
              }
              return { page: 1, total_pages: 1, results: [] };
            }
            if (p === "search/tv") {
              if (prm.query === "占定番1") {
                return { results: [{ id: 97900, name: "占定番1", genre_ids: [16], first_air_date: "2027-01-20", popularity: 80, poster_path: "/f97900.jpg" }] };
              }
              return { results: [] };
            }
            if (/^tv\/\d+$/.test(p)) {
              const id = Number(p.split("/")[1]);
              const d = id === 97401 ? "2027-01-03" : (id === 97900 ? "2027-01-20" : (id === 97902 ? "2026-12-28" : "2027-01-05"));
              return {
                id, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }],
                status: id === 97902 ? "Returning Series" : "Planned", first_air_date: d,
                seasons: [{ season_number: 1, episode_count: 12, air_date: d }]
              };
            }
            return { results: [] };
          }
        });
        const t0P = p21Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 1 });
        await p21Box.runUntilIdle(10000);
        const t0Out = await t0P;
        assert.ok(t0Out.some((x) => x.id === 97901) && t0Out.some((x) => x.id === 97902));
        assert.ok(!t0Out.some((x) => x.id === 97401));
        const recentCallsAtT0 = recentDiscoverCalls;
        assert.ok(recentCallsAtT0 > 0);
        const recentCacheKey = "streaming:recent:v1:tv:bilibili:US:r15:d30:2026-12-30";
        const recentEntryT0 = p21Box.evalInSandbox(`CATEGORY_CACHE.get(${JSON.stringify(recentCacheKey)})`);
        assert.ok(recentEntryT0 && recentEntryT0.ttl === 600000, "recent pool must cache with 600000ms TTL");
        const recentValT0 = recentEntryT0.value;
        failFuturePage2 = false;
        p21Box.setNow(p21Box.getNow() + 181000); // future (180s) expired; recent (600s) genuinely hits cache!
        const t181P = p21Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 1 });
        await p21Box.runUntilIdle(10000);
        const t181Out = await t181P;
        assert.equal(recentDiscoverCalls, recentCallsAtT0, "recent pool must hit 600s CATEGORY_CACHE at t=181s");
        const recentEntryT181 = p21Box.evalInSandbox(`CATEGORY_CACHE.get(${JSON.stringify(recentCacheKey)})`);
        assert.ok(recentEntryT181 === recentEntryT0 && recentEntryT181.value === recentValT0, "t=181s must reuse exact CATEGORY_CACHE entry reference");
        assert.ok(t181Out.some((x) => x.id === 97901) && t181Out.some((x) => x.id === 97902));
        const hit97401 = t181Out.find((x) => x.id === 97401);
        assert.ok(hit97401 && hit97401.releaseDate === "2026-12-29" && hit97401.genreTitle.includes("12.29已开播"));

        // R3-P2-2: End-to-end dub filter handles spaced/Simplified/Traditional Chinese dub titles
        const dubFilterBox = createVirtualClockSandbox(IOS_JS, {
          startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
          onHttpGet(u, opts) {
            if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
            return {
              status: 200,
              data: {
                code: 0,
                result: [{
                  date: "12-30",
                  episodes: [
                    { title: "星海（普通话 配音版）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                    { title: "星海（简体中文配音版）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                    { title: "星海（粵語版）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                    { title: "星海（國語）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                    { title: "星海", pub_index: "第1话", pub_ts: mkTs("2027-01-02"), delay: 0 }
                  ]
                }]
              }
            };
          },
          onTmdbGet(p, prm) {
            if (p === "discover/tv") return { page: 1, total_pages: 1, results: [] };
            if (p === "search/tv" && prm.query === "星海") {
              return { results: [{ id: 97450, name: "星海", genre_ids: [16], first_air_date: "2027-01-02", poster_path: "/x97450.jpg" }] };
            }
            if (p === "tv/97450") {
              return {
                id: 97450, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }],
                status: "Planned", first_air_date: "2027-01-02",
                seasons: [{ season_number: 1, episode_count: 12, air_date: "2027-01-02" }]
              };
            }
            return { results: [] };
          }
        });
        const dubP = dubFilterBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
        await dubFilterBox.runUntilIdle(10000);
        const dubOut = await dubP;
        const xinghai = dubOut.find((x) => x.id === 97450);
        assert.ok(xinghai && xinghai.releaseDate === "2027-01-02", "Dub versions must be filtered out leaving original 2027-01-02");
      }

      // R4 Regression Suite:
      // R4-P1 (iOS + tvOS): recent failure degradation keeps consistent page boundaries across recovery until 180s TTL expires
      // R4-P2-1: cross-window cache isolation between d14/d30 and r7/r15
      {
        const all16Ids = [];
        for (let k = 1; k <= 16; k++) all16Ids.push(81000 + k);
        const expectedRecoveredP1 = [97402, ...all16Ids.slice(0, 15)];

        for (const [bundleLabel, scriptSrc] of [["iOS", IOS_JS], ["tvOS", TVOS_JS]]) {
          let failRecent = true;
          const r4p1Box = createVirtualClockSandbox(scriptSrc, {
            startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
            onHttpGet(u, opts) {
              if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
              return {
                status: 200,
                data: {
                  code: 0,
                  result: [{
                    date: "12-30",
                    episodes: [
                      { title: "占定番1", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                      { title: "占定番2", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                      { title: "占定番3", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                      { title: "占定番4", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                      { title: "占定番5", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                      { title: "占定番6", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                      { title: "跨窗回流前置番", pub_index: "第1话", pub_ts: mkTs("2026-12-31"), delay: 0 }
                    ]
                  }]
                }
              };
            },
            onTmdbGet(p, prm) {
              if (p === "discover/tv") {
                if (prm["first_air_date.gte"] === "2026-12-31") {
                  const results = [];
                  for (let k = 1; k <= 16; k++) {
                    const day = String(k + 2).padStart(2, "0");
                    results.push({ id: 81000 + k, name: `未来番${k}`, genre_ids: [16], first_air_date: `2027-01-${day}`, popularity: 200 - k, poster_path: `/f${k}.jpg` });
                  }
                  return { page: 1, total_pages: 1, results };
                }
                if (prm["first_air_date.lte"] === "2026-12-30" || prm["air_date.lte"] === "2026-12-30") {
                  if (failRecent) throw new Error("Simulated recent discover failure");
                  if (prm["first_air_date.lte"] === "2026-12-30") {
                    return {
                      page: 1, total_pages: 1,
                      results: [
                        { id: 97402, name: "跨窗回流前置番", genre_ids: [16], first_air_date: "2026-12-28", popularity: 95, poster_path: "/r97402.jpg" },
                        { id: 97401, name: "近期普通番", genre_ids: [16], first_air_date: "2026-12-27", popularity: 90, poster_path: "/r97401.jpg" }
                      ]
                    };
                  }
                }
                return { page: 1, total_pages: 1, results: [] };
              }
              if (p === "search/tv") return { results: [] };
              if (/^tv\/\d+$/.test(p)) {
                const id = Number(p.split("/")[1]);
                let d = "2027-01-03";
                if (id >= 81001 && id <= 81016) d = `2027-01-${String((id - 81000) + 2).padStart(2, "0")}`;
                else if (id === 97402) d = "2026-12-28";
                else if (id === 97401) d = "2026-12-27";
                return {
                  id, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }],
                  status: id === 97402 ? "Returning Series" : "Planned", first_air_date: d,
                  seasons: [{ season_number: 1, episode_count: 12, air_date: d }]
                };
              }
              return { results: [] };
            }
          });

          const stepAP = r4p1Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 1 });
          await r4p1Box.runUntilIdle(10000);
          const stepA = await stepAP;
          assert.deepEqual(stepA.map((x) => x.id), all16Ids, `${bundleLabel} Step A`);

          failRecent = false;
          r4p1Box.setNow(r4p1Box.getNow() + 1000);
          const stepBP = r4p1Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 2 });
          await r4p1Box.runUntilIdle(10000);
          const stepB = await stepBP;
          assert.deepEqual(stepB.map((x) => x.id), [97402, 97401], `${bundleLabel} Step B`);

          r4p1Box.setNow(r4p1Box.getNow() + 1000);
          const stepCP = r4p1Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 1 });
          await r4p1Box.runUntilIdle(10000);
          const stepC = await stepCP;
          assert.deepEqual(stepC.map((x) => x.id), all16Ids, `${bundleLabel} Step C`);

          r4p1Box.setNow(r4p1Box.getNow() + 180000); // t=182s: degraded 180s future cache expired
          const stepD1P = r4p1Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 1 });
          await r4p1Box.runUntilIdle(10000);
          const stepD1 = await stepD1P;
          const stepD2P = r4p1Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15", page: 2 });
          await r4p1Box.runUntilIdle(10000);
          const stepD2 = await stepD2P;
          assert.deepEqual(stepD1.map((x) => x.id), expectedRecoveredP1, `${bundleLabel} Step D p1`);
          assert.deepEqual(stepD2.map((x) => x.id), [81016, 97401], `${bundleLabel} Step D p2`);
        }

        // R4-P2-1: Cross-window cache isolation (d14 -> d30 and r7 -> r15)
        const mkCrossWinSandbox = () => createVirtualClockSandbox(IOS_JS, {
          startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
          onHttpGet(u, opts) {
            if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
            return {
              status: 200,
              data: {
                code: 0,
                result: [{
                  date: "12-30",
                  episodes: [
                    { title: "占定番1", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番2", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番3", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番4", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番5", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "占定番6", pub_index: "第1话", pub_ts: mkTs("2027-01-20"), delay: 0 },
                    { title: "远期跨窗番", pub_index: "第1话", pub_ts: mkTs("2027-01-15"), delay: 0 },
                    { title: "近期回溯番", pub_index: "第1话", pub_ts: mkTs("2026-12-10"), delay: 0 }
                  ]
                }]
              }
            };
          },
          onTmdbGet(p, prm) {
            if (p === "discover/tv") {
              if (prm["first_air_date.gte"] === "2026-12-31") {
                return { page: 1, total_pages: 1, results: [{ id: 97403, name: "近期回溯番", genre_ids: [16], first_air_date: "2027-01-03", popularity: 92, poster_path: "/r97403.jpg" }] };
              }
              if (prm["first_air_date.lte"] === "2026-12-30") {
                return { page: 1, total_pages: 1, results: [{ id: 97402, name: "远期跨窗番", genre_ids: [16], first_air_date: "2026-12-28", popularity: 94, poster_path: "/r97402w.jpg" }] };
              }
              return { page: 1, total_pages: 1, results: [] };
            }
            if (p === "search/tv") return { results: [] };
            if (/^tv\/\d+$/.test(p)) {
              const id = Number(p.split("/")[1]);
              const d = id === 97402 ? "2026-12-28" : "2027-01-03";
              return {
                id, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }],
                status: id === 97402 ? "Returning Series" : "Planned", first_air_date: d,
                seasons: [{ season_number: 1, episode_count: 12, air_date: d }]
              };
            }
            return { results: [] };
          }
        });

        const winFutureBox = mkCrossWinSandbox();
        const d14OutP = winFutureBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "14", recent_days: "15" });
        await winFutureBox.runUntilIdle(10000);
        const d14Out = await d14OutP;
        assert.ok(!d14Out.some((x) => x.id === 97402), "Day +16 item must not appear in d14");

        const d30WarmP = winFutureBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
        await winFutureBox.runUntilIdle(10000);
        const d30Warm = await d30WarmP;
        const hit97402 = d30Warm.find((x) => x.id === 97402);
        assert.ok(hit97402 && hit97402.releaseDate === "2027-01-15", "d30 after d14 must surface day +16 item 97402");

        const coldD30Box = mkCrossWinSandbox();
        const coldD30P = coldD30Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
        await coldD30Box.runUntilIdle(10000);
        const coldD30 = await coldD30P;
        assert.deepEqual(d30Warm.map((x) => x.id), coldD30.map((x) => x.id), "warm d14->d30 must match cold d30");

        const winRecentBox = mkCrossWinSandbox();
        const r15OutP = winRecentBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
        await winRecentBox.runUntilIdle(10000);
        const r15Out = await r15OutP;
        assert.ok(!r15Out.some((x) => x.id === 97403), "Day -20 item must not appear in r15");

        const r30WarmP = winRecentBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "30" });
        await winRecentBox.runUntilIdle(10000);
        const r30Warm = await r30WarmP;
        const hit97403 = r30Warm.find((x) => x.id === 97403);
        assert.ok(hit97403 && hit97403.releaseDate === "2026-12-10", "r30 after r15 must surface day -20 item 97403");

        const coldR30Box = mkCrossWinSandbox();
        const coldR30P = coldR30Box.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "30" });
        await coldR30Box.runUntilIdle(10000);
        const coldR30 = await coldR30P;
        assert.deepEqual(r30Warm.map((x) => x.id), coldR30.map((x) => x.id), "warm r15->r30 must match cold r30");

        // R5-P2-1 & R6-P2: Full fetchBilibiliTimelineType() linear-time regression across all 4 unclosed bracket types (iOS + tvOS)
        // + nested outer/inner extra marker exclusion (星海（特別篇 [2026]） must not override 2027-01-03 main premiere)
        for (const [bundleLabel, scriptSrc] of [["iOS", IOS_JS], ["tvOS", TVOS_JS]]) {
          const tlBox = createVirtualClockSandbox(scriptSrc, {
            startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
            onHttpGet() {
              return {
                status: 200,
                data: {
                  code: 0,
                  result: [{
                    date: "12-30",
                    episodes: [
                      { title: "(".repeat(20000) + "星海", pub_index: "第1话", pub_ts: mkTs("2027-01-02"), delay: 0 },
                      { title: "（".repeat(20000) + "星海", pub_index: "第1话", pub_ts: mkTs("2027-01-02"), delay: 0 },
                      { title: "[".repeat(20000) + "星海", pub_index: "第1话", pub_ts: mkTs("2027-01-02"), delay: 0 },
                      { title: "【".repeat(20000) + "星海", pub_index: "第1话", pub_ts: mkTs("2027-01-02"), delay: 0 },
                      { title: "星海", pub_index: "第1话", pub_ts: mkTs("2027-01-02"), delay: 0 }
                    ]
                  }]
                }
              };
            }
          });
          const t0Tl = Date.now();
          const tlP = tlBox.ctx.fetchBilibiliTimelineType(1, 50, null);
          await tlBox.runUntilIdle(10000);
          const tlRes = await tlP;
          const tlElapsed = Date.now() - t0Tl;
          assert.equal(tlRes.ok, true, `${bundleLabel} timeline ok`);
          assert.equal(tlRes.items.length, 5, `${bundleLabel} unclosed bracket titles processed`);
          assert.ok(tlElapsed < 100, `${bundleLabel} fetchBilibiliTimelineType unclosed brackets took ${tlElapsed}ms (>= 100ms)`);

          const nestedBox = createVirtualClockSandbox(scriptSrc, {
            startMs: r1NowMs, tmdbDelayMs: 1, httpDelayMs: 1, onHttpPost: emptyImdbPost,
            onHttpGet(u, opts) {
              if (opts && opts.params && String(opts.params.types) === "4") return { status: 200, data: { code: 0, result: [] } };
              return {
                status: 200,
                data: {
                  code: 0,
                  result: [{
                    date: "12-30",
                    episodes: [
                      { title: "星海（特別篇 [2026]）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                      { title: "星海（特别篇 [2026]）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                      { title: "星海（特典 [2026]）", pub_index: "第1话", pub_ts: mkTs("2026-12-29"), delay: 0 },
                      { title: "星海", pub_index: "第1话", pub_ts: mkTs("2027-01-03"), delay: 0 }
                    ]
                  }]
                }
              };
            },
            onTmdbGet(p, prm) {
              if (p === "discover/tv") {
                if (prm["first_air_date.gte"] === "2026-12-31") {
                  return { page: 1, total_pages: 1, results: [{ id: 97450, name: "星海", genre_ids: [16], first_air_date: "2027-01-03", popularity: 95, poster_path: "/x97450.jpg" }] };
                }
                return { page: 1, total_pages: 1, results: [] };
              }
              if (p === "search/tv" && prm.query === "星海") {
                return { results: [{ id: 97450, name: "星海", genre_ids: [16], first_air_date: "2027-01-03", popularity: 95, poster_path: "/x97450.jpg" }] };
              }
              if (p === "tv/97450") {
                return {
                  id: 97450, origin_country: ["JP"], genres: [{ id: 16 }], networks: [{ id: 1605 }],
                  status: "Planned", first_air_date: "2027-01-03",
                  seasons: [{ season_number: 1, episode_count: 12, air_date: "2027-01-03" }]
                };
              }
              return { results: [] };
            }
          });
          const nestedP = nestedBox.ctx.streamingReleases({ media_type: "tv", platform: "bilibili", days_ahead: "30", recent_days: "15" });
          await nestedBox.runUntilIdle(10000);
          const nestedOut = await nestedP;
          const nestedStar = nestedOut.find((x) => x.id === 97450);
          assert.ok(nestedStar && nestedStar.releaseDate === "2027-01-03" && !nestedStar.genreTitle.includes("已开播"), `${bundleLabel} nested extra marker must not override 2027-01-03`);
        }
      }
    }

    // 5E. HTML Templates (card-template.html & standard-poster.html): platform pill, digit/physical labels, tPast120 preservation & re-render reset
    const cDigToday = runHtmlTemplateCheck("template-3.html", {
      id: "movie.88", type: "tmdb", mediaType: "movie", title: "流媒体新片", releaseDate: TODAY,
      posterPath: "/p.jpg", genreTitle: "NF · 今日已上线 · 科幻"
    });
    assert.equal(cDigToday.elements.epBadge.textContent, "NF");
    assert.equal(cDigToday.elements.epBadge.className, "pill pill-ep");
    assert.equal(cDigToday.elements.meta.textContent, "• 今日已上线 · 科幻");
    assert.ok(cDigToday.elements.meta.className.includes("is-fresh"));
    cDigToday.triggerLayout({ width: 160, height: 120 });
    assert.equal(cDigToday.elements.meta.style.display, "block");
    // Re-render onto plain movie without ep/plat clears epBadge cleanly
    cDigToday.triggerContent([{
      id: 39901, type: "tmdb", mediaType: "movie", title: "今日新片", releaseDate: TODAY,
      posterPath: "/p1.jpg", genreTitle: "今日上映 · 剧情"
    }]);
    assert.equal(cDigToday.elements.epBadge.style.display, "none");
    assert.equal(cDigToday.elements.epBadge.textContent, "");
    assert.equal(cDigToday.elements.meta.style.display, "none"); // tPast120 preserved!

    const spPhys = runStandardPosterCheck({
      id: 98101, type: "tmdb", mediaType: "movie", title: "实体蓝光片", posterPath: "/p.jpg",
      releaseDate: TOMORROW, genreTitle: "实体版 · 明日发行 · 动作"
    }, { layout: iosLay });
    assert.equal(spPhys.elements.epBadge.textContent, "实体版");
    assert.equal(spPhys.elements.epBadge.className, "pill pill-ep");
    assert.equal(spPhys.elements.posterShade.style.display, "block");
    assert.equal(spPhys.elements.meta.textContent, "• 明日发行 · 动作");
    assertZeroClip(spPhys, iosLay, "iOS 1x physical");
    spPhys.triggerContent([{
      id: 98102, type: "tmdb", mediaType: "movie", title: "普通电影", posterPath: "/p2.jpg",
      releaseDate: DAYS_10_AGO, genreTitle: `${DAYS_10_AGO.slice(5).replace("-", ".")}上映 · 剧情`
    }]);
    assert.equal(spPhys.elements.epBadge.style.display, "none");
    assert.equal(spPhys.elements.posterShade.style.display, "none");
  }

  console.log("✅ All iOS, tvOS, concurrency, pagination, CN-exclusion, Douban-calibration, Storage-v3, HTML-template, CN-platform-charts, upcoming-split, CN-douban-first, streaming-releases, and .fwd distribution v1.6.0 tests passed");
  console.log("   Concurrency peaks (iOS):", iosStats);
})().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
