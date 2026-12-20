#!/usr/bin/env python3
"""grv restyle study: two directions x two screens -> 4 HTML files."""
import math, pathlib

OUT = pathlib.Path(__file__).parent
F = "fonts"
FONTS = f"""
@font-face{{font-family:'DM Mono';font-weight:300;src:url({F}/fontsource-dm-mono-5.3.1/package/files/dm-mono-latin-300-normal.woff2)}}
@font-face{{font-family:'DM Mono';font-weight:400;src:url({F}/fontsource-dm-mono-5.3.1/package/files/dm-mono-latin-400-normal.woff2)}}
@font-face{{font-family:'DM Mono';font-weight:500;src:url({F}/fontsource-dm-mono-5.3.1/package/files/dm-mono-latin-500-normal.woff2)}}
"""

# ---------- pattern data (same content as the live Play tab) ----------
PAT = {
 "drums": [(x, 10, 1.6, 16) for x in (6, 12, 18, 31, 37, 43, 56, 62, 68, 81, 87, 93)]
          + [(25, 42, 2.2, 18), (75, 42, 2.2, 18)]
          + [(x, 72, 2.2, 20) for x in (0, 25, 50, 75)],
 "bass": [(x, 38, 9, 24) for x in (13, 38, 63, 88)],
 "synth": [(x, y, 8, 9) for x in (0, 19, 38, 69, 88) for y in (10, 27, 44, 61, 78)
           if not (x == 38 and y == 78) and not (x == 69 and y == 10)],
 "layer1": [(0, 74, 4, 18), (19, 62, 4, 18), (44, 10, 4, 18), (63, 74, 4, 18), (75, 10, 4, 18), (88, 46, 4, 18)],
 "layer2": [(0, y, 100, 9) for y in (12, 34, 56, 78)],
}
LAYERS = [("drums", "Drums", "Four floor"), ("bass", "Bass", "Offbeat"), ("synth", "Synth", "Stabs"),
          ("layer1", "Layer 1", "Lead"), ("layer2", "Layer 2", "Pad")]
TABS = ["Play", "Chords", "Drums", "Bass", "Synth", "Layer 1", "Layer 2", "Mix"]
KNOBS = [(".003", "attack s", 0.04), ("160", "decay ms", 0.42), ("5", "sustain", 0.08), ("0.20", "release s", 0.3), ("0", "drive", 0.0)]


def notes(key, color, extra=""):
    return "".join(
        f'<i style="left:{x}%;top:{y}%;width:{w}%;height:{h}%;background:{color};{extra}"></i>'
        for x, y, w, h in PAT[key])


