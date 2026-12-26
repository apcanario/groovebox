#!/usr/bin/env python3
"""L4, Pedro on 22 Dec 2026: "Make sure that texts and paddings are ok". The room between what a control says and its edge.

For every control on screen, the box of its words and icons (text ranges and svg boxes) against the control's own box:
- side: a word or an icon nearer than EDGE (6 px; HEADER 8 px in the phone's header) to the left or right edge;
- cut: text past the edge, or clipped by it, or a page taller than its place, so that it stands over what is below;
- over: in a sheet or a picker, a control that stands over another one or over a line of words, or past the screen's edge
  (item 165);
- touch: the words of two controls nearer than 4 px to each other, or over each other;
- uneven: content that is centred, but has 4 px more at one side than at the other, or 6 px at the top or the bottom;
- header: the two words of the Simple and Advanced switch in two sizes, or under 12 px.
- counter: the bar counter's text past its edge at any bar from 1 to 100. It changes while the app plays and starts no fit,
  so its texts are read one after the other in the page as it stands (item 159), not only the one of the moment.
  From bar 1000 on it has one more digit and one new fit (item 160): the app is told that it stands there, and each digit
  is read four times over. Up to bar 999 the size must be that of bar 1.
With larger text (x1.15, as Android's font size gives) a side needs half: 3 px, 4 px in the header. At x1.3 nothing is cut.

Text sizes are scaled in the stylesheet itself, so the page's own fit (src/ui/fit.ts) acts as it does on the phone.

Usage: python3 tools/textroom.py <dist> [--json FILE]    (exits 1 on any failure)
"""
import json
import os
import subprocess
import sys
import time

# The first two: the phone layout on a short screen (item 161). 384 x 740: five page tabs (item 164).
PHONES = [(700, 600), (360, 600), (360, 740), (384, 740), (390, 844), (412, 915)]
TABLETS = [(1280, 800), (600, 960)]
SCALES = (1.0, 1.15)
TABS = ["play", "chords", "drums", "bass", "synth", "layer1", "layer2", "mix"]

# Scales every font size of the stylesheet by k and lets the page fit its labels again.
SCALE = r"""async (k) => {
  const seen = (window.__fs ??= []);
  if (!seen.length) {
    const walk = (rules) => { for (const r of rules) {
      const v = r.style && r.style.getPropertyValue('font-size');
      if (v && !/^[\d.]+(em|%)$|inherit/.test(v)) seen.push([r, v]);
      if (r.cssRules) walk(r.cssRules);
    } };
    for (const s of document.styleSheets) walk(s.cssRules);
  }
  for (const [r, v] of seen) r.style.setProperty('font-size', k === 1 ? v : `calc((${v}) * ${k})`);
  document.documentElement.style.fontSize = `${16 * k}px`;
  const n = (window.__fsn = (window.__fsn ?? 0) + 1);
  for (const c of document.querySelectorAll('button, .pill, .dial, .dial .val, .send, .meter, .tile, .sheet h2')) {
    for (const x of [...c.classList]) if (/^fs\d+$/.test(x)) c.classList.remove(x);
    c.classList.add(`fs${n}`);  // the fit keeps a size for as long as a control's class, box and words are the same
  }
  dispatchEvent(new Event('resize'));
  for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
}"""

