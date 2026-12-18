// ==============================================================================
// 1 + 19 私人影院模块入口（统一异常日志包装，遵循 ForwardWidget / Rex 规范）
// ==============================================================================
async function runEntry(name, fn) {
  try {
    return await fn();
  } catch (error) {
    console.error(`${LOG_PREFIX}[${name}] 失败:`, error && error.message ? error.message : error);
    throw error;
  }
}

const safeParamsObj = (params) => (params && typeof params === "object") ? params : {};

function weeklyOnAir(params = {}) {
  return runEntry("weeklyOnAir", async () => {
    const p = safeParamsObj(params);
    const scope = parseSafeEnum(p.scope, ["all", "drama", "anime"], "all");
    const minVotes = parseSafeMinVotes(p.min_votes, 3);
    const discoverParams = { "vote_count.gte": minVotes };
    if (scope === "anime") {
      discoverParams.with_genres = "16";
      discoverParams.without_genres = "10763,10766,10764,10767";
    } else if (scope === "drama") {
      discoverParams.without_genres = "16,10763,10766,10764,10767";
    } else {
      discoverParams.without_genres = "10763,10766,10764,10767";
    }
    return queryHotAndLatest("tv", discoverParams, {
      catKey: "weeklyOnAir",
      page: p.page,
      region: scope,
      excludeCN: false,
      hotWindowDays: 7,
      maxWiderDays: 0,
      strictWindowDays: 7,
      minReliableVotes: 2,
      sortMode: "on_air_recent",
      preferRecentAirTrack: true,
      detailLimit: 20,
      precisionLimit: 12,
      priorityTier: p._priorityTier
    });
  });
}

function recentTopRated(params = {}) {
  return runEntry("recentTopRated", async () => {
    const p = safeParamsObj(params);
    const mediaType = parseSafeEnum(p.media_type, ["all", "movie", "tv"], "all");
    const minVotes = parseSafeMinVotes(p.min_votes, 50);
    const movieBase = {
      "vote_average.gte": 7.2,
      "vote_count.gte": minVotes,
      without_genres: "99,10770"
    };
    const tvBase = {
      "vote_average.gte": 7.5,
      "vote_count.gte": Math.max(20, Math.floor(minVotes * 0.6)),
      without_genres: "10763,10766,10764,10767,99"
    };
    const commonOpts = {
      page: p.page,
      hotWindowDays: 365,
      maxWiderDays: 0,
      strictWindowDays: 365,
      minReliableVotes: 5,
      sortMode: "top_rated",
      constrainTopRatedToWindow: true,
      minFinalRating: 7.0,
      minFallbackRating: 6.5,
      detailLimit: 20,
      precisionLimit: 12,
      priorityTier: p._priorityTier
    };
    if (mediaType === "movie") return queryHotAndLatest("movie", movieBase, { catKey: "recentTopRated", ...commonOpts });
    if (mediaType === "tv") return queryHotAndLatest("tv", tvBase, { catKey: "recentTopRated", ...commonOpts });
    return queryMixedCategory("recentTopRated", tvBase, movieBase, { scope: "all", ...commonOpts });
  });
}

function overseasMovieLatest(params = {}) {
  return runEntry("overseasMovieLatest", () => {
    const p = safeParamsObj(params);
    return queryHotAndLatest(
      "movie",
      { "vote_count.gte": parseSafeMinVotes(p.min_votes, 8) },
      { catKey: "overseasMovie", page: p.page, excludeCN: true, minReliableVotes: 4, sortMode: p.sort_mode, precisionLimit: 14, priorityTier: p._priorityTier }
    );
  });
}

function overseasDramaLatest(params = {}) {
  return runEntry("overseasDramaLatest", () => {
    const p = safeParamsObj(params);
    const region = parseSafeRegion(p.region, ["all", "western", "jpkr", "jp", "kr"]);
    const originMap = { western: "US|GB|CA|AU|DE|FR|ES|IT", jpkr: "JP|KR", jp: "JP", kr: "KR" };
    const discoverParams = {
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 5)
    };
    if (originMap[region]) discoverParams.with_origin_country = originMap[region];
    return queryHotAndLatest("tv", discoverParams, {
      catKey: "overseasDrama",
      page: p.page,
      excludeCN: true,
      minReliableVotes: 3,
      sortMode: p.sort_mode,
      region,
      precisionLimit: 12,
      priorityTier: p._priorityTier
    });
  });
}

