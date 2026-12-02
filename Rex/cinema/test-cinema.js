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
const TOMORROW = bjDateShift(1);
const CUR_YEAR = TODAY.slice(0, 4);

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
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
  let failOnceTvId = opts.failOnceTvId || null;
  let failOnceUsed = false;
  let jfLoginCount = 0;
  let jfRejectToken1 = !!opts.jfRejectToken1;
  let jfUserMeStatus = opts.jfUserMeStatus || 200;
  let currentJfPassword = opts.jfPassword || "jfpass";
  let failOnceSeries503 = !!opts.failOnceSeries503;

  const tmdbCalls = [];
  const httpCalls = [];
  const embyAuthSchemes = [];
  const storageMap = opts.storageMap || new Map();
  const storageOps = [];

  const mockMovies = [
    {
      id: 1001,
      title: "星际回声",
      original_title: "Echoes of Space",
      release_date: TODAY,
      popularity: 180,
      vote_average: 8.1,
      vote_count: 120,
      genre_ids: [878, 99],
      origin_country: ["US"],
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
      origin_country: ["CN"],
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
      origin_country: ["GB"],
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
      origin_country: ["US"],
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
      origin_country: ["FR"],
      poster_path: "/m1005_p.jpg",
      backdrop_path: "",
      overview: "验证iOS与tvOS封面回退差异"
    }
  ];

  const mockTvs = [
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
      genre_ids: [18, 16, 10762, 10764],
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
    }
  ];

  const Widget = {
    storage: {
      get: (k) => {
        storageOps.push({ op: "get", key: k });
        return storageMap.has(k) ? storageMap.get(k) : undefined;
      },
      set: (k, v) => {
        storageOps.push({ op: "set", key: k, value: v });
        storageMap.set(k, v);
      },
      remove: (k) => {
        storageOps.push({ op: "remove", key: k });
        storageMap.delete(k);
      }
    },
    tmdb: {
      get: async (apiPath, reqOpts = {}) => {
        tmdbInFlight++;
        maxTmdbInFlight = Math.max(maxTmdbInFlight, tmdbInFlight);
        tmdbCalls.push({ path: apiPath, params: reqOpts.params || {} });
        try {
          await delay(12);
          if (apiPath === "discover/movie") {
            const p = reqOpts.params || {};
            let list = mockMovies.slice();
            if (p.with_origin_country === "CN") list = list.filter((m) => m.origin_country.includes("CN"));
            if (p.with_genres === "99") list = list.filter((m) => m.genre_ids.includes(99));
            if (p["primary_release_date.lte"]) {
              list = list.filter((m) => m.release_date <= p["primary_release_date.lte"]);
            }
            if (p.sort_by === "vote_average.desc") {
              list.sort((a, b) => b.vote_average - a.vote_average);
            }
            return { results: list };
          }
          if (apiPath === "discover/tv") {
            const p = reqOpts.params || {};
            let list = mockTvs.slice();
            if (p.with_origin_country === "CN") list = list.filter((t) => t.origin_country.includes("CN"));
            if (p.with_genres === "99") list = list.filter((t) => t.genre_ids.includes(99));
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
          if (apiPath.startsWith("find/")) {
            const imdbId = apiPath.split("/")[1];
            if (imdbId === "tt2001001") {
              return { movie_results: [], tv_results: [{ id: 2001, name: "暗夜追凶" }] };
            }
            if (imdbId === "tt2002002") {
              return { movie_results: [], tv_results: [{ id: 2002, name: "长安长风" }] };
            }
            if (imdbId === "tt1001001") {
              return { movie_results: [{ id: 1001, title: "星际回声" }], tv_results: [] };
            }
            return { movie_results: [], tv_results: [] };
          }
          if (apiPath === "search/movie") {
            const q = (reqOpts.params && reqOpts.params.query) || "";
            const yr = Number((reqOpts.params && reqOpts.params.year) || 0);
            if (q.includes("归途风雪")) {
              const all = [{ id: 1002, title: "归途风雪", original_title: "Snowbound", release_date: DAYS_20_AGO, vote_count: 45, popularity: 95 }];
              return { results: yr ? all.filter((r) => Number(r.release_date.slice(0, 4)) === yr) : all };
            }
            if (q.includes("本地评分片")) {
              return {
                results: [{ id: 1006, title: "本地评分片", original_title: "Local Rated", release_date: DAYS_10_AGO, vote_count: 0, popularity: 50 }]
              };
            }
            return { results: [] };
          }
          if (apiPath === "search/tv") {
            const q = (reqOpts.params && reqOpts.params.query) || "";
            const yr = Number((reqOpts.params && (reqOpts.params.first_air_date_year || reqOpts.params.year)) || 0);
            if (q.includes("时光之城")) {
              const candidates = [
                { id: 2025, name: "时光之城", original_name: "时光之城", first_air_date: "2025-02-01", vote_count: 10, popularity: 80 },
                { id: 2005, name: "时光之城", original_name: "City of Time", first_air_date: "2005-06-01", vote_count: 50, popularity: 30 }
              ];
              return { results: yr ? candidates.filter((r) => Number(r.first_air_date.slice(0, 4)) === yr) : candidates };
            }
            if (q.includes("迷雾重重")) {
              return {
                results: [
                  { id: 2030, name: "迷雾重重", original_name: "Fog", first_air_date: "2001-01-01", vote_count: 100, popularity: 40 },
                  { id: 2031, name: "迷雾重重", original_name: "Fog", first_air_date: "2001-06-01", vote_count: 90, popularity: 35 },
                  { id: 2032, name: "迷雾重重", original_name: "Fog", first_air_date: "2025-01-01", vote_count: 10, popularity: 20 }
                ]
              };
            }
            return { results: [] };
          }
          if (apiPath.startsWith("movie/")) {
            const id = Number(apiPath.split("/")[1]);
            const m = mockMovies.find((x) => x.id === id) || mockMovies[0];
            if (id === 1005) {
              return {
                id,
                title: m.title,
                original_title: m.original_title,
                release_date: m.release_date,
                overview: m.overview,
                genres: [{ id: 35, name: "喜剧" }],
                vote_average: m.vote_average,
                vote_count: m.vote_count,
                imdb_id: "tt1005005",
                images: { backdrops: [], posters: [{ file_path: "/clean_m1005_p.jpg", iso_639_1: null, width: 1000, vote_average: 5, vote_count: 10 }] }
              };
            }
            if (id === 1006 || id === 1007 || id === 1008) {
              const isOver = id === 1008;
              return {
                id,
                title: id === 1006 ? "本地评分片" : (isOver ? "越界外分片" : "极低本地分片"),
                original_title: `Special ${id}`,
                release_date: DAYS_10_AGO,
                overview: "评分边界测试影片",
                genres: [{ id: 18 }],
                vote_average: isOver ? 11 : 0,
                vote_count: isOver ? 200 : 0,
                imdb_id: "",
                images: {
                  backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920, vote_average: 0, vote_count: 0 }],
                  posters: [{ file_path: `/clean_${id}_p.jpg`, iso_639_1: null, width: 1000, vote_average: 0, vote_count: 0 }]
                }
              };
            }
            if (id >= 1010 && id <= 1099) {
              return {
                id,
                title: `分页电影${id}`,
                original_title: `Page Film ${id}`,
                release_date: DAYS_10_AGO,
                overview: `分页测试影片 ${id}`,
                genres: [{ id: 18 }],
                vote_average: 7.5,
                vote_count: 35,
                imdb_id: "",
                images: {
                  backdrops: [{ file_path: `/clean_${id}_b.jpg`, iso_639_1: null, width: 1920, vote_average: 5, vote_count: 5 }],
                  posters: [{ file_path: `/clean_${id}_p.jpg`, iso_639_1: null, width: 1000, vote_average: 5, vote_count: 5 }]
                }
              };
            }
            return {
              id,
              title: m.title,
              original_title: m.original_title,
              release_date: m.release_date,
              overview: m.overview,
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
          if (/^tv\/\d+\/season\/\d+$/.test(apiPath)) {
            const parts = apiPath.split("/");
            const id = Number(parts[1]);
            if (id === 2002) {
              return {
                episodes: [
                  { episode_number: 6, air_date: TODAY },
                  { episode_number: 7, air_date: TOMORROW }
                ]
              };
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
              // Returning Series 但第2季12集已播完且无后续排期 -> 必须判定为 S2全12集 / S2 全12集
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
                genres: [{ id: 18 }, { id: 16 }],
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
            if (id === 2005) {
              return {
                id,
                name: "时光之城",
                original_name: "City of Time",
                overview: "2005年老剧补档单集测试",
                genres: [{ id: 18 }],
                vote_average: 8.4,
                vote_count: 100,
                status: "Ended",
                first_air_date: "2005-06-01",
                last_episode_to_air: { season_number: 1, episode_number: 20, air_date: "2005-10-01" },
                next_episode_to_air: null,
                seasons: [{ season_number: 1, episode_count: 20 }],
                number_of_episodes: 20,
                external_ids: {},
                images: {
                  backdrops: [{ file_path: "/clean_2005_b.jpg", iso_639_1: null, width: 1920, vote_average: 7, vote_count: 10 }],
                  posters: [{ file_path: "/clean_2005_p.jpg", iso_639_1: null, width: 1000, vote_average: 7, vote_count: 10 }]
                }
              };
            }
            return {
              id,
              name: "地球脉动：极境",
              original_name: "Planet Pulse",
              overview: "高分纪录剧集",
              genres: [{ id: 99 }],
              vote_average: 9.3,
              vote_count: 110,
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
        const authVal = hdrs.Authorization || hdrs["X-Emby-Authorization"] || "";
        if (authVal) {
          embyAuthSchemes.push({
            url,
            scheme: String(authVal).split(/\s+/)[0],
            header: hdrs.Authorization ? "Authorization" : "X-Emby-Authorization"
          });
        }
        httpCalls.push({ method: "GET", url, headers: hdrs, params: qparams });

        const uObj = new URL(url.startsWith("http") ? url : `https://${url}`);
        const pathname = uObj.pathname;
        const mergedParams = Object.assign({}, qparams);
        for (const [k, v] of uObj.searchParams.entries()) {
          if (mergedParams[k] === undefined) mergedParams[k] = v;
        }

        // Emby / Jellyfin mock routes (do not count against Douban concurrency)
        if (url.startsWith("https://emby.test.local")) {
          await delay(8);
          if (pathname === "/emby/System/Info/Public") {
            return { status: 200, data: { ProductName: "Emby Server", ServerName: "My Emby", Version: "4.8.8.0" } };
          }
          if (pathname === "/System/Info/Public") {
            return { status: 404, data: {} };
          }
          const tok = hdrs["X-Emby-Token"] || "";
          if (tok !== "VALID-API-KEY" && tok !== "RESTRICTED-API-KEY" && tok !== "KEY-403-404") {
            return { status: tok === "FORBIDDEN-KEY" ? 403 : 401, data: {} };
          }
          if (pathname === "/emby/Users") {
            if (tok === "RESTRICTED-API-KEY" || tok === "KEY-403-404") return { status: 403, data: {} };
            return {
              status: 200,
              data: [
                { Id: "u_disabled", Name: "Guest", Policy: { IsDisabled: true } },
                { Id: "u1", Name: "JCC", Policy: { IsDisabled: false } },
                { Id: "u2", Name: "Bob", Policy: { IsDisabled: false } },
                { Id: "u3", Name: "Carol", Policy: { IsDisabled: false } }
              ]
            };
          }
          if (pathname === "/emby/Users/u1") return { status: 200, data: { Id: "u1", Name: "JCC" } };
          if (pathname === "/emby/Users/u2") return { status: 200, data: { Id: "u2", Name: "Bob" } };
          if (pathname === "/emby/Users/u3") return { status: 200, data: { Id: "u3", Name: "Carol" } };
          if (pathname === "/emby/Users/Me") {
            if (tok === "KEY-403-404") return { status: 404, data: {} };
            if (jfUserMeStatus !== 200) return { status: jfUserMeStatus, data: {} };
            return { status: 200, data: { Id: "u1", Name: "JCC" } };
          }
          if (pathname === "/emby/Users/u1/Items") {
            const extraMovies = Array.from({ length: 50 }, (_, idx) => {
              const tid = 1010 + idx;
              const dOffset = Math.floor(idx / 24);
              const hh = String(23 - (idx % 24)).padStart(2, "0");
              const dateIso = bjDateShift(-(10 + dOffset));
              return {
                Id: `e_page_${tid}`,
                Name: `分页电影${tid}`,
                OriginalTitle: `Page Film ${tid}`,
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${dateIso}T${hh}:00:00.000Z`,
                ProviderIds: { Tmdb: String(tid) },
                ImageTags: { Primary: `p_${tid}` },
                BackdropImageTags: [`b_${tid}`]
              };
            });
            const u1All = [
              {
                Id: "e_m1",
                Name: "星际回声",
                OriginalTitle: "Echoes of Space",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${TODAY}T12:00:00.000Z`,
                ProviderIds: { Tmdb: "1001" },
                ImageTags: { Primary: "pm1" },
                BackdropImageTags: ["bm1"]
              },
              {
                Id: "e_ep_virtual",
                Name: "虚拟缺失集",
                Type: "Episode",
                IsVirtualItem: true,
                SeriesId: "e_s_virt",
                SeriesName: "虚拟剧集",
                ParentIndexNumber: 1,
                IndexNumber: 1,
                DateCreated: `${TODAY}T11:50:00.000Z`
              },
              {
                Id: "e_m1_4k",
                Name: "星际回声 4K",
                OriginalTitle: "Echoes of Space",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${TODAY}T11:30:00.000Z`,
                ProviderIds: { Tmdb: "1001" },
                ImageTags: { Primary: "pm1_4k" },
                BackdropImageTags: ["bm1_4k"]
              },
              {
                Id: "e_ep1",
                Name: "第12集",
                Type: "Episode",
                SeriesId: "e_s2001",
                SeriesName: "暗夜追凶",
                ParentIndexNumber: 2,
                IndexNumber: 12,
                ProviderIds: { Tmdb: "999999" },
                ImageTags: { Primary: "ep1_img" },
                DateCreated: `${TODAY}T11:00:00.000Z`
              },
              {
                Id: "e_ep_2002",
                Name: "第6集",
                Type: "Episode",
                SeriesId: "e_s2002",
                SeriesName: "长安长风",
                ParentIndexNumber: 1,
                IndexNumber: 6,
                DateCreated: `${TODAY}T10:00:00.000Z`
              },
              {
                Id: "e_m2",
                Name: "归途风雪",
                OriginalTitle: "Snowbound",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${TODAY}T09:00:00.000Z`,
                ProviderIds: {},
                ImageTags: { Primary: "p1002" },
                BackdropImageTags: ["b1002"]
              },
              {
                Id: "e_ep_2005",
                Name: "第1集",
                Type: "Episode",
                SeriesId: "e_s2005",
                SeriesName: "时光之城",
                ParentIndexNumber: 1,
                IndexNumber: 1,
                ImageTags: { Primary: "ep2005_tag" },
                DateCreated: `${TODAY}T08:00:00.000Z`
              },
              {
                Id: "e_ep_ambig",
                Name: "第1集",
                Type: "Episode",
                SeriesId: "e_s_ambig",
                SeriesName: "迷雾重重",
                ParentIndexNumber: 1,
                IndexNumber: 1,
                DateCreated: `${TODAY}T07:00:00.000Z`
              },
              {
                Id: "e_ep_orphan",
                Name: "第1集",
                Type: "Episode",
                SeriesId: "e_s_orphan",
                SeriesName: "无父剧信息",
                ParentIndexNumber: 1,
                IndexNumber: 1,
                ProviderIds: { Tmdb: "888888" },
                ImageTags: { Primary: "ep_orphan_tag" },
                DateCreated: `${TODAY}T06:00:00.000Z`
              },
              {
                Id: "e_m_local",
                Name: "本地评分片",
                OriginalTitle: "Local Rated",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                CommunityRating: 8.2,
                DateCreated: `${TODAY}T05:00:00.000Z`,
                ProviderIds: {},
                ImageTags: { Primary: "p1006" },
                BackdropImageTags: ["b1006"]
              },
              {
                Id: "e_ep2",
                Name: "第11集",
                Type: "Episode",
                SeriesId: "e_s2001",
                SeriesName: "暗夜追凶",
                ParentIndexNumber: 2,
                IndexNumber: 11,
                DateCreated: `${YEST}T10:00:00.000Z`
              },
              // Duplicate Episode.Id later in stream to verify seenEpisodeIds deduplication
              {
                Id: "e_ep1",
                Name: "第12集(重复)",
                Type: "Episode",
                SeriesId: "e_s2001",
                SeriesName: "暗夜追凶",
                ParentIndexNumber: 2,
                IndexNumber: 12,
                DateCreated: `${YEST}T09:00:00.000Z`
              },
              ...extraMovies
            ];
            const inc = String(mergedParams.IncludeItemTypes || "");
            const reqTypes = inc ? inc.split(",").map((s) => s.trim()).filter(Boolean) : [];
            const excludeVirtual = mergedParams.IsVirtualItem === "false";
            const filtered = u1All.filter((it) => {
              if (excludeVirtual && it.IsVirtualItem) return false;
              if (reqTypes.length && !reqTypes.includes(it.Type)) return false;
              return true;
            });
            const start = Math.max(0, Number(mergedParams.StartIndex) || 0);
            const limit = Math.max(1, Number(mergedParams.Limit) || 50);
            return {
              status: 200,
              data: {
                Items: filtered.slice(start, start + limit),
                TotalRecordCount: filtered.length
              }
            };
          }
          if (pathname === "/emby/Users/u2/Items") {
            const u2All = [
              {
                Id: "e_u2_bf1",
                Name: "第3集",
                Type: "Episode",
                SeriesId: "e_s2001",
                SeriesName: "暗夜追凶",
                ParentIndexNumber: 1,
                IndexNumber: 3,
                DateCreated: `${TODAY}T10:00:00.000Z`
              },
              {
                Id: "e_u2_bf2",
                Name: "第2集",
                Type: "Episode",
                SeriesId: "e_s2001",
                SeriesName: "暗夜追凶",
                ParentIndexNumber: 1,
                IndexNumber: 2,
                DateCreated: `${TODAY}T09:00:00.000Z`
              },
              // Older Season 2 episode must NOT overwrite today's S1 backfill season/count
              {
                Id: "e_u2_old_s2",
                Name: "S2 第3集",
                Type: "Episode",
                SeriesId: "e_s2001",
                SeriesName: "暗夜追凶",
                ParentIndexNumber: 2,
                IndexNumber: 3,
                DateCreated: "2024-10-01T00:00:00.000Z"
              }
            ];
            const inc = String(mergedParams.IncludeItemTypes || "");
            const reqTypes = inc ? inc.split(",").map((s) => s.trim()).filter(Boolean) : [];
            const filtered = reqTypes.length ? u2All.filter((it) => reqTypes.includes(it.Type)) : u2All;
            const start = Math.max(0, Number(mergedParams.StartIndex) || 0);
            const limit = Math.max(1, Number(mergedParams.Limit) || 50);
            return {
              status: 200,
              data: { Items: filtered.slice(start, start + limit), TotalRecordCount: filtered.length }
            };
          }
          if (pathname === "/emby/Users/u3/Items") {
            const u3All = [
              {
                Id: "e_u3_priv",
                Name: "LOCAL_PRIVATE_TITLE_XYZ",
                OriginalTitle: "LOCAL_PRIVATE_ORIG_XYZ",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${TODAY}T12:00:00.000Z`,
                ProviderIds: { Tmdb: "1001" }
              },
              {
                Id: "e_u3_over",
                Name: "越界外分片",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                CommunityRating: 8.2,
                DateCreated: `${TODAY}T11:00:00.000Z`,
                ProviderIds: { Tmdb: "1008" }
              },
              {
                Id: "e_u3_tiny",
                Name: "极低本地分片",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                CommunityRating: 0.01,
                DateCreated: `${TODAY}T10:00:00.000Z`,
                ProviderIds: { Tmdb: "1007" }
              },
              {
                Id: "e_u3_unmatched",
                Name: "PRIVATE_NO_ID_BANNER_TITLE",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${TODAY}T09:00:00.000Z`,
                ProviderIds: {}
              }
            ];
            const start = Math.max(0, Number(mergedParams.StartIndex) || 0);
            const limit = Math.max(1, Number(mergedParams.Limit) || 50);
            return { status: 200, data: { Items: u3All.slice(start, start + limit), TotalRecordCount: u3All.length } };
          }
          if (/^\/emby\/Users\/u[123]\/Items\/e_s2001$/.test(pathname)) {
            if (failOnceSeries503) {
              failOnceSeries503 = false;
              return { status: 503, data: {} };
            }
            return {
              status: 200,
              data: {
                Id: "e_s2001",
                Name: "暗夜追凶",
                OriginalTitle: "Night Tracker",
                ProductionYear: Number(CUR_YEAR),
                ProviderIds: { Tmdb: "2001" },
                ImageTags: { Primary: "ps2001" },
                BackdropImageTags: ["bs2001"]
              }
            };
          }
          if (/^\/emby\/Users\/u[123]\/Items\/e_s_virt$/.test(pathname)) {
            return {
              status: 200,
              data: { Id: "e_s_virt", Name: "虚拟剧集", ProviderIds: { Tmdb: "2099" } }
            };
          }
          if (/^\/emby\/Users\/u[12]\/Items\/e_s2002$/.test(pathname)) {
            return {
              status: 200,
              data: {
                Id: "e_s2002",
                Name: "长安长风",
                ProviderIds: { Imdb: "tt2002002" },
                ImageTags: { Primary: "ps2002" }
              }
            };
          }
          if (/^\/emby\/Users\/u[12]\/Items\/e_s2005$/.test(pathname)) {
            return {
              status: 200,
              data: {
                Id: "e_s2005",
                Name: "时光之城",
                OriginalTitle: "City of Time",
                ProductionYear: 2005,
                DateCreated: "2005-06-01T00:00:00.000Z",
                ProviderIds: {}
              }
            };
          }
          if (/^\/emby\/Users\/u[12]\/Items\/e_s_ambig$/.test(pathname)) {
            return {
              status: 200,
              data: {
                Id: "e_s_ambig",
                Name: "迷雾重重",
                ProviderIds: {}
              }
            };
          }
          if (/^\/emby\/Users\/u[123]\/Items\/e_s_orphan$/.test(pathname)) {
            return { status: 404, data: {} };
          }
          return { status: 404, data: {} };
        }

        if (url.startsWith("https://jf.test.local") || url.startsWith("http://jf.test.local")) {
          await delay(8);
          if (pathname.startsWith("/emby/")) {
            return { status: 403, data: {} };
          }
          if (pathname === "/System/Info/Public") {
            return { status: 200, data: { ProductName: "Jellyfin", ServerName: "My Jellyfin", Version: "10.9.9" } };
          }
          const tok = hdrs["X-Emby-Token"] || "";
          if (jfRejectToken1 && tok === "JF-TOK-1") {
            jfRejectToken1 = false;
            return { status: 401, data: {} };
          }
          if (!/^JF-TOK-\d+$/.test(tok)) {
            return { status: 401, data: {} };
          }
          if (pathname === "/Users/jf_u1/Items") {
            const start = Math.max(0, Number(mergedParams.StartIndex) || 0);
            const items = [
              {
                Id: "jf_m1",
                Name: "星际回声",
                Type: "Movie",
                DateCreated: `${TODAY}T01:00:00.000Z`,
                ProviderIds: { Tmdb: "1001" }
              }
            ];
            return {
              status: 200,
              data: { Items: items.slice(start, start + 50), TotalRecordCount: items.length }
            };
          }
          return { status: 404, data: {} };
        }

        if (url.startsWith("https://proxy.test.local")) {
          await delay(5);
          if (!pathname.startsWith("/MyEmby/")) {
            return { status: 404, data: {} };
          }
          const sub = pathname.slice("/MyEmby".length);
          if (sub === "/System/Info/Public") {
            return { status: 200, data: { ProductName: "Emby Server", ServerName: "Proxy Emby", Version: "4.8.0" } };
          }
          const tok = hdrs["X-Emby-Token"] || "";
          if (tok !== "PROXY-KEY") return { status: 401, data: {} };
          if (sub === "/Users") {
            return { status: 200, data: [{ Id: "pu1", Name: "ProxyUser", Policy: { IsDisabled: false } }] };
          }
          if (sub === "/Users/pu1/Items") {
            const start = Math.max(0, Number(mergedParams.StartIndex) || 0);
            const items = [
              {
                Id: "pm1",
                Name: "星际回声",
                Type: "Movie",
                DateCreated: `${TODAY}T01:00:00.000Z`,
                ProviderIds: { Tmdb: "1001" }
              }
            ];
            return { status: 200, data: { Items: items.slice(start), TotalRecordCount: items.length } };
          }
          return { status: 404, data: {} };
        }

        if (url.startsWith("https://error503.test.local")) {
          await delay(5);
          if (pathname === "/emby/System/Info/Public") {
            return { status: 200, data: { ProductName: "Emby Server", ServerName: "Err503", Version: "4.8.0" } };
          }
          if (pathname === "/emby/Users") {
            return { status: 200, data: [{ Id: "u503", Name: "ErrUser", Policy: { IsDisabled: false } }] };
          }
          return { status: 503, data: {} };
        }

        if (url.startsWith("https://errusers503.test.local")) {
          await delay(5);
          if (pathname === "/emby/System/Info/Public") {
            return { status: 200, data: { ProductName: "Emby Server", ServerName: "ErrUsers503", Version: "4.8.0" } };
          }
          return { status: 503, data: {} };
        }

        if (url.startsWith("https://errlogin503.test.local")) {
          await delay(5);
          if (pathname === "/emby/System/Info/Public") {
            return { status: 200, data: { ProductName: "Emby Server", ServerName: "ErrLogin503", Version: "4.8.0" } };
          }
          return { status: 503, data: {} };
        }

        if (url.startsWith("https://race.emby.local")) {
          await delay(10);
          if (pathname === "/emby/System/Info/Public") {
            return { status: 200, data: { ProductName: "Emby Server", ServerName: "Race", Version: "4.8.0" } };
          }
          if (pathname === "/emby/Users") {
            return { status: 200, data: [{ Id: "r_u1", Name: "RaceUser", Policy: { IsDisabled: false } }] };
          }
          if (pathname === "/emby/Users/r_u1/Items") {
            const raceAll = Array.from({ length: 60 }, (_, idx) => {
              const tid = 1010 + idx;
              const dOffset = Math.floor(idx / 24);
              const hh = String(23 - (idx % 24)).padStart(2, "0");
              return {
                Id: `r_m_${tid}`,
                Name: `分页电影${tid}`,
                OriginalTitle: `Page Film ${tid}`,
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${bjDateShift(-dOffset)}T${hh}:00:00.000Z`,
                ProviderIds: { Tmdb: String(tid) }
              };
            });
            const start = Math.max(0, Number(mergedParams.StartIndex) || 0);
            const limit = Math.max(1, Number(mergedParams.Limit) || 50);
            return { status: 200, data: { Items: raceAll.slice(start, start + limit), TotalRecordCount: raceAll.length } };
          }
          return { status: 404, data: {} };
        }

        if (url.startsWith("https://cap260.emby.local") || url.startsWith("https://cap500.emby.local")) {
          await delay(4);
          const unCount = url.startsWith("https://cap500.emby.local") ? 500 : 260;
          if (pathname === "/emby/System/Info/Public") {
            return { status: 200, data: { ProductName: "Emby Server", ServerName: "Cap", Version: "4.8.0" } };
          }
          if (pathname === "/emby/Users") {
            return { status: 200, data: [{ Id: "c_u1", Name: "CapUser", Policy: { IsDisabled: false } }] };
          }
          if (pathname === "/emby/Users/c_u1/Items") {
            const total = unCount + 20;
            const start = Math.max(0, Number(mergedParams.StartIndex) || 0);
            const limit = Math.max(1, Number(mergedParams.Limit) || 50);
            const end = Math.min(total, start + limit);
            const items = [];
            for (let i = start; i < end; i++) {
              if (i < unCount) {
                items.push({
                  Id: `cap_un_${i}`,
                  Name: `未匹配占位${i}`,
                  Type: "Movie",
                  DateCreated: `${TODAY}T12:00:00.000Z`,
                  ProviderIds: {}
                });
              } else {
                const idx = i - unCount;
                const tid = 1010 + idx;
                items.push({
                  Id: `cap_ok_${tid}`,
                  Name: `分页电影${tid}`,
                  Type: "Movie",
                  DateCreated: `${YEST}T${String(23 - idx).padStart(2, "0")}:00:00.000Z`,
                  ProviderIds: { Tmdb: String(tid) }
                });
              }
            }
            return { status: 200, data: { Items: items, TotalRecordCount: total } };
          }
          return { status: 404, data: {} };
        }

        if (url.startsWith("https://emby.noprod.local")) {
          await delay(4);
          if (pathname.startsWith("/emby/")) return { status: 404, data: {} };
          if (pathname === "/System/Info/Public") {
            return { status: 200, data: { Id: "np1", ServerName: "Home Media", Version: "4.8.8.0" } };
          }
          if (pathname === "/Users") {
            return { status: 200, data: [{ Id: "np_u1", Name: "NPU", Policy: { IsDisabled: false } }] };
          }
          if (pathname === "/Users/np_u1/Items") {
            return {
              status: 200,
              data: {
                Items: [{ Id: "np_m1", Name: "星际回声", Type: "Movie", DateCreated: `${TODAY}T01:00:00.000Z`, ProviderIds: { Tmdb: "1001" } }],
                TotalRecordCount: 1
              }
            };
          }
          return { status: 404, data: {} };
        }

        if (url.startsWith("https://jf.noprobes.local")) {
          await delay(4);
          if (pathname.startsWith("/emby/")) return { status: 404, data: {} };
          if (pathname === "/System/Info/Public") return { status: 403, data: {} };
          if (pathname === "/Users/jf_u1") return { status: 404, data: {} };
          if (pathname === "/Users/jf_u1/Items") {
            return {
              status: 200,
              data: {
                Items: [{ Id: "jf_np1", Name: "星际回声", Type: "Movie", DateCreated: `${TODAY}T01:00:00.000Z`, ProviderIds: { Tmdb: "1001" } }],
                TotalRecordCount: 1
              }
            };
          }
          return { status: 404, data: {} };
        }

        if (url.startsWith("https://bad.emby.local")) {
          await delay(5);
          throw new Error("ECONNREFUSED");
        }

        doubanInFlight++;
        maxDoubanInFlight = Math.max(maxDoubanInFlight, doubanInFlight);
        try {
          await delay(15);
          if (url.includes("m.douban.com/rexxar/api/v2/tv/recommend") || url.includes("m.douban.com/rexxar/api/v2/movie/recommend")) {
            return {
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
              data: {
                subject_collection_items: [
                  { title: "暗夜追凶 第2季", original_title: "Night Tracker", year: CUR_YEAR, rating: { value: 8.9, count: 3200 }, episodes_info: "全12集" }
                ]
              }
            };
          }
          if (url.includes("movie.douban.com/j/search_subjects")) {
            return {
              data: {
                subjects: [
                  { title: "深海纪录：暗影", rate: "9.1", episodes_info: "" }
                ]
              }
            };
          }
          if (url.includes("m.douban.com/rexxar/api/v2/search/weixin")) {
            // 长安长风刻意返回无评分空结果 -> 测试回退到 TMDB 评分
            if (url.includes(encodeURIComponent("长安长风"))) {
              return { data: { subjects: { items: [] } } };
            }
            if (url.includes(encodeURIComponent("归途风雪"))) {
              return {
                data: {
                  subjects: {
                    items: [{ target: { id: "35002", type: "movie", title: "归途风雪", year: CUR_YEAR, rating: { value: 7.9, count: 1200 } } }]
                  }
                }
              };
            }
            return { data: { subjects: { items: [] } } };
          }
          if (url.includes("movie.douban.com/j/subject_suggest")) {
            if (url.includes("tt2001001")) {
              return { data: [{ id: "36001", title: "暗夜追凶 第二季", year: CUR_YEAR, episode: "12" }] };
            }
            return { data: [] };
          }
          if (url.includes("movie.douban.com/j/subject_abstract")) {
            if (url.includes("36001")) return { data: { subject: { rate: "8.9", episodes_count: "12" } } };
            return { data: { subject: { rate: "", episodes_count: "" } } };
          }
          if (url.includes("m.douban.com/rexxar/api/v2/")) {
            return { data: { id: "36001", rating: { value: 8.9, count: 3200 }, episodes_info: "全12集" } };
          }
          throw new Error(`unmocked http GET: ${url}`);
        } finally {
          doubanInFlight--;
        }
      },
      post: async (url, body, reqOpts = {}) => {
        const hdrs = (reqOpts && reqOpts.headers) || {};
        const authVal = hdrs.Authorization || hdrs["X-Emby-Authorization"] || "";
        if (authVal) {
          embyAuthSchemes.push({
            url,
            scheme: String(authVal).split(/\s+/)[0],
            header: hdrs.Authorization ? "Authorization" : "X-Emby-Authorization"
          });
        }
        httpCalls.push({ method: "POST", url, body, headers: hdrs });
        if (url.startsWith("https://errlogin503.test.local")) {
          await delay(5);
          return { status: 503, data: {} };
        }
        if (url.startsWith("https://jf.test.local") || url.startsWith("http://jf.test.local")) {
          await delay(8);
          if (url.includes("/emby/")) {
            return { status: 403, data: {} };
          }
          if (/^https?:\/\/jf\.test\.local\/Users\/AuthenticateByName$/.test(url)) {
            const parsed = JSON.parse(String(body || "{}"));
            if (parsed.Username === "alice" && parsed.Pw === currentJfPassword) {
              jfLoginCount++;
              return {
                status: 200,
                data: {
                  AccessToken: `JF-TOK-${jfLoginCount}`,
                  User: { Id: "jf_u1", Name: "alice" }
                }
              };
            }
            return { status: 401, data: {} };
          }
          return { status: 404, data: {} };
        }
        doubanInFlight++;
        maxDoubanInFlight = Math.max(maxDoubanInFlight, doubanInFlight);
        try {
          await delay(12);
          if (url.includes("tt1001001")) {
            return { data: { id: "https://api.douban.com/v2/movie/1001", rating: { average: "8.6", numRaters: 4000 } } };
          }
          if (url.includes("tt2001001")) {
            return { data: { id: "https://api.douban.com/v2/movie/2001", rating: { average: "8.9", numRaters: 3200 }, attrs: { episodes: ["12"] } } };
          }
          if (url.includes("tt1003003") || url.includes("tt1003")) {
            return { data: { id: "https://api.douban.com/v2/movie/1003", rating: { average: "9.1", numRaters: 2500 } } };
          }
          return { data: {} };
        } finally {
          doubanInFlight--;
        }
      }
    }
  };

  const sandbox = {
    Widget,
    WidgetMetadata: {},
    console,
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
    isNaN
  };

  const ctx = vm.createContext(sandbox);
  vm.runInContext(code, ctx, { filename: scriptPath });

  return {
    ctx,
    tmdbCalls,
    httpCalls,
    embyAuthSchemes,
    storageMap,
    storageOps,
    setJfPassword: (pw) => { currentJfPassword = pw; },
    stats: () => ({ maxTmdbInFlight, maxDoubanInFlight, jfLoginCount })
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
      assert.match(it.id, /^\d+$/, `single-type list item id must be numeric string: ${it.id}`);
    }
    for (const bad of forbidden) {
      assert.equal(it[bad], undefined, `forbidden/leaked field "${bad}" present on ${it.title}`);
    }
    if (it.rating !== undefined) {
      assert.ok(typeof it.rating === "number" && it.rating > 0, `invalid rating ${it.rating}`);
    }
    if (expectPlatform === "ios") {
      // iOS keeps posterPath and backdropPath independent (no cross-aspect fallback)
      if (it.id === "1005" || it.id === "movie.1005") {
        assert.ok(it.posterPath, "iOS poster-only movie must keep posterPath");
        assert.equal(it.backdropPath, "", "iOS must not cross-fill backdropPath from posterPath");
      }
    } else if (expectPlatform === "tvos") {
      if (it.id === "1005" || it.id === "movie.1005") {
        assert.ok(it.backdropPath, "tvOS must fallback backdropPath from posterPath when empty");
      }
    }
  }
}

function runHtmlTemplateCheck(templateName, item, opts = {}) {
  const html = fs.readFileSync(path.join(HTML_DIR, templateName), "utf8");
  assert.ok(html.includes('name="rex-widget"'), `${templateName} missing rex-widget meta`);
  assert.ok(html.includes('name="rex-artwork" content="palette,bottom-blur"'), `${templateName} missing rex-artwork meta`);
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
  const artworkFn = opts.customArtwork || ((src) => ({ background: "#10141c", bottomBlur: src + "?blur=1" }));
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
    Date,
    Math,
    Promise,
    String,
    RegExp,
    isNaN
  };
  vm.runInNewContext(m[1], domSandbox, { filename: templateName });

  assert.ok(typeof contentCb === "function" && typeof layoutCb === "function" && typeof artworkCb === "function");
  return {
    elements,
    openCalls,
    setOpenShouldThrow: (v) => { openMode = v ? "sync-throw" : "resolve"; },
    setOpenMode: (mode) => { openMode = mode; },
    setArtworkThrows: (v) => { artworkThrows = !!v; },
    resolvePendingOpen: (idx = 0) => pendingResolvers[idx] && pendingResolvers[idx].resolve(),
    rejectPendingOpen: (idx = 0) => pendingResolvers[idx] && pendingResolvers[idx].reject(new Error("late reject")),
    triggerContent: (items) => {
      RexWidget.content = { items };
      contentCb();
    },
    triggerLayout: (layoutPatch) => {
      Object.assign(RexWidget.layout, layoutPatch);
      layoutCb();
    },
    triggerArtwork: () => artworkCb()
  };
}

(async () => {
  // --------------------------------------------------------------------------
  // 1. iOS full concurrent suite + contract checks
  // --------------------------------------------------------------------------
  const ios = createCatalogSandbox(IOS_JS);
  const metaIos = ios.ctx.WidgetMetadata;
  assert.equal(metaIos.id, "jcc.private.cinema");
  assert.equal(metaIos.modules.length, 11);
  for (const mod of metaIos.modules) {
    assert.equal(typeof ios.ctx[mod.functionName], "function", `missing global fn ${mod.functionName}`);
  }

  const [
    iosBanner,
    iosRecent,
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
    ios.ctx.recentUpdatesLatest({ scope: "all", days: "21", min_votes: "3" }),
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
  assertValidVideoItems(iosRecent, { expectMixed: true, expectPlatform: "ios" });
  assertValidVideoItems(iosDocAll, { expectMixed: true, expectPlatform: "ios" });
  for (const list of [iosOverseasMovie, iosOverseasDrama, iosCnDrama, iosCnMovie, iosOverseasAnime, iosCnAnime, iosVariety, iosKids]) {
    assertValidVideoItems(list, { expectMixed: false, expectPlatform: "ios" });
  }

  // Verify recentUpdatesLatest filters future dates and prioritizes today/yesterday
  assert.ok(!iosRecent.some((it) => it.releaseDate > TODAY), "future item leaked into recentUpdatesLatest");
  assert.ok(!iosRecent.some((it) => it.title === "明日未映片" || it.title === "明日新番"), "tomorrow items must be excluded");
  const idxToday = iosRecent.findIndex((it) => it.releaseDate === TODAY);
  const idxOld = iosRecent.findIndex((it) => it.releaseDate === DAYS_20_AGO);
  assert.ok(idxToday !== -1 && (idxOld === -1 || idxToday < idxOld), "today updates must rank ahead of 20-day-old items");

  // Verify documentary top_rated called vote_average.desc and filtered doc_type
  assert.ok(
    ios.tmdbCalls.some((c) => c.params && c.params.sort_by === "vote_average.desc" && c.params.with_genres === "99"),
    "documentary top_rated must query TMDB with sort_by=vote_average.desc"
  );
  const [iosDocTv, iosDocMv, iosRecentTv] = await Promise.all([
    ios.ctx.documentaryLatest({ doc_type: "tv" }),
    ios.ctx.documentaryLatest({ doc_type: "movie" }),
    ios.ctx.recentUpdatesLatest({ scope: "tv", days: "21" })
  ]);
  assertValidVideoItems(iosDocTv, { expectMixed: false, expectPlatform: "ios" });
  assert.ok(iosDocTv.every((it) => it.mediaType === "tv"));
  assertValidVideoItems(iosDocMv, { expectMixed: false, expectPlatform: "ios" });
  assert.ok(iosDocMv.every((it) => it.mediaType === "movie"));
  assertValidVideoItems(iosRecentTv, { expectMixed: false, expectPlatform: "ios" });
  assert.ok(iosRecentTv.every((it) => it.mediaType === "tv"));

  // Verify Douban priority, TMDB fallback, and Returning Series completed-season detection
  const nightTrackerIos = iosOverseasDrama.find((it) => it.id === "2001");
  assert.ok(nightTrackerIos, "2001 missing from overseasDramaLatest");
  assert.equal(nightTrackerIos.rating, 8.9);
  assert.ok(nightTrackerIos.genreTitle.includes("豆瓣 8.9"), `expected 豆瓣 8.9, got ${nightTrackerIos.genreTitle}`);
  assert.ok(nightTrackerIos.genreTitle.includes("S2 全12集"), `Returning Series completed season must be S2 全12集, got ${nightTrackerIos.genreTitle}`);

  const changAnIos = iosCnDrama.find((it) => it.id === "2002");
  assert.ok(changAnIos, "2002 missing from cnDramaLatest");
  assert.equal(changAnIos.rating, 7.8);
  assert.ok(changAnIos.genreTitle.includes("TMDB 7.8"), `expected TMDB fallback 7.8, got ${changAnIos.genreTitle}`);
  assert.ok(changAnIos.genreTitle.includes("更至6集"), `expected 更至6集, got ${changAnIos.genreTitle}`);
  assert.ok(changAnIos.genreTitle.includes("今日更新"), `expected 今日更新, got ${changAnIos.genreTitle}`);

  // Verify homeBanner supports documentaryLatest
  const bannerDoc = await ios.ctx.homeBanner({ category: "documentaryLatest" });
  assertValidVideoItems(bannerDoc, { expectMixed: true, expectPlatform: "ios" });

  // --------------------------------------------------------------------------
  // 2. HTML templates ↔ iOS VideoItem bridge tests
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

  const starMovieIos = iosOverseasMovie.find((it) => it.id === "1001");
  const t2Movie = runHtmlTemplateCheck("template-2.html", starMovieIos);
  assert.ok(t2Movie.elements.art.getAttribute("src").includes("clean_1001_b.jpg"), "template-2 must pick backdropPath");
  assert.ok(t2Movie.elements.meta.className.includes("is-fresh"), "today release movie should highlight is-fresh");
  t2Movie.elements.open._listeners.click();
  await delay(0);
  assert.deepEqual(t2Movie.openCalls, [{ target: "item", id: "1001" }]);

  const t3Movie = runHtmlTemplateCheck("template-3.html", starMovieIos);
  assert.ok(t3Movie.elements.art.getAttribute("src").includes("clean_1001_b.jpg"), "template-3 must pick backdropPath");

  // --------------------------------------------------------------------------
  // 3. tvOS full concurrent suite + concise subtitle + cross-aspect fallback
  // --------------------------------------------------------------------------
  const tvos = createCatalogSandbox(TVOS_JS);
  const metaTv = tvos.ctx.WidgetMetadata;
  assert.equal(metaTv.id, "jcc.private.cinema.tv");
  assert.equal(metaTv.modules.length, 11);

  const [tvOverseasDrama, tvOverseasMovie, tvRecent] = await Promise.all([
    tvos.ctx.overseasDramaLatest({}),
    tvos.ctx.overseasMovieLatest({}),
    tvos.ctx.recentUpdatesLatest({ scope: "all" })
  ]);
  assertValidVideoItems(tvOverseasDrama, { expectMixed: false, expectPlatform: "tvos" });
  assertValidVideoItems(tvOverseasMovie, { expectMixed: false, expectPlatform: "tvos" });
  assertValidVideoItems(tvRecent, { expectMixed: true, expectPlatform: "tvos" });

  const nightTrackerTv = tvOverseasDrama.find((it) => it.id === "2001");
  assert.ok(nightTrackerTv.genreTitle.startsWith("豆瓣 8.9 · S2全12集 · 昨日更"), `unexpected tvOS genreTitle: ${nightTrackerTv.genreTitle}`);

  // --------------------------------------------------------------------------
  // 4. Timeout-not-cached recovery test
  // --------------------------------------------------------------------------
  const timeoutBox = createCatalogSandbox(IOS_JS, { failOnceTvId: 2001 });
  const firstFail = await timeoutBox.ctx.fetchTvDetailInfo(2001, false);
  assert.equal(firstFail, null, "simulated timeout should return null");
  const secondRecover = await timeoutBox.ctx.fetchTvDetailInfo(2001, false);
  assert.ok(secondRecover && secondRecover.imdbId === "tt2001001", "subsequent call must NOT read a cached timeout null");

  // --------------------------------------------------------------------------
  // 5. Emby / Jellyfin 最近入库 test suite (iOS & tvOS, v1.1.1)
  // --------------------------------------------------------------------------
  // 5A. Emby API Key mode (iOS): probe Emby scheme, /Items pagination (>20 unique collapsed),
  // parent-only TMDB/IMDb matching, year disambiguation, local CommunityRating fallback
  const embyIos = createCatalogSandbox(IOS_JS);
  const embyP1 = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local/",
    emby_api_key: "VALID-API-KEY",
    scope: "all",
    enrich_douban: "on"
  });
  assertValidVideoItems(embyP1, { expectMixed: true, expectPlatform: "ios" });
  assert.equal(embyP1.length, 20, `expected full 20-item Page 1 refill after rejected/duplicate entries, got ${embyP1.length}`);
  assert.equal(embyP1.filter((x) => x.id === "movie.1001").length, 1, "duplicate 4K copy sharing TMDB 1001 must be deduplicated");
  assert.ok(
    embyIos.embyAuthSchemes.some((a) => a.scheme === "Emby"),
    "Emby server must receive Emby authorization scheme"
  );
  assert.ok(
    !embyIos.httpCalls.some((c) => c.url.includes("/Items/Latest")),
    "must query /Users/{uid}/Items instead of /Items/Latest"
  );
  assert.ok(
    embyIos.httpCalls.some((c) => c.url.includes("/Users/u1/Items") && c.params && c.params.IncludeItemTypes === "Movie,Episode" && c.params.IsVirtualItem === "false"),
    "scope=all must query IncludeItemTypes=Movie,Episode and IsVirtualItem=false"
  );
  assert.ok(
    !embyIos.tmdbCalls.some((c) => c.path === "tv/888888" || c.path === "tv/999999"),
    "Episode-level ProviderIds.Tmdb (999999/888888) must NEVER be queried as Series TMDB ID"
  );

  const p1Ids = Array.from(embyP1, (x) => x.id);
  assert.deepEqual(
    p1Ids.slice(0, 6),
    ["movie.1001", "tv.2001", "tv.2002", "movie.1002", "tv.2005", "movie.1006"],
    `unexpected Page 1 leading order/matching: ${JSON.stringify(p1Ids.slice(0, 7))}`
  );
  assert.ok(!p1Ids.includes("tv.2025"), "2005 series 时光之城 must NOT match 2025 candidate");
  assert.ok(!p1Ids.includes("tv.2030") && !p1Ids.includes("tv.2031") && !p1Ids.includes("tv.2032"), "3-candidate ambiguous 迷雾重重 without year must be rejected");
  assert.ok(!p1Ids.includes("tv.2099"), "virtual episode IsVirtualItem=true must be skipped");
  assert.ok(
    embyIos.tmdbCalls.some((c) => c.path === "search/tv" && c.params && Number(c.params.first_air_date_year) === 2005),
    "search/tv must pass first_air_date_year=2005"
  );
  assert.ok(embyP1[0].genreTitle.includes("今日入库") && embyP1[0].genreTitle.includes("豆瓣 8.6"));
  assert.ok(embyP1[1].genreTitle.includes("S2 全12集"), `expected S2 全12集 on collapsed e_s2001: ${embyP1[1].genreTitle}`);
  assert.ok(embyP1[5].genreTitle.includes("媒体库 8.2") && !embyP1[5].genreTitle.includes("TMDB 8.2"), `expected 媒体库 8.2 fallback: ${embyP1[5].genreTitle}`);

  // Page 2 (>=40 raw items -> must issue StartIndex=40!), Page 3 (16 items), Page 4 (empty)
  const embyP2 = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    scope: "all",
    page: 2,
    enrich_douban: "off"
  });
  assertValidVideoItems(embyP2, { expectMixed: true, expectPlatform: "ios" });
  assert.equal(embyP2.length, 20, `expected 20 items on Page 2, got ${embyP2.length}`);
  assert.ok(
    embyIos.httpCalls.some((c) => c.url.includes("/Users/u1/Items") && c.params && Number(c.params.StartIndex) === 40),
    "multi-batch Page 2 must actually issue StartIndex=40 request"
  );
  const embyP3 = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    scope: "all",
    page: 3,
    enrich_douban: "off"
  });
  assertValidVideoItems(embyP3, { expectMixed: true, expectPlatform: "ios" });
  assert.equal(embyP3.length, 16, `expected remaining 16 items on Page 3, got ${embyP3.length}`);
  assert.equal(embyP1.length + embyP2.length + embyP3.length, 56, "all 56 valid unique items across 3 pages must be preserved without gaps");
  const all3Ids = [...embyP1, ...embyP2, ...embyP3].map((x) => x.id);
  assert.equal(new Set(all3Ids).size, 56, "zero duplicates allowed across Pages 1, 2, 3");

  for (const it of [...embyP1, ...embyP2, ...embyP3]) {
    assert.ok(
      !String(it.posterPath || "").includes("ep2005_tag") &&
      !String(it.backdropPath || "").includes("ep2005_tag") &&
      !String(it.posterPath || "").includes("ep_orphan_tag") &&
      !String(it.backdropPath || "").includes("ep_orphan_tag"),
      `Episode ImageTag leaked onto Series/item cover: ${JSON.stringify(it)}`
    );
  }
  const itemsCallsBeforeP4 = embyIos.httpCalls.filter((c) => c.url.includes("/Users/u1/Items")).length;
  const embyP4 = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    scope: "all",
    page: 4,
    enrich_douban: "off"
  });
  assert.equal(embyP4.length, 0, "Page 4 after TotalRecordCount exhausted must be empty");
  const p4Calls = embyIos.httpCalls.slice(itemsCallsBeforeP4).filter((c) => c.url.includes("/Users/u1/Items"));
  assert.ok(
    !p4Calls.some((c) => c.params && c.params.SortBy && c.params.SortBy !== "DateCreated,SortName"),
    "exhausted Page 4 must NOT re-query with alternate sort"
  );

  // Backfilled S1 + older S2 (u2): today's S1 backfill MUST keep S1 新入2集 (never S2 更至3集)
  const embyBf = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    emby_username: "Bob",
    scope: "tv",
    enrich_douban: "off"
  });
  assertValidVideoItems(embyBf, { expectMixed: false, expectPlatform: "ios" });
  assert.equal(embyBf.length, 1);
  assert.ok(
    embyBf[0].genreTitle.includes("S1 新入2集") && !embyBf[0].genreTitle.includes("S2 全12集") && !embyBf[0].genreTitle.includes("S2 更至3集"),
    `backfilled S1 + older S2 must keep S1 新入2集, got ${embyBf[0].genreTitle}`
  );

  // Concurrent pagination + homeBanner cold-start race test (60-item library)
  const raceBox = createCatalogSandbox(IOS_JS);
  const [raceP1, raceP2, raceBanner] = await Promise.all([
    raceBox.ctx.recentUpdatesLatest({ emby_url: "https://race.emby.local", emby_api_key: "RKEY", scope: "all", page: 1, enrich_douban: "off" }),
    raceBox.ctx.recentUpdatesLatest({ emby_url: "https://race.emby.local", emby_api_key: "RKEY", scope: "all", page: 2, enrich_douban: "off" }),
    raceBox.ctx.homeBanner({ category: "recentUpdatesLatest", emby_url: "https://race.emby.local", emby_api_key: "RKEY", scope: "all", page: 1, enrich_douban: "on" })
  ]);
  const raceP3 = await raceBox.ctx.recentUpdatesLatest({ emby_url: "https://race.emby.local", emby_api_key: "RKEY", scope: "all", page: 3, enrich_douban: "off" });
  const raceStarts = raceBox.httpCalls
    .filter((c) => c.url.includes("/Users/r_u1/Items"))
    .map((c) => c.params && Number(c.params.StartIndex));
  assert.deepEqual(raceStarts, [0, 40], `concurrent pages must issue serialized [0, 40], got ${JSON.stringify(raceStarts)}`);
  assert.equal(raceP1.length, 20);
  assert.equal(raceP2.length, 20);
  assert.equal(raceP3.length, 20);
  assert.equal(new Set([...raceP1, ...raceP2, ...raceP3].map((x) => x.id)).size, 60, "concurrent 60-item library must lose/duplicate 0 items");
  assert.ok(raceBanner.length > 0 && raceBanner.every((x) => x.id.startsWith("movie.")));

  // Scan-cap recovery tests (260 unmatched -> P1 finds 20; 500 unmatched -> P1 empty, P2 resumes & finds 20)
  const cap260 = await embyIos.ctx.recentUpdatesLatest({ emby_url: "https://cap260.emby.local", emby_api_key: "CKEY", allow_title_search: "off", enrich_douban: "off", page: 1 });
  assert.equal(cap260.length, 20, "Page 1 must scan past 240 items to find remaining 20 valid entries");
  const cap500P1 = await embyIos.ctx.recentUpdatesLatest({ emby_url: "https://cap500.emby.local", emby_api_key: "CKEY", allow_title_search: "off", enrich_douban: "off", page: 1 });
  const cap500P2 = await embyIos.ctx.recentUpdatesLatest({ emby_url: "https://cap500.emby.local", emby_api_key: "CKEY", allow_title_search: "off", enrich_douban: "off", page: 2 });
  assert.equal(cap500P1.length, 0);
  assert.equal(cap500P2.length, 20, "Page 2 must resume after Page 1 hits 480-item scan cap without stranding tail items");

  // Parent transient 503 must NOT advance cursor; next call retries and succeeds
  const retryBox = createCatalogSandbox(IOS_JS, { failOnceSeries503: true });
  await assert.rejects(
    () => retryBox.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "VALID-API-KEY", emby_username: "Bob", scope: "tv", allow_title_search: "off", enrich_douban: "off" }),
    /HTTP 503/
  );
  const retryOk = await retryBox.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "VALID-API-KEY", emby_username: "Bob", scope: "tv", allow_title_search: "off", enrich_douban: "off" });
  assert.equal(retryOk.length, 1);
  assert.equal(retryOk[0].id, "2001", "subsequent retry after parent 503 must recover series");

  // Privacy + rating boundaries (u3): allow_title_search=off never leaks local Emby titles to TMDB or Douban; 11 -> 媒体库 8.2; 0.01 rejected
  const u3PrivCountBefore = embyIos.httpCalls.length + embyIos.tmdbCalls.length;
  const u3Res = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    emby_user_id: "u3",
    scope: "all",
    allow_title_search: "off",
    enrich_douban: "on"
  });
  const u3HttpAfter = embyIos.httpCalls.slice(u3PrivCountBefore);
  assert.ok(
    !JSON.stringify(u3HttpAfter).includes("LOCAL_PRIVATE_TITLE_XYZ") &&
    !JSON.stringify(u3HttpAfter).includes("LOCAL_PRIVATE_ORIG_XYZ") &&
    !JSON.stringify(u3HttpAfter).includes("PRIVATE_NO_ID_BANNER_TITLE"),
    "allow_title_search=off must NEVER send local Emby custom titles to Douban or TMDB"
  );
  const overRatedItem = u3Res.find((x) => x.id === "movie.1008");
  assert.ok(overRatedItem && overRatedItem.genreTitle.includes("媒体库 8.2"), `invalid external rating 11 must fall back to 媒体库 8.2: ${overRatedItem && overRatedItem.genreTitle}`);
  const tinyRatedItem = u3Res.find((x) => x.id === "movie.1007");
  assert.ok(tinyRatedItem && tinyRatedItem.rating === undefined && !tinyRatedItem.genreTitle.includes("媒体库"), `0.01 rating rounding to 0.0 must be suppressed: ${tinyRatedItem && tinyRatedItem.genreTitle}`);

  // homeBanner forwarding (u3 + allow_title_search=off drops unmatched item) & prototype safety ("toString")
  const embyBanner = await embyIos.ctx.homeBanner({
    category: "recentUpdatesLatest",
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    emby_user_id: "u3",
    allow_title_search: "off",
    enrich_douban: "off"
  });
  assertValidVideoItems(embyBanner, { expectMixed: true, expectPlatform: "ios" });
  assert.ok(embyBanner.length === 3 && embyBanner[0].id === "movie.1001");
  const protoBanner = await embyIos.ctx.homeBanner({ category: "toString" });
  assertValidVideoItems(protoBanner, { expectMixed: false, expectPlatform: "ios" });

  // 5B. Emby API Key mode on tvOS -> Episode query & concise badge
  const embyTvos = createCatalogSandbox(TVOS_JS);
  const embyTvItems = await embyTvos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    scope: "tv"
  });
  assertValidVideoItems(embyTvItems, { expectMixed: false, expectPlatform: "tvos" });
  assert.ok(embyTvItems.every((it) => it.mediaType === "tv"));
  assert.ok(
    embyTvos.httpCalls.some((c) => c.url.includes("/Users/u1/Items") && c.params && c.params.IncludeItemTypes === "Episode"),
    "scope=tv must query IncludeItemTypes=Episode"
  );
  assert.ok(embyTvItems[0].genreTitle.includes("S2全12集 · 今日入库"), `unexpected tvOS Emby genreTitle: ${embyTvItems[0].genreTitle}`);

  // 5C. Jellyfin root fallback (/emby 403 must not block), staggered 401 coalescing, DeviceId separation, shared storage & password-change invalidation
  const sharedStorage = new Map();
  const jfBox = createCatalogSandbox(IOS_JS, { jfRejectToken1: true, storageMap: sharedStorage, jfPassword: "secret123" });
  const jfRes1 = await jfBox.ctx.recentUpdatesLatest({
    emby_url: "jf.test.local",
    emby_username: "alice",
    emby_password: "secret123",
    scope: "movie",
    enrich_douban: "off"
  });
  assertValidVideoItems(jfRes1, { expectMixed: false, expectPlatform: "ios" });
  assert.equal(jfRes1[0].id, "1001");
  assert.equal(jfBox.stats().jfLoginCount, 2, "must re-authenticate once after simulated 401");
  assert.ok(jfBox.embyAuthSchemes.some((a) => a.scheme === "MediaBrowser"), "Jellyfin must send MediaBrowser scheme");
  assert.ok(jfBox.storageOps.some((op) => op.op === "remove"), "401 must remove stale token from Widget.storage");
  for (const [, storedVal] of sharedStorage.entries()) {
    assert.ok(!String(storedVal).includes("secret123"), "raw password must NEVER be stored in Widget.storage");
  }
  // Concurrent staggered 401 across two scopes on same bad cached token -> coalesce into 1 re-login!
  const race401Box = createCatalogSandbox(IOS_JS, { jfRejectToken1: true, jfPassword: "secret123" });
  // Seed initial login so both concurrent calls start with JF-TOK-1
  race401Box.storageMap.set("emby_sess:http://jf.test.local:alice", JSON.stringify({
    token: "JF-TOK-1",
    userId: "jf_u1",
    apiBase: "http://jf.test.local",
    product: "jellyfin",
    credSalt: "seed",
    credHash: race401Box.ctx.simpleFingerprint("emby_sess:http://jf.test.local:alice|seed|secret123"),
    ts: Date.now()
  }));
  await Promise.all([
    race401Box.ctx.recentUpdatesLatest({ emby_url: "jf.test.local", emby_username: "alice", emby_password: "secret123", scope: "movie", enrich_douban: "off" }),
    race401Box.ctx.recentUpdatesLatest({ emby_url: "jf.test.local", emby_username: "alice", emby_password: "secret123", scope: "all", enrich_douban: "off" })
  ]);
  assert.equal(race401Box.stats().jfLoginCount, 1, "staggered concurrent 401 on same bad token must coalesce into 1 AuthenticateByName call");

  // Second VM sandbox shares Widget.storage: same password reuses JF-TOK-2; changed password forces re-auth
  const jfBox2 = createCatalogSandbox(IOS_JS, { storageMap: sharedStorage, jfPassword: "secret123" });
  await jfBox2.ctx.recentUpdatesLatest({
    emby_url: "jf.test.local",
    emby_username: "alice",
    emby_password: "secret123",
    scope: "all",
    enrich_douban: "off"
  });
  assert.equal(jfBox2.stats().jfLoginCount, 0, "fresh sandbox must reuse persisted JF-TOK-2 without AuthenticateByName");
  jfBox2.setJfPassword("newpass456");
  await jfBox2.ctx.recentUpdatesLatest({
    emby_url: "jf.test.local",
    emby_username: "alice",
    emby_password: "newpass456",
    scope: "all",
    enrich_douban: "off"
  });
  assert.equal(jfBox2.stats().jfLoginCount, 1, "changed password credHash must invalidate old token and re-authenticate");

  // 5D. Strict user lookup, emby_user_id fallback & username check, URL normalization, ProductName-less Emby, HTTP 503/403 preservation
  await assert.rejects(
    () => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "VALID-API-KEY", emby_username: "Nobody" }),
    /Emby 未找到指定用户/
  );
  await assert.rejects(
    () => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "VALID-API-KEY", emby_user_id: "u1", emby_username: "Bob" }),
    /不匹配/
  );
  await assert.rejects(
    () => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "RESTRICTED-API-KEY", emby_username: "Bob" }),
    /不匹配/
  );
  const restrictedOk = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "RESTRICTED-API-KEY",
    emby_username: "JCC",
    scope: "movie",
    enrich_douban: "off"
  });
  assert.ok(restrictedOk.length > 0, "/Users/Me matching JCC should succeed");

  const userMe400Box = createCatalogSandbox(IOS_JS, { jfUserMeStatus: 400 });
  await assert.rejects(
    () => userMe400Box.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "RESTRICTED-API-KEY" }),
    /HTTP 400/
  );

  // URL normalization hardening checks
  assert.ok(embyIos.ctx.normalizeEmbyServerUrl("203.0.113.5:8920").serverKey.startsWith("https://203.0.113.5:8920"), "public IPv4 must default https://");
  assert.ok(embyIos.ctx.normalizeEmbyServerUrl("example.org").serverKey.startsWith("https://example.org"));
  for (const lan of ["192.168.1.5:8096", "10.0.0.5:8096", "172.16.0.5", "100.64.1.2:8096", "[fd00::1]:8096", "nas.lan:8096"]) {
    assert.ok(embyIos.ctx.normalizeEmbyServerUrl(lan).serverKey.startsWith("http://"), `${lan} must default http://`);
  }
  assert.deepEqual(Array.from(embyIos.ctx.normalizeEmbyServerUrl("http://emby").candidates), ["http://emby/emby", "http://emby"]);
  assert.equal(embyIos.ctx.normalizeEmbyServerUrl("ftp://192.168.1.10:8096").candidates.length, 0);
  assert.equal(embyIos.ctx.normalizeEmbyServerUrl("http:///").candidates.length, 0);
  assert.equal(
    embyIos.ctx.normalizeEmbyServerUrl("https://u:p@proxy.test.local/MyEmby?foo=1#bar").serverKey,
    "https://proxy.test.local/MyEmby",
    "must strip userinfo/query/fragment and preserve subpath case"
  );

  const proxyRes = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://u:p@proxy.test.local/MyEmby?view=1#home",
    emby_api_key: "PROXY-KEY",
    scope: "movie",
    enrich_douban: "off"
  });
  assert.equal(proxyRes[0].id, "1001", "case-sensitive reverse proxy /MyEmby path must work after stripping userinfo/query/fragment");

  // Root-path Emby without ProductName must still select Emby scheme
  const noProdBox = createCatalogSandbox(IOS_JS);
  const noProdRes = await noProdBox.ctx.recentUpdatesLatest({ emby_url: "https://emby.noprod.local", emby_api_key: "NPKEY", scope: "movie", enrich_douban: "off" });
  assert.equal(noProdRes[0].id, "1001");
  assert.ok(noProdBox.embyAuthSchemes.some((a) => a.scheme === "Emby"), "ProductName-less Emby must still send Emby auth scheme");

  // Blocked probe + emby_user_id on Jellyfin must fallback past /emby to root
  const blockedProbeRes = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://jf.noprobes.local",
    emby_api_key: "JFK",
    emby_user_id: "jf_u1",
    scope: "movie",
    enrich_douban: "off"
  });
  assert.equal(blockedProbeRes[0].id, "1001");

  await assert.rejects(() => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://error503.test.local", emby_api_key: "ANY-KEY" }), /HTTP 503/);
  await assert.rejects(() => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://errusers503.test.local", emby_api_key: "ANY-KEY" }), /HTTP 503/);
  await assert.rejects(() => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://errlogin503.test.local", emby_username: "u", emby_password: "p" }), /HTTP 503/);
  await assert.rejects(() => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "KEY-403-404" }), /403/);
  await assert.rejects(() => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://bad.emby.local", emby_api_key: "X" }), /无法连接 Emby/);
  await assert.rejects(() => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "WRONG-KEY" }), /401|403/);

  // 5E. HTML template v1.1.2 hardening checks (all 3 templates)
  for (const tpl of ["template-1.html", "template-2.html", "template-3.html"]) {
    const t = runHtmlTemplateCheck(tpl, {
      id: "tv.2005",
      type: "tmdb",
      mediaType: "tv",
      title: "本地评分片",
      posterPath: "https://img.test/p.jpg",
      backdropPath: "https://img.test/b.jpg",
      genreTitle: "S1 新入3集 · 今日入库 · 媒体库 8.2 · 豆瓣 -5 · 剧情 · 剧情"
    }, { openShouldThrow: true });
    assert.equal(t.elements.epBadge.textContent, "S1 新入3集", `${tpl} must parse S1 新入3集`);
    assert.equal(t.elements.rateBadge.textContent, "媒体库 8.2", `${tpl} must parse 媒体库 rating`);
    assert.ok(t.elements.rateBadge.className.includes("is-local"), `${tpl} 媒体库 pill must use .is-local`);
    assert.ok(t.elements.meta.className.includes("is-fresh"), `${tpl} 今日入库 must highlight is-fresh`);
    assert.equal(t.elements.meta.textContent, "今日入库 · 剧情", `${tpl} must deduplicate genres and suppress malformed negative rating`);

    // 1) api.open() sync throw, async reject, and pending isolation across triggerContent
    t.elements.open._listeners.click();
    await delay(0);
    t.setOpenMode("async-reject");
    t.elements.open._listeners.click();
    await delay(5);
    assert.equal(t.elements.notice.textContent, "暂时无法打开", `${tpl} async reject must show notice`);
    assert.equal(t.elements.notice.style.display, "block");
    t.setOpenMode("async-pending");
    t.elements.open._listeners.click(); // Card A pending open (#3)

    // Switch card while Card A open() is pending -> must unlock Card B & suppress Card A late reject
    t.triggerContent([{
      id: "movie.1001",
      type: "tmdb",
      mediaType: "movie",
      title: 12345,
      rating: 15,
      posterPath: "https://img.test/p1.jpg",
      backdropPath: "https://img.test/b1.jpg",
      genreTitle: "2026 · 动作"
    }]);
    assert.equal(t.elements.title.textContent, "12345", `${tpl} must safely coerce non-string title`);
    assert.equal(t.elements.rateBadge.textContent, "", `${tpl} must reject rating > 10`);
    t.rejectPendingOpen(2);
    await delay(5);
    assert.equal(t.elements.notice.style.display, "none", `${tpl} stale Card A reject must NOT overwrite Card B notice`);
    t.setOpenMode("resolve");
    t.elements.open._listeners.click();
    await delay(5);
    assert.equal(t.openCalls.length, 4, `${tpl} Card B must remain clickable despite un-settled Card A open()`);

    // 2) Rating bounds + priority order ("媒体库 8.2 · TMDB 7.8" -> TMDB 7.8)
    for (const badRate of [0, -3, NaN, Infinity, 10.01]) {
      t.triggerContent([{ id: "m.1", type: "tmdb", mediaType: "movie", title: "BadRate", rating: badRate, posterPath: "https://img.test/x.jpg", genreTitle: "2026" }]);
      assert.equal(t.elements.rateBadge.textContent, "", `${tpl} must reject invalid rating ${badRate}`);
    }
    t.triggerContent([{
      id: "m.2",
      type: "tmdb",
      mediaType: "movie",
      title: "RateOrder",
      posterPath: "   ",
      coverUrl: "https://img.test/c1.jpg",
      detailPoster: "https://img.test/c2.jpg",
      titleLogoPath: "https://img.test/logo-bad.png",
      genreTitle: "媒体库 8.2 · TMDB 7.8 · 动作"
    }]);
    assert.equal(t.elements.rateBadge.textContent, "TMDB 7.8", `${tpl} higher TMDB score must override 媒体库`);
    assert.ok(!t.elements.rateBadge.className.includes("is-local"));
    // titleLogoPath onerror reveals #title
    t.elements.logo.onerror();
    assert.equal(t.elements.logo.style.display, "none");
    assert.equal(t.elements.title.style.display, "block");
    assert.equal(t.elements.title.textContent, "RateOrder");

    // 3) Cover fallback: first?blur=1 -> RAW first (NOT skipped!) -> second?blur=1; triggerArtwork() must NOT revert to dead first!
    const expC1 = tpl === "template-1.html" ? "https://img.test/c2.jpg" : "https://img.test/c1.jpg";
    const expC2 = tpl === "template-1.html" ? "https://img.test/c1.jpg" : "https://img.test/c2.jpg";
    const blur1 = t.elements.art.getAttribute("src");
    assert.equal(blur1, `${expC1}?blur=1`);
    t.elements.art.onerror();
    const raw1 = t.elements.art.getAttribute("src");
    assert.equal(raw1, expC1, `${tpl} bottomBlur failure must fallback to same candidate raw image`);
    t.elements.art.onerror();
    const blur2 = t.elements.art.getAttribute("src");
    assert.equal(blur2, `${expC2}?blur=1`, `${tpl} raw candidate 1 failure must advance to candidate 2`);
    t.triggerArtwork();
    assert.equal(t.elements.art.getAttribute("src"), `${expC2}?blur=1`, `${tpl} onArtworkChanged must stay on candidate 2`);
    t.elements.art.onerror(); // c2?blur=1 fail -> raw c2
    t.elements.art.onerror(); // raw c2 fail -> all exhausted
    assert.equal(t.elements.art.getAttribute("src"), undefined, `${tpl} must clear art src when all covers fail`);
    assert.equal(t.elements.art.style.display, "none");

    // 4) api.artwork() sync throw & small-height layout check
    t.setArtworkThrows(true);
    t.triggerContent([{ id: "m.3", type: "tmdb", mediaType: "movie", title: "ArtThrow", posterPath: "https://img.test/ok.jpg", backdropPath: "https://img.test/ok.jpg", genreTitle: "2026 · 科幻" }]);
    assert.equal(t.elements.title.textContent, "ArtThrow", `${tpl} must survive api.artwork() sync throw`);
    assert.equal(t.elements.art.getAttribute("src"), "https://img.test/ok.jpg");
    t.triggerLayout({ width: 240, height: 140 });
    assert.equal(t.elements.meta.style.display, "none", `${tpl} height < 160 must hide #meta`);
  }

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

  const fwd = JSON.parse(fs.readFileSync(fwdPath, "utf8"));
  assert.ok(Array.isArray(fwd.widgets) && fwd.widgets.length === 2, "cinema.fwd must list 2 widgets");
  const fwdIos = fwd.widgets.find((w) => w.id === "jcc.private.cinema");
  const fwdTvos = fwd.widgets.find((w) => w.id === "jcc.private.cinema.tv");
  assert.ok(fwdIos && fwdIos.version === metaIos.version && fwdIos.url === "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc.private.cinema.js");
  assert.ok(fwdTvos && fwdTvos.version === metaTv.version && fwdTvos.url === "https://raw.githubusercontent.com/JCC101/tools/main/Rex/cinema/dist/jcc.private.cinema.tv.js");

  console.log("✅ All iOS, tvOS, concurrency, mixed-ID, Douban-calibration, HTML-template, Emby/Jellyfin, and .fwd distribution v1.1.3 tests passed");
  console.log("   Concurrency peaks (iOS):", iosStats);
})().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
