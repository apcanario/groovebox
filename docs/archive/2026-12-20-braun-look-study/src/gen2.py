#!/usr/bin/env python3
"""grv restyle study, pass 2: Braun direction, softened. One shape rule:
rounded rectangle (8px) for every key and window; circles only for things
that rotate or light up (knobs, LEDs, the XY puck)."""
import math, pathlib
from gen import PAT, LAYERS, TABS, KNOBS, BASE, notes

OUT = pathlib.Path(__file__).parent
COL = {"drums": "#dd6a4c", "bass": "#6aa377", "synth": "#6f98c4", "layer1": "#e2b04a", "layer2": "#e9e5da"}


def ic(name, size=18, color="currentColor", sw=1.6):
    P = {
        "plus": '<path d="M12 5v14M5 12h14"/>',
        "songs": '<path d="M4 7h11M4 12h11M4 17h7"/><circle cx="17.5" cy="16.5" r="2.2"/><path d="M19.7 16.5V8l-3 1"/>',
        "dice": '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r=".9" fill="C"/><circle cx="15" cy="15" r=".9" fill="C"/><circle cx="12" cy="12" r=".9" fill="C"/><circle cx="15" cy="9" r=".9" fill="C"/><circle cx="9" cy="15" r=".9" fill="C"/>',
        "left": '<path d="M14.5 6l-6 6 6 6"/>', "right": '<path d="M9.5 6l6 6-6 6"/>',
        "drums": '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/>',
        "bass": '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3"/>',
        "synth": '<path d="M3 9c3-3.5 6 3.5 9 0s6-3.5 9 0M3 15c3-3.5 6 3.5 9 0s6-3.5 9 0"/>',
        "layer1": '<path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 13.5L12 18l8.5-4.5"/>',
        "layer2": '<path d="M12 3l8.5 4L12 11 3.5 7z"/><path d="M3.5 11.5L12 15.5l8.5-4M3.5 16L12 20l8.5-4"/>',
        "drop": '<path d="M6 6l6 6 6-6M6 12.5l6 6 6-6"/>',
        "morph": '<path d="M12 12c-2-3-3.5-4-5.5-4a4 4 0 000 8c2 0 3.5-1 5.5-4zm0 0c2 3 3.5 4 5.5 4a4 4 0 000-8c-2 0-3.5 1-5.5 4z"/>',
        "harmony": '<path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/>',
        "play": '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
        "chords": '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M9.3 5v14M14.7 5v14M7.5 5v8M12 5v8M16.5 5v8" />',
        "mix": '<path d="M5 7h7M16 7h3M5 12h2M11 12h8M5 17h9M18 17h1"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="17" r="2"/>',
        "notes": '<circle cx="8.5" cy="16.5" r="2.5"/><path d="M11 16.5V5l6 2"/>',
        "feel": '<path d="M4 15c2-8 5-8 6-2s4 6 5 0 3-5 5-2"/>',
        "sound": '<path d="M5 7h7M16 7h3M5 12h2M11 12h8M5 17h9M18 17h1"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="17" r="2"/>',
        "mod": '<path d="M5.5 17a8 8 0 1113 0"/><path d="M12 13l3.5-4.5"/>',
        "fx": '<path d="M13 3.5L6 13.5h5l-1 7 7-10h-5z"/>',
        "back": '<path d="M9 7L4.5 11.5 9 16"/><path d="M4.5 11.5H15a4.5 4.5 0 010 9h-3"/>',
        "lead": '<path d="M4 17l5-6 4 3 7-8"/>',
        "arp": '<path d="M4 18h4v-4h4v-4h4V6h4"/>',
        "pad": '<path d="M7 18h10a4 4 0 00.6-7.95A5.5 5.5 0 007 9.2 4.4 4.4 0 007 18z"/>',
        "drone": '<path d="M4 12h16"/><path d="M4 8h16M4 16h16" opacity=".4"/>',
        "more": '<circle cx="6" cy="12" r="1.2" fill="C"/><circle cx="12" cy="12" r="1.2" fill="C"/><circle cx="18" cy="12" r="1.2" fill="C"/>',
    }[name].replace('fill="C"', f'fill="{color}" stroke="none"')
    return (f'<svg class="ic" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{P}</svg>')


