// ==============================================================================
// 标题归一化、季号/衍生/续集消歧、豆瓣批量热榜池与外部榜单共享匹配
// ==============================================================================
const CN_NUM_MAP = { "零": 0, "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10 };
const NUM_TO_CN = { 1: "一", 2: "二", 3: "三", 4: "四", 5: "五", 6: "六", 7: "七", 8: "八", 9: "九", 10: "十" };

function cnNumeralToInt(str) {
  if (!str) return null;
  const s = String(str).trim();
  if (!/^[零一二三四五六七八九十]+$/.test(s)) return null;
  if (s === "零") return 0;
  if (s === "十") return 10;
  const tenIdx = s.indexOf("十");
  if (tenIdx !== -1) {
    const left = s.slice(0, tenIdx), right = s.slice(tenIdx + 1);
    const tens = left ? CN_NUM_MAP[left] : 1;
    const ones = right ? CN_NUM_MAP[right] : 0;
    if (!tens || tens >= 10 || ones === undefined || ones >= 10) return null;
    return tens * 10 + ones;
  }
  return (s.length === 1 && CN_NUM_MAP[s] !== undefined) ? CN_NUM_MAP[s] : null;
}

function unifyNumerals(str) {
  if (!str) return "";
  let s = String(str).replace(/[０-９Ａ-Ｚａ-ｚ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0));
  s = s.replace(/第([零一二三四五六七八九十]{1,3})([季部集期])/g, (m, cn, u) => {
    const n = cnNumeralToInt(cn);
    return n !== null ? `第${n}${u}` : m;
  });
  return s.replace(/\bIII\b/gi, "3").replace(/\bII\b/gi, "2").replace(/\bIV\b/gi, "4").replace(/Ⅱ/g, "2").replace(/Ⅲ/g, "3").replace(/Ⅳ/g, "4");
}

function safeTrimString(val) {
  if (typeof val === "string") return val.trim();
  return (typeof val === "number" && isFinite(val)) ? String(val) : "";
}

function stripBracketChunks(str) {
  const s = safeTrimString(str);
  if (!s) return "";
  if (!/[\[\(\uFF08\u3010]/.test(s)) return s.replace(/\s+/g, " ").trim();
  const openToClose = { "[": "]", "(": ")", "（": "）", "【": "】" };
  const noClose = { "[": false, "(": false, "（": false, "【": false };
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i], closeCh = openToClose[ch];
    if (closeCh && !noClose[ch]) {
      const closeIdx = s.indexOf(closeCh, i + 1);
      if (closeIdx !== -1) { out.push(" "); i = closeIdx; continue; }
      noClose[ch] = true;
    }
    out.push(ch);
  }
  return out.join("").replace(/\s+/g, " ").trim();
}

function extractBracketChunks(str) {
  const s = safeTrimString(str);
  if (!s || !/[\[\(\uFF08\u3010]/.test(s)) return [];
  const openToClose = { "[": "]", "(": ")", "（": "）", "【": "】" };
  const noClose = { "[": false, "(": false, "（": false, "【": false };
  const chunks = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i], closeCh = openToClose[ch];
    if (closeCh && !noClose[ch]) {
      const closeIdx = s.indexOf(closeCh, i + 1);
      if (closeIdx !== -1) {
        const inner = s.slice(i + 1, closeIdx).trim();
        if (inner) chunks.push(inner);
        i = closeIdx;
        continue;
      }
      noClose[ch] = true;
    }
  }
  return chunks;
}

const TITLE_PUNCT_RE = /[\s·\-—_:：,，.。!！?？'"“”‘’()（）\[\]【】《》]+/g;
function normalizeStrict(str) {
  return str ? unifyNumerals(str).toLowerCase().replace(TITLE_PUNCT_RE, "") : "";
}

function normalizeBase(str) {
  if (!str) return "";
  return unifyNumerals(str)
    .toLowerCase()
    .replace(/第\d+[季部]/g, "")
    .replace(/season\s*\d+/gi, "")
    .replace(/part\s*\d+/gi, "")
    .replace(/剧场版/g, "")
    .replace(TITLE_PUNCT_RE, "");
}

function extractMainBeforeColon(str) {
  if (!str) return "";
  const head = (String(str).split(/[:：—\-]\s*/)[0] || "").trim();
  if (!head) return "";
  return head.length >= (/[\u4e00-\u9fff]/.test(head) ? 2 : 4) ? head : "";
}

function extractFirstSegment(str) {
  if (!str) return "";
  const segs = stripBracketChunks(str).split(/\s+/);
  const first = (segs[0] || "").trim();
  return (segs.length >= 2 && /[一-龥]/.test(first) && first.length >= 3) ? first : "";
}

function buildTitleKeys(title, origTitle) {
  const keys = new Set();
  for (const raw of [title, origTitle].filter(Boolean)) {
    for (const v of [raw, stripBracketChunks(raw), extractMainBeforeColon(raw), extractFirstSegment(raw)]) {
      if (!v) continue;
      const s1 = normalizeStrict(v), s2 = normalizeBase(v);
      if (s1 && s1.length >= 2) keys.add(s1);
      if (s2 && s2.length >= 2) keys.add(s2);
    }
  }
  return Array.from(keys);
}

function titleMatchStrength(doubanTitle, tmdbTitle, tmdbOrigTitle) {
  if (!doubanTitle) return 0;
  const dStrict = normalizeStrict(doubanTitle), dBase = normalizeBase(doubanTitle);
  const tStrictList = [normalizeStrict(tmdbTitle), normalizeStrict(tmdbOrigTitle)].filter(Boolean);
  const tBaseList = [normalizeBase(tmdbTitle), normalizeBase(tmdbOrigTitle)].filter(Boolean);
  if (dStrict && tStrictList.some((ts) => dStrict === ts)) return 3;
  if (dBase && tBaseList.some((tb) => dBase === tb)) return 3;

  const dKeys = buildTitleKeys(doubanTitle, ""), tKeys = buildTitleKeys(tmdbTitle, tmdbOrigTitle);
  let best = 0;
  for (const dk of dKeys) {
    for (const tk of tKeys) {
      if (dk === tk && dk.length >= 2) return 2;
      const minLen = Math.min(dk.length, tk.length), maxLen = Math.max(dk.length, tk.length);
      const minPrefix = (/[\u4e00-\u9fff]/.test(dk) && /[\u4e00-\u9fff]/.test(tk)) ? 3 : 4;
      if (minLen >= minPrefix && (minLen / maxLen) >= 0.5 && (dk.startsWith(tk) || tk.startsWith(dk))) best = 1;
    }
  }
  return best;
}

const SPINOFF_WORD_RE = /(?:外[传傳]|前[传傳]|后传|後傳|[别別][传傳]|新[传傳]|大[电電]影|[剧劇][场場]版)/;
const SPINOFF_WORD_MAP = {
  "外传": "wz", "外傳": "wz", "前传": "qz", "前傳": "qz", "后传": "hz", "後傳": "hz",
  "别传": "bz", "別傳": "bz", "新传": "xz", "新傳": "xz", "大电影": "ddy", "大電影": "ddy", "剧场版": "jcb", "劇場版": "jcb"
};

function extractSpinoffWordSig(fields) {
  const tags = [];
  for (const raw of (Array.isArray(fields) ? fields : [fields])) {
    const s = safeTrimString(raw);
    if (!s) continue;
    const re = /(外[传傳]|前[传傳]|后传|後傳|[别別][传傳]|新[传傳]|大[电電]影|[剧劇][场場]版)/g;
    let m;
    while ((m = re.exec(s)) !== null) {
      const t = SPINOFF_WORD_MAP[m[1]] || "";
      if (t && tags.indexOf(t) === -1) tags.push(t);
    }
  }
  return tags.sort().join("_");
}

function extractYear4(val) {
  const m = safeTrimString(val).match(/(?:19|20)\d{2}/);
  return m ? m[0] : "";
}

function cleanPlatformTitle(rawTitle, mediaTypeHint) {
  let s = stripBracketChunks(safeTrimString(rawTitle));
  if (!s) return "";
  const preStrip = s;
  const extraSepMatch = s.match(/^(.{2,}?)[\s:：·\-—]+(?:特别篇|番外篇?|总集篇|先导片|花絮|幕后)[\s\S]*$/i);
  if (extraSepMatch && extraSepMatch[1].replace(/\s+/g, "").length >= 2) {
    s = extraSepMatch[1];
  } else {
    const compoundMatch = s.match(/^(.{2,}?)(?:特别篇|番外篇?|总集篇|先导片|幕后花絮|幕后特辑)[\s\S]*$/i);
    if (compoundMatch && compoundMatch[1].replace(/\s+/g, "").length >= 2) s = compoundMatch[1];
  }
  s = s.replace(/\s*(?:精编版|加长版|会员版|纯享版|完整版|未删减版|粤语版|国语版|中配版|原声版|配音版|重制版|抢先版|TV版|网络版|4K版|蓝光版|HD版)\s*$/gi, "");
  s = s.replace(/\s*年番(?:\s*\d+)?\s*$/i, "");
  if (mediaTypeHint === "movie") {
    s = s.replace(/\s*第\s*[零一二三四五六七八九十百\d]+\s*季[\s\S]*$/i, "");
  } else {
    s = s.replace(/\s*第\s*[零一二三四五六七八九十百\d]+\s*[季部][\s\S]*$/i, "");
    s = s.replace(/\s*(?:Season|Part|S)\s*\d+\s*$/i, "");
  }
  s = s.replace(/^[\s:：\-·—]+|[\s:：\-·—]+$/g, "").replace(/\s+/g, " ").trim();
  return s || preStrip.replace(/^[\s:：\-·—]+|[\s:：\-·—]+$/g, "").replace(/\s+/g, " ").trim();
}

function extractTrailingSequelNum(str) {
  const base = normalizeBase(str);
  if (!base || /(?:19|20)\d{2}$/.test(base) || /\d{3,}$/.test(base)) return null;
  const m = base.match(/^(.{2,}?)(\d{1,2})$/);
  return m ? parseInt(m[2], 10) : null;
}

function extractMovieSequelNum(str) {
  const raw = safeTrimString(str);
  if (!raw) return null;
  const brkMatch = unifyNumerals(raw).match(/[\[\(\uFF08\u3010]\s*(\d{1,2})\s*[\]\)\uFF09\u3011]/);
  if (brkMatch) {
    const bn = parseInt(brkMatch[1], 10);
    if (bn >= 1) return bn;
  }
  const s = stripBracketChunks(raw);
  if (!s) return null;
  const n = extractTrailingSequelNum(s);
  if (n !== null) return n;
  const head = extractMainBeforeColon(s);
  return head ? extractTrailingSequelNum(head) : null;
}

function hasSequelMismatch(aStr, bStr, targetType) {
  if (hasConflictingPartOrSequel(aStr, bStr)) return true;
  const na = extractTrailingSequelNum(aStr), nb = extractTrailingSequelNum(bStr);
  if (na !== null && nb !== null && na !== nb) return true;
  return targetType === "movie" && ((na !== null) !== (nb !== null));
}

function hasSpinoffMarker(str) {
  const s = safeTrimString(str);
  return !!s && (/^.{2,}之[\u4e00-\u9fffA-Za-z0-9]{2,}/.test(s) || SPINOFF_WORD_RE.test(s));
}

const EXTRA_KEYWORD_MAP = {
  "特别篇": "tb", "特別篇": "tb", "番外": "fw", "番外篇": "fw",
  "总集篇": "recap", "總集篇": "recap", "recap": "recap", "先导片": "pilot", "先導片": "pilot", "特典": "bonus",
  "花絮": "bts", "幕后": "bts", "幕後": "bts", "幕后花絮": "bts", "幕後花絮": "bts", "幕后特辑": "bts", "幕後特輯": "bts",
  "ova": "ova", "oad": "ova", "sp": "sp", "special": "sp", "specials": "sp"
};
function classifyExtraKeyword(kw) {
  const k = safeTrimString(kw).toLowerCase().replace(/\s+/g, "");
  if (!k) return "";
  if (/^(?:第0+[季部]|(?:season|part|s)0+)$/.test(k)) return "s0";
  return Object.prototype.hasOwnProperty.call(EXTRA_KEYWORD_MAP, k) ? EXTRA_KEYWORD_MAP[k] : "";
}

function extractExtraMarkerSig(fields) {
  const tags = [];
  const addTag = (t) => { if (t && tags.indexOf(t) === -1) tags.push(t); };
  const tailBoundary = "(?:$|[\\s:：·\\-—_\\/,，.、\\d]|第\\s*(?:\\d+|[零一二三四五六七八九十]+)|[上中下前后後](?:$|[\\s:：·\\-—\\d篇集期部回话])|[一二三四五六七八九十]+(?:$|[\\s:：·\\-—篇集期部])|(?:ep\\.?|sp|ova|part|pt\\.?)\\s*\\d+|合集|特[辑輯集]|篇)";
  const leadRe = new RegExp(`^(特别篇|特別篇|番外篇?|总集篇|總集篇|先导片|先導片|特典|幕后花絮|幕後花絮|幕后特辑|幕後特輯|花絮|幕后|幕後)${tailBoundary}`, "i");
  const btsTailRe = new RegExp(`(花絮|幕后|幕後)${tailBoundary}`, "gi");
  for (const rawField of (Array.isArray(fields) ? fields : [fields])) {
    const raw = safeTrimString(rawField);
    if (!raw) continue;
    const unifiedRaw = unifyNumerals(raw);
    for (const inner of extractBracketChunks(unifiedRaw)) {
      const cnBracketRe = /(特[别別]篇|番外篇?|[总總]集篇|先[导導]片|特典|花絮|幕[后後])/gi;
      let km;
      while ((km = cnBracketRe.exec(inner)) !== null) addTag(classifyExtraKeyword(km[1]));
    }
    let m;
    const s0Re = /(第\s*0+\s*[季部])|(?:^|[^A-Za-z0-9])((?:season|part|s)\s*0+)(?=$|[^A-Za-z0-9])/gi;
    const enRe = /(?:^|[^A-Za-z])(ova|oad|sp|specials?|recap)(?=$|[^A-Za-z])/gi;
    while ((m = s0Re.exec(unifiedRaw)) !== null) addTag(classifyExtraKeyword(m[1] || m[2]));
    while ((m = enRe.exec(unifiedRaw)) !== null) addTag(classifyExtraKeyword(m[1]));
    const s = stripBracketChunks(unifiedRaw);
    if (!s) continue;
    const leadMatch = s.match(leadRe);
    if (leadMatch) addTag(classifyExtraKeyword(leadMatch[1]));
    const sepRe = /[\s:：·\-—]+(特别篇|特別篇|番外篇?|总集篇|總集篇|先导片|先導片|特典|幕后花絮|幕後花絮|幕后特辑|幕後特輯|花絮|幕后|幕後)/gi;
    const compRe = /(特别篇|特別篇|番外篇?|总集篇|總集篇|先导片|先導片|特典|幕后花絮|幕後花絮|幕后特辑|幕後特輯)/gi;
    while ((m = sepRe.exec(s)) !== null) { if (m.index >= 2) addTag(classifyExtraKeyword(m[1])); }
    while ((m = compRe.exec(s)) !== null) { if (m.index >= 2) addTag(classifyExtraKeyword(m[1])); }
    while ((m = btsTailRe.exec(s)) !== null) { if (m.index >= 2) addTag(classifyExtraKeyword(m[1])); }
  }
  return tags.sort().join("_");
}

function hasTrailingExtraMarker(rawTitle) { return extractExtraMarkerSig([rawTitle]) !== ""; }

function splitSubtitlePair(str) {
  const s = safeTrimString(str);
  if (!s) return null;
  const m = s.match(/^([^:：—\-]+?)\s*[:：—\-]\s*(.+)$/);
  if (m) {
    const head = m[1].trim(), tail = m[2].trim();
    return (head && tail) ? { head, tail } : null;
  }
  const segs = stripBracketChunks(s).trim().split(/\s+/).filter(Boolean);
  if (segs.length >= 2) {
    const head = segs[0], tail = segs.slice(1).join(" ").trim();
    if (/[\u4e00-\u9fff]/.test(head) && head.length >= 3 && tail) return { head, tail };
  }
  return null;
}

function hasSpinoffQualifierMismatch(queryStr, candTitle, candOrig, rawQueryStr) {
  const qStr = safeTrimString(queryStr);
  if (!qStr) return false;
  const qRaw = safeTrimString(rawQueryStr) || qStr;
  const cTitle = safeTrimString(candTitle), cOrig = safeTrimString(candOrig);
  const zhiMatch = qStr.match(/^.{2,}之([\u4e00-\u9fffA-Za-z0-9]{2,})/);
  if (zhiMatch) {
    const suffixNorm = normalizeStrict(zhiMatch[1]);
    if (suffixNorm && !normalizeStrict(cTitle).includes(suffixNorm) && !normalizeStrict(cOrig).includes(suffixNorm)) return true;
  }
  if (extractSpinoffWordSig([qRaw, qStr]) !== extractSpinoffWordSig([cTitle, cOrig])) return true;
  const subQ = splitSubtitlePair(qStr);
  if (subQ) {
    const hQ = normalizeBase(subQ.head), tQ = normalizeBase(subQ.tail);
    if (hQ && tQ) {
      for (const candStr of [cTitle, cOrig]) {
        const subC = splitSubtitlePair(candStr);
        if (!subC) continue;
        const hC = normalizeBase(subC.head), tC = normalizeBase(subC.tail);
        if (hC && hQ === hC && tC && !tQ.includes(tC) && !tC.includes(tQ)) return true;
      }
    }
  }
  return false;
}

function resolveSecondaryMainPrefix(cleanTitle) {
  if (!cleanTitle || hasSpinoffMarker(cleanTitle)) return "";
  const qStrict = normalizeStrict(cleanTitle);
  const colonHead = extractMainBeforeColon(cleanTitle);
  if (colonHead && normalizeStrict(colonHead) !== qStrict) return colonHead;
  const segHead = extractFirstSegment(cleanTitle);
  return (segHead && normalizeStrict(segHead) !== qStrict) ? segHead : "";
}

function makeMediaUid(mediaType, rawId) {
  const cleanId = String(rawId == null ? "" : rawId).replace(/^(?:tv|movie)[:.]/, "").trim();
  return cleanId ? `${mediaType === "movie" ? "movie" : "tv"}:${cleanId}` : "";
}

function mergePriorSeenUids(memSet, persistedSet, defaultMediaType) {
  const out = new Set();
  const fallbackType = defaultMediaType === "movie" ? "movie" : "tv";
  const addOne = (val) => {
    if (val === undefined || val === null) return;
    const s = String(val).trim();
    if (!s) return;
    if (/^(?:tv|movie):\d+$/.test(s)) { out.add(s); return; }
    const clean = s.replace(/^(?:tv|movie)\./, "");
    if (clean) out.add(`${fallbackType}:${clean}`);
  };
  if (memSet) for (const v of memSet) addOne(v);
  if (persistedSet) for (const v of persistedSet) addOne(v);
  return out;
}

function mergePrecisionDoubanResults(candidates, missIndices, precisionDouban) {
  let hasPendingUpgrade = false, minPersistTtl = Infinity;
  for (let k = 0; k < missIndices.length; k++) {
    const idx = missIndices[k], fb = precisionDouban[k];
    if (!fb) continue;
    if (fb._shortTtl) hasPendingUpgrade = true;
    if (typeof fb._persistRemainingTtl === "number" && fb._persistRemainingTtl > 0) minPersistTtl = Math.min(minPersistTtl, fb._persistRemainingTtl);
    const prev = candidates[idx].dbInfo;
    if (prev) {
      let mergedScore = prev.score || null, mergedScoreExact = !!prev.scoreExactSeason;
      if (fb.score && (fb.scoreExactSeason || !mergedScore || !mergedScoreExact)) {
        mergedScore = fb.score;
        mergedScoreExact = !!fb.scoreExactSeason;
      }
      candidates[idx].dbInfo = {
        score: mergedScore,
        airedEp: Math.max(fb.airedEp || 0, prev.airedEp || 0) || null,
        totalEp: Math.max(fb.totalEp || 0, prev.totalEp || 0) || null,
        isFinished: !!(fb.isFinished || prev.isFinished),
        exactSeasonMatch: !!(fb.exactSeasonMatch || prev.exactSeasonMatch),
        scoreExactSeason: mergedScoreExact,
        inHotPool: !!prev.inHotPool
      };
    } else {
      candidates[idx].dbInfo = fb;
    }
  }
  return { hasPendingUpgrade, minPersistTtl };
}

function evalBaseTmdbCandidateMatch(entryFields, rawTitle, cleanTitle, targetType, cand, opts) {
  const o = opts || {};
  const candTitle = safeTrimString(targetType === "movie" ? cand.title : cand.name);
  const candOrig = safeTrimString(targetType === "movie" ? cand.original_title : cand.original_name);
  const rawClean = stripBracketChunks(rawTitle);
  const sequelConflict = (q) => q && hasSequelMismatch(q, candTitle, targetType) && (!candOrig || hasSequelMismatch(q, candOrig, targetType));
  if (sequelConflict(cleanTitle) || (o.checkRawCleanSequel && sequelConflict(rawClean))) return { ok: false };
  if (hasConflictingPartOrSequel(entryFields, [candTitle, candOrig], targetType)) return { ok: false };
  if (extractExtraMarkerSig(entryFields) !== extractExtraMarkerSig([candTitle, candOrig])) return { ok: false };
  if (extractSpinoffWordSig(entryFields) !== extractSpinoffWordSig([candTitle, candOrig])) return { ok: false };

  let matchTier = Math.max(
    titleMatchStrength(cleanTitle, candTitle, candOrig),
    rawClean ? titleMatchStrength(rawClean, candTitle, candOrig) : 0,
    rawTitle ? titleMatchStrength(rawTitle, candTitle, candOrig) : 0
  );
  let origMatched = false;
  if (o.entryOrigRaw && normalizeStrict(o.entryOrigRaw) !== normalizeStrict(cleanTitle)) {
    const origStrength = titleMatchStrength(o.entryOrigRaw, candTitle, candOrig);
    if (origStrength >= 2) { origMatched = true; matchTier = Math.max(matchTier, origStrength); }
  }
  if (matchTier <= 0) return { ok: false };

  const cTitleStrict = normalizeStrict(candTitle), cOrigStrict = normalizeStrict(candOrig);
  const isStrictExact = [rawTitle, rawClean || cleanTitle, o.entryOrigRaw || ""].some((s) => {
    const n = normalizeStrict(s);
    return n && (n === cTitleStrict || (cOrigStrict && n === cOrigStrict));
  });
  const spinoffRawRef = entryFields.join(" ");
  if (
    !isStrictExact &&
    (hasSpinoffQualifierMismatch(cleanTitle, candTitle, candOrig, spinoffRawRef) ||
      (o.checkRawCleanSpinoff && hasSpinoffQualifierMismatch(rawClean || cleanTitle, candTitle, candOrig, spinoffRawRef)))
  ) {
    return { ok: false };
  }
  if (matchTier === 1) {
    if (isNaN(o.entryYear) || isNaN(o.candYear) || Math.abs(o.candYear - o.entryYear) > 1) return { ok: false };
    const qBase = normalizeBase(cleanTitle);
    const cBases = [normalizeBase(candTitle), normalizeBase(candOrig)].filter(Boolean);
    const bestRatio = cBases.reduce((best, cb) => {
      const mx = Math.max(qBase.length, cb.length);
      return mx > 0 ? Math.max(best, Math.min(qBase.length, cb.length) / mx) : best;
    }, 0);
    if (bestRatio < 0.78) return { ok: false };
  }
  return { ok: true, matchTier, origMatched };
}

function isNonRegularSeasonTitle(str) {
  return !!str && (extractExtraMarkerSig([str]) !== "" || /剧场版|劇場版/.test(String(str)));
}

function extractTitleSeasonNums(str) {
  if (!str) return [];
  const unified = unifyNumerals(String(str)), out = [];
  const explicitRe = /(?:第\s*(\d+)\s*[季部]|\b(?:season|s)\s*(\d+)\b)/gi;
  let m;
  while ((m = explicitRe.exec(unified)) !== null) {
    const n = parseInt(m[1] || m[2] || "", 10);
    if (n >= 1 && out.indexOf(n) === -1) out.push(n);
  }
  if (out.length > 0) return out;
  const partRe = /\bpart\s*(\d+)\b/gi;
  while ((m = partRe.exec(unified)) !== null) {
    const n = parseInt(m[1] || "", 10);
    if (n >= 1 && out.indexOf(n) === -1) out.push(n);
  }
  return out;
}

function extractFieldSeasonNums(fields) {
  const out = [];
  for (const raw of (Array.isArray(fields) ? fields : [fields])) {
    const s = safeTrimString(raw);
    if (!s) continue;
    for (const seg of s.split(/\s+\/\s+/)) {
      for (const n of extractTitleSeasonNums(seg)) if (out.indexOf(n) === -1) out.push(n);
    }
  }
  return out;
}

function extractCombinedSeasonNums(title, origTitle) { return extractFieldSeasonNums([title, origTitle]); }

function hasDerivativeMarkerMismatch(candFields, queryFields) {
  const cList = (Array.isArray(candFields) ? candFields : [candFields]).map(safeTrimString).filter(Boolean);
  const qList = (Array.isArray(queryFields) ? queryFields : [queryFields]).map(safeTrimString).filter(Boolean);
  if (!cList.length || !qList.length) return false;
  return extractExtraMarkerSig(cList) !== extractExtraMarkerSig(qList) || extractSpinoffWordSig(cList) !== extractSpinoffWordSig(qList);
}

function extractTitlePartNums(str) {
  if (!str) return [];
  const unified = unifyNumerals(String(str)), out = [], partRe = /(?:\b(?:part|pt\.?|cour)\s*(\d+)\b|第\s*(\d+)\s*部分)/gi;
  let m;
  while ((m = partRe.exec(unified)) !== null) {
    const n = parseInt(m[1] || m[2] || "", 10);
    if (n >= 1 && out.indexOf(n) === -1) out.push(n);
  }
  return out;
}

function hasConflictingPartOrSequel(candTitle, queryTitle, mediaType) {
  const cFields = (Array.isArray(candTitle) ? candTitle : [candTitle]).map(safeTrimString).filter(Boolean);
  const qFields = (Array.isArray(queryTitle) ? queryTitle : [queryTitle]).map(safeTrimString).filter(Boolean);
  if (!cFields.length || !qFields.length) return false;
  const pCand = extractTitlePartNums(cFields.join(" ")), pQ = extractTitlePartNums(qFields.join(" "));
  if (pCand.length > 0 && pQ.length > 0 && pCand.join(",") !== pQ.join(",")) return true;
  const sCand = extractFieldSeasonNums(cFields), sQ = extractFieldSeasonNums(qFields);
  if (sCand.length > 0 && sQ.length > 0 && sCand.join(",") !== sQ.join(",")) return true;
  if (mediaType !== "movie") return false;
  const cCheck = cFields.filter((f, idx) => idx === 0 || !/\s+\/\s+/.test(f));
  const cNums = cCheck.map(extractMovieSequelNum), qNums = qFields.map(extractMovieSequelNum);
  const cNonNull = cNums.filter((n) => n !== null), qNonNull = qNums.filter((n) => n !== null);
  if (cNonNull.length > 0 && qNonNull.length > 0) return !cNonNull.some((n) => qNonNull.includes(n));
  if (cNonNull.length > 0 && qNonNull.length === 0) return true;
  if (cNonNull.length === 0 && qNonNull.length > 0) {
    if (qNums[0] !== null || qNums.every((n) => n !== null)) return true;
    const isCjk = (s) => /[\u4e00-\u9fff]/.test(s);
    if (qFields.some((qf, qi) => qNums[qi] !== null && cCheck.some((cf) => isCjk(qf) === isCjk(cf)))) return true;
  }
  const pStrict = normalizeStrict(cFields[0]);
  if (pStrict && pStrict === normalizeStrict(qFields[0])) return false;
  if ((pCand.length > 0) !== (pQ.length > 0)) return true;
  if ((sCand.length > 0) !== (sQ.length > 0)) return true;
  return false;
}

function hasMultiEpisodeMarker(rawEpVal, extraText) {
  if (rawEpVal !== undefined && rawEpVal !== null && rawEpVal !== "") {
    const s = String(rawEpVal).trim();
    if (/^\d+$/.test(s) && parseInt(s, 10) > 1) return true;
  }
  const txt = [rawEpVal, extraText].filter((x) => x !== undefined && x !== null && x !== "").join(" ");
  if (!txt) return false;
  const mUnit = txt.match(/(\d+)\s*[集期]/);
  if (mUnit && parseInt(mUnit[1], 10) > 1) return true;
  const ep = parseDoubanEpisodesText(txt);
  return !!((ep.totalEp && ep.totalEp > 1) || (ep.airedEp && ep.airedEp > 1));
}

function hasSeasonMarker(str) { return extractTitleSeasonNums(str).length > 0; }

function classifyTitleSeason(candTitle, seasonNum, tmdbTitle) {
  const fields = (Array.isArray(candTitle) ? candTitle : [candTitle]).map(safeTrimString).filter(Boolean);
  if (!fields.length) return "empty";
  const tmdbFields = (Array.isArray(tmdbTitle) ? tmdbTitle : [tmdbTitle]).map(safeTrimString).filter(Boolean);
  if (fields.some((f) => isNonRegularSeasonTitle(f)) && !tmdbFields.some((f) => isNonRegularSeasonTitle(f))) return "non_regular";
  const pCand = extractTitlePartNums(fields.join(" ")), pTmdb = extractTitlePartNums(tmdbFields.join(" "));
  if (pCand.length > 0 && pTmdb.length > 0 && pCand.join(",") !== pTmdb.join(",")) return "wrong_season";
  const seasons = extractFieldSeasonNums(fields);
  if (seasons.length > 1) return "ambiguous";
  const sNum = (typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  if (!sNum) return seasons.length === 0 ? "series_fallback" : "unknown_season";
  if (sNum === 1) return (seasons.length === 0 || seasons[0] === 1) ? "exact" : "wrong_season";
  if (seasons.length === 1 && seasons[0] === sNum) return "exact";
  return seasons.length === 0 ? "series_fallback" : "wrong_season";
}

function isTitleSeasonMatch(candTitle, seasonNum, tmdbTitle) { return classifyTitleSeason(candTitle, seasonNum, tmdbTitle) === "exact"; }

function evalImdbCandidate(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1) {
  if (mediaType !== "tv") return hasConflictingPartOrSequel(candTitle, tmdbTitle, "movie") ? { reject: true, exact: false } : { reject: false, exact: true };
  const sNum = (typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  const fields = (Array.isArray(candTitle) ? candTitle : [candTitle]).map(safeTrimString).filter(Boolean);
  if (!fields.length) return { reject: false, exact: !!(sNum === 1 && allowEmptyForS1) };
  const cls = classifyTitleSeason(fields, sNum, tmdbTitle);
  if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") return { reject: true, exact: false };
  return { reject: false, exact: cls === "exact" };
}

function evalImdbSeasonExact(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1) {
  return evalImdbCandidate(mediaType, seasonNum, candTitle, tmdbTitle, allowEmptyForS1).exact;
}

function isYearCompatible(doubanYear, mediaType, firstYear, latestYear) {
  if (!doubanYear) return true;
  const dy = parseInt(String(doubanYear), 10);
  if (isNaN(dy)) return true;
  const fy = firstYear ? parseInt(String(firstYear), 10) : NaN;
  const ly = latestYear ? parseInt(String(latestYear), 10) : NaN;
  if (mediaType === "tv") {
    const minY = !isNaN(fy) ? fy - 2 : 1990, maxY = !isNaN(ly) ? ly + 1 : (new Date().getUTCFullYear() + 2);
    return dy >= minY && dy <= maxY;
  }
  return !isNaN(fy) ? Math.abs(dy - fy) <= 3 : true;
}

async function mapWithConcurrency(list, limit, worker) {
  const results = new Array(list.length);
  let cursor = 0;
  async function run() {
    while (cursor < list.length) { const i = cursor++; results[i] = await worker(list[i], i); }
  }
  const runners = [], count = Math.min(limit, list.length);
  for (let k = 0; k < count; k++) runners.push(run());
  await Promise.all(runners);
  return results;
}

async function fetchDiscoverTracked(mediaType, queryParams, priority, tag) {
  const prioVal = typeof priority === "function" ? priority() : priority;
  const prio = (typeof prioVal === "number" && isFinite(prioVal)) ? prioVal : 0;
  const resp = await tmdbGetSafe(mediaType === "tv" ? "discover/tv" : "discover/movie", queryParams, 4200, prio, tag);
  if (!resp || !Array.isArray(resp.results)) return { ok: false, results: [], totalPages: 0 };
  const totalPages = (typeof resp.total_pages === "number" && isFinite(resp.total_pages) && resp.total_pages >= 0) ? Math.floor(resp.total_pages) : null;
  return { ok: true, results: resp.results, totalPages };
}

async function fetchDiscover(mediaType, queryParams, priority) {
  return (await fetchDiscoverTracked(mediaType, queryParams, priority)).results;
}

function parseDoubanEpisodesText(text) {
  const out = { airedEp: null, totalEp: null, isFinished: false };
  if (!text) return out;
  const s = String(text);
  const hasNegFinish = /(?:未|尚未|暂未|还未|没|没有|非|不)\s*完结|连载中|更新中/.test(s);
  const mUpd = s.match(/(?:更新至|更至)\s*第?\s*(\d+)\s*(?:集|期)/);
  if (mUpd) out.airedEp = parseInt(mUpd[1], 10);
  const mFull = s.match(/全\s*(\d+)\s*(?:集|期)/);
  if (mFull) {
    const n = parseInt(mFull[1], 10);
    out.totalEp = n;
    if (!hasNegFinish && !(out.airedEp && out.airedEp < n)) { out.airedEp = Math.max(out.airedEp || 0, n); out.isFinished = true; }
  }
  const mTotal = s.match(/共\s*(\d+)\s*(?:集|期)/);
  if (mTotal && !out.totalEp) out.totalEp = parseInt(mTotal[1], 10);
  const sWithoutNeg = s.replace(/(?:未|尚未|暂未|还未|没|没有|非|不)\s*完结/g, "");
  if (!hasNegFinish && /(?:已)?完结/.test(sWithoutNeg) && !(out.airedEp && out.totalEp && out.airedEp < out.totalEp)) out.isFinished = true;
  return out;
}

function isReliableDoubanCount(rawCount) {
  if (rawCount === undefined || rawCount === null || rawCount === "") return true;
  const n = typeof rawCount === "number" ? rawCount : Number(String(rawCount).trim());
  return isFinite(n) && n >= 20;
}

function isOrigTitleCompatible(aNorm, bNorm, aRaw, bRaw, mediaType) {
  if (!aNorm || !bNorm || aNorm === bNorm) return true;
  if (mediaType === "movie") return false;
  const aSrc = aRaw || aNorm, bSrc = bRaw || bNorm;
  const sA = extractTitleSeasonNums(aSrc), sB = extractTitleSeasonNums(bSrc);
  if (sA.length > 0 && sB.length > 0 && sA.join(",") !== sB.join(",")) return false;
  const pA = extractTitlePartNums(aSrc), pB = extractTitlePartNums(bSrc);
  if (pA.length > 0 && pB.length > 0 && pA.join(",") !== pB.join(",")) return false;
  const aBase = normalizeBase(aSrc), bBase = normalizeBase(bSrc);
  return !!(aBase && bBase && aBase === bBase);
}

function upsertDoubanPool(title, origTitle, mediaType, record, opts) {
  if (!title || !record) return;
  const skipNonStrict = !!(opts && opts.skipNonStrict);
  const rawTitle = String(title || ""), rawOrig = String(origTitle || "").trim(), rawSub = safeTrimString(record.subTitle);
  const recRawNorm = normalizeStrict(rawTitle), recSeqSig = (mediaType === "movie") ? String(extractMovieSequelNum(rawTitle) || "") : "";
  const recFields = [rawTitle, rawOrig, rawSub].filter(Boolean), recOrigNorm = normalizeStrict(rawOrig);
  const recNonRegular = (mediaType === "tv") && recFields.some((f) => isNonRegularSeasonTitle(f));
  const recExtraSig = extractExtraMarkerSig(recFields), recSpinoffSig = extractSpinoffWordSig(recFields);
  const recExtraSpinoff = (recExtraSig || recSpinoffSig) ? `${recExtraSig}|${recSpinoffSig}` : "";
  const recSeasonNums = (mediaType === "tv") ? extractFieldSeasonNums(recFields) : [];
  const recSeasonSig = recSeasonNums.join(","), recPartSig = extractTitlePartNums(recFields.join(" ")).join(",");
  const keys = buildTitleKeys(rawTitle, rawOrig), strictSet = new Set();
  if (rawTitle) strictSet.add(recRawNorm);
  if (rawOrig && !recNonRegular && !recExtraSpinoff && recSeasonNums.length <= 1 && (!extractFieldSeasonNums([rawTitle, rawSub]).length || hasSeasonMarker(rawOrig)) && (mediaType !== "movie" || !recSeqSig || extractMovieSequelNum(rawOrig) !== null)) {
    strictSet.add(recOrigNorm);
  }
  strictSet.delete("");

  const now = Date.now(), BUCKET_MAX = 6;
  const recScore = safeRatingNum(record.score) ? Number(record.score.toFixed(1)) : null;
  const recYear = record.year ? String(record.year) : "";

  for (const k of keys) {
    const isStrictKey = strictSet.has(k);
    if (!isStrictKey && (skipNonStrict || (!recScore && !record.inHotPool))) continue;
    const fullKey = `${mediaType}:${k}`;
    const rawBucket = DOUBAN_POOL_INDEX.get(fullKey);
    const bucket = Array.isArray(rawBucket) ? rawBucket.filter((e) => e && (now - e.ts) < CACHE_TTL_MS) : [];
    const slotIdx = bucket.findIndex((e) =>
      e.year === recYear && e.isStrict === isStrictKey && !!e.isNonRegular === recNonRegular &&
      (e.extraSpinoff || "") === recExtraSpinoff && (e.seasonSig || "") === recSeasonSig &&
      (e.partSig || "") === recPartSig && (e.sequelSig || "") === recSeqSig &&
      normalizeStrict(e.rawTitle || "") === recRawNorm && (e.origTitle || "") === recOrigNorm && (e.subTitleRaw || "") === rawSub
    );
    const prev = slotIdx >= 0 ? bucket[slotIdx] : null;
    const entry = {
      rawTitle: rawTitle || (prev ? prev.rawTitle : ""),
      origTitle: recOrigNorm || (prev ? prev.origTitle : ""),
      origTitleRaw: rawOrig || (prev ? prev.origTitleRaw : ""),
      subTitleRaw: rawSub || (prev ? (prev.subTitleRaw || "") : ""),
      isNonRegular: recNonRegular, extraSpinoff: recExtraSpinoff, seasonSig: recSeasonSig, partSig: recPartSig, sequelSig: recSeqSig,
      score: recScore || (prev ? prev.score : null),
      airedEp: null, totalEp: null, isFinished: false,
      year: recYear || (prev ? prev.year : ""),
      inHotPool: !!(record.inHotPool || (prev && prev.inHotPool)),
      isStrict: isStrictKey, ts: now
    };
    if (isStrictKey) {
      const rA = record.airedEp || null, rT = record.totalEp || null, rF = !!record.isFinished;
      const pA = prev ? (prev.airedEp || null) : null, pT = prev ? (prev.totalEp || null) : null, pF = !!(prev && prev.isFinished);
      const conflict = !!(prev && ((pF && !rF && rA && pT && rA < pT) || (rF && !pF && pA && rT && pA < rT)));
      if (conflict) {
        entry.airedEp = !rF && rA ? rA : (!pF && pA ? pA : null);
        entry.totalEp = !rF ? rT : (!pF ? pT : null);
      } else {
        entry.airedEp = Math.max(rA || 0, pA || 0) || null;
        entry.totalEp = Math.max(rT || 0, pT || 0) || null;
        entry.isFinished = !!(rF || pF);
      }
    }
    if (slotIdx >= 0) bucket[slotIdx] = entry;
    else {
      bucket.push(entry);
      while (bucket.length > BUCKET_MAX) {
        let evictIdx = -1, oldestTs = Infinity;
        for (let i = 0; i < bucket.length; i++) if (!bucket[i].isStrict && bucket[i].ts < oldestTs) { oldestTs = bucket[i].ts; evictIdx = i; }
        if (evictIdx === -1) for (let i = 0; i < bucket.length; i++) if (bucket[i].ts < oldestTs) { oldestTs = bucket[i].ts; evictIdx = i; }
        if (evictIdx >= 0) bucket.splice(evictIdx, 1); else break;
      }
    }
    mapSetBounded(DOUBAN_POOL_INDEX, fullKey, bucket, CACHE_MAX_ENTRIES);
  }
}

function classifyPoolEntrySeason(item, knownSeason, tmdbTitle) {
  if (item.isNonRegular && !isNonRegularSeasonTitle(tmdbTitle)) return "non_regular";
  if (item.partSig) {
    const pTmdb = extractTitlePartNums(tmdbTitle);
    if (pTmdb.length > 0 && item.partSig !== pTmdb.join(",")) return "wrong_season";
  }
  const combinedFields = [item.rawTitle, item.origTitleRaw, item.subTitleRaw].filter(Boolean);
  if (combinedFields.length > 0) return classifyTitleSeason(combinedFields, knownSeason, tmdbTitle);
  const sig = item.seasonSig ? item.seasonSig.split(",").map((x) => parseInt(x, 10)).filter((x) => x >= 1) : [];
  if (sig.length > 1) return "ambiguous";
  if (!knownSeason) return sig.length === 0 ? "series_fallback" : "unknown_season";
  if (knownSeason === 1) return (sig.length === 0 || sig[0] === 1) ? "exact" : "wrong_season";
  if (sig.length === 1 && sig[0] === knownSeason) return "exact";
  return sig.length === 0 ? "series_fallback" : "wrong_season";
}

function lookupDoubanPool(title, origTitle, firstYear, latestYear, mediaType, seasonNum) {
  const seasonTitles = [], fallbackTitles = [];
  const knownSeason = (mediaType === "tv" && typeof seasonNum === "number" && isFinite(seasonNum) && seasonNum >= 1) ? Math.floor(seasonNum) : null;
  if (mediaType === "tv" && knownSeason && knownSeason > 1) {
    if (title) {
      seasonTitles.push(`${title} 第${knownSeason}季`, `${title} 第${knownSeason}部`, `${title} Season ${knownSeason}`);
      if (NUM_TO_CN[knownSeason]) seasonTitles.push(`${title} 第${NUM_TO_CN[knownSeason]}季`, `${title} 第${NUM_TO_CN[knownSeason]}部`);
    }
    if (origTitle && normalizeStrict(origTitle) !== normalizeStrict(title)) seasonTitles.push(`${origTitle} Season ${knownSeason}`);
  }
  if (title) fallbackTitles.push(title);
  if (origTitle) fallbackTitles.push(origTitle);

  const entries = [], seen = new Set();
  for (const st of seasonTitles) {
    const sk = normalizeStrict(st);
    if (sk && sk.length >= 2 && !seen.has(sk)) { seen.add(sk); entries.push({ key: sk, exactSeasonMatch: true }); }
  }
  for (const qt of fallbackTitles) {
    for (const k of buildTitleKeys(qt, "")) {
      if (!seen.has(k)) { seen.add(k); entries.push({ key: k, exactSeasonMatch: (mediaType !== "tv") || (knownSeason === 1) }); }
    }
  }

  const targetY = parseInt(String(latestYear || firstYear || ""), 10);
  const qOrigNorm = origTitle ? normalizeStrict(origTitle) : "", now = Date.now();
  const qTitleCombined = [title, origTitle].filter(Boolean).join(" ");
  let bestHit = null;

  for (const spec of entries) {
    const fullKey = `${mediaType}:${spec.key}`, rawBucket = DOUBAN_POOL_INDEX.get(fullKey);
    if (!Array.isArray(rawBucket) || !rawBucket.length) continue;
    const validBucket = rawBucket.filter((item) => item && (now - item.ts) < CACHE_TTL_MS);
    if (!validBucket.length) { DOUBAN_POOL_INDEX.delete(fullKey); continue; }
    if (validBucket.length !== rawBucket.length) DOUBAN_POOL_INDEX.set(fullKey, validBucket);

    const candidates = [];
    let hadOrigConflict = false;
    for (const item of validBucket) {
      if (qOrigNorm && item.origTitle && !isOrigTitleCompatible(item.origTitle, qOrigNorm, item.origTitleRaw || "", origTitle || "", mediaType)) {
        hadOrigConflict = true; continue;
      }
      if (hasDerivativeMarkerMismatch([item.rawTitle, item.origTitleRaw, item.subTitleRaw], [title, origTitle])) continue;
      if (mediaType === "tv") {
        const cls = classifyPoolEntrySeason(item, knownSeason, qTitleCombined);
        if (cls === "non_regular" || cls === "wrong_season" || cls === "ambiguous") continue;
        if (knownSeason === 1 && cls !== "exact") continue;
        if (!isYearCompatible(item.year, mediaType, firstYear, latestYear, 2)) continue;
        const iy = item.year ? parseInt(String(item.year), 10) : NaN;
        candidates.push({ item, yearDist: (!isNaN(targetY) && !isNaN(iy)) ? Math.abs(targetY - iy) : 20, cls });
      } else {
        if (hasConflictingPartOrSequel([item.rawTitle, item.origTitleRaw, item.subTitleRaw], [title, origTitle], "movie")) continue;
        if (!isYearCompatible(item.year, mediaType, firstYear, latestYear, 2)) continue;
        const iy = item.year ? parseInt(String(item.year), 10) : NaN;
        candidates.push({ item, yearDist: (!isNaN(targetY) && !isNaN(iy)) ? Math.abs(targetY - iy) : 20, cls: "exact" });
      }
    }
    const eff = (qOrigNorm && hadOrigConflict) ? candidates.filter((c) => !!c.item.origTitle) : candidates;
    if (!eff.length) continue;
    if (!qOrigNorm && eff.length > 1) {
      const distinctOrigs = [];
      let origAmbiguous = false;
      for (const cItem of eff) {
        const on = cItem.item.origTitle;
        if (!on) continue;
        if (distinctOrigs.length > 0 && !distinctOrigs.some((d) => isOrigTitleCompatible(on, d.norm, cItem.item.origTitleRaw || "", d.raw, mediaType))) {
          origAmbiguous = true; break;
        }
        distinctOrigs.push({ norm: on, raw: cItem.item.origTitleRaw || "" });
      }
      if (origAmbiguous) continue;
    }

    eff.sort((a, b) => {
      if (qOrigNorm) {
        const aO = (a.item.origTitle && isOrigTitleCompatible(a.item.origTitle, qOrigNorm, a.item.origTitleRaw || "", origTitle || "", mediaType)) ? 1 : 0;
        const bO = (b.item.origTitle && isOrigTitleCompatible(b.item.origTitle, qOrigNorm, b.item.origTitleRaw || "", origTitle || "", mediaType)) ? 1 : 0;
        if (aO !== bO) return bO - aO;
      }
      if (mediaType === "tv" && knownSeason) {
        const aEx = a.cls === "exact" ? 1 : 0, bEx = b.cls === "exact" ? 1 : 0;
        if (aEx !== bEx) return bEx - aEx;
      }
      if (spec.exactSeasonMatch && a.item.isStrict !== b.item.isStrict) return a.item.isStrict ? -1 : 1;
      if (a.yearDist !== b.yearDist) return a.yearDist - b.yearDist;
      return (b.item.score ? 1 : 0) - (a.item.score ? 1 : 0);
    });

    const chosenCand = eff[0], chosen = chosenCand.item;
    const canExact = (mediaType !== "tv")
      ? !!(spec.exactSeasonMatch && chosen.isStrict)
      : !!(knownSeason && chosenCand.cls === "exact" && spec.exactSeasonMatch && chosen.isStrict);
    const chosenScore = chosen.score || null;
    const isScoreExact = (mediaType !== "tv") ? !!chosenScore : !!(knownSeason && canExact && chosenScore);
    const normalized = {
      score: chosenScore,
      airedEp: canExact ? (chosen.airedEp || null) : null,
      totalEp: canExact ? (chosen.totalEp || null) : null,
      isFinished: canExact ? !!chosen.isFinished : false,
      year: chosen.year || "",
      inHotPool: !!chosen.inHotPool,
      exactSeasonMatch: canExact,
      scoreExactSeason: isScoreExact
    };
    if (normalized.score) {
      if (bestHit && bestHit.exactSeasonMatch && !normalized.exactSeasonMatch) {
        return { ...bestHit, score: normalized.score, scoreExactSeason: !!normalized.scoreExactSeason, inHotPool: !!(bestHit.inHotPool || normalized.inHotPool) };
      }
      return normalized;
    }
    if ((normalized.airedEp || normalized.totalEp || normalized.isFinished || normalized.inHotPool) && (!bestHit || (normalized.exactSeasonMatch && !bestHit.exactSeasonMatch))) {
      bestHit = normalized;
    }
  }
  return bestHit;
}

function parseDoubanChartBatchSpec(spec) {
  const s = (spec && typeof spec === "object") ? spec : {};
  const kind = s.kind === "collection" ? "collection" : "explore";
  const start = (typeof s.start === "number" && isFinite(s.start) && s.start >= 0) ? Math.floor(s.start) : 0;
  const count = (typeof s.count === "number" && isFinite(s.count) && s.count > 0) ? Math.floor(s.count) : 50;
  const isDefaultSlice = (start === 0 && count === 50);
  const mediaType = s.mediaType === "movie" ? "movie" : "tv";
  if (kind === "collection") {
    const collectionId = safeTrimString(s.collectionId);
    const batchKey = isDefaultSlice ? `col:${collectionId}` : `col:${collectionId}:s${start}:c${count}`;
    return {
      kind, collectionId, mediaType, start, count, isCnPool: !!s.isCnPool,
      snapshotKey: `col:${collectionId}:s${start}:c${count}`, batchKey, flightKey: batchKey,
      source: `col:${collectionId}`, headers: MOBILE_HEADERS,
      url: `https://m.douban.com/rexxar/api/v2/subject_collection/${encodeURIComponent(collectionId)}/items?start=${start}&count=${count}`
    };
  }
  const tag = safeTrimString(s.tag), sort = safeTrimString(s.sort || "T") || "T";
  const batchKey = isDefaultSlice ? `exp:${mediaType}:${tag}:${sort}` : `exp:${mediaType}:${tag}:${sort}:s${start}:c${count}`;
  return {
    kind, mediaType, tag, sort, start, count, isCnPool: !!s.isCnPool,
    snapshotKey: `exp:${mediaType}:${tag}:${sort}:s${start}:c${count}`, batchKey, flightKey: batchKey,
    source: `exp:${mediaType}:${tag}:${sort}`, headers: EXPLORE_HEADERS,
    url: `https://m.douban.com/rexxar/api/v2/${mediaType}/recommend?refresh=0&start=${start}&count=${count}&selected_categories=%7B%7D&uncollect=false&tags=${encodeURIComponent(tag)}&sort=${encodeURIComponent(sort)}`
  };
}

async function fetchDoubanChartBatch(spec, opts) {
  const cfg = parseDoubanChartBatchSpec(spec), o = (opts && typeof opts === "object") ? opts : {};
  const needSnapshot = !o.forPoolWarm;
  const deadlineTs = (typeof o.deadlineTs === "number" && isFinite(o.deadlineTs)) ? o.deadlineTs : 0;
  if (needSnapshot) {
    const snapHit = cacheGet(DOUBAN_CHART_SNAPSHOTS, cfg.snapshotKey);
    if (snapHit.hit) return { ok: true, status: 200, reason: "cache", items: snapHit.value, rateLimited: false, fromCache: true };
  } else {
    const ts = DOUBAN_BATCH_LOADED.get(cfg.batchKey);
    if (ts && (Date.now() - ts) < CACHE_TTL_MS) return { ok: true, status: 200, reason: "pool_cache", items: [], rateLimited: false, fromCache: true };
  }
  if (isDoubanGetBackoffActive()) return { ok: false, status: 403, reason: "backoff", items: [], rateLimited: true, fromCache: false };
  if (deadlineTs && Date.now() >= deadlineTs) return { ok: false, status: 0, reason: "deadline", items: [], rateLimited: false, fromCache: false };

  const isCnPool = !!(o.isCnPool !== undefined ? o.isCnPool : cfg.isCnPool);
  registerFlightCaller(cfg.flightKey, o.priority, DOUBAN_GATE, o.childFlights);
  const flightProm = dedupeFlight(cfg.flightKey, async () => {
    const res = await doubanGetJsonDetailed(cfg.url, cfg.headers, 2500, readFlightPriority(cfg.flightKey, 30), cfg.flightKey, deadlineTs ? { deadlineTs } : null);
    if (!res.ok) return { ok: false, status: res.status || 0, reason: res.reason || "error", items: [], rateLimited: !!res.rateLimited, fromCache: false };
    const rawList = cfg.kind === "collection"
      ? ((res.data && Array.isArray(res.data.subject_collection_items)) ? res.data.subject_collection_items : [])
      : ((res.data && Array.isArray(res.data.items)) ? res.data.items : []);
    const entries = [];
    if (rawList.length > 0) {
      DOUBAN_BATCH_LOADED.set(cfg.batchKey, Date.now());
      for (const it of rawList) {
        if (!it || !it.title) continue;
        const val = it.rating && typeof it.rating.value === "number" ? it.rating.value : 0;
        const cntRaw = it.rating ? it.rating.count : undefined;
        const cntParsed = (cntRaw !== undefined && cntRaw !== null && cntRaw !== "") ? Number(String(cntRaw).trim()) : NaN;
        const score = (isFinite(val) && val > 0 && val <= 10 && isReliableDoubanCount(cntRaw)) ? Number(val.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText([it.episodes_info, it.card_subtitle].filter(Boolean).join(" "));
        const yr = it.year ? String(it.year).trim() : "", titleStr = String(it.title).trim();
        const origStr = it.original_title ? String(it.original_title).trim() : "", subStr = it.sub_title ? String(it.sub_title).trim() : "";
        const subjectId = it.id != null ? String(it.id) : (it.subject_id != null ? String(it.subject_id) : "");
        upsertDoubanPool(titleStr, origStr || (isCnPool ? titleStr : ""), cfg.mediaType, { subTitle: subStr, score, airedEp: ep.airedEp, totalEp: ep.totalEp, isFinished: ep.isFinished, year: yr, inHotPool: true });
        entries.push({ subjectId, title: titleStr, originalTitle: origStr, subTitle: subStr, year: yr, source: cfg.source, rank: entries.length + 1, score, ratingCount: isFinite(cntParsed) ? cntParsed : null, airedEp: ep.airedEp, totalEp: ep.totalEp, isFinished: ep.isFinished, mediaTypeHint: cfg.mediaType });
      }
      if (entries.length > 0) cacheSet(DOUBAN_CHART_SNAPSHOTS, cfg.snapshotKey, entries, DOUBAN_CHART_SNAPSHOT_TTL_MS);
    }
    return { ok: true, status: res.status || 200, reason: entries.length > 0 ? "ok" : "empty", items: entries, rateLimited: false, fromCache: false };
  });
  return deadlineTs ? raceWithDeadline(flightProm, deadlineTs, { ok: false, status: 0, reason: "deadline", items: [], rateLimited: false, fromCache: false }) : flightProm;
}

async function fetchDoubanExploreBatch(mediaType, tag, sortCode, opts) {
  await fetchDoubanChartBatch({ kind: "explore", mediaType: mediaType === "tv" ? "tv" : "movie", tag, sort: sortCode || "T", isCnPool: !!(opts && opts.isCnPool) }, { ...opts, forPoolWarm: true });
}

async function fetchDoubanCollectionBatch(collectionId, mediaType, opts) {
  await fetchDoubanChartBatch({ kind: "collection", collectionId, mediaType, isCnPool: !!(opts && opts.isCnPool) }, { ...opts, forPoolWarm: true });
}

async function fetchDoubanSearchSubjectsBatch(mediaType, tag, opts) {
  const type = mediaType === "tv" ? "tv" : "movie", batchKey = `ss:${type}:${tag}`, ts = DOUBAN_BATCH_LOADED.get(batchKey);
  if (ts && (Date.now() - ts) < CACHE_TTL_MS) return;
  const isCnPool = !!(opts && opts.isCnPool);
  registerFlightCaller(batchKey, opts && opts.priority, DOUBAN_GATE, opts && opts.childFlights);
  return dedupeFlight(batchKey, async () => {
    const url = `https://movie.douban.com/j/search_subjects?type=${type}&tag=${encodeURIComponent(tag)}&sort=recommend&page_limit=50&page_start=0`;
    const data = await doubanGetJson(url, EXPLORE_HEADERS, 2500, readFlightPriority(batchKey, 30), batchKey);
    const list = (data && Array.isArray(data.subjects)) ? data.subjects : [];
    if (list.length > 0) {
      DOUBAN_BATCH_LOADED.set(batchKey, Date.now());
      for (const s of list) {
        if (!s || !s.title) continue;
        const r = s.rate ? parseFloat(s.rate) : NaN;
        const score = (!isNaN(r) && isFinite(r) && r > 0 && r <= 10) ? Number(r.toFixed(1)) : null;
        const ep = parseDoubanEpisodesText(s.episodes_info || "");
        upsertDoubanPool(s.title, isCnPool ? s.title : "", mediaType, { subTitle: s.sub_title ? String(s.sub_title).trim() : "", score, airedEp: ep.airedEp, totalEp: ep.totalEp, isFinished: ep.isFinished, year: "", inHotPool: true });
      }
    }
  });
}

const DOUBAN_WARM_SPECS = {
  cnDrama: () => [["e", "tv", "华语", "T", 1], ["c", "tv_domestic", "tv", 1], ["c", "tv_hot", "tv"]],
  cnVariety: () => [["e", "tv", "综艺,华语", "T", 1], ["c", "tv_variety_show", "tv"], ["c", "show_domestic", "tv", 1], ["s", "tv", "综艺"]],
  cnAnime: () => [["e", "tv", "动画,华语", "T", 1], ["e", "tv", "动画,华语", "U", 1], ["c", "tv_animation", "tv"]],
  kidsAnimation: () => [["e", "tv", "动画", "T"], ["e", "tv", "动画,欧美", "U"], ["c", "tv_animation", "tv"]],
  cnMovie: () => [["e", "movie", "华语", "T", 1], ["c", "movie_showing", "movie"], ["c", "movie_hot_gaia", "movie"], ["s", "movie", "华语", 1]],
  overseasDrama: (r) => r === "western" ? [["e", "tv", "欧美", "T"], ["c", "tv_american", "tv"]]
    : r === "jpkr" ? [["c", "tv_korean", "tv"], ["c", "tv_japanese", "tv"]]
    : r === "jp" ? [["e", "tv", "日本", "T"], ["c", "tv_japanese", "tv"]]
    : r === "kr" ? [["e", "tv", "韩国", "T"], ["c", "tv_korean", "tv"]]
    : [["e", "tv", "欧美", "T"], ["c", "tv_american", "tv"], ["c", "tv_korean", "tv"], ["c", "tv_japanese", "tv"]],
  jpKrDrama: (r) => r === "jp" ? [["e", "tv", "日本", "T"], ["c", "tv_japanese", "tv"]]
    : r === "kr" ? [["e", "tv", "韩国", "T"], ["c", "tv_korean", "tv"]]
    : [["c", "tv_korean", "tv"], ["c", "tv_japanese", "tv"]],
  weeklyOnAir: () => [["c", "tv_hot", "tv"], ["c", "tv_domestic", "tv", 1], ["c", "tv_american", "tv"], ["c", "tv_animation", "tv"]],
  recentTopRated: () => [["c", "movie_hot_gaia", "movie"], ["c", "tv_hot", "tv"], ["c", "movie_latest", "movie"]],
  hkTw: () => [["e", "movie", "香港", "T"], ["e", "movie", "台湾", "T"], ["e", "tv", "台湾", "T"]],
  overseasVariety: (r) => r === "western" ? [["e", "tv", "综艺,欧美", "T"], ["c", "tv_variety_show", "tv"]]
    : r === "jp" ? [["e", "tv", "综艺,日本", "T"], ["c", "tv_variety_show", "tv"]]
    : r === "kr" ? [["e", "tv", "综艺,韩国", "T"], ["c", "tv_variety_show", "tv"]]
    : [["e", "tv", "综艺,韩国", "T"], ["e", "tv", "综艺,欧美", "T"], ["c", "tv_variety_show", "tv"]],
  classicMasterpieces: () => [["c", "movie_top250", "movie"], ["c", "tv_hot", "tv"]],
  overseasMovie: () => [["e", "movie", "欧美", "T"], ["e", "movie", "韩国", "T"], ["e", "movie", "日本", "T"], ["c", "movie_latest", "movie"], ["c", "movie_hot_gaia", "movie"]],
  overseasAnime: () => [["e", "tv", "动画,日本", "T"], ["e", "tv", "动画,日本", "U"], ["c", "tv_animation", "tv"], ["s", "tv", "日本动画"]],
  documentary: () => [["e", "tv", "纪录片", "T"], ["e", "movie", "纪录片", "T"], ["c", "tv_documentary", "tv"], ["s", "movie", "纪录片"]]
};

async function warmDoubanPoolForCategory(catKey, region, warmPriority, childFlights) {
  const prio = (typeof warmPriority === "function" || (typeof warmPriority === "number" && isFinite(warmPriority))) ? warmPriority : 30;
  const specFn = DOUBAN_WARM_SPECS[catKey];
  const defs = specFn ? specFn(region) : [];
  if (!defs.length) return { timedOut: false, allDone: Promise.resolve() };
  const tasks = defs.map((d) => {
    const base = { priority: prio, childFlights: childFlights || null };
    if (d[0] === "e") return fetchDoubanExploreBatch(d[1], d[2], d[3], { ...base, isCnPool: !!d[4] });
    if (d[0] === "c") return fetchDoubanCollectionBatch(d[1], d[2], { ...base, isCnPool: !!d[3] });
    return fetchDoubanSearchSubjectsBatch(d[1], d[2], { ...base, isCnPool: !!d[3] });
  });
  let settled = false;
  const allDone = Promise.all(tasks).catch(() => {}).finally(() => { settled = true; });
  if (typeof setTimeout === "function") {
    let warmTimer = null;
    await Promise.race([allDone, new Promise((resolve) => { warmTimer = setTimeout(resolve, WARM_SOFT_WAIT_MS); })])
      .finally(() => { if (warmTimer) clearTimeout(warmTimer); });
  } else {
    await allDone;
  }
  return { timedOut: !settled, allDone };
}
