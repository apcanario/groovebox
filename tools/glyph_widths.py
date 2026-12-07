"""Measure the strip's glyph table (src/ui/logic.ts GLYPH_PX, U1 b): the width in Chrome of each printable ASCII
character at 10 px in both faces, from the app's own font files: Anton in capitals with the strip's 0.02em spacing,
and Newsreader 500 (optical sizing on). Prints the larger of the two per character, rounded up to 0.1 plus 0.1,
so the table is an upper bound for either face. Run: python3 tools/glyph_widths.py"""
import json
import math
import os
import pathlib
import tempfile

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / "src" / "assets"
PAGE = """<!doctype html><style>
@font-face { font-family: A; src: url("%s") format("woff2"); }
@font-face { font-family: N; font-weight: 400 500; src: url("%s") format("woff2"); }
span { position: absolute; white-space: pre; font-size: 10px; }
.a { font-family: A; text-transform: uppercase; letter-spacing: 0.02em; }
.n { font-family: N; font-weight: 500; font-optical-sizing: auto; }
</style><body></body>"""
MEASURE = """async () => {
  await document.fonts.load('10px A'); await document.fonts.load('500 10px N');
  const out = [];
  for (let c = 32; c <= 126; c++) {
    const w = [];
    for (const f of ['a', 'n']) {
      const s = document.createElement('span'); s.className = f; s.textContent = String.fromCharCode(c);
      document.body.appendChild(s); w.push(s.getBoundingClientRect().width); s.remove();
    }
    out.push(w);
  }
  const e = [];
  for (const f of ['a', 'n']) {
    const s = document.createElement('span'); s.className = f; s.textContent = '\u2026';
    document.body.appendChild(s); e.push(s.getBoundingClientRect().width); s.remove();
  }
  out.push(e);
  return out;
}"""


def main() -> None:
    with tempfile.TemporaryDirectory() as d:
        page_path = os.path.join(d, "g.html")
        pathlib.Path(page_path).write_text(PAGE % ((ASSETS / "anton-latin-400.woff2").as_uri(), (ASSETS / "newsreader-latin-opsz-wght.woff2").as_uri()))
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page()
            pg.goto(pathlib.Path(page_path).as_uri())
            got = pg.evaluate(MEASURE)
            b.close()
    ell = got.pop()
    print("ellipsis", math.ceil(max(ell) * 10 - 1e-6) / 10 + 0.1)
    table = [math.ceil(max(a, n) * 10 - 1e-6) / 10 + 0.1 for a, n in got]
    print(json.dumps([round(x, 1) for x in table]))
    print("anton", json.dumps([round(a, 2) for a, _ in got]))
    print("newsreader", json.dumps([round(n, 2) for _, n in got]))


if __name__ == "__main__":
    main()
