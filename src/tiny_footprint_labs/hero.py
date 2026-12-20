"""Render the FractiSI brand image, independent of the manuscript figures."""

import os
from pathlib import Path


def _font(size: int, bold: bool = False):
    from PIL import ImageFont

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


def write_hero(root: Path) -> tuple[Path, Path]:
    """Write the same JPEG to the site and its docs mirror."""
    from PIL import Image, ImageDraw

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
    for left, right in [(1, 3), (2, 4), (5, 6), (7, 8), (3, 5), (4, 6)]:
        draw.line((nodes[left][0], nodes[left][1], nodes[right][0], nodes[right][1]), fill=(140, 110, 40), width=1)
    for i, (x, y) in enumerate(nodes):
        r = 18 if i == 0 else 10
        draw.ellipse((x - r - 4, y - r - 4, x + r + 4, y + r + 4), outline=(90, 70, 25), width=2)
        draw.ellipse((x - r, y - r, x + r, y + r), fill=gold if i == 0 else gold2)
        if i == 0:
            draw.ellipse((x - 7, y - 7, x + 7, y + 7), fill=white)

    serif_lg = _font(92, True)
    serif = _font(48, True)
    sans = _font(24)
    label = _font(22)

    sx, sy = 72, 90
    draw.ellipse((sx, sy, sx + 40, sy + 40), outline=gold, width=2)
    draw.arc((sx + 6, sy + 4, sx + 24, sy + 30), 200, 340, fill=gold, width=3)
    draw.arc((sx + 16, sy + 4, sx + 34, sy + 30), 200, 340, fill=gold, width=3)
    draw.line((sx + 20, sy + 20, sx + 20, sy + 34), fill=gold, width=2)

    draw.text((128, 88), "FractiSI", font=serif_lg, fill=white)
    draw.text((132, 195), "FRONTIER WORLD MODEL", font=label, fill=gold)

    # Brand headline — product name, not the empirical paper title
    brand_lines = [
        "The Fractal Holographic",
        "Goldilocks Frontier",
        "World Model for Digital",
        "(and Human) Agents.",
    ]
    y = 280
    for i, line in enumerate(brand_lines):
        fill = gold if i >= 2 else white
        draw.text((72, y), line, font=serif, fill=fill)
        y += 62

    draw.line((72, y + 16, 620, y + 16), fill=gold, width=2)
    draw.text(
        (72, y + 36),
        "One shared world. Agent deltas. Selective reconstruction.",
        font=sans,
        fill=muted,
    )

    outputs = (root / "media/fractisi-hero.jpg", root / "docs/web/media/fractisi-hero.jpg")
    for path in outputs:
        path.parent.mkdir(parents=True, exist_ok=True)
        img.save(path, "JPEG", quality=92, optimize=True)
    return outputs
