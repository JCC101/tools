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

  const tmdbCalls = [];
  const httpCalls = [];
  const storageMap = new Map();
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
            if (q.includes("归途风雪")) {
              return { results: [{ id: 1002, title: "归途风雪", original_title: "Snowbound", release_date: DAYS_20_AGO }] };
            }
            return { results: [] };
          }
          if (apiPath === "search/tv") {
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
        httpCalls.push({ method: "GET", url, headers: hdrs, params: qparams });

        // Emby / Jellyfin mock routes (do not count against Douban concurrency)
        if (url.startsWith("https://emby.test.local")) {
          await delay(8);
          const tok = hdrs["X-Emby-Token"] || "";
          if (tok !== "VALID-API-KEY") {
            return { status: 401, data: {} };
          }
          if (url === "https://emby.test.local/emby/Users") {
            return {
              status: 200,
              data: [
                { Id: "u_disabled", Name: "Guest", Policy: { IsDisabled: true } },
                { Id: "u1", Name: "JCC", Policy: { IsDisabled: false } }
              ]
            };
          }
          if (url === "https://emby.test.local/emby/Users/u1/Items/Latest") {
            const inc = qparams.IncludeItemTypes || "";
            const allLatest = [
              {
                Id: "e_m1",
                Name: "星际回声",
                OriginalTitle: "Echoes of Space",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${TODAY}T02:00:00.000Z`,
                ProviderIds: { Tmdb: "1001" },
                ImageTags: { Primary: "pm1" },
                BackdropImageTags: ["bm1"]
              },
              {
                Id: "e_ep1",
                Name: "第12集",
                Type: "Episode",
                SeriesId: "e_s2001",
                SeriesName: "暗夜追凶",
                ParentIndexNumber: 2,
                IndexNumber: 12,
                DateCreated: `${YEST}T10:00:00.000Z`
              },
              {
                Id: "e_ep2",
                Name: "第11集",
                Type: "Episode",
                SeriesId: "e_s2001",
                SeriesName: "暗夜追凶",
                ParentIndexNumber: 2,
                IndexNumber: 11,
                DateCreated: `${DAYS_10_AGO}T10:00:00.000Z`
              },
              {
                Id: "e_s2002",
                Name: "长安长风",
                Type: "Series",
                ChildCount: 3,
                DateCreated: `${DAYS_10_AGO}T05:00:00.000Z`,
                DateLastMediaAdded: `${TODAY}T03:00:00.000Z`,
                ProviderIds: { Imdb: "tt2002002" },
                ImageTags: { Primary: "ps2002" }
              },
              {
                Id: "e_m2",
                Name: "归途风雪",
                OriginalTitle: "Snowbound",
                Type: "Movie",
                ProductionYear: Number(CUR_YEAR),
                DateCreated: `${DAYS_20_AGO}T06:00:00.000Z`,
                ProviderIds: {},
                ImageTags: { Primary: "p1002" },
                BackdropImageTags: ["b1002"]
              }
            ];
            const filtered = allLatest.filter((it) => {
              if (inc === "Movie") return it.Type === "Movie";
              if (inc === "Series") return it.Type === "Series" || it.Type === "Episode";
              return true;
            });
            return { status: 200, data: filtered };
          }
          if (url === "https://emby.test.local/emby/Users/u1/Items/e_s2001") {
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
          if (url === "https://emby.test.local/emby/Users/u1/Items" && qparams.StartIndex === 20) {
            return {
              status: 200,
              data: {
                Items: [
                  {
                    Id: "e_m_p2",
                    Name: "深海纪录：暗影",
                    Type: "Movie",
                    DateCreated: `${DAYS_10_AGO}T04:00:00.000Z`,
                    ProviderIds: { Tmdb: "1003" }
                  }
                ]
              }
            };
          }
          return { status: 404, data: {} };
        }

        if (/^https?:\/\/jf\.test\.local/.test(url)) {
          await delay(8);
          if (url.includes("/emby/")) {
            return { status: 404, data: {} };
          }
          const tok = hdrs["X-Emby-Token"] || "";
          if (jfRejectToken1 && tok === "JF-TOK-1") {
            jfRejectToken1 = false;
            return { status: 401, data: {} };
          }
          if (tok !== "JF-TOK-1" && tok !== "JF-TOK-2") {
            return { status: 401, data: {} };
          }
          if (/^https?:\/\/jf\.test\.local\/Users\/jf_u1\/Items\/Latest$/.test(url)) {
            return {
              status: 200,
              data: [
                {
                  Id: "jf_m1",
                  Name: "星际回声",
                  Type: "Movie",
                  DateCreated: `${TODAY}T01:00:00.000Z`,
                  ProviderIds: { Tmdb: "1001" }
                }
              ]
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
        httpCalls.push({ method: "POST", url, body, headers: (reqOpts && reqOpts.headers) || {} });
        if (/^https?:\/\/jf\.test\.local/.test(url)) {
          await delay(8);
          if (url.includes("/emby/")) {
            return { status: 404, data: {} };
          }
          if (/^https?:\/\/jf\.test\.local\/Users\/AuthenticateByName$/.test(url)) {
            const parsed = JSON.parse(String(body || "{}"));
            if (parsed.Username === "alice" && parsed.Pw === "secret123") {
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
    storageMap,
    storageOps,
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

function runHtmlTemplateCheck(templateName, item) {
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
  const openCalls = [];
  const RexWidget = {
    content: { items: [item] },
    layout: { width: 240, height: 320, fontScale: 1, cornerRadius: 14 },
    artwork: (src) => ({ background: "#10141c", bottomBlur: src + "?blur=1" }),
    onContentChanged: (cb) => { contentCb = cb; },
    onLayoutChanged: (cb) => { layoutCb = cb; },
    onArtworkChanged: () => {},
    open: (target, id) => {
      openCalls.push({ target, id });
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

  assert.ok(typeof contentCb === "function" && typeof layoutCb === "function");
  return { elements, openCalls };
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
  // 5. Emby / Jellyfin 最近入库 test suite (iOS & tvOS)
  // --------------------------------------------------------------------------
  // 5A. Emby API Key mode (iOS): mixed Movie + Episode->Series collapsing + IMDb find + TMDB search
  const embyIos = createCatalogSandbox(IOS_JS);
  const embyMixed = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local/",
    emby_api_key: "VALID-API-KEY",
    scope: "all",
    enrich_douban: "on"
  });
  assertValidVideoItems(embyMixed, { expectMixed: true, expectPlatform: "ios" });
  // Must collapse the 2 episodes of 暗夜追凶 into 1 entry -> total 4 unique items
  assert.equal(embyMixed.length, 4, `expected 4 collapsed Emby items, got ${embyMixed.length}`);
  assert.deepEqual(
    Array.from(embyMixed, (x) => x.id),
    ["movie.1001", "tv.2001", "tv.2002", "movie.1002"],
    "Emby newest-added ordering and ID resolution mismatch"
  );
  assert.ok(embyMixed[0].genreTitle.includes("今日入库"), `expected 今日入库 on e_m1: ${embyMixed[0].genreTitle}`);
  assert.ok(embyMixed[0].genreTitle.includes("豆瓣 8.6"), `expected 豆瓣 8.6 on e_m1: ${embyMixed[0].genreTitle}`);
  assert.ok(embyMixed[1].genreTitle.includes("昨日入库"), `expected 昨日入库 on collapsed e_s2001: ${embyMixed[1].genreTitle}`);
  assert.ok(embyMixed[1].genreTitle.includes("S2 全12集"), `expected S2 全12集 on collapsed e_s2001: ${embyMixed[1].genreTitle}`);
  assert.ok(embyMixed[2].genreTitle.includes("今日入库"), `expected 今日入库 on e_s2002: ${embyMixed[2].genreTitle}`);
  assert.ok(embyMixed[3].genreTitle.includes("豆瓣 7.9"), `expected 豆瓣 7.9 via search TMDB fallback: ${embyMixed[3].genreTitle}`);

  // Verify HTML templates parse 今日入库 / 昨日入库 / 新入3集 cleanly
  const embyHtml1 = runHtmlTemplateCheck("template-2.html", embyMixed[0]);
  assert.equal(embyHtml1.elements.meta.textContent.startsWith("今日入库"), true);
  assert.ok(embyHtml1.elements.meta.className.includes("is-fresh"), "今日入库 must highlight is-fresh");
  assert.equal(embyHtml1.elements.rateBadge.textContent, "豆瓣 8.6");

  const fakeBatchItem = {
    id: "tv.2002",
    type: "tmdb",
    mediaType: "tv",
    title: "测试新剧",
    posterPath: "/p.jpg",
    backdropPath: "/b.jpg",
    genreTitle: "新入3集 · 今日入库 · 豆瓣 8.4 · 剧情"
  };
  const embyBatchHtml = runHtmlTemplateCheck("template-1.html", fakeBatchItem);
  assert.equal(embyBatchHtml.elements.epBadge.textContent, "新入3集");
  assert.ok(embyBatchHtml.elements.meta.className.includes("is-fresh"));

  // Verify homeBanner forwards Emby parameters
  const embyBanner = await embyIos.ctx.homeBanner({
    category: "recentUpdatesLatest",
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY"
  });
  assertValidVideoItems(embyBanner, { expectMixed: true, expectPlatform: "ios" });
  assert.equal(embyBanner[0].id, "movie.1001");

  // Verify Emby Page 2 pagination hits /Items with StartIndex=20
  const embyPage2 = await embyIos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    scope: "all",
    page: 2
  });
  assertValidVideoItems(embyPage2, { expectMixed: true, expectPlatform: "ios" });
  assert.equal(embyPage2[0].id, "movie.1003");
  assert.ok(
    embyIos.httpCalls.some((c) => c.url === "https://emby.test.local/emby/Users/u1/Items" && c.params.StartIndex === 20),
    "Emby page 2 must query /Users/{uid}/Items with StartIndex=20"
  );

  // 5B. Emby API Key mode on tvOS -> concise 入库 tag
  const embyTvos = createCatalogSandbox(TVOS_JS);
  const embyTvItems = await embyTvos.ctx.recentUpdatesLatest({
    emby_url: "https://emby.test.local",
    emby_api_key: "VALID-API-KEY",
    scope: "tv"
  });
  assertValidVideoItems(embyTvItems, { expectMixed: false, expectPlatform: "tvos" });
  assert.ok(embyTvItems.every((it) => it.mediaType === "tv"));
  assert.ok(embyTvItems[0].genreTitle.includes("S2全12集 · 昨日入库"), `unexpected tvOS Emby genreTitle: ${embyTvItems[0].genreTitle}`);

  // 5C. Jellyfin root-path Username + Password mode: 404->root fallback, token cached WITHOUT password, 401 auto re-auth
  const jfBox = createCatalogSandbox(IOS_JS, { jfRejectToken1: true });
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
  assert.ok(jfBox.storageOps.some((op) => op.op === "remove"), "401 must remove stale token from Widget.storage");
  // Ensure raw password is NEVER stored in Widget.storage
  for (const [, storedVal] of jfBox.storageMap.entries()) {
    assert.ok(!String(storedVal).includes("secret123"), "raw password must NEVER be stored in Widget.storage");
  }
  // Subsequent call with different scope reuses cached JF-TOK-2 without calling AuthenticateByName again
  await jfBox.ctx.recentUpdatesLatest({
    emby_url: "jf.test.local",
    emby_username: "alice",
    emby_password: "secret123",
    scope: "all",
    enrich_douban: "off"
  });
  assert.equal(jfBox.stats().jfLoginCount, 2, "cached token must be reused without re-login");

  // 5D. Misconfigured Emby server must throw clear error instead of silent fallback
  await assert.rejects(
    () => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://bad.emby.local", emby_api_key: "X" }),
    /无法连接 Emby/
  );
  await assert.rejects(
    () => embyIos.ctx.recentUpdatesLatest({ emby_url: "https://emby.test.local", emby_api_key: "WRONG-KEY" }),
    /401\/403/
  );

  console.log("✅ All iOS, tvOS, concurrency, mixed-ID, Douban-calibration, HTML-template, and Emby/Jellyfin tests passed");
  console.log("   Concurrency peaks (iOS):", iosStats);
})().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
