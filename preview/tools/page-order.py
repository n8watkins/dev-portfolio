"""The page-order strip: today's page beside two proposed orders, at both sizes.

Rough on purpose: the proposed columns are crops of today's page re-stacked,
so they show order and length, not the new design. The phone's proposed hero is
the mock from the hero A board, since today's phone hero is the thing being fixed.

Usage: python3 preview/tools/page-order.py   (from the worktree root)
"""
from PIL import Image, ImageDraw, ImageFont

S = 0.16
BG = (6, 11, 24)
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
f_title = ImageFont.truetype(BOLD, 30)
f_head = ImageFont.truetype(BOLD, 15)
f_sub = ImageFont.truetype(SANS, 12)
f_lab = ImageFont.truetype(MONO, 11)
f_note = ImageFont.truetype(SANS, 15)

desk = Image.open("preview/shots/desktop-clean.png").convert("RGB")
phone = Image.open("preview/shots/phone-clean.png").convert("RGB")
board = Image.open("preview/concepts/hero-a-first-light.png").convert("RGB")
new_phone_hero = board.crop((1217, 153, 1548, 153 + 529)).resize((390, 620), Image.LANCZOS)

D = {"hero": (0, 788), "intro": (788, 1256), "bento": (1256, 2024), "projects": (2024, 5016), "experience": (5016, 6477), "contact": (6477, 7416)}
P = {"hero": (0, 1153), "intro": (1153, 1799), "bento": (1799, 3319), "projects": (3319, 6125), "experience": (6125, 7718), "contact": (7718, 9185)}
NAMES = {"hero": "Hero", "intro": "About intro", "bento": "Bento", "projects": "Projects", "experience": "Experience", "contact": "Contact, footer"}
ORDERS = [
    ("Today", "About and bento above the work", ["hero", "intro", "bento", "projects", "experience", "contact"]),
    ("Proposed: work first", "my pick", ["hero", "projects", "bento", "experience", "contact"]),
    ("His order, tightened", "if About stays on top", ["hero", "bento", "projects", "experience", "contact"]),
]


def column(src, spans, order, new_hero=None):
    """Returns (image, [(name, start, height)])."""
    parts, marks, y = [], [], 0
    for key in order:
        if key == "hero" and new_hero is not None:
            im = new_hero
        else:
            a, b = spans[key]
            im = src.crop((0, a, src.size[0], b))
        parts.append(im)
        marks.append((key, y, im.size[1]))
        y += im.size[1]
    full = Image.new("RGB", (src.size[0], y), (15, 23, 42))
    yy = 0
    for im in parts:
        full.paste(im, (0, yy))
        yy += im.size[1]
    return full.resize((round(full.size[0] * S), round(y * S)), Image.LANCZOS), marks, y


cols = []
for i, (title, sub, order) in enumerate(ORDERS):
    cols.append(("Desktop 1440", title, sub) + column(desk, D, order))
for i, (title, sub, order) in enumerate(ORDERS):
    cols.append(("Phone 390", title, sub) + column(phone, P, order, None if i == 0 else new_phone_hero))

W, TOP, GUT = 1600, 190, 112
H = TOP + max(c[3].size[1] for c in cols) + 150
sheet = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(sheet)
d.text((40, 30), "The page read: order and length", font=f_title, fill=(241, 245, 249))
d.text((40, 74), "Thumbnails at 16%. The proposed columns are today's sections re-stacked, to show order and length only. Amber marks where the first project starts.", font=f_note, fill=(148, 163, 184))
x = 40
for size, title, sub, im, marks, total in cols:
    d.text((x, 112), size.upper(), font=f_lab, fill=(125, 211, 252))
    small = size.startswith("Phone")
    d.text((x, 130), title.replace("Proposed: w", "W").replace(", tightened", "") if small else title, font=f_head, fill=(241, 245, 249))
    d.text((x, 152), f"{total:,}px" if small else f"{sub} · {total:,}px", font=f_sub, fill=(148, 163, 184))
    sheet.paste(im, (x, TOP))
    d.rectangle((x - 1, TOP - 1, x + im.size[0], TOP + im.size[1]), outline=(51, 65, 85))
    lx = x + im.size[0] + 8
    for key, start, h in marks:
        y = TOP + round(start * S)
        work = key == "projects"
        colr = (251, 191, 36) if work else (100, 116, 139)
        d.line((x, y, lx + 96, y), fill=colr, width=2 if work else 1)
        d.text((lx, y + 4), NAMES[key], font=f_lab, fill=(226, 232, 240) if not work else (251, 191, 36))
        d.text((lx, y + 18), f"at {start:,}px", font=f_lab, fill=colr)
        if work:
            d.text((lx, y + 32), f"{start / (900 if size.startswith('Desk') else 844):.1f} screens", font=f_lab, fill=colr)
    x += im.size[0] + GUT
notes = [
    "Today: a visitor scrolls 2.2 screens on desktop and 3.9 on a phone before the first project. The hero, the whoami card and the About intro each introduce Nathan again.",
    "Work first: the first project starts at the bottom of the first screen on both sizes. The bento becomes the breather between 3,000px of projects and the timeline.",
    "His order, tightened: About stays on top, but the intro paragraph folds into the hero and the bento follows it directly. Work starts 468px sooner on desktop, 1,179px sooner on a phone.",
]
y = H - 120
for n in notes:
    d.text((40, y), n, font=f_note, fill=(203, 213, 225))
    y += 30
sheet.save("preview/concepts/page-order.png")
print(sheet.size, [(c[1], c[5]) for c in cols])
