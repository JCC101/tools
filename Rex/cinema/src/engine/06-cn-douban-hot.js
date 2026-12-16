// ==============================================================================
// 国内四大核心榜单：豆瓣热榜优先 + 四重防污染守卫 + TMDB 智能兜底与续页管线
// 覆盖：cnDramaLatest / cnMovieLatest / cnAnimeLatest / cnVarietyLatest
// ==============================================================================
const CN_DOUBAN_HOT_CONFIGS = {
  cnDrama: {
    catKey: "cnDrama", mediaType: "tv", defaultMinVotes: 3, minReliableVotes: 2, minUsable: 12, pageCap: 20, isVariety: false,
    excludeGenres: [16, 10764, 10767, 10766, 10763], withoutGenresParam: "16,10764,10767,10766,10763",
    primary: { kind: "collection", collectionId: "tv_domestic", mediaType: "tv", isCnPool: true },
    supplement: { kind: "explore", mediaType: "tv", tag: "华语", sort: "T", isCnPool: true }
  },
  cnMovie: {
    catKey: "cnMovie", mediaType: "movie", defaultMinVotes: 3, minReliableVotes: 3, minUsable: 12, pageCap: 20, isVariety: false,
    excludeGenres: [],
    primary: { kind: "explore", mediaType: "movie", tag: "华语", sort: "T", isCnPool: true },
    supplement: { kind: "explore", mediaType: "movie", tag: "华语", sort: "U", isCnPool: true }
  },
  cnAnime: {
    catKey: "cnAnime", mediaType: "tv", defaultMinVotes: 2, minReliableVotes: 2, minUsable: 12, pageCap: 16, isVariety: false,
    requireAnyGenre: [16], withGenresParam: "16",
    primary: { kind: "explore", mediaType: "tv", tag: "动画,华语", sort: "T", isCnPool: true },
    supplement: { kind: "explore", mediaType: "tv", tag: "动画,华语", sort: "U", isCnPool: true }
  },
  cnVariety: {
    catKey: "cnVariety", mediaType: "tv", defaultMinVotes: 1, minReliableVotes: 2, minUsable: 12, pageCap: 16, isVariety: true,
    requireAnyGenre: [10764, 10767], withGenresParam: "10764|10767",
    primary: { kind: "collection", collectionId: "show_domestic", mediaType: "tv", isCnPool: true },
    supplement: { kind: "explore", mediaType: "tv", tag: "综艺,华语", sort: "T", isCnPool: true }
  }
};

function buildCnDiscoverQuery(cfg, windowDays, track, page, minVotes, today) {
  const startDate = shiftDateISO(today, -windowDays);
  const dateKey = cfg.mediaType === "movie" ? "primary_release_date" : (track === "latest" ? "first_air_date" : "air_date");
  const q = {
    language: "zh-CN",
    include_adult: false,
    with_origin_country: "CN",
    page,
    "vote_count.gte": minVotes,
    sort_by: track === "latest" ? `${dateKey}.desc` : "popularity.desc",
    [`${dateKey}.gte`]: startDate,
    [`${dateKey}.lte`]: today
  };
  if (cfg.withGenresParam) q.with_genres = cfg.withGenresParam;
  if (cfg.withoutGenresParam) q.without_genres = cfg.withoutGenresParam;
  return q;
}

function getDoubanEntryFields(entry) {
  return entry ? [safeTrimString(entry.title), safeTrimString(entry.originalTitle), safeTrimString(entry.subTitle)].filter(Boolean) : [];
}

function scoreDoubanTmdbCandidate(cfg, entry, cleanTitle, cand, opts) {
  if (!cand || !cand.id) return 0;
  const origins = normalizeCountryCodes(cand.origin_country);
  if (origins.length > 0 && !origins.includes("CN")) return 0;

  const gids = Array.isArray(cand.genre_ids) ? cand.genre_ids.map(Number).filter(Boolean) : [];
  let genreDelta = 0;
  if (gids.length > 0) {
    const gidSet = new Set(gids);
    const hasReq = Array.isArray(cfg.requireAnyGenre) && cfg.requireAnyGenre.length > 0;
    const hasExc = Array.isArray(cfg.excludeGenres) && cfg.excludeGenres.length > 0;
    const bad = (hasReq && !cfg.requireAnyGenre.some((g) => gidSet.has(g))) || (hasExc && cfg.excludeGenres.some((g) => gidSet.has(g)));
    if (bad) genreDelta = -45;
    else if (hasReq || hasExc) genreDelta = 35;
  }

  const entryYear = entry && entry.year ? parseInt(String(entry.year), 10) : NaN;
  const candDate = normalizeValidISODate(cfg.mediaType === "movie" ? cand.release_date : cand.first_air_date);
  const candYear = candDate ? parseInt(candDate.slice(0, 4), 10) : NaN;
  const entryFields = getDoubanEntryFields(entry);
  const entrySeasons = (cfg.mediaType === "tv" && entry) ? extractFieldSeasonNums(entryFields) : [];
  const maxEntrySeason = entrySeasons.length > 0 ? Math.max(...entrySeasons) : null;
  if (!isNaN(entryYear) && !isNaN(candYear)) {
    if (cfg.mediaType === "movie") { if (Math.abs(candYear - entryYear) > 2) return 0; }
    else {
      if (candYear > entryYear + 1) return 0;
      const isLongCapable = (cfg.catKey === "cnAnime" || cfg.isVariety || (maxEntrySeason && maxEntrySeason > 1));
      if ((entryYear - candYear) > (isLongCapable ? 25 : 12)) return 0;
    }
  }

  const baseEval = evalBaseTmdbCandidateMatch(entryFields, safeTrimString(entry && entry.title), cleanTitle, cfg.mediaType, cand, {
    entryOrigRaw: safeTrimString(entry && entry.originalTitle),
    entryYear, candYear, checkRawCleanSequel: true, checkRawCleanSpinoff: true
  });
  if (!baseEval.ok) return 0;

  const origLang = safeTrimString(cand.original_language).toLowerCase();
  let score = baseEval.matchTier * 100 + (baseEval.origMatched ? 25 : 0) + (origins.includes("CN") ? 20 : (origLang === "zh" ? 8 : 0)) + genreDelta;
  if (!isNaN(entryYear) && !isNaN(candYear)) {
    const yearDiff = Math.abs(entryYear - candYear);
    if (yearDiff === 0) score += 30;
    else if (yearDiff === 1) score += 20;
    else if (yearDiff <= 3) score += 8;
  } else if (!isNaN(candYear)) score += 4;
  if (cand.poster_path || cand.backdrop_path) score += 6;
  score += Math.min(12, Math.log10((cand.popularity || 0) + 1) * 4);
  if (cand.vote_count > 0) score += 2;
  if (score <= 0 || (opts && opts.requireMinScore && score < opts.requireMinScore)) return 0;
  return score;
}

