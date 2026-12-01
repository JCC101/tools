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

  const tmdbCalls = [];
  const httpCalls = [];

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
          if (apiPath.startsWith("movie/")) {
            const id = Number(apiPath.split("/")[1]);
            const m = mockMovies.find((x) => x.id === id) || mockMovies[0];
            if (id === 1005) {
              return {
                id,
                imdb_id: "tt1005005",
                images: { backdrops: [], posters: [{ file_path: "/clean_m1005_p.jpg", iso_639_1: null, width: 1000, vote_average: 5, vote_count: 10 }] }
              };
            }
            return {
              id,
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
      get: async (url) => {
        doubanInFlight++;
        maxDoubanInFlight = Math.max(maxDoubanInFlight, doubanInFlight);
        httpCalls.push({ method: "GET", url });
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
      post: async (url) => {
        doubanInFlight++;
        maxDoubanInFlight = Math.max(maxDoubanInFlight, doubanInFlight);
        httpCalls.push({ method: "POST", url });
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

  console.log("✅ All iOS, tvOS, concurrency, mixed-ID, Douban-calibration, and HTML-template tests passed");
  console.log("   Concurrency peaks (iOS):", iosStats);
})().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
