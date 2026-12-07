#!/usr/bin/env python3
"""Groovebox look v4 (row V4, 6 Dec 2026): the signature look in dark mode, the same five views as v3.

Drawn from docs/design/SIGNATURE-UI.md and spec 8.12 as V4 rewrote it, one to one with the built app
(screenshots of the build at 60328a3, tools/shots.py): same controls, same places.

Mockups, not the app: names and values are placeholders.

Needs, outside the repo (MOCK_ROOT, default /home/claude/mock):
  npm i @material-symbols/svg-400 @fontsource/newsreader
and Anton-Regular.ttf (ANTON, default the google-fonts path below), Playwright and Chrome.

Usage: python3 gen_v4.py [out_dir]     (default: this file's directory)
Also writes the type test of V4 (d): the two densest views with every Newsreader label at weight 400, to
<out_dir>/type-test/.
"""
import base64
import math
import os
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE
ROOT = pathlib.Path(os.environ.get("MOCK_ROOT", "/home/claude/mock"))
ICONS = ROOT / "node_modules/@material-symbols/svg-400/sharp"
NR = ROOT / "node_modules/@fontsource/newsreader/files"
ANTON = os.environ.get("ANTON", "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf")

# Spec 8.12's icon table (the names the app ships), drawn in the Sharp cut at weight 400.
ICON = {"Play": "grid_view", "Chords": "piano", "Drums": "adjust", "Bass": "graphic_eq", "Synth": "airwave",
        "Layer 1": "layers", "Layer 2": "stacks", "Mix": "tune", "Harmony": "height",
        "Lead": "show_chart", "Arp": "stairs", "Pad": "cloud", "Drone": "horizontal_rule",
        "Notes": "music_note", "Feel": "gesture", "Sound": "tune", "Mod": "speed", "FX": "bolt",
        "New jam": "add", "Back": "undo", "New idea": "casino", "Morph": "all_inclusive",
        "DROP": "keyboard_double_arrow_down", "Cut": "content_cut", "Filter": "filter_alt", "Sweep": "filter_alt",
        "Stutter": "fast_rewind", "Echo": "repeat", "Wash": "water", "Riser": "trending_up", "Chorus": "blur_on",
        "Phaser": "cyclone", "Wave": "waves", "Slot": "bolt"}
HUE = {"Drums": "salm", "Bass": "mint", "Synth": "sky", "Layer 1": "viol", "Layer 2": "must"}


def ic(thing, size=20):
    name = ICON.get(thing, thing)
    d = re.search(r'<path d="([^"]+)"', (ICONS / f"{name}.svg").read_text()).group(1)
    return f'<svg class="ic" width="{size}" height="{size}" viewBox="0 -960 960 960"><path fill="currentColor" d="{d}"/></svg>'


def b64(p):
    return base64.b64encode(pathlib.Path(p).read_bytes()).decode()


