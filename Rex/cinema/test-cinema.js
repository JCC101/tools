#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert/strict");

const BASE_DIR = __dirname;
const IOS_JS = path.join(BASE_DIR, "dist", "jcc.private.cinema.js");
const TVOS_JS = path.join(BASE_DIR, "dist", "jcc.private.cinema.tv.js");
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

  const allMoviesById = new Map();
  for (const m of mockMoviesPage1.concat(mockMoviesPage2)) {
    allMoviesById.set(m.id, m);
  }
  const allTvsById = new Map();
  for (const t of mockTvsPage1.concat(mockTvsPage2)) {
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
            let list = (reqPage === 2 ? mockMoviesPage2 : (reqPage === 1 ? mockMoviesPage1 : [])).slice();
            if (p.with_origin_country === "CN") {
              list = list.filter((m) => cnMovieDiscoverIds.has(m.id));
            }
            const minVotes = Number(p["vote_count.gte"] || 0);
            if (minVotes > 0) {
              list = list.filter((m) => (m.vote_count || 0) >= minVotes);
            }
            list = list.filter((m) => matchesGenreFilter(m.genre_ids, p.with_genres, p.without_genres));
            if (p["primary_release_date.lte"]) {
              list = list.filter((m) => m.release_date <= p["primary_release_date.lte"]);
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
            let list = (reqPage === 2 ? mockTvsPage2 : (reqPage === 1 ? mockTvsPage1 : [])).slice();
            if (p.with_origin_country === "CN") {
              list = list.filter((t) => cnTvIds.has(t.id));
            }
            const minVotes = Number(p["vote_count.gte"] || 0);
            if (minVotes > 0) {
              list = list.filter((t) => (t.vote_count || 0) >= minVotes);
            }
            list = list.filter((t) => matchesGenreFilter(t.genre_ids, p.with_genres, p.without_genres));
            if (p["first_air_date.lte"]) {
              list = list.filter((t) => t.first_air_date <= p["first_air_date.lte"]);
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
                origin_country: cnMovieAllIds.has(id) ? ["CN"] : ["US"],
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
            return {
              id,
              name: t ? t.name : `剧集${id}`,
              original_name: t ? t.original_name : `Show ${id}`,
              overview: t ? t.overview : "测试剧集",
              genres: ((t && t.genre_ids) || [99]).map((gid) => ({ id: gid })),
              vote_average: t ? t.vote_average : 8.5,
              vote_count: t ? t.vote_count : 50,
              status: "Ended",
              first_air_date: DAYS_10_AGO,
              last_episode_to_air: { season_number: 1, episode_number: 5, air_date: DAYS_10_AGO },
              next_episode_to_air: null,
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

function runHtmlTemplateCheck(templateName, item, opts = {}) {
  const html = fs.readFileSync(path.join(HTML_DIR, templateName), "utf8");
  assert.ok(html.includes('name="rex-widget"'), `${templateName} missing rex-widget meta`);
  assert.ok(html.includes('name="rex-artwork" content="palette,bottom-blur"'), `${templateName} missing rex-artwork meta`);
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
  assert.ok(styleMatch, `${templateName} missing style block`);
  const styleCss = styleMatch[1];
  assert.ok(!styleCss.includes("calc("), `${templateName} style must not use unsupported calc()`);
  assert.ok(!styleCss.includes("backdrop-filter"), `${templateName} style must not use unsupported backdrop-filter`);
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
  assert.equal(metaIos.modules.length, 10);
  assert.equal(ios.ctx.recentUpdatesLatest, undefined, "recentUpdatesLatest must be removed");
  for (const mod of metaIos.modules) {
    assert.equal(typeof ios.ctx[mod.functionName], "function", `missing global fn ${mod.functionName}`);
  }

  const [
    iosBanner,
    iosOverseasMovie,
    iosOverseasDrama,
    iosCnDrama,
    iosCnMovie,
    iosOverseasAnime,
    iosCnAnime,
    iosDocAll,
    iosVariety,
    iosKids
  ] = await Promise.all([
    ios.ctx.homeBanner({ category: "overseasMovieLatest" }),
    ios.ctx.overseasMovieLatest({}),
    ios.ctx.overseasDramaLatest({}),
    ios.ctx.cnDramaLatest({}),
    ios.ctx.cnMovieLatest({}),
    ios.ctx.overseasAnimeLatest({}),
    ios.ctx.cnAnimeLatest({}),
    ios.ctx.documentaryLatest({ doc_type: "all", sort_mode: "top_rated" }),
    ios.ctx.cnVarietyLatest({}),
    ios.ctx.kidsAnimationLatest({})
  ]);

  const iosStats = ios.stats();
  assert.ok(iosStats.maxDoubanInFlight <= 5, `Douban concurrency exceeded 5: ${iosStats.maxDoubanInFlight}`);
  assert.ok(iosStats.maxTmdbInFlight <= 14, `TMDB concurrency exceeded 14: ${iosStats.maxTmdbInFlight}`);
  assert.ok(!ios.tmdbCalls.some((c) => c.path.startsWith("/")), "TMDB path must not start with /");

  assertValidVideoItems(iosBanner, { expectMixed: false, expectPlatform: "ios" });
  assertValidVideoItems(iosDocAll, { expectMixed: true, expectPlatform: "ios" });
  for (const list of [iosOverseasMovie, iosOverseasDrama, iosCnDrama, iosCnMovie, iosOverseasAnime, iosCnAnime, iosVariety, iosKids]) {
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
  assert.ok(t1Done.elements.art.getAttribute("src").includes("clean_2001_p.jpg"), "template-1 must pick posterPath");

  const t1Tmdb = runHtmlTemplateCheck("template-1.html", changAnIos);
  assert.equal(t1Tmdb.elements.epBadge.textContent, "更至6集");
  assert.ok(!t1Tmdb.elements.epBadge.className.includes("is-done"));
  assert.equal(t1Tmdb.elements.rateBadge.textContent, "TMDB 7.8");
  assert.ok(t1Tmdb.elements.rateBadge.className.includes("is-tmdb"), "TMDB rating pill should have is-tmdb");
  assert.ok(t1Tmdb.elements.meta.className.includes("is-fresh"), "today update should highlight is-fresh");

  const starMovieIos = iosOverseasMovie.find((it) => it.id === 1001);
  const t2Movie = runHtmlTemplateCheck("template-2.html", starMovieIos);
  assert.ok(t2Movie.elements.art.getAttribute("src").includes("clean_1001_b.jpg"), "template-2 must pick backdropPath");
  assert.ok(t2Movie.elements.meta.className.includes("is-fresh"), "today release movie should highlight is-fresh");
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
    assert.equal(t.elements.meta.textContent, "今日更新 · 剧情");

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
  // 3. tvOS full 10-module sweep + concise subtitle + cross-aspect fallback
  // --------------------------------------------------------------------------
  const tvos = createCatalogSandbox(TVOS_JS);
  const metaTv = tvos.ctx.WidgetMetadata;
  assert.equal(metaTv.id, "jcc.private.cinema.tv");
  assert.ok(!metaTv.globalParams, "tvOS globalParams must be omitted");
  assert.equal(metaTv.modules.length, 10);

  const tvResults = await Promise.all([
    tvos.ctx.homeBanner({ category: "overseasMovieLatest" }),
    tvos.ctx.overseasMovieLatest({}),
    tvos.ctx.overseasDramaLatest({}),
    tvos.ctx.cnDramaLatest({}),
    tvos.ctx.cnMovieLatest({}),
    tvos.ctx.overseasAnimeLatest({}),
    tvos.ctx.cnAnimeLatest({}),
    tvos.ctx.documentaryLatest({ doc_type: "all" }),
    tvos.ctx.cnVarietyLatest({}),
    tvos.ctx.kidsAnimationLatest({})
  ]);
  assertValidVideoItems(tvResults[0], { expectMixed: false, expectPlatform: "tvos" });
  assertValidVideoItems(tvResults[7], { expectMixed: true, expectPlatform: "tvos" });
  for (const idx of [1, 2, 3, 4, 5, 6, 8, 9]) {
    assertValidVideoItems(tvResults[idx], { expectMixed: false, expectPlatform: "tvos" });
  }
  const nightTrackerTv = tvResults[2].find((it) => it.id === 2001);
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
  assertValidVideoItems(protoBanner, { expectMixed: false, expectPlatform: "ios" });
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
  const distDir = path.join(BASE_DIR, "dist");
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
  const fwdIos = fwd.widgets.find((w) => w.id === "jcc.private.cinema");
  const fwdTvos = fwd.widgets.find((w) => w.id === "jcc.private.cinema.tv");
  assert.ok(fwdIos && fwdIos.version === metaIos.version && fwdIos.url === "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc.private.cinema.js");
  assert.ok(fwdTvos && fwdTvos.version === metaTv.version && fwdTvos.url === "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc.private.cinema.tv.js");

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

  console.log("✅ All iOS, tvOS, concurrency, pagination, CN-exclusion, Douban-calibration, HTML-template, and .fwd distribution v1.2.5 tests passed");
  console.log("   Concurrency peaks (iOS):", iosStats);
})().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
