// ==============================================================================
// 通道 1 + 2 + 3：IMDb 直查 + rexxar 单次多季搜索 + subject_suggest 受限兜底 & v3 持久化
// ==============================================================================
function pushUniqueTrimmed(arr, val) {
  const s = safeTrimString(val);
  if (s && arr.indexOf(s) === -1) arr.push(s);
}

async function fetchDoubanDetailBySubjectId(subjectId, mediaType, opts) {
  if (!subjectId) return null;
  const needEp = (mediaType === "tv") && !(opts && opts.needEp === false);
  const readPrio = () => {
    const v = opts && (typeof opts.priority === "function" ? opts.priority() : opts.priority);
    return (typeof v === "number" && isFinite(v)) ? v : undefined;
  };
  const tag = (opts && opts.tag) ? opts.tag : null;
  let score = null, hadValidResp = false, hadSubError = false;
  const subjectTitles = [], subjectOrigTitles = [], subjectSubTitles = [];
  const epParsed = { airedEp: null, totalEp: null, isFinished: false };

  const absRaw = await doubanRequestRaw(
    "GET",
    `https://movie.douban.com/j/subject_abstract?subject_id=${encodeURIComponent(subjectId)}`,
    null,
    EXPLORE_HEADERS,
    2400,
    readPrio(),
    tag
  );
  if (!absRaw.ok && absRaw.status !== 404) hadSubError = true;
  const sub = absRaw.ok && absRaw.data && absRaw.data.subject;
  if (sub) {
    hadValidResp = true;
    pushUniqueTrimmed(subjectTitles, sub.title);
    pushUniqueTrimmed(subjectOrigTitles, sub.original_title);
    pushUniqueTrimmed(subjectSubTitles, sub.sub_title);
    const rNum = sub.rate ? parseFloat(sub.rate) : NaN;
    if (!isNaN(rNum) && isFinite(rNum) && rNum > 0 && rNum <= 10) score = Number(rNum.toFixed(1));
    if (sub.episodes_count) {
      const ec = parseInt(String(sub.episodes_count), 10);
      if (!isNaN(ec) && ec > 0) epParsed.totalEp = ec;
    }
  }

  const needOrigCheck = !!(opts && opts.needOrigTitle) && !subjectOrigTitles.length;
  if (!score || (needEp && !epParsed.airedEp) || needOrigCheck) {
    const primaryKind = mediaType === "tv" ? "tv" : "movie", altKind = mediaType === "tv" ? "movie" : "tv";
    const subjectHeaders = { ...MOBILE_HEADERS, Referer: `https://m.douban.com/movie/subject/${subjectId}/` };
    const primaryRaw = await doubanRequestRaw(
      "GET",
      `https://m.douban.com/rexxar/api/v2/${primaryKind}/${encodeURIComponent(subjectId)}`,
      null,
      subjectHeaders,
      2400,
      readPrio(),
      tag
    );
    let dData = (primaryRaw.ok && primaryRaw.data && primaryRaw.data.id) ? primaryRaw.data : null;
    let altRaw = null;
    if (!dData) {
      altRaw = await doubanRequestRaw(
        "GET",
        `https://m.douban.com/rexxar/api/v2/${altKind}/${encodeURIComponent(subjectId)}`,
        null,
        WECHAT_HEADERS,
        2400,
        readPrio(),
        tag
      );
      dData = (altRaw.ok && altRaw.data && altRaw.data.id) ? altRaw.data : null;
    }
    if (!dData) {
      if ((!primaryRaw.ok && primaryRaw.status !== 404) || (altRaw && !altRaw.ok && altRaw.status !== 404)) hadSubError = true;
    } else {
      hadValidResp = true;
      pushUniqueTrimmed(subjectTitles, dData.title);
      pushUniqueTrimmed(subjectOrigTitles, dData.original_title);
      pushUniqueTrimmed(subjectSubTitles, dData.sub_title);
      if (!score && dData.rating && typeof dData.rating.value === "number" && isFinite(dData.rating.value) && dData.rating.value > 0 && dData.rating.value <= 10) {
        if (isReliableDoubanCount(dData.rating.count)) score = Number(dData.rating.value.toFixed(1));
      }
      const parsed = parseDoubanEpisodesText([dData.episodes_info, dData.card_subtitle, dData.intro].filter(Boolean).join(" "));
      if (parsed.airedEp) epParsed.airedEp = parsed.airedEp;
      if (parsed.totalEp) epParsed.totalEp = parsed.totalEp;
      if (parsed.isFinished) epParsed.isFinished = true;
      if (!epParsed.totalEp && typeof dData.episodes_count === "number" && dData.episodes_count > 0) epParsed.totalEp = dData.episodes_count;
    }
  }

  const base = {
    title: subjectTitles[0] || "", titles: subjectTitles,
    origTitle: subjectOrigTitles[0] || "", subTitle: subjectSubTitles[0] || "",
    origTitles: subjectOrigTitles, subTitles: subjectSubTitles
  };
  if (!score && !epParsed.airedEp && !epParsed.totalEp && !epParsed.isFinished) {
    if (hadSubError) {
      if ((opts && opts.preserveEvidence) && hadValidResp && (base.titles.length || base.origTitles.length || base.subTitles.length)) {
        return { ...base, score: null, airedEp: null, totalEp: null, isFinished: false, confirmedEmpty: false, partialError: true, hadSubError: true };
      }
      return null;
    }
    return hadValidResp ? { ...base, score: null, airedEp: null, totalEp: null, isFinished: false, confirmedEmpty: true, hadSubError: false } : null;
  }
  return { ...base, score, airedEp: epParsed.airedEp, totalEp: epParsed.totalEp, isFinished: epParsed.isFinished, confirmedEmpty: false, hadSubError };
}

function hasConflictingDoubanOrigTitle(candTitle, candOrig, candSub, targetTitle, targetOrig, mediaType) {
  if (!targetOrig || !normalizeStrict(targetOrig)) return false;
  const qOrigNorm = normalizeStrict(targetOrig), qTitleNorm = normalizeStrict(targetTitle || "");
  const hasDistinctOrig = !!(qOrigNorm && qOrigNorm !== qTitleNorm);
  for (const co of (Array.isArray(candOrig) ? candOrig : [candOrig])) {
    if (!co) continue;
    const oRaw = safeTrimString(co), oNorm = normalizeStrict(oRaw);
    if (oNorm && !isOrigTitleCompatible(oNorm, qOrigNorm, oRaw, targetOrig, mediaType)) return true;
  }
  if (hasDistinctOrig) {
    const candTitleNorm = normalizeStrict(candTitle || "");
    for (const cs of (Array.isArray(candSub) ? candSub : [candSub])) {
      if (!cs) continue;
      const sRaw = safeTrimString(cs), sNorm = normalizeStrict(sRaw);
      if (sNorm && sNorm !== candTitleNorm && titleMatchStrength(sRaw, targetTitle || "", "") === 0 && !isOrigTitleCompatible(sNorm, qOrigNorm, sRaw, targetOrig, mediaType)) {
        return true;
      }
    }
  }
  return false;
}

function isTargetOrigVerified(origVal, subVal, targetTitle, targetOrig, mediaType) {
  if (!targetOrig || !normalizeStrict(targetOrig) || normalizeStrict(targetOrig) === normalizeStrict(targetTitle)) return true;
  const qTargetOrigNorm = normalizeStrict(targetOrig);
  for (const cf of [origVal, subVal]) {
    const cfRaw = safeTrimString(cf), cfNorm = normalizeStrict(cfRaw);
    if (cfNorm && isOrigTitleCompatible(cfNorm, qTargetOrigNorm, cfRaw, targetOrig, mediaType)) return true;
  }
  return false;
}

