import { describe, it, expect } from "vitest";
import {
  analyze, parseSurvey, readValue, detectScale, median, stdev,
  gradeOf, bandOf, toCsv, LIMITS, VERSION,
} from "../assets/topbox.js";
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN, SAMPLE_CLEAN_EN, sample } from "../data/samples.js";

const codes = (r) => r.findings.map((f) => f.code);
const item = (r, name) => r.items.find((i) => i.name.startsWith(name));

describe("표 읽기", () => {
  it("쉼표 머리글을 읽는다", () => {
    const p = parseSurvey("응답ID,만족도,추천 의향\nR1,5,9\nR2,4,7");
    expect(p.ok).toBe(true);
    expect(p.header.length).toBe(3);
    expect(p.items.length).toBe(1);
    expect(p.cols[2].kind).toBe("nps");
  });
  it("탭 머리글을 읽는다", () => {
    const p = parseSurvey("ID\tQ1\tQ2\n1\t5\t4\n2\t3\t2");
    expect(p.ok).toBe(true);
    expect(p.items.length).toBe(2);
    expect(p.rows.length).toBe(2);
  });
  it("따옴표 안의 쉼표를 지킨다", () => {
    const p = parseSurvey('ID,"실습 환경(PC, 시스템)",전반\nR1,5,4');
    expect(p.ok).toBe(true);
    expect(p.header[1]).toBe("실습 환경(PC, 시스템)");
    expect(p.items[0].name).toBe("실습 환경(PC, 시스템)");
  });
  it("빈 입력은 empty", () => {
    expect(parseSurvey("").error).toBe("empty");
    expect(parseSurvey("   \n\n").error).toBe("empty");
  });
  it("머리글이 숫자면 header 오류", () => {
    expect(parseSurvey("1,2,3\n4,5,6").error).toBe("header");
  });
  it("문항이 없으면 noitems", () => {
    expect(parseSurvey("소요시간,응답시간\n120,09:00").error).toBe("noitems");
  });
  it("응답ID 열은 문항에서 뺀다", () => {
    const p = parseSurvey("응답ID,문항1,문항2\nR001,5,4");
    expect(p.cols[0].kind).toBe("id");
    expect(p.items.length).toBe(2);
  });
});

describe("값 읽기", () => {
  it("숫자를 읽는다", () => {
    expect(readValue("5")).toBe(5);
    expect(readValue(" 4 ")).toBe(4);
  });
  it("결측 표기를 null 로", () => {
    for (const v of ["", "-", "—", "무응답", "N/A", "99"]) expect(readValue(v)).toBe(null);
  });
  it("NPS 0점은 결측이 아니다", () => {
    expect(readValue("0", { nps: true })).toBe(0);
    expect(readValue("11", { nps: true })).toBe(null);
  });
  it("소요시간은 큰 값도 읽는다", () => {
    expect(readValue("320", { time: true })).toBe(320);
    expect(readValue("-3", { time: true })).toBe(null);
  });
  it("척도 서술을 숫자로", () => {
    expect(readValue("매우 만족")).toBe(5);
    expect(readValue("만족")).toBe(4);
    expect(readValue("보통")).toBe(3);
    expect(readValue("불만족")).toBe(2);
    expect(readValue("매우 불만족")).toBe(1);
    expect(readValue("Very satisfied")).toBe(5);
    expect(readValue("그렇다")).toBe(4);
  });
  it("모르는 글은 null", () => {
    expect(readValue("좋음")).toBe(null);
  });
});