def css(w, h, small_weight):
    """small_weight: the Newsreader weight under 13 px (500 as decided; 400 for the type test)."""
    return f"""
@font-face{{font-family:Anton;src:url(data:font/ttf;base64,{b64(ANTON)})}}
@font-face{{font-family:Newsreader;font-weight:400;src:url(data:font/woff2;base64,{b64(NR / 'newsreader-latin-400-normal.woff2')})}}
@font-face{{font-family:Newsreader;font-weight:500;src:url(data:font/woff2;base64,{b64(NR / 'newsreader-latin-500-normal.woff2')})}}
:root{{--ink:#0b0b0b;--paper:#F1E9DA;--pist:#B6DB3F;--salm:#FF8F80;--viol:#A98BF0;--sky:#5AA7F2;--red:#F2503F;--must:#FFC233;--mint:#3FD0AC;--sw:{small_weight}}}
*{{box-sizing:border-box;margin:0;padding:0;min-width:0;min-height:0}}
html,body{{width:{w}px;height:{h}px;overflow:hidden;background:var(--paper)}}
body{{font:400 14px/1.15 Newsreader,serif;color:var(--paper);display:flex;flex-direction:column;gap:2px}}
.r{{display:grid;gap:2px;background:var(--paper)}}
.col2{{display:flex;flex-direction:column;gap:2px;background:var(--paper)}}
.c{{background:var(--ink);color:var(--paper);display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;overflow:hidden;position:relative}}
.h{{background:var(--c);color:var(--ink)}}
.on{{background:var(--paper);color:var(--ink)}}
.a{{font-family:Anton,sans-serif;text-transform:uppercase;line-height:.92;letter-spacing:.005em}}
.col{{flex-direction:column;align-items:flex-start;justify-content:center;gap:5px}}
.ic{{flex:none;display:block}}
.s{{font-size:12.5px;font-weight:var(--sw)}}
.xs{{font-size:11px;font-weight:var(--sw);letter-spacing:.01em}}
.dim{{opacity:.55}}
.q{{background:repeating-linear-gradient(135deg,var(--c) 0 5px,var(--ink) 5px 11px);padding:7px}}
.q>.in{{background:var(--ink);color:var(--paper);align-self:stretch;flex:1;display:flex;flex-direction:column;justify-content:center;gap:4px;padding:0 9px;overflow:hidden}}
.qf{{background:repeating-linear-gradient(135deg,var(--c) 0 5px,var(--ink) 5px 11px)}}
.tabs .c{{flex-direction:column;gap:3px}}
.tabs .a{{font-size:12px;letter-spacing:.03em}}
.lane{{background:var(--ink);position:relative;overflow:hidden}}
.lane i{{position:absolute;background:var(--c);display:block}}
.lane i.now{{background:var(--paper)}}
.lane.off i{{background:var(--paper);opacity:.55}}
.lane .bar{{position:absolute;top:0;bottom:0;width:0;border-left:1px dashed var(--paper);opacity:.35}}
.lane .ph{{position:absolute;top:0;bottom:0;width:2px;background:var(--paper)}}
.pad i,.pad .ph{{background:var(--ink)}}
.pad .bar{{display:none}}
.hd{{justify-content:flex-start;padding:0 8px;gap:5px;height:20px}}
.hd .a{{font-size:11px;letter-spacing:.05em}}
.send{{justify-content:space-between;padding:0}}
.send .f{{background:var(--c);color:var(--ink);align-self:stretch;display:flex;align-items:center;padding:0 10px}}
"""


def page(w, h, body, small_weight=500):
    return f'<!doctype html><meta charset="utf-8"><style>{css(w, h, small_weight)}</style><body>{body}</body>'


def cols(spec, height, cells, cls=""):
    hs = f"height:{height}px" if isinstance(height, int) else height
    return f'<div class="r {cls}" style="grid-template-columns:{spec};{hs}">{cells}</div>'


def lane(kind, hue, ph=0.6, cls="", style=""):
    out = "".join(f'<span class="bar" style="left:{p}%"></span>' for p in (25, 50, 75))

    def st(left, top, w, h, now=False):
        return f'<i class="{"now" if now else ""}" style="left:{left}%;top:{top}%;width:{w}%;height:{h}%"></i>'

    def sounding(start, w):
        return start <= ph * 100 < start + w

    if kind == "drums":
        for i in range(16):
            x = i * 6.25 + .6
            if i % 4 == 0:
                out += st(x, 68, 2.2, 22, sounding(x, 4))
            if i % 8 == 4:
                out += st(x, 40, 2.2, 22)
            if (i % 2 == 1 or i % 4 == 0) and i not in (5, 9, 13):
                out += st(x, 12, 1.6, 20)
    elif kind == "bass":
        for i in (2, 6, 10, 14):
            out += st(i * 6.25, 40, 9, 22, sounding(i * 6.25, 9))
    elif kind == "synth":
        for i in (0, 3, 6, 11, 14):
            for r in range(4):
                out += st(i * 6.25 + .5, 14 + r * 20, 8, 11, sounding(i * 6.25 + .5, 8))
    elif kind == "lead":
        for i, r in ((0, 4), (1, 3), (3, 4), (7, 3), (10, 1), (11, 3)):
            out += st(i * 6.25 + .5, 6 + r * 19, 5.5, 17, sounding(i * 6.25 + .5, 5.5))
    elif kind == "pad":
        for r in range(3):
            out += st(0, 16 + r * 27, 100, 11)
    elif kind == "phrase":
        for x, r, w in ((1, 4, 9), (12, 3, 4), (17, 2, 4), (36, 1, 15), (58, 3, 4), (64, 4, 4), (76, 5, 9)):
            out += st(x, 4 + r * 15, w, 14, sounding(x, w))
    out += f'<span class="ph" style="left:{ph * 100}%"></span>'
    return f'<div class="lane {cls}" style="--c:var(--{hue});{style}">{out}</div>'