function validateDoubanSubjectCandidate({
  mediaType,
  seasonNum,
  detail,
  fallbackTitle,
  candFields,
  candOrigs,
  candSubs,
  candEp,
  targetTitle,
  targetOrig,
  qTitleFields,
  qDerivFields,
  imdbMode
}) {
  const detTitles = (Array.isArray(detail.titles) && detail.titles.length) ? detail.titles : (detail.title ? [detail.title] : []);
  const allOrigs = (candOrigs || []).concat(detail.origTitles || (detail.origTitle ? [detail.origTitle] : [])).filter(Boolean);
  const allSubs = (candSubs || []).concat(detail.subTitles || (detail.subTitle ? [detail.subTitle] : [])).filter(Boolean);
  const detFields = detTitles.concat(allOrigs, allSubs).filter(Boolean);
  const finalFields = detTitles.concat(candFields || [], allOrigs, allSubs).filter(Boolean);
  const origConflict = hasConflictingDoubanOrigTitle(detail.title || fallbackTitle || "", allOrigs, allSubs, targetTitle, targetOrig, mediaType);
  const derivConflict = hasDerivativeMarkerMismatch(candFields || [], qDerivFields) || hasDerivativeMarkerMismatch(finalFields, qDerivFields);
  const movieEpConflict = mediaType === "movie" && (hasMultiEpisodeMarker(detail.totalEp) || hasMultiEpisodeMarker(detail.airedEp) || hasMultiEpisodeMarker(candEp));

  if (origConflict || derivConflict || movieEpConflict) return { reject: true, exact: false };
  if (imdbMode) {
    const ev = evalImdbCandidate(mediaType, seasonNum, finalFields, qTitleFields, true);
    return { reject: ev.reject, exact: ev.exact };
  }
  if (mediaType === "tv") {
    const cF = (candFields || []).filter(Boolean), dF = detFields;
    const clsCand = cF.length ? classifyTitleSeason(cF, seasonNum, qTitleFields) : "empty";
    const clsDet = dF.length ? classifyTitleSeason(dF, seasonNum, qTitleFields) : "empty";
    const clsBoth = (cF.length || dF.length) ? classifyTitleSeason(cF.concat(dF), seasonNum, qTitleFields) : "empty";
    if ([clsCand, clsDet, clsBoth].some((c) => c === "non_regular" || c === "wrong_season" || c === "ambiguous")) {
      return { reject: true, exact: false };
    }
    const effCls = (clsDet === "exact" || clsCand === "exact") ? "exact" : (clsDet !== "empty" ? clsDet : clsCand);
    return { reject: false, exact: !!(seasonNum && effCls === "exact") };
  }
  if (hasConflictingPartOrSequel(candFields || [], qTitleFields, "movie") || hasConflictingPartOrSequel(detFields, qTitleFields, "movie")) {
    return { reject: true, exact: false };
  }
  return { reject: false, exact: true };
}

async function fetchDoubanByImdbDirect(imdbId, mediaType, seasonNum, tmdbTitle, opts) {
  if (!imdbId || !/^tt\d+$/i.test(imdbId)) return null;
  const readPrio = () => {
    const v = opts && (typeof opts.priority === "function" ? opts.priority() : opts.priority);
    return (typeof v === "number" && isFinite(v)) ? v : undefined;
  };
  const tag = (opts && opts.tag) ? opts.tag : null;
  const needOrigTitle = (opts && typeof opts.needOrigTitle === "boolean")
    ? opts.needOrigTitle
    : ((mediaType === "movie")
        ? (extractTitlePartNums(tmdbTitle).length > 0 || extractTitleSeasonNums(tmdbTitle).length > 0)
        : (extractTitlePartNums(tmdbTitle).length > 0));
  const targetTitle = safeTrimString(opts && opts.targetTitle), targetOrig = safeTrimString(opts && opts.targetOrig);
  const qTitleFields = (targetTitle || targetOrig) ? [targetTitle, targetOrig] : (tmdbTitle ? [tmdbTitle] : []);
  const rejectedIds = (opts && opts.rejectedIds instanceof Set) ? opts.rejectedIds : null;
  const hasDistinctTargetOrig = !!(targetOrig && normalizeStrict(targetOrig) && normalizeStrict(targetOrig) !== normalizeStrict(targetTitle));
  const skipOnGetBackoff = !!(opts && opts.skipOnGetBackoff);
  const detailOpts = { ...opts, preserveEvidence: true, ...(needOrigTitle ? { needOrigTitle: true } : {}) };
  let hadPostError = false, hadRejectedPost = false;

  if (skipOnGetBackoff && isDoubanGetBackoffActive()) return null;

  if (Date.now() >= IMDB_POST_CIRCUIT_UNTIL) {
    const url = `https://api.douban.com/v2/movie/imdb/${encodeURIComponent(imdbId)}?apikey=${DOUBAN_API_KEY}`;
    const raw = await doubanRequestRaw(
      "POST",
      url,
      `apikey=${DOUBAN_API_KEY}`,
      FORM_HEADERS,
      3000,
      readPrio(),
      tag,
      skipOnGetBackoff ? { skipOnGetBackoff: true } : null
    );
    const data = raw.data;
    const isNotFound = raw.status === 404 || (data && (data.code === 5000 || /not_found/i.test(String(data.msg || ""))));
    const isAuthOrRateErr = !!(data && (data.code === 104 || data.code === 112 || data.code === 1998));

    if (raw.ok && data && (data.id || data.rating || data.title) && !isNotFound && !isAuthOrRateErr) {
      IMDB_POST_FAIL_STREAK = 0;
      let score = null;
      if (data.rating) {
        const avg = parseFloat(data.rating.average || data.rating.value || "");
        const cntRaw = (data.rating.numRaters !== undefined && data.rating.numRaters !== null) ? data.rating.numRaters : data.rating.count;
        if (!isNaN(avg) && isFinite(avg) && avg > 0 && avg <= 10 && isReliableDoubanCount(cntRaw)) score = Number(avg.toFixed(1));
      }
      let totalEp = null;
      if (data.attrs && Array.isArray(data.attrs.episodes) && data.attrs.episodes[0]) {
        const ec = parseInt(String(data.attrs.episodes[0]), 10);
        if (!isNaN(ec) && ec > 0) totalEp = ec;
      }
      const mId = String(data.id || data.alt || "").match(/(\d{6,10})/);
      const postFields = [data.title, data.original_title, data.alt_title, data.sub_title].filter(Boolean);
      const postEv = evalImdbCandidate(mediaType, seasonNum, postFields, qTitleFields, true);
      const postBad = postEv.reject ||
        hasConflictingDoubanOrigTitle(data.title, data.original_title, data.sub_title, targetTitle, targetOrig, mediaType) ||
        (mediaType === "movie" && hasMultiEpisodeMarker(totalEp)) ||
        hasDerivativeMarkerMismatch(postFields, qTitleFields);
      if (postBad) {
        if (rejectedIds && mId) rejectedIds.add(String(mId[1]));
        hadRejectedPost = true;
      } else if (score) {
        return {
          score,
          airedEp: null,
          totalEp: postEv.exact ? totalEp : null,
          isFinished: false,
          exactSeasonMatch: postEv.exact,
          scoreExactSeason: postEv.exact
        };
      } else if (mId) {
        const postNeedOrig = needOrigTitle || (hasDistinctTargetOrig && !isTargetOrigVerified(data.original_title, data.sub_title, targetTitle, targetOrig, mediaType) && (mediaType === "movie" || normalizeStrict(targetTitle).length <= 4));
        const detail = await fetchDoubanDetailBySubjectId(mId[1], mediaType, postNeedOrig ? { ...detailOpts, needOrigTitle: true } : detailOpts);
        if (!detail) hadPostError = true;
        else {
          if (detail.partialError || detail.hadSubError) hadPostError = true;
          const vRes = validateDoubanSubjectCandidate({
            mediaType, seasonNum, detail, fallbackTitle: data.title || data.alt_title || "",
            candFields: postFields, candOrigs: [data.original_title], candSubs: [data.sub_title],
            targetTitle, targetOrig, qTitleFields, qDerivFields: qTitleFields, imdbMode: true
          });
          if (vRes.reject) {
            if (rejectedIds) rejectedIds.add(String(mId[1]));
            hadRejectedPost = true;
          }
          else if (!detail.partialError && detail.score) {
            return {
              title: detail.title || data.title || data.alt_title || "", origTitle: detail.origTitle || "",
              score: detail.score, airedEp: vRes.exact ? detail.airedEp : null,
              totalEp: vRes.exact ? (detail.totalEp || totalEp) : null, isFinished: vRes.exact ? detail.isFinished : false,
              exactSeasonMatch: vRes.exact, scoreExactSeason: vRes.exact, confirmedEmpty: false
            };
          }
        }
      }
    } else if (isNotFound) {
      IMDB_POST_FAIL_STREAK = 0;
    } else if (raw.reason === "backoff") {
      return null;
    } else if (!raw.ok || raw.rateLimited || isAuthOrRateErr) {
      hadPostError = true;
      if (++IMDB_POST_FAIL_STREAK >= 4) IMDB_POST_CIRCUIT_UNTIL = Date.now() + 30 * 60 * 1000;
    }
  }

  const suggestRaw = await doubanRequestRaw(
    "GET",
    `https://movie.douban.com/j/subject_suggest?q=${encodeURIComponent(imdbId)}`,
    null,
    EXPLORE_HEADERS,
    2400,
    readPrio(),
    tag
  );
  const suggestList = suggestRaw.ok && Array.isArray(suggestRaw.data) ? suggestRaw.data : null;
  if (suggestList && suggestList.length > 0) {
    const validSuggests = [], seenSuggestIds = new Set();
    const localRejectedIds = new Set(rejectedIds ? Array.from(rejectedIds, String) : []);
    let sawConfirmedReject = hadRejectedPost, sawConfirmedEmpty = false, hadSuggestDetailErr = false;
    for (const s of suggestList) {
      if (!s || !s.id) continue;
      const sid = String(s.id), sugFields = [s.title, s.original_title, s.sub_title].filter(Boolean);
      const ev = evalImdbCandidate(mediaType, seasonNum, sugFields, qTitleFields, true);
      if (ev.reject || hasConflictingDoubanOrigTitle(s.title || "", s.original_title, s.sub_title, targetTitle, targetOrig, mediaType) ||
          (mediaType === "movie" && hasMultiEpisodeMarker(s.episode)) || hasDerivativeMarkerMismatch(sugFields, qTitleFields)) {
        localRejectedIds.add(sid);
        if (rejectedIds) rejectedIds.add(sid);
        sawConfirmedReject = true;
      }
    }
    for (let i = 0; i < Math.min(suggestList.length, 3); i++) {
      const s = suggestList[i];
      if (!s || !s.id) continue;
      const sid = String(s.id);
      if (localRejectedIds.has(sid) || (rejectedIds && rejectedIds.has(sid))) {
        sawConfirmedReject = true;
        continue;
      }
      if (seenSuggestIds.has(sid)) continue;
      seenSuggestIds.add(sid);
      const ev = evalImdbCandidate(mediaType, seasonNum, [s.title, s.original_title, s.sub_title].filter(Boolean), qTitleFields, true);
      validSuggests.push({ s, exact: ev.exact, origVerified: isTargetOrigVerified(s.original_title, s.sub_title, targetTitle, targetOrig, mediaType) });
    }
    validSuggests.sort((a, b) => (a.exact === b.exact ? 0 : (a.exact ? -1 : 1)));
    for (let vi = 0; vi < Math.min(validSuggests.length, 2); vi++) {
      const entry = validSuggests[vi], cand = entry.s, cid = String(cand.id);
      if (localRejectedIds.has(cid) || (rejectedIds && rejectedIds.has(cid))) {
        sawConfirmedReject = true;
        continue;
      }
      const candNeedOrig = needOrigTitle || (hasDistinctTargetOrig && !entry.origVerified && (mediaType === "movie" || normalizeStrict(targetTitle).length <= 4));
      const detail = await fetchDoubanDetailBySubjectId(cid, mediaType, candNeedOrig ? { ...detailOpts, needOrigTitle: true } : detailOpts);
      if (!detail) {
        hadSuggestDetailErr = true;
        continue;
      }
      if (detail.partialError || detail.hadSubError) hadSuggestDetailErr = true;
      const vRes = validateDoubanSubjectCandidate({
        mediaType, seasonNum, detail, fallbackTitle: cand.title || "",
        candFields: [cand.title, cand.original_title, cand.sub_title].filter(Boolean),
        candOrigs: [cand.original_title], candSubs: [cand.sub_title], candEp: cand.episode,
        targetTitle, targetOrig, qTitleFields, qDerivFields: qTitleFields, imdbMode: true
      });
      if (vRes.reject) {
        localRejectedIds.add(cid);
        if (rejectedIds) rejectedIds.add(cid);
        sawConfirmedReject = true;
        continue;
      }
      if (detail.partialError) continue;
      if (!vRes.exact) {
        detail.airedEp = null;
        detail.totalEp = null;
        detail.isFinished = false;
      }
      else if (!detail.totalEp && cand.episode) {
        const ec = parseInt(String(cand.episode), 10);
        if (!isNaN(ec) && ec > 0) detail.totalEp = ec;
      }
      if (!detail.score && !detail.airedEp && !detail.totalEp && !detail.isFinished) {
        if (detail.confirmedEmpty) sawConfirmedEmpty = true;
        continue;
      }
      detail.exactSeasonMatch = vRes.exact;
      detail.scoreExactSeason = !!(detail.score && vRes.exact);
      return detail;
    }
    if ((sawConfirmedReject || sawConfirmedEmpty) && !hadPostError && !hadSuggestDetailErr) {
      return { score: null, airedEp: null, totalEp: null, isFinished: false, exactSeasonMatch: false, scoreExactSeason: false, confirmedEmpty: true };
    }
  } else if (suggestList && suggestList.length === 0 && !hadPostError) {
    return { score: null, airedEp: null, totalEp: null, isFinished: false, exactSeasonMatch: false, scoreExactSeason: false, confirmedEmpty: true };
  }
  return null;
}