function hasCnRegionOk(cand, det) {
  const detOrigin = normalizeCountryCodes(det && det.originCountries), detProd = normalizeCountryCodes(det && det.productionCountries), candOrigin = normalizeCountryCodes(cand && cand.origin_country);
  if (detOrigin.length > 0) return detOrigin.includes("CN");
  if (detProd.length > 0) return !(candOrigin.length > 0 && !candOrigin.includes("CN")) && detProd.includes("CN");
  return candOrigin.length > 0 && candOrigin.includes("CN");
}

function hasCnGenreOk(cfg, cand, det) {
  const effGenres = (det && Array.isArray(det.genreIds) && det.genreIds.length > 0)
    ? det.genreIds : (Array.isArray(cand && cand.genre_ids) ? cand.genre_ids.map(Number).filter((g) => isFinite(g) && g > 0) : []);
  const gidSet = new Set(effGenres);
  if (Array.isArray(cfg.requireAnyGenre) && cfg.requireAnyGenre.length > 0 && (!effGenres.length || !cfg.requireAnyGenre.some((g) => gidSet.has(g)))) return false;
  if (Array.isArray(cfg.excludeGenres) && cfg.excludeGenres.length > 0 && cfg.excludeGenres.some((g) => gidSet.has(g))) return false;
  return true;
}

function validateCnWindowAndAirStatus(cfg, entry, cand, det, today, windowDays, entrySeason) {
  if (cfg.mediaType === "movie") {
    const relDate = normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(cand && cand.release_date);
    if (!relDate || relDate > today) return { ok: false, effDate: "", reason: "future_or_undated_movie" };
    if (daysBetweenISO(relDate, today) > windowDays) return { ok: false, effDate: relDate, reason: "outside_window" };
    return { ok: true, effDate: relDate, reason: "ok" };
  }
  const firstAir = normalizeValidISODate(det && det.firstAirDate) || normalizeValidISODate(cand && cand.first_air_date), detAir = normalizeValidISODate(det && det.airDate);
  if (firstAir && firstAir > today) return { ok: false, effDate: "", reason: "future_series" };
  if (det && det.activeSeasonAired === false && !(det.episode && det.episode > 0)) return { ok: false, effDate: "", reason: "unaired_active_season" };
  if (det && det.upcomingPremiereDate && det.upcomingPremiereDate > today && !det.episode && ((det.nextSeason === 1 && det.nextEpisodeNumber === 1) || (det.activeSeasonAired === false && !det.season))) {
    return { ok: false, effDate: "", reason: "unaired_s1" };
  }
  const effDate = (detAir && detAir <= today) ? detAir : ((firstAir && firstAir <= today) ? firstAir : "");
  if (!effDate) return { ok: false, effDate: "", reason: "no_aired_date" };
  if (daysBetweenISO(effDate, today) > windowDays) return { ok: false, effDate, reason: "outside_window" };

  if (entry && entrySeason && entrySeason >= 1 && det) {
    const seasonsMeta = Array.isArray(det.seasonsMeta) ? det.seasonsMeta : [], targetMeta = seasonsMeta.find((s) => s.seasonNumber === entrySeason);
    const missReason = targetMeta ? "unaired_requested_season" : "missing_requested_season";
    if (det.season && det.season < entrySeason) return { ok: false, effDate, reason: missReason };
    if (targetMeta && targetMeta.airDate && targetMeta.airDate > today) return { ok: false, effDate, reason: "unaired_requested_season" };
    if (entrySeason > 1) {
      const airedEv = !!((targetMeta && targetMeta.airDate && targetMeta.airDate <= today) || (det.season && det.season > entrySeason) || (det.season === entrySeason && ((det.episode && det.episode > 0) || det.activeSeasonAired === true)));
      if (!airedEv) return { ok: false, effDate, reason: missReason };
    }
    if (det.nextSeason === entrySeason && det.nextEpisodeNumber === 1 && det.nextAirDate && det.nextAirDate > today) return { ok: false, effDate, reason: "unaired_requested_season" };
  }
  return { ok: true, effDate, reason: "ok" };
}