def knob(val, label, hue, size=96, num=26, name=15, frac=None):
    a0, sweep, r = 135, 270, 34
    if frac is None:
        frac = float(val) / 100 if str(val).replace(".", "").isdigit() and float(val) <= 100 else .5

    def pt(a):
        return 50 + r * math.cos(math.radians(a)), 50 + r * math.sin(math.radians(a))

    def arc(a1, a2):
        (x1, y1), (x2, y2) = pt(a1), pt(a2)
        return f"M{x1:.2f} {y1:.2f}A{r} {r} 0 {1 if a2 - a1 > 180 else 0} 1 {x2:.2f} {y2:.2f}"

    av = a0 + sweep * frac
    fs = num if len(str(val)) <= 3 else num * .78
    return f"""<div class="c col" style="align-items:center;gap:0">
<svg width="{size}" height="{size * .875:.0f}" viewBox="0 4 100 88"><path d="{arc(a0, a0 + sweep)}" fill="none" stroke="var(--paper)" stroke-width="2"/>
<path d="{arc(a0, av)}" fill="none" stroke="var(--{hue})" stroke-width="11"/>
<text x="50" y="{50 + fs * .38:.1f}" text-anchor="middle" font-family="Anton" font-size="{fs:.1f}" fill="var(--paper)" style="text-transform:uppercase">{val}</text></svg>
<span class="a" style="font-size:{name}px;letter-spacing:.04em;margin-top:-{size * .05:.0f}px">{label}</span></div>"""


def xy(hue, top, bottom, read, x=62, y=58, style="", handle=44):
    dots = "radial-gradient(var(--paper) 1px,transparent 1.4px) 0 0/30px 22px"
    return f"""<div class="c" style="background:{dots},var(--ink);{style}">
<span class="a" style="position:absolute;left:12px;top:10px;font-size:14px;letter-spacing:.04em">{top}</span>
<span class="a" style="position:absolute;left:12px;bottom:10px;font-size:14px;letter-spacing:.04em">{bottom}</span>
<span class="a" style="position:absolute;right:12px;top:10px;font-size:15px;color:var(--{hue})">{read}</span>
<span style="position:absolute;left:0;right:0;top:{y}%;height:2px;background:var(--{hue})"></span>
<span style="position:absolute;top:0;bottom:0;left:{x}%;width:2px;background:var(--{hue})"></span>
<span style="position:absolute;left:calc({x}% - {handle / 2 - 1}px);top:calc({y}% - {handle / 2 - 1}px);width:{handle}px;height:{handle}px;background:var(--{hue})"></span></div>"""


def send(label, val, hue):
    return f'<div class="c send" style="--c:var(--{hue})"><span class="f a" style="width:{max(val, 28)}%;font-size:14px;letter-spacing:.04em">{label}</span><span class="a" style="font-size:20px;padding:0 10px">{val}</span></div>'


def beats(n):
    return "".join(f'<b style="width:11px;height:11px;display:block;{"background:var(--paper)" if i < n else "outline:1.5px solid var(--paper);outline-offset:-1.5px"}"></b>' for i in range(4))


def section(letter, word, state="", size=30):
    inner = f'<span class="a" style="font-size:{size}px">{letter}</span><span class="s">{word}</span>'
    if state == "play":
        return f'<div class="c col h" style="--c:var(--pist);align-items:center;gap:2px">{inner}</div>'
    if state == "next":
        return f'<div class="c q" style="--c:var(--pist)"><div class="in" style="align-items:center;gap:2px;padding:0">{inner}</div></div>'
    if state == "edit":
        return f'<div class="c col on" style="align-items:center;gap:2px">{inner}</div>'
    return f'<div class="c col" style="align-items:center;gap:2px">{inner}</div>'


def transport(bar, beat, spec="62px 1fr 1fr 1.1fr 62px", height=56, bpm=122):
    return cols(spec, height, f"""
<div class="c h" style="--c:var(--red)"><b style="width:20px;height:20px;background:var(--ink);display:block"></b></div>
<div class="c" style="gap:7px"><span class="a" style="font-size:28px">{bpm}</span><span class="s">bpm</span></div>
<div class="c" style="gap:7px"><span class="a" style="font-size:28px">{bar}</span><span class="s">bar</span></div>
<div class="c" style="gap:5px">{beats(beat)}</div>
<div class="c" style="color:var(--red)"><b style="width:22px;height:22px;border-radius:50%;border:2.5px solid var(--red);display:block"></b></div>""")