async function queryDoubanSuggestCandidates(queryText, title, origTitle, firstYear, latestYear, mediaType, seasonNum, priority, tag) {
  if (!queryText) return { ok: false, list: [] };
  const raw = await doubanRequestRaw(
    "GET",
    `https://movie.douban.com/j/subject_suggest?q=${encodeURIComponent(queryText)}`,
    null,
    EXPLORE_HEADERS,
    2400,
    priority,
    tag
  );
  if (!raw.ok || !Array.isArray(raw.data)) return { ok: false, list: [] };
  if (!raw.data.length) return { ok: true, list: [] };

  const fallbackYear = new Date().getUTCFullYear();
  const targetYear = parseInt(String(latestYear || firstYear || fallbackYear), 10) || fallbackYear;
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const matched = [], rejectedSet = new Set();

  for (const s of raw.data) {
    if (!s || !s.id) continue;
    const f = [s.title, s.original_title, s.sub_title].filter(Boolean);
    const conflict = f.length > 0 && (mediaType === "tv"
      ? ["non_regular", "wrong_season", "ambiguous"].includes(classifyTitleSeason(f, knownSeason, [title, origTitle]))
      : hasConflictingPartOrSequel(f, [title, origTitle], "movie"));
    if (hasConflictingDoubanOrigTitle(s.title || "", s.original_title, s.sub_title, title, origTitle, mediaType) ||
        conflict || (mediaType === "movie" && hasMultiEpisodeMarker(s.episode)) || hasDerivativeMarkerMismatch(f, [title, origTitle])) {
      rejectedSet.add(String(s.id));
    }
  }
  for (const s of raw.data) {
    if (!s || !s.id || !s.title || rejectedSet.has(String(s.id))) continue;
    const f = [s.title, s.original_title, s.sub_title].filter(Boolean);
    if (hasDerivativeMarkerMismatch(f, [title, origTitle])) continue;
    let seasonExact = true;
    if (mediaType === "tv") {
      const cls = classifyTitleSeason(f, knownSeason, [title, origTitle]);
      if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
      seasonExact = (cls === "exact");
    } else if (hasConflictingPartOrSequel(f, [title, origTitle], "movie") || hasMultiEpisodeMarker(s.episode)) continue;
    const strength = Math.max(titleMatchStrength(s.title, title, origTitle), s.sub_title ? titleMatchStrength(s.sub_title, title, origTitle) : 0);
    if (strength <= 0 || !isYearCompatible(s.year, mediaType, firstYear, latestYear, strength)) continue;
    const sy = s.year ? parseInt(String(s.year), 10) : NaN;
    const epCount = s.episode ? parseInt(String(s.episode), 10) : 0;
    matched.push({
      id: String(s.id), title: f.join(" "), titleFields: f,
      epCount: epCount > 0 ? epCount : null, strength,
      yearDist: isNaN(sy) ? 20 : Math.abs(targetYear - sy), year: isNaN(sy) ? 0 : sy,
      seasonExact, origVerified: isTargetOrigVerified(s.original_title, s.sub_title, title, origTitle, mediaType)
    });
  }
  matched.sort((a, b) => {
    if (mediaType === "tv" && knownSeason && knownSeason > 1 && a.seasonExact !== b.seasonExact) return a.seasonExact ? -1 : 1;
    if (b.strength !== a.strength) return b.strength - a.strength;
    return a.yearDist - b.yearDist;
  });
  const out = [], seen = new Set();
  for (const m of matched) {
    if (!seen.has(m.id)) {
      seen.add(m.id);
      out.push(m);
      if (out.length >= 2) break;
    }
  }
  return { ok: true, list: out, rejectedIds: Array.from(rejectedSet) };
}

