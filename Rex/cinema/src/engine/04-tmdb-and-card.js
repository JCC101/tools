// ==============================================================================
// 无字封面优选、TMDB 详情/完结季校准、综合打分与 iOS/tvOS 卡片构造
// ==============================================================================
function pickBestTextlessImage(list, minWidth) {
  if (!Array.isArray(list) || !list.length) return "";
  const clean = list.filter((img) => img && img.file_path && (img.iso_639_1 === null || img.iso_639_1 === "" || img.iso_639_1 === "xx"));
  if (!clean.length) return "";
  clean.sort((a, b) => {
    const aHD = (a.width || 0) >= minWidth ? 1 : 0, bHD = (b.width || 0) >= minWidth ? 1 : 0;
    if (bHD !== aHD) return bHD - aHD;
    const scoreA = (a.vote_average || 0) * 10 + Math.min(a.vote_count || 0, 20);
    const scoreB = (b.vote_average || 0) * 10 + Math.min(b.vote_count || 0, 20);
    return scoreB !== scoreA ? scoreB - scoreA : ((b.width || 0) - (a.width || 0));
  });
  return clean[0].file_path || "";
}

function extractGenreIds(genres) {
  return Array.isArray(genres)
    ? genres.map((g) => (g && typeof g.id === "number" && isFinite(g.id) && g.id > 0) ? Math.floor(g.id) : 0).filter(Boolean)
    : [];
}

function detectCnOrigin(originCountries, prodCountries) {
  return originCountries.includes("CN") || (!originCountries.length && prodCountries.length > 0 && prodCountries.every((c) => c === "CN"));
}

function parseStrictPosInt(v) {
  if (typeof v === "number") return (Number.isSafeInteger(v) && v > 0) ? v : 0;
  if (typeof v === "string" && /^\d+$/.test(v.trim())) {
    const n = Number(v.trim());
    return (Number.isSafeInteger(n) && n > 0) ? n : 0;
  }
  return 0;
}

function isValidDetailResponse(d, reqId) {
  if (!d || typeof d !== "object" || Array.isArray(d) || d.success === false) return false;
  const numId = parseStrictPosInt(d.id), expId = parseStrictPosInt(reqId);
  return numId > 0 && expId > 0 && numId === expId;
}

function parseReleaseNotePlatformDetail(note) {
  const s = typeof note === "string" ? note.trim() : "";
  if (!s) return { plat: "", ambiguous: false };
  const matches = [];
  if (/(?:^|[^A-Za-z0-9])netflix(?=$|[^A-Za-z0-9])|网飞/i.test(s)) matches.push("NF");
  if (/(?:^|[^A-Za-z0-9])(?:apple\s*tv\+?|itunes)(?=$|[^A-Za-z0-9])/i.test(s)) matches.push("IT");
  if (/(?:^|[^A-Za-z0-9])(?:amazon(?:\s+prime)?(?:\s+video)?|prime\s+video|freevee)(?=$|[^A-Za-z0-9])/i.test(s)) matches.push("AMZ");
  if (/(?:^|[^A-Za-z0-9])(?:bilibili(?=$|[^A-Za-z0-9])|b站)|哔哩哔哩/i.test(s)) matches.push("B站");
  return matches.length === 1 ? { plat: matches[0], ambiguous: false } : { plat: "", ambiguous: matches.length > 1 };
}

function parseReleaseNotePlatform(note) {
  return parseReleaseNotePlatformDetail(note).plat;
}

function extractCompactMovieReleaseEvents(releaseDatesObj) {
  const valid = !!(releaseDatesObj && typeof releaseDatesObj === "object" && !Array.isArray(releaseDatesObj) && Array.isArray(releaseDatesObj.results));
  if (!valid) return { valid: false, events: null };
  const buckets = new Map();
  for (const regBlock of releaseDatesObj.results) {
    if (!regBlock || typeof regBlock !== "object" || Array.isArray(regBlock) || typeof regBlock.iso_3166_1 !== "string" || !regBlock.iso_3166_1.trim() || !Array.isArray(regBlock.release_dates)) {
      return { valid: false, events: null };
    }
    const region = regBlock.iso_3166_1.trim().toUpperCase();
    const keepRegion = STREAMING_REGION_SET.has(region);
    let regBucket = keepRegion ? buckets.get(region) : null;
    if (keepRegion && !regBucket) {
      regBucket = { d: new Map(), p: new Map() };
      buckets.set(region, regBucket);
    }
    for (const rd of regBlock.release_dates) {
      if (!rd || typeof rd !== "object" || Array.isArray(rd)) return { valid: false, events: null };
      if (typeof rd.type !== "number" || !Number.isInteger(rd.type) || rd.type < 1 || rd.type > 6) return { valid: false, events: null };
      if (typeof rd.release_date !== "string" || !/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(rd.release_date)) return { valid: false, events: null };
      const date = normalizeValidISODate(rd.release_date);
      if (!date) return { valid: false, events: null };
      if (rd.note !== undefined && rd.note !== null && typeof rd.note !== "string") return { valid: false, events: null };
      if (!keepRegion || (rd.type !== 4 && rd.type !== 5)) continue;
      const targetMap = rd.type === 5 ? regBucket.p : regBucket.d;
      const noteRes = rd.type === 5 ? { plat: "", ambiguous: false } : parseReleaseNotePlatformDetail(rd.note);
      const prev = targetMap.get(date);
      if (!prev) {
        targetMap.set(date, { plat: noteRes.ambiguous ? "" : noteRes.plat, conflict: noteRes.ambiguous });
      } else if (rd.type === 4) {
        if (noteRes.ambiguous || (noteRes.plat && prev.plat && prev.plat !== noteRes.plat)) {
          prev.conflict = true;
          prev.plat = "";
        } else if (noteRes.plat && !prev.plat && !prev.conflict) {
          prev.plat = noteRes.plat;
        }
      }
    }
  }
  const events = {};
  for (const [region, regBucket] of buckets.entries()) {
    const toList = (m) => Array.from(m.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : (a[0] > b[0] ? 1 : 0)))
      .map(([date, info]) => ({ date, plat: info.plat || "" }));
    const dList = toList(regBucket.d), pList = toList(regBucket.p);
    if (dList.length || pList.length) events[region] = { d: dList, p: pList };
  }
  return { valid: true, events };
}