function hasCnYearAndSeasonOk(cfg, entry, cand, det, today, entrySeason) {
  if (!entry || !entry.year) return true;
  const entryY = parseInt(String(entry.year), 10);
  if (isNaN(entryY)) return true;
  if (cfg.mediaType === "movie") {
    const relD = normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(cand && cand.release_date), relY = relD ? parseInt(relD.slice(0, 4), 10) : NaN;
    if (isNaN(relY)) return true;
    const dOrig = safeTrimString(entry.originalTitle), cOrig = safeTrimString(cand && cand.original_title);
    const strongOrig = !!(dOrig && cOrig && normalizeStrict(dOrig) === normalizeStrict(cOrig) && normalizeStrict(dOrig) !== normalizeStrict(entry.title));
    return Math.abs(relY - entryY) <= (strongOrig ? 2 : 1);
  }
  const firstAir = normalizeValidISODate(det && det.firstAirDate) || normalizeValidISODate(cand && cand.first_air_date), firstY = firstAir ? parseInt(firstAir.slice(0, 4), 10) : NaN;
  const airedDate = normalizeValidISODate(det && det.airDate), airedY = (airedDate && airedDate <= today) ? parseInt(airedDate.slice(0, 4), 10) : NaN;
  const seasonsMeta = (det && Array.isArray(det.seasonsMeta)) ? det.seasonsMeta : [];
  if (!isNaN(firstY) && firstY > entryY + 1) return false;
  if (entrySeason && entrySeason >= 1) {
    const targetMeta = seasonsMeta.find((s) => s.seasonNumber === entrySeason);
    if (targetMeta && targetMeta.airDate) {
      const sy = parseInt(targetMeta.airDate.slice(0, 4), 10);
      return isNaN(sy) || Math.abs(sy - entryY) <= 1;
    }
    if (entrySeason > 1) return !!(det && det.season === entrySeason && ((det.episode && det.episode > 0) || det.activeSeasonAired === true) && !isNaN(airedY) && Math.abs(airedY - entryY) <= 1);
    if ((!det || !det.season || det.season === 1) && !isNaN(airedY) && Math.abs(airedY - entryY) <= 1) return true;
    return (!isNaN(firstY) && Math.abs(firstY - entryY) <= 1) || (isNaN(airedY) && isNaN(firstY));
  }
  if (seasonsMeta.length <= 1 && cfg.catKey !== "cnAnime" && !cfg.isVariety) return isNaN(firstY) || Math.abs(firstY - entryY) <= 1;
  const airedYears = [];
  if (!isNaN(firstY)) airedYears.push(firstY);
  if (!isNaN(airedY)) airedYears.push(airedY);
  for (const sm of seasonsMeta) if (sm && sm.airDate && sm.airDate <= today) {
    const sy = parseInt(sm.airDate.slice(0, 4), 10);
    if (!isNaN(sy)) airedYears.push(sy);
  }
  return !airedYears.length || airedYears.some((y) => Math.abs(y - entryY) <= 1);
}

function validateCnHotContent(cfg, entry, cand, det, today, windowDays, fromDouban) {
  if (!cand || !cand.id) return { ok: false, reason: "no_cand" };
  if (!(cand.poster_path || cand.backdrop_path || (det && (det.posterPath || det.backdropPath || det.cleanPoster || det.cleanBackdrop)))) return { ok: false, reason: "no_art" };
  if (!hasCnRegionOk(cand, det)) return { ok: false, reason: "non_cn_region" };
  if (!hasCnGenreOk(cfg, cand, det)) return { ok: false, reason: "genre_mismatch" };
  const entrySeasons = (cfg.mediaType === "tv" && entry) ? extractFieldSeasonNums(getDoubanEntryFields(entry)) : [];
  const seasonsToCheck = entrySeasons.length > 0 ? entrySeasons : [0];
  let lastReason = "year_season_mismatch";
  for (const sCandidate of seasonsToCheck) {
    const winRes = validateCnWindowAndAirStatus(cfg, entry, cand, det, today, windowDays, sCandidate);
    if (!winRes.ok) {
      lastReason = winRes.reason;
      continue;
    }
    if (fromDouban && !hasCnYearAndSeasonOk(cfg, entry, cand, det, today, sCandidate)) {
      lastReason = "year_season_mismatch";
      continue;
    }
    return { ok: true, effDate: winRes.effDate, reason: "ok" };
  }
  return { ok: false, reason: lastReason };
}

function passesCnHotVotes(cand, minVotes, strictMinVotes, fromDouban) {
  if (minVotes <= 0 || (fromDouban && !strictMinVotes)) return true;
  return ((cand && typeof cand.vote_count === "number" && isFinite(cand.vote_count)) ? cand.vote_count : 0) >= minVotes;
}

