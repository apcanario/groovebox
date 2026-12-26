#!/usr/bin/env python3
"""S1: draws the grv app icon and writes it as Android adaptive icon resources, every density.

The icon is take 2c, "Roll", picked by Pedro on 7 Dec 2026 from the icon canvas
(https://claude.ai/artifact/GKrdfDQTKm1L1womVx7bSg): the Play tab's lanes turned into a piano roll. Notes sit at
their pitch, one colour per layer (coral drums at the bottom, teal bass, blue stabs, purple lead climbing on top,
a yellow pad under everything), and the white playhead runs through them. Left of the playhead is played and lit;
right of it is still to come, at 28%. Background #0a0a0c. Fixed note list, nothing random.

Writes into android/app/src/main/res/:
  mipmap-{m,h,xh,xxh,xxxh}dpi/ic_launcher_foreground.png   108 dp adaptive foreground (art inside the 66 dp safe circle)
  mipmap-{...}/ic_launcher_monochrome.png                  108 dp themed-icon mask (Android 13)
  mipmap-{...}/ic_launcher.png, ic_launcher_round.png      48 dp legacy icons (API 24-25)
  mipmap-anydpi-v26/ic_launcher.xml, ic_launcher_round.xml  the adaptive icon: background colour + foreground
  values/ic_launcher_background.xml                         the background colour
`store_icon(size)` gives the full-bleed square Play Store icon; a run with no argument writes it too, to
fastlane/metadata/android/en-US/images/icon.png.
Run: python3 tools/make_icon.py [res_dir]   (needs Pillow)
"""
import os
import sys

BG = "#0a0a0c"
PLAYHEAD = "#f2f2f4"
CORAL, TEAL, BLUE, PURPLE, YELLOW = "#ff6b6b", "#2a9d8f", "#457b9d", "#9b5de5", "#e9c46a"
AHEAD = 0.28  # opacity of what the playhead has not reached
MONO_AHEAD = 0.4

STORE_ICON = "fastlane/metadata/android/en-US/images/icon.png"
DENSITIES = {"mdpi": 1.0, "hdpi": 1.5, "xhdpi": 2.0, "xxhdpi": 3.0, "xxxhdpi": 4.0}
ADAPTIVE_DP = 108  # full adaptive layer
SAFE_DP = 66  # the circle every launcher mask keeps
LEGACY_DP = 48
VISIBLE_DP = 72  # the middle of the layer a launcher shows
ART_DP = 46  # the square the roll fills, centred; its half-diagonal (32.5 dp) stays inside the 33 dp safe radius
NOTE_H = 5 / 68  # note height, as a share of the art square
PLAYHEAD_X = 40 / 68  # playhead position, share of the art width
PLAYHEAD_W_DP = 2.2
PLAYHEAD_OVER = 0.06  # how far the playhead runs past the art, top and bottom, share of the art

# (colour, x, y, width) as shares of the art square, x and y from its top left. Drawn on a 68-unit grid.
_G = 68.0
_Y0 = 1.5  # centres the 65-unit tall roll in the 68-unit square
NOTES = [(c, x / _G, (y + _Y0) / _G, w / _G) for c, x, y, w in [
    (PURPLE, 4, 6, 8), (PURPLE, 16, 0, 6), (PURPLE, 28, 10, 10), (PURPLE, 42, 4, 8), (PURPLE, 56, 0, 10),  # lead, climbing
    (BLUE, 0, 22, 6), (BLUE, 12, 18, 6), (BLUE, 26, 22, 6), (BLUE, 50, 18, 6), (BLUE, 62, 22, 6),  # chord stabs
    (TEAL, 2, 36, 14), (TEAL, 20, 32, 12), (TEAL, 46, 36, 14),  # bass
    (CORAL, 0, 48, 8), (CORAL, 10, 48, 8), (CORAL, 20, 48, 8), (CORAL, 30, 48, 8),
    (CORAL, 44, 48, 8), (CORAL, 54, 48, 8),  # drums
    (YELLOW, 0, 60, 68),  # pad
]]