function resolveTvStreamingPlatformLabel(det, preferredPlatform) {
  const ids = det && Array.isArray(det.networkIds) ? det.networkIds : [];
  if (!ids.length) return "";
  if (preferredPlatform && Object.prototype.hasOwnProperty.call(STREAMING_TV_NETWORKS, preferredPlatform)) {
    const prefNet = STREAMING_TV_NETWORKS[preferredPlatform];
    if (ids.includes(prefNet)) return STREAMING_NETWORK_LABELS[prefNet] || "";
  }
  for (const id of ids) {
    if (Object.prototype.hasOwnProperty.call(STREAMING_NETWORK_LABELS, id)) return STREAMING_NETWORK_LABELS[id];
  }
  return "";
}

async function fetchMovieDetailInfo(movieId, opts) {
  const key = String(movieId), requireRd = !!(opts && opts.requireReleaseDates);
  const cached = cacheGet(MOVIE_DETAIL_CACHE, key);
  if (cached.hit && (!requireRd || (cached.value && cached.value.releaseDatesValid))) return cached.value;
  const innerKey = (cached.hit && requireRd) ? `mdet_rd:${key}` : `mdet:${key}`;
  registerFlightCaller(innerKey, opts && opts.priority, TMDB_GATE, opts && opts.childFlights);
  return dedupeFlight(innerKey, async () => {
    const d = await tmdbGetSafe(
      `movie/${movieId}`,
      { language: "zh-CN", append_to_response: "external_ids,images,release_dates", include_image_language: "null" },
      4000,
      readFlightPriority(innerKey, 10),
      innerKey
    );
    if (!isValidDetailResponse(d, movieId)) return null;
    const originCountries = Array.isArray(d.origin_country) ? d.origin_country : [];
    const prodCountries = Array.isArray(d.production_countries) ? d.production_countries.map((c) => c && c.iso_3166_1).filter(Boolean) : [];
    const rdParsed = extractCompactMovieReleaseEvents(d.release_dates);
    const out = {
      imdbId: d.imdb_id || (d.external_ids && d.external_ids.imdb_id) || "",
      isCN: detectCnOrigin(originCountries, prodCountries),
      originCountries: normalizeCountryCodes(originCountries),
      productionCountries: normalizeCountryCodes(prodCountries),
      genreIds: extractGenreIds(d.genres),
      releaseDate: normalizeValidISODate(d.release_date),
      releaseDatesValid: rdParsed.valid,
      releaseEvents: rdParsed.events,
      backdropPath: d.images ? pickBestTextlessImage(d.images.backdrops, 1280) : "",
      posterPath: d.images ? pickBestTextlessImage(d.images.posters, 500) : ""
    };
    const existing = cacheGet(MOVIE_DETAIL_CACHE, key);
    if (rdParsed.valid || (!requireRd && !(existing.hit && existing.value && existing.value.releaseDatesValid))) {
      cacheSet(MOVIE_DETAIL_CACHE, key, out, CACHE_TTL_MS);
    }
    return out;
  });
}