function buildCnChartCandidate(cfg, cand, entry, det, today, fromDouban, windowTier) {
  const isTv = cfg.mediaType === "tv";
  const title = isTv ? (cand.name || cand.original_name || (entry && entry.title) || "") : (cand.title || cand.original_title || (entry && entry.title) || "");
  const orig = isTv ? (cand.original_name || "") : (cand.original_title || "");
  const rawDate = normalizeValidISODate(isTv ? cand.first_air_date : cand.release_date), firstYear = rawDate.slice(0, 4);
  const latestYear = (isTv && det && det.airDate) ? det.airDate.slice(0, 4) : (isTv ? today.slice(0, 4) : firstYear);
  const seasonNum = (isTv && det && det.season) ? det.season : null;
  const poolHit = lookupDoubanPool(title, orig, firstYear, latestYear, cfg.mediaType, seasonNum);
  let dbInfo = poolHit ? { ...poolHit } : null, applyLowCountVeto = false;

  if (fromDouban && entry) {
    const knownBelowMin = (entry.ratingCount !== null && entry.ratingCount !== undefined && entry.ratingCount < 20);
    const entrySeasons = isTv ? extractFieldSeasonNums(getDoubanEntryFields(entry)) : [];
    const isAmbiguousSeason = !!(isTv && entrySeasons.length > 1), entrySeason = (isTv && entrySeasons.length === 1) ? entrySeasons[0] : 0;
    const isExactSeason = !isTv || (!isAmbiguousSeason && (seasonNum ? (entrySeason > 0 ? entrySeason === seasonNum : seasonNum === 1) : entrySeason === 0));
    const isSeasonConflict = !!(isTv && (isAmbiguousSeason || (entrySeason > 0 && !isExactSeason)));
    applyLowCountVeto = !!(knownBelowMin && !isSeasonConflict);
    if (dbInfo && ((isSeasonConflict && !dbInfo.scoreExactSeason) || applyLowCountVeto)) {
      dbInfo.score = null;
      dbInfo.scoreExactSeason = false;
    }
    const chartScore = (!applyLowCountVeto && !isSeasonConflict && safeRatingNum(entry.score) && (!isTv || isExactSeason || entrySeason === 0)) ? Number(entry.score.toFixed(1)) : null;

    if (!dbInfo) {
      dbInfo = {
        score: chartScore, airedEp: (!isSeasonConflict && isExactSeason) ? (entry.airedEp || null) : null,
        totalEp: (!isSeasonConflict && isExactSeason) ? (entry.totalEp || null) : null,
        isFinished: (!isSeasonConflict && isExactSeason) ? !!entry.isFinished : false,
        year: entry.year || "", inHotPool: true, exactSeasonMatch: !isSeasonConflict && isExactSeason, scoreExactSeason: !!(!isSeasonConflict && isExactSeason && chartScore)
      };
    } else {
      if (!isSeasonConflict) {
        if (!applyLowCountVeto && !dbInfo.score && chartScore && (!isTv || isExactSeason || !dbInfo.scoreExactSeason)) {
          dbInfo.score = chartScore;
          if (isExactSeason) dbInfo.scoreExactSeason = true;
        }
        if (isExactSeason) {
          dbInfo.airedEp = Math.max(dbInfo.airedEp || 0, entry.airedEp || 0) || null;
          dbInfo.totalEp = Math.max(dbInfo.totalEp || 0, entry.totalEp || 0) || null;
          dbInfo.isFinished = !!(dbInfo.isFinished || entry.isFinished);
          dbInfo.exactSeasonMatch = true;
        }
      }
      dbInfo.inHotPool = true;
    }
  }
  return {
    raw: cand,
    mediaType: cfg.mediaType,
    title,
    orig,
    rawDate,
    firstYear,
    latestYear,
    dbInfo,
    _windowTier: typeof windowTier === "number" ? windowTier : 0,
    _knownDoubanBelowMinCount: applyLowCountVeto,
    _chartRank: entry ? entry.rank : 9999
  };
}

async function searchTmdbTracked(endpoint, query, priority, childFlights) {
  const qKey = `tsearch:${endpoint}:${query}`;
  registerFlightCaller(qKey, priority, TMDB_GATE, childFlights);
  return dedupeFlight(qKey, () => tmdbGetSafe(
    endpoint,
    { query, language: "zh-CN", include_adult: false, page: 1 },
    6000,
    readFlightPriority(qKey, 95),
    qKey
  ));
}

