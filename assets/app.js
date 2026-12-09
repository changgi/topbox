/*!
 * app.js — TopBox 화면. 셈은 topbox.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, LIMITS, VERSION, RULE_DATE } from "./topbox.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const AXES = [
  { key: "reach", max: 40 },
  { key: "base", max: 20 },
  { key: "honest", max: 20 },
  { key: "complete", max: 20 },
];

const pct = (v) => `${Number(v).toFixed(1)}%`;

const rowList = (rows, lang) => {
  const shown = rows.slice(0, 8).join(", ");
  if (rows.length <= 8) return lang === "en" ? `row ${shown}` : `행 ${shown}`;
  return lang === "en" ? `row ${shown} +${rows.length - 8}` : `행 ${shown} 외 ${rows.length - 8}행`;
};

const T = {
  ko: {
    ready: (s) => `응답 ${NF.format(s.rows)}행 · 유효 ${NF.format(s.respondents)}명 · 문항 ${NF.format(s.items)}개 · ${s.scale}점 척도`,
    empty: "응답을 기다리는 중입니다.",
    noDoc: "판정할 응답이 없습니다.",
    badHeader: (h) => `머리글에서 문항 열을 찾지 못했습니다. 지금 머리글: ${h || "없음"}`,
    noItems: "문항 열이 없습니다. 머리글에 문항 이름을 넣어 주세요.",
    emptyTable: "표에 읽을 행이 없습니다.",
    band: {
      ready: "그대로 보고해도 되는 과정 — 남은 것은 사람이 확인할 몫",
      partial: "다시 물을 문항이 있음 — 미달 문항부터",
      poor: "먼저 볼 자리 많음 — 높은 등급부터",
    },
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 4 축`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "확인할 자리를 찾지 못했습니다. 남은 것은 사람이 확인할 몫입니다.",
    axes: { reach: "문항 충족", base: "표본", honest: "응답 성실", complete: "완결" },
    code: {
      goal_short: {
        title: (d) => `목표 미달 — ${d.item}`,
        text: (d) => `Top-2 Box ${pct(d.top2)}로 목표 ${d.goal}%에 ${pct(d.gap)} 모자랍니다.`,
      },
      low_base: {
        title: () => "유효 응답이 적은 문항",
        text: (d) => `${d.items.join(", ")} — 유효 응답이 ${d.min}명보다 적어 판정을 보류합니다.`,
      },
      straight: {
        title: () => "일렬 응답",
        text: (d) => `${NF.format(d.count)}행이 모든 문항에 같은 값을 찍었습니다. 그대로 만족으로 세면 점수가 부풀려집니다.`,
      },
      duplicate: {
        title: () => "같은 응답 묶음",
        text: (d) => `${NF.format(d.count)}행이 앞선 행과 응답이 완전히 같습니다. 한 사람이 두 번 냈는지 확인하세요.`,
      },
      speedy: {
        title: () => "지나치게 빠른 응답",
        text: (d) => `${NF.format(d.count)}행이 중앙값 ${NF.format(d.median)}초의 30%(${NF.format(d.cut)}초)보다 빨랐습니다.`,
      },
      missing_item: {
        title: (d) => `무응답이 몰린 문항 — ${d.item}`,
        text: (d) => `응답자의 ${pct(d.rate)}가 답하지 않았습니다. 문항 문구가 어려웠는지 확인하세요.`,
      },
      missing_row: {
        title: () => "무응답이 많은 행",
        text: (d) => `${NF.format(d.count)}행이 문항의 ${d.rate}% 넘게 비어 있습니다.`,
      },
      nps_neg: {
        title: () => "비판자가 추천자보다 많음",
        text: (d) => `NPS ${d.value > 0 ? "+" : ""}${d.value} — 비판자 ${NF.format(d.d)}명 / 응답 ${NF.format(d.n)}명.`,
      },
      no_nps: {
        title: () => "추천 의향 문항 없음",
        text: () => "추천 의향(0~10) 열이 없어 NPS를 내지 않았습니다. 다음 조사에는 한 문항 넣어 두세요.",
      },
      few_items: {
        title: () => "문항이 적음",
        text: (d) => `문항 ${d.count}개로는 어느 한 문항이 전체를 흔듭니다.`,
      },
      scale_odd: {
        title: () => "척도를 알아보기 어려움",
        text: (d) => `가장 큰 응답값이 ${d.scale}입니다. 5점·7점 척도가 맞는지 확인하세요.`,
      },
      unreadable: {
        title: () => "읽지 못한 값",
        text: (d) => `${NF.format(d.count)}개 셀을 숫자로 읽지 못했습니다. 서술형 응답이 섞였는지 확인하세요.`,
      },
    },
    chartNote: (n) => `${n}문항 · 목표 ${n}%`,
    tableHead: ["문항", "유효", "무응답", "Top-2 Box", "Top Box", "NSS", "100점 환산", "판정"],
    tableEmpty: "표시할 문항이 없습니다.",
    met: "달성",
    short: "미달",
    qualityNote: (n) => `응답자 ${NF.format(n)}명`,
    qNone: "응답 절차에서 걸러 낼 행이 없습니다.",
    qLine: {
      straight: (r) => `일렬 응답 — ${rowList(r, "ko")}`,
      duplicate: (r) => `같은 응답 — ${rowList(r, "ko")}`,
      speedy: (r) => `빠른 응답 — ${rowList(r, "ko")}`,
      missing: (r) => `무응답 과다 — ${rowList(r, "ko")}`,
    },
    npsNone: "추천 의향 열이 없습니다.",
    npsLine: (n) => `응답 ${NF.format(n.n)}명 · 추천자 ${NF.format(n.promoters)} · 중립 ${NF.format(n.passives)} · 비판자 ${NF.format(n.detractors)}`,
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixNote: (n) => `확인 ${n}건`,
    fixEmpty: "확인할 자리가 없습니다. 다음 과정에도 같은 방식으로 다시 판정하세요.",
    next: {
      reach: "목표에 못 미친 문항의 문구와 선택지를 먼저 봅니다. 특히 '시간 배분'처럼 과정 설계 문제는 다음 기수 일정에 바로 반영합니다.",
      base: "응답률을 올립니다. 수료 직전 5분에 모바일로 받고, 미응답자에게 한 번 더 안내합니다.",
      honest: "일렬·중복·빠른 응답은 원자료에서 확인해 제외 여부를 정하고, 제외한 수를 보고서에 적습니다.",
      complete: "무응답이 몰린 문항은 '해당 없음' 선택지를 넣거나 문항을 나눕니다.",
    },
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`응답 ${NF.format(s.rows)}행 가운데 유효 응답자 ${NF.format(s.respondents)}명, 문항 ${NF.format(s.items)}개(${s.scale}점 척도)를 규칙 ${r.ruleDate} 기준으로 판정했습니다.`);
      lines.push(`판정 점수는 ${r.score.toFixed(1)}점(${r.grade})입니다. 점수는 문항 충족 40·표본 20·응답 성실 20·완결 20의 합이며, 과정 성과의 판정이 아닙니다.`);
      const met = r.items.filter((i) => i.met).length;
      const low = r.items.filter((i) => !i.met && i.n > 0).map((i) => `${i.name}(${pct(i.top2)})`);
      lines.push(`목표 ${r.goal}%를 넘은 문항은 ${NF.format(met)}/${NF.format(r.items.length)}개입니다${low.length ? ` — 미달: ${low.join(", ")}` : ""}.`);
      if (r.nps) lines.push(`추천 의향은 응답 ${NF.format(r.nps.n)}명에서 NPS ${r.nps.value > 0 ? "+" : ""}${r.nps.value}입니다(추천자 ${NF.format(r.nps.promoters)}, 비판자 ${NF.format(r.nps.detractors)}).`);
      const q = [];
      if (r.quality.straight.length) q.push(`일렬 ${NF.format(r.quality.straight.length)}행`);
      if (r.quality.duplicate.length) q.push(`같은 응답 ${NF.format(r.quality.duplicate.length)}행`);
      if (r.quality.speedy.length) q.push(`빠른 응답 ${NF.format(r.quality.speedy.length)}행`);
      if (r.quality.missing.length) q.push(`무응답 과다 ${NF.format(r.quality.missing.length)}행`);
      lines.push(q.length ? `응답 절차에서 확인할 행은 ${q.join(", ")}입니다. 제외 여부와 제외 수를 보고서에 적으세요.` : "응답 절차에서 걸러 낼 행은 없었습니다.");
      lines.push("이 도구는 응답자가 표본을 대표하는지, 만족이 실제 성과로 이어졌는지 판정하지 않습니다. 판정 결과는 과정 개선 기록에 적어 남기세요.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    fileError: "파일을 읽지 못했습니다. CSV·TSV·TXT 파일인지 확인해 주세요.",
    fileBig: "파일이 5MB를 넘습니다. 과정별로 나눠 주세요.",
    fileOk: () => "응답 파일을 읽었습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.rows)} rows · ${NF.format(s.respondents)} respondents · ${NF.format(s.items)} questions · ${s.scale}-point scale`,
    empty: "Waiting for responses.",
    noDoc: "No responses to judge.",
    badHeader: (h) => `Could not find question columns. Header found: ${h || "none"}`,
    noItems: "No question columns. Put question names in the header row.",
    emptyTable: "The table has no readable rows.",
    band: {
      ready: "Ready to report — what remains is for a person to check",
      partial: "Some questions to ask again — start with the short ones",
      poor: "Many places to check — start with high",
    },
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 4 axes`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing to flag. What remains is for a person to check.",
    axes: { reach: "Questions met", base: "Sample", honest: "Response care", complete: "Completeness" },
    code: {
      goal_short: {
        title: (d) => `Below goal — ${d.item}`,
        text: (d) => `Top-2 Box ${pct(d.top2)}, ${pct(d.gap)} short of the ${d.goal}% goal.`,
      },
      low_base: {
        title: () => "Too few valid answers",
        text: (d) => `${d.items.join(", ")} — fewer than ${d.min} valid answers, so no verdict is given.`,
      },
      straight: {
        title: () => "Straight-line answers",
        text: (d) => `${NF.format(d.count)} rows gave the same value to every question. Counting them as satisfaction inflates the result.`,
      },
      duplicate: {
        title: () => "Identical response sets",
        text: (d) => `${NF.format(d.count)} rows repeat an earlier row exactly. Check whether one person submitted twice.`,
      },
      speedy: {
        title: () => "Answers far too quick",
        text: (d) => `${NF.format(d.count)} rows finished under 30% of the median ${NF.format(d.median)}s (${NF.format(d.cut)}s).`,
      },
      missing_item: {
        title: (d) => `Answers missing on — ${d.item}`,
        text: (d) => `${pct(d.rate)} of respondents left it blank. Check whether the wording was hard.`,
      },
      missing_row: {
        title: () => "Rows with many blanks",
        text: (d) => `${NF.format(d.count)} rows left more than ${d.rate}% of questions blank.`,
      },
      nps_neg: {
        title: () => "More detractors than promoters",
        text: (d) => `NPS ${d.value > 0 ? "+" : ""}${d.value} — ${NF.format(d.d)} detractors out of ${NF.format(d.n)}.`,
      },
      no_nps: {
        title: () => "No recommendation question",
        text: () => "No 0–10 recommendation column, so no NPS was calculated. Add one next time.",
      },
      few_items: {
        title: () => "Too few questions",
        text: (d) => `${d.count} questions means one answer swings the whole result.`,
      },
      scale_odd: {
        title: () => "Scale unclear",
        text: (d) => `The largest answer is ${d.scale}. Check whether this is a 5- or 7-point scale.`,
      },
      unreadable: {
        title: () => "Values not read",
        text: (d) => `${NF.format(d.count)} cells were not numbers. Check whether free text was mixed in.`,
      },
    },
    chartNote: (n) => `${n} questions · goal ${n}%`,
    tableHead: ["Question", "Valid", "Missing", "Top-2 Box", "Top Box", "NSS", "Index", "Verdict"],
    tableEmpty: "No questions to show.",
    met: "met",
    short: "short",
    qualityNote: (n) => `${NF.format(n)} respondents`,
    qNone: "No rows to filter out on response care.",
    qLine: {
      straight: (r) => `Straight-line — ${rowList(r, "en")}`,
      duplicate: (r) => `Identical — ${rowList(r, "en")}`,
      speedy: (r) => `Too quick — ${rowList(r, "en")}`,
      missing: (r) => `Many blanks — ${rowList(r, "en")}`,
    },
    npsNone: "No recommendation column.",
    npsLine: (n) => `${NF.format(n.n)} answers · ${NF.format(n.promoters)} promoters · ${NF.format(n.passives)} passive · ${NF.format(n.detractors)} detractors`,
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixNote: (n) => `${n} to check`,
    fixEmpty: "Nothing to check. Run the same judgement next course.",
    next: {
      reach: "Read the wording and answer options of the questions below goal first. A design problem such as time balance belongs in the next course schedule.",
      base: "Raise the response rate: collect on mobile in the last five minutes, then remind those who did not answer.",
      honest: "Look at straight-line, identical and too-quick rows in the raw data, decide whether to exclude them, and state how many you excluded.",
      complete: "For questions with many blanks, add a 'not applicable' option or split the question.",
    },
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Judged ${NF.format(s.rows)} rows, ${NF.format(s.respondents)} valid respondents and ${NF.format(s.items)} questions (${s.scale}-point scale) against the rules of ${r.ruleDate}.`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}). The score sums questions met 40, sample 20, response care 20 and completeness 20; it is not a verdict on the course.`);
      const met = r.items.filter((i) => i.met).length;
      const low = r.items.filter((i) => !i.met && i.n > 0).map((i) => `${i.name} (${pct(i.top2)})`);
      lines.push(`${NF.format(met)} of ${NF.format(r.items.length)} questions reached the ${r.goal}% goal${low.length ? ` — short: ${low.join(", ")}` : ""}.`);
      if (r.nps) lines.push(`NPS is ${r.nps.value > 0 ? "+" : ""}${r.nps.value} from ${NF.format(r.nps.n)} answers (${NF.format(r.nps.promoters)} promoters, ${NF.format(r.nps.detractors)} detractors).`);
      const q = [];
      if (r.quality.straight.length) q.push(`${NF.format(r.quality.straight.length)} straight-line`);
      if (r.quality.duplicate.length) q.push(`${NF.format(r.quality.duplicate.length)} identical`);
      if (r.quality.speedy.length) q.push(`${NF.format(r.quality.speedy.length)} too quick`);
      if (r.quality.missing.length) q.push(`${NF.format(r.quality.missing.length)} with many blanks`);
      lines.push(q.length ? `Rows to check on response care: ${q.join(", ")}. Record whether you excluded them and how many.` : "No rows needed filtering on response care.");
      lines.push("This tool cannot tell whether respondents represent the population or whether satisfaction turned into outcomes. Record the judgement in the course review.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    fileError: "Could not read the file. Choose a CSV, TSV or TXT file.",
    fileBig: "The file is over 5 MB. Split it by course.",
    fileOk: () => "Response file read.",
  },
};

const t = T[EN ? "en" : "ko"];

/* ── 입력 ─────────────────────────────────────────────────────────────── */