async function queryDoubanRexxarSearch(queryText, title, origTitle, firstYear, latestYear, mediaType, seasonNum, priority, tag, rejectedIds) {
  if (!queryText) return { ok: false, result: null, rejectedIds: [] };
  const raw = await doubanRequestRaw(
    "GET",
    `https://m.douban.com/rexxar/api/v2/search/weixin?q=${encodeURIComponent(queryText)}`,
    null,
    WECHAT_HEADERS,
    2400,
    priority,
    tag
  );
  if (!raw.ok) return { ok: false, result: null, rejectedIds: [] };
  const items = (raw.data && raw.data.subjects && Array.isArray(raw.data.subjects.items)) ? raw.data.subjects.items : [];
  if (!items.length) return { ok: true, result: null, rejectedIds: [] };

  const fallbackYear = new Date().getUTCFullYear();
  const targetYear = parseInt(String(latestYear || firstYear || fallbackYear), 10) || fallbackYear;
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const ratedHits = [], localRejected = new Set(rejectedIds instanceof Set ? Array.from(rejectedIds, String) : []), nextRejected = new Set();
  let unratedEpHit = null;

  for (const entry of items) {
    const t = entry && entry.target;
    if (!t || !t.id) continue;
    const f = [t.title, t.original_title, t.sub_title].filter(Boolean);
    const conflict = f.length > 0 && (mediaType === "tv"
      ? ["non_regular", "wrong_season", "ambiguous"].includes(classifyTitleSeason(f, knownSeason, [title, origTitle]))
      : hasConflictingPartOrSequel(f, [title, origTitle], "movie"));
    const epConflict = mediaType === "movie" && hasMultiEpisodeMarker(t.episodes_count, [t.episodes_info, t.card_subtitle, t.abstract].filter(Boolean).join(" "));
    if (hasConflictingDoubanOrigTitle(t.title || "", t.original_title, t.sub_title, title, origTitle, mediaType) || conflict || epConflict || hasDerivativeMarkerMismatch(f, [title, origTitle])) {
      const rid = String(t.id);
      localRejected.add(rid);
      nextRejected.add(rid);
    }
  }
  for (const entry of items) {
    const t = entry && entry.target;
    if (!t || !t.id || localRejected.has(String(t.id)) || (t.type === "movie" && mediaType === "tv") || (t.type === "tv" && mediaType === "movie")) continue;
    const f = [t.title, t.original_title, t.sub_title].filter(Boolean);
    if (hasDerivativeMarkerMismatch(f, [title, origTitle])) continue;
    let seasonExact = true;
    if (mediaType === "tv") {
      const cls = classifyTitleSeason(f, knownSeason, [title, origTitle]);
      if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
      seasonExact = (cls === "exact");
    } else if (hasConflictingPartOrSequel(f, [title, origTitle], "movie")) continue;
    const strength = titleMatchStrength(t.title, title, origTitle);
    if (strength <= 0 || !isYearCompatible(t.year, mediaType, firstYear, latestYear, strength)) continue;

    let sc = null;
    if (t.rating && typeof t.rating.value === "number" && isFinite(t.rating.value) && t.rating.value > 0 && t.rating.value <= 10 && isReliableDoubanCount(t.rating.count)) {
      sc = Number(t.rating.value.toFixed(1));
    }
    const ep = parseDoubanEpisodesText([t.episodes_info, t.card_subtitle, t.abstract].filter(Boolean).join(" "));
    const ty = t.year ? parseInt(String(t.year), 10) : NaN;
    if (sc) ratedHits.push({ score: sc, ep, seasonExact, strength, yearDist: isNaN(ty) ? 20 : Math.abs(targetYear - ty) });
    else if (!unratedEpHit && seasonExact && (ep.airedEp || ep.totalEp || ep.isFinished)) {
      unratedEpHit = { score: null, airedEp: ep.airedEp, totalEp: ep.totalEp, isFinished: ep.isFinished, exactSeasonMatch: true, scoreExactSeason: false };
    }
  }
  if (ratedHits.length > 0) {
    ratedHits.sort((a, b) => {
      if (mediaType === "tv" && knownSeason && knownSeason > 1 && a.seasonExact !== b.seasonExact) return a.seasonExact ? -1 : 1;
      if (b.strength !== a.strength) return b.strength - a.strength;
      if (a.seasonExact !== b.seasonExact) return a.seasonExact ? -1 : 1;
      return a.yearDist - b.yearDist;
    });
    const top = ratedHits[0], hasUnratedSeasonEp = !!(unratedEpHit && !top.seasonExact);
    return {
      ok: true,
      result: {
        score: top.score,
        airedEp: top.seasonExact ? top.ep.airedEp : (hasUnratedSeasonEp ? unratedEpHit.airedEp : null),
        totalEp: top.seasonExact ? top.ep.totalEp : (hasUnratedSeasonEp ? unratedEpHit.totalEp : null),
        isFinished: top.seasonExact ? top.ep.isFinished : (hasUnratedSeasonEp ? unratedEpHit.isFinished : false),
        exactSeasonMatch: !!(top.seasonExact || hasUnratedSeasonEp), scoreExactSeason: top.seasonExact
      },
      rejectedIds: Array.from(nextRejected)
    };
  }
  return { ok: true, result: unratedEpHit, rejectedIds: Array.from(nextRejected) };
}

// ==============================================================================
// v3 轻量单键持久化缓存（24h TTL + 300 条容量治理，无 4 槽位复杂队列）
// ==============================================================================
const PERSIST_PENDING_IDX = new Map();
let PERSIST_IDX_CHAIN = Promise.resolve();
let PERSIST_IDX_QUEUED = false;
let PERSIST_KEYS_GOV_INFLIGHT = false;
let PERSIST_KEYS_GOV_PENDING = false;
let PERSIST_KEYS_GOV_QUEUED = false;
let PERSIST_KEYS_GOV_BACKOFF_UNTIL = 0;
let PERSIST_KEYS_GOV_WRITE_GEN = 0;
const PERSIST_KEYS_PENDING_SETS = new Set();
const PERSIST_UNSETTLED_RAW = new Set();
let PERSIST_KEY_SEQ = 0;
const PERSIST_KEY_LATEST = new Map();

function attachUnsettledTail(rawPromise, onSettled) {
  if (!rawPromise) return;
  const tail = rawPromise.then(onSettled, () => {});
  PERSIST_UNSETTLED_RAW.add(tail);
  tail.finally(() => PERSIST_UNSETTLED_RAW.delete(tail));
}

function trackPersistPromise(p) {
  PERSIST_INFLIGHT_WRITES.add(p);
  p.finally(() => PERSIST_INFLIGHT_WRITES.delete(p));
  return p;
}

function buildPersistScoreKey(mediaType, tmdbId, imdbId, title, origTitle, firstYear, latestYear, seasonNum) {
  const cleanTmdb = (tmdbId != null && /^\d+$/.test(String(tmdbId))) ? String(tmdbId) : "";
  const cleanImdb = (imdbId && /^tt\d+$/i.test(String(imdbId))) ? String(imdbId).toLowerCase() : "";
  const norm = normalizeStrict(title || origTitle || "");
  if (mediaType === "tv") {
    if (typeof seasonNum !== "number" || !isFinite(seasonNum) || seasonNum < 1) return "";
    const sNum = Math.floor(seasonNum);
    if (cleanTmdb) return `tv:tmdb:${cleanTmdb}:s${sNum}`;
    if (cleanImdb) return `tv:imdb:${cleanImdb}:s${sNum}`;
    return norm ? `tv:t:${norm}:s${sNum}:${sNum > 1 ? (latestYear || firstYear || "") : (firstYear || "")}` : "";
  }
  if (cleanTmdb) return `m:tmdb:${cleanTmdb}`;
  if (cleanImdb) return `m:imdb:${cleanImdb}`;
  return norm ? `m:t:${norm}:${firstYear || ""}` : "";
}

