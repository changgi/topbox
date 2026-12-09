/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"(만족·매우 만족의 비율),": "(the share of satisfied and very satisfied),",
"01 — 설문": "01 — Survey",
"02 — 점수": "02 — Score",
"03 — 문항": "03 — Questions",
"04 — 응답": "04 — Responses",
"05 — 할 일": "05 — To do",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"100점 환산": "Index",
"10행": "10 rows",
"5점": "5-point",
"60행 · 문항 7": "60 rows · 7 questions",
"6행": "6 rows",
"7점": "7-point",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Survey, one table": "Survey, one table",
"TopBox 홈": "TopBox home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Changgi · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"— 붙여넣은 응답은 보내지 않고 이 화면에서만 셉니다. 추천 의향은 0~10, 소요시간은 초 단위로 읽습니다.": "— pasted responses are counted on this screen only, never sent. Recommendation is read as 0–10 and elapsed time in seconds.",
"같은 응답": "Identical",
"규칙": "Rules",
"기본 목표": "default goal",
"기준값은 이 도구의 것": "The thresholds are this tool's",
"남은 확인 목록": "Remaining checks",
"낮음": "Low",
"내 응답 넣기": "Use my responses",
"네 축": "Four axes",
"높음": "High",
"다음 과정 전에 할 세 가지": "Three things before the next course",
"답한 사람이 답한 것인지": "Was it the respondent who answered",
"를 세고, 같은 값을 기계적으로 찍은 행과 지나치게 빨리 끝낸 행, 무응답이 몰린 문항을 행 번호와 함께 남깁니다. 점수보다 먼저, 다시 물어야 할 자리를 보여 줍니다.": "NSS and NPS, then leaves the rows that answered the same value mechanically, finished far too quickly, or left a question blank — with row numbers. Before any score, it shows where to ask again.",
"막대는 문항의 Top-2 Box, 세로선은 목표입니다. 평균은 척도가 다른 문항을 나란히 볼 때만 참고하세요 — 판정은 Top-2 Box로 합니다.": "The bar is the question's Top-2 Box and the vertical mark is the goal. Use the mean only to compare questions on different scales — the verdict rests on Top-2 Box.",
"만든 사람": "Built by",
"만족도 하나를 꺼낸다": "one satisfaction verdict",
"머리글": "header",
"목표 80%·표본 만점 50명·일렬 판정 6문항·무응답 과다 30%·빠른 응답 중앙값의 30%는 법령이 아니라 이 도구가 정한 실무 기준입니다. 과정의 목표가 다르면 화면의 목표값을 바꿔 다시 판정하세요.": "The 80% goal, the 50-respondent full mark, six questions for straight-lining, 30% for heavy blanks and 30% of the median for quick answers are working thresholds set by this tool, not by law. If your course has another goal, change the goal above and judge again.",
"목표 Top-2 Box(%)": "Goal Top-2 Box (%)",
"목표 달성": "Goal met",
"목표 달성 문항": "questions met",
"목표 미달": "Below goal",
"목표 미달 7문항": "7 questions below goal",
"목표선": "Goal line",
"무엇을 먼저 다시 물을까": "What to ask again first",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"무응답": "Missing",
"무응답 과다": "Many blanks",
"문장 복사": "Copy the text",
"문장마다 그 숫자가 나온 조건(행 수·문항 수·척도·판정 규칙)을 함께 적습니다. 이 보고서는 과정의 성과를 판정하지 않고, 확인할 자리와 근거만 남깁니다.": "Every sentence carries the conditions behind its number (rows, questions, scale, rules). This report does not judge the course's outcome; it records what to check and why.",
"문항": "Questions",
"문항 충족": "Questions met",
"문항마다 Top-2 Box(최상위 두 칸의 비율), Top Box, NSS(긍정−부정), 100점 환산(평균÷척도×100)을 셉니다. 추천 의향 열이 있으면 9~10점 추천자에서 0~6점 비판자를 뺀 NPS를 냅니다. 응답자가 왜 그렇게 답했는지는 판정하지 않습니다.": "Per question it counts Top-2 Box (the top two options), Top Box, NSS (positive minus negative) and a 100-point index (mean ÷ scale × 100). If a recommendation column exists, it reports NPS: promoters (9–10) minus detractors (0–6). It does not judge why anyone answered as they did.",
"문항마다 목표선까지 얼마나": "How far each question is from the goal",
"문항별 Top-2 Box": "Top-2 Box by question",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"비우기": "Clear",
"빠른 응답": "Too quick",
"사용 안내": "How to use",
"설문": "Survey",
"설문 넣기로 바로 가기": "Skip to the survey input",
"설문 만족도 판정": "Survey satisfaction judgement",
"설문 응답 표에서 문항별 Top-2 Box·NSS·NPS와 응답 품질을 세어 만족도 판정과 보고 문장을 만드는 정적 페이지입니다. 응답을 고치거나 어디로 보내지 않습니다.": "A static page that counts Top-2 Box, NSS and NPS per question and checks response care, then builds a satisfaction verdict and report sentences. It neither edits nor sends your responses.",
"설문 한 장에서": "From one survey table",
"설치": "installs",
"숫자에 조건을 붙여": "Put the conditions on the numbers",
"시간 배분": "Time balance",
"실습 환경": "Practice setup",
"심각도 필터": "Severity filter",
"안내·접수": "Guidance",
"완결": "Completeness",
"유효": "Valid",
"유효 응답": "valid answers",
"유효 응답이 10명보다 적은 문항은 점수에 넣되 목표 미달로 지적하지 않습니다(표본이 적으면 흔들리기 때문). 척도가 5점·7점과 다르면 낮은 심각도로 알립니다. 표본은 가상이며, 붙여넣은 응답은 전송되지 않습니다.": "A question with fewer than ten valid answers still counts toward the score but is not flagged as below goal, because a small base is unstable. A scale other than 5 or 7 points is reported at low severity. Samples are fictional; pasted responses are not sent.",
"응답": "Responses",
"응답 성실": "Response care",
"응답 파일 고르기": "Choose a response file",
"응답 표": "Response table",
"응답 표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 인물·가상 과정입니다.": "The response table is read inside the browser and nothing is stored when the judgement ends. A report or CSV is created only when you choose to save it. All samples are fictional people and fictional courses.",
"응답 표를 그대로 넣으면 문항마다": "Paste the response table and TopBox counts, question by question,",
"응답 표를 그대로 넣으면 문항마다 <b>Top-2 Box</b>(만족·매우 만족의 비율), <b>NSS</b>, <b>NPS</b>를 세고, 같은 값을 기계적으로 찍은 행과 지나치게 빨리 끝낸 행, 무응답이 몰린 문항을 행 번호와 함께 남깁니다. 점수보다 먼저, 다시 물어야 할 자리를 보여 줍니다.": "Paste the response table and TopBox counts <b>Top-2 Box</b> (the share of satisfied and very satisfied), <b>NSS</b> and <b>NPS</b> per question, then leaves the rows that answered the same value mechanically, finished far too quickly, or left a question blank — with row numbers. Before any score, it shows where to ask again.",
"응답 표를 그대로 넣으세요": "Paste the response table as it is",
"응답 품질": "Response care",
"응답ID, 문항1, 문항2, …, 추천 의향, 소요시간": "ID, Q1, Q2, …, recommendation, seconds",
"응답은 남지 않는다": "Responses are not kept",
"이 도구는 브라우저에서 응답을 셉니다. JavaScript를 켜 주세요.": "This tool counts responses in your browser. Please turn on JavaScript.",
"인쇄 · PDF": "Print · PDF",
"일렬": "Straight",
"일렬 응답": "Straight-line",
"일렬 응답·중복·빠른 응답·무응답 과다는 만족도가 아니라 응답 절차의 문제입니다. 행 번호를 남겨 원자료에서 확인할 수 있게 합니다.": "Straight-lining, duplicates, too-quick answers and heavy blanks are problems of the response process, not of satisfaction. Row numbers let you check the raw data.",
"자동": "Auto",
"전송": "sent",
"전체": "All",
"점 만점": "out of 100",
"점수": "Score",
"점수는 네 축의 합입니다. 점수와 별도로, 이 도구가 판정하지 못한 것(응답자가 대표성 있는 표본인지, 만족이 실제 성과로 이어졌는지)을 항상 함께 적습니다.": "The score is the sum of four axes. Separately, it always records what this tool cannot judge: whether respondents represent the population, and whether satisfaction turned into outcomes.",
"점수를 가장 많이 잃은 축부터 정합니다. 확인이 끝나면 그 자리에 무엇을 적을지 함께 남깁니다.": "It starts with the axis that lost the most points, and notes what to record once the check is done.",
"주요 섹션": "Main sections",
"척도": "Scale",
"추천 의향(NPS)": "Recommendation (NPS)",
"추천자 − 비판자": "promoters − detractors",
"판정": "Verdict",
"판정 규칙": "Rules",
"판정 점수": "Verdict score",
"판정하기": "Judge",
"표본": "Sample",
"표본 · 한빛교육원 2026-2기": "Sample · Hanbit Training 2026-2",
"표본 — 다시 물어야 할 과정": "Sample — a course to ask again",
"표본 — 잘 마련된 과정": "Sample — a well-run course",
"표본 설문 판정 요약": "Sample survey verdict summary",
"표에 적힌 것만 셈": "Only what the table says",
"한 행이 한 사람입니다. 머리글에 문항 이름이 있으면 되고, 응답ID·소요시간·추천 의향 열은 알아서 구분합니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 응답은 저장되지도 전송되지도 않습니다.": "One row is one person. The header only needs the question names; ID, elapsed-time and recommendation columns are recognised on their own. Commas and tabs both work, and a table copied from a spreadsheet can be pasted as is. Responses are neither stored nor sent.",
"할 일": "To do"
};
  var RULES = [];
  var TITLE_EN = "TopBox — A satisfaction verdict from one survey table";
  var META_EN = {"og:locale": "en_US", "og:title": "A satisfaction verdict from one survey table", "og:description": "Top-2 Box, NSS and NPS per question, plus straight-line, duplicate and too-quick answers. Responses never leave the browser.", "twitter:title": "TopBox — A satisfaction verdict from one survey table", "twitter:description": "Per-question Top-2 Box and response care on one screen. In the browser only.", "description": "Paste a survey response table and TopBox counts Top-2 Box, NSS and NPS per question and flags straight-line, blank and too-quick answers. Responses never leave the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
