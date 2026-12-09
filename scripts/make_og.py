#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""TopBox 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (47, 93, 82)
TRACK = (231, 226, 212)

# 문항별 Top-2 Box (표본과 같은 모양)
BARS = [0.47, 0.64, 0.34, 0.35, 0.46, 0.70, 0.48]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


def icons() -> None:
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="TopBox">\n'
        '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
        '<rect x="11" y="36" width="8" height="14" rx="2" fill="#f6f3e9"/>\n'
        '<rect x="24" y="26" width="8" height="24" rx="2" fill="#f6f3e9"/>\n'
        '<rect x="37" y="16" width="8" height="34" rx="2" fill="#d47a60"/>\n'
        '<rect x="48" y="12" width="2" height="40" rx="1" fill="#c45c3a"/>\n'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        s = size / 64
        for i, (x, y, h) in enumerate([(11, 36, 14), (24, 26, 24), (37, 16, 34)]):
            d.rounded_rectangle([x * s, y * s, (x + 8) * s, (y + h) * s], radius=max(1, int(2 * s)), fill=(246, 243, 233) if i < 2 else (212, 122, 96))
        d.rectangle([48 * s, 12 * s, 50 * s, 52 * s], fill=(196, 92, 58))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    for i, (x, y, h) in enumerate([(76, 36, 16), (87, 26, 26), (98, 16, 36)]):
        d.rounded_rectangle([x, 54 + y - 8, x + 7, 54 + y + h], radius=2, fill=(246, 243, 233) if i < 2 else (212, 122, 96))
    d.rectangle([110, 60, 112, 100], fill=(196, 92, 58))
    d.text((136, 58), "TopBox", font=serif_b(40), fill=INK)
    d.text((138, 104), "설문 만족도 판정 · survey satisfaction", font=sans(19), fill=MUT)

    d.text((64, 168), "설문 한 장에서", font=serif_b(58), fill=INK)
    d.text((64, 240), "만족도 하나를 꺼낸다", font=serif_b(58), fill=INK)
    d.text((64, 330), "문항별 Top-2 Box · NSS · NPS, 그리고 일렬·중복·빠른 응답을", font=sans(24), fill=INK2)
    d.text((64, 368), "행 번호와 함께 세어 다시 물을 자리를 남깁니다.", font=sans(24), fill=INK2)

    d.rounded_rectangle([792, 150, 1136, 470], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((824, 176), "표본 · 한빛교육원 2026-2기", font=sans_b(20), fill=INK)
    d.rounded_rectangle([824, 214, 900, 292], radius=12, fill=(248, 231, 224), outline=(161, 63, 38), width=2)
    d.text((846, 232), "D", font=serif_b(40), fill=SIGNAL)
    d.text((920, 222), "62.2", font=serif_b(56), fill=NAVY)
    d.text((1052, 252), "/ 100", font=mono(22), fill=FAINT)
    y = 318
    for label, v, met in [("시간 배분", "33.9%", False), ("실습 환경", "35.1%", False), ("안내·접수", "70.2%", False)]:
        d.text((824, y), label, font=sans(20), fill=INK2)
        d.text((1042, y), v, font=sans_b(19), fill=SIGNAL if not met else GREEN)
        d.line([824, y + 34, 1106, y + 34], fill=RULE, width=1)
        y += 48
    d.text((64, 536), "changgi.github.io/topbox · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
