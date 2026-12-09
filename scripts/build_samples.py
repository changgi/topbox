#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 설문 두 벌을 만든다 — 손볼 곳이 많은 과정 / 잘 마련된 과정.

같은 응답을 한국어·영어 머리글로 두 번 쓴다(점수는 언어와 무관하게 같다).
모든 응답자는 가상 인물이며, 기관·과정명도 가상이다. 난수는 고정 시드라 다시 돌려도 같다.

실행: python3 scripts/build_samples.py
"""
from __future__ import annotations

import json
import pathlib
import random

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

KO_BUSY = [
    "교육 내용의 현장 적용 가능성",
    "강사의 설명 명확성",
    "교육 시간 배분의 적절성",
    "실습 환경(PC·시스템) 만족도",
    "교육 자료의 충실성",
    "과정 안내·접수 절차",
    "전반적 만족도",
    "이 과정을 동료에게 추천할 의향",
]
EN_BUSY = [
    "Applicability of the content to my work",
    "Clarity of the instructor's explanation",
    "Balance of time across sessions",
    "Practice environment (PC, systems)",
    "Quality of the course materials",
    "Registration and course guidance",
    "Overall satisfaction",
    "Likelihood to recommend to a colleague",
]
KO_CLEAN = [
    "교육 내용의 현장 적용 가능성",
    "강사의 설명 명확성",
    "실습 구성의 적절성",
    "교육 자료의 충실성",
    "전반적 만족도",
    "이 과정을 동료에게 추천할 의향",
]
EN_CLEAN = [
    "Applicability of the content to my work",
    "Clarity of the instructor's explanation",
    "Design of the hands-on sessions",
    "Quality of the course materials",
    "Overall satisfaction",
    "Likelihood to recommend to a colleague",
]


def pick(rng, weights):
    total = sum(w for _, w in weights)
    r = rng.random() * total
    acc = 0.0
    for v, w in weights:
        acc += w
        if r <= acc:
            return v
    return weights[-1][0]


def busy_rows():
    rng = random.Random(20261209)
    dists = [
        [(5, 22), (4, 30), (3, 26), (2, 14), (1, 8)],
        [(5, 30), (4, 32), (3, 22), (2, 10), (1, 6)],
        [(5, 10), (4, 18), (3, 30), (2, 24), (1, 18)],
        [(5, 12), (4, 22), (3, 28), (2, 22), (1, 16)],
        [(5, 22), (4, 30), (3, 28), (2, 14), (1, 6)],
        [(5, 34), (4, 30), (3, 22), (2, 9), (1, 5)],
        [(5, 16), (4, 24), (3, 30), (2, 18), (1, 12)],
    ]
    nps_dist = [(10, 10), (9, 13), (8, 18), (7, 15), (6, 13), (5, 10), (4, 8), (3, 6), (2, 3), (1, 2), (0, 2)]
    rows = []
    for i in range(60):
        vals = [pick(rng, d) for d in dists]
        rows.append([f"R{i + 1:03d}", *vals, pick(rng, nps_dist), rng.randint(60, 340)])

    # 결함을 손으로 심는다(가상 응답자). 행 번호는 표의 머리글 다음부터 센다.
    straight = [(2, 4), (4, 5), (9, 3), (14, 2), (19, 5), (26, 4), (33, 3), (41, 2), (49, 5), (55, 4)]
    for idx, v in straight:
        rows[idx] = [rows[idx][0], *([v] * 7), 4 if v < 3 else 9, rows[idx][9]]
    dup_pairs = [(12, 1), (22, 7), (34, 15), (44, 27), (57, 39)]
    for dst, src in dup_pairs:
        rows[dst] = [rows[dst][0], *rows[src][1:]]
    speedy = [(6, 6), (16, 7), (28, 9), (38, 8), (47, 5), (53, 10)]
    for idx, secs in speedy:
        rows[idx][9] = secs
    gaps = [(8, [0, 1, 2, 6]), (20, [1, 3, 4, 5]), (31, [0, 2, 3, 6]), (43, [1, 2, 4, 5, 6]), (51, [0, 1, 4]), (58, [2, 3, 5, 6])]
    for idx, cols in gaps:
        for c in cols:
            rows[idx][1 + c] = ""
        rows[idx][9] = max(rows[idx][9], 120)
    return rows


def clean_rows():
    rng = random.Random(770311)
    dists = [
        [(5, 54), (4, 36), (3, 9), (2, 1), (1, 0.5)],
        [(5, 60), (4, 32), (3, 7), (2, 1), (1, 0.5)],
        [(5, 50), (4, 38), (3, 10), (2, 1), (1, 0.5)],
        [(5, 56), (4, 34), (3, 9), (2, 1), (1, 0.5)],
        [(5, 58), (4, 34), (3, 7), (2, 1), (1, 0.5)],
    ]
    nps_dist = [(10, 44), (9, 28), (8, 17), (7, 7), (6, 2), (5, 1.5), (4, 0.5)]
    rows = []
    seen = set()
    for i in range(48):
        vals = [pick(rng, d) for d in dists]
        nps = pick(rng, nps_dist)
        key = tuple(vals) + (nps,)
        tries = 0
        while key in seen and tries < 20:      # 우연히 같은 응답 묶음이 나오면 한 칸만 흔든다
            j = rng.randrange(len(vals))
            vals[j] = min(5, max(1, vals[j] + rng.choice([-1, 1])))
            nps = pick(rng, nps_dist)
            key = tuple(vals) + (nps,)
            tries += 1
        seen.add(key)
        rows.append([f"P{i + 1:03d}", *vals, nps, rng.randint(120, 460)])
    return rows


def cell(v):
    s = str(v)
    return '"' + s.replace('"', '""') + '"' if any(ch in s for ch in ',"\n') else s


def to_csv(headers, rows, ko=True):
    id_head = "응답ID" if ko else "RespondentID"
    time_head = "소요시간(초)" if ko else "SecondsTaken"
    out = [",".join(cell(x) for x in [id_head, *headers, time_head])]
    for r in rows:
        out.append(",".join(cell(x) for x in r))
    return "\n".join(out) + "\n"


def js_string(text):
    return json.dumps(text, ensure_ascii=False)


def main() -> None:
    busy = busy_rows()
    clean = clean_rows()
    DATA.mkdir(parents=True, exist_ok=True)

    files = {
        "sample-busy-ko.csv": to_csv(KO_BUSY, busy, True),
        "sample-busy-en.csv": to_csv(EN_BUSY, busy, False),
        "sample-clean-ko.csv": to_csv(KO_CLEAN, clean, True),
        "sample-clean-en.csv": to_csv(EN_CLEAN, clean, False),
    }
    for name, text in files.items():
        (DATA / name).write_text(text, encoding="utf-8")

    samples = (
        "/*! 표본 — 모두 가상 인물·가상 과정. 언어별 머리글만 다르고 응답은 같다. */\n"
        f"export const SAMPLE_BUSY_KO = {js_string(files['sample-busy-ko.csv'])};\n\n"
        f"export const SAMPLE_BUSY_EN = {js_string(files['sample-busy-en.csv'])};\n\n"
        f"export const SAMPLE_CLEAN_KO = {js_string(files['sample-clean-ko.csv'])};\n\n"
        f"export const SAMPLE_CLEAN_EN = {js_string(files['sample-clean-en.csv'])};\n\n"
        "export function sample(kind, lang = 'ko') {\n"
        "  const en = lang === 'en';\n"
        "  if (kind === 'clean') return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;\n"
        "  return en ? SAMPLE_BUSY_EN : SAMPLE_BUSY_KO;\n"
        "}\n"
    )
    (DATA / "samples.js").write_text(samples, encoding="utf-8")
    print(f"wrote 4 CSV + samples.js ({len(busy)} busy rows, {len(clean)} clean rows)")


if __name__ == "__main__":
    main()