def tabbar(active, names=("Play", "Chords", "Drums", "Bass", "Synth", "Layer 1", "Layer 2", "Mix"), height=52, icon=20):
    t = "".join(f'<div class="c {"on" if n == active else ""}">{ic(n, icon)}<span class="a">{n}</span></div>' for n in names)
    return cols(f"repeat({len(names)},1fr)", height, t, "tabs")


def header(mode):
    return cols("1.25fr 1fr 1fr 1.25fr", 50, f"""
<div class="c a" style="font-size:17px">{ic('New jam', 18)}New jam</div>
<div class="c a" style="font-size:17px">Songs</div>
<div class="c a {'on' if mode == 'Simple' else ''}" style="font-size:17px">Simple</div>
<div class="c a {'on' if mode == 'Advanced' else ''}" style="font-size:17px">Advanced</div>""")


def label(name, sub, state="on", name_px=27, pad=12, icon=22):
    hue = HUE[name]
    head = f'<span style="display:flex;gap:7px;align-items:center">{ic(name, icon)}<span class="a" style="font-size:{name_px}px">{name}</span></span>'
    if state == "next":
        return f'<div class="c q" style="--c:var(--{hue})"><div class="in">{head}<span class="s">Next bar</span></div></div>'
    cls = "h" if state == "on" else ""
    return f'<div class="c col {cls}" style="--c:var(--{hue});padding:0 {pad}px">{head}<span class="s">{sub}</span></div>'


TRACKS = [("Drums", "Four floor", "drums", "on"), ("Bass", "Offbeat", "bass", "on"), ("Synth", "Stabs", "synth", "on"),
          ("Layer 1", "Lead", "lead", "next"), ("Layer 2", "Pad", "pad", "off")]


def lanes(label_w, ph, name_px=27):
    return "".join(
        f'<div class="r" style="grid-template-columns:{label_w}px 1fr;flex:1">{label(n, s, st, name_px)}{lane(k, HUE[n], ph, "off" if st != "on" else "")}</div>'
        for n, s, k, st in TRACKS)


def drop(morph="Off", morph_w=108, height=60, morph_first=False, px=40):
    bars = "".join('<b style="width:9px;height:26px;background:var(--ink);display:block"></b>' for _ in range(4))
    d = f'<div class="c h" style="--c:var(--must);justify-content:space-between;padding:0 14px">{ic("DROP", 26)}<span class="a" style="font-size:{px}px;letter-spacing:.16em">Drop</span><span style="display:flex;gap:4px">{bars}</span></div>'
    m = f'<div class="c col {"on" if morph == "On" else ""}" style="padding:0 12px"><span style="display:flex;gap:6px;align-items:center">{ic("Morph", 18)}<span class="a" style="font-size:19px">Morph</span></span><span class="s">{morph}</span></div>'
    return cols(f"{morph_w}px 1fr", height, m + d) if morph_first else cols(f"1fr {morph_w}px", height, d + m)


def vibe(spec="50px 50px 1fr 50px", height=62, px=30, cells_only=False):
    cells = f"""<div class="c">{ic('casino', 24)}</div><div class="c">{ic('chevron_left', 26)}</div>
<div class="c h" style="--c:var(--red);justify-content:space-between;padding:0 14px"><span class="a" style="font-size:{px}px">Deep house</span><span class="xs">All 25 vibes</span></div>
<div class="c">{ic('chevron_right', 26)}</div>"""
    return cells if cells_only else cols(spec, height, cells)


def modes(hue, on_cell=True, sel="Lead", px=17):
    cells = "".join(f'<div class="c a {"h" if n == sel else ""}" style="--c:var(--{hue});font-size:{px}px">{ic(n, 18)}{n}</div>' for n in ("Lead", "Arp", "Pad", "Drone"))
    if on_cell:
        cells += f'<div class="c a h" style="--c:var(--{hue});font-size:{px}px">On</div>'
    return cells


def styles(hue, sel):
    return "".join(f'<div class="c {"h" if n == sel else ""}" style="--c:var(--{hue});font-size:15.5px">{n}</div>' for n in ("Hook", "Phrase", "Roll", "Drift", "Pulse"))


def title(name, sub, right, spec):
    return cols(spec, 48, f'<div class="c" style="justify-content:flex-start;padding:0 12px;gap:8px">{ic(name, 22)}<span class="a" style="font-size:26px">{name}</span><span class="s" style="margin-left:4px">{sub}</span></div>{right}')


