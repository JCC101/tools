// ==============================================================================
// 跨 VM 分页账本 + 公共详情/豆瓣精查/提交管线 + 常规双轨/混合/经典/定档四大流水线
// ==============================================================================
let PAGE_WRITE_SEQ = 0;
const PERSIST_PAGE_MAX = 20;

function getPriorSeenIds(baseKey, page) {
  const out = new Set();
  if (page <= 1) return out;
  const rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (!rec || !(rec.pages instanceof Map)) {
    CATEGORY_PAGE_SEEN.delete(baseKey);
    return out;
  }
  const now = Date.now();
  for (const [pNum, entry] of Array.from(rec.pages.entries())) {
    if (!entry || (now - entry.ts) >= CATEGORY_TTL_MS) {
      rec.pages.delete(pNum);
      continue;
    }
    if (pNum < page && Array.isArray(entry.ids)) for (const id of entry.ids) out.add(id);
  }
  if (!rec.pages.size) CATEGORY_PAGE_SEEN.delete(baseKey);
  return out;
}

function fnv1aHex(str) {
  let h = 0x811c9dc5;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

function extendPageChainSig(prevSig, pageNum, ids) {
  return fnv1aHex(`${prevSig || ""}|${pageNum}:${Array.isArray(ids) ? ids.join(",") : ""}`);
}

function persistedPageKey(baseKey, page) { return `${PERSIST_PAGE_SEEN_PREFIX}${baseKey}:p${page}`; }

function parsePersistedSinglePage(rawVal, nowTs) {
  if (!rawVal || typeof rawVal !== "string") return null;
  let obj = null;
  try { obj = JSON.parse(rawVal); } catch (e) { return null; }
  if (!obj || typeof obj !== "object" || !Array.isArray(obj.ids)) return null;
  if (typeof obj.ts !== "number" || !isFinite(obj.ts) || ((nowTs || Date.now()) - obj.ts) >= CATEGORY_TTL_MS || typeof obj.priorSig !== "string") return null;
  return { ts: obj.ts, ids: obj.ids.map((id) => String(id)).filter(Boolean), priorSig: obj.priorSig };
}

async function loadPersistedPriorState(baseKey, page, nowTs) {
  const ids = new Set();
  if (page <= 1 || !baseKey || typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.get !== "function") return { ids, sig: "" };
  const now = nowTs || Date.now(), maxPrior = Math.min(page - 1, PERSIST_PAGE_MAX), reads = [];
  for (let p = 1; p <= maxPrior; p++) reads.push(storageGetWithTimeout(persistedPageKey(baseKey, p), PERSIST_READ_TIMEOUT_MS).promise);
  const results = await Promise.all(reads);
  let sig = "";
  for (let p = 1; p <= maxPrior; p++) {
    const res = results[p - 1], entry = (res && res.ok && res.value) ? parsePersistedSinglePage(res.value, now) : null;
    if (!entry || entry.priorSig !== (p === 1 ? "" : sig)) continue;
    for (const id of entry.ids) ids.add(id);
    sig = extendPageChainSig(sig, p, entry.ids);
  }
  return { ids, sig };
}

async function loadPersistedPriorSeenIds(baseKey, page) {
  return (await loadPersistedPriorState(baseKey, page, Date.now())).ids;
}

function savePersistedPageSeenIds(baseKey, page, ids, ts, opts) {
  const emptyRes = { written: false, overlap: false, priorIds: [] };
  if (!baseKey || page < 1 || page > PERSIST_PAGE_MAX || typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.set !== "function") {
    return Promise.resolve(emptyRes);
  }
  const storageKey = persistedPageKey(baseKey, page);
  const abortIfPriorOverlap = !!(opts && opts.abortIfPriorOverlap);
  const defaultMediaType = (opts && opts.defaultMediaType) ? opts.defaultMediaType : "";
  const nextIds = Array.isArray(ids) ? ids.map((id) => String(id)).filter(Boolean) : [];
  const prev = PERSIST_PAGE_SEEN_SAVE_CHAINS.get(storageKey) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    const now = ts || Date.now();
    if (page === 1) {
      await storageSetWithTimeout(storageKey, JSON.stringify({ v: 2, ts: now, ids: nextIds, priorSig: "" }), PERSIST_SET_TIMEOUT_MS);
      return { written: true, overlap: false, priorIds: [] };
    }
    const hasOverlap = (rawSet) => {
      if (!abortIfPriorOverlap || !rawSet || !rawSet.size || !nextIds.length) return false;
      const priorSet = defaultMediaType ? mergePriorSeenUids(null, rawSet, defaultMediaType) : rawSet;
      return nextIds.some((id) => priorSet.has(id));
    };
    let prior = await loadPersistedPriorState(baseKey, page, now);
    if (hasOverlap(prior.ids)) return { written: false, overlap: true, priorIds: Array.from(prior.ids) };
    for (let attempt = 0; attempt < 2; attempt++) {
      await storageSetWithTimeout(storageKey, JSON.stringify({ v: 2, ts: now, ids: nextIds, priorSig: prior.sig }), PERSIST_SET_TIMEOUT_MS);
      if (!abortIfPriorOverlap) return { written: true, overlap: false, priorIds: [] };
      const after = await loadPersistedPriorState(baseKey, page, Date.now());
      if (hasOverlap(after.ids)) return { written: false, overlap: true, priorIds: Array.from(after.ids) };
      if (after.sig === prior.sig) return { written: true, overlap: false, priorIds: [] };
      prior = after;
    }
    return { written: false, overlap: true, priorIds: Array.from(prior.ids) };
  });
  PERSIST_PAGE_SEEN_SAVE_CHAINS.set(storageKey, next);
  next.finally(() => { if (PERSIST_PAGE_SEEN_SAVE_CHAINS.get(storageKey) === next) PERSIST_PAGE_SEEN_SAVE_CHAINS.delete(storageKey); });
  return next;
}

function getMaxLowerPageSeq(baseKey, page) {
  if (page <= 1) return 0;
  const rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (!rec || !(rec.pages instanceof Map)) return 0;
  let maxSeq = 0;
  for (const [pNum, entry] of rec.pages.entries()) if (pNum < page && entry && typeof entry.seq === "number" && entry.seq > maxSeq) maxSeq = entry.seq;
  return maxSeq;
}

function extractPageNumFromKey(key, baseKey) {
  const prefix = `${baseKey}:`;
  if (!key.startsWith(prefix)) return null;
  const m = key.slice(prefix.length).match(/^(?:\d{4}-\d{2}-\d{2}:)?p(\d+)$/);
  return m ? parseInt(m[1], 10) : null;
}

function invalidateLaterPages(baseKey, page) {
  for (const key of Array.from(CATEGORY_CACHE.keys())) {
    const pNum = extractPageNumFromKey(key, baseKey);
    if (pNum !== null && pNum > page) CATEGORY_CACHE.delete(key);
  }
  const rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (rec && rec.pages instanceof Map) {
    for (const pNum of Array.from(rec.pages.keys())) if (pNum > page) rec.pages.delete(pNum);
  }
}

function recordPageSeenIds(baseKey, page, ids, ts) {
  const now = ts || Date.now();
  let rec = CATEGORY_PAGE_SEEN.get(baseKey);
  if (!rec || !(rec.pages instanceof Map)) rec = { pages: new Map() };
  if (rec.pages.has(page)) rec.pages.delete(page);
  mapSetBounded(rec.pages, page, { ts: now, seq: ++PAGE_WRITE_SEQ, ids: Array.isArray(ids) ? ids : [] }, 20);
  mapSetBounded(CATEGORY_PAGE_SEEN, baseKey, rec, 120);
  invalidateLaterPages(baseKey, page);
}

async function waitForEarlierPages(baseKey, page) {
  if (page <= 1) return;
  while (true) {
    const pending = [];
    for (const [key, prom] of IN_FLIGHT.entries()) {
      const pNum = extractPageNumFromKey(key, baseKey);
      if (pNum !== null && pNum >= 1 && pNum < page) pending.push(prom);
    }
    if (!pending.length) break;
    await Promise.all(pending.map((p) => p.catch(() => {})));
  }
}

async function getValidCrossVmCachedPage(flightKey, seenKey, page, defaultMediaType) {
  const catCached = CATEGORY_CACHE.get(flightKey);
  if (!catCached || (Date.now() - catCached.ts) >= (catCached.ttl || CATEGORY_TTL_MS)) return null;
  if (page === 1) return catCached.value;
  const memPrior = mergePriorSeenUids(getPriorSeenIds(seenKey, page), null, defaultMediaType);
  if (!Array.isArray(catCached.value) || !catCached.value.some((it) => memPrior.has(makeMediaUid(it.mediaType, it.id)))) {
    const cachedUids = Array.isArray(catCached.value) ? catCached.value.map((it) => makeMediaUid(it.mediaType, it.id)).filter(Boolean) : [];
    if (!cachedUids.length) return catCached.value;
    const restoreRes = await savePersistedPageSeenIds(
      seenKey,
      page,
      cachedUids,
      Date.now(),
      { abortIfPriorOverlap: true, defaultMediaType }
    );
    if (!restoreRes || !restoreRes.overlap) return catCached.value;
  }
  CATEGORY_CACHE.delete(flightKey);
  return null;
}

// ==============================================================================
// 三大公共管线原语：批量拉取详情 / 豆瓣精查与池复用 / 分类缓存提交
// ==============================================================================
function fetchDetailsForCandidates(candidates, flightState, opts) {
  const o = opts || {};
  const detailConc = o.detailConc || (flightState.tier === 0 ? 8 : 4);
  const skipSeasonScan = !!o.skipSeasonScan;
  return mapWithConcurrency(candidates, detailConc, (c, idx) => {
    const getDetPrio = (typeof o.getDetailPrio === "function")
      ? () => o.getDetailPrio(idx, detailConc)
      : (() => 10 + flightState.tier * 10 + Math.floor(idx / detailConc));
    const mt = (typeof o.getMediaType === "function") ? o.getMediaType(c) : (c.mediaType || o.mediaType);
    const tid = (typeof o.getTmdbId === "function") ? o.getTmdbId(c) : c.raw.id;
    return mt === "tv"
      ? fetchTvDetailInfo(tid, { priority: getDetPrio, skipSeasonScan, today: o.today, childFlights: flightState.childFlights })
      : fetchMovieDetailInfo(tid, { priority: getDetPrio, childFlights: flightState.childFlights, requireReleaseDates: !!o.requireReleaseDates });
  });
}

async function hydrateDoubanPrecision(candidates, details, flightState, opts) {
  const o = opts || {};
  const skipDouban = !!o.skipDouban;
  const precisionLimit = skipDouban ? 0 : (typeof o.precisionLimit === "number" ? o.precisionLimit : 16);
  const missIndices = [], missSeen = new Set(), needsFlags = new Array(candidates.length).fill(false);

  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i], det = details[i], mt = c.mediaType || o.mediaType;
    if (o.hotWindow && mt === "tv") {
      c._windowTier = computeWindowTier("tv", c._fromPrimary, c.rawDate, det, o.hotWindow, o.today);
    }
    if (!skipDouban && o.recheckPool !== false && mt === "tv" && det) {
      if (det.airDate) c.latestYear = det.airDate.slice(0, 4) || c.latestYear;
      c.dbInfo = lookupDoubanPool(c.title, c.orig, c.firstYear, c.latestYear, "tv", det.season || null);
    }
    if (!skipDouban && precisionLimit > 0) {
      const needS = (mt === "tv" && det && det.season && c.dbInfo && !c.dbInfo.scoreExactSeason);
      needsFlags[i] = (typeof o.shouldFetch === "function")
        ? !!o.shouldFetch(c, det, i)
        : (!c.dbInfo || !c.dbInfo.score || needS);
      if (c._freshProtected && needsFlags[i] && missIndices.length < precisionLimit) {
        missIndices.push(i);
        missSeen.add(i);
      }
    }
  }
  if (!skipDouban && precisionLimit > 0) {
    const scanCap = o.scanAllForQuota ? candidates.length : Math.min(precisionLimit, candidates.length);
    for (let i = 0; i < scanCap && missIndices.length < precisionLimit; i++) {
      if (!missSeen.has(i) && needsFlags[i]) {
        missIndices.push(i);
        missSeen.add(i);
      }
    }
  }
  if (!missIndices.length) return { hasPendingUpgrade: false, minPersistTtl: Infinity };

  const precConc = o.precConc || (flightState.tier === 0 ? 5 : 3);
  const basePrio = (typeof o.basePrio === "number") ? o.basePrio : 100;
  const precisionDouban = await mapWithConcurrency(missIndices, precConc, (idx, orderIdx) => {
    if (o.skipOnGetBackoff && isDoubanGetBackoffActive()) return null;
    const c = candidates[idx], det = details[idx], mt = c.mediaType || o.mediaType;
    const needEp = (typeof o.needEpFn === "function")
      ? o.needEpFn(c, det, idx)
      : ((mt === "tv") && (!det || !det.episode || !det.seasonTotal || !!o.isVariety || o.catKey === "cnDrama" || o.catKey === "cnAnime"));
    const getPrio = (typeof o.getPrecPrio === "function")
      ? () => o.getPrecPrio(orderIdx, precConc)
      : (() => basePrio + flightState.tier * 10 + Math.floor(orderIdx / precConc));
    return fetchDoubanPrecision({
      title: c.title, origTitle: c.orig,
      tmdbId: c.raw.id, imdbId: det && det.imdbId ? det.imdbId : "",
      firstYear: c.firstYear, latestYear: c.latestYear, mediaType: mt,
      seasonNum: (mt === "tv" && det) ? det.season : null,
      needEp, skipOnGetBackoff: !!o.skipOnGetBackoff,
      priority: getPrio,
      childFlights: flightState.childFlights
    });
  });
  return mergePrecisionDoubanResults(candidates, missIndices, precisionDouban);
}

