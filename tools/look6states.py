#!/usr/bin/env python3
"""L2 slice c (spec 8.13, States and Motion): every state of look 6 on the phone, rendered at 412 x 915 and tested.

For each state (an instrument off, an instrument queued for the next bar, a section queued, editing without playing,
disabled controls, the DROP's build, on and wind-down, DROP queued off, Morph on, recording, Play stopped) it:
- runs the three use tests of `tools/look6use.py` (pressable, chosen, areas) on the screen;
- with `--out DIR`, saves the screen beside the nearest v6 JPEG at 2x as DIR/builder-c-<state>.png;
- once with the Still switch (Mix > Audio, Moving | Still: stored as "groovebox.motion" = off) and once with the
  system's reduce-motion setting, checks that nothing moves and the state still reads by fill, bar and hatch, as
  `tools/dropcheck.py`'s motion-off check does for the DROP (no band, four LEDs lit): the root is `still`; no CSS
  animation runs; every state part (label blocks, section tiles, DROP, Morph, record, grid cells) draws the same
  thing twice 0.4 s apart (background, its position, transform, width, outline, for the part and its ::before and
  ::after); and each state shows its sign: on a colour bar in its colour, off a --led bar, queued the hatch
  (a repeating gradient in the part or its ::after), playing teal, editing a yellow outline, DROP's LEDs lit while it
  builds or is on, Morph on teal, recording red.

Usage: python3 tools/look6states.py <dist> [--out DIR]    (exits 1 on any failure; prints one JSON object)
"""
import json
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots  # noqa: E402
from look6use import CHECKS  # noqa: E402
from shots import BAG_SEED  # noqa: E402

E = "window.__groovebox"
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JPEG_PLAY = os.path.join(HERE, "docs/design/look/groovebox-v6-phone-1-simple-play.jpg")
JPEG_LAYER = os.path.join(HERE, "docs/design/look/groovebox-v6-phone-2-advanced-layer.jpg")

# What each state part draws, read twice; any change with motion off is movement.
SIG = r"""() => {
  const props = ['backgroundColor', 'backgroundImage', 'backgroundPosition', 'transform', 'width', 'opacity', 'outlineColor', 'outlineWidth', 'boxShadow', 'clipPath'];
  // A pseudo-element that is not drawn (display none, or no content) draws nothing, whatever its other values.
  const one = (el, pse) => { const s = getComputedStyle(el, pse); if (pse && (s.display === 'none' || s.content === 'none')) return 'none'; return props.map((p) => s[p]).join('|'); };
  const out = {};
  for (const el of document.querySelectorAll('.shell .now-tile, .shell .sec, .shell #drop, .shell #drop .dfill, .shell #drop .segs i, .shell #morph, .shell #rec, .shell #rec i, .shell .grid .cell, .shell .lane')) {
    const k = el.id || el.dataset.now || (el.dataset.strip !== undefined ? 'sec' + el.dataset.strip : '') || el.dataset.cell || el.className + [...el.parentElement.children].indexOf(el);
    out[k] = [one(el), one(el, '::before'), one(el, '::after')].join(' / ');
  }
  return out;
}"""

