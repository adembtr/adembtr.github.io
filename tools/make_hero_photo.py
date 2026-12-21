#!/usr/bin/env python3
"""Hero photo (Adem 12-21: the tree that replaced the black point-cloud panel).

Usage: python3 tools/make_hero_photo.py <source image> [name, default hero_tree]
Writes public/assets/img/<name>_<w>.webp for the phone / tablet / desktop widths used in index.html's srcset.
Widths above the source are only made by a gentle Lanczos upscale (no invented detail), and at most 2x the source.

12-21: the photo Adem sent is only 647x350, so the site uses <name>=hero_tree_v2, made from a Real-ESRGAN x4plus
upscale (official xinntao weights, run on CPU with plain torch): SITE_1211/kaynak/hero_tree_realesrgan_x4plus_2588x1400.png.
A new name per version also gets past GitHub Pages' 10-minute cache. A bigger original photo would be better still.
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "assets" / "img"
WIDTHS = (640, 1280, 1920, 2560)


def main(src, name="hero_tree"):
    im = Image.open(src).convert("RGB")
    w0, h0 = im.size
    print(f"source {w0}x{h0} (aspect {w0 / h0:.3f})")
    made = []
    for w in WIDTHS:
        if w > 2 * w0:
            print(f"skip {w}: more than twice the source width")
            continue
        h = round(h0 * w / w0)
        out = im.resize((w, h), Image.LANCZOS)
        if w > w0:  # upscaled: a light unsharp mask keeps the leaves from looking soft
            out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
        path = OUT / f"{name}_{w}.webp"
        out.save(path, "WEBP", quality=84, method=6)
        made.append((w, h, path.stat().st_size))
        print(f"wrote {path.name} {w}x{h} {path.stat().st_size // 1024} KB")
    return made


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    main(*sys.argv[1:3])