def knob(v, size=58):
    a0, a1 = -135, 135
    c = size / 2
    o = [f'<svg width="{size}" height="{size}" viewBox="0 0 {size} {size}">']
    for i in range(11):
        t = math.radians(a0 + (a1 - a0) * i / 10 - 90)
        r1, r2 = c - 1, c - (5.5 if i % 5 == 0 else 3.5)
        o.append(f'<line x1="{c + r1 * math.cos(t):.1f}" y1="{c + r1 * math.sin(t):.1f}" x2="{c + r2 * math.cos(t):.1f}" '
                 f'y2="{c + r2 * math.sin(t):.1f}" stroke="#8f8c84" stroke-width="1"/>')
    o.append("</svg>")
    ang = a0 + (a1 - a0) * v
    return (f'<div class="knob" style="width:{size}px;height:{size}px">{"".join(o)}'
            f'<span class="kcap"><span class="kptr" style="transform:rotate({ang}deg)"></span></span></div>')


CSS = BASE + """
:root{--ink:#2b2a27;--mut:#6e6b64;--edge:#b0ada5;--win:#3c3b37;--wtx:#e6e3da;--wmut:#9c998f;--or:#de6a30;--gn:#5f9a6b;--rd:#c9503f}
body{color:var(--ink);font-family:'Inter',sans-serif;padding:14px 14px 0;gap:9px;letter-spacing:.01em;
 background:
  repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 1px,rgba(0,0,0,.012) 1px 2px,transparent 2px 3px),
  linear-gradient(104deg,transparent 22%,rgba(255,255,255,.26) 40%,rgba(255,255,255,.08) 52%,transparent 70%),
  linear-gradient(180deg,#dddbd5 0%,#d2d0c9 50%,#c9c6bf 100%)}
.ic{flex:none}
.k{border-radius:8px;display:flex;align-items:center;justify-content:center;gap:6px;position:relative;
 background:linear-gradient(180deg,#efede8 0%,#e3e1db 55%,#dad7d0 100%);border:1px solid var(--edge);
 box-shadow:0 1px 0 rgba(255,255,255,.85) inset,0 -1px 0 rgba(0,0,0,.04) inset,0 1px 2px rgba(0,0,0,.16);
 font-weight:500;font-size:12px}
.k.sel{background:linear-gradient(180deg,#c3c0b8 0%,#cdcac3 100%);border-color:#98958d;font-weight:650;
 box-shadow:0 1px 2.5px rgba(0,0,0,.28) inset,0 1px 0 rgba(255,255,255,.6)}
.led{width:6px;height:6px;border-radius:50%;background:#aeaba3;box-shadow:0 .5px 0 rgba(255,255,255,.7),0 .5px 1px rgba(0,0,0,.3) inset;flex:none}
.win{background:var(--win);color:var(--wtx);border-radius:8px;border:1px solid #2f2e2b;
 box-shadow:0 2px 4px rgba(0,0,0,.35) inset,0 1px 0 rgba(255,255,255,.6)}
.hd{height:36px;align-items:center;gap:7px}
.wm{font-size:22px;font-weight:700;letter-spacing:-.03em;margin-right:auto}
.hd .k{height:34px;padding:0 10px}
.sw{height:34px;border-radius:8px;display:flex;padding:3px;gap:2px;background:#bfbcb4;border:1px solid #a5a29a;
 box-shadow:0 1px 3px rgba(0,0,0,.22) inset,0 1px 0 rgba(255,255,255,.6)}
.sw span{display:flex;align-items:center;padding:0 10px;font-size:11.5px;font-weight:500;color:var(--mut);border-radius:6px}
.sw span.on{color:var(--ink);font-weight:650;background:linear-gradient(180deg,#f1efea,#dedbd4);
 box-shadow:0 1px 0 #fff inset,0 1px 2px rgba(0,0,0,.3)}
.vibe{height:44px;gap:7px}
.vibe .k{width:44px}
.vibe .win{display:flex;align-items:center;padding:0 14px}
.vibe .win b{font-size:17px;font-weight:500}
.vibe .win small{margin-left:auto;font-size:10px;color:var(--wmut)}
.lanes{flex:1;display:flex;flex-direction:column;gap:6px;min-height:0}
.lane{flex:1;gap:7px;min-height:0}
.lkey{width:124px;justify-content:flex-start;padding:0 10px 0 14px;gap:10px}
.lkey::before{content:'';position:absolute;left:5px;top:8px;bottom:8px;width:3px;border-radius:2px;background:var(--c)}
.lkey b{display:block;font-size:14.5px;font-weight:650;letter-spacing:-.01em}
.lkey small{display:block;font-size:10px;color:var(--mut);margin-top:2px;font-weight:400}
.lane .win{flex:1;position:relative;
 background:var(--win) linear-gradient(90deg,transparent calc(25% - .5px),#4a4944 0,#4a4944 calc(25% + .5px),transparent 0,transparent calc(50% - .5px),#4a4944 0,#4a4944 calc(50% + .5px),transparent 0,transparent calc(75% - .5px),#4a4944 0,#4a4944 calc(75% + .5px),transparent 0)}
.lane .win .pat{position:absolute;inset:7px 9px}
.pat i{border-radius:1.5px}
.ph{background:var(--wtx);opacity:.85}
.drop{height:58px;gap:7px}
.dropkey{flex:1;justify-content:flex-start;padding:0 18px;gap:10px;color:#2a1508;
 background:linear-gradient(180deg,#ea8048 0%,#de6a30 55%,#d25f28 100%);border-color:#b2501f;
 box-shadow:0 1px 0 rgba(255,255,255,.4) inset,0 1px 2px rgba(0,0,0,.22)}
.dropkey b{font-size:21px;font-weight:700;letter-spacing:.02em}
.dropkey .leds{margin-left:auto;display:flex;gap:6px}
.dropkey .led{width:8px;height:8px;background:#9c4318;box-shadow:0 .5px 0 rgba(255,255,255,.35),0 1px 1px rgba(0,0,0,.35) inset}
.morph{width:124px;justify-content:flex-start;padding:0 12px;gap:9px}
.morph b{display:block;font-size:13px;font-weight:650}.morph small{display:block;font-size:10px;color:var(--mut);font-weight:400}
.morph .led{position:absolute;right:9px;top:9px}
.sec{height:54px;gap:7px}
.sec .k{flex:1;flex-direction:column;gap:2px}
.sec .k b{font-size:19px;font-weight:600;line-height:1}
.sec .k small{font-size:9px;color:var(--mut);font-weight:400}
.sec .k .led{position:absolute;right:7px;top:7px}
.sec .k.on{color:#fff;background:linear-gradient(180deg,#78ad83 0%,#5f9a6b 60%,#568f62 100%);border-color:#487a53;
 box-shadow:0 1px 0 rgba(255,255,255,.35) inset,0 1px 2px rgba(0,0,0,.22)}
.sec .k.on small{color:#eaf4ec}.sec .k.on .led{background:#f3fff5;box-shadow:0 0 0 2px rgba(255,255,255,.25)}
.tr{height:48px;gap:7px}
.tr .k{width:54px}
.stop{background:linear-gradient(180deg,#d9705f,#c9503f 60%,#bd4838)!important;border-color:#9d3c2f!important}
.stop u{width:14px;height:14px;background:#fff;border-radius:2px}
.rec u{width:17px;height:17px;border-radius:50%;border:2.5px solid var(--rd)}
.tr .win{flex:1;display:flex;align-items:center;padding:0 14px;gap:16px}
.tr .win b{font-size:19px;font-weight:500;font-variant-numeric:tabular-nums}
.tr .win small{font-size:9.5px;color:var(--wmut);margin-left:5px}
.beats{margin-left:auto;display:flex;gap:6px}
.beats u{width:8px;height:8px;border-radius:50%;background:#55544e}
.beats u.on{background:var(--or);box-shadow:0 0 5px rgba(222,106,48,.7)}
.tabs{height:56px;margin:0 -14px;padding:0 6px;border-top:1px solid #b9b6ae;box-shadow:0 1px 0 rgba(255,255,255,.6) inset;align-items:center}
.tabs span{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:9.5px;font-weight:500;color:var(--mut);position:relative}
.tabs span.on{color:var(--ink);font-weight:700}
.tabs span.on::before{content:'';position:absolute;top:-7px;width:16px;height:3px;border-radius:2px;background:var(--or)}
/* advanced */
.ttl{height:34px;align-items:center;gap:7px}
.ttl b{font-size:19px;font-weight:700;letter-spacing:-.02em}
.ttl em{font-style:normal;font-size:11px;color:var(--mut);margin-right:auto}
.ttl .k{height:34px;padding:0 11px}
.yl{background:linear-gradient(180deg,#ecc56c,#e2b04a 60%,#d8a640)!important;border-color:#b58a2f!important;font-weight:650!important}
.keys{gap:5px;height:36px}
.keys .k{flex:1}
.keys .k.sel .led{background:var(--c,#e2b04a);box-shadow:0 0 4px var(--c,#e2b04a)}
.sub{height:32px;border-bottom:1px solid #b9b6ae;box-shadow:0 1px 0 rgba(255,255,255,.6)}
.sub span{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;font-size:12px;color:var(--mut);font-weight:500;position:relative}
.sub span.on{color:var(--ink);font-weight:700}
.sub span.on::after{content:'';position:absolute;bottom:-1px;left:14px;right:14px;height:3px;border-radius:2px 2px 0 0;background:var(--or)}
.mini{height:42px;position:relative}
.mini .pat{position:absolute;inset:6px 9px}
.knobs{height:96px;justify-content:space-between}
.kn{display:flex;flex-direction:column;align-items:center;width:70px}
.kn b{font-size:14px;font-weight:650;font-variant-numeric:tabular-nums}
.kn small{font-size:9.5px;color:var(--mut);margin-top:1px}
.knob{position:relative}.knob svg{position:absolute;inset:0}
.kcap{position:absolute;inset:8px;border-radius:50%;
 background:conic-gradient(from 20deg,#f2f0eb,#c9c6bf 12%,#eceae5 25%,#bfbcb5 38%,#eeece7 50%,#c9c6bf 62%,#f2f0eb 75%,#c2bfb8 88%,#f2f0eb);
 border:1px solid #a29f97;box-shadow:0 2px 3px rgba(0,0,0,.25),0 1px 0 rgba(255,255,255,.8) inset}
.kcap::after{content:'';position:absolute;inset:5px;border-radius:50%;background:linear-gradient(180deg,#e9e7e2,#d7d4cd);
 box-shadow:0 1px 1.5px rgba(0,0,0,.2) inset}
.kptr{position:absolute;inset:0;z-index:2}
.kptr::after{content:'';position:absolute;left:50%;top:7px;width:2.6px;height:10px;margin-left:-1.3px;border-radius:2px;background:var(--or)}
.xy{flex:1;position:relative;min-height:0;
 background:var(--win) radial-gradient(circle,#55544e 1px,transparent 1.3px) 7px 7px/14px 14px}
.xy small{position:absolute;left:12px;font-size:10px;color:var(--wmut)}
.xy .val{position:absolute;right:12px;bottom:10px;font-size:12px;color:var(--wtx);font-variant-numeric:tabular-nums}
.xy .h,.xy .v{position:absolute;background:var(--wtx);opacity:.35}
.xy .h{left:0;right:0;top:62%;height:1px}.xy .v{top:0;bottom:0;left:76%;width:1px}
.xy .puck{position:absolute;left:76%;top:62%;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;
 background:linear-gradient(180deg,#ea8048,#d25f28);border:1px solid #a84a1c;box-shadow:0 1px 0 rgba(255,255,255,.4) inset,0 3px 6px rgba(0,0,0,.45)}
.fx{height:34px;gap:14px;align-items:center}
.sl{flex:1;display:flex;align-items:center;gap:8px;font-size:11px;font-weight:500}
.sl .trk{flex:1;height:8px;border-radius:4px;background:#bfbcb4;border:1px solid #a5a29a;position:relative;
 box-shadow:0 1px 2px rgba(0,0,0,.22) inset,0 1px 0 rgba(255,255,255,.6)}
.sl .trk s{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:var(--win);opacity:.75}
.sl .trk .k{position:absolute;top:-9px;width:16px;height:24px;margin-left:-8px;border-radius:5px}
.sl b{font-variant-numeric:tabular-nums;font-weight:650;width:18px;text-align:right}
"""