describe("척도·통계", () => {
  it("5점/7점을 가른다", () => {
    const mk = (vals) => ({ items: [{ index: 1 }], rows: vals.map((v) => ["x", String(v)]) });
    expect(detectScale(mk([5, 4, 3]).items, mk([5, 4, 3]).rows)).toBe(5);
    expect(detectScale(mk([7, 6, 5]).items, mk([7, 6, 5]).rows)).toBe(7);
    expect(detectScale(mk([10, 9]).items, mk([10, 9]).rows)).toBe(10);
  });
  it("중앙값·표준편차", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(stdev([2, 2, 2])).toBe(0);
    expect(Math.round(stdev([1, 3]) * 100) / 100).toBeCloseTo(1.41, 1);
  });
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(80)).toBe("B");
    expect(gradeOf(70)).toBe("C");
    expect(gradeOf(60)).toBe("D");
    expect(gradeOf(59.9)).toBe("F");
    expect(bandOf(92)).toBe("ready");
    expect(bandOf(80)).toBe("partial");
    expect(bandOf(60)).toBe("poor");
  });
});

describe("판정 계산", () => {
  const simple = [
    "응답ID,적용,설명,시간,전반,추천",
    "R1,5,5,5,5,10",
    "R2,4,5,4,4,9",
    "R3,3,4,2,3,6",
    "R4,2,3,1,2,4",
    "R5,5,4,3,4,8",
    "R6,4,4,4,5,9",
    "R7,3,3,2,3,5",
    "R8,5,5,5,5,10",
    "R9,2,3,3,2,3",
    "R10,3,2,2,3,4",
    "R11,4,5,4,4,7",
    "R12,3,4,3,3,6",
  ].join("\n");

  it("Top-2 Box·Top Box·NSS 를 정확히 센다", () => {
    const r = analyze(simple);
    const q = item(r, "적용");
    // 값: 5,4,3,2,5,4,3,5,2,3,4,3 → 5가 3, 4가 3, 3이 4, 2가 2
    expect(q.n).toBe(12);
    expect(q.top2).toBe(50);          // (3+3)/12
    expect(q.topBox).toBe(25);        // 3/12
    expect(q.bottom2).toBe(16.7);     // 2/12
    expect(q.nss).toBe(33.3);         // 50 - 16.7
    expect(q.mean).toBe(3.58);        // 43/12
    expect(q.score100).toBe(71.7);
  });

  it("NPS 를 추천자−비판자로 센다", () => {
    const r = analyze(simple);
    // 10,9,6,4,8,9,5,10,3,4,7,6 → 추천 4(10,9,9,10), 비판 6(6,4,5,3,4,6)
    expect(r.nps.promoters).toBe(4);
    expect(r.nps.detractors).toBe(6);
    expect(r.nps.value).toBe(-16.7);
  });

  it("목표 미달을 문항별로 남긴다", () => {
    const r = analyze(simple, { goal: 80 });
    const short = r.findings.filter((f) => f.code === "goal_short");
    expect(short.length).toBeGreaterThan(0);
    expect(short[0].data.goal).toBe(80);
    expect(short[0].data.gap).toBeGreaterThan(0);
  });

  it("일렬 응답·중복을 행 번호로 남긴다", () => {
    const text = [
      "응답ID,적용,설명,시간,자료,전반,절차",
      "R1,5,5,5,5,5,5",
      "R2,3,4,2,3,4,3",
      "R3,3,4,2,3,4,3",
      "R4,1,2,1,2,1,2",
    ].join("\n");
    const r = analyze(text);
    expect(r.quality.straight).toEqual([2]);
    expect(r.quality.duplicate).toEqual([4]);
    expect(codes(r)).toContain("straight");
    expect(codes(r)).toContain("duplicate");
  });

  it("문항이 적으면 일렬로 보지 않는다", () => {
    const text = "ID,Q1,Q2,Q3\nA,5,5,5\nB,4,4,4\nC,3,3,3";
    const r = analyze(text);
    expect(r.quality.straight).toEqual([]);
  });

  it("지나치게 빠른 응답을 중앙값의 30%로 가른다", () => {
    const rows = ["ID,Q1,Q2,Q3,Q4,Q5,Q6,소요시간"];
    for (let i = 0; i < 10; i++) rows.push(`R${i},5,4,3,2,1,4,${200 + i}`);
    rows.push("S1,5,4,3,2,1,4,5");
    const r = analyze(rows.join("\n"));
    expect(r.quality.timeMedian).toBeGreaterThan(150);
    expect(r.quality.speedy.length).toBe(1);
    expect(codes(r)).toContain("speedy");
  });

  it("무응답 과다 행과 문항을 가른다", () => {
    const rows = ["ID,Q1,Q2,Q3,Q4,Q5,Q6"];
    rows.push("A,5,,,,,");
    for (let i = 0; i < 20; i++) rows.push(`B${i},5,4,3,4,5,${i < 5 ? "" : 4}`);
    const r = analyze(rows.join("\n"));
    expect(r.quality.missing).toEqual([2]);
    expect(codes(r)).toContain("missing_item");
  });

  it("표본이 적으면 base 축이 줄어든다", () => {
    const one = analyze("ID,Q1,Q2\nA,5,5\nB,4,4");
    expect(one.axes.base).toBeLessThan(2);
    expect(codes(one)).toContain("low_base");
  });

  it("문항 2개 이하·척도 10점은 낮은 심각도로 알린다", () => {
    const r = analyze("ID,Q1,Q2\nA,10,9\nB,8,7\nC,9,10");
    expect(codes(r)).toContain("few_items");
    expect(codes(r)).toContain("scale_odd");
  });

  it("NPS 문항이 없으면 알린다", () => {
    const r = analyze("ID,Q1,Q2,Q3\nA,5,4,3\nB,4,3,2");
    expect(codes(r)).toContain("no_nps");
    expect(r.nps).toBe(null);
  });
});

