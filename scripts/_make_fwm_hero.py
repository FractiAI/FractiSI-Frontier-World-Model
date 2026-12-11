#!/usr/bin/env python3
"""Compose FractiSI Frontier World Model hero (full paper question)."""
from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "media", "fractisi-hero.jpg")
OUT_WEB = os.path.join(ROOT, "docs", "web", "media", "fractisi-hero.jpg")

W, H = 1600, 900
bg = (8, 14, 28)
gold = (212, 160, 48)
gold2 = (232, 180, 70)
white = (245, 247, 250)
muted = (180, 188, 200)

img = Image.new("RGB", (W, H), bg)
draw = ImageDraw.Draw(img)

cx, cy = 1120, 430
for r in range(420, 40, -8):
    a = int(18 * (1 - r / 420))
    col = (min(255, 20 + a), min(255, 28 + a // 2), min(255, 40 + a // 3))
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)

for i in range(0, 18):
    y = 620 + i * 16
    fade = max(20, 70 - i * 3)
    draw.line((700, y, W - 40, y + i * 4), fill=(fade, fade + 8, fade + 18), width=1)
for i in range(-8, 14):
    x0 = 900 + i * 55
    draw.line((x0, 620, x0 + i * 28, H - 30), fill=(28, 36, 52), width=1)

nodes = [
    (cx, cy),
    (cx - 160, cy - 90),
    (cx + 150, cy - 110),
    (cx - 210, cy + 40),
    (cx + 200, cy + 30),
    (cx - 90, cy + 150),
    (cx + 110, cy + 160),
    (cx - 40, cy - 180),
    (cx + 60, cy - 200),
    (cx + 240, cy - 40),
    (cx - 250, cy - 20),
]
for x, y in nodes[1:]:
    draw.line((cx, cy, x, y), fill=gold2, width=2)
for a, b in [(1, 3), (2, 4), (5, 6), (7, 8), (3, 5), (4, 6)]:
    draw.line((nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1]), fill=(140, 110, 40), width=1)
for i, (x, y) in enumerate(nodes):
    r = 18 if i == 0 else 10
    draw.ellipse((x - r - 4, y - r - 4, x + r + 4, y + r + 4), outline=(90, 70, 25), width=2)
    draw.ellipse((x - r, y - r, x + r, y + r), fill=gold if i == 0 else gold2)
    if i == 0:
        draw.ellipse((x - 7, y - 7, x + 7, y + 7), fill=white)


def font(size, bold=False):
    candidates = (
        [
            r"C:\Windows\Fonts\georgiab.ttf",
            r"C:\Windows\Fonts\timesbd.ttf",
            r"C:\Windows\Fonts\segoeuib.ttf",
            r"C:\Windows\Fonts\georgia.ttf",
        ]
        if bold
        else [
            r"C:\Windows\Fonts\georgia.ttf",
            r"C:\Windows\Fonts\times.ttf",
            r"C:\Windows\Fonts\segoeui.ttf",
        ]
    )
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


serif = font(70, True)
serif_md = font(42, True)
sans = font(22)
label = font(20)

sx, sy = 72, 70
draw.ellipse((sx, sy, sx + 36, sy + 36), outline=gold, width=2)
draw.arc((sx + 6, sy + 4, sx + 22, sy + 28), 200, 340, fill=gold, width=3)
draw.arc((sx + 14, sy + 4, sx + 30, sy + 28), 200, 340, fill=gold, width=3)
draw.line((sx + 18, sy + 18, sx + 18, sy + 32), fill=gold, width=2)

draw.text((122, 68), "FractiSI", font=serif_md, fill=white)
draw.text((124, 118), "FRONTIER WORLD MODEL", font=label, fill=gold)

# Full empirical paper title — not "safer" alone
title_lines = [
    "Can Upgrading Our World Model",
    "Make Superintelligence Safer,",
    "More Efficient, and",
    "More Beneficial?",
]
y = 210
for i, line in enumerate(title_lines):
    fill = gold if i >= 2 else white
    draw.text((72, y), line, font=serif, fill=fill)
    y += 82

draw.line((72, y + 8, 680, y + 8), fill=gold, width=2)
draw.text(
    (72, y + 24),
    "Safer · More efficient · More beneficial — one shared world.",
    font=sans,
    fill=muted,
)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
os.makedirs(os.path.dirname(OUT_WEB), exist_ok=True)
img.save(OUT, "JPEG", quality=92, optimize=True)
img.save(OUT_WEB, "JPEG", quality=92, optimize=True)
print("wrote", OUT)
print("wrote", OUT_WEB)