def strip(states, harmony=False, height=52):
    names = [("A", "Intro"), ("B", "Playing"), ("C", "Break"), ("D", "Outro")]
    cells = "".join(section(k, {"next": "Next bar", "edit": "Editing"}.get(s, w), s) for (k, w), s in zip(names, states))
    if harmony:
        cells = f'<div class="c col" style="align-items:center;gap:3px">{ic("Harmony", 18)}<span class="a" style="font-size:12px;letter-spacing:.03em">Harmony</span></div>' + cells
    return cols(("76px " if harmony else "") + "repeat(4,1fr)", height, cells)


# ---------- phone 1: Simple Play ----------
def phone_play():
    return (header("Simple") + vibe()
            + f'<div class="col2" style="flex:1">{lanes(148, .6)}</div>'
            + drop() + strip(["", "play", "next", ""], harmony=True, height=64) + transport("17.3", 3) + tabbar("Play"))


# ---------- phone 2: Simple Layer 1 ----------
def phone_layer():
    v = "viol"
    return (header("Simple")
            + title("Layer 1", "B · Groove", f'<div class="c a h" style="--c:var(--{v});font-size:17px">On</div>', "1fr 78px")
            + cols("repeat(4,1fr)", 48, modes(v, on_cell=False))
            + cols("repeat(5,1fr)", 46, styles(v, "Hook"))
            + f'<div style="height:62px;display:flex">{lane("lead", v, .54, style="flex:1")}</div>'
            + f'<div class="r" style="grid-template-columns:1fr 1fr;grid-auto-rows:1fr;flex:1">{knob(36, "Busy", v)}{knob(25, "Evolve", v)}{knob(81, "Bright", v)}{knob(83, "Space", v)}</div>'
            + cols("1fr 1fr", 48, f'<div class="c" style="font-size:15.5px"><span class="dim" style="display:flex;gap:6px;align-items:center">{ic("Back", 17)}Back</span></div><div class="c h" style="--c:var(--{v});font-size:15.5px">{ic("New idea", 17)}New idea</div>')
            + cols("1fr 1fr", 48, f'<div class="c h" style="--c:var(--{v});font-size:15.5px">{ic("Echo", 17)}Echo</div><div class="c" style="font-size:15.5px">{ic("Phaser", 17)}Phaser</div>')
            + xy(v, "Edge", "Tone", "80 · 20", 66, 60, "height:104px")
            + strip(["", "play", "", ""]) + transport("5.3", 2) + tabbar("Layer 1"))


# ---------- phone 3: Advanced Layer 1 ----------
def adv_dials(v, size=96, num=26, name=15):
    k = lambda *a, **kw: knob(*a, size=size, num=num, name=name, **kw)
    return k(60, "Busy", v) + k(82, "Lock", v) + k("Arch", "Shape", v, frac=.4) + k("1.5", "Range", v, frac=.35) + k("High", "Register", v, frac=.75) + k(35, "Tension", v)


def phone_adv():
    v = "viol"
    chips = "".join(f'<div class="c {"on" if n == "Notes" else ""}" style="font-size:15px;gap:4px">{ic(n, 16)}{n}</div>' for n in ("Notes", "Feel", "Sound", "Mod", "FX"))
    right = f'<div class="c" style="font-size:15.5px">{ic("Back", 17)}Back</div><div class="c h" style="--c:var(--{v});font-size:15.5px">{ic("New idea", 17)}New idea</div>'
    return (header("Advanced")
            + title("Layer 1", "B", right, "1fr 84px 116px")
            + cols("repeat(5,1fr)", 48, modes(v))
            + cols("repeat(5,1fr)", 46, styles(v, "Phrase"))
            + f'<div style="height:56px;display:flex">{lane("phrase", v, .59, style="flex:1")}</div>'
            + cols("repeat(5,1fr)", 48, chips)
            + f'<div class="r" style="grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;flex:1.25">{adv_dials(v, 84, 26, 14)}</div>'
            + xy(v, "Resonance", "Cutoff", "2.4 kHz · 20%", 58, 52, "flex:1")
            + cols("1fr 1fr", 48, send("Delay", 50, v) + send("Reverb", 35, v))
            + strip(["", "play", "", "edit"]) + transport("17.3", 3) + tabbar("Layer 1"))