async function resolveDoubanEntryTracked(cfg, entry, opts) {
  const entryTitle = safeTrimString(entry && entry.title);
  if (!entryTitle) return { match: null, det: null, searchFailed: false, detailFailed: false };
  const targetType = cfg.mediaType, cleanTitle = cleanPlatformTitle(entryTitle, targetType);
  if (!cleanTitle) return { match: null, det: null, searchFailed: false, detailFailed: false };

  const today = opts.today, windowDays = opts.windowDays || 95;
  const minVotes = (typeof opts.minVotes === "number" && isFinite(opts.minVotes)) ? opts.minVotes : cfg.defaultMinVotes;
  const strictMinVotes = (opts.strictMinVotes !== undefined) ? !!opts.strictMinVotes : (minVotes > cfg.defaultMinVotes);
  const entryFields = getDoubanEntryFields(entry), rawSeasonNums = extractFieldSeasonNums(entryFields), partNums = extractTitlePartNums(entryFields.join(" "));
  const extraSig = extractExtraMarkerSig(entryFields), spinoffSig = extractSpinoffWordSig(entryFields);
  const matchCacheKey = `v1:${cfg.catKey}:${targetType}:v${minVotes}:${normalizeStrict(cleanTitle)}:${normalizeStrict(entry.originalTitle || "")}:${safeTrimString(entry.year)}:s${rawSeasonNums.length ? rawSeasonNums.join("_") : "0"}${partNums.length ? `:pt_${partNums.join("_")}` : ""}${extraSig ? `:ex_${extraSig}` : ""}${spinoffSig ? `:sp_${spinoffSig}` : ""}`;
  const fetchDet = (candId) => targetType === "tv" ? fetchTvDetailInfo(candId, { priority: opts.detailPrio, childFlights: opts.childFlights }) : fetchMovieDetailInfo(candId, { priority: opts.detailPrio, childFlights: opts.childFlights });

  const cached = cacheGet(DOUBAN_TMDB_MATCH_CACHE, matchCacheKey);
  if (cached.hit && cached.value && cached.value.raw && passesCnHotVotes(cached.value.raw, minVotes, strictMinVotes, true)) {
    const det = await fetchDet(cached.value.raw.id);
    if (!det) return { match: null, det: null, searchFailed: false, detailFailed: true };
    return validateCnHotContent(cfg, entry, cached.value.raw, det, today, windowDays, true).ok
      ? { match: cached.value, det, searchFailed: false, detailFailed: !!det._partial }
      : { match: null, det: null, searchFailed: false, detailFailed: !!det._partial };
  }

  const pickTop = (list, minScore) => {
    const seenIds = new Set(), scored = [];
    for (const cand of (list || [])) {
      if (!cand || !cand.id || seenIds.has(cand.id)) continue;
      seenIds.add(cand.id);
      if (!passesCnHotVotes(cand, minVotes, strictMinVotes, true)) continue;
      const s = scoreDoubanTmdbCandidate(cfg, entry, cleanTitle, cand, { requireMinScore: minScore });
      if (s > 0) scored.push({ cand, score: s });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, 2).map((x) => x.cand);
  };

  let detailFailed = false;
  const tryCandidates = async (cands) => {
    for (const cand of (cands || [])) {
      const det = await fetchDet(cand.id);
      if (!det) {
        detailFailed = true;
        continue;
      }
      if (det._partial) detailFailed = true;
      if (validateCnHotContent(cfg, entry, cand, det, today, windowDays, true).ok) {
        const matchObj = { mediaType: targetType, raw: cand };
        if (!detailFailed) cacheSet(DOUBAN_TMDB_MATCH_CACHE, matchCacheKey, matchObj, CACHE_TTL_MS);
        return { match: matchObj, det, searchFailed: false, detailFailed };
      }
    }
    return null;
  };

  if (Array.isArray(opts.localPool) && opts.localPool.length > 0) {
    const localHit = await tryCandidates(pickTop(opts.localPool, 200));
    if (localHit) return localHit;
  }
  const endpoint = targetType === "movie" ? "search/movie" : "search/tv";
  const resp = await searchTmdbTracked(endpoint, cleanTitle, opts.searchPrio, opts.childFlights);
  if (!resp || !Array.isArray(resp.results)) return { match: null, det: null, searchFailed: true, detailFailed };
  let topCands = pickTop(resp.results, 1);
  if (!topCands.length && targetType === "tv" && opts.allowSecondarySearch !== false) {
    const mainPrefix = resolveSecondaryMainPrefix(cleanTitle);
    if (mainPrefix) {
      const resp2 = await searchTmdbTracked(endpoint, mainPrefix, opts.searchPrio, opts.childFlights);
      if (!resp2 || !Array.isArray(resp2.results)) return { match: null, det: null, searchFailed: true, detailFailed };
      topCands = pickTop(resp2.results, 1);
    }
  }
  return (await tryCandidates(topCands)) || { match: null, det: null, searchFailed: false, detailFailed };
}