function readOpts() {
  const goal = Number($("#goal-input").value);
  const scale = Number($("#scale-select").value);
  return { goal: Number.isFinite(goal) && goal > 0 ? goal : LIMITS.goal, scale: scale >= 3 ? scale : 0 };
}

function useSample(kind) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    return;
  }
  state = analyze(text, readOpts());
  render();
}

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#input-status").textContent = t.empty;
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  for (const id of ["#q-straight", "#q-dup", "#q-speed", "#q-miss"]) $(id).textContent = "0";
  $("#axis-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#chart-body").innerHTML = "";
  $("#item-table tbody").innerHTML = "";
  $("#quality-list").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#chart-note").textContent = "—";
  $("#nps-value").textContent = "—";
  $("#nps-detail").textContent = "—";
  $("#nps-bar").innerHTML = "";
  $("#k-items").textContent = "0";
  $("#k-valid").textContent = "0";
  $("#k-met").textContent = "0";
  $("#k-nps").textContent = "—";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader(r.header ? r.header.join(", ") : "");
    else if (r && r.error === "noitems") $("#input-status").textContent = t.noItems;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const passed = AXES.filter((a) => r.axes[a.key] >= a.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(passed);
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));

  renderBars(r);
  renderFindings(r);
  renderChart(r);
  renderTable(r);
  renderQuality(r);
  renderFixes(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const a of AXES) {
    const v = r.axes[a.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= a.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.axes[a.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / a.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${a.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = c.title(f.data);
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = rowList(f.rows, EN ? "en" : "ko");
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(f.data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderChart(r) {
  const box = $("#chart-body");
  box.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "tb-bars";
  const max = Math.max(100, ...r.items.map((i) => i.top2));
  for (const it of r.items) {
    const row = document.createElement("div");
    row.className = "tb-bar";
    row.dataset.met = it.met ? "1" : "0";
    const name = document.createElement("span");
    name.className = "tb-bar__name";
    name.textContent = it.name;
    const track = document.createElement("span");
    track.className = "tb-bar__track";
    const fill = document.createElement("i");
    fill.style.transform = `scaleX(${Math.max(0, Math.min(100, (it.top2 / max) * 100)) / 100})`;
    const goal = document.createElement("b");
    goal.className = "tb-bar__goal";
    goal.style.left = `${Math.max(0, Math.min(100, (r.goal / max) * 100))}%`;
    goal.setAttribute("aria-hidden", "true");
    track.append(fill, goal);
    const val = document.createElement("span");
    val.className = "tb-bar__val";
    val.textContent = pct(it.top2);
    row.append(name, track, val);
    wrap.appendChild(row);
  }
  box.appendChild(wrap);
  $("#chart-note").textContent = EN ? `${r.items.length} questions · goal ${r.goal}%` : `${r.items.length}문항 · 목표 ${r.goal}%`;
  $("#k-items").textContent = NF.format(r.items.length);
  $("#k-valid").textContent = NF.format(r.stats.respondents);
  $("#k-met").textContent = NF.format(r.items.filter((i) => i.met).length);
  $("#k-nps").textContent = r.nps ? `${r.nps.value > 0 ? "+" : ""}${r.nps.value}` : "—";
}

function renderTable(r) {
  const tb = $("#item-table tbody");
  tb.innerHTML = "";
  if (!r.items.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const it of r.items) {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = it.name;
    tr.appendChild(th);
    const cells = [it.n, it.missing, pct(it.top2), pct(it.topBox), it.nss, it.score100.toFixed(1)];
    for (const v of cells) {
      const td = document.createElement("td");
      td.textContent = typeof v === "number" ? NF.format(v) : v;
      tr.appendChild(td);
    }
    const td = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.dataset.k = it.met ? "met" : "short";
    chip.textContent = it.met ? t.met : t.short;
    td.appendChild(chip);
    tr.appendChild(td);
    tb.appendChild(tr);
  }
}

function renderQuality(r) {
  const q = r.quality;
  $("#q-straight").textContent = NF.format(q.straight.length);
  $("#q-dup").textContent = NF.format(q.duplicate.length);
  $("#q-speed").textContent = NF.format(q.speedy.length);
  $("#q-miss").textContent = NF.format(q.missing.length);
  $("#quality-note").textContent = t.qualityNote(r.stats.respondents);
  const ol = $("#quality-list");
  ol.innerHTML = "";
  const rows = [
    ["straight", q.straight],
    ["duplicate", q.duplicate],
    ["speedy", q.speedy],
    ["missing", q.missing],
  ].filter(([, arr]) => arr.length);
  if (!rows.length) {
    const li = document.createElement("li");
    li.textContent = t.qNone;
    ol.appendChild(li);
  }
  for (const [key, arr] of rows) {
    const li = document.createElement("li");
    li.textContent = t.qLine[key](arr);
    ol.appendChild(li);
  }

  const nps = r.nps;
  if (!nps || !nps.n) {
    $("#nps-value").textContent = "—";
    $("#nps-detail").textContent = t.npsNone;
    $("#nps-bar").innerHTML = "";
    $("#nps-note").textContent = "—";
    return;
  }
  $("#nps-value").textContent = `${nps.value > 0 ? "+" : ""}${nps.value}`;
  $("#nps-detail").textContent = t.npsLine(nps);
  $("#nps-note").textContent = nps.name;
  const bar = $("#nps-bar");
  bar.innerHTML = "";
  const p = document.createElement("i");
  p.className = "nps-p";
  p.style.width = `${(nps.promoters / nps.n) * 100}%`;
  const s = document.createElement("i");
  s.className = "nps-s";
  s.style.width = `${(nps.passives / nps.n) * 100}%`;
  const d = document.createElement("i");
  d.className = "nps-d";
  d.style.width = `${(nps.detractors / nps.n) * 100}%`;
  bar.append(p, s, d);
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((a) => ({ a, lost: Math.round((a.max - r.axes[a.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ a, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.axes[a.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[a.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title(f.data)} — ${c.text(f.data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  $("#goal-input").addEventListener("change", run);
  $("#scale-select").addEventListener("change", run);

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      $("#doc-text").value = await file.text();
      $("#input-status").textContent = t.fileOk();
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Survey judgement" : "설문 만족도 판정"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("topbox-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("topbox-items.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy");