function jpKrDramaLatest(params = {}) {
  return runEntry("jpKrDramaLatest", () => {
    const p = safeParamsObj(params);
    const region = parseSafeEnum(p.region, ["jpkr", "kr", "jp"], "jpkr");
    const discoverParams = {
      with_origin_country: region === "jp" ? "JP" : (region === "kr" ? "KR" : "JP|KR"),
      without_genres: "16,10764,10767,10766,10763",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 3)
    };
    return queryHotAndLatest("tv", discoverParams, {
      catKey: "jpKrDrama",
      page: p.page,
      excludeCN: true,
      minReliableVotes: 3,
      sortMode: p.sort_mode,
      region,
      precisionLimit: 12,
      priorityTier: p._priorityTier
    });
  });
}

function cnDramaLatest(params = {}) {
  return runEntry("cnDramaLatest", () => queryCnDoubanHot("cnDrama", safeParamsObj(params)));
}

function cnMovieLatest(params = {}) {
  return runEntry("cnMovieLatest", () => queryCnDoubanHot("cnMovie", safeParamsObj(params)));
}

function hkTwLatest(params = {}) {
  return runEntry("hkTwLatest", () => {
    const p = safeParamsObj(params);
    const mediaType = parseSafeEnum(p.media_type, ["all", "movie", "tv"], "all");
    const minVotes = parseSafeMinVotes(p.min_votes, 2);
    const sortMode = p.sort_mode || "hot_recent";
    const tvBase = { with_origin_country: "HK|TW", without_genres: "16,10764,10767,10766,10763", "vote_count.gte": minVotes };
    const movieBase = { with_origin_country: "HK|TW", "vote_count.gte": minVotes };
    const opts = { page: p.page, hotWindowDays: 180, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 12, priorityTier: p._priorityTier };
    if (mediaType === "tv") return queryHotAndLatest("tv", tvBase, { catKey: "hkTw", ...opts });
    if (mediaType === "movie") return queryHotAndLatest("movie", movieBase, { catKey: "hkTw", ...opts });
    return queryMixedCategory("hkTw", tvBase, movieBase, { scope: "all", ...opts });
  });
}

function overseasAnimeLatest(params = {}) {
  return runEntry("overseasAnimeLatest", () => {
    const p = safeParamsObj(params);
    const region = parseSafeRegion(p.region, ["all", "jp"]);
    const discoverParams = { with_genres: "16", without_genres: "10763,10766", "vote_count.gte": parseSafeMinVotes(p.min_votes, 5) };
    if (region === "jp") discoverParams.with_origin_country = "JP";
    return queryHotAndLatest("tv", discoverParams, {
      catKey: "overseasAnime",
      page: p.page,
      excludeCN: true,
      minReliableVotes: 3,
      sortMode: p.sort_mode,
      region,
      detailLimit: 16,
      precisionLimit: 10,
      priorityTier: p._priorityTier
    });
  });
}

function cnAnimeLatest(params = {}) {
  return runEntry("cnAnimeLatest", () => queryCnDoubanHot("cnAnime", safeParamsObj(params)));
}

function documentaryLatest(params = {}) {
  return runEntry("documentaryLatest", () => {
    const p = safeParamsObj(params);
    const docType = (p.doc_type === "tv" || p.doc_type === "movie" || p.doc_type === "all") ? p.doc_type : "all";
    const minVotes = parseSafeMinVotes(p.min_votes, 3);
    const sortMode = p.sort_mode || "top_rated";
    const opts = { page: p.page, hotWindowDays: 365, minReliableVotes: 2, sortMode, detailLimit: 16, precisionLimit: 10, priorityTier: p._priorityTier };
    const tvBase = { with_genres: "99", without_genres: "10763,10766", "vote_count.gte": minVotes };
    const mvBase = { with_genres: "99", "vote_count.gte": minVotes };
    if (docType === "tv") return queryHotAndLatest("tv", tvBase, { catKey: "documentary", ...opts });
    if (docType === "movie") return queryHotAndLatest("movie", mvBase, { catKey: "documentary", ...opts });
    return queryMixedCategory("documentary", tvBase, mvBase, { scope: "all", ...opts });
  });
}

