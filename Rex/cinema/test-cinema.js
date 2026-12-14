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

function pad2(n) {
  return String(n).padStart(2, "0");
}
function bjDateShift(daysOffset) {
  const d = new Date(Date.now() + 8 * 3600 * 1000 + (daysOffset || 0) * 86400 * 1000);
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

function matchesGenreFilter(genreIds, withGenres, withoutGenres) {
  const gids = Array.isArray(genreIds) ? genreIds.map(String) : [];
  if (withoutGenres) {
    const blocked = String(withoutGenres).split(",").map((s) => s.trim()).filter(Boolean);
    for (const b of blocked) {
      if (gids.includes(b)) return false;
    }
  }
  if (withGenres) {
    const expr = String(withGenres).trim();
    if (expr.includes("|")) {
      const anyOf = expr.split("|").map((s) => s.trim()).filter(Boolean);
      if (!anyOf.some((req) => gids.includes(req))) return false;
    } else {
      const allOf = expr.split(",").map((s) => s.trim()).filter(Boolean);
      if (!allOf.every((req) => gids.includes(req))) return false;
    }
  }
  return true;
}

function createCatalogSandbox(scriptPath, opts = {}) {
  const code = fs.readFileSync(scriptPath, "utf8");
  const strippedLines = code
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("//"));
  assert.ok(
    strippedLines[0] && strippedLines[0].startsWith("WidgetMetadata = {"),
    `${path.basename(scriptPath)}: WidgetMetadata must be first non-comment statement`
  );

  let tmdbInFlight = 0;
  let maxTmdbInFlight = 0;
  let doubanInFlight = 0;
  let maxDoubanInFlight = 0;
  const failOnceTvId = opts.failOnceTvId || null;
  let failOnceUsed = false;
  let retryDetailCount = 0;
  const tmdbDelayMs = opts.tmdbDelayMs != null ? opts.tmdbDelayMs : 12;
  const onTmdbGet = typeof opts.onTmdbGet === "function" ? opts.onTmdbGet : null;
  const onHttpGet = typeof opts.onHttpGet === "function" ? opts.onHttpGet : null;
  const onHttpPost = typeof opts.onHttpPost === "function" ? opts.onHttpPost : null;
  const errorLogs = [];
  const sandboxConsole = opts.captureErrors
    ? {
        log: console.log.bind(console),
        warn: console.warn.bind(console),
        error: (...args) => errorLogs.push(args.map(String).join(" "))
      }
    : console;

  const tmdbCalls = [];
  const httpCalls = [];

  // Private CN lookup for realistic discover/movie filtering (real TMDB discover/movie omits origin_country)
  const cnMovieDiscoverIds = new Set([1002, 5002]);
  const cnMovieAllIds = new Set([1002, 5002, 5003]);
  const cnTvIds = new Set([2002, 2010, 2011]);

  const mockMoviesPage1 = [
    {
      id: 1001,
      title: "星际回声",
      original_title: "Echoes of Space",
      release_date: TODAY,
      popularity: 180,
      vote_average: 8.1,
      vote_count: 120,
      genre_ids: [878, 99],
      poster_path: "/m1001_p.jpg",
      backdrop_path: "/m1001_b.jpg",
      overview: "测试海外电影今日上映"
    },
    {
      id: 1002,
      title: "归途风雪",
      original_title: "Snowbound",
      release_date: DAYS_20_AGO,
      popularity: 95,
      vote_average: 7.4,
      vote_count: 45,
      genre_ids: [18],
      poster_path: "/m1002_p.jpg",
      backdrop_path: "/m1002_b.jpg",
      overview: "测试国产电影"
    },
    {
      id: 1003,
      title: "深海纪录：暗影",
      original_title: "Abyss Shadows",
      release_date: DAYS_10_AGO,
      popularity: 75,
      vote_average: 8.9,
      vote_count: 88,
      genre_ids: [99],
      poster_path: "/m1003_p.jpg",
      backdrop_path: "/m1003_b.jpg",
      overview: "高分纪录电影"
    },
    {
      id: 1004,
      title: "明日未映片",
      original_title: "Future Film",
      release_date: TOMORROW,
      popularity: 260,
      vote_average: 9.1,
      vote_count: 300,
      genre_ids: [28],
      poster_path: "/m1004_p.jpg",
      backdrop_path: "/m1004_b.jpg",
      overview: "未来上映电影应被过滤"
    },
    {
      id: 1005,
      title: "无横图海报片",
      original_title: "Poster Only Film",
      release_date: YEST,
      popularity: 60,
      vote_average: 7.2,
      vote_count: 25,
      genre_ids: [35],
      poster_path: "/m1005_p.jpg",
      backdrop_path: "",
      overview: "验证iOS与tvOS封面回退差异"
    }
  ];

  const mockMoviesPage2 = [
    // Intentionally overlaps 1001 from page 1, plus CN 5002 (caught via cnMoviePromise p2)
    // and CN 5003 (omitted from CN discover p2, must still be excluded via movie/5003 detail isCN)
    mockMoviesPage1[0],
    {
      id: 5001,
      title: "第二页海外片",
      original_title: "Overseas Page Two",
      release_date: DAYS_10_AGO,
      popularity: 140,
      vote_average: 7.9,
      vote_count: 65,
      genre_ids: [18],
      poster_path: "/m5001_p.jpg",
      backdrop_path: "/m5001_b.jpg",
      overview: "第2页有效海外电影"
    },
    {
      id: 5002,
      title: "第二页国产片A",
      original_title: "CN Page Two A",
      release_date: DAYS_10_AGO,
      popularity: 210,
      vote_average: 7.5,
      vote_count: 90,
      genre_ids: [18],
      poster_path: "/m5002_p.jpg",
      backdrop_path: "/m5002_b.jpg",
      overview: "第2页国产电影A"
    },
    {
      id: 5003,
      title: "第二页国产片B",
      original_title: "CN Page Two B",
      release_date: DAYS_20_AGO,
      popularity: 220,
      vote_average: 7.6,
      vote_count: 95,
      genre_ids: [18],
      poster_path: "/m5003_p.jpg",
      backdrop_path: "/m5003_b.jpg",
      overview: "第2页国产电影B（详情识别isCN）"
    }
  ];

  const mockTvsPage1 = [
    {
      id: 2001,
      name: "暗夜追凶",
      original_name: "Night Tracker",
      first_air_date: YEST,
      popularity: 220,
      vote_average: 8.3,
      vote_count: 60,
      genre_ids: [80, 9648],
      origin_country: ["US"],
      poster_path: "/t2001_p.jpg",
      backdrop_path: "/t2001_b.jpg",
      overview: "Returning Series 但当季已完结全12集"
    },
    {
      id: 2002,
      name: "长安长风",
      original_name: "长安长风",
      first_air_date: TODAY,
      popularity: 190,
      vote_average: 7.8,
      vote_count: 42,
      genre_ids: [18],
      origin_country: ["CN"],
      poster_path: "/t2002_p.jpg",
      backdrop_path: "/t2002_b.jpg",
      overview: "今日更新连载中剧集，无豆瓣分回退 TMDB"
    },
    {
      id: 2003,
      name: "地球脉动：极境",
      original_name: "Planet Pulse",
      first_air_date: DAYS_10_AGO,
      popularity: 150,
      vote_average: 9.3,
      vote_count: 110,
      genre_ids: [99],
      origin_country: ["GB"],
      poster_path: "/t2003_p.jpg",
      backdrop_path: "/t2003_b.jpg",
      overview: "高分纪录剧集"
    },
    {
      id: 2004,
      name: "明日新番",
      original_name: "Future Show",
      first_air_date: TOMORROW,
      popularity: 310,
      vote_average: 9.0,
      vote_count: 120,
      genre_ids: [16],
      origin_country: ["JP"],
      poster_path: "/t2004_p.jpg",
      backdrop_path: "/t2004_b.jpg",
      overview: "未来首播剧集应被过滤"
    },
    {
      id: 2010,
      name: "山河剑心",
      original_name: "山河剑心",
      first_air_date: YEST,
      popularity: 165,
      vote_average: 8.0,
      vote_count: 25,
      genre_ids: [16],
      origin_country: ["CN"],
      poster_path: "/t2010_p.jpg",
      backdrop_path: "/t2010_b.jpg",
      overview: "国产动漫连载中"
    },
    {
      id: 2011,
      name: "快乐远行季",
      original_name: "快乐远行季",
      first_air_date: TODAY,
      popularity: 170,
      vote_average: 7.6,
      vote_count: 20,
      genre_ids: [10764],
      origin_country: ["CN"],
      poster_path: "/t2011_p.jpg",
      backdrop_path: "/t2011_b.jpg",
      overview: "国产综艺（期数测试）"
    },
    {
      id: 2012,
      name: "奇妙童话岛",
      original_name: "Wonder Tales",
      first_air_date: DAYS_10_AGO,
      popularity: 130,
      vote_average: 7.7,
      vote_count: 50,
      genre_ids: [16, 10762],
      origin_country: ["US"],
      poster_path: "/t2012_p.jpg",
      backdrop_path: "/t2012_b.jpg",
      overview: "海外儿童动画"
    },
    {
      id: 2013,
      name: "苍穹异闻录",
      original_name: "Sky Chronicles",
      first_air_date: DAYS_10_AGO,
      popularity: 155,
      vote_average: 8.2,
      vote_count: 55,
      genre_ids: [16],
      origin_country: ["JP"],
      poster_path: "/t2013_p.jpg",
      backdrop_path: "/t2013_b.jpg",
      overview: "海外动漫"
    }
  ];

  const mockTvsPage2 = [
    mockTvsPage1[2], // Overlaps 2003 from page 1
    {
      id: 6001,
      name: "深空观测站",
      original_name: "Deep Sky Observatory",
      first_air_date: DAYS_20_AGO,
      popularity: 145,
      vote_average: 8.5,
      vote_count: 70,
      genre_ids: [99],
      origin_country: ["GB"],
      poster_path: "/t6001_p.jpg",
      backdrop_path: "/t6001_b.jpg",
      overview: "第2页纪录剧集"
    }
  ];

  const extraMovies = [
    {
      id: 1099,
      title: "星际跃迁",
      original_title: "Star Leap",
      release_date: TOMORROW,
      popularity: 240,
      vote_average: 0,
      vote_count: 0,
      genre_ids: [878, 12],
      poster_path: "/m1099_p.jpg",
      backdrop_path: "/m1099_b.jpg",
      overview: "明日上映科幻大片"
    },
    {
      id: 1097,
      title: "星际穿越：经典",
      original_title: "Interstellar Classic",
      release_date: "2014-11-07",
      popularity: 310,
      vote_average: 8.7,
      vote_count: 35000,
      genre_ids: [878, 18],
      poster_path: "/m1097_p.jpg",
      backdrop_path: "/m1097_b.jpg",
      overview: "高分经典科幻电影"
    },
    {
      id: 1096,
      title: "港岛风云",
      original_title: "HK Noir",
      release_date: DAYS_10_AGO,
      popularity: 160,
      vote_average: 7.9,
      vote_count: 35,
      genre_ids: [80, 18],
      poster_path: "/m1096_p.jpg",
      backdrop_path: "/m1096_b.jpg",
      overview: "港台警匪电影"
    }
  ];

  const extraTvs = [
    {
      id: 2099,
      name: "未来都市：第2季",
      original_name: "Future City",
      first_air_date: TOMORROW,
      popularity: 260,
      vote_average: 0,
      vote_count: 0,
      genre_ids: [18, 10765],
      origin_country: ["US"],
      poster_path: "/t2099_p.jpg",
      backdrop_path: "/t2099_b.jpg",
      overview: "明日开播科幻剧集"
    },
    {
      id: 2097,
      name: "毒师经典",
      original_name: "Breaking Classic",
      first_air_date: "2008-01-20",
      popularity: 420,
      vote_average: 9.2,
      vote_count: 14000,
      genre_ids: [80, 18],
      origin_country: ["US"],
      poster_path: "/t2097_p.jpg",
      backdrop_path: "/t2097_b.jpg",
      overview: "高分经典美剧"
    },
    {
      id: 2096,
      name: "维港档案",
      original_name: "Victoria Files",
      first_air_date: DAYS_10_AGO,
      popularity: 140,
      vote_average: 7.8,
      vote_count: 25,
      genre_ids: [80, 18],
      origin_country: ["HK"],
      poster_path: "/t2096_p.jpg",
      backdrop_path: "/t2096_b.jpg",
      overview: "港台悬疑剧集"
    },
    {
      id: 2095,
      name: "东京夜话",
      original_name: "Tokyo Midnight",
      first_air_date: YEST,
      popularity: 145,
      vote_average: 8.2,
      vote_count: 35,
      genre_ids: [18],
      origin_country: ["JP"],
      poster_path: "/t2095_p.jpg",
      backdrop_path: "/t2095_b.jpg",
      overview: "日本剧情剧集"
    },
    {
      id: 2094,
      name: "首尔迷雾",
      original_name: "Seoul Mist",
      first_air_date: TODAY,
      popularity: 155,
      vote_average: 8.4,
      vote_count: 40,
      genre_ids: [80, 18],
      origin_country: ["KR"],
      poster_path: "/t2094_p.jpg",
      backdrop_path: "/t2094_b.jpg",
      overview: "韩国悬疑剧集"
    },
    {
      id: 2093,
      name: "海岛奇旅",
      original_name: "Island Trip",
      first_air_date: TODAY,
      popularity: 175,
      vote_average: 8.1,
      vote_count: 25,
      genre_ids: [10764],
      origin_country: ["KR"],
      poster_path: "/t2093_p.jpg",
      backdrop_path: "/t2093_b.jpg",
      overview: "韩国热门真人秀综艺"
    }
  ];

  const allMoviesById = new Map();
  for (const m of mockMoviesPage1.concat(mockMoviesPage2, extraMovies)) {
    allMoviesById.set(m.id, m);
  }
  const allTvsById = new Map();
  for (const t of mockTvsPage1.concat(mockTvsPage2, extraTvs)) {
    allTvsById.set(t.id, t);
  }

  const Widget = {
    tmdb: {
      get: async (apiPath, reqOpts = {}) => {
        tmdbInFlight++;
        maxTmdbInFlight = Math.max(maxTmdbInFlight, tmdbInFlight);
        tmdbCalls.push({ path: apiPath, params: reqOpts.params || {} });
        try {
          if (tmdbDelayMs > 0) await delay(tmdbDelayMs);
          if (onTmdbGet) {
            const custom = await onTmdbGet(apiPath, reqOpts.params || {});
            if (custom !== undefined) return custom;
          }
          if (apiPath === "discover/movie") {
            const p = reqOpts.params || {};
            const reqPage = Number(p.page || 1);
            let list = [];
            if (p["primary_release_date.gte"] && p["primary_release_date.gte"] >= TODAY) {
              list = reqPage === 1 ? [extraMovies[0]] : [];
            } else if (!p["primary_release_date.gte"] && p["primary_release_date.lte"] && p["primary_release_date.lte"] < DAYS_120_AGO) {
              list = reqPage === 1 ? [extraMovies[1]] : [];
            } else if (p.with_origin_country === "HK|TW") {
              list = reqPage === 1 ? [extraMovies[2]] : [];
            } else {
              list = (reqPage === 2 ? mockMoviesPage2 : (reqPage === 1 ? mockMoviesPage1 : [])).slice();
              if (p.with_origin_country === "CN") {
                list = list.filter((m) => cnMovieDiscoverIds.has(m.id));
              }
            }
            const minVotes = Number(p["vote_count.gte"] || 0);
            if (minVotes > 0) {
              list = list.filter((m) => (m.vote_count || 0) >= minVotes);
            }
            list = list.filter((m) => matchesGenreFilter(m.genre_ids, p.with_genres, p.without_genres));
            if (p["primary_release_date.lte"]) {
              list = list.filter((m) => m.release_date <= p["primary_release_date.lte"]);
            }
            if (p["primary_release_date.gte"]) {
              list = list.filter((m) => m.release_date >= p["primary_release_date.gte"]);
            }
            if (p.sort_by === "vote_average.desc") {
              list.sort((a, b) => b.vote_average - a.vote_average);
            }
            // Real TMDB discover/movie responses do NOT carry origin_country
            return {
              results: list.map((m) => {
                const clone = Object.assign({}, m);
                delete clone.origin_country;
                return clone;
              })
            };
          }
          if (apiPath === "discover/tv") {
            const p = reqOpts.params || {};
            const reqPage = Number(p.page || 1);
            let list = [];
            if ((p["air_date.gte"] && p["air_date.gte"] >= TODAY) || (p["first_air_date.gte"] && p["first_air_date.gte"] >= TODAY)) {
              list = reqPage === 1 ? [extraTvs[0]] : [];
            } else if (!p["first_air_date.gte"] && p["first_air_date.lte"] && p["first_air_date.lte"] < DAYS_120_AGO) {
              list = reqPage === 1 ? [extraTvs[1]] : [];
            } else if (p.with_origin_country === "HK|TW") {
              list = reqPage === 1 ? [extraTvs[2]] : [];
            } else {
              list = (reqPage === 2 ? mockTvsPage2 : (reqPage === 1 ? mockTvsPage1 : [])).slice();
              if (reqPage === 1) {
                if (p.with_origin_country && p.with_origin_country !== "CN" && (p.with_origin_country.includes("JP") || p.with_origin_country.includes("KR"))) {
                  list.push(extraTvs[3], extraTvs[4]);
                }
                if (p.with_genres && String(p.with_genres).includes("10764") && p.with_origin_country !== "CN") {
                  list.push(extraTvs[5]);
                }
              }
              if (p.with_origin_country === "CN") {
                list = list.filter((t) => cnTvIds.has(t.id));
              } else if (p.with_origin_country) {
                const allow = new Set(String(p.with_origin_country).split("|"));
                list = list.filter((t) => Array.isArray(t.origin_country) && t.origin_country.some((c) => allow.has(c)));
              }
            }
            const minVotes = Number(p["vote_count.gte"] || 0);
            if (minVotes > 0) {
              list = list.filter((t) => (t.vote_count || 0) >= minVotes);
            }
            list = list.filter((t) => matchesGenreFilter(t.genre_ids, p.with_genres, p.without_genres));
            if (p["first_air_date.lte"]) {
              list = list.filter((t) => t.first_air_date <= p["first_air_date.lte"]);
            }
            if (p["first_air_date.gte"]) {
              list = list.filter((t) => t.first_air_date >= p["first_air_date.gte"]);
            }
            if (p["air_date.lte"]) {
              list = list.filter((t) => t.first_air_date <= p["air_date.lte"]);
            }
            if (p.sort_by === "vote_average.desc") {
              list.sort((a, b) => b.vote_average - a.vote_average);
            }
            return { results: list };
          }
          if (apiPath.startsWith("movie/")) {
            const id = Number(apiPath.split("/")[1]);
            const m = allMoviesById.get(id);
            if (id === 1005) {
              return {
                id,
                title: m.title,
                original_title: m.original_title,
                release_date: m.release_date,
                overview: m.overview,
                origin_country: ["FR"],
                genres: [{ id: 35, name: "喜剧" }],
                vote_average: m.vote_average,
                vote_count: m.vote_count,
                imdb_id: "tt1005005",
                images: { backdrops: [], posters: [{ file_path: "/clean_m1005_p.jpg", iso_639_1: null, width: 1000, vote_average: 5, vote_count: 10 }] }
              };
            }
            if (m) {
              return {
                id,
                title: m.title,
                original_title: m.original_title,
                release_date: m.release_date,
                overview: m.overview,
                origin_country: cnMovieAllIds.has(id) ? ["CN"] : (id === 1096 ? ["HK"] : ["US"]),
                genres: (m.genre_ids || []).map((gid) => ({ id: gid })),
                vote_average: m.vote_average,
                vote_count: m.vote_count,
                backdrop_path: m.backdrop_path,
                poster_path: m.poster_path,
                imdb_id: id === 1001 ? "tt1001001" : `tt${id}`,
                images: {
                  backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920, vote_average: 6, vote_count: 10 }],
                  posters: [{ file_path: `/clean_${id}_p.jpg`, iso_639_1: null, width: 1000, vote_average: 6, vote_count: 10 }]
                }
              };
            }
            return {
              id,
              title: `Slow Movie ${id}`,
              original_title: `Slow Movie ${id}`,
              release_date: DAYS_10_AGO,
              origin_country: ["US"],
              vote_average: 7.0,
              vote_count: 30,
              imdb_id: "",
              images: { backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920 }], posters: [] }
            };
          }
          if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) {
            const parts = apiPath.split("/");
            const id = Number(parts[1]);
            const seasonNum = Number(parts[3]);
            if (id === 2002) {
              return {
                episodes: [
                  { episode_number: 6, air_date: TODAY },
                  { episode_number: 7, air_date: TOMORROW }
                ]
              };
            }
            if (id === 2011) {
              return {
                episodes: [
                  { episode_number: 4, air_date: TODAY },
                  { episode_number: 5, air_date: TOMORROW }
                ]
              };
            }
            if (id === 7001 && seasonNum === 2) {
              return { episodes: [] }; // Special-only show with unaired S2
            }
            return {
              episodes: Array.from({ length: 12 }, (_, idx) => ({
                episode_number: idx + 1,
                air_date: YEST
              }))
            };
          }
          if (/^tv\/\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            if (failOnceTvId && id === failOnceTvId && !failOnceUsed) {
              failOnceUsed = true;
              throw new Error("simulated network timeout");
            }
            if (id === 2001) {
              return {
                id,
                name: "暗夜追凶",
                original_name: "Night Tracker",
                overview: "Returning Series 但当季已完结全12集",
                genres: [{ id: 80 }, { id: 9648 }],
                vote_average: 8.3,
                vote_count: 60,
                status: "Returning Series",
                first_air_date: `${CUR_YEAR}-01-01`,
                last_episode_to_air: { season_number: 2, episode_number: 12, air_date: YEST },
                next_episode_to_air: null,
                seasons: [
                  { season_number: 1, episode_count: 10 },
                  { season_number: 2, episode_count: 12 }
                ],
                number_of_episodes: 22,
                external_ids: { imdb_id: "tt2001001" },
                images: {
                  backdrops: [{ file_path: "/clean_2001_b.jpg", iso_639_1: null, width: 1920, vote_average: 8, vote_count: 12 }],
                  posters: [{ file_path: "/clean_2001_p.jpg", iso_639_1: null, width: 1000, vote_average: 8, vote_count: 12 }]
                }
              };
            }
            if (id === 2002) {
              return {
                id,
                name: "长安长风",
                original_name: "长安长风",
                overview: "今日更新连载中剧集，无豆瓣分回退 TMDB",
                genres: [{ id: 18 }],
                vote_average: 7.8,
                vote_count: 42,
                status: "Returning Series",
                first_air_date: DAYS_10_AGO,
                last_episode_to_air: { season_number: 1, episode_number: 6, air_date: TODAY },
                next_episode_to_air: { season_number: 1, episode_number: 7, air_date: TOMORROW },
                seasons: [{ season_number: 1, episode_count: 24 }],
                number_of_episodes: 24,
                external_ids: { imdb_id: "tt2002002" },
                images: {
                  backdrops: [{ file_path: "/clean_2002_b.jpg", iso_639_1: null, width: 1920, vote_average: 7, vote_count: 10 }],
                  posters: [{ file_path: "/clean_2002_p.jpg", iso_639_1: null, width: 1000, vote_average: 7, vote_count: 10 }]
                }
              };
            }
            if (id === 2011) {
              return {
                id,
                name: "快乐远行季",
                original_name: "快乐远行季",
                overview: "国产综艺期数测试",
                genres: [{ id: 10764 }],
                vote_average: 7.6,
                vote_count: 20,
                status: "Returning Series",
                first_air_date: DAYS_10_AGO,
                last_episode_to_air: { season_number: 1, episode_number: 4, air_date: TODAY },
                next_episode_to_air: { season_number: 1, episode_number: 5, air_date: TOMORROW },
                seasons: [{ season_number: 1, episode_count: 10 }],
                number_of_episodes: 10,
                external_ids: {},
                images: {
                  backdrops: [{ file_path: "/clean_2011_b.jpg", iso_639_1: null, width: 1920, vote_average: 7, vote_count: 10 }],
                  posters: [{ file_path: "/clean_2011_p.jpg", iso_639_1: null, width: 1000, vote_average: 7, vote_count: 10 }]
                }
              };
            }
            if (id === 7001) {
              // Special season_number: 0 must NOT leak episode_number: 3 into S2
              return {
                id,
                name: "特别篇剧",
                original_name: "Special Zero Show",
                status: "Returning Series",
                first_air_date: DAYS_20_AGO,
                last_episode_to_air: { season_number: 0, episode_number: 3, air_date: YEST },
                next_episode_to_air: null,
                seasons: [
                  { season_number: 1, episode_count: 10 },
                  { season_number: 2, episode_count: 12 }
                ],
                number_of_episodes: 22,
                external_ids: {},
                images: { backdrops: [], posters: [] }
              };
            }
            const t = allTvsById.get(id);
            const isUp2099 = id === 2099;
            return {
              id,
              name: t ? t.name : `剧集${id}`,
              original_name: t ? t.original_name : `Show ${id}`,
              overview: t ? t.overview : "测试剧集",
              origin_country: (t && t.origin_country) || (cnTvIds.has(id) ? ["CN"] : ["US"]),
              genres: ((t && t.genre_ids) || [99]).map((gid) => ({ id: gid })),
              vote_average: t ? t.vote_average : 8.5,
              vote_count: t ? t.vote_count : 50,
              status: isUp2099 ? "Returning Series" : "Ended",
              first_air_date: (t && t.first_air_date) || DAYS_10_AGO,
              last_episode_to_air: isUp2099 ? null : { season_number: 1, episode_number: 5, air_date: (t && t.first_air_date) || DAYS_10_AGO },
              next_episode_to_air: isUp2099 ? { season_number: 2, episode_number: 1, air_date: TOMORROW } : null,
              seasons: [{ season_number: 1, episode_count: 5 }],
              number_of_episodes: 5,
              external_ids: { imdb_id: `tt${id}` },
              images: {
                backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920, vote_average: 8, vote_count: 15 }],
                posters: [{ file_path: `/clean_${id}_p.jpg`, iso_639_1: null, width: 1000, vote_average: 8, vote_count: 15 }]
              }
            };
          }
          throw new Error(`unmocked tmdb path: ${apiPath}`);
        } finally {
          tmdbInFlight--;
        }
      }
    },
    http: {
      get: async (url, reqOpts = {}) => {
        const hdrs = (reqOpts && reqOpts.headers) || {};
        const qparams = (reqOpts && reqOpts.params) || {};
        httpCalls.push({ method: "GET", url, headers: hdrs, params: qparams });

        doubanInFlight++;
        maxDoubanInFlight = Math.max(maxDoubanInFlight, doubanInFlight);
        try {
          if (onHttpGet) {
            const custom = await onHttpGet(url, reqOpts);
            if (custom !== undefined) return custom;
          }
          await delay(15);
          if (url.includes("m.douban.com/rexxar/api/v2/tv/recommend") || url.includes("m.douban.com/rexxar/api/v2/movie/recommend")) {
            return {
              status: 200,
              data: {
                items: [
                  { title: "地球脉动：极境", original_title: "Planet Pulse", year: CUR_YEAR, rating: { value: 9.6, count: 5000 }, episodes_info: "全5集" },
                  { title: "星际回声", original_title: "Echoes of Space", year: CUR_YEAR, rating: { value: 8.6, count: 4000 }, episodes_info: "" }
                ]
              }
            };
          }
          if (url.includes("m.douban.com/rexxar/api/v2/subject_collection/")) {
            return {
              status: 200,
              data: {
                subject_collection_items: [
                  { title: "暗夜追凶 第2季", original_title: "Night Tracker", year: CUR_YEAR, rating: { value: 8.9, count: 3200 }, episodes_info: "全12集" }
                ]
              }
            };
          }
          if (url.includes("movie.douban.com/j/search_subjects")) {
            return {
              status: 200,
              data: {
                subjects: [
                  { title: "深海纪录：暗影", rate: "9.1", episodes_info: "" }
                ]
              }
            };
          }
          if (url.includes("m.douban.com/rexxar/api/v2/search/weixin")) {
            if (url.includes(encodeURIComponent("长安长风"))) {
              return { status: 200, data: { subjects: { items: [] } } };
            }
            if (url.includes(encodeURIComponent("归途风雪"))) {
              return {
                status: 200,
                data: {
                  subjects: {
                    items: [{ target: { id: "35002", type: "movie", title: "归途风雪", year: CUR_YEAR, rating: { value: 7.9, count: 1200 } } }]
                  }
                }
              };
            }
            return { status: 200, data: { subjects: { items: [] } } };
          }
          if (url.includes("movie.douban.com/j/subject_suggest")) {
            if (url.includes("tt2001001")) {
              return { status: 200, data: [{ id: "36001", title: "暗夜追凶 第二季", year: CUR_YEAR, episode: "12" }] };
            }
            if (url.includes(encodeURIComponent("详情超时剧"))) {
              return { status: 200, data: [{ id: "99001", title: "详情超时剧", year: CUR_YEAR, episode: "10" }] };
            }
            return { status: 200, data: [] };
          }
          if (url.includes("movie.douban.com/j/subject_abstract")) {
            if (url.includes("36001")) return { status: 200, data: { subject: { title: "暗夜追凶 第二季", rate: "8.9", episodes_count: "12" } } };
            if (url.includes("99001")) {
              retryDetailCount++;
              if (retryDetailCount === 1) return { status: 503, data: {} };
              return { status: 200, data: { subject: { title: "详情超时剧", rate: "8.4", episodes_count: "10" } } };
            }
            return { status: 200, data: { subject: { rate: "", episodes_count: "" } } };
          }
          if (url.includes("m.douban.com/rexxar/api/v2/")) {
            if (url.includes("99001") && retryDetailCount === 1) return { status: 503, data: {} };
            return { status: 200, data: { id: "36001", title: "暗夜追凶 第二季", rating: { value: 8.9, count: 3200 }, episodes_info: "全12集" } };
          }
          throw new Error(`unmocked http GET: ${url}`);
        } finally {
          doubanInFlight--;
        }
      },
      post: async (url, body, reqOpts = {}) => {
        const hdrs = (reqOpts && reqOpts.headers) || {};
        httpCalls.push({ method: "POST", url, body, headers: hdrs });
        doubanInFlight++;
        maxDoubanInFlight = Math.max(maxDoubanInFlight, doubanInFlight);
        try {
          if (onHttpPost) {
            const custom = await onHttpPost(url, body, reqOpts);
            if (custom !== undefined) return custom;
          }
          await delay(12);
          if (url.includes("tt1001001")) {
            return { status: 200, data: { id: "https://api.douban.com/v2/movie/1001", rating: { average: "8.6", numRaters: 4000 } } };
          }
          if (url.includes("tt2001001")) {
            return { status: 200, data: { id: "https://api.douban.com/v2/movie/2001", rating: { average: "8.9", numRaters: 3200 }, attrs: { episodes: ["12"] } } };
          }
          if (url.includes("tt1003003") || url.includes("tt1003")) {
            return { status: 200, data: { id: "https://api.douban.com/v2/movie/1003", rating: { average: "9.1", numRaters: 2500 } } };
          }
          if (url.includes("tt8880001") || url.includes("tt8880002") || url.includes("tt8880003") || url.includes("tt8880004")) {
            return { status: 404, data: { code: 5000, msg: "movie_not_found" } };
          }
          if (url.includes("tt8880005")) {
            return { status: 200, data: { id: "https://api.douban.com/v2/movie/8880005", rating: { average: "8.8", numRaters: 2000 } } };
          }
          return { status: 200, data: {} };
        } finally {
          doubanInFlight--;
        }
      }
    }
  };

  if (opts.storage !== null) {
    if (opts.storage && typeof opts.storage === "object") {
      Widget.storage = opts.storage;
    } else {
      const memStore = new Map();
      Widget.storage = {
        get: (k) => (memStore.has(k) ? memStore.get(k) : null),
        set: (k, v) => { memStore.set(k, v); },
        remove: (k) => { memStore.delete(k); }
      };
    }
  }

  const sandbox = {
    Widget,
    WidgetMetadata: {},
    console: sandboxConsole,
    setTimeout,
    clearTimeout,
    Date,
    Math,
    JSON,
    Promise,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    encodeURIComponent,
    decodeURIComponent,
    parseInt,
    parseFloat,
    isNaN,
    isFinite
  };

  const ctx = vm.createContext(sandbox);
  vm.runInContext(code, ctx, { filename: scriptPath });

  return {
    ctx,
    tmdbCalls,
    httpCalls,
    errorLogs,
    evalInSandbox: (expr) => vm.runInContext(expr, ctx),
    stats: () => ({ maxTmdbInFlight, maxDoubanInFlight })
  };
}

function assertValidVideoItems(items, { expectMixed, expectPlatform }) {
  assert.ok(Array.isArray(items) && items.length > 0, "expected non-empty VideoItem[]");
  const forbidden = ["stills", "recommendations", "childItems", "poster_path", "backdrop_path", "link", "season", "episode"];
  for (const it of items) {
    assert.equal(it.type, "tmdb", `item.type should be tmdb, got ${it.type}`);
    assert.ok(it.mediaType === "tv" || it.mediaType === "movie", `bad mediaType ${it.mediaType}`);
    assert.ok(typeof it.title === "string" && it.title.length > 0, "title required");
    if (expectMixed) {
      assert.match(it.id, /^(tv|movie)\.\d+$/, `mixed list item id must be prefixed: ${it.id}`);
    } else {
      assert.ok(typeof it.id === "number" && Number.isFinite(it.id), `single-type list item id must be numeric, got ${typeof it.id}: ${it.id}`);
    }
    for (const bad of forbidden) {
      assert.equal(it[bad], undefined, `forbidden/leaked field "${bad}" present on ${it.title}`);
    }
    if (it.rating !== undefined) {
      assert.ok(typeof it.rating === "number" && it.rating > 0 && it.rating <= 10, `invalid rating ${it.rating}`);
    }
    if (expectPlatform === "ios") {
      if (it.id === 1005 || it.id === "movie.1005") {
        assert.ok(it.posterPath, "iOS poster-only movie must keep posterPath");
        assert.equal(it.backdropPath, "", "iOS must not cross-fill backdropPath from posterPath");
      }
    } else if (expectPlatform === "tvos") {
      if (it.id === 1005 || it.id === "movie.1005") {
        assert.ok(it.backdropPath, "tvOS must fallback backdropPath from posterPath when empty");
      }
    }
  }
}

function readPackagedTemplate(templateName, rexFile = path.join(DIST_DIR, "jcc-private-cinema-iOS.rex")) {
  return execFileSync(
    "python3",
    [
      "-BO",
      "-c",
      "import sys, zipfile; sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))",
      rexFile,
      `rex-html/${templateName}`
    ],
    { encoding: "utf8" }
  );
}

const GILDED_PALETTE_HEX = ["#f3d285", "#fde7ac", "#eed08c", "#f5d68a", "#fcfcfd"];

function assertHtmlSafetyAndGildedStyle(templateName, html, { requireArtworkMeta, expectedWidgetContent }) {
  assert.ok(Buffer.byteLength(html, "utf8") <= 32768, `${templateName} must be <= 32768 UTF-8 bytes`);
  assert.ok(!html.includes("\0"), `${templateName} must not contain null bytes`);
  assert.ok(!html.toLowerCase().includes("calc("), `${templateName} must not use unsupported calc()`);
  assert.ok(!html.toLowerCase().includes("backdrop-filter"), `${templateName} must not use unsupported backdrop-filter`);
  const widgetMetaTags = html.match(/<meta\b[^>]*\bname\s*=\s*["']rex-widget["'][^>]*>/gi) || [];
  assert.equal(widgetMetaTags.length, 1, `${templateName} must contain exactly 1 rex-widget meta`);
  const widgetMetaMatch = html.match(/<meta\s+name="rex-widget"\s+content="([^"]*)"/i);
  assert.ok(widgetMetaMatch && widgetMetaMatch[1].trim(), `${templateName} missing valid rex-widget meta`);
  if (expectedWidgetContent) {
    assert.equal(widgetMetaMatch[1].trim(), expectedWidgetContent, `${templateName} rex-widget meta mismatch`);
  }
  if (requireArtworkMeta) {
    assert.ok(html.includes('name="rex-artwork" content="palette,bottom-blur"'), `${templateName} missing rex-artwork meta`);
  } else {
    assert.ok(!/name="rex-artwork"/i.test(html), `${templateName} must omit rex-artwork meta`);
  }
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
  assert.ok(styleMatch, `${templateName} missing style block`);
  const styleCss = styleMatch[1];
  assert.ok(!styleCss.includes("::before"), `${templateName} style must not use unsupported ::before pseudo-element`);
  const pillRules = styleCss.match(/\.pill[^{]*\{([^}]*)\}/g) || [];
  assert.ok(pillRules.length >= 3, `${templateName} missing .pill rules`);
  for (const ruleText of pillRules) {
    const bodyMatch = ruleText.match(/\{([^}]*)\}/);
    const ruleBody = bodyMatch ? bodyMatch[1] : "";
    assert.ok(!ruleBody.includes("max-width"), `${templateName} ${ruleText} must not set max-width`);
    assert.ok(!/overflow\s*:\s*hidden/i.test(ruleBody), `${templateName} ${ruleText} must not set overflow:hidden`);
    assert.ok(!/text-overflow\s*:\s*ellipsis/i.test(ruleBody), `${templateName} ${ruleText} must not truncate with ellipsis`);
  }
  assert.ok(!html.includes(".pill-rate.is-local"), `${templateName} must remove dead .is-local rule`);
  for (const hex of GILDED_PALETTE_HEX) {
    assert.ok(styleCss.toLowerCase().includes(hex), `${templateName} style missing gilded color ${hex}`);
  }
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, `${templateName} missing inline script`);
  return { styleCss, scriptSource: scriptMatch[1] };
}

function mountHtmlCardSandbox(templateName, scriptSource, elementIds, item, opts = {}) {
  const elements = {};
  const makeEl = (id) => {
    const attrs = {};
    return {
      id,
      style: {},
      className: "",
      textContent: "",
      disabled: false,
      _listeners: {},
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k]; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener(ev, fn) { this._listeners[ev] = fn; }
    };
  };
  for (const id of elementIds) {
    elements[id] = makeEl(id);
  }

  let contentCb = null;
  let layoutCb = null;
  let artworkCb = null;
  let stateCb = null;
  const openCalls = [];
  let openMode = opts.openShouldThrow ? "sync-throw" : (opts.openMode || "resolve");
  const pendingResolvers = [];
  let artworkThrows = !!opts.artworkThrows;
  let artworkFn = opts.customArtwork || ((src) => ({ background: "#10141c", bottomBlur: src + "?blur=1" }));
  let nextTimerId = 1;
  const activeTimers = new Map();
  const fakeSetTimeout = (fn, ms) => {
    const id = nextTimerId++;
    activeTimers.set(id, { fn, ms: Number(ms) || 0 });
    return id;
  };
  const fakeClearTimeout = (id) => {
    activeTimers.delete(id);
  };
  const RexWidget = {
    content: { items: Array.isArray(item) ? item : (item ? [item] : []) },
    layout: opts.layout || { width: 240, height: 320, fontScale: 1, cornerRadius: 14 },
    state: opts.state || { focused: false },
    artwork: (src) => {
      if (artworkThrows) throw new Error("simulated artwork throw");
      return artworkFn(src);
    },
    onContentChanged: (cb) => { contentCb = cb; },
    onLayoutChanged: (cb) => { layoutCb = cb; },
    onArtworkChanged: (cb) => { artworkCb = cb; },
    onStateChanged: (cb) => { stateCb = cb; },
    open: (target, id) => {
      openCalls.push({ target, id });
      if (openMode === "sync-throw") {
        throw new Error("simulated sync open failure");
      }
      if (openMode === "async-reject") {
        return Promise.reject(new Error("simulated async open reject"));
      }
      if (openMode === "async-pending") {
        return new Promise((resolve, reject) => {
          pendingResolvers.push({ resolve, reject });
        });
      }
      return Promise.resolve();
    }
  };
  if (opts.canOpen !== undefined) {
    RexWidget.canOpen = opts.canOpen;
  }

  const domSandbox = {
    window: { RexWidget },
    document: { getElementById: (id) => elements[id] },
    setTimeout: fakeSetTimeout,
    clearTimeout: fakeClearTimeout,
    Date,
    Math,
    Promise,
    Array,
    String,
    RegExp,
    isNaN,
    isFinite
  };
  vm.runInNewContext(scriptSource, domSandbox, { filename: templateName });

  assert.ok(typeof contentCb === "function" && typeof layoutCb === "function" && typeof artworkCb === "function");
  return {
    elements,
    openCalls,
    pendingCount: () => pendingResolvers.length,
    activeTimerCount: () => activeTimers.size,
    flushTimers: (minMs = 0) => {
      for (const [id, entry] of Array.from(activeTimers.entries())) {
        if (entry.ms >= minMs) {
          activeTimers.delete(id);
          entry.fn();
        }
      }
    },
    setOpenShouldThrow: (v) => { openMode = v ? "sync-throw" : "resolve"; },
    setOpenMode: (mode) => { openMode = mode; },
    setArtworkThrows: (v) => { artworkThrows = !!v; },
    setCustomArtwork: (fn) => { artworkFn = fn; },
    resolvePendingOpen: (idx = 0) => {
      assert.ok(pendingResolvers[idx], `pendingResolvers[${idx}] missing`);
      pendingResolvers[idx].resolve();
    },
    rejectPendingOpen: (idx = 0) => {
      assert.ok(pendingResolvers[idx], `pendingResolvers[${idx}] missing`);
      pendingResolvers[idx].reject(new Error("late reject"));
    },
    triggerContent: (items) => {
      RexWidget.content = { items };
      contentCb();
    },
    triggerLayout: (layoutObj) => {
      RexWidget.layout = layoutObj;
      layoutCb();
    },
    triggerArtwork: () => artworkCb(),
    triggerState: (nextState) => {
      RexWidget.state = nextState;
      if (stateCb) stateCb(nextState);
    }
  };
}

function runHtmlTemplateCheck(templateName, item, opts = {}) {
  const html = readPackagedTemplate(templateName);
  const { styleCss, scriptSource } = assertHtmlSafetyAndGildedStyle(templateName, html, { requireArtworkMeta: true });
  assert.ok(styleCss.includes("rgba(6,8,12,.42)"), `${templateName} .shade must use rgba(6,8,12,.42) top stop`);
  const elementIds = ["card", "art", "epBadge", "rateBadge", "info", "logo", "title", "rule", "meta", "notice", "empty", "focusRing", "open"];
  return mountHtmlCardSandbox(templateName, scriptSource, elementIds, item, opts);
}

function runStandardPosterCheck(item, opts = {}) {
  const stdRexPath = path.join(DIST_DIR, "jcc-private-cinema-iOS-standard.rex");
  const html = readPackagedTemplate("standard-poster.html", stdRexPath);
  const { scriptSource } = assertHtmlSafetyAndGildedStyle("standard-poster.html", html, {
    requireArtworkMeta: false,
    expectedWidgetContent: "type=poster-full"
  });
  const elementIds = ["frame", "posterBox", "art", "posterShade", "rateBadge", "epBadge", "empty", "railCopy", "rule", "title", "meta", "notice", "focusRing", "open"];
  return mountHtmlCardSandbox("standard-poster.html", scriptSource, elementIds, item, {
    ...opts,
    layout: opts.layout || { width: 107, height: 206.5, fontScale: 1, cornerRadius: 12 }
  });
}

(async () => {
  // --------------------------------------------------------------------------
  // 1. iOS full concurrent suite + contract + genre-filtering checks
  // --------------------------------------------------------------------------
  const ios = createCatalogSandbox(IOS_JS);
  const metaIos = ios.ctx.WidgetMetadata;
  assert.equal(metaIos.id, "jcc.private.cinema");
  assert.ok(!metaIos.globalParams, "globalParams must be omitted");
  assert.equal(metaIos.modules.length, 20);
  assert.equal(ios.ctx.recentUpdatesLatest, undefined, "recentUpdatesLatest must be removed");
  for (const mod of metaIos.modules) {
    assert.equal(typeof ios.ctx[mod.functionName], "function", `missing global fn ${mod.functionName}`);
  }

  const [
    iosBanner,
    iosWeekly,
    iosTopRated,
    iosOverseasMovie,
    iosOverseasDrama,
    iosJpKrDrama,
    iosCnDrama,
    iosCnMovie,
    iosHkTw,
    iosOverseasAnime,
    iosCnAnime,
    iosDocAll,
    iosVariety,
    iosOverseasVariety,
    iosKids,
    iosClassic,
    iosUpcoming
  ] = await Promise.all([
    ios.ctx.homeBanner({}),
    ios.ctx.weeklyOnAir({}),
    ios.ctx.recentTopRated({}),
    ios.ctx.overseasMovieLatest({}),
    ios.ctx.overseasDramaLatest({}),
    ios.ctx.jpKrDramaLatest({}),
    ios.ctx.cnDramaLatest({}),
    ios.ctx.cnMovieLatest({}),
    ios.ctx.hkTwLatest({}),
    ios.ctx.overseasAnimeLatest({}),
    ios.ctx.cnAnimeLatest({}),
    ios.ctx.documentaryLatest({ doc_type: "all", sort_mode: "top_rated" }),
    ios.ctx.cnVarietyLatest({}),
    ios.ctx.overseasVarietyLatest({}),
    ios.ctx.kidsAnimationLatest({}),
    ios.ctx.classicMasterpieces({}),
    ios.ctx.upcomingReleases({})
  ]);

  const iosStats = ios.stats();
  assert.ok(iosStats.maxDoubanInFlight <= 5, `Douban concurrency exceeded 5: ${iosStats.maxDoubanInFlight}`);
  assert.ok(iosStats.maxTmdbInFlight <= 14, `TMDB concurrency exceeded 14: ${iosStats.maxTmdbInFlight}`);
  assert.ok(!ios.tmdbCalls.some((c) => c.path.startsWith("/")), "TMDB path must not start with /");

  for (const mixedList of [iosBanner, iosTopRated, iosHkTw, iosDocAll, iosClassic, iosUpcoming]) {
    assertValidVideoItems(mixedList, { expectMixed: true, expectPlatform: "ios" });
  }
  for (const list of [iosWeekly, iosOverseasMovie, iosOverseasDrama, iosJpKrDrama, iosCnDrama, iosCnMovie, iosOverseasAnime, iosCnAnime, iosVariety, iosOverseasVariety, iosKids]) {
    assertValidVideoItems(list, { expectMixed: false, expectPlatform: "ios" });
  }
  assert.ok(iosVariety[0].genreTitle.includes("更至4期"), `cnVariety must use 期 unit, got ${iosVariety[0].genreTitle}`);

  assert.ok(
    ios.tmdbCalls.some((c) => c.params && c.params.sort_by === "vote_average.desc" && c.params.with_genres === "99"),
    "documentary top_rated must query TMDB with sort_by=vote_average.desc"
  );
  const [iosDocTv, iosDocMv] = await Promise.all([
    ios.ctx.documentaryLatest({ doc_type: "tv" }),
    ios.ctx.documentaryLatest({ doc_type: "movie" })
  ]);
  assertValidVideoItems(iosDocTv, { expectMixed: false, expectPlatform: "ios" });
  assert.ok(iosDocTv.every((it) => it.mediaType === "tv"));
  assertValidVideoItems(iosDocMv, { expectMixed: false, expectPlatform: "ios" });
  assert.ok(iosDocMv.every((it) => it.mediaType === "movie"));

  // Verify Douban priority, TMDB fallback, and Returning Series completed-season detection
  const nightTrackerIos = iosOverseasDrama.find((it) => it.id === 2001);
  assert.ok(nightTrackerIos, "2001 missing from overseasDramaLatest");
  assert.equal(nightTrackerIos.rating, 8.9);
  assert.ok(nightTrackerIos.genreTitle.includes("豆瓣 8.9"), `expected 豆瓣 8.9, got ${nightTrackerIos.genreTitle}`);
  assert.ok(nightTrackerIos.genreTitle.includes("S2 全12集"), `Returning Series completed season must be S2 全12集, got ${nightTrackerIos.genreTitle}`);

  const changAnIos = iosCnDrama.find((it) => it.id === 2002);
  assert.ok(changAnIos, "2002 missing from cnDramaLatest");
  assert.equal(changAnIos.rating, 7.8);
  assert.ok(changAnIos.genreTitle.includes("TMDB 7.8"), `expected TMDB fallback 7.8, got ${changAnIos.genreTitle}`);
  assert.ok(changAnIos.genreTitle.includes("更至6集"), `expected 更至6集, got ${changAnIos.genreTitle}`);
  assert.ok(changAnIos.genreTitle.includes("今日更新"), `expected 今日更新, got ${changAnIos.genreTitle}`);

  const bannerDoc = await ios.ctx.homeBanner({ category: "documentaryLatest" });
  assertValidVideoItems(bannerDoc, { expectMixed: true, expectPlatform: "ios" });

  // --------------------------------------------------------------------------
  // 2. HTML templates <-> iOS VideoItem bridge tests & v1.2.1 template fixes
  // --------------------------------------------------------------------------
  const t1Done = runHtmlTemplateCheck("template-1.html", nightTrackerIos);
  assert.equal(t1Done.elements.epBadge.textContent, "S2 全12集");
  assert.ok(t1Done.elements.epBadge.className.includes("is-done"), "completed show pill should have is-done");
  assert.equal(t1Done.elements.rateBadge.textContent, "豆瓣 8.9");
  assert.ok(t1Done.elements.rateBadge.className.includes("is-db"), "Douban rating pill should have is-db");
  assert.ok(t1Done.elements.meta.className.includes("is-fresh"), "yesterday update should highlight is-fresh");
  assert.ok(t1Done.elements.meta.textContent.startsWith("• 昨日更新"), `expected • 昨日更新 prefix, got ${t1Done.elements.meta.textContent}`);
  assert.ok(t1Done.elements.art.getAttribute("src").includes("clean_2001_p.jpg"), "template-1 must pick posterPath");

  const t1Tmdb = runHtmlTemplateCheck("template-1.html", changAnIos);
  assert.equal(t1Tmdb.elements.epBadge.textContent, "更至6集");
  assert.ok(!t1Tmdb.elements.epBadge.className.includes("is-done"));
  assert.equal(t1Tmdb.elements.rateBadge.textContent, "TMDB 7.8");
  assert.ok(t1Tmdb.elements.rateBadge.className.includes("is-tmdb"), "TMDB rating pill should have is-tmdb");
  assert.ok(t1Tmdb.elements.meta.className.includes("is-fresh"), "today update should highlight is-fresh");
  assert.ok(t1Tmdb.elements.meta.textContent.startsWith("• 今日更新"), `expected • 今日更新 prefix, got ${t1Tmdb.elements.meta.textContent}`);

  const starMovieIos = iosOverseasMovie.find((it) => it.id === 1001);
  const t2Movie = runHtmlTemplateCheck("template-2.html", starMovieIos);
  assert.ok(t2Movie.elements.art.getAttribute("src").includes("clean_1001_b.jpg"), "template-2 must pick backdropPath");
  assert.ok(t2Movie.elements.meta.className.includes("is-fresh"), "today release movie should highlight is-fresh");
  assert.ok(t2Movie.elements.meta.textContent.startsWith("• 今日上映"), `expected • 今日上映 prefix, got ${t2Movie.elements.meta.textContent}`);
  t2Movie.elements.open._listeners.click();
  await delay(0);
  assert.deepEqual(t2Movie.openCalls, [{ target: "item", id: 1001 }]);

  const t3Movie = runHtmlTemplateCheck("template-3.html", starMovieIos);
  assert.ok(t3Movie.elements.art.getAttribute("src").includes("clean_1001_b.jpg"), "template-3 must pick backdropPath");

  for (const tpl of ["template-1.html", "template-2.html", "template-3.html"]) {
    const t = runHtmlTemplateCheck(tpl, {
      id: "tv.2005",
      type: "tmdb",
      mediaType: "tv",
      title: "精选剧集",
      posterPath: "https://img.test/p.jpg",
      backdropPath: "https://img.test/b.jpg",
      genreTitle: "S1 更至3集 · 今日更新 · 豆瓣 8.8 · TMDB -5 · 剧情 · 剧情"
    }, { openShouldThrow: true });
    assert.equal(t.elements.epBadge.textContent, "S1 更至3集");
    assert.equal(t.elements.rateBadge.textContent, "豆瓣 8.8");
    assert.ok(t.elements.rateBadge.className.includes("is-db"));
    assert.ok(t.elements.meta.className.includes("is-fresh"));
    assert.equal(t.elements.meta.textContent, "• 今日更新 · 剧情");

    // 1) Sync throw, async reject, NON-VACUOUS pending open(0), & same-item lock preservation
    t.elements.open._listeners.click();
    await delay(0);
    t.setOpenMode("async-reject");
    t.elements.open._listeners.click();
    await delay(5);
    assert.equal(t.elements.notice.textContent, "暂时无法打开");
    assert.equal(t.elements.notice.style.display, "block");
    t.setOpenMode("async-pending");
    t.elements.open._listeners.click(); // Card A pending (#1 in pendingResolvers -> index 0!)
    assert.equal(t.pendingCount(), 1, `${tpl} must have 1 pending open resolver`);

    // Same-item content refresh must preserve in-flight pending lock
    t.triggerContent([{
      id: "tv.2005",
      type: "tmdb",
      mediaType: "tv",
      title: "精选剧集（刷新）",
      posterPath: "https://img.test/p.jpg",
      backdropPath: "https://img.test/b.jpg",
      genreTitle: "更至4集"
    }]);
    t.elements.open._listeners.click();
    assert.equal(t.openCalls.length, 3, `${tpl} must block duplicate open() on same-item content refresh`);

    // Switch to Card B while Card A open() is pending -> unlocks Card B & suppresses late reject
    t.triggerContent([{
      id: 1001,
      type: "tmdb",
      mediaType: "movie",
      title: 12345,
      rating: 15,
      posterPath: "https://img.test/p1.jpg",
      backdropPath: "https://img.test/b1.jpg",
      genreTitle: "2026 · 动作"
    }]);
    assert.equal(t.elements.title.textContent, "12345");
    assert.equal(t.elements.rateBadge.textContent, "");
    t.rejectPendingOpen(0); // Reject actual Card A promise at index 0!
    await delay(5);
    assert.equal(t.elements.notice.style.display, "none", `${tpl} stale Card A reject must NOT overwrite Card B notice`);
    t.setOpenMode("resolve");
    t.elements.open._listeners.click();
    await delay(5);
    assert.equal(t.openCalls.length, 4, `${tpl} Card B must remain clickable despite un-settled Card A open()`);

    // Cross-media numeric ID isolation (movie:100 vs tv:100 must NOT share pending lock) + 10s fallback timer
    const openBase = t.openCalls.length;
    t.setOpenMode("async-pending");
    t.triggerContent([{ id: 100, type: "tmdb", mediaType: "movie", title: "Movie100", posterPath: "https://img.test/m100.jpg" }]);
    t.elements.open._listeners.click();
    assert.equal(t.openCalls.length, openBase + 1);
    assert.equal(t.activeTimerCount(), 1, `${tpl} pending open must register fallback timer`);
    t.triggerContent([{ id: 100, type: "tmdb", mediaType: "tv", title: "Tv100", posterPath: "https://img.test/t100.jpg" }]);
    t.setOpenMode("resolve");
    t.elements.open._listeners.click();
    await delay(5);
    assert.equal(t.openCalls.length, openBase + 2, `${tpl} cross-media tv:100 must NOT share pending lock with movie:100`);
    assert.equal(t.activeTimerCount(), 0, `${tpl} settled open must clearTimeout`);

    // 10s fallback unlock clears pending lock when api.open never settles
    t.setOpenMode("async-pending");
    t.elements.open._listeners.click();
    assert.equal(t.activeTimerCount(), 1);
    t.elements.open._listeners.click();
    assert.equal(t.openCalls.length, openBase + 3, `${tpl} second click while pending must be ignored`);
    t.flushTimers(10000);
    assert.equal(t.activeTimerCount(), 0, `${tpl} 10s fallback timer must fire and clear`);
    t.setOpenMode("resolve");
    t.elements.open._listeners.click();
    await delay(5);
    assert.equal(t.openCalls.length, openBase + 4, `${tpl} click must unlock after 10s fallback timeout`);

    // Missing item.id disables #open
    t.triggerContent([{ type: "tmdb", mediaType: "movie", title: "NoId" }]);
    assert.equal(t.elements.open.disabled, true, `${tpl} missing item.id must disable #open`);

    // 2) Rating bounds & tiny positive rounding guard + over-precise genreTitle score normalization
    for (const badRate of [0, -3, NaN, Infinity, 10.01, 0.01]) {
      t.triggerContent([{ id: 1, type: "tmdb", mediaType: "movie", title: "BadRate", rating: badRate, posterPath: "https://img.test/x.jpg", genreTitle: "2026" }]);
      assert.equal(t.elements.rateBadge.textContent, "", `${tpl} rating ${badRate} must not render badge`);
    }
    t.triggerContent([{ id: 1, type: "tmdb", mediaType: "movie", title: "TinyTag", posterPath: "https://img.test/x.jpg", genreTitle: "TMDB 0.01 · 剧情" }]);
    assert.equal(t.elements.rateBadge.textContent, "", `${tpl} sub-0.05 genreTitle TMDB 0.01 must not render badge`);
    t.triggerContent([{ id: 1, type: "tmdb", mediaType: "movie", title: "LongTmdb", posterPath: "https://img.test/x.jpg", genreTitle: `TMDB 7.8${"0".repeat(30)} · 剧情` }]);
    assert.equal(t.elements.rateBadge.textContent, "TMDB 7.8", `${tpl} over-precise TMDB tag must normalize to 1 decimal`);
    t.triggerContent([{ id: 1, type: "tmdb", mediaType: "movie", title: "LongDouban", posterPath: "https://img.test/x.jpg", genreTitle: `豆瓣 8.6${"0".repeat(30)} · 剧情` }]);
    assert.equal(t.elements.rateBadge.textContent, "豆瓣 8.6", `${tpl} over-precise Douban tag must normalize to 1 decimal`);

    // 3) backdropPaths multi-entry fallback, background reset, & late onArtworkChanged retry cap
    t.setCustomArtwork((src) => (src.includes("c1") ? { background: "#abcdef", bottomBlur: src + "?blur=1" } : null));
    t.triggerContent([{
      id: 2,
      type: "tmdb",
      mediaType: "movie",
      title: "CoverFlow",
      coverUrl: "https://img.test/c1.jpg",
      backdropPaths: ["https://img.test/b0.jpg", "https://img.test/b1.jpg"],
      genreTitle: "动作"
    }]);
    const exhaustCoverFlow = () => {
      if (tpl === "template-1.html") {
        assert.equal(t.elements.card.style.backgroundColor, "#abcdef");
        assert.equal(t.elements.art.getAttribute("src"), "https://img.test/c1.jpg?blur=1");
        t.elements.art.onerror(); // -> raw c1
        assert.equal(t.elements.art.getAttribute("src"), "https://img.test/c1.jpg");
        t.elements.art.onerror(); // -> b0
        assert.notEqual(t.elements.card.style.backgroundColor, "#abcdef", `${tpl} must reset backgroundColor when next candidate has null artwork`);
        assert.equal(t.elements.art.getAttribute("src"), "https://img.test/b0.jpg");
        t.elements.art.onerror(); // -> b1
        assert.equal(t.elements.art.getAttribute("src"), "https://img.test/b1.jpg");
        t.elements.art.onerror(); // -> exhausted
      } else {
        assert.equal(t.elements.art.getAttribute("src"), "https://img.test/b0.jpg");
        t.elements.art.onerror(); // -> b1
        assert.equal(t.elements.art.getAttribute("src"), "https://img.test/b1.jpg");
        t.elements.art.onerror(); // -> c1?blur=1
        assert.equal(t.elements.card.style.backgroundColor, "#abcdef");
        assert.equal(t.elements.art.getAttribute("src"), "https://img.test/c1.jpg?blur=1");
        t.elements.art.onerror(); // -> raw c1
        t.elements.art.onerror(); // -> exhausted
      }
      assert.equal(t.elements.art.getAttribute("src"), undefined);
      assert.equal(t.elements.art.style.display, "none");
    };
    exhaustCoverFlow();

    // Late onArtworkChanged recovers up to 2 exhausted retry rounds, then stops cleanly until next render()
    t.triggerArtwork();
    assert.equal(t.elements.art.style.display, "block", `${tpl} late onArtworkChanged retry #1 must recover`);
    exhaustCoverFlow();
    t.triggerArtwork();
    assert.equal(t.elements.art.style.display, "block", `${tpl} late onArtworkChanged retry #2 must recover`);
    exhaustCoverFlow();
    t.triggerArtwork();
    assert.equal(t.elements.art.style.display, "none", `${tpl} exhausted artwork retries must cap at 2`);

    // 4) api.artwork() sync throw + partial api.layout + cornerRadius=0 resilience
    t.setArtworkThrows(true);
    t.triggerContent([{ id: 3, type: "tmdb", mediaType: "movie", title: "ArtThrow", posterPath: "https://img.test/ok.jpg", backdropPath: "https://img.test/ok.jpg", genreTitle: "2026 · 科幻" }]);
    assert.equal(t.elements.title.textContent, "ArtThrow");
    assert.equal(t.elements.art.getAttribute("src"), "https://img.test/ok.jpg");

    t.triggerLayout({ width: 240, cornerRadius: 0 });
    assert.equal(t.elements.open.style.borderRadius, "0px", `${tpl} cornerRadius: 0 must be honored`);
    assert.equal(t.elements.focusRing.style.borderRadius, "0px", `${tpl} focusRing cornerRadius: 0 must be honored`);
    assert.ok(!String(t.elements.card.style.height).includes("undefined"), `${tpl} partial api.layout must not produce undefinedpx height`);
    assert.ok(!String(t.elements.epBadge.style.fontSize).includes("NaN"), `${tpl} partial api.layout must not produce NaNpx badge size`);
    assert.equal(t.elements.meta.style.display, "block", `${tpl} partial layout uses valid default height >= 160`);

    t.triggerLayout({ width: 240, height: 140 });
    assert.equal(t.elements.meta.style.display, "none", `${tpl} height < 160 must hide #meta`);
  }

  // --------------------------------------------------------------------------
  // 3. tvOS full 20-module metadata + 17-core sweep + concise subtitle + cross-aspect fallback
  // --------------------------------------------------------------------------
  const tvos = createCatalogSandbox(TVOS_JS);
  const metaTv = tvos.ctx.WidgetMetadata;
  assert.equal(metaTv.id, "jcc.private.cinema.tv");
  assert.ok(!metaTv.globalParams, "tvOS globalParams must be omitted");
  assert.equal(metaTv.modules.length, 20);
  for (const mod of metaTv.modules) {
    assert.equal(typeof tvos.ctx[mod.functionName], "function", `missing tvOS global fn ${mod.functionName}`);
  }

  const [
    tvBanner,
    tvWeekly,
    tvTopRated,
    tvOverseasMovie,
    tvOverseasDrama,
    tvJpKrDrama,
    tvCnDrama,
    tvCnMovie,
    tvHkTw,
    tvOverseasAnime,
    tvCnAnime,
    tvDocAll,
    tvVariety,
    tvOverseasVariety,
    tvKids,
    tvClassic,
    tvUpcoming
  ] = await Promise.all([
    tvos.ctx.homeBanner({}),
    tvos.ctx.weeklyOnAir({}),
    tvos.ctx.recentTopRated({}),
    tvos.ctx.overseasMovieLatest({}),
    tvos.ctx.overseasDramaLatest({}),
    tvos.ctx.jpKrDramaLatest({}),
    tvos.ctx.cnDramaLatest({}),
    tvos.ctx.cnMovieLatest({}),
    tvos.ctx.hkTwLatest({}),
    tvos.ctx.overseasAnimeLatest({}),
    tvos.ctx.cnAnimeLatest({}),
    tvos.ctx.documentaryLatest({ doc_type: "all" }),
    tvos.ctx.cnVarietyLatest({}),
    tvos.ctx.overseasVarietyLatest({}),
    tvos.ctx.kidsAnimationLatest({}),
    tvos.ctx.classicMasterpieces({}),
    tvos.ctx.upcomingReleases({})
  ]);
  for (const mixedList of [tvBanner, tvTopRated, tvHkTw, tvDocAll, tvClassic, tvUpcoming]) {
    assertValidVideoItems(mixedList, { expectMixed: true, expectPlatform: "tvos" });
  }
  for (const singleList of [tvWeekly, tvOverseasMovie, tvOverseasDrama, tvJpKrDrama, tvCnDrama, tvCnMovie, tvOverseasAnime, tvCnAnime, tvVariety, tvOverseasVariety, tvKids]) {
    assertValidVideoItems(singleList, { expectMixed: false, expectPlatform: "tvos" });
  }
  const nightTrackerTv = tvOverseasDrama.find((it) => it.id === 2001);
  assert.ok(nightTrackerTv.genreTitle.startsWith("豆瓣 8.9 · S2全12集 · 昨日更"), `unexpected tvOS genreTitle: ${nightTrackerTv.genreTitle}`);

  // --------------------------------------------------------------------------
  // 4. Pagination, CN exclusion across page >= 2, & category failure non-caching
  // --------------------------------------------------------------------------
  // Page 1 -> Page 2 overseas movie: passes page: 2, skips 1001 (seen on p1), excludes CN 5002 & 5003, keeps 5001
  const movieP1 = await ios.ctx.overseasMovieLatest({ page: 1 });
  const movieP2 = await ios.ctx.overseasMovieLatest({ page: 2 });
  assert.ok(ios.tmdbCalls.some((c) => c.path === "discover/movie" && c.params.page === 2), "must forward page=2 to TMDB");
  const movieP1Ids = new Set(movieP1.map((x) => x.id));
  assert.ok(movieP2.some((x) => x.id === 5001), "overseas page 2 must return 5001");
  assert.ok(!movieP2.some((x) => x.id === 5002 || x.id === 5003), "overseas page 2 must exclude CN movies 5002 and 5003");
  assert.ok(!movieP2.some((x) => movieP1Ids.has(x.id)), "page 2 must deduplicate items already seen on page 1");

  // Documentary mixed page 1 -> page 2 deduplication
  const docP1 = await ios.ctx.documentaryLatest({ doc_type: "all", page: 1 });
  const docP2 = await ios.ctx.documentaryLatest({ doc_type: "all", page: 2 });
  const docP1Ids = new Set(docP1.map((x) => x.id));
  assert.ok(docP2.some((x) => x.id === "tv.6001"), "doc page 2 must return tv.6001");
  assert.ok(!docP2.some((x) => docP1Ids.has(x.id)), "doc page 2 must not duplicate items seen on page 1");

  // Category-level detail failure recovery (must NOT be polluted in CATEGORY_CACHE)
  const catTimeoutBox = createCatalogSandbox(IOS_JS, { failOnceTvId: 2001 });
  const dramaFirst = await catTimeoutBox.ctx.overseasDramaLatest({});
  const item2001First = dramaFirst.find((it) => it.id === 2001);
  assert.ok(item2001First && !item2001First.genreTitle.includes("S2 全12集"), "first call with failed tv detail lacks S2 全12集");
  const dramaSecond = await catTimeoutBox.ctx.overseasDramaLatest({});
  const item2001Second = dramaSecond.find((it) => it.id === 2001);
  assert.ok(item2001Second && item2001Second.genreTitle.includes("S2 全12集") && item2001Second.genreTitle.includes("豆瓣 8.9"), "second call must NOT hit poisoned CATEGORY_CACHE and must recover S2 全12集 + 豆瓣 8.9");

  // --------------------------------------------------------------------------
  // 5. TV episode calibration, Douban pool/circuit/neg-cache, concurrency, & param guards
  // --------------------------------------------------------------------------
  // 5A. TV episode calibration edge cases
  const s3Unmatched = ios.ctx.buildCalibratedTvStatus(
    { season: 3, episode: 2, seasonTotal: 12, isEnded: false, hasFutureNextEp: true, airDate: TODAY },
    { score: 8.5, airedEp: 12, totalEp: 12, isFinished: true, exactSeasonMatch: false },
    false
  );
  assert.equal(s3Unmatched.epLabel, "S3 更至2集", "S1/S2 Douban fallback must NOT overwrite S3 episode count");

  const nullEpOngoing = ios.ctx.buildCalibratedTvStatus(
    { season: 1, seasonTotal: 24, isEnded: false, hasFutureNextEp: false, airDate: TODAY },
    null,
    false
  );
  assert.equal(nullEpOngoing.epLabel, "共24集", "ongoing show with null epNum must output 共24集, not 全24集");

  const epOverTotal = ios.ctx.buildCalibratedTvStatus(
    { season: 1, episode: 12, seasonTotal: 10, isEnded: true, hasFutureNextEp: false, airDate: YEST },
    null,
    false
  );
  assert.equal(epOverTotal.epLabel, "全12集", "finished epNum > seasonTotal must output 全12集");

  const specialTvInfo = await ios.ctx.fetchTvDetailInfo(7001);
  const specialCal = ios.ctx.buildCalibratedTvStatus(specialTvInfo, null, false);
  assert.notEqual(specialCal.episode, 3, "Special S0 episode 3 must NOT mix into S2");
  assert.equal(specialCal.epLabel, "S2 共12集");

  // 5B. Douban pool homonymous collision, bounded size, & cacheSet overwrite preservation
  ios.ctx.upsertDoubanPool("重名测试剧", "", "tv", { score: 8.0, airedEp: 24, totalEp: 24, isFinished: true, year: "2020" });
  ios.ctx.upsertDoubanPool("重名测试剧", "", "tv", { score: 7.5, airedEp: 2, totalEp: null, isFinished: false, year: "2026" });
  const hit2026 = ios.ctx.lookupDoubanPool("重名测试剧", "", "2026", "2026", "tv", 1);
  assert.ok(hit2026 && hit2026.airedEp === 2 && hit2026.isFinished === false, "2020 finished homonym must NOT corrupt 2026 ongoing entry");

  for (let i = 0; i < 2000; i++) {
    ios.ctx.upsertDoubanPool(`批量压测剧_${i}`, "", "tv", { score: 8.1, year: CUR_YEAR });
  }
  const poolSize = ios.evalInSandbox("DOUBAN_POOL_INDEX.size");
  assert.ok(poolSize <= 1500, `DOUBAN_POOL_INDEX must remain bounded <= 1500, got ${poolSize}`);

  const capMap = new Map();
  for (let i = 0; i < 1500; i++) ios.ctx.cacheSet(capMap, `k${i}`, i, 60000);
  ios.ctx.cacheSet(capMap, "k500", 999, 60000);
  assert.equal(capMap.size, 1500, "overwriting existing key at CACHE_MAX_ENTRIES must preserve map size 1500");

  // TV_DETAIL_CACHE deduplicates across variety/non-variety
  const detCallsBefore = ios.tmdbCalls.filter((c) => c.path === "tv/2001").length;
  await ios.ctx.fetchTvDetailInfo(2001);
  const detCallsAfter = ios.tmdbCalls.filter((c) => c.path === "tv/2001").length;
  assert.equal(detCallsAfter, detCallsBefore, "TV_DETAIL_CACHE must serve cached tv/2001 without duplicate request");

  // 5C. IMDb 404/movie_not_found must NOT trip circuit breaker; Channel 3 detail 503 must NOT negative-cache
  for (const tid of ["tt8880001", "tt8880002", "tt8880003", "tt8880004"]) {
    await ios.ctx.fetchDoubanByImdbDirect(tid, "movie");
  }
  const resAfter404s = await ios.ctx.fetchDoubanByImdbDirect("tt8880005", "movie");
  assert.equal(resAfter404s && resAfter404s.score, 8.8, "4 consecutive movie_not_found responses must NOT trip IMDb POST circuit breaker");

  const firstTryDetailFail = await ios.ctx.fetchDoubanPrecision({
    title: "详情超时剧", origTitle: "", imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 1
  });
  assert.equal(firstTryDetailFail, null, "failed Douban detail returns null");
  const secondTryDetailRecover = await ios.ctx.fetchDoubanPrecision({
    title: "详情超时剧", origTitle: "", imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 1
  });
  assert.equal(secondTryDetailRecover && secondTryDetailRecover.score, 8.4, "503 Douban detail failure must NOT write negative cache");

  // 5D. Slow TMDB timeout semaphore holds cap <= 14 under burst
  const slowBox = createCatalogSandbox(IOS_JS, { tmdbDelayMs: 120 });
  const slowResults = await Promise.all(
    Array.from({ length: 40 }, (_, i) => slowBox.ctx.tmdbGetSafe(`movie/${90000 + i}`, {}, 20))
  );
  assert.ok(slowResults.every((r) => r === null), "timed-out calls resolve null quickly");
  assert.ok(slowBox.stats().maxTmdbInFlight <= 14, `semaphore leaked past cap 14 on timeout: ${slowBox.stats().maxTmdbInFlight}`);
  await delay(160);

  // 5E. Param sanitization, null callers, prototype guard, & short-title false-match guard
  assertValidVideoItems(await ios.ctx.overseasMovieLatest(null), { expectMixed: false, expectPlatform: "ios" });
  assertValidVideoItems(await ios.ctx.documentaryLatest(null), { expectMixed: true, expectPlatform: "ios" });
  const paramBox = createCatalogSandbox(IOS_JS);
  await paramBox.ctx.overseasMovieLatest({ page: "abc", min_votes: "" });
  const badParamCall = paramBox.tmdbCalls.find((c) => c.path === "discover/movie");
  assert.ok(badParamCall, "fresh sandbox must dispatch discover/movie");
  assert.equal(badParamCall.params.page, 1, "invalid page must sanitize to 1");
  assert.equal(badParamCall.params["vote_count.gte"], 8, "empty min_votes must keep default 8");

  const callsAfterBadInit = paramBox.tmdbCalls.length;
  await paramBox.ctx.overseasMovieLatest({ min_votes: "abc" });
  await paramBox.ctx.overseasMovieLatest({ min_votes: "-5" });
  assert.equal(paramBox.tmdbCalls.length, callsAfterBadInit, "invalid/negative min_votes must sanitize to default 8 and hit v8 cache");

  const zeroCallsStart = paramBox.tmdbCalls.length;
  await paramBox.ctx.overseasMovieLatest({ min_votes: "0" });
  const zeroCall = paramBox.tmdbCalls.slice(zeroCallsStart).find((c) => c.path === "discover/movie");
  assert.ok(zeroCall && zeroCall.params["vote_count.gte"] === 0, "invalid/negative min_votes must NOT collide with min_votes=0 in CATEGORY_CACHE");

  const protoBanner = await ios.ctx.homeBanner({ category: "toString" });
  assertValidVideoItems(protoBanner, { expectMixed: true, expectPlatform: "ios" });
  assert.equal(ios.ctx.formatGenres(["toString", "constructor", 28, 10759]), "动作", "formatGenres must skip prototype props and dedupe");
  assert.equal(ios.ctx.pickReliableRating(11, 0, 0, 2).score, undefined);
  assert.equal(ios.ctx.pickReliableRating(null, 0.01, 100, 2).score, undefined);
  assert.equal(ios.ctx.pickReliableRating(NaN, 8.1, 50, 2).tag, "TMDB 8.1");
  assert.equal(ios.ctx.safeRatingNum(11), 0, "invalid >10 vote_average must become 0 for ranking");
  const overRatedBuilt = ios.ctx.buildVideoItem(
    { title: "OverRated", raw: { id: 9991, vote_average: 11, vote_count: 200, release_date: DAYS_10_AGO, genre_ids: [18] } },
    "movie",
    null,
    null,
    { today: TODAY, yest: YEST }
  );
  assert.equal(overRatedBuilt._ratingSort, 0, "invalid rating 11 must NOT boost _ratingSort in top_rated");
  assert.equal(overRatedBuilt.item.rating, undefined, "invalid rating 11 must be omitted on VideoItem");
  assert.equal(ios.ctx.titleMatchStrength("Italian Job", "It", ""), 0, "short prefix 'It' must not match 'Italian Job'");
  assert.equal(ios.ctx.titleMatchStrength("英雄本色", "英雄", ""), 0, "short CJK '英雄' must not match '英雄本色'");

  // --------------------------------------------------------------------------
  // 6. Distribution & .fwd subscription index verification
  // --------------------------------------------------------------------------
  const distDir = DIST_DIR;
  const fwdPath = path.join(distDir, "cinema.fwd");
  const iconPath = path.join(distDir, "icon.png");
  const iosRexPath = path.join(distDir, "jcc-private-cinema-iOS.rex");
  const iosStandardRexPath = path.join(distDir, "jcc-private-cinema-iOS-standard.rex");
  const tvosRexPath = path.join(distDir, "jcc-private-cinema-tvOS.rex");
  const iosLiteRexPath = path.join(distDir, "jcc-private-cinema-iOS-lite.rex");
  const iosStandardLiteRexPath = path.join(distDir, "jcc-private-cinema-iOS-standard-lite.rex");
  const tvosLiteRexPath = path.join(distDir, "jcc-private-cinema-tvOS-lite.rex");
  assert.ok(fs.existsSync(fwdPath), "dist/cinema.fwd missing");
  assert.ok(fs.existsSync(iconPath), "dist/icon.png missing");
  assert.ok(fs.existsSync(iosRexPath), "dist/jcc-private-cinema-iOS.rex missing");
  assert.ok(fs.existsSync(iosStandardRexPath), "dist/jcc-private-cinema-iOS-standard.rex missing");
  assert.ok(fs.existsSync(tvosRexPath), "dist/jcc-private-cinema-tvOS.rex missing");
  assert.ok(fs.existsSync(iosLiteRexPath), "dist/jcc-private-cinema-iOS-lite.rex missing");
  assert.ok(fs.existsSync(iosStandardLiteRexPath), "dist/jcc-private-cinema-iOS-standard-lite.rex missing");
  assert.ok(fs.existsSync(tvosLiteRexPath), "dist/jcc-private-cinema-tvOS-lite.rex missing");
  const oldVersionedRex = fs.readdirSync(distDir).filter((f) => /^jcc-private-cinema-v.*\.rex$/.test(f));
  assert.equal(oldVersionedRex.length, 0, `unexpected versioned .rex artifacts left in dist/: ${oldVersionedRex.join(", ")}`);
  const iconHeader = fs.readFileSync(iconPath).subarray(0, 8);
  assert.equal(iconHeader.toString("hex"), "89504e470d0a1a0a", "dist/icon.png must have valid PNG header");
  const customIconPath = path.join(BASE_DIR, "src", "icon.png");
  if (fs.existsSync(customIconPath)) {
    assert.ok(fs.readFileSync(iconPath).equals(fs.readFileSync(customIconPath)), "dist/icon.png must match src/icon.png");
  }

  const fwd = JSON.parse(fs.readFileSync(fwdPath, "utf8"));
  assert.ok(Array.isArray(fwd.widgets) && fwd.widgets.length === 2, "cinema.fwd must list 2 widgets");
  assert.equal(fwd.icon, `${EXPECTED_BASE_URL}/icon.png`);
  assert.equal(metaIos.icon, `${EXPECTED_BASE_URL}/icon.png`);
  assert.equal(metaTv.icon, `${EXPECTED_BASE_URL}/icon.png`);
  const fwdIos = fwd.widgets.find((w) => w.id === "jcc.private.cinema");
  const fwdTvos = fwd.widgets.find((w) => w.id === "jcc.private.cinema.tv");
  assert.ok(fwdIos && fwdIos.version === metaIos.version && fwdIos.url === `${EXPECTED_BASE_URL}/jcc.private.cinema.js`);
  assert.ok(fwdTvos && fwdTvos.version === metaTv.version && fwdTvos.url === `${EXPECTED_BASE_URL}/jcc.private.cinema.tv.js`);

  // --------------------------------------------------------------------------
  // 7. v1.2.4 cross-review regressions (High #1-#3, Medium #4-#7, Core Low)
  // --------------------------------------------------------------------------
  // 7A. Douban pool homonym / unrated S2 / precision S2 / Stage 1B no-fallback
  const poolBox = createCatalogSandbox(IOS_JS);
  // Warm ONLY 2020 finished homonym -> 2026 lookup must return null
  poolBox.ctx.upsertDoubanPool("同年异季测试", "", "tv", { score: 8.0, airedEp: 24, totalEp: 24, isFinished: true, year: "2020" });
  assert.equal(poolBox.ctx.lookupDoubanPool("同年异季测试", "", "2026", "2026", "tv", 1), null, "2026 show must NOT inherit 2020 homonym episodes");
  // Writing 2026 entry must NOT evict 2020 entry
  poolBox.ctx.upsertDoubanPool("同年异季测试", "", "tv", { score: 7.4, airedEp: 3, totalEp: null, isFinished: false, year: "2026" });
  const pool2020 = poolBox.ctx.lookupDoubanPool("同年异季测试", "", "2020", "2020", "tv", 1);
  const pool2026 = poolBox.ctx.lookupDoubanPool("同年异季测试", "", "2026", "2026", "tv", 1);
  assert.ok(pool2020 && pool2020.airedEp === 24 && pool2020.isFinished === true, "2026 upsert must preserve 2020 homonym bucket");
  assert.ok(pool2026 && pool2026.airedEp === 3 && pool2026.isFinished === false, "2026 lookup must return 2026 bucket");

  // Unrated/rated S2 non-strict base key must NOT overwrite S1 strict entry ("三体")
  poolBox.ctx.upsertDoubanPool("三体", "", "tv", { score: 8.7, airedEp: 30, totalEp: 30, isFinished: true, year: "2023" });
  poolBox.ctx.upsertDoubanPool("三体 第2季", "", "tv", { score: null, airedEp: 4, totalEp: 20, isFinished: false, year: "2026", inHotPool: true });
  poolBox.ctx.upsertDoubanPool("三体 第2季", "", "tv", { score: 8.5, airedEp: 4, totalEp: 20, isFinished: false, year: "2023", inHotPool: true });
  const santiS1 = poolBox.ctx.lookupDoubanPool("三体", "", "2023", "2023", "tv", 1);
  assert.ok(santiS1 && santiS1.score === 8.7 && santiS1.totalEp === 30 && santiS1.isFinished === true && santiS1.exactSeasonMatch === true, "S2 upserts must NEVER overwrite S1 strict entry");

  // Precision S2 upsert uses season suffix & never leaks unseasoned origTitle
  const s2PrecBox = createCatalogSandbox(IOS_JS, {
    onHttpGet: async (url) => {
      if (url.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
      if (url.includes("subject_suggest")) {
        return { status: 200, data: [{ id: "36001", title: "暗夜追凶 第二季", year: CUR_YEAR, episode: "12" }] };
      }
      if (url.includes("subject_abstract?subject_id=36001")) {
        return { status: 200, data: { subject: { title: "暗夜追凶 第二季", rate: "8.9", episodes_count: "12" } } };
      }
      if (url.includes("rexxar/api/v2/tv/36001")) {
        return { status: 200, data: { id: "36001", title: "暗夜追凶 第二季", rating: { value: 8.9, count: 3200 }, episodes_info: "全12集" } };
      }
    }
  });
  const s2Precision = await s2PrecBox.ctx.fetchDoubanPrecision({
    title: "暗夜追凶", origTitle: "Night Tracker", imdbId: "", firstYear: PREV_2_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2
  });
  assert.ok(s2Precision && s2Precision.exactSeasonMatch === true && s2Precision.totalEp === 12 && s2Precision.isFinished === true);
  const s1AfterS2Precision = s2PrecBox.ctx.lookupDoubanPool("暗夜追凶", "Night Tracker", PREV_2_YEAR, PREV_2_YEAR, "tv", 1);
  assert.ok(!s1AfterS2Precision || (!s1AfterS2Precision.totalEp && !s1AfterS2Precision.exactSeasonMatch), "precision S2 upsert must NOT leak S2 episodes into S1/unseasoned lookup");
  const s2FromPool = s2PrecBox.ctx.lookupDoubanPool("暗夜追凶", "Night Tracker", PREV_2_YEAR, CUR_YEAR, "tv", 2);
  assert.ok(s2FromPool && s2FromPool.exactSeasonMatch === true && s2FromPool.totalEp === 12 && s2FromPool.isFinished === true, "precision S2 upsert must hit exact S2 pool key");

  // Stage 1B narrowed airDate + season=2 must drop Stage 1A wide-year pool hit (no || c.dbInfo)
  const stage1bBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: (apiPath) => {
      if (apiPath === "discover/tv") {
        return {
          results: [{
            id: 9201,
            name: "同名老新剧",
            original_name: "Twin Show",
            first_air_date: `${PREV_4_YEAR}-01-01`,
            popularity: 200,
            vote_average: 8.1,
            vote_count: 60,
            genre_ids: [18],
            origin_country: ["US"],
            poster_path: "/t9201_p.jpg",
            backdrop_path: "/t9201_b.jpg",
            overview: "Stage 1B 收窄年份验证"
          }]
        };
      }
      if (apiPath === "tv/9201") {
        return {
          id: 9201,
          name: "同名老新剧",
          original_name: "Twin Show",
          status: "Returning Series",
          first_air_date: `${PREV_4_YEAR}-01-01`,
          last_episode_to_air: { season_number: 2, episode_number: 4, air_date: `${PREV_2_YEAR}-05-01` },
          next_episode_to_air: { season_number: 2, episode_number: 5, air_date: TOMORROW },
          seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 12 }],
          number_of_episodes: 22,
          external_ids: {},
          images: { backdrops: [], posters: [] }
        };
      }
    }
  });
  stage1bBox.ctx.upsertDoubanPool("同名老新剧", "", "tv", { score: 9.0, airedEp: 10, totalEp: 10, isFinished: true, year: CUR_YEAR, inHotPool: true });
  const stage1bRes = await stage1bBox.ctx.overseasDramaLatest({ page: 1 });
  const s9201 = stage1bRes.find((x) => x.id === 9201);
  assert.ok(s9201 && s9201.genreTitle.includes("S2 更至4集") && !s9201.genreTitle.includes("全10集"), `Stage 1B must NOT keep Stage 1A homonym poolHit, got ${s9201 && s9201.genreTitle}`);

  // 7B. Concurrent & out-of-order pagination, single-page TTL, and detail-failure seen recording
  const makePageMovieOrTv = (id, name, mt = "tv") => (mt === "tv"
    ? { id, name, original_name: name, first_air_date: YEST, popularity: 150, vote_average: 8.2, vote_count: 50, genre_ids: [99], origin_country: ["GB"], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` }
    : { id, title: name, original_title: name, release_date: YEST, popularity: 150, vote_average: 8.2, vote_count: 50, genre_ids: [99], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` });
  const concSingleBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/tv") {
        if (Number(params.page) === 1) {
          await delay(90);
          return { results: [makePageMovieOrTv(2001, "剧A"), makePageMovieOrTv(2003, "重叠剧")] };
        }
        await delay(5);
        return { results: [makePageMovieOrTv(2003, "重叠剧"), makePageMovieOrTv(6001, "剧B")] };
      }
    }
  });
  const [concP1, concP2] = await Promise.all([
    concSingleBox.ctx.overseasDramaLatest({ page: 1 }),
    concSingleBox.ctx.overseasDramaLatest({ page: 2 })
  ]);
  assert.deepEqual(Array.from(concP1, (x) => x.id), [2001, 2003]);
  assert.deepEqual(Array.from(concP2, (x) => x.id), [6001], "concurrent p2 must wait for p1 and exclude p1 IDs");
  assert.deepEqual(Array.from(await concSingleBox.ctx.overseasDramaLatest({ page: 2 }), (x) => x.id), [6001]);

  const concMixBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/tv") {
        if (Number(params.page) === 1) {
          await delay(90);
          return { results: [makePageMovieOrTv(2003, "重叠纪录剧", "tv")] };
        }
        await delay(5);
        return { results: [makePageMovieOrTv(2003, "重叠纪录剧", "tv"), makePageMovieOrTv(6001, "新纪录剧", "tv")] };
      }
      if (apiPath === "discover/movie") {
        if (Number(params.page) === 1) {
          await delay(90);
          return { results: [makePageMovieOrTv(1003, "重叠纪录片", "movie")] };
        }
        await delay(5);
        return { results: [makePageMovieOrTv(1003, "重叠纪录片", "movie"), makePageMovieOrTv(5001, "新纪录片", "movie")] };
      }
    }
  });
  const [mixP1, mixP2] = await Promise.all([
    concMixBox.ctx.documentaryLatest({ doc_type: "all", page: 1 }),
    concMixBox.ctx.documentaryLatest({ doc_type: "all", page: 2 })
  ]);
  const mixP1Set = new Set(mixP1.map((x) => x.id));
  assert.ok(!mixP2.some((x) => mixP1Set.has(x.id)), "mixed concurrent p2 must not duplicate mixed p1 items");
  assert.ok(!(await concMixBox.ctx.documentaryLatest({ doc_type: "all", page: 2 })).some((x) => mixP1Set.has(x.id)));

  // Out-of-order sequential: p2 first -> p1 -> p2 again (must invalidate old p2 cache!)
  const oooBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: (apiPath, params) => {
      if (apiPath === "discover/tv") {
        if (Number(params.page) === 1) return { results: [makePageMovieOrTv(2001, "剧A"), makePageMovieOrTv(2003, "重叠剧")] };
        return { results: [makePageMovieOrTv(2003, "重叠剧"), makePageMovieOrTv(6001, "剧B")] };
      }
    }
  });
  assert.equal((await oooBox.ctx.overseasDramaLatest({ page: 2 })).some((x) => x.id === 2003), true);
  assert.equal((await oooBox.ctx.overseasDramaLatest({ page: 1 })).some((x) => x.id === 2003), true);
  assert.deepEqual(Array.from(await oooBox.ctx.overseasDramaLatest({ page: 2 }), (x) => x.id), [6001], "p1 write must invalidate stale cached p2");

  // Single-page TTL independence (p2 must NOT extend p1 TTL)
  const ttlKey = "cat:overseasDrama:tv:v5:hot_recent";
  const oldP1Ts = Date.now() - (5 * 60 * 1000);
  oooBox.ctx.recordPageSeenIds(ttlKey, 1, [2001, 2003], oldP1Ts);
  oooBox.ctx.recordPageSeenIds(ttlKey, 2, [6001], Date.now());
  const p1TsAfterP2 = oooBox.evalInSandbox(`CATEGORY_PAGE_SEEN.get(${JSON.stringify(ttlKey)}).pages.get(1).ts`);
  assert.equal(p1TsAfterP2, oldP1Ts, "recording p2 must NOT extend p1 timestamp");
  oooBox.evalInSandbox(`CATEGORY_PAGE_SEEN.get(${JSON.stringify(ttlKey)}).pages.get(1).ts = Date.now() - (CATEGORY_TTL_MS + 1000);`);
  const p3Seen = oooBox.ctx.getPriorSeenIds(ttlKey, 3);
  assert.equal(p3Seen.has(2001), false, "expired p1 IDs must drop after 10m");
  assert.equal(p3Seen.has(6001), true, "fresh p2 IDs must remain active");

  // Detail failure on p1 still records returned IDs for p2, without caching degraded p1
  const failDetPageBox = createCatalogSandbox(IOS_JS, {
    failOnceTvId: 2001,
    onTmdbGet: (apiPath, params) => {
      if (apiPath === "discover/tv") {
        if (Number(params.page) === 1) return { results: [makePageMovieOrTv(2001, "暗夜追凶")] };
        return { results: [makePageMovieOrTv(2001, "暗夜追凶"), makePageMovieOrTv(6001, "剧B")] };
      }
    }
  });
  const fP1 = await failDetPageBox.ctx.overseasDramaLatest({ page: 1 });
  assert.ok(fP1.some((x) => x.id === 2001) && !fP1[0].genreTitle.includes("S2 全12集"));
  const fP2 = await failDetPageBox.ctx.overseasDramaLatest({ page: 2 });
  assert.deepEqual(Array.from(fP2, (x) => x.id), [6001], "p2 must exclude IDs already returned by degraded p1");
  const fP1Retry = await failDetPageBox.ctx.overseasDramaLatest({ page: 1 });
  assert.ok(fP1Retry[0].genreTitle.includes("S2 全12集"), "degraded p1 must NOT poison CATEGORY_CACHE");

  // 7C. Douban GET 403/429 queued storm short-circuit inside DOUBAN_GATE
  const stormBox = createCatalogSandbox(IOS_JS, {
    onHttpGet: async () => {
      await delay(30);
      return { status: 403, data: {} };
    }
  });
  const stormRes = await Promise.all(
    Array.from({ length: 15 }, (_, i) => stormBox.ctx.doubanRequestRaw("GET", `https://movie.douban.com/j/subject_abstract?subject_id=${10000 + i}`))
  );
  assert.ok(stormRes.every((r) => !r.ok && r.rateLimited), "all queued GETs should abort with rateLimited after first wave 403");
  assert.ok(stormBox.httpCalls.length <= 5, `403 backoff inside DOUBAN_GATE must cap wave to <= 5 requests, got ${stormBox.httpCalls.length}`);
  assert.equal(stormBox.evalInSandbox("DOUBAN_GET_LIMIT_STREAK"), 1, "single wave 403 must increment DOUBAN_GET_LIMIT_STREAK only once");

  // 7D. Channel 1 & Channel 3 partial failure must NOT write negative cache
  let partialMode = "fail";
  const negCacheBox = createCatalogSandbox(IOS_JS, {
    onHttpGet: async (url) => {
      await delay(2);
      if (url.includes("subject_abstract?subject_id=1810001")) {
        return { status: 200, data: { subject: { title: "部分失败剧A", rate: "" } } };
      }
      if (url.includes("rexxar/api/v2/") && url.includes("1810001")) {
        return partialMode === "fail"
          ? { status: 503, data: {} }
          : { status: 200, data: { id: "1810001", title: "部分失败剧A", rating: { value: 8.6, count: 1000 }, episodes_info: "全10集" } };
      }
      if (url.includes("subject_abstract?subject_id=1810003") || (url.includes("rexxar/api/v2/") && url.includes("1810003"))) {
        return partialMode === "fail"
          ? { status: 503, data: {} }
          : { status: 200, data: { subject: { title: "部分失败剧C", rate: "8.9" }, id: "1810003", title: "部分失败剧C", rating: { value: 8.9, count: 800 } } };
      }
      if (url.includes("subject_suggest?q=" + encodeURIComponent("变体失败剧 第2季"))) {
        return { status: 200, data: [] };
      }
      if (url.includes("subject_suggest?q=" + encodeURIComponent("变体失败剧"))) {
        return partialMode === "fail"
          ? { status: 503, data: {} }
          : { status: 200, data: [{ id: "1810002", title: "变体失败剧", year: CUR_YEAR }] };
      }
      if (url.includes("subject_abstract?subject_id=1810002") || (url.includes("rexxar/api/v2/") && url.includes("1810002"))) {
        return { status: 200, data: { subject: { title: "变体失败剧", rate: "8.3" }, id: "1810002", title: "变体失败剧", rating: { value: 8.3, count: 900 } } };
      }
    },
    onHttpPost: async (url) => {
      await delay(2);
      if (url.includes("tt81003")) {
        return { status: 200, data: { id: "https://movie.douban.com/subject/1810003/", title: "部分失败剧C", rating: { average: "0" } } };
      }
    }
  });
  assert.equal(await negCacheBox.ctx.fetchDoubanDetailBySubjectId("1810001", "tv"), null, "abstract empty + Rexxar 503 must return null, not confirmedEmpty");
  assert.equal(await negCacheBox.ctx.fetchDoubanPrecision({ title: "变体失败剧", origTitle: "", imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2 }), null);
  assert.equal(await negCacheBox.ctx.fetchDoubanPrecision({ title: "部分失败剧C", origTitle: "", imdbId: "tt81003", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "movie", seasonNum: 1 }), null);
  partialMode = "recover";
  const recA = await negCacheBox.ctx.fetchDoubanDetailBySubjectId("1810001", "tv");
  const recB = await negCacheBox.ctx.fetchDoubanPrecision({ title: "变体失败剧", origTitle: "", imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2 });
  const recC = await negCacheBox.ctx.fetchDoubanPrecision({ title: "部分失败剧C", origTitle: "", imdbId: "tt81003", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "movie", seasonNum: 1 });
  assert.equal(recA && recA.score, 8.6);
  assert.equal(recB && recB.score, 8.3, "Channel 3 variant 503 must NOT write negative cache");
  assert.equal(recC && recC.score, 8.9, "Channel 1 detail 503 must NOT be masked as confirmedEmpty by empty suggest");

  // 7E. Overseas movie page >= 2 CN page=1 exclusion, widerQuery retroactive prune, fail-closed & backfill
  let fail9504Once = true;
  const mvTopRaw = [
    { id: 9501, title: "高分隐藏国产片", original_title: "Hidden CN", release_date: DAYS_10_AGO, popularity: 120, vote_average: 9.0, vote_count: 50, genre_ids: [18], poster_path: "/m9501.jpg", backdrop_path: "/b9501.jpg" },
    { id: 9503, title: "第一页国产大片", original_title: "CN Top1", release_date: DAYS_10_AGO, popularity: 115, vote_average: 8.9, vote_count: 50, genre_ids: [18], poster_path: "/m9503.jpg", backdrop_path: "/b9503.jpg" },
    { id: 9504, title: "详情超时海外片", original_title: "Timeout Movie", release_date: DAYS_10_AGO, popularity: 110, vote_average: 8.8, vote_count: 50, genre_ids: [18], poster_path: "/m9504.jpg", backdrop_path: "/b9504.jpg" }
  ];
  for (let id = 9505; id <= 9514; id++) {
    mvTopRaw.push({ id, title: `海外片_${id}`, original_title: `Overseas ${id}`, release_date: DAYS_10_AGO, popularity: 100 - (id - 9505), vote_average: 8.7 - (id - 9505) * 0.05, vote_count: 40, genre_ids: [18], poster_path: `/m${id}.jpg`, backdrop_path: `/b${id}.jpg` });
  }
  const mvWiderExtra = [];
  for (let id = 9515; id <= 9526; id++) {
    mvWiderExtra.push({ id, title: `补位海外片_${id}`, original_title: `Backfill ${id}`, release_date: DAYS_10_AGO, popularity: 80 - (id - 9515), vote_average: 7.5 - (id - 9515) * 0.05, vote_count: 35, genre_ids: [18], poster_path: `/m${id}.jpg`, backdrop_path: `/b${id}.jpg` });
  }
  const mvCnBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/movie") {
        const isWider = Boolean(params["primary_release_date.gte"] && params["primary_release_date.gte"] < DAYS_120_AGO);
        if (params.with_origin_country === "CN") {
          if (isWider && Number(params.page) === 2) return { results: [{ id: 9501 }] };
          if (!isWider && Number(params.page) === 1) return { results: [{ id: 9503 }] };
          return { results: [] };
        }
        if (params.sort_by === "vote_average.desc") return { results: mvTopRaw };
        if (isWider) return { results: mvWiderExtra };
        return { results: [] };
      }
      if (apiPath.startsWith("movie/")) {
        const id = Number(apiPath.split("/")[1]);
        if (id === 9504 && fail9504Once) {
          fail9504Once = false;
          throw new Error("simulated timeout for 9504");
        }
        if (id === 9501 || id === 9503) {
          return { id, title: "国产漏网片", original_title: "CN", release_date: DAYS_10_AGO, origin_country: ["CN"], vote_average: 9.0, vote_count: 50, imdb_id: "", images: { backdrops: [], posters: [] } };
        }
        return { id, title: `海外_${id}`, original_title: `OS ${id}`, release_date: DAYS_10_AGO, origin_country: ["US"], vote_average: 8.0, vote_count: 40, imdb_id: "", images: { backdrops: [], posters: [] } };
      }
    }
  });
  const mvP2Res = await mvCnBox.ctx.overseasMovieLatest({ page: 2, sort_mode: "top_rated" });
  assert.ok(mvCnBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params.with_origin_country === "CN" && c.params.page === 1), "overseas movie page>=2 must query CN page=1");
  assert.ok(!mvP2Res.some((x) => x.id === 9501 || x.id === 9503 || x.id === 9504), "must prune widerQuery CN 9501, CN-p1 9503, and unverified timed-out 9504");
  assert.equal(mvP2Res.length, 20, "must backfill dropped/CN slots up to 20 overseas movies");
  assert.ok(mvP2Res.some((x) => x.id === 9524), "backfill must promote candidate #21+ (9524)");
  const mvP2Retry = await mvCnBox.ctx.overseasMovieLatest({ page: 2, sort_mode: "top_rated" });
  assert.ok(mvP2Retry.some((x) => x.id === 9504), "detail timeout on 9504 must skip CATEGORY_CACHE and recover on retry");

  // 7F. TV season scan failure non-caching + nextEp cross-season + S0 & unaired S3 + Douban isFinished vs future schedule
  let seasonFail9601 = true;
  const tvEdgeBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: (apiPath) => {
      if (apiPath === "tv/9601") {
        return {
          id: 9601, name: "分季扫描失败剧", status: "Returning Series", first_air_date: YEST,
          last_episode_to_air: { season_number: 1, episode_number: 6, air_date: YEST },
          next_episode_to_air: { season_number: 1, episode_number: 7, air_date: TODAY },
          seasons: [{ season_number: 1, episode_count: 12 }], number_of_episodes: 12,
          external_ids: {}, images: { backdrops: [], posters: [] }
        };
      }
      if (apiPath === "tv/9601/season/1") {
        if (seasonFail9601) {
          seasonFail9601 = false;
          throw new Error("season timeout");
        }
        return { episodes: Array.from({ length: 8 }, (_, idx) => ({ episode_number: idx + 1, air_date: TODAY })) };
      }
      if (apiPath === "tv/9602") {
        // S2 completed 12/12, future S3E1 scheduled -> S2 must still be S2 全12集!
        return {
          id: 9602, name: "跨季待播剧", status: "Returning Series", first_air_date: `${PREV_2_YEAR}-01-01`,
          last_episode_to_air: { season_number: 2, episode_number: 12, air_date: DAYS_20_AGO },
          next_episode_to_air: { season_number: 3, episode_number: 1, air_date: TOMORROW },
          seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 12 }, { season_number: 3, episode_count: 12 }],
          external_ids: {}, images: { backdrops: [], posters: [] }
        };
      }
      if (apiPath === "tv/9603") {
        // Regular S2E8 (yesterday) must NOT be replaced by S0E1 special (today)
        return {
          id: 9603, name: "特别篇同日剧", status: "Returning Series", first_air_date: `${PREV_1_YEAR}-01-01`,
          last_episode_to_air: { season_number: 2, episode_number: 8, air_date: YEST },
          next_episode_to_air: { season_number: 0, episode_number: 1, air_date: TODAY },
          seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 12 }],
          external_ids: {}, images: { backdrops: [], posters: [] }
        };
      }
      if (apiPath === "tv/9603/season/2") {
        return { episodes: Array.from({ length: 8 }, (_, idx) => ({ episode_number: idx + 1, air_date: YEST })) };
      }
      if (apiPath === "tv/9604") {
        // lastEp is S0, S3 has future air_date -> must pick aired S2, NOT unaired S3
        return {
          id: 9604, name: "特别篇与未来季剧", status: "Returning Series", first_air_date: `${PREV_2_YEAR}-01-01`,
          last_episode_to_air: { season_number: 0, episode_number: 2, air_date: YEST },
          next_episode_to_air: { season_number: 3, episode_number: 1, air_date: `${NEXT_1_YEAR}-01-01` },
          seasons: [
            { season_number: 1, episode_count: 10, air_date: `${PREV_2_YEAR}-01-01` },
            { season_number: 2, episode_count: 12, air_date: `${PREV_1_YEAR}-02-01` },
            { season_number: 3, episode_count: 8, air_date: `${NEXT_1_YEAR}-01-01` }
          ],
          external_ids: {}, images: { backdrops: [], posters: [] }
        };
      }
      if (apiPath === "tv/9604/season/2") {
        return { episodes: Array.from({ length: 12 }, (_, idx) => ({ episode_number: idx + 1, air_date: `${PREV_1_YEAR}-03-01` })) };
      }
    }
  });
  const tv9601Partial = await tvEdgeBox.ctx.fetchTvDetailInfo(9601);
  assert.ok(tv9601Partial && tv9601Partial._partial === true && tv9601Partial.episode === 7);
  const tv9601Recovered = await tvEdgeBox.ctx.fetchTvDetailInfo(9601);
  assert.ok(tv9601Recovered && !tv9601Recovered._partial && tv9601Recovered.episode === 8, "failed season scan must NOT cache degraded tv/9601");

  const builtPartialVideo = tvEdgeBox.ctx.buildVideoItem(
    { raw: { id: 9601, genre_ids: [18] }, title: "分季扫描失败剧" },
    "tv", tv9601Partial, null, { today: TODAY, yest: YEST }
  );
  assert.equal(builtPartialVideo.item._partial, undefined, "_partial must NEVER leak onto VideoItem");

  const tv9602Info = await tvEdgeBox.ctx.fetchTvDetailInfo(9602);
  assert.equal(tv9602Info.hasFutureNextEp, false, "future nextEp in S3 must NOT set hasFutureNextEp for S2");
  assert.equal(tvEdgeBox.ctx.buildCalibratedTvStatus(tv9602Info, null, false).epLabel, "S2 全12集");

  const tv9603Info = await tvEdgeBox.ctx.fetchTvDetailInfo(9603);
  assert.equal(tv9603Info.season, 2);
  assert.equal(tv9603Info.episode, 8, "today S0 nextEp must NOT clobber regular S2E8");

  const tv9604Info = await tvEdgeBox.ctx.fetchTvDetailInfo(9604);
  assert.equal(tv9604Info.season, 2, "must select aired S2 instead of unaired future S3");
  assert.equal(tv9604Info.episode, 12);

  const sameSeasonScheduled = tvEdgeBox.ctx.buildCalibratedTvStatus(
    { season: 1, episode: 4, seasonTotal: 12, isEnded: false, hasFutureNextEp: true, airDate: TODAY },
    { score: 8.5, airedEp: 4, totalEp: 12, isFinished: true, exactSeasonMatch: true },
    false
  );
  assert.equal(sameSeasonScheduled.epLabel, "更至4集", "Douban isFinished must NOT override active same-season future schedule");

  // 7G. IMDb POST HTTP 400 + code 5000 vs HTTP 500 circuit breaker, plus Core Low checks
  let imdbPostMode = "400_5000";
  const imdbBox = createCatalogSandbox(IOS_JS, {
    onHttpPost: async (url) => {
      if (url.includes("tt8880005")) {
        return { status: 200, data: { id: "https://api.douban.com/v2/movie/8880005", rating: { average: "8.8", numRaters: 2000 } } };
      }
      if (imdbPostMode === "400_5000") return { status: 400, data: { code: 5000, msg: "movie_not_found" } };
      if (imdbPostMode === "200_5000") return { status: 200, data: { code: 5000, msg: "movie_not_found" } };
      if (imdbPostMode === "500") return { status: 500, data: { code: 999, msg: "internal_error" } };
    }
  });
  for (const mode of ["400_5000", "200_5000"]) {
    imdbPostMode = mode;
    for (let i = 1; i <= 4; i++) await imdbBox.ctx.fetchDoubanByImdbDirect(`tt888100${i}`, "movie");
    const okAfterNotFound = await imdbBox.ctx.fetchDoubanByImdbDirect("tt8880005", "movie");
    assert.equal(okAfterNotFound && okAfterNotFound.score, 8.8, `IMDb POST ${mode} x4 must NOT trip circuit`);
  }
  imdbPostMode = "500";
  for (let i = 1; i <= 4; i++) await imdbBox.ctx.fetchDoubanByImdbDirect(`tt888200${i}`, "movie");
  const postsBeforeCircuitSkip = imdbBox.httpCalls.filter((c) => c.method === "POST").length;
  await imdbBox.ctx.fetchDoubanByImdbDirect("tt8880005", "movie");
  const postsAfterCircuitSkip = imdbBox.httpCalls.filter((c) => c.method === "POST").length;
  assert.equal(postsAfterCircuitSkip, postsBeforeCircuitSkip, "4 real HTTP 500 responses must trip 30m IMDb POST circuit");

  assert.equal(ios.ctx.titleMatchStrength("阿尔法：起源", "阿尔法", ""), 2, "titleMatchStrength must prefer exact key(2) over prefix(1)");
  assert.equal(ios.ctx.titleMatchStrength("It: Chapter Two", "It", ""), 0, "extractMainBeforeColon must NOT match short <4 non-CJK prefix");
  assert.equal(ios.ctx.parseSafePage(501), 1, "parseSafePage > 500 must sanitize to 1");
  assert.equal(ios.ctx.parseSafeMinVotes("0x10", 8), 8, "parseSafeMinVotes must reject non-decimal hex strings");

  // tvOS log prefix check (captures error without polluting stderr)
  const tvErrBox = createCatalogSandbox(TVOS_JS, { captureErrors: true });
  assert.equal(tvErrBox.evalInSandbox("LOG_PREFIX"), "[jcc.private.cinema.tv]");
  await assert.rejects(() => tvErrBox.ctx.overseasMovieLatest({
    get min_votes() { throw new Error("simulated tvos crash"); }
  }));
  assert.ok(
    tvErrBox.errorLogs.some((ln) => ln.includes("[jcc.private.cinema.tv][overseasMovieLatest]")),
    `tvOS error log must use [jcc.private.cinema.tv], got: ${tvErrBox.errorLogs.join(" | ")}`
  );

  // --------------------------------------------------------------------------
  // 8. v1.3.0 regressions (8A ranking, 8B wider/month, 8C region, 8D S2+, 8E storage)
  // --------------------------------------------------------------------------
  const emptyDoubanGet = async (url) => {
    if (url.includes("m.douban.com/rexxar/api/v2/tv/recommend") || url.includes("m.douban.com/rexxar/api/v2/movie/recommend")) {
      return { status: 200, data: { items: [] } };
    }
    if (url.includes("m.douban.com/rexxar/api/v2/subject_collection/")) {
      return { status: 200, data: { subject_collection_items: [] } };
    }
    if (url.includes("movie.douban.com/j/search_subjects")) {
      return { status: 200, data: { subjects: [] } };
    }
    if (url.includes("m.douban.com/rexxar/api/v2/search/weixin")) {
      return { status: 200, data: { subjects: { items: [] } } };
    }
    if (url.includes("movie.douban.com/j/subject_suggest")) {
      return { status: 200, data: [] };
    }
    return { status: 200, data: {} };
  };
  const emptyImdbPost = async () => ({ status: 404, data: { code: 5000, msg: "movie_not_found" } });

  // 8A. Old-series decay, active high-rated old IP protection, exemptions, boundaries, top-20 fresh protection
  const scoreBox = createCatalogSandbox(IOS_JS);
  const simpsonsScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 80, vote_count: 10000, vote_average: 8.0, first_air_date: "1989-12-17" },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasAnime", det: null }
  );
  const freshAnimeScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 80, vote_count: 120, vote_average: 7.5, first_air_date: DAYS_20_AGO },
    "tv", null, DAYS_20_AGO, TODAY, { catKey: "overseasAnime", det: null }
  );
  assert.ok(freshAnimeScore > simpsonsScore, `fresh seasonal anime (${freshAnimeScore}) must outrank 1989 high-vote show (${simpsonsScore})`);

  const ahsScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 75, vote_count: 6000, vote_average: 7.8, first_air_date: "2011-10-05" },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  const freshDramaScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 75, vote_count: 100, vote_average: 7.8, first_air_date: DAYS_20_AGO },
    "tv", null, DAYS_20_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  assert.ok(freshDramaScore > ahsScore, `fresh drama (${freshDramaScore}) must outrank 2011 series (${ahsScore})`);

  const activeOldIp = scoreBox.ctx.computeHotRecentScore(
    { popularity: 80, vote_count: 5000, vote_average: 8.7, first_air_date: "1999-10-20" },
    "tv", { score: 8.8 }, DAYS_10_AGO, TODAY, { catKey: "overseasAnime", det: { airDate: DAYS_10_AGO, episode: 1125 } }
  );
  const staleOldIp = scoreBox.ctx.computeHotRecentScore(
    { popularity: 80, vote_count: 5000, vote_average: 8.7, first_air_date: "1999-10-20" },
    "tv", { score: 8.8 }, DAYS_10_AGO, TODAY, { catKey: "overseasAnime", det: { airDate: bjDateShift(-25), episode: 1123 } }
  );
  const futureDetOldIp = scoreBox.ctx.computeHotRecentScore(
    { popularity: 80, vote_count: 5000, vote_average: 8.7, first_air_date: "1999-10-20" },
    "tv", { score: 8.8 }, DAYS_10_AGO, TODAY, { catKey: "overseasAnime", det: { airDate: TOMORROW, episode: 1126 } }
  );
  assert.equal(Number((activeOldIp - staleOldIp).toFixed(4)), 5, "high-rated active old IP must halve -10 decay to -5");
  assert.equal(staleOldIp, futureDetOldIp, "future episode airDate must NOT trigger active old IP protection");

  const kidsExemptScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 80, vote_count: 10000, vote_average: 8.0, first_air_date: "1989-12-17" },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "kidsAnimation", det: null }
  );
  const docExemptScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 80, vote_count: 10000, vote_average: 8.0, first_air_date: "1989-12-17" },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "documentary", det: null }
  );
  assert.ok(kidsExemptScore > simpsonsScore + 25, "kidsAnimation must be exempt from old-series vote cap and decay");
  assert.equal(kidsExemptScore, docExemptScore, "documentary must also be exempt from old-series decay");

  const missingFirstAirScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 60, vote_count: 1000, vote_average: 7.5, first_air_date: "" },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  const futureFirstAirScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 60, vote_count: 1000, vote_average: 7.5, first_air_date: TOMORROW },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  assert.equal(missingFirstAirScore, futureFirstAirScore, "missing and future first_air_date must neither boost nor decay");

  const day180Score = scoreBox.ctx.computeHotRecentScore(
    { popularity: 60, vote_count: 100, vote_average: 7.5, first_air_date: bjDateShift(-180) },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  const day181Score = scoreBox.ctx.computeHotRecentScore(
    { popularity: 60, vote_count: 100, vote_average: 7.5, first_air_date: bjDateShift(-181) },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  assert.equal(Number((day180Score - day181Score).toFixed(4)), 10, "180d vs 181d first_air_date boundary must match +10 boost");

  const yr8ExactScore = scoreBox.ctx.computeHotRecentScore(
    { popularity: 60, vote_count: 1000, vote_average: 7.5, first_air_date: bjDateShift(-(365 * 8)) },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  const yr8Plus1Score = scoreBox.ctx.computeHotRecentScore(
    { popularity: 60, vote_count: 1000, vote_average: 7.5, first_air_date: bjDateShift(-(365 * 8 + 1)) },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  assert.ok(yr8ExactScore - yr8Plus1Score > 6, "8-year boundary (> 365*8) must apply both -6 decay and 300-vote cap");

  // Pre-slice top-20 fresh-series 4-slot protection
  const legacyPool24 = Array.from({ length: 24 }, (_, idx) => ({
    id: 8100 + idx,
    name: `长寿老剧${idx}`,
    original_name: `Old Show ${idx}`,
    first_air_date: "2010-01-01",
    popularity: 600 - idx,
    vote_count: 10000,
    vote_average: 7.8,
    genre_ids: [18],
    poster_path: `/p_${8100 + idx}.jpg`,
    backdrop_path: `/b_${8100 + idx}.jpg`
  }));
  const freshPool4 = Array.from({ length: 4 }, (_, idx) => ({
    id: 8201 + idx,
    name: `当季新剧${idx}`,
    original_name: `Fresh Show ${idx}`,
    first_air_date: DAYS_10_AGO,
    popularity: 5 + idx,
    vote_count: 5,
    vote_average: 7.6,
    genre_ids: [18],
    poster_path: `/p_${8201 + idx}.jpg`,
    backdrop_path: `/b_${8201 + idx}.jpg`
  }));
  const all28Shows = legacyPool24.concat(freshPool4);
  const all28ById = new Map(all28Shows.map((s) => [s.id, s]));
  const rankBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/tv") return { results: all28Shows };
      if (/^tv\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const s = all28ById.get(id);
        return {
          id,
          name: s.name,
          original_name: s.original_name,
          first_air_date: s.first_air_date,
          vote_average: s.vote_average,
          vote_count: s.vote_count,
          status: "Returning Series",
          last_episode_to_air: { season_number: 1, episode_number: 4, air_date: DAYS_10_AGO },
          next_episode_to_air: null,
          seasons: [{ season_number: 1, episode_count: 12 }],
          external_ids: {},
          images: { backdrops: [{ file_path: `/cb_${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/cp_${id}.jpg`, iso_639_1: null, width: 1000 }] }
        };
      }
      if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) {
        return { episodes: [{ episode_number: 4, air_date: DAYS_10_AGO }] };
      }
      return { results: [] };
    }
  });
  const rankDramaRes = await rankBox.ctx.overseasDramaLatest({ sort_mode: "hot_recent" });
  const rankDramaIds = rankDramaRes.map((it) => it.id);
  for (const fid of [8201, 8202, 8203, 8204]) {
    assert.ok(rankDramaIds.includes(fid), `fresh series ${fid} must be protected inside top-20 results`);
  }
  const rankDocTvRes = await rankBox.ctx.documentaryLatest({ doc_type: "tv", sort_mode: "hot_recent" });
  assert.ok(!rankDocTvRes.some((it) => it.id === 8201), "documentary category must NOT trigger forced fresh-series pre-slice swap");

  // 8B. Wider fallback tiering, documentary 365d wider window not narrowing, monthsAgoISO clamping
  const monthCases = [
    ["2026-08-31T04:00:00Z", 6, "2026-02-28"],
    ["2026-08-31T04:00:00Z", 3, "2026-05-31"],
    ["2024-08-31T04:00:00Z", 6, "2024-02-29"],
    ["2026-01-31T04:00:00Z", 1, "2025-12-31"]
  ];
  for (const [isoNow, m, expected] of monthCases) {
    const fixedMs = Date.parse(isoNow);
    const savedNow = scoreBox.ctx.Date.now;
    scoreBox.ctx.Date.now = () => fixedMs;
    try {
      const actual = scoreBox.ctx.monthsAgoISO(m);
      assert.equal(actual, expected, `monthsAgoISO(${m}) at ${isoNow} must be ${expected}, got ${actual}`);
    } finally {
      scoreBox.ctx.Date.now = savedNow;
    }
  }

  const widerMovies = {
    primary: [
      { id: 8301, title: "热窗新片A", original_title: "New A", release_date: DAYS_10_AGO, popularity: 20, vote_count: 10, vote_average: 7.1, genre_ids: [18], poster_path: "/m8301.jpg", backdrop_path: "/mb8301.jpg" },
      { id: 8302, title: "热窗新片B", original_title: "New B", release_date: DAYS_20_AGO, popularity: 18, vote_count: 9, vote_average: 7.0, genre_ids: [18], poster_path: "/m8302.jpg", backdrop_path: "/mb8302.jpg" }
    ],
    wider: [
      { id: 8311, title: "火遮眼(半年旧片)", original_title: "Old Eye", release_date: bjDateShift(-150), popularity: 950, vote_count: 8000, vote_average: 8.1, genre_ids: [28], poster_path: "/m8311.jpg", backdrop_path: "/mb8311.jpg" },
      { id: 8312, title: "半年前动作片", original_title: "Old Act", release_date: bjDateShift(-130), popularity: 800, vote_count: 5000, vote_average: 8.5, genre_ids: [99], poster_path: "/m8312.jpg", backdrop_path: "/mb8312.jpg" },
      { id: 8303, title: "补宽重召回新片", original_title: "Wider Recent", release_date: bjDateShift(-25), popularity: 60, vote_count: 40, vote_average: 9.2, genre_ids: [99], poster_path: "/m8303.jpg", backdrop_path: "/mb8303.jpg" }
    ]
  };
  const docTvWiderDates = [];
  const widerBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/movie") {
        if (params.with_origin_country === "CN") return { results: [] };
        const gte = params["primary_release_date.gte"] || "";
        if (gte && gte < bjDateShift(-120)) return { results: widerMovies.wider };
        return { results: widerMovies.primary };
      }
      if (apiPath === "discover/tv") {
        if (params["air_date.gte"]) docTvWiderDates.push(params["air_date.gte"]);
        return { results: [{ id: 8351, name: "纪录剧A", original_name: "Doc Show A", first_air_date: DAYS_20_AGO, popularity: 40, vote_count: 20, vote_average: 8.2, genre_ids: [99], poster_path: "/td8351.jpg" }] };
      }
      if (/^movie\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const m = widerMovies.primary.concat(widerMovies.wider).find((x) => x.id === id);
        return { id, title: m.title, original_title: m.original_title, release_date: m.release_date, origin_country: ["HK"], vote_average: m.vote_average, vote_count: m.vote_count, imdb_id: "", images: { backdrops: [{ file_path: m.backdrop_path, iso_639_1: null, width: 1920 }], posters: [{ file_path: m.poster_path, iso_639_1: null, width: 1000 }] } };
      }
      if (/^tv\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        return { id, name: "纪录剧A", original_name: "Doc Show A", first_air_date: DAYS_20_AGO, status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 3, air_date: DAYS_20_AGO }, seasons: [{ season_number: 1, episode_count: 3 }], external_ids: {}, images: { backdrops: [], posters: [{ file_path: "/td8351.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) {
        return { episodes: [{ episode_number: 3, air_date: DAYS_20_AGO }] };
      }
      return { results: [] };
    }
  });
  const widerHotRes = await widerBox.ctx.overseasMovieLatest({ sort_mode: "hot_recent" });
  const tier0Ids = widerHotRes.slice(0, 3).map((x) => x.id);
  const tier1Ids = Array.from(widerHotRes.slice(3), (x) => x.id);
  assert.ok(tier0Ids.includes(8301) && tier0Ids.includes(8302) && tier0Ids.includes(8303), `in-window movies must occupy top tier0 slots, got ${widerHotRes.map((x) => x.id)}`);
  assert.deepEqual(tier1Ids.sort(), [8311, 8312], "6-month out-of-window wider movies must be strictly grouped at tail in hot_recent");

  const widerLatestRes = await widerBox.ctx.overseasMovieLatest({ sort_mode: "latest_update" });
  assert.equal(widerLatestRes[0].id, 8301, "latest_update must sort strictly by release date");
  const widerDocTopRes = await widerBox.ctx.documentaryLatest({ doc_type: "movie", sort_mode: "top_rated" });
  assert.equal(widerDocTopRes[0].id, 8303, "documentary top_rated must remain ordered by rating without _windowTier grouping");

  await widerBox.ctx.documentaryLatest({ doc_type: "tv" });
  assert.ok(docTvWiderDates.some((d) => d < bjDateShift(-365)), `documentary 365d wider query must expand past 365d (not narrow to 6m), got: ${docTvWiderDates}`);

  // 8C. Single-country region filter (jp/kr) & cache/pagination isolation + [JP,CN] exclusion
  const regionTvsP1 = [
    { id: 8401, name: "美剧Alpha", original_name: "US Alpha", origin_country: ["US"], first_air_date: DAYS_10_AGO, popularity: 120, vote_count: 50, vote_average: 7.9, genre_ids: [18], poster_path: "/p8401.jpg" },
    { id: 8402, name: "日剧Beta", original_name: "JP Beta", origin_country: ["JP"], first_air_date: DAYS_10_AGO, popularity: 110, vote_count: 45, vote_average: 8.0, genre_ids: [18], poster_path: "/p8402.jpg" },
    { id: 8403, name: "韩剧Gamma", original_name: "KR Gamma", origin_country: ["KR"], first_air_date: DAYS_10_AGO, popularity: 100, vote_count: 40, vote_average: 8.1, genre_ids: [18], poster_path: "/p8403.jpg" },
    { id: 8404, name: "日中合拍", original_name: "JP CN Co", origin_country: ["JP", "CN"], first_air_date: DAYS_10_AGO, popularity: 200, vote_count: 90, vote_average: 8.5, genre_ids: [18, 16], poster_path: "/p8404.jpg" },
    { id: 8405, name: "日剧Delta", original_name: "JP Delta", origin_country: ["JP"], first_air_date: DAYS_20_AGO, popularity: 95, vote_count: 35, vote_average: 7.7, genre_ids: [18], poster_path: "/p8405.jpg" },
    { id: 8406, name: "日漫One", original_name: "JP Anime 1", origin_country: ["JP"], first_air_date: DAYS_10_AGO, popularity: 140, vote_count: 60, vote_average: 8.4, genre_ids: [16], poster_path: "/p8406.jpg" }
  ];
  const regionTvsP2 = [
    regionTvsP1[1], // 8402 JP (overlaps JP p1)
    regionTvsP1[2], // 8403 KR (seen in KR p1, should still appear in all p2 if not in all p1 or vice versa)
    { id: 8407, name: "日剧P2", original_name: "JP P2", origin_country: ["JP"], first_air_date: DAYS_20_AGO, popularity: 80, vote_count: 30, vote_average: 7.6, genre_ids: [18], poster_path: "/p8407.jpg" },
    { id: 8408, name: "韩剧P2", original_name: "KR P2", origin_country: ["KR"], first_air_date: DAYS_20_AGO, popularity: 85, vote_count: 32, vote_average: 7.8, genre_ids: [18], poster_path: "/p8408.jpg" },
    { id: 8409, name: "日漫P2", original_name: "JP Anime P2", origin_country: ["JP"], first_air_date: DAYS_20_AGO, popularity: 90, vote_count: 34, vote_average: 8.2, genre_ids: [16], poster_path: "/p8409.jpg" },
    regionTvsP1[5]  // 8406 JP anime overlap
  ];
  const regionTvsById = new Map(regionTvsP1.concat(regionTvsP2).map((s) => [s.id, s]));
  const regionBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/tv") {
        const pg = Number(params.page || 1);
        let list = (pg === 2 ? regionTvsP2 : regionTvsP1).slice();
        if (params.with_origin_country) {
          list = list.filter((s) => Array.isArray(s.origin_country) && s.origin_country.includes(params.with_origin_country));
        }
        list = list.filter((s) => matchesGenreFilter(s.genre_ids, params.with_genres, params.without_genres));
        return { results: list };
      }
      if (/^tv\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const s = regionTvsById.get(id);
        return {
          id, name: s.name, original_name: s.original_name, first_air_date: s.first_air_date, status: "Ended",
          last_episode_to_air: { season_number: 1, episode_number: 6, air_date: DAYS_10_AGO },
          seasons: [{ season_number: 1, episode_count: 6 }], external_ids: {}, images: { backdrops: [], posters: [{ file_path: s.poster_path, iso_639_1: null, width: 1000 }] }
        };
      }
      if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) return { episodes: [{ episode_number: 6, air_date: DAYS_10_AGO }] };
      return { results: [] };
    }
  });
  const [drAllP1, drJpP1, drKrP1] = await Promise.all([
    regionBox.ctx.overseasDramaLatest({ page: 1, region: "all" }),
    regionBox.ctx.overseasDramaLatest({ page: 1, region: "jp" }),
    regionBox.ctx.overseasDramaLatest({ page: 1, region: "kr" })
  ]);
  assert.ok(!drAllP1.some((x) => x.id === 8404) && !drJpP1.some((x) => x.id === 8404), "[JP,CN] co-production must stay excluded");
  assert.deepEqual(Array.from(drJpP1, (x) => x.id).sort(), [8402, 8405]);
  assert.deepEqual(Array.from(drKrP1, (x) => x.id).sort(), [8403]);
  assert.ok(drAllP1.some((x) => x.id === 8401) && drAllP1.some((x) => x.id === 8402) && drAllP1.some((x) => x.id === 8403));

  const [drJpP2, drKrP2] = await Promise.all([
    regionBox.ctx.overseasDramaLatest({ page: 2, region: "jp" }),
    regionBox.ctx.overseasDramaLatest({ page: 2, region: "kr" })
  ]);
  assert.deepEqual(Array.from(drJpP2, (x) => x.id), [8407], "JP p2 must dedupe only JP p1 (8402) without leaking KR/all seen sets");
  assert.deepEqual(Array.from(drKrP2, (x) => x.id), [8408], "KR p2 must dedupe only KR p1 (8403)");

  const tmdbBeforeInvalid = regionBox.tmdbCalls.length;
  const drInvalid1 = await regionBox.ctx.overseasDramaLatest({ page: 1, region: "west" });
  const drInvalid2 = await regionBox.ctx.overseasDramaLatest({ page: 1, region: "toString" });
  assert.equal(regionBox.tmdbCalls.length, tmdbBeforeInvalid, "invalid region params must normalize to 'all' and hit 'all' cache");
  assert.deepEqual(Array.from(drInvalid1, (x) => x.id), Array.from(drAllP1, (x) => x.id));
  assert.deepEqual(Array.from(drInvalid2, (x) => x.id), Array.from(drAllP1, (x) => x.id));

  const anAllP1 = await regionBox.ctx.overseasAnimeLatest({ page: 1, region: "all" });
  const anJpP1 = await regionBox.ctx.overseasAnimeLatest({ page: 1, region: "jp" });
  const anJpP2 = await regionBox.ctx.overseasAnimeLatest({ page: 2, region: "jp" });
  assert.deepEqual(Array.from(anAllP1, (x) => x.id), [8406]);
  assert.deepEqual(Array.from(anJpP1, (x) => x.id), [8406]);
  assert.deepEqual(Array.from(anJpP2, (x) => x.id), [8409], "JP anime p2 must exclude p1 overlap 8406 and exclude [JP,CN] 8404");

  // 8D. S2+ score ownership split, Channel 2 upgrade & season-first sort, short-TTL retry, cross-season isolation
  let weixinMode = "upgrade";
  const weixinQueries = [];
  const s2UpgradeBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/tv") {
        return {
          results: [
            { id: 9701, name: "多季剧", original_name: "Multi Season Show", origin_country: ["US"], first_air_date: `${PREV_2_YEAR}-01-01`, popularity: 120, vote_count: 80, vote_average: 8.1, genre_ids: [18], poster_path: "/p9701.jpg" }
          ]
        };
      }
      if (apiPath === "tv/9701") {
        return {
          id: 9701, name: "多季剧", original_name: "Multi Season Show", first_air_date: `${PREV_2_YEAR}-01-01`, status: "Returning Series",
          last_episode_to_air: { season_number: 2, episode_number: 10, air_date: DAYS_10_AGO },
          seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 10 }],
          external_ids: { imdb_id: "tt9701001" },
          images: { backdrops: [{ file_path: "/b9701.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/p9701.jpg", iso_639_1: null, width: 1000 }] }
        };
      }
      if (apiPath === "tv/9701/season/2") {
        return { episodes: Array.from({ length: 10 }, (_, idx) => ({ episode_number: idx + 1, air_date: DAYS_10_AGO })) };
      }
      return { results: [] };
    },
    onHttpPost: async (url) => {
      if (url.includes("tt9701001")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/9701", title: "多季剧", rating: { average: "7.4", numRaters: 5000 } } };
      if (url.includes("tt9702001")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/9702", title: "暗涌", rating: { average: "7.2", numRaters: 2000 } } };
      if (url.includes("tt9703001")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/9703", title: "恢复测试剧", rating: { average: "7.5", numRaters: 1800 } } };
      return emptyImdbPost();
    },
    onHttpGet: async (url) => {
      if (url.includes("m.douban.com/rexxar/api/v2/search/weixin")) {
        const m = url.match(/q=([^&]+)/);
        const q = m ? decodeURIComponent(m[1]) : "";
        weixinQueries.push(q);
        if (url.includes(encodeURIComponent("多季剧"))) {
          return {
            status: 200,
            data: {
              subjects: {
                items: [
                  { target: { id: "97010", type: "tv", title: "多季剧", year: PREV_2_YEAR, rating: { value: 7.4, count: 5000 } } },
                  { target: { id: "97012", type: "tv", title: "多季剧 第二季", year: CUR_YEAR, rating: { value: 8.9, count: 1500 }, episodes_info: "全10集" } }
                ]
              }
            }
          };
        }
        if (url.includes(encodeURIComponent("恢复测试剧"))) {
          if (weixinMode === "403") return { status: 403, data: {} };
          return {
            status: 200,
            data: {
              subjects: {
                items: [{ target: { id: "97032", type: "tv", title: "恢复测试剧 第二季", year: CUR_YEAR, rating: { value: 9.0, count: 900 } } }]
              }
            }
          };
        }
        if (url.includes(encodeURIComponent("跨季隔离剧"))) {
          return {
            status: 200,
            data: {
              subjects: {
                items: [
                  { target: { id: "97041", type: "tv", title: "跨季隔离剧", year: PREV_2_YEAR, rating: { value: 8.1, count: 3000 }, episodes_info: "全12集" } },
                  { target: { id: "97042", type: "tv", title: "跨季隔离剧 第二季", year: PREV_1_YEAR, rating: { value: 8.7, count: 2200 }, episodes_info: "全8集" } },
                  { target: { id: "97043", type: "tv", title: "跨季隔离剧 第三季", year: CUR_YEAR, rating: { value: 0, count: 0 }, episodes_info: "更新至4集" } }
                ]
              }
            }
          };
        }
        if (url.includes(encodeURIComponent("暗涌"))) {
          return {
            status: 200,
            data: {
              subjects: {
                items: [{ target: { id: "97022", type: "tv", title: "暗涌 第二季", year: CUR_YEAR, rating: { value: 0, count: 0 }, episodes_info: "更新至10集" } }]
              }
            }
          };
        }
        return { status: 200, data: { subjects: { items: [] } } };
      }
      return emptyDoubanGet(url);
    }
  });

  // 8D-1: Seed pool with S2 series-score fallback + S2 episodes, verify Stage 2 triggers upgrade to 8.9
  s2UpgradeBox.ctx.upsertDoubanPool("多季剧", "Multi Season Show", "tv", { score: 7.4, airedEp: 10, totalEp: 10, isFinished: true, year: PREV_2_YEAR });
  s2UpgradeBox.ctx.upsertDoubanPool("多季剧 第2季", "Multi Season Show Season 2", "tv", { score: null, airedEp: 10, totalEp: 10, isFinished: true, year: CUR_YEAR });
  const prePoolS2 = s2UpgradeBox.ctx.lookupDoubanPool("多季剧", "Multi Season Show", PREV_2_YEAR, CUR_YEAR, "tv", 2);
  assert.equal(prePoolS2.score, 7.4);
  assert.equal(prePoolS2.exactSeasonMatch, true);
  assert.equal(prePoolS2.scoreExactSeason, false, "borrowed series score must NOT claim scoreExactSeason=true");

  const s2PipelineRes = await s2UpgradeBox.ctx.overseasDramaLatest({ page: 1 });
  const upgradedShow = s2PipelineRes.find((x) => x.id === 9701);
  assert.ok(upgradedShow && upgradedShow.rating === 8.9, `S2 must upgrade series score 7.4 -> season score 8.9, got ${upgradedShow && upgradedShow.rating}`);
  assert.ok(weixinQueries.some((q) => q.includes("多季剧 第2季") || q.includes("多季剧 第二季")), `Channel 2 upgrade must query season name, saw: ${weixinQueries}`);

  // 8D-2: Channel 2 unrated S2 episodes merged with Channel 1 series score must write S2 episodes back with score === null
  s2UpgradeBox.ctx.upsertDoubanPool("暗涌", "", "tv", { score: 7.2, airedEp: 10, totalEp: 10, isFinished: true, year: PREV_1_YEAR });
  const s2NoSeasonPrec = await s2UpgradeBox.ctx.fetchDoubanPrecision({
    title: "暗涌", origTitle: "", imdbId: "tt9702001", firstYear: PREV_1_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2
  });
  assert.equal(s2NoSeasonPrec.score, 7.2);
  assert.equal(s2NoSeasonPrec.airedEp, 10, "Channel 2 unrated S2 episode count must still merge with Channel 1 series score");
  assert.equal(s2NoSeasonPrec.exactSeasonMatch, true);
  assert.equal(s2NoSeasonPrec.scoreExactSeason, false);
  const s2PoolCheck = s2UpgradeBox.evalInSandbox('DOUBAN_POOL_INDEX.get("tv:暗涌第2季")');
  const s2NonStrictLeak = s2UpgradeBox.evalInSandbox('DOUBAN_POOL_INDEX.get("tv:暗涌")');
  assert.ok(
    s2PoolCheck && s2PoolCheck.some((e) => e.airedEp === 10 && e.score === null) && s2PoolCheck.every((e) => e.score === null),
    "S2 pool writeback must record airedEp=10 while keeping score=null"
  );
  assert.ok(s2NonStrictLeak && s2NonStrictLeak.length === 1 && s2NonStrictLeak[0].year === PREV_1_YEAR, "S2 fallback must NOT overwrite base key");

  // 8D-3: Channel 2 403 -> still returns series score 7.5 with NEG_CACHE_TTL_MS (5 min) and recovers after short TTL expires
  weixinMode = "403";
  const r403 = await s2UpgradeBox.ctx.fetchDoubanPrecision({
    title: "恢复测试剧", origTitle: "", imdbId: "tt9703001", firstYear: PREV_1_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2
  });
  assert.equal(r403.score, 7.5);
  assert.equal(r403.scoreExactSeason, false);
  const cachedTtl403 = s2UpgradeBox.evalInSandbox('DOUBAN_ITEM_CACHE.get("tv:tt9703001:s2:' + PREV_1_YEAR + '").ttl');
  assert.equal(cachedTtl403, 5 * 60 * 1000, "S2 Channel 2 403 must cache series fallback with short 5m TTL");
  // Simulate 5m passing (both item cache TTL and 15s GET backoff expired) and retry
  s2UpgradeBox.evalInSandbox('DOUBAN_ITEM_CACHE.get("tv:tt9703001:s2:' + PREV_1_YEAR + '").ts = Date.now() - (5 * 60 * 1000 + 1000); DOUBAN_GET_BACKOFF_UNTIL = 0; DOUBAN_GET_LIMIT_STREAK = 0;');
  weixinMode = "upgrade";
  const recoveredS2 = await s2UpgradeBox.ctx.fetchDoubanPrecision({
    title: "恢复测试剧", origTitle: "", imdbId: "tt9703001", firstYear: PREV_1_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2
  });
  assert.equal(recoveredS2.score, 9.0, "after 5m short TTL expiry, Channel 2 recovery must upgrade to 9.0");
  assert.equal(recoveredS2.scoreExactSeason, true);

  // 8D-4: S1 / S2 / S3 interleaved cross-season isolation
  const [isoS1, isoS2, isoS3] = await Promise.all([
    s2UpgradeBox.ctx.fetchDoubanPrecision({ title: "跨季隔离剧", origTitle: "", imdbId: "", firstYear: PREV_2_YEAR, latestYear: PREV_2_YEAR, mediaType: "tv", seasonNum: 1 }),
    s2UpgradeBox.ctx.fetchDoubanPrecision({ title: "跨季隔离剧", origTitle: "", imdbId: "", firstYear: PREV_2_YEAR, latestYear: PREV_1_YEAR, mediaType: "tv", seasonNum: 2 }),
    s2UpgradeBox.ctx.fetchDoubanPrecision({ title: "跨季隔离剧", origTitle: "", imdbId: "", firstYear: PREV_2_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 3 })
  ]);
  assert.equal(isoS1.score, 8.1);
  assert.equal(isoS2.score, 8.7);
  assert.equal(isoS2.scoreExactSeason, true);
  assert.equal(isoS3.airedEp, 4);
  assert.equal(isoS3.scoreExactSeason, false, "S3 with unrated S3 entry and earlier seasons must NOT claim S3 scoreExactSeason");

  // 8E. Widget.storage persistent cache (sync/Promise, 9-row concurrent flush, cold reload 0 Douban HTTP, no ep/neg/S2-series persist, corruption/LRU/24h TTL)
  const makeBackingStorage = (isAsync) => {
    const rawMap = new Map();
    const calls = { get: 0, set: 0 };
    const api = {
      get: (k) => {
        calls.get++;
        const v = rawMap.has(k) ? rawMap.get(k) : null;
        return isAsync ? delay(4).then(() => v) : v;
      },
      set: (k, v) => {
        calls.set++;
        if (isAsync) return delay(5).then(() => { rawMap.set(k, v); });
        rawMap.set(k, v);
      },
      remove: (k) => { rawMap.delete(k); }
    };
    return { rawMap, calls, api };
  };

  for (const asyncStorageMode of [false, true]) {
    const store = makeBackingStorage(asyncStorageMode);
    let tvEpNow = 12;
    let coldPrecisionHttpCalls = 0;
    const mkPersistSandbox = (countPrecision) => createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      storage: store.api,
      onTmdbGet: async (apiPath, params) => {
        if (apiPath === "discover/movie") {
          if (params.with_origin_country === "CN") return { results: [] };
          return {
            results: [{ id: 8801, title: "冷启动电影", original_title: "Cold Movie", release_date: DAYS_10_AGO, popularity: 120, vote_count: 60, vote_average: 7.4, genre_ids: [18], poster_path: "/pm8801.jpg", backdrop_path: "/bm8801.jpg" }]
          };
        }
        if (apiPath === "discover/tv") {
          return {
            results: [{ id: 8802, name: "冷启动S1剧", original_name: "Cold Show", origin_country: ["US"], first_air_date: DAYS_20_AGO, popularity: 110, vote_count: 50, vote_average: 7.5, genre_ids: [18], poster_path: "/pt8802.jpg" }]
          };
        }
        if (apiPath === "movie/8801") {
          return { id: 8801, title: "冷启动电影", original_title: "Cold Movie", release_date: DAYS_10_AGO, origin_country: ["US"], vote_average: 7.4, vote_count: 60, imdb_id: "tt8801001", images: { backdrops: [{ file_path: "/bm8801.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/pm8801.jpg", iso_639_1: null, width: 1000 }] } };
        }
        if (apiPath === "tv/8802") {
          return {
            id: 8802, name: "冷启动S1剧", original_name: "Cold Show", first_air_date: DAYS_20_AGO, status: "Returning Series",
            last_episode_to_air: { season_number: 1, episode_number: tvEpNow, air_date: TODAY },
            next_episode_to_air: { season_number: 1, episode_number: tvEpNow + 1, air_date: TOMORROW },
            seasons: [{ season_number: 1, episode_count: 20 }], external_ids: { imdb_id: "tt8802001" },
            images: { backdrops: [], posters: [{ file_path: "/pt8802.jpg", iso_639_1: null, width: 1000 }] }
          };
        }
        if (/^tv\/8802\/season\/1$/.test(apiPath)) {
          return { episodes: [{ episode_number: tvEpNow, air_date: TODAY }] };
        }
        return { results: [] };
      },
      onHttpPost: async (url) => {
        if (countPrecision) coldPrecisionHttpCalls++;
        if (url.includes("tt8801001")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/8801", rating: { average: "8.3", numRaters: 1500 } } };
        if (url.includes("tt8802001")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/8802", title: "冷启动S1剧", rating: { average: "8.6", numRaters: 1200 }, attrs: { episodes: ["12"] } } };
        return emptyImdbPost();
      },
      onHttpGet: async (url) => {
        if (countPrecision && (url.includes("search/weixin") || url.includes("subject_suggest") || url.includes("subject_abstract"))) {
          coldPrecisionHttpCalls++;
        }
        return emptyDoubanGet(url);
      }
    });

    const cold1 = mkPersistSandbox(false);
    const [mCold1, tCold1] = await Promise.all([
      cold1.ctx.overseasMovieLatest({}),
      cold1.ctx.overseasDramaLatest({})
    ]);
    assert.equal(mCold1[0].rating, 8.3);
    assert.equal(tCold1[0].rating, 8.6);
    const mvEntry = JSON.parse(store.rawMap.get("jcc_cinema_db_v2:m:tmdb:8801"));
    const tvEntry = JSON.parse(store.rawMap.get("jcc_cinema_db_v2:tv:tmdb:8802:s1"));
    const idxObj = JSON.parse(store.rawMap.get("jcc_cinema_db_v2_idx"));
    assert.equal(mvEntry.s, 8.3);
    assert.equal(tvEntry.s, 8.6);
    assert.equal(tvEntry.airedEp, undefined, "persistent cache must NEVER store episode counts");
    assert.ok(idxObj.entries["m:tmdb:8801"] && idxObj.entries["tv:tmdb:8802:s1"]);

    // Simulate restart in new VM sandbox + updated TMDB episode count; assert exact zero Douban precision calls
    tvEpNow = 14;
    coldPrecisionHttpCalls = 0;
    const cold2 = mkPersistSandbox(true);
    const [mCold2, tCold2] = await Promise.all([
      cold2.ctx.overseasMovieLatest({}),
      cold2.ctx.overseasDramaLatest({})
    ]);
    assert.equal(coldPrecisionHttpCalls, 0, `async=${asyncStorageMode}: cold restart must issue ZERO Douban precision HTTP calls`);
    assert.equal(mCold2[0].rating, 8.3, `async=${asyncStorageMode}: cold restart must hit persisted movie rating`);
    assert.equal(tCold2[0].rating, 8.6, `async=${asyncStorageMode}: cold restart must hit persisted TV rating`);
    assert.ok(tCold2[0].genreTitle.includes("更至14集"), `TV episode status must follow live TMDB det (14), got ${tCold2[0].genreTitle}`);
  }

  // 8E-2: Concurrent 12-item serialized writes without lost updates under slow async set
  const raceStore = makeBackingStorage(true);
  const raceBox = createCatalogSandbox(IOS_JS, { storage: raceStore.api });
  for (let i = 0; i < 12; i++) {
    raceBox.ctx.savePersistedScore(`m:tmdb:${99900 + i}`, 7.0 + (i % 3) * 0.5, CUR_YEAR);
  }
  await raceBox.ctx.flushPersistedScores(1000);
  const raceIdx = JSON.parse(raceStore.rawMap.get("jcc_cinema_db_v2_idx"));
  assert.equal(Object.keys(raceIdx.entries).length, 12, "serialized dirty-flush queue must retain all 12 concurrent index keys");
  for (let i = 0; i < 12; i++) {
    assert.ok(raceStore.rawMap.has(`jcc_cinema_db_v2:m:tmdb:${99900 + i}`), `missing persisted item m:tmdb:${99900 + i}`);
  }

  // 8E-3: S2+ series fallback score and unrated miss must NOT persist
  const noLeakStore = makeBackingStorage(false);
  const noLeakBox = createCatalogSandbox(IOS_JS, {
    storage: noLeakStore.api,
    onHttpPost: async (url) => {
      if (url.includes("tt9801001")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/9801", title: "仅系列分剧", rating: { average: "7.3", numRaters: 2000 } } };
      return emptyImdbPost();
    },
    onHttpGet: emptyDoubanGet
  });
  await Promise.all([
    noLeakBox.ctx.fetchDoubanPrecision({ title: "仅系列分剧", origTitle: "", imdbId: "tt9801001", firstYear: PREV_1_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2 }),
    noLeakBox.ctx.fetchDoubanPrecision({ title: "彻底无分片", origTitle: "", imdbId: "tt9802001", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "movie", seasonNum: null })
  ]);
  await noLeakBox.ctx.flushPersistedScores(500);
  assert.equal(noLeakStore.rawMap.size, 0, "S2 series fallback score and negative misses must NEVER be persisted");

  // 8E-4: Graceful degradation (corrupted JSON, sync throw, rejected Promise, missing Widget.storage)
  const degradedStorages = [
    { get: () => "{corrupted_json", set: () => {}, remove: () => {} },
    { get: () => { throw new Error("sync get fail"); }, set: () => { throw new Error("sync set fail"); }, remove: () => {} },
    { get: async () => { throw new Error("async get fail"); }, set: async () => { throw new Error("async set fail"); }, remove: async () => {} },
    null
  ];
  for (const badSt of degradedStorages) {
    const badBox = createCatalogSandbox(IOS_JS, { storage: badSt, tmdbDelayMs: 1 });
    const okRes = await badBox.ctx.overseasMovieLatest({});
    assert.ok(Array.isArray(okRes) && okRes.length > 0, "broken or absent Widget.storage must gracefully degrade");
  }

  // 8E-5: 24h TTL expiry & 300-entry oldest-timestamp LRU eviction
  const lruStore = makeBackingStorage(false);
  const nowTs = Date.now();
  lruStore.rawMap.set("jcc_cinema_db_v2:m:tmdb:100001", JSON.stringify({ s: 7.1, y: PREV_1_YEAR, t: nowTs - 25 * 3600 * 1000 }));
  lruStore.rawMap.set("jcc_cinema_db_v2:m:tmdb:100002", JSON.stringify({ s: 8.2, y: CUR_YEAR, t: nowTs - 600000 }));
  lruStore.rawMap.set("jcc_cinema_db_v2_idx", JSON.stringify({
    v: 2,
    entries: {
      "m:tmdb:100001": nowTs - 25 * 3600 * 1000,
      "m:tmdb:100002": nowTs - 600000
    }
  }));
  const lruBox = createCatalogSandbox(IOS_JS, { storage: lruStore.api });
  assert.equal(await lruBox.ctx.readPersistedScore("m:tmdb:100001"), null, "25h expired persistent entry must be dropped on read");
  await delay(5);
  assert.equal((await lruBox.ctx.readPersistedScore("m:tmdb:100002")).s, 8.2);
  for (let i = 0; i < 305; i++) {
    lruBox.ctx.savePersistedScore(`m:tmdb:${200000 + i}`, 8.0, CUR_YEAR, nowTs - 500000 + i * 100);
  }
  lruBox.ctx.savePersistedScore("m:tmdb:299999", 8.5, CUR_YEAR);
  await lruBox.ctx.flushPersistedScores(2000);
  const persistSize = lruBox.evalInSandbox("PERSIST_SCORE_MAP.size");
  const idxAfterEvict = JSON.parse(lruStore.rawMap.get("jcc_cinema_db_v2_idx"));
  assert.equal(persistSize, 300, "PERSIST_SCORE_MAP must enforce 300-entry cap");
  assert.equal(Object.keys(idxAfterEvict.entries).length, 300, "v2 index must enforce 300-entry cap");
  assert.equal(lruStore.rawMap.has("jcc_cinema_db_v2:m:tmdb:100002"), false, "oldest item must be evicted from storage");
  assert.equal(lruStore.rawMap.has("jcc_cinema_db_v2:m:tmdb:299999"), true, "newest item must remain in storage");

  // --------------------------------------------------------------------------
  // 9. v1.3.1 GPT cross-review regressions (High #1-#3, Medium #1-#5, Low #2)
  // --------------------------------------------------------------------------

  // 9A. High #1: Different shows with same title/year/season (different tmdbId/imdbId) must NOT share persisted score; v1 key ignored
  const homonymStore = makeBackingStorage(false);
  homonymStore.rawMap.set("jcc_cinema_db_scores_v1", JSON.stringify({
    v: 1,
    entries: { [`tv:t:${ios.ctx.normalizeStrict("同名异剧")}:s1:${CUR_YEAR}`]: { s: 9.9, y: CUR_YEAR, t: nowTs } }
  }));
  const homonymTvs = [
    { id: 99101, name: "同名异剧", original_name: "Same Title A", origin_country: ["US"], first_air_date: DAYS_10_AGO, popularity: 120, vote_count: 50, vote_average: 7.2, genre_ids: [18], poster_path: "/p99101.jpg" },
    { id: 99102, name: "同名异剧", original_name: "Same Title B", origin_country: ["UK"], first_air_date: DAYS_10_AGO, popularity: 110, vote_count: 50, vote_average: 6.2, genre_ids: [18], poster_path: "/p99102.jpg" }
  ];
  let homonymPrecCalls = 0;
  const mkHomonymBox = () => createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    storage: homonymStore.api,
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/tv") return { results: homonymTvs };
      if (apiPath === "tv/99101" || apiPath === "tv/99102") {
        const id = Number(apiPath.split("/")[1]);
        const imdb = id === 99101 ? "tt11111" : "tt22222";
        return {
          id, name: "同名异剧", original_name: id === 99101 ? "Same Title A" : "Same Title B",
          first_air_date: DAYS_10_AGO, status: "Ended",
          last_episode_to_air: { season_number: 1, episode_number: 6, air_date: DAYS_10_AGO },
          seasons: [{ season_number: 1, episode_count: 6 }], external_ids: { imdb_id: imdb },
          images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
        };
      }
      if (/^tv\/9910[12]\/season\/1$/.test(apiPath)) return { episodes: [{ episode_number: 6, air_date: DAYS_10_AGO }] };
      return { results: [] };
    },
    onHttpPost: async (url) => {
      homonymPrecCalls++;
      if (url.includes("tt11111")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/99101", title: "同名异剧", rating: { average: "8.9", numRaters: 2000 } } };
      if (url.includes("tt22222")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/99102", title: "同名异剧", rating: { average: "6.1", numRaters: 1800 } } };
      return emptyImdbPost();
    },
    onHttpGet: async (url) => {
      if (url.includes("search/weixin") || url.includes("subject_suggest") || url.includes("subject_abstract")) homonymPrecCalls++;
      return emptyDoubanGet(url);
    }
  });
  const homBox1 = mkHomonymBox();
  const homRes1 = await homBox1.ctx.overseasDramaLatest({});
  assert.equal(homRes1.find((x) => x.id === 99101).rating, 8.9, "99101 must get 8.9 and ignore legacy v1 key (9.9)");
  assert.equal(homRes1.find((x) => x.id === 99102).rating, 6.1, "99102 must get 6.1 and NOT collide with 99101 persisted key");
  homonymPrecCalls = 0;
  const homBox2 = mkHomonymBox();
  const homRes2 = await homBox2.ctx.overseasDramaLatest({});
  assert.equal(homonymPrecCalls, 0, "cold restart must hit separate v2 keys for homonym shows with 0 precision calls");
  assert.equal(homRes2.find((x) => x.id === 99101).rating, 8.9);
  assert.equal(homRes2.find((x) => x.id === 99102).rating, 6.1);

  // 9B. High #2: S1 rejects S2+ entries; S2+ rejects Specials/OVA; unknown seasonNum never marked exact or persisted
  const guardStore = makeBackingStorage(false);
  const guardBox = createCatalogSandbox(IOS_JS, {
    storage: guardStore.api,
    onHttpPost: async (url) => {
      if (url.includes("tt9920001")) {
        return { status: 200, data: { id: "https://api.douban.com/v2/movie/99201", title: "串季剧 第二季", rating: { average: "9.1", numRaters: 3000 }, attrs: { episodes: ["8"] } } };
      }
      return emptyImdbPost();
    },
    onHttpGet: async (url) => {
      if (url.includes("search/weixin") && url.includes(encodeURIComponent("串季剧"))) {
        return { status: 200, data: { subjects: { items: [{ target: { id: "99201", type: "tv", title: "串季剧 第二季", year: CUR_YEAR, rating: { value: 9.1, count: 3000 }, episodes_info: "全8集" } }] } } };
      }
      if (url.includes("subject_suggest") && url.includes(encodeURIComponent("串季剧"))) {
        return { status: 200, data: [{ id: "99201", title: "串季剧 第二季", year: CUR_YEAR, episode: "8" }] };
      }
      if (url.includes("search/weixin") && url.includes(encodeURIComponent("系列剧"))) {
        return { status: 200, data: { subjects: { items: [{ target: { id: "99202", type: "tv", title: "系列剧 第二季 特别篇", year: CUR_YEAR, rating: { value: 8.8, count: 1500 }, episodes_info: "全1集" } }] } } };
      }
      if (url.includes("subject_suggest") && url.includes(encodeURIComponent("未知季测试"))) {
        return { status: 200, data: [{ id: "99203", title: "未知季测试", year: CUR_YEAR, episode: "12" }] };
      }
      if (url.includes("subject_abstract") && url.includes("99203")) {
        return { status: 200, data: { subject: { title: "未知季测试", rate: "8.4", episodes_count: "12" } } };
      }
      if (url.includes("rexxar/api/v2/tv/99203")) {
        return { status: 200, data: { id: "99203", title: "未知季测试", rating: { value: 8.4, count: 1200 }, episodes_info: "全12集" } };
      }
      return emptyDoubanGet(url);
    }
  });
  const s1NoS2Search = await guardBox.ctx.fetchDoubanPrecision({
    title: "串季剧", origTitle: "", tmdbId: 99200, imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 1
  });
  assert.equal(s1NoS2Search, null, "S1 search seeing ONLY S2 entry must return null rather than 9.1 / 8 eps");
  const s1ImdbS2 = await guardBox.ctx.fetchDoubanPrecision({
    title: "串季剧", origTitle: "", tmdbId: 99201, imdbId: "tt9920001", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 1
  });
  assert.equal(s1ImdbS2, null, "IMDb returning S2 title for S1 must return null rather than leaking S2 score");
  const s2SpecialReject = await guardBox.ctx.fetchDoubanPrecision({
    title: "系列剧", origTitle: "", tmdbId: 99202, imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2
  });
  assert.equal(s2SpecialReject, null, "S2 must reject '系列剧 第二季 特别篇' OVA/special");
  const unknownSeasonRes = await guardBox.ctx.fetchDoubanPrecision({
    title: "未知季测试", origTitle: "", tmdbId: 99203, imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: null
  });
  assert.equal(unknownSeasonRes && unknownSeasonRes.score, 8.4);
  assert.equal(unknownSeasonRes.exactSeasonMatch, false, "unknown seasonNum must NOT claim exactSeasonMatch");
  assert.equal(unknownSeasonRes.scoreExactSeason, false, "unknown seasonNum must NOT claim scoreExactSeason");
  await guardBox.ctx.flushPersistedScores(500);
  assert.equal(guardStore.rawMap.size, 0, "rejected S1-from-S2, special, and unknown-season hits must NEVER persist");

  // 9C. High #3: Hung Widget.storage.get() must timeout quickly (250ms), proceed to network, and late resolve must NOT clobber newer score
  let resolveHungGet = null;
  const hungGetWrites = new Map();
  const hangBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    storage: {
      get: (k) => {
        if (k === "jcc_cinema_db_v2:m:tmdb:99301") {
          return new Promise((res) => { resolveHungGet = res; });
        }
        return null;
      },
      set: (k, v) => { hungGetWrites.set(k, v); },
      remove: () => {}
    },
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/movie") {
        if (params.with_origin_country === "CN") return { results: [] };
        return { results: [{ id: 99301, title: "挂起读取测试", original_title: "Hang Movie", release_date: DAYS_10_AGO, popularity: 100, vote_count: 50, vote_average: 7.0, genre_ids: [18], poster_path: "/p99301.jpg", backdrop_path: "/b99301.jpg" }] };
      }
      if (apiPath === "movie/99301") {
        return { id: 99301, title: "挂起读取测试", original_title: "Hang Movie", release_date: DAYS_10_AGO, origin_country: ["US"], vote_average: 7.0, vote_count: 50, imdb_id: "tt99301", images: { backdrops: [{ file_path: "/b99301.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/p99301.jpg", iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    },
    onHttpPost: async (url) => {
      if (url.includes("tt99301")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/99301", rating: { average: "8.4", numRaters: 1200 } } };
      return emptyImdbPost();
    },
    onHttpGet: emptyDoubanGet
  });
  const tStartHang = Date.now();
  const hangRes = await hangBox.ctx.overseasMovieLatest({});
  const hangElapsedMs = Date.now() - tStartHang;
  assert.equal(hangRes[0].rating, 8.4, "category load must bypass hung storage read via 250ms timeout and hit network score");
  assert.ok(hangElapsedMs < 1500, `hung storage read must resolve promptly, took ${hangElapsedMs}ms`);
  assert.ok(typeof resolveHungGet === "function", "hung storage.get must have been invoked");
  resolveHungGet(JSON.stringify({ s: 5.0, y: CUR_YEAR, t: Date.now() - 100000 }));
  await delay(10);
  assert.equal(hangBox.evalInSandbox('PERSIST_SCORE_MAP.get("m:tmdb:99301").s'), 8.4, "late storage.get resolve must NOT overwrite newer 8.4 score");

  // 9D. Medium #1: Channel 3 S2+ upgrade when Channel 2 empty (with >3 candidates preferring seasonExact before slice) + CATEGORY_CACHE short TTL sync
  let ch3Mode = "fail403";
  let ch3SuggestCount = 0;
  const ch3CatBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/tv") {
        return {
          results: [{ id: 99401, name: "多季剧A", original_name: "Multi Show A", origin_country: ["US"], first_air_date: `${PREV_2_YEAR}-01-01`, popularity: 120, vote_count: 60, vote_average: 7.5, genre_ids: [18], poster_path: "/p99401.jpg" }]
        };
      }
      if (apiPath === "tv/99401") {
        return {
          id: 99401, name: "多季剧A", original_name: "Multi Show A", first_air_date: `${PREV_2_YEAR}-01-01`, status: "Returning Series",
          last_episode_to_air: { season_number: 2, episode_number: 8, air_date: DAYS_10_AGO },
          seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 8 }],
          external_ids: { imdb_id: "tt99401" },
          images: { backdrops: [], posters: [{ file_path: "/p99401.jpg", iso_639_1: null, width: 1000 }] }
        };
      }
      if (apiPath === "tv/99401/season/2") return { episodes: Array.from({ length: 8 }, (_, idx) => ({ episode_number: idx + 1, air_date: DAYS_10_AGO })) };
      return { results: [] };
    },
    onHttpPost: async (url) => {
      if (url.includes("tt99401")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/99401", title: "多季剧A", rating: { average: "7.3", numRaters: 2500 } } };
      return emptyImdbPost();
    },
    onHttpGet: async (url) => {
      if (url.includes("search/weixin")) {
        if (ch3Mode === "fail403") return { status: 403, data: {} };
        return { status: 200, data: { subjects: { items: [] } } };
      }
      if (url.includes("subject_suggest")) {
        ch3SuggestCount++;
        if (ch3Mode === "fail403") return { status: 403, data: {} };
        return {
          status: 200,
          data: [
            { id: "99411", title: "多季剧A", year: PREV_2_YEAR, episode: "10" },
            { id: "99412", title: "多季剧A：", year: PREV_1_YEAR, episode: "10" },
            { id: "99413", title: "多季剧A：", year: CUR_YEAR, episode: "10" },
            { id: "99420", title: "多季剧A 第二季", year: CUR_YEAR, episode: "8" }
          ]
        };
      }
      if (url.includes("subject_abstract?subject_id=99420")) {
        return { status: 200, data: { subject: { title: "多季剧A 第二季", rate: "9.0", episodes_count: "8" } } };
      }
      if (url.includes("rexxar/api/v2/tv/99420")) {
        return { status: 200, data: { id: "99420", title: "多季剧A 第二季", rating: { value: 9.0, count: 1400 }, episodes_info: "全8集" } };
      }
      return emptyDoubanGet(url);
    }
  });
  const ch3Cat1 = await ch3CatBox.ctx.overseasDramaLatest({});
  assert.equal(ch3Cat1[0].rating, 7.3, "attempt 1 with 403 must still return IMDb series score 7.3");
  const catTtlStored = ch3CatBox.evalInSandbox('CATEGORY_CACHE.get("cat:overseasDrama:tv:rall:v5:hot_recent:" + todayISO() + ":p1").ttl');
  assert.equal(catTtlStored, 5 * 60 * 1000, "category holding short-TTL S2 upgrade item must cache for 5m instead of 10m");
  // Fast-forward 6 minutes (<10m, >5m) across category cache & item cache & backoff
  ch3CatBox.evalInSandbox('for (const v of CATEGORY_CACHE.values()) v.ts -= 360000; for (const v of DOUBAN_ITEM_CACHE.values()) v.ts -= 360000; DOUBAN_GET_BACKOFF_UNTIL = 0; DOUBAN_GET_LIMIT_STREAK = 0;');
  ch3Mode = "ch3ok";
  const suggestBeforeCh3 = ch3SuggestCount;
  const ch3Cat2 = await ch3CatBox.ctx.overseasDramaLatest({});
  assert.ok(ch3SuggestCount > suggestBeforeCh3, "category retry after 6m must bypass 10m cache and reach Channel 3 suggest");
  assert.equal(ch3Cat2[0].rating, 9.0, "Channel 3 must sort S2 candidate ahead of 3 unseasoned strength-3 hits and upgrade to 9.0");

  // 9E. Medium #2: Dual independent VMs sharing storage lose zero writes + remaining-TTL caps memory cache
  const dualVmStore = makeBackingStorage(true);
  const vmA = createCatalogSandbox(IOS_JS, { storage: dualVmStore.api });
  const vmB = createCatalogSandbox(IOS_JS, { storage: dualVmStore.api });
  vmA.ctx.savePersistedScore("m:tmdb:99501", 8.1, CUR_YEAR);
  vmB.ctx.savePersistedScore("m:tmdb:99502", 8.5, CUR_YEAR);
  await Promise.all([vmA.ctx.flushPersistedScores(1000), vmB.ctx.flushPersistedScores(1000)]);
  const vmC = createCatalogSandbox(IOS_JS, { storage: dualVmStore.api });
  assert.equal((await vmC.ctx.readPersistedScore("m:tmdb:99501")).s, 8.1, "VM C must observe VM A per-item write");
  assert.equal((await vmC.ctx.readPersistedScore("m:tmdb:99502")).s, 8.5, "VM C must observe VM B per-item write without overwrite loss");

  dualVmStore.rawMap.set("jcc_cinema_db_v2:m:tmdb:99503", JSON.stringify({ s: 7.9, y: CUR_YEAR, t: Date.now() - (24 * 3600 * 1000 - 1000) }));
  const nearExpiryHit = await vmC.ctx.fetchDoubanPrecision({
    title: "临期测试片", origTitle: "", tmdbId: 99503, imdbId: "", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "movie", seasonNum: null
  });
  assert.equal(nearExpiryHit && nearExpiryHit.score, 7.9);
  const nearExpiryMemTtl = vmC.evalInSandbox(`DOUBAN_ITEM_CACHE.get("movie:id99503:s1:${CUR_YEAR}").ttl`);
  assert.ok(nearExpiryMemTtl > 0 && nearExpiryMemTtl <= 1000, `near-expiry persistent item must cap DOUBAN_ITEM_CACHE ttl <= 1000ms, got ${nearExpiryMemTtl}`);

  // 9F. Medium #3: Protected fresh shows sitting at pre-sort slots 16-19 MUST receive Douban precision within 16 cap
  const prot20Legacy = legacyPool24.slice(0, 20).map((s) => Object.assign({}, s, { id: s.id + 1500 }));
  const prot4Fresh = freshPool4.map((s) => Object.assign({}, s, { id: s.id + 1500 }));
  const protAll = prot20Legacy.concat(prot4Fresh);
  const protById = new Map(protAll.map((s) => [s.id, s]));
  let protPrecisionCount = 0;
  const protBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: async (url) => {
      protPrecisionCount++;
      if (/tt(970[1-4])/.test(url)) {
        return { status: 200, data: { id: "https://api.douban.com/v2/movie/99650", title: "当季新剧", rating: { average: "8.8", numRaters: 1500 } } };
      }
      return emptyImdbPost();
    },
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/tv") return { results: protAll };
      if (/^tv\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const s = protById.get(id);
        return {
          id, name: s.name, original_name: s.original_name, first_air_date: s.first_air_date, vote_average: s.vote_average, vote_count: s.vote_count,
          status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 3, air_date: DAYS_10_AGO },
          seasons: [{ season_number: 1, episode_count: 10 }], external_ids: { imdb_id: `tt${id}` },
          images: { backdrops: [], posters: [{ file_path: s.poster_path, iso_639_1: null, width: 1000 }] }
        };
      }
      if (/^tv\/\d+\/season\/1$/.test(apiPath)) return { episodes: [{ episode_number: 3, air_date: DAYS_10_AGO }] };
      return { results: [] };
    }
  });
  const protRes = await protBox.ctx.overseasDramaLatest({ sort_mode: "hot_recent" });
  assert.ok(protPrecisionCount <= 16, `precision lookups must stay capped at 16, got ${protPrecisionCount}`);
  for (const fid of [9701, 9702, 9703, 9704]) {
    const foundFresh = protRes.find((it) => it.id === fid);
    assert.ok(foundFresh && foundFresh.rating === 8.8, `protected fresh show ${fid} must receive Douban precision score 8.8, got ${foundFresh && foundFresh.rating}`);
  }

  // 9G. Medium #4 & #5: latest_update TV picks today-updated old show past pre-slice 20; hot_recent TV downgrades stale det.airDate to tier 1; doc_type="all" triggers wider+tiering
  const latest20New = Array.from({ length: 20 }, (_, i) => ({
    id: 99750 + i, name: `五日前剧${i}`, original_name: `5d Show ${i}`, origin_country: ["US"],
    first_air_date: bjDateShift(-5), popularity: 300 - i, vote_count: 50, vote_average: 7.5, genre_ids: [18], poster_path: `/p${99750 + i}.jpg`
  }));
  const todayOldHot = {
    id: 99701, name: "今日更新老剧", original_name: "Today Old Show", origin_country: ["US"],
    first_air_date: `${PREV_2_YEAR}-01-01`, popularity: 200, vote_count: 400, vote_average: 8.2, genre_ids: [18], poster_path: "/p99701.jpg"
  };
  const tierDowngradeOld = {
    id: 99710, name: "主轨超窗剧", original_name: "Stale Det Show", origin_country: ["US"],
    first_air_date: `${PREV_1_YEAR}-01-01`, popularity: 950, vote_count: 500, vote_average: 8.4, genre_ids: [18], poster_path: "/p99710.jpg"
  };
  const tierStayFresh = {
    id: 99711, name: "主轨当期剧", original_name: "Fresh Tier0 Show", origin_country: ["US"],
    first_air_date: DAYS_20_AGO, popularity: 15, vote_count: 15, vote_average: 7.4, genre_ids: [18], poster_path: "/p99711.jpg"
  };
  const m9gTvMap = new Map(latest20New.concat([todayOldHot, tierDowngradeOld, tierStayFresh]).map((s) => [s.id, s]));
  const docMixedWiderDates = [];
  const mixedDocPrimary = [
    { mt: "tv", id: 99720, name: "近窗纪录A", original_name: "Doc Fresh A", first_air_date: DAYS_10_AGO, popularity: 20, vote_count: 10, vote_average: 7.3, genre_ids: [99], poster_path: "/pd99720.jpg" },
    { mt: "movie", id: 99721, title: "近窗纪录B", original_title: "Doc Fresh B", release_date: DAYS_20_AGO, popularity: 18, vote_count: 10, vote_average: 7.2, genre_ids: [99], poster_path: "/pd99721.jpg" }
  ];
  const mixedDocWider = { mt: "movie", id: 99722, title: "超365天高分纪录", original_title: "Old High Doc", release_date: bjDateShift(-400), popularity: 800, vote_count: 2000, vote_average: 9.4, genre_ids: [99], poster_path: "/pd99722.jpg" };
  let m9gMode = "latest";
  const m9gBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/tv") {
        if (params.with_genres === "99") {
          if (params["air_date.gte"]) docMixedWiderDates.push(params["air_date.gte"]);
          if (params["air_date.gte"] && params["air_date.gte"] < bjDateShift(-365)) return { results: [] };
          if (params.sort_by === "vote_average.desc") return { results: [] };
          return { results: [mixedDocPrimary[0]] };
        }
        if (m9gMode === "latest") {
          if (params.sort_by === "popularity.desc") return { results: [todayOldHot].concat(latest20New) };
          return { results: latest20New };
        }
        return { results: [tierDowngradeOld, tierStayFresh] };
      }
      if (apiPath === "discover/movie") {
        if (params.with_genres === "99") {
          if (params["primary_release_date.gte"]) docMixedWiderDates.push(params["primary_release_date.gte"]);
          if (params.sort_by === "vote_average.desc") return { results: [mixedDocWider] };
          if (params["primary_release_date.gte"] && params["primary_release_date.gte"] < bjDateShift(-365)) return { results: [mixedDocWider] };
          return { results: [mixedDocPrimary[1]] };
        }
        return { results: [] };
      }
      if (/^tv\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        if (id === 99720) {
          return { id, name: "近窗纪录A", first_air_date: DAYS_10_AGO, status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 2, air_date: DAYS_10_AGO }, seasons: [{ season_number: 1, episode_count: 2 }], external_ids: {}, images: { backdrops: [], posters: [{ file_path: "/pd99720.jpg", iso_639_1: null, width: 1000 }] } };
        }
        const s = m9gTvMap.get(id);
        const air = id === 99701 ? TODAY : (id === 99710 ? bjDateShift(-150) : (id === 99711 ? TODAY : bjDateShift(-5)));
        return {
          id, name: s.name, original_name: s.original_name, first_air_date: s.first_air_date, status: "Returning Series",
          last_episode_to_air: { season_number: 1, episode_number: 10, air_date: air },
          seasons: [{ season_number: 1, episode_count: 10 }], external_ids: {},
          images: { backdrops: [], posters: [{ file_path: s.poster_path, iso_639_1: null, width: 1000 }] }
        };
      }
      if (/^tv\/\d+\/season\/1$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const air = id === 99701 || id === 99711 ? TODAY : (id === 99710 ? bjDateShift(-150) : (id === 99720 ? DAYS_10_AGO : bjDateShift(-5)));
        return { episodes: [{ episode_number: 10, air_date: air }] };
      }
      if (/^movie\/9972[12]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const m = id === 99722 ? mixedDocWider : mixedDocPrimary[1];
        return { id, title: m.title, release_date: m.release_date, origin_country: ["US"], vote_average: m.vote_average, vote_count: m.vote_count, imdb_id: "", images: { backdrops: [], posters: [{ file_path: m.poster_path, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const latestTvOut = await m9gBox.ctx.overseasDramaLatest({ sort_mode: "latest_update" });
  assert.equal(latestTvOut[0].id, 99701, "TV latest_update must pull hot-track today-updated old show into pre-detail extension and rank #1");
  m9gMode = "tierDowngrade";
  const tierDownOut = await m9gBox.ctx.overseasDramaLatest({ sort_mode: "hot_recent" });
  assert.deepEqual(Array.from(tierDownOut, (x) => x.id), [99711, 99710], "hot_recent primary TV whose det.airDate falls outside hotWindow must downgrade to tier 1");

  const docMixHot = await m9gBox.ctx.documentaryLatest({ doc_type: "all", sort_mode: "hot_recent" });
  assert.ok(docMixedWiderDates.some((d) => d === bjDateShift(-(365 + 90))), `mixed documentary must trigger 455d wider track, got: ${docMixedWiderDates}`);
  assert.equal(docMixHot[docMixHot.length - 1].id, "movie.99722", "mixed documentary hot_recent must place wider old doc after primary-window docs");
  const docMixTop = await m9gBox.ctx.documentaryLatest({ doc_type: "all", sort_mode: "top_rated" });
  assert.equal(docMixTop[0].id, "movie.99722", "mixed documentary top_rated must keep highest-rated 9.4 item #1 regardless of windowTier");

  // 9H. Low #2: Future displayDate, invalid calendar date ("2026-02-30"), and 15y exact boundary
  const baseNoDisplay = scoreBox.ctx.computeHotRecentScore({ popularity: 50, vote_count: 50, vote_average: 7.5 }, "movie", null, "", TODAY, {});
  const futureDisplay = scoreBox.ctx.computeHotRecentScore({ popularity: 50, vote_count: 50, vote_average: 7.5 }, "movie", null, TOMORROW, TODAY, {});
  const badCalDisplay = scoreBox.ctx.computeHotRecentScore({ popularity: 50, vote_count: 50, vote_average: 7.5 }, "movie", null, "2026-02-30", TODAY, {});
  assert.equal(futureDisplay, baseNoDisplay, "future displayDate must receive recency=0 (not +20)");
  assert.equal(badCalDisplay, baseNoDisplay, "invalid calendar date '2026-02-30' must receive recency=0");
  const yr15Exact = scoreBox.ctx.computeHotRecentScore(
    { popularity: 60, vote_count: 100, vote_average: 7.5, first_air_date: bjDateShift(-(365 * 15)) },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  const yr15Plus1 = scoreBox.ctx.computeHotRecentScore(
    { popularity: 60, vote_count: 100, vote_average: 7.5, first_air_date: bjDateShift(-(365 * 15 + 1)) },
    "tv", null, DAYS_10_AGO, TODAY, { catKey: "overseasDrama", det: null }
  );
  assert.equal(Number((yr15Exact - yr15Plus1).toFixed(4)), 4, "15-year exact boundary (365*15 vs 365*15+1) must shift ageAdj from -6 to -10");

  // --------------------------------------------------------------------------
  // 10. v1.3.2 improvements (10A HTML single-source/narrow, 10B season, 10C storage v2, 10D concurrency/savings, 10E doc/ranking/dates/discover)
  // --------------------------------------------------------------------------

  // 10A. Single-source HTML template & narrow-card badge anti-overlap
  assert.ok(fs.existsSync(path.join(HTML_DIR, "card-template.html")), "src/html/card-template.html must exist");
  for (const legacyTpl of ["template-1.html", "template-2.html", "template-3.html"]) {
    assert.equal(fs.existsSync(path.join(HTML_DIR, legacyTpl)), false, `legacy duplicate ${legacyTpl} must be removed from src/html`);
  }
  const narrowCardItem = {
    id: 91001,
    type: "tmdb",
    mediaType: "tv",
    title: "窄卡防遮挡测试",
    posterPath: "https://img.test/p91001.jpg",
    genreTitle: "S37 更至18集 · 豆瓣 8.9 · 今日更新 · 动画"
  };
  const tNarrow = runHtmlTemplateCheck("template-1.html", narrowCardItem);
  tNarrow.triggerLayout({ width: 240, height: 336, fontScale: 1 });
  assert.equal(tNarrow.elements.epBadge.textContent, "S37 更至18集");
  assert.equal(tNarrow.elements.rateBadge.textContent, "豆瓣 8.9");
  assert.equal(tNarrow.elements.epBadge.style.display, "block");
  assert.equal(tNarrow.elements.rateBadge.style.display, "block");

  tNarrow.triggerLayout({ width: 170, height: 250, fontScale: 1.1 });
  assert.equal(tNarrow.elements.epBadge.textContent, "S37·18集", "medium-narrow card must compact ep badge");
  assert.equal(tNarrow.elements.rateBadge.textContent, "豆 8.9", "medium-narrow card must compact rate badge");
  assert.equal(tNarrow.elements.epBadge.style.display, "block");
  assert.equal(tNarrow.elements.rateBadge.style.display, "block");

  tNarrow.triggerLayout({ width: 125, height: 190, fontScale: 1.35 });
  assert.equal(tNarrow.elements.epBadge.style.display, "none", "extreme-narrow card must hide epBadge to prevent overlap");
  assert.equal(tNarrow.elements.rateBadge.textContent, "豆 8.9");
  assert.equal(tNarrow.elements.rateBadge.style.display, "block");
  assert.ok(tNarrow.elements.meta.textContent.includes("S37·18集"), `extreme-narrow card must fold ep into #meta, got ${tNarrow.elements.meta.textContent}`);

  // 10B. Unified season parsing, IMDb/Pool leak prevention, and Ch3 loop continuation
  const v132SeasonBox = createCatalogSandbox(IOS_JS, {
    onHttpPost: async (url) => {
      if (url.includes("tt9910011") || url.includes("tt9910012")) {
        return { status: 200, data: { id: "https://api.douban.com/v2/movie/99100", title: "测试剧 第二季 OVA", rating: { average: "9.0", numRaters: 2000 } } };
      }
      return emptyImdbPost();
    },
    onHttpGet: async (url) => {
      if (url.includes("subject_suggest?q=tt9910013")) {
        return {
          status: 200,
          data: [
            { id: "5011", title: "续作剧", year: PREV_2_YEAR, episode: "10" },
            { id: "5012", title: "续作剧 第二季", year: CUR_YEAR, episode: "12" }
          ]
        };
      }
      if (url.includes("subject_abstract?subject_id=5012")) {
        return { status: 200, data: { subject: { title: "续作剧 第二季", rate: "8.7", episodes_count: "12" } } };
      }
      if (url.includes("rexxar/api/v2/search/weixin") && url.includes(encodeURIComponent("测试剧A"))) {
        return { status: 200, data: { subjects: { items: [{ target: { id: "5010", type: "tv", title: "测试剧A", year: CUR_YEAR, rating: { value: 7.8, count: 900 } } }] } } };
      }
      if (url.includes("rexxar/api/v2/search/weixin") && url.includes(encodeURIComponent("追分剧"))) {
        return {
          status: 200,
          data: {
            subjects: {
              items: [{ target: { id: "5020", type: "tv", title: "追分剧", year: PREV_2_YEAR, rating: { value: 7.1, count: 1000 } } }]
            }
          }
        };
      }
      if (url.includes(`subject_suggest?q=${encodeURIComponent("追分剧 第二季")}`)) {
        return { status: 200, data: [{ id: "5021", title: "追分剧", year: PREV_2_YEAR, episode: "10" }] };
      }
      if (url.includes(`subject_suggest?q=${encodeURIComponent("追分剧 第2季")}`)) {
        return { status: 200, data: [{ id: "5022", title: "追分剧 第2季", year: CUR_YEAR, episode: "12" }] };
      }
      if (url.includes("subject_abstract?subject_id=5022")) {
        return { status: 200, data: { subject: { title: "追分剧 第2季", rate: "9.0", episodes_count: "12" } } };
      }
      return emptyDoubanGet(url);
    }
  });
  // IMDb returning S2 OVA for S1 must reject 9.0 and fall through to Ch2's real S1 7.8 (or null if absent)
  const imdbOvaFallback = await v132SeasonBox.ctx.fetchDoubanPrecision({
    title: "测试剧A", origTitle: "", tmdbId: 9910011, imdbId: "tt9910011", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 1
  });
  assert.equal(imdbOvaFallback && imdbOvaFallback.score, 7.8, "rejected IMDb S2 OVA must fall through to Ch2 S1 7.8");
  const imdbOvaNoOther = await v132SeasonBox.ctx.fetchDoubanPrecision({
    title: "测试剧B", origTitle: "", tmdbId: 9910012, imdbId: "tt9910012", firstYear: CUR_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 1
  });
  assert.equal(imdbOvaNoOther, null, "rejected IMDb S2 OVA with no S1 match must return null (not 9.0)");
  // IMDb suggest picks exact S2 entry over S1 when multiple seasons appear
  const imdbSugS2 = await v132SeasonBox.ctx.fetchDoubanPrecision({
    title: "续作剧", origTitle: "", tmdbId: 9910013, imdbId: "tt9910013", firstYear: PREV_2_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2
  });
  assert.equal(imdbSugS2 && imdbSugS2.score, 8.7);
  assert.equal(imdbSugS2 && imdbSugS2.scoreExactSeason, true);
  // Pool S2 & Special isolation
  v132SeasonBox.ctx.upsertDoubanPool("池测试剧 第2季", "PoolShow", "tv", { score: 8.9, airedEp: 8, year: CUR_YEAR, inHotPool: true });
  v132SeasonBox.ctx.upsertDoubanPool("池测试剧 特别篇", "PoolShow", "tv", { score: 9.2, airedEp: 1, year: CUR_YEAR, inHotPool: true });
  assert.equal(v132SeasonBox.ctx.lookupDoubanPool("池测试剧", "PoolShow", CUR_YEAR, CUR_YEAR, "tv", 1), null, "Pool S2/Special must NOT leak into S1");
  v132SeasonBox.ctx.upsertDoubanPool("池测试剧", "PoolShow", "tv", { score: 7.6, airedEp: 12, year: CUR_YEAR, inHotPool: true });
  assert.equal(v132SeasonBox.ctx.lookupDoubanPool("池测试剧", "PoolShow", CUR_YEAR, CUR_YEAR, "tv", 1).score, 7.6, "S1 real entry must coexist cleanly with S2 & Special");
  assert.equal(v132SeasonBox.ctx.lookupDoubanPool("池测试剧", "PoolShow", CUR_YEAR, CUR_YEAR, "tv", 2).score, 8.9);
  // Numeral & classifyTitleSeason edge cases
  assert.equal(v132SeasonBox.ctx.classifyTitleSeason("美国恐怖故事 第十二季", 12, "美国恐怖故事"), "exact");
  assert.equal(v132SeasonBox.ctx.classifyTitleSeason("美国恐怖故事 第十二季", 1, "美国恐怖故事"), "wrong_season");
  assert.equal(v132SeasonBox.ctx.classifyTitleSeason("测试剧 第0季", 1, "测试剧"), "non_regular");
  assert.equal(v132SeasonBox.ctx.classifyTitleSeason("Show Season 0", 1, "Show"), "non_regular");
  assert.equal(v132SeasonBox.ctx.classifyTitleSeason("Show Season 2 Part 1", 2, "Show"), "exact");
  assert.equal(v132SeasonBox.ctx.classifyTitleSeason("Show Season 2 Part 1", 1, "Show"), "wrong_season");
  assert.equal(v132SeasonBox.ctx.classifyTitleSeason("测试剧 第一季 第二季", 2, "测试剧"), "ambiguous");
  assert.equal(v132SeasonBox.ctx.unifyNumerals("Gen V"), "Gen V", "Roman V must not rewrite unrelated titles");
  // Ch3 upgrade continues past skipped unseasoned variant to next season variant
  v132SeasonBox.ctx.upsertDoubanPool("追分剧", "", "tv", { score: 7.1, year: PREV_2_YEAR });
  const ch3ContRes = await v132SeasonBox.ctx.fetchDoubanPrecision({
    title: "追分剧", origTitle: "", tmdbId: 9910020, imdbId: "", firstYear: PREV_2_YEAR, latestYear: CUR_YEAR, mediaType: "tv", seasonNum: 2
  });
  assert.equal(ch3ContRes && ch3ContRes.score, 9.0, "Ch3 upgrade must advance to second variant when first yields only series entry");
  assert.equal(ch3ContRes && ch3ContRes.scoreExactSeason, true);

  // 10C. Storage v2 races, hung set, memory cap on reads, and category TTL cap
  // 1) Expired snapshot read must NOT delete concurrent VM B refresh
  const expRaceMap = new Map();
  let expRaceRemoved = false;
  expRaceMap.set("jcc_cinema_db_v2:m:tmdb:77010", JSON.stringify({ s: 5.5, y: PREV_1_YEAR, t: Date.now() - 25 * 3600 * 1000 }));
  const expRaceBox = createCatalogSandbox(IOS_JS, {
    storage: {
      get: async (k) => {
        const snap = expRaceMap.get(k) || null;
        await delay(15);
        return snap;
      },
      set: (k, v) => { expRaceMap.set(k, v); },
      remove: (k) => { expRaceRemoved = true; expRaceMap.delete(k); }
    }
  });
  const expReadPromise = expRaceBox.ctx.readPersistedScore("m:tmdb:77010");
  await delay(3);
  expRaceMap.set("jcc_cinema_db_v2:m:tmdb:77010", JSON.stringify({ s: 8.8, y: CUR_YEAR, t: Date.now() }));
  assert.equal(await expReadPromise, null);
  await delay(10);
  assert.equal(expRaceRemoved, false, "expired read must NOT call remove() and clobber VM B write");
  assert.equal(JSON.parse(expRaceMap.get("jcc_cinema_db_v2:m:tmdb:77010")).s, 8.8);

  // 2) Slow storage read (<250ms) returning stale snapshot must return newer PERSIST_SCORE_MAP score
  const staleRaceBox = createCatalogSandbox(IOS_JS, {
    storage: {
      get: async () => {
        await delay(20);
        return JSON.stringify({ s: 6.1, y: CUR_YEAR, t: Date.now() - 20000 });
      },
      set: () => {},
      remove: () => {}
    }
  });
  const staleRaceP = staleRaceBox.ctx.readPersistedScore("m:tmdb:77011");
  await delay(5);
  staleRaceBox.ctx.savePersistedScore("m:tmdb:77011", 9.1, CUR_YEAR);
  const staleRaceRes = await staleRaceP;
  assert.equal(staleRaceRes && staleRaceRes.s, 9.1, "in-flight stale read must return newer memory score 9.1");

  // 3) Rejected index read must NOT overwrite existing index
  const rejIdxStore = new Map();
  const existingIdxPayload = JSON.stringify({ v: 2, entries: { "m:tmdb:77000": Date.now() } });
  rejIdxStore.set("jcc_cinema_db_v2_idx", existingIdxPayload);
  const rejIdxBox = createCatalogSandbox(IOS_JS, {
    storage: {
      get: async (k) => {
        if (k === "jcc_cinema_db_v2_idx") throw new Error("idx read rejected");
        return rejIdxStore.get(k) || null;
      },
      set: (k, v) => { rejIdxStore.set(k, v); },
      remove: () => {}
    }
  });
  rejIdxBox.ctx.savePersistedScore("m:tmdb:77001", 8.2, CUR_YEAR);
  await rejIdxBox.ctx.flushPersistedScores(1000);
  assert.equal(rejIdxStore.get("jcc_cinema_db_v2_idx"), existingIdxPayload, "rejected index read must preserve pre-existing index");

  // 4) Hung storage.set must timeout (400ms) and keep subsequent flushes working
  const hungSetMap = new Map();
  const hungSetBox = createCatalogSandbox(IOS_JS, {
    storage: {
      get: (k) => hungSetMap.get(k) || null,
      set: (k, v) => {
        if (k === "jcc_cinema_db_v2:m:tmdb:77020") return new Promise(() => {});
        hungSetMap.set(k, v);
      },
      remove: () => {}
    }
  });
  const tHangSetStart = Date.now();
  hungSetBox.ctx.savePersistedScore("m:tmdb:77020", 7.9, CUR_YEAR);
  await hungSetBox.ctx.flushPersistedScores(1500);
  assert.ok((Date.now() - tHangSetStart) < 1200, "hung storage.set must time out cleanly without wedging queue");
  hungSetBox.ctx.savePersistedScore("m:tmdb:77021", 8.5, CUR_YEAR);
  await hungSetBox.ctx.flushPersistedScores(1000);
  assert.equal(JSON.parse(hungSetMap.get("jcc_cinema_db_v2:m:tmdb:77021")).s, 8.5, "flush queue must stay healthy after hung set");

  // 5) Reading >300 entries respects 300-entry PERSIST_SCORE_MAP cap
  const bigReadMap = new Map();
  const baseReadTs = Date.now();
  for (let i = 0; i < 305; i++) {
    bigReadMap.set(`jcc_cinema_db_v2:m:tmdb:${78000 + i}`, JSON.stringify({ s: 8.0, y: CUR_YEAR, t: baseReadTs - 5000 + i }));
  }
  const bigReadBox = createCatalogSandbox(IOS_JS, {
    storage: { get: (k) => bigReadMap.get(k) || null, set: () => {}, remove: () => {} }
  });
  for (let i = 0; i < 305; i++) {
    await bigReadBox.ctx.readPersistedScore(`m:tmdb:${78000 + i}`);
  }
  assert.equal(bigReadBox.evalInSandbox("PERSIST_SCORE_MAP.size"), 300, "PERSIST_SCORE_MAP cap must apply on read path too");

  // 6) Category cache TTL capped to near-expiry persisted remaining TTL
  const catTtlStore = makeBackingStorage(false);
  catTtlStore.rawMap.set("jcc_cinema_db_v2:m:tmdb:1001", JSON.stringify({ s: 8.4, y: CUR_YEAR, t: Date.now() - (24 * 3600 * 1000 - 1500) }));
  const catTtlBox = createCatalogSandbox(IOS_JS, {
    storage: catTtlStore.api,
    onHttpGet: emptyDoubanGet
  });
  await catTtlBox.ctx.overseasMovieLatest({});
  const nearCatTtl = catTtlBox.evalInSandbox('CATEGORY_CACHE.get("cat:overseasMovie:movie:rall:v8:hot_recent:" + todayISO() + ":p1").ttl');
  assert.ok(nearCatTtl > 0 && nearCatTtl <= 1500, `CATEGORY_CACHE ttl must respect near-expiry persist ttl <= 1500ms, got ${nearCatTtl}`);

  // 10D. Concurrency queue-wait separation, region warmup trimming, conditional needEp, all-timeout fallback
  const sem = v132SeasonBox.ctx.createSemaphore(3, 30000, 1500);
  const semOut = await Promise.all(
    Array.from({ length: 12 }, (_, idx) => sem(() => delay(40).then(() => idx + 1), 100))
  );
  assert.deepEqual(semOut, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "execTimeoutMs must start after dequeue so waves 3-4 do not starve");

  const jpWarmBox = createCatalogSandbox(IOS_JS);
  await jpWarmBox.ctx.overseasDramaLatest({ region: "jp" });
  const warmUrls = jpWarmBox.httpCalls.filter((c) => c.url.includes("recommend") || c.url.includes("subject_collection")).map((c) => decodeURIComponent(c.url));
  assert.equal(warmUrls.length, 2, `JP drama must trigger only 2 warmup batches, got ${warmUrls}`);
  assert.ok(warmUrls.some((u) => u.includes("日本")) && warmUrls.some((u) => u.includes("tv_japanese")));
  assert.ok(!warmUrls.some((u) => u.includes("韩国") || u.includes("欧美") || u.includes("tv_american") || u.includes("tv_korean")));

  // Complete TMDB episode info + subject_abstract score skips redundant rexxar tv detail GET
  const skipRexBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/tv") {
        return { results: [{ id: 79001, name: "完整集数美剧", original_name: "Full Ep Show", origin_country: ["US"], first_air_date: DAYS_20_AGO, popularity: 120, vote_count: 80, vote_average: 7.9, genre_ids: [18], poster_path: "/p79001.jpg" }] };
      }
      if (apiPath === "tv/79001") {
        return {
          id: 79001, name: "完整集数美剧", original_name: "Full Ep Show", first_air_date: DAYS_20_AGO, status: "Returning Series",
          last_episode_to_air: { season_number: 1, episode_number: 8, air_date: DAYS_20_AGO },
          seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {}, images: { backdrops: [], posters: [{ file_path: "/p79001.jpg", iso_639_1: null, width: 1000 }] }
        };
      }
      return { results: [] };
    },
    onHttpGet: async (url) => {
      if (url.includes("subject_suggest")) return { status: 200, data: [{ id: "7901", title: "完整集数美剧", year: CUR_YEAR, episode: "8" }] };
      if (url.includes("subject_abstract?subject_id=7901")) return { status: 200, data: { subject: { title: "完整集数美剧", rate: "8.3", episodes_count: "8" } } };
      return emptyDoubanGet(url);
    }
  });
  const skipRexOut = await skipRexBox.ctx.overseasDramaLatest({});
  assert.equal(skipRexOut[0].rating, 8.3);
  assert.equal(
    skipRexBox.httpCalls.some((c) => c.url.includes("rexxar/api/v2/tv/7901")),
    false,
    "overseas TV with complete TMDB episodes + abstract score must skip extra rexxar detail GET"
  );

  // All-detail-timeout fallback in overseasMovieLatest retains non-zh candidates and skips CATEGORY_CACHE
  const mvFallbackBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/movie") {
        if (params.with_origin_country === "CN") return { results: [] };
        return {
          results: [
            { id: 79101, title: "海外保底片", original_title: "Fallback En", original_language: "en", release_date: DAYS_10_AGO, popularity: 120, vote_count: 80, vote_average: 7.7, genre_ids: [18], poster_path: "/m79101.jpg" },
            { id: 79102, title: "华语片疑似", original_title: "Fallback Zh", original_language: "zh", release_date: DAYS_10_AGO, popularity: 130, vote_count: 90, vote_average: 7.9, genre_ids: [18], poster_path: "/m79102.jpg" }
          ]
        };
      }
      if (/^movie\/7910[12]$/.test(apiPath)) throw new Error("detail timeout");
      return { results: [] };
    },
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost
  });
  const mvFallbackRes = await mvFallbackBox.ctx.overseasMovieLatest({});
  assert.deepEqual(Array.from(mvFallbackRes, (x) => x.id), [79101], "all-detail-timeout must degrade to non-zh candidates");
  assert.equal(mvFallbackBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "degraded fallback list must NOT be cached");

  // 10E. Documentary default top_rated, TV latest_update +8 by preScore, invalid calendar date in VideoItem, Discover failure recovery
  const docDefBox = createCatalogSandbox(IOS_JS);
  await docDefBox.ctx.documentaryLatest({});
  assert.ok(
    docDefBox.tmdbCalls.some((c) => c.path.startsWith("discover/") && c.params && c.params.sort_by === "vote_average.desc"),
    "documentaryLatest default sort_mode must query vote_average.desc"
  );

  const l20New = Array.from({ length: 20 }, (_, i) => ({
    id: 80100 + i, name: `新剧${i}`, original_name: `New ${i}`, origin_country: ["US"],
    first_air_date: bjDateShift(-2), popularity: 100 - i, vote_count: 50, vote_average: 7.5, genre_ids: [18], poster_path: `/p${80100 + i}.jpg`
  }));
  const l10LowOld = Array.from({ length: 10 }, (_, i) => ({
    id: 80200 + i, name: `冷门老剧${i}`, original_name: `Low Old ${i}`, origin_country: ["US"],
    first_air_date: `${PREV_2_YEAR}-01-0${(i % 9) + 1}`, popularity: 5, vote_count: 10, vote_average: 6.5, genre_ids: [18], poster_path: `/p${80200 + i}.jpg`
  }));
  const lHighHotOld = {
    id: 80299, name: "头部热门老剧", original_name: "Top Hot Old", origin_country: ["US"],
    first_air_date: "2018-01-01", popularity: 500, vote_count: 900, vote_average: 8.8, genre_ids: [18], poster_path: "/p80299.jpg"
  };
  const lAllMap = new Map(l20New.concat(l10LowOld, [lHighHotOld]).map((x) => [x.id, x]));
  const latestHotBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/tv") return { results: l20New.concat(l10LowOld, [lHighHotOld]) };
      if (/^tv\/80\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const s = lAllMap.get(id);
        const air = id === 80299 ? TODAY : bjDateShift(-15);
        return {
          id, name: s.name, original_name: s.original_name, first_air_date: s.first_air_date, status: "Returning Series",
          last_episode_to_air: { season_number: 1, episode_number: 5, air_date: air },
          seasons: [{ season_number: 1, episode_count: 10 }], external_ids: {},
          images: { backdrops: [], posters: [{ file_path: s.poster_path, iso_639_1: null, width: 1000 }] }
        };
      }
      if (/^tv\/80\d+\/season\/1$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const air = id === 80299 ? TODAY : bjDateShift(-15);
        return { episodes: [{ episode_number: 5, air_date: air }] };
      }
      return { results: [] };
    }
  });
  const latestHotRes = await latestHotBox.ctx.overseasDramaLatest({ sort_mode: "latest_update" });
  assert.equal(latestHotRes[0].id, 80299, "TV latest_update +8 must pick highest preScore hot show across tail and rank #1");

  const badDateItem = v132SeasonBox.ctx.buildVideoItem(
    { raw: { id: 80301, release_date: "2026-02-30", vote_count: 50, vote_average: 7.5, genre_ids: [18] }, title: "坏日期电影" },
    "movie", null, null, { today: TODAY, yest: YEST }
  ).item;
  assert.equal(badDateItem.releaseDate, "", "invalid calendar date '2026-02-30' must be stripped from releaseDate");
  assert.equal(badDateItem.genreTitle.includes("02.30"), false, "invalid calendar date must not render as 02.30上映");

  let discFailOnce = true;
  const discFailBox = createCatalogSandbox(IOS_JS, {
    onTmdbGet: async (apiPath, params) => {
      if (apiPath === "discover/movie") {
        if (params.with_origin_country === "CN") return { results: [] };
        if (params.sort_by === "primary_release_date.desc" && discFailOnce) {
          discFailOnce = false;
          throw new Error("discover timeout");
        }
        if (params.sort_by === "primary_release_date.desc") {
          return { results: [{ id: 80402, title: "恢复最新电影", original_title: "Rec Latest", release_date: TODAY, popularity: 90, vote_count: 40, vote_average: 7.8, genre_ids: [18], poster_path: "/m80402.jpg" }] };
        }
        return { results: [{ id: 80401, title: "热门电影", original_title: "Hot Movie", release_date: DAYS_10_AGO, popularity: 120, vote_count: 80, vote_average: 7.5, genre_ids: [18], poster_path: "/m80401.jpg" }] };
      }
      if (/^movie\/8040[12]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        return { id, title: "M", origin_country: ["US"], vote_average: 7.5, vote_count: 50, imdb_id: "", images: { backdrops: [], posters: [{ file_path: `/m${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    },
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost
  });
  const df1 = await discFailBox.ctx.overseasMovieLatest({});
  assert.deepEqual(Array.from(df1, (x) => x.id), [80401]);
  assert.equal(discFailBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "primary discover failure must NOT cache partial list");
  const df2 = await discFailBox.ctx.overseasMovieLatest({});
  assert.ok(df2.some((x) => x.id === 80402), "retry after discover failure must recover latest track");

  // --------------------------------------------------------------------------
  // 11. v1.4.0 new sections (11A weeklyOnAir, 11B recentTopRated, 11C western/jpKrDrama,
  //     11D classicMasterpieces, 11E hkTw/overseasVariety, 11F upcomingReleases, 11G .rex)
  // --------------------------------------------------------------------------
  // 11A. weeklyOnAir: scope (all/drama/anime), cache isolation, and today > yesterday > 3d ordering (including S2 returning today)
  const weeklyShows = [
    {
      id: 9101,
      name: "三日前剧集",
      original_name: "Three Days Show",
      first_air_date: bjDateShift(-3),
      popularity: 350,
      vote_count: 80,
      vote_average: 8.6,
      genre_ids: [18],
      origin_country: ["US"],
      poster_path: "/t9101.jpg",
      backdrop_path: "/tb9101.jpg",
      airDate: bjDateShift(-3)
    },
    {
      id: 9102,
      name: "昨日新剧",
      original_name: "Yesterday Drama",
      first_air_date: YEST,
      popularity: 120,
      vote_count: 30,
      vote_average: 7.9,
      genre_ids: [18],
      origin_country: ["KR"],
      poster_path: "/t9102.jpg",
      backdrop_path: "/tb9102.jpg",
      airDate: YEST
    },
    {
      id: 9103,
      name: "今日回归第二季",
      original_name: "Returning Today S2",
      first_air_date: PREV_2_YEAR + "-03-01",
      popularity: 95,
      vote_count: 25,
      vote_average: 8.1,
      genre_ids: [18],
      origin_country: ["US"],
      poster_path: "/t9103.jpg",
      backdrop_path: "/tb9103.jpg",
      airDate: TODAY,
      season: 2
    },
    {
      id: 9104,
      name: "今日热播新番",
      original_name: "Anime Airing Today",
      first_air_date: TODAY,
      popularity: 200,
      vote_count: 60,
      vote_average: 8.8,
      genre_ids: [16],
      origin_country: ["JP"],
      poster_path: "/t9104.jpg",
      backdrop_path: "/tb9104.jpg",
      airDate: TODAY
    }
  ];
  const weeklyMap = new Map(weeklyShows.map((s) => [s.id, s]));
  const weeklyBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/tv") {
        let list = weeklyShows.filter((s) => matchesGenreFilter(s.genre_ids, p.with_genres, p.without_genres));
        if (p.page && Number(p.page) > 1) list = [];
        return { results: list };
      }
      if (/^tv\/910[1-4]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const s = weeklyMap.get(id);
        return {
          id,
          name: s.name,
          original_name: s.original_name,
          first_air_date: s.first_air_date,
          origin_country: s.origin_country,
          status: "Returning Series",
          last_episode_to_air: { season_number: s.season || 1, episode_number: 5, air_date: s.airDate },
          next_episode_to_air: null,
          seasons: s.season ? [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 10 }] : [{ season_number: 1, episode_count: 12 }],
          external_ids: {},
          images: { backdrops: [{ file_path: s.backdrop_path, iso_639_1: null, width: 1920 }], posters: [{ file_path: s.poster_path, iso_639_1: null, width: 1000 }] }
        };
      }
      if (/^tv\/910[1-4]\/season\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const s = weeklyMap.get(id);
        return { episodes: [{ episode_number: 5, air_date: s.airDate }] };
      }
      return { results: [] };
    }
  });
  const [wAll, wDrama, wAnime] = await Promise.all([
    weeklyBox.ctx.weeklyOnAir({ scope: "all" }),
    weeklyBox.ctx.weeklyOnAir({ scope: "drama" }),
    weeklyBox.ctx.weeklyOnAir({ scope: "anime" })
  ]);
  assert.deepEqual(Array.from(wAll, (x) => x.id), [9104, 9103, 9102, 9101], "weeklyOnAir must rank today -> yesterday -> 3d ahead of higher-pop 3d show");
  assert.ok(!wDrama.some((x) => x.id === 9104), "weeklyOnAir scope=drama must exclude anime 9104");
  assert.ok(wDrama.some((x) => x.id === 9103), "weeklyOnAir scope=drama must keep returning S2 airing today");
  assert.deepEqual(Array.from(wAnime, (x) => x.id), [9104], "weeklyOnAir scope=anime must include only anime 9104");

  // 11B. recentTopRated: media_type all/movie/tv, 365-day window on vote_average.desc, post-Douban >=7.0 floor, homeBanner default share
  const topRatedBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpPost: async (url) => {
      if (url.includes("tt9202002")) {
        return { status: 200, data: { id: "https://api.douban.com/v2/movie/9202", rating: { average: "6.2", numRaters: 1800 } } };
      }
      return emptyImdbPost();
    },
    onHttpGet: emptyDoubanGet,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/movie") {
        if (p.with_origin_country === "CN") return { results: [] };
        const pool = [
          { id: 9201, title: "口碑好电影A", original_title: "Top Film A", release_date: bjDateShift(-30), popularity: 120, vote_average: 8.6, vote_count: 200, genre_ids: [18], poster_path: "/m9201.jpg", backdrop_path: "/mb9201.jpg" },
          { id: 9202, title: "豆瓣偏低电影B", original_title: "Mid Film B", release_date: bjDateShift(-40), popularity: 110, vote_average: 7.8, vote_count: 150, genre_ids: [18], poster_path: "/m9202.jpg", backdrop_path: "/mb9202.jpg" }
        ];
        return { results: pool.filter((x) => !p["vote_average.gte"] || x.vote_average >= Number(p["vote_average.gte"])) };
      }
      if (apiPath === "discover/tv") {
        const pool = [
          { id: 9251, name: "口碑好剧A", original_name: "Top TV A", first_air_date: bjDateShift(-25), popularity: 140, vote_average: 8.9, vote_count: 180, origin_country: ["US"], genre_ids: [18], poster_path: "/t9251.jpg", backdrop_path: "/tb9251.jpg" }
        ];
        return { results: pool.filter((x) => !p["vote_average.gte"] || x.vote_average >= Number(p["vote_average.gte"])) };
      }
      if (apiPath === "movie/9201" || apiPath === "movie/9202") {
        const id = Number(apiPath.split("/")[1]);
        return { id, title: id === 9201 ? "口碑好电影A" : "豆瓣偏低电影B", release_date: bjDateShift(-35), origin_country: ["US"], vote_average: id === 9201 ? 8.6 : 7.8, vote_count: 200, imdb_id: id === 9202 ? "tt9202002" : "", images: { backdrops: [{ file_path: `/mb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/m${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      if (apiPath === "tv/9251") {
        return { id: 9251, name: "口碑好剧A", origin_country: ["US"], vote_average: 8.9, vote_count: 180, status: "Ended", first_air_date: bjDateShift(-25), last_episode_to_air: { season_number: 1, episode_number: 8, air_date: bjDateShift(-25) }, seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {}, images: { backdrops: [{ file_path: "/tb9251.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t9251.jpg", iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const defBannerRes = await topRatedBox.ctx.homeBanner({});
  assertValidVideoItems(defBannerRes, { expectMixed: true, expectPlatform: "ios" });
  const tmdbCallsBeforeSharedTopRated = topRatedBox.tmdbCalls.length;
  const topAllShared = await topRatedBox.ctx.recentTopRated({});
  assert.equal(topRatedBox.tmdbCalls.length, tmdbCallsBeforeSharedTopRated, "recentTopRated({}) must share cache with default homeBanner({})");
  assert.ok(topAllShared.some((x) => x.id === "movie.9201") && topAllShared.some((x) => x.id === "tv.9251"), "recentTopRated all must include both high-rated movie & tv");
  assert.ok(!topAllShared.some((x) => x.id === "movie.9202"), "recentTopRated must exclude Douban-calibrated 6.2 movie.9202");
  assert.ok(topAllShared.every((x) => !x.rating || x.rating >= 7.0), "recentTopRated soft floor must retain >= 7.0 items when available");
  const expectedTopWindow = bjDateShift(-365);
  assert.ok(
    topRatedBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params.sort_by === "vote_average.desc" && c.params["primary_release_date.gte"] === expectedTopWindow),
    "recentTopRated movie vote_average.desc must constrain primary_release_date.gte to 365d window"
  );
  assert.ok(
    topRatedBox.tmdbCalls.some((c) => c.path === "discover/tv" && c.params.sort_by === "vote_average.desc" && c.params["first_air_date.gte"] === expectedTopWindow),
    "recentTopRated tv vote_average.desc must constrain first_air_date.gte to 365d window"
  );
  const [topMvOnly, topTvOnly] = await Promise.all([
    topRatedBox.ctx.recentTopRated({ media_type: "movie" }),
    topRatedBox.ctx.recentTopRated({ media_type: "tv" })
  ]);
  assert.ok(topMvOnly.every((x) => x.mediaType === "movie" && typeof x.id === "number"));
  assert.ok(topTvOnly.every((x) => x.mediaType === "tv" && typeof x.id === "number"));

  // 11C. overseasDramaLatest(region=western) & jpKrDramaLatest(jpkr/kr/jp) + CN exclusion + cache isolation
  const regWarmUrls = [];
  const jpKrBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpPost: emptyImdbPost,
    onHttpGet: async (url) => {
      regWarmUrls.push(url);
      return emptyDoubanGet(url);
    },
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/tv") {
        const shows = [
          { id: 9301, name: "美剧测试", original_name: "US Test", origin_country: ["US"], first_air_date: YEST, popularity: 120, vote_count: 30, vote_average: 8.1, genre_ids: [18], poster_path: "/t9301.jpg", backdrop_path: "/tb9301.jpg" },
          { id: 9302, name: "日剧测试", original_name: "JP Test", origin_country: ["JP"], first_air_date: TODAY, popularity: 130, vote_count: 35, vote_average: 8.3, genre_ids: [18], poster_path: "/t9302.jpg", backdrop_path: "/tb9302.jpg" },
          { id: 9303, name: "韩剧测试", original_name: "KR Test", origin_country: ["KR"], first_air_date: DAYS_10_AGO, popularity: 115, vote_count: 25, vote_average: 8.0, genre_ids: [18], poster_path: "/t9303.jpg", backdrop_path: "/tb9303.jpg" },
          { id: 9304, name: "中日合拍剧", original_name: "JP-CN Collab", origin_country: ["JP", "CN"], first_air_date: TODAY, popularity: 200, vote_count: 50, vote_average: 7.5, genre_ids: [18], poster_path: "/t9304.jpg", backdrop_path: "/tb9304.jpg" }
        ];
        const allow = p.with_origin_country ? new Set(String(p.with_origin_country).split("|")) : null;
        return { results: allow ? shows.filter((s) => s.origin_country.some((c) => allow.has(c))) : shows };
      }
      if (/^tv\/930[1-4]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const cMap = { 9301: ["US"], 9302: ["JP"], 9303: ["KR"], 9304: ["JP", "CN"] };
        return { id, name: `Show ${id}`, origin_country: cMap[id], vote_average: 8.1, vote_count: 30, status: "Returning Series", first_air_date: TODAY, last_episode_to_air: { season_number: 1, episode_number: 4, air_date: TODAY }, seasons: [{ season_number: 1, episode_count: 10 }], external_ids: {}, images: { backdrops: [{ file_path: `/tb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/t${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const westernRes = await jpKrBox.ctx.overseasDramaLatest({ region: "western" });
  assert.deepEqual(Array.from(westernRes, (x) => x.id), [9301], "overseasDramaLatest(region=western) must return Western US/GB/CA/AU/EU shows");
  assert.ok(
    jpKrBox.tmdbCalls.some((c) => c.path === "discover/tv" && c.params.with_origin_country === "US|GB|CA|AU|DE|FR|ES|IT"),
    "western region must query US|GB|CA|AU|DE|FR|ES|IT"
  );
  const westernWarm = regWarmUrls.filter((u) => u.includes("tv/recommend") || u.includes("subject_collection/"));
  assert.equal(westernWarm.length, 2, `western region must warm strictly 2 Western Douban batches, got ${westernWarm.length}`);
  assert.ok(!westernWarm.some((u) => u.includes("tv_korean") || u.includes("tv_japanese")), "western region must NOT warm JP/KR Douban batches");

  const [jkAll, jkKr, jkJp] = await Promise.all([
    jpKrBox.ctx.jpKrDramaLatest({}),
    jpKrBox.ctx.jpKrDramaLatest({ region: "kr" }),
    jpKrBox.ctx.jpKrDramaLatest({ region: "jp" })
  ]);
  assert.deepEqual(Array.from(jkAll, (x) => x.id).sort(), [9302, 9303], "jpKrDramaLatest({}) defaults to jpkr and excludes CN collab 9304");
  assert.deepEqual(Array.from(jkKr, (x) => x.id), [9303], "jpKrDramaLatest(kr) must keep only KR show 9303");
  assert.deepEqual(Array.from(jkJp, (x) => x.id), [9302], "jpKrDramaLatest(jp) must exclude JP+CN collab 9304 and keep 9302");

  // 11D. classicMasterpieces: lte -365d cutoff, genre=crime_mystery, daily rotation vs fixed, and sparse rotated-page fallback
  const makeClassicBox = (mockNowMs, sparsePageGt1 = false) => {
    const dayCalls = [];
    const box = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (apiPath, p) => {
        if (apiPath === "discover/movie" || apiPath === "discover/tv") {
          dayCalls.push({ path: apiPath, params: p });
          if (sparsePageGt1 && Number(p.page || 1) > 1) return { results: [] };
          if (apiPath === "discover/movie") {
            return {
              results: [{ id: 9401, title: "经典悬疑影", original_title: "Classic Crime Movie", release_date: "2006-10-06", popularity: 300, vote_average: 8.8, vote_count: 18000, genre_ids: [80, 9648], poster_path: "/m9401.jpg", backdrop_path: "/mb9401.jpg" }]
            };
          }
          return {
            results: [{ id: 9451, name: "经典犯罪剧", original_name: "Classic Crime TV", first_air_date: "2008-01-20", popularity: 280, vote_average: 9.2, vote_count: 12000, origin_country: ["US"], genre_ids: [80, 18], poster_path: "/t9451.jpg", backdrop_path: "/tb9451.jpg" }]
          };
        }
        if (apiPath === "movie/9401") {
          return { id: 9401, title: "经典悬疑影", origin_country: ["US"], vote_average: 8.8, vote_count: 18000, imdb_id: "", images: { backdrops: [{ file_path: "/mb9401.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/m9401.jpg", iso_639_1: null, width: 1000 }] } };
        }
        if (apiPath === "tv/9451") {
          return { id: 9451, name: "经典犯罪剧", origin_country: ["US"], vote_average: 9.2, vote_count: 12000, status: "Ended", first_air_date: "2008-01-20", last_episode_to_air: { season_number: 5, episode_number: 16, air_date: "2013-09-29" }, seasons: [{ season_number: 5, episode_count: 16 }], external_ids: {}, images: { backdrops: [{ file_path: "/tb9451.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t9451.jpg", iso_639_1: null, width: 1000 }] } };
        }
        return { results: [] };
      }
    });
    box.evalInSandbox(`Date.now = () => ${mockNowMs};`);
    return { box, dayCalls };
  };
  const origDateNow = Date.now;
  try {
    const d1 = makeClassicBox(Date.UTC(2026, 5, 1, 12, 0, 0), false);
    const c1 = await d1.box.ctx.classicMasterpieces({ genre: "crime_mystery", daily_rotate: "on" });
    const d2 = makeClassicBox(Date.UTC(2026, 5, 2, 12, 0, 0), false);
    const dFixedBox = makeClassicBox(Date.UTC(2026, 5, 2, 12, 0, 0), false);
    const [c2, cFixed] = await Promise.all([
      d2.box.ctx.classicMasterpieces({ genre: "crime_mystery", daily_rotate: "on" }),
      dFixedBox.box.ctx.classicMasterpieces({ genre: "crime_mystery", daily_rotate: "off" })
    ]);
    assertValidVideoItems(c1, { expectMixed: true, expectPlatform: "ios" });
    assertValidVideoItems(c2, { expectMixed: true, expectPlatform: "ios" });
    const pDay1 = d1.dayCalls.find((c) => c.path === "discover/movie").params.page;
    const pDay2 = d2.dayCalls.find((c) => c.path === "discover/movie").params.page;
    const pFixed = dFixedBox.dayCalls.find((c) => c.path === "discover/movie" && c.params.page === 1);
    assert.notEqual(pDay1, pDay2, "daily_rotate=on across consecutive Beijing dates must rotate TMDB page");
    assert.ok(pFixed, "daily_rotate=off must query fixed TMDB page 1");
    assert.equal(d1.dayCalls.find((c) => c.path === "discover/movie").params["primary_release_date.lte"], "2025-06-01");
    assert.equal(d1.dayCalls.find((c) => c.path === "discover/movie").params.with_genres, "80|9648|53");
    assert.equal(cFixed[0].mediaType === "tv" ? cFixed[0].id : cFixed[1].id, "tv.9451");

    // Pick a date whose (daySeed % 5) + 1 > 1 to guarantee fallback to TMDB page 1 executes
    let gt1DateMs = Date.UTC(2026, 5, 1, 12, 0, 0);
    while (((Math.floor((gt1DateMs + 8 * 3600 * 1000) / 86400000) % 5) + 1) <= 1) {
      gt1DateMs += 86400000;
    }
    const sparseClassic = makeClassicBox(gt1DateMs, true);
    const sparseRes = await sparseClassic.box.ctx.classicMasterpieces({ daily_rotate: "on" });
    assert.ok(sparseRes.some((x) => x.id === "movie.9401") && sparseRes.some((x) => x.id === "tv.9451"), "sparse rotated classic page must fallback to TMDB page 1");
  } finally {
    Date.now = origDateNow;
  }

  // 11E. hkTwLatest & overseasVarietyLatest (region, CN exclusion, 期 unit)
  const hkVarBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/movie") {
        if (p.with_origin_country === "CN") return { results: [] };
        return {
          results: [
            { id: 9501, title: "九龙城寨", original_title: "Twilight", release_date: DAYS_10_AGO, popularity: 150, vote_count: 40, vote_average: 8.2, genre_ids: [28], poster_path: "/m9501.jpg", backdrop_path: "/mb9501.jpg" }
          ]
        };
      }
      if (apiPath === "discover/tv") {
        const list = [
          { id: 9511, name: "新闻女王", original_name: "Queen of News", origin_country: ["HK"], first_air_date: YEST, popularity: 140, vote_count: 30, vote_average: 8.0, genre_ids: [18], poster_path: "/t9511.jpg", backdrop_path: "/tb9511.jpg" },
          { id: 9521, name: "尹食堂", original_name: "Youns Kitchen", origin_country: ["KR"], first_air_date: TODAY, popularity: 160, vote_count: 35, vote_average: 8.4, genre_ids: [10764], poster_path: "/t9521.jpg", backdrop_path: "/tb9521.jpg" },
          { id: 9522, name: "全美达人", original_name: "Got Talent", origin_country: ["US"], first_air_date: YEST, popularity: 150, vote_count: 25, vote_average: 7.7, genre_ids: [10764], poster_path: "/t9522.jpg", backdrop_path: "/tb9522.jpg" },
          { id: 9523, name: "合拍陆综", original_name: "CN Variety", origin_country: ["CN"], first_air_date: TODAY, popularity: 220, vote_count: 50, vote_average: 7.5, genre_ids: [10764], poster_path: "/t9523.jpg", backdrop_path: "/tb9523.jpg" }
        ];
        const allow = p.with_origin_country ? new Set(String(p.with_origin_country).split("|")) : null;
        return {
          results: list.filter((s) =>
            matchesGenreFilter(s.genre_ids, p.with_genres, p.without_genres) &&
            (!allow || s.origin_country.some((c) => allow.has(c)))
          )
        };
      }
      if (apiPath === "movie/9501") {
        return { id: 9501, title: "九龙城寨", origin_country: ["HK"], vote_average: 8.2, vote_count: 40, imdb_id: "", images: { backdrops: [{ file_path: "/mb9501.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/m9501.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (/^tv\/95[12]\d$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const cMap = { 9511: ["HK"], 9521: ["KR"], 9522: ["US"], 9523: ["CN"] };
        return { id, name: `Show ${id}`, origin_country: cMap[id], genres: [{ id: id === 9511 ? 18 : 10764 }], vote_average: 8.1, vote_count: 30, status: "Returning Series", first_air_date: TODAY, last_episode_to_air: { season_number: 1, episode_number: 6, air_date: TODAY }, seasons: [{ season_number: 1, episode_count: 12 }], external_ids: {}, images: { backdrops: [{ file_path: `/tb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/t${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const [hkAll, hkMv, hkTv, ovKr, ovWest] = await Promise.all([
    hkVarBox.ctx.hkTwLatest({}),
    hkVarBox.ctx.hkTwLatest({ media_type: "movie" }),
    hkVarBox.ctx.hkTwLatest({ media_type: "tv" }),
    hkVarBox.ctx.overseasVarietyLatest({ region: "kr" }),
    hkVarBox.ctx.overseasVarietyLatest({ region: "western" })
  ]);
  assert.ok(hkAll.some((x) => x.id === "movie.9501") && hkAll.some((x) => x.id === "tv.9511"), "hkTwLatest(all) must include HK movie & tv");
  assert.deepEqual(Array.from(hkMv, (x) => x.id), [9501]);
  assert.deepEqual(Array.from(hkTv, (x) => x.id), [9511]);
  assert.deepEqual(Array.from(ovKr, (x) => x.id), [9521], "overseasVarietyLatest(kr) must keep only KR show 9521");
  assert.ok(ovKr[0].genreTitle.includes("更至6期"), `overseasVariety must use 期 unit, got ${ovKr[0].genreTitle}`);
  assert.deepEqual(Array.from(ovWest, (x) => x.id), [9522], "overseasVarietyLatest(western) must keep US show 9522 and exclude CN");

  // 11F. upcomingReleases: 0 Douban HTTP calls, tomorrow..+45d bounds, countdown format & HTML template check
  const day10Ahead = bjDateShift(10);
  const upBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/movie") {
        return {
          results: [
            { id: 9601, title: "明日首映影", original_title: "Tomorrow Movie", release_date: TOMORROW, popularity: 300, vote_average: 0, vote_count: 0, genre_ids: [878], poster_path: "/m9601.jpg", backdrop_path: "/mb9601.jpg" },
            { id: 9602, title: "十日定档影", original_title: "Day10 Movie", release_date: day10Ahead, popularity: 200, vote_average: 0, vote_count: 0, genre_ids: [18], poster_path: "/m9602.jpg", backdrop_path: "/mb9602.jpg" }
          ]
        };
      }
      if (apiPath === "discover/tv") {
        return {
          results: [
            { id: 9651, name: "明日开播剧", original_name: "Tomorrow Show", first_air_date: TOMORROW, popularity: 250, vote_average: 0, vote_count: 0, genre_ids: [18], poster_path: "/t9651.jpg", backdrop_path: "/tb9651.jpg" },
            { id: 9652, name: "十日定档剧", original_name: "Day10 Show", first_air_date: day10Ahead, popularity: 180, vote_average: 0, vote_count: 0, genre_ids: [18], poster_path: "/t9652.jpg", backdrop_path: "/tb9652.jpg" }
          ]
        };
      }
      if (/^movie\/960[12]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        return { id, title: "UpMv", origin_country: ["US"], vote_average: 0, vote_count: 0, release_date: id === 9601 ? TOMORROW : day10Ahead, imdb_id: "tt9601", images: { backdrops: [{ file_path: `/mb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/m${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      if (/^tv\/965[12]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const air = id === 9651 ? TOMORROW : day10Ahead;
        return { id, name: "UpTv", origin_country: ["US"], genres: [{ id: 18 }], vote_average: 0, vote_count: 0, status: "Returning Series", first_air_date: air, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: air }, seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 10 }], external_ids: {}, images: { backdrops: [{ file_path: `/tb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/t${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const upItems = await upBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
  assert.equal(upBox.httpCalls.length, 0, `upcomingReleases must make ZERO Douban HTTP calls, got ${upBox.httpCalls.length}`);
  assertValidVideoItems(upItems, { expectMixed: true, expectPlatform: "ios" });
  const upMvTomorrow = upItems.find((x) => x.id === "movie.9601");
  const upMvLater = upItems.find((x) => x.id === "movie.9602");
  const upTvTomorrow = upItems.find((x) => x.id === "tv.9651");
  const upTvLater = upItems.find((x) => x.id === "tv.9652");
  const expectedLaterDate = day10Ahead.slice(0, 4) === CUR_YEAR ? day10Ahead.slice(5, 10).replace("-", ".") : day10Ahead.replace(/-/g, ".");
  assert.ok(upMvTomorrow && upMvTomorrow.genreTitle.includes("明日上映") && upMvTomorrow.rating === undefined);
  assert.ok(upMvLater && upMvLater.genreTitle.includes(`${expectedLaterDate}上映`));
  assert.ok(upTvTomorrow && upTvTomorrow.genreTitle.includes("明日开播") && !upTvTomorrow.genreTitle.includes("全") && !upTvTomorrow.genreTitle.includes("更至"));
  assert.ok(upTvLater && upTvLater.genreTitle.includes(`${expectedLaterDate}开播`));
  assert.ok(
    upBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params["primary_release_date.gte"] === TOMORROW && c.params["primary_release_date.lte"] === bjDateShift(45)),
    "upcomingReleases movie discover must use tomorrow..+45d bounds"
  );

  const tUpcoming = runHtmlTemplateCheck("template-3.html", upTvTomorrow);
  assert.ok(tUpcoming.elements.meta.className.includes("is-fresh"), "明日开播 must highlight is-fresh on card template");
  assert.ok(tUpcoming.elements.meta.textContent.startsWith("• 明日开播"), `expected • 明日开播 prefix, got ${tUpcoming.elements.meta.textContent}`);
  assert.equal(tUpcoming.elements.epBadge.textContent, "", "upcoming card must have empty epBadge");
  assert.equal(tUpcoming.elements.rateBadge.textContent, "", "upcoming card must have empty rateBadge");

  // 11G. Verify packaged .rex archives match v1.4.5 (iOS/tvOS 20 sections, iOS-standard 25 sections, 20 modules, 19 banner options)
  const inspectRex = (rexFile, expectedScript) => JSON.parse(
    execFileSync(
      "python3",
      [
        "-BO",
        "-c",
        "import json,re,sys,zipfile; zf=zipfile.ZipFile(sys.argv[1]); man=json.loads(zf.read('rex-manifest.json').decode()); home=json.loads(zf.read('rex-home.json').decode()); lay=json.loads(zf.read('rex-layout.json').decode()); sc=zf.read(f'rex-scripts/{sys.argv[2]}').decode(); meta=json.loads(re.search(r'WidgetMetadata\\s*=\\s*(\\{[\\s\\S]*?\\n\\});', sc).group(1)); print(json.dumps({'manifest':man,'home':home,'names':zf.namelist(),'scriptText':sc,'layout':lay,'meta':meta}, ensure_ascii=False))",
        rexFile,
        expectedScript
      ],
      { encoding: "utf8" }
    )
  );
  for (const [rexPathPkg, scriptNm, expSections] of [
    [iosRexPath, "jcc.private.cinema.js", 20],
    [iosStandardRexPath, "jcc.private.cinema.js", 25],
    [tvosRexPath, "jcc.private.cinema.tv.js", 20]
  ]) {
    const pkg = inspectRex(rexPathPkg, scriptNm);
    assert.equal(pkg.layout.length, expSections, `${path.basename(rexPathPkg)} must contain ${expSections} sections`);
    assert.equal(pkg.meta.version, "1.4.5");
    assert.equal(pkg.meta.modules.length, 20);
    const hb = pkg.meta.modules.find((m) => m.functionName === "homeBanner");
    assert.equal(hb.params.find((p) => p.name === "category").value, "recentTopRated");
    const hbOpts = hb.params.find((p) => p.name === "category").enumOptions;
    assert.equal(hbOpts.length, 19);
    const hbVals = hbOpts.map((o) => o.value);
    assert.ok(hbVals.includes("cnPlatformCharts"), "homeBanner must include cnPlatformCharts option");
    const upRelIdx = hbVals.indexOf("upcomingReleases");
    assert.ok(upRelIdx >= 0, "homeBanner must include upcomingReleases option");
    assert.equal(hbVals[upRelIdx + 1], "upcomingCnDrama", "homeBanner must place upcomingCnDrama right after upcomingReleases");
    assert.equal(hbVals[upRelIdx + 2], "upcomingOverseasDrama", "homeBanner must place upcomingOverseasDrama right after upcomingCnDrama");

    for (const upFn of ["upcomingCnDrama", "upcomingOverseasDrama"]) {
      const upMod = pkg.meta.modules.find((m) => m.functionName === upFn);
      assert.ok(upMod && upMod.requiresWebView === false && upMod.cacheDuration === 1800, `${upFn} module metadata invalid`);
      const daysParam = upMod.params.find((p) => p.name === "days_ahead");
      assert.equal(daysParam && daysParam.value, "45", `${upFn}.days_ahead default must be 45`);
      assert.deepEqual(
        daysParam.enumOptions.map((o) => o.value),
        ["30", "45", "90"],
        `${upFn}.days_ahead options must be 30/45/90`
      );
    }

    const hbUpType = hb.params.find((p) => p.name === "upcoming_media_type");
    assert.ok(hbUpType && hbUpType.value === "all", "homeBanner.upcoming_media_type default must be all");
    assert.deepEqual(hbUpType.belongTo, { paramName: "category", value: ["upcomingReleases"] });
    const hbDays = hb.params.find((p) => p.name === "days_ahead");
    assert.ok(hbDays && hbDays.value === "45", "homeBanner.days_ahead default must be 45");
    assert.deepEqual(hbDays.belongTo, { paramName: "category", value: ["upcomingReleases", "upcomingCnDrama", "upcomingOverseasDrama"] });

    const cnMod = pkg.meta.modules.find((m) => m.functionName === "cnPlatformCharts");
    assert.ok(cnMod && cnMod.requiresWebView === false, "cnPlatformCharts module metadata must exist");
    const cnPlatParam = cnMod.params.find((p) => p.name === "platform");
    assert.equal(cnPlatParam.value, "tencent");
    assert.deepEqual(
      cnPlatParam.enumOptions.map((o) => o.value),
      ["tencent", "iqiyi", "youku", "mgtv", "bilibili"]
    );
    const cnTypeParam = cnMod.params.find((p) => p.name === "media_type");
    assert.equal(cnTypeParam.value, "all");
    assert.deepEqual(
      cnTypeParam.enumOptions.map((o) => o.value),
      ["all", "tv", "movie", "anime", "variety"]
    );
    assert.equal(pkg.layout[0].items[0].params.find((p) => p.key === "category").value, "recentTopRated");
    const row4 = pkg.layout.find((s) => s.id === "row-4-western-drama");
    assert.ok(row4 && row4.items[0].params.some((p) => p.key === "region" && p.value === "western"), "row-4-western-drama must pass region=western");
    const row16 = pkg.layout.find((s) => s.id === "row-16-upcoming");
    assert.ok(
      row16 &&
        row16.items[0].functionId === "upcomingReleases" &&
        row16.items[0].params.some((p) => p.key === "media_type" && p.value === "movie") &&
        row16.items[0].params.some((p) => p.key === "days_ahead" && p.value === "45"),
      "row-16-upcoming must pass media_type=movie and days_ahead=45"
    );
    const row17 = pkg.layout.find((s) => s.id === "row-17-upcoming-cn-drama");
    assert.ok(
      row17 &&
        row17.items[0].functionId === "upcomingCnDrama" &&
        row17.items[0].params.some((p) => p.key === "days_ahead" && p.value === "45"),
      "row-17-upcoming-cn-drama must call upcomingCnDrama with days_ahead=45"
    );
    const row18 = pkg.layout.find((s) => s.id === "row-18-upcoming-overseas-drama");
    assert.ok(
      row18 &&
        row18.items[0].functionId === "upcomingOverseasDrama" &&
        row18.items[0].params.some((p) => p.key === "days_ahead" && p.value === "45"),
      "row-18-upcoming-overseas-drama must call upcomingOverseasDrama with days_ahead=45"
    );
    const odMod = pkg.meta.modules.find((m) => m.functionName === "overseasDramaLatest");
    assert.equal(odMod.params.find((p) => p.name === "region").value, "all", "overseasDramaLatest default region in WidgetMetadata must stay all");
    const jkMod = pkg.meta.modules.find((m) => m.functionName === "jpKrDramaLatest");
    assert.equal(jkMod.params.find((p) => p.name === "region").value, "jpkr", "jpKrDramaLatest default region in WidgetMetadata must be jpkr");
  }
  const iosPkg = inspectRex(iosRexPath, "jcc.private.cinema.js");
  assert.equal(iosPkg.manifest.version, 2, "iOS .rex must use manifest v2");
  assert.equal(iosPkg.home.isIndependent, false);
  assert.ok(
    !iosPkg.layout.some((s) => s.items.some((it) => it.functionId === "cnPlatformCharts")),
    "iOS dark .rex must stay at 20 sections without appended cnPlatformCharts rows"
  );
  assert.deepEqual(
    iosPkg.names.filter((n) => n.startsWith("rex-html/")).sort(),
    ["rex-html/template-1.html", "rex-html/template-2.html", "rex-html/template-3.html"],
    "iOS .rex must bundle template-1..3"
  );
  for (const tpl of ["template-1.html", "template-2.html", "template-3.html"]) {
    assertHtmlSafetyAndGildedStyle(tpl, readPackagedTemplate(tpl, iosRexPath), { requireArtworkMeta: true });
  }

  const tvosPkg = inspectRex(tvosRexPath, "jcc.private.cinema.tv.js");
  assert.equal(tvosPkg.layout.length, 20, "tvOS .rex must stay at 20 sections");
  assert.ok(
    !tvosPkg.layout.some((s) => s.items.some((it) => it.functionId === "cnPlatformCharts")),
    "tvOS .rex must stay at 20 sections without appended cnPlatformCharts rows"
  );

  const stdPkg = inspectRex(iosStandardRexPath, "jcc.private.cinema.js");
  assert.equal(stdPkg.manifest.version, 2, "iOS standard .rex must use manifest v2");
  assert.equal(stdPkg.home.title, "私人影院 (iOS 常规版)");
  assert.equal(stdPkg.home.isIndependent, false, "iOS standard .rex must set isIndependent: false");
  assert.equal(stdPkg.home.avatar, "avatar-22");
  assert.ok(typeof stdPkg.home.description === "string" && stdPkg.home.description.includes("鎏金标准卡版"));
  assert.ok(stdPkg.home.description.includes("18大精品分类"), "iOS standard home description must mention 18大精品分类");
  assert.ok(stdPkg.home.description.includes("国内五大流媒体平台热榜"), "iOS standard home description must mention CN streaming charts");
  assert.deepEqual(
    stdPkg.names.filter((n) => n.startsWith("rex-html/")).sort(),
    ["rex-html/standard-poster.html"],
    "iOS standard .rex must bundle only rex-html/standard-poster.html"
  );
  assert.equal(stdPkg.scriptText, fs.readFileSync(IOS_JS, "utf8"), "iOS standard .rex must embed exact iOS JS script");
  assert.equal(stdPkg.layout[0].id, "home-banner");
  assert.equal("htmlTemplate" in stdPkg.layout[0].items[0], false, "iOS standard home-banner must omit htmlTemplate");
  assert.equal(stdPkg.layout[0].items[0].style, "banner");
  assert.deepEqual(stdPkg.layout[0].items[0].gridSize, [-1, 3]);
  assert.equal(stdPkg.layout[0].items[0].widgetURL, `${EXPECTED_BASE_URL}/jcc.private.cinema.js`);
  assert.equal(stdPkg.layout[1].id, "home-continue");
  assert.equal("htmlTemplate" in stdPkg.layout[1].items[0], false, "iOS standard home-continue must omit htmlTemplate");
  assert.equal(stdPkg.layout[1].items[0].style, "fullWidthWatchProgress");
  assert.deepEqual(stdPkg.layout[1].items[0].gridSize, [-1, 2]);
  assert.deepEqual(stdPkg.layout[1].items[0].params, [{ key: "type", value: "history" }], "iOS standard home-continue must preserve history param");
  assert.deepEqual(
    stdPkg.layout.slice(0, 20).map((s) => s.id),
    iosPkg.layout.map((s) => s.id),
    "iOS standard .rex first 20 sections must preserve exact iOS layout section IDs"
  );
  assert.equal(stdPkg.layout.slice(2).length, 23, "iOS standard .rex must contain 23 content rows (18 core + 5 CN platform rows)");
  for (const sec of stdPkg.layout.slice(2)) {
    assert.equal(sec.isActive, true, `iOS standard ${sec.id} must be active`);
    assert.equal(sec.items.length, 1);
    const it = sec.items[0];
    assert.equal(it.htmlTemplate, "standard-poster.html", `iOS standard ${sec.id} must wire standard-poster.html`);
    assert.equal(it.style, "fullWidthPoster", `iOS standard ${sec.id} must use fullWidthPoster`);
    assert.deepEqual(it.gridSize, [-1, 2.3], `iOS standard ${sec.id} must use gridSize [-1, 2.3]`);
    assert.equal(it.widgetId, "jcc.private.cinema");
    assert.equal(it.widgetBundleId, "jcc.private.cinema");
    assert.equal(it.widgetURL, `${EXPECTED_BASE_URL}/jcc.private.cinema.js`);
  }
  const expectedStdCnRows = [
    { id: "row-17-cn-tencent", title: "腾讯视频 · 热门精选", itemId: "row-17-cn-tencent-card", platform: "tencent", media_type: "all" },
    { id: "row-18-cn-iqiyi", title: "爱奇艺 · 热门精选", itemId: "row-18-cn-iqiyi-card", platform: "iqiyi", media_type: "all" },
    { id: "row-19-cn-youku", title: "优酷 · 热门精选", itemId: "row-19-cn-youku-card", platform: "youku", media_type: "all" },
    { id: "row-20-cn-mgtv", title: "芒果 TV · 热门精选", itemId: "row-20-cn-mgtv-card", platform: "mgtv", media_type: "all" },
    { id: "row-21-cn-bilibili", title: "哔哩哔哩 · 番剧与国创", itemId: "row-21-cn-bilibili-card", platform: "bilibili", media_type: "anime" }
  ];
  const actualStdCnRows = stdPkg.layout.slice(20);
  assert.equal(actualStdCnRows.length, 5, "iOS standard must append exactly 5 CN platform rows at end");
  for (let i = 0; i < expectedStdCnRows.length; i++) {
    const exp = expectedStdCnRows[i];
    const sec = actualStdCnRows[i];
    const it = sec.items[0];
    assert.equal(sec.id, exp.id);
    assert.equal(sec.title, exp.title);
    assert.equal(it.id, exp.itemId);
    assert.equal(it.title, exp.title);
    assert.equal(it.name, "私人影院 (iOS)");
    assert.equal(it.count, 0);
    assert.equal(it.iconUrl, "");
    assert.equal(it.subtitle, "");
    assert.equal(it.functionId, "cnPlatformCharts");
    assert.equal(it.widgetURL, `${EXPECTED_BASE_URL}/jcc.private.cinema.js`, `${exp.id} must rewrite widgetURL to EXPECTED_BASE_URL`);
    assert.deepEqual(it.params, [
      { key: "platform", value: exp.platform },
      { key: "media_type", value: exp.media_type }
    ]);
  }
  assert.equal(
    new Set(actualStdCnRows.map((s) => s.items[0].params.find((p) => p.key === "platform").value)).size,
    5,
    "rows 17-21 must cover all 5 distinct CN platforms"
  );

  // 11G-lite. Verify 3 Lite .rex packages (7 core sections, embedded 20 modules / 19 banner options, HTML isolation)
  const expectedLiteSectionFns = {
    "home-banner": "homeBanner",
    "home-continue": "",
    "row-1-weekly-on-air": "weeklyOnAir",
    "row-2-recent-top-rated": "recentTopRated",
    "row-3-overseas-movie": "overseasMovieLatest",
    "row-4-western-drama": "overseasDramaLatest",
    "row-6-cn-drama": "cnDramaLatest"
  };
  const expectedLiteSectionIds = Object.keys(expectedLiteSectionFns);
  const expectedLiteReferencedFns = Array.from(
    new Set(Object.values(expectedLiteSectionFns).filter(Boolean))
  ).sort();
  const litePkgSpecs = [
    {
      label: "iOS-lite",
      rexPath: iosLiteRexPath,
      scriptName: "jcc.private.cinema.js",
      scriptFile: IOS_JS,
      widgetId: "jcc.private.cinema",
      manifestVersion: 2,
      homeTitle: "私人影院 (iOS 精简版)",
      descTokens: ["v1.4.5", "精简版", "7排", "20模块", "暗夜鎏金精简版"],
      expectedHtmlEntries: ["rex-html/template-1.html", "rex-html/template-3.html"],
      contentHtmlSet: new Set(["template-1.html", "template-3.html"]),
      expectedContentStyle: "fullWidthPoster",
      expectedContentGridSize: [-1, 2.3]
    },
    {
      label: "iOS-standard-lite",
      rexPath: iosStandardLiteRexPath,
      scriptName: "jcc.private.cinema.js",
      scriptFile: IOS_JS,
      widgetId: "jcc.private.cinema",
      manifestVersion: 2,
      homeTitle: "私人影院 (iOS 常规精简版)",
      descTokens: ["v1.4.5", "精简版", "7排", "20模块", "鎏金标准卡精简版"],
      expectedHtmlEntries: ["rex-html/standard-poster.html"],
      contentHtmlSet: new Set(["standard-poster.html"]),
      expectedContentStyle: "fullWidthPoster",
      expectedContentGridSize: [-1, 2.3]
    },
    {
      label: "tvOS-lite",
      rexPath: tvosLiteRexPath,
      scriptName: "jcc.private.cinema.tv.js",
      scriptFile: TVOS_JS,
      widgetId: "jcc.private.cinema.tv",
      manifestVersion: 1,
      homeTitle: "私人影院 (tvOS 精简版)",
      descTokens: ["v1.4.5", "精简版", "7排", "20模块", "巨幕精简版"],
      expectedHtmlEntries: [],
      contentHtmlSet: null,
      expectedContentStyle: "backdropFeature",
      expectedContentGridSize: [-1, 2]
    }
  ];
  for (const spec of litePkgSpecs) {
    const pkg = inspectRex(spec.rexPath, spec.scriptName);
    assert.equal(pkg.manifest.format, "video.fika.rex.home-package", `${spec.label}: manifest format mismatch`);
    assert.equal(pkg.manifest.version, spec.manifestVersion, `${spec.label}: manifest.version mismatch`);
    assert.equal(pkg.home.title, spec.homeTitle, `${spec.label}: home.title mismatch`);
    assert.equal(pkg.home.isIndependent, false, `${spec.label}: home.isIndependent must be false`);
    assert.equal(pkg.home.avatar, "avatar-22", `${spec.label}: home.avatar must be avatar-22`);
    for (const tok of spec.descTokens) {
      assert.ok(
        typeof pkg.home.description === "string" && pkg.home.description.includes(tok),
        `${spec.label}: home.description missing ${tok}`
      );
    }

    assert.equal(
      pkg.scriptText,
      fs.readFileSync(spec.scriptFile, "utf8"),
      `${spec.label}: scriptText must match ${path.basename(spec.scriptFile)} byte-for-byte`
    );
    assert.equal(pkg.meta.version, "1.4.5", `${spec.label}: meta.version must be 1.4.5`);
    assert.equal(pkg.meta.modules.length, 20, `${spec.label}: must embed all 20 modules`);
    assert.equal(pkg.meta.icon, `${EXPECTED_BASE_URL}/icon.png`, `${spec.label}: meta.icon mismatch`);
    const hb = pkg.meta.modules.find((m) => m.functionName === "homeBanner");
    assert.ok(hb, `${spec.label}: missing homeBanner module`);
    assert.equal(hb.params.find((p) => p.name === "category").enumOptions.length, 19, `${spec.label}: homeBanner must have 19 options`);

    assert.equal(pkg.layout.length, 7, `${spec.label}: layout.length must be 7`);
    assert.deepEqual(pkg.layout.map((s) => s.id), expectedLiteSectionIds, `${spec.label}: section IDs mismatch`);

    const referencedFns = new Set();
    for (const sec of pkg.layout) {
      assert.equal(sec.isActive, true, `${spec.label}: ${sec.id} must have isActive=true`);
      assert.equal(sec.items.length, 1, `${spec.label}: ${sec.id} must have 1 item`);
      const it = sec.items[0];
      if (sec.id === "home-continue") {
        assert.equal("htmlTemplate" in it, false, `${spec.label}: home-continue must omit htmlTemplate`);
        assert.equal(it.style, "fullWidthWatchProgress");
        assert.deepEqual(it.gridSize, [-1, 2]);
        assert.deepEqual(it.params, [{ key: "type", value: "history" }]);
        assert.equal(it.widgetURL, "");
        assert.equal(it.functionId, expectedLiteSectionFns[sec.id]);
        continue;
      }
      assert.equal(
        it.functionId,
        expectedLiteSectionFns[sec.id],
        `${spec.label}: ${sec.id} functionId mismatch`
      );
      referencedFns.add(it.functionId);
      assert.equal(it.widgetId, spec.widgetId, `${spec.label}: ${sec.id} widgetId mismatch`);
      assert.equal(it.widgetBundleId, spec.widgetId, `${spec.label}: ${sec.id} widgetBundleId mismatch`);
      assert.equal(
        it.widgetURL,
        `${EXPECTED_BASE_URL}/${spec.scriptName}`,
        `${spec.label}: ${sec.id} widgetURL mismatch`
      );
      if (sec.id === "home-banner") {
        assert.equal("htmlTemplate" in it, false, `${spec.label}: home-banner must omit htmlTemplate`);
        assert.equal(it.style, "banner");
        assert.deepEqual(it.gridSize, [-1, 3]);
      } else {
        assert.equal(it.style, spec.expectedContentStyle, `${spec.label}: ${sec.id} style mismatch`);
        assert.deepEqual(it.gridSize, spec.expectedContentGridSize, `${spec.label}: ${sec.id} gridSize mismatch`);
        if (sec.id === "row-4-western-drama") {
          assert.ok(
            Array.isArray(it.params) && it.params.some((lp) => lp.key === "region" && lp.value === "western"),
            `${spec.label}: row-4-western-drama must keep region=western`
          );
        }
        if (spec.contentHtmlSet === null) {
          assert.equal("htmlTemplate" in it, false, `${spec.label}: ${sec.id} must omit htmlTemplate`);
        } else {
          assert.ok(spec.contentHtmlSet.has(it.htmlTemplate), `${spec.label}: ${sec.id} unexpected htmlTemplate ${it.htmlTemplate}`);
          assert.ok(pkg.names.includes(`rex-html/${it.htmlTemplate}`), `${spec.label}: ${sec.id} missing rex-html/${it.htmlTemplate}`);
        }
      }
    }
    assert.deepEqual(
      Array.from(referencedFns).sort(),
      expectedLiteReferencedFns,
      `${spec.label}: referenced functionIds mismatch`
    );

    const actualHtmlEntries = pkg.names.filter((n) => n.startsWith("rex-html/")).sort();
    assert.deepEqual(actualHtmlEntries, spec.expectedHtmlEntries, `${spec.label}: rex-html entries mismatch`);

    if (spec.label === "iOS-lite") {
      assert.ok(!pkg.names.includes("rex-html/template-2.html"), "iOS-lite must NOT bundle template-2.html");
      assert.deepEqual(
        Array.from(new Set(pkg.layout.slice(2).map((s) => s.items[0].htmlTemplate))).sort(),
        ["template-1.html", "template-3.html"],
        "iOS-lite content rows must reference both template-1.html and template-3.html"
      );
      for (const tpl of ["template-1.html", "template-3.html"]) {
        assertHtmlSafetyAndGildedStyle(tpl, readPackagedTemplate(tpl, spec.rexPath), { requireArtworkMeta: true });
      }
    } else if (spec.label === "iOS-standard-lite") {
      const stdLiteHtml = readPackagedTemplate("standard-poster.html", spec.rexPath);
      const { scriptSource: stdLiteJs } = assertHtmlSafetyAndGildedStyle("standard-poster.html", stdLiteHtml, {
        requireArtworkMeta: false,
        expectedWidgetContent: "type=poster-full"
      });
      assert.ok(/<head>[\s\S]*<\/head>/i.test(stdLiteHtml), "iOS-standard-lite standard-poster.html missing <head>");
      assert.ok(/<meta\s+charset=["']utf-8["']>/i.test(stdLiteHtml), "iOS-standard-lite standard-poster.html missing charset meta");
      assert.ok(/<meta\s+name=["']viewport["']\s+content=/i.test(stdLiteHtml), "iOS-standard-lite standard-poster.html missing viewport meta");
      assert.ok(/<meta\s+name=["']author["']\s+content=["']JCC101["']/i.test(stdLiteHtml), "iOS-standard-lite standard-poster.html missing author meta");
      assert.ok(!/__[A-Z0-9_]+__/.test(stdLiteHtml), "iOS-standard-lite standard-poster.html has unresolved placeholders");
      new vm.Script(stdLiteJs, { filename: "standard-poster.html" });
      assert.equal(
        stdLiteHtml,
        readPackagedTemplate("standard-poster.html", iosStandardRexPath),
        "iOS-standard-lite standard-poster.html must match iOS-standard"
      );
    } else {
      assert.equal(actualHtmlEntries.length, 0, "tvOS-lite must contain 0 rex-html/ entries");
      assert.ok(
        pkg.layout.every((s) => s.items.every((it) => !("htmlTemplate" in it))),
        "tvOS-lite items must omit htmlTemplate"
      );
    }
  }

  // 11H. VM sandbox tests for rex-html/standard-poster.html extracted from jcc-private-cinema-iOS-standard.rex
  {
    const assertZeroVerticalClipping = (t, layout, label) => {
      const frameH = parseFloat(t.elements.frame.style.height);
      const posterH = parseFloat(t.elements.posterBox.style.height);
      const copyTop = parseFloat(t.elements.railCopy.style.top);
      const titleSz = parseFloat(t.elements.title.style.fontSize);
      const metaVisible = t.elements.meta.style.display !== "none";
      const metaSz = metaVisible ? parseFloat(t.elements.meta.style.fontSize) : 0;
      const ruleVisible = t.elements.rule.style.display !== "none";
      const copyBottom = copyTop + titleSz * 1.28 + (metaVisible ? metaSz * 1.25 + 2 : 0) + (ruleVisible ? 5 : 0);
      assert.equal(frameH, layout.height, `${label}: #frame height must match layout.height`);
      assert.ok(posterH >= 60 && posterH < layout.height, `${label}: posterH=${posterH} out of range`);
      assert.ok(copyTop > posterH, `${label}: #railCopy top (${copyTop}) must sit below poster (${posterH})`);
      assert.ok(copyBottom <= layout.height, `${label}: vertical clipping detected (${copyBottom} > ${layout.height})`);
    };

    const iosLayout1x = { width: 107, height: 206.5, fontScale: 1, cornerRadius: 12 };
    const iosLayout13x = { width: 107, height: 206.5, fontScale: 1.3, cornerRadius: 12 };
    const ipadLayout1x = { width: 155, height: 278.5, fontScale: 1, cornerRadius: 12 };

    const dbOngoingShow = {
      id: 98001,
      type: "tmdb",
      mediaType: "tv",
      title: "暗夜追更剧",
      posterPath: "https://img.test/p98001.jpg",
      backdropPath: "https://img.test/b98001.jpg",
      releaseDate: TODAY,
      rating: 7.4,
      genreTitle: "更至12集 · 今日更新 · 豆瓣 8.6 · 悬疑/犯罪"
    };
    const sp = runStandardPosterCheck(dbOngoingShow, { layout: iosLayout1x });
    assert.equal(sp.elements.rateBadge.textContent, "豆 8.6");
    assert.ok(sp.elements.rateBadge.className.includes("is-db"));
    assert.equal(sp.elements.rateBadge.style.display, "block");
    assert.equal(sp.elements.epBadge.textContent, "更至12集");
    assert.ok(!sp.elements.epBadge.className.includes("is-done"));
    assert.equal(sp.elements.epBadge.style.display, "block");
    assert.equal(sp.elements.posterShade.style.display, "block");
    assert.equal(sp.elements.meta.textContent, "• 今日更新 · 悬疑");
    assert.equal(sp.elements.meta.style.fontSize, "9.5px");
    assert.ok(sp.elements.meta.className.includes("is-fresh"));
    assert.equal(sp.elements.rule.style.display, "block");
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x Douban ongoing");

    sp.triggerLayout(iosLayout13x);
    assert.equal(sp.elements.rateBadge.textContent, "豆 8.6");
    assert.equal(sp.elements.epBadge.textContent, "更至12集");
    assert.equal(sp.elements.meta.textContent, "• 今日更新", "fontScale 1.3 must drop overflowing genre cleanly on narrow 107pt card");
    assert.equal(sp.elements.meta.style.fontSize, "12.5px");
    assert.equal(sp.elements.rule.style.display, "none", "fontScale 1.3 must hide .rule to preserve vertical headroom");
    assertZeroVerticalClipping(sp, iosLayout13x, "iOS 1.3x Douban ongoing");

    sp.triggerLayout(ipadLayout1x);
    assert.equal(sp.elements.rateBadge.textContent, "豆瓣 8.6");
    assert.ok(sp.elements.rateBadge.className.includes("is-db"));
    assert.equal(sp.elements.epBadge.textContent, "更至12集");
    assert.equal(sp.elements.meta.textContent, "• 今日更新 · 悬疑 · 犯罪");
    assert.equal(sp.elements.meta.style.fontSize, "11px");
    assert.ok(sp.elements.meta.className.includes("is-fresh"));
    assert.equal(sp.elements.rule.style.display, "block");
    assertZeroVerticalClipping(sp, ipadLayout1x, "iPad 1x Douban ongoing");

    // Seasoned ongoing (S2 更至12集 -> S2·12集 on iOS) + TMDB rating (pure gilded 7.8, .is-tmdb)
    sp.triggerLayout(iosLayout1x);
    sp.triggerContent([{
      id: 98002,
      type: "tmdb",
      mediaType: "tv",
      title: "第二季热播剧",
      posterPath: "https://img.test/p98002.jpg",
      releaseDate: YEST,
      rating: 7.8,
      genreTitle: "S2 更至12集 · 昨日更新 · 剧情"
    }]);
    assert.equal(sp.elements.rateBadge.textContent, "7.8");
    assert.ok(sp.elements.rateBadge.className.includes("is-tmdb"));
    assert.equal(sp.elements.epBadge.textContent, "S2·12集");
    assert.ok(!sp.elements.epBadge.className.includes("is-done"));
    assert.equal(sp.elements.meta.textContent, "• 昨日更新 · 剧情");
    assert.ok(sp.elements.meta.className.includes("is-fresh"));
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x S2 TMDB");

    sp.triggerLayout(iosLayout13x);
    assertZeroVerticalClipping(sp, iosLayout13x, "iOS 1.3x S2 TMDB");
    sp.triggerLayout(ipadLayout1x);
    assert.equal(sp.elements.rateBadge.textContent, "7.8");
    assert.ok(sp.elements.rateBadge.className.includes("is-tmdb"));
    assert.equal(sp.elements.epBadge.textContent, "S2 更至12集");
    assertZeroVerticalClipping(sp, ipadLayout1x, "iPad 1x S2 TMDB");

    // Over-precise genreTitle ratings normalize to 1 decimal & sub-0.05 tags are suppressed
    sp.triggerLayout(iosLayout1x);
    sp.triggerContent([{
      id: 980021,
      type: "tmdb",
      mediaType: "movie",
      title: "过长精度拦截",
      posterPath: "https://img.test/p980021.jpg",
      releaseDate: YEST,
      genreTitle: `TMDB 7.8${"0".repeat(30)} · 剧情`
    }]);
    assert.equal(sp.elements.rateBadge.textContent, "7.8");
    assert.ok(sp.elements.rateBadge.className.includes("is-tmdb"));
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x over-precise TMDB tag");
    sp.triggerContent([{
      id: 980022,
      type: "tmdb",
      mediaType: "movie",
      title: "豆瓣过长精度拦截",
      posterPath: "https://img.test/p980022.jpg",
      releaseDate: YEST,
      genreTitle: `豆瓣 8.6${"0".repeat(30)} · 剧情`
    }]);
    assert.equal(sp.elements.rateBadge.textContent, "豆 8.6");
    assert.ok(sp.elements.rateBadge.className.includes("is-db"));
    sp.triggerContent([{
      id: 980023,
      type: "tmdb",
      mediaType: "movie",
      title: "极小分值屏蔽",
      posterPath: "https://img.test/p980023.jpg",
      releaseDate: YEST,
      genreTitle: "TMDB 0.01 · 剧情"
    }]);
    assert.equal(sp.elements.rateBadge.style.display, "none");
    assert.equal(sp.elements.rateBadge.textContent, "");

    // Completed episode (全24集, .is-done)
    sp.triggerLayout(iosLayout1x);
    sp.triggerContent([{
      id: 98003,
      type: "tmdb",
      mediaType: "tv",
      title: "完结剧集",
      posterPath: "https://img.test/p98003.jpg",
      releaseDate: "2024-05-01",
      genreTitle: "全24集 · 豆瓣 9.1 · 犯罪"
    }]);
    assert.equal(sp.elements.epBadge.textContent, "全24集");
    assert.ok(sp.elements.epBadge.className.includes("is-done"));
    assert.equal(sp.elements.posterShade.style.display, "block");
    assert.equal(sp.elements.rateBadge.textContent, "豆 9.1");
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x completed show");

    // Movie: hidden episode + past-year compact date (2014 · 科幻)
    sp.triggerContent([{
      id: 98004,
      type: "tmdb",
      mediaType: "movie",
      title: "星际穿越：经典",
      posterPath: "https://img.test/p98004.jpg",
      releaseDate: "2014-11-07",
      rating: 8.7,
      genreTitle: "2014.11.07上映 · 豆瓣 9.4 · 科幻/剧情"
    }]);
    assert.equal(sp.elements.epBadge.style.display, "none");
    assert.equal(sp.elements.epBadge.textContent, "");
    assert.equal(sp.elements.posterShade.style.display, "none");
    assert.equal(sp.elements.rateBadge.textContent, "豆 9.4");
    assert.equal(sp.elements.meta.textContent, "2014 · 科幻");
    assert.ok(!sp.elements.meta.className.includes("is-fresh"));
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x movie compact year");
    sp.triggerLayout(iosLayout13x);
    assertZeroVerticalClipping(sp, iosLayout13x, "iOS 1.3x movie compact year");
    sp.triggerLayout(ipadLayout1x);
    assert.equal(sp.elements.epBadge.style.display, "none");
    assert.equal(sp.elements.meta.textContent, "2014.11.07 上映 · 科幻");
    assertZeroVerticalClipping(sp, ipadLayout1x, "iPad 1x movie");

    // Upcoming: hidden rating & episode
    sp.triggerLayout(iosLayout1x);
    sp.triggerContent([{
      id: "tv.98005",
      type: "tmdb",
      mediaType: "tv",
      title: "定档新剧",
      posterPath: "https://img.test/p98005.jpg",
      releaseDate: TOMORROW,
      rating: 8.8,
      genreTitle: "明日开播 · TMDB 8.8 · 科幻"
    }]);
    assert.equal(sp.elements.rateBadge.style.display, "none");
    assert.equal(sp.elements.rateBadge.textContent, "");
    assert.equal(sp.elements.epBadge.style.display, "none");
    assert.equal(sp.elements.meta.textContent, "• 明日开播 · 科幻");
    assert.ok(sp.elements.meta.className.includes("is-fresh"));
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x upcoming");

    // IMG_1470.jpeg regressions: digit-CJK spacing, compact cross-year date, width-budget genre pruning
    sp.triggerContent([{
      id: "tv.98008",
      type: "tmdb",
      mediaType: "tv",
      title: "菜鸟老警",
      posterPath: "https://img.test/p98008.jpg",
      releaseDate: `${NEXT_1_YEAR}-01-06`,
      genreTitle: `${NEXT_1_YEAR}.01.06开播 · 剧情`
    }]);
    assert.equal(sp.elements.rateBadge.style.display, "none");
    assert.equal(sp.elements.meta.textContent, `${NEXT_1_YEAR.slice(2)}.01.06 开播`);
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x cross-year upcoming");
    sp.triggerLayout(iosLayout13x);
    assert.equal(sp.elements.meta.textContent, "01.06 开播");
    assertZeroVerticalClipping(sp, iosLayout13x, "iOS 1.3x cross-year upcoming");
    sp.triggerLayout(ipadLayout1x);
    assert.equal(sp.elements.meta.textContent, `${NEXT_1_YEAR}.01.06 开播 · 剧情`);
    assertZeroVerticalClipping(sp, ipadLayout1x, "iPad 1x cross-year upcoming");

    sp.triggerLayout(iosLayout1x);
    sp.triggerContent([{
      id: 98009,
      type: "tmdb",
      mediaType: "movie",
      title: "复仇者联盟5",
      posterPath: "https://img.test/p98009.jpg",
      releaseDate: `${CUR_YEAR}-12-16`,
      genreTitle: "12.16上映 · 科幻"
    }]);
    assert.equal(sp.elements.meta.textContent, "12.16 上映 · 科幻");
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x current-year upcoming with 2-char genre");

    sp.triggerContent([{
      id: 98010,
      type: "tmdb",
      mediaType: "movie",
      title: "长类型电影",
      posterPath: "https://img.test/p98010.jpg",
      releaseDate: `${CUR_YEAR}-12-16`,
      genreTitle: "12.16上映 · 儿童动画"
    }]);
    assert.equal(sp.elements.meta.textContent, "12.16 上映");
    assertZeroVerticalClipping(sp, iosLayout1x, "iOS 1x upcoming drops overflowing 4-char genre");

    // Cover fallback (posterPath missing -> backdropPath) & art error failover
    sp.triggerContent([{
      id: 98006,
      type: "tmdb",
      mediaType: "movie",
      title: "缺竖图回退",
      posterPath: "",
      backdropPath: "https://img.test/b98006.jpg",
      genreTitle: "动作"
    }]);
    assert.equal(sp.elements.art.getAttribute("src"), "https://img.test/b98006.jpg");
    assert.equal(sp.elements.art.style.display, "block");
    sp.elements.art.onerror();
    assert.equal(sp.elements.art.getAttribute("src"), undefined);
    assert.equal(sp.elements.art.style.display, "none");
    sp.triggerArtwork();
    assert.equal(sp.elements.art.getAttribute("src"), "https://img.test/b98006.jpg");

    // api.open click lock: pending suppresses duplicate click, async reject displays notice, item switch unlocks, 10s timer unlocks, missing id disables button
    const baseOpen = sp.openCalls.length;
    sp.setOpenMode("async-pending");
    sp.elements.open._listeners.click();
    sp.elements.open._listeners.click();
    assert.equal(sp.openCalls.length, baseOpen + 1, "standard-poster must lock duplicate clicks while open is pending");
    assert.equal(sp.activeTimerCount(), 1, "standard-poster must arm 10s fallback timer");
    sp.triggerContent([{
      id: 98007,
      type: "tmdb",
      mediaType: "movie",
      title: "切换新卡",
      posterPath: "https://img.test/p98007.jpg"
    }]);
    sp.rejectPendingOpen(0);
    await delay(5);
    assert.equal(sp.elements.notice.style.display, "none", "stale reject must not leak notice onto new card");
    sp.setOpenMode("async-reject");
    sp.elements.open._listeners.click();
    await delay(5);
    assert.equal(sp.openCalls.length, baseOpen + 2, "switching card must release previous pending lock");
    assert.equal(sp.elements.notice.textContent, "暂时无法打开");
    assert.equal(sp.elements.notice.style.display, "block");
    sp.setOpenMode("async-pending");
    sp.elements.open._listeners.click();
    assert.equal(sp.openCalls.length, baseOpen + 3);
    sp.flushTimers(10000);
    assert.equal(sp.activeTimerCount(), 0);
    sp.setOpenMode("resolve");
    sp.elements.open._listeners.click();
    await delay(5);
    assert.equal(sp.openCalls.length, baseOpen + 4, "10s fallback timer must unlock click");
    sp.triggerContent([{ type: "tmdb", mediaType: "movie", title: "无ID卡片" }]);
    assert.equal(sp.elements.open.disabled, true, "missing item.id must disable #open");
  }

  // --------------------------------------------------------------------------
  // 12. v1.4.1 cross-review regressions (12A upcoming, 12B weekly, 12C topRated,
  //     12D 18-section cold-start queue, 12E classics, 12F pool+CN, 12G wider fail,
  //     12H storage late-write repair, 12I banner uniqueness check)
  // --------------------------------------------------------------------------
  // 12A. upcomingReleases: reject ongoing S5E18/S1E5 & out-of-window day+55 (even <6), accept S2E1 & cross-year tvOS date, midnight expiry, compact card meta
  const origNow12A = Date.now;
  try {
    const fixedNowDec = Date.UTC(2026, 11, 5, 12, 0, 0); // 2026-12-05 20:00 Beijing
    Date.now = () => fixedNowDec;
    const decTomorrow = "2026-12-06";
    const decDay10Ago = "2026-11-25";
    const decYest = "2026-12-04";
    const decDay55Ahead = "2027-01-29";
    const decCrossYearPremiere = "2027-01-02";
    const upMocksHandler = async (apiPath, p) => {
      if (apiPath === "discover/movie") {
        return {
          results: [
            { id: 9705, title: "第55天超窗片", original_title: "Day55 Out", release_date: decDay55Ahead, popularity: 400, genre_ids: [18], poster_path: "/m9705.jpg", backdrop_path: "/mb9705.jpg" }
          ]
        };
      }
      if (apiPath === "discover/tv") {
        assert.ok(!p.without_genres || p.without_genres.includes("10764"), "upcomingReleases TV discover must exclude variety 10764/10767");
        return {
          results: [
            { id: 9701, name: "老剧续播第18集", original_name: "Ongoing S5E18", first_air_date: "2020-01-01", popularity: 500, genre_ids: [18], poster_path: "/t9701.jpg", backdrop_path: "/tb9701.jpg" },
            { id: 9702, name: "新剧连载第5集", original_name: "Ongoing S1E5", first_air_date: decDay10Ago, popularity: 420, genre_ids: [18], poster_path: "/t9702.jpg", backdrop_path: "/tb9702.jpg" },
            { id: 9703, name: "第2季开播剧", original_name: "Returning S2E1", first_air_date: "2024-05-01", popularity: 280, genre_ids: [80], poster_path: "/t9703.jpg", backdrop_path: "/tb9703.jpg" },
            { id: 9704, name: "跨年新开播剧", original_name: "CrossYear S1", first_air_date: decCrossYearPremiere, popularity: 260, genre_ids: [878], poster_path: "/t9704.jpg", backdrop_path: "/tb9704.jpg" }
          ]
        };
      }
      if (apiPath === "movie/9705") {
        return { id: 9705, title: "第55天超窗片", origin_country: ["US"], release_date: decDay55Ahead, images: { backdrops: [{ file_path: "/mb9705.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/m9705.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (apiPath === "tv/9701") {
        return { id: 9701, name: "老剧续播第18集", origin_country: ["US"], genres: [{ id: 18 }], status: "Returning Series", first_air_date: "2020-01-01", last_episode_to_air: { season_number: 5, episode_number: 17, air_date: decDay10Ago }, next_episode_to_air: { season_number: 5, episode_number: 18, air_date: decTomorrow }, seasons: [{ season_number: 5, episode_count: 24 }], images: { backdrops: [{ file_path: "/tb9701.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t9701.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (apiPath === "tv/9702") {
        return { id: 9702, name: "新剧连载第5集", origin_country: ["US"], genres: [{ id: 18 }], status: "Returning Series", first_air_date: decDay10Ago, last_episode_to_air: { season_number: 1, episode_number: 4, air_date: decYest }, next_episode_to_air: { season_number: 1, episode_number: 5, air_date: decTomorrow }, seasons: [{ season_number: 1, episode_count: 10 }], images: { backdrops: [{ file_path: "/tb9702.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t9702.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (apiPath === "tv/9703") {
        return { id: 9703, name: "第2季开播剧", origin_country: ["US"], genres: [{ id: 80 }], status: "Returning Series", first_air_date: "2024-05-01", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-07-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: decTomorrow }, seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 8 }], images: { backdrops: [{ file_path: "/tb9703.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t9703.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (apiPath === "tv/9704") {
        return { id: 9704, name: "跨年新开播剧", origin_country: ["US"], genres: [{ id: 878 }], status: "Planned", first_air_date: decCrossYearPremiere, last_episode_to_air: null, next_episode_to_air: null, seasons: [{ season_number: 1, episode_count: 8 }], images: { backdrops: [{ file_path: "/tb9704.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t9704.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (/^tv\/970[12]\/season\/\d+$/.test(apiPath)) {
        throw new Error("upcoming skipSeasonScan must not request season endpoint for ongoing 9701/9702");
      }
      return { results: [] };
    };
    const upIosStrict = createCatalogSandbox(IOS_JS, { tmdbDelayMs: 1, onTmdbGet: upMocksHandler });
    const upTvosStrict = createCatalogSandbox(TVOS_JS, { tmdbDelayMs: 1, onTmdbGet: upMocksHandler });
    upIosStrict.evalInSandbox(`Date.now = () => ${fixedNowDec};`);
    upTvosStrict.evalInSandbox(`Date.now = () => ${fixedNowDec};`);
    const [upStrictResIos, upStrictResTvos] = await Promise.all([
      upIosStrict.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" }),
      upTvosStrict.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" })
    ]);
    assert.deepEqual(
      Array.from(upStrictResIos, (x) => x.id).sort(),
      ["tv.9703", "tv.9704"],
      "upcomingReleases must reject ongoing S5E18/S1E5 and day+55 out-of-window movie even when < 6 qualified"
    );
    const tvCrossItem = upStrictResTvos.find((x) => x.id === "tv.9704");
    assert.ok(tvCrossItem && tvCrossItem.genreTitle.includes("2027.01.02开播"), `tvOS cross-year upcoming must include full year YYYY.MM.DD开播, got ${tvCrossItem && tvCrossItem.genreTitle}`);

    // Compact height card keeps upcoming meta visible at height=140 while non-upcoming still hides at 140
    const iosS2E1 = upStrictResIos.find((x) => x.id === "tv.9703");
    const tCompactUp = runHtmlTemplateCheck("template-3.html", iosS2E1);
    tCompactUp.triggerLayout({ width: 220, height: 140 });
    assert.equal(tCompactUp.elements.meta.style.display, "block", "upcoming card at height=140 must keep #meta date visible");
    const tCompactRegular = runHtmlTemplateCheck("template-3.html", starMovieIos);
    tCompactRegular.triggerLayout({ width: 220, height: 140 });
    assert.equal(tCompactRegular.elements.meta.style.display, "none", "non-upcoming card at height=140 keeps #meta hidden");

    // Midnight rollover (23:59 -> 00:01 Beijing) must miss stale '明日开播' cache and compute fresh '06.03开播'
    const boxMidnightUp = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onTmdbGet: async (apiPath) => {
        if (apiPath === "discover/tv") {
          return { results: [{ id: 9709, name: "午夜新剧", first_air_date: "2026-06-03", popularity: 100, genre_ids: [18], poster_path: "/t9709.jpg", backdrop_path: "/tb9709.jpg" }] };
        }
        if (apiPath === "tv/9709") {
          return { id: 9709, name: "午夜新剧", first_air_date: "2026-06-03", status: "Planned", seasons: [{ season_number: 1, episode_count: 8 }], images: { backdrops: [{ file_path: "/tb9709.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t9709.jpg", iso_639_1: null, width: 1000 }] } };
        }
        return { results: [] };
      }
    });
    const beforeMidMs = Date.UTC(2026, 5, 1, 15, 59, 0); // 2026-06-01 23:59 Beijing -> tomorrow=06-02
    const afterMidMs = Date.UTC(2026, 5, 1, 16, 1, 0);  // 2026-06-02 00:01 Beijing -> tomorrow=06-03!
    boxMidnightUp.evalInSandbox(`Date.now = () => ${beforeMidMs};`);
    const uBeforeMid = await boxMidnightUp.ctx.upcomingReleases({ media_type: "tv", days_ahead: "30" });
    assert.ok(uBeforeMid[0].genreTitle.includes("06.03开播"));
    const callsBeforeMid = boxMidnightUp.tmdbCalls.length;
    boxMidnightUp.evalInSandbox(`Date.now = () => ${afterMidMs};`);
    const uAfterMid = await boxMidnightUp.ctx.upcomingReleases({ media_type: "tv", days_ahead: "30" });
    assert.ok(boxMidnightUp.tmdbCalls.length > callsBeforeMid, "upcomingReleases must expire cache across Beijing midnight");
    assert.ok(uAfterMid[0].genreTitle.includes("明日开播"), `post-midnight 06-02 must render 06-03 as 明日开播, got ${uAfterMid[0].genreTitle}`);
  } finally {
    Date.now = origNow12A;
  }

  // 12B. weeklyOnAir: zero >7d wider fallback, drops 21d/100d ended shows, reserves -3d Track B slots in 40+ pool & rejects effDate > today
  const week40A = Array.from({ length: 38 }, (_, i) => ({
    id: 97100 + i,
    name: `周热门剧${i}`,
    original_name: `WeekHot ${i}`,
    first_air_date: bjDateShift(-5),
    popularity: 500 - i * 5,
    vote_count: 100,
    vote_average: 8.1,
    origin_country: ["US"],
    genre_ids: [18],
    poster_path: `/t97100_${i}.jpg`,
    backdrop_path: `/tb97100_${i}.jpg`
  }));
  const weekTrackBShow = {
    id: 97199, name: "今日低调回归S2", original_name: "LowPop Returning S2",
    first_air_date: `${PREV_2_YEAR}-01-01`, popularity: 8, vote_count: 10, vote_average: 8.3,
    origin_country: ["US"], genre_ids: [18], poster_path: "/t97199.jpg", backdrop_path: "/tb97199.jpg"
  };
  const weekFutureAirShow = {
    id: 97200, name: "异常未来日剧", original_name: "Future Air",
    first_air_date: TODAY, popularity: 900, vote_count: 200, vote_average: 9.0,
    origin_country: ["US"], genre_ids: [18], poster_path: "/t97200.jpg", backdrop_path: "/tb97200.jpg"
  };
  const week21dEndedShow = {
    id: 97201, name: "21天前旧番", original_name: "Old 21d Anime",
    first_air_date: bjDateShift(-21), popularity: 800, vote_count: 200, vote_average: 8.7,
    origin_country: ["JP"], genre_ids: [16], poster_path: "/t97201.jpg", backdrop_path: "/tb97201.jpg"
  };
  const weekBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/tv") {
        if (p.with_genres === "16") {
          return { results: [week21dEndedShow, { id: 97202, name: "今日新番S1", first_air_date: TODAY, popularity: 100, vote_count: 20, vote_average: 8.0, origin_country: ["JP"], genre_ids: [16], poster_path: "/t97202.jpg", backdrop_path: "/tb97202.jpg" }] };
        }
        if (p["air_date.gte"] === bjDateShift(-3)) {
          return { results: [weekTrackBShow, weekFutureAirShow] };
        }
        return { results: week40A.concat([weekFutureAirShow]) };
      }
      if (/^tv\/971\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const isRet = id === 97199;
        return {
          id, name: isRet ? "今日低调回归S2" : `周热门剧${id}`, origin_country: ["US"],
          first_air_date: isRet ? `${PREV_2_YEAR}-01-01` : bjDateShift(-5),
          status: "Returning Series",
          last_episode_to_air: { season_number: isRet ? 2 : 1, episode_number: 3, air_date: isRet ? TODAY : bjDateShift(-5) },
          seasons: isRet ? [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 10 }] : [{ season_number: 1, episode_count: 10 }],
          images: { backdrops: [{ file_path: `/tb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/t${id}.jpg`, iso_639_1: null, width: 1000 }] }
        };
      }
      if (apiPath === "tv/97200") {
        return { id: 97200, name: "异常未来日剧", first_air_date: TODAY, status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 2, air_date: TOMORROW }, seasons: [{ season_number: 1, episode_count: 10 }], images: { backdrops: [], posters: [{ file_path: "/t97200.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (apiPath === "tv/97201") {
        return { id: 97201, name: "21天前旧番", first_air_date: bjDateShift(-21), status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 12, air_date: bjDateShift(-21) }, seasons: [{ season_number: 1, episode_count: 12 }], images: { backdrops: [], posters: [{ file_path: "/t97201.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (apiPath === "tv/97202") {
        return { id: 97202, name: "今日新番S1", first_air_date: TODAY, status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 1, air_date: TODAY }, seasons: [{ season_number: 1, episode_count: 12 }], images: { backdrops: [], posters: [{ file_path: "/t97202.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (/^tv\/97[12]\d+\/season\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const ad = id === 97199 || id === 97202 ? TODAY : (id === 97200 ? TOMORROW : bjDateShift(-5));
        return { episodes: [{ episode_number: 3, air_date: ad }] };
      }
      return { results: [] };
    }
  });
  const [wkAnimeOnly, wkDramaFull] = await Promise.all([
    weekBox.ctx.weeklyOnAir({ scope: "anime" }),
    weekBox.ctx.weeklyOnAir({ scope: "drama" })
  ]);
  assert.ok(!weekBox.tmdbCalls.some((c) => c.path === "discover/tv" && c.params["air_date.gte"] && c.params["air_date.gte"] < bjDateShift(-7)), "weeklyOnAir must never dispatch >7d wider discover query");
  assert.deepEqual(Array.from(wkAnimeOnly, (x) => x.id), [97202], "weeklyOnAir must drop 21d-old ended show 97201 even when <16 results");
  assert.equal(wkDramaFull[0].id, 97199, "weeklyOnAir must reserve -3d Track B detail quota for low-pop today returning S2 and rank it #1");
  assert.ok(!wkDramaFull.some((x) => x.id === 97200), "weeklyOnAir must filter out future airDate 97200");

  // 12C. recentTopRated: 0 455d wider queries, strict 365d cutoff, >=7.0 kept even <6, fallback >=6.5 drops 5.2, TV hot track uses first_air_date.gte
  const trStrictBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: async (url) => {
      if (url.includes("tt9731")) return { status: 200, data: { id: "https://api.douban.com/v2/movie/9731", rating: { average: "6.2", numRaters: 2000 } } };
      return emptyImdbPost();
    },
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/movie") {
        if (p.with_origin_country === "CN") return { results: [] };
        return {
          results: [
            { id: 9730, title: "400天高分旧片", release_date: bjDateShift(-400), popularity: 900, vote_average: 9.0, vote_count: 5000, genre_ids: [18], poster_path: "/m9730.jpg" },
            { id: 9731, title: "豆瓣 calibrated 6.2", release_date: bjDateShift(-30), popularity: 200, vote_average: 8.1, vote_count: 500, genre_ids: [18], poster_path: "/m9731.jpg" },
            { id: 9732, title: "窗内8.5精品", release_date: bjDateShift(-20), popularity: 150, vote_average: 8.5, vote_count: 300, genre_ids: [18], poster_path: "/m9732.jpg" }
          ]
        };
      }
      if (/^movie\/973[0-2]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const rel = id === 9730 ? bjDateShift(-400) : bjDateShift(-25);
        return { id, title: `M${id}`, release_date: rel, origin_country: ["US"], vote_average: id === 9730 ? 9.0 : 8.5, vote_count: 500, imdb_id: id === 9731 ? "tt9731" : "", images: { backdrops: [{ file_path: `/mb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/m${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const trStrictMv = await trStrictBox.ctx.recentTopRated({ media_type: "movie" });
  assert.ok(!trStrictBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params["primary_release_date.gte"] && c.params["primary_release_date.gte"] < bjDateShift(-365)), "recentTopRated must NOT query >365d wider window");
  assert.deepEqual(Array.from(trStrictMv, (x) => x.id), [9732], "recentTopRated must drop 400d movie 9730 and Douban-6.2 movie 9731 even when <6 items remain");

  const trFallbackBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/movie") {
        if (p.with_origin_country === "CN") return { results: [] };
        return {
          results: [
            { id: 9741, title: "中上6.7佳作", release_date: bjDateShift(-15), popularity: 120, vote_average: 6.7, vote_count: 150, genre_ids: [18], poster_path: "/m9741.jpg" },
            { id: 9742, title: "低分5.2烂片", release_date: bjDateShift(-15), popularity: 120, vote_average: 5.2, vote_count: 150, genre_ids: [18], poster_path: "/m9742.jpg" }
          ]
        };
      }
      if (/^movie\/974[12]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        return { id, title: `M${id}`, release_date: bjDateShift(-15), origin_country: ["US"], vote_average: id === 9741 ? 6.7 : 5.2, vote_count: 150, imdb_id: "", images: { backdrops: [], posters: [{ file_path: `/m${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const trFallbackRes = await trFallbackBox.ctx.recentTopRated({ media_type: "movie" });
  assert.deepEqual(Array.from(trFallbackRes, (x) => x.id), [9741], "recentTopRated fallback >=6.5 must drop 5.2 movie 9742 when zero >=7.0 exist");

  await topRatedBox.ctx.recentTopRated({ media_type: "tv" });
  const trTvHotCall = topRatedBox.tmdbCalls.find((c) => c.path === "discover/tv" && c.params.sort_by === "popularity.desc");
  assert.equal(trTvHotCall && trTvHotCall.params["first_air_date.gte"], bjDateShift(-365), "recentTopRated TV hot track must constrain first_air_date.gte");

  // 12D. 20-section realistic iOS cold-start stress simulation (~300+ unique TMDB details, zero queueTimeouts)
  const csItemsByKey = new Map();
  const coldStartBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 25,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/movie" || apiPath === "discover/tv") {
        const isTv = apiPath === "discover/tv";
        const isUp = !!((p["primary_release_date.gte"] && p["primary_release_date.gte"] >= TODAY) || (p["air_date.gte"] && p["air_date.gte"] >= TODAY) || (p["first_air_date.gte"] && p["first_air_date.gte"] >= TODAY));
        const isCl = !!((p["primary_release_date.lte"] && p["primary_release_date.lte"] < DAYS_120_AGO) || (p["first_air_date.lte"] && p["first_air_date.lte"] < DAYS_120_AGO));
        const origCountry = p.with_origin_country ? String(p.with_origin_country).split("|")[0] : "US";
        const keySeed = (isTv ? 200000 : 100000) +
          (isUp ? 9000 : (isCl ? 8000 : 0)) +
          String(p.with_origin_country || "all").split("").reduce((a, ch) => a + ch.charCodeAt(0) * 13, 0) +
          String(p.with_genres || "").split("").reduce((a, ch) => a + ch.charCodeAt(0) * 7, 0);
        const dt = isUp ? TOMORROW : (isCl ? "2015-05-01" : bjDateShift(-2));
        return {
          results: Array.from({ length: 20 }, (_, i) => {
            const id = keySeed + i;
            csItemsByKey.set(`${isTv ? "tv" : "movie"}:${id}`, { dt, isUp, isCl, origCountry });
            return isTv
              ? { id, name: `CS_TV_${id}`, original_name: `CS_TV_${id}`, first_air_date: dt, popularity: 200 - i, vote_average: 8.2, vote_count: 600, origin_country: [origCountry], genre_ids: isUp ? [18] : [18, 16, 99, 10762, 10764], poster_path: `/tp${id}.jpg`, backdrop_path: `/tb${id}.jpg` }
              : { id, title: `CS_MV_${id}`, original_title: `CS_MV_${id}`, release_date: dt, popularity: 200 - i, vote_average: 8.2, vote_count: 600, genre_ids: [18, 99], poster_path: `/mp${id}.jpg`, backdrop_path: `/mb${id}.jpg` };
          })
        };
      }
      if (apiPath.startsWith("movie/")) {
        const id = Number(apiPath.split("/")[1]);
        const meta = csItemsByKey.get(`movie:${id}`) || { dt: bjDateShift(-2) };
        return { id, title: `CS_MV_${id}`, release_date: meta.dt, origin_country: ["US"], vote_average: 8.2, vote_count: 600, imdb_id: "", images: { backdrops: [{ file_path: `/mb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/mp${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      if (/^tv\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const meta = csItemsByKey.get(`tv:${id}`) || { dt: bjDateShift(-2), isUp: false, origCountry: "US" };
        return {
          id, name: `CS_TV_${id}`, first_air_date: meta.dt, origin_country: [meta.origCountry || "US"], genres: [{ id: 18 }], vote_average: 8.2, vote_count: 600,
          status: meta.isUp ? "Planned" : "Ended",
          last_episode_to_air: meta.isUp ? null : { season_number: 1, episode_number: 8, air_date: meta.dt },
          next_episode_to_air: meta.isUp ? { season_number: 1, episode_number: 1, air_date: meta.dt } : null,
          seasons: [{ season_number: 1, episode_count: 8, air_date: meta.dt }], external_ids: {},
          images: { backdrops: [{ file_path: `/tb${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/tp${id}.jpg`, iso_639_1: null, width: 1000 }] }
        };
      }
      if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        const meta = csItemsByKey.get(`tv:${id}`) || { dt: bjDateShift(-2) };
        return { episodes: [{ episode_number: 8, air_date: meta.dt }] };
      }
      return { results: [] };
    }
  });
  const csRows = await Promise.all([
    coldStartBox.ctx.homeBanner({ category: "recentTopRated" }),
    coldStartBox.ctx.weeklyOnAir({ scope: "all", min_votes: "3" }),
    coldStartBox.ctx.recentTopRated({ media_type: "all", min_votes: "50" }),
    coldStartBox.ctx.overseasMovieLatest({ min_votes: "8", sort_mode: "hot_recent" }),
    coldStartBox.ctx.overseasDramaLatest({ region: "western", min_votes: "5", sort_mode: "hot_recent" }),
    coldStartBox.ctx.jpKrDramaLatest({ region: "jpkr", min_votes: "3", sort_mode: "hot_recent" }),
    coldStartBox.ctx.cnDramaLatest({ min_votes: "3", sort_mode: "hot_recent" }),
    coldStartBox.ctx.cnMovieLatest({ min_votes: "3", sort_mode: "hot_recent" }),
    coldStartBox.ctx.hkTwLatest({ media_type: "all", min_votes: "2", sort_mode: "hot_recent" }),
    coldStartBox.ctx.overseasAnimeLatest({ min_votes: "5", sort_mode: "hot_recent" }),
    coldStartBox.ctx.cnAnimeLatest({ min_votes: "2", sort_mode: "hot_recent" }),
    coldStartBox.ctx.documentaryLatest({ doc_type: "all", min_votes: "3", sort_mode: "top_rated" }),
    coldStartBox.ctx.cnVarietyLatest({ min_votes: "1", sort_mode: "hot_recent" }),
    coldStartBox.ctx.overseasVarietyLatest({ region: "all", min_votes: "2", sort_mode: "hot_recent" }),
    coldStartBox.ctx.kidsAnimationLatest({ min_votes: "3", sort_mode: "hot_recent" }),
    coldStartBox.ctx.classicMasterpieces({ media_type: "all", genre: "all", daily_rotate: "on" }),
    coldStartBox.ctx.upcomingReleases({ media_type: "movie", days_ahead: "45" }),
    coldStartBox.ctx.upcomingCnDrama({ days_ahead: "45" }),
    coldStartBox.ctx.upcomingOverseasDrama({ days_ahead: "45" })
  ]);
  const csTmdbStats = coldStartBox.evalInSandbox("TMDB_GATE.stats()");
  const csDoubanStats = coldStartBox.evalInSandbox("DOUBAN_GATE.stats()");
  assert.equal(csTmdbStats.queueTimeouts, 0, `20-section cold start must have ZERO TMDB queue timeouts, got ${csTmdbStats.queueTimeouts}`);
  assert.equal(csDoubanStats.queueTimeouts, 0, `20-section cold start must have ZERO Douban queue timeouts, got ${csDoubanStats.queueTimeouts}`);
  assert.ok(coldStartBox.stats().maxTmdbInFlight <= 14 && coldStartBox.stats().maxDoubanInFlight <= 5);
  for (let r = 0; r < csRows.length; r++) {
    assert.ok(Array.isArray(csRows[r]) && csRows[r].length > 0, `cold-start row #${r} must return non-empty items`);
  }

  // 12E. classicMasterpieces: media balance (20 movies + 3 TVs), cross-midnight session seed freeze + fallback collision avoidance, age decay exemption
  const classicBalBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/movie") {
        if (p.page > 1 && p.page <= 5) {
          return { results: [{ id: 98001, title: `稀疏P${p.page}`, release_date: "2000-01-01", popularity: 200, vote_average: 9.0, vote_count: 5000, genre_ids: [18], poster_path: "/m98001.jpg" }] };
        }
        return {
          results: Array.from({ length: 20 }, (_, i) => ({
            id: 98100 + i + ((Number(p.page || 1) - 1) * 100),
            title: `经典电影_${p.page}_${i}`,
            release_date: "2002-01-01",
            popularity: 300 - i,
            vote_average: 9.5 - i * 0.01,
            vote_count: 8000,
            genre_ids: [18],
            poster_path: `/m98100_${p.page}_${i}.jpg`
          }))
        };
      }
      if (apiPath === "discover/tv") {
        return {
          results: Array.from({ length: 3 }, (_, i) => ({
            id: 98500 + i + ((Number(p.page || 1) - 1) * 10),
            name: `经典美剧_${p.page}_${i}`,
            first_air_date: "2008-01-01",
            popularity: 250 - i,
            vote_average: 8.5,
            vote_count: 2000,
            origin_country: ["US"],
            genre_ids: [18],
            poster_path: `/t98500_${p.page}_${i}.jpg`
          }))
        };
      }
      if (apiPath.startsWith("movie/")) {
        const id = Number(apiPath.split("/")[1]);
        return { id, title: `M${id}`, origin_country: ["US"], vote_average: 9.0, vote_count: 5000, imdb_id: "", images: { backdrops: [], posters: [{ file_path: `/m${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      if (/^tv\/\d+$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        return { id, name: `T${id}`, origin_country: ["US"], vote_average: 8.5, vote_count: 2000, status: "Ended", first_air_date: "2008-01-01", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2009-01-01" }, seasons: [{ season_number: 1, episode_count: 10 }], images: { backdrops: [], posters: [{ file_path: `/t${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  // Day seed where (seed % 5) + 1 === 2: 2026-06-02 23:59 Beijing
  const origNow12E = Date.now;
  try {
    const preMidSeed2 = Date.UTC(2026, 5, 2, 15, 59, 0); // 2026-06-02 23:59 Beijing -> seed%5+1 = 2
    const postMidSeed3 = Date.UTC(2026, 5, 2, 16, 1, 0); // 2026-06-03 00:01 Beijing -> +120s same session
    classicBalBox.evalInSandbox(`Date.now = () => ${preMidSeed2};`);
    const clPage1 = await classicBalBox.ctx.classicMasterpieces({ page: 1, media_type: "all", genre: "drama", daily_rotate: "on" });
    assert.ok(clPage1.filter((x) => x.mediaType === "tv").length >= 3, "classicMasterpieces balanced slice must retain TV classics alongside 20 high-rated movies");
    assert.ok(clPage1.some((x) => x.id === "movie.98100"), "classicMasterpieces sparse page 2 must fallback to page 1 movies");
    classicBalBox.evalInSandbox(`Date.now = () => ${postMidSeed3};`);
    const clPage5 = await classicBalBox.ctx.classicMasterpieces({ page: 5, media_type: "all", genre: "drama", daily_rotate: "on" });
    assert.ok(clPage5.length > 0, "cross-midnight page 5 after page 1 fallback must advance off page 1 and stay non-empty");
    const clP1Ids = new Set(clPage1.map((x) => x.id));
    assert.ok(!clPage5.some((x) => clP1Ids.has(x.id)), "cross-midnight page 5 must share frozen seed cache key and deduplicate page 1 items");
  } finally {
    Date.now = origNow12E;
  }
  const clScore1994 = classicBalBox.ctx.computeHotRecentScore(
    { popularity: 100, vote_count: 200, vote_average: 9.0, first_air_date: "1994-09-22" },
    "tv", null, "1994-09-22", TODAY, { catKey: "classicMasterpieces" }
  );
  const clScore2024 = classicBalBox.ctx.computeHotRecentScore(
    { popularity: 100, vote_count: 200, vote_average: 9.0, first_air_date: "2024-05-01" },
    "tv", null, "2024-05-01", TODAY, { catKey: "classicMasterpieces" }
  );
  assert.equal(clScore1994, clScore2024, "classicMasterpieces must exempt classic TV from >8/>15yr age penalty");

  // 12F. Douban pool origTitle conflict isolation & overseas TV detail-level isCN exclusion
  const crossBox = createCatalogSandbox(IOS_JS);
  crossBox.ctx.upsertDoubanPool("重名秘密", "비밀", "tv", { score: 9.3, airedEp: 16, totalEp: 16, isFinished: true, year: CUR_YEAR });
  const jpDiffHit = crossBox.ctx.lookupDoubanPool("重名秘密", "秘密の夜", CUR_YEAR, CUR_YEAR, "tv", 1);
  assert.equal(jpDiffHit, null, "JP drama with differing origTitle must NOT inherit KR drama pool score/episodes");
  const jpSameHit = crossBox.ctx.lookupDoubanPool("重名秘密", "비밀", CUR_YEAR, CUR_YEAR, "tv", 1);
  assert.ok(jpSameHit && jpSameHit.score === 9.3, "matching origTitle must still hit pool cleanly");
  crossBox.ctx.upsertDoubanPool("重名秘密", "Himitsu", "tv", { score: 7.4, airedEp: 8, totalEp: 8, isFinished: true, year: CUR_YEAR });
  assert.equal(crossBox.ctx.lookupDoubanPool("重名秘密", "", CUR_YEAR, CUR_YEAR, "tv", 1), null, "ambiguous multi-origTitle bucket without query origTitle must defer to per-item precision");

  const jpCnDetBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath) => {
      if (apiPath === "discover/tv") {
        return {
          results: [
            { id: 98801, name: "隐藏合拍日剧", original_name: "Hidden Collab", origin_country: ["JP"], first_air_date: YEST, popularity: 140, vote_count: 40, vote_average: 8.0, genre_ids: [18], poster_path: "/t98801.jpg" },
            { id: 98802, name: "纯正日剧", original_name: "Pure JP", origin_country: ["JP"], first_air_date: YEST, popularity: 120, vote_count: 35, vote_average: 8.1, genre_ids: [18], poster_path: "/t98802.jpg" }
          ]
        };
      }
      if (apiPath === "tv/98801") {
        return { id: 98801, name: "隐藏合拍日剧", origin_country: ["JP", "CN"], first_air_date: YEST, status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST }, seasons: [{ season_number: 1, episode_count: 8 }], images: { backdrops: [], posters: [{ file_path: "/t98801.jpg", iso_639_1: null, width: 1000 }] } };
      }
      if (apiPath === "tv/98802") {
        return { id: 98802, name: "纯正日剧", origin_country: ["JP"], first_air_date: YEST, status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST }, seasons: [{ season_number: 1, episode_count: 8 }], images: { backdrops: [], posters: [{ file_path: "/t98802.jpg", iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const jpFiltered = await jpCnDetBox.ctx.jpKrDramaLatest({ region: "jp" });
  assert.deepEqual(Array.from(jpFiltered, (x) => x.id), [98802], "TV detail containing CN in origin_country must be excluded from jpKrDramaLatest");

  // 12G. Wider-track 503 failure must skip CATEGORY_CACHE and recover on retry
  let widerFailOnce = true;
  const widerFailBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 1,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/movie") {
        if (p.with_origin_country === "CN") return { results: [] };
        if (p["primary_release_date.gte"] && p["primary_release_date.gte"] < DAYS_120_AGO) {
          if (widerFailOnce) {
            widerFailOnce = false;
            throw new Error("wider 503");
          }
          return { results: [{ id: 98902, title: "补宽恢复片", release_date: DAYS_120_AGO, popularity: 100, vote_count: 40, vote_average: 7.9, genre_ids: [18], poster_path: "/m98902.jpg" }] };
        }
        return { results: [{ id: 98901, title: "主窗独片", release_date: DAYS_10_AGO, popularity: 110, vote_count: 30, vote_average: 7.6, genre_ids: [18], poster_path: "/m98901.jpg" }] };
      }
      if (/^movie\/9890[12]$/.test(apiPath)) {
        const id = Number(apiPath.split("/")[1]);
        return { id, title: `M${id}`, origin_country: ["US"], vote_average: 7.7, vote_count: 30, imdb_id: "", images: { backdrops: [], posters: [{ file_path: `/m${id}.jpg`, iso_639_1: null, width: 1000 }] } };
      }
      return { results: [] };
    }
  });
  const wf1 = await widerFailBox.ctx.overseasMovieLatest({});
  assert.deepEqual(Array.from(wf1, (x) => x.id), [98901]);
  assert.equal(widerFailBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "wider discover failure must NOT cache partial category result");
  const wf2 = await widerFailBox.ctx.overseasMovieLatest({});
  assert.ok(wf2.some((x) => x.id === 98902), "retry after wider discover failure must recover wider candidate");

  // 12H. Storage v2 timed-out old write settling after newer write auto-repairs storage to newer score
  const lateStore = new Map();
  let releaseOldWrite = null;
  let oldWriteIntercepted = false;
  const lateWriteStorage = {
    get: (k) => (lateStore.has(k) ? lateStore.get(k) : null),
    set: (k, v) => {
      if (k.startsWith("jcc_cinema_db_v2:") && !oldWriteIntercepted && String(v).includes('"s":8.1')) {
        oldWriteIntercepted = true;
        return new Promise((res) => {
          releaseOldWrite = () => {
            lateStore.set(k, v);
            res();
          };
        });
      }
      lateStore.set(k, v);
      return Promise.resolve();
    },
    remove: (k) => { lateStore.delete(k); }
  };
  const lwBox = createCatalogSandbox(IOS_JS, { storage: lateWriteStorage });
  lwBox.ctx.savePersistedScore("m:tmdb:999888", 8.1, CUR_YEAR);
  await delay(460); // Old 8.1 write exceeds 400ms PERSIST_SET_TIMEOUT_MS
  lwBox.ctx.savePersistedScore("m:tmdb:999888", 9.2, CUR_YEAR);
  await lwBox.ctx.flushPersistedScores(1000);
  assert.ok(typeof releaseOldWrite === "function", "expected old timed-out write handle");
  releaseOldWrite(); // Old write clobbers storage with 8.1 AFTER 9.2 wrote!
  await delay(30);
  const freshVmBox = createCatalogSandbox(IOS_JS, { storage: lateWriteStorage });
  const repaired = await freshVmBox.ctx.readPersistedScore("m:tmdb:999888");
  assert.equal(repaired && repaired.s, 9.2, "late timed-out write repair must restore newer persisted score 9.2");

  // 12I. build.py validate_rex_package rejects tampered .rex (duplicate homeBanner enumOptions 19 entries, tampered 25-section iOS-standard platform, tampered upcomingCnDrama/upcomingOverseasDrama params, homeBanner belongTo, or missing row-17/row-18)
  const dupBannerCheck = execFileSync(
    "python3",
    [
      "-BO",
      "-c",
      [
        "import importlib.util, json, re, sys, tempfile, zipfile",
        "from pathlib import Path",
        "spec = importlib.util.spec_from_file_location('bmod', sys.argv[1])",
        "bmod = importlib.util.module_from_spec(spec)",
        "spec.loader.exec_module(bmod)",
        "src_rex = Path(sys.argv[2])",
        "std_rex = Path(sys.argv[4])",
        "bmod.validate_rex_package(std_rex, 2, 'jcc.private.cinema.js', expect_html=True, expected_html_names={'standard-poster.html'}, expected_base_url=sys.argv[3], expected_section_count=25)",
        "def write_tampered(out_path, script_mut=None, layout_mut=None, base_rex=src_rex):",
        "  with zipfile.ZipFile(base_rex, 'r') as zin, zipfile.ZipFile(out_path, 'w') as zout:",
        "    for nm in zin.namelist():",
        "      data = zin.read(nm)",
        "      if script_mut and nm == 'rex-scripts/jcc.private.cinema.js':",
        "        data = script_mut(data.decode()).encode()",
        "      if layout_mut and nm == 'rex-layout.json':",
        "        data = json.dumps(layout_mut(json.loads(data.decode())), ensure_ascii=False).encode()",
        "      zout.writestr(nm, data)",
        "def check(cond, msg=''):",
        "  if not cond:",
        "    raise AssertionError(msg)",
        "def assert_rejects(label, rex_file, **kw):",
        "  try:",
        "    bmod.validate_rex_package(rex_file, 2, 'jcc.private.cinema.js', expected_base_url=sys.argv[3], **kw)",
        "    raise SystemExit(f'expected ValueError for {label}')",
        "  except ValueError as e:",
        "    return str(e)",
        "with tempfile.TemporaryDirectory() as td:",
        "  td = Path(td)",
        "  bad_rex = td / 'bad.rex'",
        "  write_tampered(bad_rex, script_mut=lambda txt: txt.replace('\"value\": \"upcomingReleases\"', '\"value\": \"recentTopRated\"', 1))",
        "  err = assert_rejects('dup banner', bad_rex)",
        "  check('duplicate' in err, err)",
        "  bad_std = td / 'bad_std.rex'",
        "  def tamper_std(lay): lay[-1]['items'][0]['params'][0]['value'] = 'tencent'; return lay",
        "  write_tampered(bad_std, layout_mut=tamper_std, base_rex=std_rex)",
        "  err_std = assert_rejects('std platform', bad_std, expect_html=True, expected_html_names={'standard-poster.html'}, expected_section_count=25)",
        "  check('platform' in err_std.lower(), err_std)",
        "  def mutate_meta(txt, fn):",
        "    m = re.search(r'(WidgetMetadata\\s*=\\s*)(\\{[\\s\\S]*?\\n\\});', txt)",
        "    obj = json.loads(m.group(2))",
        "    fn(obj)",
        "    return txt[:m.start(2)] + json.dumps(obj, ensure_ascii=False, indent=2) + txt[m.end(2):]",
        "  for mod_fn in ('upcomingCnDrama', 'upcomingOverseasDrama'):",
        "    p_tamper = td / f'bad_{mod_fn}.rex'",
        "    write_tampered(p_tamper, script_mut=lambda txt, f=mod_fn: mutate_meta(txt, lambda o: next(x for x in o['modules'] if x['functionName'] == f)['params'][1].update({'value': '30'})))",
        "    err_m = assert_rejects(f'tampered {mod_fn} params', p_tamper)",
        "    check(mod_fn in err_m, err_m)",
        "  bad_belong_days = td / 'bad_belong_days.rex'",
        "  write_tampered(bad_belong_days, script_mut=lambda txt: mutate_meta(txt, lambda o: next(p for p in next(m for m in o['modules'] if m['functionName'] == 'homeBanner')['params'] if p['name'] == 'days_ahead').update({'belongTo': {'paramName': 'category', 'value': ['upcomingReleases']}})))",
        "  err_bd = assert_rejects('homeBanner.days_ahead belongTo', bad_belong_days)",
        "  check('belongTo' in err_bd, err_bd)",
        "  bad_belong_up = td / 'bad_belong_up.rex'",
        "  write_tampered(bad_belong_up, script_mut=lambda txt: mutate_meta(txt, lambda o: next(p for p in next(m for m in o['modules'] if m['functionName'] == 'homeBanner')['params'] if p['name'] == 'upcoming_media_type').update({'belongTo': {'paramName': 'category', 'value': ['upcomingCnDrama']}})))",
        "  err_bu = assert_rejects('homeBanner.upcoming_media_type belongTo', bad_belong_up)",
        "  check('belongTo' in err_bu, err_bu)",
        "  for drop_id in ('row-17-upcoming-cn-drama', 'row-18-upcoming-overseas-drama'):",
        "    bad_row = td / f'missing_{drop_id}.rex'",
        "    write_tampered(bad_row, layout_mut=lambda lay, did=drop_id: [s for s in lay if s.get('id') != did])",
        "    assert_rejects(f'missing {drop_id}', bad_row)",
        "    bad_renamed = td / f'renamed_{drop_id}.rex'",
        "    def rename_sec(lay, did=drop_id):",
        "      return [dict(s, id=f'{did}-tampered') if s.get('id') == did else s for s in lay]",
        "    write_tampered(bad_renamed, layout_mut=rename_sec)",
        "    err_r = assert_rejects(f'renamed {drop_id}', bad_renamed)",
        "    check(drop_id in err_r, err_r)",
        "  bad_dup_lp = td / 'bad_dup_lp.rex'",
        "  def add_dup_lp(lay):",
        "    out = []",
        "    for s in lay:",
        "      s2 = dict(s)",
        "      if s2.get('id') == 'row-17-upcoming-cn-drama':",
        "        its = [dict(s2['items'][0], params=list(s2['items'][0]['params']) + [{'key': 'days_ahead', 'value': '30'}])]",
        "        s2['items'] = its",
        "      out.append(s2)",
        "    return out",
        "  write_tampered(bad_dup_lp, layout_mut=add_dup_lp)",
        "  err_dlp = assert_rejects('dup layout param', bad_dup_lp)",
        "  check('duplicate' in err_dlp, err_dlp)",
        "  bad_title_up = td / 'bad_title_up.rex'",
        "  def mut_up_title(lay):",
        "    return [dict(s, title='错误定档标题') if s.get('id') == 'row-16-upcoming' else s for s in lay]",
        "  write_tampered(bad_title_up, layout_mut=mut_up_title)",
        "  err_tu = assert_rejects('wrong upcoming title', bad_title_up)",
        "  check('title' in err_tu, err_tu)",
        "  bad_dup_modid = td / 'bad_dup_modid.rex'",
        "  write_tampered(bad_dup_modid, script_mut=lambda txt: mutate_meta(txt, lambda o: next(m for m in o['modules'] if m['functionName'] == 'upcomingOverseasDrama').update({'id': 'upcomingCnDrama'})))",
        "  err_dmi = assert_rejects('dup module id', bad_dup_modid)",
        "  check('duplicate module id' in err_dmi, err_dmi)",
        "  bad_hb_def = td / 'bad_hb_def.rex'",
        "  write_tampered(bad_hb_def, script_mut=lambda txt: mutate_meta(txt, lambda o: next(p for p in next(m for m in o['modules'] if m['functionName'] == 'homeBanner')['params'] if p['name'] == 'category').update({'value': 'nonExistentCat'})))",
        "  err_hbd = assert_rejects('bad homeBanner category default', bad_hb_def)",
        "  check('default' in err_hbd, err_hbd)",
        "  bad_drop_up_page = td / 'bad_drop_up_page.rex'",
        "  write_tampered(bad_drop_up_page, script_mut=lambda txt: mutate_meta(txt, lambda o: next(m for m in o['modules'] if m['functionName'] == 'upcomingReleases').update({'params': [p for p in next(m for m in o['modules'] if m['functionName'] == 'upcomingReleases')['params'] if p['name'] != 'page']})))",
        "  err_dup = assert_rejects('drop upcomingReleases page param', bad_drop_up_page)",
        "  check('upcomingReleases' in err_dup, err_dup)",
        "  bad_std_card = td / 'bad_std_card.rex'",
        "  def tamper_std_card(lay):",
        "    lay2 = [dict(s) for s in lay]",
        "    lay2[-1] = dict(lay2[-1], items=[dict(lay2[-1]['items'][0], id='bad-plat-card-id')])",
        "    return lay2",
        "  write_tampered(bad_std_card, layout_mut=tamper_std_card, base_rex=std_rex)",
        "  err_sc = assert_rejects('tampered std platform card id', bad_std_card, expect_html=True, expected_html_names={'standard-poster.html'}, expected_section_count=25)",
        "  check('card id' in err_sc, err_sc)",
        "print('DUP_BANNER_REJECTED_OK')"
      ].join("\n"),
      path.join(BASE_DIR, "build.py"),
      iosRexPath,
      EXPECTED_BASE_URL,
      iosStandardRexPath
    ],
    { encoding: "utf8" }
  );
  assert.ok(dupBannerCheck.includes("DUP_BANNER_REJECTED_OK"));

  // 12I-lite. build.py validate_rex_package validates the 3 Lite .rex packages and rejects Lite layout/HTML tampering
  const liteTamperCheck = execFileSync(
    "python3",
    [
      "-BO",
      "-c",
      [
        "import importlib.util, json, sys, tempfile, zipfile",
        "from pathlib import Path",
        "spec = importlib.util.spec_from_file_location('bmod', sys.argv[1])",
        "bmod = importlib.util.module_from_spec(spec)",
        "spec.loader.exec_module(bmod)",
        "ios_lite, ios_std_lite, tvos_lite, ios_full = (Path(p) for p in sys.argv[2:6])",
        "base_url = sys.argv[6]",
        "icon_bytes = Path(sys.argv[7]).read_bytes()",
        "def check(cond, msg=''):",
        "  if not cond:",
        "    raise AssertionError(msg)",
        "for rex_p, mver, sc_name, exp_html, exp_html_names in [",
        "  (ios_lite, 2, 'jcc.private.cinema.js', True, {'template-1.html', 'template-3.html'}),",
        "  (ios_std_lite, 2, 'jcc.private.cinema.js', True, {'standard-poster.html'}),",
        "  (tvos_lite, 1, 'jcc.private.cinema.tv.js', False, set()),",
        "]:",
        "  bmod.validate_rex_package(",
        "    rex_p, mver, sc_name,",
        "    expected_icon_bytes=icon_bytes,",
        "    expect_html=exp_html,",
        "    expected_html_names=exp_html_names,",
        "    expected_base_url=base_url,",
        "    expected_section_count=len(bmod.LITE_SECTION_IDS),",
        "    expected_section_ids=bmod.LITE_SECTION_IDS,",
        "    expected_referenced_fns=bmod.LITE_REFERENCED_FNS,",
        "    expected_section_fns=bmod.LITE_SECTION_FNS,",
        "  )",
        "def write_tampered_lite(base_rex, out_path, layout_mut=None, extra_entries=None):",
        "  with zipfile.ZipFile(base_rex, 'r') as zin, zipfile.ZipFile(out_path, 'w') as zout:",
        "    for nm in zin.namelist():",
        "      data = zin.read(nm)",
        "      if layout_mut and nm == 'rex-layout.json':",
        "        data = json.dumps(layout_mut(json.loads(data.decode('utf-8'))), ensure_ascii=False).encode('utf-8')",
        "      zout.writestr(nm, data)",
        "    if extra_entries:",
        "      for nm, data in extra_entries.items():",
        "        zout.writestr(nm, data)",
        "def assert_rejects_lite(label, rex_file, mver=2, sc_name='jcc.private.cinema.js', expected_section_fns=bmod.LITE_SECTION_FNS, **kw):",
        "  try:",
        "    bmod.validate_rex_package(",
        "      rex_file, mver, sc_name,",
        "      expected_base_url=base_url,",
        "      expected_section_count=len(bmod.LITE_SECTION_IDS),",
        "      expected_section_ids=bmod.LITE_SECTION_IDS,",
        "      expected_referenced_fns=bmod.LITE_REFERENCED_FNS,",
        "      expected_section_fns=expected_section_fns,",
        "      **kw,",
        "    )",
        "    raise SystemExit(f'expected ValueError for {label}')",
        "  except ValueError as e:",
        "    return str(e)",
        "def swap_movie_cn(lay):",
        "  out = json.loads(json.dumps(lay))",
        "  s_mv = next(s for s in out if s.get('id') == 'row-3-overseas-movie')",
        "  s_cn = next(s for s in out if s.get('id') == 'row-6-cn-drama')",
        "  i_mv, i_cn = s_mv['items'][0], s_cn['items'][0]",
        "  i_mv['functionId'], i_cn['functionId'] = i_cn['functionId'], i_mv['functionId']",
        "  i_mv['params'], i_cn['params'] = i_cn['params'], i_mv['params']",
        "  return out",
        "with zipfile.ZipFile(ios_full, 'r') as zfull:",
        "  tpl2_bytes = zfull.read('rex-html/template-2.html')",
        "with tempfile.TemporaryDirectory() as td:",
        "  td = Path(td)",
        "  bad_missing = td / 'lite_missing.rex'",
        "  write_tampered_lite(ios_lite, bad_missing, layout_mut=lambda lay: [s for s in lay if s.get('id') != 'row-6-cn-drama'])",
        "  err_m = assert_rejects_lite('missing lite section', bad_missing, expect_html=True, expected_html_names={'template-1.html', 'template-3.html'})",
        "  check('expected 7 layout sections' in err_m, err_m)",
        "  bad_renamed = td / 'lite_renamed.rex'",
        "  write_tampered_lite(ios_lite, bad_renamed, layout_mut=lambda lay: [dict(s, id='row-6-cn-drama-tampered') if s.get('id') == 'row-6-cn-drama' else s for s in lay])",
        "  err_r = assert_rejects_lite('renamed lite section', bad_renamed, expect_html=True, expected_html_names={'template-1.html', 'template-3.html'})",
        "  check('section IDs mismatch' in err_r, err_r)",
        "  bad_tv_renamed = td / 'tvos_lite_renamed.rex'",
        "  write_tampered_lite(tvos_lite, bad_tv_renamed, layout_mut=lambda lay: [dict(s, id='row-1-tampered') if s.get('id') == 'row-1-weekly-on-air' else s for s in lay])",
        "  err_tvr = assert_rejects_lite('tvos renamed lite section', bad_tv_renamed, mver=1, sc_name='jcc.private.cinema.tv.js', expect_html=False, expected_html_names=set())",
        "  check('section IDs mismatch' in err_tvr, err_tvr)",
        "  bad_extra_html = td / 'lite_extra_html.rex'",
        "  write_tampered_lite(ios_lite, bad_extra_html, extra_entries={'rex-html/template-2.html': tpl2_bytes})",
        "  err_eh1 = assert_rejects_lite('unreferenced template-2 with expanded expected_html_names', bad_extra_html, expect_html=True, expected_html_names={'template-1.html', 'template-2.html', 'template-3.html'})",
        "  check('must match layout-referenced templates' in err_eh1, err_eh1)",
        "  err_eh2 = assert_rejects_lite('unreferenced template-2 with strict expected_html_names', bad_extra_html, expect_html=True, expected_html_names={'template-1.html', 'template-3.html'})",
        "  check('expected rex-html entries' in err_eh2, err_eh2)",
        "  err_eh3 = assert_rejects_lite('unreferenced template-2 with expect_html=None', bad_extra_html, expect_html=None, expected_html_names=None)",
        "  check('must match layout-referenced templates' in err_eh3, err_eh3)",
        "  bad_fn = td / 'lite_mutated_fn.rex'",
        "  write_tampered_lite(ios_std_lite, bad_fn, layout_mut=lambda lay: [dict(s, items=[dict(s['items'][0], functionId='cnMovieLatest')]) if s.get('id') == 'row-6-cn-drama' else s for s in lay])",
        "  err_fn_map = assert_rejects_lite('mutated content row functionId (per-section)', bad_fn, expect_html=True, expected_html_names={'standard-poster.html'})",
        "  check('functionId mismatch' in err_fn_map, err_fn_map)",
        "  err_fn_set = assert_rejects_lite('mutated content row functionId (set-only)', bad_fn, expect_html=True, expected_html_names={'standard-poster.html'}, expected_section_fns=None)",
        "  check('referenced_fns mismatch' in err_fn_set, err_fn_set)",
        "  for lbl_sw, rex_sw, mver_sw, sc_sw, eh_sw, ehn_sw in [",
        "    ('iOS-lite', ios_lite, 2, 'jcc.private.cinema.js', True, {'template-1.html', 'template-3.html'}),",
        "    ('iOS-standard-lite', ios_std_lite, 2, 'jcc.private.cinema.js', True, {'standard-poster.html'}),",
        "    ('tvOS-lite', tvos_lite, 1, 'jcc.private.cinema.tv.js', False, set()),",
        "  ]:",
        "    bad_swap = td / f'lite_swap_{lbl_sw}.rex'",
        "    write_tampered_lite(rex_sw, bad_swap, layout_mut=swap_movie_cn)",
        "    err_sw = assert_rejects_lite(f'swapped row-3/row-6 in {lbl_sw}', bad_swap, mver=mver_sw, sc_name=sc_sw, expect_html=eh_sw, expected_html_names=ehn_sw)",
        "    check('functionId mismatch' in err_sw and 'row-3-overseas-movie' in err_sw, err_sw)",
        "  bad_inactive = td / 'lite_inactive.rex'",
        "  write_tampered_lite(ios_lite, bad_inactive, layout_mut=lambda lay: [dict(s, isActive=False) if s.get('id') == 'row-4-western-drama' else s for s in lay])",
        "  err_ia = assert_rejects_lite('inactive lite section', bad_inactive, expect_html=True, expected_html_names={'template-1.html', 'template-3.html'})",
        "  check('isActive=True' in err_ia, err_ia)",
        "print('LITE_VALIDATION_OK')"
      ].join("\n"),
      path.join(BASE_DIR, "build.py"),
      iosLiteRexPath,
      iosStandardLiteRexPath,
      tvosLiteRexPath,
      iosRexPath,
      EXPECTED_BASE_URL,
      iconPath
    ],
    { encoding: "utf8" }
  );
  assert.ok(liteTamperCheck.includes("LITE_VALIDATION_OK"));

  // --------------------------------------------------------------------------
  // 13. v1.4.2 joint-review regressions (13A-13K)
  // --------------------------------------------------------------------------
  // Helper: deterministic virtual-clock sandbox for exact high-latency cold-start & midnight timing tests
  function createVirtualClockSandbox(scriptCode, opts = {}) {
    let now = opts.startMs || Date.UTC(2026, 11, 5, 12, 0, 0);
    let nextTimerId = 1;
    const timers = new Map();
    const vSetTimeout = (fn, ms) => {
      const id = nextTimerId++;
      timers.set(id, { id, at: now + Math.max(0, Number(ms) || 0), fn });
      return id;
    };
    const vClearTimeout = (id) => { timers.delete(id); };
    const flushMicrotasks = async () => {
      for (let i = 0; i < 1500; i++) await Promise.resolve();
    };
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
    const delayV = (ms, fn) => new Promise((resolve) => {
      vSetTimeout(() => resolve(fn()), ms);
    });
    const OrigDate = Date;
    class VirtualDate extends OrigDate {
      constructor(...args) {
        if (args.length === 0) super(now);
        else super(...args);
      }
      static now() { return now; }
    }
    let tmdbActive = 0, tmdbMax = 0, dbActive = 0, dbMax = 0;
    const ctx = {
      Date: VirtualDate,
      console: { log() {}, warn() {}, error() {} },
      setTimeout: vSetTimeout,
      clearTimeout: vClearTimeout,
      URL,
      URLSearchParams,
      Widget: {
        tmdb: {
          async get(apiPath, reqOpts) {
            tmdbActive++;
            if (tmdbActive > tmdbMax) tmdbMax = tmdbActive;
            try {
              const ms = typeof opts.tmdbDelayMs === "number" ? opts.tmdbDelayMs : 0;
              return await delayV(ms, () => (opts.onTmdbGet ? opts.onTmdbGet(apiPath, (reqOpts && reqOpts.params) || {}) : { results: [] }));
            } finally {
              tmdbActive--;
            }
          }
        },
        http: {
          async get(url, reqOpts) {
            dbActive++;
            if (dbActive > dbMax) dbMax = dbActive;
            try {
              const ms = typeof opts.httpDelayMs === "number" ? opts.httpDelayMs : 0;
              return await delayV(ms, () => (opts.onHttpGet ? opts.onHttpGet(url, reqOpts || {}, vSetTimeout) : { status: 200, data: {} }));
            } finally {
              dbActive--;
            }
          },
          async post(url, body, reqOpts) {
            dbActive++;
            if (dbActive > dbMax) dbMax = dbActive;
            try {
              const ms = typeof opts.httpDelayMs === "number" ? opts.httpDelayMs : 0;
              return await delayV(ms, () => (opts.onHttpPost ? opts.onHttpPost(url, body, reqOpts || {}, vSetTimeout) : { status: 404, data: { code: 5000 } }));
            } finally {
              dbActive--;
            }
          }
        },
        storage: opts.storage || { async get() { return null; }, async set() {}, async remove() {} }
      }
    };
    vm.createContext(ctx);
    const actualCode = (typeof scriptCode === "string" && scriptCode.endsWith(".js") && !scriptCode.includes("\n"))
      ? fs.readFileSync(scriptCode, "utf8")
      : scriptCode;
    vm.runInContext(actualCode, ctx);
    return {
      ctx,
      runUntilIdle,
      getNow: () => now,
      setNow: (ms) => { now = ms; },
      evalInSandbox: (expr) => vm.runInContext(expr, ctx),
      stats: () => ({ tmdbMax, dbMax })
    };
  }

  // 13A. High #1: Virtual-clock 19-call iOS cold start (1.5s TMDB / 0.75s Douban, 30% season scan, 50% IMDb hit)
  {
    const layoutIos = JSON.parse(fs.readFileSync(path.join(BASE_DIR, "src", "layout-ios.json"), "utf8"));
    let nextId13A = 300000;
    const pool13A = new Map();
    const meta13A = new Map();
    let imdbIdx13A = 0;
    const vStart = Date.UTC(2026, 11, 5, 12, 0, 0);
    const vBox = createVirtualClockSandbox(IOS_JS, {
      startMs: vStart,
      tmdbDelayMs: 1500,
      httpDelayMs: 750,
      onTmdbGet(apiPath, p) {
        if (apiPath.startsWith("discover/")) {
          const sig = `${apiPath}|${JSON.stringify(p)}`;
          if (!pool13A.has(sig)) {
            const mt = apiPath.split("/")[1];
            const isUp = !!(
              (p["primary_release_date.gte"] && p["primary_release_date.gte"] > "2026-12-05") ||
              (p["first_air_date.gte"] && p["first_air_date.gte"] > "2026-12-05") ||
              (p["air_date.gte"] && p["air_date.gte"] > "2026-12-05")
            );
            const isCl = !!(
              (p["primary_release_date.lte"] && p["primary_release_date.lte"] < "2026-01-01") ||
              (p["first_air_date.lte"] && p["first_air_date.lte"] < "2026-01-01")
            );
            const originCountry = p.with_origin_country ? String(p.with_origin_country).split("|")[0] : "US";
            const arr = [];
            for (let i = 0; i < 20; i++) {
              const id = nextId13A++;
              const dt = isUp ? "2026-12-10" : (isCl ? "2020-05-01" : "2026-12-03");
              arr.push(mt === "tv"
                ? { id, name: `冷剧${id}`, original_name: `VShow_${id}`, first_air_date: dt, popularity: 200 - i * 2, vote_count: 100, vote_average: 8.2, poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg`, origin_country: [originCountry], genre_ids: [18] }
                : { id, title: `冷片${id}`, original_title: `VMovie_${id}`, release_date: dt, popularity: 200 - i * 2, vote_count: 150, vote_average: 8.1, poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg`, genre_ids: [18] });
              meta13A.set(`${mt}:${id}`, { dt, isUp, isCl, scan: (id % 10) < 3, originCountry });
            }
            pool13A.set(sig, arr);
          }
          return { results: pool13A.get(sig) };
        }
        if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) {
          return { episodes: [{ episode_number: 4, air_date: "2026-12-03" }] };
        }
        if (apiPath.startsWith("tv/")) {
          const id = Number(apiPath.split("/")[1]);
          const m = meta13A.get(`tv:${id}`) || { dt: "2026-12-03", isUp: false, isCl: false, scan: false, originCountry: "US" };
          if (m.isUp) {
            return { id, origin_country: [m.originCountry || "US"], first_air_date: "2026-12-10", status: "Returning Series", next_episode_to_air: { season_number: 1, episode_number: 1, air_date: "2026-12-10" }, seasons: [{ season_number: 1, episode_count: 10, air_date: "2026-12-10" }], external_ids: { imdb_id: `tt${id}` }, images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] } };
          }
          return {
            id, origin_country: [m.originCountry || "US"], first_air_date: m.dt,
            status: m.scan ? "Returning Series" : "Ended",
            last_episode_to_air: { season_number: 1, episode_number: 4, air_date: m.scan ? "2026-12-03" : (m.isCl ? "2020-06-01" : "2026-11-15") },
            seasons: [{ season_number: 1, episode_count: 12, air_date: m.dt }],
            external_ids: { imdb_id: `tt${id}` },
            images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
          };
        }
        if (apiPath.startsWith("movie/")) {
          const id = Number(apiPath.split("/")[1]);
          const m = meta13A.get(`movie:${id}`) || { dt: "2026-12-03" };
          return { id, origin_country: ["US"], release_date: m.dt, imdb_id: `tt${id}`, images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] } };
        }
        return {};
      },
      onHttpGet(url) {
        if (url.includes("/recommend?")) return { status: 200, data: { items: [{ title: "WarmDummy", year: "2026", rating: { value: 8.1, count: 100 } }] } };
        if (url.includes("/subject_collection/")) return { status: 200, data: { subject_collection_items: [{ title: "WarmDummy", year: "2026", rating: { value: 8.1, count: 100 } }] } };
        if (url.includes("/search_subjects")) return { status: 200, data: { subjects: [{ title: "WarmDummy", rate: "8.1" }] } };
        if (url.includes("subject_suggest")) return { status: 200, data: [] };
        if (url.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
        return { status: 200, data: {} };
      },
      onHttpPost() {
        const hit = (imdbIdx13A++ % 2) === 0;
        return hit ? { status: 200, data: { title: "Hit", rating: { average: "8.4", numRaters: 500 } } } : { status: 404, data: { code: 5000 } };
      }
    });
    const sections13A = [];
    for (const sec of layoutIos) {
      for (const it of (sec.items || [])) {
        if (it.functionId && typeof vBox.ctx[it.functionId] === "function") {
          const pObj = {};
          for (const kv of (it.params || [])) pObj[kv.key] = kv.value;
          sections13A.push({ fn: it.functionId, params: pObj });
        }
      }
    }
    const doneAt13A = {};
    const out13A = {};
    const all13A = Promise.all(sections13A.map((s) =>
      vBox.ctx[s.fn](Object.assign({ page: 1 }, s.params)).then((res) => {
        doneAt13A[s.fn] = vBox.getNow() - vStart;
        out13A[s.fn] = res;
      })
    ));
    await vBox.runUntilIdle(300000);
    await all13A;
    const vtTmdb = vBox.evalInSandbox("TMDB_GATE.stats()");
    const vtDb = vBox.evalInSandbox("DOUBAN_GATE.stats()");
    assert.equal(vtTmdb.queueTimeouts, 0, `virtual cold start must have 0 TMDB queueTimeouts, got ${vtTmdb.queueTimeouts}`);
    assert.equal(vtDb.queueTimeouts, 0, `virtual cold start must have 0 Douban queueTimeouts, got ${vtDb.queueTimeouts}`);
    assert.ok(vBox.stats().tmdbMax <= 14 && vBox.stats().dbMax <= 5, "virtual cold start concurrency caps must hold");
    assert.ok(doneAt13A.homeBanner < 25000, `Tier-0 homeBanner must complete < 25000ms under 1.5s/0.75s load, took ${doneAt13A.homeBanner}ms`);
    assert.ok(doneAt13A.recentTopRated < 25000, `Tier-0 recentTopRated must complete < 25000ms, took ${doneAt13A.recentTopRated}ms`);
    assert.ok(doneAt13A.homeBanner < doneAt13A.classicMasterpieces, `Tier-0 homeBanner (${doneAt13A.homeBanner}ms) must finish before Tier-5 classicMasterpieces (${doneAt13A.classicMasterpieces}ms)`);
    assert.ok(doneAt13A.homeBanner < doneAt13A.upcomingCnDrama, `Tier-0 homeBanner (${doneAt13A.homeBanner}ms) must finish before Tier-5 upcomingCnDrama (${doneAt13A.upcomingCnDrama}ms)`);
    assert.ok(doneAt13A.homeBanner < doneAt13A.upcomingOverseasDrama, `Tier-0 homeBanner (${doneAt13A.homeBanner}ms) must finish before Tier-5 upcomingOverseasDrama (${doneAt13A.upcomingOverseasDrama}ms)`);
    assert.ok(doneAt13A.weeklyOnAir < doneAt13A.kidsAnimationLatest, `Tier-1 weeklyOnAir (${doneAt13A.weeklyOnAir}ms) must finish before Tier-5 kidsAnimationLatest (${doneAt13A.kidsAnimationLatest}ms)`);
    for (const s of sections13A) {
      assert.ok(Array.isArray(out13A[s.fn]) && out13A[s.fn].length > 0, `virtual cold-start section ${s.fn} must return items`);
    }
  }

  // 13B. High #2: upcomingReleases two-track fair quota, post-detail backfill, episode_count=0 season, and S2E18 no-leak
  {
    const day6Ahead = bjDateShift(6);
    const day15Ahead = bjDateShift(15);
    const day20Ahead = bjDateShift(20);
    const ongoing12 = Array.from({ length: 12 }, (_, i) => ({
      id: 31000 + i, name: `周更老剧${i}`, original_name: `Ong_${i}`, first_air_date: "2020-01-01",
      popularity: 600 - i * 10, poster_path: `/o${i}.jpg`
    }));
    const returning4 = Array.from({ length: 4 }, (_, i) => ({
      id: 31100 + i, name: `回归新季${i}`, original_name: `Ret_${i}`, first_air_date: "2024-01-01",
      popularity: 80 - i * 5, poster_path: `/r${i}.jpg`
    }));
    const s2ZeroEp = { id: 31150, name: "未录集数未来季", original_name: "ZeroEp", first_air_date: "2023-01-01", popularity: 75, poster_path: "/z1.jpg" };
    const s2E18Trap = { id: 31151, name: "缺lastEp的18集续播剧", original_name: "S2E18", first_air_date: "2024-05-01", popularity: 500, poster_path: "/e18.jpg" };
    const badBrandNew20 = Array.from({ length: 20 }, (_, i) => ({
      id: 31200 + i, name: `改档撤档剧${i}`, original_name: `BadNew_${i}`, first_air_date: day6Ahead,
      popularity: 700 - i, poster_path: `/bn${i}.jpg`
    }));
    const movies12 = Array.from({ length: 10 }, (_, i) => ({
      id: 31300 + i, title: `定档新片${i}`, original_title: `UpMv_${i}`, release_date: day6Ahead,
      popularity: 300 - i, poster_path: `/m${i}.jpg`
    }));

    const up13BBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/movie") return { results: movies12 };
        if (apiPath === "discover/tv") {
          if (p["first_air_date.gte"]) return { results: [] };
          return { results: ongoing12.concat([s2E18Trap], returning4, [s2ZeroEp]) };
        }
        if (apiPath.startsWith("movie/")) return { id: Number(apiPath.split("/")[1]), release_date: day6Ahead, images: { backdrops: [], posters: [{ file_path: "/m.jpg", iso_639_1: null, width: 1000 }] } };
        if (/^tv\/310\d+$/.test(apiPath)) {
          return {
            id: Number(apiPath.split("/")[1]), first_air_date: "2020-01-01", status: "Returning Series",
            last_episode_to_air: { season_number: 5, episode_number: 4, air_date: YEST },
            next_episode_to_air: { season_number: 5, episode_number: 5, air_date: day6Ahead },
            seasons: [{ season_number: 5, episode_count: 20, air_date: "2026-10-01" }]
          };
        }
        if (/^tv\/3110\d+$/.test(apiPath)) {
          return {
            id: Number(apiPath.split("/")[1]), first_air_date: "2024-01-01", status: "Returning Series",
            last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" },
            next_episode_to_air: { season_number: 2, episode_number: 1, air_date: day6Ahead },
            seasons: [{ season_number: 1, episode_count: 10 }, { season_number: 2, episode_count: 10, air_date: day6Ahead }]
          };
        }
        if (apiPath === "tv/31150") {
          return {
            id: 31150, first_air_date: "2023-01-01", status: "Returning Series",
            last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2023-03-01" },
            next_episode_to_air: null,
            seasons: [{ season_number: 1, episode_count: 8 }, { season_number: 2, episode_count: 0, air_date: day15Ahead }]
          };
        }
        if (apiPath === "tv/31151") {
          return {
            id: 31151, first_air_date: "2024-05-01", status: "Returning Series",
            last_episode_to_air: null,
            next_episode_to_air: { season_number: 2, episode_number: 18, air_date: day6Ahead },
            seasons: [{ season_number: 1, episode_count: 12 }, { season_number: 2, episode_count: 24, air_date: day6Ahead }]
          };
        }
        return {};
      }
    });
    const upMixed13B = await up13BBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
    const retFound = upMixed13B.filter((x) => String(x.id).startsWith("tv.3110"));
    assert.equal(retFound.length, 4, `upcomingReleases mixed mode must backfill & capture all 4 returning S2E1 shows behind 12 ongoing shows, got ${retFound.length}`);
    assert.ok(upMixed13B.some((x) => x.id === "tv.31150"), "upcomingReleases must include episode_count:0 future season 31150");
    assert.ok(!upMixed13B.some((x) => x.id === "tv.31151"), "upcomingReleases must reject S2E18 even when last_episode_to_air is null");
    for (let i = 1; i < upMixed13B.length; i++) {
      assert.ok(upMixed13B[i - 1].releaseDate <= upMixed13B[i].releaseDate, `13B mixed dates must be non-decreasing: ${upMixed13B[i - 1].releaseDate} > ${upMixed13B[i].releaseDate}`);
    }
    assert.equal(upMixed13B[upMixed13B.length - 1].id, "tv.31150", "later day15Ahead s2ZeroEp 31150 must sort strictly after day6Ahead items");

    // 20 rejected brandNew + 5th returning S2E1 behind ongoing
    const upBackfillTvBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/tv") {
          if (p["first_air_date.gte"]) return { results: badBrandNew20 };
          return { results: ongoing12.slice(0, 4).concat([returning4[0]]) };
        }
        if (/^tv\/312\d+$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), first_air_date: YEST, status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 1, air_date: YEST }, seasons: [{ season_number: 1, episode_count: 1 }] };
        }
        if (/^tv\/310\d+$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), first_air_date: "2020-01-01", status: "Returning Series", last_episode_to_air: { season_number: 5, episode_number: 4, air_date: YEST }, next_episode_to_air: { season_number: 5, episode_number: 5, air_date: day20Ahead }, seasons: [{ season_number: 5, episode_count: 20, air_date: "2026-10-01" }] };
        }
        if (apiPath === "tv/31100") {
          return { id: 31100, first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: day6Ahead }, seasons: [{ season_number: 2, episode_count: 10, air_date: day6Ahead }] };
        }
        return {};
      }
    });
    const upTvOnly = await upBackfillTvBox.ctx.upcomingReleases({ media_type: "tv", days_ahead: "45" });
    assert.deepEqual(Array.from(upTvOnly, (x) => x.id), [31100], "upcomingReleases tv must reserve Track-2 returning quota and recover sole S2E1 behind 20 invalid brandNew items");
  }

  // 13C. High #3: detailLimit=16 secondary TV categories must retain all 4 protected fresh shows
  {
    const old20 = Array.from({ length: 20 }, (_, i) => ({
      id: 32000 + i, name: `老番${i}`, original_name: `OldAn_${i}`, first_air_date: "2015-01-01",
      popularity: 300 - i * 2, vote_count: 500, vote_average: 8.2, origin_country: ["JP"], genre_ids: [16], poster_path: `/oa${i}.jpg`
    }));
    const fresh4 = Array.from({ length: 4 }, (_, i) => ({
      id: 32500 + i, name: `十月新番${i}`, original_name: `NewAn_${i}`, first_air_date: bjDateShift(-15),
      popularity: 15 - i, vote_count: 12, vote_average: 7.9, origin_country: ["JP"], genre_ids: [16], poster_path: `/na${i}.jpg`
    }));
    const fresh16Box = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/tv") {
          return { results: p.sort_by === "popularity.desc" ? old20 : fresh4 };
        }
        if (/^tv\/\d+$/.test(apiPath)) {
          const id = Number(apiPath.split("/")[1]);
          const isFr = id >= 32500;
          return {
            id, origin_country: ["JP"], first_air_date: isFr ? bjDateShift(-15) : "2015-01-01", status: "Returning Series",
            last_episode_to_air: { season_number: 1, episode_number: 3, air_date: bjDateShift(-4) },
            seasons: [{ season_number: 1, episode_count: 12, air_date: isFr ? bjDateShift(-15) : "2015-01-01" }]
          };
        }
        return {};
      }
    });
    const animeRes = await fresh16Box.ctx.overseasAnimeLatest({ page: 1 });
    assert.equal(animeRes.length, 16);
    assert.equal(animeRes.filter((x) => x.id >= 32500).length, 4, "overseasAnimeLatest (detailLimit=16) must retain all 4 protected fresh shows");
  }

  // 13D. Medium #4: classicMasterpieces concurrent p1+p4, single-media P1 fallback isolation, direct page=2 midnight seed freeze
  {
    let seed3Ms = Date.UTC(2026, 11, 5, 12, 0, 0);
    while ((((Math.floor((seed3Ms + 8 * 3600 * 1000) / 86400000)) % 5) + 1) !== 3) {
      seed3Ms += 86400000;
    }
    const reqPages13D = [];
    const cl13DBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 10,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (!apiPath.startsWith("discover/")) {
          return { id: 1, release_date: "2020-01-01", first_air_date: "2020-01-01", status: "Ended", seasons: [] };
        }
        const mt = apiPath.split("/")[1];
        const pg = Number(p.page);
        reqPages13D.push(`${mt}:p${pg}`);
        // On TMDB page 3 (logical p1): TV is sparse (2 items -> falls back to TV p1 ONLY), Movie is full (10 items -> does NOT touch Movie p1)
        if (mt === "tv" && pg === 3) {
          return { results: Array.from({ length: 2 }, (_, i) => ({ id: 33000 + i, name: `STV_${i}`, first_air_date: "2020-01-01", vote_average: 8.5, vote_count: 400, popularity: 60, poster_path: "/st.jpg" })) };
        }
        const base = pg * 1000 + (mt === "tv" ? 500 : 0);
        return {
          results: Array.from({ length: 10 }, (_, i) => ({
            id: base + i,
            [mt === "tv" ? "name" : "title"]: `${mt}_p${pg}_${i}`,
            [mt === "tv" ? "first_air_date" : "release_date"]: "2020-01-01",
            vote_average: 8.9 - i * 0.05, vote_count: 1000, popularity: 100 - i, poster_path: "/cl.jpg"
          }))
        };
      }
    });
    const origNow13D = Date.now;
    try {
      cl13DBox.evalInSandbox(`Date.now = () => ${seed3Ms};`);
      const [clConc1, clConc4] = await Promise.all([
        cl13DBox.ctx.classicMasterpieces({ page: 1, media_type: "all", genre: "all" }),
        cl13DBox.ctx.classicMasterpieces({ page: 4, media_type: "all", genre: "all" })
      ]);
      assert.equal(clConc1.length, 16);
      assert.equal(clConc4.length, 16, "concurrent page 4 must wait for page 1 TV fallback and still return full 16 items");
      assert.ok(reqPages13D.includes("movie:p1"), "TV-only P1 fallback on page 1 must allow Movie on page 4 to fetch Movie TMDB page 1");
      assert.ok(!reqPages13D.some((x, i) => x === "tv:p1" && reqPages13D.indexOf("tv:p1") !== i), "TV TMDB page 1 must never be fetched twice");
      await cl13DBox.ctx.classicMasterpieces({ page: 2, media_type: "all", genre: "all" });
      await cl13DBox.ctx.classicMasterpieces({ page: 3, media_type: "all", genre: "all" });
      await cl13DBox.ctx.classicMasterpieces({ page: 5, media_type: "all", genre: "all" });
      const cl6 = await cl13DBox.ctx.classicMasterpieces({ page: 6, media_type: "all", genre: "all" });
      assert.equal(cl6.length, 16, "page 6 must advance cleanly to unique TMDB page without colliding with remapped earlier pages");

      // Direct start at page=2 across midnight (seed=3 pre-midnight 23:59 -> 00:01)
      const directBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet(apiPath, p) {
          if (apiPath.startsWith("discover/")) {
            const pg = Number(p.page);
            const mt = apiPath.split("/")[1];
            const base = 34000 + pg * 100 + (mt === "tv" ? 50 : 0);
            return { results: Array.from({ length: 10 }, (_, i) => ({ id: base + i, title: `D${base + i}`, name: `D${base + i}`, first_air_date: "2020-01-01", release_date: "2020-01-01", vote_average: 8.6, vote_count: 1000, popularity: 100, poster_path: "/d.jpg" })) };
          }
          return { id: 1, release_date: "2020-01-01", first_air_date: "2020-01-01", status: "Ended", seasons: [] };
        }
      });
      const preMidBj = Date.UTC(2026, 5, 2, 15, 59, 0);
      const postMidBj = Date.UTC(2026, 5, 2, 16, 1, 0);
      directBox.evalInSandbox(`Date.now = () => ${preMidBj};`);
      const dirP2 = await directBox.ctx.classicMasterpieces({ page: 2, media_type: "movie", genre: "drama" });
      directBox.evalInSandbox(`Date.now = () => ${postMidBj};`);
      const dirP3 = await directBox.ctx.classicMasterpieces({ page: 3, media_type: "movie", genre: "drama" });
      const dirP2Ids = new Set(dirP2.map((x) => x.id));
      assert.ok(dirP3.length > 0 && !dirP3.some((x) => dirP2Ids.has(x.id)), "direct page 2 entry must freeze session seed across midnight into page 3");
    } finally {
      Date.now = origNow13D;
    }
  }

  // 13E. Medium #5: Douban pool anti-bleed (CN empty orig, colon prefix, conflict+empty), count strictness, late warmup cache invalidation
  {
    const antiBleedBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/movie") {
          if (p.with_origin_country === "CN") {
            return { results: [{ id: 35001, title: "秘密", original_title: "秘密", release_date: DAYS_10_AGO, popularity: 90, vote_count: 50, vote_average: 7.2, poster_path: "/cnm.jpg" }] };
          }
          return { results: [{ id: 35002, title: "秘密", original_title: "The Secret", release_date: DAYS_10_AGO, popularity: 95, vote_count: 60, vote_average: 6.4, poster_path: "/usm.jpg" }] };
        }
        if (apiPath === "movie/35001") return { id: 35001, origin_country: ["CN"], release_date: DAYS_10_AGO, imdb_id: "" };
        if (apiPath === "movie/35002") return { id: 35002, origin_country: ["US"], release_date: DAYS_10_AGO, imdb_id: "" };
        return {};
      },
      onHttpGet(url) {
        if (url.includes(encodeURIComponent("华语"))) {
          return { status: 200, data: { items: [{ title: "秘密", original_title: "", year: CUR_YEAR, rating: { value: 9.1, count: 8000 } }] } };
        }
        return emptyDoubanGet();
      },
      onHttpPost: emptyImdbPost
    });
    await antiBleedBox.ctx.cnMovieLatest({ page: 1 });
    const usSecret = await antiBleedBox.ctx.overseasMovieLatest({ page: 1 });
    assert.equal(usSecret[0].rating, 6.4, "CN movie empty original_title in CN pool must NOT bleed 9.1 onto US movie The Secret");

    // Colon prefix & conflict + empty bucket guard
    const colonBox = createCatalogSandbox(IOS_JS);
    colonBox.ctx.upsertDoubanPool("大桥", "The Bridge: Seoul", "tv", { score: 9.2, airedEp: 10, totalEp: 10, isFinished: true, year: CUR_YEAR });
    assert.equal(colonBox.ctx.lookupDoubanPool("大桥", "The Bridge: Tokyo", CUR_YEAR, CUR_YEAR, "tv", 1), null, "The Bridge: Seoul must NOT match The Bridge: Tokyo via colon prefix");
    colonBox.ctx.upsertDoubanPool("大桥", "", "tv", { score: 9.4, airedEp: 8, totalEp: 8, isFinished: true, year: CUR_YEAR });
    assert.equal(colonBox.ctx.lookupDoubanPool("大桥", "The Bridge: Tokyo", CUR_YEAR, CUR_YEAR, "tv", 1), null, "conflicting bucket must NOT fall back to empty-origTitle entry");

    // Strict Douban rating count: reject count=0, count="1", count=19; accept >=20 or missing
    const cntBox = createCatalogSandbox(IOS_JS, {
      onHttpGet(url) {
        if (url.includes("/recommend?")) {
          return {
            status: 200,
            data: {
              items: [
                { title: "零票虚高", original_title: "ZeroCnt", year: CUR_YEAR, rating: { value: 9.5, count: 0 } },
                { title: "字符串一票", original_title: "StrOne", year: CUR_YEAR, rating: { value: 9.1, count: "1" } },
                { title: "十九票", original_title: "Nineteen", year: CUR_YEAR, rating: { value: 9.0, count: 19 } },
                { title: "足票佳作", original_title: "Valid20", year: CUR_YEAR, rating: { value: 8.6, count: 20 } },
                { title: "缺省票数", original_title: "NoCnt", year: CUR_YEAR, rating: { value: 8.3 } }
              ]
            }
          };
        }
        return emptyDoubanGet();
      }
    });
    await cntBox.ctx.fetchDoubanExploreBatch("movie", "欧美", "T");
    assert.equal(cntBox.ctx.lookupDoubanPool("零票虚高", "ZeroCnt", CUR_YEAR, CUR_YEAR, "movie").score, null, "count=0 must be rejected");
    assert.equal(cntBox.ctx.lookupDoubanPool("字符串一票", "StrOne", CUR_YEAR, CUR_YEAR, "movie").score, null, "count='1' must be rejected");
    assert.equal(cntBox.ctx.lookupDoubanPool("十九票", "Nineteen", CUR_YEAR, CUR_YEAR, "movie").score, null, "count=19 must be rejected");
    assert.equal(cntBox.ctx.lookupDoubanPool("足票佳作", "Valid20", CUR_YEAR, CUR_YEAR, "movie").score, 8.6, "count=20 must be accepted");
    assert.equal(cntBox.ctx.lookupDoubanPool("缺省票数", "NoCnt", CUR_YEAR, CUR_YEAR, "movie").score, 8.3, "missing count must still be accepted");

    // Late warmup > WARM_SOFT_WAIT_MS must invalidate cached fallback on completion
    const lwStart = Date.UTC(2026, 11, 5, 12, 0, 0);
    const lateWarmVBox = createVirtualClockSandbox(IOS_JS, {
      startMs: lwStart,
      tmdbDelayMs: 10,
      httpDelayMs: 0,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/movie") {
          if (p.with_origin_country === "CN") return { results: [] };
          return { results: [{ id: 35500, title: "迟到预热片", original_title: "LateWarm", release_date: DAYS_10_AGO, popularity: 120, vote_average: 7.4, vote_count: 80, genre_ids: [18], poster_path: "/lw.jpg" }] };
        }
        if (apiPath === "movie/35500") return { id: 35500, origin_country: ["US"], release_date: DAYS_10_AGO, imdb_id: "" };
        return {};
      },
      onHttpGet(url, _reqOpts, vTimer) {
        if (url.includes("/recommend?") && url.includes(encodeURIComponent("欧美"))) {
          return new Promise((res) => {
            vTimer(() => {
              res({ status: 200, data: { items: [{ title: "迟到预热片", original_title: "LateWarm", year: CUR_YEAR, rating: { value: 9.4, count: 5000 } }] } });
            }, 2400);
          });
        }
        if (url.includes("subject_suggest")) return { status: 200, data: [] };
        if (url.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
        return { status: 200, data: { items: [], subject_collection_items: [], subjects: [] } };
      }
    });
    const lwP1 = lateWarmVBox.ctx.overseasMovieLatest({ page: 1 });
    await lateWarmVBox.runUntilIdle(2300);
    const lwFirstRes = await lwP1;
    assert.equal(lwFirstRes[0].rating, 7.4, "initial run after 2.2s soft-wait falls back to TMDB 7.4");
    assert.equal(lateWarmVBox.evalInSandbox("CATEGORY_CACHE.size"), 1, "initial fallback result is temporarily cached");
    await lateWarmVBox.runUntilIdle(500); // Advances past t=2400ms where late warmup settles (<2800ms DOUBAN_GATE cap)
    assert.equal(lateWarmVBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "late warmup settlement must invalidate stale TMDB-cached entry");
    const lwP2 = lateWarmVBox.ctx.overseasMovieLatest({ page: 1 });
    await lateWarmVBox.runUntilIdle(5000);
    const lwSecondRes = await lwP2;
    assert.equal(lwSecondRes[0].rating, 9.4, "subsequent call after late warmup must surface Douban 9.4");
  }

  // 13F. Medium #6: overseas TV latest_update pre-slice isCN & backfill to 20, unknown-country detail null skipped, weeklyOnAir cropped failed detail skips cache
  {
    const all28Jp = Array.from({ length: 28 }, (_, i) => ({
      id: 36000 + i, name: `日剧_${i}`, original_name: `JPShow_${i}`,
      first_air_date: DAYS_10_AGO, popularity: 300 - i * 3, vote_count: 60, vote_average: 8.0,
      origin_country: ["JP"], poster_path: `/jp${i}.jpg`
    }));
    const ovTvPreBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/tv") {
          return { results: p.sort_by === "popularity.desc" ? all28Jp.slice(0, 20) : all28Jp.slice(8, 28) };
        }
        if (/^tv\/360\d+$/.test(apiPath)) {
          const id = Number(apiPath.split("/")[1]);
          const isCoProd = id >= 36000 && id < 36005;
          return {
            id, origin_country: isCoProd ? ["JP", "CN"] : ["JP"], first_air_date: DAYS_10_AGO, status: "Returning Series",
            last_episode_to_air: { season_number: 1, episode_number: 4, air_date: isCoProd ? TODAY : YEST },
            seasons: [{ season_number: 1, episode_count: 10, air_date: DAYS_10_AGO }]
          };
        }
        return {};
      }
    });
    const jpLatest20 = await ovTvPreBox.ctx.jpKrDramaLatest({ region: "jp", sort_mode: "latest_update" });
    assert.equal(jpLatest20.length, 20, "jpKrDramaLatest(latest_update) must filter CN co-prods before slicing and backfill to 20");
    assert.ok(!jpLatest20.some((x) => x.id < 36005), "excluded JP+CN co-prods must not appear");

    // Unknown origin_country ([]) with failed TV detail must NOT leak into overseasDramaLatest
    const unkBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath) {
        if (apiPath === "discover/tv") {
          return {
            results: [
              { id: 36101, name: "无国别剧", original_name: "NoOrig", first_air_date: YEST, popularity: 200, vote_count: 50, vote_average: 8.0, origin_country: [], poster_path: "/no.jpg" },
              { id: 36102, name: "美剧好片", original_name: "USGood", first_air_date: YEST, popularity: 150, vote_count: 50, vote_average: 8.1, origin_country: ["US"], poster_path: "/us.jpg" }
            ]
          };
        }
        if (apiPath === "tv/36101") return null;
        if (apiPath === "tv/36102") return { id: 36102, origin_country: ["US"], first_air_date: YEST, status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST }, seasons: [{ season_number: 1, episode_count: 8 }] };
        return {};
      }
    });
    const unkRes = await unkBox.ctx.overseasDramaLatest({});
    assert.deepEqual(Array.from(unkRes, (x) => x.id), [36102], "unknown-country TV with failed detail must not enter overseasDramaLatest");

    // weeklyOnAir extended candidate failure (tv/36225 fails & gets cropped out of top 20) must STILL prevent caching
    const wk28 = Array.from({ length: 28 }, (_, i) => ({
      id: 36200 + i, name: `周剧${i}`, original_name: `W_${i}`, first_air_date: bjDateShift(-2),
      popularity: 300 - i * 3, vote_count: 40, vote_average: 7.8, origin_country: ["US"], poster_path: `/w${i}.jpg`
    }));
    const wkCropFailBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/tv") {
          return { results: p["air_date.gte"] === bjDateShift(-3) ? wk28.slice(18, 28) : wk28.slice(0, 20) };
        }
        if (apiPath === "tv/36225") return null; // Fails detail!
        if (/^tv\/362\d+$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), origin_country: ["US"], first_air_date: bjDateShift(-2), status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 3, air_date: TODAY }, seasons: [{ season_number: 1, episode_count: 10 }] };
        }
        if (/^tv\/362\d+\/season\//.test(apiPath)) return { episodes: [{ episode_number: 3, air_date: TODAY }] };
        return {};
      }
    });
    const wkCropRes = await wkCropFailBox.ctx.weeklyOnAir({ page: 1 });
    assert.equal(wkCropRes.length, 20);
    assert.equal(wkCropFailBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "cropped extended detail failure in weeklyOnAir must still skip CATEGORY_CACHE");
  }

  // 13G. Medium #7: Cross-midnight TV_DETAIL_CACHE refresh, weeklyOnAir p1->p2 dedup across midnight, recentTopRated day-365->366 cutoff
  {
    const preMid = Date.UTC(2026, 11, 5, 15, 59, 59); // 2026-12-05 23:59:59 BJT
    const postMid = Date.UTC(2026, 11, 5, 16, 0, 1); // 2026-12-06 00:00:01 BJT
    const day365Pre = "2025-12-05"; // 365 days old on 2026-12-05, becomes 366 days old on 2026-12-06
    const dayRecent = "2026-12-01";
    const midBox = createVirtualClockSandbox(IOS_JS, {
      startMs: preMid,
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/tv") {
          return { results: [{ id: 37001, name: "跨午夜追更剧", original_name: "MidTv", first_air_date: dayRecent, popularity: 200, vote_count: 80, vote_average: 8.5, origin_country: ["US"], poster_path: "/mt.jpg" }] };
        }
        if (apiPath === "discover/movie") {
          if (p.with_origin_country === "CN") return { results: [] };
          return {
            results: [
              { id: 37101, title: "365天边界片", original_title: "Edge365", release_date: day365Pre, popularity: 300, vote_count: 500, vote_average: 9.2, genre_ids: [18], poster_path: "/e365.jpg", backdrop_path: "/eb365.jpg" },
              { id: 37102, title: "近日高分片", original_title: "FreshTop", release_date: dayRecent, popularity: 200, vote_count: 400, vote_average: 8.4, genre_ids: [18], poster_path: "/ft.jpg", backdrop_path: "/fb.jpg" }
            ]
          };
        }
        if (apiPath === "tv/37001") {
          return {
            id: 37001, origin_country: ["US"], first_air_date: "2026-12-04", status: "Returning Series",
            last_episode_to_air: { season_number: 1, episode_number: 1, air_date: "2026-12-05" },
            next_episode_to_air: { season_number: 1, episode_number: 2, air_date: "2026-12-06" },
            seasons: [{ season_number: 1, episode_count: 10, air_date: "2026-12-04" }]
          };
        }
        if (apiPath === "tv/37001/season/1") {
          return { episodes: [{ episode_number: 1, air_date: "2026-12-05" }, { episode_number: 2, air_date: "2026-12-06" }] };
        }
        if (apiPath === "movie/37101") return { id: 37101, origin_country: ["US"], release_date: day365Pre };
        if (apiPath === "movie/37102") return { id: 37102, origin_country: ["US"], release_date: dayRecent };
        return {};
      }
    });
    const wkP1 = midBox.ctx.weeklyOnAir({ page: 1 });
    const trPre = midBox.ctx.recentTopRated({ media_type: "movie", page: 1 });
    await midBox.runUntilIdle(10000);
    const wkPreRes = await wkP1;
    const trPreRes = await trPre;
    assert.ok(wkPreRes[0].durationText === "更至1集", `pre-midnight TV must show 更至1集, got ${wkPreRes[0].durationText}`);
    assert.ok(trPreRes.some((x) => x.id === 37101), "pre-midnight recentTopRated must include exact 365d movie");

    // Advance clock past BJT midnight -> 2026-12-06 00:00:01
    midBox.setNow(postMid);
    const wkP2 = midBox.ctx.weeklyOnAir({ page: 2 });
    const trPost = midBox.ctx.recentTopRated({ media_type: "movie", page: 1 });
    const detPostP = midBox.ctx.fetchTvDetailInfo(37001);
    await midBox.runUntilIdle(10000);
    const wkP2Res = await wkP2;
    const trPostRes = await trPost;
    const detPost = await detPostP;
    assert.equal(detPost && detPost.episode, 2, "TV_DETAIL_CACHE must refresh across BJT midnight to include episode 2");
    assert.equal(wkP2Res.length, 0, "weeklyOnAir page 2 right after midnight must still deduplicate item seen on page 1");
    assert.ok(!trPostRes.some((x) => x.id === 37101) && trPostRes.some((x) => x.id === 37102), "recentTopRated & homeBanner cache must flip across midnight and drop day-366 movie 37101");
  }

  // 13H. Medium #8: overseasMovie CN auxiliary wider-query 503 failure prevents bad cache and recovers on retry
  {
    let auxFailOnce = true;
    const auxFailBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/movie") {
          const isWider = !!(p["primary_release_date.gte"] && p["primary_release_date.gte"] < DAYS_120_AGO);
          if (p.with_origin_country === "CN" && isWider) {
            if (auxFailOnce) {
              auxFailOnce = false;
              throw new Error("CN wider 503");
            }
            return { results: [{ id: 38001, title: "补宽国片", release_date: DAYS_120_AGO, popularity: 90, vote_count: 30, vote_average: 7.5, poster_path: "/cn38001.jpg" }] };
          }
          if (p.with_origin_country === "CN") return { results: [] };
          if (isWider) {
            return {
              results: [
                { id: 38001, title: "补宽国片", release_date: DAYS_120_AGO, popularity: 90, vote_count: 30, vote_average: 7.5, poster_path: "/cn38001.jpg" },
                { id: 38002, title: "补宽美片", release_date: DAYS_120_AGO, popularity: 80, vote_count: 30, vote_average: 7.8, poster_path: "/us38002.jpg" }
              ]
            };
          }
          return { results: [{ id: 38003, title: "主窗美片", release_date: DAYS_10_AGO, popularity: 100, vote_count: 30, vote_average: 7.7, poster_path: "/us38003.jpg" }] };
        }
        if (apiPath === "movie/38001") return { id: 38001, origin_country: ["CN"], release_date: DAYS_120_AGO };
        if (apiPath === "movie/38002") return { id: 38002, origin_country: ["US"], release_date: DAYS_120_AGO };
        if (apiPath === "movie/38003") return { id: 38003, origin_country: ["US"], release_date: DAYS_10_AGO };
        return {};
      }
    });
    await auxFailBox.ctx.overseasMovieLatest({});
    assert.equal(auxFailBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "CN wider auxiliary 503 failure must skip CATEGORY_CACHE");
    const retried = await auxFailBox.ctx.overseasMovieLatest({});
    assert.ok(retried.some((x) => x.id === 38002) && !retried.some((x) => x.id === 38001), "retry must recover CN wider exclusion");
  }

  // 13I. Medium #9: Storage v2 cross-VM late write repair, serialized late-repair ordering, same-ms >1000 monotonicity, eviction resurrection prevention
  {
    // 1) Cross-VM late write + late repair write ordering within same VM + same-ms >1000 w sequence
    const sharedStore13I = new Map();
    let releaseVm1Slow = null;
    const sharedApi = (vmTag) => ({
      get: (k) => (sharedStore13I.has(k) ? sharedStore13I.get(k) : null),
      set: (k, v) => {
        if (vmTag === "vm1" && k === "jcc_cinema_db_v2:m:tmdb:39001" && String(v).includes('"s":8.1')) {
          return new Promise((res) => {
            releaseVm1Slow = () => { sharedStore13I.set(k, v); res(); };
          });
        }
        sharedStore13I.set(k, v);
        return Promise.resolve();
      },
      remove: (k) => { sharedStore13I.delete(k); }
    });
    const vm1 = createCatalogSandbox(IOS_JS, { storage: sharedApi("vm1") });
    const vm2 = createCatalogSandbox(IOS_JS, { storage: sharedApi("vm2") });
    vm1.ctx.savePersistedScore("m:tmdb:39001", 8.1, CUR_YEAR);
    await delay(460); // Times out on vm1
    vm2.ctx.savePersistedScore("m:tmdb:39001", 9.2, CUR_YEAR);
    await vm2.ctx.flushPersistedScores(1000);
    releaseVm1Slow(); // VM 1 clobbers storage item key with 8.1 after VM 2 wrote 9.2 + index snapshot!
    await delay(30);
    const vm3 = createCatalogSandbox(IOS_JS, { storage: sharedApi("vm3") });
    const vm3Read = await vm3.ctx.readPersistedScore("m:tmdb:39001");
    assert.equal(vm3Read && vm3Read.s, 9.2, "VM 3 must recover newer 9.2 via index snapshot after cross-VM late write clobber");

    // 2) Same-ms >1005 writes monotonicity & evicted stale write must NOT resurrect
    const monoStore = new Map();
    let releaseStaleEvictWrite = null;
    let releaseSlowRemove = null;
    const evictBox = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
      storage: {
        get: (k) => (monoStore.has(k) ? monoStore.get(k) : null),
        set(k, v) {
          if (k === "jcc_cinema_db_v2:m:tmdb:39101" && String(v).includes('"s":6.5')) {
            return new Promise((res) => {
              releaseStaleEvictWrite = () => { monoStore.set(k, v); res(); };
            });
          }
          monoStore.set(k, v);
          return Promise.resolve();
        },
        remove(k) {
          if (k === "jcc_cinema_db_v2:m:tmdb:39102") {
            return new Promise((res) => {
              releaseSlowRemove = () => { monoStore.delete(k); res(); };
            });
          }
          monoStore.delete(k);
          return Promise.resolve();
        }
      }
    });
    const wList = evictBox.evalInSandbox("(() => { const a=[]; for(let i=0;i<1005;i++) a.push(nextPersistWriteSeq()); return a; })()");
    assert.ok(wList[1000] > wList[999] && wList[1004] > wList[0], "nextPersistWriteSeq must stay strictly monotonic past 1000 writes in the same millisecond");

    const oldT = Date.UTC(2026, 11, 5, 11, 0, 0);
    evictBox.ctx.savePersistedScore("m:tmdb:39101", 6.5, CUR_YEAR, oldT);
    await evictBox.runUntilIdle(450); // Times out stale 6.5
    // Fill 305 newer entries so 39101 is evicted from PERSIST_SCORE_MAP and index
    for (let i = 0; i < 305; i++) {
      evictBox.ctx.savePersistedScore(`m:tmdb:${39200 + i}`, 8.0, CUR_YEAR, oldT + 1000 + i);
    }
    await evictBox.runUntilIdle(10000);
    assert.equal(monoStore.has("jcc_cinema_db_v2:m:tmdb:39101"), false);
    releaseStaleEvictWrite(); // Old write settles AFTER 39101 was evicted!
    await evictBox.runUntilIdle(2000);
    assert.equal(monoStore.has("jcc_cinema_db_v2:m:tmdb:39101"), false, "evicted timed-out stale write must NOT resurrect deleted key in storage");

    // Verify slow remove finishing after a brand-new write to same key restores the newer write
    evictBox.ctx.savePersistedScore("m:tmdb:39102", 7.1, CUR_YEAR, oldT - 500);
    await evictBox.runUntilIdle(2000);
    evictBox.ctx.savePersistedScore("m:tmdb:39599", 8.8, CUR_YEAR, oldT + 500000);
    await evictBox.runUntilIdle(450); // Triggers timed-out remove on oldest key 39102
    assert.ok(typeof releaseSlowRemove === "function", "expected slow remove handle on oldest key 39102");
    evictBox.ctx.savePersistedScore("m:tmdb:39102", 9.5, CUR_YEAR); // Brand-new write while remove is in flight
    await evictBox.runUntilIdle(1000);
    releaseSlowRemove(); // Slow remove wipes 9.5 from disk!
    await evictBox.runUntilIdle(2000);
    assert.equal(JSON.parse(monoStore.get("jcc_cinema_db_v2:m:tmdb:39102")).s, 9.5, "slow eviction remove completing after newer write must restore newer 9.5");

    // 3) Same-VM late repair write (8.1 times out -> 9.2 writes -> 8.1 triggers 9.2 repair which also times out -> 9.7 writes -> delayed 9.2 settles -> 9.7 restored)
    const repairStore = new Map();
    let relRepair81 = null;
    let relRepair92 = null;
    let seen92Write = 0;
    const repairBox = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
      storage: {
        get: (k) => (repairStore.has(k) ? repairStore.get(k) : null),
        set(k, v) {
          if (k === "jcc_cinema_db_v2:m:tmdb:39701" && String(v).includes('"s":8.1')) {
            return new Promise((res) => { relRepair81 = () => { repairStore.set(k, v); res(); }; });
          }
          if (k === "jcc_cinema_db_v2:m:tmdb:39701" && String(v).includes('"s":9.2')) {
            seen92Write++;
            if (seen92Write === 2) {
              return new Promise((res) => { relRepair92 = () => { repairStore.set(k, v); res(); }; });
            }
          }
          repairStore.set(k, v);
          return Promise.resolve();
        },
        remove: (k) => { repairStore.delete(k); }
      }
    });
    repairBox.ctx.savePersistedScore("m:tmdb:39701", 8.1, CUR_YEAR);
    await repairBox.runUntilIdle(450); // 8.1 times out
    repairBox.ctx.savePersistedScore("m:tmdb:39701", 9.2, CUR_YEAR);
    await repairBox.runUntilIdle(500); // 9.2 succeeds
    relRepair81(); // 8.1 settles -> queues 9.2 repair
    await repairBox.runUntilIdle(450); // second 9.2 repair times out!
    assert.ok(typeof relRepair92 === "function", "expected delayed 9.2 repair write handle");
    repairBox.ctx.savePersistedScore("m:tmdb:39701", 9.7, CUR_YEAR);
    await repairBox.runUntilIdle(500); // 9.7 succeeds
    relRepair92(); // Delayed 9.2 repair clobbers 9.7 on disk!
    await repairBox.runUntilIdle(1500); // Serialized flush must repair storage back to 9.7!
    assert.equal(JSON.parse(repairStore.get("jcc_cinema_db_v2:m:tmdb:39701")).s, 9.7, "same-VM serialized repair must restore 9.7 after delayed 9.2 repair clobber");

    // 4) Late timed-out index write ({A} settles after {A, B}) repairs index back to {A, B}
    const idxRaceStore = new Map();
    let relIdxOld = null;
    let interceptIdxA = false;
    const idxRaceBox = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
      storage: {
        get: (k) => (idxRaceStore.has(k) ? idxRaceStore.get(k) : null),
        set(k, v) {
          if (k === "jcc_cinema_db_v2_idx" && !interceptIdxA && String(v).includes("m:tmdb:39801") && !String(v).includes("m:tmdb:39802")) {
            interceptIdxA = true;
            return new Promise((res) => { relIdxOld = () => { idxRaceStore.set(k, v); res(); }; });
          }
          idxRaceStore.set(k, v);
          return Promise.resolve();
        },
        remove: (k) => { idxRaceStore.delete(k); }
      }
    });
    idxRaceBox.ctx.savePersistedScore("m:tmdb:39801", 8.0, CUR_YEAR);
    await idxRaceBox.runUntilIdle(450); // First index write {A} times out
    assert.ok(typeof relIdxOld === "function", "expected timed-out index {A} handle");
    idxRaceBox.ctx.savePersistedScore("m:tmdb:39802", 8.5, CUR_YEAR);
    await idxRaceBox.runUntilIdle(500); // Second index write {A, B} succeeds
    relIdxOld(); // Old index {A} clobbers {A, B}!
    await idxRaceBox.runUntilIdle(1500);
    const repairedIdx = JSON.parse(idxRaceStore.get("jcc_cinema_db_v2_idx"));
    assert.ok(repairedIdx.entries["m:tmdb:39801"] && repairedIdx.entries["m:tmdb:39802"], "late index clobber must trigger repair and retain both keys A and B");
  }

  // 13J. Low #10: tvOS classicMasterpieces cross-year card retains YYYY.MM.DD year
  {
    const tvosClassicYearBox = createCatalogSandbox(TVOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath) {
        if (apiPath === "discover/movie") {
          return { results: [{ id: 278, title: "肖申克的救赎", original_title: "The Shawshank Redemption", release_date: "1994-09-23", popularity: 120, vote_average: 8.7, vote_count: 25000, genre_ids: [18, 80], poster_path: "/shaw.jpg", backdrop_path: "/shawb.jpg" }] };
        }
        if (apiPath === "movie/278") return { id: 278, release_date: "1994-09-23", imdb_id: "tt0111161", origin_country: ["US"] };
        return { results: [] };
      }
    });
    const tvCl = await tvosClassicYearBox.ctx.classicMasterpieces({ media_type: "movie", page: 1 });
    assert.ok(tvCl[0] && tvCl[0].genreTitle.includes("1994.09.23上映"), `tvOS cross-year classic must include full YYYY.MM.DD year, got ${tvCl[0] && tvCl[0].genreTitle}`);
  }

  // 13K. Low #11: card-template.html compact height (120px) hides meta on unrated released/past movies and keeps it only on genuine future upcoming releases
  {
    const tTodayUnrated = runHtmlTemplateCheck("template-3.html", {
      id: 39901, type: "tmdb", mediaType: "movie", title: "今日无分新片",
      releaseDate: TODAY, posterPath: "/p1.jpg", genreTitle: "今日上映 · 剧情"
    });
    tTodayUnrated.triggerLayout({ width: 160, height: 120 });
    assert.equal(tTodayUnrated.elements.meta.style.display, "none", "unrated today movie at height 120 must NOT be misclassified as isUpcoming");

    const tPastUnrated = runHtmlTemplateCheck("template-3.html", {
      id: 39902, type: "tmdb", mediaType: "movie", title: "过去无分老片",
      releaseDate: bjDateShift(-7), posterPath: "/p2.jpg", genreTitle: `${bjDateShift(-7).slice(5).replace("-", ".")}上映 · 剧情`
    });
    tPastUnrated.triggerLayout({ width: 160, height: 120 });
    assert.equal(tPastUnrated.elements.meta.style.display, "none", "unrated past movie at height 120 must NOT be misclassified as isUpcoming");

    const tFutureUpcoming = runHtmlTemplateCheck("template-3.html", {
      id: 39903, type: "tmdb", mediaType: "movie", title: "未来定档电影",
      releaseDate: bjDateShift(10), posterPath: "/p3.jpg", genreTitle: `${bjDateShift(10).slice(5).replace("-", ".")}上映 · 科幻`
    });
    tFutureUpcoming.triggerLayout({ width: 160, height: 120 });
    assert.equal(tFutureUpcoming.elements.meta.style.display, "block", "future dated movie at height 120 must keep isUpcoming meta visible");
  }

  // 13L. GPT-6.2 Sol Round-2 exact repro regressions (canceled future TV, returning-TV backfill when >=16, classic retry same page, movie Part N isolation, overseas empty fallback & weeklyOnAir 40-cand backfill, 3-VM Storage v2 index+item clobber recovery, past开播 card)
  {
    const day4Ahead = bjDateShift(4);
    const day8Ahead = bjDateShift(8);
    // 1) upcomingReleases: Canceled show with future first_air_date dropped + returning TV backfilled even when 10 movies + 8 brandNew filled 18 slots while 6 initial returning failed
    const upRound2Box = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/movie") {
          return {
            results: Array.from({ length: 10 }, (_, i) => ({
              id: 41000 + i, title: `片${i}`, release_date: day8Ahead, popularity: 150 - i, poster_path: `/m${i}.jpg`
            }))
          };
        }
        if (apiPath === "discover/tv") {
          if (p["first_air_date.gte"]) {
            return {
              results: Array.from({ length: 8 }, (_, i) => ({
                id: 41100 + i, name: i === 0 ? "被砍未来剧" : `首播剧${i}`, first_air_date: day8Ahead, popularity: 160 - i, poster_path: `/bn${i}.jpg`
              }))
            };
          }
          // Returning track: first 6 invalid mid-season S5E5 (pop 300..295), 7th is valid imminent returning S2E1 (tomorrow, pop 290)
          return {
            results: Array.from({ length: 6 }, (_, i) => ({
              id: 41200 + i, name: `伪回归老剧${i}`, first_air_date: "2020-01-01", popularity: 300 - i, poster_path: `/badret${i}.jpg`
            })).concat([
              { id: 41299, name: "第7条真回归S2E1", first_air_date: "2024-01-01", popularity: 290, poster_path: "/true_ret.jpg" }
            ])
          };
        }
        if (apiPath.startsWith("movie/")) return { id: Number(apiPath.split("/")[1]), release_date: day8Ahead };
        if (apiPath === "tv/41100") {
          return { id: 41100, status: "Canceled", first_air_date: day4Ahead, seasons: [{ season_number: 1, episode_count: 10, air_date: day4Ahead }] };
        }
        if (/^tv\/4110[1-7]$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), status: "Planned", first_air_date: day8Ahead, next_episode_to_air: { season_number: 1, episode_number: 1, air_date: day8Ahead }, seasons: [{ season_number: 1, episode_count: 8, air_date: day8Ahead }] };
        }
        if (/^tv\/4120\d+$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), status: "Returning Series", first_air_date: "2020-01-01", last_episode_to_air: { season_number: 5, episode_number: 4, air_date: YEST }, next_episode_to_air: { season_number: 5, episode_number: 5, air_date: day4Ahead }, seasons: [{ season_number: 5, episode_count: 20, air_date: "2026-10-01" }] };
        }
        if (apiPath === "tv/41299") {
          return { id: 41299, status: "Returning Series", first_air_date: "2024-01-01", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: TOMORROW }, seasons: [{ season_number: 2, episode_count: 10, air_date: TOMORROW }] };
        }
        return {};
      }
    });
    const upR2 = await upRound2Box.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
    assert.ok(!upR2.some((x) => x.id === "tv.41100"), "Canceled show 41100 with future first_air_date must be rejected");
    assert.ok(upR2.some((x) => x.id === "tv.41299"), "7th returning S2E1 behind 6 invalid returning candidates must still be backfilled even when 10m+7tv>=16");

    // 1b) Low-popularity returning S2E1 behind 10 movies + 7 brand-new TVs (rank #18) must still survive final top-16 slice
    const day20Ahead = bjDateShift(20);
    const upR2LowPopBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/movie") {
          return {
            results: Array.from({ length: 10 }, (_, i) => ({
              id: 41300 + i, title: `高热电影${i}`, release_date: day4Ahead, popularity: 300 - i, poster_path: `/lm${i}.jpg`
            }))
          };
        }
        if (apiPath === "discover/tv") {
          if (p["first_air_date.gte"]) {
            return {
              results: Array.from({ length: 8 }, (_, i) => ({
                id: 41400 + i, name: i === 0 ? "被砍未来剧2" : `高热首播${i}`, first_air_date: day4Ahead, popularity: 310 - i, poster_path: `/lbn${i}.jpg`
              }))
            };
          }
          return {
            results: Array.from({ length: 6 }, (_, i) => ({
              id: 41500 + i, name: `伪回归${i}`, first_air_date: "2020-01-01", popularity: 400 - i, poster_path: `/lbr${i}.jpg`
            })).concat([
              { id: 41599, name: "低人气真回归S2E1", first_air_date: "2024-01-01", popularity: 5, poster_path: "/low_ret.jpg" }
            ])
          };
        }
        if (apiPath.startsWith("movie/")) return { id: Number(apiPath.split("/")[1]), release_date: day4Ahead };
        if (apiPath === "tv/41400") {
          return { id: 41400, status: "Canceled", first_air_date: day4Ahead, seasons: [{ season_number: 1, episode_count: 10, air_date: day4Ahead }] };
        }
        if (/^tv\/4140[1-7]$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), status: "Planned", first_air_date: day4Ahead, next_episode_to_air: { season_number: 1, episode_number: 1, air_date: day4Ahead }, seasons: [{ season_number: 1, episode_count: 8, air_date: day4Ahead }] };
        }
        if (/^tv\/4150\d+$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), status: "Returning Series", first_air_date: "2020-01-01", last_episode_to_air: { season_number: 5, episode_number: 4, air_date: YEST }, next_episode_to_air: { season_number: 5, episode_number: 5, air_date: day4Ahead }, seasons: [{ season_number: 5, episode_count: 20, air_date: "2026-10-01" }] };
        }
        if (apiPath === "tv/41599") {
          return { id: 41599, status: "Returning Series", first_air_date: "2024-01-01", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: day20Ahead }, seasons: [{ season_number: 2, episode_count: 10, air_date: day20Ahead }] };
        }
        return {};
      }
    });
    const upR2LowPopP1 = await upR2LowPopBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45", page: 1 });
    const upR2LowPopP2 = await upR2LowPopBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45", page: 2 });
    const upR2LowPopAll = [...upR2LowPopP1, ...upR2LowPopP2];
    assert.equal(upR2LowPopP1.length, 16, "upcomingReleases page 1 must return 16 items");
    assert.equal(upR2LowPopP2.length, 2, "upcomingReleases page 2 must return remaining 2 items (18 total)");
    assert.equal(new Set(upR2LowPopAll.map((x) => x.id)).size, 18, "1b must have zero duplicate IDs across page 1+2");
    assert.ok(!upR2LowPopP1.some((x) => x.id === "tv.41599"), "day20Ahead tv.41599 must NOT be forced into page 1 ahead of earlier day4Ahead items");
    assert.equal(upR2LowPopAll[upR2LowPopAll.length - 1].id, "tv.41599", "low-popularity qualified returning S2E1 on day20Ahead must still be discovered by pool budget & backfill at end of page 2");
    for (let i = 1; i < upR2LowPopAll.length; i++) {
      assert.ok(upR2LowPopAll[i - 1].releaseDate <= upR2LowPopAll[i].releaseDate, `1b must stay in ascending releaseDate order (${upR2LowPopAll[i - 1].releaseDate} <= ${upR2LowPopAll[i].releaseDate})`);
    }

    // 1c) Mixed mode with 11 movies + 5 brandNew TVs (day4Ahead) + 1 low-pop returning S2E1 (day20Ahead) discovers all 6 TVs across page 1+2 in strict date order
    const upMixed6TvBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/movie") {
          return {
            results: Array.from({ length: 11 }, (_, i) => ({
              id: 41600 + i, title: `混排电影${i}`, release_date: day4Ahead, popularity: 500 - i, poster_path: `/mm${i}.jpg`
            }))
          };
        }
        if (apiPath === "discover/tv") {
          if (p["first_air_date.gte"]) {
            return {
              results: Array.from({ length: 5 }, (_, i) => ({
                id: 41700 + i, name: `混排首播${i}`, first_air_date: day4Ahead, popularity: 450 - i, poster_path: `/mbn${i}.jpg`
              }))
            };
          }
          return {
            results: [{ id: 41799, name: "混排低热回归S2E1", first_air_date: "2024-01-01", popularity: 5, poster_path: "/mret.jpg" }]
          };
        }
        if (apiPath.startsWith("movie/")) return { id: Number(apiPath.split("/")[1]), release_date: day4Ahead };
        if (/^tv\/4170\d+$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), status: "Planned", first_air_date: day4Ahead, next_episode_to_air: { season_number: 1, episode_number: 1, air_date: day4Ahead }, seasons: [{ season_number: 1, episode_count: 8, air_date: day4Ahead }] };
        }
        if (apiPath === "tv/41799") {
          return { id: 41799, status: "Returning Series", first_air_date: "2024-01-01", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: day20Ahead }, seasons: [{ season_number: 2, episode_count: 10, air_date: day20Ahead }] };
        }
        return {};
      }
    });
    const upMixed6TvP1 = await upMixed6TvBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45", page: 1 });
    const upMixed6TvP2 = await upMixed6TvBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45", page: 2 });
    const upMixed6TvAll = [...upMixed6TvP1, ...upMixed6TvP2];
    assert.equal(upMixed6TvP1.length, 16, "mixed 6-TV upcomingReleases page 1 must return 16 items");
    assert.equal(upMixed6TvP2.length, 1, "mixed 6-TV upcomingReleases page 2 must return 17th item");
    assert.equal(new Set(upMixed6TvAll.map((x) => x.id)).size, 17, "1c must have zero duplicate IDs across page 1+2");
    assert.equal(upMixed6TvAll.filter((x) => x.mediaType === "tv").length, 6, "mixed mode must keep all 6 TVs (5 brandNew + 1 returning) across page 1+2");
    assert.equal(upMixed6TvAll[upMixed6TvAll.length - 1].id, "tv.41799", "low-popularity returning S2E1 on day20Ahead must appear on page 2 after day4Ahead items");
    for (let i = 1; i < upMixed6TvAll.length; i++) {
      assert.ok(upMixed6TvAll[i - 1].releaseDate <= upMixed6TvAll[i].releaseDate, `1c must stay in ascending releaseDate order (${upMixed6TvAll[i - 1].releaseDate} <= ${upMixed6TvAll[i].releaseDate})`);
    }

    // 2) classicMasterpieces retry after detail failure keeps the same logical page -> upstream page mapping (does not advance P2 -> P3)
    let failP2Once = true;
    const classicPagesSeen = [];
    const classicRetryBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/movie") {
          const pg = Number(p.page);
          classicPagesSeen.push(pg);
          return {
            results: Array.from({ length: 16 }, (_, i) => ({
              id: 42000 + pg * 100 + i, title: `RetryM_${pg}_${i}`, release_date: "2018-01-01", popularity: 200 - i, vote_average: 8.5, vote_count: 1000, poster_path: "/cm.jpg"
            }))
          };
        }
        if (apiPath === "movie/42200" && failP2Once) {
          failP2Once = false;
          return null;
        }
        return { id: Number(apiPath.split("/")[1]), release_date: "2018-01-01", imdb_id: "" };
      }
    });
    await classicRetryBox.ctx.classicMasterpieces({ page: 2, media_type: "movie", daily_rotate: "off" });
    await classicRetryBox.ctx.classicMasterpieces({ page: 2, media_type: "movie", daily_rotate: "off" });
    assert.deepEqual(classicPagesSeen, [2, 2], "retrying failed classicMasterpieces page 2 must re-fetch upstream TMDB page 2 instead of advancing to 3");

    // 3) Movie origTitle Part N and TV Season+Part must NOT match different Part N in Douban pool
    const partBox = createCatalogSandbox(IOS_JS);
    partBox.ctx.upsertDoubanPool("神探续集", "Detective: Part 2", "movie", { score: 9.4, year: CUR_YEAR });
    assert.equal(partBox.ctx.lookupDoubanPool("神探续集", "Detective: Part 3", CUR_YEAR, CUR_YEAR, "movie"), null, "Detective: Part 3 must NOT inherit 9.4 from Detective: Part 2");
    partBox.ctx.upsertDoubanPool("侦探 第二季 Part 1", "Detective Season 2 Part 1", "tv", { score: 9.4, year: CUR_YEAR });
    assert.equal(partBox.ctx.lookupDoubanPool("侦探", "Detective Season 2 Part 2", CUR_YEAR, CUR_YEAR, "tv", 2), null, "Detective Season 2 Part 2 must NOT inherit 9.4 from Detective Season 2 Part 1 via origTitle");
    assert.equal(partBox.ctx.lookupDoubanPool("Detective Season 2 Part 2", "Detective Season 2 Part 2", CUR_YEAR, CUR_YEAR, "tv", 2), null, "Detective Season 2 Part 2 must NOT inherit 9.4 via title");
    const tvPart1Hit = partBox.ctx.lookupDoubanPool("侦探", "Detective Season 2 Part 1", CUR_YEAR, CUR_YEAR, "tv", 2);
    assert.equal(tvPart1Hit && tvPart1Hit.score, 9.4, "Detective Season 2 Part 1 must still match itself cleanly");

    // 3b) Online Douban precision (subject_suggest sub_title + rexxar/search + IMDb direct) must isolate TV Season+Part & Movie Part N
    const onlinePartBox = createCatalogSandbox(IOS_JS, {
      onHttpGet: async (url) => {
        if (url.includes("j/subject_suggest?q=")) {
          if (url.includes("881002") || decodeURIComponent(url).includes("神探续集") || decodeURIComponent(url).includes("Detective")) {
            if (decodeURIComponent(url).includes("侦探") || decodeURIComponent(url).includes("Season")) {
              return { status: 200, data: [{ id: "881001", title: "侦探 第二季", sub_title: "Detective Season 2 Part 1", year: CUR_YEAR }] };
            }
            return { status: 200, data: [{ id: "881002", title: "神探续集", sub_title: "Detective: Part 2", year: CUR_YEAR }] };
          }
          return { status: 200, data: [] };
        }
        if (url.includes("rexxar/api/v2/search/weixin")) {
          const q = decodeURIComponent(url);
          if (q.includes("神探续集") || q.includes("Detective")) {
            return {
              status: 200,
              data: {
                subjects: {
                  items: [{ target: { id: "881002", type: "movie", title: "Detective: Part 2", year: CUR_YEAR, rating: { value: 9.4, count: 5000 } } }]
                }
              }
            };
          }
          return { status: 200, data: { subjects: { items: [] } } };
        }
        if (url.includes("subject_abstract?subject_id=881001") || url.includes("subject_abstract?subject_id=881002")) {
          return { status: 200, data: { subject: { title: url.includes("881001") ? "侦探 第二季" : "神探续集", rate: "9.4" } } };
        }
        return { status: 200, data: {} };
      },
      onHttpPost: emptyImdbPost
    });
    const tvSubPart2 = await onlinePartBox.ctx.fetchDoubanPrecision({
      title: "侦探",
      origTitle: "Detective Season 2 Part 2",
      tmdbId: 88101,
      firstYear: CUR_YEAR,
      latestYear: CUR_YEAR,
      mediaType: "tv",
      seasonNum: 2
    });
    assert.equal(tvSubPart2, null, "TV Season 2 Part 2 must NOT inherit 9.4 when subject_suggest sub_title says Part 1");
    const mvPart3 = await onlinePartBox.ctx.fetchDoubanPrecision({
      title: "神探续集",
      origTitle: "Detective: Part 3",
      tmdbId: 88102,
      firstYear: CUR_YEAR,
      latestYear: CUR_YEAR,
      mediaType: "movie"
    });
    assert.equal(mvPart3, null, "Movie Part 3 must NOT inherit 9.4 from Part 2 across rexxar/search or subject_suggest");

    // 3c) IMDb POST original_title ("Detective: Part 2") AND Channel 3 subject_abstract skipping rexxar original_title must both isolate Movie Part 3
    const onlineOrigPartBox = createCatalogSandbox(IOS_JS, {
      onHttpGet: async (url) => {
        if (url.includes("j/subject_suggest?q=")) {
          if (!url.includes("tt8810003") && (decodeURIComponent(url).includes("神探续集") || decodeURIComponent(url).includes("Detective"))) {
            return { status: 200, data: [{ id: "881004", title: "神探续集", sub_title: "", year: CUR_YEAR }] };
          }
          return { status: 200, data: [] };
        }
        if (url.includes("rexxar/api/v2/search/weixin")) {
          return { status: 200, data: { subjects: { items: [] } } };
        }
        if (url.includes("subject_abstract?subject_id=881004")) {
          return { status: 200, data: { subject: { title: "神探续集", rate: "9.4" } } };
        }
        if (url.includes("rexxar/api/v2/movie/881004")) {
          return { status: 200, data: { id: "881004", title: "神探续集", original_title: "Detective: Part 2", rating: { value: 9.4, count: 5000 } } };
        }
        return { status: 200, data: {} };
      },
      onHttpPost: async (url) => {
        if (url.includes("imdb/tt8810003")) {
          return { status: 200, data: { id: "https://api.douban.com/v2/movie/881003", title: "神探续集", original_title: "Detective: Part 2", rating: { average: "9.4", numRaters: 5000 } } };
        }
        return { status: 404, data: { code: 5000 } };
      }
    });
    const mvImdbOrigPart3 = await onlineOrigPartBox.ctx.fetchDoubanPrecision({
      title: "神探续集",
      origTitle: "Detective: Part 3",
      tmdbId: 88103,
      imdbId: "tt8810003",
      firstYear: CUR_YEAR,
      latestYear: CUR_YEAR,
      mediaType: "movie"
    });
    assert.equal(mvImdbOrigPart3, null, "Movie Part 3 must reject IMDb POST when only original_title says Part 2");
    const mvAbsRexxarOrigPart3 = await onlineOrigPartBox.ctx.fetchDoubanPrecision({
      title: "神探续集",
      origTitle: "Detective: Part 3",
      tmdbId: 88104,
      firstYear: CUR_YEAR,
      latestYear: CUR_YEAR,
      mediaType: "movie"
    });
    assert.equal(mvAbsRexxarOrigPart3, null, "Movie Part 3 must inspect rexxar original_title even when subject_abstract already returned rate");

    // 4) overseasDramaLatest(latest_update) empty fallback must NOT re-add US+CN co-prod or unknown-country failed detail; weeklyOnAir 40 cands where first 28 fail 7d still backfills
    const emptyOvBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath) {
        if (apiPath === "discover/tv") {
          return {
            results: [
              { id: 43001, name: "合拍剧", original_name: "CoProd", first_air_date: YEST, popularity: 200, vote_count: 30, vote_average: 8.0, origin_country: ["US"], poster_path: "/cp.jpg" },
              { id: 43002, name: "未知国别", original_name: "NoOrig", first_air_date: YEST, popularity: 190, vote_count: 30, vote_average: 8.0, origin_country: [], poster_path: "/no.jpg" }
            ]
          };
        }
        if (apiPath === "tv/43001") return { id: 43001, origin_country: ["US", "CN"], first_air_date: YEST, status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST }, seasons: [{ season_number: 1, episode_count: 8 }] };
        if (apiPath === "tv/43002") return null;
        return {};
      }
    });
    const emptyOvRes = Array.from(await emptyOvBox.ctx.overseasDramaLatest({ sort_mode: "latest_update" }));
    assert.deepEqual(emptyOvRes, [], "empty fallback must NOT re-inject US+CN co-prod or unknown-country failed-detail TV");

    const wk40Old = Array.from({ length: 28 }, (_, i) => ({
      id: 43100 + i, name: `停更老剧${i}`, first_air_date: "2024-01-01", popularity: 500 - i, vote_count: 50, vote_average: 7.5, origin_country: ["US"], poster_path: `/wo${i}.jpg`
    }));
    const wk40Valid = Array.from({ length: 12 }, (_, i) => ({
      id: 43200 + i, name: `本周新更${i}`, first_air_date: "2025-05-01", popularity: 100 - i, vote_count: 50, vote_average: 8.0, origin_country: ["US"], poster_path: `/wv${i}.jpg`
    }));
    const wk40Box = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: emptyDoubanGet,
      onHttpPost: emptyImdbPost,
      onTmdbGet(apiPath, p) {
        if (apiPath === "discover/tv") {
          return { results: p["air_date.gte"] === bjDateShift(-3) ? [] : wk40Old.concat(wk40Valid) };
        }
        if (/^tv\/431\d+$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), origin_country: ["US"], first_air_date: "2024-01-01", status: "Ended", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: bjDateShift(-30) }, seasons: [{ season_number: 1, episode_count: 10 }] };
        }
        if (/^tv\/432\d+$/.test(apiPath)) {
          return { id: Number(apiPath.split("/")[1]), origin_country: ["US"], first_air_date: "2025-05-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 4, air_date: TODAY }, seasons: [{ season_number: 2, episode_count: 10 }] };
        }
        if (/^tv\/432\d+\/season\//.test(apiPath)) return { episodes: [{ episode_number: 4, air_date: TODAY }] };
        return {};
      }
    });
    const wk40Res = await wk40Box.ctx.weeklyOnAir({ page: 1 });
    assert.equal(wk40Res.length, 12, "weeklyOnAir must backfill candidates 28..39 when first 28 fail strict 7-day window");

    // 5) 3-VM Storage v2 race: VM A late index clobbers index + VM C late primary clobbers primary with 7.0 after VM B wrote 9.5 -> VM D still reads 9.5!
    const triStore = new Map();
    let relAIdx = null;
    let relCItem = null;
    const mkTriApi = (tag) => ({
      get: (k) => (triStore.has(k) ? triStore.get(k) : null),
      set(k, v) {
        if (tag === "A" && k === "jcc_cinema_db_v2_idx") {
          return new Promise((res) => { relAIdx = () => { triStore.set(k, v); res(); }; });
        }
        if (tag === "C" && k === "jcc_cinema_db_v2:m:tmdb:44001" && String(v).includes('"s":7')) {
          return new Promise((res) => { relCItem = () => { triStore.set(k, v); res(); }; });
        }
        triStore.set(k, v);
        return Promise.resolve();
      },
      remove: (k) => { triStore.delete(k); }
    });
    const triA = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 0), storage: mkTriApi("A") });
    const triC = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 1), storage: mkTriApi("C") });
    triA.ctx.savePersistedScore("m:tmdb:44999", 8.0, CUR_YEAR);
    triC.ctx.savePersistedScore("m:tmdb:44001", 7.0, CUR_YEAR);
    await Promise.all([triA.runUntilIdle(450), triC.runUntilIdle(450)]);
    const triB = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 2), storage: mkTriApi("B") });
    triB.ctx.savePersistedScore("m:tmdb:44001", 9.5, CUR_YEAR);
    await triB.runUntilIdle(1000);
    relAIdx(); // A clobbers index removing 44001
    relCItem(); // C clobbers primary removing 9.5 -> 7.0
    const triD = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 5), storage: mkTriApi("D") });
    const recoveredDProm = triD.ctx.readPersistedScore("m:tmdb:44001");
    await triD.runUntilIdle(1000);
    const recoveredD = await recoveredDProm;
    assert.equal(recoveredD && recoveredD.s, 9.5, "3-VM index+item late clobber must still recover 9.5 via 2-stage shadow slot");

    // 5b) Timed-out shadow write (A.bak=7.5) + timed-out primary write (C.primary=7.0): A must NOT write stale idx while bak hangs, and both repair queues heal all slots to B=9.5
    const bakRaceDisk = new Map();
    const bakRaceHeld = new Map();
    const mkBakRaceApi = (tag) => ({
      get: (k) => (bakRaceDisk.has(k) ? bakRaceDisk.get(k) : null),
      set(k, v) {
        if (
          (tag === "A" && k === "jcc_cinema_db_v2_bak:m:tmdb:44002" && !bakRaceHeld.has("A_bak")) ||
          (tag === "C" && k === "jcc_cinema_db_v2:m:tmdb:44002" && !bakRaceHeld.has("C_pri"))
        ) {
          const hk = tag === "A" ? "A_bak" : "C_pri";
          return new Promise((res) => { bakRaceHeld.set(hk, () => { bakRaceDisk.set(k, v); res(); }); });
        }
        bakRaceDisk.set(k, v);
        return Promise.resolve();
      },
      remove: (k) => { bakRaceDisk.delete(k); }
    });
    const brA = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 0), storage: mkBakRaceApi("A") });
    const brC = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 1), storage: mkBakRaceApi("C") });
    brA.ctx.savePersistedScore("m:tmdb:44002", 7.5, CUR_YEAR);
    brC.ctx.savePersistedScore("m:tmdb:44002", 7.0, CUR_YEAR);
    await Promise.all([brA.runUntilIdle(600), brC.runUntilIdle(600)]);
    assert.ok(bakRaceHeld.has("A_bak") && bakRaceHeld.has("C_pri"), "expected held A shadow write and C primary write");
    assert.equal(bakRaceDisk.has("jcc_cinema_db_v2_idx"), false, "A must NOT issue stale index write while shadow write timed out");
    const brB = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 2), storage: mkBakRaceApi("B") });
    brB.ctx.savePersistedScore("m:tmdb:44002", 9.5, CUR_YEAR);
    await brB.runUntilIdle(1000);
    bakRaceHeld.get("A_bak")();
    bakRaceHeld.get("C_pri")();
    await Promise.all([brA.runUntilIdle(2500), brC.runUntilIdle(2500)]);
    const brD = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 6), storage: mkBakRaceApi("D") });
    const brDProm = brD.ctx.readPersistedScore("m:tmdb:44002");
    await brD.runUntilIdle(1000);
    const brDScore = await brDProm;
    assert.equal(brDScore && brDScore.s, 9.5, "3-VM timed-out shadow+primary clobber must preserve and heal 9.5");
    assert.equal(JSON.parse(bakRaceDisk.get("jcc_cinema_db_v2:m:tmdb:44002")).s, 9.5, "primary slot must self-heal to 9.5");
    assert.equal(JSON.parse(bakRaceDisk.get("jcc_cinema_db_v2_bak:m:tmdb:44002")).s, 9.5, "shadow slot must self-heal to 9.5");

    // 5c) Late timed-out read must bump PERSIST_LAST_W so next write emits strictly higher w
    const FUTURE_W = 9000000000000000;
    const lateReadStore = new Map();
    let relSlowRead = null;
    const lateReadBox = createVirtualClockSandbox(IOS_JS, {
      startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
      storage: {
        get(k) {
          if (k === "jcc_cinema_db_v2:m:tmdb:44003" && !relSlowRead) {
            return new Promise((res) => {
              relSlowRead = () => res(JSON.stringify({ s: 8.8, y: CUR_YEAR, t: Date.UTC(2026, 11, 5, 12, 0, 0), w: FUTURE_W }));
            });
          }
          return lateReadStore.has(k) ? lateReadStore.get(k) : null;
        },
        set: (k, v) => { lateReadStore.set(k, v); return Promise.resolve(); },
        remove: (k) => { lateReadStore.delete(k); }
      }
    });
    const slowReadProm = lateReadBox.ctx.readPersistedScore("m:tmdb:44003");
    await lateReadBox.runUntilIdle(600);
    assert.equal(await slowReadProm, null, "timed-out read returns null before slow promise resolves");
    relSlowRead();
    await lateReadBox.runUntilIdle(100);
    lateReadBox.ctx.savePersistedScore("m:tmdb:44003", 9.1, CUR_YEAR);
    await lateReadBox.runUntilIdle(1000);
    const writtenAfterLateRead = JSON.parse(lateReadStore.get("jcc_cinema_db_v2:m:tmdb:44003"));
    assert.equal(writtenAfterLateRead.s, 9.1);
    assert.equal(writtenAfterLateRead.w, FUTURE_W + 1, "subsequent write after late read must advance Lamport clock from 9e15 -> 9e15+1");

    // 5d) 4-slot defense against fast unrelated-key index clobber + late A.bak=7.5 + late C.primary=7.0 after B=9.5
    const disk5d = new Map();
    const rel5d = {};
    let holdAIdxK2 = false;
    const mk5dApi = (tag) => ({
      get: (k) => (disk5d.has(k) ? disk5d.get(k) : null),
      set(k, v) {
        if (tag === "A" && k === "jcc_cinema_db_v2_bak:m:tmdb:44004" && !rel5d.aBak) {
          return new Promise((res) => { rel5d.aBak = () => { disk5d.set(k, v); res(); }; });
        }
        if (tag === "A" && holdAIdxK2 && k === "jcc_cinema_db_v2_idx" && !rel5d.aIdx) {
          return new Promise((res) => { rel5d.aIdx = () => { disk5d.set(k, v); res(); }; });
        }
        if (tag === "C" && k === "jcc_cinema_db_v2:m:tmdb:44004" && !rel5d.cPri) {
          return new Promise((res) => { rel5d.cPri = () => { disk5d.set(k, v); res(); }; });
        }
        disk5d.set(k, v);
        return Promise.resolve();
      },
      remove: (k) => { disk5d.delete(k); }
    });
    const vm5dA = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 0), storage: mk5dApi("A") });
    const vm5dC = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 1), storage: mk5dApi("C") });
    vm5dA.ctx.savePersistedScore("m:tmdb:44004", 7.5, CUR_YEAR);
    vm5dC.ctx.savePersistedScore("m:tmdb:44004", 7.0, CUR_YEAR);
    await Promise.all([vm5dA.runUntilIdle(550), vm5dC.runUntilIdle(550)]);
    holdAIdxK2 = true;
    vm5dA.ctx.savePersistedScore("m:tmdb:44005", 8.1, CUR_YEAR); // Reads empty old idx before B writes 9.5
    await vm5dA.runUntilIdle(50);
    assert.ok(typeof rel5d.aIdx === "function", "expected held A unrelated-key idx write");
    const vm5dB = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 2), storage: mk5dApi("B") });
    vm5dB.ctx.savePersistedScore("m:tmdb:44004", 9.5, CUR_YEAR);
    await vm5dB.runUntilIdle(1000);
    rel5d.aIdx(); // A's fast (<400ms) K2 idx write completes normally and wipes 44004 from idx!
    await vm5dA.runUntilIdle(50);
    rel5d.aBak(); // A's stale bak=7.5 clobbers bak
    rel5d.cPri(); // C's stale pri=7.0 clobbers pri
    await Promise.all([vm5dA.runUntilIdle(3000), vm5dC.runUntilIdle(3000)]);
    const vm5dD = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 10), storage: mk5dApi("D") });
    const d5dProm = vm5dD.ctx.readPersistedScore("m:tmdb:44004");
    await vm5dD.runUntilIdle(1000);
    const d5dRes = await d5dProm;
    assert.equal(d5dRes && d5dRes.s, 9.5, "new VM D must read 9.5 after fast unrelated idx clobber + late bak + late pri");
    assert.equal(JSON.parse(disk5d.get("jcc_cinema_db_v2:m:tmdb:44004")).s, 9.5, "primary must heal to 9.5");
    assert.equal(JSON.parse(disk5d.get("jcc_cinema_db_v2_bak:m:tmdb:44004")).s, 9.5, "bak must heal to 9.5");
    assert.equal(JSON.parse(disk5d.get("jcc_cinema_db_v2_bak2:m:tmdb:44004")).s, 9.5, "bak2 must remain/heal at 9.5");
    assert.equal(JSON.parse(disk5d.get("jcc_cinema_db_v2_idx")).snapshots["m:tmdb:44004"].s, 9.5, "idx snapshot must heal to 9.5");

    // 5e) Repair-phase index read timeout must still trigger repair when slow index read resolves late
    const disk5e = new Map();
    const rel5e = {};
    let hold5eIdxGet = false;
    const mk5eApi = (tag) => ({
      get(k) {
        if (tag === "C" && hold5eIdxGet && k === "jcc_cinema_db_v2_idx" && !rel5e.idxGet) {
          return new Promise((res) => { rel5e.idxGet = () => res(disk5e.has(k) ? disk5e.get(k) : null); });
        }
        return disk5e.has(k) ? disk5e.get(k) : null;
      },
      set(k, v) {
        if (tag === "C" && k === "jcc_cinema_db_v2:m:tmdb:44006" && !rel5e.cPri) {
          return new Promise((res) => { rel5e.cPri = () => { disk5e.set(k, v); res(); }; });
        }
        disk5e.set(k, v);
        return Promise.resolve();
      },
      remove: (k) => { disk5e.delete(k); }
    });
    const vm5eC = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 0), storage: mk5eApi("C") });
    vm5eC.ctx.savePersistedScore("m:tmdb:44006", 7.0, CUR_YEAR);
    await vm5eC.runUntilIdle(550);
    const vm5eB = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 2), storage: mk5eApi("B") });
    vm5eB.ctx.savePersistedScore("m:tmdb:44006", 9.5, CUR_YEAR);
    await vm5eB.runUntilIdle(1000);
    disk5e.delete("jcc_cinema_db_v2_bak:m:tmdb:44006");
    disk5e.delete("jcc_cinema_db_v2_bak2:m:tmdb:44006"); // Force idx as sole survivor of 9.5
    hold5eIdxGet = true;
    rel5e.cPri();
    await vm5eC.runUntilIdle(1000); // Repair hits 250ms idx read timeout
    assert.ok(typeof rel5e.idxGet === "function", "expected timed-out idx read handle during repair");
    rel5e.idxGet(); // Slow idx read resolves late with 9.5!
    await vm5eC.runUntilIdle(2500);
    assert.equal(JSON.parse(disk5e.get("jcc_cinema_db_v2:m:tmdb:44006")).s, 9.5, "primary must heal to 9.5 after late repair idx read");
    assert.equal(JSON.parse(disk5e.get("jcc_cinema_db_v2_bak:m:tmdb:44006")).s, 9.5, "bak must heal to 9.5 after late repair idx read");
    assert.equal(JSON.parse(disk5e.get("jcc_cinema_db_v2_bak2:m:tmdb:44006")).s, 9.5, "bak2 must heal to 9.5 after late repair idx read");

    // 5f) 3-VM race where BOTH A & C repair-time reads of bak2 (sole survivor of 9.5) time out: bak2 MUST NOT be clobbered by 7.0/7.5, and once slow bak2 reads resolve, all 4 slots + D converge to 9.5
    const disk5f = new Map();
    const rel5f = {};
    let hold5fAIdxK2 = false;
    let hold5fBak2Read = false;
    const held5fBak2Reads = [];
    const mk5fApi = (tag) => ({
      get(k) {
        if ((tag === "A" || tag === "C") && hold5fBak2Read && k === "jcc_cinema_db_v2_bak2:m:tmdb:44007") {
          return new Promise((res) => { held5fBak2Reads.push(() => res(disk5f.has(k) ? disk5f.get(k) : null)); });
        }
        return disk5f.has(k) ? disk5f.get(k) : null;
      },
      set(k, v) {
        if (tag === "A" && k === "jcc_cinema_db_v2_bak:m:tmdb:44007" && !rel5f.aBak) {
          return new Promise((res) => { rel5f.aBak = () => { disk5f.set(k, v); res(); }; });
        }
        if (tag === "A" && hold5fAIdxK2 && k === "jcc_cinema_db_v2_idx" && !rel5f.aIdx) {
          return new Promise((res) => { rel5f.aIdx = () => { disk5f.set(k, v); res(); }; });
        }
        if (tag === "C" && k === "jcc_cinema_db_v2:m:tmdb:44007" && !rel5f.cPri) {
          return new Promise((res) => { rel5f.cPri = () => { disk5f.set(k, v); res(); }; });
        }
        disk5f.set(k, v);
        return Promise.resolve();
      },
      remove: (k) => { disk5f.delete(k); }
    });
    const vm5fA = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 0), storage: mk5fApi("A") });
    const vm5fC = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 1), storage: mk5fApi("C") });
    vm5fA.ctx.savePersistedScore("m:tmdb:44007", 7.5, CUR_YEAR);
    vm5fC.ctx.savePersistedScore("m:tmdb:44007", 7.0, CUR_YEAR);
    await Promise.all([vm5fA.runUntilIdle(550), vm5fC.runUntilIdle(550)]);
    hold5fAIdxK2 = true;
    vm5fA.ctx.savePersistedScore("m:tmdb:44008", 8.1, CUR_YEAR);
    await vm5fA.runUntilIdle(50);
    const vm5fB = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 2), storage: mk5fApi("B") });
    vm5fB.ctx.savePersistedScore("m:tmdb:44007", 9.5, CUR_YEAR);
    await vm5fB.runUntilIdle(1000);
    rel5f.aIdx();
    await vm5fA.runUntilIdle(50);
    hold5fBak2Read = true;
    rel5f.aBak();
    rel5f.cPri();
    await Promise.all([vm5fA.runUntilIdle(1000), vm5fC.runUntilIdle(1000)]);
    assert.equal(held5fBak2Reads.length, 2, "expected both A and C repair paths to have timed-out bak2 reads");
    assert.equal(JSON.parse(disk5f.get("jcc_cinema_db_v2_bak2:m:tmdb:44007")).s, 9.5, "bak2 MUST NOT be overwritten with 7.0/7.5 while its repair read timed out");
    hold5fBak2Read = false;
    while (held5fBak2Reads.length > 0) held5fBak2Reads.shift()();
    await Promise.all([vm5fA.runUntilIdle(3000), vm5fC.runUntilIdle(3000)]);
    const vm5fD = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 12), storage: mk5fApi("D") });
    const d5fProm = vm5fD.ctx.readPersistedScore("m:tmdb:44007");
    await vm5fD.runUntilIdle(1000);
    const d5fRes = await d5fProm;
    assert.equal(d5fRes && d5fRes.s, 9.5, "new VM D must still read 9.5 after repair-time bak2 timeouts recover");
    assert.equal(JSON.parse(disk5f.get("jcc_cinema_db_v2:m:tmdb:44007")).s, 9.5, "5f primary must heal to 9.5");
    assert.equal(JSON.parse(disk5f.get("jcc_cinema_db_v2_bak:m:tmdb:44007")).s, 9.5, "5f bak must heal to 9.5");
    assert.equal(JSON.parse(disk5f.get("jcc_cinema_db_v2_bak2:m:tmdb:44007")).s, 9.5, "5f bak2 must remain/heal at 9.5");
    assert.equal(JSON.parse(disk5f.get("jcc_cinema_db_v2_idx")).snapshots["m:tmdb:44007"].s, 9.5, "5f idx must heal to 9.5");

    // 5g) Index write timeout -> repair reads bak2 timed out while bak2 is null or stale 7.0 -> late read resolves -> all 4 slots must still converge to [9.5, 9.5, 9.5, 9.5]
    for (const staleBak2Mode of ["null", "stale"]) {
      const k5g = staleBak2Mode === "null" ? "m:tmdb:44009" : "m:tmdb:44010";
      const disk5g = new Map();
      let rel5gIdxSet = null;
      let hold5gBak2Read = false;
      let rel5gBak2Read = null;
      const api5g = {
        get(k) {
          if (hold5gBak2Read && k === `jcc_cinema_db_v2_bak2:${k5g}` && !rel5gBak2Read) {
            return new Promise((res) => { rel5gBak2Read = () => res(disk5g.has(k) ? disk5g.get(k) : null); });
          }
          return disk5g.has(k) ? disk5g.get(k) : null;
        },
        set(k, v) {
          if (k === "jcc_cinema_db_v2_idx" && !rel5gIdxSet) {
            return new Promise((res) => { rel5gIdxSet = () => { disk5g.set(k, v); res(); }; });
          }
          disk5g.set(k, v);
          return Promise.resolve();
        },
        remove: (k) => { disk5g.delete(k); }
      };
      const vm5g = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 11, 5, 12, 0, 0), storage: api5g });
      vm5g.ctx.savePersistedScore(k5g, 9.5, CUR_YEAR);
      await vm5g.runUntilIdle(1000); // idx set times out (>400ms)
      assert.ok(typeof rel5gIdxSet === "function", `5g(${staleBak2Mode}): expected timed-out idx write handle`);
      if (staleBak2Mode === "null") {
        disk5g.delete(`jcc_cinema_db_v2_bak2:${k5g}`);
      } else {
        disk5g.set(`jcc_cinema_db_v2_bak2:${k5g}`, JSON.stringify({ s: 7.0, y: CUR_YEAR, t: Date.UTC(2026, 11, 5, 11, 0, 0), w: 1 }));
      }
      hold5gBak2Read = true;
      rel5gIdxSet(); // idx settles -> triggers repair where bak2 read times out (>250ms)
      await vm5g.runUntilIdle(1000);
      assert.ok(typeof rel5gBak2Read === "function", `5g(${staleBak2Mode}): expected timed-out repair bak2 read handle`);
      hold5gBak2Read = false;
      rel5gBak2Read(); // Slow bak2 read resolves with null or stale 7.0!
      await vm5g.runUntilIdle(2500);
      assert.equal(JSON.parse(disk5g.get(`jcc_cinema_db_v2:${k5g}`)).s, 9.5, `5g(${staleBak2Mode}) primary must converge to 9.5`);
      assert.equal(JSON.parse(disk5g.get(`jcc_cinema_db_v2_bak:${k5g}`)).s, 9.5, `5g(${staleBak2Mode}) bak must converge to 9.5`);
      assert.equal(JSON.parse(disk5g.get(`jcc_cinema_db_v2_bak2:${k5g}`)).s, 9.5, `5g(${staleBak2Mode}) bak2 must heal to 9.5`);
      assert.equal(JSON.parse(disk5g.get("jcc_cinema_db_v2_idx")).snapshots[k5g].s, 9.5, `5g(${staleBak2Mode}) idx must converge to 9.5`);
    }

    // 6) card-template.html: past releaseDate + 开播 hides; today explicit ISO date + 开播 keeps compact meta; today movie 今日上映 hides
    const tPastKaiBo = runHtmlTemplateCheck("template-3.html", {
      id: 44888, type: "tmdb", mediaType: "tv", title: "昨日错标开播剧",
      releaseDate: YEST, posterPath: "/p1.jpg", genreTitle: `${YEST.slice(5).replace("-", ".")}开播 · 剧情`
    });
    tPastKaiBo.triggerLayout({ width: 160, height: 120 });
    assert.equal(tPastKaiBo.elements.meta.style.display, "none", "explicit past date + 开播 label must NOT show compact meta as upcoming");

    const tTodayKaiBo = runHtmlTemplateCheck("template-3.html", {
      id: 44889, type: "tmdb", mediaType: "tv", title: "今日开播剧",
      releaseDate: TODAY, posterPath: "/p2.jpg", genreTitle: `${TODAY.slice(5).replace("-", ".")}开播 · 剧情`
    });
    tTodayKaiBo.triggerLayout({ width: 160, height: 120 });
    assert.equal(tTodayKaiBo.elements.meta.style.display, "block", "today explicit ISO date + 开播 must keep compact meta visible");

    const tTodayMovie = runHtmlTemplateCheck("template-3.html", {
      id: 44890, type: "tmdb", mediaType: "movie", title: "今日上映电影",
      releaseDate: TODAY, posterPath: "/p3.jpg", genreTitle: "剧情"
    });
    tTodayMovie.triggerLayout({ width: 160, height: 120 });
    assert.equal(tTodayMovie.elements.meta.style.display, "none", "today movie 今日上映 must stay hidden on 120px compact card");
  }

  // --------------------------------------------------------------------------
  // 15. v1.4.3 cnPlatformCharts Route A tests (5 platforms, fallback, dedup, tier 5, sem <= 3)
  // --------------------------------------------------------------------------
  {
    const TENCENT_URL = "https://pbaccess.video.qq.com/trpc.universal_backend_service.page_server_rpc.PageServer/GetPageData?video_appid=1000005&vplatform=2";
    const IQIYI_URL = "https://mesh.if.iqiyi.com/portal/pcw/rankList/comSecRankList";
    const YOUKU_BASE = "https://www.youku.com/ku/";
    const MGTV_URL = "https://pianku.api.mgtv.com/rider/list/pcweb/v3";
    const BILI_URL = "https://api.bilibili.com/pgc/web/rank/list";

    // Build shared mock catalog for 5 platforms (12+ items per platform so primary path avoids fallback)
    const platCatalog = [];
    const addPlatEntry = (entry) => {
      platCatalog.push(entry);
      return entry;
    };

    // Tencent (4 tv + 3 anime + 2 variety + 3 movie = 12)
    addPlatEntry({ id: 150101, mt: "tv", title: "腾讯剧王", year: CUR_YEAR, pop: 20, gids: [18], db: 8.8, ended: true, ep: 24, tot: 24 });
    addPlatEntry({ id: 150102, mt: "tv", title: "腾讯悬疑", year: CUR_YEAR, pop: 400, gids: [18, 9648], db: 8.1, ended: false, ep: 10, tot: 20 });
    addPlatEntry({ id: 150103, mt: "tv", title: "腾讯都市", year: CUR_YEAR, pop: 150, gids: [18], db: 7.5, ended: true, ep: 16, tot: 16 });
    addPlatEntry({ id: 150104, mt: "tv", title: "腾讯古装", year: CUR_YEAR, pop: 90, gids: [18], db: 7.9, ended: false, ep: 8, tot: 36 });
    addPlatEntry({ id: 150105, mt: "tv", title: "腾讯国漫A", year: CUR_YEAR, pop: 120, gids: [16], db: 8.4, ended: false, ep: 12, tot: 26 });
    addPlatEntry({ id: 150106, mt: "tv", title: "腾讯国漫B", year: CUR_YEAR, pop: 80, gids: [16], db: 8.0, ended: true, ep: 12, tot: 12 });
    addPlatEntry({ id: 150107, mt: "tv", title: "腾讯国漫C", year: CUR_YEAR, pop: 60, gids: [16], db: 7.7, ended: false, ep: 5, tot: 24 });
    addPlatEntry({ id: 150108, mt: "tv", title: "腾讯综艺A", year: CUR_YEAR, pop: 110, gids: [10764], db: 7.8, ended: false, ep: 7, tot: 12 });
    addPlatEntry({ id: 150109, mt: "tv", title: "腾讯综艺B", year: CUR_YEAR, pop: 95, gids: [10767], db: 7.4, ended: false, ep: 3, tot: 10 });
    addPlatEntry({ id: 150110, mt: "movie", title: "腾讯大片A", year: CUR_YEAR, pop: 500, gids: [28], db: 7.6 });
    addPlatEntry({ id: 150111, mt: "movie", title: "腾讯大片B", year: CUR_YEAR, pop: 210, gids: [35], db: 7.2 });
    addPlatEntry({ id: 150112, mt: "movie", title: "腾讯大片C", year: CUR_YEAR, pop: 130, gids: [18], db: 8.2 });

    // iQIYI (12 items mixed: channelId 2=tv, 1=movie, 4=anime, 6=variety)
    addPlatEntry({ id: 150201, mt: "tv", title: "爱奇艺剧王", year: CUR_YEAR, pop: 15, gids: [18], db: 8.9, ended: true, ep: 18, tot: 18 });
    addPlatEntry({ id: 150202, mt: "movie", title: "爱奇艺影王", year: CUR_YEAR, pop: 600, gids: [80], db: 7.7 });
    for (let i = 3; i <= 12; i++) {
      const isMv = i % 4 === 0;
      const isAn = i === 5;
      const isVar = i === 7;
      addPlatEntry({
        id: 150200 + i,
        mt: isMv ? "movie" : "tv",
        title: `爱奇艺榜_${i}`,
        year: CUR_YEAR,
        pop: 200 - i * 5,
        gids: isAn ? [16] : (isVar ? [10764] : [18]),
        db: 7.5,
        ended: i % 2 === 0,
        ep: 10,
        tot: 20
      });
    }

    // Youku (8 tv + 4 movie = 12, plus variety conflict test)
    addPlatEntry({ id: 150301, mt: "tv", title: "雪迷宫", year: CUR_YEAR, pop: 25, gids: [80, 18], db: 8.3, ended: true, ep: 32, tot: 32 });
    addPlatEntry({ id: 150302, mt: "tv", title: "边水往事", year: CUR_YEAR, pop: 450, gids: [18], db: 8.2, ended: true, ep: 21, tot: 21 });
    for (let i = 3; i <= 8; i++) {
      addPlatEntry({ id: 150300 + i, mt: "tv", title: `优酷热剧_${i}`, year: CUR_YEAR, pop: 160 - i, gids: [18], db: 7.4, ended: false, ep: 6, tot: 24 });
    }
    for (let i = 1; i <= 4; i++) {
      addPlatEntry({ id: 150320 + i, mt: "movie", title: `优酷电影_${i}`, year: CUR_YEAR, pop: 180 - i, gids: [28], db: 7.3 });
    }
    const ykVarWrong = { id: 150390, mt: "tv", title: "火星情报局", year: CUR_YEAR, pop: 999, gids: [18], db: 5.0, ended: true, ep: 1, tot: 1 };
    const ykVarRight = addPlatEntry({ id: 150391, mt: "tv", title: "火星情报局", year: CUR_YEAR, pop: 55, gids: [10764], db: 8.1, ended: false, ep: 9, tot: 12 });

    // MGTV (4 variety + 4 tv + 4 movie = 12)
    for (let i = 1; i <= 4; i++) {
      addPlatEntry({ id: 150400 + i, mt: "tv", title: `芒果综艺_${i}`, year: CUR_YEAR, pop: 150 - i, gids: [10764], db: 8.0, ended: false, ep: 8, tot: 12 });
      addPlatEntry({ id: 150410 + i, mt: "tv", title: `芒果剧集_${i}`, year: CUR_YEAR, pop: 140 - i, gids: [18], db: 7.6, ended: true, ep: 24, tot: 24 });
      addPlatEntry({ id: 150420 + i, mt: "movie", title: `芒果电影_${i}`, year: CUR_YEAR, pop: 130 - i, gids: [18], db: 7.1 });
    }

    // Bilibili (6 bangumi + 6 guochuang = 12 anime, plus 4 tv + 4 movie for all; plus Conan multi-season year test & unrelated results[0] guard)
    addPlatEntry({ id: 150501, mt: "tv", title: "葬送的芙莉莲", year: CUR_YEAR, pop: 30, gids: [16], db: 9.5, ended: true, ep: 28, tot: 28 });
    addPlatEntry({ id: 150502, mt: "tv", title: "迷宫饭", year: CUR_YEAR, pop: 280, gids: [16], db: 9.0, ended: true, ep: 24, tot: 24 });
    addPlatEntry({ id: 150503, mt: "tv", title: "名侦探柯南", year: "1996", firstAirDate: "1996-01-08", pop: 240, gids: [16], db: 9.2, ended: false, ep: 1140, tot: 1200 });
    for (let i = 4; i <= 6; i++) {
      addPlatEntry({ id: 150500 + i, mt: "tv", title: `B站日番_${i}`, year: CUR_YEAR, pop: 120 - i, gids: [16], db: 8.2, ended: false, ep: 6, tot: 12 });
    }
    addPlatEntry({ id: 150511, mt: "tv", title: "凡人修仙传", year: CUR_YEAR, pop: 200, gids: [16], db: 8.6, ended: false, ep: 108, tot: 120 });
    addPlatEntry({ id: 150512, mt: "tv", title: "时光代理人", year: CUR_YEAR, pop: 190, gids: [16], db: 8.8, ended: true, ep: 12, tot: 12 });
    addPlatEntry({ id: 150513, mt: "tv", title: "剑来", year: CUR_YEAR, pop: 185, gids: [16], db: 8.4, ended: false, ep: 18, tot: 26 });
    for (let i = 4; i <= 6; i++) {
      addPlatEntry({ id: 150510 + i, mt: "tv", title: `B站国创_${i}`, year: CUR_YEAR, pop: 110 - i, gids: [16], db: 8.0, ended: false, ep: 5, tot: 12 });
    }
    for (let i = 1; i <= 4; i++) {
      addPlatEntry({ id: 150520 + i, mt: "tv", title: `B站剧集_${i}`, year: CUR_YEAR, pop: 100 - i, gids: [18], db: 7.8, ended: true, ep: 12, tot: 12 });
      addPlatEntry({ id: 150530 + i, mt: "movie", title: `B站电影_${i}`, year: CUR_YEAR, pop: 100 - i, gids: [16], db: 8.1 });
    }

    const platById = new Map(platCatalog.map((e) => [e.id, e]));
    const platByTitleMt = new Map();
    for (const e of platCatalog) {
      const k = `${e.mt}:${e.title}`;
      if (!platByTitleMt.has(k)) platByTitleMt.set(k, []);
      platByTitleMt.get(k).push(e);
    }

    const makeTencentPayload = (cid) => {
      let arr = [];
      if (cid === "100113") arr = platCatalog.slice(0, 4);
      else if (cid === "100119") arr = platCatalog.slice(4, 7);
      else if (cid === "100109") arr = platCatalog.slice(7, 9);
      else if (cid === "100173") arr = platCatalog.slice(9, 12);
      return {
        status: 200,
        data: {
          ret: 0,
          data: {
            module_list_datas: [
              {
                module_datas: [
                  {
                    item_data_lists: {
                      item_datas: arr.map((e, idx) => ({
                        item_params: {
                          cid: `qq_${e.id}_${idx}`,
                          title: e.title,
                          year: e.year
                        }
                      }))
                    }
                  }
                ]
              }
            ]
          }
        }
      };
    };

    const makeYoukuHtml = (moduleList) =>
      `<html><script>window.__INITIAL_DATA__ = ${JSON.stringify({ moduleList }).replace(/\}$/, ',"extraFlag": undefined}')};</script></html>`;

    const biliCleanProbeCalls = [];
    const platLiveBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onTmdbGet: async (apiPath, p) => {
        if (apiPath === "search/tv" || apiPath === "search/movie") {
          const mt = apiPath === "search/movie" ? "movie" : "tv";
          const q = String(p.query || "");
          if (q.includes("芙莉莲") || q.includes("凡人") || q.includes("时光") || q.includes("迷宫") || q.includes("剑来") || q.includes("不存在") || q.includes("柯南")) {
            biliCleanProbeCalls.push(q);
          }
          if (q === "火星情报局") {
            return {
              results: [ykVarWrong, ykVarRight].map((e) => ({
                id: e.id,
                name: e.title,
                original_name: e.title,
                first_air_date: `${e.year}-02-01`,
                popularity: e.pop,
                vote_average: 7.5,
                vote_count: 50,
                genre_ids: e.gids,
                poster_path: `/p${e.id}.jpg`,
                backdrop_path: `/b${e.id}.jpg`
              }))
            };
          }
          if (q === "时光代理人") {
            const real = platById.get(150512);
            return {
              results: [
                { id: 999990, name: "完全无关的动画", original_name: "Unrelated Anime", first_air_date: `${CUR_YEAR}-01-01`, popularity: 999, vote_average: 9.0, vote_count: 100, genre_ids: [16], poster_path: "/bad.jpg" },
                { id: real.id, name: real.title, original_name: real.title, first_air_date: `${real.year}-01-01`, popularity: real.pop, vote_average: 8.2, vote_count: 80, genre_ids: real.gids, poster_path: `/p${real.id}.jpg`, backdrop_path: `/b${real.id}.jpg` }
              ]
            };
          }
          if (q === "不存在的番剧") {
            return {
              results: [
                { id: 999991, name: "无关高热番", original_name: "Random Popular", first_air_date: `${CUR_YEAR}-01-01`, popularity: 999, vote_average: 9.5, vote_count: 500, genre_ids: [16], poster_path: "/bad2.jpg" }
              ]
            };
          }
          if (q === "未来超纲剧") {
            return {
              results: [
                { id: 999992, name: "未来超纲剧", original_name: "Future Show", first_air_date: `${String(Number(CUR_YEAR) + 3)}-01-01`, popularity: 200, vote_average: 8.0, vote_count: 20, genre_ids: [16], poster_path: "/bad3.jpg" }
              ]
            };
          }
          if (q === "过期年份片") {
            return {
              results: [
                { id: 999993, title: "过期年份片", original_title: "Old Film", release_date: "2018-01-01", popularity: 200, vote_average: 8.0, vote_count: 20, genre_ids: [18], poster_path: "/bad4.jpg" }
              ]
            };
          }
          const matches = platByTitleMt.get(`${mt}:${q}`) || [];
          return {
            results: matches.map((e) => (mt === "movie"
              ? {
                  id: e.id,
                  title: e.title,
                  original_title: e.title,
                  release_date: `${e.year}-02-01`,
                  popularity: e.pop,
                  vote_average: 7.4,
                  vote_count: 60,
                  genre_ids: e.gids,
                  poster_path: `/p${e.id}.jpg`,
                  backdrop_path: `/b${e.id}.jpg`
                }
              : {
                  id: e.id,
                  name: e.title,
                  original_name: e.title,
                  first_air_date: e.firstAirDate || `${e.year}-02-01`,
                  popularity: e.pop,
                  vote_average: 7.6,
                  vote_count: 60,
                  genre_ids: e.gids,
                  poster_path: `/p${e.id}.jpg`,
                  backdrop_path: `/b${e.id}.jpg`
                }))
          };
        }
        if (/^(movie|tv)\/150\d+$/.test(apiPath)) {
          const [mt, idStr] = apiPath.split("/");
          const id = Number(idStr);
          const e = platById.get(id);
          if (!e) return null;
          if (mt === "movie") {
            return {
              id,
              title: e.title,
              original_title: e.title,
              release_date: `${e.year}-02-01`,
              origin_country: ["CN"],
              genres: e.gids.map((g) => ({ id: g })),
              vote_average: 7.4,
              vote_count: 60,
              imdb_id: `tt${id}`,
              images: {
                backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920, vote_average: 7, vote_count: 10 }],
                posters: [{ file_path: `/clean_${id}_p.jpg`, iso_639_1: null, width: 1000, vote_average: 7, vote_count: 10 }]
              }
            };
          }
          return {
            id,
            name: e.title,
            original_name: e.title,
            origin_country: ["CN"],
            genres: e.gids.map((g) => ({ id: g })),
            vote_average: 7.6,
            vote_count: 60,
            status: e.ended ? "Ended" : "Returning Series",
            first_air_date: e.firstAirDate || `${e.year}-02-01`,
            last_episode_to_air: { season_number: 1, episode_number: e.ep, air_date: TODAY },
            next_episode_to_air: e.ended ? null : { season_number: 1, episode_number: e.ep + 1, air_date: TOMORROW },
            seasons: [{ season_number: 1, episode_count: e.tot }],
            number_of_episodes: e.tot,
            external_ids: { imdb_id: `tt${id}` },
            images: {
              backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920, vote_average: 7, vote_count: 10 }],
              posters: [{ file_path: `/clean_${id}_p.jpg`, iso_639_1: null, width: 1000, vote_average: 7, vote_count: 10 }]
            }
          };
        }
        if (/^tv\/150\d+\/season\/1$/.test(apiPath)) {
          const id = Number(apiPath.split("/")[1]);
          const e = platById.get(id);
          return {
            episodes: Array.from({ length: e ? e.ep : 10 }, (_, idx) => ({
              episode_number: idx + 1,
              air_date: TODAY
            }))
          };
        }
        return { results: [] };
      },
      onHttpPost: async (url, body) => {
        if (url === TENCENT_URL) {
          const parsed = JSON.parse(body);
          const cid = parsed && parsed.page_params && parsed.page_params.channel_id;
          return makeTencentPayload(cid);
        }
        return emptyImdbPost();
      },
      onHttpGet: async (url, reqOpts) => {
        const qp = (reqOpts && reqOpts.params) || {};
        if (url === IQIYI_URL) {
          const cid = String(qp.category_id || "-1");
          const iqPool = platCatalog.filter((e) => e.id >= 150201 && e.id <= 150212);
          const filtered = cid === "-1"
            ? iqPool
            : iqPool.filter((e) => (cid === "1" ? e.mt === "movie" : cid === "4" ? e.gids.includes(16) : cid === "6" ? e.gids.includes(10764) : e.mt === "tv" && !e.gids.includes(16) && !e.gids.includes(10764)));
          return {
            status: 200,
            data: {
              code: "A00000",
              data: {
                items: [
                  {
                    contents: filtered.map((e) => ({
                      title: e.title,
                      channelId: e.mt === "movie" ? 1 : (e.gids.includes(16) ? 4 : (e.gids.includes(10764) ? 6 : 2)),
                      tags: e.mt === "movie" ? [e.year, "电影"] : [e.year, "剧情"]
                    }))
                  }
                ]
              }
            }
          };
        }
        if (url.startsWith(YOUKU_BASE)) {
          const pathSeg = url.slice(YOUKU_BASE.length);
          if (pathSeg === "webtv") {
            const tvList = platCatalog.filter((e) => e.id >= 150301 && e.id <= 150308);
            const html = makeYoukuHtml([
              {
                components: [
                  {
                    title: "即将上线 · 预告片花",
                    itemList: [
                      { title: "未来预告剧", action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } }
                    ]
                  },
                  {
                    title: "热播剧集",
                    itemList: [
                      { title: "热度榜", action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } },
                      { title: "VIP限时免费", action: { type: "JUMP_TO_URL", extra: { category: "电视剧" } } },
                      { title: "广告推荐", action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } },
                      { title: "跨类错混电影", action: { type: "JUMP_TO_SHOW", extra: { category: "电影" } } },
                      ...tvList.map((e) => ({
                        title: e.title,
                        action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } }
                      }))
                    ]
                  }
                ]
              }
            ]);
            return { status: 200, data: html };
          }
          if (pathSeg === "webmovie") {
            const mvList = platCatalog.filter((e) => e.id >= 150321 && e.id <= 150324);
            const html = makeYoukuHtml([
              {
                components: [
                  {
                    title: "热门电影",
                    data: [
                      { title: "独播首播新上线", action: { type: "JUMP_TO_SHOW", extra: { category: "电影" } } },
                      ...mvList.map((e) => ({
                        title: e.title,
                        action: { type: "JUMP_TO_SHOW", extra: { category: "电影" } }
                      }))
                    ]
                  }
                ]
              }
            ]);
            return { status: 200, data: html };
          }
          if (pathSeg === "webvariety") {
            const html = makeYoukuHtml([
              {
                components: [
                  {
                    title: "热门综艺",
                    itemList: [
                      { title: "为你推荐", action: { type: "JUMP_TO_SHOW", extra: { category: "综艺" } } },
                      { title: "非JUMP跳转剧", action: { type: "OPEN_WEB", extra: { category: "综艺" } } },
                      { title: "火星情报局", action: { type: "JUMP_TO_SHOW", extra: { category: "综艺" } } }
                    ]
                  }
                ]
              }
            ]);
            return { status: 200, data: html };
          }
          return { status: 200, data: "<html></html>" };
        }
        if (url === MGTV_URL) {
          const cid = String(qp.channelId || "2");
          const docs = cid === "1"
            ? platCatalog.filter((e) => e.id >= 150401 && e.id <= 150404)
            : (cid === "2"
              ? platCatalog.filter((e) => e.id >= 150411 && e.id <= 150414)
              : platCatalog.filter((e) => e.id >= 150421 && e.id <= 150424));
          return {
            status: 200,
            data: {
              code: 200,
              data: {
                hitDocs: docs.map((e) => ({ title: e.title, year: e.year }))
              }
            }
          };
        }
        if (url === BILI_URL) {
          const st = String(qp.season_type || "1");
          if (st === "1") {
            return {
              status: 200,
              data: {
                code: 0,
                result: {
                  list: [
                    { title: "葬送的芙莉莲（中配）", year: CUR_YEAR },
                    { title: "迷宫饭（仅限港澳台）", year: CUR_YEAR },
                    { title: "名侦探柯南", year: CUR_YEAR },
                    { title: "B站日番_4", year: CUR_YEAR },
                    { title: "B站日番_5", year: CUR_YEAR },
                    { title: "B站日番_6", year: CUR_YEAR },
                    { title: "不存在的番剧", year: CUR_YEAR },
                    { title: "未来超纲剧", year: CUR_YEAR }
                  ]
                }
              }
            };
          }
          if (st === "4") {
            return {
              status: 200,
              data: {
                code: 0,
                result: {
                  list: [
                    { title: "凡人修仙传 年番", year: CUR_YEAR },
                    { title: "时光代理人 精编版", year: CUR_YEAR },
                    { title: "剑来 第2季", year: CUR_YEAR },
                    { title: "B站国创_4", year: CUR_YEAR },
                    { title: "B站国创_5", year: CUR_YEAR },
                    { title: "B站国创_6", year: CUR_YEAR }
                  ]
                }
              }
            };
          }
          if (st === "5") {
            return {
              status: 200,
              data: {
                code: 0,
                result: {
                  list: platCatalog.filter((e) => e.id >= 150521 && e.id <= 150524).map((e) => ({ title: e.title, year: e.year }))
                }
              }
            };
          }
          if (st === "2") {
            return {
              status: 200,
              data: {
                code: 0,
                result: {
                  list: platCatalog.filter((e) => e.id >= 150531 && e.id <= 150534).map((e) => ({ title: e.title, year: CUR_YEAR }))
                }
              }
            };
          }
        }
        if (url.includes("m.douban.com/rexxar/api/v2/search/weixin")) {
          const m = url.match(/[?&]q=([^&]+)/);
          const q = m ? decodeURIComponent(m[1]) : "";
          const found = platCatalog.find((e) => e.title === q);
          if (found) {
            return {
              status: 200,
              data: {
                subjects: {
                  items: [
                    {
                      target: {
                        id: String(700000 + (found.id % 10000)),
                        type: found.mt,
                        title: found.title,
                        year: CUR_YEAR,
                        rating: { value: found.db, count: 5000 },
                        episodes_info: found.mt === "tv" ? (found.ended ? `全${found.tot}集` : `更至${found.ep}集`) : ""
                      }
                    }
                  ]
                }
              }
            };
          }
        }
        return emptyDoubanGet(url);
      }
    });

    // 15A-1: Tencent (all mixed + tv numeric + movie numeric)
    const qqAll = await platLiveBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "all" });
    assertValidVideoItems(qqAll, { expectMixed: true, expectPlatform: "ios" });
    assert.equal(qqAll.length, 12);
    assert.equal(qqAll[0].id, "tv.150101", "Tencent rank #1 (lower TMDB pop) must stay #1");
    assert.equal(qqAll[1].id, "tv.150105", "Tencent all must interleave tv -> anime");
    assert.equal(qqAll[2].id, "tv.150108", "Tencent all must interleave variety #3");
    assert.equal(qqAll[3].id, "movie.150110", "Tencent all must interleave movie #4");
    assert.ok(qqAll[0].genreTitle.includes("豆瓣 8.8") && qqAll[0].genreTitle.includes("全24集"), `Tencent TV Douban/ep check failed: ${qqAll[0].genreTitle}`);
    assert.ok(
      platLiveBox.httpCalls.some((c) => c.method === "POST" && c.url === TENCENT_URL && c.headers.Referer === "https://v.qq.com/"),
      "Tencent must POST exact pbaccess URL with v.qq.com Referer"
    );
    assert.ok(!platLiveBox.tmdbCalls.some((c) => c.path.startsWith("discover/")), "Primary >= 12 items must not hit TMDB discover fallback");
    const qqTvOnly = await platLiveBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "tv" });
    const qqMvOnly = await platLiveBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "movie" });
    assertValidVideoItems(qqTvOnly, { expectMixed: false, expectPlatform: "ios" });
    assertValidVideoItems(qqMvOnly, { expectMixed: false, expectPlatform: "ios" });
    assert.ok(qqTvOnly.every((it) => it.mediaType === "tv" && typeof it.id === "number"));
    assert.ok(qqMvOnly.every((it) => it.mediaType === "movie" && typeof it.id === "number"));

    // 15A-2: iQIYI (all mixed + movie numeric)
    const iqAll = await platLiveBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all" });
    assertValidVideoItems(iqAll, { expectMixed: true, expectPlatform: "ios" });
    assert.equal(iqAll.length, 12);
    assert.equal(iqAll[0].id, "tv.150201", "iQIYI rank #1 TV must stay ahead of higher-pop #2 movie");
    assert.equal(iqAll[1].id, "movie.150202", "iQIYI rank #2 movie must preserve rank");
    assert.ok(iqAll[0].genreTitle.includes("豆瓣 8.9") && iqAll[0].genreTitle.includes("全18集"), `iQIYI TV Douban/ep failed: ${iqAll[0].genreTitle}`);
    assert.ok(
      platLiveBox.httpCalls.some((c) => c.method === "GET" && c.url === IQIYI_URL && String(c.params.category_id) === "-1"),
      "iQIYI all must GET exact comSecRankList URL with category_id=-1"
    );
    const iqMvOnly = await platLiveBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie" });
    assertValidVideoItems(iqMvOnly, { expectMixed: false, expectPlatform: "ios" });
    assert.ok(iqMvOnly.every((it) => it.mediaType === "movie" && typeof it.id === "number"));

    // 15A-3: Youku (all mixed + SSR promo filtering + variety genre guard)
    const ykAll = await platLiveBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "all" });
    assertValidVideoItems(ykAll, { expectMixed: true, expectPlatform: "ios" });
    assert.equal(ykAll.length, 12);
    assert.equal(ykAll[0].id, "tv.150301", "Youku rank #1 雪迷宫 must precede higher-pop 边水往事");
    assert.equal(ykAll[1].id, "movie.150321", "Youku all must interleave webtv and webmovie");
    assert.ok(ykAll[0].genreTitle.includes("豆瓣 8.3") && ykAll[0].genreTitle.includes("全32集"), `Youku TV calibration failed: ${ykAll[0].genreTitle}`);
    assert.ok(
      !platLiveBox.tmdbCalls.some((c) => c.path.startsWith("search/") && /热度榜|VIP|广告|传奇|游戏|下载|独播|为你推荐|未来预告剧|跨类错混电影|非JUMP跳转剧/.test(String(c.params.query || ""))),
      "Youku promo/skipped-comp/non-JUMP/wrong-category noise strings must never reach TMDB search"
    );
    const ykVar = await platLiveBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "variety" });
    assert.ok(
      platLiveBox.httpCalls.some((c) => c.method === "GET" && c.url === `${YOUKU_BASE}webvariety`),
      "Youku variety must fetch /ku/webvariety (not webzongyi)"
    );
    assertValidVideoItems(ykVar, { expectMixed: false, expectPlatform: "ios" });
    assert.deepEqual(Array.from(ykVar, (x) => x.id), [150391], "Youku variety genre guard must reject drama 150390 and select variety 150391");
    assert.ok(ykVar[0].genreTitle.includes("更至9期"), `Youku variety must use 期 unit, got ${ykVar[0].genreTitle}`);

    // 15A-4: Mango TV (all mixed, hitDocs, variety 期)
    const mgAll = await platLiveBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "all" });
    assertValidVideoItems(mgAll, { expectMixed: true, expectPlatform: "ios" });
    assert.equal(mgAll.length, 12);
    assert.equal(mgAll[0].id, "tv.150401");
    assert.equal(mgAll[1].id, "tv.150411");
    assert.equal(mgAll[2].id, "movie.150421");
    assert.ok(mgAll[0].genreTitle.includes("更至8期") && mgAll[0].genreTitle.includes("豆瓣 8"), `MGTV variety Douban/ep failed: ${mgAll[0].genreTitle}`);
    assert.ok(
      platLiveBox.httpCalls.some((c) => c.method === "GET" && c.url === MGTV_URL && c.params.platform === "pcweb" && c.params.sort === "c2"),
      "MGTV must GET exact pianku pcweb/v3 URL"
    );

    // 15A-5: Bilibili (anime bangumi+guochuang interleaving, suffix cleaning, Conan year plausibility, unrelated results[0] guard, all mixed)
    const biliAnime = await platLiveBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime" });
    assertValidVideoItems(biliAnime, { expectMixed: false, expectPlatform: "ios" });
    assert.equal(biliAnime.length, 12);
    assert.deepEqual(
      Array.from(biliAnime.slice(0, 6), (it) => it.id),
      [150501, 150511, 150502, 150512, 150503, 150513],
      "Bilibili anime must interleave bangumi (1) and guochuang (4) cleanly and keep Conan (1996) + 时光代理人 (results[1])"
    );
    assert.ok(!biliAnime.some((it) => it.id >= 999990), "Strict validation must reject unrelated results[0] and future year mismatch");
    for (const cleanExpected of ["葬送的芙莉莲", "迷宫饭", "凡人修仙传", "时光代理人", "剑来"]) {
      assert.ok(biliCleanProbeCalls.includes(cleanExpected), `Bilibili cleanPlatformTitle missing ${cleanExpected}: ${biliCleanProbeCalls}`);
    }
    assert.ok(!biliCleanProbeCalls.some((q) => /中配|仅限港澳台|年番|精编版|第2季/.test(q)), "Suffixes must be stripped before TMDB search");
    assert.ok(biliAnime[0].genreTitle.includes("豆瓣 9.5") && biliAnime[0].genreTitle.includes("全28集"), `Bilibili Douban/ep check failed: ${biliAnime[0].genreTitle}`);
    const biliAll = await platLiveBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "all" });
    assertValidVideoItems(biliAll, { expectMixed: true, expectPlatform: "ios" });
    assert.ok(biliAll.some((it) => it.mediaType === "movie" && String(it.id).startsWith("movie.")));

    // Render returned cnPlatformCharts TV & movie VideoItems cleanly through standard-poster.html
    const spPlatTv = runStandardPosterCheck(qqAll[0], { layout: { width: 107, height: 206.5, fontScale: 1, cornerRadius: 12 } });
    assert.equal(spPlatTv.elements.rateBadge.textContent, "豆 8.8");
    assert.ok(spPlatTv.elements.rateBadge.className.includes("is-db"));
    assert.equal(spPlatTv.elements.epBadge.textContent, "全24集");
    assert.ok(spPlatTv.elements.epBadge.className.includes("is-done"));
    assert.ok(spPlatTv.elements.art.getAttribute("src").includes("clean_150101_p.jpg"));
    const spPlatMv = runStandardPosterCheck(qqAll[3], { layout: { width: 155, height: 278.5, fontScale: 1, cornerRadius: 12 } });
    assert.equal(spPlatMv.elements.rateBadge.textContent, "豆瓣 7.6");
    assert.equal(spPlatMv.elements.epBadge.style.display, "none");
    assert.ok(spPlatMv.elements.art.getAttribute("src").includes("clean_150110_p.jpg"));

    // 15A-6: Movie |candYear - entryYear| > 2 guard & strict sequel mismatch check directly
    assert.equal(
      platLiveBox.ctx.scorePlatformTmdbCandidate(
        { title: "过期年份片", year: "2025", mediaTypeHint: "movie", isAnime: false, isVariety: false },
        "过期年份片",
        "movie",
        { id: 999993, title: "过期年份片", release_date: "2018-01-01", poster_path: "/x.jpg", genre_ids: [18] }
      ),
      0,
      "Movie candidate > 2 years apart must be rejected"
    );
    assert.equal(
      platLiveBox.ctx.scorePlatformTmdbCandidate(
        { title: "流浪地球2", year: "2023", mediaTypeHint: "movie", isAnime: false, isVariety: false },
        "流浪地球2",
        "movie",
        { id: 999994, title: "流浪地球", release_date: "2019-02-05", poster_path: "/x.jpg", genre_ids: [878] }
      ),
      0,
      "Movie sequel mismatch must be rejected"
    );

    // 15B. Automatic TMDB with_networks / CN movie fallback (Youku 500, Bilibili variety, MGTV movie, Virtual timeout, Empty chart)
    let youkuStatus = 500;
    const fbBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: async (url) => {
        if (url.startsWith(YOUKU_BASE)) {
          if (youkuStatus === 500) return { status: 500, data: "upstream error" };
          return {
            status: 200,
            data: makeYoukuHtml([
              {
                components: [
                  {
                    title: "热播剧",
                    itemList: [{ title: "边水往事", action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } }]
                  }
                ]
              }
            ])
          };
        }
        if (url === MGTV_URL) {
          return { status: 200, data: { code: 200, data: { hitDocs: [] } } };
        }
        return emptyDoubanGet(url);
      },
      onHttpPost: async (url) => {
        if (url === TENCENT_URL) return { status: 200, data: {} };
        return emptyImdbPost();
      },
      onTmdbGet: async (apiPath, p) => {
        if (apiPath === "discover/tv") {
          const nid = p.with_networks;
          const isVar = String(p.with_genres || "").includes("10764");
          const baseId = Number(nid) * 10 + (isVar ? 5 : 0);
          return {
            results: [
              {
                id: baseId + 1,
                name: `网络兜底_${nid}_${isVar ? "var" : "tv"}`,
                original_name: `NetFB_${nid}`,
                first_air_date: YEST,
                popularity: 180,
                vote_average: 7.9,
                vote_count: 50,
                origin_country: ["CN"],
                genre_ids: isVar ? [10764] : [18],
                poster_path: `/nfb_${baseId + 1}.jpg`,
                backdrop_path: `/nfbb_${baseId + 1}.jpg`
              }
            ]
          };
        }
        if (apiPath === "discover/movie") {
          return {
            results: [
              {
                id: 160901,
                title: "国产电影兜底",
                original_title: "CN Movie Fallback",
                release_date: DAYS_10_AGO,
                popularity: 220,
                vote_average: 7.7,
                vote_count: 60,
                genre_ids: [18],
                poster_path: "/mfb_160901.jpg",
                backdrop_path: "/mfbb_160901.jpg"
              }
            ]
          };
        }
        if (apiPath === "search/tv") {
          return {
            results: [
              { id: 160801, name: "边水往事", original_name: "边水往事", first_air_date: YEST, popularity: 200, vote_average: 8.2, vote_count: 60, genre_ids: [18], poster_path: "/p160801.jpg", backdrop_path: "/b160801.jpg" }
            ]
          };
        }
        if (/^tv\/\d+$/.test(apiPath)) {
          const id = Number(apiPath.split("/")[1]);
          return {
            id,
            name: id === 160801 ? "边水往事" : `兜底剧_${id}`,
            origin_country: ["CN"],
            genres: [{ id: 18 }],
            vote_average: 7.9,
            vote_count: 50,
            status: "Returning Series",
            first_air_date: YEST,
            last_episode_to_air: { season_number: 1, episode_number: 6, air_date: YEST },
            seasons: [{ season_number: 1, episode_count: 16 }],
            external_ids: {},
            images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
          };
        }
        if (apiPath === "movie/160901") {
          return {
            id: 160901,
            title: "国产电影兜底",
            origin_country: ["CN"],
            release_date: DAYS_10_AGO,
            vote_average: 7.7,
            vote_count: 60,
            imdb_id: "",
            images: { backdrops: [{ file_path: "/mfbb_160901.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/mfb_160901.jpg", iso_639_1: null, width: 1000 }] }
          };
        }
        return { results: [] };
      }
    });

    // Youku HTTP 500 -> fallback to discover/tv with_networks="1419", NOT cached so recovery works!
    const ykFb = await fbBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "tv" });
    assertValidVideoItems(ykFb, { expectMixed: false, expectPlatform: "ios" });
    assert.deepEqual(Array.from(ykFb, (x) => x.id), [14191], "Youku HTTP 500 must fall back to discover/tv with_networks=1419");
    assert.ok(
      fbBox.tmdbCalls.some((c) => c.path === "discover/tv" && c.params.with_networks === "1419" && c.params.without_genres === "16,10764,10767"),
      "Youku tv fallback must pass with_networks=1419 and without_genres=16,10764,10767"
    );
    assert.equal(fbBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "Live HTTP 500 failure must NOT pollute CATEGORY_CACHE");
    youkuStatus = 200;
    const ykRecovered = await fbBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "tv" });
    assert.equal(ykRecovered[0].id, 160801, "Retry after Youku recovery must return live chart item 160801");

    // Bilibili variety -> skips bilibili live API and queries with_networks=1605 + with_genres=10764|10767
    const biliHttpBefore = fbBox.httpCalls.filter((c) => c.url.includes("bilibili.com")).length;
    const biliVar = await fbBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "variety" });
    assert.equal(
      fbBox.httpCalls.filter((c) => c.url.includes("bilibili.com")).length,
      biliHttpBefore,
      "Bilibili variety must skip live rank API"
    );
    assert.deepEqual(Array.from(biliVar, (x) => x.id), [16056], "Bilibili variety must fall back to with_networks=1605");
    assert.ok(
      fbBox.tmdbCalls.some((c) => c.path === "discover/tv" && c.params.with_networks === "1605" && c.params.with_genres === "10764|10767"),
      "Bilibili variety fallback must pass with_networks=1605 and with_genres=10764|10767"
    );

    // MGTV movie empty chart -> discover/movie with_origin_country=CN
    const mgMvFb = await fbBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "movie" });
    assert.deepEqual(Array.from(mgMvFb, (x) => x.id), [160901]);
    assert.ok(
      fbBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params.with_origin_country === "CN" && c.params["primary_release_date.gte"] === bjDateShift(-365)),
      "Movie fallback must query discover/movie with_origin_country=CN and 365d cutoff"
    );

    // Tencent empty JSON -> discover/tv with_networks=2007
    const qqEmptyFb = await fbBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "tv" });
    assert.deepEqual(Array.from(qqEmptyFb, (x) => x.id), [20071]);

    // Virtual-clock 5500ms timeout fallback (iqiyi hangs forever -> CN_PLATFORM_SEM times out at 5500ms -> discover/tv with_networks="1330")
    {
      const toTmdbCalls = [];
      const toStart = Date.UTC(2026, 11, 5, 12, 0, 0);
      const toBox = createVirtualClockSandbox(IOS_JS, {
        startMs: toStart,
        tmdbDelayMs: 10,
        onHttpGet: async (url) => {
          if (url === IQIYI_URL) return new Promise(() => {});
          return emptyDoubanGet(url);
        },
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath, p) => {
          toTmdbCalls.push({ path: apiPath, params: p });
          if (apiPath === "discover/tv") {
            return {
              results: [
                { id: 13301, name: "爱奇艺超时兜底剧", first_air_date: "2026-12-01", popularity: 150, vote_average: 7.8, vote_count: 40, origin_country: ["CN"], genre_ids: [18], poster_path: "/p13301.jpg" }
              ]
            };
          }
          if (apiPath === "tv/13301") {
            return {
              id: 13301, name: "爱奇艺超时兜底剧", origin_country: ["CN"], genres: [{ id: 18 }], vote_average: 7.8, vote_count: 40,
              status: "Ended", first_air_date: "2026-12-01", last_episode_to_air: { season_number: 1, episode_number: 12, air_date: "2026-12-01" },
              seasons: [{ season_number: 1, episode_count: 12 }], external_ids: {},
              images: { backdrops: [], posters: [{ file_path: "/p13301.jpg", iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });
      let doneAtTimeout = null;
      const iqToProm = toBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" }).then((res) => {
        doneAtTimeout = toBox.getNow() - toStart;
        return res;
      });
      await toBox.runUntilIdle(15000);
      const iqToRes = await iqToProm;
      assert.deepEqual(Array.from(iqToRes, (x) => x.id), [13301], "Hung iQIYI chart must time out at 5500ms and fall back to with_networks=1330");
      assert.ok(doneAtTimeout !== null && doneAtTimeout >= 5500 && doneAtTimeout < 8000, `Expected ~5500ms timeout recovery, got ${doneAtTimeout}ms`);
      assert.ok(toTmdbCalls.some((c) => c.path === "discover/tv" && c.params.with_networks === "1330"));
    }

    // 15C. Page 2 cross-page dedup & backfill, CN_PLATFORM_SEM concurrency cap (<= 3), priority tier 5, & homeBanner forwarding
    // 15C-1: Page 2 cross-page dedup + TMDB backfill (iQIYI slice+fallback & MGTV pn=2 overlapping primary chart items)
    const pgBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: async (url, reqOpts) => {
        const qp = (reqOpts && reqOpts.params) || {};
        if (url === IQIYI_URL) {
          return {
            status: 200,
            data: {
              code: "A00000",
              data: {
                items: [
                  {
                    contents: Array.from({ length: 25 }, (_, i) => ({
                      title: `分页剧_${i}`,
                      channelId: 2,
                      tags: [CUR_YEAR, "剧情"]
                    }))
                  }
                ]
              }
            }
          };
        }
        if (url === MGTV_URL) {
          const pn = String(qp.pn || "1");
          const docs = pn === "1"
            ? Array.from({ length: 12 }, (_, i) => ({ title: `芒果页剧_${i}`, year: CUR_YEAR }))
            : [
                { title: "芒果页剧_0", year: CUR_YEAR },
                { title: "芒果页剧_1", year: CUR_YEAR },
                { title: "芒果页剧_12", year: CUR_YEAR }
              ];
          return { status: 200, data: { code: 200, data: { hitDocs: docs } } };
        }
        return emptyDoubanGet(url);
      },
      onHttpPost: emptyImdbPost,
      onTmdbGet: async (apiPath, p) => {
        if (apiPath === "search/tv") {
          const q = String(p.query || "");
          if (q.startsWith("分页剧_")) {
            const idx = Number(q.split("_")[1]);
            const id = 150600 + idx;
            return {
              results: [{ id, name: q, original_name: `Pg_${idx}`, first_air_date: YEST, popularity: 200 - idx, vote_average: 7.8, vote_count: 50, genre_ids: [18], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` }]
            };
          }
          if (q.startsWith("芒果页剧_")) {
            const idx = Number(q.split("_")[1]);
            const id = 150650 + idx;
            return {
              results: [{ id, name: q, original_name: `MgPg_${idx}`, first_air_date: YEST, popularity: 200 - idx, vote_average: 7.7, vote_count: 50, genre_ids: [18], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` }]
            };
          }
          return { results: [] };
        }
        if (apiPath === "discover/tv") {
          const pg = Number(p.page || 1);
          if (pg === 3) {
            if (p.with_networks === "1330") {
              return {
                results: [
                  { id: 150601, name: "分页剧_1", first_air_date: YEST, popularity: 300, vote_average: 8.0, vote_count: 50, origin_country: ["CN"], genre_ids: [18], poster_path: "/p150601.jpg" }
                ]
              };
            }
            if (p.with_networks === "1631") {
              return {
                results: [
                  { id: 150651, name: "芒果页剧_1", first_air_date: YEST, popularity: 300, vote_average: 8.0, vote_count: 50, origin_country: ["CN"], genre_ids: [18], poster_path: "/p150651.jpg" }
                ]
              };
            }
          }
          if (pg === 4) {
            if (p.with_networks === "1330") {
              return {
                results: [
                  { id: 150600, name: "分页剧_0", first_air_date: YEST, popularity: 300, vote_average: 8.0, vote_count: 50, origin_country: ["CN"], genre_ids: [18], poster_path: "/p150600.jpg" }
                ].concat(
                  Array.from({ length: 10 }, (_, j) => ({
                    id: 150700 + j, name: `二页回补_${j}`, first_air_date: YEST, popularity: 150 - j, vote_average: 7.6, vote_count: 40, origin_country: ["CN"], genre_ids: [18], poster_path: `/p${150700 + j}.jpg`
                  }))
                )
              };
            }
            if (p.with_networks === "1631") {
              return {
                results: [
                  { id: 150650, name: "芒果页剧_0", first_air_date: YEST, popularity: 300, vote_average: 8.0, vote_count: 50, origin_country: ["CN"], genre_ids: [18], poster_path: "/p150650.jpg" }
                ].concat(
                  Array.from({ length: 10 }, (_, j) => ({
                    id: 150750 + j, name: `芒果二页回补_${j}`, first_air_date: YEST, popularity: 150 - j, vote_average: 7.6, vote_count: 40, origin_country: ["CN"], genre_ids: [18], poster_path: `/p${150750 + j}.jpg`
                  }))
                )
              };
            }
          }
          return { results: [] };
        }
        if (/^tv\/150[67]\d+$/.test(apiPath)) {
          const id = Number(apiPath.split("/")[1]);
          return {
            id, name: `剧_${id}`, origin_country: ["CN"], genres: [{ id: 18 }], vote_average: 7.8, vote_count: 50,
            status: "Ended", first_air_date: YEST, last_episode_to_air: { season_number: 1, episode_number: 10, air_date: YEST },
            seasons: [{ season_number: 1, episode_count: 10 }], external_ids: {},
            images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
          };
        }
        return { results: [] };
      }
    });
    const iqP1 = await pgBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 });
    const iqP2 = await pgBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 2 });
    assert.equal(iqP1.length, 20, "Page 1 must return 20 live chart items");
    const iqP1Ids = new Set(iqP1.map((x) => x.id));
    assert.ok(!iqP2.some((x) => iqP1Ids.has(x.id)), "Page 2 must deduplicate all items seen on Page 1 (from both chart slice and TMDB fallback)");
    assert.deepEqual(Array.from(iqP2.slice(0, 5), (x) => x.id), [150620, 150621, 150622, 150623, 150624], "Page 2 must place new primary items #20..24 ahead of TMDB fallback items");
    assert.equal(iqP2.length, 15, "Page 2 must backfill 10 unique TMDB page-4 fallback items alongside 5 unique chart items");
    assert.ok(pgBox.tmdbCalls.some((c) => c.path === "discover/tv" && c.params.with_networks === "1330" && c.params.page === 4));

    const mgP1 = await pgBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "tv", page: 1 });
    const mgP2 = await pgBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "tv", page: 2 });
    assert.equal(mgP1.length, 12);
    const mgP1Ids = new Set(mgP1.map((x) => x.id));
    assert.ok(!mgP2.some((x) => mgP1Ids.has(x.id)), "MGTV Page 2 must deduplicate overlapping Page 1 chart items");
    assert.equal(mgP2[0].id, 150662, "MGTV Page 2 must keep unique chart item #12 first");
    assert.equal(mgP2.length, 11, "MGTV Page 2 must backfill 10 unique TMDB fallback items");

    // 15C-2: CN_PLATFORM_SEM concurrency cap (<= 3) across 14 concurrent platform HTTP calls
    let platInFlight = 0;
    let maxPlatInFlight = 0;
    let totalPlatHttp = 0;
    const semBox = createCatalogSandbox(IOS_JS, {
      tmdbDelayMs: 1,
      onHttpGet: async (url) => {
        if (url === IQIYI_URL || url.startsWith(YOUKU_BASE) || url === MGTV_URL || url === BILI_URL) {
          totalPlatHttp++;
          platInFlight++;
          maxPlatInFlight = Math.max(maxPlatInFlight, platInFlight);
          try {
            await delay(25);
            return { status: 500, data: {} };
          } finally {
            platInFlight--;
          }
        }
        return emptyDoubanGet(url);
      },
      onHttpPost: async (url) => {
        if (url === TENCENT_URL) {
          totalPlatHttp++;
          platInFlight++;
          maxPlatInFlight = Math.max(maxPlatInFlight, platInFlight);
          try {
            await delay(25);
            return { status: 500, data: {} };
          } finally {
            platInFlight--;
          }
        }
        return emptyImdbPost();
      },
      onTmdbGet: async (apiPath) => {
        if (apiPath === "discover/tv") {
          return {
            results: [{ id: 150888, name: "并发兜底剧", first_air_date: YEST, popularity: 100, vote_average: 7.5, vote_count: 30, origin_country: ["CN"], genre_ids: [18], poster_path: "/p150888.jpg" }]
          };
        }
        if (apiPath === "tv/150888") {
          return {
            id: 150888, name: "并发兜底剧", origin_country: ["CN"], genres: [{ id: 18 }], vote_average: 7.5, vote_count: 30,
            status: "Ended", first_air_date: YEST, last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
            seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {},
            images: { backdrops: [], posters: [{ file_path: "/p150888.jpg", iso_639_1: null, width: 1000 }] }
          };
        }
        return { results: [] };
      }
    });
    const semOut = await Promise.all([
      semBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "all" }),
      semBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all" }),
      semBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "all" }),
      semBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "all" }),
      semBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "all" })
    ]);
    assert.equal(totalPlatHttp, 14, `5 all-mode platform rows must issue 14 outbound platform requests, got ${totalPlatHttp}`);
    assert.ok(maxPlatInFlight >= 2 && maxPlatInFlight <= 3, `CN_PLATFORM_SEM concurrency must stay capped at <= 3, got ${maxPlatInFlight}`);
    const platSemStats = semBox.evalInSandbox("CN_PLATFORM_SEM.stats()");
    assert.ok(platSemStats.maxActive <= 3 && platSemStats.queueTimeouts === 0, `CN_PLATFORM_SEM stats invalid: ${JSON.stringify(platSemStats)}`);
    for (const r of semOut) assertValidVideoItems(r, { expectMixed: true, expectPlatform: "ios" });

    // 15C-3: Priority Tier 5 under cold-start contention + homeBanner forwarding
    assert.equal(platLiveBox.evalInSandbox("CATEGORY_PRIORITY_TIER.cnPlatformCharts"), 5, "cnPlatformCharts must be priority tier 5");
    const bannerPlat = await platLiveBox.ctx.homeBanner({ category: "cnPlatformCharts", platform: "iqiyi", media_type: "tv" });
    assertValidVideoItems(bannerPlat, { expectMixed: false, expectPlatform: "ios" });
    assert.ok(bannerPlat.every((it) => it.mediaType === "tv" && it.backdropPath), "homeBanner forwarding cnPlatformCharts must keep iqiyi tv items with backdrop");

    {
      let seqId15C = 500000;
      const tierPool = new Map();
      const tierStart = Date.UTC(2026, 11, 5, 12, 0, 0);
      const tierBox = createVirtualClockSandbox(IOS_JS, {
        startMs: tierStart,
        tmdbDelayMs: 1200,
        httpDelayMs: 300,
        onHttpGet: async (url) => {
          if (url === IQIYI_URL || url.startsWith(YOUKU_BASE) || url === MGTV_URL || url === BILI_URL) {
            return { status: 500, data: {} };
          }
          if (url.includes("subject_suggest")) return { status: 200, data: [] };
          if (url.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
          return { status: 200, data: {} };
        },
        onHttpPost: async (url) => {
          if (url === TENCENT_URL) return { status: 500, data: {} };
          return { status: 404, data: { code: 5000 } };
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath.startsWith("discover/")) {
            const sig = `${apiPath}|${JSON.stringify(p)}`;
            if (!tierPool.has(sig)) {
              const mt = apiPath.split("/")[1];
              tierPool.set(
                sig,
                Array.from({ length: 16 }, (_, i) => {
                  const id = seqId15C++;
                  return mt === "tv"
                    ? { id, name: `TierShow_${id}`, first_air_date: "2026-12-03", popularity: 200 - i, vote_count: 120, vote_average: 8.3, origin_country: ["US"], genre_ids: [18], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` }
                    : { id, title: `TierFilm_${id}`, release_date: "2026-12-03", popularity: 200 - i, vote_count: 150, vote_average: 8.2, genre_ids: [18], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` };
                })
              );
            }
            return { results: tierPool.get(sig) };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["US"], first_air_date: "2026-12-03", status: "Ended",
              last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2026-12-03" },
              seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {},
              images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          if (apiPath.startsWith("movie/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["US"], release_date: "2026-12-03", imdb_id: "",
              images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });

      const doneAt = {};
      const coldTasks = [
        { k: "banner", p: tierBox.ctx.homeBanner({ category: "recentTopRated" }) },
        { k: "weekly", p: tierBox.ctx.weeklyOnAir({ scope: "all" }) },
        { k: "ovMovie", p: tierBox.ctx.overseasMovieLatest({}) },
        { k: "ovDrama", p: tierBox.ctx.overseasDramaLatest({ region: "western" }) },
        { k: "cnDrama", p: tierBox.ctx.cnDramaLatest({}) },
        { k: "plat_tencent", p: tierBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "all" }) },
        { k: "plat_iqiyi", p: tierBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all" }) },
        { k: "plat_youku", p: tierBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "all" }) },
        { k: "plat_mgtv", p: tierBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "all" }) },
        { k: "plat_bilibili", p: tierBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime" }) }
      ];
      const allTierProm = Promise.all(
        coldTasks.map((t) =>
          t.p.then((res) => {
            doneAt[t.k] = tierBox.getNow() - tierStart;
            assert.ok(Array.isArray(res) && res.length > 0, `${t.k} must return items`);
          })
        )
      );
      await tierBox.runUntilIdle(300000);
      await allTierProm;
      const semTierStats = tierBox.evalInSandbox("CN_PLATFORM_SEM.stats()");
      const tmdbTierStats = tierBox.evalInSandbox("TMDB_GATE.stats()");
      assert.equal(semTierStats.queueTimeouts, 0, "Tier 5 CN platform cold start must have 0 CN_PLATFORM_SEM timeouts");
      assert.equal(tmdbTierStats.queueTimeouts, 0, "Tier 5 CN platform cold start must have 0 TMDB_GATE timeouts");
      assert.ok(semTierStats.maxActive <= 3, `CN_PLATFORM_SEM maxActive must stay <= 3, got ${semTierStats.maxActive}`);
      for (const pk of ["plat_tencent", "plat_iqiyi", "plat_youku", "plat_mgtv", "plat_bilibili"]) {
        assert.ok(
          doneAt.banner < doneAt[pk] && doneAt.weekly < doneAt[pk],
          `Tier-0 banner (${doneAt.banner}ms) and Tier-1 weekly (${doneAt.weekly}ms) must finish before Tier-5 ${pk} (${doneAt[pk]}ms)`
        );
      }
    }

    // 15D. High #1: Strict spinoff/colon-tail/ratio guards + single secondary mainPrefix search
    {
      const secQueries = [];
      let failSecondaryOnce = true;
      const matchBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            const q = String(p.query || "");
            secQueries.push(q);
            if (q === "JOJO的奇妙冒险 不灭钻石") return { results: [] };
            if (q === "JOJO的奇妙冒险") {
              return {
                results: [
                  {
                    id: 151001,
                    name: "JOJO的奇妙冒险 不灭钻石",
                    original_name: "ジョジョの奇妙な冒険 ダイヤモンドは砕けない",
                    first_air_date: "2016-04-02",
                    popularity: 180,
                    vote_average: 8.9,
                    vote_count: 500,
                    genre_ids: [16],
                    poster_path: "/jojo4.jpg",
                    backdrop_path: "/jojo4_b.jpg"
                  }
                ]
              };
            }
            if (q === "喜羊羊与灰太狼之羊村守护者") return { results: [] };
            if (q === "喜羊羊与灰太狼") {
              return {
                results: [{ id: 151002, name: "喜羊羊与灰太狼", first_air_date: "2005-08-03", genre_ids: [16], poster_path: "/xxy.jpg" }]
              };
            }
            if (q === "如果历史是一群喵 元末明初篇") return { results: [] };
            if (q === "如果历史是一群喵") {
              if (failSecondaryOnce) {
                failSecondaryOnce = false;
                return null;
              }
              return {
                results: [
                  {
                    id: 151003,
                    name: "如果历史是一群喵 元末明初篇",
                    first_air_date: "2024-01-01",
                    popularity: 90,
                    vote_average: 8.5,
                    vote_count: 50,
                    genre_ids: [16],
                    poster_path: "/meow.jpg"
                  }
                ]
              };
            }
          }
          return { results: [] };
        }
      });

      const scoreFn = matchBox.ctx.scorePlatformTmdbCandidate;
      assert.equal(
        scoreFn(
          { title: "喜羊羊与灰太狼之羊村守护者", year: "2019", mediaTypeHint: "tv", isAnime: true, isVariety: false },
          "喜羊羊与灰太狼之羊村守护者",
          "tv",
          { id: 151002, name: "喜羊羊与灰太狼", first_air_date: "2005-08-03", genre_ids: [16], poster_path: "/x.jpg" }
        ),
        0,
        "Spinoff 之<suffix> must reject base series"
      );
      assert.equal(
        scoreFn(
          { title: "无间道 剧场版", year: "2002", mediaTypeHint: "movie", isAnime: false, isVariety: false },
          "无间道 剧场版",
          "movie",
          { id: 151010, title: "无间道", release_date: "2002-12-12", genre_ids: [80], poster_path: "/x.jpg" }
        ),
        0,
        "Spinoff word 剧场版 must reject main movie even when normalizeBase strips 剧场版"
      );
      assert.equal(
        scoreFn(
          { title: "狂飙", year: "2023", mediaTypeHint: "tv", isAnime: false, isVariety: false },
          "狂飙",
          "tv",
          { id: 151011, name: "狂飙 外传", first_air_date: "2023-06-01", genre_ids: [18], poster_path: "/x.jpg" }
        ),
        0,
        "Main title must reject spinoff candidate 外传"
      );
      assert.equal(
        scoreFn(
          { title: "长安十二时辰：前传风起", year: "2024", mediaTypeHint: "tv", isAnime: false, isVariety: false },
          "长安十二时辰：前传风起",
          "tv",
          { id: 151012, name: "长安十二时辰：旧案重提", first_air_date: "2024-02-01", genre_ids: [18], poster_path: "/x.jpg" }
        ),
        0,
        "Conflicting colon tails under same head must be rejected"
      );
      assert.equal(
        scoreFn(
          { title: "大侦探", year: "2024", mediaTypeHint: "tv", isAnime: false, isVariety: true },
          "大侦探",
          "tv",
          { id: 151013, name: "明星大侦探之名侦探学院", first_air_date: "2024-02-01", genre_ids: [10764], poster_path: "/x.jpg" }
        ),
        0,
        "Loose substring match must be rejected"
      );
      assert.equal(
        scoreFn(
          { title: "狂飙突进", year: "2024", mediaTypeHint: "tv", isAnime: false, isVariety: false },
          "狂飙突进",
          "tv",
          { id: 151014, name: "狂飙突进版", first_air_date: "2022-01-01", genre_ids: [18], poster_path: "/x.jpg" }
        ),
        0,
        "matchTier===1 with |candYear - entryYear| > 1 must be rejected"
      );
      assert.ok(
        scoreFn(
          { title: "狂飙突进", year: "2024", mediaTypeHint: "tv", isAnime: false, isVariety: false },
          "狂飙突进",
          "tv",
          { id: 151015, name: "狂飙突进版", first_air_date: "2023-05-01", genre_ids: [18], poster_path: "/x.jpg" }
        ) > 0,
        "matchTier===1 with ratio 0.8 >= 0.78 and |candYear - entryYear| <= 1 must pass"
      );

      // Secondary mainPrefix search: succeeds for non-spinoff TV, skipped for spinoff, and secondary failure not negative-cached
      const jojoRes = await matchBox.ctx.resolvePlatformEntryTracked(
        { title: "JOJO的奇妙冒险 不灭钻石", year: "2016", mediaTypeHint: "tv", isAnime: true, isVariety: false },
        60
      );
      assert.equal(jojoRes.match && jojoRes.match.raw.id, 151001, "Secondary mainPrefix search must recover JOJO 不灭钻石");
      assert.ok(secQueries.includes("JOJO的奇妙冒险"), "Secondary search must query mainPrefix JOJO的奇妙冒险");

      const spinoffRes = await matchBox.ctx.resolvePlatformEntryTracked(
        { title: "喜羊羊与灰太狼之羊村守护者", year: "2019", mediaTypeHint: "tv", isAnime: true, isVariety: false },
        60
      );
      assert.equal(spinoffRes.match, null);
      assert.ok(!secQueries.includes("喜羊羊与灰太狼"), "Spinoff marker must skip secondary mainPrefix search");

      const meowFail = await matchBox.ctx.resolvePlatformEntryTracked(
        { title: "如果历史是一群喵 元末明初篇", year: "2024", mediaTypeHint: "tv", isAnime: true, isVariety: false },
        60
      );
      assert.equal(meowFail.failed, true, "Secondary search network failure must return failed=true");
      const meowRetry = await matchBox.ctx.resolvePlatformEntryTracked(
        { title: "如果历史是一群喵 元末明初篇", year: "2024", mediaTypeHint: "tv", isAnime: true, isVariety: false },
        60
      );
      assert.equal(meowRetry.failed, false);
      assert.equal(meowRetry.match && meowRetry.match.raw.id, 151003, "Failed secondary search must NOT negative-cache and must recover on retry");
    }

    // 15E. Blocking Medium #1: HTTP 200 business error rejection & partial multi-bucket non-caching
    {
      let qqMovieBizError = true;
      const bizBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpPost: async (url, body) => {
          if (url === TENCENT_URL) {
            const cid = JSON.parse(body).page_params.channel_id;
            if (cid === "100113") {
              return qqMovieBizError
                ? makeTencentPayload("100113")
                : makeTencentPayload("100113");
            }
            if (cid === "100173") {
              return qqMovieBizError
                ? { status: 200, data: { ret: -1, data: { module_list_datas: [] } } }
                : makeTencentPayload("100173");
            }
            return { status: 200, data: { ret: 0, data: { module_list_datas: [] } } };
          }
          return emptyImdbPost();
        },
        onHttpGet: async (url) => {
          if (url === IQIYI_URL) return { status: 200, data: { code: "Q00304", data: { items: [{ contents: [] }] } } };
          if (url === MGTV_URL) return { status: 200, data: { code: 500, data: { hitDocs: [] } } };
          if (url === BILI_URL) return { status: 200, data: { code: -400, result: { list: [] } } };
          if (url.startsWith(YOUKU_BASE)) return { status: 200, data: "<html><body>no initial data</body></html>" };
          return emptyDoubanGet(url);
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv" || apiPath === "search/movie") {
            const q = String(p.query || "");
            const found = platByTitleMt.get(`${apiPath === "search/movie" ? "movie" : "tv"}:${q}`);
            if (found && found[0]) {
              const e = found[0];
              return {
                results: [
                  apiPath === "search/movie"
                    ? { id: e.id, title: e.title, release_date: `${e.year}-02-01`, popularity: e.pop, genre_ids: e.gids, poster_path: `/p${e.id}.jpg` }
                    : { id: e.id, name: e.title, first_air_date: `${e.year}-02-01`, popularity: e.pop, genre_ids: e.gids, poster_path: `/p${e.id}.jpg` }
                ]
              };
            }
            return { results: [] };
          }
          if (apiPath === "discover/tv") {
            const nid = p.with_networks;
            const id = Number(nid) * 10 + 9;
            return { results: [{ id, name: `BizFB_${nid}`, first_air_date: YEST, popularity: 100, origin_country: ["CN"], genre_ids: [18], poster_path: `/p${id}.jpg` }] };
          }
          if (apiPath === "discover/movie") {
            return { results: [{ id: 152999, title: "BizMvFB", release_date: YEST, popularity: 90, genre_ids: [18], poster_path: "/pmv.jpg" }] };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], genres: [{ id: 18 }], vote_average: 7.5, vote_count: 40,
              status: "Ended", first_air_date: YEST, last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
              seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {},
              images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          if (apiPath.startsWith("movie/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], release_date: YEST, vote_average: 7.5, vote_count: 40, imdb_id: "",
              images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });

      const iqBiz = await bizBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" });
      const mgBiz = await bizBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "tv" });
      const blBiz = await bizBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "tv" });
      const ykBiz = await bizBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "tv" });
      assert.equal(iqBiz[0].id, 13309, "iQIYI business error code must fall back to with_networks=1330");
      assert.equal(mgBiz[0].id, 16319, "MGTV business error code must fall back to with_networks=1631");
      assert.equal(blBiz[0].id, 16059, "Bilibili business error code must fall back to with_networks=1605");
      assert.equal(ykBiz[0].id, 14199, "Youku missing __INITIAL_DATA__ must fall back to with_networks=1419");
      assert.equal(bizBox.evalInSandbox("PLATFORM_CHART_CACHE.size"), 0, "Business error responses must NOT populate PLATFORM_CHART_CACHE");
      assert.equal(bizBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "Business error fallback must NOT populate CATEGORY_CACHE");

      // Partial multi-bucket (tencent/all where movie channel ret=-1): must NOT cache partial chart or category
      const qqPartial = await bizBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "all" });
      assert.ok(qqPartial.some((it) => it.id === "tv.150101"), "Partial Tencent chart must still emit healthy TV items");
      assert.equal(bizBox.evalInSandbox("PLATFORM_CHART_CACHE.size"), 0, "Partial multi-bucket chart must NOT enter PLATFORM_CHART_CACHE");
      assert.equal(bizBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "Partial multi-bucket chart must NOT enter CATEGORY_CACHE");
      qqMovieBizError = false;
      const qqRecovered = await bizBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "all" });
      assert.ok(qqRecovered.some((it) => it.id === "movie.150110"), "Retry after Tencent movie bucket recovery must include movie.150110");
      assert.ok(bizBox.evalInSandbox("PLATFORM_CHART_CACHE.size") > 0, "Complete multi-bucket chart must populate PLATFORM_CHART_CACHE");
    }

    // 15F. Blocking Medium #3: Page 3+ static pagination, unused tmdbPage scanning, & all-mode TV+movie fallback
    {
      let biliFetchCalls = 0;
      const page3Box = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpPost: emptyImdbPost,
        onHttpGet: async (url, reqOpts) => {
          if (url === BILI_URL) {
            biliFetchCalls++;
            const st = String((reqOpts && reqOpts.params && reqOpts.params.season_type) || "1");
            return {
              status: 200,
              data: {
                code: 0,
                result: {
                  list: Array.from({ length: 25 }, (_, i) => ({
                    title: st === "1" ? `日番分页_${i}` : `国创分页_${i}`,
                    year: CUR_YEAR
                  }))
                }
              }
            };
          }
          if (url.startsWith(YOUKU_BASE)) return { status: 500, data: {} };
          return emptyDoubanGet(url);
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            const q = String(p.query || "");
            const isJp = q.startsWith("日番分页_");
            const idx = Number(q.split("_")[1]);
            const id = (isJp ? 153000 : 153100) + idx;
            return {
              results: [{ id, name: q, first_air_date: YEST, popularity: 200 - idx, genre_ids: [16], poster_path: `/p${id}.jpg` }]
            };
          }
          if (apiPath === "discover/tv") {
            const pg = Number(p.page || 1);
            const count = p.with_networks === "1419" ? 16 : 0;
            return {
              results: Array.from({ length: count }, (_, i) => {
                const id = 154000 + pg * 100 + i;
                return { id, name: `优酷兜底剧_${pg}_${i}`, first_air_date: YEST, popularity: 300 - i, origin_country: ["CN"], genre_ids: [18], poster_path: `/p${id}.jpg` };
              })
            };
          }
          if (apiPath === "discover/movie") {
            const pg = Number(p.page || 1);
            return {
              results: Array.from({ length: 8 }, (_, i) => {
                const id = 154500 + pg * 100 + i;
                return { id, title: `国产电影兜底_${pg}_${i}`, release_date: YEST, popularity: 250 - i, genre_ids: [18], poster_path: `/p${id}.jpg` };
              })
            };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], genres: [{ id: id < 154000 ? 16 : 18 }], vote_average: 7.8, vote_count: 40,
              status: "Ended", first_air_date: YEST, last_episode_to_air: { season_number: 1, episode_number: 12, air_date: YEST },
              seasons: [{ season_number: 1, episode_count: 12 }], external_ids: {},
              images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          if (apiPath.startsWith("movie/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], release_date: YEST, vote_average: 7.5, vote_count: 40, imdb_id: "",
              images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });

      const blP1 = await page3Box.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime", page: 1 });
      const blP2 = await page3Box.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime", page: 2 });
      const blP3 = await page3Box.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime", page: 3 });
      assert.equal(biliFetchCalls, 2, `Static Bilibili full list must only fetch once (2 channels), got ${biliFetchCalls}`);
      assert.equal(blP1.length, 20);
      assert.equal(blP2.length, 20);
      assert.equal(blP3.length, 10, "Page 3 must return remaining 10 items (40..49) beyond old page<=2 cap");
      const seenBl = new Set([...blP1, ...blP2].map((x) => x.id));
      assert.ok(!blP3.some((x) => seenBl.has(x.id)), "Page 3 must be disjoint from Pages 1 & 2");
      assert.equal(blP3.filter((x) => x.id < 153100).length, 5, "Page 3 must keep proportional 1:1 bangumi/guochuang mix");
      assert.equal(blP3.filter((x) => x.id >= 153100).length, 5);

      // All-mode fallback: runs BOTH discover/tv and discover/movie, interleaves 14 TV + 6 movie, and page 2 skips used tmdbPage=1
      const ykAllFb1 = await page3Box.ctx.cnPlatformCharts({ platform: "youku", media_type: "all", page: 1 });
      assertValidVideoItems(ykAllFb1, { expectMixed: true, expectPlatform: "ios" });
      assert.equal(ykAllFb1.length, 20);
      assert.equal(ykAllFb1.filter((x) => x.mediaType === "tv").length, 14, "All-mode fallback must interleave 14 TV items");
      assert.equal(ykAllFb1.filter((x) => x.mediaType === "movie").length, 6, "All-mode fallback must interleave 6 movie items");
      const ykAllFb2 = await page3Box.ctx.cnPlatformCharts({ platform: "youku", media_type: "all", page: 2 });
      assert.ok(ykAllFb2.some((x) => x.id === "tv.154300") && ykAllFb2.some((x) => x.id === "movie.154800"), "Page 2 must advance to Stride-2 disjoint TMDB fallback page 3");
      assert.equal(
        page3Box.tmdbCalls.filter((c) => c.path === "discover/tv" && c.params.with_networks === "1419" && c.params.page === 1).length,
        1,
        "Page 2 must NOT re-fetch already-consumed TMDB fallback page 1"
      );

      // Direct page=2 without page=1 pulls Stride-2 disjoint TMDB page=3 directly (no cross-VM page-1 duplicate)
      const mgtvDirectP2 = await page3Box.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "movie", page: 2 });
      assert.ok(
        page3Box.tmdbCalls.some((c) => c.path === "discover/movie" && c.params.page === 3 && c.params.with_origin_country === "CN") &&
        mgtvDirectP2.some((x) => x.id === 154800),
        "Direct page=2 fallback must deterministically map to Stride-2 TMDB page 3"
      );
    }

    // 15G. Priority alignment, CN_PLATFORM_SEM config, O(n) stripBracketChunks, safeTrimString, cleanPlatformTitle (幕后玩家), & fetcher throw guard
    {
      const prioBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpGet: async (url) => {
          if (url === IQIYI_URL) {
            return { status: 200, data: { code: "A00000", data: { items: [{ contents: [{ title: "优先级剧", channelId: 2, tags: [CUR_YEAR] }] }] } } };
          }
          return emptyDoubanGet(url);
        },
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath) => {
          if (apiPath === "search/tv") {
            return { results: [{ id: 155001, name: "优先级剧", first_air_date: YEST, popularity: 100, genre_ids: [18], poster_path: "/p155001.jpg" }] };
          }
          if (apiPath === "discover/tv") {
            return { results: [{ id: 155002, name: "优先级兜底", first_air_date: YEST, popularity: 90, origin_country: ["CN"], genre_ids: [18], poster_path: "/p155002.jpg" }] };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], genres: [{ id: 18 }], vote_average: 7.5, vote_count: 30,
              status: "Ended", first_air_date: YEST, last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
              seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {},
              images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });
      prioBox.evalInSandbox(`
        globalThis.__capturedTmdbPrios = [];
        const __origTmdbGetSafe = tmdbGetSafe;
        tmdbGetSafe = function(apiPath, params, timeoutMs, priority) {
          globalThis.__capturedTmdbPrios.push({ apiPath, priority });
          return __origTmdbGetSafe(apiPath, params, timeoutMs, priority);
        };
      `);
      await prioBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" });
      const tier5Prios = prioBox.evalInSandbox("globalThis.__capturedTmdbPrios");
      assert.equal(tier5Prios.find((x) => x.apiPath === "search/tv").priority, 60, "Tier 5 searchPrio must equal 60");
      assert.equal(tier5Prios.find((x) => x.apiPath === "discover/tv").priority, 60, "Tier 5 discoverPrio must equal 60");
      assert.equal(tier5Prios.find((x) => x.apiPath === "tv/155001").priority, 61, "Tier 5 detailPrioBase must start at 61");

      prioBox.evalInSandbox("globalThis.__capturedTmdbPrios = []; CATEGORY_CACHE.clear(); CATEGORY_PAGE_SEEN.clear(); PLATFORM_TMDB_MATCH_CACHE.clear(); PLATFORM_CHART_CACHE.clear(); TV_DETAIL_CACHE.clear();");
      await prioBox.ctx.homeBanner({ category: "cnPlatformCharts", platform: "iqiyi", media_type: "tv" });
      const tier0Prios = prioBox.evalInSandbox("globalThis.__capturedTmdbPrios");
      assert.equal(tier0Prios.find((x) => x.apiPath === "search/tv").priority, 5, "Tier 0 searchPrio must equal 5");
      assert.equal(tier0Prios.find((x) => x.apiPath === "discover/tv").priority, 0, "Tier 0 discoverPrio must equal 0");
      assert.equal(tier0Prios.find((x) => x.apiPath === "tv/155001").priority, 10, "Tier 0 detailPrioBase must start at 10");

      // Defensive parsing, cleanPlatformTitle index-0 preservation, O(n) stripBracketChunks, & throw-safe fetcher
      assert.equal(prioBox.ctx.cleanPlatformTitle("幕后玩家", "tv"), "幕后玩家", "Index-0 幕后 must NOT be stripped from 幕后玩家");
      assert.equal(prioBox.ctx.cleanPlatformTitle("花絮大赏", "tv"), "花絮大赏", "Index-0 花絮 must NOT be stripped");
      assert.equal(prioBox.ctx.cleanPlatformTitle("狂飙 幕后花絮", "tv"), "狂飙", "Trailing 幕后花絮 after >=2 chars must still strip");
      assert.equal(prioBox.ctx.cleanPlatformTitle("三体 特别篇", "tv"), "三体", "Trailing 特别篇 after >=2 chars must still strip");
      assert.equal(prioBox.ctx.safeTrimString({ toString: null }), "", "safeTrimString must safely return '' on null-prototype/no-toString objects");

      const tBracketStart = Date.now();
      const bracketOut = prioBox.ctx.stripBracketChunks("(".repeat(50000));
      const bracketElapsed = Date.now() - tBracketStart;
      assert.equal(bracketOut.length, 50000);
      assert.ok(bracketElapsed < 200, `stripBracketChunks(50000 unclosed parens) must run in O(n), took ${bracketElapsed}ms`);

      const throwRes = await prioBox.evalInSandbox(`
        (async () => {
          PLATFORM_CHART_FETCHERS.tencent = () => { throw new Error("boom"); };
          return await fetchLivePlatformChart("tencent", "tv", 1, 50);
        })()
      `);
      assert.equal(throwRes.ok, false);
      assert.equal(throwRes.complete, false);
      assert.equal(throwRes.items.length, 0);

      // Verify built IOS_JS and TV_JS WidgetMetadata homeBanner belongTo params for platform & media_type
      for (const [label, boxMeta] of [["IOS_JS", metaIos], ["TV_JS", metaTv]]) {
        const hbMod = boxMeta.modules.find((m) => m.functionName === "homeBanner");
        const cnMod = boxMeta.modules.find((m) => m.functionName === "cnPlatformCharts");
        assert.ok(hbMod && cnMod, `${label}: missing homeBanner or cnPlatformCharts module`);
        const expectedBelong = { paramName: "category", value: ["cnPlatformCharts"] };
        for (const [pName, defVal] of [["platform", "tencent"], ["media_type", "all"]]) {
          const hbParam = hbMod.params.find((p) => p.name === pName);
          const cnParam = cnMod.params.find((p) => p.name === pName);
          assert.ok(hbParam && cnParam, `${label}: homeBanner missing ${pName} param`);
          assert.equal(hbParam.type, "enumeration");
          assert.equal(hbParam.value, defVal);
          assert.deepEqual(
            JSON.parse(JSON.stringify(hbParam.belongTo)),
            expectedBelong,
            `${label}: homeBanner.${pName} must declare belongTo cnPlatformCharts`
          );
          assert.deepEqual(
            JSON.parse(JSON.stringify(hbParam.enumOptions)),
            JSON.parse(JSON.stringify(cnParam.enumOptions)),
            `${label}: homeBanner.${pName} enumOptions must match cnPlatformCharts`
          );
        }
      }

      // Live platform chart cold-start contention: all 5 platforms return valid live charts so search/tv & search/movie contend on TMDB_GATE
      let liveSeqId = 600000;
      let liveSearchCalls = 0;
      const liveCatalog = new Map();
      const liveById = new Map();
      const registerLive = (mt, title, gids) => {
        const id = liveSeqId++;
        const entry = { id, mt, title, gids };
        liveCatalog.set(`${mt}:${title}`, entry);
        liveById.set(id, entry);
        return entry;
      };
      for (let i = 0; i < 4; i++) registerLive("tv", `腾活剧_${i}`, [18]);
      for (let i = 0; i < 3; i++) registerLive("tv", `腾活漫_${i}`, [16]);
      for (let i = 0; i < 2; i++) registerLive("tv", `腾活综_${i}`, [10764]);
      for (let i = 0; i < 3; i++) registerLive("movie", `腾活影_${i}`, [28]);
      for (let i = 0; i < 8; i++) registerLive("tv", `爱活剧_${i}`, [18]);
      for (let i = 0; i < 4; i++) registerLive("movie", `爱活影_${i}`, [28]);
      for (let i = 0; i < 8; i++) registerLive("tv", `优活剧_${i}`, [18]);
      for (let i = 0; i < 4; i++) registerLive("movie", `优活影_${i}`, [28]);
      for (let i = 0; i < 4; i++) registerLive("tv", `芒活综_${i}`, [10764]);
      for (let i = 0; i < 4; i++) registerLive("tv", `芒活剧_${i}`, [18]);
      for (let i = 0; i < 4; i++) registerLive("movie", `芒活影_${i}`, [28]);
      for (let i = 0; i < 6; i++) registerLive("tv", `B活番_${i}`, [16]);
      for (let i = 0; i < 6; i++) registerLive("tv", `B活创_${i}`, [16]);

      const liveTierPool = new Map();
      const liveStart = Date.UTC(2026, 11, 5, 12, 0, 0);
      const liveContBox = createVirtualClockSandbox(IOS_JS, {
        startMs: liveStart,
        tmdbDelayMs: 1200,
        httpDelayMs: 300,
        onHttpPost: async (url, body) => {
          if (url === TENCENT_URL) {
            const cid = JSON.parse(body).page_params.channel_id;
            const list = cid === "100113"
              ? [0, 1, 2, 3].map((i) => ({ title: `腾活剧_${i}`, cid: `qqt_${i}` }))
              : (cid === "100119"
                ? [0, 1, 2].map((i) => ({ title: `腾活漫_${i}`, cid: `qqa_${i}` }))
                : (cid === "100109"
                  ? [0, 1].map((i) => ({ title: `腾活综_${i}`, cid: `qqv_${i}` }))
                  : [0, 1, 2].map((i) => ({ title: `腾活影_${i}`, cid: `qqm_${i}` }))));
            return {
              status: 200,
              data: {
                ret: 0,
                data: {
                  module_list_datas: [
                    {
                      module_datas: [
                        {
                          item_data_lists: {
                            item_datas: list.map((x) => ({ item_params: { cid: x.cid, title: x.title, year: "2026" } }))
                          }
                        }
                      ]
                    }
                  ]
                }
              }
            };
          }
          return { status: 404, data: { code: 5000 } };
        },
        onHttpGet: async (url, reqOpts) => {
          const qp = (reqOpts && reqOpts.params) || {};
          if (url === IQIYI_URL) {
            const contents = Array.from({ length: 8 }, (_, i) => ({ title: `爱活剧_${i}`, channelId: 2, tags: ["2026", "剧情"] }))
              .concat(Array.from({ length: 4 }, (_, i) => ({ title: `爱活影_${i}`, channelId: 1, tags: ["2026", "电影"] })));
            return { status: 200, data: { code: "A00000", data: { items: [{ contents }] } } };
          }
          if (url.startsWith(YOUKU_BASE)) {
            const seg = url.slice(YOUKU_BASE.length);
            const items = seg === "webtv"
              ? Array.from({ length: 8 }, (_, i) => ({ title: `优活剧_${i}`, action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } }))
              : Array.from({ length: 4 }, (_, i) => ({ title: `优活影_${i}`, action: { type: "JUMP_TO_SHOW", extra: { category: "电影" } } }));
            return { status: 200, data: makeYoukuHtml([{ components: [{ title: "热播", itemList: items }] }]) };
          }
          if (url === MGTV_URL) {
            const cid = String(qp.channelId || "2");
            const prefix = cid === "1" ? "芒活综_" : (cid === "2" ? "芒活剧_" : "芒活影_");
            return {
              status: 200,
              data: { code: 200, data: { hitDocs: Array.from({ length: 4 }, (_, i) => ({ title: `${prefix}${i}`, year: "2026" })) } }
            };
          }
          if (url === BILI_URL) {
            const st = String(qp.season_type || "1");
            const prefix = st === "1" ? "B活番_" : "B活创_";
            return {
              status: 200,
              data: { code: 0, result: { list: Array.from({ length: 6 }, (_, i) => ({ title: `${prefix}${i}`, year: "2026" })) } }
            };
          }
          if (url.includes("subject_suggest")) return { status: 200, data: [] };
          if (url.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
          return { status: 200, data: {} };
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv" || apiPath === "search/movie") {
            liveSearchCalls++;
            const mt = apiPath === "search/movie" ? "movie" : "tv";
            const e = liveCatalog.get(`${mt}:${String(p.query || "")}`);
            if (!e) return { results: [] };
            return {
              results: [
                mt === "movie"
                  ? { id: e.id, title: e.title, original_title: e.title, release_date: "2026-12-03", popularity: 150, vote_average: 7.8, vote_count: 50, genre_ids: e.gids, poster_path: `/p${e.id}.jpg`, backdrop_path: `/b${e.id}.jpg` }
                  : { id: e.id, name: e.title, original_name: e.title, first_air_date: "2026-12-03", popularity: 150, vote_average: 7.9, vote_count: 50, genre_ids: e.gids, poster_path: `/p${e.id}.jpg`, backdrop_path: `/b${e.id}.jpg` }
              ]
            };
          }
          if (apiPath.startsWith("discover/")) {
            const sig = `${apiPath}|${JSON.stringify(p)}`;
            if (!liveTierPool.has(sig)) {
              const mt = apiPath.split("/")[1];
              liveTierPool.set(
                sig,
                Array.from({ length: 16 }, (_, i) => {
                  const id = liveSeqId++;
                  return mt === "tv"
                    ? { id, name: `LiveTopTV_${id}`, first_air_date: "2026-12-03", popularity: 220 - i, vote_count: 150, vote_average: 8.4, origin_country: ["US"], genre_ids: [18], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` }
                    : { id, title: `LiveTopMV_${id}`, release_date: "2026-12-03", popularity: 220 - i, vote_count: 150, vote_average: 8.3, genre_ids: [18], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` };
                })
              );
            }
            return { results: liveTierPool.get(sig) };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            const entry = liveById.get(id);
            return {
              id,
              name: entry ? entry.title : `LiveTopTV_${id}`,
              origin_country: [entry ? "CN" : "US"],
              genres: ((entry && entry.gids) || [18]).map((g) => ({ id: g })),
              vote_average: 8.1,
              vote_count: 60,
              status: "Ended",
              first_air_date: "2026-12-03",
              last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2026-12-03" },
              seasons: [{ season_number: 1, episode_count: 10 }],
              external_ids: {},
              images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          if (apiPath.startsWith("movie/")) {
            const id = Number(apiPath.split("/")[1]);
            const entry = liveById.get(id);
            return {
              id,
              title: entry ? entry.title : `LiveTopMV_${id}`,
              origin_country: [entry ? "CN" : "US"],
              release_date: "2026-12-03",
              vote_average: 8.0,
              vote_count: 60,
              imdb_id: "",
              images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });

      const liveDoneAt = {};
      const liveTasks = [
        { k: "banner", p: liveContBox.ctx.homeBanner({ category: "recentTopRated" }) },
        { k: "weekly", p: liveContBox.ctx.weeklyOnAir({ scope: "all" }) },
        { k: "plat_tencent", p: liveContBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "all" }) },
        { k: "plat_iqiyi", p: liveContBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all" }) },
        { k: "plat_youku", p: liveContBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "all" }) },
        { k: "plat_mgtv", p: liveContBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "all" }) },
        { k: "plat_bilibili", p: liveContBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime" }) }
      ];
      const liveAllProm = Promise.all(
        liveTasks.map((t) =>
          t.p.then((res) => {
            liveDoneAt[t.k] = liveContBox.getNow() - liveStart;
            assert.ok(Array.isArray(res) && res.length >= 12, `Live cold-start ${t.k} must return >= 12 items, got ${res && res.length}`);
          })
        )
      );
      await liveContBox.runUntilIdle(300000);
      await liveAllProm;

      assert.ok(liveSearchCalls >= 50, `Expected >= 50 live chart TMDB search calls contending on TMDB_GATE, got ${liveSearchCalls}`);
      const liveSemStats = liveContBox.evalInSandbox("CN_PLATFORM_SEM.stats()");
      const liveTmdbStats = liveContBox.evalInSandbox("TMDB_GATE.stats()");
      const liveDbStats = liveContBox.evalInSandbox("DOUBAN_GATE.stats()");
      assert.equal(liveSemStats.queueTimeouts, 0, "Live platform contention must have 0 CN_PLATFORM_SEM timeouts");
      assert.equal(liveTmdbStats.queueTimeouts, 0, "Live platform contention must have 0 TMDB_GATE timeouts");
      assert.equal(liveDbStats.queueTimeouts, 0, "Live platform contention must have 0 DOUBAN_GATE timeouts");
      assert.ok(liveSemStats.maxActive <= 3, `CN_PLATFORM_SEM maxActive must be <= 3, got ${liveSemStats.maxActive}`);
      assert.ok(liveTmdbStats.maxActive <= 14, `TMDB_GATE maxActive must be <= 14, got ${liveTmdbStats.maxActive}`);
      for (const pk of ["plat_tencent", "plat_iqiyi", "plat_youku", "plat_mgtv", "plat_bilibili"]) {
        assert.ok(
          liveDoneAt.banner < liveDoneAt[pk] && liveDoneAt.weekly < liveDoneAt[pk],
          `Live contention: Tier-0 banner (${liveDoneAt.banner}ms) & Tier-1 weekly (${liveDoneAt.weekly}ms) must finish before Tier-5 ${pk} (${liveDoneAt[pk]}ms)`
        );
      }
    }

    // 15H. Round-2 engine fixes (space/mixed subtitles, concurrent cold pages, omitted status codes, Tier-0 flight promotion, fallback page-1 failure continuation, string-aware :undefined)
    {
      // 15H-1: Space-separated & mixed subtitle rejection + secondary bare-series fallback + season-only allowance
      const subBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            const q = String(p.query || "");
            if (q === "JOJO的奇妙冒险 不灭钻石") return { results: [] };
            if (q === "JOJO的奇妙冒险") {
              return {
                results: [
                  {
                    id: 156001,
                    name: "JOJO的奇妙冒险 星尘斗士",
                    original_name: "ジョジョの奇妙な冒険 スターダストクルセイダース",
                    first_air_date: "2014-04-05",
                    popularity: 500,
                    genre_ids: [16],
                    poster_path: "/jojo3.jpg"
                  },
                  {
                    id: 156002,
                    name: "JOJO的奇妙冒险",
                    original_name: "ジョジョの奇妙な冒険",
                    first_air_date: "2012-10-06",
                    popularity: 180,
                    genre_ids: [16],
                    poster_path: "/jojo1.jpg"
                  }
                ]
              };
            }
          }
          return { results: [] };
        }
      });

      const subScoreFn = subBox.ctx.scorePlatformTmdbCandidate;
      assert.equal(
        subScoreFn(
          { title: "JOJO的奇妙冒险 不灭钻石", year: "2016", mediaTypeHint: "tv", isAnime: true, isVariety: false },
          "JOJO的奇妙冒险 不灭钻石",
          "tv",
          { id: 156001, name: "JOJO的奇妙冒险 星尘斗士", first_air_date: "2014-04-05", genre_ids: [16], poster_path: "/j3.jpg" }
        ),
        0,
        "Space-separated subtitle 不灭钻石 must reject conflicting space-separated 星尘斗士"
      );
      assert.equal(
        subScoreFn(
          { title: "JOJO的奇妙冒险：不灭钻石", year: "2016", mediaTypeHint: "tv", isAnime: true, isVariety: false },
          "JOJO的奇妙冒险：不灭钻石",
          "tv",
          { id: 156001, name: "JOJO的奇妙冒险 星尘斗士", first_air_date: "2014-04-05", genre_ids: [16], poster_path: "/j3.jpg" }
        ),
        0,
        "Colon subtitle ：不灭钻石 must reject conflicting space-separated 星尘斗士"
      );
      assert.equal(
        subScoreFn(
          { title: "庆余年", year: "2024", mediaTypeHint: "tv", isAnime: false, isVariety: false },
          "庆余年",
          "tv",
          { id: 156003, name: "庆余年", original_name: "庆余年 第二季", first_air_date: "2019-11-26", genre_ids: [18], poster_path: "/qyn.jpg" }
        ) > 0,
        true,
        "Season-only original_name tail must NOT reject matching base show"
      );
      const jojoBare = await subBox.ctx.resolvePlatformEntryTracked(
        { title: "JOJO的奇妙冒险 不灭钻石", year: "2016", mediaTypeHint: "tv", isAnime: true, isVariety: false },
        60
      );
      assert.equal(jojoBare.match && jojoBare.match.raw.id, 156002, "Secondary search must reject 星尘斗士 and match bare JOJO的奇妙冒险");

      // 15H-2: Concurrent cold static chart pages (Promise.all([p1, p2, p3]) executes 1 fetch flight & returns distinct slices)
      let coldConcBiliCalls = 0;
      const coldConcBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpPost: emptyImdbPost,
        onHttpGet: async (url, reqOpts) => {
          if (url === BILI_URL) {
            coldConcBiliCalls++;
            await delay(20);
            const st = String((reqOpts && reqOpts.params && reqOpts.params.season_type) || "1");
            return {
              status: 200,
              data: {
                code: 0,
                result: {
                  list: Array.from({ length: 25 }, (_, i) => ({
                    title: st === "1" ? `冷并发番_${i}` : `冷并发创_${i}`,
                    year: CUR_YEAR
                  }))
                }
              }
            };
          }
          return emptyDoubanGet(url);
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            const q = String(p.query || "");
            const isJp = q.startsWith("冷并发番_");
            const idx = Number(q.split("_")[1]);
            const id = (isJp ? 157000 : 157100) + idx;
            return {
              results: [{ id, name: q, first_air_date: YEST, popularity: 200 - idx, genre_ids: [16], poster_path: `/p${id}.jpg` }]
            };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], genres: [{ id: 16 }], vote_average: 7.9, vote_count: 40,
              status: "Ended", first_air_date: YEST, last_episode_to_air: { season_number: 1, episode_number: 12, air_date: YEST },
              seasons: [{ season_number: 1, episode_count: 12 }], external_ids: {},
              images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });
      const [concP1, concP2, concP3] = await Promise.all([
        coldConcBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime", page: 1 }),
        coldConcBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime", page: 2 }),
        coldConcBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "anime", page: 3 })
      ]);
      assert.equal(coldConcBiliCalls, 2, `Concurrent cold p1+p2+p3 must execute exactly 1 fetch flight (2 channels), got ${coldConcBiliCalls}`);
      assert.equal(concP1.length, 20);
      assert.equal(concP2.length, 20);
      assert.equal(concP3.length, 10);
      const allConcIds = new Set([...concP1, ...concP2, ...concP3].map((x) => x.id));
      assert.equal(allConcIds.size, 50, "Concurrent cold p1/p2/p3 must return 50 completely disjoint items without sharing p1 slice");

      // 15H-3: Omitted business status codes rejected across all 4 JSON platforms + 15H-5 fallback page-1 failure continuation + 15H-6 string-aware :undefined
      let failDiscoverP1Once = true;
      const omitBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpPost: async (url) => {
          if (url === TENCENT_URL) {
            return { status: 200, data: { data: { module_list_datas: [{ module_datas: [{ item_data_lists: { item_datas: [{ item_params: { cid: "c1", title: "被拒无码剧" } }] } }] }] } } };
          }
          return emptyImdbPost();
        },
        onHttpGet: async (url) => {
          if (url === IQIYI_URL) return { status: 200, data: { data: { items: [{ contents: [{ title: "被拒无码剧", channelId: 2, tags: [CUR_YEAR] }] }] } } };
          if (url === MGTV_URL) return { status: 200, data: { data: { hitDocs: [{ title: "被拒无码剧", year: CUR_YEAR }] } } };
          if (url === BILI_URL) return { status: 200, data: { result: { list: [{ title: "被拒无码剧", year: CUR_YEAR }] } } };
          if (url.startsWith(YOUKU_BASE)) {
            return {
              status: 200,
              data: `<html><script>window.__INITIAL_DATA__ = {"debug": undefined, "moduleList": [{"components": [{"title": "热播", "itemList": [{"title": "笔记:undefined", "action": {"type": "JUMP_TO_SHOW", "extra": {"category": "电视剧"}}}]}]}]};</script></html>`
            };
          }
          return emptyDoubanGet(url);
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            if (p.query === "笔记:undefined") {
              return { results: [{ id: 158001, name: "笔记:undefined", first_air_date: YEST, popularity: 120, genre_ids: [18], poster_path: "/note.jpg" }] };
            }
            return { results: [] };
          }
          if (apiPath === "discover/tv") {
            const pg = Number(p.page || 1);
            if (p.with_networks === "1330" && pg === 1 && failDiscoverP1Once) {
              failDiscoverP1Once = false;
              return null;
            }
            const id = Number(p.with_networks) * 100 + pg;
            return { results: [{ id, name: `Fallback_${id}`, first_air_date: YEST, popularity: 100, origin_country: ["CN"], genre_ids: [18], poster_path: `/p${id}.jpg` }] };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], genres: [{ id: 18 }], vote_average: 7.5, vote_count: 30,
              status: "Ended", first_air_date: YEST, last_episode_to_air: { season_number: 1, episode_number: 8, air_date: YEST },
              seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {},
              images: { backdrops: [], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });

      const qqOmit = await omitBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "tv" });
      const iqOmit = await omitBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" });
      const mgOmit = await omitBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "tv" });
      const blOmit = await omitBox.ctx.cnPlatformCharts({ platform: "bilibili", media_type: "tv" });
      assert.equal(qqOmit[0].id, 200701, "Tencent omitted ret must fall back to with_networks=2007");
      assert.equal(iqOmit[0].id, 133002, "iQIYI omitted code + failed discover p1 must advance to discover p2 (133002)");
      assert.equal(mgOmit[0].id, 163101, "MGTV omitted code must fall back to with_networks=1631");
      assert.equal(blOmit[0].id, 160501, "Bilibili omitted code must fall back to with_networks=1605");
      assert.equal(omitBox.evalInSandbox("PLATFORM_CHART_CACHE.size"), 0, "Omitted status code responses must NOT enter PLATFORM_CHART_CACHE");
      assert.equal(omitBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "Failed discover p1 / omitted code must NOT enter CATEGORY_CACHE");

      // Verify failed discover page 1 was NOT recorded in PLATFORM_TMDB_USED_PAGES (only [2]) and recovers on page 1 retry
      const iqPage1Used = omitBox.evalInSandbox("Array.from(PLATFORM_TMDB_USED_PAGES.get('cnplat:iqiyi:tv')?.pages.get(1)?.tmdbPages || [])");
      assert.ok(!iqPage1Used.includes(1) && iqPage1Used.includes(2), `Expected page 1 recorded TMDB pages to exclude 1 and include 2, got ${JSON.stringify(iqPage1Used)}`);
      omitBox.evalInSandbox("CATEGORY_PAGE_SEEN.clear();");
      const iqRetry = await omitBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 });
      assert.ok(iqRetry.some((x) => x.id === 133001), "Failed discover p1 must NOT be recorded in used pages and must recover on subsequent call");

      // Verify parseYoukuInitialData string-aware :undefined sanitization preserves "笔记:undefined" verbatim
      const ykSanitized = await omitBox.ctx.cnPlatformCharts({ platform: "youku", media_type: "tv" });
      assert.ok(ykSanitized.some((x) => x.id === 158001 && x.title === "笔记:undefined"), "String-aware :undefined sanitization must preserve 笔记:undefined inside JSON string");

      // 15H-4: Tier-0 promotion on shared concurrent flight + mid-flight TMDB_GATE queue promotion
      const promoBox = createVirtualClockSandbox(IOS_JS, {
        startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
        tmdbDelayMs: 500,
        httpDelayMs: 100,
        onHttpPost: async () => ({ status: 404, data: { code: 5000 } }),
        onHttpGet: async (url) => {
          if (url === IQIYI_URL) {
            return { status: 200, data: { code: "A00000", data: { items: [{ contents: [{ title: "共享晋级剧", channelId: 2, tags: ["2026"] }] }] } } };
          }
          if (url === MGTV_URL) {
            return { status: 200, data: { code: 200, data: { hitDocs: [{ title: "普通五级剧", year: "2026" }] } } };
          }
          if (url.includes("subject_suggest")) return { status: 200, data: [] };
          if (url.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
          return { status: 200, data: {} };
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            const id = p.query === "共享晋级剧" ? 159001 : 159002;
            return { results: [{ id, name: p.query, first_air_date: "2026-12-03", popularity: 100, genre_ids: [18], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` }] };
          }
          if (apiPath === "discover/tv") {
            const id = p.with_networks === "1330" ? 159011 : 159012;
            return { results: [{ id, name: `PrioFB_${id}`, first_air_date: "2026-12-03", popularity: 90, origin_country: ["CN"], genre_ids: [18], poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg` }] };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], genres: [{ id: 18 }], vote_average: 7.5, vote_count: 30,
              status: "Ended", first_air_date: "2026-12-03", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2026-12-03" },
              seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {},
              images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          return { results: [] };
        }
      });
      promoBox.evalInSandbox(`
        globalThis.__promoTmdbLog = [];
        const __origTmdbGetSafePromo = tmdbGetSafe;
        tmdbGetSafe = function(apiPath, params, timeoutMs, priority, tag) {
          globalThis.__promoTmdbLog.push({ apiPath, priority, tag });
          return __origTmdbGetSafePromo(apiPath, params, timeoutMs, priority, tag);
        };
      `);
      // Same-tick concurrent cnPlatformCharts + homeBanner on identical iqiyi/tv flightKey
      const sameTickProm = Promise.all([
        promoBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" }),
        promoBox.ctx.homeBanner({ category: "cnPlatformCharts", platform: "iqiyi", media_type: "tv" })
      ]);
      await promoBox.runUntilIdle(30000);
      const [sameRowRes, sameBannerRes] = await sameTickProm;
      assert.ok(sameRowRes.length > 0 && sameBannerRes.length > 0);
      const sameTickLog = promoBox.evalInSandbox("globalThis.__promoTmdbLog");
      assert.equal(sameTickLog.find((x) => x.apiPath === "search/tv").priority, 5, "Same-tick banner join must upgrade search/tv priority from 60 -> 5");
      assert.equal(sameTickLog.find((x) => x.apiPath === "discover/tv").priority, 0, "Same-tick banner join must upgrade discover/tv priority from 60 -> 0");
      assert.equal(sameTickLog.find((x) => x.apiPath === "tv/159001").priority, 10, "Same-tick banner join must upgrade detail priority from 61 -> 10");
      assert.equal(promoBox.evalInSandbox("CN_PLATFORM_FLIGHT_STATE.size"), 0, "CN_PLATFORM_FLIGHT_STATE must clean up after flight completion");

      // Mid-flight queue promotion: saturate TMDB_GATE (14 active), queue Tier-5 mgtv + Tier-5 iqiyi, then join iqiyi via homeBanner -> iqiyi promoted ahead of mgtv!
      promoBox.evalInSandbox("CATEGORY_CACHE.clear(); CATEGORY_PAGE_SEEN.clear(); PLATFORM_TMDB_MATCH_CACHE.clear(); PLATFORM_CHART_CACHE.clear(); TV_DETAIL_CACHE.clear();");
      const midOrder = [];
      promoBox.evalInSandbox(`
        for (let b = 0; b < 14; b++) {
          TMDB_GATE(() => new Promise((r) => setTimeout(r, 800)), 2000, 5000, 1, "blocker");
        }
      `);
      const mgMidProm = promoBox.ctx.cnPlatformCharts({ platform: "mgtv", media_type: "tv" }).then((r) => { midOrder.push("mgtv"); return r; });
      const iqMidProm = promoBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" }).then((r) => { midOrder.push("iqiyi_row"); return r; });
      const bannerMidProm = new Promise((resolve) => {
        promoBox.ctx.setTimeout(() => {
          resolve(promoBox.ctx.homeBanner({ category: "cnPlatformCharts", platform: "iqiyi", media_type: "tv" }).then((r) => { midOrder.push("iqiyi_banner"); return r; }));
        }, 150);
      });
      await promoBox.runUntilIdle(30000);
      await Promise.all([mgMidProm, iqMidProm, bannerMidProm]);
      assert.ok(midOrder.indexOf("iqiyi_row") < midOrder.indexOf("mgtv"), `Mid-flight banner promotion must finish iqiyi ahead of unpromoted mgtv, order=${midOrder}`);
      assert.equal(promoBox.evalInSandbox("CN_PLATFORM_FLIGHT_STATE.size"), 0, "CN_PLATFORM_FLIGHT_STATE must be empty after mid-flight promotion");
    }

    // 15I. Round-3 Medium fixes (disjoint static 20-item slices & dynamic priority getters across mid-flight join)
    {
      // 15I-1: fetchLivePlatformChart returns strictly 20 items per page [0..20), [20..40), [40..60) with 0 overlap
      const sliceBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpPost: emptyImdbPost,
        onHttpGet: async (url, reqOpts) => {
          if (url === BILI_URL) {
            const st = String((reqOpts && reqOpts.params && reqOpts.params.season_type) || "1");
            return {
              status: 200,
              data: {
                code: 0,
                result: {
                  list: Array.from({ length: 30 }, (_, i) => ({
                    title: st === "1" ? `切片日番_${i}` : `切片国创_${i}`,
                    year: CUR_YEAR
                  }))
                }
              }
            };
          }
          if (url === IQIYI_URL) {
            return {
              status: 200,
              data: {
                code: "A00000",
                data: {
                  items: [{ contents: Array.from({ length: 60 }, (_, i) => ({ title: `切片爱奇艺_${i}`, channelId: 2, tags: [CUR_YEAR] })) }]
                }
              }
            };
          }
          return emptyDoubanGet(url);
        }
      });
      const [blS1, blS2, blS3] = await Promise.all([
        sliceBox.ctx.fetchLivePlatformChart("bilibili", "anime", 1, 50),
        sliceBox.ctx.fetchLivePlatformChart("bilibili", "anime", 2, 50),
        sliceBox.ctx.fetchLivePlatformChart("bilibili", "anime", 3, 50)
      ]);
      assert.equal(blS1.items.length, 20);
      assert.equal(blS2.items.length, 20);
      assert.equal(blS3.items.length, 20);
      const blTitles = new Set([...blS1.items, ...blS2.items, ...blS3.items].map((x) => x.title));
      assert.equal(blTitles.size, 60, "Static chart p1/p2/p3 must return 60 completely disjoint items (stride 20, slice 20)");

      const iqS1 = await sliceBox.ctx.fetchLivePlatformChart("iqiyi", "tv", 1, 50);
      const iqS2 = await sliceBox.ctx.fetchLivePlatformChart("iqiyi", "tv", 2, 50);
      const iqS3 = await sliceBox.ctx.fetchLivePlatformChart("iqiyi", "tv", 3, 50);
      assert.equal(iqS1.items.length, 20);
      assert.equal(iqS2.items.length, 20);
      assert.equal(iqS3.items.length, 20);
      assert.equal(iqS1.items[19].title, "切片爱奇艺_19");
      assert.equal(iqS2.items[0].title, "切片爱奇艺_20", "Page 2 must start at index 20 immediately after Page 1's index 19");
      assert.equal(iqS3.items[0].title, "切片爱奇艺_40");

      // 15I-2: Dynamic priority getter evaluation on mid-flight homeBanner join (secondary search, season scan, & Douban precision)
      const dynBox = createVirtualClockSandbox(IOS_JS, {
        startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
        tmdbDelayMs: 400,
        httpDelayMs: 50,
        onHttpPost: async () => ({ status: 404, data: { code: 5000 } }),
        onHttpGet: async (url) => {
          if (url === IQIYI_URL) {
            return {
              status: 200,
              data: {
                code: "A00000",
                data: { items: [{ contents: [{ title: "JOJO的奇妙冒险 不灭钻石", channelId: 4, tags: ["2026"] }] }] }
              }
            };
          }
          if (url.includes("subject_suggest")) {
            return { status: 200, data: [{ id: "1595010", title: "JOJO的奇妙冒险 不灭钻石", year: "2026", episode: "12" }] };
          }
          if (url.includes("subject_abstract")) {
            return { status: 200, data: { subject: { title: "JOJO的奇妙冒险 不灭钻石", rate: "9.1", episodes_count: "12" } } };
          }
          if (url.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
          return { status: 200, data: {} };
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            if (p.query === "JOJO的奇妙冒险 不灭钻石") return { results: [] };
            if (p.query === "JOJO的奇妙冒险") {
              return {
                results: [
                  {
                    id: 159501,
                    name: "JOJO的奇妙冒险 不灭钻石",
                    first_air_date: "2026-12-01",
                    popularity: 150,
                    genre_ids: [16],
                    poster_path: "/jojo_dyn.jpg",
                    backdrop_path: "/jojo_dyn_b.jpg"
                  }
                ]
              };
            }
          }
          if (apiPath === "discover/tv") {
            return {
              results: [
                {
                  id: 159502,
                  name: "动态连载兜底剧",
                  first_air_date: "2026-12-01",
                  popularity: 120,
                  origin_country: ["CN"],
                  genre_ids: [18],
                  poster_path: "/dyn2.jpg",
                  backdrop_path: "/dyn2_b.jpg"
                }
              ]
            };
          }
          if (apiPath === "tv/159501" || apiPath === "tv/159502") {
            const id = Number(apiPath.split("/")[1]);
            return {
              id,
              name: id === 159501 ? "JOJO的奇妙冒险 不灭钻石" : "动态连载兜底剧",
              origin_country: ["CN"],
              genres: [{ id: id === 159501 ? 16 : 18 }],
              vote_average: 8.5,
              vote_count: 50,
              status: "Returning Series",
              first_air_date: "2026-12-01",
              last_episode_to_air: { season_number: 1, episode_number: 5, air_date: "2026-12-03" },
              next_episode_to_air: { season_number: 1, episode_number: 6, air_date: "2026-12-10" },
              seasons: [{ season_number: 1, episode_count: 12 }],
              external_ids: { imdb_id: `tt${id}` },
              images: { backdrops: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/p${id}.jpg`, iso_639_1: null, width: 1000 }] }
            };
          }
          if (/^tv\/15950[12]\/season\/1$/.test(apiPath)) {
            return { episodes: [{ episode_number: 5, air_date: "2026-12-03" }, { episode_number: 6, air_date: "2026-12-10" }] };
          }
          return { results: [] };
        }
      });
      dynBox.evalInSandbox(`
        globalThis.__dynTmdbLog = [];
        globalThis.__dynDbLog = [];
        const __origTmdbDyn = tmdbGetSafe;
        tmdbGetSafe = function(apiPath, params, timeoutMs, priority, tag) {
          globalThis.__dynTmdbLog.push({ apiPath, query: params && params.query, priority, tag });
          return __origTmdbDyn(apiPath, params, timeoutMs, priority, tag);
        };
        const __origDbDyn = doubanRequestRaw;
        doubanRequestRaw = function(method, url, body, headers, timeoutMs, priority, tag) {
          globalThis.__dynDbLog.push({ method, url, priority, tag });
          return __origDbDyn(method, url, body, headers, timeoutMs, priority, tag);
        };
      `);
      const dynRowProm = dynBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" });
      const dynBannerProm = new Promise((resolve) => {
        // Trigger homeBanner at t=150ms while primary search/tv (started at t=50ms, finishes t=450ms) is still in flight
        dynBox.ctx.setTimeout(() => {
          resolve(dynBox.ctx.homeBanner({ category: "cnPlatformCharts", platform: "iqiyi", media_type: "tv" }));
        }, 150);
      });
      await dynBox.runUntilIdle(30000);
      const [dynRowRes, dynBannerRes] = await Promise.all([dynRowProm, dynBannerProm]);
      assert.ok(dynRowRes.length >= 2 && dynBannerRes.length >= 2);
      const dynTmdbLog = dynBox.evalInSandbox("globalThis.__dynTmdbLog");
      const dynDbLog = dynBox.evalInSandbox("globalThis.__dynDbLog");
      const searchEntries = dynTmdbLog.filter((x) => x.apiPath === "search/tv");
      assert.equal(searchEntries.length, 2, "Must execute primary + secondary search/tv");
      assert.equal(searchEntries[0].priority, 60, "Primary search/tv started at Tier-5 priority 60");
      assert.equal(searchEntries[1].priority, 5, "Secondary search/tv after mid-flight banner join must dynamically evaluate priority to Tier-0 (5)");
      assert.equal(dynTmdbLog.find((x) => x.apiPath === "tv/159501/season/1").priority, 10, "Follow-up season scan must use promoted Tier-0 priority 10");
      assert.ok(dynDbLog.some((x) => x.url.includes("subject_abstract") && x.priority === 100), "Douban precision after mid-flight banner join must use promoted Tier-0 priority 100");

      // Direct mid-call getter flip test inside fetchTvDetailInfo (tv detail -> season scan) & fetchDoubanPrecision (IMDb -> suggest/abstract)
      dynBox.evalInSandbox("globalThis.__dynTmdbLog = []; globalThis.__dynDbLog = []; TV_DETAIL_CACHE.clear(); DOUBAN_ITEM_CACHE.clear(); PERSIST_SCORE_MAP.clear();");
      let midCallTier = 5;
      const tvDirectProm = dynBox.ctx.fetchTvDetailInfo(159501, { priority: () => (midCallTier === 0 ? 10 : 61), tag: "det:flip" });
      const dbDirectProm = dynBox.ctx.fetchDoubanPrecision({
        title: "JOJO的奇妙冒险 不灭钻石",
        origTitle: "",
        tmdbId: 159501,
        imdbId: "tt159501",
        firstYear: "2026",
        latestYear: "2026",
        mediaType: "tv",
        seasonNum: 1,
        needEp: true,
        priority: () => (midCallTier === 0 ? 100 : 150),
        tag: "prec:flip"
      });
      dynBox.ctx.setTimeout(() => { midCallTier = 0; }, 100); // Flips during first 400ms tv detail & 50ms IMDb/weixin stage
      await dynBox.runUntilIdle(30000);
      await Promise.all([tvDirectProm, dbDirectProm]);
      const flipTmdb = dynBox.evalInSandbox("globalThis.__dynTmdbLog");
      const flipDb = dynBox.evalInSandbox("globalThis.__dynDbLog");
      assert.equal(flipTmdb.find((x) => x.apiPath === "tv/159501").priority, 61, "Initial tv/159501 detail started at 61");
      assert.equal(flipTmdb.find((x) => x.apiPath === "tv/159501/season/1").priority, 10, "Follow-up season scan must re-read getter and get 10");
      assert.equal(flipDb.find((x) => x.method === "POST").priority, 150, "Initial IMDb POST started at 150");
      assert.ok(flipDb.some((x) => x.url.includes("subject_abstract") && x.priority === 100), "Follow-up subject_abstract must re-read getter and get 100");
    }

    // 15J. Round-4 multi-caller shared-flight priority inheritance (FLIGHT_PRIO_REGISTRY) & queue preemption
    {
      // 15J-1: Cross-row shared inner flights (iqiyi/all starts ptmdb:/tv:/dbp: at Tier 5 -> iqiyi/tv joins -> homeBanner promotes iqiyi/tv)
      const crossRowBox = createVirtualClockSandbox(IOS_JS, {
        startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
        tmdbDelayMs: 400,
        httpDelayMs: 50,
        onHttpPost: async () => ({ status: 404, data: { code: 5000 } }),
        onHttpGet: async (url) => {
          if (url === IQIYI_URL) {
            return {
              status: 200,
              data: {
                code: "A00000",
                data: { items: [{ contents: [{ title: "星汉灿烂 月升沧海", channelId: 2, tags: ["2026"] }] }] }
              }
            };
          }
          if (url.includes("subject_suggest")) {
            return { status: 200, data: [{ id: "2595010", title: "星汉灿烂 月升沧海", year: "2026", episode: "12" }] };
          }
          if (url.includes("subject_abstract")) {
            return { status: 200, data: { subject: { title: "星汉灿烂 月升沧海", rate: "8.8", episodes_count: "12" } } };
          }
          if (url.includes("search/weixin")) return { status: 200, data: { subjects: { items: [] } } };
          return { status: 200, data: {} };
        },
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            if (p.query === "星汉灿烂 月升沧海") return { results: [] };
            if (p.query === "星汉灿烂") {
              return {
                results: [
                  {
                    id: 259501,
                    name: "星汉灿烂 月升沧海",
                    first_air_date: "2026-12-01",
                    popularity: 150,
                    genre_ids: [18],
                    poster_path: "/xh_p.jpg",
                    backdrop_path: "/xh_b.jpg"
                  }
                ]
              };
            }
          }
          if (apiPath === "discover/tv") return { results: [] };
          if (apiPath === "tv/259501") {
            return {
              id: 259501,
              name: "星汉灿烂 月升沧海",
              origin_country: ["CN"],
              genres: [{ id: 18 }],
              vote_average: 8.6,
              vote_count: 60,
              status: "Returning Series",
              first_air_date: "2026-12-01",
              last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2026-12-03" },
              next_episode_to_air: { season_number: 1, episode_number: 11, air_date: "2026-12-10" },
              seasons: [{ season_number: 1, episode_count: 27 }],
              external_ids: { imdb_id: "tt259501" },
              images: { backdrops: [{ file_path: "/xh_b.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/xh_p.jpg", iso_639_1: null, width: 1000 }] }
            };
          }
          if (apiPath === "tv/259501/season/1") {
            return { episodes: [{ episode_number: 10, air_date: "2026-12-03" }, { episode_number: 11, air_date: "2026-12-10" }] };
          }
          return { results: [] };
        }
      });
      crossRowBox.evalInSandbox(`
        globalThis.__crTmdbLog = [];
        globalThis.__crDbLog = [];
        const __origCrTmdb = tmdbGetSafe;
        tmdbGetSafe = function(apiPath, params, timeoutMs, priority, tag) {
          globalThis.__crTmdbLog.push({ apiPath, query: params && params.query, priority, tag });
          return __origCrTmdb(apiPath, params, timeoutMs, priority, tag);
        };
        const __origCrDb = doubanRequestRaw;
        doubanRequestRaw = function(method, url, body, headers, timeoutMs, priority, tag) {
          globalThis.__crDbLog.push({ method, url, priority, tag });
          return __origCrDb(method, url, body, headers, timeoutMs, priority, tag);
        };
      `);
      const rowAllProm = crossRowBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all" });
      const rowTvProm = new Promise((resolve) => {
        crossRowBox.ctx.setTimeout(() => {
          resolve(crossRowBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv" }));
        }, 80);
      });
      const bannerTvProm = new Promise((resolve) => {
        crossRowBox.ctx.setTimeout(() => {
          resolve(crossRowBox.ctx.homeBanner({ category: "cnPlatformCharts", platform: "iqiyi", media_type: "tv" }));
        }, 200);
      });
      await crossRowBox.runUntilIdle(30000);
      const [rowAllRes, rowTvRes, bannerTvRes] = await Promise.all([rowAllProm, rowTvProm, bannerTvProm]);
      assert.equal(rowAllRes.length, 1);
      assert.equal(rowAllRes[0].id, "tv.259501");
      assert.equal(rowTvRes.length, 1);
      assert.equal(rowTvRes[0].id, 259501);
      assert.equal(bannerTvRes.length, 1);
      assert.equal(bannerTvRes[0].id, 259501);

      const crTmdb = crossRowBox.evalInSandbox("globalThis.__crTmdbLog");
      const crDb = crossRowBox.evalInSandbox("globalThis.__crDbLog");
      const crSearches = crTmdb.filter((x) => x.apiPath === "search/tv");
      assert.equal(crSearches.length, 2, "Shared ptmdb: must execute search/tv only once for primary + once for bare-series");
      assert.equal(crSearches[0].priority, 60, "Initial primary search/tv from iqiyi/all started at Tier-5 (60)");
      assert.equal(crSearches[1].priority, 5, "Shared ptmdb: bare-series search/tv must inherit promoted iqiyi/tv Tier-0 priority (5)");
      assert.ok(String(crSearches[1].tag || "").startsWith("ptmdb:"), "Shared ptmdb: must tag with innerKey");
      assert.equal(crTmdb.find((x) => x.apiPath === "tv/259501").priority, 10, "Shared tv: already-promoted iqiyi/tv joins tv/259501 before TMDB dispatch and promotes it to Tier-0 (10)");
      assert.equal(crTmdb.find((x) => x.apiPath === "tv/259501/season/1").priority, 10, "Shared tv: season scan must inherit iqiyi/tv Tier-0 priority (10)");
      assert.equal(crDb.filter((x) => x.method === "POST").length, 1, "Shared dbp: must run IMDb POST only once across iqiyi/all + iqiyi/tv");
      assert.equal(crDb.find((x) => x.method === "POST").priority, 150, "Shared dbp: iqiyi/all started IMDb POST at Tier-5 (150) one macrotask ahead of iqiyi/tv fallback");
      assert.ok(crDb.some((x) => x.url.includes("subject_abstract") && x.priority === 100), "Shared dbp: subject_abstract must inherit iqiyi/tv Tier-0 priority (100)");

      // Direct mid-flight tv: join (Tier-5 starts tv/259501 at 61 -> Tier-0 joins at t=25ms -> season scan inherits 10)
      crossRowBox.evalInSandbox("globalThis.__crTmdbLog = []; TV_DETAIL_CACHE.clear();");
      const tvJoinTier5Prom = crossRowBox.ctx.fetchTvDetailInfo(259501, { priority: () => 61 });
      const tvJoinTier0Prom = new Promise((resolve) => {
        crossRowBox.ctx.setTimeout(() => {
          resolve(crossRowBox.ctx.fetchTvDetailInfo(259501, { priority: () => 10 }));
        }, 25);
      });
      await crossRowBox.runUntilIdle(30000);
      await Promise.all([tvJoinTier5Prom, tvJoinTier0Prom]);
      const midTvLog = crossRowBox.evalInSandbox("globalThis.__crTmdbLog");
      assert.equal(midTvLog.find((x) => x.apiPath === "tv/259501").priority, 61, "Tier-5 tv: initial tv/259501 detail started at 61 before Tier-0 joined");
      assert.equal(midTvLog.find((x) => x.apiPath === "tv/259501/season/1").priority, 10, "Mid-flight Tier-0 join on tv: must upgrade follow-up season/1 to 10");

      // Direct same-tick shared dbp: join during readPersistedScore -> IMDb POST itself inherits 100
      crossRowBox.evalInSandbox("globalThis.__crDbLog = []; DOUBAN_ITEM_CACHE.clear(); PERSIST_SCORE_MAP.clear();");
      const sameDbProms = Promise.all([
        crossRowBox.ctx.fetchDoubanPrecision({
          title: "星汉灿烂 月升沧海",
          origTitle: "",
          tmdbId: 259508,
          imdbId: "tt259508",
          firstYear: "2026",
          latestYear: "2026",
          mediaType: "tv",
          seasonNum: 1,
          needEp: true,
          priority: () => 150
        }),
        crossRowBox.ctx.fetchDoubanPrecision({
          title: "星汉灿烂 月升沧海",
          origTitle: "",
          tmdbId: 259508,
          imdbId: "tt259508",
          firstYear: "2026",
          latestYear: "2026",
          mediaType: "tv",
          seasonNum: 1,
          needEp: true,
          priority: () => 100
        })
      ]);
      await crossRowBox.runUntilIdle(30000);
      await sameDbProms;
      const sameDbLog = crossRowBox.evalInSandbox("globalThis.__crDbLog");
      assert.equal(sameDbLog.filter((x) => x.method === "POST").length, 1);
      assert.equal(sameDbLog.find((x) => x.method === "POST").priority, 100, "Same-tick shared dbp: IMDb POST must inherit Tier-0 priority (100)");

      // Direct mid-flight dbp: join (Tier-5 starts IMDb POST at 150 -> Tier-0 joins at t=25ms -> subject_abstract inherits 100)
      crossRowBox.evalInSandbox("globalThis.__crDbLog = []; DOUBAN_ITEM_CACHE.clear(); PERSIST_SCORE_MAP.clear();");
      const dbJoinTier5Prom = crossRowBox.ctx.fetchDoubanPrecision({
        title: "星汉灿烂 月升沧海",
        origTitle: "",
        tmdbId: 259509,
        imdbId: "tt259509",
        firstYear: "2026",
        latestYear: "2026",
        mediaType: "tv",
        seasonNum: 1,
        needEp: true,
        priority: () => 150
      });
      const dbJoinTier0Prom = new Promise((resolve) => {
        crossRowBox.ctx.setTimeout(() => {
          resolve(crossRowBox.ctx.fetchDoubanPrecision({
            title: "星汉灿烂 月升沧海",
            origTitle: "",
            tmdbId: 259509,
            imdbId: "tt259509",
            firstYear: "2026",
            latestYear: "2026",
            mediaType: "tv",
            seasonNum: 1,
            needEp: true,
            priority: () => 100
          }));
        }, 25);
      });
      await crossRowBox.runUntilIdle(30000);
      await Promise.all([dbJoinTier5Prom, dbJoinTier0Prom]);
      const midDbLog = crossRowBox.evalInSandbox("globalThis.__crDbLog");
      assert.equal(midDbLog.filter((x) => x.method === "POST").length, 1);
      assert.equal(midDbLog.find((x) => x.method === "POST").priority, 150, "Tier-5 dbp: IMDb POST started at 150 before Tier-0 joined");
      assert.ok(midDbLog.some((x) => x.url.includes("subject_abstract") && x.priority === 100), "Mid-flight Tier-0 join on dbp: must upgrade follow-up subject_abstract to 100");

      assert.equal(crossRowBox.evalInSandbox("FLIGHT_PRIO_REGISTRY.size"), 0, "FLIGHT_PRIO_REGISTRY must be empty after settlement");
      assert.equal(crossRowBox.evalInSandbox("IN_FLIGHT.size"), 0, "IN_FLIGHT must be empty after settlement");
      assert.equal(crossRowBox.evalInSandbox("CN_PLATFORM_FLIGHT_STATE.size"), 0, "CN_PLATFORM_FLIGHT_STATE must be empty after settlement");

      // 15J-2: Semaphore queue preemption on TMDB_GATE (mdet:), DOUBAN_GATE (dbp:), and CN_PLATFORM_SEM (pf:)
      const preemptBox = createVirtualClockSandbox(IOS_JS, {
        startMs: Date.UTC(2026, 11, 5, 12, 0, 0),
        tmdbDelayMs: 400,
        httpDelayMs: 400,
        onHttpPost: async () => ({ status: 404, data: { code: 5000 } }),
        onHttpGet: async (url) => {
          if (url === IQIYI_URL) {
            return {
              status: 200,
              data: {
                code: "A00000",
                data: { items: [{ contents: [{ title: "队列抢占剧集", channelId: 2, tags: ["2026"] }] }] }
              }
            };
          }
          if (url.includes("search/weixin")) {
            return {
              status: 200,
              data: { subjects: { items: [{ target: { id: "770020", type: "movie", title: "抢占测试电影", year: "2026", rating: { value: 8.5 } } }] } }
            };
          }
          return { status: 200, data: {} };
        },
        onTmdbGet: async (apiPath) => {
          if (apiPath === "movie/77001") {
            return { id: 77001, title: "抢占电影", release_date: "2026-12-01", external_ids: { imdb_id: "tt77001" }, images: { backdrops: [], posters: [] } };
          }
          if (apiPath === "movie/77999") return null;
          if (apiPath === "tv/77003") {
            return {
              id: 77003,
              name: "缓存测试剧",
              first_air_date: "2026-12-01",
              status: "Ended",
              last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2026-12-02" },
              seasons: [{ season_number: 1, episode_count: 8 }],
              images: { backdrops: [], posters: [] }
            };
          }
          if (apiPath === "search/tv") {
            return { results: [{ id: 77003, name: "缓存测试剧", first_air_date: "2026-12-01", popularity: 99, poster_path: "/c.jpg" }] };
          }
          return { results: [] };
        }
      });
      preemptBox.evalInSandbox(`
        globalThis.__preemptTmdbOrder = [];
        globalThis.__preemptHttpOrder = [];
        const __origWgTmdb = Widget.tmdb.get;
        Widget.tmdb.get = function(p, o) {
          globalThis.__preemptTmdbOrder.push(p);
          return __origWgTmdb.call(this, p, o);
        };
        const __origWgHttpGet = Widget.http.get;
        Widget.http.get = function(url, o) {
          globalThis.__preemptHttpOrder.push(url);
          return __origWgHttpGet.call(this, url, o);
        };
        for (let b = 0; b < 14; b++) {
          TMDB_GATE(() => Widget.tmdb.get("movie/" + (99000 + b), { params: {} }), 5000, 10000, 1, "blocker");
        }
      `);
      let mdetP1, mdetP2, wait40P;
      preemptBox.ctx.setTimeout(() => { wait40P = preemptBox.ctx.tmdbGetSafe("movie/99400", {}, 5000, 40, "wait40"); }, 20);
      preemptBox.ctx.setTimeout(() => { mdetP1 = preemptBox.ctx.fetchMovieDetailInfo(77001, { priority: 61 }); }, 30);
      preemptBox.ctx.setTimeout(() => { mdetP2 = preemptBox.ctx.fetchMovieDetailInfo(77001, { priority: 10 }); }, 60);
      await preemptBox.runUntilIdle(30000);
      await Promise.all([wait40P, mdetP1, mdetP2]);
      const tmdbOrder = Array.from(preemptBox.evalInSandbox("globalThis.__preemptTmdbOrder"));
      assert.ok(tmdbOrder.includes("movie/77001") && tmdbOrder.includes("movie/99400"));
      assert.ok(tmdbOrder.indexOf("movie/77001") < tmdbOrder.indexOf("movie/99400"), `Promoted mdet:77001 must preempt prio-40 movie/99400 in TMDB_GATE, order=${tmdbOrder}`);

      // DOUBAN_GATE queue preemption on dbp:
      preemptBox.evalInSandbox(`
        globalThis.__preemptHttpOrder = [];
        DOUBAN_ITEM_CACHE.clear();
        PERSIST_SCORE_MAP.clear();
        for (let b = 0; b < 5; b++) {
          DOUBAN_GATE(() => Widget.http.get("https://movie.douban.com/fill/" + b), 5000, 10000, 10, "dbfill");
        }
      `);
      let dbWaitP, dbP1, dbP2;
      preemptBox.ctx.setTimeout(() => { dbWaitP = preemptBox.ctx.doubanRequestRaw("GET", "https://movie.douban.com/wait140", null, {}, 5000, 140, "dbwait140"); }, 20);
      preemptBox.ctx.setTimeout(() => {
        dbP1 = preemptBox.ctx.fetchDoubanPrecision({ title: "抢占测试电影", tmdbId: 77002, mediaType: "movie", firstYear: "2026", priority: 150 });
      }, 30);
      preemptBox.ctx.setTimeout(() => {
        dbP2 = preemptBox.ctx.fetchDoubanPrecision({ title: "抢占测试电影", tmdbId: 77002, mediaType: "movie", firstYear: "2026", priority: 100 });
      }, 60);
      await preemptBox.runUntilIdle(30000);
      await Promise.all([dbWaitP, dbP1, dbP2]);
      const dbOrder = Array.from(preemptBox.evalInSandbox("globalThis.__preemptHttpOrder"));
      const wxIdx = dbOrder.findIndex((u) => u.includes("rexxar/api/v2/search/weixin"));
      const dbWaitIdx = dbOrder.indexOf("https://movie.douban.com/wait140");
      assert.ok(wxIdx >= 0 && dbWaitIdx >= 0 && wxIdx < dbWaitIdx, `Promoted dbp: must preempt prio-140 wait140 in DOUBAN_GATE, order=${dbOrder}`);

      // CN_PLATFORM_SEM queue preemption on pf:
      preemptBox.evalInSandbox(`
        globalThis.__preemptHttpOrder = [];
        PLATFORM_CHART_CACHE.clear();
        for (let b = 0; b < 3; b++) {
          CN_PLATFORM_SEM(() => Widget.http.get("https://fill.platform.test/" + b), 5000, 10000, 10, "pffill");
        }
      `);
      let pfWaitP, pfP1, pfP2;
      preemptBox.ctx.setTimeout(() => { pfWaitP = preemptBox.ctx.platformHttpGet("https://wait.platform.test/prio30", {}, 5000, 30, "pfwait30"); }, 20);
      preemptBox.ctx.setTimeout(() => { pfP1 = preemptBox.ctx.fetchLivePlatformChart("iqiyi", "tv", 1, () => 50); }, 30);
      preemptBox.ctx.setTimeout(() => { pfP2 = preemptBox.ctx.fetchLivePlatformChart("iqiyi", "tv", 1, () => 0); }, 60);
      await preemptBox.runUntilIdle(30000);
      await Promise.all([pfWaitP, pfP1, pfP2]);
      const pfOrder = Array.from(preemptBox.evalInSandbox("globalThis.__preemptHttpOrder"));
      const iqIdx = pfOrder.indexOf(IQIYI_URL);
      const pfWaitIdx = pfOrder.indexOf("https://wait.platform.test/prio30");
      assert.ok(iqIdx >= 0 && pfWaitIdx >= 0 && iqIdx < pfWaitIdx, `Promoted pf: must preempt prio-30 wait in CN_PLATFORM_SEM, order=${pfOrder}`);

      // 15J-3: readFlightPriority non-clamping, cache-hit non-insertion, and null/settlement cleanup
      const nonClampResult = preemptBox.evalInSandbox(`
        (() => {
          const out = {
            missingFb10: readFlightPriority("unit:missing", 10),
            missingBadFb: readFlightPriority("unit:missing", "bad")
          };
          registerFlightCaller("unit:noclamp", () => 60, null, null);
          registerFlightCaller("unit:noclamp", () => { throw new Error("boom"); }, null, null);
          registerFlightCaller("unit:noclamp", () => NaN, null, null);
          out.withFb10 = readFlightPriority("unit:noclamp", 10);
          out.withFb130 = readFlightPriority("unit:noclamp", 130);
          FLIGHT_PRIO_REGISTRY.delete("unit:noclamp");
          return out;
        })()
      `);
      assert.equal(nonClampResult.missingFb10, 10);
      assert.equal(nonClampResult.missingBadFb, 60);
      assert.equal(nonClampResult.withFb10, 60, "readFlightPriority must NEVER clamp Tier-5 flight down to lower fallback=10");
      assert.equal(nonClampResult.withFb130, 60);

      // Populate remaining caches (TV_DETAIL_CACHE & PLATFORM_TMDB_MATCH_CACHE), then verify cache hits never insert into FLIGHT_PRIO_REGISTRY
      const tvWarmProm = preemptBox.ctx.fetchTvDetailInfo(77003, { priority: 61 });
      const ptmdbWarmProm = preemptBox.ctx.resolvePlatformEntryTracked({ title: "缓存测试剧", mediaTypeHint: "tv", year: "2026" }, () => 60);
      const failDetProm = preemptBox.ctx.fetchMovieDetailInfo(77999, { priority: 61 });
      await preemptBox.runUntilIdle(30000);
      assert.equal(await failDetProm, null, "Failed movie detail returns null");
      await Promise.all([tvWarmProm, ptmdbWarmProm]);

      const regSizeOnCacheHits = preemptBox.evalInSandbox(`
        (() => {
          FLIGHT_PRIO_REGISTRY.clear();
          fetchLivePlatformChart("iqiyi", "tv", 1, () => 0);
          resolvePlatformEntryTracked({ title: "缓存测试剧", mediaTypeHint: "tv", year: "2026" }, () => 5);
          fetchTvDetailInfo(77003, { priority: 10 });
          fetchMovieDetailInfo(77001, { priority: 10 });
          fetchDoubanPrecision({ title: "抢占测试电影", tmdbId: 77002, mediaType: "movie", firstYear: "2026", priority: 100 });
          return FLIGHT_PRIO_REGISTRY.size;
        })()
      `);
      await preemptBox.runUntilIdle(30000);
      assert.equal(regSizeOnCacheHits, 0, "Cache hits on all 5 cached functions must return early before touching FLIGHT_PRIO_REGISTRY");
      assert.equal(preemptBox.evalInSandbox("FLIGHT_PRIO_REGISTRY.size"), 0);
      assert.equal(preemptBox.evalInSandbox("IN_FLIGHT.size"), 0);
    }
  }

  // --------------------------------------------------------------------------
  // 16. v1.4.4 official Rex protocol alignment & template hardening regressions (16A-16G)
  // --------------------------------------------------------------------------
  {
    const { execFileSync } = require("child_process");

    // 16A (H1 + H2 + H3): Official Widget.http.request (no setTimeout, statusCode & non-2xx throw, sec timeout, decodable)
    {
      const capturedReqs = [];
      let dbMode = "throw403";
      let imdbPostCount = 0;
      const officialCtx = {
        Promise, Map, Set, Array, String, Number, Boolean, RegExp, Object, Math, Date, JSON, Error,
        URL, encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isNaN, isFinite,
        console: { log() {}, warn() {}, error() {} },
        Widget: {
          tmdb: { async get() { return { results: [] }; } },
          storage: { async get() { return null; }, async set() {}, async remove() {} },
          http: {
            async request(req) {
              capturedReqs.push(req);
              if (req.url.includes("/v2/movie/imdb/")) {
                imdbPostCount++;
                if (req.url.includes("tt9010099")) {
                  return {
                    statusCode: 200,
                    data: { id: "555099", title: "ValidImdb99", rating: { average: "8.4", numRaters: 5000 } }
                  };
                }
                throw new Error("HTTP 404: not found");
              }
              if (req.url.includes("douban.com")) {
                if (dbMode === "throw403") throw new Error("HTTP 403: forbidden");
                if (dbMode === "throw429") throw new Error("HTTP 429: too many requests");
                if (req.url.includes("subject_suggest")) return { statusCode: 200, data: [] };
                return { statusCode: 200, data: { subjects: { items: [] } } };
              }
              if (req.url.includes("youku.com")) {
                return { statusCode: 200, data: "<html>window.__INITIAL_DATA__ = {};</html>" };
              }
              return { statusCode: 200, data: { ret: 0, data: { module_list_datas: [] } } };
            }
          }
        }
      };
      vm.createContext(officialCtx);
      vm.runInContext(fs.readFileSync(IOS_JS, "utf8"), officialCtx);

      // H1a: 25 concurrent GET hitting HTTP 403 throw
      const r403 = await Promise.all(
        Array.from({ length: 25 }, (_, idx) =>
          officialCtx.doubanRequestRaw("GET", `https://m.douban.com/rexxar/api/v2/search/weixin?q=b403_${idx}`, null, null, 2600, 100)
        )
      );
      const dbCalls403 = capturedReqs.filter((r) => r.url.includes("douban.com")).length;
      assert.ok(dbCalls403 <= 5, `H1a: 25 concurrent 403 throws must trip backoff with <=5 HTTP calls, got ${dbCalls403}`);
      assert.ok(r403.some((x) => x.rateLimited === true) && r403.slice(5).every((x) => x.rateLimited === true));
      assert.ok(vm.runInContext("DOUBAN_GET_BACKOFF_UNTIL > Date.now()", officialCtx), "H1a: backoff must be armed");

      // H1b: 25 concurrent GET hitting HTTP 429 throw
      vm.runInContext("DOUBAN_GET_BACKOFF_UNTIL = 0; DOUBAN_GET_LIMIT_STREAK = 0;", officialCtx);
      dbMode = "throw429";
      const before429 = capturedReqs.filter((r) => r.url.includes("douban.com")).length;
      const r429 = await Promise.all(
        Array.from({ length: 25 }, (_, idx) =>
          officialCtx.doubanRequestRaw("GET", `https://m.douban.com/rexxar/api/v2/search/weixin?q=b429_${idx}`, null, null, 2600, 100)
        )
      );
      const dbCalls429 = capturedReqs.filter((r) => r.url.includes("douban.com")).length - before429;
      assert.ok(dbCalls429 <= 5, `H1b: 25 concurrent 429 throws must emit <=5 calls, got ${dbCalls429}`);
      assert.ok(r429.slice(5).every((x) => x.rateLimited === true));

      // H2: 5 consecutive IMDb POST HTTP 404 throws must NOT trip circuit breaker; 6th succeeds
      vm.runInContext("DOUBAN_GET_BACKOFF_UNTIL = 0; DOUBAN_GET_LIMIT_STREAK = 0; IMDB_POST_FAIL_STREAK = 0; IMDB_POST_CIRCUIT_UNTIL = 0;", officialCtx);
      dbMode = "ok";
      for (let i = 0; i < 5; i++) {
        await officialCtx.fetchDoubanPrecision({
          title: `MissingFilm${i}`,
          origTitle: `MissingFilm${i}`,
          tmdbId: 90100 + i,
          imdbId: `tt901000${i}`,
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
      }
      assert.equal(imdbPostCount, 5);
      assert.equal(vm.runInContext("IMDB_POST_FAIL_STREAK", officialCtx), 0, "H2: HTTP 404 throw must not increment IMDB_POST_FAIL_STREAK");
      assert.equal(vm.runInContext("IMDB_POST_CIRCUIT_UNTIL", officialCtx), 0, "H2: HTTP 404 throw must not open IMDb circuit breaker");

      const ok6 = await officialCtx.fetchDoubanPrecision({
        title: "ValidImdb99",
        origTitle: "ValidImdb99",
        tmdbId: 90199,
        imdbId: "tt9010099",
        firstYear: CUR_YEAR,
        latestYear: CUR_YEAR,
        mediaType: "movie"
      });
      assert.equal(imdbPostCount, 6, "H2: 6th IMDb POST after 5x 404 must still execute");
      assert.equal(ok6 && ok6.score, 8.4);

      // H3a: timeout in integer seconds + decodable flag
      await officialCtx.platformHttpGet("https://www.youku.com/ku/webtv", { responseType: "text" }, 5500, 50, "h3yk");
      await officialCtx.platformHttpPost("https://pbaccess.video.qq.com/trpc", "{}", {}, 5500, 50, "h3tx");
      const ykReq = capturedReqs.find((r) => r.url.includes("youku.com"));
      const txReq = capturedReqs.find((r) => r.url.includes("qq.com"));
      const dbPostReq = capturedReqs.find((r) => r.url.includes("/v2/movie/imdb/"));
      const dbGetReq = capturedReqs.find((r) => r.url.includes("douban.com") && r.method === "GET");
      assert.ok(ykReq && ykReq.timeout === 6 && ykReq.decodable === false, `H3a: Youku request invalid: ${JSON.stringify(ykReq)}`);
      assert.ok(txReq && txReq.timeout === 6 && txReq.decodable === true, `H3a: Tencent request invalid: ${JSON.stringify(txReq)}`);
      assert.ok(dbPostReq && dbPostReq.timeout === 3 && dbGetReq && dbGetReq.timeout === 3, "H3a: Douban timeout must be 3s");

      // H2b: Slow 2600ms HTTP 404 under setTimeout environment must NOT time out at 2500ms or trip circuit
      {
        const h2SlowBox = createVirtualClockSandbox(IOS_JS, { startMs: Date.UTC(2026, 5, 1, 12, 0, 0) });
        let slow404Count = 0;
        h2SlowBox.ctx.Widget.http.request = (req) => new Promise((resolve, reject) => {
          h2SlowBox.ctx.setTimeout(() => {
            if (req.url.includes("/v2/movie/imdb/")) {
              slow404Count++;
              reject(new Error("HTTP 404: not found"));
            } else {
              resolve({ statusCode: 200, data: req.url.includes("subject_suggest") ? [] : { subjects: { items: [] } } });
            }
          }, 2600);
        });
        for (let i = 0; i < 4; i++) {
          const fp = h2SlowBox.ctx.fetchDoubanPrecision({
            title: `Slow404Film${i}`,
            origTitle: `Slow404Film${i}`,
            tmdbId: 90200 + i,
            imdbId: `tt902000${i}`,
            firstYear: CUR_YEAR,
            latestYear: CUR_YEAR,
            mediaType: "movie"
          });
          await h2SlowBox.runUntilIdle(30000);
          await fp;
        }
        assert.equal(slow404Count, 4);
        assert.equal(h2SlowBox.evalInSandbox("IMDB_POST_FAIL_STREAK"), 0, "H2b: 2600ms 404 under setTimeout must not trip streak");
        assert.equal(h2SlowBox.evalInSandbox("IMDB_POST_CIRCUIT_UNTIL"), 0, "H2b: 2600ms 404 under setTimeout must not trip 30m circuit");
      }

      // H3b: Virtual-clock 19.9s slow CN platform request must NOT leak concurrency > 3 past 9s
      let slowActive = 0;
      const slowSemBox = createVirtualClockSandbox(IOS_JS, {
        httpDelayMs: 19900,
        onHttpGet: () => {
          slowActive++;
          return { status: 200, data: {} };
        }
      });
      const pSlow1 = Promise.all([
        slowSemBox.ctx.platformHttpGet("https://mesh.if.iqiyi.com/a1", {}, 5500, 10, "s1"),
        slowSemBox.ctx.platformHttpGet("https://mesh.if.iqiyi.com/a2", {}, 5500, 10, "s2"),
        slowSemBox.ctx.platformHttpGet("https://mesh.if.iqiyi.com/a3", {}, 5500, 10, "s3")
      ]);
      slowSemBox.evalInSandbox("setTimeout(() => { globalThis.__tick10 = true; }, 10000)");
      await slowSemBox.runUntilIdle(10000);
      assert.equal(slowSemBox.evalInSandbox("globalThis.__tick10"), true);
      const pSlow2 = Promise.all([
        slowSemBox.ctx.platformHttpGet("https://mesh.if.iqiyi.com/b1", {}, 5500, 10, "s4"),
        slowSemBox.ctx.platformHttpGet("https://mesh.if.iqiyi.com/b2", {}, 5500, 10, "s5"),
        slowSemBox.ctx.platformHttpGet("https://mesh.if.iqiyi.com/b3", {}, 5500, 10, "s6")
      ]);
      await slowSemBox.runUntilIdle(50000);
      await Promise.all([pSlow1, pSlow2]);
      const semStatsH3 = slowSemBox.evalInSandbox("CN_PLATFORM_SEM.stats()");
      assert.equal(semStatsH3.maxActive, 3);
      assert.equal(slowSemBox.stats().dbMax, 3, `H3b: underlying HTTP peak concurrency dbMax must remain 3 (not 6), got ${slowSemBox.stats().dbMax}`);
      assert.equal(slowActive, 6, `H3b: all 6 underlying requests must eventually execute, got ${slowActive}`);
    }

    // 16B (H4): Cross-VM stateless pagination (all 4 scenarios) & >20 page non-wrapping
    {
      const mkH4Sandbox = () => createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 500, data: {} } : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath, params) => {
          if (apiPath === "discover/movie") {
            const p = Number(params.page || 1);
            return {
              results: Array.from({ length: 20 }, (_, idx) => ({
                id: 200000 + p * 100 + idx,
                title: `国片P${p}_${idx}`,
                original_title: `CNM_${p}_${idx}`,
                release_date: TODAY,
                genre_ids: [18],
                popularity: 100 - idx,
                vote_average: 7.6,
                vote_count: 50,
                poster_path: `/m_${p}_${idx}.jpg`
              }))
            };
          }
          if (/^movie\/\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id,
              title: `国片${id}`,
              original_title: `CNM${id}`,
              release_date: TODAY,
              origin_country: ["CN"],
              vote_average: 7.6,
              vote_count: 50,
              images: { posters: [{ file_path: `/m_${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] }
            };
          }
          return { results: [] };
        }
      });
      const b1 = mkH4Sandbox(), b2 = mkH4Sandbox(), b3 = mkH4Sandbox();
      const [h4p1, h4p2, h4p3] = await Promise.all([
        b1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 1 }),
        b2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 2 }),
        b3.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 3 })
      ]);
      const idSet1 = new Set(h4p1.map((x) => x.id));
      const idSet2 = new Set(h4p2.map((x) => x.id));
      const idSet3 = new Set(h4p3.map((x) => x.id));
      assert.equal(idSet1.size, 20);
      assert.equal(idSet2.size, 20);
      assert.equal(idSet3.size, 20);
      assert.ok(h4p1.every((x) => !idSet2.has(x.id) && !idSet3.has(x.id)), "H4: cross-VM page 1 must not collide with page 2/3");
      assert.ok(h4p2.every((x) => !idSet3.has(x.id)), "H4: cross-VM page 2 must not collide with page 3");

      const seqBox = mkH4Sandbox();
      const page1Ids = new Set();
      let page22Res = [];
      for (let pg = 1; pg <= 22; pg++) {
        const res = await seqBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: pg });
        assert.equal(res.length, 20, `H4 sequential page ${pg} must return 20 items`);
        if (pg === 1) res.forEach((x) => page1Ids.add(x.id));
        if (pg === 22) page22Res = res;
      }
      assert.ok(seqBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params.page === 43), "H4: page 22 must query Stride-2 TMDB page 43");
      assert.ok(page22Res.every((x) => !page1Ids.has(x.id)), "H4: page 22 must NOT wrap back to TMDB page 1 items");

      // H4 scenarios (b) static 20 all unmatched, (c) first fallback page 8 valid posters, (d) first fallback page fails across fresh VMs
      const mkDisjointTmdb = (opts = {}) => async (apiPath, params) => {
        if (apiPath === "discover/movie") {
          const p = Number(params.page || 1);
          if (opts.failPage1 && p === 1) return null;
          const cnt = (opts.page1Count && p === 1) ? opts.page1Count : 20;
          return {
            results: Array.from({ length: cnt }, (_, idx) => ({
              id: 210000 + p * 100 + idx,
              title: `无重国片P${p}_${idx}`,
              original_title: `Disjoint_${p}_${idx}`,
              release_date: TODAY,
              genre_ids: [18],
              popularity: 100 - idx,
              vote_average: 7.6,
              vote_count: 50,
              poster_path: `/dj_${p}_${idx}.jpg`
            }))
          };
        }
        if (/^movie\/\d+$/.test(apiPath)) {
          const id = Number(apiPath.split("/")[1]);
          return {
            id, title: `片${id}`, original_title: `M${id}`, release_date: TODAY, origin_country: ["CN"], vote_average: 7.6, vote_count: 50,
            images: { posters: [{ file_path: `/dj_${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] }
          };
        }
        return { results: [] };
      };
      // (b) static 20 all unmatched on iQIYI movie
      const iq20Live = {
        code: "A00000",
        data: { items: [{ contents: Array.from({ length: 20 }, (_, i) => ({ title: `无匹配片_${i}`, year: CUR_YEAR, channelId: 1 })) }] }
      };
      const stb1 = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iq20Live } : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost,
        onTmdbGet: mkDisjointTmdb()
      });
      const stb2 = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iq20Live } : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost,
        onTmdbGet: mkDisjointTmdb()
      });
      const [stR1, stR2] = await Promise.all([
        stb1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 1 }),
        stb2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 2 })
      ]);
      const stSet1 = new Set(stR1.map((x) => x.id));
      assert.ok(stR1.length === 20 && stR2.length === 20 && stR2.every((x) => !stSet1.has(x.id)), "H4-b: static 20 all unmatched must have 0 overlap across fresh VMs");

      // (c) first fallback page only 8 valid posters -> page 1 uses [1,2], page 2 starts at [3]
      const p8b1 = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 500, data: {} } : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost,
        onTmdbGet: mkDisjointTmdb({ page1Count: 8 })
      });
      const p8b2 = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 500, data: {} } : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost,
        onTmdbGet: mkDisjointTmdb({ page1Count: 8 })
      });
      const [p8R1, p8R2] = await Promise.all([
        p8b1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 1 }),
        p8b2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 2 })
      ]);
      const p8Set1 = new Set(p8R1.map((x) => x.id));
      assert.ok(p8R1.length === 20 && p8R2.length === 20 && p8R2.every((x) => !p8Set1.has(x.id)), "H4-c: 8-poster partial page 1 must have 0 overlap across fresh VMs");

      // (d) first fallback page fails -> page 1 advances to 2, page 2 starts at 3 -> 0 overlap
      const fb1b1 = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 500, data: {} } : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost,
        onTmdbGet: mkDisjointTmdb({ failPage1: true })
      });
      const fb1b2 = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 500, data: {} } : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost,
        onTmdbGet: mkDisjointTmdb({ failPage1: true })
      });
      const [fb1R1, fb1R2] = await Promise.all([
        fb1b1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 1 }),
        fb1b2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 2 })
      ]);
      const fb1Set1 = new Set(fb1R1.map((x) => x.id));
      assert.ok(fb1R1.length === 20 && fb1R2.length === 20 && fb1Set1.size === 20 && fb1R2.every((x) => !fb1Set1.has(x.id)), "H4-d: failed fallback page 1 must have 0 overlap across fresh VMs");

      // (e) Mixed 8 live + 12 fallback & (f) 20 live where TMDB page 3 contains page 1 live IDs across separate storage-backed workers -> 0 overlap
      for (const liveHits of [8, 20]) {
        const mixStore = makeBackingStorage(false);
        const mkMixTmdb = async (apiPath, params) => {
          if (apiPath === "search/tv") {
            const q = String(params && params.query || "");
            const m = q.match(/^混排热剧_(\d+)$/);
            if (m) {
              const idx = Number(m[1]);
              if (idx < liveHits) {
                return {
                  results: [{
                    id: 220300 + idx,
                    name: q,
                    original_name: q,
                    first_air_date: TODAY,
                    genre_ids: [18],
                    popularity: 100 - idx,
                    poster_path: `/hl_${idx}.jpg`
                  }]
                };
              }
            }
            return { results: [] };
          }
          if (apiPath === "discover/tv") {
            const p = Number(params.page || 1);
            if (p === 3) {
              return {
                results: Array.from({ length: 20 }, (_, idx) => ({
                  id: idx < liveHits ? (220300 + idx) : (220500 + idx),
                  name: idx < liveHits ? `混排热剧_${idx}` : `兜底三页_${idx}`,
                  original_name: `MixP3_${idx}`,
                  first_air_date: TODAY,
                  genre_ids: [18],
                  popularity: 90 - idx,
                  vote_average: 7.5,
                  vote_count: 50,
                  poster_path: `/mp3_${idx}.jpg`
                }))
              };
            }
            return {
              results: Array.from({ length: 20 }, (_, idx) => ({
                id: 220000 + p * 1000 + idx,
                name: `兜底剧P${p}_${idx}`,
                original_name: `Fb_${p}_${idx}`,
                first_air_date: TODAY,
                genre_ids: [18],
                popularity: 80 - idx,
                vote_average: 7.5,
                vote_count: 50,
                poster_path: `/fb_${p}_${idx}.jpg`
              }))
            };
          }
          if (/^tv\/\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, name: `剧${id}`, original_name: `S${id}`, first_air_date: TODAY, origin_country: ["CN"], networks: [{ id: 1330 }],
              vote_average: 7.5, vote_count: 50, images: { posters: [{ file_path: `/d_${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] },
              last_episode_to_air: { episode_number: 6, season_number: 1, air_date: TODAY }, seasons: [{ season_number: 1, episode_count: 24 }]
            };
          }
          return { results: [] };
        };
        const iqMixLive = {
          code: "A00000",
          data: { items: [{ contents: Array.from({ length: 20 }, (_, i) => ({ title: `混排热剧_${i}`, year: CUR_YEAR, channelId: 2 })) }] }
        };
        const w1 = createCatalogSandbox(IOS_JS, {
          storage: mixStore.api,
          onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iqMixLive } : emptyDoubanGet(url),
          onHttpPost: emptyImdbPost,
          onTmdbGet: mkMixTmdb
        });
        const r1 = await w1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 });
        const w2 = createCatalogSandbox(IOS_JS, {
          storage: mixStore.api,
          onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iqMixLive } : emptyDoubanGet(url),
          onHttpPost: emptyImdbPost,
          onTmdbGet: mkMixTmdb
        });
        const r2 = await w2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 2 });
        const s1 = new Set(r1.map((x) => x.id));
        assert.equal(r1.length, 20);
        assert.equal(r2.length, liveHits === 8 ? 12 : 20);
        assert.ok(r2.every((x) => !s1.has(x.id)), `H4-e(${liveHits} live): cross-VM shared storage page 2 must have 0 overlap`);
      }

      // (g) Zero-storage fresh VMs on static chart: 20 matched on page 1 -> page 2 TMDB fallback excludes prior static titles
      {
        const iqStatic = {
          code: "A00000",
          data: { items: [{ contents: Array.from({ length: 20 }, (_, i) => ({ title: `静态无储剧_${i}`, year: CUR_YEAR, channelId: 2 })) }] }
        };
        const mkZeroTmdb = async (apiPath, params) => {
          if (apiPath === "search/tv") {
            const q = String(params && params.query || "");
            const m = q.match(/^静态无储剧_(\d+)$/);
            if (m) {
              const idx = Number(m[1]);
              return { results: [{ id: 240100 + idx, name: q, original_name: q, first_air_date: TODAY, genre_ids: [18], popularity: 100 - idx, poster_path: `/zs_${idx}.jpg` }] };
            }
            return { results: [] };
          }
          if (apiPath === "discover/tv") {
            const p = Number(params.page || 1);
            return {
              results: Array.from({ length: 20 }, (_, idx) => ({
                id: p === 3 ? (240100 + idx) : (240000 + p * 100 + idx),
                name: p === 3 ? `静态无储剧_${idx}` : `全新兜底剧_${p}_${idx}`,
                original_name: `ZeroFb_${p}_${idx}`,
                first_air_date: TODAY,
                genre_ids: [18],
                popularity: 85 - idx,
                vote_average: 7.4,
                vote_count: 50,
                poster_path: `/zfb_${p}_${idx}.jpg`
              }))
            };
          }
          if (/^tv\/\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, name: `剧${id}`, original_name: `ZS${id}`, first_air_date: TODAY, origin_country: ["CN"], networks: [{ id: 1330 }],
              vote_average: 7.4, vote_count: 50, images: { posters: [{ file_path: `/zd_${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] },
              last_episode_to_air: { episode_number: 5, season_number: 1, air_date: TODAY }, seasons: [{ season_number: 1, episode_count: 20 }]
            };
          }
          return { results: [] };
        };
        const zs1 = createCatalogSandbox(IOS_JS, {
          onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iqStatic } : emptyDoubanGet(url),
          onHttpPost: emptyImdbPost,
          onTmdbGet: mkZeroTmdb
        });
        const zs2 = createCatalogSandbox(IOS_JS, {
          onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iqStatic } : emptyDoubanGet(url),
          onHttpPost: emptyImdbPost,
          onTmdbGet: mkZeroTmdb
        });
        const [zr1, zr2] = await Promise.all([
          zs1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 }),
          zs2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 2 })
        ]);
        const zSet1 = new Set(zr1.map((x) => x.id));
        assert.equal(zr1.length, 20);
        assert.equal(zr2.length, 20);
        assert.ok(zr2.every((x) => !zSet1.has(x.id)), "H4-g: zero-storage static chart must exclude prior static titles from page 2 fallback");
      }

      // (h) Zero-storage static subtitle (山海归途A：北境 -> 山海归途A), single-char, bracket suffix, reverse subtitle, and cross-type non-false-kill
      {
        const mkSubTmdb = (prefix, matchNameFn) => async (apiPath, params) => {
          if (apiPath === "search/tv") {
            const q = String(params && params.query || "");
            const idxMatch = q.match(new RegExp(`^${prefix}(\\d+)`));
            if (idxMatch) {
              const idx = Number(idxMatch[1]);
              const nm = matchNameFn(idx);
              return { results: [{ id: 250000 + idx, name: nm, original_name: nm, first_air_date: TODAY, genre_ids: [18], popularity: 100 - idx, poster_path: `/sub_${idx}.jpg` }] };
            }
            return { results: [] };
          }
          if (apiPath === "discover/tv") {
            const p = Number(params.page || 1);
            return {
              results: Array.from({ length: 20 }, (_, idx) => ({
                id: p === 3 ? (250000 + idx) : (251000 + p * 100 + idx),
                name: p === 3 ? matchNameFn(idx) : `无重增补剧_${p}_${idx}`,
                original_name: `UniqSub_${p}_${idx}`,
                first_air_date: TODAY,
                genre_ids: [18],
                popularity: 80 - idx,
                vote_average: 7.4,
                vote_count: 50,
                poster_path: `/subfb_${p}_${idx}.jpg`
              }))
            };
          }
          if (/^tv\/\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, name: `剧${id}`, original_name: `ST${id}`, first_air_date: TODAY, origin_country: ["CN"], networks: [{ id: 1330 }],
              vote_average: 7.4, vote_count: 50, images: { posters: [{ file_path: `/subd_${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] },
              last_episode_to_air: { episode_number: 5, season_number: 1, air_date: TODAY }, seasons: [{ season_number: 1, episode_count: 20 }]
            };
          }
          return { results: [] };
        };
        const variantSpecs = [
          {
            label: "subtitle",
            contents: Array.from({ length: 20 }, (_, i) => ({ title: `山海归途${i}：北境`, year: CUR_YEAR, channelId: 2 })),
            tmdb: mkSubTmdb("山海归途", (i) => `山海归途${i}`)
          },
          {
            label: "bracket",
            contents: Array.from({ length: 20 }, (_, i) => ({ title: `支架片${i}（国语版）`, year: CUR_YEAR, channelId: 2 })),
            tmdb: mkSubTmdb("支架片", (i) => `支架片${i}`)
          },
          {
            label: "reverseSub",
            contents: Array.from({ length: 20 }, (_, i) => ({ title: `逆副标剧${i}`, year: CUR_YEAR, channelId: 2 })),
            tmdb: mkSubTmdb("逆副标剧", (i) => `逆副标剧${i}：觉醒`)
          }
        ];
        for (const sp of variantSpecs) {
          const iqPl = { code: "A00000", data: { items: [{ contents: sp.contents }] } };
          const sb1 = createCatalogSandbox(IOS_JS, {
            onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iqPl } : emptyDoubanGet(url),
            onHttpPost: emptyImdbPost,
            onTmdbGet: sp.tmdb
          });
          const sb2 = createCatalogSandbox(IOS_JS, {
            onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iqPl } : emptyDoubanGet(url),
            onHttpPost: emptyImdbPost,
            onTmdbGet: sp.tmdb
          });
          const [sr1, sr2] = await Promise.all([
            sb1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 }),
            sb2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 2 })
          ]);
          const ss1 = new Set(sr1.map((x) => x.id));
          assert.equal(sr1.length, 20);
          assert.equal(sr2.length, 20);
          assert.ok(sr2.every((x) => !ss1.has(x.id)), `H4-h(${sp.label}): zero-storage page 2 must have 0 overlap`);
        }

        // Single-char title exact match across zero-storage workers + mixed media_type same-name movie NOT falsely killed by TV on page 1
        const mixTypeContents = [
          { title: "局", year: CUR_YEAR, channelId: 2 },
          { title: "跨型同名作", year: CUR_YEAR, channelId: 2 },
          ...Array.from({ length: 18 }, (_, i) => ({ title: `混标占位剧_${i}`, year: CUR_YEAR, channelId: 2 }))
        ];
        const iqMixType = { code: "A00000", data: { items: [{ contents: mixTypeContents }] } };
        const mkMixTypeTmdb = async (apiPath, params) => {
          if (apiPath === "search/tv") {
            const q = String(params && params.query || "");
            if (q === "局") return { results: [{ id: 259001, name: "局", original_name: "局", first_air_date: TODAY, genre_ids: [18], popularity: 99, poster_path: "/sc1.jpg" }] };
            if (q === "跨型同名作") return { results: [{ id: 259002, name: "跨型同名作", original_name: "跨型同名作", first_air_date: TODAY, genre_ids: [18], popularity: 98, poster_path: "/xtv.jpg" }] };
            const m = q.match(/^混标占位剧_(\d+)$/);
            if (m) {
              const i = Number(m[1]);
              return { results: [{ id: 259010 + i, name: q, original_name: q, first_air_date: TODAY, genre_ids: [18], popularity: 90 - i, poster_path: `/mx_${i}.jpg` }] };
            }
            return { results: [] };
          }
          if (apiPath === "discover/tv") {
            const p = Number(params.page || 1);
            if (p === 3) {
              return {
                results: [
                  { id: 259001, name: "局", original_name: "局", first_air_date: TODAY, genre_ids: [18], popularity: 95, vote_average: 7.5, vote_count: 50, poster_path: "/sc1_p3.jpg" },
                  ...Array.from({ length: 15 }, (_, i) => ({ id: 259100 + i, name: `新剧P3_${i}`, original_name: `NTV3_${i}`, first_air_date: TODAY, genre_ids: [18], popularity: 80 - i, vote_average: 7.4, vote_count: 50, poster_path: `/ntv3_${i}.jpg` }))
                ]
              };
            }
            return { results: Array.from({ length: 15 }, (_, i) => ({ id: 259200 + p * 10 + i, name: `新剧P${p}_${i}`, original_name: `NTV_${p}_${i}`, first_air_date: TODAY, genre_ids: [18], popularity: 75 - i, vote_average: 7.4, vote_count: 50, poster_path: `/ntv_${p}_${i}.jpg` })) };
          }
          if (apiPath === "discover/movie") {
            const p = Number(params.page || 1);
            if (p === 3) {
              return {
                results: [
                  { id: 259902, title: "跨型同名作", original_title: "跨型同名作", release_date: TODAY, genre_ids: [18], popularity: 99, vote_average: 7.8, vote_count: 80, poster_path: "/xmv.jpg" },
                  ...Array.from({ length: 8 }, (_, i) => ({ id: 259300 + i, title: `新影P3_${i}`, original_title: `NMV3_${i}`, release_date: TODAY, genre_ids: [18], popularity: 70 - i, vote_average: 7.4, vote_count: 50, poster_path: `/nmv3_${i}.jpg` }))
                ]
              };
            }
            return { results: Array.from({ length: 8 }, (_, i) => ({ id: 259400 + p * 10 + i, title: `新影P${p}_${i}`, original_title: `NMV_${p}_${i}`, release_date: TODAY, genre_ids: [18], popularity: 65 - i, vote_average: 7.4, vote_count: 50, poster_path: `/nmv_${p}_${i}.jpg` })) };
          }
          if (/^tv\/\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            return { id, name: `剧${id}`, original_name: `T${id}`, first_air_date: TODAY, origin_country: ["CN"], networks: [{ id: 1330 }], vote_average: 7.4, vote_count: 50, images: { posters: [{ file_path: `/td_${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] }, last_episode_to_air: { episode_number: 5, season_number: 1, air_date: TODAY }, seasons: [{ season_number: 1, episode_count: 20 }] };
          }
          if (/^movie\/\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            return { id, title: `片${id}`, original_title: `M${id}`, release_date: TODAY, origin_country: ["CN"], vote_average: 7.6, vote_count: 80, images: { posters: [{ file_path: `/md_${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] } };
          }
          return { results: [] };
        };
        const mz1 = createCatalogSandbox(IOS_JS, {
          onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iqMixType } : emptyDoubanGet(url),
          onHttpPost: emptyImdbPost,
          onTmdbGet: mkMixTypeTmdb
        });
        const mz2 = createCatalogSandbox(IOS_JS, {
          onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 200, data: iqMixType } : emptyDoubanGet(url),
          onHttpPost: emptyImdbPost,
          onTmdbGet: mkMixTypeTmdb
        });
        const [mr1, mr2] = await Promise.all([
          mz1.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all", page: 1 }),
          mz2.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all", page: 2 })
        ]);
        const ms1 = new Set(mr1.map((x) => x.id));
        assert.ok(ms1.has("tv.259001"), "H4-h: single-char TV must match page 1");
        assert.ok(ms1.has("tv.259002"), "H4-h: cross-type TV must match page 1");
        assert.ok(!mr2.some((x) => x.id === "tv.259001"), "H4-h: single-char title must NOT repeat on page 2");
        assert.ok(mr2.some((x) => x.id === "movie.259902"), "H4-h: TV on page 1 must NOT falsely kill distinct same-named movie on page 2");
        assert.ok(mr2.every((x) => !ms1.has(x.id)), "H4-h: mixed static zero-storage must have 0 overlap on page 2");
      }
    }

    // 16C (M1): Total upstream failure rejects with Error + logs; valid empty 200 returns []
    {
      const errBox = createCatalogSandbox(IOS_JS, {
        captureErrors: true,
        onTmdbGet: async () => { throw new Error("simulated tmdb 503"); },
        onHttpGet: async () => { throw new Error("simulated http 403"); },
        onHttpPost: async () => { throw new Error("simulated http 403"); }
      });
      await assert.rejects(() => errBox.ctx.overseasMovieLatest({}));
      await assert.rejects(() => errBox.ctx.documentaryLatest({}));
      await assert.rejects(() => errBox.ctx.classicMasterpieces({}));
      await assert.rejects(() => errBox.ctx.upcomingReleases({}));
      await assert.rejects(() => errBox.ctx.cnPlatformCharts({ platform: "tencent", media_type: "tv", page: 1 }));
      await assert.rejects(() => errBox.ctx.homeBanner({ category: "recentTopRated" }));
      assert.ok(errBox.errorLogs.length >= 6, `M1: expected >=6 error logs, got ${errBox.errorLogs.length}`);

      const emptyOkBox = createCatalogSandbox(IOS_JS, {
        captureErrors: true,
        onTmdbGet: async () => ({ page: 1, total_pages: 1, results: [] }),
        onHttpGet: async (url) => url.includes("iqiyi.com")
          ? { status: 200, data: { code: "A00000", data: { items: [{ contents: [] }] } } }
          : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost
      });
      assert.deepEqual(Array.from(await emptyOkBox.ctx.overseasMovieLatest({})), []);
      assert.deepEqual(Array.from(await emptyOkBox.ctx.documentaryLatest({})), []);
      assert.deepEqual(Array.from(await emptyOkBox.ctx.classicMasterpieces({})), []);
      assert.deepEqual(Array.from(await emptyOkBox.ctx.upcomingReleases({})), []);
      assert.deepEqual(Array.from(await emptyOkBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "movie", page: 1 })), []);
      assert.deepEqual(Array.from(await emptyOkBox.ctx.homeBanner({ category: "recentTopRated" })), []);
      assert.equal(emptyOkBox.errorLogs.length, 0);

      // M1 partial failure in media_type="all" (movie 200 [], tv fails) must resolve [] without throwing or caching
      const partFailBox = createCatalogSandbox(IOS_JS, {
        onTmdbGet: async (apiPath) => {
          if (apiPath === "discover/movie") return { page: 1, total_pages: 1, results: [] };
          throw new Error("discover/tv 503");
        },
        onHttpGet: async (url) => url.includes("iqiyi.com") ? { status: 500, data: {} } : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost
      });
      assert.deepEqual(Array.from(await partFailBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all", page: 1 })), []);
      assert.equal(partFailBox.evalInSandbox("CATEGORY_CACHE.size"), 0);

      // M1 legitimate empty live chart (200 + contents:[]) with both TMDB fallback requests failing (503) must resolve []
      const emptyLiveFallFailBox = createCatalogSandbox(IOS_JS, {
        onTmdbGet: async () => { throw new Error("discover 503"); },
        onHttpGet: async (url) => url.includes("iqiyi.com")
          ? { status: 200, data: { code: "A00000", data: { items: [{ contents: [] }] } } }
          : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost
      });
      assert.deepEqual(Array.from(await emptyLiveFallFailBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "all", page: 1 })), []);
      assert.equal(emptyLiveFallFailBox.evalInSandbox("CATEGORY_CACHE.size"), 0);
    }

    // 16D (M2 + M3 + M4): Homonym original_title guard, 未完结 guard, Canceled incomplete/future guard
    {
      const homStore = makeBackingStorage(false);
      const homBox = createCatalogSandbox(IOS_JS, {
        storage: homStore.api,
        onHttpGet: async (url) => {
          if (url.includes("rexxar/api/v2/search/weixin")) {
            return {
              status: 200,
              data: {
                subjects: {
                  items: [{
                    target_type: "movie",
                    target: {
                      id: "888001",
                      title: "归途",
                      original_title: "Westward",
                      year: CUR_YEAR,
                      rating: { value: 9.8, count: 50000 }
                    }
                  }]
                }
              }
            };
          }
          if (url.includes("j/subject_suggest")) {
            return { status: 200, data: [{ id: "888001", title: "归途", sub_title: "Westward", year: CUR_YEAR, type: "movie" }] };
          }
          if (url.includes("rexxar/api/v2/movie/888001")) {
            return { status: 200, data: { id: "888001", title: "归途", original_title: "Westward", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } };
          }
          return emptyDoubanGet(url);
        },
        onHttpPost: emptyImdbPost
      });
      const homRes = await homBox.ctx.fetchDoubanPrecision({
        title: "归途",
        origTitle: "Homeward",
        tmdbId: 999001,
        imdbId: "",
        firstYear: CUR_YEAR,
        latestYear: CUR_YEAR,
        mediaType: "movie"
      });
      assert.ok(!homRes || !homRes.score, `M2: conflicting original_title Westward vs Homeward must not assign score, got ${JSON.stringify(homRes)}`);
      assert.equal(homBox.evalInSandbox("PERSIST_SCORE_MAP.size"), 0, "M2: rejected homonym must not enter PERSIST_SCORE_MAP");
      assert.equal(homStore.rawMap.size, 0, "M2: rejected homonym must not persist to storage");

      const parsedUnfin = homBox.ctx.parseDoubanEpisodesText("更新至4集 / 共12集 / 未完结");
      assert.equal(parsedUnfin.airedEp, 4);
      assert.equal(parsedUnfin.totalEp, 12);
      assert.equal(parsedUnfin.isFinished, false, "M3: 未完结 must not mark isFinished=true");
      assert.equal(
        homBox.ctx.buildCalibratedTvStatus({ episode: 4, seasonTotal: 12, isEnded: false }, parsedUnfin, false).epLabel,
        "更至4集"
      );

      assert.equal(
        homBox.ctx.buildCalibratedTvStatus({ episode: 4, seasonTotal: 12, isCanceled: true, isEnded: true, hasFutureNextEp: false }, null, false).epLabel,
        "更至4集",
        "M4: Canceled partial 4/12 must not say 全12集"
      );
      assert.equal(
        homBox.ctx.buildCalibratedTvStatus({ episode: 4, seasonTotal: 4, isCanceled: true, isEnded: true, hasFutureNextEp: true }, null, false).epLabel,
        "更至4集",
        "M4: Canceled with future episode must say 更至4集"
      );
      assert.equal(
        homBox.ctx.buildCalibratedTvStatus({ episode: 12, seasonTotal: 12, isCanceled: true, isEnded: true, hasFutureNextEp: false }, null, false).epLabel,
        "全12集",
        "M4: Fully aired Canceled 12/12 must say 全12集"
      );

      // M2 extra: Suggest-only original_title mismatch + Abstract rate without orig/sub + Rexxar detail sub_title mismatch
      for (const variant of ["suggestOrigOnly", "rexxarDetSubOnly"]) {
        const vStore = makeBackingStorage(false);
        const vBox = createCatalogSandbox(IOS_JS, {
          storage: vStore.api,
          onHttpGet: async (url) => {
            if (url.includes("j/subject_suggest")) {
              return variant === "suggestOrigOnly"
                ? { status: 200, data: [{ id: "888002", title: "归途", original_title: "Westward", year: CUR_YEAR, type: "movie" }] }
                : { status: 200, data: [{ id: "888003", title: "归途", sub_title: "", year: CUR_YEAR, type: "movie" }] };
            }
            if (url.includes("subject_abstract")) {
              return { status: 200, data: { subject: { title: "归途", rate: "9.8" } } };
            }
            if (url.includes("rexxar/api/v2/movie/88800")) {
              return { status: 200, data: { id: "888003", title: "归途", sub_title: "Westward", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } };
            }
            return emptyDoubanGet(url);
          },
          onHttpPost: emptyImdbPost
        });
        const vRes = await vBox.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: variant === "suggestOrigOnly" ? 999002 : 999003,
          imdbId: "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        assert.ok(!vRes || !vRes.score, `M2-${variant}: conflicting Westward vs Homeward must not return 9.8, got ${JSON.stringify(vRes)}`);
        assert.equal(vBox.evalInSandbox("PERSIST_SCORE_MAP.size"), 0);
        assert.equal(vStore.rawMap.size, 0, `M2-${variant}: rejected homonym must create 0 storage keys`);
      }

      // M3 + M4 edge cases from Astra round-1:
      const parsedUnfinFull = homBox.ctx.parseDoubanEpisodesText("更新至4集 / 全12集 / 尚未完结");
      assert.equal(parsedUnfinFull.airedEp, 4, "M3: 全12集 + 尚未完结 must NOT override airedEp to 12");
      assert.equal(parsedUnfinFull.totalEp, 12);
      assert.equal(parsedUnfinFull.isFinished, false, "M3: 尚未完结 must remain isFinished=false");
      assert.equal(
        homBox.ctx.buildCalibratedTvStatus(
          { episode: 4, seasonTotal: 12, isCanceled: true, isEnded: true, hasFutureNextEp: false },
          { airedEp: 12, totalEp: 12, isFinished: true, exactSeasonMatch: true },
          false
        ).epLabel,
        "更至4集",
        "M4: Douban isFinished must NOT override TMDB Canceled partial 4/12 to 全12集"
      );

      // M2 combo bypass guards:
      // 1) Abstract sub_title is Chinese while Detail sub_title is conflicting Westward
      // 2) Rexxar rejects conflicting subjectId, Suggest re-emits same subjectId without orig/sub
      // 3) IMDb POST 404 -> IMDb Suggest + Abstract conflict (and Abstract sub_title CN + Detail Westward)
      // 4) IMDb rejects conflicting subjectId 888022 -> Channel 2 Rexxar & Channel 3 Suggest bare 888022
      for (const combo of ["absCnSubDetWestward", "rexxarRejectSuggestBare", "imdbSuggestAbstractConflict", "imdbAbsCnSubDetWestward", "imdbRejectRexxarBare"]) {
        const cStore = makeBackingStorage(false);
        const mkComboBox = (failOnDouban) => createCatalogSandbox(IOS_JS, {
          storage: cStore.api,
          onHttpGet: async (url) => {
            if (failOnDouban) throw new Error(`unexpected douban call after rejection: ${url}`);
            if (url.includes("rexxar/api/v2/search/weixin")) {
              if (combo === "rexxarRejectSuggestBare") {
                return { status: 200, data: { subjects: { items: [{ target_type: "movie", target: { id: "888010", type: "movie", title: "归途", original_title: "Westward", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }] } } };
              }
              if (combo === "imdbRejectRexxarBare") {
                return { status: 200, data: { subjects: { items: [{ target_type: "movie", target: { id: "888022", type: "movie", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }] } } };
              }
              return { status: 200, data: { subjects: { items: [] } } };
            }
            if (url.includes("j/subject_suggest")) {
              if (combo === "rexxarRejectSuggestBare") {
                return { status: 200, data: [{ id: "888010", title: "归途", year: CUR_YEAR, type: "movie" }] };
              }
              if (combo === "imdbRejectRexxarBare") {
                return url.includes("tt888020")
                  ? { status: 200, data: [{ id: "888022", title: "归途", original_title: "Westward", year: CUR_YEAR, type: "movie" }] }
                  : { status: 200, data: [{ id: "888022", title: "归途", year: CUR_YEAR, type: "movie" }] };
              }
              if (combo === "imdbSuggestAbstractConflict") {
                return { status: 200, data: [{ id: "888020", title: "归途", original_title: "Westward", year: CUR_YEAR, type: "movie" }] };
              }
              if (combo === "imdbAbsCnSubDetWestward") {
                return { status: 200, data: [{ id: "888021", title: "归途", sub_title: "归途2025", year: CUR_YEAR, type: "movie" }] };
              }
              return { status: 200, data: [{ id: "888011", title: "归途", sub_title: "归途2025", year: CUR_YEAR, type: "movie" }] };
            }
            if (url.includes("subject_abstract")) {
              if (combo === "rexxarRejectSuggestBare" || combo === "imdbRejectRexxarBare") {
                return { status: 200, data: { subject: { title: "归途", rate: "9.8" } } };
              }
              if (combo === "imdbSuggestAbstractConflict") {
                return { status: 200, data: { subject: { title: "归途", original_title: "Westward", rate: "9.8" } } };
              }
              return { status: 200, data: { subject: { title: "归途", sub_title: "归途2025", rate: "9.8" } } };
            }
            if (url.includes("rexxar/api/v2/movie/888011") || url.includes("rexxar/api/v2/movie/888021")) {
              return { status: 200, data: { id: "888011", title: "归途", sub_title: "Westward", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } };
            }
            if (url.includes("rexxar/api/v2/movie/888010") || url.includes("rexxar/api/v2/movie/888020") || url.includes("rexxar/api/v2/movie/888022")) {
              return { status: 200, data: { id: "888010", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } };
            }
            return emptyDoubanGet(url);
          },
          onHttpPost: async () => ({ status: 404, data: { code: 5000, msg: "not_found" } })
        });

        const cBox1 = mkComboBox(false);
        const cRes1 = await cBox1.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999100,
          imdbId: combo.startsWith("imdb") ? "tt888020" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        assert.ok(!cRes1 || !cRes1.score, `M2-combo(${combo}): must not return 9.8, got ${JSON.stringify(cRes1)}`);
        assert.equal(cStore.rawMap.size, 0, `M2-combo(${combo}): must write 0 storage keys, got ${cStore.rawMap.size}`);

        const cBox2 = mkComboBox(false);
        const cRes2 = await cBox2.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999100,
          imdbId: combo.startsWith("imdb") ? "tt888020" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        assert.ok(!cRes2 || !cRes2.score, `M2-combo(${combo}) fresh VM: must not hit persisted wrong score`);
      }

      // M2 extra guards: partial 503 keeping orig conflict evidence & duplicate subjectId within same response (first-bare or first-conflict)
      for (const edge of [
        "absWestwardNoRateDet503",
        "abs503DetWestwardNoRate",
        "rexxarConflictThenBare",
        "rexxarBareThenConflict",
        "imdbSuggestBareThenConflict",
        "ch3SuggestBareThenConflict"
      ]) {
        const eStore = makeBackingStorage(false);
        const isPartial = edge === "absWestwardNoRateDet503" || edge === "abs503DetWestwardNoRate";
        const useImdb = isPartial || edge === "imdbSuggestBareThenConflict";
        const mkEdgeBox = (disableHttp) => createCatalogSandbox(IOS_JS, {
          storage: eStore.api,
          onHttpGet: async (url) => {
            if (disableHttp) throw new Error(`unexpected douban http get: ${url}`);
            if (url.includes("rexxar/api/v2/search/weixin")) {
              if (edge === "absWestwardNoRateDet503") {
                return { status: 200, data: { subjects: { items: [{ target_type: "movie", target: { id: "888030", type: "movie", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }] } } };
              }
              if (edge === "abs503DetWestwardNoRate") {
                return { status: 200, data: { subjects: { items: [{ target_type: "movie", target: { id: "888031", type: "movie", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }] } } };
              }
              if (edge === "rexxarConflictThenBare") {
                return {
                  status: 200,
                  data: {
                    subjects: {
                      items: [
                        { target_type: "movie", target: { id: "888032", type: "movie", title: "归途", original_title: "Westward", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } },
                        { target_type: "movie", target: { id: "888032", type: "movie", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }
                      ]
                    }
                  }
                };
              }
              if (edge === "rexxarBareThenConflict") {
                return {
                  status: 200,
                  data: {
                    subjects: {
                      items: [
                        { target_type: "movie", target: { id: "888033", type: "movie", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } },
                        { target_type: "movie", target: { id: "888033", type: "movie", title: "归途", original_title: "Westward", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }
                      ]
                    }
                  }
                };
              }
              return { status: 200, data: { subjects: { items: [] } } };
            }
            if (url.includes("j/subject_suggest")) {
              if (edge === "absWestwardNoRateDet503") {
                return { status: 200, data: [{ id: "888030", title: "归途", year: CUR_YEAR, type: "movie" }] };
              }
              if (edge === "abs503DetWestwardNoRate") {
                return { status: 200, data: [{ id: "888031", title: "归途", year: CUR_YEAR, type: "movie" }] };
              }
              if (edge === "imdbSuggestBareThenConflict") {
                return url.includes("tt888030")
                  ? { status: 200, data: [{ id: "888034", title: "归途", year: CUR_YEAR, type: "movie" }, { id: "888034", title: "归途", original_title: "Westward", year: CUR_YEAR, type: "movie" }] }
                  : { status: 200, data: [{ id: "888034", title: "归途", year: CUR_YEAR, type: "movie" }] };
              }
              if (edge === "ch3SuggestBareThenConflict") {
                return { status: 200, data: [{ id: "888035", title: "归途", year: CUR_YEAR, type: "movie" }, { id: "888035", title: "归途", original_title: "Westward", year: CUR_YEAR, type: "movie" }] };
              }
              if (edge === "rexxarConflictThenBare") {
                return { status: 200, data: [{ id: "888032", title: "归途", year: CUR_YEAR, type: "movie" }] };
              }
              if (edge === "rexxarBareThenConflict") {
                return { status: 200, data: [{ id: "888033", title: "归途", year: CUR_YEAR, type: "movie" }] };
              }
              return { status: 200, data: [] };
            }
            if (url.includes("subject_abstract")) {
              if (edge === "absWestwardNoRateDet503") {
                return { status: 200, data: { subject: { title: "归途", original_title: "Westward" } } };
              }
              if (edge === "abs503DetWestwardNoRate") {
                return { status: 503, data: {} };
              }
              return { status: 200, data: { subject: { title: "归途", rate: "9.8" } } };
            }
            if (url.includes("rexxar/api/v2/movie/")) {
              if (edge === "absWestwardNoRateDet503") {
                return { status: 503, data: {} };
              }
              if (edge === "abs503DetWestwardNoRate") {
                return { status: 200, data: { id: "888031", title: "归途", original_title: "Westward", year: CUR_YEAR } };
              }
              return { status: 200, data: { id: "888032", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } };
            }
            return emptyDoubanGet(url);
          },
          onHttpPost: async () => ({ status: 404, data: { code: 5000, msg: "not_found" } })
        });
        const eBox1 = mkEdgeBox(false);
        const eRes1 = await eBox1.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999200,
          imdbId: useImdb ? "tt888030" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        assert.ok(!eRes1 || !eRes1.score, `M2-edge(${edge}): must NOT return 9.8, got ${JSON.stringify(eRes1)}`);
        assert.equal(eStore.rawMap.size, 0, `M2-edge(${edge}): must write 0 storage keys, got ${eStore.rawMap.size}`);
        const eBox2 = mkEdgeBox(true);
        const eRes2 = await eBox2.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999200,
          imdbId: useImdb ? "tt888030" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        assert.ok(!eRes2 || !eRes2.score, `M2-edge(${edge}) cold HTTP-disabled VM: must NOT hit wrong persisted score`);
      }

      // M2-1/M2-2: Duplicate ID pre-scan (missing-title Suggest & S1/S2 mixed-season), IMDb POST/Suggest sub_title S2 + 503
      for (const r4Case of [
        "ch3DupMissingTitle",
        "rexxarTvS1DupConflictFirst",
        "rexxarTvS1DupNormalFirst",
        "ch3TvS1DupWrongSeason",
        "imdbPostSubSeason503",
        "imdbPostAbs503SubSeason",
        "imdbSuggestSubSeason503",
        "imdbSuggestAbs503SubSeason"
      ]) {
        const r4Store = makeBackingStorage(false);
        const isTv = r4Case !== "ch3DupMissingTitle";
        const useImdb = r4Case.startsWith("imdb");
        const isPost = r4Case.startsWith("imdbPost");
        const absIs503 = r4Case.endsWith("Abs503SubSeason");
        const mkR4Box = (disableHttp) => createCatalogSandbox(IOS_JS, {
          storage: r4Store.api,
          onHttpGet: async (url) => {
            if (disableHttp) throw new Error(`unexpected douban http get: ${url}`);
            if (url.includes("rexxar/api/v2/search/weixin")) {
              if (r4Case === "rexxarTvS1DupConflictFirst") {
                return {
                  status: 200,
                  data: {
                    subjects: {
                      items: [
                        { target_type: "tv", target: { id: "888041", type: "tv", title: "归途 第二季", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } },
                        { target_type: "tv", target: { id: "888041", type: "tv", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }
                      ]
                    }
                  }
                };
              }
              if (r4Case === "rexxarTvS1DupNormalFirst") {
                return {
                  status: 200,
                  data: {
                    subjects: {
                      items: [
                        { target_type: "tv", target: { id: "888041", type: "tv", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } },
                        { target_type: "tv", target: { id: "888041", type: "tv", title: "归途 第二季", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }
                      ]
                    }
                  }
                };
              }
              if (useImdb) {
                return {
                  status: 200,
                  data: {
                    subjects: {
                      items: [{ target_type: "tv", target: { id: "888043", type: "tv", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }]
                    }
                  }
                };
              }
              return { status: 200, data: { subjects: { items: [] } } };
            }
            if (url.includes("j/subject_suggest")) {
              if (r4Case === "ch3DupMissingTitle") {
                return {
                  status: 200,
                  data: [
                    { id: "888040", title: "归途", year: CUR_YEAR, type: "movie" },
                    { id: "888040", original_title: "Westward", year: CUR_YEAR }
                  ]
                };
              }
              if (r4Case === "ch3TvS1DupWrongSeason") {
                return {
                  status: 200,
                  data: [
                    { id: "888042", title: "归途", year: CUR_YEAR, type: "tv" },
                    { id: "888042", title: "归途 第二季", year: CUR_YEAR, type: "tv" }
                  ]
                };
              }
              if (useImdb) {
                return { status: 200, data: [{ id: "888043", title: "归途", year: CUR_YEAR, type: "tv" }] };
              }
              return { status: 200, data: [] };
            }
            if (url.includes("subject_abstract")) {
              if (useImdb) {
                return absIs503
                  ? { status: 503, data: {} }
                  : { status: 200, data: { subject: { title: "归途", sub_title: "归途 第二季" } } };
              }
              return { status: 200, data: { subject: { title: "归途", rate: "9.8" } } };
            }
            if (url.includes("rexxar/api/v2/tv/") || url.includes("rexxar/api/v2/movie/")) {
              if (useImdb) {
                return absIs503
                  ? { status: 200, data: { id: "888043", title: "归途", sub_title: "归途 第二季", year: CUR_YEAR } }
                  : { status: 503, data: {} };
              }
              return { status: 200, data: { id: "888040", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } };
            }
            return emptyDoubanGet(url);
          },
          onHttpPost: async () => isPost
            ? { status: 200, data: { id: "https://movie.douban.com/subject/888043/", title: "归途" } }
            : { status: 404, data: { code: 5000, msg: "not_found" } }
        });
        const box1 = mkR4Box(false);
        const res1 = await box1.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999300,
          imdbId: useImdb ? "tt888043" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: isTv ? "tv" : "movie",
          seasonNum: isTv ? 1 : null
        });
        assert.ok(!res1 || !res1.score, `M2-r4(${r4Case}): must NOT return 9.8, got ${JSON.stringify(res1)}`);
        assert.equal(r4Store.rawMap.size, 0, `M2-r4(${r4Case}): must write 0 storage keys, got ${r4Store.rawMap.size}`);
        const box2 = mkR4Box(true);
        const res2 = await box2.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999300,
          imdbId: useImdb ? "tt888043" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: isTv ? "tv" : "movie",
          seasonNum: isTv ? 1 : null
        });
        assert.ok(!res2 || !res2.score, `M2-r4(${r4Case}) cold HTTP-disabled VM: must NOT hit wrong score`);
      }

      // M2-3: Conflict + 503 in same VM must NOT write 300s negative cache (1s later recovery returns genuine 8.6 immediately)
      for (const m23Mode of ["absWestwardDet503_imdb", "abs503DetWestward_ch3"]) {
        const recStartMs = Date.UTC(2026, 5, 2, 0, 0, 0);
        const recMap = new Map();
        const recStore = {
          async get(k) { return recMap.has(k) ? recMap.get(k) : null; },
          async set(k, v) { recMap.set(k, v); },
          async remove(k) { recMap.delete(k); }
        };
        let phase = "partialFail";
        const useImdbM23 = m23Mode === "absWestwardDet503_imdb";
        const vcBox = createVirtualClockSandbox(IOS_JS, {
          startMs: recStartMs,
          storage: recStore,
          onHttpGet: async (url) => {
            if (phase === "recover") {
              if (url.includes("rexxar/api/v2/search/weixin")) {
                return {
                  status: 200,
                  data: {
                    subjects: {
                      items: [{ target_type: "movie", target: { id: "888046", type: "movie", title: "归途", original_title: "Homeward", year: CUR_YEAR, rating: { value: 8.6, count: 12000 } } }]
                    }
                  }
                };
              }
              return emptyDoubanGet(url);
            }
            if (url.includes("rexxar/api/v2/search/weixin")) {
              return useImdbM23
                ? { status: 200, data: { subjects: { items: [{ target_type: "movie", target: { id: "888045", type: "movie", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }] } } }
                : { status: 200, data: { subjects: { items: [] } } };
            }
            if (url.includes("j/subject_suggest")) {
              if (url.includes("Homeward")) return { status: 200, data: [] };
              return { status: 200, data: [{ id: "888045", title: "归途", year: CUR_YEAR, type: "movie" }] };
            }
            if (url.includes("subject_abstract")) {
              return useImdbM23
                ? { status: 200, data: { subject: { title: "归途", original_title: "Westward" } } }
                : { status: 503, data: {} };
            }
            if (url.includes("rexxar/api/v2/movie/888045")) {
              return useImdbM23
                ? { status: 503, data: {} }
                : { status: 200, data: { id: "888045", title: "归途", original_title: "Westward", year: CUR_YEAR } };
            }
            return emptyDoubanGet(url);
          },
          onHttpPost: async () => ({ status: 404, data: { code: 5000, msg: "not_found" } })
        });
        const firstP = vcBox.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999350,
          imdbId: useImdbM23 ? "tt888045" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        await vcBox.runUntilIdle(10000);
        const firstRes = await firstP;
        assert.ok(!firstRes || !firstRes.score, `M2-3(${m23Mode}): initial conflict+503 must not return 9.8`);
        assert.equal(recMap.size, 0, `M2-3(${m23Mode}): initial conflict+503 must write 0 keys`);

        phase = "recover";
        vcBox.setNow(recStartMs + 1000);
        const recP = vcBox.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999350,
          imdbId: useImdbM23 ? "tt888045" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        await vcBox.runUntilIdle(10000);
        const recRes = await recP;
        assert.equal(recRes && recRes.score, 8.6, `M2-3(${m23Mode}): same-VM recovery after 1000ms must NOT hit 300s negative cache`);
      }

      // M2 movie multi-episode duplicate-ID collision guard across Rexxar / Channel-3 Suggest / IMDb Suggest
      for (const epMode of [
        "rexxarEpFirst",
        "rexxarBareFirst",
        "ch3SuggestFullEpStr",
        "imdbSuggestNumEp"
      ]) {
        const epStore = makeBackingStorage(false);
        const useImdbEp = epMode === "imdbSuggestNumEp";
        const mkEpBox = (disableHttp) => createCatalogSandbox(IOS_JS, {
          storage: epStore.api,
          onHttpGet: async (url) => {
            if (disableHttp) throw new Error(`unexpected douban http get: ${url}`);
            if (url.includes("rexxar/api/v2/search/weixin")) {
              if (epMode === "rexxarEpFirst") {
                return {
                  status: 200,
                  data: {
                    subjects: {
                      items: [
                        { target_type: "tv", target: { id: "888060", type: "tv", title: "归途", episodes_info: "全12集", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } },
                        { target_type: "movie", target: { id: "888060", type: "movie", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }
                      ]
                    }
                  }
                };
              }
              if (epMode === "rexxarBareFirst") {
                return {
                  status: 200,
                  data: {
                    subjects: {
                      items: [
                        { target_type: "movie", target: { id: "888061", type: "movie", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } },
                        { target_type: "tv", target: { id: "888061", type: "tv", title: "归途", episodes_info: "全12集", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } }
                      ]
                    }
                  }
                };
              }
              return { status: 200, data: { subjects: { items: [] } } };
            }
            if (url.includes("j/subject_suggest")) {
              if (epMode === "ch3SuggestFullEpStr") {
                return {
                  status: 200,
                  data: [
                    { id: "888062", title: "归途", year: CUR_YEAR, type: "movie" },
                    { id: "888062", title: "归途", episode: "全12集", year: CUR_YEAR }
                  ]
                };
              }
              if (epMode === "imdbSuggestNumEp") {
                return url.includes("tt888063")
                  ? {
                      status: 200,
                      data: [
                        { id: "888063", title: "归途", year: CUR_YEAR, type: "movie" },
                        { id: "888063", title: "归途", episode: "12", year: CUR_YEAR }
                      ]
                    }
                  : { status: 200, data: [{ id: "888063", title: "归途", year: CUR_YEAR, type: "movie" }] };
              }
              return { status: 200, data: [{ id: epMode === "rexxarEpFirst" ? "888060" : "888061", title: "归途", year: CUR_YEAR, type: "movie" }] };
            }
            if (url.includes("subject_abstract")) {
              return { status: 200, data: { subject: { title: "归途", rate: "9.8" } } };
            }
            if (url.includes("rexxar/api/v2/movie/")) {
              return { status: 200, data: { id: "888060", title: "归途", year: CUR_YEAR, rating: { value: 9.8, count: 50000 } } };
            }
            return emptyDoubanGet(url);
          },
          onHttpPost: async () => ({ status: 404, data: { code: 5000, msg: "not_found" } })
        });
        const epB1 = mkEpBox(false);
        const epRes1 = await epB1.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999400,
          imdbId: useImdbEp ? "tt888063" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        assert.ok(!epRes1 || !epRes1.score, `M2-ep(${epMode}): multi-episode homonym must not return 9.8, got ${JSON.stringify(epRes1)}`);
        assert.equal(epStore.rawMap.size, 0, `M2-ep(${epMode}): must write 0 storage keys, got ${epStore.rawMap.size}`);
        const epB2 = mkEpBox(true);
        const epRes2 = await epB2.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999400,
          imdbId: useImdbEp ? "tt888063" : "",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        assert.ok(!epRes2 || !epRes2.score, `M2-ep(${epMode}) cold HTTP-disabled VM: must not return 9.8`);
      }

      // M2 IMDb multi-candidate partial 503 + confirmedEmpty must NOT swallow failure or write 300s neg cache
      for (const multiOrder of ["failFirstEmptySecond", "emptyFirstFailSecond"]) {
        const mStart = Date.UTC(2026, 5, 3, 0, 0, 0);
        const mMap = new Map();
        const mStore = {
          async get(k) { return mMap.has(k) ? mMap.get(k) : null; },
          async set(k, v) { mMap.set(k, v); },
          async remove(k) { mMap.delete(k); }
        };
        let mPhase = "fail";
        const vcMulti = createVirtualClockSandbox(IOS_JS, {
          startMs: mStart,
          storage: mStore,
          onHttpGet: async (url) => {
            if (mPhase === "recover") {
              if (url.includes("j/subject_suggest") && url.includes("tt888070")) {
                return { status: 200, data: [{ id: "888072", title: "归途", original_title: "Homeward", year: CUR_YEAR, type: "movie" }] };
              }
              if (url.includes("subject_abstract?subject_id=888072")) {
                return { status: 200, data: { subject: { title: "归途", original_title: "Homeward", rate: "8.6" } } };
              }
              if (url.includes("rexxar/api/v2/movie/888072")) {
                return { status: 200, data: { id: "888072", title: "归途", original_title: "Homeward", year: CUR_YEAR, rating: { value: 8.6, count: 12000 } } };
              }
              return emptyDoubanGet(url);
            }
            if (url.includes("j/subject_suggest")) {
              return url.includes("tt888070")
                ? {
                    status: 200,
                    data: multiOrder === "failFirstEmptySecond"
                      ? [{ id: "888071", title: "归途", year: CUR_YEAR, type: "movie" }, { id: "888072", title: "归途", year: CUR_YEAR, type: "movie" }]
                      : [{ id: "888072", title: "归途", year: CUR_YEAR, type: "movie" }, { id: "888071", title: "归途", year: CUR_YEAR, type: "movie" }]
                  }
                : { status: 200, data: [] };
            }
            if (url.includes("subject_abstract?subject_id=888071") || url.includes("rexxar/api/v2/movie/888071")) {
              return { status: 503, data: {} };
            }
            if (url.includes("subject_abstract?subject_id=888072")) {
              return { status: 200, data: { subject: { title: "归途", rate: "" } } };
            }
            if (url.includes("rexxar/api/v2/movie/888072")) {
              return { status: 200, data: { id: "888072", title: "归途", year: CUR_YEAR } };
            }
            return emptyDoubanGet(url);
          },
          onHttpPost: async () => ({ status: 404, data: { code: 5000, msg: "not_found" } })
        });
        const mp1 = vcMulti.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999450,
          imdbId: "tt888070",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        await vcMulti.runUntilIdle(10000);
        assert.equal(await mp1, null, `M2-multi(${multiOrder}): initial partial 503 + empty must resolve null`);

        mPhase = "recover";
        vcMulti.setNow(mStart + 1000);
        const mp2 = vcMulti.ctx.fetchDoubanPrecision({
          title: "归途",
          origTitle: "Homeward",
          tmdbId: 999450,
          imdbId: "tt888070",
          firstYear: CUR_YEAR,
          latestYear: CUR_YEAR,
          mediaType: "movie"
        });
        await vcMulti.runUntilIdle(10000);
        const mRec = await mp2;
        assert.equal(mRec && mRec.score, 8.6, `M2-multi(${multiOrder}): +1s same-VM recovery must NOT hit 300s neg cache`);
      }
    }

    // 16E (M5): Physical storage cleanup removes expired primary/bak/bak2 keys + multi-VM race + failed remove retry
    {
      const physMap = new Map();
      const physStorage = {
        async get(k) { return physMap.has(k) ? physMap.get(k) : null; },
        async set(k, v) { physMap.set(k, v); },
        async remove(k) { physMap.delete(k); }
      };
      const startMs = Date.UTC(2026, 5, 1, 0, 0, 0);
      const m5Box = createVirtualClockSandbox(IOS_JS, { startMs, storage: physStorage });
      for (let b = 0; b < 4; b++) {
        if (b > 0) m5Box.setNow(startMs + b * 25 * 3600 * 1000);
        for (let i = 0; i < 100; i++) {
          m5Box.ctx.savePersistedScore(`m:tmdb:${850000 + b * 100 + i}`, 8.2, CUR_YEAR);
        }
        const fp = m5Box.ctx.flushPersistedScores(10000);
        await m5Box.runUntilIdle(15000);
        await fp;
      }
      const idxObj = JSON.parse(physMap.get("jcc_cinema_db_v2_idx") || "{}");
      assert.equal(Object.keys(idxObj.entries || {}).length, 100, "M5: index must retain only 100 non-expired entries");
      assert.ok(physMap.size <= 301, `M5: physical storage keys must be <= 301 (no expired leak), got ${physMap.size}`);

      // M5 multi-VM race: expired K in index is refreshed to 9.2 in physical slots by VM A; VM B flushes M and must adopt 9.2 (not delete!)
      const raceMap = new Map();
      const raceStorage = {
        async get(k) { return raceMap.has(k) ? raceMap.get(k) : null; },
        async set(k, v) { raceMap.set(k, v); },
        async remove(k) { raceMap.delete(k); }
      };
      const t0 = Date.UTC(2026, 5, 1, 0, 0, 0);
      const vmRace0 = createVirtualClockSandbox(IOS_JS, { startMs: t0, storage: raceStorage });
      vmRace0.ctx.savePersistedScore("m:tmdb:860001", 7.2, CUR_YEAR);
      const f0 = vmRace0.ctx.flushPersistedScores(10000);
      await vmRace0.runUntilIdle(10000);
      await f0;

      const t25h = t0 + 25 * 3600 * 1000;
      const staleIdxSnapshot = raceMap.get("jcc_cinema_db_v2_idx");
      const staleRaceIdxObj = JSON.parse(staleIdxSnapshot || "{}");
      const oldRaceW = Number(staleRaceIdxObj.snapshots && staleRaceIdxObj.snapshots["m:tmdb:860001"] && staleRaceIdxObj.snapshots["m:tmdb:860001"].w || 0);
      const refreshedW = Math.max(oldRaceW + 1000, t25h * 1000 + 999);
      assert.ok(refreshedW > oldRaceW, "M5 race fixture: refreshedW must strictly exceed oldRaceW");
      // Simulate VM A refreshing the 3 slots to 9.2 right before VM B reads slots / flushes stale index
      const refreshedPayload = JSON.stringify({ s: 9.2, y: CUR_YEAR, t: t25h, w: refreshedW });
      raceMap.set("jcc_cinema_db_v2:m:tmdb:860001", refreshedPayload);
      raceMap.set("jcc_cinema_db_v2_bak:m:tmdb:860001", refreshedPayload);
      raceMap.set("jcc_cinema_db_v2_bak2:m:tmdb:860001", refreshedPayload);
      raceMap.set("jcc_cinema_db_v2_idx", staleIdxSnapshot);

      const vmRaceB = createVirtualClockSandbox(IOS_JS, { startMs: t25h, storage: raceStorage });
      vmRaceB.ctx.savePersistedScore("m:tmdb:860002", 8.0, CUR_YEAR);
      const fB = vmRaceB.ctx.flushPersistedScores(10000);
      await vmRaceB.runUntilIdle(10000);
      await fB;

      const vmRaceC = createVirtualClockSandbox(IOS_JS, { startMs: t25h + 1000, storage: raceStorage });
      const readRaceP = vmRaceC.ctx.readPersistedScore("m:tmdb:860001");
      await vmRaceC.runUntilIdle(10000);
      const readRace = await readRaceP;
      assert.equal(readRace && readRace.s, 9.2, "M5 race: VM C must read refreshed 9.2 instead of losing slots to stale-index cleanup");

      // M5 failed remove() retry across VM restart
      let allowRemove = true;
      const retryMap = new Map();
      const retryStorage = {
        async get(k) { return retryMap.has(k) ? retryMap.get(k) : null; },
        async set(k, v) { retryMap.set(k, v); },
        async remove(k) {
          if (!allowRemove) throw new Error("simulated remove failure");
          retryMap.delete(k);
        }
      };
      const vmRem1 = createVirtualClockSandbox(IOS_JS, { startMs: t0, storage: retryStorage });
      for (let i = 0; i < 10; i++) vmRem1.ctx.savePersistedScore(`m:tmdb:${870000 + i}`, 7.5, CUR_YEAR);
      const fr1 = vmRem1.ctx.flushPersistedScores(10000);
      await vmRem1.runUntilIdle(10000);
      await fr1;

      allowRemove = false;
      const vmRem2 = createVirtualClockSandbox(IOS_JS, { startMs: t25h, storage: retryStorage });
      for (let i = 0; i < 10; i++) vmRem2.ctx.savePersistedScore(`m:tmdb:${870100 + i}`, 8.1, CUR_YEAR);
      const fr2 = vmRem2.ctx.flushPersistedScores(10000);
      await vmRem2.runUntilIdle(10000);
      await fr2;
      assert.ok(retryMap.size > 31, "M5 remove fail: orphan keys remain during failed remove");

      allowRemove = true;
      const vmRem3 = createVirtualClockSandbox(IOS_JS, { startMs: t25h + 3600 * 1000, storage: retryStorage });
      vmRem3.ctx.savePersistedScore("m:tmdb:870200", 8.5, CUR_YEAR);
      const fr3 = vmRem3.ctx.flushPersistedScores(10000);
      await vmRem3.runUntilIdle(10000);
      await fr3;
      const retryIdx = JSON.parse(retryMap.get("jcc_cinema_db_v2_idx") || "{}");
      assert.equal(Object.keys(retryIdx.entries || {}).length, 11, "M5 retry: index must retain only 11 active entries");
      assert.equal(retryMap.size, 34, `M5 retry: expired orphan keys must be cleaned after restart + remove recovery (11*3+1=34), got ${retryMap.size}`);

      // M5 pre-read race: VM B pre-reads VM A's refreshed 9.2 BEFORE writing 860002 -> 860001 must stay indexed & get cleaned at +25h
      const preReadMap = new Map();
      const preReadStorage = {
        async get(k) { return preReadMap.has(k) ? preReadMap.get(k) : null; },
        async set(k, v) { preReadMap.set(k, v); },
        async remove(k) { preReadMap.delete(k); }
      };
      const vmPr0 = createVirtualClockSandbox(IOS_JS, { startMs: t0, storage: preReadStorage });
      vmPr0.ctx.savePersistedScore("m:tmdb:860101", 7.2, CUR_YEAR);
      const fpr0 = vmPr0.ctx.flushPersistedScores(10000);
      await vmPr0.runUntilIdle(10000);
      await fpr0;
      const stalePreIdx = preReadMap.get("jcc_cinema_db_v2_idx");
      const stalePreIdxObj = JSON.parse(stalePreIdx || "{}");
      const oldPreW = Number(stalePreIdxObj.snapshots && stalePreIdxObj.snapshots["m:tmdb:860101"] && stalePreIdxObj.snapshots["m:tmdb:860101"].w || 0);
      const refreshedPreW = Math.max(oldPreW + 1000, t25h * 1000 + 999);
      assert.ok(refreshedPreW > oldPreW, "M5 pre-read fixture: refreshedPreW must strictly exceed oldPreW");
      const prRefreshed = JSON.stringify({ s: 9.2, y: CUR_YEAR, t: t25h, w: refreshedPreW });
      preReadMap.set("jcc_cinema_db_v2:m:tmdb:860101", prRefreshed);
      preReadMap.set("jcc_cinema_db_v2_bak:m:tmdb:860101", prRefreshed);
      preReadMap.set("jcc_cinema_db_v2_bak2:m:tmdb:860101", prRefreshed);
      preReadMap.set("jcc_cinema_db_v2_idx", stalePreIdx);

      const vmPrB = createVirtualClockSandbox(IOS_JS, { startMs: t25h + 500, storage: preReadStorage });
      const preHitP = vmPrB.ctx.readPersistedScore("m:tmdb:860101");
      await vmPrB.runUntilIdle(10000);
      const preHit = await preHitP;
      assert.equal(preHit && preHit.s, 9.2, "M5 pre-read: VM B must read refreshed 9.2");
      vmPrB.ctx.savePersistedScore("m:tmdb:860102", 8.0, CUR_YEAR);
      const fprB = vmPrB.ctx.flushPersistedScores(10000);
      await vmPrB.runUntilIdle(10000);
      await fprB;
      const idxAfterPrB = JSON.parse(preReadMap.get("jcc_cinema_db_v2_idx") || "{}");
      assert.ok(idxAfterPrB.entries && idxAfterPrB.entries["m:tmdb:860101"], "M5 pre-read: index must keep pre-read refreshed key");
      assert.equal(
        idxAfterPrB.snapshots && idxAfterPrB.snapshots["m:tmdb:860101"] && idxAfterPrB.snapshots["m:tmdb:860101"].w,
        refreshedPreW,
        "M5 pre-read: index snapshot must adopt refreshed version w"
      );

      const t50h = t25h + 25 * 3600 * 1000;
      const vmPrC = createVirtualClockSandbox(IOS_JS, { startMs: t50h, storage: preReadStorage });
      vmPrC.ctx.savePersistedScore("m:tmdb:860103", 8.4, CUR_YEAR);
      const fprC = vmPrC.ctx.flushPersistedScores(10000);
      await vmPrC.runUntilIdle(10000);
      await fprC;
      assert.equal(preReadMap.has("jcc_cinema_db_v2:m:tmdb:860101"), false, "M5 pre-read: primary slot must be cleaned 25h later");
      assert.equal(preReadMap.has("jcc_cinema_db_v2_bak:m:tmdb:860101"), false, "M5 pre-read: bak slot must be cleaned 25h later");
      assert.equal(preReadMap.has("jcc_cinema_db_v2_bak2:m:tmdb:860101"), false, "M5 pre-read: bak2 slot must be cleaned 25h later");
      const latePrReadP = vmPrC.ctx.readPersistedScore("m:tmdb:860101");
      await vmPrC.runUntilIdle(10000);
      assert.equal(await latePrReadP, null, "M5 pre-read: expired cleaned record must read null");

      // M5 >500 failed removes (520 keys) must not truncate retry tombstones
      let allow520 = true;
      const map520 = new Map();
      const store520 = {
        async get(k) { return map520.has(k) ? map520.get(k) : null; },
        async set(k, v) { map520.set(k, v); },
        async remove(k) {
          if (!allow520) throw new Error("simulated remove failure");
          map520.delete(k);
        }
      };
      const vm520a = createVirtualClockSandbox(IOS_JS, { startMs: t0, storage: store520 });
      for (let i = 0; i < 260; i++) vm520a.ctx.savePersistedScore(`m:tmdb:${910000 + i}`, 7.5, CUR_YEAR);
      const f520a = vm520a.ctx.flushPersistedScores(10000);
      await vm520a.runUntilIdle(10000);
      await f520a;

      allow520 = false;
      const vm520b = createVirtualClockSandbox(IOS_JS, { startMs: t25h, storage: store520 });
      for (let i = 260; i < 520; i++) vm520b.ctx.savePersistedScore(`m:tmdb:${910000 + i}`, 7.9, CUR_YEAR);
      const f520b = vm520b.ctx.flushPersistedScores(10000);
      await vm520b.runUntilIdle(10000);
      await f520b;

      const vm520c = createVirtualClockSandbox(IOS_JS, { startMs: t50h, storage: store520 });
      vm520c.ctx.savePersistedScore("m:tmdb:910999", 8.6, CUR_YEAR);
      const f520c = vm520c.ctx.flushPersistedScores(10000);
      await vm520c.runUntilIdle(10000);
      await f520c;
      const idx520Mid = JSON.parse(map520.get("jcc_cinema_db_v2_idx") || "{}");
      assert.equal(Object.keys(idx520Mid.entries || {}).length, 521, "M5 520: all 520 failed-remove tombstones + 1 active key must stay in index");

      allow520 = true;
      const vm520d = createVirtualClockSandbox(IOS_JS, { startMs: t50h + 3600 * 1000, storage: store520 });
      vm520d.ctx.savePersistedScore("m:tmdb:910998", 8.7, CUR_YEAR);
      const f520d = vm520d.ctx.flushPersistedScores(10000);
      await vm520d.runUntilIdle(15000);
      await f520d;
      assert.equal(map520.size, 7, `M5 520: after remove recovery only 2 active items*3 + 1 index = 7 keys must remain, got ${map520.size}`);
    }

    // 16F (M6 + M7 + M8): cacheDuration on all modules, Youku tight filter, platform TV year & network verification
    {
      for (const [label, meta] of [["IOS_JS", metaIos], ["TV_JS", metaTv]]) {
        assert.equal(meta.modules.length, 20);
        for (const mod of meta.modules) {
          assert.ok(
            Number.isInteger(mod.cacheDuration) && mod.cacheDuration >= 60 && mod.cacheDuration <= 7200,
            `M6: ${label}.${mod.functionName} must declare integer cacheDuration 60..7200, got ${mod.cacheDuration}`
          );
        }
      }

      const ykHtmlPayload = {
        moduleList: [{
          components: [{
            title: "热门剧集",
            itemList: [
              "我是传奇",
              "饥饿游戏",
              "剧场版 咒术回战 0",
              "热度榜",
              "广告推荐",
              "VIP限时免费",
              "白夜剧场",
              "优酷会员",
              "会员抢先看",
              "VIP抢先看",
              "独播剧场"
            ].map((t) => ({ title: t, action: { type: "JUMP_TO_SHOW", extra: { category: "电视剧" } } }))
          }]
        }]
      };
      const m7Box = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => url.includes("youku.com/ku/webtv")
          ? { status: 200, data: `<html><script>window.__INITIAL_DATA__ = ${JSON.stringify(ykHtmlPayload)};</script></html>` }
          : emptyDoubanGet(url),
        onHttpPost: emptyImdbPost
      });
      const ykChart = await m7Box.evalInSandbox('fetchYoukuChannel("webtv", "tv", false, false, 10, "m7test")');
      assert.equal(ykChart.ok, true);
      assert.deepEqual(
        Array.from(ykChart.items, (x) => x.title),
        ["我是传奇", "饥饿游戏", "剧场版 咒术回战 0"],
        "M7: Youku filter must keep real titles and strip promo/theater noise"
      );

      let includeCorrect2026 = false;
      const m8Box = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => {
          if (url.includes("mesh.if.iqiyi.com")) {
            return { status: 200, data: { code: "A00000", data: { items: [{ contents: [{ title: "山河", tags: ["2026", "剧情"], channelId: 2 }] }] } } };
          }
          return emptyDoubanGet(url);
        },
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath, params) => {
          if (apiPath === "search/tv") {
            const list = [
              { id: 91001, name: "山河", original_name: "Mountain River 91", first_air_date: "1991-05-01", genre_ids: [18], popularity: 80, vote_average: 8.0, vote_count: 50, poster_path: "/91.jpg" },
              { id: 91002, name: "山河", original_name: "Mountain River 18", first_air_date: "2018-05-01", genre_ids: [18], popularity: 75, vote_average: 7.5, vote_count: 40, poster_path: "/18.jpg" }
            ];
            if (includeCorrect2026) {
              list.push({ id: 91003, name: "山河", original_name: "Mountain River 26", first_air_date: "2026-03-01", genre_ids: [18], popularity: 95, vote_average: 8.2, vote_count: 60, poster_path: "/26.jpg" });
            }
            return { results: list };
          }
          if (apiPath === "discover/tv" || apiPath === "discover/movie") return { results: [] };
          if (apiPath === "tv/91001" || apiPath === "tv/91002" || apiPath === "tv/91003") {
            const id = Number(apiPath.split("/")[1]);
            const mapMeta = {
              91001: { year: "1991-05-01", nets: [] },
              91002: { year: "2018-05-01", nets: [{ id: 2007 }] },
              91003: { year: "2026-03-01", nets: [{ id: 1330 }] }
            }[id];
            return {
              id,
              name: "山河",
              original_name: `MR${id}`,
              first_air_date: mapMeta.year,
              networks: mapMeta.nets,
              origin_country: ["CN"],
              status: "Returning Series",
              vote_average: 7.8,
              vote_count: 40,
              images: { posters: [{ file_path: `/p_${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] }
            };
          }
          return { results: [] };
        }
      });
      const m8Rejected = await m8Box.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 });
      assert.equal(m8Rejected.length, 0, "M8: 1991 homonym & rival-network 2018 TV must both be rejected");

      includeCorrect2026 = true;
      m8Box.evalInSandbox("CATEGORY_CACHE.clear(); PLATFORM_CHART_CACHE.clear(); CATEGORY_PAGE_SEEN.clear(); PLATFORM_TMDB_MATCH_CACHE.clear();");
      const m8Accepted = await m8Box.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 });
      assert.deepEqual(Array.from(m8Accepted, (x) => x.id), [91003], "M8: 2026 iQIYI match (net 1330) must be accepted");

      // M8 12-item rejection fallback: 12 primary TV candidates ALL fail M8 post-detail filter -> must trigger discover/tv fallback
      let m8DiscCalls = 0;
      const m8TwelveBox = createCatalogSandbox(IOS_JS, {
        onHttpGet: async (url) => {
          if (url.includes("mesh.if.iqiyi.com")) {
            return {
              status: 200,
              data: {
                code: "A00000",
                data: { items: [{ contents: Array.from({ length: 12 }, (_, i) => ({ title: `错配新剧_${i}`, tags: ["2026"], channelId: 2 })) }] }
              }
            };
          }
          return emptyDoubanGet(url);
        },
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "search/tv") {
            const m = String(p.query || "").match(/错配新剧_(\d+)/);
            if (!m) return { results: [] };
            const idx = Number(m[1]);
            return { results: [{ id: 95000 + idx, name: `错配新剧_${idx}`, first_air_date: "2018-05-01", genre_ids: [18], popularity: 80, poster_path: `/bad${idx}.jpg` }] };
          }
          if (apiPath === "discover/tv") {
            m8DiscCalls++;
            return { results: [{ id: 96001, name: "爱奇艺真新剧", first_air_date: TODAY, origin_country: ["CN"], genre_ids: [18], popularity: 95, vote_count: 40, vote_average: 8.1, poster_path: "/96001.jpg" }] };
          }
          if (/^tv\/950\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            return { id, name: "旧网剧", first_air_date: "2018-05-01", networks: [{ id: 2007 }], origin_country: ["CN"], status: "Ended", vote_average: 7.5, vote_count: 30, images: { posters: [{ file_path: `/b${id}.jpg`, iso_639_1: null, width: 1000 }], backdrops: [] } };
          }
          if (apiPath === "tv/96001") {
            return { id: 96001, name: "爱奇艺真新剧", first_air_date: TODAY, networks: [{ id: 1330 }], origin_country: ["CN"], status: "Returning Series", vote_average: 8.1, vote_count: 40, images: { posters: [{ file_path: "/96001.jpg", iso_639_1: null, width: 1000 }], backdrops: [] } };
          }
          return { results: [] };
        }
      });
      const m8TwelveOut = await m8TwelveBox.ctx.cnPlatformCharts({ platform: "iqiyi", media_type: "tv", page: 1 });
      assert.ok(m8DiscCalls >= 1, "M8-12: rejecting 12 primary candidates post-detail must still trigger TMDB discover fallback");
      assert.deepEqual(Array.from(m8TwelveOut, (x) => x.id), [96001], "M8-12: must return fallback item 96001 instead of []");
    }

    // 16G (M9 + M10 + L1 + L2 + L4 + L6)
    {
      // M9: canOpen + onStateChanged across all 3 large card templates
      for (const tpl of ["template-1.html", "template-2.html", "template-3.html"]) {
        let canOpenFlag = false;
        const card = runHtmlTemplateCheck(tpl, { id: "c100", title: "详情权限片", mediaType: "movie" }, {
          canOpen: () => canOpenFlag
        });
        assert.equal(card.elements.open.disabled, true, `M9: ${tpl} must disable #open when canOpen() returns false`);
        card.elements.open._listeners.click();
        assert.equal(card.openCalls.length, 0, `M9: ${tpl} must block click when canOpen() returns false`);

        canOpenFlag = true;
        card.triggerState({ focused: true });
        assert.equal(card.elements.open.disabled, false, `M9: ${tpl} onStateChanged must re-enable #open`);
        assert.ok(card.elements.card.className.includes("is-focused"), `M9: ${tpl} onStateChanged must sync focus ring`);
        card.elements.open._listeners.click();
        assert.equal(card.openCalls.length, 1, `M9: ${tpl} must call open() once re-enabled`);
      }

      // M10: standard-poster .notice hides .meta, preserves vertical fit, and clears on new content
      for (const lay of [
        { width: 107, height: 206.5, fontScale: 1, cornerRadius: 12 },
        { width: 107, height: 206.5, fontScale: 1.3, cornerRadius: 12 },
        { width: 155, height: 278.5, fontScale: 1, cornerRadius: 12 }
      ]) {
        const sp = runStandardPosterCheck(
          { id: "n501", title: "测试超长片名标准小卡片", releaseDate: "2026-05-01", genreTitle: "剧情 · 豆瓣 8.6", posterPath: "/p501.jpg" },
          { layout: lay, openMode: "async-reject" }
        );
        sp.elements.open._listeners.click();
        for (let k = 0; k < 20; k++) await Promise.resolve();
        assert.equal(sp.elements.notice.style.display, "block", "M10: failed open must display .notice");
        assert.equal(sp.elements.meta.style.display, "none", "M10: .notice must hide .meta to prevent overlap");
        const topCopy = parseFloat(sp.elements.railCopy.style.top);
        const ruleH = sp.elements.rule.style.display === "none" ? 0 : 4.5;
        const titleH = parseFloat(sp.elements.title.style.fontSize) * 1.25;
        const noticeH = Math.max(parseFloat(sp.elements.meta.style.fontSize) || 10, 10) * 1.2 + 2;
        assert.ok(
          topCopy + ruleH + titleH + noticeH <= lay.height + 0.5,
          `M10: vertical copy+notice (${topCopy + ruleH + titleH + noticeH}) must fit inside ${lay.height}`
        );
        sp.triggerContent([{ id: "n502", title: "新内容", genreTitle: "动作", posterPath: "/p502.jpg" }]);
        assert.equal(sp.elements.notice.style.display, "none", "M10: .notice must clear on content change");
      }

      // L1: Ordinary category mid-flight homeBanner promotion
      {
        const l1Order = [];
        const l1GateBox = createCatalogSandbox(IOS_JS, {
          onTmdbGet: async (apiPath) => {
            if (apiPath === "discover/tv") {
              l1Order.push("drama_discover");
              return { results: [{ id: 92001, name: "提权国产剧", original_name: "CN Promo", origin_country: ["CN"], first_air_date: TODAY, popularity: 90, vote_count: 30, vote_average: 7.9, genre_ids: [18], poster_path: "/92001.jpg" }] };
            }
            if (apiPath === "tv/92001") {
              return { id: 92001, name: "提权国产剧", original_name: "CN Promo", origin_country: ["CN"], first_air_date: TODAY, vote_average: 7.9, vote_count: 30, status: "Returning Series", images: { posters: [{ file_path: "/92001.jpg", iso_639_1: null, width: 1000 }], backdrops: [{ file_path: "/92001_b.jpg", iso_639_1: null, width: 1920 }] } };
            }
            return { results: [] };
          },
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost
        });
        l1GateBox.ctx.__l1Push = (s) => l1Order.push(s);
        l1GateBox.evalInSandbox(`
          globalThis.__rels = [];
          for (let i = 0; i < 14; i++) TMDB_GATE(() => new Promise((r) => { globalThis.__rels.push(r); }), 30000, 30000, 0, "fill");
          TMDB_GATE(() => { __l1Push("sentinel_prio1"); return Promise.resolve(); }, 30000, 30000, 1, "sent");
        `);
        const dramaP = l1GateBox.ctx.cnDramaLatest({ page: 1 });
        for (let i = 0; i < 20; i++) await Promise.resolve();
        assert.equal(l1GateBox.evalInSandbox("CATEGORY_FLIGHT_STATE.size"), 1);
        const bannerP = l1GateBox.ctx.homeBanner({ category: "cnDramaLatest" });
        for (let i = 0; i < 20; i++) await Promise.resolve();
        const promotedTier = l1GateBox.evalInSandbox("Array.from(CATEGORY_FLIGHT_STATE.values())[0].tier");
        assert.equal(promotedTier, 0, "L1: homeBanner join must promote cnDramaLatest flightState.tier to 0");
        l1GateBox.evalInSandbox("globalThis.__rels[0]()");
        await delay(20);
        assert.equal(l1Order[0], "drama_discover", `L1: first dequeued task on 1 freed slot must be promoted drama_discover, got ${JSON.stringify(l1Order)}`);
        l1GateBox.evalInSandbox("globalThis.__rels.slice(1).forEach((fn) => fn())");
        await Promise.all([dramaP, bannerP]);
        assert.ok(
          l1Order.indexOf("drama_discover") >= 0 && l1Order.indexOf("sentinel_prio1") > l1Order.indexOf("drama_discover"),
          `L1: promoted discover must preempt prio-1 sentinel, order=${JSON.stringify(l1Order)}`
        );
        assert.equal(l1GateBox.evalInSandbox("CATEGORY_FLIGHT_STATE.size"), 0, "L1: CATEGORY_FLIGHT_STATE must clean up after completion");
      }

      // L2: homeBanner does not leak hidden media_type / platform into non-platform categories
      {
        const l2Box = createCatalogSandbox(IOS_JS, {
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost
        });
        await l2Box.ctx.homeBanner({ category: "recentTopRated", media_type: "movie", platform: "iqiyi" });
        assert.ok(l2Box.tmdbCalls.some((c) => c.path === "discover/tv"), "L2: recentTopRated must still query TV");
        assert.ok(l2Box.tmdbCalls.some((c) => c.path === "discover/movie"), "L2: recentTopRated must still query Movie");
        assert.ok(!l2Box.httpCalls.some((c) => c.url.includes("iqiyi.com")), "L2: recentTopRated must ignore stale platform");
      }

      // L4: build.py rejects invalid height=1, duplicate rex-widget, and layout/template binding mismatch (card in fullWidthPoster)
      {
        const iosRexPath = path.join(DIST_DIR, "jcc-private-cinema-iOS.rex");
        execFileSync("python3", [
          "-BO",
          "-c",
          [
            "import importlib.util, os, pathlib, tempfile, zipfile",
            `spec = importlib.util.spec_from_file_location('rex_build', ${JSON.stringify(path.join(__dirname, "build.py"))})`,
            "mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)",
            "bad_h = '<meta name=\"rex-widget\" content=\"type=full-width;height=1\">'",
            "dup = '<meta name=\"rex-widget\" content=\"type=poster-full\"><meta name=\"rex-widget\" content=\"type=poster-full\">'",
            "for label, html in [('height=1', bad_h), ('dup', dup)]:",
            "    try:",
            "        mod._validate_rex_widget_meta(html, label)",
            "    except ValueError:",
            "        continue",
            "    raise AssertionError(f'{label} unexpectedly passed _validate_rex_widget_meta')",
            "with tempfile.NamedTemporaryFile(suffix='.rex', delete=False) as tf:",
            "    tmp_rex = tf.name",
            "try:",
            `    with zipfile.ZipFile(${JSON.stringify(iosRexPath)}, 'r') as zin, zipfile.ZipFile(tmp_rex, 'w') as zout:`,
            "        for info in zin.infolist():",
            "            data = zin.read(info.filename)",
            "            if info.filename == 'rex-html/template-1.html':",
            "                txt = data.decode('utf-8').replace('type=rail; height=336; item-ratio=2:3', 'type=card; width=x2; height=x2')",
            "                data = txt.encode('utf-8')",
            "            zout.writestr(info, data)",
            "    try:",
            `        mod.validate_rex_package(pathlib.Path(tmp_rex), 2, 'jcc.private.cinema.js', expected_base_url=${JSON.stringify(EXPECTED_BASE_URL)}, expect_html=True, expected_section_count=20)`,
            "    except ValueError:",
            "        pass",
            "    else:",
            "        raise AssertionError('card template in fullWidthPoster rail unexpectedly passed validate_rex_package')",
            "finally:",
            "    if os.path.exists(tmp_rex): os.remove(tmp_rex)"
          ].join("\n")
        ]);
      }

      // L6: Midnight BJT rollover splits normal-category cache & Today label
      {
        let discCallsMid = 0;
        const midCatBox = createVirtualClockSandbox(IOS_JS, {
          startMs: Date.UTC(2026, 5, 1, 15, 59, 50), // 2026-06-01 23:59:50 BJT
          onTmdbGet: (apiPath) => {
            if (apiPath === "discover/movie") {
              discCallsMid++;
              return {
                results: [{
                  id: 93001,
                  title: "跨夜国产片",
                  original_title: "Midnight CN",
                  origin_country: ["CN"],
                  release_date: "2026-06-01",
                  popularity: 85,
                  vote_average: 7.7,
                  vote_count: 35,
                  genre_ids: [18],
                  poster_path: "/93001.jpg"
                }]
              };
            }
            if (apiPath === "movie/93001") {
              return {
                id: 93001,
                title: "跨夜国产片",
                original_title: "Midnight CN",
                origin_country: ["CN"],
                release_date: "2026-06-01",
                vote_average: 7.7,
                vote_count: 35,
                images: { posters: [{ file_path: "/93001.jpg", iso_639_1: null, width: 1000 }], backdrops: [] }
              };
            }
            return { results: [] };
          },
          onHttpGet: () => ({ status: 200, data: {} }),
          onHttpPost: () => ({ status: 404, data: { code: 5000 } })
        });
        const d1P = midCatBox.ctx.cnMovieLatest({ page: 1 });
        await midCatBox.runUntilIdle(10000);
        const d1 = await d1P;
        const callsAfterDay1 = discCallsMid;
        assert.ok(d1.length > 0 && d1[0].genreTitle.includes("今日上映"), `L6: expected 今日上映 on 2026-06-01, got ${d1[0] && d1[0].genreTitle}`);

        midCatBox.setNow(Date.UTC(2026, 5, 1, 16, 1, 0)); // 2026-06-02 00:01:00 BJT
        const d2P = midCatBox.ctx.cnMovieLatest({ page: 1 });
        await midCatBox.runUntilIdle(10000);
        const d2 = await d2P;
        assert.ok(discCallsMid > callsAfterDay1, "L6: crossing BJT midnight must miss old day cache and re-query discover");
        assert.ok(d2.length > 0 && !d2[0].genreTitle.includes("今日上映"), `L6: 2026-06-01 movie must no longer show 今日上映 on 2026-06-02, got ${d2[0] && d2[0].genreTitle}`);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 17. v1.4.5 upcoming CN/Overseas split, strict premiere-date sorting, & stateless pool cache (17A-17F)
  // --------------------------------------------------------------------------
  {
    const assertSortedAndUnique = (items, label) => {
      const seenIds = new Set();
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        assert.ok(!seenIds.has(it.id), `${label}: duplicate id ${it.id}`);
        seenIds.add(it.id);
        if (i > 0) {
          assert.ok(
            items[i - 1].releaseDate <= it.releaseDate,
            `${label}: date inversion at ${i}: ${items[i - 1].releaseDate} > ${it.releaseDate}`
          );
        }
      }
    };

    // 17A. Issue #1 exact repro, deterministic same-day tie-breakers, monotonic pages 1..2 / 1..3, & out-of-range 0 HTTP
    {
      const dec13Ms = Date.UTC(2026, 11, 13, 12, 0, 0); // 2026-12-13 20:00 BJT
      const issue1Mock = (apiPath, p) => {
        if (apiPath === "discover/movie") {
          return {
            page: 1,
            total_pages: 1,
            results: [
              { id: 17001, title: "高热晚映大片", original_title: "Late High Movie", release_date: "2027-01-13", popularity: 980, genre_ids: [28], poster_path: "/m17001.jpg", backdrop_path: "/mb17001.jpg" },
              { id: 17002, title: "低热早映新片", original_title: "Early Low Movie", release_date: "2026-12-16", popularity: 12, genre_ids: [18], poster_path: "/m17002.jpg", backdrop_path: "/mb17002.jpg" }
            ]
          };
        }
        if (apiPath === "discover/tv") {
          if (p["first_air_date.gte"]) {
            const list = [
              { id: 17003, name: "高热晚播国产剧", original_name: "Late CN", origin_country: ["CN"], first_air_date: "2027-01-13", popularity: 990, genre_ids: [18], poster_path: "/t17003.jpg", backdrop_path: "/tb17003.jpg" },
              { id: 17004, name: "低热早播海外剧", original_name: "Early US", origin_country: ["US"], first_air_date: "2026-12-16", popularity: 8, genre_ids: [18], poster_path: "/t17004.jpg", backdrop_path: "/tb17004.jpg" }
            ];
            return {
              page: 1,
              total_pages: 1,
              results: p.with_origin_country ? list.filter((x) => x.origin_country.includes("CN")) : list
            };
          }
          const retList = [
            { id: 17005, name: "高热晚回归美剧", original_name: "Late Ret US", origin_country: ["US"], first_air_date: "2024-01-01", popularity: 900, genre_ids: [18], poster_path: "/t17005.jpg", backdrop_path: "/tb17005.jpg" },
            { id: 17006, name: "低热早回归国剧", original_name: "Early Ret CN", origin_country: ["CN"], first_air_date: "2024-02-01", popularity: 5, genre_ids: [18], poster_path: "/t17006.jpg", backdrop_path: "/tb17006.jpg" }
          ];
          return {
            page: 1,
            total_pages: 1,
            results: p.with_origin_country ? retList.filter((x) => x.origin_country.includes("CN")) : retList
          };
        }
        if (apiPath === "movie/17001") return { id: 17001, release_date: "2027-01-13", origin_country: ["US"], images: { backdrops: [{ file_path: "/mb17001.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/m17001.jpg", iso_639_1: null, width: 1000 }] } };
        if (apiPath === "movie/17002") return { id: 17002, release_date: "2026-12-16", origin_country: ["US"], images: { backdrops: [{ file_path: "/mb17002.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/m17002.jpg", iso_639_1: null, width: 1000 }] } };
        if (apiPath === "tv/17003") return { id: 17003, origin_country: ["CN"], first_air_date: "2027-01-13", status: "Planned", seasons: [{ season_number: 1, episode_count: 24, air_date: "2027-01-13" }], images: { backdrops: [{ file_path: "/tb17003.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t17003.jpg", iso_639_1: null, width: 1000 }] } };
        if (apiPath === "tv/17004") return { id: 17004, origin_country: ["US"], first_air_date: "2026-12-16", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-16" }], images: { backdrops: [{ file_path: "/tb17004.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t17004.jpg", iso_639_1: null, width: 1000 }] } };
        if (apiPath === "tv/17005") return { id: 17005, origin_country: ["US"], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2027-01-10" }, seasons: [{ season_number: 2, episode_count: 10, air_date: "2027-01-10" }], images: { backdrops: [{ file_path: "/tb17005.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t17005.jpg", iso_639_1: null, width: 1000 }] } };
        if (apiPath === "tv/17006") return { id: 17006, origin_country: ["CN"], first_air_date: "2024-02-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 20, air_date: "2024-04-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2026-12-15" }, seasons: [{ season_number: 2, episode_count: 20, air_date: "2026-12-15" }], images: { backdrops: [{ file_path: "/tb17006.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t17006.jpg", iso_639_1: null, width: 1000 }] } };
        return { results: [] };
      };
      for (const [label, scriptFile] of [["iOS", IOS_JS], ["tvOS", TVOS_JS]]) {
        const box1 = createVirtualClockSandbox(scriptFile, {
          startMs: dec13Ms,
          tmdbDelayMs: 1,
          onTmdbGet: issue1Mock,
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost
        });
        const pMix = box1.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
        const pCn = box1.ctx.upcomingCnDrama({ days_ahead: "45" });
        const pOv = box1.ctx.upcomingOverseasDrama({ days_ahead: "45" });
        await box1.runUntilIdle(10000);
        const [rMix, rCn, rOv] = await Promise.all([pMix, pCn, pOv]);
        assert.deepEqual(
          Array.from(rMix, (x) => x.id),
          ["tv.17006", "movie.17002", "tv.17004", "tv.17005", "tv.17003", "movie.17001"],
          `17A(${label}): 2026-12-16 low-pop items must rank strictly before 2027-01-13 high-pop items`
        );
        assert.deepEqual(Array.from(rCn, (x) => x.id), [17006, 17003], `17A(${label}): upcomingCnDrama date sort`);
        assert.deepEqual(Array.from(rOv, (x) => x.id), [17004, 17005], `17A(${label}): upcomingOverseasDrama date sort`);
      }

      // Same-day tie-breakers: popularity desc -> mediaType (movie before tv) -> numeric id asc (7009 before 70010)
      const tieDate = "2026-12-20";
      const tieBox = createVirtualClockSandbox(IOS_JS, {
        startMs: dec13Ms,
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet(apiPath, p) {
          if (apiPath === "discover/movie") {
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
          if (apiPath === "discover/tv") {
            if (!p["first_air_date.gte"]) return { page: 1, total_pages: 1, results: [] };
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
          if (apiPath.startsWith("movie/")) return { id: Number(apiPath.split("/")[1]), release_date: tieDate, origin_country: ["US"] };
          if (apiPath.startsWith("tv/")) return { id: Number(apiPath.split("/")[1]), origin_country: ["CN"], first_air_date: tieDate, status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: tieDate }] };
          return { results: [] };
        }
      });
      const tieMixP = tieBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
      const tieCnP = tieBox.ctx.upcomingCnDrama({ days_ahead: "45" });
      await tieBox.runUntilIdle(10000);
      const [tieMix, tieCn] = await Promise.all([tieMixP, tieCnP]);
      assert.deepEqual(
        Array.from(tieMix, (x) => x.id),
        ["tv.7099", "movie.7009", "movie.70010", "tv.7009", "tv.70010", "movie.7098"],
        "17A: same-day tie-breakers must sort popularity desc -> movie before tv -> numeric id asc"
      );
      assert.deepEqual(Array.from(tieCn, (x) => x.id), [7099, 7009, 70010], "17A: single-type numeric id asc (7009 < 70010)");

      // Monotonic pages 1..2 (single) & 1..3 (mixed), zero ID overlap, & out-of-range 0 HTTP calls
      const shiftIso = (base, offset) => {
        const d = new Date(Date.parse(`${base}T00:00:00Z`) + offset * 86400 * 1000);
        return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
      };
      let monoTmdbCalls = 0;
      const monoBox = createVirtualClockSandbox(IOS_JS, {
        startMs: dec13Ms,
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet(apiPath, p) {
          monoTmdbCalls++;
          if (apiPath === "discover/movie") {
            const pg = Number(p.page || 1);
            if (pg > 1) return { page: pg, total_pages: 1, results: [] };
            return {
              page: 1,
              total_pages: 1,
              results: Array.from({ length: 10 }, (_, i) => ({
                id: 71000 + i,
                title: `单调影${i}`,
                release_date: shiftIso("2026-12-14", i * 3 + 1),
                popularity: 100 + i * 5,
                poster_path: `/mm${i}.jpg`
              }))
            };
          }
          if (apiPath === "discover/tv") {
            const pg = Number(p.page || 1);
            if (p["first_air_date.gte"]) {
              if (pg > 1) return { page: pg, total_pages: 1, results: [] };
              return {
                page: 1,
                total_pages: 1,
                results: Array.from({ length: 16 }, (_, i) => ({
                  id: 71100 + i,
                  name: `单调首播剧${i}`,
                  origin_country: ["CN"],
                  first_air_date: shiftIso("2026-12-14", i * 2),
                  popularity: 50 + i * 10,
                  poster_path: `/mbn${i}.jpg`
                }))
              };
            }
            if (pg > 1) return { page: pg, total_pages: 1, results: [] };
            return {
              page: 1,
              total_pages: 1,
              results: Array.from({ length: 20 }, (_, i) => ({
                id: 71200 + i,
                name: `单调回归剧${i}`,
                origin_country: ["CN"],
                first_air_date: "2023-01-01",
                popularity: 200 + i * 5,
                poster_path: `/mret${i}.jpg`
              }))
            };
          }
          if (apiPath.startsWith("movie/")) {
            const id = Number(apiPath.split("/")[1]);
            const idx = id - 71000;
            return { id, origin_country: ["US"], release_date: shiftIso("2026-12-14", idx * 3 + 1) };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            if (id < 71200) {
              const dt = shiftIso("2026-12-14", (id - 71100) * 2);
              return { id, origin_country: ["CN"], first_air_date: dt, status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: dt }] };
            }
            const dt = shiftIso("2026-12-15", (id - 71200) * 2);
            return { id, origin_country: ["CN"], first_air_date: "2023-01-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2023-05-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: dt }, seasons: [{ season_number: 2, episode_count: 10, air_date: dt }] };
          }
          return { results: [] };
        }
      });
      const singleP1P = monoBox.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" });
      const singleP2P = monoBox.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
      await monoBox.runUntilIdle(10000);
      const [singleP1, singleP2] = await Promise.all([singleP1P, singleP2P]);
      assert.equal(singleP1.length, 16);
      assert.equal(singleP2.length, 16);
      assertSortedAndUnique([...singleP1, ...singleP2], "17A single-type p1..p2");

      const callsBeforeSingleOob = monoTmdbCalls;
      const singleP3 = await monoBox.ctx.upcomingCnDrama({ page: 3, days_ahead: "45" });
      const singleP4 = await monoBox.ctx.upcomingCnDrama({ page: 4, days_ahead: "45" });
      const singleP501 = await monoBox.ctx.upcomingCnDrama({ page: 501, days_ahead: "45" });
      const ovP999 = await monoBox.ctx.upcomingOverseasDrama({ page: "999", days_ahead: "45" });
      const unsafeBigPageCn = await monoBox.ctx.upcomingCnDrama({ page: "9007199254740992", days_ahead: "45" });
      const unsafeBigPageOv = await monoBox.ctx.upcomingOverseasDrama({ page: "9007199254740992", days_ahead: "45" });
      const unsafeBigPageHb = await monoBox.ctx.homeBanner({ category: "upcomingCnDrama", page: "9007199254740992", days_ahead: "45" });
      assert.deepEqual(Array.from(singleP3), [], "17A: single-type page >= 3 must return []");
      assert.deepEqual(Array.from(singleP4), [], "17A: single-type page 4 must return []");
      assert.deepEqual(Array.from(singleP501), [], "17A: single-type page 501 (>500) must return []");
      assert.deepEqual(Array.from(ovP999), [], "17A: overseas page 999 (>500) must return []");
      assert.deepEqual(Array.from(unsafeBigPageCn), [], "17A: unsafe integer page=9007199254740992 CN must return []");
      assert.deepEqual(Array.from(unsafeBigPageOv), [], "17A: unsafe integer page=9007199254740992 Overseas must return []");
      assert.deepEqual(Array.from(unsafeBigPageHb), [], "17A: homeBanner page=9007199254740992 must return []");
      assert.equal(monoTmdbCalls, callsBeforeSingleOob, "17A: out-of-range page (including >500 and unsafe integer) must make 0 HTTP calls");

      const mixP1P = monoBox.ctx.upcomingReleases({ media_type: "all", page: 1, days_ahead: "45" });
      const mixP2P = monoBox.ctx.upcomingReleases({ media_type: "all", page: 2, days_ahead: "45" });
      const mixP3P = monoBox.ctx.upcomingReleases({ media_type: "all", page: 3, days_ahead: "45" });
      await monoBox.runUntilIdle(10000);
      const [mixP1, mixP2, mixP3] = await Promise.all([mixP1P, mixP2P, mixP3P]);
      assert.equal(mixP1.length, 16);
      assert.equal(mixP2.length, 16);
      assert.equal(mixP3.length, 8);
      assertSortedAndUnique([...mixP1, ...mixP2, ...mixP3], "17A mixed p1..p3");

      const callsBeforeMixedOob = monoTmdbCalls;
      const mixP4 = await monoBox.ctx.upcomingReleases({ media_type: "all", page: 4, days_ahead: "45" });
      const mixP501 = await monoBox.ctx.upcomingReleases({ media_type: "all", page: 501, days_ahead: "45" });
      const mixUnsafe = await monoBox.ctx.upcomingReleases({ media_type: "all", page: "9007199254740992", days_ahead: "45" });
      assert.deepEqual(Array.from(mixP4), [], "17A: mixed page >= 4 must return []");
      assert.deepEqual(Array.from(mixP501), [], "17A: mixed page 501 (>500) must return []");
      assert.deepEqual(Array.from(mixUnsafe), [], "17A: mixed unsafe integer page must return []");
      assert.equal(monoTmdbCalls, callsBeforeMixedOob, "17A: mixed page >= 4 (including >500 and unsafe integer) must make 0 HTTP calls");

      // Also verify tvOS page="9007199254740992" returns [] with 0 calls across all 3 upcoming entries + homeBanner
      const tvOobBox = createCatalogSandbox(TVOS_JS, { onTmdbGet: async () => { throw new Error("unexpected tvOS TMDB call"); } });
      assert.deepEqual(Array.from(await tvOobBox.ctx.upcomingCnDrama({ page: "9007199254740992" })), []);
      assert.deepEqual(Array.from(await tvOobBox.ctx.upcomingOverseasDrama({ page: "9007199254740992" })), []);
      assert.deepEqual(Array.from(await tvOobBox.ctx.upcomingReleases({ media_type: "movie", page: "9007199254740992" })), []);
      assert.deepEqual(Array.from(await tvOobBox.ctx.homeBanner({ category: "upcomingOverseasDrama", page: "9007199254740992" })), []);
      assert.equal(tvOobBox.tmdbCalls.length, 0);
    }

    // 17B. Independent VMs (no shared Storage): direct page 2, concurrent p1+p2, repeated queries
    {
      const dec13Ms = Date.UTC(2026, 11, 13, 12, 0, 0);
      const shiftIso = (base, offset) => {
        const d = new Date(Date.parse(`${base}T00:00:00Z`) + offset * 86400 * 1000);
        return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
      };
      const makeStatelessMock = (callCounter) => (apiPath, p) => {
        if (callCounter) callCounter.count++;
        if (apiPath === "discover/movie") {
          const pg = Number(p.page || 1);
          if (pg > 1) return { page: pg, total_pages: 1, results: [] };
          return {
            page: 1,
            total_pages: 1,
            results: Array.from({ length: 10 }, (_, i) => ({
              id: 72000 + i,
              title: `无状态影${i}`,
              release_date: shiftIso("2026-12-14", i * 3),
              popularity: 120 + i * 3,
              poster_path: `/sm${i}.jpg`
            }))
          };
        }
        if (apiPath === "discover/tv") {
          const pg = Number(p.page || 1);
          if (p["first_air_date.gte"]) {
            if (pg > 1) return { page: pg, total_pages: 1, results: [] };
            return {
              page: 1,
              total_pages: 1,
              results: Array.from({ length: 16 }, (_, i) => ({
                id: 72100 + i,
                name: `无状态首剧${i}`,
                origin_country: ["CN"],
                first_air_date: shiftIso("2026-12-14", i * 2),
                popularity: 80 + i * 7,
                poster_path: `/sbn${i}.jpg`
              }))
            };
          }
          if (pg > 1) return { page: pg, total_pages: 1, results: [] };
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
        if (apiPath.startsWith("movie/")) {
          const id = Number(apiPath.split("/")[1]);
          return { id, origin_country: ["US"], release_date: shiftIso("2026-12-14", (id - 72000) * 3) };
        }
        if (apiPath.startsWith("tv/")) {
          const id = Number(apiPath.split("/")[1]);
          if (id < 72200) {
            const dt = shiftIso("2026-12-14", (id - 72100) * 2);
            return { id, origin_country: ["CN"], first_air_date: dt, status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: dt }] };
          }
          const dt = shiftIso("2026-12-15", (id - 72200) * 2);
          return { id, origin_country: ["CN"], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2024-05-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: dt }, seasons: [{ season_number: 2, episode_count: 10, air_date: dt }] };
        }
        return { results: [] };
      };

      const spawnVm = (counter) => createVirtualClockSandbox(IOS_JS, {
        startMs: dec13Ms,
        tmdbDelayMs: 2,
        onTmdbGet: makeStatelessMock(counter),
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost
      });

      const vm1 = spawnVm();
      const vm2 = spawnVm();
      const vm3 = spawnVm();
      const c4 = { count: 0 };
      const vm4 = spawnVm(c4);

      const p2DirectP = vm1.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
      await vm1.runUntilIdle(10000);
      const p2Direct = await p2DirectP;

      const p1SeqP = vm2.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" });
      await vm2.runUntilIdle(10000);
      const p1Seq = await p1SeqP;
      const p2Seq = await vm2.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });

      const pConcP = Promise.all([
        vm3.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" }),
        vm3.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" })
      ]);
      await vm3.runUntilIdle(10000);
      const [p1Conc, p2Conc] = await pConcP;

      const p2Rep1P = vm4.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
      await vm4.runUntilIdle(10000);
      const p2Rep1 = await p2Rep1P;
      const callsAfterRep1 = c4.count;
      const p2Rep2 = await vm4.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
      assert.equal(c4.count, callsAfterRep1, "17B: repeated page 2 query in same VM must hit CATEGORY_CACHE");

      const ids = (arr) => Array.from(arr, (x) => x.id);
      assert.equal(p2Direct.length, 16);
      assert.deepEqual(ids(p2Direct), ids(p2Seq), "17B: direct page 2 VM must match sequential p1->p2 VM");
      assert.deepEqual(ids(p2Direct), ids(p2Conc), "17B: direct page 2 VM must match concurrent p1+p2 VM");
      assert.deepEqual(ids(p2Direct), ids(p2Rep1), "17B: repeated page 2 VM must match");
      assert.deepEqual(ids(p2Direct), ids(p2Rep2), "17B: cached page 2 repeat must match");
      assert.deepEqual(ids(p1Seq), ids(p1Conc), "17B: page 1 must match across sequential and concurrent VMs");
      assertSortedAndUnique([...p1Seq, ...p2Direct], "17B cross-VM single-type");

      // Mixed all cross-VM check: fresh VM requesting page 3 directly
      const vmM1 = spawnVm();
      const vmM2 = spawnVm();
      const m3DirectP = vmM1.ctx.upcomingReleases({ media_type: "all", page: 3, days_ahead: "45" });
      await vmM1.runUntilIdle(10000);
      const m3Direct = await m3DirectP;
      const mSeq1P = vmM2.ctx.upcomingReleases({ media_type: "all", page: 1, days_ahead: "45" });
      await vmM2.runUntilIdle(10000);
      const mSeq1 = await mSeq1P;
      const mSeq2 = await vmM2.ctx.upcomingReleases({ media_type: "all", page: 2, days_ahead: "45" });
      const mSeq3 = await vmM2.ctx.upcomingReleases({ media_type: "all", page: 3, days_ahead: "45" });
      assert.deepEqual(ids(m3Direct), ids(mSeq3), "17B: independent VM requesting mixed page 3 directly must match");
      assertSortedAndUnique([...mSeq1, ...mSeq2, ...m3Direct], "17B cross-VM mixed");
    }

    // 17C. Strict region split (CN/HK/TW/MO, CN+US, HK+JP, US/JP/KR, missing region, discover-vs-detail conflict, low-pop CN, animation split vs legacy)
    {
      const dec13Ms = Date.UTC(2026, 11, 13, 12, 0, 0);
      const upDateC = "2026-12-18";
      const tvCatalogC = [
        { id: 73001, name: "纯大陆剧", discOrigin: ["CN"], detOrigin: ["CN"], detProd: [], pop: 100, gids: [18] },
        { id: 73002, name: "香港新剧", discOrigin: ["HK"], detOrigin: ["HK"], detProd: [], pop: 95, gids: [18] },
        { id: 73003, name: "台湾新剧", discOrigin: ["TW"], detOrigin: ["TW"], detProd: [], pop: 90, gids: [18] },
        { id: 73004, name: "澳门新剧", discOrigin: ["MO"], detOrigin: ["MO"], detProd: [], pop: 85, gids: [18] },
        { id: 73005, name: "中美合拍", discOrigin: ["CN", "US"], detOrigin: ["us", "cn"], detProd: [], pop: 80, gids: [18] },
        { id: 73006, name: "港日合拍", discOrigin: ["HK", "JP"], detOrigin: ["HK", "JP"], detProd: [], pop: 75, gids: [18] },
        { id: 73007, name: "纯正美剧", discOrigin: ["US"], detOrigin: ["US"], detProd: [], pop: 120, gids: [18] },
        { id: 73008, name: "纯正日剧", discOrigin: ["JP"], detOrigin: ["JP"], detProd: [], pop: 115, gids: [18] },
        { id: 73009, name: "纯正韩剧", discOrigin: ["KR"], detOrigin: ["KR"], detProd: [], pop: 110, gids: [18] },
        { id: 73010, name: "无地区剧", discOrigin: [], detOrigin: [], detProd: [], pop: 70, gids: [18] },
        { id: 73011, name: "误标美实陆", discOrigin: ["US"], detOrigin: ["CN"], detProd: [], pop: 105, gids: [18] },
        { id: 73012, name: "误标陆实美", discOrigin: ["CN"], detOrigin: ["US"], detProd: [], pop: 104, gids: [18] },
        { id: 73013, name: "制片国台湾", discOrigin: [], detOrigin: [], detProd: [{ iso_3166_1: "TW" }], pop: 65, gids: [18] },
        { id: 73014, name: "冷门国产剧", discOrigin: ["CN"], detOrigin: ["CN"], detProd: [], pop: 3, gids: [18], cnTrackOnly: true },
        { id: 73015, name: "即将国漫", discOrigin: ["CN"], detOrigin: ["CN"], detProd: [], pop: 130, gids: [16, 18] },
        { id: 73016, name: "即将日漫", discOrigin: ["JP"], detOrigin: ["JP"], detProd: [], pop: 125, gids: [16, 18] },
        { id: 73018, name: "上游漏网国漫", discOrigin: ["CN"], detOrigin: ["CN"], detProd: [], pop: 124, gids: [16, 18], leakWithoutGenres: true, rawGids: [18], detGids: [16, 18] },
        { id: 73019, name: "上游漏网外漫", discOrigin: ["JP"], detOrigin: ["JP"], detProd: [], pop: 123, gids: [16, 18], leakWithoutGenres: true, rawGids: [18], detGids: [16, 18] },
        { id: 73020, name: "标动漫实剧情国", discOrigin: ["CN"], detOrigin: ["CN"], detProd: [], pop: 122, gids: [16], leakWithoutGenres: true, rawGids: [16], detGids: [18] },
        { id: 73021, name: "标动漫实剧情外", discOrigin: ["US"], detOrigin: ["US"], detProd: [], pop: 121, gids: [16], leakWithoutGenres: true, rawGids: [16], detGids: [18] }
      ];
      const tvByIdC = new Map(tvCatalogC.map((x) => [x.id, x]));
      for (const [lbl, scriptFile] of [["iOS", IOS_JS], ["tvOS", TVOS_JS]]) {
        const discCallsC = [];
        const regionBox = createVirtualClockSandbox(scriptFile, {
          startMs: dec13Ms,
          tmdbDelayMs: 1,
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost,
          onTmdbGet(apiPath, p) {
            if (apiPath === "discover/movie") {
              return {
                page: 1,
                total_pages: 1,
                results: [{ id: 73017, title: "兼容定档影", release_date: upDateC, popularity: 140, genre_ids: [18], poster_path: "/m73017.jpg" }]
              };
            }
            if (apiPath === "discover/tv") {
              discCallsC.push(Object.assign({}, p));
              if (!p["first_air_date.gte"]) return { page: 1, total_pages: 1, results: [] };
              const allow = p.with_origin_country ? new Set(String(p.with_origin_country).split("|")) : null;
              return {
                page: 1,
                total_pages: 1,
                results: tvCatalogC
                  .filter((x) => {
                    if (!x.leakWithoutGenres && !matchesGenreFilter(x.gids, p.with_genres, p.without_genres)) return false;
                    if (allow) {
                      const hasCnDisc = x.discOrigin.some((c) => allow.has(c.toUpperCase()));
                      const hasCnProd = x.detProd.some((pc) => allow.has(pc.iso_3166_1));
                      return hasCnDisc || hasCnProd;
                    }
                    return !x.cnTrackOnly;
                  })
                  .map((x) => ({
                    id: x.id,
                    name: x.name,
                    origin_country: x.discOrigin,
                    first_air_date: upDateC,
                    popularity: x.pop,
                    genre_ids: x.rawGids || (x.leakWithoutGenres ? [18] : x.gids),
                    poster_path: `/t${x.id}.jpg`
                  }))
              };
            }
            if (apiPath === "movie/73017") return { id: 73017, release_date: upDateC, origin_country: ["US"] };
            if (apiPath.startsWith("tv/")) {
              const id = Number(apiPath.split("/")[1]);
              const x = tvByIdC.get(id);
              return {
                id,
                origin_country: x.detOrigin,
                production_countries: x.detProd,
                genres: (x.detGids || x.gids).map((gid) => ({ id: gid })),
                first_air_date: upDateC,
                status: "Planned",
                seasons: [{ season_number: 1, episode_count: 12, air_date: upDateC }]
              };
            }
            return { results: [] };
          }
        });
        const rCnP = regionBox.ctx.upcomingCnDrama({ days_ahead: "45" });
        const rOvP = regionBox.ctx.upcomingOverseasDrama({ days_ahead: "45" });
        const rLegTvP = regionBox.ctx.upcomingReleases({ media_type: "tv", days_ahead: "45" });
        const rLegAllP = regionBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
        await regionBox.runUntilIdle(10000);
        const [rCn, rOv, rLegTvP1, rLegAllP1] = await Promise.all([rCnP, rOvP, rLegTvP, rLegAllP]);
        const rLegTvAll = [...rLegTvP1, ...(await regionBox.ctx.upcomingReleases({ media_type: "tv", days_ahead: "45", page: 2 }))];
        const rLegAllAll = [...rLegAllP1, ...(await regionBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45", page: 2 }))];

        assert.deepEqual(
          Array.from(rCn, (x) => x.id).sort((a, b) => a - b),
          [73001, 73002, 73003, 73004, 73005, 73006, 73011, 73013, 73014],
          `17C(${lbl}): upcomingCnDrama must keep CN/HK/TW/MO, CN+US, HK+JP, detail-CN 73011, prod=TW, low-pop CN; exclude US/JP/KR, unknown 73010, detail-US 73012, & discover/detail animation 73015/73018/73020`
        );
        assert.deepEqual(
          Array.from(rOv, (x) => x.id).sort((a, b) => a - b),
          [73007, 73008, 73009, 73012],
          `17C(${lbl}): upcomingOverseasDrama must keep US/JP/KR & detail-US 73012; exclude CN/HK/TW/MO/co-prod, unknown 73010, detail-CN 73011, & discover/detail animation 73016/73019/73021`
        );
        assert.ok(rLegTvAll.some((x) => x.id === 73020) && rLegTvAll.some((x) => x.id === 73021), `17C(${lbl}): legacy upcomingReleases(tv) must keep 73020/73021`);
        assert.equal(rCn.filter((x) => x.id === 73011).length, 1, `17C(${lbl}): detail-corrected CN show 73011 must appear once in upcomingCnDrama`);
        assert.equal(rOv.filter((x) => x.id === 73012).length, 1, `17C(${lbl}): detail-corrected US show 73012 must appear once in upcomingOverseasDrama`);
        assert.ok(rLegTvAll.some((x) => x.id === 73010), `17C(${lbl}): legacy upcomingReleases(tv) must keep unknown-region 73010`);
        assert.ok(rLegTvAll.some((x) => x.id === 73015) && rLegTvAll.some((x) => x.id === 73016), `17C(${lbl}): legacy upcomingReleases(tv) must preserve genre 16 animation`);
        assert.ok(rLegAllAll.some((x) => x.id === "tv.73010") && rLegAllAll.some((x) => x.id === "tv.73015") && rLegAllAll.some((x) => x.id === "movie.73017"), `17C(${lbl}): legacy upcomingReleases(all) must preserve movie + animation + unknown region`);

        const cnDiscCalls = discCallsC.filter((p) => p.with_origin_country === "CN|HK|TW|MO");
        assert.equal(cnDiscCalls.length, 2, `17C(${lbl}): upcomingCnDrama must send with_origin_country=CN|HK|TW|MO on both TV discover tracks`);
        assert.ok(cnDiscCalls.every((p) => String(p.without_genres).split(",").includes("16")), `17C(${lbl}): upcomingCnDrama must exclude genre 16`);
        const ovDiscCalls = discCallsC.filter((p) => !p.with_origin_country && String(p.without_genres).split(",").includes("16"));
        assert.equal(ovDiscCalls.length, 2, `17C(${lbl}): upcomingOverseasDrama must query global discover without_origin_country and exclude genre 16`);
        const legDiscCalls = discCallsC.filter((p) => !p.with_origin_country && !String(p.without_genres).split(",").includes("16"));
        assert.ok(legDiscCalls.length >= 2, `17C(${lbl}): legacy upcomingReleases must NOT exclude genre 16`);
      }

      // Also verify detail correction works even when primary bucket fills all 32 slots (CN=32 + global US->CN; Overseas=32 + global CN->US)
      const satCnItems = Array.from({ length: 32 }, (_, i) => ({
        id: 73100 + i, name: `满额陆剧${i}`, origin_country: ["CN"], first_air_date: upDateC, popularity: 300 - i, genre_ids: [18], poster_path: `/scn${i}.jpg`
      }));
      const satOvItems = Array.from({ length: 32 }, (_, i) => ({
        id: 73200 + i, name: `满额外剧${i}`, origin_country: ["US"], first_air_date: upDateC, popularity: 300 - i, genre_ids: [18], poster_path: `/sov${i}.jpg`
      }));
      const satConflictUsToCn = { id: 73199, name: "满额误美实陆", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 999, genre_ids: [18], poster_path: "/c_u2c.jpg" };
      const satConflictCnToUs = { id: 73299, name: "满额误陆实美", origin_country: ["CN"], first_air_date: "2026-12-14", popularity: 999, genre_ids: [18], poster_path: "/c_c2u.jpg" };
      const satBox = createVirtualClockSandbox(IOS_JS, {
        startMs: dec13Ms,
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet(apiPath, p) {
          if (apiPath === "discover/tv") {
            const pg = Number(p.page || 1);
            if (!p["first_air_date.gte"] || pg > 2) return { page: pg, total_pages: 1, results: [] };
            if (p.with_origin_country) {
              return pg === 1
                ? { page: 1, total_pages: 2, results: satCnItems.slice(0, 20) }
                : { page: 2, total_pages: 2, results: satCnItems.slice(20).concat([satConflictCnToUs]) };
            }
            return pg === 1
              ? { page: 1, total_pages: 2, results: [satConflictUsToCn, satConflictCnToUs].concat(satOvItems.slice(0, 18)) }
              : { page: 2, total_pages: 2, results: satOvItems.slice(18) };
          }
          if (apiPath === "tv/73199") {
            return { id: 73199, origin_country: ["CN"], first_air_date: "2026-12-14", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-14" }] };
          }
          if (apiPath === "tv/73299") {
            return { id: 73299, origin_country: ["US"], first_air_date: "2026-12-14", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-14" }] };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            const isCn = id < 73200;
            return { id, origin_country: [isCn ? "CN" : "US"], first_air_date: upDateC, status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: upDateC }] };
          }
          return { results: [] };
        }
      });
      const satCnP1 = satBox.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" });
      const satCnP2 = satBox.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
      const satOvP1 = satBox.ctx.upcomingOverseasDrama({ page: 1, days_ahead: "45" });
      const satOvP2 = satBox.ctx.upcomingOverseasDrama({ page: 2, days_ahead: "45" });
      await satBox.runUntilIdle(10000);
      const [sCn1, sCn2, sOv1, sOv2] = await Promise.all([satCnP1, satCnP2, satOvP1, satOvP2]);
      assert.equal(sCn1.length + sCn2.length, 32, "17C saturated pool must still cap upcomingCnDrama at 32");
      assert.equal(sOv1.length + sOv2.length, 32, "17C saturated pool must still cap upcomingOverseasDrama at 32");
      assert.equal(sCn1[0].id, 73199, "17C: detail-corrected CN show 73199 (12-14) must enter upcomingCnDrama even when CN bucket had 32 candidates");
      assert.equal(sOv1[0].id, 73299, "17C: detail-corrected US show 73299 (12-14) must enter upcomingOverseasDrama even when OS bucket had 32 candidates");
      assert.ok(![...sCn1, ...sCn2].some((x) => x.id === 73299), "17C: 73299 must not appear in upcomingCnDrama");
      assert.ok(![...sOv1, ...sOv2].some((x) => x.id === 73199), "17C: 73199 must not appear in upcomingOverseasDrama");

      // H1: Conflicting discover origin_country & empty detail origin_country vs detail production_countries (3300..3303) must stay strictly mutually exclusive (both iOS & tvOS)
      for (const [lbl, scriptFile] of [["iOS", IOS_JS], ["tvOS", TVOS_JS]]) {
        const mutexBox = createVirtualClockSandbox(scriptFile, {
          startMs: dec13Ms,
          tmdbDelayMs: 1,
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost,
          onTmdbGet(apiPath, p) {
            if (apiPath === "discover/tv") {
              if (!p["first_air_date.gte"]) return { page: 1, total_pages: 1, results: [] };
              return {
                page: 1,
                total_pages: 1,
                results: p.with_origin_country
                  ? [
                      { id: 3300, name: "跨轨冲突空详情剧", origin_country: ["CN"], first_air_date: upDateC, popularity: 180, genre_ids: [18], poster_path: "/m3300.jpg" },
                      { id: 3301, name: "仅定向有地区空详情", origin_country: ["CN"], first_air_date: upDateC, popularity: 170, genre_ids: [18], poster_path: "/m3301.jpg" },
                      { id: 3302, name: "定向CN全局空但制片US", origin_country: ["CN"], first_air_date: upDateC, popularity: 160, genre_ids: [18], poster_path: "/m3302.jpg" }
                    ]
                  : [
                      { id: 3300, name: "跨轨冲突空详情剧", origin_country: ["US"], first_air_date: upDateC, popularity: 180, genre_ids: [18], poster_path: "/m3300.jpg" },
                      { id: 3301, name: "仅定向有地区空详情", origin_country: [], first_air_date: upDateC, popularity: 170, genre_ids: [18], poster_path: "/m3301.jpg" },
                      { id: 3302, name: "定向CN全局空但制片US", origin_country: [], first_air_date: upDateC, popularity: 160, genre_ids: [18], poster_path: "/m3302.jpg" },
                      { id: 3303, name: "全局US但制片CN", origin_country: ["US"], first_air_date: upDateC, popularity: 150, genre_ids: [18], poster_path: "/m3303.jpg" }
                    ]
              };
            }
            if (apiPath.startsWith("tv/")) {
              const id = Number(apiPath.split("/")[1]);
              let detProd = [];
              if (id === 3302) detProd = [{ iso_3166_1: "US" }];
              else if (id === 3303) detProd = [{ iso_3166_1: "CN" }];
              return { id, origin_country: [], production_countries: detProd, genres: [{ id: 18 }], first_air_date: upDateC, status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: upDateC }] };
            }
            return { results: [] };
          }
        });
        const mCnP = mutexBox.ctx.upcomingCnDrama({ days_ahead: "45" });
        const mOvP = mutexBox.ctx.upcomingOverseasDrama({ days_ahead: "45" });
        await mutexBox.runUntilIdle(10000);
        const [mCn, mOv] = await Promise.all([mCnP, mOvP]);
        assert.deepEqual(Array.from(mCn, (x) => x.id), [3301, 3303], `17C(${lbl} H1): 3300 & 3302(prod=US) must not enter CN; 3301 & 3303(prod=CN) enter CN`);
        assert.deepEqual(Array.from(mOv, (x) => x.id), [3300, 3302], `17C(${lbl} H1): 3300 & 3302(prod=US) enter Overseas exclusively`);
        assert.equal(mCn.filter((x) => mOv.some((y) => y.id === x.id)).length, 0, `17C(${lbl} H1): CN and Overseas results must remain strictly disjoint`);
      }

      // M2: Isolated clean 31-item primary pool tests per module (verify 31 primary + 8 reverse = 39 detail calls, 2nd reverse enters index 0, 9th reverse dropped)
      const prim31Cn = Array.from({ length: 31 }, (_, i) => ({
        id: 73400 + i, name: `三十一陆_${i}`, origin_country: ["CN"], first_air_date: upDateC, popularity: 300 - i, genre_ids: [18], poster_path: `/m2c${i}.jpg`
      }));
      const revTopDummyCn = { id: 3200, name: "反向1真美", origin_country: ["US"], first_air_date: upDateC, popularity: 500, genre_ids: [18], poster_path: "/r3200.jpg" };
      const revConflictCn = { id: 3201, name: "反向2误美实陆", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 400, genre_ids: [18], poster_path: "/r3201.jpg" };
      const cnTailOv = Array.from({ length: 7 }, (_, i) => ({
        id: 73600 + i, name: `反向尾部真美_${i}`, origin_country: ["US"], first_air_date: upDateC, popularity: 390 - i, genre_ids: [18], poster_path: `/r736${i}.jpg`
      }));
      const cnReverse9 = [revTopDummyCn, revConflictCn, ...cnTailOv];

      const prim31Ov = Array.from({ length: 31 }, (_, i) => ({
        id: 73500 + i, name: `三十一外_${i}`, origin_country: ["US"], first_air_date: upDateC, popularity: 300 - i, genre_ids: [18], poster_path: `/m2o${i}.jpg`
      }));
      const revTopDummyOv = { id: 3202, name: "反向1真陆", origin_country: ["CN"], first_air_date: upDateC, popularity: 500, genre_ids: [18], poster_path: "/r3202.jpg" };
      const revConflictOv = { id: 3203, name: "反向2误陆实美", origin_country: ["CN"], first_air_date: "2026-12-14", popularity: 400, genre_ids: [18], poster_path: "/r3203.jpg" };
      const ovTailCn = Array.from({ length: 7 }, (_, i) => ({
        id: 73700 + i, name: `反向尾部真陆_${i}`, origin_country: ["CN"], first_air_date: upDateC, popularity: 390 - i, genre_ids: [18], poster_path: `/r737${i}.jpg`
      }));
      const ovAll40 = [revTopDummyOv, revConflictOv, ...ovTailCn, ...prim31Ov];

      for (const [lbl, scriptFile] of [["iOS", IOS_JS], ["tvOS", TVOS_JS]]) {
        const detailIdsCn = new Set();
        const m2CnBox = createVirtualClockSandbox(scriptFile, {
          startMs: dec13Ms,
          tmdbDelayMs: 1,
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost,
          onTmdbGet(apiPath, p) {
            if (apiPath === "discover/tv") {
              const pg = Number(p.page || 1);
              if (!p["first_air_date.gte"] || pg > 2) return { page: pg, total_pages: 1, results: [] };
              if (p.with_origin_country) {
                return pg === 1
                  ? { page: 1, total_pages: 2, results: prim31Cn.slice(0, 20) }
                  : { page: 2, total_pages: 2, results: prim31Cn.slice(20) };
              }
              return pg === 1
                ? { page: 1, total_pages: 1, results: cnReverse9 }
                : { page: pg, total_pages: 1, results: [] };
            }
            if (apiPath.startsWith("tv/")) {
              const id = Number(apiPath.split("/")[1]);
              detailIdsCn.add(id);
              if (id === 3201) return { id: 3201, origin_country: ["CN"], first_air_date: "2026-12-14", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-14" }] };
              const isCn = id >= 73400 && id < 73500;
              return { id, origin_country: [isCn ? "CN" : "US"], first_air_date: upDateC, status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: upDateC }] };
            }
            return { results: [] };
          }
        });
        const m2CnP1 = m2CnBox.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" });
        const m2CnP2 = m2CnBox.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
        await m2CnBox.runUntilIdle(10000);
        const [rM2Cn1, rM2Cn2] = await Promise.all([m2CnP1, m2CnP2]);
        assert.equal(detailIdsCn.size, 39, `17C(${lbl} M2-CN): 31 primary + 8 reverse quota must inspect strictly 39 details`);
        assert.ok(detailIdsCn.has(3200) && detailIdsCn.has(3201) && !detailIdsCn.has(73606), `17C(${lbl} M2-CN): must inspect top 8 reverse (incl 3200/3201) and cap 9th 73606`);
        assert.equal(rM2Cn1[0].id, 3201, `17C(${lbl} M2-CN): 31-item CN primary pool must inspect 2nd reverse item 3201 -> index 0`);
        assert.equal(rM2Cn1.length + rM2Cn2.length, 32);

        const detailIdsOv = new Set();
        const m2OvBox = createVirtualClockSandbox(scriptFile, {
          startMs: dec13Ms,
          tmdbDelayMs: 1,
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost,
          onTmdbGet(apiPath, p) {
            if (apiPath === "discover/tv") {
              const pg = Number(p.page || 1);
              if (!p["first_air_date.gte"] || pg > 2) return { page: pg, total_pages: 2, results: [] };
              return pg === 1
                ? { page: 1, total_pages: 2, results: ovAll40.slice(0, 20) }
                : { page: 2, total_pages: 2, results: ovAll40.slice(20) };
            }
            if (apiPath.startsWith("tv/")) {
              const id = Number(apiPath.split("/")[1]);
              detailIdsOv.add(id);
              if (id === 3203) return { id: 3203, origin_country: ["US"], first_air_date: "2026-12-14", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-14" }] };
              const isOv = id >= 73500 && id < 73600;
              return { id, origin_country: [isOv ? "US" : "CN"], first_air_date: upDateC, status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: upDateC }] };
            }
            return { results: [] };
          }
        });
        const m2OvP1 = m2OvBox.ctx.upcomingOverseasDrama({ page: 1, days_ahead: "45" });
        const m2OvP2 = m2OvBox.ctx.upcomingOverseasDrama({ page: 2, days_ahead: "45" });
        await m2OvBox.runUntilIdle(10000);
        const [rM2Ov1, rM2Ov2] = await Promise.all([m2OvP1, m2OvP2]);
        assert.equal(detailIdsOv.size, 39, `17C(${lbl} M2-OV): 31 primary + 8 reverse quota must inspect strictly 39 details`);
        assert.ok(detailIdsOv.has(3202) && detailIdsOv.has(3203) && !detailIdsOv.has(73706), `17C(${lbl} M2-OV): must inspect top 8 reverse (incl 3202/3203) and cap 9th 73706`);
        assert.equal(rM2Ov1[0].id, 3203, `17C(${lbl} M2-OV): 31-item Overseas primary pool must inspect 2nd reverse item 3203 -> index 0`);
        assert.equal(rM2Ov1.length + rM2Ov2.length, 32);
      }
    }

    // 17D. Rescheduled dates (NO stale fallback), TV status edge cases, & boundary dates (tomorrow, +daysAhead, cross-year, leap day 2028-02-29, BJT midnight)
    {
      const dec13Ms = Date.UTC(2026, 11, 13, 12, 0, 0); // today=2026-12-13, tomorrow=2026-12-14, +45=2027-01-27
      for (const [lbl, scriptFile] of [["iOS", IOS_JS], ["tvOS", TVOS_JS]]) {
        const edgeBox = createVirtualClockSandbox(scriptFile, {
          startMs: dec13Ms,
          tmdbDelayMs: 1,
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost,
          onTmdbGet(apiPath, p) {
            if (apiPath === "discover/movie") {
              return {
                page: 1,
                total_pages: 1,
                results: [
                  { id: 74001, title: "改档超窗电影", release_date: "2026-12-14", popularity: 200, poster_path: "/m1.jpg" },
                  { id: 74002, title: "提前已映电影", release_date: "2026-12-14", popularity: 190, poster_path: "/m2.jpg" },
                  { id: 74003, title: "详情缺日回退电影", release_date: "2026-12-14", popularity: 180, poster_path: "/m3.jpg" },
                  { id: 74004, title: "提档入窗电影", release_date: "2026-12-24", popularity: 170, poster_path: "/m4.jpg" },
                  { id: 74005, title: "第45天边界电影", release_date: "2027-01-27", popularity: 160, poster_path: "/m5.jpg" },
                  { id: 74006, title: "第46天超窗电影", release_date: "2027-01-28", popularity: 150, poster_path: "/m6.jpg" },
                  { id: 74007, title: "第31天超30窗电影", release_date: "2027-01-13", popularity: 140, poster_path: "/m7.jpg" },
                  { id: 74008, title: "第90天边界电影", release_date: "2027-03-13", popularity: 130, poster_path: "/m8.jpg" },
                  { id: 74009, title: "第91天超窗电影", release_date: "2027-03-14", popularity: 120, poster_path: "/m9.jpg" }
                ]
              };
            }
            if (apiPath === "discover/tv") {
              if (p["first_air_date.gte"]) {
                return {
                  page: 1,
                  total_pages: 1,
                  results: [
                    { id: 74101, name: "改档超窗新剧", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 200, poster_path: "/t1.jpg" },
                    { id: 74102, name: "提早今天播新剧", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 195, poster_path: "/t2.jpg" },
                    { id: 74106, name: "被砍未来剧", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 190, poster_path: "/t6.jpg" },
                    { id: 74108, name: "第45天边界剧", origin_country: ["US"], first_air_date: "2027-01-27", popularity: 160, poster_path: "/t8.jpg" },
                    { id: 74109, name: "第46天超窗剧", origin_country: ["US"], first_air_date: "2027-01-28", popularity: 150, poster_path: "/t9.jpg" },
                    { id: 74110, name: "明日开播新剧", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 145, poster_path: "/t10.jpg" },
                    { id: 74111, name: "缺首日但S1E1超窗", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 144, poster_path: "/t11.jpg" },
                    { id: 74112, name: "缺首日但首季超窗", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 143, poster_path: "/t12.jpg" },
                    { id: 74113, name: "缺首日但续集S2E18", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 142, poster_path: "/t13.jpg" },
                    { id: 74114, name: "真缺详情排期纯新剧", origin_country: ["US"], first_air_date: "2026-12-16", popularity: 141, poster_path: "/t14.jpg" },
                    { id: 74115, name: "仅next集号18无季号日期", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 140, poster_path: "/t15.jpg" },
                    { id: 74116, name: "仅last集号17无季号日期", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 139, poster_path: "/t16.jpg" },
                    { id: 74117, name: "非整数集号纯新剧", origin_country: ["US"], first_air_date: "2026-12-16", popularity: 138, poster_path: "/t17.jpg" },
                    { id: 74118, name: "仅next整数S0季号", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 137, poster_path: "/t18.jpg" }
                  ]
                };
              }
              return {
                page: 1,
                total_pages: 1,
                results: [
                  { id: 74103, name: "回归S2E1", origin_country: ["US"], first_air_date: "2024-01-01", popularity: 185, poster_path: "/t3.jpg" },
                  { id: 74104, name: "零集跨年未来季", origin_country: ["US"], first_air_date: "2023-05-01", popularity: 180, poster_path: "/t4.jpg" },
                  { id: 74105, name: "连载S2E18", origin_country: ["US"], first_air_date: "2024-05-01", popularity: 175, poster_path: "/t5.jpg" },
                  { id: 74107, name: "S0特别篇", origin_country: ["US"], first_air_date: "2024-01-01", popularity: 170, poster_path: "/t7.jpg" }
                ]
              };
            }
            if (apiPath === "movie/74001") return { id: 74001, release_date: "2027-02-10", origin_country: ["US"] };
            if (apiPath === "movie/74002") return { id: 74002, release_date: "2026-12-13", origin_country: ["US"] };
            if (apiPath === "movie/74003") return { id: 74003, release_date: "", origin_country: ["US"] };
            if (apiPath === "movie/74004") return { id: 74004, release_date: "2026-12-14", origin_country: ["US"] };
            if (apiPath === "movie/74005") return { id: 74005, release_date: "2027-01-27", origin_country: ["US"] };
            if (apiPath === "movie/74006") return { id: 74006, release_date: "2027-01-28", origin_country: ["US"] };
            if (apiPath === "movie/74007") return { id: 74007, release_date: "2027-01-13", origin_country: ["US"] };
            if (apiPath === "movie/74008") return { id: 74008, release_date: "2027-03-13", origin_country: ["US"] };
            if (apiPath === "movie/74009") return { id: 74009, release_date: "2027-03-14", origin_country: ["US"] };
            if (apiPath === "tv/74101") return { id: 74101, origin_country: ["US"], first_air_date: "2027-02-10", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2027-02-10" }] };
            if (apiPath === "tv/74102") return { id: 74102, origin_country: ["US"], first_air_date: "2026-12-13", status: "Returning Series", next_episode_to_air: null, seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-13" }] };
            if (apiPath === "tv/74103") return { id: 74103, origin_country: ["US"], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: "2026-12-25" }, seasons: [{ season_number: 2, episode_count: 10, air_date: "2026-12-25" }] };
            if (apiPath === "tv/74104") return { id: 74104, origin_country: ["US"], first_air_date: "2023-05-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2023-07-01" }, next_episode_to_air: null, seasons: [{ season_number: 1, episode_count: 8 }, { season_number: 2, episode_count: 0, air_date: "2027-01-05" }] };
            if (apiPath === "tv/74105") return { id: 74105, origin_country: ["US"], first_air_date: "2024-05-01", status: "Returning Series", last_episode_to_air: { season_number: 2, episode_number: 17, air_date: "2026-12-06" }, next_episode_to_air: { season_number: 2, episode_number: 18, air_date: "2026-12-14" }, seasons: [{ season_number: 2, episode_count: 24 }] };
            if (apiPath === "tv/74106") return { id: 74106, origin_country: ["US"], first_air_date: "2026-12-14", status: "Canceled", next_episode_to_air: { season_number: 1, episode_number: 1, air_date: "2026-12-14" }, seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-14" }] };
            if (apiPath === "tv/74107") return { id: 74107, origin_country: ["US"], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 10, air_date: "2024-03-01" }, next_episode_to_air: { season_number: 0, episode_number: 1, air_date: "2026-12-14" }, seasons: [{ season_number: 0, episode_count: 1, air_date: "2026-12-14" }, { season_number: 1, episode_count: 10 }] };
            if (apiPath === "tv/74108") return { id: 74108, origin_country: ["US"], first_air_date: "2027-01-27", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2027-01-27" }] };
            if (apiPath === "tv/74109") return { id: 74109, origin_country: ["US"], first_air_date: "2027-01-28", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2027-01-28" }] };
            if (apiPath === "tv/74110") return { id: 74110, origin_country: ["US"], first_air_date: "2026-12-14", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2026-12-14" }] };
            if (apiPath === "tv/74111") return { id: 74111, origin_country: ["US"], first_air_date: null, status: "Planned", next_episode_to_air: { season_number: 1, episode_number: 1, air_date: "2027-01-28" }, seasons: [{ season_number: 1, episode_count: 8 }] };
            if (apiPath === "tv/74112") return { id: 74112, origin_country: ["US"], first_air_date: null, status: "Planned", next_episode_to_air: null, seasons: [{ season_number: 1, episode_count: 8, air_date: "2027-01-28" }] };
            if (apiPath === "tv/74113") return { id: 74113, origin_country: ["US"], first_air_date: null, status: "Returning Series", next_episode_to_air: { season_number: 2, episode_number: 18, air_date: "2026-12-14" }, seasons: [{ season_number: 2, episode_count: 24 }] };
            if (apiPath === "tv/74114") return { id: 74114, origin_country: ["US"], first_air_date: null, status: "Planned", next_episode_to_air: null, seasons: [{ season_number: 1, episode_count: 8 }] };
            if (apiPath === "tv/74115") return { id: 74115, origin_country: ["US"], first_air_date: null, status: "Returning Series", next_episode_to_air: { episode_number: 18 }, seasons: [] };
            if (apiPath === "tv/74116") return { id: 74116, origin_country: ["US"], first_air_date: null, status: "Returning Series", last_episode_to_air: { episode_number: 17 }, next_episode_to_air: null, seasons: [] };
            if (apiPath === "tv/74117") return { id: 74117, origin_country: ["US"], first_air_date: null, status: "Planned", next_episode_to_air: { episode_number: 0.5 }, seasons: [] };
            if (apiPath === "tv/74118") return { id: 74118, origin_country: ["US"], first_air_date: null, status: "Returning Series", next_episode_to_air: { season_number: 0 }, seasons: [] };
            return { results: [] };
          }
        });
        const r45P = edgeBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" });
        const r30P = edgeBox.ctx.upcomingReleases({ media_type: "movie", days_ahead: "30" });
        const r90P = edgeBox.ctx.upcomingReleases({ media_type: "movie", days_ahead: "90" });
        const rOv45P = edgeBox.ctx.upcomingOverseasDrama({ days_ahead: "45" });
        await edgeBox.runUntilIdle(10000);
        const [r45, r30, r90, rOv45] = await Promise.all([r45P, r30P, r90P, rOv45P]);

        const r45Ids = Array.from(r45, (x) => x.id);
        assert.deepEqual(
          r45Ids,
          ["movie.74003", "movie.74004", "tv.74110", "tv.74114", "tv.74117", "tv.74103", "tv.74104", "movie.74007", "movie.74005", "tv.74108"],
          `17D(${lbl}): rescheduled/out-of-window/int-ep-or-season(74111/74112/74113/74115/74116/74118) rejected; genuine unscheduled brand-new & non-integer float 74114/74117/74003 kept`
        );
        assert.deepEqual(
          Array.from(rOv45, (x) => x.id),
          [74110, 74114, 74117, 74103, 74104, 74108],
          `17D(${lbl}): upcomingOverseasDrama must likewise reject 74111/74112/74113/74115/74116/74118 and keep 74114/74117`
        );
        assert.ok(r45.find((x) => x.id === "movie.74004").genreTitle.includes("明日上映"), `17D(${lbl}): rescheduled movie uses detail date 明日上映`);
        assert.ok(r45.find((x) => x.id === "tv.74110").genreTitle.includes("明日开播"), `17D(${lbl}): tomorrow TV renders 明日开播`);
        assert.ok(r45.find((x) => x.id === "tv.74104").genreTitle.includes("2027.01.05开播"), `17D(${lbl}): cross-year ep=0 season renders 2027.01.05开播`);
        assert.ok(!r30.some((x) => x.id === 74007) && r30.some((x) => x.id === 74004), `17D(${lbl}): days_ahead=30 must drop +31d movie 74007`);
        assert.ok(r90.some((x) => x.id === 74008) && !r90.some((x) => x.id === 74009), `17D(${lbl}): days_ahead=90 must accept +90d and drop +91d`);
      }

      // Leap day 2028-02-29 (both tomorrow=2028-02-29 & in-window 2028-02-29)
      const leapBox1 = createVirtualClockSandbox(IOS_JS, {
        startMs: Date.UTC(2028, 1, 28, 12, 0, 0), // 2028-02-28 20:00 BJT
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet(apiPath, p) {
          if (apiPath === "discover/tv") {
            return p["first_air_date.gte"]
              ? { page: 1, total_pages: 1, results: [{ id: 74201, name: "闰日开播剧", origin_country: ["CN"], first_air_date: "2028-02-29", popularity: 80, poster_path: "/leap.jpg" }] }
              : { page: 1, total_pages: 1, results: [] };
          }
          if (apiPath === "tv/74201") return { id: 74201, origin_country: ["CN"], first_air_date: "2028-02-29", status: "Planned", seasons: [{ season_number: 1, episode_count: 16, air_date: "2028-02-29" }] };
          return { results: [] };
        }
      });
      const leapP1 = leapBox1.ctx.upcomingCnDrama({ days_ahead: "30" });
      await leapBox1.runUntilIdle(10000);
      const leapRes1 = await leapP1;
      assert.equal(leapRes1.length, 1);
      assert.ok(leapRes1[0].releaseDate === "2028-02-29" && leapRes1[0].genreTitle.includes("明日开播"), `17D: 2028-02-28 tomorrow must be leap day 2028-02-29 明日开播, got ${leapRes1[0].genreTitle}`);

      const leapBox2 = createVirtualClockSandbox(IOS_JS, {
        startMs: Date.UTC(2028, 1, 1, 12, 0, 0), // 2028-02-01 20:00 BJT
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet(apiPath, p) {
          if (apiPath === "discover/tv") {
            return p["first_air_date.gte"]
              ? { page: 1, total_pages: 1, results: [{ id: 74202, name: "闰月二九剧", origin_country: ["US"], first_air_date: "2028-02-29", popularity: 80, poster_path: "/leap2.jpg" }] }
              : { page: 1, total_pages: 1, results: [] };
          }
          if (apiPath === "tv/74202") return { id: 74202, origin_country: ["US"], first_air_date: "2028-02-29", status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: "2028-02-29" }] };
          return { results: [] };
        }
      });
      const leapP2 = leapBox2.ctx.upcomingOverseasDrama({ days_ahead: "30" });
      await leapBox2.runUntilIdle(10000);
      const leapRes2 = await leapP2;
      assert.ok(leapRes2.length === 1 && leapRes2[0].genreTitle.includes("02.29开播"), `17D: leap day 02.29开播 expected, got ${leapRes2[0] && leapRes2[0].genreTitle}`);

      // Beijing midnight rollover for upcomingCnDrama & upcomingOverseasDrama
      let midDiscCalls = 0;
      const midSplitBox = createVirtualClockSandbox(IOS_JS, {
        startMs: Date.UTC(2026, 11, 13, 15, 59, 50), // 2026-12-13 23:59:50 BJT -> tomorrow=2026-12-14
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet(apiPath, p) {
          if (apiPath === "discover/tv") {
            midDiscCalls++;
            if (!p["first_air_date.gte"]) return { page: 1, total_pages: 1, results: [] };
            return {
              page: 1,
              total_pages: 1,
              results: p.with_origin_country
                ? [
                    { id: 74301, name: "跨夜十四国产", origin_country: ["CN"], first_air_date: "2026-12-14", popularity: 100, poster_path: "/mcn1.jpg" },
                    { id: 74302, name: "跨夜十五国产", origin_country: ["CN"], first_air_date: "2026-12-15", popularity: 90, poster_path: "/mcn2.jpg" }
                  ]
                : [
                    { id: 74303, name: "跨夜十四海外", origin_country: ["US"], first_air_date: "2026-12-14", popularity: 100, poster_path: "/mus1.jpg" },
                    { id: 74304, name: "跨夜十五海外", origin_country: ["US"], first_air_date: "2026-12-15", popularity: 90, poster_path: "/mus2.jpg" }
                  ]
            };
          }
          if (apiPath.startsWith("tv/")) {
            const id = Number(apiPath.split("/")[1]);
            const is14 = id === 74301 || id === 74303;
            const isCn = id === 74301 || id === 74302;
            const dt = is14 ? "2026-12-14" : "2026-12-15";
            return { id, origin_country: [isCn ? "CN" : "US"], first_air_date: dt, status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: dt }] };
          }
          return { results: [] };
        }
      });
      const preCnP = midSplitBox.ctx.upcomingCnDrama({ days_ahead: "30" });
      const preOvP = midSplitBox.ctx.upcomingOverseasDrama({ days_ahead: "30" });
      await midSplitBox.runUntilIdle(10000);
      const [preCn, preOv] = await Promise.all([preCnP, preOvP]);
      assert.ok(preCn.length === 2 && preCn[0].genreTitle.includes("明日开播") && preCn[1].genreTitle.includes("12.15开播"));
      assert.ok(preOv.length === 2 && preOv[0].genreTitle.includes("明日开播") && preOv[1].genreTitle.includes("12.15开播"));

      const callsPreMid = midDiscCalls;
      midSplitBox.setNow(Date.UTC(2026, 11, 13, 16, 0, 10)); // 2026-12-14 00:00:10 BJT -> today=2026-12-14, tomorrow=2026-12-15
      const postCnP = midSplitBox.ctx.upcomingCnDrama({ days_ahead: "30" });
      const postOvP = midSplitBox.ctx.upcomingOverseasDrama({ days_ahead: "30" });
      await midSplitBox.runUntilIdle(10000);
      const [postCn, postOv] = await Promise.all([postCnP, postOvP]);
      assert.ok(midDiscCalls > callsPreMid, "17D: BJT midnight rollover must miss old pool cache");
      assert.deepEqual(Array.from(postCn, (x) => x.id), [74302], "17D: post-midnight upcomingCnDrama must drop today 2026-12-14");
      assert.deepEqual(Array.from(postOv, (x) => x.id), [74304], "17D: post-midnight upcomingOverseasDrama must drop today 2026-12-14");
      assert.ok(postCn[0].genreTitle.includes("明日开播") && postOv[0].genreTitle.includes("明日开播"), "17D: 2026-12-15 must flip to 明日开播 after midnight");
    }

    // 17E. Strict completeness & cache isolation (partial fail rejects p1 & p2 without caching -> zero cross-VM dupes on recovery), zero Douban/season calls, TMDB concurrency <= 14, & constant HTTP count
    {
      // Partial discover failure: BOTH page 1 and page 2 MUST reject (never cache incomplete pool/discover) & retry recovers cleanly without cross-VM duplicates
      let failTrackB = true;
      const makePartDiscHandler = () => (apiPath, p) => {
        if (apiPath === "discover/tv") {
          if (p["first_air_date.gte"]) {
            return {
              page: 1,
              total_pages: 1,
              results: Array.from({ length: 16 }, (_, i) => ({
                id: 75000 + i, name: `新剧正常_${i}`, origin_country: ["CN"], first_air_date: bjDateShift(2 + i), popularity: 200 - i, poster_path: `/p_${i}.jpg`
              }))
            };
          }
          if (failTrackB) {
            throw new Error("air_date track 503");
          }
          return {
            page: 1,
            total_pages: 1,
            results: Array.from({ length: 16 }, (_, i) => ({
              id: 75050 + i, name: `回归恢复_${i}`, origin_country: ["CN"], first_air_date: "2024-01-01", popularity: 300 - i, poster_path: `/pr_${i}.jpg`
            }))
          };
        }
        if (apiPath.startsWith("tv/")) {
          const id = Number(apiPath.split("/")[1]);
          if (id < 75050) {
            const dt = bjDateShift(2 + (id - 75000));
            return { id, origin_country: ["CN"], first_air_date: dt, status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: dt }] };
          }
          const dt = bjDateShift(1); // Earlier TOMORROW -> recovering returning track shifts page boundaries if partial p1 were served!
          return { id, origin_country: ["CN"], first_air_date: "2024-01-01", status: "Returning Series", last_episode_to_air: { season_number: 1, episode_number: 8, air_date: "2024-03-01" }, next_episode_to_air: { season_number: 2, episode_number: 1, air_date: dt }, seasons: [{ season_number: 2, episode_count: 10, air_date: dt }] };
        }
        return { results: [] };
      };
      const partDiscBox = createCatalogSandbox(IOS_JS, {
        captureErrors: true,
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet: makePartDiscHandler()
      });
      await assert.rejects(() => partDiscBox.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" }), "17E: partial discover failure must reject page 1 to avoid cross-VM boundary shift");
      assert.equal(partDiscBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "17E: partial discover failure must NOT populate CATEGORY_CACHE");
      assert.equal(partDiscBox.evalInSandbox("UPCOMING_DISCOVER_CACHE.size"), 0, "17E: partial discover failure must NOT populate UPCOMING_DISCOVER_CACHE");
      failTrackB = false;
      const vmRecP1 = createCatalogSandbox(IOS_JS, { tmdbDelayMs: 1, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost, onTmdbGet: makePartDiscHandler() });
      const vmRecP2 = createCatalogSandbox(IOS_JS, { tmdbDelayMs: 1, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost, onTmdbGet: makePartDiscHandler() });
      const [rec1, rec2] = await Promise.all([
        vmRecP1.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" }),
        vmRecP2.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" })
      ]);
      assert.equal(rec1.length, 16);
      assert.equal(rec2.length, 16);
      assertSortedAndUnique([...rec1, ...rec2], "17E recovered cross-VM after returning track failure");
      const pdRetry = await partDiscBox.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" });
      assert.equal(pdRetry.length, 16);
      assert.equal(partDiscBox.evalInSandbox("CATEGORY_CACHE.size"), 1, "17E: clean retry must populate CATEGORY_CACHE");

      // Partial detail failure (e.g. single movie timeout): page 1 rejects without caching; recovery yields 0 duplicates across VMs (no ID 119 dup)
      let failDet119 = true;
      const makePartDetHandler = () => (apiPath) => {
        if (apiPath === "discover/movie") {
          return {
            page: 1,
            total_pages: 1,
            results: Array.from({ length: 20 }, (_, i) => {
              const id = 101 + i;
              return { id, title: `片_${id}`, release_date: bjDateShift(1 + i), popularity: 200 - i, poster_path: `/m_${id}.jpg` };
            })
          };
        }
        if (apiPath === "movie/119" && failDet119) {
          return null;
        }
        if (apiPath.startsWith("movie/")) {
          const id = Number(apiPath.split("/")[1]);
          const dt = id === 119 ? TOMORROW : bjDateShift(1 + (id - 101));
          return { id, origin_country: ["US"], release_date: dt };
        }
        return { results: [] };
      };
      const partDetBox = createCatalogSandbox(IOS_JS, {
        captureErrors: true,
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet: makePartDetHandler()
      });
      await assert.rejects(() => partDetBox.ctx.upcomingReleases({ media_type: "movie", page: 1, days_ahead: "45" }), "17E: partial detail timeout must reject page 1 instead of serving incomplete pool");
      assert.equal(partDetBox.evalInSandbox("CATEGORY_CACHE.size"), 0, "17E: partial detail failure must NOT populate CATEGORY_CACHE");
      assert.equal(partDetBox.evalInSandbox("UPCOMING_DISCOVER_CACHE.size"), 0, "17E: partial detail failure must NOT populate UPCOMING_DISCOVER_CACHE");
      failDet119 = false;
      const vmDet1 = createCatalogSandbox(IOS_JS, { tmdbDelayMs: 1, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost, onTmdbGet: makePartDetHandler() });
      const vmDet2 = createCatalogSandbox(IOS_JS, { tmdbDelayMs: 1, onHttpGet: emptyDoubanGet, onHttpPost: emptyImdbPost, onTmdbGet: makePartDetHandler() });
      const [dRec1, dRec2] = await Promise.all([
        vmDet1.ctx.upcomingReleases({ media_type: "movie", page: 1, days_ahead: "45" }),
        vmDet2.ctx.upcomingReleases({ media_type: "movie", page: 2, days_ahead: "45" })
      ]);
      assert.equal(dRec1.length, 16);
      assert.equal(dRec2.length, 4);
      assertSortedAndUnique([...dRec1, ...dRec2], "17E recovered cross-VM after ID 119 detail timeout");
      const pdetRetry = await partDetBox.ctx.upcomingReleases({ media_type: "movie", page: 1, days_ahead: "45" });
      assert.equal(pdetRetry.length, 16);
      assert.equal(partDetBox.evalInSandbox("CATEGORY_CACHE.size"), 1);

      // page > 1 MUST reject when discover track fails
      const p2FailBox = createCatalogSandbox(IOS_JS, {
        captureErrors: true,
        tmdbDelayMs: 1,
        onTmdbGet(apiPath, p) {
          if (apiPath === "discover/movie") {
            return {
              page: 1,
              total_pages: 1,
              results: Array.from({ length: 20 }, (_, i) => ({
                id: 75200 + i, title: `P2FailM${i}`, release_date: TOMORROW, popularity: 100 - i, poster_path: `/fm${i}.jpg`
              }))
            };
          }
          if (apiPath === "discover/tv") {
            if (p["first_air_date.gte"]) {
              return {
                page: 1,
                total_pages: 1,
                results: Array.from({ length: 20 }, (_, i) => ({
                  id: 75300 + i, name: `P2FailTV${i}`, origin_country: ["CN"], first_air_date: TOMORROW, popularity: 100 - i, poster_path: `/ftv${i}.jpg`
                }))
              };
            }
            throw new Error("returning track 503");
          }
          if (apiPath.startsWith("movie/")) return { id: Number(apiPath.split("/")[1]), release_date: TOMORROW, origin_country: ["US"] };
          if (apiPath.startsWith("tv/")) return { id: Number(apiPath.split("/")[1]), origin_country: ["CN"], first_air_date: TOMORROW, status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: TOMORROW }] };
          return { results: [] };
        }
      });
      await assert.rejects(() => p2FailBox.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" }), "17E: upcomingCnDrama page 2 must reject on discover failure");
      await assert.rejects(() => p2FailBox.ctx.upcomingReleases({ media_type: "all", page: 2, days_ahead: "45" }), "17E: upcomingReleases page 2 must reject on discover failure");

      // All tracks fail -> rejects + error logs; all details null -> rejects; legitimate empty 200 -> []
      const allFailBox = createCatalogSandbox(IOS_JS, {
        captureErrors: true,
        onTmdbGet: async () => { throw new Error("tmdb down 503"); },
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost
      });
      await assert.rejects(() => allFailBox.ctx.upcomingCnDrama({}));
      await assert.rejects(() => allFailBox.ctx.upcomingOverseasDrama({}));
      await assert.rejects(() => allFailBox.ctx.upcomingReleases({}));
      assert.ok(allFailBox.errorLogs.length >= 3, `17E: expected >= 3 error logs on total failure, got ${allFailBox.errorLogs.length}`);

      const allNullDetBox = createCatalogSandbox(IOS_JS, {
        captureErrors: true,
        tmdbDelayMs: 1,
        onTmdbGet(apiPath, p) {
          if (apiPath === "discover/tv") {
            return p["first_air_date.gte"]
              ? { page: 1, total_pages: 1, results: [{ id: 75401, name: "全超时剧", origin_country: ["CN"], first_air_date: TOMORROW, popularity: 100, poster_path: "/n.jpg" }] }
              : { page: 1, total_pages: 1, results: [] };
          }
          return null;
        }
      });
      await assert.rejects(() => allNullDetBox.ctx.upcomingCnDrama({}), "17E: picked > 0 with all null details must reject");

      const empty200Box = createCatalogSandbox(IOS_JS, {
        captureErrors: true,
        onTmdbGet: async () => ({ page: 1, total_pages: 1, results: [] }),
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost
      });
      assert.deepEqual(Array.from(await empty200Box.ctx.upcomingCnDrama({})), []);
      assert.deepEqual(Array.from(await empty200Box.ctx.upcomingOverseasDrama({})), []);
      assert.deepEqual(Array.from(await empty200Box.ctx.upcomingReleases({})), []);
      assert.equal(empty200Box.errorLogs.length, 0, "17E: legitimate empty 200 must emit 0 error logs");

      // Zero Douban calls, zero season scans, TMDB concurrency <= 14, constant HTTP count across page=1 vs page=2, & single-page skip p2
      const makePool2PagesBox = () => createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 5,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet(apiPath, p) {
          if (apiPath === "discover/tv") {
            const pg = Number(p.page || 1);
            if (p["first_air_date.gte"]) {
              if (pg === 1) {
                return {
                  page: 1,
                  total_pages: 2,
                  results: Array.from({ length: 20 }, (_, i) => ({
                    id: 75500 + i, name: `常量新剧_${i}`, origin_country: ["CN"], first_air_date: TOMORROW, popularity: 300 - i, poster_path: `/c${i}.jpg`
                  }))
                };
              }
              if (pg === 2) {
                return {
                  page: 2,
                  total_pages: 2,
                  results: Array.from({ length: 12 }, (_, i) => ({
                    id: 75520 + i, name: `常量新剧2_${i}`, origin_country: ["CN"], first_air_date: TOMORROW, popularity: 200 - i, poster_path: `/c2_${i}.jpg`
                  }))
                };
              }
              return { page: pg, total_pages: 2, results: [] };
            }
            return { page: 1, total_pages: 1, results: [] };
          }
          if (/^tv\/\d+$/.test(apiPath)) {
            const id = Number(apiPath.split("/")[1]);
            return {
              id, origin_country: ["CN"], first_air_date: TOMORROW, status: "Returning Series",
              next_episode_to_air: { season_number: 1, episode_number: 1, air_date: TOMORROW },
              seasons: [{ season_number: 1, episode_count: 16, air_date: TOMORROW }]
            };
          }
          return { results: [] };
        }
      });
      const vmHttpP1 = makePool2PagesBox();
      const vmHttpP2 = makePool2PagesBox();
      const hp1 = await vmHttpP1.ctx.upcomingCnDrama({ page: 1, days_ahead: "45" });
      const hp2Direct = await vmHttpP2.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
      assert.equal(hp1.length, 16);
      assert.equal(hp2Direct.length, 16);
      assert.equal(vmHttpP1.httpCalls.length, 0, "17E: upcomingCnDrama must make 0 Douban/HTTP calls");
      assert.equal(vmHttpP2.httpCalls.length, 0, "17E: upcomingCnDrama page 2 must make 0 Douban/HTTP calls");
      assert.ok(!vmHttpP1.tmdbCalls.some((c) => /\/season\//.test(c.path)), "17E: must perform 0 season scans");
      assert.ok(vmHttpP1.stats().maxTmdbInFlight <= 14 && vmHttpP2.stats().maxTmdbInFlight <= 14, "17E: TMDB concurrency must stay <= 14");
      assert.equal(
        vmHttpP1.tmdbCalls.length,
        vmHttpP2.tmdbCalls.length,
        `17E: TMDB HTTP call count must be constant regardless of page=1 (${vmHttpP1.tmdbCalls.length}) vs page=2 (${vmHttpP2.tmdbCalls.length})`
      );
      assert.ok(
        !vmHttpP1.tmdbCalls.some((c) => c.path === "discover/tv" && c.params["air_date.gte"] && c.params.page === 2),
        "17E: single-page track (total_pages=1) must NOT fetch discover page 2"
      );
      const callsBeforeCachedP2 = vmHttpP1.tmdbCalls.length;
      const hp2Cached = await vmHttpP1.ctx.upcomingCnDrama({ page: 2, days_ahead: "45" });
      const hp3Oob = await vmHttpP1.ctx.upcomingCnDrama({ page: 3, days_ahead: "45" });
      assert.deepEqual(Array.from(hp2Cached, (x) => x.id), Array.from(hp2Direct, (x) => x.id));
      assert.deepEqual(Array.from(hp3Oob), []);
      assert.equal(vmHttpP1.tmdbCalls.length, callsBeforeCachedP2, "17E: cached page 2 & out-of-range page 3 must issue 0 extra TMDB calls");
    }

    // 17F. homeBanner 19 categories, Tier 0 dynamic promotion, shared CATEGORY_CACHE/dedupeFlight, & belongTo whitelist parameter isolation
    {
      for (const [label, meta] of [["IOS_JS", metaIos], ["TVOS_JS", metaTv]]) {
        const hbMod = meta.modules.find((m) => m.functionName === "homeBanner");
        const opts = hbMod.params.find((p) => p.name === "category").enumOptions;
        assert.equal(opts.length, 19, `17F(${label}): homeBanner must declare 19 categories`);
        assert.ok(opts.some((o) => o.value === "upcomingCnDrama") && opts.some((o) => o.value === "upcomingOverseasDrama"));
      }

      // Dynamic Tier 0 promotion + shared dedupeFlight/CATEGORY_CACHE for upcomingCnDrama & upcomingOverseasDrama
      for (const [fnName, regionCode] of [["upcomingCnDrama", "CN"], ["upcomingOverseasDrama", "US"]]) {
        const promoOrder = [];
        let relFills = [];
        const pBox = createCatalogSandbox(IOS_JS, {
          tmdbDelayMs: 2,
          onHttpGet: emptyDoubanGet,
          onHttpPost: emptyImdbPost,
          onTmdbGet: async (apiPath, p) => {
            if (apiPath === "discover/tv") {
              if (p["first_air_date.gte"]) {
                promoOrder.push(`${fnName}_discover`);
                return {
                  page: 1,
                  total_pages: 1,
                  results: Array.from({ length: 18 }, (_, i) => ({
                    id: 76000 + i, name: `Banner_${fnName}_${i}`, origin_country: [regionCode], first_air_date: TOMORROW, popularity: 200 - i, poster_path: `/p76_${i}.jpg`, backdrop_path: `/b76_${i}.jpg`
                  }))
                };
              }
              return { page: 1, total_pages: 1, results: [] };
            }
            if (apiPath.startsWith("tv/")) {
              const id = Number(apiPath.split("/")[1]);
              return {
                id, origin_country: [regionCode], first_air_date: TOMORROW, status: "Planned",
                seasons: [{ season_number: 1, episode_count: 10, air_date: TOMORROW }],
                images: { backdrops: [{ file_path: `/cb_${id}.jpg`, iso_639_1: null, width: 1920 }], posters: [{ file_path: `/cp_${id}.jpg`, iso_639_1: null, width: 1000 }] }
              };
            }
            return { results: [] };
          }
        });
        assert.equal(
          pBox.evalInSandbox(`CATEGORY_PRIORITY_TIER.${fnName}`),
          5,
          `17F: ${fnName} must default to Tier 5`
        );
        pBox.ctx.__pushPromo = (s) => promoOrder.push(s);
        pBox.evalInSandbox(`
          globalThis.__rels17F = [];
          for (let i = 0; i < 14; i++) TMDB_GATE(() => new Promise((r) => { globalThis.__rels17F.push(r); }), 30000, 30000, 0, "fill17F");
          TMDB_GATE(() => { __pushPromo("sentinel_prio1"); return Promise.resolve(); }, 30000, 30000, 1, "sent17F");
        `);
        const catP = pBox.ctx[fnName]({ page: 1, days_ahead: "45" });
        for (let i = 0; i < 20; i++) await Promise.resolve();
        assert.equal(pBox.evalInSandbox("CATEGORY_FLIGHT_STATE.size"), 1);
        assert.equal(pBox.evalInSandbox("Array.from(CATEGORY_FLIGHT_STATE.values())[0].tier"), 5, `17F: ${fnName} must start flight at tier 5`);
        const hbP = pBox.ctx.homeBanner({ category: fnName, days_ahead: "45" });
        for (let i = 0; i < 20; i++) await Promise.resolve();
        assert.equal(pBox.evalInSandbox("Array.from(CATEGORY_FLIGHT_STATE.values())[0].tier"), 0, `17F: homeBanner join must promote ${fnName} tier to 0`);
        pBox.evalInSandbox("globalThis.__rels17F[0]()");
        await delay(20);
        assert.equal(promoOrder[0], `${fnName}_discover`, `17F: promoted ${fnName} discover must dequeue before prio-1 sentinel, got ${JSON.stringify(promoOrder)}`);
        pBox.evalInSandbox("globalThis.__rels17F.slice(1).forEach((fn) => fn())");
        const [catRes, hbRes] = await Promise.all([catP, hbP]);
        assert.ok(
          promoOrder.indexOf(`${fnName}_discover`) >= 0 && promoOrder.indexOf("sentinel_prio1") > promoOrder.indexOf(`${fnName}_discover`),
          `17F: ${fnName} must preempt prio-1 sentinel`
        );
        assert.equal(pBox.evalInSandbox("CATEGORY_FLIGHT_STATE.size"), 0);
        assert.equal(catRes.length, 16);
        assert.equal(hbRes.length, 12, `17F: homeBanner(${fnName}) must cap at 12 items`);
        assert.ok(hbRes.every((x) => !!x.backdropPath), `17F: homeBanner(${fnName}) must select items with backdrop`);

        // Shared CATEGORY_CACHE across homeBanner & page 1 / page 2
        const callsAfterFlight = pBox.tmdbCalls.length;
        const p2Hit = await pBox.ctx[fnName]({ page: 2, days_ahead: "45" });
        const hbHit = await pBox.ctx.homeBanner({ category: fnName, days_ahead: "45" });
        assert.equal(p2Hit.length, 2, `17F: ${fnName} page 2 must return remaining 2 items from shared pool cache`);
        assert.equal(hbHit.length, 12);
        assert.equal(pBox.tmdbCalls.length, callsAfterFlight, `17F: shared pool cache for ${fnName} must serve page 2 & homeBanner with 0 extra TMDB calls`);
      }

      // belongTo whitelist parameter isolation across homeBanner categories
      const isoBox = createCatalogSandbox(IOS_JS, {
        tmdbDelayMs: 1,
        onHttpGet: async (url) => {
          if (url.includes("mesh.if.iqiyi.com")) {
            return { status: 200, data: { code: "A00000", data: { items: [{ contents: [{ title: "山河", tags: ["2026"], channelId: 2 }] }] } } };
          }
          return emptyDoubanGet(url);
        },
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "discover/movie") {
            return { page: 1, total_pages: 1, results: [{ id: 76501, title: "定档孤立影", release_date: TOMORROW, popularity: 100, vote_average: 8.1, vote_count: 100, genre_ids: [18], poster_path: "/m76501.jpg", backdrop_path: "/mb76501.jpg" }] };
          }
          if (apiPath === "discover/tv") {
            if ((p["first_air_date.gte"] && p["first_air_date.gte"] >= TODAY) || (p["air_date.gte"] && p["air_date.gte"] >= TODAY)) {
              return { page: 1, total_pages: 1, results: [{ id: 76502, name: "定档孤立剧", origin_country: ["CN"], first_air_date: TOMORROW, popularity: 95, vote_average: 8.0, vote_count: 100, genre_ids: [18], poster_path: "/t76502.jpg", backdrop_path: "/tb76502.jpg" }] };
            }
            return { page: 1, total_pages: 1, results: [] };
          }
          if (apiPath === "search/tv") {
            return { results: [{ id: 76503, name: "山河", first_air_date: "2026-03-01", genre_ids: [18], popularity: 95, poster_path: "/76503.jpg" }] };
          }
          if (apiPath === "movie/76501") return { id: 76501, release_date: TOMORROW, origin_country: ["US"], images: { backdrops: [{ file_path: "/mb76501.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/m76501.jpg", iso_639_1: null, width: 1000 }] } };
          if (apiPath === "tv/76502") return { id: 76502, origin_country: ["CN"], first_air_date: TOMORROW, status: "Planned", seasons: [{ season_number: 1, episode_count: 10, air_date: TOMORROW }], images: { backdrops: [{ file_path: "/tb76502.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t76502.jpg", iso_639_1: null, width: 1000 }] } };
          if (apiPath === "tv/76503") return { id: 76503, name: "山河", first_air_date: "2026-03-01", networks: [{ id: 1330 }], origin_country: ["CN"], status: "Returning Series", vote_average: 8.0, vote_count: 60, images: { backdrops: [{ file_path: "/tb76503.jpg", iso_639_1: null, width: 1920 }], posters: [{ file_path: "/t76503.jpg", iso_639_1: null, width: 1000 }] } };
          return { results: [] };
        }
      });

      // 1) Stale cnPlatformCharts media_type="tv" + platform="iqiyi" alongside category="upcomingReleases", upcoming_media_type="movie" MUST query movie ONLY
      const hbUpMv = await isoBox.ctx.homeBanner({
        category: "upcomingReleases",
        media_type: "tv",
        platform: "iqiyi",
        upcoming_media_type: "movie",
        days_ahead: "45"
      });
      assert.deepEqual(Array.from(hbUpMv, (x) => x.id), [76501]);
      assert.ok(isoBox.tmdbCalls.some((c) => c.path === "discover/movie"), "17F: upcomingReleases with upcoming_media_type=movie must query discover/movie");
      assert.ok(!isoBox.tmdbCalls.some((c) => c.path === "discover/tv"), "17F: stale cnPlatformCharts media_type=tv must NOT leak into upcomingReleases");
      assert.ok(!isoBox.httpCalls.some((c) => c.url.includes("iqiyi.com")), "17F: stale platform=iqiyi must NOT leak into upcomingReleases");

      // 2) Stale media_type="tv" + upcoming_media_type="all" + days_ahead="30" must query BOTH movie and tv with +30d window
      isoBox.tmdbCalls.length = 0;
      isoBox.evalInSandbox("CATEGORY_CACHE.clear();");
      const hbUpAll = await isoBox.ctx.homeBanner({
        category: "upcomingReleases",
        media_type: "tv",
        upcoming_media_type: "all",
        days_ahead: "30"
      });
      assert.ok(hbUpAll.some((x) => x.id === "movie.76501") && hbUpAll.some((x) => x.id === "tv.76502"), "17F: upcoming_media_type=all must override stale media_type=tv");
      assert.ok(
        isoBox.tmdbCalls.some((c) => c.path === "discover/movie" && c.params["primary_release_date.lte"] === bjDateShift(30)),
        "17F: upcomingReleases days_ahead=30 must forward +30d bound"
      );

      // 3) Stale movie/platform params alongside upcomingCnDrama + days_ahead="90" must query CN TV with +90d bound
      isoBox.tmdbCalls.length = 0;
      isoBox.evalInSandbox("CATEGORY_CACHE.clear();");
      const hbCn90 = await isoBox.ctx.homeBanner({
        category: "upcomingCnDrama",
        media_type: "movie",
        upcoming_media_type: "movie",
        platform: "tencent",
        days_ahead: "90"
      });
      assert.deepEqual(Array.from(hbCn90, (x) => x.id), [76502]);
      assert.ok(!isoBox.tmdbCalls.some((c) => c.path === "discover/movie"), "17F: upcomingCnDrama must ignore stale media_type/upcoming_media_type=movie");
      assert.ok(
        isoBox.tmdbCalls.some((c) => c.path === "discover/tv" && c.params.with_origin_country === "CN|HK|TW|MO" && c.params["first_air_date.lte"] === bjDateShift(90)),
        "17F: upcomingCnDrama must forward days_ahead=90"
      );

      // 4) cnPlatformCharts keeps platform + media_type, ignores upcoming_media_type & days_ahead
      isoBox.tmdbCalls.length = 0;
      isoBox.httpCalls.length = 0;
      isoBox.evalInSandbox("CATEGORY_CACHE.clear(); PLATFORM_CHART_CACHE.clear(); PLATFORM_TMDB_MATCH_CACHE.clear();");
      const hbPlat = await isoBox.ctx.homeBanner({
        category: "cnPlatformCharts",
        platform: "iqiyi",
        media_type: "tv",
        upcoming_media_type: "movie",
        days_ahead: "30"
      });
      assert.deepEqual(Array.from(hbPlat, (x) => x.id), [76503]);
      assert.ok(isoBox.httpCalls.some((c) => c.url.includes("iqiyi.com")), "17F: cnPlatformCharts must receive platform=iqiyi");

      // 5) recentTopRated ignores all stale upcoming/platform params
      isoBox.tmdbCalls.length = 0;
      isoBox.httpCalls.length = 0;
      isoBox.evalInSandbox("CATEGORY_CACHE.clear();");
      await isoBox.ctx.homeBanner({
        category: "recentTopRated",
        days_ahead: "30",
        upcoming_media_type: "movie",
        media_type: "movie",
        platform: "iqiyi"
      });
      assert.ok(isoBox.tmdbCalls.some((c) => c.path === "discover/movie") && isoBox.tmdbCalls.some((c) => c.path === "discover/tv"), "17F: recentTopRated must ignore stale media_type=movie");
      assert.ok(!isoBox.httpCalls.some((c) => c.url.includes("iqiyi.com")), "17F: recentTopRated must ignore stale platform=iqiyi");

      // 6) tvOS homeBanner upcomingCnDrama / upcomingOverseasDrama & isolation
      const tvIsoBox = createCatalogSandbox(TVOS_JS, {
        tmdbDelayMs: 1,
        onHttpGet: emptyDoubanGet,
        onHttpPost: emptyImdbPost,
        onTmdbGet: async (apiPath, p) => {
          if (apiPath === "discover/movie") {
            return { page: 1, total_pages: 1, results: [{ id: 76601, title: "TVOS影", release_date: TOMORROW, popularity: 100, poster_path: "/tv_m.jpg", backdrop_path: "/tv_mb.jpg" }] };
          }
          if (apiPath === "discover/tv") {
            const isCn = !!p.with_origin_country;
            return { page: 1, total_pages: 1, results: [{ id: isCn ? 76602 : 76603, name: isCn ? "TVOS国剧" : "TVOS外剧", origin_country: [isCn ? "CN" : "US"], first_air_date: TOMORROW, popularity: 100, poster_path: "/tv_t.jpg", backdrop_path: "/tv_tb.jpg" }] };
          }
          if (apiPath === "movie/76601") return { id: 76601, release_date: TOMORROW, origin_country: ["US"], images: { backdrops: [{ file_path: "/tv_mb.jpg", iso_639_1: null, width: 1920 }], posters: [] } };
          if (apiPath === "tv/76602" || apiPath === "tv/76603") {
            const id = Number(apiPath.split("/")[1]);
            return { id, origin_country: [id === 76602 ? "CN" : "US"], first_air_date: TOMORROW, status: "Planned", seasons: [{ season_number: 1, episode_count: 8, air_date: TOMORROW }], images: { backdrops: [{ file_path: "/tv_tb.jpg", iso_639_1: null, width: 1920 }], posters: [] } };
          }
          return { results: [] };
        }
      });
      const tvHbCn = await tvIsoBox.ctx.homeBanner({ category: "upcomingCnDrama", days_ahead: "30" });
      const tvHbOv = await tvIsoBox.ctx.homeBanner({ category: "upcomingOverseasDrama", days_ahead: "90" });
      const tvHbUpMv = await tvIsoBox.ctx.homeBanner({ category: "upcomingReleases", media_type: "tv", upcoming_media_type: "movie" });
      assert.deepEqual(Array.from(tvHbCn, (x) => x.id), [76602]);
      assert.deepEqual(Array.from(tvHbOv, (x) => x.id), [76603]);
      assert.deepEqual(Array.from(tvHbUpMv, (x) => x.id), [76601]);
    }
  }

  console.log("✅ All iOS, tvOS, concurrency, pagination, CN-exclusion, Douban-calibration, HTML-template, CN-platform-charts, upcoming-split, and .fwd distribution v1.4.5 tests passed");
  console.log("   Concurrency peaks (iOS):", iosStats);
})().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
