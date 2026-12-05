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
          if (onTmdbGet) {
            const custom = await onTmdbGet(apiPath, reqOpts.params || {});
            if (custom !== undefined) return custom;
          }
          await delay(tmdbDelayMs);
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

function readPackagedTemplate(templateName) {
  const iosRexPath = path.join(DIST_DIR, "jcc-private-cinema-iOS.rex");
  return execFileSync(
    "python3",
    [
      "-BO",
      "-c",
      "import sys, zipfile; sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))",
      iosRexPath,
      `rex-html/${templateName}`
    ],
    { encoding: "utf8" }
  );
}

function runHtmlTemplateCheck(templateName, item, opts = {}) {
  const html = readPackagedTemplate(templateName);
  assert.ok(html.includes('name="rex-widget"'), `${templateName} missing rex-widget meta`);
  assert.ok(html.includes('name="rex-artwork" content="palette,bottom-blur"'), `${templateName} missing rex-artwork meta`);
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
  assert.ok(styleMatch, `${templateName} missing style block`);
  const styleCss = styleMatch[1];
  assert.ok(!styleCss.includes("calc("), `${templateName} style must not use unsupported calc()`);
  assert.ok(!styleCss.includes("backdrop-filter"), `${templateName} style must not use unsupported backdrop-filter`);
  assert.ok(!styleCss.includes("::before"), `${templateName} style must not use unsupported ::before pseudo-element`);
  assert.ok(styleCss.includes("rgba(6,8,12,.42)"), `${templateName} .shade must use rgba(6,8,12,.42) top stop`);
  for (const pillCls of [".pill", ".pill-ep", ".pill-rate"]) {
    const ruleMatch = styleCss.match(new RegExp(`\\${pillCls}\\{([^}]*)\\}`));
    assert.ok(ruleMatch, `${templateName} missing ${pillCls} rule`);
    assert.ok(!ruleMatch[1].includes("max-width"), `${templateName} ${pillCls} must not set max-width`);
    assert.ok(!/text-overflow\s*:\s*ellipsis/i.test(ruleMatch[1]), `${templateName} ${pillCls} must not truncate with ellipsis`);
  }
  assert.ok(!html.includes(".pill-rate.is-local"), `${templateName} must remove dead .is-local rule`);
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m, `${templateName} missing inline script`);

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
  for (const id of ["card", "art", "epBadge", "rateBadge", "info", "logo", "title", "rule", "meta", "notice", "empty", "focusRing", "open"]) {
    elements[id] = makeEl(id);
  }

  let contentCb = null;
  let layoutCb = null;
  let artworkCb = null;
  const openCalls = [];
  let openMode = opts.openShouldThrow ? "sync-throw" : (opts.openMode || "resolve");
  let pendingResolvers = [];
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
    layout: { width: 240, height: 320, fontScale: 1, cornerRadius: 14 },
    artwork: (src) => {
      if (artworkThrows) throw new Error("simulated artwork throw");
      return artworkFn(src);
    },
    onContentChanged: (cb) => { contentCb = cb; },
    onLayoutChanged: (cb) => { layoutCb = cb; },
    onArtworkChanged: (cb) => { artworkCb = cb; },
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
  vm.runInNewContext(m[1], domSandbox, { filename: templateName });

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
    triggerArtwork: () => artworkCb()
  };
}

