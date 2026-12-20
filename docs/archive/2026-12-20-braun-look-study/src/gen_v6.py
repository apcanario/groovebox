#!/usr/bin/env python3
"""grv look v6 reference set: finish D (flat) of the 20 Dec 2026 study, in the tokens of spec 8.13 and DM Sans.
Needs gen.py, gen2.py, gen3.py beside it. Writes v6-play.html and v6-layer.html; shoot.py renders them."""
import pathlib
import gen2, gen3

OUT = pathlib.Path(__file__).parent
T = {"body": "#d0cdc5", "key": "#eeebe4", "track": "#c2bfb7", "win": "#3c3b37", "ink": "#2b2a27", "mut": "#524f49",
     "wtx": "#e6e3da", "wmut": "#b3b0a6", "coral": "#e27a5e", "teal": "#66ad97", "blue": "#7aa2cc",
     "purple": "#a48fd0", "yellow": "#e2b04a", "orange": "#e67d45", "red": "#c9503f"}
gen2.COL.update(drums=T["coral"], bass=T["teal"], synth=T["blue"], layer1=T["purple"], layer2=T["yellow"])
css = gen3.FLAT
for old, new in (("#d8d5ce", T["body"]), ("#ece9e2", T["key"]), ("#c6c3bb", T["track"]), ("#6e6b64", T["mut"]),
                 ("#9c998f", T["wmut"]), ("#de6a30", T["orange"]), ("#5f9a6b", T["teal"]), ("#e2b04a", T["purple"]),
                 ("#bdbab2", "#b3b0a8")):
    css = css.replace(old, new)
css += f"""
body{{font-family:'DM Sans',sans-serif}}
.sec .k.on,.sec .k.on small{{color:{T['ink']}}}
.sec .k.on .led{{background:{T['ink']}}}
.lkey::before{{box-shadow:none;width:4px}}
"""
for name, fn in (("play", gen2.play), ("layer", gen2.layer)):
    html = fn().replace("--c:#5f9a6b", f"--c:{T['teal']}")
    (OUT / f"v6-{name}.html").write_text(f'<!doctype html><meta charset="utf-8"><style>{css}</style><body>{html}</body>')
print("v6 ok")
