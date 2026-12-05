#!/usr/bin/env node
"use strict";

/**
 * Opt-in live network smoke test for Douban upstream endpoints.
 * NOT invoked by test-cinema.js (which remains 100% offline/deterministic).
 * Usage: node Rex/cinema/smoke-live.js
 */

const EXPLORE_HEADERS = {
  Referer: "https://movie.douban.com/explore",
  Origin: "https://movie.douban.com",
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "application/json, text/plain, */*"
};

const MOBILE_HEADERS = {
  Referer: "https://m.douban.com/movie/",
  "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
  Accept: "application/json, text/plain, */*"
};

const WECHAT_HEADERS = {
  Referer: "https://servicewechat.com/wx2f9b06c1de1ccfca/91/page-frame.html",
  "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50",
  Accept: "application/json, text/plain, */*"
};

const PROBES = [
  {
    name: "rexxar/tv/recommend",
    url: "https://m.douban.com/rexxar/api/v2/tv/recommend?refresh=0&start=0&count=10&selected_categories=%7B%7D&uncollect=false&tags=%E7%83%AD%E9%97%A8&sort=T",
    headers: EXPLORE_HEADERS,
    countOf: (d) => (d && Array.isArray(d.items) ? d.items.length : -1)
  },
  {
    name: "rexxar/subject_collection/tv_hot",
    url: "https://m.douban.com/rexxar/api/v2/subject_collection/tv_hot/items?start=0&count=10",
    headers: MOBILE_HEADERS,
    countOf: (d) => (d && Array.isArray(d.subject_collection_items) ? d.subject_collection_items.length : -1)
  },
  {
    name: "rexxar/search/weixin",
    url: "https://m.douban.com/rexxar/api/v2/search/weixin?q=%E4%B8%89%E4%BD%93",
    headers: WECHAT_HEADERS,
    countOf: (d) => (d && d.subjects && Array.isArray(d.subjects.items) ? d.subjects.items.length : -1)
  },
  {
    name: "douban/subject_suggest",
    url: "https://movie.douban.com/j/subject_suggest?q=%E4%B8%89%E4%BD%93",
    headers: EXPLORE_HEADERS,
    countOf: (d) => (Array.isArray(d) ? d.length : -1)
  },
  {
    name: "douban/subject_abstract",
    url: "https://movie.douban.com/j/subject_abstract?subject_id=26647087",
    headers: EXPLORE_HEADERS,
    countOf: (d) => (d && d.subject && typeof d.subject === "object" ? 1 : -1)
  }
];

async function runProbe(p) {
  const start = Date.now();
  try {
    const signal = (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function")
      ? AbortSignal.timeout(6000)
      : undefined;
    const resp = await fetch(p.url, { method: "GET", headers: p.headers, signal });
    const elapsedMs = Date.now() - start;
    const rawText = await resp.text();
    let parsed = null;
    let jsonOk = false;
    try {
      parsed = JSON.parse(rawText);
      jsonOk = true;
    } catch (e) {
      jsonOk = false;
    }
    const count = jsonOk ? p.countOf(parsed) : -1;
    const ok = resp.ok && jsonOk && count >= 0;
    return { name: p.name, ok, status: resp.status, elapsedMs, jsonOk, count, error: "" };
  } catch (err) {
    return {
      name: p.name,
      ok: false,
      status: 0,
      elapsedMs: Date.now() - start,
      jsonOk: false,
      count: -1,
      error: err && err.message ? err.message : String(err)
    };
  }
}

(async () => {
  if (typeof fetch !== "function") {
    console.error("❌ Node 18+ global fetch is required");
    process.exit(1);
  }
  const results = await Promise.all(PROBES.map(runProbe));
  let failures = 0;
  for (const r of results) {
    const tag = r.ok ? "PASS" : "FAIL";
    if (!r.ok) failures++;
    console.log(
      `[${tag}] ${r.name} | HTTP ${r.status} | ${r.elapsedMs}ms | json=${r.jsonOk} | count=${r.count}`
      + (r.error ? ` | err=${r.error}` : "")
    );
  }
  if (failures > 0) {
    console.error(`❌ Douban live smoke completed with ${failures}/${results.length} failures`);
    process.exit(1);
  }
  console.log(`✅ All ${results.length} Douban live smoke probes succeeded`);
})();
