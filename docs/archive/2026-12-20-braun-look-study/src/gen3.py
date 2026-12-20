#!/usr/bin/env python3
"""grv restyle study, pass 3: the pass-2 layout in two finishes.
D = flat (no gradients, no shadows; state = colour fill).
E = realistic (brushed metal, grain, scratches, light, glass reflections with bokeh)."""
import base64, pathlib, random
import gen2

OUT = pathlib.Path(__file__).parent


def uri(svg):
    return "url(data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode() + ")"


COMMON = """
.lkey::before{box-shadow:0 0 0 .5px rgba(0,0,0,.28)}
"""

# ------------------------------------------------------------------ D flat
FLAT = gen2.CSS + COMMON + """
body{background:#d8d5ce}
.k{background:#ece9e2;border:0;box-shadow:none}
.k.sel{background:var(--c,#e2b04a);border:0;box-shadow:none;font-weight:700}
.k.sel .led{display:none}
.led{box-shadow:none;background:#bdbab2}
.win{box-shadow:none;border:0}
.sw{background:#c6c3bb;border:0;box-shadow:none}
.sw span.on{background:#ece9e2;box-shadow:none}
.dropkey{background:#de6a30;box-shadow:none}
.dropkey .led{box-shadow:none;background:#b5521f}
.sec .k.on{background:#5f9a6b;box-shadow:none}
.sec .k.on .led{box-shadow:none;background:#fff}
.stop{background:#c9503f!important}
.yl{background:#e2b04a!important}
.tabs,.sub{box-shadow:none}
.beats u.on{box-shadow:none}
.kcap{background:#ece9e2;border:0;box-shadow:none}
.kcap::after{display:none}
.kptr::after{top:4px;height:13px;width:3px;margin-left:-1.5px}
.xy .puck{background:#de6a30;border:0;box-shadow:none}
.sl .trk{border:0;box-shadow:none;background:#c6c3bb}
.sl .trk s{opacity:1}
.sl .trk .k{background:#ece9e2;outline:2px solid #d8d5ce}
"""

# ------------------------------------------------------------------ E realistic
random.seed(7)
scr = []
for _ in range(16):
    x, y = random.uniform(-20, 400), random.uniform(0, 915)
    L, a = random.uniform(40, 220), random.uniform(-0.5, 0.5)
    dx, dy = L, L * a
    cx, cy = x + dx / 2 + random.uniform(-6, 6), y + dy / 2 + random.uniform(-6, 6)
    o = random.uniform(.10, .32)
    w = random.uniform(.3, .7)
    scr.append(f'<path d="M{x:.0f} {y:.0f}Q{cx:.0f} {cy:.0f} {x + dx:.0f} {y + dy:.0f}" stroke="#fff" stroke-opacity="{o:.2f}" stroke-width="{w:.2f}"/>'
               f'<path d="M{x:.0f} {y + .8:.1f}Q{cx:.0f} {cy + .8:.1f} {x + dx:.0f} {y + dy + .8:.1f}" stroke="#000" stroke-opacity="{o * .45:.2f}" stroke-width="{w:.2f}"/>')
SCRATCH = uri(f'<svg xmlns="http://www.w3.org/2000/svg" width="412" height="915" fill="none">{"".join(scr)}</svg>')
BRUSH = uri('<svg xmlns="http://www.w3.org/2000/svg" width="412" height="300"><filter id="b" x="0" y="0" width="100%" height="100%">'
            '<feTurbulence type="fractalNoise" baseFrequency="0.006 1.1" numOctaves="3" seed="4" stitchTiles="stitch"/>'
            '<feColorMatrix type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 .9 .9 0 -.85"/></filter>'
            '<rect width="100%" height="100%" filter="url(#b)"/></svg>')
BRUSH2 = uri('<svg xmlns="http://www.w3.org/2000/svg" width="412" height="300"><filter id="b" x="0" y="0" width="100%" height="100%">'
             '<feTurbulence type="fractalNoise" baseFrequency="0.01 1.4" numOctaves="2" seed="11" stitchTiles="stitch"/>'
             '<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .8 .8 .8 0 -.8"/></filter>'
             '<rect width="100%" height="100%" filter="url(#b)"/></svg>')
GRAIN = uri('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n" x="0" y="0" width="100%" height="100%">'
            '<feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="2" stitchTiles="stitch"/>'
            '<feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')