function parsePersistEntry(raw, now) {
  let obj = null;
  try {
    obj = (typeof raw === "string" && raw.trim()) ? JSON.parse(raw) : ((raw && typeof raw === "object" && !Array.isArray(raw)) ? raw : null);
  } catch (e) {
    return { valid: false, expired: false, entry: null };
  }
  if (!obj || typeof obj !== "object") return { valid: false, expired: false, entry: null };
  const s = safeRatingNum(obj.s), t = (typeof obj.t === "number" && isFinite(obj.t)) ? obj.t : 0;
  if (!s || !t || t > now + 60000) return { valid: false, expired: false, entry: null };
  const remainingTtl = PERSIST_TTL_MS - (now - t);
  if (remainingTtl <= 0) return { valid: false, expired: true, entry: null };
  return { valid: true, expired: false, entry: { s: Number(s.toFixed(1)), y: obj.y ? String(obj.y) : "", t }, remainingTtl };
}

function persistMemSet(persistKey, entry) {
  if (!persistKey || !entry || !safeRatingNum(entry.s)) return false;
  if (PERSIST_SCORE_MAP.has(persistKey)) PERSIST_SCORE_MAP.delete(persistKey);
  PERSIST_SCORE_MAP.set(persistKey, entry);
  const now = Date.now();
  for (const [k, v] of PERSIST_SCORE_MAP.entries()) {
    if (!v || (now - v.t) >= PERSIST_TTL_MS) PERSIST_SCORE_MAP.delete(k);
  }
  let evicted = false;
  while (PERSIST_SCORE_MAP.size > PERSIST_MAX_ENTRIES) {
    let oldestKey = null, oldestTs = Infinity;
    for (const [k, v] of PERSIST_SCORE_MAP.entries()) {
      const vt = v && typeof v.t === "number" ? v.t : 0;
      if (vt < oldestTs) {
        oldestTs = vt;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) {
      PERSIST_SCORE_MAP.delete(oldestKey);
      evicted = true;
    } else {
      break;
    }
  }
  return evicted;
}

function storageCallWithTimeout(methodName, args, timeoutMs, fallbackRes, immediate = false) {
  const state = { timedOut: false };
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage[methodName] !== "function") {
    return { promise: Promise.resolve(fallbackRes), rawPromise: null, state };
  }
  let rawPromise;
  try {
    rawPromise = (immediate || methodName === "set")
      ? Promise.resolve(Widget.storage[methodName](...args))
      : Promise.resolve().then(() => Widget.storage[methodName](...args));
  } catch (e) {
    return { promise: Promise.resolve(fallbackRes), rawPromise: null, state };
  }
  let timer = null;
  const promise = new Promise((resolve) => {
    let settled = false;
    const done = (res) => { if (settled) return; settled = true; if (timer) clearTimeout(timer); resolve(res); };
    if (timeoutMs > 0 && typeof setTimeout === "function") timer = setTimeout(() => { state.timedOut = true; done({ ...fallbackRes, timedOut: true, rawPromise }); }, timeoutMs);
    rawPromise.then((value) => done({ timedOut: false, ok: true, value, rawPromise }), () => done({ ...fallbackRes, rawPromise }));
  });
  return { promise, rawPromise, state };
}

function writePersistItemWithGuard(persistKey, entry, mySeq, replayDepth = 0) {
  const call = storageCallWithTimeout(
    "set",
    [PERSIST_ITEM_PREFIX + persistKey, JSON.stringify(entry)],
    PERSIST_SET_TIMEOUT_MS,
    { timedOut: false, ok: false, rawPromise: null },
    true
  );
  trackPersistPromise(call.promise);
  if (replayDepth > 0 && typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.keys === "function") {
    PERSIST_KEYS_GOV_WRITE_GEN++;
    PERSIST_KEYS_PENDING_SETS.add(call.promise);
    call.promise.finally(() => PERSIST_KEYS_PENDING_SETS.delete(call.promise));
    schedulePersistKeysGovernance();
  }
  attachUnsettledTail(call.rawPromise, () => {
    const latest = PERSIST_KEY_LATEST.get(persistKey);
    if (latest && latest.seq > mySeq && replayDepth < 4) {
      writePersistItemWithGuard(persistKey, latest.entry, latest.seq, replayDepth + 1);
    } else if (call.state.timedOut && typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.keys === "function") {
      PERSIST_KEYS_GOV_WRITE_GEN++;
      schedulePersistKeysGovernance();
    }
  });
  return call.promise;
}

function removePersistItemWithGuard(pk, seqBeforeOverride) {
  const seqBefore = (typeof seqBeforeOverride === "number") ? seqBeforeOverride : ((PERSIST_KEY_LATEST.get(pk) || {}).seq || 0);
  const call = storageCallWithTimeout(
    "remove",
    [PERSIST_ITEM_PREFIX + pk],
    PERSIST_SET_TIMEOUT_MS,
    { timedOut: false, ok: false, rawPromise: null },
    true
  );
  trackPersistPromise(call.promise);
  attachUnsettledTail(call.rawPromise, () => {
    const latest = PERSIST_KEY_LATEST.get(pk);
    if (latest && latest.seq > seqBefore && (Date.now() - latest.entry.t) < PERSIST_TTL_MS) {
      writePersistItemWithGuard(pk, latest.entry, latest.seq, 1);
    }
  });
  return call.promise;
}

function storageGetWithTimeout(storageKey, timeoutMs = PERSIST_READ_TIMEOUT_MS) {
  return storageCallWithTimeout("get", [storageKey], timeoutMs, { timedOut: false, ok: false, value: null });
}
function storageSetWithTimeout(storageKey, value, timeoutMs = PERSIST_SET_TIMEOUT_MS) {
  return storageCallWithTimeout("set", [storageKey, value], timeoutMs, { timedOut: false, ok: false, rawPromise: null }).promise;
}
function storageRemoveWithTimeout(storageKey, timeoutMs = PERSIST_SET_TIMEOUT_MS) {
  return storageCallWithTimeout("remove", [storageKey], timeoutMs, { timedOut: false, ok: false, rawPromise: null }).promise;
}

async function readPersistedScore(persistKey) {
  if (!persistKey) return null;
  const now = Date.now(), memHit = PERSIST_SCORE_MAP.get(persistKey);
  if (memHit) {
    const rem = PERSIST_TTL_MS - (now - memHit.t);
    if (rem > 0 && memHit.t <= now + 60000) return { ...memHit, remainingTtl: rem };
    PERSIST_SCORE_MAP.delete(persistKey);
  }
  if (now < PERSIST_READ_BACKOFF_UNTIL) return null;
  const res = await storageGetWithTimeout(PERSIST_ITEM_PREFIX + persistKey, PERSIST_READ_TIMEOUT_MS).promise;
  if (res.timedOut) {
    PERSIST_READ_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
    return null;
  }
  if (!res.ok) return null;
  const afterNow = Date.now(), parsed = parsePersistEntry(res.value, afterNow);
  const memNow = PERSIST_SCORE_MAP.get(persistKey);
  if (memNow && (afterNow - memNow.t) < PERSIST_TTL_MS && (!parsed.valid || memNow.t >= parsed.entry.t)) {
    return { ...memNow, remainingTtl: PERSIST_TTL_MS - (afterNow - memNow.t) };
  }
  if (!parsed.valid) return null;
  persistMemSet(persistKey, parsed.entry);
  return { ...parsed.entry, remainingTtl: parsed.remainingTtl };
}