def phone_adv_floor():
    """The same tab at the phone floor, 360 x 640, laid out as the build lays it out there: no title row, Back and
    New idea beside the lane, six page chips with the icon over the word, no XY pad or sends on the Notes page, the
    tab bar in two rows of four."""
    v = "viol"
    chips = "".join(f'<div class="c col {"on" if n == "Notes" else ""}" style="align-items:center;gap:2px">{ic(n, 15)}<span class="xs">{n}</span></div>' for n in ("Notes", "Feel", "Sound", "Mod", "FX", "Filter"))
    secs = "".join(section(k, w, s, 24) for k, w, s in (("A", "Intro", ""), ("B", "Playing", "play"), ("C", "Next bar", "next"), ("D", "Editing", "edit")))
    return (header("Advanced")
            + cols("repeat(5,1fr)", 48, modes(v, px=15))
            + cols("repeat(5,1fr)", 44, "".join(f'<div class="c {"h" if n == "Phrase" else ""}" style="--c:var(--{v});font-size:14px">{n}</div>' for n in ("Hook", "Phrase", "Roll", "Drift", "Pulse")))
            + f'<div class="r" style="grid-template-columns:1fr 72px 100px;height:44px">{lane("phrase", v, .59)}<div class="c s">{ic("Back", 15)}Back</div><div class="c h s" style="--c:var(--{v})">{ic("New idea", 15)}New idea</div></div>'
            + cols("repeat(6,1fr)", 48, chips)
            + f'<div class="r" style="grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;flex:1">{adv_dials(v, 66, 26, 12)}</div>'
            + cols("repeat(4,1fr)", 48, secs)
            + transport("19.4", 3, "62px 1fr 1fr 1.1fr 62px", 52)
            + tabbar("Layer 1", ("Play", "Chords", "Drums", "Bass"), 48, 18) + tabbar("Layer 1", ("Synth", "Layer 1", "Layer 2", "Mix"), 48, 18))


# ---------- tablet 1: the desk, 1280 x 800, Advanced ----------
def pad(name, kind, state, ph):
    hue = HUE[name]
    if state == "on":
        return f'<div class="c h" style="--c:var(--{hue})"></div>'
    if state == "now":
        return lane(kind, hue, ph, "pad", f"background:var(--{hue})")
    if state == "next":
        return f'<div class="c qf" style="--c:var(--{hue})"></div>'
    if state == "nowoff":
        return f'<div class="lane"><span class="ph" style="left:{ph * 100}%"></span></div>'
    return '<div class="c"></div>'