async function commitCategoryPageCache(opts) {
  const {
    seenKey,
    page,
    flightKey,
    items,
    getSeenId,
    hadDetailFailure,
    lowerPageAdvanced,
    hasPendingUpgrade,
    warmRes,
    minPersistTtl,
    baseCatTtlOverride,
    maxCacheSize = 120,
    persistOpts
  } = opts;
  const cacheNow = Date.now();
  let pageItems = items;
  let pageAdvanced = !!lowerPageAdvanced;
  if (pageItems.length > 0) {
    const extractIds = () => pageItems.map(getSeenId || ((it) => it.id)).filter(Boolean);
    if (persistOpts && persistOpts.persistCrossVm) {
      let displayedIds = [];
      for (let pass = 0; pass < 2 && pageItems.length > 0; pass++) {
        displayedIds = extractIds();
        const saveRes = await savePersistedPageSeenIds(seenKey, page, displayedIds, cacheNow, {
          abortIfPriorOverlap: (persistOpts.abortOnOverlap !== false) && page > 1,
          defaultMediaType: persistOpts.defaultMediaType || ""
        });
        if (!(page > 1 && saveRes && saveRes.overlap)) break;
        pageAdvanced = true;
        const overlapPrior = mergePriorSeenUids(getPriorSeenIds(seenKey, page), saveRes.priorIds, persistOpts.defaultMediaType);
        pageItems = pageItems.filter((it) => !overlapPrior.has(persistOpts.toUid(it)));
        displayedIds = extractIds();
      }
      if (pageItems.length > 0) {
        if (!hadDetailFailure && !pageAdvanced) {
          const baseCatTtl = baseCatTtlOverride || ((hasPendingUpgrade || (warmRes && warmRes.timedOut)) ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS);
          const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl !== undefined ? minPersistTtl : Infinity));
          mapSetBounded(CATEGORY_CACHE, flightKey, { ts: cacheNow, ttl: catTtl, value: pageItems }, maxCacheSize);
        }
        recordPageSeenIds(seenKey, page, displayedIds.length ? displayedIds : extractIds(), cacheNow);
      }
    } else {
      recordPageSeenIds(seenKey, page, extractIds(), cacheNow);
      if (!hadDetailFailure && !pageAdvanced) {
        const baseCatTtl = baseCatTtlOverride || ((hasPendingUpgrade || (warmRes && warmRes.timedOut)) ? NEG_CACHE_TTL_MS : CATEGORY_TTL_MS);
        const catTtl = Math.max(50, Math.min(baseCatTtl, minPersistTtl !== undefined ? minPersistTtl : Infinity));
        mapSetBounded(CATEGORY_CACHE, flightKey, { ts: cacheNow, ttl: catTtl, value: pageItems }, maxCacheSize);
        if (warmRes && warmRes.timedOut && warmRes.allDone && typeof warmRes.allDone.then === "function") {
          warmRes.allDone.then(() => { const cur = CATEGORY_CACHE.get(flightKey); if (cur && cur.ts === cacheNow) CATEGORY_CACHE.delete(flightKey); }).catch(() => {});
        }
      }
    }
  }
  await flushPersistedScores();
  return pageItems;
}

function buildDiscoverCandidate(it, mt, primaryIds, hotTrackIds, recentAirTrackIds, windowStart, today, todayYear, catKey, skipDouban, rawIdKey) {
  const title = mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "");
  const orig = mt === "tv" ? (it.original_name || "") : (it.original_title || "");
  const rawDate = normalizeValidISODate(mt === "tv" ? it.first_air_date : it.release_date);
  const firstYear = rawDate.slice(0, 4), latestYear = mt === "tv" ? todayYear : firstYear;
  const poolHit = skipDouban ? null : lookupDoubanPool(title, orig, firstYear, latestYear, mt, null);
  const preScore = computeHotRecentScore(it, mt, poolHit, rawDate, today, { catKey, det: null });
  const safeRawRating = (typeof it.vote_count === "number" && it.vote_count >= 15) ? safeRatingNum(it.vote_average) : 0;
  const fromPrimary = primaryIds.has(rawIdKey);
  return {
    raw: it, mediaType: mt, title, orig, rawDate, firstYear, latestYear, dbInfo: poolHit,
    preScore, preRating: (poolHit && safeRatingNum(poolHit.score)) ? poolHit.score : safeRawRating,
    _fromPrimary: fromPrimary, _fromHotTrack: hotTrackIds.has(rawIdKey),
    _fromRecentAirTrack: recentAirTrackIds ? recentAirTrackIds.has(rawIdKey) : false,
    _windowTier: computeWindowTier(mt, fromPrimary, rawDate, null, windowStart, today),
    _freshProtected: false
  };
}

function sortDiscoverCandidates(candidates, sortMode) {
  if (sortMode === "latest_update") candidates.sort((a, b) => b.rawDate.localeCompare(a.rawDate) || (b.preScore - a.preScore));
  else if (sortMode === "top_rated") candidates.sort((a, b) => (b.preRating - a.preRating) || (b.preScore - a.preScore));
  else candidates.sort((a, b) => (a._windowTier - b._windowTier) || (b.preScore - a.preScore));
}

function applyMinRatingFilter(mapped, minFinalRating, minFallbackRating) {
  if (minFinalRating <= 0) return mapped;
  const highRated = mapped.filter((e) => e._ratingSort >= minFinalRating);
  if (highRated.length > 0) return highRated;
  return minFallbackRating > 0 ? mapped.filter((e) => e._ratingSort >= minFallbackRating) : [];
}