async function fetchTvDetailInfo(tvId, opts) {
  const key = String(tvId), skipSeasonScan = !!(opts && opts.skipSeasonScan), today = (opts && normalizeValidISODate(opts.today)) || todayISO(), cacheKey = `${key}:${today}`;
  const cached = cacheGet(TV_DETAIL_CACHE, cacheKey);
  if (cached.hit) return cached.value;

  const flightKey = skipSeasonScan ? `tv_skip:${key}:${today}` : `tv:${key}:${today}`;
  registerFlightCaller(flightKey, opts && opts.priority, TMDB_GATE, opts && opts.childFlights);
  return dedupeFlight(flightKey, async () => {
    const d = await tmdbGetSafe(
      `tv/${tvId}`,
      { language: "zh-CN", append_to_response: "external_ids,images", include_image_language: "null" },
      3800,
      readFlightPriority(flightKey, 10),
      flightKey
    );
    if (!isValidDetailResponse(d, tvId)) return null;

    const originCountries = Array.isArray(d.origin_country) ? d.origin_country : [];
    const prodCountries = Array.isArray(d.production_countries) ? d.production_countries.map((c) => c && c.iso_3166_1).filter(Boolean) : [];
    const isCN = detectCnOrigin(originCountries, prodCountries);
    const imdbId = (d.external_ids && d.external_ids.imdb_id) ? d.external_ids.imdb_id : "";
    const lastEp = d.last_episode_to_air || null, nextEp = d.next_episode_to_air || null, status = String(d.status || "");
    const isEnded = (status === "Ended" || status === "Canceled");
    const lastIsRegular = !!(lastEp && typeof lastEp.season_number === "number" && lastEp.season_number > 0);
    const nextIsRegular = !!(nextEp && typeof nextEp.season_number === "number" && nextEp.season_number > 0);
    const lastEpNum = (lastEp && lastIsRegular && typeof lastEp.episode_number === "number" && lastEp.episode_number > 0) ? lastEp.episode_number : null;
    const nextEpNum = (nextEp && nextIsRegular && typeof nextEp.episode_number === "number" && nextEp.episode_number > 0) ? nextEp.episode_number : null;
    const lastEpDate = normalizeValidISODate(lastEp && lastEp.air_date), nextEpDate = normalizeValidISODate(nextEp && nextEp.air_date);
    const firstAirDate = normalizeValidISODate(d.first_air_date);
    const lastAiredRegular = (lastIsRegular && lastEpDate && lastEpDate <= today)
      ? { season: lastEp.season_number, episode: lastEpNum, airDate: lastEpDate }
      : null;
    const nextAiredRegular = (nextIsRegular && nextEpDate && nextEpDate <= today)
      ? { season: nextEp.season_number, episode: nextEpNum, airDate: nextEpDate }
      : null;
    const confirmedAiredEp = (nextAiredRegular && (!lastAiredRegular || nextAiredRegular.airDate >= lastAiredRegular.airDate))
      ? nextAiredRegular
      : lastAiredRegular;
    const airedRegularEps = [];
    if (lastAiredRegular) airedRegularEps.push(lastAiredRegular);
    if (nextAiredRegular) airedRegularEps.push(nextAiredRegular);
    let activeEp = lastEp, activeEpDate = lastEpDate;
    if (nextEp && nextEpDate && nextEpDate <= today && nextIsRegular && (!lastIsRegular || !activeEpDate || activeEpDate > today || nextEpDate >= activeEpDate)) {
      activeEp = nextEp; activeEpDate = nextEpDate;
    }

    const regularActive = (activeEp && typeof activeEp.season_number === "number" && activeEp.season_number > 0) ? activeEp : null;
    const regActiveEpNum = (regularActive && typeof regularActive.episode_number === "number" && regularActive.episode_number > 0) ? regularActive.episode_number : null;
    const regActiveDate = regularActive ? normalizeValidISODate(regularActive.air_date) : "";
    let airDate = (regularActive ? regActiveDate : "") || firstAirDate;
    let seasonNum = regularActive ? regularActive.season_number : null;
    let epNum = regActiveEpNum;
    let activeSeasonAired = !!regularActive, seasonTotal = null, forceScanSeason = false;
    const scannedFutureSeasonDates = new Map();
    const allRegularSeasons = Array.isArray(d.seasons)
      ? d.seasons.filter((s) => s && typeof s.season_number === "number" && s.season_number > 0).sort((a, b) => a.season_number - b.season_number)
      : [];
    const regularSeasons = allRegularSeasons.filter((s) => (s.episode_count || 0) > 0);
    const s1PremiereFuture = !!(nextEp && nextIsRegular && nextEpDate && nextEpDate > today && nextEp.season_number === 1 && nextEp.episode_number === 1);

    if (seasonNum) {
      const sObj = regularSeasons.find((s) => s.season_number === seasonNum);
      if (sObj) seasonTotal = sObj.episode_count;
    } else if (regularSeasons.length > 0) {
      const airedOrStarted = regularSeasons.filter((s) => { const sAir = normalizeValidISODate(s.air_date); return sAir && sAir <= today; });
      const undated = regularSeasons.filter((s) => !normalizeValidISODate(s.air_date));
      const chosenS = airedOrStarted.length > 0 ? airedOrStarted[airedOrStarted.length - 1]
        : (undated.length > 0 ? undated[undated.length - 1] : regularSeasons[regularSeasons.length - 1]);
      seasonNum = chosenS.season_number; seasonTotal = chosenS.episode_count;
      const chosenSAir = normalizeValidISODate(chosenS.air_date);
      activeSeasonAired = !!((chosenSAir && chosenSAir <= today) || (!chosenSAir && !s1PremiereFuture && chosenS.season_number === 1 && firstAirDate && firstAirDate <= today));
      if (!airDate && chosenSAir && chosenSAir <= today) airDate = chosenSAir;
      forceScanSeason = true;
    } else if (!allRegularSeasons.length && !s1PremiereFuture && firstAirDate && firstAirDate <= today) {
      activeSeasonAired = true;
    }

    const airAge = (airDate && airDate <= today) ? daysBetweenISO(airDate, today) : -1;
    const hasPendingNextInShow = !!(nextEp && nextEpDate && nextEpDate > today && nextIsRegular);
    const shouldScanSeason = !!seasonNum && (
      forceScanSeason || (nextEp && nextEpDate && nextEpDate <= today && nextIsRegular) || ((!isEnded || hasPendingNextInShow) && airAge >= 0 && airAge <= 10)
    );

    let seasonScanFailed = false, skippedScanPartial = false;
    if (shouldScanSeason) {
      if (skipSeasonScan) skippedScanPartial = true;
      else {
        const scanSeason = async (sNum, fallbackTotal, curEpNum, curAirDate) => {
          const sData = await tmdbGetSafe(`tv/${tvId}/season/${sNum}`, { language: "zh-CN" }, 2600, readFlightPriority(flightKey, 10), flightKey);
          if (!sData) return { ok: false, eps: [], total: fallbackTotal, maxAiredNum: curEpNum || 0, maxAirDate: curAirDate || "", minFutureAirDate: "" };
          const eps = Array.isArray(sData.episodes) ? sData.episodes : [];
          let nextTotal = fallbackTotal, maxAiredNum = curEpNum || 0, maxAirDate = curAirDate || "", minFutureAirDate = "";
          if (eps.length > 0) {
            if (!nextTotal || eps.length > nextTotal) nextTotal = eps.length;
            for (const e of eps) {
              if (!e || typeof e.episode_number !== "number" || e.episode_number <= 0) continue;
              const eAir = normalizeValidISODate(e.air_date);
              if (eAir && eAir <= today) {
                if (e.episode_number > maxAiredNum) { maxAiredNum = e.episode_number; maxAirDate = eAir; }
                else if (e.episode_number === maxAiredNum && (!maxAirDate || eAir > maxAirDate)) maxAirDate = eAir;
              } else if (eAir && eAir > today && (!minFutureAirDate || eAir < minFutureAirDate)) {
                minFutureAirDate = eAir;
              }
            }
          }
          return { ok: true, eps, total: nextTotal, maxAiredNum, maxAirDate, minFutureAirDate };
        };

        const res1 = await scanSeason(seasonNum, seasonTotal, epNum, regularActive ? airDate : "");
        if (!res1.ok) seasonScanFailed = true;
        else {
          if (res1.total) seasonTotal = res1.total;
          if (res1.maxAiredNum > 0) {
            epNum = res1.maxAiredNum; if (res1.maxAirDate) airDate = res1.maxAirDate; activeSeasonAired = true;
          } else if (forceScanSeason && !regularActive && res1.eps.length > 0) {
            if (res1.minFutureAirDate) scannedFutureSeasonDates.set(seasonNum, res1.minFutureAirDate);
            const curIdx = regularSeasons.findIndex((s) => s.season_number === seasonNum);
            const fallbackFromPrev = async () => {
              const prevS = regularSeasons[curIdx - 1];
              const resPrev = await scanSeason(prevS.season_number, prevS.episode_count, 0, "");
              if (!resPrev.ok) {
                seasonScanFailed = true;
                if (res1.minFutureAirDate) { seasonNum = null; seasonTotal = null; epNum = null; activeSeasonAired = false; }
                return;
              }
              if (resPrev.maxAiredNum > 0) {
                seasonNum = prevS.season_number; seasonTotal = resPrev.total || prevS.episode_count;
                epNum = resPrev.maxAiredNum; if (resPrev.maxAirDate) airDate = resPrev.maxAirDate; activeSeasonAired = true;
              } else if (res1.minFutureAirDate) {
                if (resPrev.eps.length > 0 && resPrev.minFutureAirDate) scannedFutureSeasonDates.set(prevS.season_number, resPrev.minFutureAirDate);
                if (resPrev.eps.length > 0 && resPrev.minFutureAirDate) {
                  seasonNum = null;
                  seasonTotal = null;
                  epNum = null;
                  airDate = "";
                  activeSeasonAired = false;
                }
                else {
                  seasonNum = prevS.season_number; seasonTotal = resPrev.total || prevS.episode_count; epNum = null;
                  const prevSAir = normalizeValidISODate(prevS.air_date);
                  activeSeasonAired = !!((prevSAir && prevSAir <= today) || (!prevSAir && !s1PremiereFuture && prevS.season_number === 1 && firstAirDate && firstAirDate <= today));
                }
              }
            };
            if (curIdx > 0) await fallbackFromPrev();
            else if (res1.minFutureAirDate) {
              seasonNum = null;
              seasonTotal = null;
              epNum = null;
              airDate = "";
              activeSeasonAired = false;
            }
          }
        }
      }
    }

    const hasFutureNextEp = !!(nextEp && nextEpDate && nextEpDate > today && seasonNum && nextEp.season_number === seasonNum);
    const totalEps = (typeof d.number_of_episodes === "number" && d.number_of_episodes > 0) ? d.number_of_episodes : null;
    let rawUpcomingPremiereDate = "";
    if (status !== "Canceled") {
      if (firstAirDate && firstAirDate > today) rawUpcomingPremiereDate = firstAirDate;
      else if (nextEp && nextIsRegular && nextEpDate && nextEpDate > today && nextEpNum === 1) rawUpcomingPremiereDate = nextEpDate;
      else if (lastIsRegular && lastEpDate && lastEpDate > today && lastEpNum === 1 && !(nextAiredRegular && nextAiredRegular.season >= lastEp.season_number)) {
        rawUpcomingPremiereDate = lastEpDate;
      } else if (allRegularSeasons.length > 0) {
        const lastBlocksSeason = !!(lastIsRegular && (!lastEpDate || lastEpDate <= today || (lastEpNum && lastEpNum > 1)));
        const minPremiereSeason = Math.max(
          lastBlocksSeason ? lastEp.season_number : 0,
          (nextEp && nextIsRegular && nextEpNum && nextEpNum > 1) ? nextEp.season_number : 0
        );
        for (const rs of allRegularSeasons) {
          const rsAir = normalizeValidISODate(rs.air_date);
          if (rsAir && rsAir > today && rs.season_number > minPremiereSeason) { rawUpcomingPremiereDate = rsAir; break; }
        }
      }
    }
    let upcomingPremiereDate = rawUpcomingPremiereDate;
    if (status !== "Canceled" && !upcomingPremiereDate && scannedFutureSeasonDates.size > 0) {
      for (const fDate of scannedFutureSeasonDates.values()) {
        if (fDate && fDate > today && (!upcomingPremiereDate || fDate < upcomingPremiereDate)) upcomingPremiereDate = fDate;
      }
    }

    const hasEpSchedule = (ep) => !!(ep && (normalizeValidISODate(ep.air_date) || (Number.isInteger(ep.season_number) && ep.season_number >= 0) || (Number.isInteger(ep.episode_number) && ep.episode_number > 0)));
    const hasAnySeasonAir = Array.isArray(d.seasons) && d.seasons.some((s) => s && !!normalizeValidISODate(s.air_date));
    const hasSpecialEvidence = (Array.isArray(d.seasons) && d.seasons.some((s) => s && s.season_number === 0))
      || !!(lastEp && lastEp.season_number === 0)
      || !!(nextEp && nextEp.season_number === 0);
    const hasSubstantiveRegularSeason = allRegularSeasons.some((s) => (s.episode_count || 0) > 0 || !!normalizeValidISODate(s.air_date));
    const hasSpecialOnly = hasSpecialEvidence && !hasSubstantiveRegularSeason && !lastIsRegular && !nextIsRegular;
    const info = {
      imdbId, isCN, originCountries: normalizeCountryCodes(originCountries), productionCountries: normalizeCountryCodes(prodCountries),
      genreIds: extractGenreIds(d.genres),
      hasDetailScheduleEvidence: !!(firstAirDate || upcomingPremiereDate || hasEpSchedule(nextEp) || hasEpSchedule(lastEp) || hasAnySeasonAir),
      rawHasDetailScheduleEvidence: !!(firstAirDate || rawUpcomingPremiereDate || hasEpSchedule(nextEp) || hasEpSchedule(lastEp) || hasAnySeasonAir),
      hasSpecialOnly,
      isCanceled: status === "Canceled",
      networkIds: Array.isArray(d.networks) ? d.networks.map((n) => (n && n.id != null ? String(n.id) : "")).filter(Boolean) : [],
      firstAirDate, airDate, season: seasonNum || undefined, episode: epNum || undefined,
      seasonTotal: seasonTotal || undefined, totalEps: totalEps || undefined,
      isEnded: isEnded && !hasFutureNextEp, hasFutureNextEp, activeSeasonAired,
      nextAirDate: (nextEp && nextIsRegular && nextEpDate) ? nextEpDate : "",
      nextSeason: (nextEp && nextIsRegular) ? nextEp.season_number : undefined,
      nextEpisodeNumber: nextEpNum || undefined, upcomingPremiereDate, rawUpcomingPremiereDate,
      airedEp: confirmedAiredEp,
      airedRegularEps,
      futureEpConflict: (lastIsRegular && lastEpDate && lastEpDate > today)
        ? { season: lastEp.season_number, episode: lastEpNum, airDate: lastEpDate }
        : null,
      seasonsMeta: allRegularSeasons.map((s) => {
        const rawAirDate = normalizeValidISODate(s.air_date);
        return {
          seasonNumber: s.season_number,
          airDate: scannedFutureSeasonDates.get(s.season_number) || rawAirDate,
          rawAirDate,
          episodeCount: (typeof s.episode_count === "number" && isFinite(s.episode_count)) ? s.episode_count : 0
        };
      }),
      cleanBackdrop: d.images ? pickBestTextlessImage(d.images.backdrops, 1280) : "",
      cleanPoster: d.images ? pickBestTextlessImage(d.images.posters, 500) : ""
    };
    if (seasonScanFailed || skippedScanPartial) { info._partial = true; return info; }
    cacheSet(TV_DETAIL_CACHE, cacheKey, info, CACHE_TTL_MS);
    return info;
  });
}