def layout(size: float) -> dict:
    """Every shape of the adaptive foreground for a layer `size` px square.

    Notes come back split at the playhead: (colour, rect, lit), rect = (x0, y0, x1, y1)."""
    unit = size / ADAPTIVE_DP
    art = ART_DP * unit
    x0 = y0 = (size - art) / 2
    px = x0 + PLAYHEAD_X * art
    notes = []
    for colour, nx, ny, nw in NOTES:
        a, b = x0 + nx * art, x0 + (nx + nw) * art
        top, bot = y0 + ny * art, y0 + (ny + NOTE_H) * art
        if a < px:
            notes.append((colour, (a, top, min(b, px), bot), True))
        if b > px:
            notes.append((colour, (max(a, px), top, b, bot), False))
    half = PLAYHEAD_W_DP * unit / 2
    over = PLAYHEAD_OVER * art
    playhead = (px - half, y0 - over, px + half, y0 + art + over)
    return {"unit": unit, "art": (x0, y0, x0 + art, y0 + art), "notes": notes, "playhead": playhead}


def _rgba(hex_colour: str, alpha: float) -> tuple:
    h = hex_colour.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), round(alpha * 255))


def _draw(size: int, mono: bool = False, with_bg: bool = False, round_mask: bool = False, scale: float = 1.0,
          full_bleed: bool = False):
    from PIL import Image, ImageDraw
    ss = 4  # supersample, then downscale for smooth edges
    big = size * ss
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    if with_bg:
        d = ImageDraw.Draw(img)
        if full_bleed:
            d.rectangle((0, 0, big, big), fill=BG)
        elif round_mask:
            d.ellipse((0, 0, big - 1, big - 1), fill=BG)
        else:
            d.rounded_rectangle((0, 0, big - 1, big - 1), radius=big * 0.12, fill=BG)
    layer = big * scale
    off = (big - layer) / 2
    g = layout(layer)

    def sh(r):
        return tuple(v + off for v in r)

    # Each shape on its own layer so the dim notes blend over whatever is under them.
    shapes = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(shapes)
    for colour, r, lit in g["notes"]:
        if mono:
            fill = _rgba("#ffffff", 1 if lit else MONO_AHEAD)
        else:
            fill = _rgba(colour, 1 if lit else AHEAD)
        d.rectangle(sh(r), fill=fill)
    d.rectangle(sh(g["playhead"]), fill=_rgba("#ffffff" if mono else PLAYHEAD, 1))
    img = Image.alpha_composite(img, shapes)
    return img.resize((size, size), Image.LANCZOS)


def store_icon(size: int = 512):
    """The Play Store icon: a full-bleed square (Play rounds the corners), the roll at launcher scale, no alpha."""
    return _draw(size, with_bg=True, full_bleed=True, scale=ADAPTIVE_DP / VISIBLE_DP).convert("RGB")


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
        save(_draw(legacy, with_bg=True, scale=ADAPTIVE_DP / VISIBLE_DP), f"mipmap-{name}/ic_launcher.png")
        save(_draw(legacy, with_bg=True, round_mask=True, scale=ADAPTIVE_DP / VISIBLE_DP),
             f"mipmap-{name}/ic_launcher_round.png")
    adaptive = ('<?xml version="1.0" encoding="utf-8"?>\n'
                '<!-- Written by tools/make_icon.py (S1). -->\n'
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
        fh.write('<?xml version="1.0" encoding="utf-8"?>\n<!-- Written by tools/make_icon.py (S1). -->\n'
                 f'<resources>\n    <color name="ic_launcher_background">{BG.upper()}</color>\n</resources>\n')
    written.append("values/ic_launcher_background.xml")
    return written


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    res = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "..", "android", "app", "src", "main", "res")
    for rel in write(res):
        print("icon:", rel)
    if len(sys.argv) == 1:
        store_icon(512).save(os.path.join(here, "..", STORE_ICON), optimize=True)
        print("icon:", STORE_ICON)