async function fetchCnHotFallback(cfg, opts) {
  const { page, today, minVotes, seenUids, priorUids } = opts;
  const needCount = Math.max(0, cfg.pageCap - opts.primaryCount);
  if (needCount <= 0) return { pairs: [], anyDiscoverOk: false, hadDiscoverFailure: false, hadDetailFailure: false };

  let hadDiscoverFailure = !!opts.hotDiscFailed, anyDiscoverOk = !!opts.hotDiscOk, hadDetailFailure = false;
  const validPairs = [], evaluatedWindowById = new Map(), deferredFor185 = [], detailConc = opts.isPromoted() ? 6 : 4;
  const fState = { tier: opts.isPromoted() ? 0 : 1, childFlights: opts.childFlights };

  const evaluateRawBatch = async (list, windowTier, windowDays) => {
    const remaining = Math.max(0, cfg.pageCap - (opts.primaryCount + validPairs.length));
    if (remaining <= 0) return;
    const batch = [], batchSeen = new Set();
    for (const it of (list || [])) {
      if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
      const uid = makeMediaUid(cfg.mediaType, it.id);
      if (seenUids.has(uid) || priorUids.has(uid) || batchSeen.has(it.id)) continue;
      if ((evaluatedWindowById.get(it.id) || 0) >= windowDays) continue;
      if (!passesCnHotVotes(it, minVotes, opts.strictMinVotes, false)) continue;
      batchSeen.add(it.id);
      batch.push({ it, windowTier, windowDays });
    }
    if (!batch.length) return;
    const sliceBatch = batch.slice(0, Math.min(batch.length, remaining + 8));
    const dets = await fetchDetailsForCandidates(sliceBatch, fState, {
      detailConc, getMediaType: () => cfg.mediaType, getTmdbId: (e) => e.it.id,
      getDetailPrio: (idx, conc) => opts.detailPrioBase() + Math.floor(idx / conc)
    });
    for (let i = 0; i < sliceBatch.length; i++) {
      const entry = sliceBatch[i], det = dets[i];
      if (!det || det._partial) hadDetailFailure = true;
      if (!det) continue;
      evaluatedWindowById.set(entry.it.id, Math.max(evaluatedWindowById.get(entry.it.id) || 0, entry.windowDays));
      const v = validateCnHotContent(cfg, null, entry.it, det, today, entry.windowDays, false);
      if (!v.ok || !passesCnHotVotes(entry.it, minVotes, opts.strictMinVotes, false)) {
        if (entry.windowDays < 185) deferredFor185.push({ it: entry.it, det });
        continue;
      }
      const uid = makeMediaUid(cfg.mediaType, entry.it.id);
      if (seenUids.has(uid) || priorUids.has(uid)) continue;
      seenUids.add(uid);
      validPairs.push({ c: buildCnChartCandidate(cfg, entry.it, null, det, today, false, entry.windowTier), det, effDate: v.effDate });
    }
  };

  await evaluateRawBatch(opts.hotDiscResults, 0, 95);
  if ((opts.primaryCount + validPairs.length) < cfg.minUsable || page > 1) {
    const latestRes = opts.latestDiscRes || await fetchDiscoverTracked(
      cfg.mediaType,
      buildCnDiscoverQuery(cfg, 95, "latest", page, minVotes, today),
      opts.discPrio,
      opts.discTag
    );
    if (latestRes && latestRes.ok) anyDiscoverOk = true;
    else hadDiscoverFailure = true;
    await evaluateRawBatch(latestRes && latestRes.results, 0, 95);
  }
  if ((opts.primaryCount + validPairs.length) < cfg.minUsable) {
    const widerRes = await fetchDiscoverTracked(cfg.mediaType, buildCnDiscoverQuery(cfg, 185, "hot", page, minVotes, today), opts.discPrio, opts.discTag);
    if (widerRes && widerRes.ok) anyDiscoverOk = true;
    else hadDiscoverFailure = true;
    await evaluateRawBatch(widerRes && widerRes.results, 1, 185);
    for (const d of deferredFor185) {
      if ((opts.primaryCount + validPairs.length) >= cfg.pageCap) break;
      const uid = makeMediaUid(cfg.mediaType, d.it.id);
      if (seenUids.has(uid) || priorUids.has(uid)) continue;
      const v = validateCnHotContent(cfg, null, d.it, d.det, today, 185, false);
      if (!v.ok || !passesCnHotVotes(d.it, minVotes, opts.strictMinVotes, false)) continue;
      seenUids.add(uid);
      validPairs.push({ c: buildCnChartCandidate(cfg, d.it, null, d.det, today, false, 1), det: d.det, effDate: v.effDate });
    }
  }
  if (!validPairs.length) return { pairs: [], anyDiscoverOk, hadDiscoverFailure, hadDetailFailure };

  const mappedForSort = validPairs.map((pair) => {
    const displayDate = pair.effDate || pair.c.rawDate;
    return {
      pair,
      _sortDate: displayDate || "",
      _finalScore: computeHotRecentScore(pair.c.raw, cfg.mediaType, pair.c.dbInfo, displayDate, today, { catKey: cfg.catKey, det: pair.det }),
      _ratingSort: 0,
      _windowTier: pair.c._windowTier
    };
  });
  sortMappedItems(mappedForSort, "hot_recent", today);
  return { pairs: mappedForSort.slice(0, needCount).map((m) => m.pair), anyDiscoverOk, hadDiscoverFailure, hadDetailFailure };
}

