#!/usr/bin/env python3
"""G6, redrawn in U3 b: draws the Groovebox app icon and writes it as Android adaptive icon resources, every density.

Original artwork in the signature look (spec 8.12, docs/design/SIGNATURE-UI.md "Lanes and data marks"): the Simple
Play tab's idea, "the music is visible", shrunk to four lanes. The ground is ink (#0b0b0b); the lanes are ground
tiles that run edge to edge, a 2 dp paper rule between two of them; the notes are flat rectangles with no corner
radius in the instruments' hues at 100%: salmon drum hits (Drums), mint offbeat bass (Bass), sky stabs (Synth) and a
mustard pad (Layer 2). A dashed beat line every four steps in paper at 35%, and the playhead a 2 dp paper line
through every lane. Fixed note list, nothing random. The legacy square icon is a plain square (no radius); the round
one is round because a launcher asks for a round icon.

Writes into android/app/src/main/res/:
  mipmap-{m,h,xh,xxh,xxxh}dpi/ic_launcher_foreground.png   108 dp adaptive foreground (art inside the 66 dp safe circle)
  mipmap-{...}/ic_launcher_monochrome.png                  108 dp themed-icon mask (Android 13)
  mipmap-{...}/ic_launcher.png, ic_launcher_round.png      48 dp legacy icons (API 24-25)
  mipmap-anydpi-v26/ic_launcher.xml, ic_launcher_round.xml  the adaptive icon: background colour + foreground
  values/ic_launcher_background.xml                         the background colour
Run: python3 tools/make_icon.py [res_dir]   (needs Pillow)
"""
import os
import sys

# The tokens of spec 8.12 (src/style.css), and only those.
INK = "#0b0b0b"
PAPER = "#F1E9DA"
SALMON, MINT, SKY, MUSTARD = "#FF8F80", "#3FD0AC", "#5AA7F2", "#FFC233"
BG = INK  # the ground: the adaptive background, the legacy icons' ground
LANE = INK  # a lane is a ground tile
RULE = PAPER  # the 2 dp rule between two lanes
BEAT_LINE = (0xF1, 0xE9, 0xDA, round(0.35 * 255))  # paper at 35%, dashed (8.12, Lanes)
PLAYHEAD = PAPER

DENSITIES = {"mdpi": 1.0, "hdpi": 1.5, "xhdpi": 2.0, "xxhdpi": 3.0, "xxxhdpi": 4.0}
ADAPTIVE_DP = 108  # full adaptive layer
SAFE_DP = 66  # the circle every launcher mask keeps
LEGACY_DP = 48
ART_DP = 46  # the square the lanes fill, centred; its half-diagonal (32.5 dp) stays inside the 33 dp safe radius
GAP_DP = 2.0  # the rule between two lanes
PLAYHEAD_DP = 2.0  # the playhead, as wide as a rule
BEAT_DP = 0.5  # the beat line
DASH_DP = 1.5  # the beat line's dash and its gap
STEPS = 16
PLAYHEAD_STEP = 11.5  # between notes, so the line hides none

# One bar per lane: (colour, [(first step, length in steps, height 0..1 from the lane's bottom, rise)]).
LANES = [
    (SALMON, [(0, 1, 1.0, 0), (4, 1, 1.0, 0), (8, 1, 1.0, 0), (12, 1, 1.0, 0)]),  # four on the floor
    (MINT, [(2, 2, 0.5, 0), (6, 2, 0.5, 0), (10, 1.25, 0.5, 0.5), (14, 2, 0.5, 0)]),  # offbeat bass
    (SKY, [(1, 1, 0.8, 0.1), (5, 1, 0.8, 0.1), (9, 1, 0.8, 0.1), (13, 1, 0.8, 0.1)]),  # chord stabs
    (MUSTARD, [(0, 7, 0.35, 0.35), (8, 8, 0.35, 0.35)]),  # long pad
]


