/*!
 * topbox.js — 설문 한 장에서 만족도 판정을 꺼낸다.
 * 순수 함수만 둔다(브라우저·Node 모두에서 같은 결과). 입력은 붙여넣은 표 문자열.
 *
 * 축
 *   ① 문항 충족   목표 Top-2 Box(기본 80%)에 얼마나 닿았나
 *   ② 표본        유효 응답자 수(50명을 만점 기준으로)
 *   ③ 응답 성실   일렬·동일·빠른·무응답 과다 응답
 *   ④ 완결        문항별 무응답 비율
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const LIMITS = {
  goal: 80,          // 목표 Top-2 Box (%)
  minBase: 10,       // 문항 유효표본 하한
  straightMin: 6,    // 일렬 응답 판정에 필요한 문항 수(적은 문항은 우연히 같을 수 있다)
  missHeavy: 0.3,    // 한 행 무응답 비율
  missItem: 0.2,     // 한 문항 무응답률
  speederRatio: 0.3, // 소요시간 중앙값 대비
  fullBase: 50,      // 표본 만점 기준
  npsGood: 0,
};

const MISSING_TOKENS = new Set([
  "", "-", "--", "—", "–", ".", "…", "무응답", "미응답", "응답없음", "해당없음",
  "n/a", "na", "none", "null", "nan", "결측", "99", "999", "0",
]);

const LABELS = [
  ["매우 만족", 5], ["매우만족", 5], ["만족", 4], ["보통", 3], ["다소 불만족", 2],
  ["불만족", 2], ["매우 불만족", 1], ["매우불만족", 1],
  ["매우 그렇다", 5], ["매우그렇다", 5], ["그렇다", 4], ["그렇지 않다", 2],
  ["전혀 그렇지 않다", 1], ["전혀그렇지않다", 1],
  ["매우 그렇지 않다", 1], ["아니다", 2], ["매우 아니다", 1],
  ["very satisfied", 5], ["satisfied", 4], ["neutral", 3], ["dissatisfied", 2],
  ["very dissatisfied", 1], ["strongly agree", 5], ["agree", 4], ["disagree", 2],
  ["strongly disagree", 1], ["yes", 2], ["no", 1],
];

const NPS_RE = /(추천|recommend|nps|추천\s*의향)/i;
const TIME_RE = /(소요\s*시간|응답\s*시간|소요|elapsed|duration|seconds|time\s*taken|초$)/i;
const ID_RE = /(응답\s*id|응답자|번호|순번|respondent|^(id|no\.?|no)$)/i;

/* ── 표 읽기 ─────────────────────────────────────────────────────────── */

function splitLine(line, delim) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else q = false;
      } else cur += ch;
      continue;
    }
    if (ch === '"') { q = true; continue; }
    if (ch === delim) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

function pickDelimiter(line) {
  const cands = [",", "\t", ";"];
  let best = ",";
  let bestN = -1;
  for (const d of cands) {
    const n = splitLine(line, d).length;
    if (n > bestN) { bestN = n; best = d; }
  }
  return best;
}

export function parseSurvey(text) {
  const src = String(text || "").replace(/^\uFEFF/, "");
  const rawLines = src.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (!rawLines.length) return { ok: false, error: "empty" };
  const delim = pickDelimiter(rawLines[0]);
  const header = splitLine(rawLines[0], delim);
  if (header.length < 2) return { ok: false, error: "header", header };
  const numericHeader = header.filter((h) => h !== "" && !Number.isNaN(Number(h))).length;
  if (numericHeader >= Math.max(2, header.length - 1)) return { ok: false, error: "header", header };

  const rows = rawLines.slice(1).map((l) => splitLine(l, delim));
  if (!rows.length) return { ok: false, error: "empty" };

  const cols = header.map((h, i) => ({ name: h || `Q${i + 1}`, index: i, kind: "item" }));
  for (const c of cols) {
    if (ID_RE.test(c.name) && c.index === 0) c.kind = "id";
    else if (NPS_RE.test(c.name)) c.kind = "nps";
    else if (TIME_RE.test(c.name)) c.kind = "time";
  }
  const items = cols.filter((c) => c.kind === "item");
  if (!items.length) return { ok: false, error: "noitems", header };
  const width = header.length;
  const clean = rows.map((r) => {
    const a = r.slice(0, width);
    while (a.length < width) a.push("");
    return a;
  });
  return { ok: true, header, cols, items, rows: clean, delim };
}