async function queryCnDoubanHot(catKey, rawParams) {
  const cfg = CN_DOUBAN_HOT_CONFIGS[catKey];
  if (!cfg) throw new Error(`Unknown CN category config: ${catKey}`);
  const p = (rawParams && typeof rawParams === "object") ? rawParams : {}, minVotes = parseSafeMinVotes(p.min_votes, cfg.defaultMinVotes);
  if (safeTrimString(p.sort_mode) === "latest" || safeTrimString(p.sort_mode) === "latest_update") {
    const discBase = {
      with_origin_country: "CN",
      "vote_count.gte": minVotes,
      ...(cfg.withGenresParam ? { with_genres: cfg.withGenresParam } : null),
      ...(cfg.withoutGenresParam ? { without_genres: cfg.withoutGenresParam } : null)
    };
    return await queryHotAndLatest(
      cfg.mediaType,
      discBase,
      {
        catKey: cfg.catKey,
        page: p.page,
        excludeCN: false,
        isVariety: cfg.isVariety,
        minReliableVotes: cfg.minReliableVotes,
        sortMode: "latest_update",
        detailLimit: cfg.pageCap,
        precisionLimit: cfg.pageCap >= 20 ? 12 : 10,
        priorityTier: p._priorityTier
      }
    );
  }

  const page = parseSafePage(p.page), catTier = resolveCategoryTier(cfg.catKey, { priorityTier: p._priorityTier });
  const strictMinVotes = minVotes > cfg.defaultMinVotes, today = todayISO(), yest = yesterdayISO();
  const seenKey = `cnhot:v1:${cfg.catKey}:${cfg.mediaType}:v${minVotes}:hot_recent`, flightKey = `${seenKey}:${today}:p${page}`;

  const cachedPage = await getValidCrossVmCachedPage(flightKey, seenKey, page, cfg.mediaType);
  if (cachedPage !== null) return cachedPage;

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
      const isPromoted = () => flightState.tier === 0;
      const getDiscPrio = () => flightState.tier;
      const getDoubanChartPrio = () => (flightState.tier === 0 ? 0 : 120 + flightState.tier * 10);
      const getSearchPrio = () => (flightState.tier === 0 ? 15 : 65 + flightState.tier * 10);
      const getDetailPrioBase = () => (flightState.tier === 0 ? 10 : 50 + flightState.tier * 10);
      const getPrecPrioBase = () => (flightState.tier === 0 ? 90 : 150 + flightState.tier * 10);

      let dbDegraded = false, dbUpstreamOk = false, dbRawEntries = [], hotDiscRes = null, latestDiscRes = null, seqBeforeFilter = 0, priorUids = new Set();
      if (page === 1) {
        const doubanDeadlineTs = Date.now() + DOUBAN_CN_DEADLINE_MS;
        const dbState = { priOk: false, priCount: 0, supFailed: false, rateLimited: false, entries: [] }, dedupKeys = new Set();
        const appendItems = (list) => {
          for (const item of (list || [])) {
            if (!item || !item.title) continue;
            const dk = item.subjectId ? `id:${item.subjectId}` : `t:${normalizeStrict(item.title)}:${item.year || ""}`;
            if (!dedupKeys.has(dk)) { dedupKeys.add(dk); dbState.entries.push(item); }
          }
        };
        const buildDbOutcome = (timedOut) => {
          const entries = dbState.entries.slice(), anyOk = (dbState.priOk && dbState.priCount > 0) || entries.length > 0;
          return {
            ok: anyOk,
            degraded: !anyOk || dbState.rateLimited || isDoubanGetBackoffActive() || (!dbState.priOk && entries.length < 12) || ((dbState.supFailed || timedOut) && entries.length < 12),
            entries
          };
        };
        const loadDoubanCn = async () => {
          if (isDoubanGetBackoffActive()) return buildDbOutcome(false);
          const priRes = await fetchDoubanChartBatch(cfg.primary, {
            priority: getDoubanChartPrio,
            childFlights: flightState.childFlights,
            deadlineTs: doubanDeadlineTs
          });
          if (priRes && priRes.rateLimited) dbState.rateLimited = true;
          if (priRes && priRes.ok) {
            dbState.priOk = true;
            dbState.priCount = Array.isArray(priRes.items) ? priRes.items.length : 0;
            appendItems(priRes.items);
          }
          if (cfg.supplement && dbState.entries.length < 15 && !isDoubanGetBackoffActive() && (!priRes || (!priRes.rateLimited && priRes.reason !== "deadline")) && (doubanDeadlineTs - Date.now()) > 400) {
            const supRes = await fetchDoubanChartBatch(cfg.supplement, {
              priority: () => getDoubanChartPrio() + 5,
              childFlights: flightState.childFlights,
              deadlineTs: doubanDeadlineTs
            });
            if (supRes && supRes.rateLimited) dbState.rateLimited = true;
            if (supRes && supRes.ok) appendItems(supRes.items); else dbState.supFailed = true;
          }
          return buildDbOutcome(false);
        };
        const [dbOutcome, discOutcome] = await Promise.all([
          raceWithDeadline(loadDoubanCn(), doubanDeadlineTs, { __deadline: true }).then((r) => (r && !r.__deadline ? r : buildDbOutcome(true))),
          fetchDiscoverTracked(cfg.mediaType, buildCnDiscoverQuery(cfg, 95, "hot", 1, minVotes, today), getDiscPrio, flightState.discTag)
        ]);
        dbUpstreamOk = !!(dbOutcome && dbOutcome.ok);
        dbDegraded = !!(dbOutcome && dbOutcome.degraded);
        dbRawEntries = (dbOutcome && dbOutcome.entries) || [];
        hotDiscRes = discOutcome;
      } else {
        const waitTask = waitForEarlierPages(seenKey, page).then(async () => {
          seqBeforeFilter = getMaxLowerPageSeq(seenKey, page);
          priorUids = mergePriorSeenUids(getPriorSeenIds(seenKey, page), await loadPersistedPriorSeenIds(seenKey, page), cfg.mediaType);
        });
        [hotDiscRes, latestDiscRes] = await Promise.all([
          fetchDiscoverTracked(cfg.mediaType, buildCnDiscoverQuery(cfg, 95, "hot", page, minVotes, today), getDiscPrio, flightState.discTag),
          fetchDiscoverTracked(cfg.mediaType, buildCnDiscoverQuery(cfg, 95, "latest", page, minVotes, today), getDiscPrio, flightState.discTag),
          waitTask
        ]);
      }

      const localPool = (hotDiscRes && hotDiscRes.ok && Array.isArray(hotDiscRes.results)) ? hotDiscRes.results : [];
      const seenUids = new Set(), primaryPairs = [];
      let hadSearchFailure = false, hadDetailFailure = false;

      if (page === 1 && dbRawEntries.length > 0) {
        const maxDbCand = Math.min(24, dbRawEntries.length);
        const processDbSlice = async (slice, offset) => {
          const searchConc = isPromoted() ? 4 : 2;
          const resolved = await mapWithConcurrency(slice, searchConc, (entry, i) => resolveDoubanEntryTracked(cfg, entry, {
            localPool, today, windowDays: 95, minVotes, strictMinVotes, allowSecondarySearch: true,
            searchPrio: () => getSearchPrio() + Math.floor((offset + i) / searchConc),
            detailPrio: () => getDetailPrioBase() + Math.floor((offset + i) / (isPromoted() ? 6 : 4)),
            childFlights: flightState.childFlights
          }));
          for (let i = 0; i < slice.length; i++) {
            const res = resolved[i];
            if (!res) continue;
            if (res.searchFailed) hadSearchFailure = true;
            if (res.detailFailed) hadDetailFailure = true;
            if (!res.match || !res.match.raw || !res.det) continue;
            const cand = res.match.raw;
            if (!passesCnHotVotes(cand, minVotes, strictMinVotes, true)) continue;
            const uid = makeMediaUid(cfg.mediaType, cand.id);
            if (!uid || seenUids.has(uid) || priorUids.has(uid)) continue;
            seenUids.add(uid);
            primaryPairs.push({ c: buildCnChartCandidate(cfg, cand, slice[i], res.det, today, true, 0), det: res.det });
          }
        };
        const initEnd = Math.min(12, maxDbCand);
        if (initEnd > 0) await processDbSlice(dbRawEntries.slice(0, initEnd), 0);
        for (let cursor = initEnd; primaryPairs.length < cfg.pageCap && cursor < maxDbCand; cursor += 4) {
          await processDbSlice(dbRawEntries.slice(cursor, Math.min(cursor + 4, maxDbCand)), cursor);
        }
      }

      const fbOutcome = await fetchCnHotFallback(cfg, {
        page, today, minVotes, strictMinVotes, primaryCount: primaryPairs.length, seenUids, priorUids,
        hotDiscResults: localPool, hotDiscOk: !!(hotDiscRes && hotDiscRes.ok), hotDiscFailed: !(hotDiscRes && hotDiscRes.ok),
        latestDiscRes, discPrio: getDiscPrio, discTag: flightState.discTag, detailPrioBase: getDetailPrioBase, isPromoted, childFlights: flightState.childFlights
      });
      if (fbOutcome.hadDetailFailure) hadDetailFailure = true;

      const combinedPairs = primaryPairs.concat(fbOutcome.pairs).slice(0, cfg.pageCap);
      const anyDiscoverOk = !!(hotDiscRes && hotDiscRes.ok) || !!fbOutcome.anyDiscoverOk;
      const hadDiscoverFailure = !(hotDiscRes && hotDiscRes.ok) || !!fbOutcome.hadDiscoverFailure;

      let hasPendingUpgrade = false, minPersistTtl = Infinity;
      if (page === 1 && isDoubanGetBackoffActive()) dbDegraded = true;
      if (!(isDoubanGetBackoffActive() || (page === 1 && dbDegraded)) && combinedPairs.length > 0) {
        const precRes = await hydrateDoubanPrecision(combinedPairs.map((pair) => pair.c), combinedPairs.map((pair) => pair.det), flightState, {
          precisionLimit: 4, scanAllForQuota: true, recheckPool: false, precConc: isPromoted() ? 4 : 2, skipOnGetBackoff: true,
          getPrecPrio: (orderIdx, conc) => getPrecPrioBase() + Math.floor(orderIdx / conc),
          shouldFetch: (c, det) => !c._knownDoubanBelowMinCount && (!c.dbInfo || !c.dbInfo.score || (cfg.mediaType === "tv" && det && det.season && c.dbInfo && !c.dbInfo.scoreExactSeason)),
          needEpFn: (c, det) => (cfg.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal || cfg.isVariety || cfg.catKey === "cnDrama" || cfg.catKey === "cnAnime")
        });
        if (isDoubanGetBackoffActive()) dbDegraded = true;
        hasPendingUpgrade = precRes.hasPendingUpgrade; minPersistTtl = precRes.minPersistTtl;
      }

      let finalItems = combinedPairs.map((pair) => buildVideoItem(pair.c, cfg.mediaType, pair.det, pair.c.dbInfo || null, {
        isVariety: cfg.isVariety, isMixed: false, catKey: cfg.catKey, _windowTier: pair.c._windowTier || 0, minReliableVotes: cfg.minReliableVotes, today, yest
      }).item);

      let lowerPageAdvanced = false;
      if (page > 1) {
        const freshPersPrior = await loadPersistedPriorSeenIds(seenKey, page);
        const crossVmAdvanced = Array.from(mergePriorSeenUids(null, freshPersPrior, cfg.mediaType)).some((uid) => !priorUids.has(uid));
        if (getMaxLowerPageSeq(seenKey, page) > seqBeforeFilter || crossVmAdvanced) {
          lowerPageAdvanced = true;
          const latestPriorUids = mergePriorSeenUids(getPriorSeenIds(seenKey, page), freshPersPrior, cfg.mediaType);
          finalItems = finalItems.filter((it) => !latestPriorUids.has(makeMediaUid(it.mediaType, it.id)));
        }
      }
      finalItems = finalItems.slice(0, cfg.pageCap);

      finalItems = await commitCategoryPageCache({
        seenKey, page, flightKey, items: finalItems,
        getSeenId: (it) => makeMediaUid(it.mediaType, it.id),
        hadDetailFailure: hadSearchFailure || hadDetailFailure || (hadDiscoverFailure && primaryPairs.length < cfg.pageCap),
        lowerPageAdvanced, hasPendingUpgrade, minPersistTtl,
        baseCatTtlOverride: (page === 1 && (dbDegraded || isDoubanGetBackoffActive())) ? DEGRADED_CATEGORY_TTL_MS : (hasPendingUpgrade ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS),
        persistOpts: { persistCrossVm: true, abortOnOverlap: true, defaultMediaType: cfg.mediaType, toUid: (it) => makeMediaUid(it.mediaType, it.id) }
      });

      if (!finalItems.length && !((page === 1 && dbUpstreamOk && !hadSearchFailure && !hadDetailFailure) || anyDiscoverOk)) {
        throw new Error(formatUpstreamFailMessage("豆瓣热榜与 TMDB 列表请求均失败"));
      }
      return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}