function cnVarietyLatest(params = {}) {
  return runEntry("cnVarietyLatest", () => queryCnDoubanHot("cnVariety", safeParamsObj(params)));
}

function overseasVarietyLatest(params = {}) {
  return runEntry("overseasVarietyLatest", () => {
    const p = safeParamsObj(params);
    const region = parseSafeRegion(p.region, ["all", "kr", "western", "jp"]);
    const originMap = { kr: "KR", jp: "JP", western: "US|GB|AU|CA" };
    const discoverParams = { with_genres: "10764|10767", without_genres: "10763,10766", "vote_count.gte": parseSafeMinVotes(p.min_votes, 2) };
    if (originMap[region]) discoverParams.with_origin_country = originMap[region];
    return queryHotAndLatest("tv", discoverParams, {
      catKey: "overseasVariety",
      page: p.page,
      excludeCN: true,
      isVariety: true,
      hotWindowDays: 120,
      minReliableVotes: 2,
      sortMode: p.sort_mode,
      region,
      detailLimit: 16,
      precisionLimit: 10,
      priorityTier: p._priorityTier
    });
  });
}

function kidsAnimationLatest(params = {}) {
  return runEntry("kidsAnimationLatest", () => {
    const p = safeParamsObj(params);
    return queryHotAndLatest("tv", {
      with_genres: "16,10762",
      without_genres: "10763,10766",
      "vote_count.gte": parseSafeMinVotes(p.min_votes, 3)
    }, {
      catKey: "kidsAnimation",
      page: p.page,
      excludeCN: false,
      hotWindowDays: 150,
      minReliableVotes: 2,
      sortMode: p.sort_mode,
      detailLimit: 16,
      precisionLimit: 10,
      priorityTier: p._priorityTier
    });
  });
}

function classicMasterpieces(params = {}) {
  return runEntry("classicMasterpieces", () => {
    const p = safeParamsObj(params);
    return queryClassicMasterpieces({
      page: p.page,
      mediaType: p.media_type,
      genre: p.genre,
      dailyRotate: p.daily_rotate !== "off",
      detailLimit: 16,
      precisionLimit: 10,
      priorityTier: p._priorityTier
    });
  });
}

function upcomingCnDrama(params = {}) {
  return runEntry("upcomingCnDrama", () => {
    const p = safeParamsObj(params);
    return queryUpcomingReleases({ page: p.page, mediaType: "tv", regionMode: "cn", daysAhead: p.days_ahead, recentDays: p.recent_days, priorityTier: p._priorityTier });
  });
}

function upcomingOverseasDrama(params = {}) {
  return runEntry("upcomingOverseasDrama", () => {
    const p = safeParamsObj(params);
    return queryUpcomingReleases({ page: p.page, mediaType: "tv", regionMode: "overseas", daysAhead: p.days_ahead, recentDays: p.recent_days, priorityTier: p._priorityTier });
  });
}

function upcomingReleases(params = {}) {
  return runEntry("upcomingReleases", () => {
    const p = safeParamsObj(params);
    return queryUpcomingReleases({ page: p.page, mediaType: p.media_type, regionMode: "all", daysAhead: p.days_ahead, recentDays: p.recent_days, priorityTier: p._priorityTier });
  });
}

function streamingReleases(params = {}) {
  return runEntry("streamingReleases", () => {
    const p = safeParamsObj(params);
    return queryStreamingReleases({
      page: p.page,
      mediaType: p.media_type,
      platform: p.platform,
      region: p.region,
      daysAhead: p.days_ahead,
      recentDays: p.recent_days,
      priorityTier: p._priorityTier
    });
  });
}