def knob_svg(v, cap, pointer, tick, ring=None, size=54, flat=False):
    a0, a1 = -135, 135
    ang = a0 + (a1 - a0) * v
    c = size / 2
    out = [f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}">']
    for i in range(11):
        t = math.radians(a0 + (a1 - a0) * i / 10 - 90)
        r1, r2 = c - 1, c - (5 if i % 5 == 0 else 3.5)
        out.append(f'<line x1="{c + r1 * math.cos(t):.1f}" y1="{c + r1 * math.sin(t):.1f}" '
                   f'x2="{c + r2 * math.cos(t):.1f}" y2="{c + r2 * math.sin(t):.1f}" stroke="{tick}" stroke-width="1"/>')
    r = c - 8
    if flat:
        out.append(f'<circle cx="{c}" cy="{c}" r="{r}" fill="{cap}"/>')
    else:
        out.append(f'<circle cx="{c}" cy="{c + 1.5}" r="{r}" fill="rgba(0,0,0,.28)"/>')
        out.append(f'<circle cx="{c}" cy="{c}" r="{r}" fill="{cap}"/>')
        out.append(f'<circle cx="{c}" cy="{c}" r="{r - 4}" fill="none" stroke="rgba(0,0,0,.10)" stroke-width="1"/>')
    if ring:
        out.append(f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="{ring}" stroke-width="1"/>')
    t = math.radians(ang - 90)
    out.append(f'<line x1="{c + (r - 11) * math.cos(t):.1f}" y1="{c + (r - 11) * math.sin(t):.1f}" '
               f'x2="{c + (r - 2) * math.cos(t):.1f}" y2="{c + (r - 2) * math.sin(t):.1f}" '
               f'stroke="{pointer}" stroke-width="2.4" stroke-linecap="round"/>')
    out.append("</svg>")
    return "".join(out)


BASE = """
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:412px;height:915px;overflow:hidden}
body{display:flex;flex-direction:column;-webkit-font-smoothing:antialiased}
.row{display:flex;align-items:stretch}
.nw,.row *{white-space:nowrap}
.pat{position:relative;overflow:hidden}
.pat i{position:absolute;display:block}
.ph{position:absolute;top:0;bottom:0;width:1.5px}
.grow{flex:1;min-width:0}
"""

# =====================================================================
#  A — functionalist (Braun-like): light body, black windows, colour = function
# =====================================================================
A_COL = {"drums": "#e2542d", "bass": "#4f9a63", "synth": "#5b8fc7", "layer1": "#f0b323", "layer2": "#efece4"}
A_CSS = BASE + """
body{background:#e8e5dd;color:#1a1a18;font-family:'Inter',sans-serif;padding:14px 14px 0;gap:9px;
 letter-spacing:.01em}
.hd{height:38px;align-items:center;gap:8px}
.wm{font-size:22px;font-weight:700;letter-spacing:-.03em;margin-right:auto}
.grille{width:54px;height:20px;margin-right:auto;margin-left:-4px;
 background:radial-gradient(circle,#1a1a18 1.3px,transparent 1.6px) 0 0/6px 6px;opacity:.55}
.tx{font-size:12px;font-weight:500;color:#1a1a18;padding:0 8px;height:30px;display:flex;align-items:center;
 border-radius:15px;background:#f4f2ec;box-shadow:0 1px 0 #fff inset,0 1px 2px rgba(0,0,0,.22)}
.sw{height:30px;border-radius:15px;background:#1b1b1a;display:flex;align-items:center;padding:3px;gap:0;
 font-size:11px;font-weight:500}
.sw span{height:24px;display:flex;align-items:center;padding:0 10px;border-radius:12px;color:#8d8a82}
.sw span.on{background:#f4f2ec;color:#1a1a18;box-shadow:0 1px 2px rgba(0,0,0,.5)}
.cap{border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;
 background:#f4f2ec;box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 -2px 3px rgba(0,0,0,.08) inset,0 2px 3px rgba(0,0,0,.3)}
.cap.dk{background:#262624;color:#f4f2ec;box-shadow:0 1px 0 rgba(255,255,255,.14) inset,0 2px 3px rgba(0,0,0,.4)}
.win{background:#1b1b1a;color:#efece4;border-radius:4px;box-shadow:0 1px 0 rgba(255,255,255,.7),0 1px 2px rgba(0,0,0,.35) inset}
.vibe{height:44px;gap:8px;align-items:center}
.vibe .cap{width:40px;height:40px;font-size:18px}
.vibe .win{height:44px;display:flex;align-items:center;padding:0 14px;gap:8px}
.vibe .win b{font-size:17px;font-weight:500}
.vibe .win small{margin-left:auto;font-size:10px;color:#8d8a82}
.lanes{flex:1;display:flex;flex-direction:column;gap:6px;min-height:0}
.lane{flex:1;gap:10px;min-height:0}
.lkey{width:126px;align-items:center;gap:10px;display:flex}
.lkey .cap{width:38px;height:38px}
.lkey b{display:block;font-size:15px;font-weight:600;letter-spacing:-.01em}
.lkey small{display:block;font-size:10px;color:#6f6c64;margin-top:2px}
.lane .win{flex:1}
.lane .win .pat{position:absolute;inset:6px 8px}
.lane .win{position:relative;
 background:#1b1b1a linear-gradient(90deg,transparent calc(25% - .5px),#2e2e2b 0,#2e2e2b calc(25% + .5px),transparent 0,transparent calc(50% - .5px),#2e2e2b 0,#2e2e2b calc(50% + .5px),transparent 0,transparent calc(75% - .5px),#2e2e2b 0,#2e2e2b calc(75% + .5px),transparent 0)}
.ph{background:#efece4}
.drop{height:60px;gap:10px}
.dropkey{flex:1;border-radius:30px;background:#ee6a1f;display:flex;align-items:center;padding:0 22px;gap:12px;
 box-shadow:0 1px 0 rgba(255,255,255,.45) inset,0 -3px 4px rgba(0,0,0,.12) inset,0 2px 4px rgba(0,0,0,.35)}
.dropkey b{font-size:22px;font-weight:700;letter-spacing:.02em}
.dropkey .leds{margin-left:auto;display:flex;gap:5px}
.dropkey .leds u{width:8px;height:8px;border-radius:50%;background:#1b1b1a;opacity:.35}
.morph{width:118px;align-items:center;gap:10px;display:flex}
.morph .tgl{width:46px;height:26px;border-radius:13px;background:#1b1b1a;padding:3px;flex:none}
.morph .tgl u{display:block;width:20px;height:20px;border-radius:50%;background:#f4f2ec}
.morph b{display:block;font-size:13px;font-weight:600}.morph small{display:block;font-size:10px;color:#6f6c64}
.sec{height:62px;justify-content:space-between;align-items:flex-start}
.sec .k{display:flex;flex-direction:column;align-items:center;gap:4px;width:60px}
.sec .cap{width:46px;height:46px;font-size:19px;font-weight:600}
.sec small{font-size:9px;color:#6f6c64}
.sec .on .cap{background:#4f9a63;color:#fff}
.sec .on small{color:#2f6b40;font-weight:600}
.tr{height:50px;gap:10px;align-items:center}
.tr .cap{width:46px;height:46px}
.tr .stop{background:#d93a2b}.tr .stop u{width:14px;height:14px;background:#fff;border-radius:1px}
.tr .win{height:46px;padding:0 12px;display:flex;flex-direction:column;justify-content:center}
.tr .win b{font-size:19px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1}
.tr .win small{font-size:9px;color:#8d8a82;margin-top:3px}
.beats{display:flex;gap:7px;margin:0 auto}
.beats u{width:9px;height:9px;border-radius:50%;background:#c9c5ba}
.beats u.on{background:#ee6a1f;box-shadow:0 0 0 2px rgba(238,106,31,.25)}
.rec u{width:18px;height:18px;border-radius:50%;border:2.5px solid #d93a2b}
.tabs{height:52px;margin:0 -14px;padding:0 6px;border-top:1px solid #c9c5ba;align-items:center}
.tabs span{flex:1;text-align:center;font-size:10.5px;font-weight:500;color:#6f6c64;position:relative;padding-top:12px}
.tabs span.on{color:#1a1a18;font-weight:700}
.tabs span.on::before{content:'';position:absolute;top:0;left:50%;margin-left:-3.5px;width:7px;height:7px;border-radius:50%;background:#ee6a1f}
/* advanced */
.ttl{height:34px;align-items:center;gap:8px}
.ttl b{font-size:19px;font-weight:700;letter-spacing:-.02em}
.ttl em{font-style:normal;font-size:11px;color:#6f6c64;margin-right:auto}
.keys{gap:5px;height:36px}
.key{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:500;border-radius:4px;
 background:#f4f2ec;box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 2px 2px rgba(0,0,0,.26)}
.key.on{background:#262624;color:#f4f2ec;box-shadow:0 2px 3px rgba(0,0,0,.55) inset;font-weight:600}
.key.on::before{content:'';width:6px;height:6px;border-radius:50%;background:#f0b323}
.key.go{background:#f0b323;font-weight:700;flex:0 0 62px}
.sub{gap:0;height:30px;border-bottom:1px solid #c9c5ba}
.sub span{flex:1;text-align:center;font-size:12px;color:#6f6c64;font-weight:500;line-height:28px}
.sub span.on{color:#1a1a18;font-weight:700;border-bottom:3px solid #1a1a18}
.mini{height:42px;position:relative}
.mini .pat{position:absolute;inset:5px 8px}
.knobs{height:92px;justify-content:space-between}
.kn{display:flex;flex-direction:column;align-items:center;width:70px}
.kn b{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;margin-top:1px}
.kn small{font-size:9.5px;color:#6f6c64;margin-top:1px}
.xy{flex:1;position:relative;min-height:0;
 background:#1b1b1a radial-gradient(circle,#3a3a36 1px,transparent 1.3px) 7px 7px/14px 14px}
.xy small{position:absolute;left:12px;font-size:10px;color:#8d8a82}
.xy .val{position:absolute;right:12px;bottom:10px;font-size:12px;color:#efece4;font-variant-numeric:tabular-nums}
.xy .h,.xy .v{position:absolute;background:#efece4;opacity:.5}
.xy .h{left:0;right:0;top:62%;height:1px}.xy .v{top:0;bottom:0;left:76%;width:1px}
.xy .puck{position:absolute;left:76%;top:62%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;background:#ee6a1f;
 box-shadow:0 1px 0 rgba(255,255,255,.4) inset,0 3px 5px rgba(0,0,0,.6)}
.fx{height:34px;gap:14px;align-items:center}
.sl{flex:1;display:flex;align-items:center;gap:8px;font-size:11px;font-weight:500}
.sl .trk{flex:1;height:6px;border-radius:3px;background:#1b1b1a;position:relative}
.sl .trk u{position:absolute;top:-7px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#f4f2ec;
 box-shadow:0 1px 0 #fff inset,0 2px 3px rgba(0,0,0,.35)}
.sl b{font-variant-numeric:tabular-nums;font-weight:600;width:18px;text-align:right}
"""


def a_header(mode):
    s, a = ("on", "") if mode == "simple" else ("", "on")
    return f"""<div class="row hd"><span class="wm" style="margin-right:6px">grv</span><span class="grille"></span>
<span class="tx">new jam</span><span class="tx">songs</span>
<span class="sw"><span class="{s}">simple</span><span class="{a}">advanced</span></span></div>"""


def a_footer(active):
    sec = "".join(
        f'<div class="k {"on" if l == "B" else ""}"><span class="cap dk">{l}</span><small>{"playing" if l == "B" else "4 bars"}</small></div>'
        for l in "ABCD")
    tabs = "".join(f'<span class="{"on" if t == active else ""}">{t.lower()}</span>' for t in TABS)
    return f"""<div class="row sec"><div class="k"><span class="cap" style="font-size:18px">↕</span><small>harmony</small></div>{sec}</div>
<div class="row tr"><span class="cap stop"><u></u></span>
<span class="win"><b>122</b><small>bpm</small></span><span class="win"><b>38.1</b><small>bar</small></span>
<span class="beats"><u class="on"></u><u></u><u></u><u></u></span><span class="cap rec"><u></u></span></div>
<div class="row tabs">{tabs}</div>"""


def a_play():
    lanes = "".join(f"""<div class="row lane"><div class="lkey"><span class="cap" style="background:{A_COL[k]}"></span>
<div><b>{n.lower()}</b><small>{s.lower()}</small></div></div>
<div class="win"><div class="pat">{notes(k, A_COL[k], "border-radius:1px;")}<span class="ph" style="left:2%"></span></div></div></div>"""
                    for k, n, s in LAYERS)
    return f"""{a_header("simple")}
<div class="row vibe"><span class="cap">⚄</span><span class="cap">‹</span>
<div class="win grow"><b>deep house</b><small>7 / 25</small></div><span class="cap">›</span></div>
<div class="lanes">{lanes}</div>
<div class="row drop"><div class="dropkey"><b>drop</b><span class="leds"><u></u><u></u><u></u><u></u></span></div>
<div class="morph"><span class="tgl"><u></u></span><div><b>morph</b><small>off</small></div></div></div>
{a_footer("Play")}"""


def a_layer():
    c = A_COL["layer1"]
    kn = "".join(f'<div class="kn">{knob_svg(v, "#f4f2ec", "#1a1a18", "#8d8a82")}<b>{val}</b><small>{lab}</small></div>'
                 for val, lab, v in KNOBS)

    def keys(items, on, extra=""):
        return '<div class="row keys">' + "".join(
            f'<span class="key {"on" if i == on else ""}">{i.lower()}</span>' for i in items) + extra + "</div>"
    return f"""{a_header("advanced")}
<div class="row ttl"><span class="cap" style="width:20px;height:20px;background:{c}"></span><b>layer 1</b><em>section B</em>
<span class="tx">← back</span><span class="tx" style="background:{c};font-weight:700">new idea</span></div>
{keys(["Lead", "Arp", "Pad", "Drone"], "Lead", '<span class="key go">on</span>')}
{keys(["Hook", "Phrase", "Roll", "Drift", "Pulse"], "Hook")}
<div class="win mini"><div class="pat">{notes("layer1", c, "height:22%;")}<span class="ph" style="left:96%"></span></div></div>
<div class="row sub"><span>notes</span><span>feel</span><span class="on">sound</span><span>mod</span><span>fx</span></div>
{keys(["Bell", "Soft sine", "Saw lead", "Whistle", "More"], "Bell")}
<div class="row knobs">{kn}</div>
<div class="win xy"><small style="top:10px">resonance</small><small style="bottom:10px">cutoff</small>
<span class="val">4.0 kHz · 20 %</span><span class="h"></span><span class="v"></span><span class="puck"></span></div>
<div class="row fx"><div class="sl">delay<span class="trk"><u style="left:50%"></u></span><b>50</b></div>
<div class="sl">reverb<span class="trk"><u style="left:35%"></u></span><b>35</b></div></div>
{a_footer("Layer 1")}"""


# =====================================================================
#  B — pocket instrument (teenage engineering-like): grey body, one black
#  screen, white keys, mono type, colour only on screen + key dots
# =====================================================================
B_COL = {"drums": "#ff6b6b", "bass": "#2ec4b0", "synth": "#5aa7e6", "layer1": "#b98cff", "layer2": "#f2cf6b"}
B_CSS = BASE + """
body{background:#dcdddd;color:#111;font-family:'DM Mono',monospace;font-weight:400;padding:12px 12px 0;gap:8px;font-size:11px}
.hd{height:34px;gap:6px;align-items:center}
.wm{font-size:20px;font-weight:500;letter-spacing:-.04em;margin-right:auto}
.k{background:#f5f5f3;border:1px solid #a9aaab;border-radius:5px;display:flex;align-items:center;justify-content:center;
 position:relative;box-shadow:0 1.5px 0 #b4b5b6}
.k.dk{background:#1c1c1d;color:#f5f5f3;border-color:#000;box-shadow:0 1.5px 0 #6d6e6f}
.hd .k{height:30px;padding:0 9px;font-size:10.5px}
.led{width:6px;height:6px;border-radius:50%;background:#c4c5c6;flex:none}
.led.on{background:#ff4b12}
.hd .k .led{margin-right:6px}
.scr{background:#080809;border-radius:7px;color:#f5f5f3;border:1px solid #000;box-shadow:0 0 0 1px #c2c3c4,0 0 0 4px #cfd0d0}
.vibe{height:40px;gap:8px}
.vibe .k{width:40px;font-size:15px}
.vibe .scr{display:flex;align-items:center;padding:0 12px;gap:10px;margin:0 3px}
.vibe .scr b{font-size:15px;font-weight:400;letter-spacing:.02em}
.vibe .scr small{margin-left:auto;font-size:10px;color:#77787a}
.deck{flex:1;gap:11px;min-height:0;margin-top:3px}
.lkeys{width:112px;display:flex;flex-direction:column;gap:6px}
.lkeys .k{flex:1;justify-content:flex-start;padding:0 9px;gap:9px}
.lkeys .dot{width:20px;height:20px;border-radius:50%;flex:none;border:1.5px solid #111}
.lkeys b{display:block;font-size:13px;font-weight:500}
.lkeys small{display:block;font-size:9px;color:#6a6b6c;margin-top:1px}
.lkeys .n{position:absolute;right:6px;top:4px;font-size:8.5px;color:#8b8c8d}
.deck .scr{flex:1;display:flex;flex-direction:column;position:relative;margin:0 3px 0 0}
.deck .scr .ln{flex:1;position:relative;border-bottom:1px solid #1f1f21}
.deck .scr .ln:last-child{border:0}
.deck .scr .pat{position:absolute;inset:9px 10px}
.deck .scr .tag{position:absolute;right:8px;top:5px;font-size:8.5px;opacity:.85}
.ph{background:#f5f5f3}
.drop{height:56px;gap:8px}
.dropkey{flex:1;background:#ff4b12;border-color:#a32c05;box-shadow:0 1.5px 0 #a32c05;justify-content:flex-start;padding:0 16px;gap:12px}
.dropkey b{font-size:19px;font-weight:500;letter-spacing:.34em}
.dropkey .bars{margin-left:auto;display:flex;gap:4px}
.dropkey .bars u{width:7px;height:22px;background:#111;opacity:.28}
.morph{width:112px;flex-direction:column;align-items:flex-start!important;justify-content:center!important;padding:0 10px}
.morph b{font-size:12px;font-weight:500}.morph small{font-size:9px;color:#6a6b6c}
.morph .led{position:absolute;right:8px;top:8px}
.sec{height:52px;gap:6px}
.sec .k{flex:1;flex-direction:column;gap:1px}
.sec .k b{font-size:20px;font-weight:300;line-height:1}
.sec .k small{font-size:8.5px;color:#6a6b6c}
.sec .k .led{position:absolute;right:6px;top:6px}
.sec .k.on{border-color:#111;box-shadow:0 1.5px 0 #111}
.sec .k.on .led{background:#19b36b}
.sec .k.on small{color:#111}
.tr{height:46px;gap:6px}
.tr .k{width:52px}
.tr .stop u{width:14px;height:14px;background:#111}
.tr .rec u{width:16px;height:16px;border-radius:50%;background:#ff4b12}
.tr .scr{flex:1;display:flex;align-items:center;padding:0 12px;gap:14px;margin:0 3px}
.tr .scr b{font-size:18px;font-weight:300;letter-spacing:.02em}
.tr .scr small{font-size:9px;color:#77787a;margin-left:5px}
.tr .scr .beats{margin-left:auto;display:flex;gap:4px}
.tr .scr .beats u{width:8px;height:8px;background:#2c2c2e}
.tr .scr .beats u.on{background:#f5f5f3}
.tabs{height:50px;margin:0 -12px;padding:0 6px;border-top:1px solid #a9aaab;align-items:center}
.tabs span{flex:1;text-align:center;font-size:9.5px;color:#6a6b6c;line-height:1.5}
.tabs span i{display:block;font-style:normal;font-size:8.5px;color:#9a9b9c}
.tabs span.on{color:#111;font-weight:500}
.tabs span.on i{color:#ff4b12}
.tabs span.on::after{content:'';display:block;height:2px;background:#ff4b12;margin:2px 12px 0}
/* advanced */
.ttl{height:32px;align-items:center;gap:6px}
.ttl b{font-size:17px;font-weight:500;letter-spacing:-.02em}
.ttl em{font-style:normal;font-size:10px;color:#6a6b6c;margin-right:auto}
.ttl .k{height:30px;padding:0 10px;font-size:10.5px}
.keys{gap:5px;height:34px}
.keys .k{flex:1;font-size:10.5px;gap:5px}
.keys .k.on{background:#111;color:#f5f5f3;border-color:#000;box-shadow:0 1.5px 0 #6d6e6f}
.keys .k.on::before{content:'';width:5px;height:5px;border-radius:50%;background:#b98cff}
.sub{height:28px;gap:14px;align-items:center;font-size:11px;color:#6a6b6c;padding:0 2px}
.sub span.on{color:#111;font-weight:500;border-bottom:2px solid #ff4b12;line-height:22px}
.mini{height:40px;position:relative;margin:0 3px}
.mini .pat{position:absolute;inset:6px 10px}
.knobs{height:88px;justify-content:space-between;padding:0 2px}
.kn{display:flex;flex-direction:column;align-items:center;width:68px}
.kn b{font-size:13px;font-weight:500;margin-top:0}
.kn small{font-size:9px;color:#6a6b6c}
.xy{flex:1;position:relative;min-height:0;margin:0 3px}
.xy small{position:absolute;left:12px;font-size:9.5px;color:#77787a}
.xy .val{position:absolute;right:12px;bottom:10px;font-size:11px;color:#ffb38f}
.xy svg{position:absolute;inset:0;width:100%;height:100%}
.xy .h,.xy .v{position:absolute;background:#ff4b12}
.xy .h{left:0;right:0;top:62%;height:1px}.xy .v{top:0;bottom:0;left:76%;width:1px}
.xy .puck{position:absolute;left:76%;top:62%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;
 border:2px solid #ff4b12;background:#080809}
.xy .puck::after{content:'';position:absolute;inset:8px;border-radius:50%;background:#ff4b12}
.fx{height:32px;gap:8px}
.fxk{flex:1;justify-content:flex-start!important;padding:0 10px;gap:8px;font-size:10.5px;overflow:hidden}
.fxk u{position:absolute;left:0;top:0;bottom:0;background:#111;opacity:.1}
.fxk b{margin-left:auto;font-weight:500}
"""


def b_header(mode):
    s, a = ("on", "") if mode == "simple" else ("", "on")
    return f"""<div class="row hd"><span class="wm">grv</span>
<span class="k">+ new</span><span class="k">songs</span>
<span class="k"><span class="led {s}"></span>simple</span><span class="k"><span class="led {a}"></span>advanced</span></div>"""


def b_footer(active):
    sec = "".join(
        f'<div class="k {"on" if l == "B" else ""}"><span class="led"></span><b>{l}</b><small>{"playing" if l == "B" else "4 bars"}</small></div>'
        for l in "ABCD")
    tabs = "".join(f'<span class="{"on" if t == active else ""}"><i>{i + 1}</i>{t.lower()}</span>' for i, t in enumerate(TABS))
    return f"""<div class="row sec"><div class="k dk" style="flex:0 0 72px"><b style="font-size:15px">↕</b><small style="color:#b9babb">harmony</small></div>{sec}</div>
<div class="row tr"><span class="k stop"><u></u></span>
<div class="scr"><span><b>122</b><small>bpm</small></span><span><b>38.1</b><small>bar</small></span>
<span class="beats"><u class="on"></u><u></u><u></u><u></u></span></div>
<span class="k rec"><u></u></span></div>
<div class="row tabs">{tabs}</div>"""


def b_play():
    keys = "".join(f"""<div class="k"><span class="n">{i + 1}</span><span class="dot" style="background:{B_COL[k]}"></span>
<div><b>{n.lower()}</b><small>{s.lower()}</small></div></div>""" for i, (k, n, s) in enumerate(LAYERS))
    lanes = "".join(f"""<div class="ln"><div class="pat">{notes(k, B_COL[k])}</div></div>""" for k, n, s in LAYERS)
    return f"""{b_header("simple")}
<div class="row vibe"><span class="k">⚄</span><span class="k">‹</span>
<div class="scr grow"><b>deep house</b><small>07/25</small></div><span class="k">›</span></div>
<div class="row deck"><div class="lkeys">{keys}</div>
<div class="scr">{lanes}<span class="ph" style="left:calc(10px + 2%)"></span></div></div>
<div class="row drop"><div class="k dropkey"><b>DROP</b><span class="bars"><u></u><u></u><u></u><u></u></span></div>
<div class="k morph"><span class="led"></span><b>∞ morph</b><small>off</small></div></div>
{b_footer("Play")}"""


def b_layer():
    c = B_COL["layer1"]
    caps = ["#b98cff", "#5aa7e6", "#2ec4b0", "#f2cf6b", "#ff6b6b"]
    kn = "".join(f'<div class="kn">{knob_svg(v, cap, "#111", "#8b8c8d", ring="#111", flat=True)}<b>{val}</b><small>{lab}</small></div>'
                 for (val, lab, v), cap in zip(KNOBS, caps))

    def keys(items, on, extra=""):
        return '<div class="row keys">' + "".join(
            f'<span class="k {"on" if i == on else ""}">{i.lower()}</span>' for i in items) + extra + "</div>"
    curve = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 70 L58 70 Q72 70 76 38 Q79 78 87 100" fill="none" stroke="#b98cff" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>'
    return f"""{b_header("advanced")}
<div class="row ttl"><span class="led" style="width:14px;height:14px;background:{c};border:1.5px solid #111"></span><b>layer 1</b><em>section b</em>
<span class="k">← back</span><span class="k dk">⚄ new idea</span></div>
{keys(["Lead", "Arp", "Pad", "Drone"], "Lead", '<span class="k" style="flex:0 0 58px"><span class="led on" style="background:#19b36b"></span>on</span>')}
{keys(["Hook", "Phrase", "Roll", "Drift", "Pulse"], "Hook")}
<div class="scr mini"><div class="pat">{notes("layer1", c, "height:22%;")}<span class="ph" style="left:96%"></span></div></div>
<div class="row sub"><span>notes</span><span>feel</span><span class="on">sound</span><span>mod</span><span>fx</span></div>
{keys(["Bell", "Soft sine", "Saw lead", "Whistle", "More"], "Bell")}
<div class="row knobs">{kn}</div>
<div class="scr xy">{curve}<small style="top:10px">resonance</small><small style="bottom:10px">cutoff</small>
<span class="val">4.0 kHz · 20%</span><span class="h"></span><span class="v"></span><span class="puck"></span></div>
<div class="row fx"><div class="k fxk"><u style="width:50%"></u>delay<b>50</b></div>
<div class="k fxk"><u style="width:35%"></u>reverb<b>35</b></div></div>
{b_footer("Layer 1")}"""


PAGES = {"a-play": (A_CSS, a_play), "a-layer": (A_CSS, a_layer), "b-play": (B_CSS, b_play), "b-layer": (B_CSS, b_layer)}
if __name__ == "__main__":
  for name, (css, fn) in PAGES.items():
      (OUT / f"{name}.html").write_text(
                  f'<!doctype html><meta charset="utf-8"><style>{FONTS}{css}</style><body>{fn()}</body>')
  print("ok")