MEASURE = r"""({ scale, cutOnly }) => {
  const out = [];
  const shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const dlg = [...document.querySelectorAll('[role=dialog]')].filter(shown).pop();
  const root = dlg || document.querySelector('.shell, .lab') || document.body;
  const name = (e) => (e.id ? '#' + e.id : '') + '.' + [...e.classList].filter((c) => !/^fs\d+$/.test(c)).join('.')
    + ' ' + JSON.stringify({ ...e.dataset }) + ' "' + e.textContent.trim().slice(0, 28) + '"';
  const cells = [];
  if (scale === 1 && innerWidth >= 360) for (const e of root.querySelectorAll('.body, .body section, .page, .sheet')) {
    if (shown(e) && e.scrollHeight > e.clientHeight + 1) out.push(['cut', '.' + [...e.classList].join('.'), `its content is ${e.scrollHeight - e.clientHeight} px taller than it`]);
  }
  if (dlg) {
    const parts = [...dlg.querySelectorAll('button, .vline, .vphead')].filter(shown).map((e) => [e, e.getBoundingClientRect()]);
    for (const [e, a] of parts) if (e.tagName === 'BUTTON' && !e.closest('.songlist')) {
      if (a.top < -0.5 || a.bottom > innerHeight + 0.5) out.push(['over', name(e), `past the screen (${a.top.toFixed(0)} to ${a.bottom.toFixed(0)} of ${innerHeight} px)`]);
      const under = parts.find(([o, b]) => o !== e && !o.contains(e) && !e.contains(o) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5);
      if (under) out.push(['over', name(e), `over ${name(under[0])}`]);
    }
  }
  for (const c of root.querySelectorAll('button, .plink, .pill, .dial, .send, .meter, .hstrip')) {
    if (!shown(c) || (innerWidth < 360 && !c.closest('.hdr'))) continue;  // under 360 px only the header is held to it
    const b = c.getBoundingClientRect(), words = [], marks = [];
    const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.textContent.trim() || !shown(n.parentElement)) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const t = r.getBoundingClientRect();
      if (!t.width) continue;
      words.push({ l: t.left, r: t.right, t: t.top, b: t.bottom, px: parseFloat(getComputedStyle(n.parentElement).fontSize), w: n.textContent.trim() });
      const p = n.parentElement;
      if (p !== c && p.scrollWidth > p.clientWidth + 1 && getComputedStyle(p).overflowX !== 'visible') out.push(['cut', name(c), `"${n.textContent.trim()}" is clipped by its own box`]);
    }
    for (const s of c.querySelectorAll('svg.ic')) { const t = s.getBoundingClientRect(); if (t.width && shown(s)) marks.push({ l: t.left, r: t.right, t: t.top, b: t.bottom }); }
    if (!words.length) continue;
    const all = [...words, ...marks];
    // Top and bottom by the ink, not the line's box: DM Sans's line is 1.302 em, its capitals stand from 0.292 to 0.992 em.
    for (const x of words) { x.b = x.t + 0.992 * x.px * (x.b - x.t) / (1.302 * x.px); x.t += 0.292 * x.px; }
    const box = { l: Math.min(...all.map((x) => x.l)), r: Math.max(...all.map((x) => x.r)), t: Math.min(...all.map((x) => x.t)), b: Math.max(...all.map((x) => x.b)) };
    const L = box.l - b.left, R = b.right - box.r, T = box.t - b.top, B = b.bottom - box.b;
    cells.push({ c, words, b });
    if (Math.min(L, R) < -0.5 || Math.min(T, B) < -2) out.push(['cut', name(c), `passes its edge (left ${L.toFixed(1)}, right ${R.toFixed(1)}, top ${T.toFixed(1)}, bottom ${B.toFixed(1)})`]);
    if (cutOnly) continue;
    const trk = c.matches('.send') && c.querySelector('.trk')?.getBoundingClientRect();
    if (trk) for (const x of words) {  // the thumb stands 8 px over each end of the track
      const gap = x.r <= trk.left ? trk.left - 8 - x.r : trk.right <= x.l ? x.l - trk.right - 8 : 99;
      if (Math.min(x.b, trk.bottom) > Math.max(x.t, trk.top) && gap < 4 / (scale > 1 ? 2 : 1)) out.push(['touch', name(c), `"${x.w}" is ${gap.toFixed(1)} px from the thumb at the end of its track`]);
    }
    const header = !!c.closest('.shell:not(.tablet) .hdr');
    // No box of its own is drawn (tabs, a dial, a slider), or one window holds three readouts: there the next word is its edge.
    const bare = !!c.closest('.tabs, .rail, .shell:not(.tablet) .pager') || c.matches('.dial, .send, .pill');
    // src/ui/fit.ts: a word that would go under 11.5 px for its 6 px keeps 4 px instead.
    const small = words.some((w) => w.px < 11.5 * scale && w.r > b.right - 6.05);
    if (c.matches('.pager button, .tab') && Math.min(L, R) < (scale > 1 ? 0 : 1.95)) out.push(['side', name(c), `${Math.min(L, R).toFixed(1)} px inside its tab, not 2 px (left ${L.toFixed(1)}, right ${R.toFixed(1)})`]);
    const need = small ? 4 / scale : (header ? 8 : 6) * (scale > 1 ? 0.5 : 1);
    if (!bare && Math.min(L, R) < need - 0.05) out.push(['side', name(c), `${Math.min(L, R).toFixed(1)} px to its edge, not ${need} (left ${L.toFixed(1)}, right ${R.toFixed(1)}, ${words.map((w) => w.px).join('/')} px)`]);
    const cs = getComputedStyle(c);
    const centred = c.tagName === 'BUTTON' && !/^(flex-)?start|^left|^space|stretch/.test(cs.flexDirection === 'column' ? cs.alignItems : cs.justifyContent) && !/^(left|start)$/.test(cs.textAlign) && !cs.display.includes('grid')
      && c.id !== 'drop' && c.id !== 'borrow-own';  // DROP's four LEDs stand at its right; a vibe tile's words at its left
    if (!bare && centred && scale === 1 && Math.abs(L - R) > 4) out.push(['uneven', name(c), `left ${L.toFixed(1)}, right ${R.toFixed(1)}`]);
    if (!bare && centred && scale === 1 && Math.abs(T - B) > 6) out.push(['uneven', name(c), `top ${T.toFixed(1)}, bottom ${B.toFixed(1)}`]);
  }
  if (!cutOnly) for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
    const x = cells[i], y = cells[j];
    if (x.c.contains(y.c) || y.c.contains(x.c)) continue;
    for (const p of x.words) for (const q of y.words) {
      const dx = Math.max(p.l, q.l) - Math.min(p.r, q.r), dy = Math.max(p.t, q.t) - Math.min(p.b, q.b);
      if (dy < -1 && dx < 4 / (scale > 1 ? 2 : 1)) out.push(['touch', name(x.c), `"${p.w}" is ${dx.toFixed(1)} px from "${q.w}"`]);
    }
  }
  const sw = [...root.querySelectorAll('.modesw .btn')].filter(shown).map((b) => parseFloat(getComputedStyle(b.querySelector('span') ?? b).fontSize));
  if (sw.length && (new Set(sw).size > 1 || Math.min(...sw) < 12)) out.push(['header', 'Simple and Advanced', `${sw.join(' and ')} px, not one size of 12 px or more`]);
  return out;
}"""