async function runPersistGovernanceByKeys() {
  if (typeof Widget === "undefined" || !Widget.storage || typeof Widget.storage.keys !== "function") return;
  if (Date.now() < PERSIST_KEYS_GOV_BACKOFF_UNTIL) return;
  if (PERSIST_KEYS_GOV_INFLIGHT) {
    PERSIST_KEYS_GOV_PENDING = true;
    return;
  }
  PERSIST_KEYS_GOV_INFLIGHT = true;
  try {
    let evictRetries = 0, genAtStart = 0;
    do {
      genAtStart = PERSIST_KEYS_GOV_WRITE_GEN;
      PERSIST_KEYS_GOV_PENDING = false;
      while (PERSIST_KEYS_PENDING_SETS.size > 0) {
        await Promise.all(Array.from(PERSIST_KEYS_PENDING_SETS).map((sp) => sp.catch(() => {})));
      }
      if (Date.now() < PERSIST_KEYS_GOV_BACKOFF_UNTIL) return;
      const keysRes = await storageCallWithTimeout("keys", [], PERSIST_READ_TIMEOUT_MS, { timedOut: false, ok: false, value: null }).promise;
      if (keysRes.timedOut) {
        PERSIST_KEYS_GOV_BACKOFF_UNTIL = Date.now() + PERSIST_READ_BACKOFF_MS;
        return;
      }
      if (!keysRes.ok) return;
      const rawKeys = keysRes.value;
      const itemKeys = Array.isArray(rawKeys) ? rawKeys.filter((k) => typeof k === "string" && k.startsWith(PERSIST_ITEM_PREFIX)) : [];
      if (itemKeys.length <= PERSIST_MAX_ENTRIES) { evictRetries = 0; continue; }
      const now = Date.now(), valid = [];
      await mapWithConcurrency(itemKeys, 12, async (fullKey) => {
        const pk = fullKey.slice(PERSIST_ITEM_PREFIX.length), mem = PERSIST_SCORE_MAP.get(pk);
        if (mem && (now - mem.t) < PERSIST_TTL_MS) {
          valid.push({ fullKey, t: mem.t });
          return;
        }
        const r = await storageGetWithTimeout(fullKey, PERSIST_READ_TIMEOUT_MS).promise;
        if (!r.ok) return;
        const parsed = parsePersistEntry(r.value, now);
        if (!parsed.valid) {
          const seqAtStart = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
          const memNow = PERSIST_SCORE_MAP.get(pk);
          if (memNow && (Date.now() - memNow.t) < PERSIST_TTL_MS) { valid.push({ fullKey, t: memNow.t }); return; }
          const recheck = await storageGetWithTimeout(fullKey, PERSIST_READ_TIMEOUT_MS).promise;
          if (!recheck.ok) return;
          const reParsed = parsePersistEntry(recheck.value, Date.now());
          if (reParsed.valid) { valid.push({ fullKey, t: reParsed.entry.t }); return; }
          const memAfter = PERSIST_SCORE_MAP.get(pk);
          const seqNow = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
          if ((memAfter && (Date.now() - memAfter.t) < PERSIST_TTL_MS) || seqNow > seqAtStart) valid.push({ fullKey, t: (memAfter && memAfter.t) || Date.now() });
          else await removePersistItemWithGuard(pk, seqAtStart);
        } else {
          valid.push({ fullKey, t: parsed.entry.t });
        }
      });
      if (valid.length > PERSIST_MAX_ENTRIES) {
        valid.sort((a, b) => a.t - b.t);
        const excess = valid.slice(0, valid.length - PERSIST_MAX_ENTRIES);
        let refreshedDuringEvict = false;
        await mapWithConcurrency(excess, 12, async (x) => {
          const pk = x.fullKey.slice(PERSIST_ITEM_PREFIX.length), memNow = PERSIST_SCORE_MAP.get(pk);
          const seqAtStart = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
          if (memNow && memNow.t > x.t && (Date.now() - memNow.t) < PERSIST_TTL_MS) {
            refreshedDuringEvict = true;
            return;
          }
          const latestRes = await storageGetWithTimeout(x.fullKey, PERSIST_READ_TIMEOUT_MS).promise;
          if (!latestRes.ok) return;
          const memAfter = PERSIST_SCORE_MAP.get(pk);
          const seqNow = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
          if ((memAfter && memAfter.t > x.t && (Date.now() - memAfter.t) < PERSIST_TTL_MS) || seqNow > seqAtStart) {
            refreshedDuringEvict = true;
            return;
          }
          const latestParsed = parsePersistEntry(latestRes.value, Date.now());
          if (latestParsed.valid && latestParsed.entry.t > x.t) {
            if (!memAfter || latestParsed.entry.t > memAfter.t) persistMemSet(pk, latestParsed.entry);
            refreshedDuringEvict = true;
            return;
          }
          await removePersistItemWithGuard(pk, seqAtStart);
          const curMem = PERSIST_SCORE_MAP.get(pk);
          if (curMem && curMem.t <= x.t && ((PERSIST_KEY_LATEST.get(pk) || {}).seq || 0) === seqAtStart) PERSIST_SCORE_MAP.delete(pk);
        });
        if (refreshedDuringEvict) { PERSIST_KEYS_GOV_PENDING = true; evictRetries++; }
        else evictRetries = 0;
      } else {
        evictRetries = 0;
      }
    } while (PERSIST_KEYS_GOV_WRITE_GEN !== genAtStart || (PERSIST_KEYS_GOV_PENDING && evictRetries < 4));
  } catch (e) {} finally {
    PERSIST_KEYS_GOV_PENDING = false;
    PERSIST_KEYS_GOV_INFLIGHT = false;
  }
}

function schedulePersistKeysGovernance() {
  if (Date.now() < PERSIST_KEYS_GOV_BACKOFF_UNTIL) return;
  if (PERSIST_KEYS_GOV_INFLIGHT) {
    PERSIST_KEYS_GOV_PENDING = true;
    return;
  }
  if (PERSIST_KEYS_GOV_QUEUED) return;
  PERSIST_KEYS_GOV_QUEUED = true;
  const govP = Promise.resolve().then(async () => {
    PERSIST_KEYS_GOV_QUEUED = false;
    if (PERSIST_KEYS_PENDING_SETS.size > 0) {
      await Promise.all(Array.from(PERSIST_KEYS_PENDING_SETS).map((sp) => sp.catch(() => {})));
    }
    await runPersistGovernanceByKeys();
  });
  trackPersistPromise(govP);
}

function schedulePersistIdxFlush() {
  if (PERSIST_IDX_QUEUED || !PERSIST_PENDING_IDX.size) return Promise.resolve();
  PERSIST_IDX_QUEUED = true;
  const run = async () => {
    PERSIST_IDX_QUEUED = false;
    if (!PERSIST_PENDING_IDX.size) return;
    const batch = Array.from(PERSIST_PENDING_IDX.entries());
    PERSIST_PENDING_IDX.clear();
    const res = await storageGetWithTimeout(PERSIST_INDEX_KEY, PERSIST_READ_TIMEOUT_MS).promise;
    if (!res.ok) return;
    let rawMap = {};
    try {
      const parsed = (typeof res.value === "string" && res.value.trim()) ? JSON.parse(res.value) : res.value;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        rawMap = (parsed.entries && typeof parsed.entries === "object") ? parsed.entries : parsed;
      }
    } catch (e) { rawMap = {}; }
    const now = Date.now(), clean = {}, rmCandidates = new Map();
    for (const [k, ts] of Object.entries(rawMap)) {
      if (typeof ts === "number" && isFinite(ts) && ts > 0 && ts <= now + 60000 && (now - ts) < PERSIST_TTL_MS) clean[k] = ts;
      else rmCandidates.set(k, (typeof ts === "number" && isFinite(ts)) ? ts : 0);
    }
    for (const [k, ts] of batch) {
      if (typeof ts === "number" && isFinite(ts) && ts > 0 && ts <= now + 60000 && (now - ts) < PERSIST_TTL_MS) {
        clean[k] = Math.max(clean[k] || 0, ts);
        rmCandidates.delete(k);
      }
    }
    const sorted = Object.entries(clean).sort((a, b) => a[1] - b[1]);
    while (sorted.length > PERSIST_MAX_ENTRIES) {
      const [evKey, evTs] = sorted.shift();
      delete clean[evKey];
      rmCandidates.set(evKey, evTs);
    }
    const writeIdxP = storageSetWithTimeout(PERSIST_INDEX_KEY, JSON.stringify({ v: 3, entries: clean }), PERSIST_SET_TIMEOUT_MS);
    const pruneRmP = mapWithConcurrency(Array.from(rmCandidates.entries()), 12, async ([pk, oldTs]) => {
      if (Object.prototype.hasOwnProperty.call(clean, pk) || PERSIST_PENDING_IDX.has(pk)) return;
      const seqAtStart = (PERSIST_KEY_LATEST.get(pk) || {}).seq || 0;
      const mem = PERSIST_SCORE_MAP.get(pk);
      if (mem && mem.t > oldTs && (Date.now() - mem.t) < PERSIST_TTL_MS) return;
      const fk = PERSIST_ITEM_PREFIX + pk;
      const r = await storageGetWithTimeout(fk, PERSIST_READ_TIMEOUT_MS).promise;
      if (r.ok) {
        const parsed = parsePersistEntry(r.value, Date.now());
        if (parsed.valid && parsed.entry.t > oldTs) return;
      }
      if (PERSIST_PENDING_IDX.has(pk) || ((PERSIST_KEY_LATEST.get(pk) || {}).seq || 0) > seqAtStart) return;
      const memAfter = PERSIST_SCORE_MAP.get(pk);
      if (memAfter && memAfter.t > oldTs && (Date.now() - memAfter.t) < PERSIST_TTL_MS) return;
      await removePersistItemWithGuard(pk, seqAtStart);
    });
    await Promise.all([writeIdxP, pruneRmP]);
  };
  PERSIST_IDX_CHAIN = trackPersistPromise(PERSIST_IDX_CHAIN.then(run, run));
  return PERSIST_IDX_CHAIN;
}