function buildCalibratedTvStatus(tvInfo, doubanInfo, isVariety) {
  const unit = isVariety ? "期" : "集", seasonNum = tvInfo && tvInfo.season ? tvInfo.season : null;
  const prefix = (seasonNum && seasonNum > 1) ? (IS_TVOS ? `S${seasonNum}` : `S${seasonNum} `) : "";
  let epNum = tvInfo && tvInfo.episode ? tvInfo.episode : null, seasonTotal = tvInfo && tvInfo.seasonTotal ? tvInfo.seasonTotal : null;
  const totalEps = tvInfo && tvInfo.totalEps ? tvInfo.totalEps : null, hasFutureNextEp = !!(tvInfo && tvInfo.hasFutureNextEp);
  const isCanceled = !!(tvInfo && tvInfo.isCanceled);
  const isTmdbIncompleteCancel = !!(isCanceled && tvInfo && tvInfo.episode && tvInfo.seasonTotal && tvInfo.episode < tvInfo.seasonTotal);
  let isEnded = !!(tvInfo && tvInfo.isEnded) && !hasFutureNextEp;

  if (doubanInfo && (!seasonNum || seasonNum === 1 || !!doubanInfo.exactSeasonMatch)) {
    const dbAired = doubanInfo.airedEp, dbTotal = doubanInfo.totalEp;
    if (dbTotal && (!seasonTotal || !seasonNum || seasonNum === 1)) seasonTotal = Math.max(seasonTotal || 0, dbTotal);
    if (!isTmdbIncompleteCancel && dbAired && dbAired > 0) {
      const reasonable = !seasonNum || seasonNum === 1 || !seasonTotal || dbAired <= seasonTotal + 2;
      if (reasonable && (!epNum || dbAired > epNum)) epNum = dbAired;
    }
    if (doubanInfo.isFinished && !hasFutureNextEp && !isTmdbIncompleteCancel && (!seasonNum || seasonNum === 1 || doubanInfo.exactSeasonMatch)) {
      isEnded = true;
      if (dbTotal && (!epNum || dbTotal >= epNum)) {
        epNum = dbTotal;
        seasonTotal = dbTotal;
      }
    }
  }

  let epLabel = "";
  if (epNum) {
    const seasonFinished = !hasFutureNextEp && !(isCanceled && seasonTotal && epNum < seasonTotal) && (isEnded || (seasonTotal && epNum >= seasonTotal));
    epLabel = seasonFinished ? `${prefix}全${Math.max(seasonTotal || 0, epNum)}${unit}` : `${prefix}更至${epNum}${unit}`;
  } else if (seasonTotal) {
    epLabel = (isEnded && !hasFutureNextEp && !isCanceled) ? `${prefix}全${seasonTotal}${unit}` : `${prefix}共${seasonTotal}${unit}`;
  } else if (totalEps) {
    epLabel = (isEnded && !hasFutureNextEp && !isCanceled) ? `全${totalEps}${unit}` : `共${totalEps}${unit}`;
  }
  return { airDate: (tvInfo && tvInfo.airDate) || "", season: seasonNum || undefined, episode: epNum || undefined, epLabel };
}

