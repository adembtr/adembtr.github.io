#!/usr/bin/env python3
"""favicon.png (64) and apple-touch-icon.png (180): black rounded square with a white AB monogram
(black-and-white since the 2026-12-21 restyle; the gold gradient text is gone)."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = str(Path(__file__).resolve().parent.parent / "public")
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"


def icon(size, radius_ratio=0.24, out="favicon.png"):
    s = size * 4
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * radius_ratio), fill=(15, 15, 15, 255))
    font = ImageFont.truetype(FONT, int(s * 0.40))
    txt = "AB"
    bbox = d.textbbox((0, 0), txt, font=font)
    w, hh = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x, y = (s - w) / 2 - bbox[0], (s - hh) / 2 - bbox[1]
    d.text((x, y), txt, font=font, fill=(255, 255, 255, 255))
    im = im.resize((size, size), Image.LANCZOS)
    im.save(f"{OUT}/{out}")
    print("wrote", out)


icon(64, out="favicon.png")
icon(180, radius_ratio=0.2, out="apple-touch-icon.png")