/* ── 값 읽기 ─────────────────────────────────────────────────────────── */

export function readValue(raw, { nps = false, time = false } = {}) {
  const s = String(raw == null ? "" : raw).trim();
  if (!s) return null;
  const low = s.toLowerCase().replace(/\s+/g, " ");
  if (MISSING_TOKENS.has(low)) {
    if (nps && /^0$/.test(low)) return 0;   // NPS 0점은 결측이 아니다
    return null;
  }
  const n = Number(s.replace(/,/g, ""));
  if (Number.isFinite(n)) {
    if (time) return n >= 0 ? n : null;
    if (nps) return n >= 0 && n <= 10 ? n : null;
    return n >= 1 && n <= 10 ? n : null;
  }
  for (const [label, v] of LABELS) {
    if (low === label) return v;
  }
  const compact = low.replace(/\s+/g, "");
  for (const [label, v] of LABELS) {
    if (compact === label.replace(/\s+/g, "")) return v;
  }
  return null;
}

export function detectScale(items, rows) {
  let max = 0;
  for (const c of items) {
    for (const r of rows) {
      const v = readValue(r[c.index]);
      if (v != null && v > max) max = v;
    }
  }
  if (max <= 5) return 5;
  if (max <= 7) return 7;
  return 10;
}

const round = (x, d = 1) => {
  const p = Math.pow(10, d);
  return Math.round(x * p) / p;
};

export function median(arr) {
  if (!arr.length) return 0;
  const a = [...arr].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

export function stdev(arr, mean) {
  if (arr.length < 2) return 0;
  const m = mean == null ? arr.reduce((s, v) => s + v, 0) / arr.length : mean;
  const s = arr.reduce((acc, v) => acc + (v - m) * (v - m), 0);
  return Math.sqrt(s / (arr.length - 1));
}

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 75) return "partial";
  return "poor";
}

/* ── 분석 ────────────────────────────────────────────────────────────── */