def header(mode):
    s, a = ("on", "") if mode == "simple" else ("", "on")
    return f"""<div class="row hd"><span class="wm">grv</span>
<span class="k">{ic("plus", 15)}new jam</span><span class="k">{ic("songs", 16)}songs</span>
<span class="sw"><span class="{s}">simple</span><span class="{a}">advanced</span></span></div>"""


def footer(active):
    sec = "".join(
        f'<div class="k {"on" if l == "B" else ""}"><span class="led"></span><b>{l}</b><small>{"playing" if l == "B" else "4 bars"}</small></div>'
        for l in "ABCD")
    icons = ["play", "chords", "drums", "bass", "synth", "layer1", "layer2", "mix"]
    tabs = "".join(f'<span class="{"on" if t == active else ""}">{ic(i, 19, sw=1.5)}{t.lower()}</span>' for t, i in zip(TABS, icons))
    return f"""<div class="row sec"><div class="k" style="flex:0 0 70px">{ic("harmony", 18)}<small>harmony</small></div>{sec}</div>
<div class="row tr"><span class="k stop"><u></u></span>
<div class="win"><span><b>122</b><small>bpm</small></span><span><b>38.1</b><small>bar</small></span>
<span class="beats"><u class="on"></u><u></u><u></u><u></u></span></div>
<span class="k rec"><u></u></span></div>
<div class="row tabs">{tabs}</div>"""