# Item 159: every text of the bar counter from bar 1 to bar 100, in the size the fit left. Returns the worst: the px that it
# leaves to its field's edge, the text and the number of texts read.
COUNTER = r"""() => {
  const b = document.querySelector('#bar'), t = b?.firstChild, field = b?.closest('.pill');
  if (!t || !field || !field.getClientRects().length) return null;
  const shown = t.data, unit = field.querySelector('span'), edge = field.getBoundingClientRect().right;
  const right = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().right; };
  let worst = [Infinity, '', 0], n = 0;
  for (let bar = 1; bar <= 100; bar++) for (let beat = 1; beat <= (bar < 100 ? 4 : 1); beat++) {
    t.data = bar < 100 ? `${bar}.${beat}` : `${bar}`;
    const room = edge - Math.max(right(b), right(unit));
    n++;
    if (room < worst[0]) worst = [room, t.data, 0];
  }
  t.data = shown;
  return [worst[0], worst[1], n];
}"""

# Item 160: the app is told that it plays bar 999, then bar 1000 (the listeners of the engine's position, as in a jam), and
# may fit again. Returns the px left at bar 1000, the text, and the sizes at bar 1, 999 and 1000; a string says why not.
COUNTER_1000 = r"""async () => {
  const b = document.querySelector('#bar'), field = b?.closest('.pill'), g = window.__groovebox;
  if (!b || !field || !field.getClientRects().length) return null;
  const at = async (bar) => {  // a jam that plays beside this check says its own bar in between: then once more
    for (let i = 0; i < 40; i++) {
      for (const fn of g.listeners) fn({ ...g.position(), playing: true, bar: bar - 1, step: 5 });
      for (let k = 0; k < 3; k++) await new Promise((r) => requestAnimationFrame(r));
      if (b.textContent === (bar < 100 ? `${bar}.2` : `${bar}`)) return parseFloat(getComputedStyle(b).fontSize);
    }
    throw new Error(`the counter does not show bar ${bar} but "${b.textContent}"`);
  };
  try {
    const one = await at(1), last = await at(999), px = await at(1000);
    const t = b.firstChild, shown = t.data, unit = field.querySelector('span'), edge = field.getBoundingClientRect().right;
    const right = (n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().right; };
    let worst = [Infinity, ''];
    for (const text of [shown, ...Array.from({ length: 10 }, (_, d) => String(d).repeat(4))]) {
      t.data = text;
      const room = edge - Math.max(right(b), right(unit));
      if (room < worst[0]) worst = [room, text];
    }
    t.data = shown;
    return [...worst, one, last, px];
  } catch (e) {
    return String(e.message ?? e);
  } finally {
    for (const fn of g.listeners) fn(g.position());
    for (let k = 0; k < 3; k++) await new Promise((r) => requestAnimationFrame(r));
  }
}"""