export function analyze(text, opts = {}) {
  const parsed = parseSurvey(text);
  if (!parsed.ok) return parsed;
  const goal = Number.isFinite(opts.goal) && opts.goal > 0 ? opts.goal : LIMITS.goal;
  const { items, rows, cols } = parsed;
  const scale = opts.scale && opts.scale >= 3 ? opts.scale : detectScale(items, rows);
  const npsCol = cols.find((c) => c.kind === "nps") || null;
  const timeCol = cols.find((c) => c.kind === "time") || null;

  const matrix = [];
  const rowMeta = [];
  let unreadable = 0;

  rows.forEach((r, ri) => {
    const vals = items.map((c) => {
      const v = readValue(r[c.index], { nps: false });
      if (v == null && String(r[c.index] || "").trim() !== "") unreadable++;
      return v;
    });
    const lk = vals.filter((v) => v != null);
    const t = timeCol ? readValue(r[timeCol.index], { time: true }) : null;
    matrix.push(vals);
    rowMeta.push({ row: ri + 2, answered: lk.length, time: t, values: lk });
  });

  const scaleOk = (v) => v != null && v >= 1 && v <= scale;
  const perItem = items.map((c, qi) => {
    const vals = matrix.map((m) => m[qi]).filter(scaleOk);
    const n = vals.length;
    const missing = rows.length - n;
    const dist = new Array(scale + 1).fill(0);
    for (const v of vals) dist[v]++;
    const mean = n ? vals.reduce((s, v) => s + v, 0) / n : 0;
    const sd = stdev(vals, n ? mean : 0);
    const top2 = n ? ((dist[scale] + dist[scale - 1]) / n) * 100 : 0;
    const topBox = n ? (dist[scale] / n) * 100 : 0;
    const bottom2 = n ? ((dist[1] + dist[2]) / n) * 100 : 0;
    const nss = n ? top2 - bottom2 : 0;
    const score100 = n ? (mean / scale) * 100 : 0;
    return {
      name: c.name, n, missing, dist, mean: round(mean, 2), sd: round(sd, 2),
      median: median(vals), top2: round(top2, 1), topBox: round(topBox, 1),
      bottom2: round(bottom2, 1), nss: round(nss, 1), score100: round(score100, 1),
      met: n > 0 && top2 >= goal,
    };
  });

  let nps = null;
  if (npsCol) {
    const vals = rows.map((r) => readValue(r[npsCol.index], { nps: true })).filter((v) => v != null);
    const n = vals.length;
    const p = vals.filter((v) => v >= 9).length;
    const d = vals.filter((v) => v <= 6).length;
    nps = {
      name: npsCol.name, n,
      promoters: p, passives: n - p - d, detractors: d,
      value: n ? round(((p - d) / n) * 100, 1) : 0,
    };
  }

  const respondents = rowMeta.filter((m) => m.answered > 0).length;
  const straightRows = [];
  const dupRows = [];
  const speedRows = [];
  const missRows = [];
  const seen = new Map();
  const npsForDup = npsCol ? rows.map((r) => String(readValue(r[npsCol.index], { nps: true }))) : null;
  const times = rowMeta.map((m) => m.time).filter((t) => t != null && t >= 0);
  const tMed = median(times);
  const speedCut = Math.max(5, tMed * LIMITS.speederRatio);

  rowMeta.forEach((m, i) => {
    const same = items.length >= LIMITS.straightMin && m.values.length >= LIMITS.straightMin && m.values.every((v) => v === m.values[0]);
    if (same) straightRows.push(m.row);
    if (items.length - m.answered > items.length * LIMITS.missHeavy) missRows.push(m.row);
    if (m.time != null && tMed > 0 && m.time < speedCut) speedRows.push(m.row);
    if (same) return;                       // 일렬 응답은 중복으로 다시 세지 않는다
    if (m.values.length < 4) return;
    const key = m.values.join("|") + "#" + (npsForDup ? npsForDup[i] : "");
    if (seen.has(key)) dupRows.push(m.row);
    else seen.set(key, m.row);
  });

  const flagSet = new Set([...straightRows, ...dupRows, ...speedRows, ...missRows]);
  const qRatio = respondents ? flagSet.size / respondents : 0;
  const missItemRatio = perItem.length ? perItem.reduce((s, it) => s + it.missing / rows.length, 0) / perItem.length : 0;
  const meanRatio = perItem.length ? perItem.reduce((s, it) => s + Math.min(1, goal ? it.top2 / goal : 0), 0) / perItem.length : 0;
  const metRate = perItem.length ? perItem.filter((it) => it.n > 0 && it.top2 >= goal).length / perItem.length : 0;
  /* 목표에 닿은 문항 비율과 목표 대비 달성도 평균을 반씩 본다 — 한두 문항이 크게 무너진 과정이
     나머지 문항 평균에 가려지지 않게. */
  const reachRatio = 0.5 * metRate + 0.5 * meanRatio;
  const baseRatio = Math.min(1, respondents / LIMITS.fullBase);

  const axes = {
    reach: round(40 * reachRatio, 1),
    base: round(20 * baseRatio, 1),
    honest: round(20 * Math.max(0, 1 - qRatio), 1),
    complete: round(20 * Math.max(0, 1 - missItemRatio), 1),
  };
  const score = round(axes.reach + axes.base + axes.honest + axes.complete, 1);
  const grade = gradeOf(score);

  const findings = [];
  const add = (code, severity, rowsArr, data) => findings.push({ code, severity, rows: rowsArr || [], data: data || {} });

  const short = perItem.filter((it) => it.n >= LIMITS.minBase && it.top2 < goal);
  for (const it of short) {
    add("goal_short", it.top2 < goal - 15 ? "high" : "med", [], {
      item: it.name, top2: it.top2, goal, gap: round(goal - it.top2, 1),
    });
  }
  const thin = perItem.filter((it) => it.n < LIMITS.minBase);
  if (thin.length) add("low_base", "high", [], { items: thin.map((i) => i.name), min: LIMITS.minBase });
  if (straightRows.length) add("straight", "high", straightRows, { count: straightRows.length, min: LIMITS.straightMin });
  if (dupRows.length) add("duplicate", "med", dupRows, { count: dupRows.length });
  if (speedRows.length) add("speedy", "med", speedRows, { count: speedRows.length, cut: round(speedCut, 1), median: round(tMed, 1) });
  const heavyItems = perItem.filter((it) => it.missing / rows.length > LIMITS.missItem);
  for (const it of heavyItems) {
    add("missing_item", "med", [], { item: it.name, rate: round((it.missing / rows.length) * 100, 1) });
  }
  if (missRows.length) add("missing_row", "med", missRows, { count: missRows.length, rate: LIMITS.missHeavy * 100 });
  if (nps && nps.n && nps.value < LIMITS.npsGood) add("nps_neg", "med", [], { value: nps.value, d: nps.detractors, n: nps.n });
  if (!nps) add("no_nps", "low", [], {});
  if (items.length < 3) add("few_items", "low", [], { count: items.length });
  if (scale !== 5 && scale !== 7) add("scale_odd", "low", [], { scale });
  if (unreadable > 0) add("unreadable", "low", [], { count: unreadable });

  return {
    ok: true, score, grade, band: bandOf(score), axes, goal, scale,
    stats: {
      rows: rows.length, respondents, items: items.length, scale,
      unreadable, nps: nps ? nps.value : null,
    },
    items: perItem, nps, findings,
    quality: {
      straight: straightRows, duplicate: dupRows, speedy: speedRows, missing: missRows,
      timeMedian: round(tMed, 1), speedCut: round(speedCut, 1),
    },
    ruleDate: RULE_DATE, version: VERSION,
  };
}

