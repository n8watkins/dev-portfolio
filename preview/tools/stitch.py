"""Stitch viewport slices into one tall page image, and make strips.

Usage:
  python3 stitch.py page <prefix> <pageHeight> <out.png>   slices -> full page
  python3 stitch.py strip <out.png> <a.png> <b.png> ...      frames side by side
  python3 stitch.py fit <out.png> <width> <a.png> ...        the same, scaled to a width
"""
import glob
import sys
from PIL import Image


def page(prefix, height, out):
    files = sorted(f for f in glob.glob(prefix + "-[0-9][0-9].png"))
    first = Image.open(files[0])
    w, vh = first.size
    full = Image.new("RGB", (w, height), (15, 23, 42))
    for i, f in enumerate(files):
        im = Image.open(f).convert("RGB")
        y = i * vh
        if y + vh > height:
            # The last slice is scrolled to the page's end, so it overlaps.
            y = height - vh
        full.paste(im, (0, y))
    full.save(out)


def strip(out, files):
    ims = [Image.open(f).convert("RGB") for f in files]
    gap = 8
    h = max(i.size[1] for i in ims)
    w = sum(i.size[0] for i in ims) + gap * (len(ims) - 1)
    sheet = Image.new("RGB", (w, h), (2, 6, 23))
    x = 0
    for im in ims:
        sheet.paste(im, (x, 0))
        x += im.size[0] + gap
    sheet.save(out)


if __name__ == "__main__":
    if sys.argv[1] == "page":
        page(sys.argv[2], int(sys.argv[3]), sys.argv[4])
    elif sys.argv[1] == "strip":
        strip(sys.argv[2], sys.argv[3:])


def fit(out, width, files):
    """Frames side by side, the whole strip scaled to `width` px."""
    strip(out, files)
    im = Image.open(out)
    im.resize((width, round(im.size[1] * width / im.size[0])), Image.LANCZOS).save(out)


if __name__ == "__main__" and sys.argv[1] == "fit":
    fit(sys.argv[2], int(sys.argv[3]), sys.argv[4:])
