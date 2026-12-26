#!/usr/bin/env python3
"""ICON: makes every file of the app icon from the one drawing, tools/icon.svg.

The drawing (Pedro, 26 Dec 2026): "grv" in plain white letters and one green circle on #1c1d1f. Change the icon in the
SVG and run this; never edit a PNG by hand. The square form is the drawing as it is. The round form, for a launcher that
cuts a shape, is the letters and the circle at 0.8, moved to the middle of the same ground (ROUND).

Writes into android/app/src/main/res/:
  mipmap-{m,h,xh,xxh,xxxh}dpi/ic_launcher_foreground.png   108 dp adaptive foreground: the round form on 88 dp, no ground
  mipmap-{...}/ic_launcher_monochrome.png                  the same in one colour (themed icons, Android 13)
  mipmap-{...}/ic_launcher.png                             48 dp legacy icon (API 24-25): the square form, corners cut
  mipmap-{...}/ic_launcher_round.png                       48 dp legacy icon: the round form in a circle
  mipmap-anydpi-v26/ic_launcher.xml, ic_launcher_round.xml  the adaptive icon: background colour + foreground
  values/ic_launcher_background.xml                         the background colour
`store_icon(size)` gives the full-bleed square Play Store icon, 32 bit; a run with no argument writes it too, to
fastlane/metadata/android/en-US/images/icon.png. The feature graphic has the same letters: after a change
`npm run store` makes everything again (tools/store.py).
Run: python3 tools/make_icon.py [res_dir]   (needs Pillow and numpy)
"""
import os
import re
import sys
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.join(HERE, "icon.svg")
STORE_ICON = "fastlane/metadata/android/en-US/images/icon.png"
DENSITIES = {"mdpi": 1.0, "hdpi": 1.5, "xhdpi": 2.0, "xxhdpi": 3.0, "xxxhdpi": 4.0}
ADAPTIVE_DP = 108  # full adaptive layer
SAFE_DP = 66  # the circle every launcher mask keeps
LEGACY_DP = 48
FOREGROUND_DP = 88  # what the 96 units of the round form take of the adaptive layer; the same in all apps of the family
LEGACY_CORNER = 0.12  # corner radius of the square legacy icon, share of its side
SQUARE = (1.0, 0.0, 0.0)  # scale, then move x and y, in units of the drawing
ROUND = (0.8, 48 - 0.8 * 48, 48 - 0.8 * 57)  # translate(48 48) scale(.8) translate(-48 -57)
SS = 8  # samples per pixel, each way
CURVE_STEPS = 16  # straight pieces per curve


