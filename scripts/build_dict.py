#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""TopBox 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "TopBox — A satisfaction verdict from one survey table",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "A satisfaction verdict from one survey table",
        "og:description": "Top-2 Box, NSS and NPS per question, plus straight-line, duplicate and too-quick answers. Responses never leave the browser.",
        "twitter:title": "TopBox — A satisfaction verdict from one survey table",
        "twitter:description": "Per-question Top-2 Box and response care on one screen. In the browser only.",
        "description": "Paste a survey response table and TopBox counts Top-2 Box, NSS and NPS per question and flags straight-line, blank and too-quick answers. Responses never leave the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "TopBox 홈": "TopBox home",
    "설문 만족도 판정": "Survey satisfaction judgement",
    "주요 섹션": "Main sections",
    "설문": "Survey",
    "점수": "Score",
    "문항": "Questions",
    "응답": "Responses",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "설문 넣기로 바로 가기": "Skip to the survey input",
    # ── 히어로 ───────────────────────────────────────────────────
    "Survey, one table": "Survey, one table",
    "설문 한 장에서": "From one survey table",
    "만족도 하나를 꺼낸다": "one satisfaction verdict",
    "응답 표를 그대로 넣으면 문항마다": "Paste the response table and TopBox counts, question by question,",
    "(만족·매우 만족의 비율),": "(the share of satisfied and very satisfied),",
    "를 세고, 같은 값을 기계적으로 찍은 행과 지나치게 빨리 끝낸 행, 무응답이 몰린 문항을 행 번호와 함께 남깁니다. 점수보다 먼저, 다시 물어야 할 자리를 보여 줍니다.": "NSS and NPS, then leaves the rows that answered the same value mechanically, finished far too quickly, or left a question blank — with row numbers. Before any score, it shows where to ask again.",
    "응답 표를 그대로 넣으면 문항마다 <b>Top-2 Box</b>(만족·매우 만족의 비율), <b>NSS</b>, <b>NPS</b>를 세고, 같은 값을 기계적으로 찍은 행과 지나치게 빨리 끝낸 행, 무응답이 몰린 문항을 행 번호와 함께 남깁니다. 점수보다 먼저, 다시 물어야 할 자리를 보여 줍니다.": "Paste the response table and TopBox counts <b>Top-2 Box</b> (the share of satisfied and very satisfied), <b>NSS</b> and <b>NPS</b> per question, then leaves the rows that answered the same value mechanically, finished far too quickly, or left a question blank — with row numbers. Before any score, it shows where to ask again.",
    "바로 판정하기": "Judge the sample",
    "내 응답 넣기": "Use my responses",
    "판정 규칙": "Rules",
    "기본 목표": "default goal",
    "점 만점": "out of 100",
    "전송": "sent",
    "설치": "installs",
    "표본 설문 판정 요약": "Sample survey verdict summary",
    "표본 · 한빛교육원 2026-2기": "Sample · Hanbit Training 2026-2",
    "60행 · 문항 7": "60 rows · 7 questions",
    "목표 미달 7문항": "7 questions below goal",
    "네 축": "Four axes",
    "문항 충족": "Questions met",
    "표본": "Sample",
    "응답 성실": "Response care",
    "완결": "Completeness",
    "시간 배분": "Time balance",
    "실습 환경": "Practice setup",
    "안내·접수": "Guidance",
    "일렬": "Straight",
    "10행": "10 rows",
    "빠른 응답": "Too quick",
    "6행": "6 rows",
    # ── 01 설문 ──────────────────────────────────────────────────
    "01 — 설문": "01 — Survey",
    "응답 표를 그대로 넣으세요": "Paste the response table as it is",
    "한 행이 한 사람입니다. 머리글에 문항 이름이 있으면 되고, 응답ID·소요시간·추천 의향 열은 알아서 구분합니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 응답은 저장되지도 전송되지도 않습니다.": "One row is one person. The header only needs the question names; ID, elapsed-time and recommendation columns are recognised on their own. Commas and tabs both work, and a table copied from a spreadsheet can be pasted as is. Responses are neither stored nor sent.",
    "응답 표": "Response table",
    "응답 파일 고르기": "Choose a response file",
    "표본 — 다시 물어야 할 과정": "Sample — a course to ask again",
    "표본 — 잘 마련된 과정": "Sample — a well-run course",
    "판정하기": "Judge",
    "비우기": "Clear",
    "목표 Top-2 Box(%)": "Goal Top-2 Box (%)",
    "척도": "Scale",
    "자동": "Auto",
    "5점": "5-point",
    "7점": "7-point",
    "머리글": "header",
    "응답ID, 문항1, 문항2, …, 추천 의향, 소요시간": "ID, Q1, Q2, …, recommendation, seconds",
    "— 붙여넣은 응답은 보내지 않고 이 화면에서만 셉니다. 추천 의향은 0~10, 소요시간은 초 단위로 읽습니다.": "— pasted responses are counted on this screen only, never sent. Recommendation is read as 0–10 and elapsed time in seconds.",
    # ── 02 점수 ──────────────────────────────────────────────────
    "02 — 점수": "02 — Score",
    "무엇을 먼저 다시 물을까": "What to ask again first",
    "점수는 네 축의 합입니다. 점수와 별도로, 이 도구가 판정하지 못한 것(응답자가 대표성 있는 표본인지, 만족이 실제 성과로 이어졌는지)을 항상 함께 적습니다.": "The score is the sum of four axes. Separately, it always records what this tool cannot judge: whether respondents represent the population, and whether satisfaction turned into outcomes.",
    "판정 점수": "Verdict score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "심각도 필터": "Severity filter",
    "전체": "All",
    "발견한 것": "What was found",
    # ── 03 문항 ──────────────────────────────────────────────────
    "03 — 문항": "03 — Questions",
    "문항마다 목표선까지 얼마나": "How far each question is from the goal",
    "막대는 문항의 Top-2 Box, 세로선은 목표입니다. 평균은 척도가 다른 문항을 나란히 볼 때만 참고하세요 — 판정은 Top-2 Box로 합니다.": "The bar is the question's Top-2 Box and the vertical mark is the goal. Use the mean only to compare questions on different scales — the verdict rests on Top-2 Box.",
    "문항별 Top-2 Box": "Top-2 Box by question",
    "목표 달성": "Goal met",
    "목표 미달": "Below goal",
    "목표선": "Goal line",
    "유효 응답": "valid answers",
    "목표 달성 문항": "questions met",
    "유효": "Valid",
    "무응답": "Missing",
    "100점 환산": "Index",
    "판정": "Verdict",
    # ── 04 응답 ──────────────────────────────────────────────────
    "04 — 응답": "04 — Responses",
    "답한 사람이 답한 것인지": "Was it the respondent who answered",
    "일렬 응답·중복·빠른 응답·무응답 과다는 만족도가 아니라 응답 절차의 문제입니다. 행 번호를 남겨 원자료에서 확인할 수 있게 합니다.": "Straight-lining, duplicates, too-quick answers and heavy blanks are problems of the response process, not of satisfaction. Row numbers let you check the raw data.",
    "응답 품질": "Response care",
    "일렬 응답": "Straight-line",
    "같은 응답": "Identical",
    "무응답 과다": "Many blanks",
    "추천 의향(NPS)": "Recommendation (NPS)",
    "추천자 − 비판자": "promoters − detractors",
    # ── 05 할 일 ─────────────────────────────────────────────────
    "05 — 할 일": "05 — To do",
    "다음 과정 전에 할 세 가지": "Three things before the next course",
    "점수를 가장 많이 잃은 축부터 정합니다. 확인이 끝나면 그 자리에 무엇을 적을지 함께 남깁니다.": "It starts with the axis that lost the most points, and notes what to record once the check is done.",
    "남은 확인 목록": "Remaining checks",
    # ── 06 보고서 ────────────────────────────────────────────────
    "06 — 보고서": "06 — Report",
    "숫자에 조건을 붙여": "Put the conditions on the numbers",
    "문장마다 그 숫자가 나온 조건(행 수·문항 수·척도·판정 규칙)을 함께 적습니다. 이 보고서는 과정의 성과를 판정하지 않고, 확인할 자리와 근거만 남깁니다.": "Every sentence carries the conditions behind its number (rows, questions, scale, rules). This report does not judge the course's outcome; it records what to check and why.",
    "문장 복사": "Copy the text",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ──────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "표에 적힌 것만 셈": "Only what the table says",
    "문항마다 Top-2 Box(최상위 두 칸의 비율), Top Box, NSS(긍정−부정), 100점 환산(평균÷척도×100)을 셉니다. 추천 의향 열이 있으면 9~10점 추천자에서 0~6점 비판자를 뺀 NPS를 냅니다. 응답자가 왜 그렇게 답했는지는 판정하지 않습니다.": "Per question it counts Top-2 Box (the top two options), Top Box, NSS (positive minus negative) and a 100-point index (mean ÷ scale × 100). If a recommendation column exists, it reports NPS: promoters (9–10) minus detractors (0–6). It does not judge why anyone answered as they did.",
    "기준값은 이 도구의 것": "The thresholds are this tool's",
    "목표 80%·표본 만점 50명·일렬 판정 6문항·무응답 과다 30%·빠른 응답 중앙값의 30%는 법령이 아니라 이 도구가 정한 실무 기준입니다. 과정의 목표가 다르면 화면의 목표값을 바꿔 다시 판정하세요.": "The 80% goal, the 50-respondent full mark, six questions for straight-lining, 30% for heavy blanks and 30% of the median for quick answers are working thresholds set by this tool, not by law. If your course has another goal, change the goal above and judge again.",
    "응답은 남지 않는다": "Responses are not kept",
    "응답 표는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 인물·가상 과정입니다.": "The response table is read inside the browser and nothing is stored when the judgement ends. A report or CSV is created only when you choose to save it. All samples are fictional people and fictional courses.",
    "유효 응답이 10명보다 적은 문항은 점수에 넣되 목표 미달로 지적하지 않습니다(표본이 적으면 흔들리기 때문). 척도가 5점·7점과 다르면 낮은 심각도로 알립니다. 표본은 가상이며, 붙여넣은 응답은 전송되지 않습니다.": "A question with fewer than ten valid answers still counts toward the score but is not flagged as below goal, because a small base is unstable. A scale other than 5 or 7 points is reported at low severity. Samples are fictional; pasted responses are not sent.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "설문 응답 표에서 문항별 Top-2 Box·NSS·NPS와 응답 품질을 세어 만족도 판정과 보고 문장을 만드는 정적 페이지입니다. 응답을 고치거나 어디로 보내지 않습니다.": "A static page that counts Top-2 Box, NSS and NPS per question and checks response care, then builds a satisfaction verdict and report sentences. It neither edits nor sends your responses.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Built by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Changgi · MIT License · no personal data processed (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 응답을 셉니다. JavaScript를 켜 주세요.": "This tool counts responses in your browser. Please turn on JavaScript.",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{out}: {len(DICT)} entries")


if __name__ == "__main__":
    main()