function savePersistedScore(persistKey, score, year, tsOverride) {
  const s = safeRatingNum(score);
  if (!persistKey || !s) return;
  const ts = (typeof tsOverride === "number" && isFinite(tsOverride) && tsOverride > 0) ? tsOverride : Date.now();
  const prevMem = PERSIST_SCORE_MAP.get(persistKey);
  if (prevMem && prevMem.t > ts) return;
  const entry = { s: Number(s.toFixed(1)), y: year ? String(year) : "", t: ts };
  persistMemSet(persistKey, entry);
  const mySeq = ++PERSIST_KEY_SEQ;
  mapSetBounded(PERSIST_KEY_LATEST, persistKey, { seq: mySeq, entry }, 600);
  if (typeof Widget !== "undefined" && Widget.storage && typeof Widget.storage.set === "function") {
    const setP = writePersistItemWithGuard(persistKey, entry, mySeq, 0);
    if (typeof Widget.storage.keys === "function") {
      PERSIST_KEYS_GOV_WRITE_GEN++;
      PERSIST_KEYS_PENDING_SETS.add(setP);
      setP.finally(() => PERSIST_KEYS_PENDING_SETS.delete(setP));
      schedulePersistKeysGovernance();
    } else {
      PERSIST_PENDING_IDX.set(persistKey, ts);
      schedulePersistIdxFlush();
    }
  }
}

async function drainUnsettledRaw() {
  if (!PERSIST_UNSETTLED_RAW.size) return;
  if (typeof setTimeout !== "function") {
    for (let i = 0; i < 6 && PERSIST_UNSETTLED_RAW.size > 0; i++) await Promise.resolve();
    return;
  }
  let timer = null;
  await Promise.race([
    Promise.all(Array.from(PERSIST_UNSETTLED_RAW).map((p) => p.catch(() => {}))),
    new Promise((resolve) => { timer = setTimeout(resolve, 0); })
  ]).finally(() => { if (timer) clearTimeout(timer); });
}

async function flushPersistedScores(maxWaitMs = 150) {
  if (PERSIST_PENDING_IDX.size > 0) schedulePersistIdxFlush();
  await drainUnsettledRaw();
  if (!PERSIST_INFLIGHT_WRITES.size) return;
  const deadline = Date.now() + maxWaitMs;
  const waitBatch = () => Promise.all(Array.from(PERSIST_INFLIGHT_WRITES).map((p) => p.catch(() => {})));
  if (typeof setTimeout !== "function") {
    while (PERSIST_INFLIGHT_WRITES.size > 0) {
      await waitBatch();
      if (!PERSIST_INFLIGHT_WRITES.size && PERSIST_UNSETTLED_RAW.size > 0) await drainUnsettledRaw();
    }
    return;
  }
  while (PERSIST_INFLIGHT_WRITES.size > 0) {
    const rem = deadline - Date.now();
    if (rem <= 0) break;
    let timer = null;
    await Promise.race([waitBatch(), new Promise((resolve) => { timer = setTimeout(resolve, rem); })])
      .finally(() => { if (timer) clearTimeout(timer); });
    if (!PERSIST_INFLIGHT_WRITES.size && PERSIST_UNSETTLED_RAW.size > 0) await drainUnsettledRaw();
  }
}