/* ── 내보내기 ────────────────────────────────────────────────────────── */

export function toCsv(r, lang = "ko") {
  const ko = lang !== "en";
  const head = ko
    ? ["문항", "유효", "무응답", "평균", "표준편차", "Top-2 Box %", "Top Box %", "NSS", "100점 환산", "목표", "판정"]
    : ["Question", "Valid", "Missing", "Mean", "SD", "Top-2 Box %", "Top Box %", "NSS", "Index (100)", "Goal", "Verdict"];
  const lines = [head.join(",")];
  for (const it of r.items) {
    lines.push([
      `"${String(it.name).replace(/"/g, '""')}"`, it.n, it.missing, it.mean, it.sd,
      it.top2, it.topBox, it.nss, it.score100, r.goal, ko ? (it.met ? "충족" : "미달") : (it.met ? "met" : "short"),
    ].join(","));
  }
  if (r.nps) {
    lines.push([ko ? "NPS(추천 의향)" : "NPS", r.nps.n, "", "", "", "", "", r.nps.value, "", "", ko ? `${r.nps.promoters}추천/${r.nps.detractors}비판` : `${r.nps.promoters} promoters / ${r.nps.detractors} detractors`].join(","));
  }
  lines.push([ko ? "점수" : "Score", r.score, r.grade, "", "", "", "", "", "", "", ""].join(","));
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

export function bucketLabel(v, scale, lang = "ko") {
  const ko = lang !== "en";
  if (v >= scale) return ko ? "매우 만족" : "Very satisfied";
  if (v === scale - 1) return ko ? "만족" : "Satisfied";
  if (v === Math.ceil((scale + 1) / 2)) return ko ? "보통" : "Neutral";
  if (v === 2) return ko ? "불만족" : "Dissatisfied";
  return ko ? "매우 불만족" : "Very dissatisfied";
}