# The sign of each state, read off the computed styles (spec 8.13 States).
SIGNS = r"""() => {
  const out = [];
  const shell = document.querySelector('.shell');
  const probe = (v) => { const p = document.createElement('i'); p.style.backgroundColor = v; shell.appendChild(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c; };
  const T = {}; for (const k of ['teal', 'yellow', 'led', 'red', 'orange']) T[k] = probe(`var(--${k})`);
  // The colour a part shows as its ground: its background colour, or for the quick wipe (a two-stop gradient whose
  // position shows one half) the half shown (as tools/look6use.py reads it).
  const fill = (el) => { const s = getComputedStyle(el); if (s.backgroundImage.startsWith('linear-gradient(90deg')) return probe(parseFloat(s.backgroundPositionX) < 50 ? s.getPropertyValue('--c') || 'transparent' : 'var(--card)'); return s.backgroundColor; };
  const hatch = (el) => [getComputedStyle(el).backgroundImage, getComputedStyle(el, '::after').backgroundImage, getComputedStyle(el, '::before').backgroundImage].some((b) => b.includes('repeating-linear-gradient'));
  const vis = (el) => el.getClientRects().length > 0;
  for (const t of document.querySelectorAll('.shell .now-tile')) {
    if (!vis(t)) continue;
    const bar = getComputedStyle(t, '::after').backgroundColor;
    if (t.matches('.pending')) { if (!hatch(t)) out.push(`${t.dataset.now}: queued, no hatch`); continue; }
    if (t.matches('.on') && bar !== probe(getComputedStyle(t).getPropertyValue('--c'))) out.push(`${t.dataset.now}: on, its bar is ${bar}`);
    if (t.matches('.off') && bar !== T.led) out.push(`${t.dataset.now}: off, its bar is ${bar}, not led`);
  }
  for (const s of document.querySelectorAll('.shell .sec')) {
    if (!vis(s)) continue;
    const cs = getComputedStyle(s);
    if (s.matches('.pending')) { if (!hatch(s)) out.push(`section ${s.dataset.strip}: queued, no hatch`); continue; }
    if (s.matches('.playing') && fill(s) !== T.teal) out.push(`section ${s.dataset.strip}: playing, ${fill(s)}, not teal`);
    if (s.matches('.edit') && !s.matches('.playing') && !(cs.outlineColor === T.yellow && parseFloat(cs.outlineWidth) >= 2) && !(cs.boxShadow.includes(T.yellow)))
      out.push(`section ${s.dataset.strip}: editing, no yellow line (${cs.outlineColor} ${cs.outlineWidth})`);
  }
  const d = document.querySelector('.shell #drop');
  if (d && vis(d)) {
    const lit = d.querySelectorAll('.segs i.lit').length;
    if (d.matches('.pending') && !hatch(d)) out.push('DROP queued, no hatch');
    if (d.dataset.drop === 'on' && lit !== 4) out.push(`DROP on, ${lit} LEDs lit, not 4`);
    if (d.dataset.drop === 'build' && lit < 1) out.push('DROP building, no LED lit');
    // Off or on: the key filled orange; in the build and the wind-down a key with the orange fill (hatched in the build)
    // from the left (8.13 Motion), which must show.
    const df = d.querySelector('.dfill');
    if (['build', 'wind'].includes(d.dataset.drop)) {
      const fs = getComputedStyle(df);
      const w = df.getBoundingClientRect(), b = d.getBoundingClientRect();
      const shown = Math.min(w.right, b.right) - Math.max(w.left, b.left);
      if (!(shown > 2 && (fs.backgroundColor === T.orange || fs.backgroundImage.includes('repeating-linear-gradient')))) out.push(`DROP ${d.dataset.drop}: no orange fill shows (${shown.toFixed(0)} px)`);
      if (d.dataset.drop === 'build' && !fs.backgroundImage.includes('repeating-linear-gradient')) out.push('DROP building: its fill is not hatched');
    } else if (!d.matches('.pending') && fill(d) !== T.orange) out.push(`DROP ${d.dataset.drop} is ${fill(d)}, not orange`);
  }
  const m = document.querySelector('.shell #morph');
  if (m && vis(m) && m.dataset.morph === 'on' && !m.matches('.pending') && fill(m) !== T.teal) out.push(`Morph on, ${fill(m)}, not teal`);
  const r = document.querySelector('.shell #rec');
  if (r && r.matches('.recording') && getComputedStyle(r).backgroundColor !== T.red) out.push(`recording, the record key is ${getComputedStyle(r).backgroundColor}, not red`);
  return out;
}"""

# L2 fixer (review E3): a section is edited, not playing, and drawn with a 2 px yellow outline.
EDITING = r"""() => {
  const p = document.createElement('i'); p.style.color = 'var(--yellow)'; document.querySelector('.shell').appendChild(p);
  const yellow = getComputedStyle(p).color; p.remove();
  const ed = [...document.querySelectorAll('.shell .sec.edit')].filter((s) => s.getBoundingClientRect().width > 0);
  if (!ed.length) return 'no section is being edited (.sec.edit)';
  const cs = getComputedStyle(ed[0]);
  if (ed[0].matches('.playing')) return 'the section edited is the one playing';
  if (!(cs.outlineColor === yellow && parseFloat(cs.outlineWidth) >= 2)) return `the section edited has no 2 px yellow outline (${cs.outlineColor} ${cs.outlineWidth})`;
  return '';
}"""

STILL = r"""() => ({ still: document.documentElement.classList.contains('still'),
  running: document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName || a.constructor.name) })"""


def bar_s(page) -> float:
    return 240.0 / page.evaluate(f"{E}.bpm")


def bar_start(page) -> None:
    """Wait for the first step of a bar, so a queued state holds for the rest of it."""
    if not page.evaluate(f"{E}.playing"):
        return
    b0 = page.evaluate(f"{E}.position().bar")
    shots._wait(page, f"{E}.position().bar !== {b0}", bar_s(page) + 1.5)


