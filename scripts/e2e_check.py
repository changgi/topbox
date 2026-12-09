#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 필터 → 조용한 과정 → 목표 변경 → 내보내기 → 영문판 → 모바일.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--headed] [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")

from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", port), handler)
    httpd.allow_reuse_address = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--headed", action="store_true")
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=not args.headed, args=["--disable-gpu", "--disable-dev-shm-usage", "--no-proxy-server"])
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        resp = page.goto(url, wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)

        check("응답 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 자동 판정 — 입력 상태", "응답" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        score0 = float(page.inner_text("#score"))
        check("표본 점수 62.2", abs(score0 - 62.2) < 0.05, str(score0))
        check("등급 D", page.inner_text("#grade") == "D", page.inner_text("#grade"))
        check("발견 12건", page.locator("#findings li").count() == 12, str(page.locator("#findings li").count()))
        check("높음 7건", page.locator("#c-high").inner_text() == "7", page.locator("#c-high").inner_text())
        check("네 축 막대", page.locator("#axis-bars .axis").count() == 4, str(page.locator("#axis-bars .axis").count()))
        check("문항 7행", page.locator("#item-table tbody tr").count() == 7, str(page.locator("#item-table tbody tr").count()))
        check("문항 막대 7개", page.locator("#chart-body .tb-bar").count() == 7, str(page.locator("#chart-body .tb-bar").count()))
        check("일렬 10행", page.inner_text("#q-straight") == "10", page.inner_text("#q-straight"))
        check("중복 5행", page.inner_text("#q-dup") == "5", page.inner_text("#q-dup"))
        check("빠른 응답 6행", page.inner_text("#q-speed") == "6", page.inner_text("#q-speed"))
        check("무응답 과다 6행", page.inner_text("#q-miss") == "6", page.inner_text("#q-miss"))
        check("NPS −6.7", page.inner_text("#nps-value") == "-6.7", page.inner_text("#nps-value"))
        check("NPS 막대 3칸", page.locator("#nps-bar i").count() == 3, str(page.locator("#nps-bar i").count()))
        check("보고서 문장 6개", page.locator("#report-body li").count() == 6, str(page.locator("#report-body li").count()))
        check("할 일 카드 3장", page.locator("#fix-cards .fixcard").count() == 3, str(page.locator("#fix-cards .fixcard").count()))

        if shots:
            page.screenshot(path=str(shots / "topbox-01-busy-1920.png"), full_page=True)

        page.click('.seg[data-sev="high"]')
        high_n = page.locator("#findings li").count()
        check("높음 필터 7건", high_n == 7, str(high_n))
        page.click('.seg[data-sev="all"]')

        first_rows = page.locator("#findings .finding__line").first.inner_text()
        check("행 번호 표시", "행" in first_rows and any(ch.isdigit() for ch in first_rows), first_rows)

        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '99.2'", timeout=15000)
        page.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("잘 마련된 과정 99.2", page.inner_text("#score") == "99.2", page.inner_text("#score"))
        check("A+ 등급", page.inner_text("#grade") == "A+", page.inner_text("#grade"))
        check("발견 없음 문장", "찾지 못했습니다" in page.inner_text("#findings"), page.inner_text("#findings")[:40])
        check("문항 5행", page.locator("#item-table tbody tr").count() == 5, str(page.locator("#item-table tbody tr").count()))

        # 목표를 올리면 미달 문항이 생긴다
        page.fill("#goal-input", "95")
        page.dispatch_event("#goal-input", "change")
        page.wait_for_timeout(500)
        s95 = float(page.inner_text("#score"))
        check("목표 95% 반영", s95 < 99.2 and "95" in page.inner_text("#chart-note"), f"{s95}")
        page.fill("#goal-input", "80")
        page.dispatch_event("#goal-input", "change")
        page.wait_for_timeout(400)

        # 손볼 곳이 많은 과정으로 되돌리고 내보내기
        page.click("#sample-busy-2")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '62.2'", timeout=15000)
        with page.expect_download() as dl:
            page.click("#export-csv")
        csv = pathlib.Path(dl.value.path())
        text = csv.read_text(encoding="utf-8-sig")
        check("CSV 내려받기", "Top-2 Box" in text.splitlines()[0] and text.count("\n") >= 9, text.splitlines()[0][:40])
        with page.expect_download() as dl2:
            page.click("#export-md")
        md = pathlib.Path(dl2.value.path()).read_text(encoding="utf-8")
        check("Markdown 내려받기", "설문 만족도 판정" in md, md[:40])
        page.click("#copy-report")
        page.wait_for_timeout(300)

        # 영문판
        en = ctx.new_page()
        en.on("console", lambda m: errors.append("en:" + m.text) if m.type == "error" else None)
        en.goto(url + "?lang=en", wait_until="load")
        en.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        check("영문 html lang", en.evaluate("document.documentElement.lang") == "en", en.evaluate("document.documentElement.lang"))
        en_txt = en.inner_text("body")
        ratio = len(HANGUL.findall(en_txt)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", en_txt)))
        check("영문판 한글 5% 미만", ratio < 0.05, f"{ratio:.3f}")
        check("영문 표본 점수", en.inner_text("#score") == "62.2", en.inner_text("#score"))
        en.click("#sample-clean")
        en.wait_for_function("document.querySelector('#score').textContent.trim() === '99.2'", timeout=15000)
        en.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("영문 잘 마련된 과정 99.2", en.inner_text("#score") == "99.2", en.inner_text("#score"))
        if shots:
            en.screenshot(path=str(shots / "topbox-06-en-1920.png"), full_page=True)
        en.close()

        # 모바일
        mob = browser.new_context(viewport={"width": 390, "height": 844})
        mp = mob.new_page()
        mp.on("console", lambda m: errors.append("m:" + m.text) if m.type == "error" else None)
        mp.goto(url, wait_until="load")
        mp.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        ow = mp.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390 가로 넘침 0", ow <= 1, f"{ow}px")
        small = mp.evaluate("""() => [...document.querySelectorAll('a,button,input,select,textarea,summary')]
            .filter(el => el.offsetParent !== null)
            .filter(el => Number(getComputedStyle(el).opacity) > 0.05)
            .filter(el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.height < 44 || r.width < 24); }).length""")
        check("390 터치 타겟 44px", small == 0, f"{small} small")
        if shots:
            mp.screenshot(path=str(shots / "topbox-07-390.png"), full_page=True)
        mob.close()

        check("콘솔 오류 0", len(errors) == 0, "; ".join(errors[:3]))
        ctx.close()
        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