BOKEH = """
 radial-gradient(circle at 18% 12%,rgba(255,221,180,.13) 0 34px,rgba(255,221,180,.05) 37px,transparent 40px),
 radial-gradient(circle at 34% 18%,rgba(255,236,210,.08) 0 22px,transparent 26px),
 radial-gradient(circle at 78% 30%,rgba(190,215,255,.09) 0 46px,rgba(190,215,255,.03) 50px,transparent 54px),
 radial-gradient(circle at 62% 44%,rgba(255,210,160,.07) 0 28px,transparent 32px),
 radial-gradient(circle at 88% 58%,rgba(255,226,190,.10) 0 38px,transparent 43px),
 radial-gradient(circle at 46% 66%,rgba(200,220,255,.06) 0 52px,transparent 58px),
 radial-gradient(circle at 70% 80%,rgba(255,221,180,.09) 0 30px,transparent 34px),
 radial-gradient(circle at 30% 92%,rgba(255,236,210,.07) 0 24px,transparent 28px),
 linear-gradient(112deg,transparent 30%,rgba(255,255,255,.075) 38%,rgba(255,255,255,.02) 46%,transparent 47%,transparent 58%,rgba(255,255,255,.04) 62%,transparent 70%)
"""

REAL = gen2.CSS + COMMON + f"""
body{{background:
  radial-gradient(130% 55% at 12% -5%,rgba(255,255,255,.62),transparent 62%),
  linear-gradient(158deg,transparent 48%,rgba(40,34,26,.20) 100%),
  {SCRATCH},
  {BRUSH2},
  {BRUSH},
  linear-gradient(180deg,#d6d3cc 0%,#cbc8c1 50%,#bfbcb4 100%)}}
body::after{{content:'';position:fixed;inset:0;pointer-events:none;z-index:50;background:{GRAIN};mix-blend-mode:soft-light;opacity:.55}}
.k{{border:0;background:linear-gradient(180deg,#f3f1ec 0%,#e7e4de 40%,#dcd9d2 100%);
 box-shadow:0 0 0 1px rgba(30,26,20,.30),0 .5px 0 1px rgba(255,255,255,.55),0 1px 0 rgba(255,255,255,.95) inset,
  0 3px 4px -1px rgba(30,26,20,.30),0 9px 14px -6px rgba(30,26,20,.38)}}
.k.sel{{transform:translateY(1.5px);border:0;background:linear-gradient(180deg,#e6e3dd 0%,#dcd9d2 60%,#d3d0c9 100%);
 box-shadow:0 0 0 1px rgba(30,26,20,.36),0 .5px 0 1px rgba(255,255,255,.5),0 1px 0 rgba(255,255,255,.7) inset,0 1px 1.5px rgba(30,26,20,.25)}}
.led{{background:radial-gradient(circle at 35% 30%,#d8d5cd,#9a978f);box-shadow:0 0 0 1px rgba(30,26,20,.3),0 1px 0 rgba(255,255,255,.6)}}
.keys .k.sel .led{{background:radial-gradient(circle at 35% 30%,#fff6d8,var(--c,#f0b63c) 55%);
 box-shadow:0 0 0 1px rgba(30,26,20,.3),0 0 6px 1px var(--c,#f0b63c),0 0 14px 2px color-mix(in srgb,var(--c,#f0b63c) 45%,transparent)}}
.win{{position:relative;overflow:hidden;border:0;background-color:#2f2e2b;
 box-shadow:0 0 0 1px rgba(20,18,14,.65),0 1px 0 1.5px rgba(255,255,255,.6),0 3px 7px rgba(0,0,0,.6) inset}}
.win::after{{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;z-index:3;
 background:{BOKEH};background-attachment:fixed;background-size:412px 915px}}
.win::before{{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;z-index:4;
 background:linear-gradient(180deg,rgba(255,255,255,.09) 0,rgba(255,255,255,.02) 14px,transparent 30px)}}
.lane .win{{background:#2f2e2b linear-gradient(90deg,transparent calc(25% - .5px),#3d3c38 0,#3d3c38 calc(25% + .5px),transparent 0,transparent calc(50% - .5px),#3d3c38 0,#3d3c38 calc(50% + .5px),transparent 0,transparent calc(75% - .5px),#3d3c38 0,#3d3c38 calc(75% + .5px),transparent 0)}}
.xy{{background:#2f2e2b radial-gradient(circle,#4a4944 1px,transparent 1.3px) 7px 7px/14px 14px}}
.pat i{{filter:saturate(1.15) brightness(1.08)}}
.sw{{border:0;background:#b3b0a8;box-shadow:0 0 0 1px rgba(30,26,20,.35),0 1px 0 1.5px rgba(255,255,255,.5),0 2px 5px rgba(30,26,20,.45) inset}}
.sw span.on{{background:linear-gradient(180deg,#f3f1ec,#dcd9d2);box-shadow:0 0 0 1px rgba(30,26,20,.3),0 1px 0 #fff inset,0 2px 4px rgba(30,26,20,.4)}}
.dropkey{{background:linear-gradient(180deg,#f08a52 0%,#e06c32 45%,#cf5c25 100%);
 box-shadow:0 0 0 1px rgba(90,34,8,.55),0 .5px 0 1px rgba(255,255,255,.5),0 1px 0 rgba(255,220,190,.7) inset,
  0 3px 4px -1px rgba(30,26,20,.32),0 10px 16px -6px rgba(120,48,12,.5)}}
.dropkey .led{{background:radial-gradient(circle at 35% 30%,#b3501f,#7d3410);box-shadow:0 0 0 1px rgba(60,22,4,.5),0 1px 0 rgba(255,210,170,.5)}}
.sec .k.on{{transform:translateY(1.5px);background:linear-gradient(180deg,#7fb58a 0%,#62a06f 50%,#568f62 100%);
 box-shadow:0 0 0 1px rgba(26,58,34,.6),0 .5px 0 1px rgba(255,255,255,.5),0 1px 0 rgba(220,255,226,.6) inset,0 1px 2px rgba(30,26,20,.3),0 0 16px -2px rgba(98,170,112,.55)}}
.sec .k.on .led{{background:radial-gradient(circle at 35% 30%,#fff,#d9ffe0);box-shadow:0 0 6px 2px rgba(235,255,240,.9),0 0 0 1px rgba(26,58,34,.4)}}
.stop{{background:linear-gradient(180deg,#e07a68,#cc5341 50%,#b94535)!important;
 box-shadow:0 0 0 1px rgba(80,20,12,.6),0 .5px 0 1px rgba(255,255,255,.5),0 1px 0 rgba(255,215,205,.6) inset,0 3px 4px -1px rgba(30,26,20,.32),0 9px 14px -6px rgba(110,30,20,.5)!important}}
.yl{{background:linear-gradient(180deg,#f2cd78,#e4b34c 50%,#d5a23c)!important;
 box-shadow:0 0 0 1px rgba(96,66,10,.55),0 .5px 0 1px rgba(255,255,255,.5),0 1px 0 rgba(255,244,210,.7) inset,0 3px 4px -1px rgba(30,26,20,.3),0 9px 14px -6px rgba(120,84,14,.45)!important}}
.beats u{{background:#4a4944;box-shadow:0 1px 0 rgba(255,255,255,.08)}}
.beats u.on{{background:radial-gradient(circle at 40% 35%,#ffd9b8,#f07a3a 60%);box-shadow:0 0 7px 2px rgba(240,122,58,.85),0 0 18px 4px rgba(240,122,58,.35)}}
.tabs{{border-top:1px solid rgba(30,26,20,.28);box-shadow:0 1px 0 rgba(255,255,255,.55) inset}}
.tabs span.on::before{{box-shadow:0 0 6px 1px rgba(222,106,48,.7)}}
.sub{{border-bottom:1px solid rgba(30,26,20,.28)}}
.kcap{{inset:7px;border:0;
 background:conic-gradient(from 35deg,#fbfaf7,#aeaba3 9%,#efede8 18%,#9f9c94 30%,#f6f4f0 43%,#b9b6ae 55%,#fbfaf7 66%,#a5a29a 78%,#e9e6e0 90%,#fbfaf7);
 box-shadow:0 0 0 1px rgba(30,26,20,.4),0 5px 6px -1px rgba(30,26,20,.38),0 14px 16px -6px rgba(30,26,20,.42)}}
.kcap::after{{inset:4px;
 background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.22) 0 2deg,rgba(0,0,0,.05) 2deg 5deg),
  conic-gradient(from 35deg,#f4f2ee,#c6c3bb 12%,#f0eee9 25%,#bcb9b1 38%,#f4f2ee 50%,#c6c3bb 62%,#f0eee9 75%,#bcb9b1 88%,#f4f2ee);
 box-shadow:0 0 0 .5px rgba(30,26,20,.35),0 1px 0 rgba(255,255,255,.8) inset}}
.kptr::after{{top:8px;box-shadow:0 0 4px rgba(222,106,48,.6)}}
.xy .puck{{border:0;background:radial-gradient(circle at 36% 28%,#ffb98e 0,#ea7a40 30%,#cf5c25 75%,#b34c1c 100%);
 box-shadow:0 0 0 1px rgba(70,26,6,.6),0 6px 10px rgba(0,0,0,.6),0 0 22px rgba(234,122,64,.28)}}
.xy .puck{{z-index:5}}
.sl .trk{{border:0;background:#aeaba3;box-shadow:0 0 0 1px rgba(30,26,20,.35),0 1px 0 1.5px rgba(255,255,255,.5),0 2px 3px rgba(30,26,20,.5) inset}}
.sl .trk s{{opacity:.9;background:#2f2e2b}}
"""

for tag, css in (("d", FLAT), ("e", REAL)):
    for name, fn in (("play", gen2.play), ("layer", gen2.layer)):
        (OUT / f"{tag}-{name}.html").write_text(f'<!doctype html><meta charset="utf-8"><style>{css}</style><body>{fn()}</body>')
print("ok3")