function pickReliableRating(doubanScore, tmdbVoteAvg, tmdbVoteCount, minReliableVotes) {
  if (typeof doubanScore === "number" && isFinite(doubanScore) && doubanScore > 0 && doubanScore <= 10) {
    const val = Number(doubanScore.toFixed(1));
    if (val > 0 && val <= 10) return { score: val, source: "豆瓣", tag: `豆瓣 ${val.toFixed(1)}` };
  }
  const votes = (typeof tmdbVoteCount === "number" && isFinite(tmdbVoteCount)) ? tmdbVoteCount : 0;
  const avg = (typeof tmdbVoteAvg === "number" && isFinite(tmdbVoteAvg)) ? tmdbVoteAvg : 0;
  if (avg > 0 && avg <= 10) {
    const val = Number(avg.toFixed(1));
    if (val > 0 && val <= 10 && ((avg < 9.8 && votes >= minReliableVotes) || (avg >= 9.8 && votes >= Math.max(15, minReliableVotes * 3)))) {
      return { score: val, source: "TMDB", tag: `TMDB ${val.toFixed(1)}` };
    }
  }
  return { score: undefined, source: "", tag: "" };
}

function computeHotRecentScore(item, mediaType, dbInfo, displayDate, today, scoreOpts) {
  const exemptOldDecay = !!(scoreOpts && (scoreOpts.catKey === "kidsAnimation" || scoreOpts.catKey === "documentary" || scoreOpts.catKey === "classicMasterpieces"));
  const seriesAgeDays = (mediaType === "tv" && isValidISODate(item.first_air_date) && isValidISODate(today) && item.first_air_date <= today)
    ? daysBetweenISO(item.first_air_date, today) : -1;
  const rawVotes = item.vote_count || 0;
  const effectiveVotes = (mediaType === "tv" && !exemptOldDecay && seriesAgeDays > 365 * 8) ? Math.min(rawVotes, 300) : rawVotes;
  const pop = Math.log10((item.popularity || 0) + 1) * 34, votes = Math.log10(effectiveVotes + 1) * 16;
  const ageDays = (isValidISODate(displayDate) && isValidISODate(today)) ? daysBetweenISO(displayDate, today) : -1;
  let recency = 0;
  if (ageDays >= 0 && ageDays <= 14) recency = 20;
  else if (ageDays > 14 && ageDays <= 30) recency = 15;
  else if (ageDays > 30 && ageDays <= 60) recency = 10;
  else if (ageDays > 60 && ageDays <= 95) recency = 5;

  let doubanBoost = 0;
  const safeDbScore = dbInfo ? safeRatingNum(dbInfo.score) : 0, safeTmdbAvg = safeRatingNum(item.vote_average);
  if (dbInfo) {
    if (dbInfo.inHotPool) doubanBoost += 16;
    if (safeDbScore > 0) doubanBoost += 14 + (safeDbScore >= 7.2 ? (safeDbScore - 7.0) * 3.5 : 0);
  } else if (safeTmdbAvg >= 7.2 && item.vote_count >= 20) {
    doubanBoost += (safeTmdbAvg - 7.0) * 2.5;
  }

  let ageAdj = 0;
  if (seriesAgeDays >= 0) {
    if (seriesAgeDays <= 180) ageAdj = 10;
    else if (!exemptOldDecay && seriesAgeDays > 365 * 15) ageAdj = -10;
    else if (!exemptOldDecay && seriesAgeDays > 365 * 8) ageAdj = -6;
  }
  const det = scoreOpts && scoreOpts.det ? scoreOpts.det : null;
  if (ageAdj < 0 && det && isValidISODate(det.airDate) && isValidISODate(today) && det.airDate <= today &&
      daysBetweenISO(det.airDate, today) <= 14 && det.episode && (safeDbScore >= 8.0 || safeTmdbAvg >= 8.2)) {
    ageAdj *= 0.5;
  }
  return pop + votes + recency + doubanBoost + ageAdj;
}