def desk(small_weight=500):
    v = "viol"
    grid = [("Drums", "Four floor", "drums", ["on", "now", "", "on"]), ("Bass", "Offbeat", "bass", ["", "now", "next", "on"]),
            ("Synth", "Stabs", "synth", ["", "now", "on", ""]), ("Layer 1", "Hook lead", "lead", ["", "now", "on", ""]),
            ("Layer 2", "Soft pad", "pad", ["on", "now", "on", "on"])]
    rows = "".join(
        f'<div class="r" style="grid-template-columns:repeat(4,84px) 1fr;flex:1">{"".join(pad(n, k, s, .55) for s in sts)}'
        f'<div class="c col" style="padding:0 14px">'
        f'<span style="display:flex;gap:7px;align-items:center">{ic(n, 20)}<span class="a" style="font-size:22px">{n}</span></span><span class="s">{sub}</span></div></div>'
        for n, sub, k, sts in grid)
    punch = "".join(f'<div class="c col {"on" if n == "Filter" else ""}" style="align-items:center;gap:4px;height:68px">{ic(n, 18)}<span class="a" style="font-size:12px;letter-spacing:.03em">{n}</span></div>' for n in ("Cut", "Filter", "Stutter", "Echo", "Wash", "Riser"))
    secs = "".join(section(k, w, s, 26) for k, w, s in (("A", "Intro", ""), ("B", "Playing", "play"), ("C", "Next bar", "next"), ("D", "Outro", "")))
    left = f"""<div class="r" style="grid-template-columns:80px 1fr;flex:47">
<div class="col2"><div class="c" style="flex:1"></div>{punch}</div>
<div class="col2"><div class="col2" style="flex:1">{rows}</div>
{cols("repeat(4,84px) 1fr", 66, secs + '<div class="c" style="justify-content:flex-start;padding:0 14px"><span class="a" style="font-size:12px;letter-spacing:.05em">Sections</span></div>')}
{drop("On", 104, 66, True, 34)}
{transport("17.3", 3, "58px 76px 86px 1fr 62px", 54)}</div></div>"""

    k = lambda val, name, **kw: knob(val, name, v, size=56, num=24, name=10.5, **kw)
    hd = lambda thing, text: f'<div class="c hd">{ic(thing, 13)}<span class="a">{text}</span></div>'
    chip = lambda n, sel=False: f'<div class="c {"h" if sel else ""}" style="--c:var(--{v});font-size:13px;font-weight:var(--sw)">{n}</div>'
    sound = (hd("Sound", "Sound")
             + cols("repeat(5,1fr)", 48, "".join(chip(n, n == "Bell") for n in ("Bell", "Soft sine", "Saw lead", "Whistle", "More")))
             + cols("repeat(5,1fr)", "flex:1", k("1.5", "Attack s", frac=.3) + k("2.0s", "Decay", frac=.5) + k(70, "Sustain") + k("4.0", "Release s", frac=.6) + k(25, "Drive"))
             + hd("Wave", "Wave")
             + cols("repeat(6,1fr)", 48, "".join(chip(n, n == "FM") for n in ("Saw", "Square", "Tri", "Sine", "FM", "Noise")))
             + cols("repeat(6,1fr)", "flex:1", k(3, "FM ratio", frac=.3) + k(25, "FM depth") + k("1/4", "LFO rate", frac=.5) + k(40, "LFO") + k(40, "Drift") + k(61, "Drift s")))

    def slot(i, fx, on, a, b, c):
        sw = f'<div class="c col {"h" if on else ""}" style="--c:var(--{v});align-items:center;gap:3px">{ic(fx, 18)}<span class="a" style="font-size:13px">{"On" if on else "Off"}</span></div>'
        name = f'<div class="c col" style="align-items:center;gap:3px"><span class="xs">Effect</span><span style="font-size:15.5px">{fx}</span></div>'
        return hd("Slot", f"Slot {i}") + cols("repeat(5,1fr)", "flex:1", sw + name + k(*a) + k(*b) + k(*c))

    fx = slot(1, "Echo", True, (55, "Mix"), ("1/4", "Time"), (45, "Feedback")) + slot(2, "Phaser", False, (80, "Mix"), ("1/2", "Rate"), (70, "Depth"))
    k2 = lambda val, name, **kw: knob(val, name, v, size=62, num=24, name=10.5, **kw)
    notes = hd("Notes", "Notes") + f'<div class="r" style="grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;flex:2">{k2(60, "Busy")}{k2(82, "Lock")}{k2("Arch", "Shape", frac=.4)}{k2("1.5", "Range", frac=.35)}{k2("High", "Register", frac=.75)}{k2(35, "Tension")}</div>'
    feel = hd("Feel", "Feel") + f'<div class="r" style="grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;flex:2">{k2(45, "Note length")}{k2("4 bar", "Phrase", frac=.5)}{k2(30, "Variation")}{k2(15, "Repeats")}{k2(40, "Slide")}{k2(55, "Accent")}</div>'
    rail = tabbar("Layer 1", ("Harmony", "Chords", "Drums", "Bass", "Synth", "Layer 1", "Layer 2", "Mix"), 58, 20)
    right = f"""<div class="col2" style="flex:53">{rail}
{cols("repeat(5,1fr)", 48, modes(v))}
{cols("repeat(5,1fr)", 48, styles(v, "Phrase"))}
<div class="r" style="grid-template-columns:1fr 92px 110px;height:48px">{lane("phrase", v, .59)}<div class="c" style="font-size:14px">{ic("Back", 16)}Back</div><div class="c h" style="--c:var(--{v});font-size:14px">{ic("New idea", 16)}New idea</div></div>
<div class="r" style="grid-template-columns:1fr 1fr;flex:1">
<div class="col2">{sound}{fx}{cols("1fr 1fr", 44, send("Delay", 40, v) + send("Reverb", 79, v))}</div>
<div class="col2">{notes}{feel}{xy(v, "Resonance", "Cutoff", "2.9 kHz · 20%", 58, 66, "flex:2.4", 44)}</div>
</div></div>"""
    head = cols("150px 110px 50px 50px 1fr 50px 170px 170px", 50, f"""
<div class="c a" style="font-size:17px">{ic('New jam', 18)}New jam</div><div class="c a" style="font-size:17px">Songs</div>
{vibe(cells_only=True, px=30)}
<div class="c a" style="font-size:17px">Simple</div><div class="c a on" style="font-size:17px">Advanced</div>""")
    return page(1280, 800, head + f'<div class="r" style="grid-template-columns:47fr 53fr;flex:1;display:flex">{left}{right}</div>', small_weight)