counter_texts = [0]  # the texts of the counter read in this walk
counter_1000: set = set()  # the sizes, text scales and modes at which it was read at bar 1000: the header is the same on each tab


def read(page, found: dict, where: str, sizes: list, scales=SCALES) -> int:
    """Measures the screen shown at each size and text scale. `found`: (kind, control, what) -> the places."""
    n = 0
    for w, h in sizes:
        page.set_viewport_size({"width": w, "height": h})
        for k in scales:
            page.evaluate(SCALE, k)
            for kind, who, what in page.evaluate(MEASURE, {"scale": k, "cutOnly": k > 1.2}):
                found.setdefault((kind, who), []).append(f"{w}x{h} x{k:g} {where}: {what}")
            counter = page.evaluate(COUNTER)
            counter_texts[0] += counter[2] if counter else 0
            if counter and counter[0] < -0.5:
                found.setdefault(("counter", "#bar"), []).append(f"{w}x{h} x{k:g} {where}: \"{counter[1]}\" passes its field's edge by {-counter[0]:.1f} px")
            place = (w, h, k, page.evaluate("document.querySelector('[data-appmode].on')?.dataset.appmode"))
            late = page.evaluate(COUNTER_1000) if counter and place not in counter_1000 else None
            if isinstance(late, str):
                found.setdefault(("counter", "#bar"), []).append(f"{w}x{h} x{k:g} {where}: {late}")
            elif late:
                counter_1000.add(place)
                room, text, one, last, px = late
                if room < -0.5:
                    found.setdefault(("counter", "#bar"), []).append(f"{w}x{h} x{k:g} {where}: \"{text}\" passes its field's edge by {-room:.1f} px")
                if one != last:
                    found.setdefault(("counter", "#bar"), []).append(f"{w}x{h} x{k:g} {where}: {last} px at bar 999, not the {one} px of bar 1")
                if "TEXTROOM_SIZES" in os.environ:
                    print(f"  {place}: bar 1 {one} px, bar 1000 {px} px, \"{text}\" leaves {room:.1f} px")
            n += 1
    return n


def pages_of(page) -> list:
    return page.evaluate("[...document.querySelectorAll('.pager [data-page]')].filter(e => e.getClientRects().length).map(e => e.dataset.page)")