function buildDateTagLabel(displayDate, { upcomingMode, recentReleaseMode, isTv, streamingKind, today, yest, tomorrow, todayYear }) {
  if (!displayDate || !/^\d{4}-\d{2}-\d{2}$/.test(displayDate)) return "";
  const shortD = displayDate.slice(0, 4) === todayYear ? displayDate.slice(5, 10).replace("-", ".") : displayDate.replace(/-/g, ".");
  if (recentReleaseMode) {
    const s = streamingKind === "digital" ? "已上线" : (streamingKind === "physical" ? "已发行" : (isTv ? "已开播" : "已上映"));
    return displayDate === today ? `今日${s}` : `${shortD}${s}`;
  }
  if (upcomingMode) {
    const s = streamingKind === "digital" ? "上线" : (streamingKind === "physical" ? "发行" : (isTv ? "开播" : "上映"));
    return displayDate === tomorrow ? `明日${s}` : `${shortD}${s}`;
  }
  if (!isTv) return displayDate === today ? "今日上映" : `${shortD}上映`;
  const upd = IS_TVOS ? "更" : "更新";
  if (displayDate === today) return `今日${upd}`;
  return displayDate === yest ? `昨日${upd}` : `${shortD}${upd}`;
}

function buildVideoItem(c, mediaType, det, dbInfo, options) {
  const item = c.raw, isTv = mediaType === "tv", isVariety = !!(options && options.isVariety), isMixed = !!(options && options.isMixed);
  const upcomingMode = !!(options && options.upcomingMode), recentReleaseMode = !!(options && options.recentReleaseMode), minReliableVotes = (options && options.minReliableVotes) || (isTv ? 2 : 3);
  const platformTag = (options && typeof options.platformTag === "string") ? options.platformTag.trim() : "";
  const streamingKind = (options && options.streamingKind) || "";
  const today = (options && options.today) || todayISO(), yest = (options && options.yest) || yesterdayISO();
  const tomorrow = (options && options.tomorrow) || tomorrowISO(), todayYear = today.slice(0, 4);
  const calibratedTv = (!upcomingMode && isTv) ? buildCalibratedTvStatus(det, dbInfo, isVariety) : null;
  const reliable = upcomingMode ? { score: undefined, source: "", tag: "" } : pickReliableRating(dbInfo ? dbInfo.score : null, item.vote_average, item.vote_count, minReliableVotes);
  const baseGenres = formatGenres(item.genre_ids), epLabel = (!upcomingMode && calibratedTv && calibratedTv.epLabel) ? calibratedTv.epLabel : "";
  const upcomingOverride = (upcomingMode && options && options.upcomingDate) ? normalizeValidISODate(options.upcomingDate) : "";
  const displayDate = upcomingMode
    ? (upcomingOverride || (isTv ? (normalizeValidISODate(det && det.upcomingPremiereDate) || normalizeValidISODate(item.first_air_date)) : (normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(item.release_date))))
    : (isTv ? (normalizeValidISODate(calibratedTv && calibratedTv.airDate) || normalizeValidISODate(item.first_air_date)) : (normalizeValidISODate(det && det.releaseDate) || normalizeValidISODate(item.release_date)));

  const cleanBackdrop = det ? (isTv ? (det.cleanBackdrop || "") : (det.backdropPath || "")) : "";
  const cleanPoster = det ? (isTv ? (det.cleanPoster || "") : (det.posterPath || "")) : "";
  const finalBackdrop = IS_TVOS ? (cleanBackdrop || item.backdrop_path || cleanPoster || item.poster_path || "") : (cleanBackdrop || item.backdrop_path || "");
  const finalPoster = IS_TVOS ? (cleanPoster || item.poster_path || cleanBackdrop || item.backdrop_path || "") : (cleanPoster || item.poster_path || "");
  const dateTag = buildDateTagLabel(displayDate, { upcomingMode, recentReleaseMode, isTv, streamingKind, today, yest, tomorrow, todayYear });

  const tagParts = [];
  if (IS_TVOS) {
    const primaryGenre = baseGenres ? baseGenres.split("/")[0] : "";
    if (upcomingMode) {
      if (platformTag) tagParts.push(platformTag);
      if (dateTag) tagParts.push(dateTag);
      if (primaryGenre) tagParts.push(primaryGenre);
    }
    else if (isTv) {
      if (reliable.tag) tagParts.push(reliable.tag);
      if (epLabel) tagParts.push(epLabel);
      if (dateTag) tagParts.push(dateTag);
      if (tagParts.length < 2 && primaryGenre) tagParts.push(primaryGenre);
    }
    else {
      if (reliable.tag) tagParts.push(reliable.tag);
      if (dateTag) tagParts.push(dateTag);
      if (primaryGenre) tagParts.push(primaryGenre);
    }
  } else {
    if (epLabel) tagParts.push(epLabel);
    if (platformTag) tagParts.push(platformTag);
    if (dateTag) tagParts.push(dateTag);
    if (reliable.tag) tagParts.push(reliable.tag);
    if (baseGenres) tagParts.push(baseGenres);
  }

  const finalScore = upcomingMode
    ? (Math.log10((item.popularity || 0) + 1) * 30 - Math.min(Math.max(0, daysBetweenISO(today, displayDate || tomorrow)), 90) * 0.25)
    : computeHotRecentScore(item, mediaType, dbInfo, displayDate, today, { catKey: options && options.catKey, det });
  const ratingSortVal = reliable.score || ((typeof item.vote_count === "number" && item.vote_count >= 15) ? safeRatingNum(item.vote_average) : 0);
  const numericSingleId = (typeof item.id === "number" && isFinite(item.id)) ? item.id : (/^\d+$/.test(String(item.id)) ? Number(item.id) : String(item.id));

  return {
    _sortDate: displayDate || "", _finalScore: finalScore, _ratingSort: upcomingMode ? 0 : ratingSortVal,
    _windowTier: (options && typeof options._windowTier === "number") ? options._windowTier : 0,
    item: {
      id: isMixed ? `${mediaType}.${item.id}` : numericSingleId,
      type: "tmdb", mediaType, title: c.title, description: item.overview || "", releaseDate: displayDate,
      posterPath: finalPoster, backdropPath: finalBackdrop,
      rating: upcomingMode ? undefined : reliable.score,
      genreTitle: tagParts.join(" · "),
      durationText: upcomingMode ? undefined : (epLabel || undefined)
    }
  };
}