// ==============================================================================
// 1. 常规单媒体双轨流水线（国内电影/电视剧/动漫/综艺 + 海外电影/剧集/日韩/港台等）
// ==============================================================================
async function queryHotAndLatest(mediaType, baseParams, options) {
  const catKey = (options && options.catKey) || mediaType, catTier = resolveCategoryTier(catKey, options);
  const page = parseSafePage(options && options.page), sortMode = (options && options.sortMode) || "hot_recent";
  const region = (options && typeof options.region === "string" && options.region) ? options.region : "all";
  const safeBaseParams = (baseParams && typeof baseParams === "object") ? baseParams : {};
  const baseMinVotes = parseSafeMinVotes(safeBaseParams["vote_count.gte"], 0);
  const strictWindowDays = (options && typeof options.strictWindowDays === "number" && options.strictWindowDays > 0) ? Math.floor(options.strictWindowDays) : 0;
  const today = todayISO(), seenKey = `cat:${catKey}:${mediaType}:r${region}:v${baseMinVotes}:${sortMode}`, flightKey = `${seenKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
      const excludeCN = !!(options && options.excludeCN), isVariety = !!(options && options.isVariety);
      const preferRecentAirTrack = !!(options && options.preferRecentAirTrack), constrainTopRatedToWindow = !!(options && options.constrainTopRatedToWindow);
      const maxWiderDays = (options && typeof options.maxWiderDays === "number") ? options.maxWiderDays : null;
      const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8) ? Math.min(20, Math.floor(options.detailLimit)) : 20;
      const skipDouban = !!(options && options.skipDouban);
      const precisionLimit = skipDouban ? 0 : ((options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0) ? Math.min(16, Math.floor(options.precisionLimit)) : 16);
      const minFinalRating = (options && typeof options.minFinalRating === "number" && options.minFinalRating > 0) ? options.minFinalRating : 0;
      const minFallbackRating = (options && typeof options.minFallbackRating === "number" && options.minFallbackRating > 0) ? options.minFallbackRating : 0;
      const minReliableVotes = (options && options.minReliableVotes) || (mediaType === "movie" ? 3 : 2);
      const yest = yesterdayISO(), todayYear = today.slice(0, 4);
      const mainWindowDays = (options && options.hotWindowDays) || 95, hotWindow = beijingDateShifted(-mainWindowDays);
      const dateField = mediaType === "tv" ? "first_air_date" : "primary_release_date";

      const hotQuery = { language: "zh-CN", include_adult: false, page, sort_by: "popularity.desc", ...safeBaseParams, "vote_count.gte": baseMinVotes };
      if (mediaType === "tv") {
        hotQuery[constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte"] = hotWindow;
        hotQuery[constrainTopRatedToWindow ? "first_air_date.lte" : "air_date.lte"] = today;
      } else {
        hotQuery["primary_release_date.gte"] = hotWindow; hotQuery["primary_release_date.lte"] = today;
      }
      const latestQuery = (preferRecentAirTrack && mediaType === "tv")
        ? {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: "popularity.desc",
          "air_date.gte": beijingDateShifted(-3),
          "air_date.lte": today,
          ...safeBaseParams,
          "vote_count.gte": baseMinVotes
        }
        : {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: `${dateField}.desc`,
          [`${dateField}.gte`]: hotWindow,
          [`${dateField}.lte`]: today,
          ...safeBaseParams,
          "vote_count.gte": baseMinVotes
        };
      const topRatedQuery = (sortMode === "top_rated")
        ? {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: "vote_average.desc",
          ...safeBaseParams,
          "vote_count.gte": Math.max(baseMinVotes, 20),
          [`${dateField}.lte`]: today,
          ...(constrainTopRatedToWindow ? { [`${dateField}.gte`]: hotWindow } : null)
        }
        : null;

      const cnTasks = [];
      if (excludeCN && mediaType === "movie") {
        const pushCn = (q, pg) => cnTasks.push(fetchDiscoverTracked(
          "movie",
          { ...q, with_origin_country: "CN", page: pg },
          () => flightState.tier,
          flightState.discTag
        ).catch(() => ({ ok: false, results: [] })));
        pushCn(hotQuery, page); pushCn(latestQuery, page); if (topRatedQuery) pushCn(topRatedQuery, page);
        if (page > 1) { pushCn(hotQuery, 1); pushCn(latestQuery, 1); if (topRatedQuery) pushCn(topRatedQuery, 1); }
      }

      const [hotRes, latestRes, topRatedRes, cnMovieResList, warmRes] = await Promise.all([
        fetchDiscoverTracked(mediaType, hotQuery, () => flightState.tier, flightState.discTag),
        fetchDiscoverTracked(mediaType, latestQuery, () => flightState.tier, flightState.discTag),
        topRatedQuery ? fetchDiscoverTracked(mediaType, topRatedQuery, () => flightState.tier, flightState.discTag) : Promise.resolve({ ok: true, results: [] }),
        Promise.all(cnTasks),
        skipDouban ? Promise.resolve({ timedOut: false, allDone: null }) : warmDoubanPoolForCategory(catKey, region, () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
      ]);
      let hadDiscoverFailure = !hotRes.ok || !latestRes.ok || !topRatedRes.ok || cnMovieResList.some((r) => !r || !r.ok), widerOk = false;
      const cnMovieIds = new Set();
      for (const res of cnMovieResList) for (const m of (res && Array.isArray(res.results) ? res.results : [])) if (m && m.id) cnMovieIds.add(m.id);

      await waitForEarlierPages(seenKey, page);
      const seqBeforeFilter = getMaxLowerPageSeq(seenKey, page), priorIds = getPriorSeenIds(seenKey, page);
      const filterValid = (arr) => arr.filter((it) => it && it.id && !priorIds.has(it.id) &&
        !(excludeCN && ((Array.isArray(it.origin_country) && it.origin_country.includes("CN")) || (mediaType === "movie" && cnMovieIds.has(it.id)))) &&
        !!(it.poster_path || it.backdrop_path));

      const seen = new Set(), primaryIds = new Set(), hotTrackIds = new Set(), recentAirTrackIds = new Set(), merged = [];
      for (const it of filterValid(hotRes.results)) { primaryIds.add(it.id); hotTrackIds.add(it.id); }
      for (const it of filterValid(latestRes.results)) {
        primaryIds.add(it.id);
        if (preferRecentAirTrack) recentAirTrackIds.add(it.id);
      }
      for (const it of filterValid(topRatedRes.results).concat(filterValid(hotRes.results), filterValid(latestRes.results))) {
        if (!seen.has(it.id)) { seen.add(it.id); merged.push(it); }
      }

      if (merged.length < 16 && maxWiderDays !== 0) {
        try {
          const widerDays = (maxWiderDays !== null && maxWiderDays > 0) ? Math.max(mainWindowDays, maxWiderDays) : Math.max(mainWindowDays + 90, 185);
          const widerStart = beijingDateShifted(-widerDays);
          const widerQuery = {
            ...hotQuery,
            [mediaType === "tv" ? (constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte") : "primary_release_date.gte"]: widerStart
          };
          const extraCnTasks = (excludeCN && mediaType === "movie")
            ? [fetchDiscoverTracked(
              "movie",
              { ...widerQuery, with_origin_country: "CN" },
              () => flightState.tier,
              flightState.discTag
            ).catch(() => ({ ok: false, results: [] })),
               ...(page > 1 ? [fetchDiscoverTracked(
                 "movie",
                 { ...widerQuery, with_origin_country: "CN", page: 1 },
                 () => flightState.tier,
                 flightState.discTag
               ).catch(() => ({ ok: false, results: [] }))] : [])]
            : [];
          const [widerRes, ...extraCnResList] = await Promise.all([fetchDiscoverTracked(mediaType, widerQuery, () => flightState.tier, flightState.discTag), ...extraCnTasks]);
          if (widerRes && widerRes.ok) widerOk = true;
          if (!widerRes || !widerRes.ok || extraCnResList.some((r) => !r || !r.ok)) hadDiscoverFailure = true;
          for (const res of extraCnResList) for (const m of (res && Array.isArray(res.results) ? res.results : [])) if (m && m.id) cnMovieIds.add(m.id);
          if (excludeCN && mediaType === "movie" && cnMovieIds.size > 0) {
            for (let mi = merged.length - 1; mi >= 0; mi--) if (cnMovieIds.has(merged[mi].id)) {
              seen.delete(merged[mi].id);
              merged.splice(mi, 1);
            }
          }
          for (const it of filterValid((widerRes && Array.isArray(widerRes.results)) ? widerRes.results : [])) {
            if (!seen.has(it.id)) { seen.add(it.id); merged.push(it); }
          }
        } catch (e) { hadDiscoverFailure = true; }
      }

      let candidates = merged.map((it) => buildDiscoverCandidate(
        it,
        mediaType,
        primaryIds,
        hotTrackIds,
        recentAirTrackIds,
        hotWindow,
        today,
        todayYear,
        catKey,
        skipDouban,
        it.id
      ));
      sortDiscoverCandidates(candidates, sortMode);

      if (mediaType === "tv" && sortMode === "hot_recent" && catKey !== "kidsAnimation" && catKey !== "documentary") {
        const isProtectedFresh = (c) => c._windowTier === 0 && isFreshSeries(c.raw.first_air_date, today);
        let protectedCount = 0;
        if (candidates.length > detailLimit) {
          const topHead = candidates.slice(0, detailLimit), rest = candidates.slice(detailLimit);
          for (const item of topHead) if (isProtectedFresh(item) && protectedCount < 4) {
            item._freshProtected = true;
            protectedCount++;
          }
          if (protectedCount < 4) {
            const promotedSet = new Set(), promoted = [], displaceIndices = [];
            for (let r = 0; r < rest.length && promoted.length < (4 - protectedCount); r++) if (isProtectedFresh(rest[r])) {
              promotedSet.add(r);
              promoted.push(rest[r]);
            }
            if (promoted.length > 0) {
              for (let i = topHead.length - 1; i >= 0 && displaceIndices.length < promoted.length; i--) if (!isProtectedFresh(topHead[i])) displaceIndices.push(i);
              if (displaceIndices.length > 0) {
                const actual = displaceIndices.length, dSet = new Set(displaceIndices), displaced = topHead.filter((_, i) => dSet.has(i));
                const accProm = promoted.slice(0, actual); accProm.forEach((p) => { p._freshProtected = true; });
                candidates = topHead.filter((_, i) => !dSet.has(i)).concat(
                  accProm,
                  displaced,
                  rest.filter((_, r) => !promotedSet.has(r) || promoted.indexOf(rest[r]) >= actual)
                );
              }
            }
          }
        } else {
          for (const item of candidates) if (isProtectedFresh(item) && protectedCount < 4) {
            item._freshProtected = true;
            protectedCount++;
          }
        }
      }

      const allCandidates = candidates, pickedIdxSet = new Set();
      let selectedCandidates = [];
      if (sortMode === "on_air_recent" && preferRecentAirTrack && allCandidates.length > detailLimit) {
        let airReserved = 0;
        for (let i = 0; i < allCandidates.length && airReserved < 10; i++) if (allCandidates[i]._fromRecentAirTrack) {
          pickedIdxSet.add(i);
          selectedCandidates.push(allCandidates[i]);
          airReserved++;
        }
        for (let i = 0; i < allCandidates.length && selectedCandidates.length < detailLimit; i++) if (!pickedIdxSet.has(i)) {
          pickedIdxSet.add(i);
          selectedCandidates.push(allCandidates[i]);
        }
      } else {
        for (let i = 0; i < Math.min(detailLimit, allCandidates.length); i++) {
          pickedIdxSet.add(i);
          selectedCandidates.push(allCandidates[i]);
        }
      }
      let nextCursor = 0;
      const takeNextExtra = (maxTake) => {
        const batch = [];
        while (nextCursor < allCandidates.length && batch.length < maxTake) {
          if (!pickedIdxSet.has(nextCursor)) { pickedIdxSet.add(nextCursor); batch.push(allCandidates[nextCursor]); }
          nextCursor++;
        }
        return batch;
      };
      while (nextCursor < allCandidates.length && pickedIdxSet.has(nextCursor)) nextCursor++;

      candidates = selectedCandidates;
      const extendedLatestTv = (mediaType === "tv" && (sortMode === "latest_update" || sortMode === "on_air_recent") && allCandidates.length > detailLimit);
      if (extendedLatestTv) {
        const hotExtras = [];
        for (let i = 0; i < allCandidates.length; i++) if (!pickedIdxSet.has(i) && (allCandidates[i]._fromHotTrack || allCandidates[i]._fromRecentAirTrack || (preferRecentAirTrack && allCandidates[i]._fromPrimary))) hotExtras.push({ idx: i, cand: allCandidates[i] });
        hotExtras.sort((a, b) => ((b.cand._fromRecentAirTrack ? 1 : 0) - (a.cand._fromRecentAirTrack ? 1 : 0)) || (b.cand.preScore - a.cand.preScore));
        for (const ext of hotExtras.slice(0, 8)) { pickedIdxSet.add(ext.idx); candidates.push(ext.cand); }
      }

      const fetchDetailBatch = (batch) => fetchDetailsForCandidates(batch, flightState, { mediaType });
      let details = await fetchDetailBatch(candidates), hadAnyDetailFailure = details.some((d) => !d || d._partial);

      if (excludeCN) {
        const keptC = [], keptD = [];
        const consumeCn = (bC, bD) => {
          for (let i = 0; i < bC.length; i++) {
            const c = bC[i], det = bD[i];
            if (det && det.isCN) continue;
            if (!det) {
              hadAnyDetailFailure = true;
              if (mediaType === "movie" || !(Array.isArray(c.raw && c.raw.origin_country) && c.raw.origin_country.length)) continue;
            } else if (det._partial) hadAnyDetailFailure = true;
            keptC.push(c); keptD.push(det);
          }
        };
        consumeCn(candidates, details);
        for (let r = 0; r < 2 && keptC.length < detailLimit; r++) {
          const extra = takeNextExtra(detailLimit - keptC.length);
          if (!extra.length) break;
          consumeCn(extra, await fetchDetailBatch(extra));
        }
        if (mediaType === "movie" && !keptC.length && candidates.length > 0 && hadAnyDetailFailure) {
          for (let i = 0; i < candidates.length; i++) {
            const c = candidates[i], det = details[i];
            if (!(det && det.isCN) && c.raw && c.raw.original_language !== "zh" && !cnMovieIds.has(c.raw.id)) {
              keptC.push(c);
              keptD.push(det || null);
            }
          }
        }
        candidates = keptC; details = keptD;
      }

      if (strictWindowDays > 0) {
        const inWin = (c, det) => {
          if (sortMode === "on_air_recent") {
            const effAir = (det && isValidISODate(det.airDate)) ? det.airDate : (!det ? c.rawDate : "");
            if (!effAir || effAir > today || daysBetweenISO(effAir, today) > strictWindowDays) return false;
            return !(det && !(typeof det.episode === "number" && det.episode > 0) && (!det.firstAirDate || det.firstAirDate > today || daysBetweenISO(det.firstAirDate, today) > strictWindowDays));
          }
          const relD = mediaType === "tv" ? ((det && isValidISODate(det.firstAirDate)) ? det.firstAirDate : c.rawDate) : ((det && isValidISODate(det.releaseDate)) ? det.releaseDate : c.rawDate);
          return !!(relD && relD <= today && daysBetweenISO(relD, today) <= strictWindowDays);
        };
        const winC = [], winD = [];
        for (let i = 0; i < candidates.length; i++) if (inWin(candidates[i], details[i])) {
          winC.push(candidates[i]);
          winD.push(details[i]);
        }
        for (let r = 0; r < 2 && winC.length < detailLimit; r++) {
          const extra = takeNextExtra(Math.min(12, detailLimit - winC.length));
          if (!extra.length) break;
          const extraDets = await fetchDetailBatch(extra);
          for (let i = 0; i < extra.length; i++) {
            const c = extra[i], det = extraDets[i];
            if (det && det._partial) hadAnyDetailFailure = true;
            if (!det) {
              hadAnyDetailFailure = true;
              if (excludeCN && (mediaType === "movie" || !(Array.isArray(c.raw && c.raw.origin_country) && c.raw.origin_country.length))) continue;
            } else if (excludeCN && det.isCN) continue;
            if (inWin(c, det)) { winC.push(c); winD.push(det); }
          }
        }
        candidates = winC; details = winD;
      }

      if (extendedLatestTv && candidates.length > detailLimit) {
        const paired = candidates.map((c, i) => {
          const det = details[i], r = (det && isValidISODate(det.airDate)) ? det.airDate : (c.rawDate || "");
          return { c, det, effDate: (r && r <= today) ? r : "" };
        }).sort((a, b) => b.effDate.localeCompare(a.effDate) || (b.c.preScore - a.c.preScore)).slice(0, detailLimit);
        candidates = paired.map((p) => p.c); details = paired.map((p) => p.det);
      }

      const { hasPendingUpgrade, minPersistTtl } = await hydrateDoubanPrecision(
        candidates,
        details,
        flightState,
        { skipDouban, precisionLimit, hotWindow, today, isVariety, catKey, mediaType }
      );
      const mapped = candidates.map((c, i) => buildVideoItem(
        c,
        mediaType,
        details[i] || null,
        c.dbInfo || null,
        { isVariety, isMixed: false, catKey, _windowTier: c._windowTier || 0, minReliableVotes, today, yest }
      ));
      sortMappedItems(mapped, sortMode, today);

      let finalItems = applyMinRatingFilter(mapped, minFinalRating, minFallbackRating).map((e) => e.item);
      const lowerPageAdvanced = page > 1 && getMaxLowerPageSeq(seenKey, page) > seqBeforeFilter;
      if (lowerPageAdvanced) {
        const latestPriorIds = getPriorSeenIds(seenKey, page);
        finalItems = finalItems.filter((it) => !latestPriorIds.has(it.id));
      }
      await commitCategoryPageCache({
        seenKey, page, flightKey, items: finalItems,
        hadDetailFailure: hadDiscoverFailure || hadAnyDetailFailure || details.some((d) => !d || d._partial),
        lowerPageAdvanced, hasPendingUpgrade, warmRes, minPersistTtl
      });
      const anyListOk = hotRes.ok || latestRes.ok || (topRatedQuery ? topRatedRes.ok : false) || widerOk;
      if (!finalItems.length && !anyListOk) throw new Error(formatUpstreamFailMessage("TMDB 列表请求失败"));
      return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}

// ==============================================================================
// 2. 混合双媒体类型流水线（用于「纪录片 · 全部类型」）
// ==============================================================================
async function queryMixedCategory(catKey, tvBaseParams, movieBaseParams, options) {
  const catTier = resolveCategoryTier(catKey, options);
  const scope = (options && options.scope) || ((tvBaseParams && movieBaseParams) ? "all" : (tvBaseParams ? "tv" : "movie"));
  const page = parseSafePage(options && options.page), sortMode = (options && options.sortMode) || "hot_recent";
  const minVotesTv = tvBaseParams ? parseSafeMinVotes(tvBaseParams["vote_count.gte"], 0) : 0;
  const minVotesMv = movieBaseParams ? parseSafeMinVotes(movieBaseParams["vote_count.gte"], 0) : 0;
  const strictWindowDays = (options && typeof options.strictWindowDays === "number" && options.strictWindowDays > 0) ? Math.floor(options.strictWindowDays) : 0;
  const today = todayISO(), seenKey = `mix:${catKey}:${scope}:v${minVotesTv}-${minVotesMv}:${sortMode}`, flightKey = `${seenKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
      const isMixed = scope === "all", isVariety = !!(options && options.isVariety), constrainTopRatedToWindow = !!(options && options.constrainTopRatedToWindow);
      const maxWiderDays = (options && typeof options.maxWiderDays === "number") ? options.maxWiderDays : null;
      const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8) ? Math.min(20, Math.floor(options.detailLimit)) : 20;
      const skipDouban = !!(options && options.skipDouban);
      const precisionLimit = skipDouban ? 0 : ((options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0) ? Math.min(16, Math.floor(options.precisionLimit)) : 16);
      const minFinalRating = (options && typeof options.minFinalRating === "number" && options.minFinalRating > 0) ? options.minFinalRating : 0;
      const minFallbackRating = (options && typeof options.minFallbackRating === "number" && options.minFallbackRating > 0) ? options.minFallbackRating : 0;
      const minReliableVotes = (options && options.minReliableVotes) || 3, yest = yesterdayISO(), todayYear = today.slice(0, 4);
      const mainWindowDays = (options && options.hotWindowDays) || 150, windowStart = beijingDateShifted(-mainWindowDays);

      const tasks = [], wantTv = (scope === "all" || scope === "tv") && !!tvBaseParams, wantMovie = (scope === "all" || scope === "movie") && !!movieBaseParams;
      let tvHotBase = null, mvHotBase = null;
      const pushMixTrack = (mt, q, fromPrimary, fromHotTrack) => tasks.push(
        fetchDiscoverTracked(mt, q, () => flightState.tier, flightState.discTag).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: mt, raw: x, fromPrimary, fromHotTrack })) }))
      );
      if (wantTv) {
        tvHotBase = {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: "popularity.desc",
          [constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte"]: windowStart,
          [constrainTopRatedToWindow ? "first_air_date.lte" : "air_date.lte"]: today,
          ...tvBaseParams,
          "vote_count.gte": minVotesTv
        };
        pushMixTrack("tv", tvHotBase, true, true);
        pushMixTrack(
          "tv",
          {
            language: "zh-CN",
            include_adult: false,
            page,
            sort_by: "first_air_date.desc",
            "first_air_date.gte": windowStart,
            "first_air_date.lte": today,
            ...tvBaseParams,
            "vote_count.gte": minVotesTv
          },
          true,
          false
        );
        if (sortMode === "top_rated") pushMixTrack(
          "tv",
          {
            language: "zh-CN",
            include_adult: false,
            page,
            sort_by: "vote_average.desc",
            "first_air_date.lte": today,
            ...tvBaseParams,
            "vote_count.gte": Math.max(minVotesTv, 20),
            ...(constrainTopRatedToWindow ? { "first_air_date.gte": windowStart } : null)
          },
          false,
          false
        );
      }
      if (wantMovie) {
        mvHotBase = {
          language: "zh-CN",
          include_adult: false,
          page,
          sort_by: "popularity.desc",
          "primary_release_date.gte": windowStart,
          "primary_release_date.lte": today,
          ...movieBaseParams,
          "vote_count.gte": minVotesMv
        };
        pushMixTrack("movie", mvHotBase, true, true);
        pushMixTrack(
          "movie",
          {
            language: "zh-CN",
            include_adult: false,
            page,
            sort_by: "primary_release_date.desc",
            "primary_release_date.gte": windowStart,
            "primary_release_date.lte": today,
            ...movieBaseParams,
            "vote_count.gte": minVotesMv
          },
          true,
          false
        );
        if (sortMode === "top_rated") pushMixTrack(
          "movie",
          {
            language: "zh-CN",
            include_adult: false,
            page,
            sort_by: "vote_average.desc",
            "primary_release_date.lte": today,
            ...movieBaseParams,
            "vote_count.gte": Math.max(minVotesMv, 20),
            ...(constrainTopRatedToWindow ? { "primary_release_date.gte": windowStart } : null)
          },
          false,
          false
        );
      }

      const [taskOutcomes, warmRes] = await Promise.all([
        Promise.all(tasks),
        skipDouban ? Promise.resolve({ timedOut: false, allDone: null }) : warmDoubanPoolForCategory(catKey, "all", () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
      ]);
      let hadDiscoverFailure = taskOutcomes.some((o) => !o || !o.ok), widerOk = false;

      await waitForEarlierPages(seenKey, page);
      const seqBeforeFilter = getMaxLowerPageSeq(seenKey, page), priorIds = getPriorSeenIds(seenKey, page);
      const seen = new Set(), primaryUids = new Set(), hotTrackUids = new Set(), merged = [];
      for (const o of taskOutcomes) for (const entry of (o && o.list) || []) {
        const it = entry && entry.raw;
        if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
        const uid = `${entry.mediaType}:${it.id}`;
        if (entry.fromPrimary) primaryUids.add(uid);
        if (entry.fromHotTrack) hotTrackUids.add(uid);
        if (!priorIds.has(uid) && !seen.has(uid)) { seen.add(uid); merged.push(entry); }
      }

      if (merged.length < 16 && maxWiderDays !== 0) {
        const widerStart = beijingDateShifted(-((maxWiderDays !== null && maxWiderDays > 0) ? Math.max(mainWindowDays, maxWiderDays) : Math.max(mainWindowDays + 90, 185)));
        const widerTasks = [];
        if (wantTv && tvHotBase) widerTasks.push(fetchDiscoverTracked(
          "tv",
          { ...tvHotBase, [constrainTopRatedToWindow ? "first_air_date.gte" : "air_date.gte"]: widerStart },
          () => flightState.tier,
          flightState.discTag
        ).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "tv", raw: x, fromPrimary: false, fromHotTrack: false })) })).catch(() => ({ ok: false, list: [] })));
        if (wantMovie && mvHotBase) widerTasks.push(fetchDiscoverTracked(
          "movie",
          { ...mvHotBase, "primary_release_date.gte": widerStart },
          () => flightState.tier,
          flightState.discTag
        ).then((r) => ({ ok: r.ok, list: r.results.map((x) => ({ mediaType: "movie", raw: x, fromPrimary: false, fromHotTrack: false })) })).catch(() => ({ ok: false, list: [] })));
        if (widerTasks.length > 0) {
          const wOut = await Promise.all(widerTasks);
          if (wOut.some((o) => o && o.ok)) widerOk = true;
          if (wOut.some((o) => !o || !o.ok)) hadDiscoverFailure = true;
          for (const o of wOut) for (const entry of (o && o.list) || []) {
            const it = entry && entry.raw;
            if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
            const uid = `${entry.mediaType}:${it.id}`;
            if (!priorIds.has(uid) && !seen.has(uid)) { seen.add(uid); merged.push(entry); }
          }
        }
      }

      let candidates = merged.map((e) => buildDiscoverCandidate(
        e.raw,
        e.mediaType,
        primaryUids,
        hotTrackUids,
        null,
        windowStart,
        today,
        todayYear,
        catKey,
        skipDouban,
        `${e.mediaType}:${e.raw.id}`
      ));
      sortDiscoverCandidates(candidates, sortMode);

      const allMixed = candidates;
      candidates = isMixed ? balanceMixedCandidates(allMixed, detailLimit, false) : allMixed.slice(0, detailLimit);
      const pickedMixSet = new Set(candidates), extendedMixedLatest = (sortMode === "latest_update" && allMixed.length > detailLimit);
      if (extendedMixedLatest) {
        const hotExtras = allMixed.filter((x) => !pickedMixSet.has(x) && x.mediaType === "tv" && x._fromHotTrack).sort((a, b) => b.preScore - a.preScore);
        candidates = candidates.concat(hotExtras.slice(0, 8));
      }

      let details = await fetchDetailsForCandidates(candidates, flightState);
      const hadAnyDetailFailure = details.some((d) => !d || d._partial);

      if (strictWindowDays > 0) {
        const winC = [], winD = [];
        for (let i = 0; i < candidates.length; i++) {
          const c = candidates[i], det = details[i];
          const relD = c.mediaType === "tv" ? ((det && isValidISODate(det.firstAirDate)) ? det.firstAirDate : c.rawDate) : ((det && isValidISODate(det.releaseDate)) ? det.releaseDate : c.rawDate);
          if (relD && relD <= today && daysBetweenISO(relD, today) <= strictWindowDays) { winC.push(c); winD.push(det); }
        }
        candidates = winC; details = winD;
      }
      if (extendedMixedLatest && candidates.length > detailLimit) {
        const paired = candidates.map((c, i) => {
          const det = details[i], r = (c.mediaType === "tv" && det && isValidISODate(det.airDate)) ? det.airDate : (c.rawDate || "");
          return { c, det, effDate: (r && r <= today) ? r : "" };
        }).sort((a, b) => b.effDate.localeCompare(a.effDate) || (b.c.preScore - a.c.preScore)).slice(0, detailLimit);
        candidates = paired.map((p) => p.c); details = paired.map((p) => p.det);
      }

      const { hasPendingUpgrade, minPersistTtl } = await hydrateDoubanPrecision(candidates, details, flightState, {
        skipDouban, precisionLimit, hotWindow: windowStart, today, isVariety, catKey, scanAllForQuota: false,
        needEpFn: (c, det) => (c.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal || isVariety)
      });
      const mapped = candidates.map((c, i) => buildVideoItem(
        c,
        c.mediaType,
        details[i] || null,
        c.dbInfo || null,
        { isVariety, isMixed, catKey, _windowTier: c._windowTier || 0, minReliableVotes, today, yest }
      ));
      sortMappedItems(mapped, sortMode, today);

      let finalItems = applyMinRatingFilter(mapped, minFinalRating, minFallbackRating).map((e) => e.item);
      const lowerPageAdvanced = page > 1 && getMaxLowerPageSeq(seenKey, page) > seqBeforeFilter;
      if (lowerPageAdvanced) {
        const latestPriorIds = getPriorSeenIds(seenKey, page);
        finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
      }
      await commitCategoryPageCache({
        seenKey, page, flightKey, items: finalItems,
        getSeenId: (it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`,
        hadDetailFailure: hadDiscoverFailure || hadAnyDetailFailure || details.some((d) => !d || d._partial),
        lowerPageAdvanced, hasPendingUpgrade, warmRes, minPersistTtl
      });
      if (!finalItems.length && !(taskOutcomes.some((o) => o && o.ok) || widerOk)) throw new Error(formatUpstreamFailMessage("TMDB 混合片单请求失败"));
      return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}

// ==============================================================================
// 3. 高分经典专场（片荒必看 · 按日确定性轮换 + 已消费页账本）
// ==============================================================================
const CLASSIC_GENRE_MAP = {
  crime_mystery: { movie: "80|9648|53", tv: "80|9648" },
  scifi_fantasy: { movie: "878|14", tv: "10765" },
  drama: { movie: "18", tv: "18" }, comedy: { movie: "35", tv: "35" }, animation: { movie: "16", tv: "16" }
};

async function queryClassicMasterpieces(options) {
  const catTier = resolveCategoryTier("classicMasterpieces", options);
  const mediaType = parseSafeEnum(options && options.mediaType, ["all", "movie", "tv"], "all");
  const genre = parseSafeEnum(options && options.genre, ["all", "crime_mystery", "scifi_fantasy", "drama", "comedy", "animation"], "all");
  const dailyRotate = !(options && options.dailyRotate === false), page = parseSafePage(options && options.page);
  const detailLimit = (options && typeof options.detailLimit === "number" && options.detailLimit >= 8) ? Math.min(20, Math.floor(options.detailLimit)) : 16;
  const precisionLimit = (options && typeof options.precisionLimit === "number" && options.precisionLimit >= 0) ? Math.min(16, Math.floor(options.precisionLimit)) : 10;

  let daySeed = Math.floor((Date.now() + 8 * 3600 * 1000) / 86400000);
  if (dailyRotate) {
    const seedKey = `${mediaType}:${genre}`, existing = CLASSIC_SESSION_SEEDS.get(seedKey), nowTs = Date.now();
    if (page !== 1 && existing && (nowTs - existing.ts) < CACHE_TTL_MS) daySeed = existing.seed;
    else mapSetBounded(CLASSIC_SESSION_SEEDS, seedKey, { seed: daySeed, ts: nowTs }, 64);
  }
  const today = todayISO(), baseKey = `classic:classicMasterpieces:${mediaType}:${genre}:${dailyRotate ? `d${daySeed}` : "fixed"}`, flightKey = `${baseKey}:${today}:p${page}`;

  const catCached = CATEGORY_CACHE.get(flightKey);
  if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;

  const flightState = acquireCategoryFlight(flightKey, catTier);
  return dedupeFlight(flightKey, async () => {
    try {
      const isMixed = mediaType === "all", yest = yesterdayISO(), todayYear = today.slice(0, 4), classicEnd = beijingDateShifted(-365);
      const gSpec = CLASSIC_GENRE_MAP[genre] || null, wantMovie = (mediaType === "all" || mediaType === "movie"), wantTv = (mediaType === "all" || mediaType === "tv");

      await waitForEarlierPages(baseKey, page);
      const seqBeforeFilter = getMaxLowerPageSeq(baseKey, page), priorIds = getPriorSeenIds(baseKey, page), nowLedger = Date.now();
      let ledger = CLASSIC_CONSUMED_PAGES.get(baseKey);
      if (!ledger || !(ledger.assignedMovie instanceof Map) || (nowLedger - ledger.ts) >= CATEGORY_TTL_MS || (page === 1 && !ledger.assignedMovie.has(1) && !ledger.assignedTv.has(1))) {
        ledger = { ts: nowLedger, assignedMovie: new Map(), assignedTv: new Map() };
        mapSetBounded(CLASSIC_CONSUMED_PAGES, baseKey, ledger, 64);
      } else ledger.ts = nowLedger;

      const buildConsumedBefore = (assignedMap) => {
        const s = new Set();
        for (const [pNum, rec] of assignedMap.entries()) if (pNum < page && rec) {
          if (rec.main > 0) s.add(rec.main);
          if (rec.fb1) s.add(1);
        }
        return s;
      };
      const consumedMvBefore = buildConsumedBefore(ledger.assignedMovie), consumedTvBefore = buildConsumedBefore(ledger.assignedTv);
      const pickPageForMedia = (assignedMap, consumedBefore) => {
        const existing = assignedMap.get(page);
        if (existing && existing.main > 0 && !consumedBefore.has(existing.main)) return existing.main;
        const pref = dailyRotate ? (page <= 5 ? (((daySeed + page - 1) % 5) + 1) : page) : page;
        if (!consumedBefore.has(pref)) return pref;
        if (dailyRotate && page <= 5) for (let off = 1; off < 5; off++) {
          const c = ((pref - 1 + off) % 5) + 1;
          if (!consumedBefore.has(c)) return c;
        }
        let nextP = Math.max(pref + 1, dailyRotate ? 6 : page + 1);
        while (consumedBefore.has(nextP)) nextP++;
        return nextP;
      };
      const mvTmdbPage = wantMovie ? pickPageForMedia(ledger.assignedMovie, consumedMvBefore) : 0;
      const tvTmdbPage = wantTv ? pickPageForMedia(ledger.assignedTv, consumedTvBefore) : 0;

      const buildParams = (mt, pg) => mt === "movie"
        ? {
          language: "zh-CN",
          include_adult: false,
          page: pg,
          sort_by: "vote_average.desc",
          "vote_count.gte": genre === "all" ? 500 : 180,
          "vote_average.gte": 7.6,
          "primary_release_date.lte": classicEnd,
          without_genres: "99,10770",
          ...(gSpec ? { with_genres: gSpec.movie } : null)
        }
        : {
          language: "zh-CN",
          include_adult: false,
          page: pg,
          sort_by: "vote_average.desc",
          "vote_count.gte": genre === "all" ? 300 : 100,
          "vote_average.gte": 8.0,
          "first_air_date.lte": classicEnd,
          without_genres: "10763,10766,10764,10767,99",
          ...(gSpec ? { with_genres: gSpec.tv } : null)
        };
      const fetchClassic = (mt, pg) => fetchDiscoverTracked(mt, buildParams(mt, pg), () => flightState.tier, flightState.discTag).then((r) => ({ mediaType: mt, pg, ok: r.ok, list: r.results.map((x) => ({ mediaType: mt, raw: x })) }));

      const discTasks = [];
      if (wantMovie) discTasks.push(fetchClassic("movie", mvTmdbPage));
      if (wantTv) discTasks.push(fetchClassic("tv", tvTmdbPage));
      const [discOutcomes, warmRes] = await Promise.all([
        Promise.all(discTasks),
        warmDoubanPoolForCategory("classicMasterpieces", "all", () => flightState.tier * 10, flightState.childFlights).catch(() => ({ timedOut: false, allDone: null }))
      ]);
      let hadDiscoverFailure = discOutcomes.some((o) => !o || !o.ok), fbOk = false;
      for (const o of discOutcomes) if (o && o.ok && o.pg > 0) {
        const m = o.mediaType === "movie" ? ledger.assignedMovie : ledger.assignedTv, prevRec = m.get(page);
        m.set(page, { main: o.pg, fb1: !!(prevRec && prevRec.main === o.pg && prevRec.fb1) });
        for (const pNum of Array.from(m.keys())) if (pNum > page) m.delete(pNum);
      }

      const seen = new Set(), merged = []; let mvCount = 0, tvCount = 0;
      const collectEntries = (outcomes) => {
        for (const o of outcomes) for (const entry of (o && o.list) || []) {
          const it = entry && entry.raw;
          if (!it || !it.id || !(it.poster_path || it.backdrop_path)) continue;
          const uid = `${entry.mediaType}:${it.id}`;
          if (priorIds.has(uid) || seen.has(uid)) continue;
          seen.add(uid); merged.push(entry); if (entry.mediaType === "movie") mvCount++; else tvCount++;
        }
      };
      collectEntries(discOutcomes);

      const fbTasks = [];
      if (wantMovie && mvCount < 6 && mvTmdbPage > 1 && !consumedMvBefore.has(1)) fbTasks.push(fetchClassic("movie", 1));
      if (wantTv && tvCount < 6 && tvTmdbPage > 1 && !consumedTvBefore.has(1)) fbTasks.push(fetchClassic("tv", 1));
      if (fbTasks.length > 0) {
        const fbOutcomes = await Promise.all(fbTasks);
        if (fbOutcomes.some((o) => o && o.ok)) fbOk = true;
        if (fbOutcomes.some((o) => !o || !o.ok)) hadDiscoverFailure = true;
        for (const o of fbOutcomes) if (o && o.ok && o.pg === 1) {
          const m = o.mediaType === "movie" ? ledger.assignedMovie : ledger.assignedTv, rec = m.get(page);
          if (rec) rec.fb1 = true; else m.set(page, { main: o.mediaType === "movie" ? mvTmdbPage : tvTmdbPage, fb1: true });
        }
        collectEntries(fbOutcomes);
      }

      let candidates = merged.map((entry) => {
        const mt = entry.mediaType, it = entry.raw, title = mt === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || ""), orig = mt === "tv" ? (it.original_name || "") : (it.original_title || "");
        const rawDate = normalizeValidISODate(mt === "tv" ? it.first_air_date : it.release_date), firstYear = rawDate.slice(0, 4), latestYear = mt === "tv" ? todayYear : firstYear;
        const poolHit = lookupDoubanPool(title, orig, firstYear, latestYear, mt, null);
        return {
          raw: it,
          mediaType: mt,
          title,
          orig,
          rawDate,
          firstYear,
          latestYear,
          dbInfo: poolHit,
          preScore: Math.log10((it.popularity || 0) + 1) * 20 + Math.log10((it.vote_count || 0) + 1) * 15,
          preRating: (poolHit && safeRatingNum(poolHit.score)) ? poolHit.score : safeRatingNum(it.vote_average)
        };
      }).sort((a, b) => (b.preRating - a.preRating) || (b.preScore - a.preScore));
      candidates = isMixed ? balanceMixedCandidates(candidates, detailLimit, true) : candidates.slice(0, detailLimit);

      const details = await fetchDetailsForCandidates(candidates, flightState);
      const { hasPendingUpgrade, minPersistTtl } = await hydrateDoubanPrecision(candidates, details, flightState, {
        precisionLimit, needEpFn: (c, det) => (c.mediaType === "tv") && (!det || !det.episode || !det.seasonTotal)
      });
      const mapped = candidates.map((c, i) => buildVideoItem(
        c,
        c.mediaType,
        details[i] || null,
        c.dbInfo || null,
        { isVariety: false, isMixed, catKey: "classicMasterpieces", _windowTier: 0, minReliableVotes: 10, today, yest }
      ));
      sortMappedItems(mapped, "top_rated", today);

      let finalItems = mapped.map((e) => e.item);
      const lowerPageAdvanced = page > 1 && getMaxLowerPageSeq(baseKey, page) > seqBeforeFilter;
      if (lowerPageAdvanced) {
        const latestPriorIds = getPriorSeenIds(baseKey, page);
        finalItems = finalItems.filter((it) => !latestPriorIds.has(`${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`));
      }
      await commitCategoryPageCache({
        seenKey: baseKey, page, flightKey, items: finalItems,
        getSeenId: (it) => `${it.mediaType}:${String(it.id).replace(/^(?:tv|movie)\./, "")}`,
        hadDetailFailure: hadDiscoverFailure || details.some((d) => !d || d._partial),
        lowerPageAdvanced, hasPendingUpgrade, warmRes, minPersistTtl
      });
      if (!finalItems.length && !(discOutcomes.some((o) => o && o.ok) || fbOk)) throw new Error(formatUpstreamFailMessage("TMDB 经典片单请求失败"));
      return finalItems;
    } finally {
      releaseCategoryFlight(flightKey, flightState);
    }
  });
}

// ==============================================================================
// 4. 即将上线 · 近期定档 + 尾部近期已映/已播（纯 TMDB，零豆瓣开销）
// ==============================================================================
function serializeCanonicalQuery(query) {
  if (!query || typeof query !== "object") return "";
  const keys = Object.keys(query).filter((k) => query[k] !== undefined && query[k] !== null && query[k] !== "").sort();
  return keys.map((k) => `${k}=${query[k]}`).join("&");
}

async function fetchUpcomingDiscoverTrack(trackMediaType, baseQuery, isBrandNew, fromCnTrack, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites) {
  const trackKind = trackMediaType === "movie" ? "mv" : (isBrandNew ? "bn" : "ret");
  const discCacheKey = `updisc:v2:${trackMediaType}:${trackKind}:p${maxPages}:${today}:${winStart}:${winEnd}:${serializeCanonicalQuery(baseQuery)}`;
  const cachedTrack = cacheGet(UPCOMING_DISCOVER_CACHE, discCacheKey);
  if (cachedTrack.hit && cachedTrack.value) {
    return {
      mediaType: trackMediaType,
      isBrandNew,
      fromCnTrack: !!fromCnTrack,
      list: cachedTrack.value.slice(),
      anyOk: true,
      hadFailure: false
    };
  }
  const discFlightKey = `f_${discCacheKey}`;
  registerFlightCaller(discFlightKey, () => flightState.tier, TMDB_GATE, flightState.childFlights);
  const fetched = await dedupeFlight(discFlightKey, async () => {
    const list = [];
    const r1 = await fetchDiscoverTracked(
      trackMediaType,
      { ...baseQuery, page: 1 },
      () => readFlightPriority(discFlightKey, flightState.tier),
      discFlightKey
    );
    if (!r1 || !r1.ok) return { list, anyOk: false, hadFailure: true, fresh: false };
    list.push(...r1.results);
    let trackHadFailure = false;
    if (maxPages >= 2 && r1.results.length > 0 && (r1.totalPages === null || r1.totalPages >= 2)) {
      const r2 = await fetchDiscoverTracked(
        trackMediaType,
        { ...baseQuery, page: 2 },
        () => readFlightPriority(discFlightKey, flightState.tier),
        discFlightKey
      );
      if (!r2 || !r2.ok) trackHadFailure = true; else list.push(...r2.results);
    }
    return { list, anyOk: true, hadFailure: trackHadFailure, fresh: !trackHadFailure };
  });
  if (fetched && fetched.fresh && Array.isArray(fetched.list)) pendingTrackCacheWrites.push({ key: discCacheKey, list: fetched.list });
  return {
    mediaType: trackMediaType,
    isBrandNew,
    fromCnTrack: !!fromCnTrack,
    list: fetched ? fetched.list : [],
    anyOk: !!(fetched && fetched.anyOk),
    hadFailure: !fetched || !!fetched.hadFailure
  };
}

function mergeUpcomingDiscoverOutcomes(outcomes, winStart, winEnd) {
  const mergeUnique = (target, codes) => { for (const c of codes) if (target.indexOf(c) === -1) target.push(c); };
  const mergedByUid = new Map();
  for (const o of outcomes) for (const it of (o && o.list) || []) {
    const numId = Number(it && it.id);
    if (!it || it.id == null || it.id === "" || !Number.isSafeInteger(numId) || numId <= 0) continue;
    const title = (o.mediaType === "tv" ? (it.name || it.original_name || "") : (it.title || it.original_title || "")).trim();
    if (!title || !(it.poster_path || it.backdrop_path)) continue;
    const rawOrigins = o.mediaType === "tv" ? normalizeCountryCodes(it.origin_country) : [];
    const rawGenreIds = (o.mediaType === "tv" && Array.isArray(it.genre_ids))
      ? it.genre_ids.map((g) => (typeof g === "number" && isFinite(g) && g > 0) ? Math.floor(g) : 0).filter(Boolean)
      : [];
    const uid = `${o.mediaType}:${numId}`, pop = Number.isFinite(Number(it.popularity)) ? Number(it.popularity) : 0;
    const fa = o.mediaType === "tv" ? normalizeValidISODate(it.first_air_date) : "";
    const entryIsBrandNew = o.mediaType === "tv" && !!(o.isBrandNew || (fa && fa >= winStart && fa <= winEnd));
    const prev = mergedByUid.get(uid);
    if (!prev) {
      mergedByUid.set(uid, {
        mediaType: o.mediaType,
        numId,
        raw: it,
        pop,
        isBrandNew: entryIsBrandNew,
        fromCnTrack: !!o.fromCnTrack,
        globalOrigins: o.fromCnTrack ? [] : rawOrigins.slice(),
        cnOrigins: o.fromCnTrack ? rawOrigins.slice() : [],
        mergedGenreIds: rawGenreIds.slice()
      });
    } else {
      if (pop > prev.pop) { prev.raw = it; prev.pop = pop; }
      if (entryIsBrandNew) prev.isBrandNew = true;
      if (o.fromCnTrack) prev.fromCnTrack = true;
      mergeUnique(o.fromCnTrack ? prev.cnOrigins : prev.globalOrigins, rawOrigins);
      mergeUnique(prev.mergedGenreIds, rawGenreIds);
    }
  }
  const movieEntries = [], tvBrandNew = [], tvReturning = [];
  for (const e of mergedByUid.values()) {
    if (e.mediaType === "movie") movieEntries.push(e);
    else {
      e.effectiveDiscOrigins = e.globalOrigins.length > 0 ? e.globalOrigins : e.cnOrigins;
      e.rawLooksCn = e.effectiveDiscOrigins.some((c) => UPCOMING_CN_REGIONS.has(c));
      (e.isBrandNew ? tvBrandNew : tvReturning).push(e);
    }
  }
  const cmpPool = (a, b) => (b.pop - a.pop) || (a.numId - b.numId);
  movieEntries.sort(cmpPool); tvBrandNew.sort(cmpPool); tvReturning.sort(cmpPool);
  return { movieEntries, tvBrandNew, tvReturning };
}

function pickBalancedPair(bnArr, retArr, limit, bnCap, retCap) {
  const out = [];
  let iB = 0, iR = 0;
  while (iB < bnArr.length && iB < bnCap && out.length < limit) out.push(bnArr[iB++]);
  while (iR < retArr.length && iR < retCap && out.length < limit) out.push(retArr[iR++]);
  while (iB < bnArr.length && out.length < limit) out.push(bnArr[iB++]);
  while (iR < retArr.length && out.length < limit) out.push(retArr[iR++]);
  return out;
}

function toUpcomingDetailCandidates(pickedEntries) {
  return pickedEntries.map((entry) => ({
    raw: entry.raw,
    mediaType: entry.mediaType,
    numId: entry.numId,
    pop: entry.pop,
    isBrandNew: !!entry.isBrandNew,
    effectiveDiscOrigins: entry.effectiveDiscOrigins,
    mergedGenreIds: entry.mergedGenreIds,
    title: entry.mediaType === "tv" ? (entry.raw.name || entry.raw.original_name || "") : (entry.raw.title || entry.raw.original_title || ""),
    orig: entry.mediaType === "tv" ? (entry.raw.original_name || "") : (entry.raw.original_title || ""),
    prePop: entry.pop
  }));
}

function compareUpcomingMapped(a, b, descDate) {
  if (a._sortDate !== b._sortDate) {
    return descDate ? (a._sortDate > b._sortDate ? -1 : 1) : (a._sortDate < b._sortDate ? -1 : 1);
  }
  return (b._pop - a._pop) || (a._mediaType !== b._mediaType ? (a._mediaType === "movie" ? -1 : 1) : (a._numId - b._numId));
}

function resolveFuturePremiereDate(c, det, regionMode, today, tomorrow, futureEnd) {
  if (!det) return "";
  if (c.mediaType === "movie") {
    const d = normalizeValidISODate(det.releaseDate) || normalizeValidISODate(c.raw.release_date);
    return (d && d >= tomorrow && d <= futureEnd) ? d : "";
  }
  if (det.isCanceled || det.hasSpecialOnly) return "";
  if (regionMode !== "all") {
    if (classifyUpcomingDramaRegion(c.raw, det, c.effectiveDiscOrigins) !== regionMode) return "";
    if ((det.genreIds || []).includes(16) || (c.mergedGenreIds || []).includes(16)) return "";
  }
  const detFirstAir = normalizeValidISODate(det.firstAirDate);
  const detPrem = normalizeValidISODate(det.rawUpcomingPremiereDate !== undefined ? det.rawUpcomingPremiereDate : det.upcomingPremiereDate);
  const hasRawEvidence = det.rawHasDetailScheduleEvidence !== undefined ? det.rawHasDetailScheduleEvidence : det.hasDetailScheduleEvidence;
  if (detFirstAir && detFirstAir > today) return (detFirstAir >= tomorrow && detFirstAir <= futureEnd) ? detFirstAir : "";
  if (detFirstAir && detFirstAir <= today) return (detPrem && detPrem >= tomorrow && detPrem <= futureEnd) ? detPrem : "";
  if (detPrem) return (detPrem >= tomorrow && detPrem <= futureEnd) ? detPrem : "";
  if (!hasRawEvidence && c.isBrandNew) {
    const rawFirstAir = normalizeValidISODate(c.raw.first_air_date);
    if (rawFirstAir && rawFirstAir >= tomorrow && rawFirstAir <= futureEnd) return rawFirstAir;
  }
  return "";
}

function resolveRecentPremiereDate(c, det, regionMode, recentStart, today) {
  if (!det) return "";
  if (c.mediaType === "movie") {
    const d = normalizeValidISODate(det.releaseDate) || normalizeValidISODate(c.raw.release_date);
    return (d && d >= recentStart && d <= today) ? d : "";
  }
  if (det.isCanceled || det.hasSpecialOnly) return "";
  if (regionMode !== "all") {
    if (classifyUpcomingDramaRegion(c.raw, det, c.effectiveDiscOrigins) !== regionMode) return "";
    if ((det.genreIds || []).includes(16) || (c.mergedGenreIds || []).includes(16)) return "";
  }
  const seasonsMeta = Array.isArray(det.seasonsMeta) ? det.seasonsMeta : [];
  const detFirstAir = normalizeValidISODate(det.firstAirDate);
  if (detFirstAir && detFirstAir > today) return "";

  const rawAiredList = Array.isArray(det.airedRegularEps)
    ? det.airedRegularEps
    : (det.airedEp ? [det.airedEp] : []);
  const airedEps = rawAiredList.filter((e) => e && e.airDate && e.airDate <= today);
  const getAiredE1 = (sn) => airedEps.find((e) => e.season === sn && e.episode === 1) || null;
  const getSeasonRawAir = (s) => normalizeValidISODate(s && (s.rawAirDate !== undefined ? s.rawAirDate : s.airDate));
  const hasFutureE1ForSeason = (sn) => !!(
    (det.nextSeason === sn && det.nextEpisodeNumber === 1 && det.nextAirDate && det.nextAirDate > today)
    || (det.futureEpConflict && det.futureEpConflict.season === sn && det.futureEpConflict.episode === 1)
  );

  let bestDate = "";
  const consider = (d) => {
    if (d && d >= recentStart && d <= today && (!bestDate || d > bestDate)) bestDate = d;
  };
  const s1Meta = seasonsMeta.find((s) => s && s.seasonNumber === 1);
  const s1Air = getSeasonRawAir(s1Meta);
  const s1E1 = getAiredE1(1);
  const s1Aired = airedEps.filter((e) => e.season === 1);
  const s1Conflict = hasFutureE1ForSeason(1)
    || !!(s1Air && (s1Air > today || s1Air < recentStart))
    || !!(s1Meta && s1Meta.episodeCount === 0 && !airedEps.length && det.futureEpConflict && det.futureEpConflict.season === 1)
    || !!(s1E1 && s1E1.airDate < recentStart)
    || s1Aired.some((e) => e.airDate < (detFirstAir || s1Air || ""));
  if (detFirstAir && detFirstAir >= recentStart && detFirstAir <= today) {
    if (!s1Conflict) consider(detFirstAir);
  } else if (!detFirstAir && !s1Conflict) {
    if (s1Air && s1Air >= recentStart && s1Air <= today && ((s1Meta && s1Meta.episodeCount > 0) || airedEps.some((e) => e.season >= 1))) {
      consider(s1Air);
    } else if (!s1Air && s1E1) {
      consider(s1E1.airDate);
    }
  }
  for (const s of seasonsMeta) {
    if (!s || s.seasonNumber < 2) continue;
    const sAir = getSeasonRawAir(s);
    const sE1 = getAiredE1(s.seasonNumber);
    const sAired = airedEps.filter((e) => e.season === s.seasonNumber);
    if (hasFutureE1ForSeason(s.seasonNumber)) continue;
    if (sAir && sAir > today) continue;
    if (sE1 && sE1.airDate < recentStart) continue;
    if (sAir && sAired.some((e) => e.episode > 1 && e.airDate < sAir)) continue;
    if (sAir && sAir >= recentStart && sAir <= today) {
      if (s.episodeCount > 0 || airedEps.some((e) => e.season >= s.seasonNumber)) consider(sAir);
    } else if (!sAir && sE1) {
      consider(sE1.airDate);
    }
  }
  for (const e of airedEps) {
    if (e.season >= 2 && e.episode === 1 && !hasFutureE1ForSeason(e.season) && !seasonsMeta.some((s) => s && s.seasonNumber === e.season)) {
      consider(e.airDate);
    }
  }
  const hasRawEvidence = det.rawHasDetailScheduleEvidence !== undefined ? det.rawHasDetailScheduleEvidence : det.hasDetailScheduleEvidence;
  if (!bestDate && !detFirstAir && !hasRawEvidence && c.isBrandNew) {
    const rawFirstAir = normalizeValidISODate(c.raw.first_air_date);
    consider(rawFirstAir);
  }
  return bestDate;
}

function buildUpcomingDiscoverTasks(wantMovie, wantTv, regionMode, tvWithoutGenres, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites) {
  const tasks = [];
  if (wantMovie) tasks.push(fetchUpcomingDiscoverTrack(
    "movie",
    { language: "zh-CN", include_adult: false, sort_by: "popularity.desc", "primary_release_date.gte": winStart, "primary_release_date.lte": winEnd },
    false, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites
  ));
  if (wantTv) {
    const mkTv = (dateKey, withOrigin) => ({
      language: "zh-CN", include_adult: false, sort_by: "popularity.desc", without_genres: tvWithoutGenres,
      [`${dateKey}.gte`]: winStart, [`${dateKey}.lte`]: winEnd, ...(withOrigin ? { with_origin_country: withOrigin } : null)
    });
    if (regionMode === "cn") {
      tasks.push(
        fetchUpcomingDiscoverTrack("tv", mkTv("first_air_date", "CN|HK|TW|MO"), true, true, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites),
        fetchUpcomingDiscoverTrack("tv", mkTv("air_date", "CN|HK|TW|MO"), false, true, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites)
      );
    }
    tasks.push(
      fetchUpcomingDiscoverTrack("tv", mkTv("first_air_date", ""), true, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites),
      fetchUpcomingDiscoverTrack("tv", mkTv("air_date", ""), false, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites)
    );
  }
  return tasks;
}

async function queryUpcomingReleases(options) {
  const regionMode = parseSafeEnum(options && options.regionMode, ["all", "cn", "overseas"], "all");
  const mediaType = regionMode === "all" ? parseSafeEnum(options && options.mediaType, ["all", "movie", "tv"], "all") : "tv";
  const tvWithoutGenres = regionMode === "all" ? "10763,10766,10764,10767" : "16,10764,10767,10766,10763";
  const catKey = regionMode === "cn" ? "upcomingCnDrama" : (regionMode === "overseas" ? "upcomingOverseasDrama" : "upcoming");
  const catTier = resolveCategoryTier(catKey, options);
  const daysRaw = (options && options.daysAhead != null) ? String(options.daysAhead).trim() : "45";
  const daysAhead = (daysRaw === "30" || daysRaw === "45" || daysRaw === "90") ? parseInt(daysRaw, 10) : 45;
  const recentRaw = (options && options.recentDays != null) ? String(options.recentDays).trim() : "15";
  const recentDays = (recentRaw === "0" || recentRaw === "15" || recentRaw === "30") ? parseInt(recentRaw, 10) : 15;

  const isMixed = mediaType === "all", futureMaxItems = isMixed ? 40 : 32, recentMaxItems = recentDays > 0 ? 16 : 0;
  const totalMaxItems = futureMaxItems + recentMaxItems;
  const page = parseUpcomingPage(options && options.page);
  if (page > Math.ceil(totalMaxItems / 16)) return [];
  const pageStart = (page - 1) * 16, pageEnd = page * 16;

  const today = todayISO(), yest = shiftDateISO(today, -1), tomorrow = shiftDateISO(today, 1), futureEnd = shiftDateISO(today, daysAhead);
  const recentStart = recentDays > 0 ? shiftDateISO(today, -(recentDays - 1)) : "";
  const wantMovie = (mediaType === "all" || mediaType === "movie"), wantTv = (mediaType === "all" || mediaType === "tv");
  const poolFlightKey = `upcoming:v2:${regionMode}:${mediaType}:d${daysAhead}:${today}`;

  const loadFuturePool = async () => {
    const catCached = CATEGORY_CACHE.get(poolFlightKey);
    if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;
    const flightState = acquireCategoryFlight(poolFlightKey, catTier);
    return dedupeFlight(poolFlightKey, async () => {
      try {
        const pendingTrackCacheWrites = [];
        const outcomes = await Promise.all(buildUpcomingDiscoverTasks(
          wantMovie, wantTv, regionMode, tvWithoutGenres, today, tomorrow, futureEnd, 2, flightState, pendingTrackCacheWrites
        ));
        const anyListOk = outcomes.some((o) => o && o.anyOk), hadDiscoverFailure = outcomes.some((o) => !o || o.hadFailure);
        const { movieEntries, tvBrandNew, tvReturning } = mergeUpcomingDiscoverOutcomes(outcomes, tomorrow, futureEnd);

        let pickedEntries = [];
        if (isMixed) {
          const take = (arr, n, used) => { const r = arr.slice(used, used + n); pickedEntries.push(...r); return used + r.length; };
          const uM = take(movieEntries, 10, 0), uB = take(tvBrandNew, 10, 0), uR = take(tvReturning, 20, 0);
          if (pickedEntries.length < futureMaxItems) take(tvReturning, futureMaxItems - pickedEntries.length, uR);
          if (pickedEntries.length < futureMaxItems) take(tvBrandNew, futureMaxItems - pickedEntries.length, uB);
          if (pickedEntries.length < futureMaxItems) take(movieEntries, futureMaxItems - pickedEntries.length, uM);
        } else if (regionMode === "cn" || regionMode === "overseas") {
          const isPrim = regionMode === "cn" ? ((e) => !!(e.fromCnTrack || e.rawLooksCn)) : ((e) => !e.rawLooksCn);
          const primPicked = pickBalancedPair(tvBrandNew.filter(isPrim), tvReturning.filter(isPrim), futureMaxItems, 16, 16);
          const secBudget = Math.max(futureMaxItems - primPicked.length, 8), secHalf = Math.ceil(secBudget / 2);
          pickedEntries = primPicked.concat(pickBalancedPair(
            tvBrandNew.filter((e) => !isPrim(e)), tvReturning.filter((e) => !isPrim(e)), secBudget, secHalf, secBudget - secHalf
          ));
        } else if (wantTv) {
          pickedEntries = pickBalancedPair(tvBrandNew, tvReturning, futureMaxItems, 16, 16);
        } else {
          pickedEntries = movieEntries.slice(0, futureMaxItems);
        }

        const qualified = []; let hadNullDetail = false;
        if (pickedEntries.length > 0) {
          const cands = toUpcomingDetailCandidates(pickedEntries);
          const dets = await fetchDetailsForCandidates(cands, flightState, { skipSeasonScan: true, today });
          for (let i = 0; i < cands.length; i++) {
            if (!dets[i]) { hadNullDetail = true; continue; }
            const upDate = resolveFuturePremiereDate(cands[i], dets[i], regionMode, today, tomorrow, futureEnd);
            if (upDate) qualified.push({ c: cands[i], det: dets[i], upDate });
          }
        }

        if (!anyListOk || hadDiscoverFailure || hadNullDetail) throw new Error(formatUpstreamFailMessage("TMDB 定档片单请求失败"));
        const mapped = qualified.map(({ c, det, upDate }) => ({
          built: buildVideoItem(c, c.mediaType, det, null, { upcomingMode: true, upcomingDate: upDate, platformTag: c.mediaType === "tv" ? resolveTvStreamingPlatformLabel(det) : "", isMixed, catKey, today, yest, tomorrow }),
          _sortDate: upDate, _pop: Number.isFinite(Number(c.raw.popularity)) ? Number(c.raw.popularity) : 0, _mediaType: c.mediaType, _numId: c.numId
        })).sort((a, b) => compareUpcomingMapped(a, b, false));

        const fullItems = mapped.slice(0, futureMaxItems).map((e) => e.built.item);
        for (const w of pendingTrackCacheWrites) cacheSet(UPCOMING_DISCOVER_CACHE, w.key, w.list, CATEGORY_TTL_MS);
        if (fullItems.length > 0) mapSetBounded(CATEGORY_CACHE, poolFlightKey, { ts: Date.now(), ttl: CATEGORY_TTL_MS, value: fullItems }, 120);
        return fullItems;
      } finally {
        releaseCategoryFlight(poolFlightKey, flightState);
      }
    });
  };

  const futureItems = await loadFuturePool();
  if (recentDays === 0 || futureItems.length >= pageEnd) return futureItems.slice(pageStart, pageEnd);
  if (futureItems.length + recentMaxItems <= pageStart) return [];

  const recentPoolKey = `upcoming:recent:v1:${regionMode}:${mediaType}:r${recentDays}:${today}`;
  const loadRecentPool = async () => {
    const recCached = CATEGORY_CACHE.get(recentPoolKey);
    if (recCached && (Date.now() - recCached.ts) < (recCached.ttl || CATEGORY_TTL_MS)) return recCached.value;
    const recentFlightState = acquireCategoryFlight(recentPoolKey, catTier);
    return dedupeFlight(recentPoolKey, async () => {
      try {
        const pendingTrackCacheWrites = [];
        const outcomes = await Promise.all(buildUpcomingDiscoverTasks(
          wantMovie, wantTv, regionMode, tvWithoutGenres, today, recentStart, today, 1, recentFlightState, pendingTrackCacheWrites
        ));
        const anyListOk = outcomes.some((o) => o && o.anyOk), hadDiscoverFailure = outcomes.some((o) => !o || o.hadFailure);
        const { movieEntries, tvBrandNew, tvReturning } = mergeUpcomingDiscoverOutcomes(outcomes, recentStart, today);

        const RECENT_DETAIL_BUDGET = 16;
        let pickedEntries = [];
        if (isMixed) {
          const takeFrom = (arr, limit, used) => {
            const r = arr.slice(used, used + limit);
            pickedEntries.push(...r);
            return used + r.length;
          };
          let uM = takeFrom(movieEntries, 6, 0), uB = takeFrom(tvBrandNew, 5, 0), uR = takeFrom(tvReturning, 5, 0);
          if (pickedEntries.length < RECENT_DETAIL_BUDGET) uB = takeFrom(tvBrandNew, RECENT_DETAIL_BUDGET - pickedEntries.length, uB);
          if (pickedEntries.length < RECENT_DETAIL_BUDGET) uM = takeFrom(movieEntries, RECENT_DETAIL_BUDGET - pickedEntries.length, uM);
          if (pickedEntries.length < RECENT_DETAIL_BUDGET) takeFrom(tvReturning, RECENT_DETAIL_BUDGET - pickedEntries.length, uR);
        } else if (regionMode === "cn" || regionMode === "overseas") {
          const isPrim = regionMode === "cn" ? ((e) => !!(e.fromCnTrack || e.rawLooksCn)) : ((e) => !e.rawLooksCn);
          const primPoolBn = tvBrandNew.filter(isPrim), primPoolRet = tvReturning.filter(isPrim);
          const secPoolBn = tvBrandNew.filter((e) => !isPrim(e)), secPoolRet = tvReturning.filter((e) => !isPrim(e));
          const primTarget = Math.min(12, primPoolBn.length + primPoolRet.length);
          const secTarget = Math.min(RECENT_DETAIL_BUDGET - primTarget, secPoolBn.length + secPoolRet.length);
          const primFinalCap = RECENT_DETAIL_BUDGET - secTarget;
          const primBnCap = Math.ceil(primFinalCap / 2), primRetCap = primFinalCap - primBnCap;
          const secBnCap = Math.ceil(secTarget / 2), secRetCap = secTarget - secBnCap;
          pickedEntries = pickBalancedPair(primPoolBn, primPoolRet, primFinalCap, primBnCap, primRetCap)
            .concat(pickBalancedPair(secPoolBn, secPoolRet, secTarget, secBnCap, secRetCap));
        } else if (wantTv) {
          pickedEntries = pickBalancedPair(tvBrandNew, tvReturning, RECENT_DETAIL_BUDGET, 8, 8);
        } else {
          pickedEntries = movieEntries.slice(0, RECENT_DETAIL_BUDGET);
        }

        const qualified = []; let hadNullDetail = false;
        if (pickedEntries.length > 0) {
          const cands = toUpcomingDetailCandidates(pickedEntries);
          const dets = await fetchDetailsForCandidates(cands, recentFlightState, { skipSeasonScan: true, today });
          for (let i = 0; i < cands.length; i++) {
            if (!dets[i]) { hadNullDetail = true; continue; }
            const recentDate = resolveRecentPremiereDate(cands[i], dets[i], regionMode, recentStart, today);
            if (recentDate) qualified.push({ c: cands[i], det: dets[i], recentDate });
          }
        }

        if (!anyListOk || hadDiscoverFailure || hadNullDetail) throw new Error(formatUpstreamFailMessage("TMDB 近期已播片单请求失败"));
        const mapped = qualified.map(({ c, det, recentDate }) => ({
          built: buildVideoItem(c, c.mediaType, det, null, { upcomingMode: true, recentReleaseMode: true, upcomingDate: recentDate, platformTag: c.mediaType === "tv" ? resolveTvStreamingPlatformLabel(det) : "", isMixed, catKey, today, yest, tomorrow }),
          _sortDate: recentDate, _pop: Number.isFinite(Number(c.raw.popularity)) ? Number(c.raw.popularity) : 0, _mediaType: c.mediaType, _numId: c.numId
        })).sort((a, b) => compareUpcomingMapped(a, b, true));

        const recentItems = mapped.slice(0, recentMaxItems).map((e) => e.built.item);
        for (const w of pendingTrackCacheWrites) cacheSet(UPCOMING_DISCOVER_CACHE, w.key, w.list, CATEGORY_TTL_MS);
        if (recentItems.length > 0) mapSetBounded(CATEGORY_CACHE, recentPoolKey, { ts: Date.now(), ttl: CATEGORY_TTL_MS, value: recentItems }, 120);
        return recentItems;
      } finally {
        releaseCategoryFlight(recentPoolKey, recentFlightState);
      }
    });
  };

  const futureSlice = futureItems.slice(pageStart, pageEnd);
  let recentItems = [];
  try {
    recentItems = await loadRecentPool();
  } catch (err) {
    if (futureSlice.length > 0) return futureSlice;
    throw err;
  }
  const futureUids = new Set(futureItems.map((it) => makeMediaUid(it.mediaType, it.id)));
  const dedupedRecent = recentItems.filter((it) => !futureUids.has(makeMediaUid(it.mediaType, it.id)));
  return futureItems.concat(dedupedRecent).slice(pageStart, pageEnd);
}

function resolveMovieReleaseEvent(det, region, releaseType, winStart, winEnd, pickLatest) {
  if (!det || !det.releaseDatesValid || !det.releaseEvents) return null;
  const reg = Object.prototype.hasOwnProperty.call(det.releaseEvents, region) ? det.releaseEvents[region] : null;
  const list = reg ? (releaseType === 5 ? reg.p : reg.d) : null;
  if (!Array.isArray(list) || !list.length) return null;
  let picked = null;
  for (const ev of list) {
    if (!ev || !ev.date || ev.date < winStart || ev.date > winEnd) continue;
    if (!picked || (pickLatest ? ev.date > picked.date : ev.date < picked.date)) picked = ev;
  }
  return picked;
}

const BILI_TIMELINE_MATCH_CAP = 6;

async function queryStreamingReleases(options) {
  const mediaType = parseSafeEnum((options && (options.mediaType !== undefined ? options.mediaType : options.media_type)), ["all", "movie", "tv", "physical"], "all");
  const rawPlatform = parseSafeEnum(options && options.platform, ["all", "nf", "it", "amz", "bilibili"], "all");
  const platform = mediaType === "tv" ? rawPlatform : "all";
  const rawRegion = parseSafeEnum(options && options.region, STREAMING_REGIONS, "US");
  const region = mediaType === "tv" ? "US" : rawRegion;
  const daysRaw = (options && options.daysAhead != null) ? String(options.daysAhead).trim() : "30";
  const daysAhead = (daysRaw === "14" || daysRaw === "30" || daysRaw === "60") ? parseInt(daysRaw, 10) : 30;
  const recentRaw = (options && options.recentDays != null) ? String(options.recentDays).trim() : "15";
  const recentDays = (recentRaw === "0" || recentRaw === "15" || recentRaw === "30") ? parseInt(recentRaw, 10) : 15;

  const isMixed = mediaType === "all", isPhysical = mediaType === "physical";
  const wantMovie = mediaType !== "tv", wantTv = isMixed || mediaType === "tv";
  const movieReleaseType = isPhysical ? 5 : 4, movieStreamingKind = isPhysical ? "physical" : "digital";
  const tvNetworksParam = platform === "all" ? STREAMING_ALL_TV_NETWORKS : STREAMING_TV_NETWORKS[platform];
  const useBilibiliTimeline = (mediaType === "tv" && platform === "bilibili");
  const catKey = "streamingReleases", catTier = resolveCategoryTier(catKey, options);

  const wantRecent = recentDays > 0;
  const futureMaxItems = isMixed ? 40 : 32, recentMaxItems = wantRecent ? 16 : 0;
  const page = parseUpcomingPage(options && options.page);
  if (page > Math.ceil((futureMaxItems + recentMaxItems) / 16)) return [];
  const pageStart = (page - 1) * 16, pageEnd = page * 16;

  const today = todayISO(), yest = shiftDateISO(today, -1), tomorrow = shiftDateISO(today, 1);
  const futureEnd = shiftDateISO(today, daysAhead);
  const recentStart = wantRecent ? shiftDateISO(today, -(recentDays - 1)) : "";

  let biliSnapProm = null;
  const getBiliSnapshot = (flightState) => {
    if (!useBilibiliTimeline) return Promise.resolve(null);
    if (biliSnapProm) return biliSnapProm;
    const snapCacheKey = `bili_tl_res:v1:${today}:d${daysAhead}:r${recentDays}`;
    const snapCached = cacheGet(BILIBILI_TIMELINE_CACHE, snapCacheKey);
    if (snapCached.hit && snapCached.value) {
      biliSnapProm = Promise.resolve(snapCached.value);
      return biliSnapProm;
    }
    const snapFlightKey = `f_${snapCacheKey}`;
    registerFlightCaller(snapFlightKey, () => flightState.tier * 10 + 1, CN_PLATFORM_SEM, flightState.childFlights);
    biliSnapProm = dedupeFlight(snapFlightKey, async () => {
      const recheck = cacheGet(BILIBILI_TIMELINE_CACHE, snapCacheKey);
      if (recheck.hit && recheck.value) return recheck.value;
      const biliRes = await fetchBilibiliPremiereTimeline(today, () => readFlightPriority(snapFlightKey, flightState.tier * 10 + 1), flightState.childFlights);
      const byTitle = new Map();
      for (const item of (biliRes && Array.isArray(biliRes.items)) ? biliRes.items : []) {
        if (!item || !item.date) continue;
        const dk = buildPlatformEntryDedupKey("tv", item.cleanTitle || item.title);
        const prev = byTitle.get(dk);
        if (!prev || item.date < prev.date) byTitle.set(dk, { ...item, _dk: dk });
      }
      const allTimelineItems = Array.from(byTitle.values());
      const futureCands = allTimelineItems
        .filter((it) => it.date >= tomorrow && it.date <= futureEnd)
        .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : (a._dk < b._dk ? -1 : (a._dk > b._dk ? 1 : 0))));
      const recentCands = wantRecent
        ? allTimelineItems
          .filter((it) => it.date >= recentStart && it.date <= today)
          .sort((a, b) => (a.date !== b.date ? (a.date > b.date ? -1 : 1) : (a._dk < b._dk ? -1 : (a._dk > b._dk ? 1 : 0))))
        : [];
      const selectedCands = wantRecent
        ? pickBalancedPair(futureCands, recentCands, BILI_TIMELINE_MATCH_CAP, 3, 3)
        : futureCands.slice(0, BILI_TIMELINE_MATCH_CAP);

      let biliMatchFailed = false;
      const verifiedList = [];
      const resolvedBili = await mapWithConcurrency(selectedCands, 3, async (bc) => {
        const mRes = await resolvePlatformEntryTracked(
          { title: bc.title, year: bc.date.slice(0, 4), mediaTypeHint: "tv", isAnime: true, isVariety: false },
          () => readFlightPriority(snapFlightKey, flightState.tier * 10 + 1),
          { childFlights: flightState.childFlights, singleQuery: true }
        );
        if (!mRes || mRes.failed) return { bc, failed: true, match: null, det: null };
        if (!mRes.match || !mRes.match.raw || !mRes.match.raw.id) return { bc, failed: false, match: null, det: null };
        const det = await fetchTvDetailInfo(mRes.match.raw.id, {
          skipSeasonScan: true, today, priority: () => readFlightPriority(snapFlightKey, flightState.tier * 10 + 1), childFlights: flightState.childFlights
        });
        if (!det) return { bc, failed: true, match: mRes.match, det: null };
        return { bc, failed: false, match: mRes.match, det };
      });
      for (const rb of resolvedBili) {
        if (!rb) continue;
        if (rb.failed) { biliMatchFailed = true; continue; }
        if (!rb.match || !rb.det) continue;
        const raw = rb.match.raw, numId = parseStrictPosInt(raw.id), det = rb.det, bcDate = rb.bc.date;
        if (!numId || !(raw.poster_path || raw.backdrop_path || det.cleanPoster || det.cleanBackdrop)) continue;
        if (det.isCanceled || det.hasSpecialOnly) continue;
        if (det.isEnded && det.airDate && daysBetweenISO(det.airDate, bcDate) > 90) continue;
        const candObj = {
          raw, mediaType: "tv", numId,
          pop: Number.isFinite(Number(raw.popularity)) ? Number(raw.popularity) : 0,
          title: raw.name || raw.original_name || rb.bc.title,
          orig: raw.original_name || "",
          prePop: Number.isFinite(Number(raw.popularity)) ? Number(raw.popularity) : 0
        };
        verifiedList.push({ numId, uid: makeMediaUid("tv", numId), c: candObj, det, eventDate: bcDate });
      }
      const snap = {
        ok: !!(biliRes && biliRes.ok),
        complete: !!(biliRes && biliRes.complete),
        expiresAt: (biliRes && typeof biliRes.expiresAt === "number" && isFinite(biliRes.expiresAt)) ? biliRes.expiresAt : 0,
        biliMatchFailed,
        verifiedList,
        allTimelineItems
      };
      if (snap.complete && !snap.biliMatchFailed) cacheSet(BILIBILI_TIMELINE_CACHE, snapCacheKey, snap, CATEGORY_TTL_MS);
      return snap;
    });
    return biliSnapProm;
  };

  const buildMappedEntry = (c, det, eventDate, platformTag, streamingKind, targetRecent) => ({
    item: buildVideoItem(c, c.mediaType, det, null, {
      upcomingMode: true, recentReleaseMode: targetRecent, upcomingDate: eventDate,
      platformTag, streamingKind, isMixed, catKey, today, yest, tomorrow
    }).item,
    _sortDate: eventDate,
    _pop: Number.isFinite(Number(c.raw.popularity)) ? Number(c.raw.popularity) : 0,
    _mediaType: c.mediaType,
    _numId: c.numId
  });

  const getPoolKey = (isRecent) => isRecent
    ? `streaming:recent:v1:${mediaType}:${platform}:${region}:r${recentDays}${useBilibiliTimeline ? `:d${daysAhead}` : ""}:${today}`
    : `streaming:v1:${mediaType}:${platform}:${region}:d${daysAhead}:${today}${useBilibiliTimeline && wantRecent ? `:r${recentDays}:bfr` : ""}`;

  const loadPool = async (isRecent) => {
    const poolKey = getPoolKey(isRecent);
    const catCached = CATEGORY_CACHE.get(poolKey);
    if (catCached && (Date.now() - catCached.ts) < (catCached.ttl || CATEGORY_TTL_MS)) return catCached.value;
    const winStart = isRecent ? recentStart : tomorrow, winEnd = isRecent ? today : futureEnd;
    const maxPages = isRecent ? 1 : 2, poolLimit = isRecent ? recentMaxItems : futureMaxItems;
    const flightState = acquireCategoryFlight(poolKey, catTier);

    return dedupeFlight(poolKey, async () => {
      try {
        const pendingTrackCacheWrites = [], tasks = [];
        if (wantMovie) tasks.push(fetchUpcomingDiscoverTrack(
          "movie",
          {
            language: "zh-CN", include_adult: false, sort_by: "popularity.desc",
            region, with_release_type: movieReleaseType,
            "release_date.gte": winStart, "release_date.lte": winEnd
          },
          false, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites
        ));
        if (wantTv) {
          const mkTv = (dateKey) => ({
            language: "zh-CN", include_adult: false, sort_by: "popularity.desc",
            with_networks: tvNetworksParam, without_genres: "10763,10766,10764,10767",
            [`${dateKey}.gte`]: winStart, [`${dateKey}.lte`]: winEnd
          });
          tasks.push(
            fetchUpcomingDiscoverTrack("tv", mkTv("first_air_date"), true, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites),
            fetchUpcomingDiscoverTrack("tv", mkTv("air_date"), false, false, today, winStart, winEnd, maxPages, flightState, pendingTrackCacheWrites)
          );
        }

        const [outcomes, biliSnap] = await Promise.all([Promise.all(tasks), getBiliSnapshot(flightState)]);
        const anyListOk = outcomes.some((o) => o && o.anyOk), hadDiscoverFailure = outcomes.some((o) => !o || o.hadFailure);
        const { movieEntries, tvBrandNew, tvReturning } = mergeUpcomingDiscoverOutcomes(outcomes, winStart, winEnd);

        let pickedEntries = [];
        if (isMixed) {
          const take = (arr, n, used) => { const r = arr.slice(used, used + n); pickedEntries.push(...r); return used + r.length; };
          const mvCap = isRecent ? 8 : 20, bnCap = isRecent ? 4 : 10, retCap = isRecent ? 4 : 10;
          const uM = take(movieEntries, mvCap, 0), uB = take(tvBrandNew, bnCap, 0), uR = take(tvReturning, retCap, 0);
          if (pickedEntries.length < poolLimit) take(movieEntries, poolLimit - pickedEntries.length, uM);
          if (pickedEntries.length < poolLimit) take(tvBrandNew, poolLimit - pickedEntries.length, uB);
          if (pickedEntries.length < poolLimit) take(tvReturning, poolLimit - pickedEntries.length, uR);
        } else if (wantTv) {
          pickedEntries = pickBalancedPair(tvBrandNew, tvReturning, poolLimit, isRecent ? 8 : 16, isRecent ? 8 : 16);
        } else {
          pickedEntries = movieEntries.slice(0, poolLimit);
        }

        const qualifiedByUid = new Map();
        const rehomed = [];
        let hadNullDetail = false;
        if (pickedEntries.length > 0) {
          const cands = toUpcomingDetailCandidates(pickedEntries);
          const dets = await fetchDetailsForCandidates(cands, flightState, { skipSeasonScan: true, today, requireReleaseDates: wantMovie });
          for (let i = 0; i < cands.length; i++) {
            const c = cands[i], det = dets[i];
            if (!det || (c.mediaType === "movie" && !det.releaseDatesValid)) { hadNullDetail = true; continue; }
            if (c.mediaType === "movie") {
              const ev = resolveMovieReleaseEvent(det, region, movieReleaseType, winStart, winEnd, isRecent);
              if (ev) qualifiedByUid.set(makeMediaUid("movie", c.numId), {
                c, det, eventDate: ev.date,
                platformTag: isPhysical ? "实体版" : (ev.plat || "数字版"),
                streamingKind: movieStreamingKind
              });
            } else {
              const reqNet = platform === "all" ? "" : STREAMING_TV_NETWORKS[platform];
              const pTag = resolveTvStreamingPlatformLabel(det, platform);
              if (reqNet && (!Array.isArray(det.networkIds) || !det.networkIds.includes(reqNet))) continue;
              if (!reqNet && !pTag) continue;
              const tvDate = isRecent
                ? resolveRecentPremiereDate(c, det, "all", recentStart, today)
                : resolveFuturePremiereDate(c, det, "all", today, tomorrow, futureEnd);
              if (tvDate) qualifiedByUid.set(makeMediaUid("tv", c.numId), { c, det, eventDate: tvDate, platformTag: pTag, streamingKind: "" });
            }
          }
        }

        let biliMatchFailed = false, biliVerifiedCount = 0;
        const biliOk = !!(biliSnap && biliSnap.ok), biliComplete = !!(biliSnap && biliSnap.complete);
        if (useBilibiliTimeline && biliSnap) {
          biliMatchFailed = !!biliSnap.biliMatchFailed;
          const verifiedUids = new Set();
          for (const v of biliSnap.verifiedList) {
            verifiedUids.add(v.uid);
            if (v.eventDate >= winStart && v.eventDate <= winEnd) {
              biliVerifiedCount++;
              qualifiedByUid.set(v.uid, { c: v.c, det: v.det, eventDate: v.eventDate, platformTag: "B站", streamingKind: "" });
            } else {
              qualifiedByUid.delete(v.uid);
            }
          }
          if (biliSnap.allTimelineItems.length > 0 && qualifiedByUid.size > 0) {
            for (const [uid, entry] of Array.from(qualifiedByUid.entries())) {
              if (verifiedUids.has(uid) || !entry || entry.c.mediaType !== "tv") continue;
              const rawForMatch = {
                ...entry.c.raw,
                genre_ids: (Array.isArray(entry.c.raw.genre_ids) && entry.c.raw.genre_ids.length)
                  ? entry.c.raw.genre_ids
                  : ((entry.det && entry.det.genreIds) || [])
              };
              let matchedTl = null;
              for (const tl of biliSnap.allTimelineItems) {
                if (scorePlatformTmdbCandidate({ title: tl.title, year: tl.date.slice(0, 4), mediaTypeHint: "tv", isAnime: true, isVariety: false }, tl.cleanTitle, "tv", rawForMatch) > 0) {
                  matchedTl = tl;
                  break;
                }
              }
              if (matchedTl) {
                if (matchedTl.date >= winStart && matchedTl.date <= winEnd) {
                  entry.eventDate = matchedTl.date;
                } else {
                  qualifiedByUid.delete(uid);
                  const d = entry.det;
                  if (d && !d.isCanceled && !d.hasSpecialOnly && !(d.isEnded && d.airDate && daysBetweenISO(d.airDate, matchedTl.date) > 90)) {
                    if (!isRecent && wantRecent && matchedTl.date <= today) {
                      rehomed.push({ uid, eventDate: matchedTl.date, entry: buildMappedEntry(entry.c, d, matchedTl.date, "B站", "", true) });
                    } else if (isRecent && matchedTl.date >= tomorrow) {
                      rehomed.push({ uid, eventDate: matchedTl.date, entry: buildMappedEntry(entry.c, d, matchedTl.date, "B站", "", false) });
                    }
                  }
                }
              }
            }
          }
        }

        const hasInWindowRehomed = rehomed.some((rh) =>
          isRecent ? (rh.eventDate >= tomorrow && rh.eventDate <= futureEnd)
                   : (wantRecent && rh.eventDate >= recentStart && rh.eventDate <= today));
        const tmdbFailed = !anyListOk || hadDiscoverFailure || hadNullDetail;
        if (!useBilibiliTimeline) {
          if (tmdbFailed) throw new Error(formatUpstreamFailMessage(isRecent ? "TMDB 近期已上线片单请求失败" : "TMDB 流媒体上线片单请求失败"));
        } else if (tmdbFailed && (!biliOk || biliVerifiedCount === 0) && !hasInWindowRehomed) {
          throw new Error(formatUpstreamFailMessage(isRecent ? "TMDB/B站 近期已上线片单请求失败" : "TMDB/B站 流媒体上线片单请求失败"));
        }

        const mapped = Array.from(qualifiedByUid.values())
          .map(({ c, det, eventDate, platformTag, streamingKind }) =>
            buildMappedEntry(c, det, eventDate, platformTag, streamingKind, isRecent))
          .sort((a, b) => compareUpcomingMapped(a, b, isRecent));

        const mappedEntries = mapped.slice(0, poolLimit);
        if (!tmdbFailed) for (const w of pendingTrackCacheWrites) cacheSet(UPCOMING_DISCOVER_CACHE, w.key, w.list, CATEGORY_TTL_MS);
        const degraded = tmdbFailed || (useBilibiliTimeline && (!biliComplete || biliMatchFailed));
        let poolTtl = degraded ? DEGRADED_CATEGORY_TTL_MS : CATEGORY_TTL_MS;
        if (degraded && useBilibiliTimeline && biliSnap && !biliComplete && biliSnap.expiresAt > 0) {
          poolTtl = Math.min(poolTtl, Math.max(0, biliSnap.expiresAt - Date.now()));
        }
        const poolResult = { mapped: mappedEntries, rehomed };
        if ((mappedEntries.length > 0 || rehomed.length > 0) && poolTtl > 0) {
          mapSetBounded(CATEGORY_CACHE, poolKey, { ts: Date.now(), ttl: poolTtl, value: poolResult }, 120);
        }
        return poolResult;
      } finally {
        releaseCategoryFlight(poolKey, flightState);
      }
    });
  };

  const stitchPools = (futureRes, recentRes) => {
    const futureMapped = (futureRes && Array.isArray(futureRes.mapped)) ? futureRes.mapped : [];
    const futureByUid = new Map();
    for (const e of futureMapped) {
      if (e && e.item) futureByUid.set(makeMediaUid(e._mediaType, e.item.id), e);
    }
    const extraFutureByUid = new Map();
    if (recentRes && Array.isArray(recentRes.rehomed)) {
      for (const rh of recentRes.rehomed) {
        if (!rh || !rh.uid || !rh.entry || rh.eventDate < tomorrow || rh.eventDate > futureEnd || futureByUid.has(rh.uid) || extraFutureByUid.has(rh.uid)) continue;
        extraFutureByUid.set(rh.uid, rh.entry);
      }
    }
    let mergedFuture = futureMapped;
    if (extraFutureByUid.size > 0) {
      if (futureRes && futureRes.servedWithoutRecent) {
        const extraSorted = Array.from(extraFutureByUid.values()).sort((a, b) => compareUpcomingMapped(a, b, false));
        mergedFuture = futureMapped.concat(extraSorted);
      } else {
        for (const [uid, entry] of extraFutureByUid.entries()) futureByUid.set(uid, entry);
        mergedFuture = Array.from(futureByUid.values()).sort((a, b) => compareUpcomingMapped(a, b, false)).slice(0, futureMaxItems);
        if (futureRes) futureRes.servedWithRecent = true;
      }
    }

    const futureUids = new Set(mergedFuture.map((e) => makeMediaUid(e._mediaType, e.item.id)));
    const recentMapped = (recentRes && Array.isArray(recentRes.mapped)) ? recentRes.mapped : [];
    const recentByUid = new Map();
    for (const e of recentMapped) {
      if (!e || !e.item) continue;
      const uid = makeMediaUid(e._mediaType, e.item.id);
      if (!futureUids.has(uid)) recentByUid.set(uid, e);
    }
    let recentAdded = false;
    if (futureRes && Array.isArray(futureRes.rehomed)) {
      for (const rh of futureRes.rehomed) {
        if (!rh || !rh.uid || !rh.entry || rh.eventDate < recentStart || rh.eventDate > today || futureUids.has(rh.uid)) continue;
        recentByUid.set(rh.uid, rh.entry);
        recentAdded = true;
      }
    }
    const mergedRecent = recentAdded
      ? Array.from(recentByUid.values()).sort((a, b) => compareUpcomingMapped(a, b, true)).slice(0, recentMaxItems)
      : Array.from(recentByUid.values());
    return mergedFuture.concat(mergedRecent).slice(pageStart, pageEnd).map((e) => e.item);
  };

  if (useBilibiliTimeline && wantRecent) {
    const [futureSettled, recentSettled] = await Promise.allSettled([loadPool(false), loadPool(true)]);
    if (futureSettled.status !== "fulfilled") throw futureSettled.reason;
    const futureRes = futureSettled.value;
    if (recentSettled.status !== "fulfilled") {
      const futureSlice = ((futureRes && Array.isArray(futureRes.mapped)) ? futureRes.mapped : []).slice(pageStart, pageEnd).map((e) => e.item);
      if (futureSlice.length > 0 && !(futureRes && futureRes.servedWithRecent)) {
        if (futureRes) futureRes.servedWithoutRecent = true;
        const futCache = CATEGORY_CACHE.get(getPoolKey(false));
        if (futCache) futCache.ttl = Math.min(futCache.ttl || CATEGORY_TTL_MS, DEGRADED_CATEGORY_TTL_MS);
        return futureSlice;
      }
      throw recentSettled.reason;
    }
    return stitchPools(futureRes, recentSettled.value);
  }

  const futureRes = await loadPool(false);
  const futureMapped = (futureRes && Array.isArray(futureRes.mapped)) ? futureRes.mapped : [];
  if (!wantRecent || futureMapped.length >= pageEnd) return futureMapped.slice(pageStart, pageEnd).map((e) => e.item);
  if (futureMapped.length + recentMaxItems <= pageStart) return [];

  const futureSlice = futureMapped.slice(pageStart, pageEnd).map((e) => e.item);
  let recentRes = null;
  try {
    recentRes = await loadPool(true);
  } catch (err) {
    if (futureSlice.length > 0) return futureSlice;
    throw err;
  }
  return stitchPools(futureRes, recentRes);
}