function cnPlatformCharts(params = {}) {
  return runEntry("cnPlatformCharts", () => {
    const p = safeParamsObj(params);
    return queryCnPlatformCharts({ page: p.page, platform: p.platform, mediaType: p.media_type, priorityTier: p._priorityTier });
  });
}

const BANNER_PARAM_WHITELIST = {
  weeklyOnAir: ["scope", "min_votes"],
  recentTopRated: ["min_votes"],
  overseasMovieLatest: ["min_votes", "sort_mode"],
  overseasDramaLatest: ["region", "min_votes", "sort_mode"],
  jpKrDramaLatest: ["region", "min_votes", "sort_mode"],
  cnDramaLatest: ["min_votes", "sort_mode"],
  cnMovieLatest: ["min_votes", "sort_mode"],
  hkTwLatest: ["min_votes", "sort_mode"],
  overseasAnimeLatest: ["region", "min_votes", "sort_mode"],
  cnAnimeLatest: ["min_votes", "sort_mode"],
  documentaryLatest: ["doc_type", "min_votes", "sort_mode"],
  cnVarietyLatest: ["min_votes", "sort_mode"],
  overseasVarietyLatest: ["region", "min_votes", "sort_mode"],
  kidsAnimationLatest: ["min_votes", "sort_mode"],
  classicMasterpieces: ["genre", "daily_rotate"],
  upcomingCnDrama: ["days_ahead"],
  upcomingOverseasDrama: ["days_ahead"],
  upcomingReleases: ["days_ahead"],
  streamingReleases: [],
  cnPlatformCharts: ["platform", "media_type"]
};

const BANNER_HANDLERS = {
  weeklyOnAir,
  recentTopRated,
  overseasMovieLatest,
  overseasDramaLatest,
  jpKrDramaLatest,
  cnDramaLatest,
  cnMovieLatest,
  hkTwLatest,
  overseasAnimeLatest,
  cnAnimeLatest,
  documentaryLatest,
  cnVarietyLatest,
  overseasVarietyLatest,
  kidsAnimationLatest,
  classicMasterpieces,
  upcomingCnDrama,
  upcomingOverseasDrama,
  upcomingReleases,
  streamingReleases,
  cnPlatformCharts
};

function homeBanner(params = {}) {
  return runEntry("homeBanner", async () => {
    const p = safeParamsObj(params);
    const reqCat = p.category;
    const category = (typeof reqCat === "string" && Object.prototype.hasOwnProperty.call(BANNER_HANDLERS, reqCat))
      ? reqCat
      : "recentTopRated";
    const forwardParams = { page: p.page || 1, _priorityTier: 0 };
    const allowedKeys = Object.prototype.hasOwnProperty.call(BANNER_PARAM_WHITELIST, category)
      ? BANNER_PARAM_WHITELIST[category]
      : [];
    for (let i = 0; i < allowedKeys.length; i++) {
      const k = allowedKeys[i];
      if (p[k] !== undefined) forwardParams[k] = p[k];
    }
    if (category === "upcomingReleases" && p.upcoming_media_type !== undefined) {
      forwardParams.media_type = p.upcoming_media_type;
    }
    if (category === "upcomingReleases" || category === "upcomingCnDrama" || category === "upcomingOverseasDrama") {
      forwardParams.recent_days = "0";
    }
    if (category === "streamingReleases") {
      if (p.streaming_media_type !== undefined) forwardParams.media_type = p.streaming_media_type;
      if (p.streaming_platform !== undefined) forwardParams.platform = p.streaming_platform;
      if (p.streaming_region !== undefined) forwardParams.region = p.streaming_region;
      if (p.streaming_days_ahead !== undefined) forwardParams.days_ahead = p.streaming_days_ahead;
      forwardParams.recent_days = "0";
    }
    const items = await BANNER_HANDLERS[category](forwardParams);
    const withBackdrop = items.filter((it) => !!it.backdropPath);
    return (withBackdrop.length >= 5 ? withBackdrop : items).slice(0, 12);
  });
}