def side_by_side(page, path: str, jpeg: str) -> None:
    from PIL import Image

    tmp = path + ".tmp.png"
    page.screenshot(path=tmp)
    a = Image.open(tmp).convert("RGB")
    j = Image.open(jpeg).convert("RGB")
    j = j.resize((round(j.width * a.height / j.height), a.height))
    out = Image.new("RGB", (a.width + 24 + j.width, a.height), (255, 255, 255))
    out.paste(a, (0, 0))
    out.paste(j, (a.width + 24, 0))
    out.save(path, optimize=True)
    os.remove(tmp)


def states(page):
    """Yield (name, jpeg) for each state while it is shown. The transport is playing in section B when it starts."""
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    shots._settle(page)
    yield "playing", JPEG_PLAY
    # An instrument queued (on, to go off at the next bar), then off.
    bar_start(page)
    page.click('[data-now="layer2"]')
    time.sleep(0.15)
    yield "next-bar-instrument", JPEG_PLAY
    shots._wait(page, "document.querySelector('[data-now=\"layer2\"]').matches('.off:not(.pending)')", bar_s(page) + 1.5)
    shots._settle(page)
    yield "instrument-off", JPEG_PLAY
    page.click('[data-now="layer2"]')
    # A section queued for the next bar.
    bar_start(page)
    page.click('[data-strip="2"]')
    time.sleep(0.15)
    yield "next-bar-section", JPEG_PLAY
    shots._wait(page, "document.querySelector('[data-strip=\"2\"]').matches('.playing:not(.pending)')", bar_s(page) + 1.5)
    bar_start(page)
    page.click('[data-strip="1"]')
    shots._wait(page, "document.querySelector('[data-strip=\"1\"]').matches('.playing:not(.pending)')", bar_s(page) + 1.5)
    # Morph on.
    page.click("#morph")
    shots._wait(page, "document.querySelector('#morph').dataset.morph === 'on'", bar_s(page) * 2 + 1.5)
    shots._settle(page)
    yield "morph-on", JPEG_PLAY
    page.click("#morph")
    shots._wait(page, "document.querySelector('#morph').dataset.morph === 'off'", bar_s(page) * 2 + 1.5)
    # The DROP: queued, build, on, queued off, wind-down.
    page.evaluate(f"{E}.setDrop({{build: 2, wind: 2}})")
    bar_start(page)
    time.sleep(bar_s(page) * 0.2)
    page.click("#drop")
    time.sleep(0.15)
    yield "drop-queued", JPEG_PLAY
    shots._wait(page, f"{E}.dropShown().phase === 'build'", bar_s(page) + 1.5)
    time.sleep(bar_s(page) * 0.4)
    yield "drop-build", JPEG_PLAY
    shots._wait(page, f"{E}.dropShown().phase === 'on'", bar_s(page) * 2 + 1.5)
    time.sleep(0.3)
    yield "drop-on", JPEG_PLAY
    bar_start(page)
    page.click("#drop")
    time.sleep(0.15)
    yield "drop-queued-off", JPEG_PLAY
    shots._wait(page, f"{E}.dropShown().phase === 'wind'", bar_s(page) + 1.5)
    time.sleep(bar_s(page) * 0.4)
    yield "drop-wind-down", JPEG_PLAY
    shots._wait(page, f"{E}.dropShown().phase === 'off'", bar_s(page) * 3 + 1.5)
    # Recording.
    page.click("#rec")
    shots._wait(page, "document.querySelector('#rec').matches('.recording')", bar_s(page) * 2 + 2.0)
    time.sleep(0.3)
    yield "recording", JPEG_PLAY
    page.evaluate(f"{E}.record()")
    shots._wait(page, "document.querySelector('#rec').matches('.off')", 8.0)
    # The take's sheet (G5) opens when it ends: a screen of its own (share disabled where the browser cannot share).
    shots._wait(page, "!!document.querySelector('#take-close')", 6.0)
    shots._settle(page)
    yield "take-sheet", JPEG_LAYER
    page.click("#take-close")
    shots._settle(page)
    # Disabled controls: the Layer tab's Back (no change yet) and Advanced Chords' tools (no step picked).
    page.click('[data-tab="layer1"]')
    shots._settle(page)
    yield "disabled-layer", JPEG_LAYER
    page.click('[data-appmode="advanced"]')
    page.click('[data-tab="chords"]')
    first = page.query_selector("[data-page]")
    if first:
        first.click()
    shots._settle(page)
    yield "disabled-chords", JPEG_LAYER
    page.click('[data-tab="play"]')
    shots._settle(page)
    yield "advanced-playing", JPEG_PLAY
    # Play stopped, then editing a section without playing.
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    page.click("#play")
    shots._wait(page, f"!{E}.playing", 3.0)
    shots._settle(page)
    yield "stopped", JPEG_PLAY
    # L2 fixer (review E3): editing without playing is Advanced's, from the section sheet: hold C, "Edit without
    # playing" (it closes the sheet); a tap in Simple only makes C the section to play.
    page.click('[data-appmode="advanced"]')
    page.click('[data-tab="play"]')
    shots._settle(page)
    box = page.locator('[data-strip="2"]').bounding_box()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    page.mouse.down()
    shots._wait(page, "!!document.querySelector('#section-edit')", 3.0)
    page.mouse.up()
    page.click("#section-edit")
    shots._wait(page, "!document.querySelector('#section-close')", 3.0)
    shots._settle(page)
    yield "editing", JPEG_PLAY