async function fetchDoubanPrecision(ctx) {
  const { title, origTitle, tmdbId, imdbId, firstYear, latestYear, mediaType, seasonNum } = ctx;
  if (!title && !origTitle && !imdbId && tmdbId == null) return null;

  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const isS2Plus = !!(mediaType === "tv" && knownSeason && knownSeason > 1);
  const needEp = (mediaType === "tv") && (ctx.needEp !== false);
  const cleanTmdb = (tmdbId != null && /^\d+$/.test(String(tmdbId))) ? String(tmdbId) : "";
  const cleanImdb = (imdbId && /^tt\d+$/i.test(String(imdbId))) ? String(imdbId).toLowerCase() : "";
  const idToken = cleanTmdb ? `id${cleanTmdb}` : (cleanImdb || normalizeStrict(title || origTitle));
  const seasonToken = (mediaType === "tv") ? (knownSeason ? `s${knownSeason}` : "s0") : "s1";
  const cacheKey = `${mediaType}:${idToken}:${seasonToken}:${firstYear || ""}`;
  const cached = cacheGet(DOUBAN_ITEM_CACHE, cacheKey);
  if (cached.hit) return cached.value;

  const innerKey = `dbp:${cacheKey}`;
  const readInnerPrio = () => readFlightPriority(innerKey, 130);
  registerFlightCaller(innerKey, ctx && ctx.priority, DOUBAN_GATE, ctx && ctx.childFlights);
  return dedupeFlight(innerKey, async () => {
    const persistKey = buildPersistScoreKey(mediaType, tmdbId, imdbId, title, origTitle, firstYear, latestYear, knownSeason);
    const pHit = await readPersistedScore(persistKey);
    if (pHit && safeRatingNum(pHit.s) && pHit.remainingTtl > 0) {
      const persistedHit = {
        score: pHit.s,
        year: pHit.y || "",
        airedEp: null,
        totalEp: null,
        isFinished: false,
        exactSeasonMatch: false,
        scoreExactSeason: true,
        _persistRemainingTtl: pHit.remainingTtl
      };
      cacheSet(DOUBAN_ITEM_CACHE, cacheKey, persistedHit, Math.min(CACHE_TTL_MS, pHit.remainingTtl));
      return persistedHit;
    }
    if (ctx && ctx.skipOnGetBackoff && isDoubanGetBackoffActive()) return null;

    let best = null, hadConfirmedResponse = false, hadDetailFailure = false, seasonUpgradeFailed = false;
    const rejectedSubjectIds = new Set();
    const tmdbTitleRef = title || origTitle || "", tmdbTitleCombined = [title, origTitle].filter(Boolean).join(" ");
    const needOrigTitle = (mediaType === "movie")
      ? (extractTitlePartNums(tmdbTitleCombined).length > 0 || extractTitleSeasonNums(tmdbTitleCombined).length > 0)
      : (extractTitlePartNums(tmdbTitleCombined).length > 0);

    const mergeBest = (res, allowEp) => {
      if (!res) return;
      hadConfirmedResponse = true;
      if (!res.score && !res.airedEp && !res.totalEp && !res.isFinished) return;
      const useEp = allowEp !== false, nA = useEp ? (res.airedEp || null) : null, nT = useEp ? (res.totalEp || null) : null;
      const nFin = useEp ? !!res.isFinished : false, nEx = useEp ? (res.exactSeasonMatch !== false) : false;
      const nScore = res.score || null, nScoreEx = !!(nScore && (res.scoreExactSeason !== undefined ? res.scoreExactSeason : useEp));
      if (!nScore && !nA && !nT && !nFin) return;
      if (!best) {
        best = { score: nScore, airedEp: nA, totalEp: nT, isFinished: nFin, exactSeasonMatch: nEx, scoreExactSeason: nScoreEx };
        return;
      }
      let mergedScore = best.score, mergedScoreExact = !!best.scoreExactSeason;
      if (nScore && (!mergedScore || (nScoreEx && !mergedScoreExact))) { mergedScore = nScore; mergedScoreExact = nScoreEx; }
      best = {
        score: mergedScore,
        airedEp: Math.max(best.airedEp || 0, nA || 0) || null,
        totalEp: Math.max(best.totalEp || 0, nT || 0) || null,
        isFinished: !!(best.isFinished || nFin),
        exactSeasonMatch: !!(best.exactSeasonMatch || nEx),
        scoreExactSeason: mergedScoreExact
      };
    };

    if (imdbId) {
      const imdbRes = await fetchDoubanByImdbDirect(imdbId, mediaType, knownSeason, tmdbTitleCombined, {
        needEp, needOrigTitle, targetTitle: title, targetOrig: origTitle,
        rejectedIds: rejectedSubjectIds, skipOnGetBackoff: !!(ctx && ctx.skipOnGetBackoff), priority: readInnerPrio, tag: innerKey
      });
      if (imdbRes) mergeBest(imdbRes, imdbRes.exactSeasonMatch !== false);
      else hadDetailFailure = true;
    }

    const needSeasonScoreUpgrade = !!(isS2Plus && best && best.score && !best.scoreExactSeason);
    if (!best || !best.score || needSeasonScoreUpgrade) {
      if (ctx && ctx.skipOnGetBackoff && isDoubanGetBackoffActive()) {
        hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true;
      } else {
        const cleanBaseQ = stripBracketChunks(title || origTitle);
        let primaryQ = cleanBaseQ;
        if (needSeasonScoreUpgrade && cleanBaseQ && !isTitleSeasonMatch(cleanBaseQ, knownSeason, tmdbTitleRef)) {
          primaryQ = NUM_TO_CN[knownSeason] ? `${cleanBaseQ} 第${NUM_TO_CN[knownSeason]}季` : `${cleanBaseQ} 第${knownSeason}季`;
        }
        const wx = await queryDoubanRexxarSearch(
          primaryQ,
          title,
          origTitle,
          firstYear,
          latestYear,
          mediaType,
          knownSeason,
          readInnerPrio(),
          innerKey,
          rejectedSubjectIds
        );
        if (wx && Array.isArray(wx.rejectedIds)) for (const rId of wx.rejectedIds) rejectedSubjectIds.add(String(rId));
        if (wx.ok) { hadConfirmedResponse = true; if (wx.result) mergeBest(wx.result, wx.result.exactSeasonMatch !== false); }
        else if (primaryQ) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; }
      }
    }

    const isSeasonUpgradeCh3 = !!(isS2Plus && best && best.score && !best.scoreExactSeason);
    if (!best || !best.score || isSeasonUpgradeCh3) {
      if (ctx && ctx.skipOnGetBackoff && isDoubanGetBackoffActive()) {
        hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true;
      } else {
        const queryVariants = [], pushQ = (q) => { const c = (q || "").trim(); if (c && c.length >= 2 && queryVariants.indexOf(c) === -1) queryVariants.push(c); };
        if (isSeasonUpgradeCh3) {
          const cleanTitle = stripBracketChunks(title || origTitle);
          if (cleanTitle) {
            pushQ(NUM_TO_CN[knownSeason] ? `${cleanTitle} 第${NUM_TO_CN[knownSeason]}季` : `${cleanTitle} 第${knownSeason}季`);
            pushQ(`${cleanTitle} 第${knownSeason}季`);
          }
          if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) pushQ(`${stripBracketChunks(origTitle)} Season ${knownSeason}`);
        } else {
          if (isS2Plus && title) {
            pushQ(NUM_TO_CN[knownSeason] ? `${title} 第${NUM_TO_CN[knownSeason]}季` : `${title} 第${knownSeason}季`);
            pushQ(`${title} 第${knownSeason}季`);
          }
          pushQ(title); pushQ(stripBracketChunks(title)); pushQ(extractMainBeforeColon(title));
          if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) pushQ(origTitle);
        }

        const seenCandIds = new Set(), maxQueries = 2, MAX_CH3_DETAILS = 2;
        let totalDetailChecks = 0, hadSuggestOk = false, hadSuggestFail = false;
        const hasDistinctOrig = !!(origTitle && normalizeStrict(origTitle) && normalizeStrict(origTitle) !== normalizeStrict(title || ""));

        for (let qi = 0; qi < Math.min(queryVariants.length, maxQueries) && totalDetailChecks < MAX_CH3_DETAILS; qi++) {
          const found = await queryDoubanSuggestCandidates(
            queryVariants[qi],
            title,
            origTitle,
            firstYear,
            latestYear,
            mediaType,
            knownSeason,
            readInnerPrio(),
            innerKey
          );
          if (found.ok) hadSuggestOk = true; else hadSuggestFail = true;
          if (found && Array.isArray(found.rejectedIds)) for (const rId of found.rejectedIds) rejectedSubjectIds.add(String(rId));
          for (const cand of (found.list || [])) {
            if (totalDetailChecks >= MAX_CH3_DETAILS) break;
            if (!cand || !cand.id || seenCandIds.has(cand.id) || rejectedSubjectIds.has(String(cand.id))) continue;
            if (isSeasonUpgradeCh3 && cand.seasonExact === false) continue;
            seenCandIds.add(cand.id); totalDetailChecks++;
            const checkDetOrig = needOrigTitle || (hasDistinctOrig && !cand.origVerified && (mediaType === "movie" || normalizeStrict(title || "").length <= 4));
            const det = await fetchDoubanDetailBySubjectId(
              cand.id,
              mediaType,
              { needEp, needOrigTitle: checkDetOrig, preserveEvidence: true, priority: readInnerPrio, tag: innerKey }
            );
            if (!det) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; continue; }
            if (det.partialError || det.hadSubError) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; }
            const candFields = (Array.isArray(cand.titleFields) && cand.titleFields.length) ? cand.titleFields : (cand.title ? [cand.title] : []);
            const vRes = validateDoubanSubjectCandidate({
              mediaType, seasonNum: knownSeason, detail: det, fallbackTitle: cand.title || "", candFields,
              candEp: cand.epCount, targetTitle: title, targetOrig: origTitle, qTitleFields: [title, origTitle], qDerivFields: [title, origTitle], imdbMode: false
            });
            if (vRes.reject) { rejectedSubjectIds.add(String(cand.id)); continue; }
            if (det.partialError || (isSeasonUpgradeCh3 && mediaType === "tv" && !vRes.exact)) continue;
            const allowEp = mediaType === "tv" ? vRes.exact : true;
            if (allowEp && !det.totalEp && cand.epCount) det.totalEp = cand.epCount;
            det.exactSeasonMatch = allowEp; det.scoreExactSeason = !!(det.score && allowEp);
            mergeBest(det, allowEp);
            if (best && best.score && (!isS2Plus || best.scoreExactSeason)) break;
          }
          if (best && best.score && (!isS2Plus || best.scoreExactSeason)) break;
        }
        if (hadSuggestFail) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; }
        if (hadSuggestOk && !hadSuggestFail) hadConfirmedResponse = true;
        else if (!hadSuggestOk && queryVariants.length > 0) { hadDetailFailure = true; if (isS2Plus) seasonUpgradeFailed = true; }
      }
    }

    if (best && (best.score || best.airedEp || best.totalEp || best.isFinished)) {
      const isShortRetry = !!(isS2Plus && best.score && !best.scoreExactSeason && seasonUpgradeFailed);
      const resultOut = isShortRetry ? { ...best, _shortTtl: true } : best;
      cacheSet(DOUBAN_ITEM_CACHE, cacheKey, resultOut, isShortRetry ? NEG_CACHE_TTL_MS : CACHE_TTL_MS);
      if ((mediaType !== "tv") || (!!knownSeason && (best.scoreExactSeason || best.exactSeasonMatch))) {
        let poolTitle = title || "", poolOrig = origTitle || "";
        if (isS2Plus) {
          if (poolTitle && !isTitleSeasonMatch(poolTitle, knownSeason, tmdbTitleRef)) poolTitle = `${poolTitle} 第${knownSeason}季`;
          if (poolOrig && !isTitleSeasonMatch(poolOrig, knownSeason, tmdbTitleRef)) poolOrig = `${poolOrig} Season ${knownSeason}`;
        }
        upsertDoubanPool(poolTitle || poolOrig, poolTitle ? poolOrig : "", mediaType, {
          year: latestYear || firstYear || "", ...best, ...((mediaType === "tv" && !best.scoreExactSeason) ? { score: null } : null)
        }, { skipNonStrict: isS2Plus });
      }
      if (best.score && persistKey && (mediaType !== "tv" || (!!knownSeason && best.scoreExactSeason))) {
        savePersistedScore(persistKey, best.score, latestYear || firstYear || "");
      }
      return resultOut;
    } else if (hadConfirmedResponse && !hadDetailFailure) {
      cacheSet(DOUBAN_ITEM_CACHE, cacheKey, null, NEG_CACHE_TTL_MS);
    }
    return best;
  });
}