# ---------- tablet 2: the dock, 800 x 1280, Simple ----------
def dock():
    v = "viol"
    head = cols("120px 90px 50px 50px 1fr 50px 110px 110px", 50, f"""
<div class="c a" style="font-size:16px">{ic('New jam', 17)}New jam</div><div class="c a" style="font-size:16px">Songs</div>
{vibe(cells_only=True, px=24)}
<div class="c a on" style="font-size:16px">Simple</div><div class="c a" style="font-size:16px">Advanced</div>""")
    k = lambda val, name: knob(val, name, v, size=110, num=26, name=15)
    punch = "".join(f'<div class="c {"on" if n == "Filter" else ""}" style="gap:7px">{ic(n, 18)}<span class="a" style="font-size:16px">{n}</span></div>' for n in ("Cut", "Filter", "Stutter", "Echo", "Wash", "Riser"))
    body = (head
            + cols("repeat(5,1fr)", 52, modes(v))
            + cols("repeat(5,1fr)", 48, styles(v, "Hook"))
            + f'<div style="height:96px;display:flex">{lane("lead", v, .54, style="flex:1")}</div>'
            + cols("repeat(4,1fr)", 130, k(60, "Busy") + k(25, "Evolve") + k(70, "Bright") + k(45, "Space"))
            + cols("repeat(4,1fr)", 52, f'<div class="c" style="font-size:16px"><span class="dim" style="display:flex;gap:6px;align-items:center">{ic("Back", 17)}Back</span></div><div class="c h" style="--c:var(--{v});font-size:16px">{ic("New idea", 17)}New idea</div><div class="c h" style="--c:var(--{v});font-size:16px">{ic("Echo", 17)}Echo</div><div class="c" style="font-size:16px">{ic("Phaser", 17)}Phaser</div>')
            + xy(v, "Edge", "Tone", "52 · 20", 61, 55, "flex:1", 52)
            + cols("repeat(6,1fr)", 58, punch)
            + f'<div class="col2" style="height:318px">{lanes(296, .76, 26)}</div>'
            + drop("Off", 150, 64, False, 44)
            + strip(["", "play", "next", ""], height=68)
            + transport("17.3", 3, "70px 90px 100px 1fr 70px", 56)
            + tabbar("Layer 1", ("Harmony", "Chords", "Drums", "Bass", "Synth", "Layer 1", "Layer 2", "Mix"), 60, 22))
    return page(800, 1280, body)


SCREENS = [
    ("groovebox-v4-phone-1-simple-play", 390, 844, lambda: page(390, 844, phone_play())),
    ("groovebox-v4-phone-2-simple-layer", 390, 844, lambda: page(390, 844, phone_layer())),
    ("groovebox-v4-phone-3-advanced-layer", 390, 844, lambda: page(390, 844, phone_adv())),
    ("groovebox-v4-tablet-1-landscape-advanced", 1280, 800, desk),
    ("groovebox-v4-tablet-2-portrait-simple", 800, 1280, dock),
    # V4 (d): the densest phone screen at the phone floor and the desk, small Newsreader at 400 and at 500.
    ("type-test/phone-360x640-advanced-layer-newsreader-400", 360, 640, lambda: page(360, 640, phone_adv_floor(), 400)),
    ("type-test/phone-360x640-advanced-layer-newsreader-500", 360, 640, lambda: page(360, 640, phone_adv_floor(), 500)),
    ("type-test/desk-1280x800-newsreader-400", 1280, 800, lambda: desk(400)),
    ("type-test/desk-1280x800-newsreader-500", 1280, 800, lambda: desk(500)),
]

if __name__ == "__main__":
    (OUT / "type-test").mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        for name, w, h, fn in SCREENS:
            pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
            pg.set_content(fn())
            pg.evaluate("document.fonts.ready")
            pg.wait_for_timeout(250)
            over = pg.evaluate("[...document.querySelectorAll('.c')].filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>e.textContent.trim().slice(0,20))")
            doc = pg.evaluate("[document.scrollingElement.scrollWidth, document.scrollingElement.scrollHeight]")
            print(name, "overflow:", over, "document:", doc)
            pg.screenshot(path=str(OUT / f"{name}.jpg"), type="jpeg", quality=90)
            pg.close()
        b.close()