def layout(size: float) -> dict:
    """Every shape of the adaptive foreground for a layer `size` px square, as rectangles (x0, y0, x1, y1)."""
    unit = size / ADAPTIVE_DP
    art = ART_DP * unit
    gap = GAP_DP * unit
    x0 = y0 = (size - art) / 2
    lane_h = (art - gap * (len(LANES) - 1)) / len(LANES)
    step_w = art / STEPS
    inset = 0.18 * lane_h
    lanes, rules, notes, beats = [], [], [], []
    dash = DASH_DP * unit
    for i, (colour, hits) in enumerate(LANES):
        ly0 = y0 + i * (lane_h + gap)
        ly1 = ly0 + lane_h
        lanes.append((x0, ly0, x0 + art, ly1))
        if i:
            rules.append((x0, ly0 - gap, x0 + art, ly0))
        for b in range(1, 4):
            bx = x0 + b * 4 * step_w
            y = ly0
            while y < ly1:
                beats.append((bx - unit * BEAT_DP / 2, y, bx + unit * BEAT_DP / 2, min(y + dash, ly1)))
                y += 2 * dash
        inner = lane_h - 2 * inset
        for step, length, height, rise in hits:
            nx0 = x0 + step * step_w + step_w * 0.18
            nx1 = x0 + (step + length) * step_w - step_w * 0.18
            ny1 = ly1 - inset - rise * inner
            ny0 = ny1 - height * inner
            notes.append((colour, (nx0, max(ny0, ly0 + inset), nx1, ny1)))
    px = x0 + PLAYHEAD_STEP * step_w
    half = unit * PLAYHEAD_DP / 2
    playhead = (px - half, y0, px + half, y0 + art)
    return {"unit": unit, "art": (x0, y0, x0 + art, y0 + art), "lanes": lanes, "rules": rules, "beats": beats,
            "notes": notes, "playhead": playhead}


def _draw(size: int, mono: bool = False, with_bg: bool = False, round_mask: bool = False, scale: float = 1.0):
    from PIL import Image, ImageDraw
    ss = 4  # supersample, then downscale for smooth edges
    big = size * ss
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if with_bg:
        if round_mask:
            d.ellipse((0, 0, big - 1, big - 1), fill=BG)
        else:
            d.rectangle((0, 0, big - 1, big - 1), fill=BG)
    layer = big * scale
    off = (big - layer) / 2
    g = layout(layer)

    def sh(r):
        return tuple(v + off for v in r)

    white = "#ffffff"
    if mono:
        for r in g["rules"]:
            d.rectangle(sh(r), fill=white)
        for colour, r in g["notes"]:
            d.rectangle(sh(r), fill=white)
        d.rectangle(sh(g["playhead"]), fill=white)
    else:
        for r in g["lanes"]:
            d.rectangle(sh(r), fill=LANE)
        for r in g["rules"]:
            d.rectangle(sh(r), fill=RULE)
        beats = Image.new("RGBA", (big, big), (0, 0, 0, 0))
        bd = ImageDraw.Draw(beats)
        for r in g["beats"]:
            bd.rectangle(sh(r), fill=BEAT_LINE)
        img.alpha_composite(beats)
        d = ImageDraw.Draw(img)
        for colour, r in g["notes"]:
            d.rectangle(sh(r), fill=colour)
        d.rectangle(sh(g["playhead"]), fill=PLAYHEAD)
    return img.resize((size, size), Image.LANCZOS)


def write(res: str) -> list:
    written = []

    def save(img, rel):
        path = os.path.join(res, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        img.save(path, optimize=True)
        written.append(rel)

    for name, k in DENSITIES.items():
        fg = round(ADAPTIVE_DP * k)
        save(_draw(fg), f"mipmap-{name}/ic_launcher_foreground.png")
        save(_draw(fg, mono=True), f"mipmap-{name}/ic_launcher_monochrome.png")
        legacy = round(LEGACY_DP * k)
        # A legacy icon shows the adaptive layer's middle 72 dp; scale the 108 dp layer to match.
        save(_draw(legacy, with_bg=True, scale=ADAPTIVE_DP / 72), f"mipmap-{name}/ic_launcher.png")
        save(_draw(legacy, with_bg=True, round_mask=True, scale=ADAPTIVE_DP / 72), f"mipmap-{name}/ic_launcher_round.png")
    adaptive = ('<?xml version="1.0" encoding="utf-8"?>\n'
                '<!-- Written by tools/make_icon.py (G6, U3 b). -->\n'
                '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
                '    <background android:drawable="@color/ic_launcher_background"/>\n'
                '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
                '    <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>\n'
                '</adaptive-icon>\n')
    for n in ("ic_launcher", "ic_launcher_round"):
        p = os.path.join(res, "mipmap-anydpi-v26", f"{n}.xml")
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w") as fh:
            fh.write(adaptive)
        written.append(f"mipmap-anydpi-v26/{n}.xml")
    p = os.path.join(res, "values", "ic_launcher_background.xml")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as fh:
        fh.write('<?xml version="1.0" encoding="utf-8"?>\n<!-- Written by tools/make_icon.py (G6, U3 b). -->\n'
                 f'<resources>\n    <color name="ic_launcher_background">{BG.upper()}</color>\n</resources>\n')
    written.append("values/ic_launcher_background.xml")
    return written


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    res = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "..", "android", "app", "src", "main", "res")
    for rel in write(res):
        print("icon:", rel)