describe("표본 두 벌", () => {
  it("손볼 곳이 많은 과정은 D", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    expect(r.score).toBe(62.2);
    expect(r.grade).toBe("D");
    expect(r.stats.rows).toBe(60);
    expect(r.stats.items).toBe(7);
    expect(r.nps.value).toBe(-6.7);
    expect(r.quality.straight.length).toBe(10);
    expect(r.quality.duplicate.length).toBe(5);
    expect(r.quality.speedy.length).toBe(6);
    expect(r.quality.missing.length).toBe(6);
    expect(r.findings.filter((f) => f.code === "goal_short").length).toBe(7);
  });

  it("잘 마련된 과정은 A+", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(99.2);
    expect(r.grade).toBe("A+");
    expect(r.stats.rows).toBe(48);
    expect(r.findings.length).toBe(0);
    expect(r.nps.value).toBe(75);
  });

  it("영문 표본은 같은 점수를 낸다", () => {
    expect(analyze(SAMPLE_BUSY_EN).score).toBe(analyze(SAMPLE_BUSY_KO).score);
    expect(analyze(SAMPLE_CLEAN_EN).score).toBe(analyze(SAMPLE_CLEAN_KO).score);
  });

  it("sample() 은 언어와 종류를 따른다", () => {
    expect(sample("clean", "en")).toBe(SAMPLE_CLEAN_EN);
    expect(sample("busy", "ko")).toBe(SAMPLE_BUSY_KO);
  });
});

describe("내보내기", () => {
  it("CSV 머리글과 행 수", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    const csv = toCsv(r, "ko");
    const lines = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
    expect(lines[0]).toContain("문항");
    expect(lines[0]).toContain("Top-2 Box");
    expect(lines.length).toBe(1 + 7 + 1 + 1);   // 머리글 + 문항 + NPS + 점수
  });
  it("영문 CSV", () => {
    const csv = toCsv(analyze(SAMPLE_CLEAN_EN), "en");
    expect(csv).toContain("Question");
    expect(csv).toContain("met");
  });
});

describe("규칙 상수", () => {
  it("규칙값이 화면 설명과 같다", () => {
    expect(LIMITS.goal).toBe(80);
    expect(LIMITS.minBase).toBe(10);
    expect(LIMITS.fullBase).toBe(50);
    expect(LIMITS.missHeavy).toBe(0.3);
    expect(LIMITS.speederRatio).toBe(0.3);
    expect(VERSION).toBe("1.0.0");
  });
});