(async () => {
  // --------------------------------------------------------------------------
  // 1. iOS full concurrent suite + contract + genre-filtering checks
  // --------------------------------------------------------------------------
  const ios = createCatalogSandbox(IOS_JS);
  const metaIos = ios.ctx.WidgetMetadata;
  assert.equal(metaIos.id, "jcc.private.cinema");
  assert.ok(!metaIos.globalParams, "globalParams must be omitted");
  assert.equal(metaIos.modules.length, 17);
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

    // 2) Rating bounds & tiny positive rounding guard
    for (const badRate of [0, -3, NaN, Infinity, 10.01, 0.01]) {
      t.triggerContent([{ id: 1, type: "tmdb", mediaType: "movie", title: "BadRate", rating: badRate, posterPath: "https://img.test/x.jpg", genreTitle: "2026" }]);
      assert.equal(t.elements.rateBadge.textContent, "", `${tpl} rating ${badRate} must not render badge`);
    }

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
  // 3. tvOS full 17-module sweep + concise subtitle + cross-aspect fallback
  // --------------------------------------------------------------------------
  const tvos = createCatalogSandbox(TVOS_JS);
  const metaTv = tvos.ctx.WidgetMetadata;
  assert.equal(metaTv.id, "jcc.private.cinema.tv");
  assert.ok(!metaTv.globalParams, "tvOS globalParams must be omitted");
  assert.equal(metaTv.modules.length, 17);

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
  const tvosRexPath = path.join(distDir, "jcc-private-cinema-tvOS.rex");
  assert.ok(fs.existsSync(fwdPath), "dist/cinema.fwd missing");
  assert.ok(fs.existsSync(iconPath), "dist/icon.png missing");
  assert.ok(fs.existsSync(iosRexPath), "dist/jcc-private-cinema-iOS.rex missing");
  assert.ok(fs.existsSync(tvosRexPath), "dist/jcc-private-cinema-tvOS.rex missing");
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
  const catTtlStored = ch3CatBox.evalInSandbox('CATEGORY_CACHE.get("cat:overseasDrama:tv:rall:v5:hot_recent:p1").ttl');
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
  const nearCatTtl = catTtlBox.evalInSandbox('CATEGORY_CACHE.get("cat:overseasMovie:movie:rall:v8:hot_recent:p1").ttl');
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
    skipRexBox.httpCalls.some((c) => c.url.includes("rexxar/api/v2/tv/79001")),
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

  // 11G. Verify packaged .rex archives match v1.4.1 18 sections + 17 modules + 16 banner options
  const inspectRex = (rexFile, expectedScript) => JSON.parse(
    execFileSync(
      "python3",
      [
        "-BO",
        "-c",
        "import json,re,sys,zipfile; zf=zipfile.ZipFile(sys.argv[1]); lay=json.loads(zf.read('rex-layout.json').decode()); sc=zf.read(f'rex-scripts/{sys.argv[2]}').decode(); meta=json.loads(re.search(r'WidgetMetadata\\s*=\\s*(\\{[\\s\\S]*?\\n\\});', sc).group(1)); print(json.dumps({'layout':lay,'meta':meta}, ensure_ascii=False))",
        rexFile,
        expectedScript
      ],
      { encoding: "utf8" }
    )
  );
  for (const [rexPathPkg, scriptNm] of [[iosRexPath, "jcc.private.cinema.js"], [tvosRexPath, "jcc.private.cinema.tv.js"]]) {
    const pkg = inspectRex(rexPathPkg, scriptNm);
    assert.equal(pkg.layout.length, 18, `${path.basename(rexPathPkg)} must contain 18 sections`);
    assert.equal(pkg.meta.version, "1.4.1");
    assert.equal(pkg.meta.modules.length, 17);
    const hb = pkg.meta.modules.find((m) => m.functionName === "homeBanner");
    assert.equal(hb.params.find((p) => p.name === "category").value, "recentTopRated");
    assert.equal(hb.params.find((p) => p.name === "category").enumOptions.length, 16);
    assert.equal(pkg.layout[0].items[0].params.find((p) => p.key === "category").value, "recentTopRated");
    const row4 = pkg.layout.find((s) => s.id === "row-4-western-drama");
    assert.ok(row4 && row4.items[0].params.some((p) => p.key === "region" && p.value === "western"), "row-4-western-drama must pass region=western");
    const odMod = pkg.meta.modules.find((m) => m.functionName === "overseasDramaLatest");
    assert.equal(odMod.params.find((p) => p.name === "region").value, "all", "overseasDramaLatest default region in WidgetMetadata must stay all");
    const jkMod = pkg.meta.modules.find((m) => m.functionName === "jpKrDramaLatest");
    assert.equal(jkMod.params.find((p) => p.name === "region").value, "jpkr", "jpKrDramaLatest default region in WidgetMetadata must be jpkr");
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

  // 12D. 18-section realistic iOS cold-start stress simulation (~300+ unique TMDB details, zero queueTimeouts)
  const csItemsByKey = new Map();
  const coldStartBox = createCatalogSandbox(IOS_JS, {
    tmdbDelayMs: 60,
    onHttpGet: emptyDoubanGet,
    onHttpPost: emptyImdbPost,
    onTmdbGet: async (apiPath, p) => {
      if (apiPath === "discover/movie" || apiPath === "discover/tv") {
        const isTv = apiPath === "discover/tv";
        const isUp = !!((p["primary_release_date.gte"] && p["primary_release_date.gte"] >= TODAY) || (p["air_date.gte"] && p["air_date.gte"] >= TODAY) || (p["first_air_date.gte"] && p["first_air_date.gte"] >= TODAY));
        const isCl = !!((p["primary_release_date.lte"] && p["primary_release_date.lte"] < DAYS_120_AGO) || (p["first_air_date.lte"] && p["first_air_date.lte"] < DAYS_120_AGO));
        const keySeed = (isTv ? 200000 : 100000) +
          (isUp ? 9000 : (isCl ? 8000 : 0)) +
          String(p.with_origin_country || "all").split("").reduce((a, ch) => a + ch.charCodeAt(0) * 13, 0) +
          String(p.with_genres || "").split("").reduce((a, ch) => a + ch.charCodeAt(0) * 7, 0);
        const dt = isUp ? TOMORROW : (isCl ? "2015-05-01" : bjDateShift(-2));
        return {
          results: Array.from({ length: 20 }, (_, i) => {
            const id = keySeed + i;
            csItemsByKey.set(`${isTv ? "tv" : "movie"}:${id}`, { dt, isUp, isCl });
            return isTv
              ? { id, name: `CS_TV_${id}`, original_name: `CS_TV_${id}`, first_air_date: dt, popularity: 200 - i, vote_average: 8.2, vote_count: 600, origin_country: p.with_origin_country === "CN" ? ["CN"] : ["US"], genre_ids: [18, 16, 99, 10762, 10764], poster_path: `/tp${id}.jpg`, backdrop_path: `/tb${id}.jpg` }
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
        const meta = csItemsByKey.get(`tv:${id}`) || { dt: bjDateShift(-2), isUp: false };
        return {
          id, name: `CS_TV_${id}`, first_air_date: meta.dt, origin_country: ["US"], genres: [{ id: 18 }], vote_average: 8.2, vote_count: 600,
          status: meta.isUp ? "Planned" : "Ended",
          last_episode_to_air: meta.isUp ? null : { season_number: 1, episode_number: 8, air_date: meta.dt },
          next_episode_to_air: null,
          seasons: [{ season_number: 1, episode_count: 8 }], external_ids: {},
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
    coldStartBox.ctx.upcomingReleases({ media_type: "all", days_ahead: "45" })
  ]);
  const csTmdbStats = coldStartBox.evalInSandbox("TMDB_GATE.stats()");
  const csDoubanStats = coldStartBox.evalInSandbox("DOUBAN_GATE.stats()");
  assert.equal(csTmdbStats.queueTimeouts, 0, `18-section cold start must have ZERO TMDB queue timeouts, got ${csTmdbStats.queueTimeouts}`);
  assert.equal(csDoubanStats.queueTimeouts, 0, `18-section cold start must have ZERO Douban queue timeouts, got ${csDoubanStats.queueTimeouts}`);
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

  // 12I. build.py validate_rex_package rejects tampered .rex with duplicate homeBanner enumOptions (16 entries, 15 unique)
  const dupBannerCheck = execFileSync(
    "python3",
    [
      "-BO",
      "-c",
      [
        "import importlib.util, re, sys, tempfile, zipfile",
        "from pathlib import Path",
        "spec = importlib.util.spec_from_file_location('bmod', sys.argv[1])",
        "bmod = importlib.util.module_from_spec(spec)",
        "spec.loader.exec_module(bmod)",
        "src_rex = Path(sys.argv[2])",
        "with tempfile.TemporaryDirectory() as td:",
        "  bad_rex = Path(td) / 'bad.rex'",
        "  with zipfile.ZipFile(src_rex, 'r') as zin, zipfile.ZipFile(bad_rex, 'w') as zout:",
        "    for nm in zin.namelist():",
        "      data = zin.read(nm)",
        "      if nm == 'rex-scripts/jcc.private.cinema.js':",
        "        txt = data.decode()",
        "        txt = txt.replace('\"value\": \"upcomingReleases\"', '\"value\": \"recentTopRated\"', 1)",
        "        data = txt.encode()",
        "      zout.writestr(nm, data)",
        "  try:",
        "    bmod.validate_rex_package(bad_rex, 2, 'jcc.private.cinema.js', expected_base_url=sys.argv[3])",
        "    raise SystemExit('expected failure')",
        "  except ValueError as e:",
        "    assert 'duplicate' in str(e), str(e)",
        "print('DUP_BANNER_REJECTED_OK')"
      ].join("\n"),
      path.join(BASE_DIR, "build.py"),
      iosRexPath,
      EXPECTED_BASE_URL
    ],
    { encoding: "utf8" }
  );
  assert.ok(dupBannerCheck.includes("DUP_BANNER_REJECTED_OK"));

  console.log("✅ All iOS, tvOS, concurrency, pagination, CN-exclusion, Douban-calibration, HTML-template, and .fwd distribution v1.4.1 tests passed");
  console.log("   Concurrency peaks (iOS):", iosStats);
})().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