def _subpaths(d: str) -> list:
    """The closed outlines of a path that has only absolute M, L, H, V, Q and Z, as lists of points."""
    tokens = re.findall(r"[A-Za-z]|-?\d*\.?\d+", d)
    need = {"M": 2, "L": 2, "H": 1, "V": 1, "Q": 4}
    out, pts, cmd, i = [], [], "", 0
    while i < len(tokens):
        if tokens[i].isalpha():
            cmd = tokens[i]
            i += 1
            if cmd == "Z":
                out.append(pts)
                pts = []
                continue
        if cmd not in need:
            raise ValueError(f"icon.svg: path command {cmd!r} is not known here")
        v = [float(t) for t in tokens[i:i + need[cmd]]]
        i += need[cmd]
        if cmd in "ML":
            pts.append((v[0], v[1]))
        elif cmd == "H":
            pts.append((v[0], pts[-1][1]))
        elif cmd == "V":
            pts.append((pts[-1][0], v[0]))
        else:
            (x0, y0), (cx, cy, x1, y1) = pts[-1], v
            for n in range(1, CURVE_STEPS + 1):
                t = n / CURVE_STEPS
                pts.append(((1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1,
                            (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1))
    if pts:
        raise ValueError("icon.svg: an outline is not closed")
    return out


def read_source(path: str = SOURCE) -> dict:
    """The drawing: its side in units, the ground colour, the letters (outlines, colour) and the circle (x, y, r, colour)."""
    root = ET.parse(path).getroot()
    kinds = [el.tag.split("}")[1] for el in root]
    if kinds != ["rect", "path", "circle"]:
        raise ValueError(f"icon.svg: a ground, the letters and one circle expected, got {kinds}")
    rect, letters, circle = root
    x, y, w, h = (float(v) for v in root.get("viewBox").split())
    if (x, y) != (0, 0) or w != h:
        raise ValueError("icon.svg: a square viewBox from 0 0 expected")
    return {"side": w, "ground": rect.get("fill"), "letters": (_subpaths(letters.get("d")), letters.get("fill")),
            "circle": (*(float(circle.get(k)) for k in ("cx", "cy", "r")), circle.get("fill"))}


def _rgb(colour: str) -> tuple:
    h = colour.lstrip("#")
    h = "".join(c * 2 for c in h) if len(h) == 3 else h
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def _coverage(samples):
    """Share of each pixel that is covered, 0 to 1, from SS x SS samples."""
    n = samples.shape[0] // SS
    return samples.reshape(n, SS, n, SS).mean(axis=(1, 3))


def _fill(outlines: list, size: int):
    """Coverage of the outlines (points in pixels), by the nonzero rule of SVG: outlines may overlap."""
    import numpy as np
    big = size * SS
    turns = np.zeros((big, big + 1), dtype=np.int16)
    for pts in outlines:
        for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
            if y0 == y1:
                continue
            step, (xa, ya, xb, yb) = (1, (x0, y0, x1, y1)) if y0 < y1 else (-1, (x1, y1, x0, y0))
            first = max(0, int(np.ceil(ya * SS - 0.5)))
            last = min(big, int(np.ceil(yb * SS - 0.5)))
            rows = np.arange(first, last)
            x = xa + ((rows + 0.5) / SS - ya) * (xb - xa) / (yb - ya)
            np.add.at(turns, (rows, np.clip(np.ceil(x * SS - 0.5), 0, big).astype(int)), step)
    return _coverage(np.cumsum(turns, axis=1)[:, :big] != 0)


def _disc(cx: float, cy: float, r: float, size: int):
    import numpy as np
    at = (np.arange(size * SS) + 0.5) / SS
    return _coverage((at[None, :] - cx) ** 2 + (at[:, None] - cy) ** 2 <= r * r)


def _rounded(size: int, radius: float):
    import numpy as np
    at = (np.arange(size * SS) + 0.5) / SS
    over = np.maximum(np.maximum(radius - at, at - (size - radius)), 0)
    return _coverage(over[None, :] ** 2 + over[:, None] ** 2 <= radius * radius)


def _marks(size: int, form: tuple, extent: float) -> tuple:
    """Coverage of the letters and of the circle in a picture `size` px square; the drawing takes `extent` px, centred."""
    art = read_source()
    scale, dx, dy = form
    k = extent / art["side"]
    off = (size - extent) / 2

    def at(x, y):
        return (x * scale + dx) * k + off, (y * scale + dy) * k + off

    outlines, _ = art["letters"]
    cx, cy, r, _ = art["circle"]
    return _fill([[at(*p) for p in o] for o in outlines], size), _disc(*at(cx, cy), r * scale * k, size)


def full(size: int, form: tuple = SQUARE):
    """The drawing on its ground, edge to edge, no alpha."""
    import numpy as np
    from PIL import Image
    art = read_source()
    img = np.empty((size, size, 3))
    img[:] = _rgb(art["ground"])
    for cover, colour in zip(_marks(size, form, size), (art["letters"][1], art["circle"][3])):
        img += cover[..., None] * (np.array(_rgb(colour)) - img)
    return Image.fromarray(np.rint(img).astype(np.uint8), "RGB")


def _cut(img, cover):
    import numpy as np
    from PIL import Image
    out = img.convert("RGBA")
    out.putalpha(Image.fromarray(np.rint(cover * 255).astype(np.uint8), "L"))
    return out


def foreground(size: int, mono: bool = False):
    """The adaptive layer: the letters and the circle of the round form with no ground; `mono`: both white."""
    import numpy as np
    from PIL import Image
    art = read_source()
    letters, circle = _marks(size, ROUND, size * FOREGROUND_DP / ADAPTIVE_DP)
    img = np.empty((size, size, 4), dtype=np.uint8)
    img[..., :3] = _rgb("#fff" if mono else art["letters"][1])
    if not mono:
        img[circle > 0, :3] = _rgb(art["circle"][3])  # the circle touches no letter
    img[..., 3] = np.rint(np.maximum(letters, circle) * 255)
    img[img[..., 3] == 0] = 0
    return Image.fromarray(img, "RGBA")


def legacy(size: int):
    return _cut(full(size), _rounded(size, size * LEGACY_CORNER))


def legacy_round(size: int):
    return _cut(full(size, ROUND), _disc(size / 2, size / 2, size / 2, size))


def store_icon(size: int = 512):
    """The Play Store icon: the square form (Play rounds the corners), 32 bit as Play asks, nothing see-through."""
    return full(size).convert("RGBA")


def pictures() -> dict:
    """Every PNG of the launcher, by its path in the res folder: (how it is drawn, its side in px)."""
    out = {}
    for name, k in DENSITIES.items():
        layer, old = round(ADAPTIVE_DP * k), round(LEGACY_DP * k)
        out[f"mipmap-{name}/ic_launcher_foreground.png"] = (foreground, layer)
        out[f"mipmap-{name}/ic_launcher_monochrome.png"] = (lambda size: foreground(size, mono=True), layer)
        out[f"mipmap-{name}/ic_launcher.png"] = (legacy, old)
        out[f"mipmap-{name}/ic_launcher_round.png"] = (legacy_round, old)
    return out


def write(res: str) -> list:
    written = []

    def place(rel):
        path = os.path.join(res, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        written.append(rel)
        return path

    for rel, (draw, size) in pictures().items():
        draw(size).save(place(rel), optimize=True)
    adaptive = ('<?xml version="1.0" encoding="utf-8"?>\n'
                '<!-- Written by tools/make_icon.py. -->\n'
                '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
                '    <background android:drawable="@color/ic_launcher_background"/>\n'
                '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
                '    <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>\n'
                '</adaptive-icon>\n')
    for n in ("ic_launcher", "ic_launcher_round"):
        with open(place(f"mipmap-anydpi-v26/{n}.xml"), "w") as fh:
            fh.write(adaptive)
    with open(place("values/ic_launcher_background.xml"), "w") as fh:
        fh.write('<?xml version="1.0" encoding="utf-8"?>\n<!-- Written by tools/make_icon.py. -->\n'
                 f'<resources>\n    <color name="ic_launcher_background">{read_source()["ground"].upper()}</color>\n'
                 '</resources>\n')
    return written


if __name__ == "__main__":
    res = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "android", "app", "src", "main", "res")
    for rel in write(res):
        print("icon:", rel)
    if len(sys.argv) == 1:
        store_icon(512).save(os.path.join(HERE, "..", STORE_ICON), optimize=True)
        print("icon:", STORE_ICON)