function sortMappedItems(mapped, sortMode, todayRef) {
  if (sortMode === "on_air_recent") {
    const today = todayRef || todayISO();
    const airBucket = (e) => {
      const d = e._sortDate;
      if (!d || !isValidISODate(d) || d > today) return 4;
      const age = daysBetweenISO(d, today);
      return age === 0 ? 0 : age === 1 ? 1 : age <= 3 ? 2 : age <= 7 ? 3 : 4;
    };
    mapped.sort((a, b) => (airBucket(a) - airBucket(b)) || (b._finalScore - a._finalScore));
  } else if (sortMode === "latest_update") {
    mapped.sort((a, b) => b._sortDate.localeCompare(a._sortDate) || (b._finalScore - a._finalScore));
  } else if (sortMode === "top_rated") {
    mapped.sort((a, b) => (b._ratingSort - a._ratingSort) || (b._finalScore - a._finalScore));
  } else {
    mapped.sort((a, b) => ((a._windowTier || 0) - (b._windowTier || 0)) || (b._finalScore - a._finalScore));
  }
}

function balanceMixedCandidates(candidates, limit, equalBalance) {
  if (!Array.isArray(candidates) || candidates.length <= limit) return candidates ? candidates.slice() : [];
  const tvIndices = [], mvIndices = [];
  for (let i = 0; i < candidates.length; i++) {
    const mt = candidates[i] && candidates[i].mediaType;
    if (mt === "tv") tvIndices.push(i);
    else if (mt === "movie") mvIndices.push(i);
  }
  if (!tvIndices.length || !mvIndices.length) return candidates.slice(0, limit);
  const minEach = equalBalance ? Math.floor(limit / 2) : Math.floor(limit / 3);
  const picked = new Set();
  for (let i = 0; i < Math.min(minEach, tvIndices.length); i++) picked.add(tvIndices[i]);
  for (let i = 0; i < Math.min(minEach, mvIndices.length); i++) picked.add(mvIndices[i]);
  for (let i = 0; i < candidates.length && picked.size < limit; i++) picked.add(i);
  return Array.from(picked).sort((a, b) => a - b).map((idx) => candidates[idx]);
}