def run(page, res: dict, label: str, out: str | None) -> None:
    for name, jpeg in states(page):
        got = page.evaluate(CHECKS)
        for k in ("pressable", "chosen", "areas"):
            res[k] += [f"{label} {name}: {x}" for x in dict.fromkeys(got[k])]
        if label == "moving" and out:
            side_by_side(page, os.path.join(out, f"builder-c-{name}.png"), jpeg)
        res["signs"] += [f"{label} {name}: {x}" for x in page.evaluate(SIGNS)]
        if name == "editing":  # the state named editing must show a section being edited, with its yellow line
            ed = page.evaluate(EDITING)
            if ed:
                res["signs"].append(f"{label} {name}: {ed}")
        if label != "moving":
            st = page.evaluate(STILL)
            if not st["still"]:
                res["still"].append(f"{label} {name}: the root is not still")
            if st["running"]:
                res["still"].append(f"{label} {name}: animations run: {st['running']}")
            a = page.evaluate(SIG)
            time.sleep(0.4)
            b = page.evaluate(SIG)
            names = ['background-color', 'background-image', 'background-position', 'transform', 'width', 'opacity', 'outline-color', 'outline-width', 'box-shadow', 'clip-path']
            moved = []
            for k in a:
                if k in b and a[k] != b[k]:
                    parts = [(w, x.split('|'), y.split('|')) for w, x, y in zip(('', '::before', '::after'), a[k].split(' / '), b[k].split(' / '))]
                    moved.append(k + ' ' + ', '.join(f"{w}{names[i] if i < len(names) else i}" for w, x, y in parts for i, (u, v) in enumerate(zip(x, y)) if u != v))
            if moved:
                res["still"].append(f"{label} {name}: moves with motion off: {moved}")
        res["seen"].append(f"{label} {name}")


def main() -> int:
    from playwright.sync_api import sync_playwright

    argv = sys.argv[1:]
    out = None
    if "--out" in argv:
        i = argv.index("--out")
        out = argv[i + 1]
        del argv[i : i + 2]
        os.makedirs(out, exist_ok=True)
    root = argv[0] if argv else "dist"
    port = 4187
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--directory", root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    res = {"pressable": [], "chosen": [], "areas": [], "signs": [], "still": [], "seen": []}
    try:
        with sync_playwright() as p:
            chrome = "/usr/bin/google-chrome"
            kwargs = {"executable_path": chrome} if os.path.exists(chrome) else {}
            browser = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"], **kwargs)
            for label in os.environ.get("LOOK6STATES_ONLY", "moving still-switch reduce-motion").split():
                ctx = browser.new_context(viewport={"width": 412, "height": 915}, device_scale_factor=2, reduced_motion="reduce" if label == "reduce-motion" else "no-preference")
                page = ctx.new_page()
                page.add_init_script(BAG_SEED)
                if label == "still-switch":
                    page.add_init_script("localStorage.setItem('groovebox.motion', 'off')")
                page.goto(f"http://localhost:{port}/index.html#look=6")
                page.wait_for_function("!!window.__groovebox", timeout=10000)
                shots.close_picker(page)
                page.evaluate("window.__keeper.create()")
                time.sleep(0.5)
                page.click("#play")
                page.click('[data-strip="1"]')
                time.sleep(2.0)
                try:
                    run(page, res, label, out)
                except Exception as e:  # a state that could not be reached is a failure, not a crash
                    res["still"].append(f"{label}: stopped at {res['seen'][-1:] or 'start'}: {str(e).splitlines()[0]}")
                    if os.environ.get("LOOK6STATES_DEBUG"):
                        page.screenshot(path=f"/tmp/look6states-{label}.png")
                        print(str(e)[:1500], file=sys.stderr)
                ctx.close()
            browser.close()
    finally:
        server.terminate()
    print(json.dumps(res, indent=1))
    return 1 if any(res[k] for k in ("pressable", "chosen", "areas", "signs", "still")) else 0


if __name__ == "__main__":
    sys.exit(main())