def play():
    lanes = "".join(f"""<div class="row lane"><div class="k lkey" style="--c:{COL[k]}">{ic(k, 22, sw=1.5)}
<div><b>{n.lower()}</b><small>{s.lower()}</small></div></div>
<div class="win"><div class="pat">{notes(k, COL[k])}<span class="ph" style="left:2%"></span></div></div></div>"""
                    for k, n, s in LAYERS)
    return f"""{header("simple")}
<div class="row vibe"><span class="k">{ic("dice", 20)}</span><span class="k">{ic("left", 20)}</span>
<div class="win grow"><b>deep house</b><small>7 / 25</small></div><span class="k">{ic("right", 20)}</span></div>
<div class="lanes">{lanes}</div>
<div class="row drop"><div class="k dropkey">{ic("drop", 24, sw=2)}<b>drop</b>
<span class="leds"><span class="led"></span><span class="led"></span><span class="led"></span><span class="led"></span></span></div>
<div class="k morph"><span class="led"></span>{ic("morph", 22)}<div><b>morph</b><small>off</small></div></div></div>
{footer("Play")}"""


def layer():
    c = COL["layer1"]
    kn = "".join(f'<div class="kn">{knob(v)}<b>{val}</b><small>{lab}</small></div>' for val, lab, v in KNOBS)

    def keys(items, on, icons=None, extra=""):
        out = []
        for n, i in enumerate(items):
            sel = i == on
            lead = f'<span class="led"></span>' if sel else ""
            icon = ic(icons[n], 15) if icons else ""
            out.append(f'<span class="k {"sel" if sel else ""}">{lead}{icon}{i.lower()}</span>')
        return '<div class="row keys">' + "".join(out) + extra + "</div>"
    sub = "".join(f'<span class="{"on" if n == "sound" else ""}">{ic(n, 15)}{n}</span>' for n in ["notes", "feel", "sound", "mod", "fx"])
    return f"""{header("advanced")}
<div class="row ttl">{ic("layer1", 22, c, 2)}<b>layer 1</b><em>section B</em>
<span class="k">{ic("back", 15)}back</span><span class="k yl">{ic("dice", 15)}new idea</span></div>
{keys(["Lead", "Arp", "Pad", "Drone"], "Lead", ["lead", "arp", "pad", "drone"],
      '<span class="k sel" style="flex:0 0 58px;--c:#5f9a6b"><span class="led"></span>on</span>')}
{keys(["Hook", "Phrase", "Roll", "Drift", "Pulse"], "Hook")}
<div class="win mini"><div class="pat">{notes("layer1", c, "height:22%;")}<span class="ph" style="left:96%"></span></div></div>
<div class="row sub">{sub}</div>
{keys(["Bell", "Soft sine", "Saw lead", "Whistle", "More"], "Bell")}
<div class="row knobs">{kn}</div>
<div class="win xy"><small style="top:10px">resonance</small><small style="bottom:10px">cutoff</small>
<span class="val">4.0 kHz · 20 %</span><span class="h"></span><span class="v"></span><span class="puck"></span></div>
<div class="row fx"><div class="sl">delay<span class="trk"><s style="width:50%"></s><span class="k" style="left:50%"></span></span><b>50</b></div>
<div class="sl">reverb<span class="trk"><s style="width:35%"></s><span class="k" style="left:35%"></span></span><b>35</b></div></div>
{footer("Layer 1")}"""


for name, fn in {"c-play": play, "c-layer": layer}.items():
    (OUT / f"{name}.html").write_text(f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><body>{fn()}</body>')
print("ok")