def walk_text_room(page, failures: list) -> dict:
    """Every tab and page in both modes, the sheets and the desk's panels; leaves the phone at 390 x 844 on Play."""
    found: dict = {}
    counter_texts[0] = 0
    counter_1000.clear()
    n = 0
    for sizes, tabs in ((PHONES, TABS), *(([t], ["harmony", *TABS[1:]]) for t in TABLETS)):
        page.evaluate(SCALE, 1)
        page.set_viewport_size(dict(zip(("width", "height"), sizes[-1])))
        time.sleep(0.4)
        for mode in ("simple", "advanced"):
            page.click(f'[data-appmode="{mode}"]')
            for tab in tabs:
                page.click(f'[data-tab="{tab}"]')
                time.sleep(0.1)
                modes = [f'[data-mode="{tab}:{m}"]' for m in ("generative", "arp", "pad", "drone")] if tab.startswith("layer") else [None]
                for m in modes:
                    if m:
                        page.click(m)
                        time.sleep(0.05)
                    for pg in pages_of(page) or [None]:
                        if pg:
                            page.click(f'[data-page="{pg}"]')
                        n += read(page, found, f"{mode} {tab}{' ' + m.split(':')[1][:-2] if m else ''}{' ' + pg if pg else ''}", sizes)
                        page.evaluate(SCALE, 1)
                        page.set_viewport_size(dict(zip(("width", "height"), sizes[-1])))
                if m:
                    page.click(modes[0])
        page.click('[data-appmode="simple"]')
        if sizes is PHONES:
            page.click('[data-tab="play"]')
            n += read(page, found, "the header, larger text", [(320, 640), (360, 740), (375, 812), (390, 844), (412, 915), (430, 932)], (1.3,))
            n += read(page, found, "the header", [(375, 812), (430, 932)])
        for label, before, tap in (("vibe picker", [], "#new-jam"), ("songs", [], "#songs-open"), ("borrowed chords", ['[data-tab="chords"]'], "#chord-vibe"),
                                   ("section sheet", [], '[data-strip="0"]'), ("effect picker", ['[data-appmode="advanced"]', '[data-tab="drums"]', '[data-page="drums:fx"]'], '[data-fxpick="drums:0"]')):
            page.evaluate(SCALE, 1)
            page.set_viewport_size(dict(zip(("width", "height"), sizes[-1])))
            for sel in before:
                if page.locator(sel).filter(visible=True).count():
                    page.click(sel)
            page.locator(tap).first.click(delay=700 if label == "section sheet" else 0)  # a section's sheet opens on a hold
            page.wait_for_selector("[role=dialog]", timeout=5000)
            n += read(page, found, label, sizes)
            page.evaluate(SCALE, 1)
            page.keyboard.press("Escape")
            time.sleep(0.1)
            if page.locator("[role=dialog]").count():
                page.locator("[role=dialog] #section-close, [role=dialog] #songs-close, [role=dialog] [aria-pressed=true], [role=dialog] .on").first.click()
                page.wait_for_selector("[role=dialog]", state="detached", timeout=5000)
        page.click('[data-appmode="simple"]')
    page.evaluate(SCALE, 1)
    page.set_viewport_size({"width": 390, "height": 844})
    if not counter_texts[0]:
        failures.append("text room, counter: the bar counter was not read once")
    if not counter_1000:
        failures.append("text room, counter: the bar counter was not read at bar 1000")
    for (kind, who), places in found.items():
        failures.append(f"text room, {kind}: {who}: {places[0]}" + (f" (and {len(places) - 1} more)" if len(places) > 1 else ""))
    print(f"text room: {n} readings, normal and larger text, the counter at bar 1000 in {len(counter_1000)}; {len(found)} controls without it")
    return found


def main() -> int:
    from playwright.sync_api import sync_playwright

    from shots import BAG_SEED, close_picker
    root = sys.argv[1]
    server = subprocess.Popen([sys.executable, "-m", "http.server", os.environ.get("TEXTROOM_PORT", "4193"), "--directory", root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    failures: list = []
    try:
        with sync_playwright() as p:
            chrome = "/usr/bin/google-chrome"
            kwargs = {"executable_path": chrome} if os.path.exists(chrome) else {}
            page = p.chromium.launch(args=["--no-sandbox"], **kwargs).new_page(viewport={"width": 412, "height": 915})
            page.add_init_script(BAG_SEED)
            page.goto(f"http://localhost:{os.environ.get('TEXTROOM_PORT', '4193')}/index.html")
            page.wait_for_function("!!window.__groovebox")
            close_picker(page)
            found = walk_text_room(page, failures)
    finally:
        server.terminate()
    if "--json" in sys.argv:
        with open(sys.argv[sys.argv.index("--json") + 1], "w") as fh:
            json.dump([{"kind": k, "control": c, "places": v} for (k, c), v in found.items()], fh, indent=1)
    for f in failures:
        print(" -", f)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
