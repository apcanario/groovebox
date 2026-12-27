#!/usr/bin/env python3
"""The frame walk (P1): every tab and page, in both modes, at 360 x 640 and 412 x 915, with a screenshot
of each into shots/ (not committed). At every screen it checks the no-scroll rules of spec 8.6:

- the document does not scroll, and no tab body, page or sheet holds more than it shows;
- no control is cut off (outside the viewport or outside a clipping parent);
- no tile, chip, button, dial or pill has text that wraps, clips or overflows, or is drawn under 10 px;
- one row of sections, and the strip and transport bar directly above the tab bar, in the same place on every tab;
- no control under 48 px on either side (SMALL, shared with tools/smoke.py).

Screenshots left from an earlier run are deleted first, so shots/ holds only the current build.

After the walk, the live walk (P10c M5) loads Ambient and saves, at both sizes, Morph on, the Morph page with Sections
off and on, the Drop page and DROP in build, on and wind-down (LIVE_SCREENS); a missing one fails the run.

F2: the kick quadrant (walk_kick_pad) at 360 x 640, 412 x 915, 800 x 1280 and 1280 x 800 in both modes: one on the
Drums panel, at least 48 px a side, its words on one line inside it, and DROP and Morph unmoved while it is opened and
dragged; the smoke's kick part runs it too, without screenshots.

T1: the tablet walk (walk_tablet) saves six tablet sizes in both modes: the desk at 1280 x 800, 1024 x 768 and 880 x 620
and the dock at 800 x 1280, 768 x 1024 and 600 x 960, every rail panel and page, with the same checks and the layout's own (DESK,
DOCK); the smoke's core part runs it too, without screenshots.

F1: before the frame walk, the vibe picker (walk_picker) at 360 x 640, 412 x 915, 800 x 1280 and 1280 x 800: no scroll,
no tile under 48 px, no label wrapped or overflowing, the top group first, More's other group checked the same.

tools/smoke.py runs the same walk (without screenshots) while the transport plays.

F1 review E1: the launch bag is seeded (bag_seed), and the walks run on the default song opened from Songs, so a run
is the same every time. SHOTS_LAUNCH=<vibe id> runs them on that vibe's launch jam instead.

C55b (N1 slice d): last, the lab walk (walk_lab_shots): `#lab` at 360 x 640 and (W5) 1280 x 800, the short round
(the default) and rounds 2 and 1, top, first pair or vibe and end, and Copy results' fallback box; no control under 48 px, no lab label overflowing or wrapped. `--lab` runs it alone.

Usage: python3 tools/shots.py [dist] [out_dir] [--lab]    (builds first: npm run build)
Exits 1 on any failure.
"""
import math
import os
import re
import subprocess
import sys
import time

SIZES = [(360, 640), (412, 915)]
TABS = ["play", "chords", "drums", "bass", "synth", "layer1", "layer2", "mix"]
LAYER_MODES = ["generative", "arp", "pad", "drone"]
# Lead styles the frame walk shows (P6): all five, Pulse with its own page.
LEAD_WALK = ["hook", "phrase", "roll", "drift", "pulse"]

# Every visible control, with its size; anything under 48 px on either side is a failure.
SMALL = """() => {
  const bad = [];
  for (const el of document.querySelectorAll('button, a, input, [role=slider], [role=switch], [role=group]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.width < 47.5 || r.height < 47.5)
      bad.push(`${el.tagName.toLowerCase()}.${el.className} ${JSON.stringify(el.dataset)} ${r.width.toFixed(0)}x${r.height.toFixed(0)}`);
  }
  return bad;
}"""

# Must match FIT_CONTROLS in src/ui/fit.ts.
CHECK = r"""() => {
  const bad = [];
  const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
  const se = document.scrollingElement;
  if (se.scrollHeight > vh + 1 || se.scrollWidth > vw + 1) bad.push(`document scrolls: ${se.scrollWidth}x${se.scrollHeight} in ${vw}x${vh}`);
  const name = (el) => `${el.tagName.toLowerCase()}.${String(el.className).trim().replace(/\s+/g, '.')} ${JSON.stringify(el.dataset)} "${(el.textContent || '').trim().slice(0, 24)}"`;
  const shown = (el) => el.getClientRects().length > 0;
  // Boxes that must hold what they contain (the saved-songs list is the one thing that scrolls).
  for (const el of document.querySelectorAll('html, body, #app, .shell, .body, .body section, .page, .sheet, .tabs, .hdr, .top, .secs')) {
    if (!shown(el)) continue;
    if (el.scrollHeight > el.clientHeight + 1) bad.push(`content does not fit: ${name(el)} ${el.scrollHeight} > ${el.clientHeight}`);
    const oy = getComputedStyle(el).overflowY;
    if (oy === 'auto' || oy === 'scroll') bad.push(`scrolls: ${name(el)}`);
  }
  // Controls: on screen, not clipped by a parent.
  const CONTROLS = 'button, a, input, [role=slider], [role=switch], [role=group], .pill, .dial, .send, .meter, .tile';
  for (const el of document.querySelectorAll(CONTROLS)) {
    if (!shown(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.left < -0.5 || r.top < -0.5 || r.right > vw + 0.5 || r.bottom > vh + 0.5) {
      bad.push(`control cut off by the screen: ${name(el)} at ${r.left.toFixed(0)},${r.top.toFixed(0)}..${r.right.toFixed(0)},${r.bottom.toFixed(0)}`);
      continue;
    }
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (p.closest('.songlist') && p.classList.contains('songlist')) break;
      const cs = getComputedStyle(p);
      // A fixed layer (a sheet's shade, such as the effect picker's, made inside a page) is laid over the screen:
      // the boxes it sits in do not clip it.
      if (cs.position === 'fixed') break;
      if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const q = p.getBoundingClientRect();
      if (r.left < q.left - 0.5 || r.right > q.right + 0.5 || r.top < q.top - 0.5 || r.bottom > q.bottom + 0.5) {
        bad.push(`control cut off by ${name(p)}: ${name(el)}`);
        break;
      }
    }
  }
  // Text on every tile, chip, button, dial and pill: one line, inside its edge, at least 10 px.
  for (const c of document.querySelectorAll('button, .pill, .dial, .dial .val, .send, .meter, .tile, .sheet h2')) {
    if (!shown(c)) continue;
    const box = c.getBoundingClientRect();
    if (c.scrollWidth > c.clientWidth + 0.5) bad.push(`text overflows ${name(c)}: ${c.scrollWidth} > ${c.clientWidth}`);
    const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.textContent.trim() || !shown(n.parentElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const rects = [...range.getClientRects()].filter((q) => q.width > 0);
      if (!rects.length) continue;
      const tops = new Set(rects.map((q) => Math.round(q.top)));
      if (tops.size > 1) bad.push(`text wraps in ${name(c)}: "${n.textContent.trim()}"`);
      const u = range.getBoundingClientRect();
      if (u.left < box.left - 0.5 || u.right > box.right + 0.5 || u.top < box.top - 0.5 || u.bottom > box.bottom + 0.5)
        bad.push(`text passes the edge of ${name(c)}: "${n.textContent.trim()}"`);
      const px = parseFloat(getComputedStyle(n.parentElement).fontSize);
      if (px < 9.99) bad.push(`text under 10 px (${px}) in ${name(c)}: "${n.textContent.trim()}"`);
    }
  }
  // The frame: one row of sections; strip, transport and tab bar stacked at the bottom.
  if (document.querySelectorAll('.secs').length !== 1) bad.push(`${document.querySelectorAll('.secs').length} section rows`);
  const strip = document.querySelector('.secs'), top = document.querySelector('.top'), tabs = document.querySelector('.tabs');
  const body = document.querySelector('.body'), hdr = document.querySelector('.hdr');
  if (strip && top && tabs && body && hdr) {
    const s = strip.getBoundingClientRect(), t = top.getBoundingClientRect(), b = tabs.getBoundingClientRect();
    const m = body.getBoundingClientRect(), h = hdr.getBoundingClientRect();
    if (!(h.bottom <= m.top + 0.5 && m.bottom <= s.top + 0.5 && s.bottom <= t.top + 0.5 && t.bottom <= b.top + 0.5))
      bad.push('frame order is not header, content, strip, transport, tab bar');
    if (t.top - s.bottom > 12 || b.top - t.bottom > 12) bad.push(`strip and transport are not directly above the tab bar (${(t.top - s.bottom).toFixed(0)}, ${(b.top - t.bottom).toFixed(0)} px apart)`);
    if (Math.abs(b.bottom - vh) > 1) bad.push(`tab bar is not at the bottom (${b.bottom} of ${vh})`);
  }
  return bad;
}"""

# T2 slice c: an XY pad's axis names stay clear of its value readout (the narrow Drums pad on the desk once drew
# "Resonance" under it). Any overlap of a shown name's box with the readout's box fails.
XY_CLEAR = r"""() => {
  const bad = [];
  for (const xy of document.querySelectorAll('.xy')) {
    const rv = xy.querySelector('.rv');
    if (!rv || !xy.getClientRects().length) continue;
    const a = rv.getBoundingClientRect();
    for (const l of xy.querySelectorAll('.lx, .ly')) {
      const b = l.getBoundingClientRect();
      if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5)
        bad.push(`the XY pad's "${l.textContent.trim()}" sits under its readout "${rv.textContent.trim()}"`);
    }
    // Item 176: on an Advanced Layer tab the readout is in the top right corner, clear of the dot's first place.
    const q = xy.getBoundingClientRect();
    if (xy.closest('.layertab.adv') && (a.top - q.top > 16 || q.right - a.right > 16))
      bad.push(`the XY pad's readout "${rv.textContent.trim()}" is not in the top right corner`);
  }
  return bad;
}"""

# Words Simple never shows (spec 8.1: plain words only): synth, generator and scale terms and abbreviations.
JARGON = ["Cutoff", "Resonance", "Euclid", "Envelope", "Env amt", "Filt env", "Attack", "Decay", "Release", "Sustain", "Hz",
          "Lock", "Hits", "Rotate", "Tension", "Density", "Detune", "Saw", "Tri", "4/4", "Filter", "DnB", "Saturate",
          "Major", "Minor", "Dorian", "Phrygian", "Degree"]

# Simple's visible words, line by line (the body, any sheet, the header and the transport), and any chord tile
# whose text is a lone digit 1 to 7: a scale degree by another name (P2 review E2, S4).
SIMPLE_TEXT = r"""() => {
  const lines = document.body.innerText.split('\n').map((t) => t.trim()).filter(Boolean);
  const degrees = [...document.querySelectorAll('.chordtab .degree, .chordtab .step')]
    .filter((el) => el.getClientRects().length && el.innerText.split('\n').some((t) => /^[1-7]$/.test(t.trim())))
    .map((el) => `${el.className} "${el.innerText.trim()}"`);
  return { lines, degrees };
}"""


# T2 review S3: the controls a tab body shows, one key each: the first data attribute that names the control
# (name=value), else its id. A fader and a Levels dial are the same control (fader=level:x is dial=level:x); a picker
# paged behind More counts once by its name; the phone's sequencer view (its voice, its view and its eight-step cells)
# is a view of the sixteen-step grid the whole Drums shows, the drum sound picker sits behind its Sound button, with
# the drums' filter pad (D1, item 018; the tablet walk opens that sheet and reads what is in it), and the phone's slot chips
# (which slot its FX page shows) are the whole panel's two slots.
CONTROL_KEYS = r"""() => {
  const body = document.querySelector('.shell .inst .body') || document.querySelector('.shell > .body');
  if (!body) return [];
  const skip = new Set(['value', 'pageOf', 'grp', 'shown', 'meter', 'page']);
  const paged = new Set([...body.querySelectorAll('[data-more]')].map((e) => e.dataset.more));
  const drums = !!body.querySelector('[data-whole="drums"], [data-page="drums:beat"]');
  const out = new Set();
  for (const el of body.querySelectorAll('button, a, input, [role=slider], [role=switch], [role=group]')) {
    // T3: a tablet has the punch pads over its pads, not in the Mix panel (the punch walk checks them there).
    if (!el.getClientRects().length || el.closest('.pager') || el.closest('.punchpads')) continue;
    const k = Object.keys(el.dataset).find((n) => !skip.has(n));
    let key = k ? `${k}=${el.dataset[k]}` : el.id ? `#${el.id}` : null;
    if (!key) continue;
    if (k === 'fader') key = `dial=${el.dataset[k]}`;
    if (k === 'seq') key = 'seq=*';
    if (k && paged.has(k)) key = `${k}=*`;
    if (k === 'step' || k === 'voice' || k === 'seqview') key = 'drum sequencer';
    if (k === 'step16') key = 'drum sequencer';
    // The phone's slot chips choose which effect slot its FX page shows; the whole panel shows both slots' pickers.
    if (k === 'fxslot') key = `fxpick=${el.dataset[k]}`;
    if (drums && (key === '#drums-sound' || k === 'patch' || key === 'more=patch')) key = 'drum sound';
    out.add(key);
  }
  return [...out].sort();
}"""

# Keys of the Advanced phone panels (412 x 915), by tab, or tab:mode for a layer, gathered by the frame walk.
PHONE_KEYS: dict = {}


def panel_group(label: str):
    """The panel an Advanced frame-walk label shows: 'drums', or 'layer1:arp' for a layer in a mode; None otherwise."""
    parts = label.split("-")
    if len(parts) < 2 or parts[0] != "advanced" or parts[1] not in ("chords", "drums", "bass", "synth", "layer1", "layer2", "mix"):
        return None
    if parts[1] in ("layer1", "layer2"):
        return f"{parts[1]}:{parts[2]}" if len(parts) > 2 else None
    return parts[1]


def simple_words(page) -> list:
    """What on the screen Simple must not show: Advanced words, and chord tiles numbered as degrees."""
    got = page.evaluate(SIMPLE_TEXT)
    bad = [f"shows the word {w!r}" for w in JARGON if any(t == w or t.startswith(w + " ") for t in got["lines"])]
    return bad + [f"a chord tile shows a degree: {d}" for d in got["degrees"]]


# The strip's bottom and the transport bar's top (the Simple Play tab's strip is taller, upwards).
FRAME_Y = """() => [Math.round(document.querySelector('.secs').getBoundingClientRect().bottom), Math.round(document.querySelector('.top').getBoundingClientRect().top)]"""


# Bundle 7b player (C26): on every tab, every page chip's label sits inside the chip's padding (the CHECK allows 0.5 px
# past the edge, unchanged); the Mix tab's row also at one text size (MIX_CHIPS below).
# GR-12 (C71 M1): a page with one group label does not say the word of its page tab again (two labels tell groups apart).
# On the phone: a tablet's pages keep their labels, as the rules of src/style.css say (.shell:not(.tablet)).
PAGE_CHIPS = r"""() => {
  const bad = [];
  const shown = (e) => e.getClientRects().length > 0;
  const tab = [...document.querySelectorAll('.pager button.on')].find(shown);
  const labels = [...document.querySelectorAll('.page .glabel .gl')].filter(shown).map((e) => e.textContent.trim());
  if (tab && !document.querySelector('.shell.tablet') && labels.length === 1 && tab.textContent.trim().split(' · ')[0] === labels[0]) bad.push(`the group label "${labels[0]}" repeats the page tab above it`);
  for (const c of [...document.querySelectorAll('.pager button')].filter((c) => c.getClientRects().length)) {
    const cs = getComputedStyle(c), r = c.getBoundingClientRect();
    const inL = r.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
    const inR = r.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight);
    for (const s of c.querySelectorAll('span')) {
      const range = document.createRange();
      range.selectNodeContents(s);
      const t = range.getBoundingClientRect();
      if (t.width && (t.left < inL || t.right > inR))
        bad.push(`page chip "${s.textContent.trim()}" is closer than its padding to the chip edge (${(t.left - inL).toFixed(1)} px left, ${(inR - t.right).toFixed(1)} px right)`);
    }
  }
  return bad;
}"""


# P10c S1 (C23): the Mix tab's page chips. Every label sits inside its chip's padding (not on the border: the CHECK
# above allows 0.5 px past the edge, unchanged), and the whole row draws at one text size.
MIX_CHIPS = r"""() => {
  const bad = [];
  const chips = [...document.querySelectorAll('.mixtab .pager button')].filter((c) => c.getClientRects().length);
  const sizes = new Map();
  for (const c of chips) {
    const cs = getComputedStyle(c), r = c.getBoundingClientRect();
    const inL = r.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
    const inR = r.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight);
    for (const s of c.querySelectorAll('span')) {
      const range = document.createRange();
      range.selectNodeContents(s);
      const t = range.getBoundingClientRect();
      if (!t.width) continue;
      const word = s.textContent.trim();
      sizes.set(word, getComputedStyle(s).fontSize);
      if (t.left < inL || t.right > inR)
        bad.push(`Mix chip label "${word}" is closer than its padding to the chip edge (${(t.left - inL).toFixed(1)} px left, ${(inR - t.right).toFixed(1)} px right)`);
    }
  }
  if (new Set(sizes.values()).size > 1) bad.push(`Mix chips at more than one text size: ${[...sizes].map(([w, s]) => w + ' ' + s).join(', ')}`);
  return bad;
}"""

# P10c M4 (C23): on the Simple Mix tab's Master page the Morph speed dial shares its row with another dial.
MORPH_SPEED_ROW = r"""() => {
  const m = document.querySelector('.mixtab [data-dial="morphSpeed"]');
  if (!m) return ['no Morph speed dial on the Simple Mix Master page'];
  const top = m.getBoundingClientRect().top;
  const others = [...document.querySelectorAll('.mixtab .dial')].filter((d) => d !== m && Math.abs(d.getBoundingClientRect().top - top) < 1);
  return others.length ? [] : ['the Morph speed dial sits alone on its row of the Simple Mix Master page'];
}"""


# P10d (C23 M1): where DROP and Morph sit on the Play tab, and what is around them. The tab's content (the grid or the
# vibe control) starts under the header, its bottom (the grid or the lanes) sits on DROP's row, and DROP's row on the strip.
PLAY_PLACE = r"""() => {
  const r = (s) => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.getBoundingClientRect() : null; };
  const d = r('#drop'), m = r('#morph'), hdr = r('.hdr'), secs = r('.secs');
  // F5: with the harmony pad shown, the pad stands where the lanes or the grid stood.
  const top = r('.playtab .grid') || r('.playtab .vibectl') || r('.playtab .hpad'), low = r('.playtab .grid') || r('.playtab .nowlist') || r('.playtab .hpad');
  if (!d || !m || !hdr || !secs || !top || !low) return null;
  return { drop: d.top, morph: m.top, dropBottom: d.bottom, hdr: hdr.bottom, first: top.top, last: low.bottom, strip: secs.top };
}"""


# L2 slice b (C71 E1, bundle 22 player): on the phone's Play tab nothing overlaps: every lane, label block, cell or pad
# part ends above DROP's row, the vibe control above the lanes, DROP's row above the strip; and DROP's and Morph's
# words are not cut. A separate check: PLAY_PLACE stays as it is.
PLAY_OVERLAP = r"""() => {
  const out = [];
  const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const box = (s) => { const e = document.querySelector(s); return e && vis(e) ? e.getBoundingClientRect() : null; };
  const row = box('.playtab .droprow'), secs = box('.secs'), vc = box('.playtab .vibectl');
  if (!row || !secs) return out;
  const parts = [...document.querySelectorAll('.playtab .nowlist > *, .playtab .grid > *, .playtab .hpad > *')].filter(vis);
  for (const e of parts) {
    const r = e.getBoundingClientRect();
    if (r.height < 1) continue;
    const name = e.dataset.row || e.dataset.cell || e.className || e.tagName;
    if (r.bottom > row.top + 0.5) out.push(`${name} ends at ${r.bottom.toFixed(1)} px, under DROP's row's top at ${row.top.toFixed(1)}`);
    if (vc && r.top < vc.bottom - 0.5) out.push(`${name} starts at ${r.top.toFixed(1)} px, inside the vibe control (to ${vc.bottom.toFixed(1)})`);
  }
  if (row.bottom > secs.top + 0.5) out.push(`DROP's row ends at ${row.bottom.toFixed(1)} px, under the strip's top at ${secs.top.toFixed(1)}`);
  for (const s of ['#drop', '#morph']) {
    const e = document.querySelector(s);
    if (!e) continue;
    for (const t of e.querySelectorAll('b, span, small')) {
      if (!vis(t) || !t.textContent.trim()) continue;
      const r = t.getBoundingClientRect(), b = e.getBoundingClientRect();
      if (r.bottom > b.bottom + 0.5 || r.right > b.right + 0.5 || r.top < b.top - 0.5 || t.scrollWidth > t.clientWidth + 0.5)
        out.push(`${s}: "${t.textContent.trim()}" is cut`);
    }
  }
  return out;
}"""


# F5 (spec 10.4, Done-when): the harmony pad's wide lanes, their count and the shortest one's height, measured by the
# walks (HARMONY_SIZES). Slice c: a wide lane under 48 px fails the run at every size but a phone under Pedro's floor
# (HARMONY_FLOOR, a Samsung S25+ class screen, 384 x 832 CSS px): 360 x 640 is printed, not held to it.
HARMONY_LANES = r"""() => {
  const ws = [...document.querySelectorAll('.hpad .hlane.wide')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().height);
  return { wide: ws.length, min: ws.length ? Math.min(...ws) : null };
}"""
HARMONY_SIZES: list = []
HARMONY_FLOOR = (384, 832)


def harmony_failures(sizes: list) -> list[str]:
    """F5 slice c: every measured pad has wide lanes, each at least 48 px, unless the viewport is a phone under the floor."""
    out = []
    for where, m in sizes:
        w, h = (int(x) for x in where.split(" ")[0].split("x"))
        if w < 600 and (w < HARMONY_FLOOR[0] or h < HARMONY_FLOOR[1]):
            continue
        if not m or not m["wide"]:
            out.append(f"harmony pad {where}: no wide lane measured")
        elif m["min"] < 48:
            out.append(f"harmony pad {where}: a wide lane is {m['min']:.1f} px tall, under 48 px (spec 10.4, F5 Done-when)")
    return out


# F6 slice c (spec 10.6, F6 Done-when): at the Y700's viewport every performing control (the harmony pad's wide lanes,
# the punch pads, the section pads, DROP) measures at least 10 mm on its short side by the stored pixels per millimetre,
# and its centre lies inside the reach arc of its side (a quarter disc on that side's bottom corner; a control belongs to
# the half its centre is in). The figures are src/ui/size.ts's, read from the source (perform_config), never restated.
PERFORM_MM = r"""() => {
  const out = [], box = (name, e, mm = true, fail = true) => { if (!e.getClientRects().length) return; const b = e.getBoundingClientRect();
    out.push({ name, w: b.width, h: b.height, x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2, mm, fail }); };
  document.querySelectorAll('.shell .hpad .hlane.wide').forEach((e, i) => box(`wide lane ${i + 1}`, e));
  document.querySelectorAll('.shell .punchpads [data-punch]').forEach((e) => box(`punch pad ${e.dataset.punch}`, e));
  document.querySelectorAll('.shell .secs [data-strip]').forEach((e) => box(`section pad ${+e.dataset.strip + 1}`, e));
  document.querySelectorAll('.shell #drop').forEach((e) => box('DROP', e));
  // F6 review S2 (spec 10.6, "nothing a thumb must hit while playing"): reach, not 10 mm, for Morph, Play and the
  // harmony pad's follow chips with Latch; the grid's pads are measured and printed (docs/reviews/F6.md, Open).
  document.querySelectorAll('.shell .deck .tog.morph').forEach((e) => box('Morph', e, false));
  document.querySelectorAll('.shell .deck #play').forEach((e) => box('Play', e, false));
  document.querySelectorAll('.shell .hchips .chip').forEach((e) => box(`chip ${e.textContent.trim()}`, e, false));
  document.querySelectorAll('.shell .deskgrid [data-cell]').forEach((e) => box(`grid pad ${e.dataset.cell}`, e, false, false));
  return { vw: document.documentElement.clientWidth, vh: document.documentElement.clientHeight, controls: out,
           sections: window.__groovebox.getSong().sections.length };
}"""
# F6 review M2: every section pad of the song (counted in the page as "sections"), at least a triad's three wide lanes.
PERFORM_KINDS = {"wide lane": 3, "punch pad": 6, "section pad": "sections", "DROP": 1, "Morph": 1, "Play": 1, "chip": 6}
SIZE_TS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "ui", "size.ts")


def perform_config(path: str = SIZE_TS) -> dict:
    """The stored Y700 figures of src/ui/size.ts: viewport, screen's long side, each thumb's reach, the 10 mm rule, the
    punch column's least width."""
    with open(path) as fh:
        src = fh.read()

    def num(pat: str) -> float:
        m = re.search(pat, src)
        if not m:
            raise SystemExit(f"src/ui/size.ts: no match for {pat}")
        return float(m.group(1))

    vw = num(r"Y700_VIEWPORT = \{ w: (\d+(?:\.\d+)?), h: \d+")
    vh = num(r"Y700_VIEWPORT = \{ w: \d+(?:\.\d+)?, h: (\d+(?:\.\d+)?)")
    long_mm = num(r"Y700_LONG_MM = (\d+(?:\.\d+)?);")
    return {
        "viewport": (int(vw), int(vh)),
        "ppmm": max(vw, vh) / long_mm,
        "reach_mm": {"left": num(r"Y700_REACH_MM = \{ left: (\d+(?:\.\d+)?)"), "right": num(r"Y700_REACH_MM = \{ left: \d+(?:\.\d+)?, right: (\d+(?:\.\d+)?)")},
        "min_mm": num(r"PERFORM_MIN_MM = (\d+(?:\.\d+)?);"),
        "column_w": int(num(r"DESK_PUNCH_COLUMN_MIN_W = (\d+);")),
    }


def perform_mm_failures(m: dict, cfg: dict) -> list[str]:
    """PERFORM_MM's reading `m` against the stored figures: each control's short side at least 10 mm (the least whole px,
    as performMinPx), its centre inside its side's arc, and every kind present (six punch pads)."""
    out = []
    ppmm, vw, vh = cfg["ppmm"], m["vw"], m["vh"]
    need = math.ceil(cfg["min_mm"] * ppmm - 1e-9)
    for kind, least in PERFORM_KINDS.items():
        least = m.get("sections", 1) if least == "sections" else least
        got = sum(1 for c in m["controls"] if c["name"] == kind or c["name"].startswith(kind + " "))
        if got < least:
            out.append(f"PERFORM_MM: {got} {kind} measured, not at least {least}")
    for c in m["controls"]:
        if not c.get("fail", True):
            continue
        short = min(c["w"], c["h"])
        if c.get("mm", True) and short < need - 0.05:
            out.append(f"PERFORM_MM: {c['name']} is {short:.1f} px on its short side, needs {need} px (10 mm at {ppmm:.3f} px/mm)")
        side, d, r = perform_reach(c, m, cfg)
        if d > r + 1e-6:
            out.append(f"PERFORM_MM: {c['name']}'s centre is {d:.0f} px from the {side} corner, outside the {side} thumb's reach ({r:.0f} px)")
    return out


def perform_reach(c: dict, m: dict, cfg: dict) -> tuple:
    """A control's side (the half its centre is in), its centre's distance from that side's bottom corner and the arc."""
    vw, vh = m["vw"], m["vh"]
    side = "left" if c["x"] < vw / 2 else "right"
    r = cfg["reach_mm"][side] * max(vw, vh) / (max(cfg["viewport"]) / cfg["ppmm"])
    return side, math.hypot(c["x"] - (0 if side == "left" else vw), c["y"] - vh), r


def perform_mm_outside(m: dict, cfg: dict) -> list[str]:
    """The measured controls PERFORM_MM prints and does not fail (the grid's pads) whose centre is out of reach."""
    out = []
    for c in m["controls"]:
        if c.get("fail", True):
            continue
        side, d, r = perform_reach(c, m, cfg)
        if d > r + 1e-6:
            out.append(f"{c['name']} {d:.0f} px from the {side} corner (arc {r:.0f} px)")
    return out


def perform_mm_selftest(cfg: dict | None = None) -> list[str]:
    """PERFORM_MM against known boxes at the Y700 viewport: a desk that passes, then the same with one control a pixel
    under 10 mm, one centre out of reach and a punch pad missing, each of which must fail; and shots' punch column width
    equal to size.ts's. Returns what it got wrong."""
    cfg = cfg or perform_config()
    vw, vh = cfg["viewport"]
    need = math.ceil(cfg["min_mm"] * cfg["ppmm"] - 1e-9)
    ok = [{"name": f"punch pad {p}", "w": need, "h": need, "x": 12 + need / 2, "y": vh - 8 - need / 2 - i * (need + 2)} for i, p in enumerate(PUNCH_ORDER)]
    ok += [{"name": "section pad 1", "w": 92, "h": need, "x": 138, "y": vh - 112}, {"name": "DROP", "w": 79, "h": need, "x": 131, "y": vh - 42},
           {"name": "Morph", "w": 88, "h": need, "x": 136, "y": vh - 42, "mm": False}, {"name": "Play", "w": 56, "h": 52, "x": 200, "y": vh - 42, "mm": False}]
    ok += [{"name": f"wide lane {i + 1}", "w": 266, "h": need, "x": vw - 203, "y": vh - 100 - i * need} for i in range(3)]
    ok += [{"name": f"chip {i}", "w": 68, "h": 48, "x": vw - 46 - i * 70, "y": vh - 32, "mm": False} for i in range(6)]
    wrong = []
    desk = {"vw": vw, "vh": vh, "sections": 1}
    if perform_mm_failures(dict(desk, controls=ok), cfg):
        wrong.append(f"a desk at 10 mm in reach fails: {perform_mm_failures(dict(desk, controls=ok), cfg)[:2]}")
    for i, c in enumerate(ok):
        for dim in ("w", "h"):
            under = [dict(x, **({dim: need - 1} if j == i else {})) for j, x in enumerate(ok)]
            if min(under[i]["w"], under[i]["h"]) >= need or not c.get("mm", True):
                continue
            got = perform_mm_failures(dict(desk, controls=under), cfg)
            if not any(c["name"] in g and f"{need - 1}.0 px" in g and f"needs {need} px" in g for g in got):
                wrong.append(f"{c['name']} one pixel under 10 mm ({dim} {need - 1} px) passes")
    for name in ("DROP", "Morph", "Play", "chip 5"):
        far = [dict(x, **({"y": 0} if x["name"] == name else {})) for x in ok]
        if not any(f"{name}'s centre" in g for g in perform_mm_failures(dict(desk, controls=far), cfg)):
            wrong.append(f"{name} with its centre at the top edge passes the reach")
    if not perform_mm_failures(dict(desk, controls=ok[1:]), cfg):
        wrong.append("five punch pads pass")
    if not perform_mm_failures(dict(desk, controls=ok, sections=2), cfg):
        wrong.append("one section pad of a two-section song passes")
    if not perform_mm_failures(dict(desk, controls=[x for x in ok if x["name"] != "wide lane 3"]), cfg):
        wrong.append("two wide lanes pass")
    if cfg["column_w"] != PUNCH_COLUMN_MIN_W:
        wrong.append(f"shots' PUNCH_COLUMN_MIN_W {PUNCH_COLUMN_MIN_W} is not size.ts's {cfg['column_w']}")
    return wrong


def walk_opening_panel(page, failures: list) -> None:
    """F6 row bullet, review S3 (spec 10.6): a fresh launch at the Y700's viewport opens the instrument half on Harmony,
    before any rail tap; at 800 x 1280 (tablet portrait) it opens on Chords. Each in a new page of its own."""
    base = page.url.split("#")[0]
    for (w, h), size, want in (((1280, 800), "landscape", "harmony"), ((800, 1280), "portrait", "chords")):
        fresh = page.context.browser.new_page()
        fresh.add_init_script(FIXED_SONG)
        try:
            fresh.set_viewport_size({"width": w, "height": h})
            fresh.goto(base)
            got = None
            end = time.time() + 5
            while time.time() < end:
                got = fresh.evaluate("() => document.documentElement.dataset.size === %r ? (document.querySelector('.shell .inst')?.dataset.panel || null) : null" % size)
                if got:
                    break
                time.sleep(0.05)
            if got != want:
                failures.append(f"{w}x{h}: a fresh launch opens the instrument half on {got!r}, not {want!r}")
            else:
                print(f"opening panel {w}x{h}: {got}")
        finally:
            fresh.close()


def walk_perform_mm(page, failures: list) -> None:
    """F6 Done-when (spec 10.6): at the Y700 viewport (src/ui/size.ts) with Harmony open, in Simple and Advanced, every
    performing control (wide lanes, punch pads, section pads, DROP) at least 10 mm on its short side by the stored pixels
    per millimetre and its centre inside its side's reach arc, Morph, Play and the follow chips inside it too, the grid's
    pads printed (PERFORM_MM); first the check's self-test, which must fail a control one pixel under 10 mm, then the
    opening panel of a fresh launch. Run by shots (main, after walk_tablet) and core. Leaves the phone at 390 x 844 in
    Simple on the Play tab."""
    wrong = perform_mm_selftest()
    if wrong:
        failures.append(f"PERFORM_MM self-test: {wrong[:3]}")
    walk_opening_panel(page, failures)
    cfg = perform_config()
    vw, vh = cfg["viewport"]
    page.set_viewport_size({"width": vw, "height": vh})
    if not _wait(page, "document.documentElement.dataset.size === 'landscape'", 2.0):
        failures.append(f"PERFORM_MM: {vw}x{vh} is not the desk")
    else:
        page.click('.rail [data-tab="harmony"]')
        for mode in ("simple", "advanced"):
            page.click(f'[data-appmode="{mode}"]')
            page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            m = page.evaluate(PERFORM_MM)
            for b in perform_mm_failures(m, cfg):
                failures.append(f"{vw}x{vh} {mode}: {b}")
            outside = perform_mm_outside(m, cfg)
            print(f"PERFORM_MM {vw}x{vh} {mode}: {len(m['controls'])} controls; out of reach, printed: {len(outside)} ({'; '.join(outside[:3])}{' ...' if len(outside) > 3 else ''})")
    page.click('[data-appmode="simple"]')
    page.set_viewport_size({"width": 390, "height": 844})
    _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    page.click('[data-tab="play"]')


def _settle(page) -> None:
    # Two frames: the render, then the text fit. Then every CSS transition ends (a chip's or mode button's wipe
    # takes 0.14 s), so a screenshot never catches one half done and shows a stray sliver (P2 review M8).
    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    page.evaluate("""() => Promise.race([
      Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => null))),
      new Promise((r) => setTimeout(r, 500)),
    ])""")
    time.sleep(0.05)


class Walk:
    def __init__(self, page, failures: list, out_dir: str | None):
        self.page = page
        self.failures = failures
        self.out = out_dir
        self.count = 0
        self.chips = 0
        self.frame_y: dict = {}
        self.place: dict = {}
        # T2 review S3: the frame walk gathers the phone's Advanced panel controls (PHONE_KEYS).
        self.collect = False
        # T3 slice b: Punch pages of the Mix tab checked (screen).
        self.punch = 0

    def screen(self, size: tuple, label: str) -> None:
        _settle(self.page)
        where = f"{size[0]}x{size[1]} {label}"
        for b in self.page.evaluate(CHECK):
            self.failures.append(f"{where}: {b}")
        for b in self.page.evaluate(SMALL):
            self.failures.append(f"{where}: control under 48 px: {b}")
        for b in self.page.evaluate(XY_CLEAR):
            self.failures.append(f"{where}: {b}")
        if label.startswith("simple"):
            for b in simple_words(self.page):
                self.failures.append(f"{where}: {b}")
        for b in self.page.evaluate(PAGE_CHIPS):
            self.failures.append(f"{where}: {b}")
        if "-mix" in label:
            for b in self.page.evaluate(MIX_CHIPS):
                self.failures.append(f"{where}: {b}")
        if label.endswith("-mix-punch"):
            # T3 slice b: the phone's Punch page of the Mix tab holds the six pads (walk_frame counts these).
            self.punch += 1
            for b in self.page.evaluate(PUNCH, ["page", PUNCH_ORDER]):
                self.failures.append(f"{where}: {b}")
        if label == "simple-mix-master":
            for b in self.page.evaluate(MORPH_SPEED_ROW):
                self.failures.append(f"{where}: {b}")
        if self.collect and size == (412, 915) and (g := panel_group(label)):
            PHONE_KEYS.setdefault(g, set()).update(self.page.evaluate(CONTROL_KEYS))
        if self.out:
            self.page.screenshot(path=os.path.join(self.out, f"{size[0]}x{size[1]}-{label}.png"))
        self.count += 1
        self.chip_pages(size, label)

    def chip_pages(self, size: tuple, label: str) -> None:
        """P8 (spec 8.7: every name fits its tile): a picker that pages its chips behind More is turned through every
        page, back to the first, and each page's text checked, so every beat, rhythm and patch name is drawn once."""
        names = self.page.eval_on_selector_all("[data-more]", "els => els.filter(e => e.getClientRects().length).map(e => e.dataset.more)")
        for name in names:
            sel = f'[data-more="{name}"]'
            pages = int((self.page.get_attribute(sel, "data-page-of") or "1/1").split("/")[1])
            for _ in range(pages):
                self.page.click(sel)
                _settle(self.page)
                for b in self.page.evaluate(CHECK):
                    self.failures.append(f"{size[0]}x{size[1]} {label} {name} page {self.page.get_attribute(sel, 'data-page-of')}: {b}")
                self.chips += 1

    def play_place(self, size: tuple, label: str) -> None:
        """P10d: DROP's and Morph's top edges are the same in Simple and Advanced and on every visit to the Play tab at
        this size, and there is no empty band on the tab: its content starts under the header (the body's padding) and
        reaches down to DROP's row (the gap between groups), and DROP's row sits on the strip."""
        _settle(self.page)
        where = f"{size[0]}x{size[1]} {label}"
        f = self.page.evaluate(PLAY_PLACE)
        if not f:
            self.failures.append(f"{where}: no DROP and Morph on the Play tab")
            return
        first = self.place.setdefault(size, (f, label))
        for k, name in (("drop", "DROP"), ("morph", "Morph")):
            if abs(f[k] - first[0][k]) > 0.5:
                self.failures.append(f"{where}: {name}'s top edge is at {f[k]:.1f} px, but at {first[0][k]:.1f} px on {first[1]}")
        if f["first"] - f["hdr"] > 8.5:
            self.failures.append(f"{where}: an empty band of {f['first'] - f['hdr']:.0f} px between the header and the Play tab's content")
        if not 0 <= f["drop"] - f["last"] <= 10.5:
            self.failures.append(f"{where}: {f['drop'] - f['last']:.0f} px between the grid or the lanes and DROP (0 to 10)")
        if abs(f["strip"] - f["dropBottom"]) > 0.5:
            self.failures.append(f"{where}: DROP's row is not on the strip ({f['strip'] - f['dropBottom']:.0f} px between them)")
        for x in self.page.evaluate(PLAY_OVERLAP):
            self.failures.append(f"{where}: overlap: {x}")

    def frame_check(self, size: tuple, label: str) -> None:
        y = tuple(self.page.evaluate(FRAME_Y))
        first = self.frame_y.setdefault(size, (y, label))
        if first[0] != y:
            self.failures.append(f"{size[0]}x{size[1]} {label}: strip and transport at y {y}, but {first[0]} on {first[1]}")

    def lead_values(self, size: tuple, sec: int, lid: str) -> None:
        """P6: every word a lead dial can show (each Shape, Register at low, middle and high, each Phrase) fits its
        dial on the Notes and Feel pages; the knobs go back to what they were."""
        keys = ["shape", "register", "range", "phrase"]
        saved = self.page.evaluate(f"(() => {{ const g = window.__groovebox.getSong().sections[{sec}].{lid}.gen; return {keys!r}.map(k => g[k] ?? null); }})()")
        shapes = self.page.evaluate("window.__groovebox.leadLists().shapes")  # read from the app, never copied (P6 review M6)
        tries = [("notes", {"shape": sh, "register": reg, "range": 1}) for sh in shapes for reg in (0.1, 0.5, 0.9)]
        tries += [("feel", {"phrase": ph}) for ph in (1, 2, 4, 8)]
        for pg, vals in tries:
            self.page.click(f'[data-page="{lid}:{pg}"]')
            self.page.evaluate(f"(v) => window.__groovebox.setGen({sec}, '{lid}', v)", vals)
            _settle(self.page)
            for b in self.page.evaluate(CHECK):
                self.failures.append(f"{size[0]}x{size[1]} {lid} lead {vals}: {b}")
        self.page.evaluate(f"(v) => window.__groovebox.setGen({sec}, '{lid}', Object.fromEntries({keys!r}.map((k, i) => [k, v[i]])))", saved)
        self.page.click(f'[data-page="{lid}:notes"]')

    def pages(self, size: tuple, label: str) -> None:
        keys = self.page.eval_on_selector_all(".body [data-page]", "els => els.map(e => e.dataset.page)")
        if not keys:
            self.screen(size, label)
            return
        for k in keys:
            self.page.click(f'[data-page="{k}"]')
            self.screen(size, f"{label}-{k.split(':')[1]}")
        self.page.click(f'[data-page="{keys[0]}"]')


def close_picker(page) -> None:
    """F1 (spec 10.1): the app opens on the Play tab with the launch jam, no picker. Wait for the Play tab; should a
    picker show, Escape closes it, keeping the song that opened."""
    page.wait_for_selector(".shell", timeout=5000)
    if page.locator(".vpick, .vibes").count():
        page.keyboard.press("Escape")


# S2: the scripts' switch (README, Run it). With `groovebox.fixedSong` set to "1" the app opens every vibe's fixed song
# (the file's, key and bpm rolled at a launch, the dice and "Surprise me", as before S2), not a fresh take, so every
# smoke fingerprint, drop measurement and shot stays as it was. Every app page the scripts open sets it (BAG_SEED).
FIXED_SONG = "try { localStorage.setItem('groovebox.fixedSong', '1'); } catch (e) {}"


def bag_seed(first: str = "dubTechno") -> str:
    """F1: an init script that seeds the launch bag (once per browser context), so the launch jam is always `first`,
    its key and bpm rolled from seed 1, whatever the clock. Shared with tools/smoke.py (BAG_SEED). S2: it sets the
    scripts' switch (FIXED_SONG) first, on every load."""
    return (FIXED_SONG + "\n" + "try { if (!localStorage.getItem('groovebox.vibeBag'))\n"
            f"  localStorage.setItem('groovebox.vibeBag', JSON.stringify({{ seed: 1, bag: ['{first}'], last: null }})); }} catch (e) {{}}")


BAG_SEED = bag_seed()


PICKER_SIZES = [(360, 640), (412, 915), (800, 1280), (1280, 800)]
# F1 (spec 10.1): what the vibe picker sheet shows, measured: its groups in order with their tiles, whether it or the
# document scrolls, tiles off the screen or under 48 px, labels that wrap or overflow, the More switch.
PICKER_READ = r"""() => {
  const v = document.querySelector('.vpick');
  if (!v) return null;
  const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
  const se = document.scrollingElement;
  const bad = [];
  if (v.scrollHeight > v.clientHeight + 1 || v.scrollWidth > v.clientWidth + 1) bad.push(`the picker scrolls: ${v.scrollWidth}x${v.scrollHeight} in ${v.clientWidth}x${v.clientHeight}`);
  if (se.scrollHeight > vh + 1 || se.scrollWidth > vw + 1) bad.push(`the document scrolls: ${se.scrollWidth}x${se.scrollHeight} in ${vw}x${vh}`);
  const sr = v.getBoundingClientRect();
  const oneLine = (el, what) => {
    if (!el || !el.getClientRects().length) return;
    if (el.scrollWidth > el.clientWidth + 0.5) bad.push(`${what} overflows: ${el.scrollWidth} > ${el.clientWidth}`);
    const box = el.getBoundingClientRect();
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const rects = [...range.getClientRects()].filter((q) => q.width > 0);
      if (new Set(rects.map((q) => Math.round(q.top))).size > 1) bad.push(`${what} wraps: "${n.textContent.trim()}"`);
      const u = range.getBoundingClientRect();
      if (u.left < box.left - 0.5 || u.right > box.right + 0.5 || u.top < box.top - 0.5 || u.bottom > box.bottom + 0.5)
        bad.push(`${what} passes its edge: "${n.textContent.trim()}"`);
    }
  };
  const groups = [...v.querySelectorAll('[data-group]')].map((g) => {
    const tiles = [...g.querySelectorAll('[data-vibe]')].map((t) => {
      const b = t.getBoundingClientRect();
      const id = t.dataset.vibe;
      if (b.width < 47.99 || b.height < 47.99) bad.push(`tile ${id} under 48 px: ${b.width.toFixed(1)}x${b.height.toFixed(1)}`);
      if (b.left < -0.5 || b.top < -0.5 || b.right > vw + 0.5 || b.bottom > vh + 0.5) bad.push(`tile ${id} off the screen`);
      if (b.left < sr.left - 0.5 || b.right > sr.right + 0.5 || b.top < sr.top - 0.5 || b.bottom > sr.bottom + 0.5) bad.push(`tile ${id} cut off by the sheet`);
      oneLine(t, `tile ${id}'s label`);
      return { id, top: b.top, bottom: b.bottom, left: b.left, right: b.right, x: Math.round(b.left) };
    });
    for (let i = 0; i < tiles.length; i++)
      for (let j = i + 1; j < tiles.length; j++) {
        const a = tiles[i], c = tiles[j];
        if (a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5)
          bad.push(`tiles ${a.id} and ${c.id} overlap`);
      }
    const r = g.getBoundingClientRect();
    return { name: g.dataset.group, top: r.top, tiles, cols: new Set(tiles.map((t) => t.x)).size,
             span: tiles.length ? Math.max(...tiles.map((t) => t.bottom)) - Math.min(...tiles.map((t) => t.top)) : 0 };
  });
  oneLine(v.querySelector('.vline span'), 'the line\'s label');
  oneLine(v.querySelector('#vibe-surprise'), 'Surprise me');
  oneLine(v.querySelector('#vibe-more'), 'More');
  oneLine(v.querySelector('.vphead h2'), 'the title');
  const line = v.querySelector('.vline');
  const gap = parseFloat(getComputedStyle(v).rowGap) || 0;
  return { bad, groups, more: !!v.querySelector('#vibe-more'), surprise: !!v.querySelector('#vibe-surprise'),
           sheet: sr.height, line: line ? line.getBoundingClientRect().height : 0, gap, vh };
}"""


def walk_picker(page, failures: list, out_dir: str | None = None) -> int:
    """F1 (spec 10.1, Done when): the vibe picker at 360 x 640, 412 x 915, 800 x 1280 and 1280 x 800, opened from the
    vibe control's name in Simple: no scroll, no tile under 48 px, no label wrapped or overflowing, the top group first
    (the top vibes in their order, then the others), two columns; where the More switch shows, it swaps in the other
    vibes with the same checks, and both groups would not have fit (where they fit, both show). Leaves the app in
    Simple on the Play tab at 390 x 844 with the picker closed. Returns the number of screens checked."""
    vibes = page.evaluate("window.__vibes")
    # F1 review M2: the top group in spec 10.2's order (window.__topIds), the others in the arrows' order.
    top = page.evaluate("window.__topIds")
    others = [v["id"] for v in vibes if not v["top"]]
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    n = 0
    for size in PICKER_SIZES:
        where = f"{size[0]}x{size[1]} vibe picker"
        page.set_viewport_size({"width": size[0], "height": size[1]})
        time.sleep(0.25)
        opener = "#vibe-open" if page.locator("#vibe-open").count() else "#new-jam"
        page.click(opener)
        if not _wait(page, "!!document.querySelector('.vpick')", 2.0):
            failures.append(f"{where}: {opener} did not open the picker")
            continue
        _settle(page)
        p = page.evaluate(PICKER_READ)
        views = [("", p)]
        names = [g["name"] for g in p["groups"]]
        if not names or names[0] != "top":
            failures.append(f"{where}: the first group is {names[:1]}, not the top vibes")
        if p["more"]:
            if names != ["top"]:
                failures.append(f"{where}: with More, the groups shown are {names}, expected the top group alone")
            page.click("#vibe-more")
            _settle(page)
            q = page.evaluate(PICKER_READ)
            views.append((" More", q))
            if [g["name"] for g in q["groups"]] != ["other"]:
                failures.append(f"{where}: More did not swap in the other vibes ({[g['name'] for g in q['groups']]})")
            elif q["groups"]:
                # Where both groups fit at 48 px a tile, both show: the sheet as it would be with both, from what was
                # measured (the 48 px More row back to the plain line, the other group under it).
                other_span = q["groups"][0]["span"]
                both = p["sheet"] - p["line"] + 28 + p["gap"] + other_span
                if both <= p["vh"] + 0.5:
                    failures.append(f"{where}: More shows, but both groups fit ({both:.0f} px of {p['vh']} px)")
            if abs(q["sheet"] - p["sheet"]) > 0.5:
                failures.append(f"{where}: More moved the sheet ({p['sheet']:.0f} -> {q['sheet']:.0f} px tall)")
            if out_dir:
                page.screenshot(path=os.path.join(out_dir, f"{size[0]}x{size[1]}-simple-vibe-picker-more.png"))
            page.click("#vibe-more")
            _settle(page)
            if [g["name"] for g in page.evaluate(PICKER_READ)["groups"]] != ["top"]:
                failures.append(f"{where}: More did not swap the top vibes back")
        elif names != ["top", "other"]:
            failures.append(f"{where}: groups {names}, expected the top vibes, then the others")
        elif not p["groups"][0]["top"] < p["groups"][1]["top"]:
            failures.append(f"{where}: the top group is not above the others")
        got = [t["id"] for _l, q in views for g in q["groups"] for t in g["tiles"]]
        if got != top + others:
            failures.append(f"{where}: tiles {got}, expected the top vibes {top} then the others {others}")
        for label, q in views:
            for b in q["bad"]:
                failures.append(f"{where}{label}: {b}")
            for g in q["groups"]:
                if g["cols"] != 2:
                    failures.append(f"{where}{label}: the {g['name']} group in {g['cols']} columns, expected two")
            if not q["surprise"]:
                failures.append(f"{where}{label}: no Surprise me")
        if out_dir:
            page.screenshot(path=os.path.join(out_dir, f"{size[0]}x{size[1]}-simple-vibe-picker.png"))
        n += len(views)
        page.keyboard.press("Escape")
        if not _wait(page, "!document.querySelector('.vpick')", 2.0):
            failures.append(f"{where}: Escape did not close the picker")
    page.set_viewport_size({"width": 390, "height": 844})
    time.sleep(0.2)
    print(f"vibe picker: {n} screens at {', '.join(f'{w} x {h}' for w, h in PICKER_SIZES)}; top group first, no scroll, tiles 48 px")
    return n


def walk_frame(page, failures: list, out_dir: str | None = None, sizes: list | None = None) -> int:
    """Every tab and page, both modes, both sizes (or `sizes` of them: the smoke's parts share them), with the song and every section renamed to the longest,
    widest names the app accepts (spec 8.6: user text fits too). Leaves the app in Simple on the Play tab at 390 x 844,
    with every layer back in the mode it had. Returns the number of screens checked."""
    sizes = sizes or SIZES
    w = Walk(page, failures, out_dir)
    w.collect = True
    sec = page.evaluate("window.__groovebox.position().section")
    # The longest names the app accepts, in wide letters: the engine cuts "W" * 64 to its own maximum, so
    # every section and the song carry the widest name they can (restored at the end).
    names = page.evaluate("(() => { const g = window.__groovebox.getSong(); return [g.name, ...g.sections.map(s => s.name)]; })()")
    page.evaluate("""(w) => { const e = window.__groovebox; e.renameSong(w);
      e.getSong().sections.forEach((_, i) => e.renameSection(i, w)); }""", "W" * 64)
    modes = {lid: page.evaluate(f"window.__groovebox.getSong().sections[{sec}].{lid}.mode") for lid in ["layer1", "layer2"]}
    for size in sizes:
        page.set_viewport_size({"width": size[0], "height": size[1]})
        time.sleep(0.2)
        for mode in ["simple", "advanced"]:
            page.click(f'[data-appmode="{mode}"]')
            for tab in TABS:
                page.click(f'[data-tab="{tab}"]')
                label = f"{mode}-{tab}"
                w.frame_check(size, label)
                if tab in ("layer1", "layer2"):
                    for m in LAYER_MODES:
                        page.click(f'[data-mode="{tab}:{m}"]')
                        if m == "generative":
                            # P6: Lead in every style (Notes and Feel pages), Pulse with its own page too.
                            style = page.evaluate(f"window.__groovebox.getSong().sections[{sec}].{tab}.gen.style ?? null")
                            for st in LEAD_WALK:
                                page.click(f'[data-leadstyle="{st}"]')
                                w.pages(size, f"{label}-{m}-{st}")
                            if mode == "advanced":
                                w.lead_values(size, sec, tab)
                            page.evaluate(f"(s) => window.__groovebox.setGen({sec}, '{tab}', {{style: s}})", style)
                        else:
                            w.pages(size, f"{label}-{m}")
                    page.click(f'[data-mode="{tab}:{modes[tab]}"]')
                else:
                    w.pages(size, label)
                if tab == "play":
                    w.play_place(size, label)
                    # F5 (spec 10.4): the Harmony control swaps the lanes area for the pad; DROP and Morph do not move.
                    page.click("#harmony")
                    w.screen(size, f"{label}-harmony")
                    w.play_place(size, f"{label}-harmony")
                    HARMONY_SIZES.append((f"{size[0]}x{size[1]} {label}", page.evaluate(HARMONY_LANES)))
                    page.click("#harmony")
                if mode == "simple" and tab == "chords":
                    # P4: the vibe picker borrowing chords, from the title's vibe button.
                    page.click("#chord-vibe")
                    w.screen(size, "simple-chords-borrow")
                    page.keyboard.press("Escape")
            if mode == "advanced":
                # P9 review M8: the effect picker sheet, from the Drums FX page (closed by picking what was there).
                page.click('[data-tab="drums"]')
                page.click('[data-page="drums:fx"]')
                page.click('[data-fxslot="drums:0"]')
                cur = page.evaluate("window.__groovebox.getFx().drums[0].effect")
                page.click('[data-fxpick="drums:0"]')
                if page.locator("[data-fxeffect]").count():
                    w.screen(size, "advanced-fx-picker")
                    page.click(f'[data-fxeffect="{cur}"]')
                else:
                    failures.append(f"{size}: the effect picker did not open")
            # The sheets: a held section, and Songs from the header.
            page.click('[data-tab="play"]')
            # P10d: back on the Play tab after every other tab and page, DROP and Morph are where they were.
            w.play_place(size, f"{mode}-play-after-every-tab")
            box = page.locator('[data-strip="0"]').bounding_box()
            page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            page.mouse.down()
            # C26 (bundle 7b player): hold until the sheet opens (the long-press timer is 500 ms), at most 3 s, rather
            # than a fixed 0.7 s, which a busy machine's late timer could beat (failed once at 412 x 915).
            _wait(page, "!!document.querySelector('#section-close')", 3.0)
            page.mouse.up()
            if page.locator("#section-close").count():
                w.screen(size, f"{mode}-section-sheet")
                page.click("#section-close")
            else:
                failures.append(f"{size}: holding a section did not open its sheet")
            page.click("#songs-open")
            w.screen(size, f"{mode}-songs-sheet")
            page.click("#songs-close")
            # P3: the vibe picker, from New jam in the header (it opens the app too).
            page.click("#new-jam")
            w.screen(size, f"{mode}-vibe-picker")
            page.keyboard.press("Escape")
    page.evaluate("""(n) => { const e = window.__groovebox; e.renameSong(n[0]);
      n.slice(1).forEach((s, i) => e.renameSection(i, s)); }""", names)
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    page.set_viewport_size({"width": 390, "height": 844})
    time.sleep(0.2)
    # P8 review M2: the paged pickers were really turned. Advanced shows the beat, bass rhythm and synth rhythm
    # pickers at each size, each paged four names and More at a time (the beats alone 7 pages); if the More chip's
    # mark changed, the walk would check first pages only and pass, so the pages turned must reach that sum.
    data = page.evaluate("window.__data")
    least = len(sizes) * sum(-(-len(data[k]) // 4) for k in ("beats", "bass", "synth"))
    if w.chips < least:
        failures.append(f"the frame walk turned {w.chips} picker pages, expected at least {least} (beats, bass and synth rhythms at each size)")
    print(f"frame walk: {w.chips} picker pages turned (at least {least})")
    # T3 slice b: the Mix tab's Punch page, at each phone size in both modes; absent, the pads went unchecked.
    if w.punch != 2 * len(sizes):
        failures.append(f"the frame walk checked the Mix tab's Punch page {w.punch} times, not {2 * len(sizes)} (each phone size, both modes)")
    return w.count


E = "window.__groovebox"
# P10c M5 (C23): the live states the frame walk cannot reach without a vibe, each saved at both sizes. Morph on
# (Ambient opens with it on), the Morph page with Sections off and on, and DROP in its three states.
LIVE_DROP = ["build", "on", "wind"]
LIVE_SCREENS = (
    [f"{m}-play-ambient-morph-on" for m in ("simple", "advanced")]
    + ["advanced-mix-morph-ambient-sections-off", "advanced-mix-morph-ambient-sections-on", "advanced-mix-drop-ambient"]
    + [f"{m}-play-ambient-drop-{s}" for s in LIVE_DROP for m in ("simple", "advanced")]
)


def _wait(page, expr: str, timeout: float) -> bool:
    end = time.time() + timeout
    while time.time() < end:
        if page.evaluate(expr):
            return True
        time.sleep(0.05)
    return False


# P10d: the Play button, sampled on every animation frame for `seconds` from just after a tap: what it shows (its label
# and its lit class) and the transport's state.
PLAY_SAMPLES = r"""(ms) => new Promise((done) => {
  const out = [], end = performance.now() + ms;
  const look = () => { const b = document.querySelector('#play');
    out.push([b.getAttribute('aria-label'), b.classList.contains('on'), window.__groovebox.playing]);
    if (performance.now() < end) requestAnimationFrame(look); else done(out); };
  look();
})"""


def sample_play(page, failures: list, where: str, want: bool, seconds: float | None = None) -> None:
    """P10d: tap the Play button and watch it for 2 s (Play) or 1 s (Stop). From the first frame the transport is in the
    state the tap asked for (on a first tap the audio starts first), every frame must show it (Stop while it plays, Play
    while it is stopped), and the transport must still be in that state at the end. From the first frame the button shows
    the asked word, it must keep it (review M2)."""
    page.click("#play")
    got = page.evaluate(PLAY_SAMPLES, int(1000 * (seconds or (2.0 if want else 1.0))))
    word = "Stop" if want else "Play"
    first = next((i for i, g in enumerate(got) if g[2] == want), len(got))
    wrong = [g for g in got[first:] if g[0] != word or g[1] != want or g[2] != want]
    if wrong:
        failures.append(f"{where}: after the tap the Play button showed {wrong[0][0]!r} (lit {wrong[0][1]}, transport running "
                        f"{wrong[0][2]}) in {len(wrong)} of {len(got)} frames; it must show {word!r} throughout")
    if not got or got[-1][2] != want:
        failures.append(f"{where}: the transport is not {'running' if want else 'stopped'} after the tap")
    # P10d review M2: and once the button first shows the asked word, it never goes back, whatever the transport is
    # doing (the audio starting on a first tap, the transport's 50 ms start). Before that first show, the button may
    # still read the other word: dimmed while the audio starts on a first tap.
    shown = next((i for i, g in enumerate(got) if g[0] == word), None)
    if shown is None:
        failures.append(f"{where}: after the tap the Play button never showed {word!r} in {len(got)} frames")
    else:
        back = [g for g in got[shown:] if g[0] != word or g[1] != want]
        if back:
            failures.append(f"{where}: the Play button showed {word!r}, then {back[0][0]!r} (lit {back[0][1]}) in {len(back)} "
                            f"of {len(got) - shown} later frames; once it shows {word!r} it must keep it")


# F2 (spec 10.5): the kick quadrant on the Drums panel (the phone's Drums tab, its Kick page in Advanced; the rail's
# Drums panel on a tablet, its Kick page where the panel is paged): one on screen, at least 48 px a side, inside the
# screen, its words (Length, Punch and the readout) each on one line, inside the pad and drawn at 10 px or more, above
# the handle on a backing, and the handle at most half the pad's short side (bundle 10 S1).
KICK_PAD = r"""() => {
  const pads = [...document.querySelectorAll('[data-xy="kick"]')].filter((e) => e.getClientRects().length);
  if (pads.length !== 1) return { bad: [`${pads.length} kick quadrants on screen, not 1`] };
  const xy = pads[0], r = xy.getBoundingClientRect(), bad = [];
  const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
  if (r.width < 47.5 || r.height < 47.5) bad.push(`the kick quadrant is ${r.width.toFixed(0)} x ${r.height.toFixed(0)} px`);
  if (r.left < -0.5 || r.top < -0.5 || r.right > vw + 0.5 || r.bottom > vh + 0.5) bad.push('the kick quadrant is outside the screen');
  const at = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
  if (!at || !xy.contains(at)) bad.push('the kick quadrant is covered at its centre');
  const words = {};
  for (const cls of ['lx', 'ly', 'rv']) {
    const l = xy.querySelector('.' + cls);
    if (!l) { bad.push(`the kick quadrant has no .${cls}`); continue; }
    const t = l.textContent.trim(), b = l.getBoundingClientRect();
    words[cls] = t;
    const rg = document.createRange();
    rg.selectNodeContents(l);
    const tops = new Set([...rg.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top)));
    if (tops.size > 1) bad.push(`the kick quadrant's "${t}" wraps onto ${tops.size} lines`);
    if (l.scrollWidth > l.clientWidth + 0.5 || l.scrollHeight > l.clientHeight + 0.5) bad.push(`the kick quadrant's "${t}" overflows its box`);
    const tr = rg.getBoundingClientRect();
    if (tr.left < r.left - 0.5 || tr.right > r.right + 0.5 || tr.top < r.top - 0.5 || tr.bottom > r.bottom + 0.5) bad.push(`the kick quadrant's "${t}" sticks out of the pad`);
    if (parseFloat(getComputedStyle(l).fontSize) < 10) bad.push(`the kick quadrant's "${t}" is drawn under 10 px`);
  }
  // Bundle 10 S1: the handle is at most half the pad's short side, and every word is drawn above it on its backing.
  const dot = xy.querySelector('.dot');
  if (!dot) bad.push('the kick quadrant has no .dot');
  else {
    const d = dot.getBoundingClientRect(), dz = parseInt(getComputedStyle(dot).zIndex) || 0;
    if (Math.max(d.width, d.height) > Math.min(r.width, r.height) / 2 + 0.5)
      bad.push(`the kick quadrant's handle is ${d.width.toFixed(0)} px across, over half its ${Math.min(r.width, r.height).toFixed(0)} px short side`);
    for (const cls of ['lx', 'ly', 'rv']) {
      const l = xy.querySelector('.' + cls);
      if (!l) continue;
      const cs = getComputedStyle(l), z = parseInt(cs.zIndex) || 0;
      const backed = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent';
      if (z <= dz || !backed) bad.push(`the kick quadrant's "${l.textContent.trim()}" can be hidden by the handle`);
    }
  }
  if (words.lx !== 'Length' || words.ly !== 'Punch') bad.push(`the kick quadrant reads "${words.lx}" across and "${words.ly}" up, not Length and Punch`);
  return { bad, w: r.width, h: r.height };
}"""

# Where DROP and Morph are: the Play tab's (PLAY_PLACE) on a phone; on a tablet, DROP and Morph as the layout shows them.
DROP_MORPH = r"""() => {
  const r = (s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); return e ? e.getBoundingClientRect() : null; };
  const d = r('#drop'), m = r('#morph') || r('.droprow .morph');
  return d && m ? [d.left, d.top, d.width, d.height, m.left, m.top, m.width, m.height].map((v) => Math.round(v * 2) / 2) : null;
}"""

KICK_SIZES = [(360, 640), (412, 915), (800, 1280), (1280, 800)]
# D1 (item 018): on the desk's whole Drums panel the quadrant has the column's foot and is this long on its short side.
DESK_QUADRANT_PX = 120
# Item 025: beside the name of a send of the desk's Drums column stands its value, 6 px or more away at "100" too.
SEND_WORDS = r"""async () => {
  const g = window.__groovebox, was = g.getSong().patches.drums, bad = [];
  const frames = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); };
  g.setParams('drums', { delay: 1, reverb: 1 });
  await frames();
  const box = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const sends = [...document.querySelectorAll('.drumwhole .sends .send')];
  if (sends.length !== 2) bad.push(`${sends.length} sends in the Drums column, not 2`);
  for (const s of sends) {
    const n = box(s.querySelector('span')), v = box(s.querySelector('b')), e = s.getBoundingClientRect();
    const what = `the ${s.querySelector('span').textContent} send`;
    if (s.querySelector('b').textContent !== '100') bad.push(`${what} reads "${s.querySelector('b').textContent}" at its end, not "100"`);
    if (v.left - n.right < 6) bad.push(`${what}: ${(v.left - n.right).toFixed(1)} px between its name and "100", not 6`);
    if (n.left < e.left || v.right > e.right) bad.push(`${what}: its words pass its edge`);
  }
  g.setParams('drums', { delay: was.delay, reverb: was.reverb });
  await frames();
  return bad;
}"""


def walk_kick_pad(page, failures: list, out_dir: str | None = None) -> int:
    """F2 Done-when: the kick quadrant is at least 48 px a side on every size (360 x 640, 412 x 915, 800 x 1280 and
    1280 x 800) in Simple and Advanced, with its words fitting (KICK_PAD), and nothing moves DROP or Morph: on a phone
    the Play tab's PLAY_PLACE is the same after the Drums tab is opened and the quadrant dragged, on a tablet DROP and
    Morph stay put while the Drums panel opens and the quadrant is dragged. The quadrant is dragged corner to corner and
    put back. Leaves the phone at 390 x 844 in Simple on the Play tab. Returns the screens checked."""
    n = 0
    saved = page.evaluate(f"(() => {{ const p = {E}.getSong().patches.drums; return {{ kickDecay: p.kickDecay, kickPunch: p.kickPunch ?? 0.5 }}; }})()")
    for size in KICK_SIZES:
        page.set_viewport_size({"width": size[0], "height": size[1]})
        tablet = size[0] >= 600
        _wait(page, f"document.documentElement.dataset.size {'!==' if tablet else '==='} 'phone'", 2.0)
        for mode in ("simple", "advanced"):
            where = f"{size[0]}x{size[1]} {mode}"
            page.click(f'[data-appmode="{mode}"]')
            tab = '.rail [data-tab="drums"]' if tablet else '[data-tab="drums"]'
            if tablet:
                page.click('.rail [data-tab="chords"]')
            else:
                page.click('[data-tab="play"]')
            _settle(page)
            place0 = page.evaluate(DROP_MORPH if tablet else PLAY_PLACE)
            if not place0:
                failures.append(f"{where}: no DROP and Morph to measure")
            page.click(tab)
            chip = page.locator('[data-page="drums:kick"]')
            if chip.count() and chip.first.is_visible():
                chip.first.click()
            _settle(page)
            got = page.evaluate(KICK_PAD)
            for b in got["bad"]:
                failures.append(f"{where}: {b}")
            if out_dir:
                page.screenshot(path=os.path.join(out_dir, f"{size[0]}x{size[1]}-{mode}-kick-quadrant.png"))
            n += 1
            if "w" in got:
                print(f"kick quadrant {where}: {got['w']:.0f} x {got['h']:.0f} px")
                if size == (1280, 800) and mode == "advanced":  # item 025: each send's name and value, at the widest value
                    failures.extend(f"{where}: {b}" for b in page.evaluate(SEND_WORDS))
                if size == (1280, 800) and mode == "advanced" and min(got["w"], got["h"]) < DESK_QUADRANT_PX - 0.5:
                    failures.append(f"{where}: the desk's kick quadrant is {got['w']:.0f} x {got['h']:.0f} px, not {DESK_QUADRANT_PX} px on its short side")
                box = page.locator('[data-xy="kick"]').first.bounding_box()
                # L3 slice c (K1): the drag starts inside the pad's rounded hit area, its corner radius plus 2 px in
                # (2 px in the old look's small radius; the 8 px radius left the old 2 px point on the block behind the
                # pad). It still ends 2 px from the top right corner, so the values it must reach are unchanged.
                inset = 2 + page.evaluate("parseFloat(getComputedStyle(document.querySelector('[data-xy=\"kick\"]')).borderBottomLeftRadius) || 0")
                page.mouse.move(box["x"] + inset, box["y"] + box["height"] - inset)
                page.mouse.down()
                for i in range(1, 9):
                    page.mouse.move(box["x"] + inset + (box["width"] - 2 - inset) * i / 8, box["y"] + box["height"] - inset - (box["height"] - 2 - inset) * i / 8)
                page.mouse.up()
                _settle(page)
                after = page.evaluate(KICK_PAD)
                for b in after["bad"]:
                    failures.append(f"{where}, the quadrant dragged: {b}")
                if "w" in after and (abs(after["w"] - got["w"]) > 0.5 or abs(after["h"] - got["h"]) > 0.5):
                    failures.append(f"{where}: dragging the kick quadrant resized it ({got['w']:.0f} x {got['h']:.0f} -> {after['w']:.0f} x {after['h']:.0f})")
                pad = page.evaluate(f"{E}.getSong().patches.drums")
                if not (pad["kickDecay"] > 0.95 and pad.get("kickPunch", 0) > 0.95):
                    failures.append(f"{where}: the quadrant dragged to its top right corner set Length {pad['kickDecay']:.2f}, Punch {pad.get('kickPunch')}")
                page.evaluate(f"(v) => {E}.setParams('drums', v)", saved)
            if tablet:
                place1 = page.evaluate(DROP_MORPH)
            else:
                page.click('[data-tab="play"]')
                _settle(page)
                place1 = page.evaluate(PLAY_PLACE)
            if place0 and place1 != place0:
                failures.append(f"{where}: DROP or Morph moved with the Drums panel and the kick quadrant ({place0} -> {place1})")
    page.click('[data-appmode="simple"]')
    page.set_viewport_size({"width": 390, "height": 844})
    _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    page.click('[data-tab="play"]')
    return n


def walk_play_button(page, failures: list, label: str) -> None:
    """P10d: in Simple and Advanced, Stop then Play sampled, then a Stop tapped during a drop's build and Play again. Leaves
    the transport running, in Simple, on the Play tab."""
    if not page.evaluate(f"{E}.playing"):
        sample_play(page, failures, f"{label}: Play", True)
    bar_s = 240.0 / page.evaluate(f"{E}.bpm")
    for mode in ("simple", "advanced"):
        page.click(f'[data-appmode="{mode}"]')
        page.click('[data-tab="play"]')
        where = f"{label} {mode}"
        sample_play(page, failures, f"{where}: Stop", False)
        sample_play(page, failures, f"{where}: Play", True)
        page.click("#drop")
        if not _wait(page, f"{E}.dropShown().phase === 'build'", bar_s * 2 + 2):
            failures.append(f"{where}: DROP never reached its build")
        sample_play(page, failures, f"{where}: Stop during the drop", False)
        sample_play(page, failures, f"{where}: Play after the drop", True)
    page.click('[data-appmode="simple"]')


def walk_live(page, failures: list, out_dir: str | None) -> int:
    """Ambient playing, at both sizes: Morph on in Simple and Advanced Play, the Morph page with Sections off and on
    (P10c M3: its help text says what is true in each), the Drop page, and DROP in build, on and wind-down. Each screen
    gets the frame walk's checks; a screen whose DROP state is not the one named is a failure, and so is a missing
    screenshot. Returns the number of screens checked."""
    w = Walk(page, failures, out_dir)
    page.evaluate(f"(id) => {E}.loadAtBar(window.__vibeSong(id), 1)", "ambient")
    if not _wait(page, f"{E}.getSong().style === 'ambient'", 10.0):
        failures.append("live walk: Ambient did not load")
        return 0
    if not page.evaluate(f"{E}.playing"):
        page.click("#play")
    if not _wait(page, f"{E}.morphPlan().on", 5.0):
        failures.append("live walk: Morph is not on in Ambient")
    bar_s = 240.0 / page.evaluate(f"{E}.bpm")
    # Four bars each way, so every screen of a state is taken well inside it (Ambient plays at 64 bpm: 15 s).
    page.evaluate(f"{E}.setDrop({{build: 4, wind: 4}})")

    def each_size(fn) -> None:
        for size in SIZES:
            page.set_viewport_size({"width": size[0], "height": size[1]})
            time.sleep(0.2)
            fn(size)

    def play_screens(size: tuple, what: str, drop: str | None = None) -> None:
        for mode in ("simple", "advanced"):
            page.click(f'[data-appmode="{mode}"]')
            page.click('[data-tab="play"]')
            w.screen(size, f"{mode}-play-ambient-{what}")
            w.play_place(size, f"{mode}-play-ambient-{what}")
            got = page.evaluate("(() => { const b = document.querySelector('#drop'); return b ? b.dataset.drop : null; })()")
            if drop and got != drop:
                failures.append(f"{size[0]}x{size[1]} live walk: DROP shows {got!r} on the {mode} {what} screen, not {drop!r}")
            if what == "morph-on" and page.evaluate("(() => { const m = document.querySelector('#morph'); return m ? m.dataset.morph : null; })()") != "on":
                failures.append(f"{size[0]}x{size[1]} live walk: Morph does not show on, on the {mode} Play tab")

    def mix_screens(size: tuple) -> None:
        page.click('[data-appmode="advanced"]')
        page.click('[data-tab="mix"]')
        page.click('[data-page="mix:morph"]')
        was = page.evaluate(f"{E}.morphPlan().moves.sections")
        for on in (False, True):
            if page.evaluate(f"{E}.morphPlan().moves.sections") != on:
                page.click('[data-morphthing="sections"]')
            w.screen(size, f"advanced-mix-morph-ambient-sections-{'on' if on else 'off'}")
            text = page.evaluate("(document.querySelector('#morph-help') || {}).textContent || ''")
            bars = page.evaluate(f"{E}.morphPlan().recipe.sections")
            claims = f"every {bars} bars" in text
            if claims != on:
                failures.append(f"{size[0]}x{size[1]} live walk: with Sections {'on' if on else 'off'} the Morph help says: {text!r}")
        if page.evaluate(f"{E}.morphPlan().moves.sections") != was:
            page.click('[data-morphthing="sections"]')
        page.click('[data-page="mix:drop"]')
        w.screen(size, "advanced-mix-drop-ambient")

    each_size(lambda s: play_screens(s, "morph-on"))
    each_size(mix_screens)
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    for state, press in (("build", True), ("on", False), ("wind", True)):
        if press:
            page.click("#drop")
        if not _wait(page, f"{E}.dropShown().phase === {state!r}", bar_s * 6 + 2):
            failures.append(f"live walk: DROP never reached {state!r} (it shows {page.evaluate(f'{E}.dropShown().phase')!r})")
            continue
        each_size(lambda s, st=state: play_screens(s, f"drop-{st}", st))
    _wait(page, f"{E}.dropShown().phase === 'off'", bar_s * 6 + 2)
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    page.set_viewport_size({"width": 390, "height": 844})
    if out_dir:
        for size in SIZES:
            for label in LIVE_SCREENS:
                f = f"{size[0]}x{size[1]}-{label}.png"
                if not os.path.exists(os.path.join(out_dir, f)):
                    failures.append(f"live walk: no screenshot {f}")
    return w.count


# T1 (spec 9.1 to 9.3): the four tablet sizes of the row, each with the layout it must show, in both modes.
TABLET_SIZES = [((1280, 800), "landscape"), ((1024, 768), "landscape"), ((800, 1280), "portrait"), ((768, 1024), "portrait")]
# T1 review E2 and S1: the table's edge (a 7-inch tablet, the dock at its least height) and a narrow wide tablet (the desk
# with DROP over the transport bar), walked the same way.
TABLET_SIZES += [((600, 960), "portrait"), ((880, 620), "landscape")]
# GRV-5 review E1, E2: desks between the two of the row. Drums is whole or in pages there by what fits; both must work.
DRUM_DESKS = [(1000, 1000), (1112, 834), (1200, 800), (1280, 800), (1366, 1024)]
# What a finger finds on the desk's Drums panel: whole, the Sound button is free in all its places, the quadrant stands
# under all else of the column and over nothing; in pages, the Kick and the Filter page are there.
DRUM_COLUMN = r"""() => {
  const bad = [], col = document.querySelector('.drumwhole .dright');
  if (!col) return document.querySelector('[data-page="drums:kick"]') && document.querySelector('[data-page="drums:filter"], [data-xy="drums"]') ? [] : ['no whole Drums panel, and no Kick or Filter page'];
  const s = col.querySelector('#drums-sound'), r = s.getBoundingClientRect();
  let miss = 0;
  for (let i = 1; i < 10; i++) for (let j = 1; j < 6; j++) if (!s.contains(document.elementFromPoint(r.left + (r.width * i) / 10, r.top + (r.height * j) / 6))) miss++;
  if (miss) bad.push(`${miss} of 45 places of the Sound button are under another control`);
  const pad = col.querySelector('[data-xy="kick"]').getBoundingClientRect();
  for (const e of col.children) {
    const b = e.getBoundingClientRect();
    if (!e.matches('[data-xy="kick"]') && b.bottom > pad.top + 0.5) bad.push(`"${e.textContent.slice(0, 20)}" stands ${(b.bottom - pad.top).toFixed(1)} px into or under the kick quadrant`);
  }
  if (Math.min(pad.width, pad.height) < 119.5) bad.push(`the kick quadrant is ${pad.width.toFixed(0)} x ${pad.height.toFixed(0)} px`);
  return bad;
}"""


def walk_drum_desks(page, failures: list) -> int:
    """DRUM_DESKS in Advanced: DRUM_COLUMN, and where the panel is whole the Sound sheet with the filter pad over Close.
    Leaves the phone at 390 x 844 in Simple on the Play tab."""
    for w, h in DRUM_DESKS:
        page.set_viewport_size({"width": w, "height": h})
        _wait(page, "document.documentElement.dataset.size === 'landscape'", 2.0)
        page.click('[data-appmode="advanced"]')
        page.click('.rail [data-tab="drums"]')
        _settle(page)
        failures.extend(f"{w}x{h} advanced drums: {b}" for b in page.evaluate(DRUM_COLUMN))
        whole = page.locator(".drumwhole").count()
        print(f"desk drums {w}x{h}: {'whole' if whole else 'pages'}")
        if not whole:
            continue
        box = page.locator("#drums-sound").bounding_box()
        page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
        _settle(page)
        pad, close = page.locator('.sheet [data-xy="drums"]'), page.locator("#sound-close")
        if not pad.count() or not close.count():
            failures.append(f"{w}x{h} advanced drums: the Sound button does not open the sheet with the filter pad")
            continue
        a, b = pad.bounding_box(), close.bounding_box()
        if a["y"] + a["height"] > b["y"] + 0.5 or min(a["width"], a["height"]) < 120:
            failures.append(f"{w}x{h} the Sound sheet: the filter pad is {a['width']:.0f} x {a['height']:.0f} px and ends at {a['y'] + a['height']:.0f}, Close begins at {b['y']:.0f}")
        close.click()
        page.wait_for_selector("dialog[open]", state="detached", timeout=5000)
    page.click('[data-appmode="simple"]')
    page.set_viewport_size({"width": 390, "height": 844})
    _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    page.click('[data-tab="play"]')
    return len(DRUM_DESKS)


PANELS = ["harmony", "chords", "drums", "bass", "synth", "layer1", "layer2", "mix"]
TABLET_SCREENS = {
    o: [f"{m}-{o}-{t}" for m in ("simple", "advanced") for t in ("chords", "drums", "mix")]
    + [f"{m}-{o}-{s}" for m in ("simple", "advanced") for s in ("pad-next-bar", "section-next-bar")]
    for o in ("landscape", "portrait")
}

# F6 slice c (spec 9.2, 10.6): from this viewport width the desk's punch pads are a column at the left edge. Kept equal to
# DESK_PUNCH_COLUMN_MIN_W in src/ui/size.ts (perform_mm_selftest reads it back).
PUNCH_COLUMN_MIN_W = 1280

# The desk's own layout: five labelled rows by every section, the punch pads' space above the grid (from
# PUNCH_COLUMN_MIN_W wide a column at the left of the grid, the strip and DROP; F6 slice c), the strip under the
# grid's columns as their labels, DROP and the transport bar side by side under the strip (under 960 px wide, DROP with
# Morph over the transport bar), the playing column's pads drawing their notes, both halves on screen side by side and
# nothing under the bottom edge.
DESK = r"""() => {
  const bad = [];
  const q = (s) => document.querySelector(s), r = (el) => el.getBoundingClientRect();
  const grid = q('.deskgrid'), slot = q('.punchslot'), secs = q('.secs'), drop = q('#drop'), play = q('#play');
  const pads = q('.shell .pads'), inst = q('.shell .inst'), rail = q('.rail');
  if (!grid || !slot || !secs || !drop || !play || !pads || !inst || !rail) return ['the desk is missing a part (grid, punch space, strip, DROP, Play, halves or rail)'];
  const e = window.__groovebox, song = e.getSong(), n = song.sections.length;
  const heads = [...grid.querySelectorAll('.deskrow')];
  if (heads.length !== 5) bad.push(`${heads.length} labelled rows, not 5`);
  for (const h of heads) if (h.querySelectorAll('b, span').length < 2 || !h.querySelector('span').textContent.trim()) bad.push(`row ${h.dataset.row} does not say what it plays`);
  const cells = [...grid.querySelectorAll('[data-cell]')];
  if (cells.length !== 5 * n) bad.push(`${cells.length} pads, not ${5 * n}`);
  const g = r(grid), sl = r(slot), st = r(secs), d = r(drop), pl = r(play), ph = r(pads), ih = r(inst);
  // F6 slice c (spec 9.2, 10.6): from PUNCH_COLUMN_MIN_W wide the punch pads are a column at the left edge, beside the
  // grid, the strip and DROP; narrower, the band over the grid.
  if (innerWidth >= PUNCH_COLUMN_MIN_W) {
    if (sl.width < 47.5 || sl.right > Math.min(g.left, st.left, d.left) + 0.5) bad.push(`no column of 48 px for the punch pads at the left of the grid, the strip and DROP (${sl.width.toFixed(0)} px)`);
  } else if (sl.height < 47.5 || sl.bottom > g.top + 0.5) bad.push(`no space of 48 px for the punch pads above the grid (${sl.height.toFixed(0)} px)`);
  if (st.top < g.bottom - 0.5) bad.push('the strip is not under the grid');
  for (let i = 0; i < n; i++) {
    const t = q(`[data-strip="${i}"]`), c = q(`[data-cell="${i}:drums"]`);
    if (!t || !c) continue;
    const a = r(t), b = r(c);
    if (Math.abs(a.left - b.left) > 1 || Math.abs(a.right - b.right) > 1) bad.push(`section ${i}'s strip tile is not under its column`);
  }
  // Under 960 px wide (T1 review S1) DROP with Morph sits directly over the transport bar; from 960 px, beside it. T2
  // review E1: in Advanced from 1000 px the instrument half is 53 %, and under 1200 px DROP sits over the bar there too.
  const adv = !!document.querySelector('.tablet.adv');
  // F6 slice c: in Advanced from PUNCH_COLUMN_MIN_W wide, beside the punch column, over it too.
  if (innerWidth < 960 || (adv && innerWidth >= 1000 && (innerWidth < 1200 || innerWidth >= PUNCH_COLUMN_MIN_W))) {
    if (d.bottom > pl.top + 0.5 || pl.top - d.bottom > 12) bad.push('DROP with Morph is not directly over the transport bar');
  } else if (Math.abs(d.top - pl.top) > 1 || d.right > pl.left + 0.5) bad.push('DROP and the transport bar are not side by side');
  if (d.top < st.bottom - 0.5) bad.push('DROP is not under the strip');
  if (!(ph.right <= ih.left + 0.5 && Math.abs(ph.top - ih.top) < 1)) bad.push('the pads and the instrument are not side by side');
  if (r(rail).bottom > ih.top + 80 + 0.5) bad.push('the rail is not on top of the instrument half');
  const live = cells.filter((c) => c.dataset.live !== undefined);
  if (live.length !== 5) bad.push(`${live.length} pads in the playing column, not 5`);
  if (e.playing && live.length && !live.every((c) => c.querySelector('.padnotes'))) bad.push('the playing column\'s pads do not draw their notes');
  return bad;
}""".replace("PUNCH_COLUMN_MIN_W", str(PUNCH_COLUMN_MIN_W))

# T1 slice c (spec 9.3): tablet portrait, the dock. The chosen panel on top under the header; the dock below it, top to
# bottom: the punch pads' space (48 px at least), the five lanes (Simple) or the labelled grid with the strip as its
# column labels (Advanced), DROP with Morph beside it, the strip, the transport bar and the rail of seven as the tab bar
# on the bottom edge. The vibe control sits in the header.
DOCK = r"""() => {
  const bad = [];
  const q = (s) => document.querySelector(s), r = (el) => el.getBoundingClientRect();
  const vh = document.documentElement.clientHeight;
  const hdr = q('.hdr'), inst = q('.shell .inst'), dock = q('.shell .pads.dock'), slot = q('.dock .punchslot');
  const drop = q('.dock #drop'), morph = q('.dock .droprow .morph'), secs = q('.dock .secs'), top = q('.dock .top'), rail = q('.dock .rail');
  if (!hdr || !inst || !dock || !slot || !drop || !morph || !secs || !top || !rail) return ['the dock is missing a part (panel, punch space, DROP, Morph, strip, transport or rail)'];
  if (!hdr.querySelector('.vibectl') || !hdr.querySelector('.vibectl').getClientRects().length) bad.push('the header has no vibe control');
  const e = window.__groovebox, n = e.getSong().sections.length;
  const adv = document.querySelector('[data-appmode="advanced"]').getAttribute('aria-checked') === 'true';
  const view = q(adv ? '.dock .deskgrid' : '.dock .nowlist');
  if (!view) return [`the dock has no ${adv ? 'pad grid' : 'lanes'}`];
  if (q(adv ? '.dock .nowlist' : '.dock .deskgrid')) bad.push(`the dock shows the ${adv ? 'lanes' : 'grid'} in ${adv ? 'Advanced' : 'Simple'}`);
  const h = r(hdr), ih = r(inst), dk = r(dock), sl = r(slot), v = r(view), d = r(drop), m = r(morph), st = r(secs), t = r(top), rl = r(rail);
  if (ih.top < h.bottom - 0.5 || ih.bottom > dk.top + 0.5) bad.push('the panel is not between the header and the dock');
  if (ih.height < 300) bad.push(`the panel has ${ih.height.toFixed(0)} px`);
  if (!inst.querySelector('.body button, .body .dial, .body [role=slider]')) bad.push('the panel shows no control');
  if (sl.height < 47.5 || sl.bottom > v.top + 0.5) bad.push(`no space of 48 px for the punch pads above the ${adv ? 'grid' : 'lanes'} (${sl.height.toFixed(0)} px)`);
  if (adv) {
    const heads = [...view.querySelectorAll('.deskrow')];
    if (heads.length !== 5) bad.push(`${heads.length} labelled rows, not 5`);
    for (const x of heads) if (!x.querySelector('span')?.textContent.trim()) bad.push(`row ${x.dataset.row} does not say what it plays`);
    const cells = [...view.querySelectorAll('[data-cell]')];
    if (cells.length !== 5 * n) bad.push(`${cells.length} pads, not ${5 * n}`);
    for (let i = 0; i < n; i++) {
      const a = q(`[data-strip="${i}"]`), c = q(`[data-cell="${i}:drums"]`);
      if (a && c && (Math.abs(r(a).left - r(c).left) > 1 || Math.abs(r(a).right - r(c).right) > 1)) bad.push(`section ${i}'s strip tile is not under its column`);
    }
    const live = cells.filter((c) => c.dataset.live !== undefined);
    if (live.length !== 5) bad.push(`${live.length} pads in the playing column, not 5`);
    if (e.playing && live.length && !live.every((c) => c.querySelector('.padnotes'))) bad.push("the playing column's pads do not draw their notes");
  } else {
    if (view.querySelectorAll('[data-now]').length !== 5 || view.querySelectorAll('.lane').length !== 5) bad.push('the dock does not show five instruments with their lanes');
  }
  for (const x of view.querySelectorAll('[data-now], .deskrow')) if (r(x).height < 47.5) bad.push(`a row of the dock is ${r(x).height.toFixed(0)} px tall`);
  if (v.bottom > d.top + 0.5 || Math.abs(d.top - m.top) > 1 || d.right > m.left + 0.5) bad.push('DROP with Morph beside it is not under the pads');
  if (d.bottom > st.top + 0.5) bad.push('DROP is not above the strip');
  if (st.bottom > t.top + 0.5) bad.push('the strip is not above the transport bar');
  if (t.bottom > rl.top + 0.5) bad.push('the transport bar is not above the rail');
  if (Math.abs(rl.bottom - vh) > 1) bad.push(`the rail is not on the bottom edge (${rl.bottom.toFixed(0)} of ${vh})`);
  // F5 (spec 10.4): Harmony is the eighth rail button, first.
  if (rail.querySelectorAll('[data-tab]').length !== 8) bad.push(`the rail has ${rail.querySelectorAll('[data-tab]').length} tabs, not 8`);
  return bad;
}"""


# T2 (spec 9.2, 9.3): the Advanced panels that show every page at once, by tablet size: no page chips, the panel whole.
# On the desk at 1280 x 800 every panel of the rail (slices a and b). T2 review E1: at 1024 x 768 the panel has 513 x 628
# px (the instrument half 53 % from 1000 px), and Chords and Mix fit it whole; the rest keep their pages (docs/reviews/T2.md,
# Fixer notes, with the measured need). Slice c: on the dock at 800 x 1280 the panel has 776 x 566 px over the pads, and
# these fit it whole; Drums (twelve rows of 48 px steps) does not, nor a layer, which is whole or paged by size alone in
# every mode (T2 review E2, M5), and a lead does not fit. A layer is named alone (every mode) or as layer:mode.
PAGELESS = {
    (1280, 800): {"chords", "drums", "bass", "synth", "layer1", "layer2", "mix"},
    (1024, 768): {"chords", "mix"},
    (800, 1280): {"chords", "bass", "synth", "mix"},
}


def pageless(size: tuple, t: str, m: str | None = None) -> bool:
    """Whether the Advanced panel t (in layer mode m) must show whole at this tablet size."""
    want = PAGELESS.get(size, set())
    return t in want or (m is not None and f"{t}:{m}" in want)


WHOLE = r"""(panel) => {
  const chips = [...document.querySelectorAll('.shell .inst .body [data-page]')].filter((c) => c.getClientRects().length);
  const bad = [];
  const fit = document.querySelector('.shell .inst .body')?.dataset.fit ?? '';
  if (chips.length) bad.push(`the Advanced ${panel} panel still has pages (${chips.map((c) => c.dataset.page).join(', ')}; ${fit})`);
  else if (!document.querySelector(`.shell .inst [data-whole="${panel}"]`)) bad.push(`the Advanced ${panel} panel is not shown whole`);
  // T2 review S1: the part that takes the height left (the XY pad, the fader tracks) keeps 8 px over its floor.
  for (const [sel, floor] of [['.xy', 96], ['.ftrack', 48]]) {
    for (const el of document.querySelectorAll(`.shell .inst [data-whole="${panel}"] ${sel}`)) {
      const h = el.getBoundingClientRect().height;
      if (h < floor + 8 - 0.5) bad.push(`the whole ${panel} panel's ${sel.slice(1)} is ${h.toFixed(0)} px, under ${floor + 8} (its floor and 8 px to spare)`);
    }
  }
  return bad;
}"""


# T2 review E2: whether the instrument panel shown is whole or paged.
SHAPE = "() => document.querySelector('.shell .inst .body [data-whole]') ? 'whole' : 'paged'"


# What must hold while a pad and a panel's dial are used (T1 review S2): the panel shown, the layout, the panel's dials.
SCREEN_HELD = """() => ({ panel: document.querySelector('.shell .inst')?.dataset.panel ?? null,
  size: document.documentElement.dataset.size, dial: !!document.querySelector('.shell .inst .body .dial') })"""


# T3 slice b (spec 9.4): the six punch pads, on the phone's Punch page of the Mix tab ("page") or in the band over the
# tablet pads ("band"): all six there in order, each at least 48 px each way, inside the screen, none overlapping
# another, nothing drawn over any of them (the element at its centre is the pad), and the band inside its 48 px space
# over the grid or the lanes (on a desk from PUNCH_COLUMN_MIN_W wide, a column beside the grid; F6 slice c). Absent pads fail.
PUNCH_ORDER = ["cut", "filter", "stutter", "echo", "wash", "riser"]
PUNCH = r"""([where, order]) => {
  const bad = [];
  const box = document.querySelector(where === 'band' ? '.shell .punchpads.punchslot' : '.mixtab .punchpads');
  if (!box || !box.getClientRects().length) return [`no punch pads (${where === 'band' ? 'the band over the pads' : 'the Punch page'})`];
  if (document.querySelectorAll('.punchpads').length !== 1) bad.push(`${document.querySelectorAll('.punchpads').length} sets of punch pads on screen, not 1`);
  const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
  const pads = [...box.querySelectorAll('[data-punch]')].filter((p) => p.getClientRects().length);
  const got = pads.map((p) => p.dataset.punch);
  if (got.join() !== order.join()) bad.push(`punch pads ${got.join(', ') || 'none'}, not ${order.join(', ')}`);
  const rs = pads.map((p) => p.getBoundingClientRect());
  const bx = box.getBoundingClientRect();
  rs.forEach((r, i) => {
    const n = got[i];
    if (r.width < 47.5 || r.height < 47.5) bad.push(`the ${n} pad is ${r.width.toFixed(0)} x ${r.height.toFixed(0)} px`);
    if (r.left < -0.5 || r.top < -0.5 || r.right > vw + 0.5 || r.bottom > vh + 0.5) bad.push(`the ${n} pad is outside the screen`);
    if (r.left < bx.left - 0.5 || r.right > bx.right + 0.5 || r.top < bx.top - 0.5 || r.bottom > bx.bottom + 0.5) bad.push(`the ${n} pad sticks out of its row`);
    for (let j = 0; j < i; j++) {
      const o = rs[j];
      if (Math.min(r.right, o.right) - Math.max(r.left, o.left) > 0.5 && Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 0.5) bad.push(`the ${n} pad overlaps the ${got[j]} pad`);
    }
    const at = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    if (!at || !pads[i].contains(at)) bad.push(`the ${n} pad is covered at its centre`);
    if (!pads[i].querySelector('svg') || !pads[i].dataset.word || pads[i].querySelector('b')?.textContent.trim() !== pads[i].dataset.word) bad.push(`the ${n} pad lacks its icon or its word`);
  });
  if (where === 'band') {
    const under = document.querySelector('.shell .deskgrid') || document.querySelector('.dock .nowlist');
    // F6 slice c: on a desk from PUNCH_COLUMN_MIN_W wide the pads are a column beside the grid, not a band over it.
    const column = !!document.querySelector('.tablet.landscape') && innerWidth >= PUNCH_COLUMN_MIN_W;
    if (column) {
      if (under && bx.right > under.getBoundingClientRect().left + 0.5) bad.push('the punch pads overlap the pads beside them');
    } else if (under && bx.bottom > under.getBoundingClientRect().top + 0.5) bad.push('the punch pads overlap the pads under them');
    if (bx.height < 47.5) bad.push(`the punch band is ${bx.height.toFixed(0)} px tall`);
  }
  return bad;
}""".replace("PUNCH_COLUMN_MIN_W", str(PUNCH_COLUMN_MIN_W))

# Where the punch walk presses the pads: the phone's Punch page and both tablet layouts.
PUNCH_SIZES = [((390, 844), "phone"), ((1280, 800), "landscape"), ((800, 1280), "portrait")]


def walk_punch(page, failures: list, playing: bool) -> None:
    """T3 slice b (spec 9.4, 9.6): at the phone size on the Mix tab's Punch page and at a desk and a dock size, the pads
    pass PUNCH, then a finger on Cut. Playing: Cut is held at once (the engine's state and the pad's look), a finger
    sliding onto Filter keeps Cut held and does not press Filter (pointer capture), and the lift lets Cut go. Stopped: a
    press shows nothing and does nothing (no pad held, lit or waiting; page errors are the caller's). Waits for every pad
    to end, so the walks after it hear the whole mix. Leaves the phone at 390 x 844 in Simple on the Play tab."""
    state = f"((p) => {E}.punchState().find((s) => s.pad === p))"
    mode = "playing" if playing else "stopped"
    if page.evaluate(f"{E}.playing") != playing:
        failures.append(f"punch walk: the transport is not {mode}")
    for size, orient in PUNCH_SIZES:
        page.set_viewport_size({"width": size[0], "height": size[1]})
        if not _wait(page, f"document.documentElement.dataset.size === {orient!r}", 2.0):
            failures.append(f"{size[0]}x{size[1]}: not the {orient} layout")
            continue
        if orient == "phone":
            page.click('[data-tab="mix"]')
            page.click('[data-page="mix:punch"]')
        _settle(page)
        where = f"{size[0]}x{size[1]} punch pads, {mode}"
        for b in page.evaluate(PUNCH, ["page" if orient == "phone" else "band", PUNCH_ORDER]):
            failures.append(f"{where}: {b}")
        cut, flt = page.locator('.punchpads [data-punch="cut"]'), page.locator('.punchpads [data-punch="filter"]')
        if not cut.count() or not flt.count():
            failures.append(f"{where}: no Cut or Filter pad to press")
            continue
        a, f = cut.bounding_box(), flt.bounding_box()
        page.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
        page.mouse.down()
        if playing:
            if not _wait(page, f"{state}('cut').held && !!document.querySelector('.punchpads [data-punch=cut].held')", 0.5):
                failures.append(f"{where}: a finger on Cut did not hold it")
            page.mouse.move(f["x"] + f["width"] / 2, f["y"] + f["height"] / 2, steps=4)
            time.sleep(0.1)
            if not page.evaluate(f"{state}('cut').held"):
                failures.append(f"{where}: Cut let go when the finger slid off it")
            if page.evaluate(f"{state}('filter').held"):
                failures.append(f"{where}: a finger sliding from Cut onto Filter pressed Filter")
        else:
            time.sleep(0.2)
            if page.evaluate(f"{E}.punchState().some((s) => s.held || s.start !== null)") or page.locator(".punchpads .held, .punchpads .on, .punchpads .pending").count():
                failures.append(f"{where}: a press while stopped held, lit or queued a pad")
        page.mouse.up()
        if not _wait(page, f"!{state}('cut').held && !document.querySelector('.punchpads .held')", 0.5):
            failures.append(f"{where}: lifting the finger did not let Cut go")
        if playing:
            # T3 review M6: Cut's end is a bar line of the transport and of what is heard: the transport's beats there
            # are a whole bar, and the bar the engine reports turns over on it (its last steps just before, its first just
            # after).
            grid = page.evaluate(
                f"""async () => {{ const e = {E}; const end = e.punchState().find((s) => s.pad === 'cut').end;
                  if (end === null) return null; const beats = e.beatsAt(end);
                  const until = (t) => new Promise((r) => {{ const k = () => e.audioNow() >= t ? r() : setTimeout(k, 5); k(); }});
                  await until(end - 0.12); const before = e.position();
                  await until(end + 0.12); const after = e.position();
                  return {{ beats, before, after }}; }}"""
            )
            if grid is None:
                failures.append(f"{where}: Cut let go has no end line")
            else:
                off = grid["beats"] / 4 - round(grid["beats"] / 4)
                if abs(off) > 1e-3:
                    failures.append(f"{where}: Cut ended at transport beat {grid['beats']:.4f}, not on a bar line")
                pb, pa = grid["before"], grid["after"]
                if pa["step"] > 3 or pb["step"] < 12:
                    failures.append(f"{where}: the bar heard does not change on Cut's end line (before {pb}, after {pa})")
            # T3 review M9: a pad held when the app goes to the background is let go.
            page.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2)
            page.mouse.down()
            if not _wait(page, f"{state}('cut').held", 0.5):
                failures.append(f"{where}: a finger on Cut did not hold it (second press)")
            page.evaluate(
                "() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });"
                " document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState; }"
            )
            if not _wait(page, f"!{state}('cut').held && !document.querySelector('.punchpads .held')", 0.5):
                failures.append(f"{where}: Cut stayed held with the app in the background")
            page.mouse.up()
        # Cut returns on the next bar line after release: wait until every pad is out.
        bar_s = 240.0 / page.evaluate(f"{E}.bpm")
        if not _wait(page, f"{E}.punchState().every((s) => s.start === null || (s.end !== null && s.end <= {E}.audioNow()))", bar_s * 2 + 1):
            failures.append(f"{where}: a punch pad never ended")
    page.set_viewport_size({"width": 390, "height": 844})
    _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    page.click('[data-tab="mix"]')
    page.click('[data-page="mix:master"]')
    page.click('[data-tab="play"]')
    print(f"punch walk ({mode}): {len(PUNCH_SIZES)} sizes")


class Fingers:
    """T3 slice c (spec 9.6): real touches through Chrome's DevTools (Input.dispatchTouchEvent), each finger its own id,
    so the page sees touch pointers with distinct pointerIds, as a phone sends them. `down`, `move` and `up` change one
    finger and send every finger still down."""

    def __init__(self, page):
        self.cdp = page.context.new_cdp_session(page)
        self.at: dict = {}

    def _send(self, typ: str) -> None:
        pts = [{"x": x, "y": y, "id": i} for i, (x, y) in self.at.items()]
        self.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd" if not pts else typ, "touchPoints": pts})

    def down(self, i: int, x: float, y: float) -> None:
        self.at[i] = (x, y)
        self._send("touchStart")

    def move(self, i: int, x: float, y: float) -> None:
        self.at[i] = (x, y)
        self._send("touchMove")

    def up(self, i: int) -> None:
        # Chrome lifts the points a touchEnd names; the others stay down.
        x, y = self.at.pop(i)
        self.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": [{"x": x, "y": y, "id": i}]})

    def lift_all(self) -> None:
        self.at.clear()
        self._send("touchEnd")


def _mid(page, sel: str):
    loc = page.locator(sel)
    if not loc.count():
        return None
    b = loc.first.bounding_box()
    return (b["x"] + b["width"] / 2, b["y"] + b["height"] / 2) if b else None


PULSE = """() => [...document.querySelectorAll('.deskgrid .cell.live.on .pulse')].map((p) => {
  const s = getComputedStyle(p);
  return s.display === 'none' ? -1 : Number(s.opacity);
})"""


def _harmony_build_cancel(page, failures: list, pad, drop) -> None:
    """F5 second fix (spec 8.9, 9.6): with a finger holding the harmony pad, DROP is armed and its build begins; a
    second finger's tap on DROP during the build (the non-primary tap `useTap` acts on) queues the cancel, and the build
    ends on the next bar line instead of falling. Leaves the drop off and the pad home."""
    bar = 240.0 / page.evaluate(f"{E}.getSong().bpm")
    t = Fingers(page)
    t.down(1, *pad)
    page.evaluate(f"{E}.drop()")
    if not _wait(page, f"{E}.dropShown().phase === 'build'", bar + 1.0):
        failures.append(f"harmony fingers: DROP armed did not start its build on the next bar line: {page.evaluate(f'{E}.dropShown()')}")
        t.lift_all()
        return
    t.down(2, *drop)
    time.sleep(0.1)
    t.up(2)
    time.sleep(0.2)
    st = page.evaluate(f"({{ pad: {E}.harmonyState().pos !== null, drop: {E}.dropShown() }})")
    if not (st["pad"] and st["drop"]["phase"] == "build" and st["drop"]["intent"] == "cancel"):
        failures.append(f"harmony fingers: DROP tapped by a second finger during its build, the pad held: {st} (wanted the pad set, the build's cancel queued)")
    t.lift_all()
    if not _wait(page, f"{E}.dropShown().phase === 'off' && {E}.dropShown().intent === 'none'", bar + 1.0):
        failures.append(f"harmony fingers: DROP tapped again during its build did not end it on the next bar line: {page.evaluate(f'{E}.dropShown()')}")
        if page.evaluate(f"{E}.dropShown().phase") == "on":
            page.evaluate(f"{E}.drop()")
        _wait(page, f"{E}.dropShown().phase === 'off'", 4 * bar + 2.0)
    _wait(page, f"{E}.harmonyState().pos === null", 1.0)


def walk_harmony_fingers(page, failures: list) -> None:
    """F5 slice d (spec 9.6, 10.4; F5 Done-when "pad plus Cut plus DROP held together all act"): at the desk (1280 x 800,
    Simple, the Harmony panel), the transport playing, three real touch points: a finger on the harmony pad, one on Cut,
    one on DROP; all three act while the others stay down (the pad's position is set, Cut is held, the drop is armed).
    Then, pad and Cut still held, a fourth finger taps a section pad, which queues. Lifting every finger lets the pad
    go home and Cut go. DROP and the section are put back, and the desk's Chords panel. Leaves the phone at 390 x 844 in
    Simple on the Play tab, as walk_fingers leaves it."""
    if not page.evaluate(f"{E}.playing"):
        failures.append("harmony fingers: the transport is not playing")
        return
    held = f"(() => {E}.punchState().find((s) => s.pad === 'cut').held)()"
    page.set_viewport_size({"width": 1280, "height": 800})
    if not _wait(page, "document.documentElement.dataset.size === 'landscape'", 2.0):
        failures.append("harmony fingers: 1280x800 is not the desk")
        return
    page.click('[data-appmode="simple"]')
    page.click('.rail [data-tab="harmony"]')
    _settle(page)
    if page.evaluate(f"{E}.dropShown().phase") != "off" or page.evaluate(f"{E}.dropShown().intent") != "none":
        failures.append(f"harmony fingers: the drop is not at rest before the walk: {page.evaluate(f'{E}.dropShown()')}")
        return
    pad, cut, drop = _mid(page, ".hpad .hlanes"), _mid(page, '.punchpads [data-punch="cut"]'), _mid(page, "#drop")
    playing = page.evaluate(f"{E}.position().section")
    other = (playing + 1) % page.evaluate(f"{E}.getSong().sections.length")
    sec = _mid(page, f'.secs [data-strip="{other}"]')
    if not (pad and cut and drop and sec):
        failures.append(f"harmony fingers: missing at the desk: pad {pad}, Cut {cut}, DROP {drop}, section {sec}")
        return
    t = Fingers(page)
    t.down(1, *pad)
    t.down(2, *cut)
    t.down(3, *drop)
    time.sleep(0.15)
    t.up(3)
    time.sleep(0.2)
    st = page.evaluate(f"({{ pad: {E}.harmonyState().pos !== null, cut: {held}, drop: {E}.dropShown().intent }})")
    if not (st["pad"] and st["cut"] and st["drop"] == "on"):
        failures.append(f"harmony fingers: pad, Cut and DROP touched together do not all act: {st} (wanted the pad set, Cut held, DROP on)")
    t.down(3, *sec)
    time.sleep(0.1)
    t.up(3)
    time.sleep(0.2)
    st = page.evaluate(f"({{ pad: {E}.harmonyState().pos !== null, cut: {held}, sec: {E}.pendingShown().section, held: {E}.dropShown().queued }})")
    # During the drop's build a tapped section may wait for the drop (spec 8.9): queued either way.
    if not (st["pad"] and st["cut"] and other in (st["sec"], st["held"])):
        failures.append(f"harmony fingers: a section tapped with the pad and Cut held: {st} (wanted the pad set, Cut held, section {other} queued)")
    t.lift_all()
    if not _wait(page, f"{E}.harmonyState().pos === null && !{held}", 1.0):
        failures.append("harmony fingers: lifting every finger left the pad or Cut held")
    # Put DROP and the section back.
    if other in (page.evaluate(f"{E}.pendingShown().section"), page.evaluate(f"{E}.dropShown().queued")):
        page.evaluate(f"{E}.switchSection({other})")
    # F5 second fix: the walk takes about a bar, so the armed drop may have begun its build by now (its intent is then
    # back to none); press DROP again in either case: armed it disarms, building it cancels on the next bar line.
    v = page.evaluate(f"{E}.dropShown()")
    if v["intent"] == "on" or (v["phase"] == "build" and v["intent"] == "none"):
        page.evaluate(f"{E}.drop()")
    if not _wait(page, f"{E}.dropShown().phase === 'off' && {E}.dropShown().intent === 'none'", 10.0):
        failures.append(f"harmony fingers: DROP pressed again did not cancel its build: {page.evaluate(f'{E}.dropShown()')}")
    else:
        _harmony_build_cancel(page, failures, pad, drop)
    page.click('.rail [data-tab="chords"]')
    _settle(page)
    # F5 fix E1: put back the phone walk_fingers left (390 x 844, Simple, the Play tab); the desk has no Play tab.
    page.set_viewport_size({"width": 390, "height": 844})
    if not _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0):
        failures.append("harmony fingers: 390x844 is not the phone")
        return
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    _settle(page)


def walk_fingers(page, failures: list) -> None:
    """T3 slice c (spec 9.5, 9.6), the transport playing. Many fingers: on the phone's Mix master page two dials turned
    at once, each by its own finger, end with their own values; at the desk an XY pad moved while a finger holds Cut, and
    three pads (Cut, Filter, Riser) held at once, one lifted while the others stay held. Movement: at the desk the pads
    of the playing section pulse (from their meters) and a held Filter pad moves the Mix Filter dial's ghost pointer;
    with motion off (the Mix switch) neither shows and the root is still. Leaves the phone at 390 x 844 in Simple on the
    Play tab, motion on."""
    if not page.evaluate(f"{E}.playing"):
        failures.append("fingers walk: the transport is not playing")
        return
    held = f"((p) => {E}.punchState().find((s) => s.pad === p).held)"
    t = Fingers(page)
    # Two dials at once (phone, Mix, master page).
    page.set_viewport_size({"width": 390, "height": 844})
    _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    page.click('[data-appmode="advanced"]')
    page.click('[data-tab="mix"]')
    page.click('[data-page="mix:master"]')
    _settle(page)
    a, b = _mid(page, '[data-dial="sweep"]'), _mid(page, '[data-dial="pump"]')
    if not a or not b:
        failures.append("fingers: no Filter or Pump dial on the Mix master page")
    else:
        page.evaluate(f"{E}.setMix('sweep', 0); {E}.setMix('pump', 0.5)")
        time.sleep(0.2)
        t.down(1, *a)
        t.down(2, *b)
        for k in range(1, 11):
            t.at[1] = (a[0], a[1] - 5 * k)
            t.move(2, b[0], b[1] + 5 * k)
            time.sleep(0.02)
        t.up(1)
        t.move(2, b[0], b[1] + 60)
        t.lift_all()
        time.sleep(0.3)
        mix = page.evaluate("""() => Object.fromEntries(['sweep', 'pump'].map((k) =>
          [k, Number(document.querySelector(`[data-dial="${k}"]`).dataset.value)]))""")
        if not mix["sweep"] > 0.15:
            failures.append(f"fingers: the Filter dial turned up by one finger while another turned Pump reads {mix['sweep']:.2f} (wanted above 0.15)")
        if not mix["pump"] < 0.35:
            failures.append(f"fingers: the Pump dial turned down by one finger while another turned Filter reads {mix['pump']:.2f} (wanted below 0.35)")
        page.evaluate(f"{E}.setMix('sweep', 0); {E}.setMix('pump', 0.5)")
    page.click('[data-page="mix:master"]')
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    # The desk: an XY pad and a pad together, then three pads.
    page.set_viewport_size({"width": 1280, "height": 800})
    if not _wait(page, "document.documentElement.dataset.size === 'landscape'", 2.0):
        failures.append("fingers: 1280x800 is not the desk")
    page.click('[data-tab="bass"]')
    _settle(page)
    xy, cut = _mid(page, '.xy[data-xy="bass"]'), _mid(page, '.punchpads [data-punch="cut"]')
    if not xy or not cut:
        failures.append("fingers: no Bass XY pad or Cut pad at the desk")
    else:
        box = page.locator('.xy[data-xy="bass"]').first.bounding_box()
        t.down(2, *cut)
        t.down(1, box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.5)
        for k in range(1, 9):
            t.move(1, box["x"] + box["width"] * (0.5 + 0.035 * k), box["y"] + box["height"] * (0.5 + 0.035 * k))
            time.sleep(0.02)
        time.sleep(0.1)
        p = page.evaluate(f"{E}.getSong().patches.bass")
        if abs(p["cutoff"] - 0.78) > 0.06 or abs(p["resonance"] - 0.22) > 0.06:
            failures.append(f"fingers: the XY pad moved while a finger held Cut reads {p['cutoff']:.2f} {p['resonance']:.2f} (wanted 0.78 0.22)")
        if not page.evaluate(f"{held}('cut') && !!document.querySelector('.punchpads [data-punch=cut].held')"):
            failures.append("fingers: Cut let go while another finger moved the XY pad")
        t.up(1)
        time.sleep(0.1)
        if not page.evaluate(f"{held}('cut')"):
            failures.append("fingers: lifting the XY finger let Cut go")
        t.lift_all()
        if not _wait(page, f"!{held}('cut')", 0.5):
            failures.append("fingers: lifting the last finger did not let Cut go")
    three = ["cut", "filter", "riser"]
    pts = [_mid(page, f'.punchpads [data-punch="{q}"]') for q in three]
    if not all(pts):
        failures.append("fingers: Cut, Filter or Riser missing from the desk's band")
    else:
        for i, pt in enumerate(pts):
            t.down(i + 1, *pt)
        time.sleep(0.15)
        st = page.evaluate(f"[{', '.join(f'{held}({q!r})' for q in three)}]")
        lit = page.locator(".punchpads .held").count()
        if st != [True, True, True] or lit != 3:
            failures.append(f"fingers: three fingers on Cut, Filter and Riser hold {st} with {lit} pads lit (wanted all three)")
        t.up(2)
        time.sleep(0.15)
        st = page.evaluate(f"[{', '.join(f'{held}({q!r})' for q in three)}]")
        if st != [True, False, True]:
            failures.append(f"fingers: lifting the finger on Filter left {st} held (wanted Cut and Riser only)")
        t.lift_all()
        if not _wait(page, f"{E}.punchState().every((s) => !s.held)", 0.5):
            failures.append("fingers: lifting every finger left a pad held")
    # Movement: the pads pulse, the Filter dial's ghost follows the Filter pad; motion off, neither.
    page.click('[data-appmode="advanced"]')
    page.click('[data-tab="mix"]')
    _settle(page)
    for on in (True, False):
        if not on:
            page.click('[data-motion="off"]')
            time.sleep(0.3)
        seen = []
        for _ in range(20):
            seen += page.evaluate(PULSE)
            time.sleep(0.05)
        f = _mid(page, '.punchpads [data-punch="filter"]')
        ghost = []
        if f and page.locator('.dial[data-dial="sweep"]').count():
            t.down(1, *f)
            for _ in range(15):
                ghost.append(page.evaluate("""() => { const d = document.querySelector('.dial[data-dial="sweep"]');
                  return [d.hasAttribute('data-moved'), getComputedStyle(d.querySelector('.ghost')).display !== 'none'
                    && Number(getComputedStyle(d.querySelector('.ghost')).opacity) > 0]; }"""))
                time.sleep(0.05)
            t.lift_all()
        else:
            failures.append("fingers: no Filter pad and Mix Filter dial together at the desk")
        still = page.evaluate("document.documentElement.classList.contains('still')")
        if on:
            if not seen or max(seen) <= 0:
                failures.append(f"motion on: no pad of the playing section pulsed ({len(seen)} pads read)")
            if not any(g[0] and g[1] for g in ghost):
                failures.append("motion on: a held Filter pad never showed on the Mix Filter dial")
            if still:
                failures.append("motion on: the root is still")
        else:
            if any(v > 0 for v in seen):
                failures.append("motion off: a pad still pulses")
            if any(g[1] for g in ghost):
                failures.append("motion off: the Filter dial's ghost still shows")
            if not still:
                failures.append("motion off: the root is not still")
    page.click('[data-motion="on"]')
    bar_s = 240.0 / page.evaluate(f"{E}.bpm")
    if not _wait(page, f"{E}.punchState().every((s) => s.start === null || (s.end !== null && s.end <= {E}.audioNow()))", bar_s * 2 + 1):
        failures.append("fingers: a punch pad never ended")
    page.click('[data-appmode="simple"]')
    page.set_viewport_size({"width": 390, "height": 844})
    _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    page.click('[data-tab="play"]')
    print("fingers walk: two dials, XY pad with a pad, three pads; pulse and ghost with motion on and off")


def tablet_layout(page, orient: str) -> list:
    """The layout checks of the tablet layout shown: the desk (landscape) or the dock (portrait), and T3's punch pads
    in the band over its pads."""
    return page.evaluate(DESK if orient == "landscape" else DOCK) + page.evaluate(PUNCH, ["band", PUNCH_ORDER])


def beside(page, failures: list, where: str, pad_for) -> None:
    """T1: the pads and one instrument used without changing screen, at the size and mode shown, with the Drums panel
    open: a pad (pad_for(section) is its selector) queues and is put back, and a drag on the panel's dial moves the song;
    the panel and the layout stay (T1 review S2), and the pads keep playing: the transport runs and moves on and the
    level stays up throughout (T1 review E1)."""
    screen0 = page.evaluate(SCREEN_HELD)

    def held(when: str, dial: bool) -> None:
        now = page.evaluate(SCREEN_HELD)
        if (now["panel"], now["size"]) != (screen0["panel"], screen0["size"]):
            failures.append(f"{where}: {when} changed the screen (panel {screen0['panel']} to {now['panel']}, layout {screen0['size']} to {now['size']})")
        if dial and not now["dial"]:
            failures.append(f"{where}: {when} closed the panel's dials")

    # The pads keep playing (T1 review E1), judged by the transport and the level, not by new notes: a slow
    # vibe's section (Ambient's A and D: a held synth and a drone) starts no note for 16 s. The level floor is
    # walk_rotate's: 20 dB under the quietest reading of the second before, never under -80 dB.
    base = []
    for _ in range(10):
        time.sleep(0.1)
        v = page.evaluate(f"{E}.level()")
        if v is not None and v > -200:
            base.append(v)
    floor = max(-80.0, (min(base) if base else -60.0) - 20.0)
    p0 = page.evaluate(f"{E}.position()")
    # K1 (C37): tapped early in a bar and its Next bar frame waited for, as walk_tablet's own pad tap: a tap late in a
    # bar can land on the bar line before the read (the toggle played, no longer pending), and the frame comes with the
    # next render, not at the click's return.
    bar_s = 240.0 / page.evaluate(f"{E}.bpm")
    if not _wait(page, f"{E}.position().step <= 2", bar_s + 1):
        print(f"{where}: the wait for step 2 or earlier timed out (step {page.evaluate(E + '.position().step')}); tapped anyway")
    sec = page.evaluate(f"{E}.schedulerSection()")
    sel = pad_for(sec)
    page.click(sel)
    if not _wait(page, f"!!document.querySelector('{sel}.pending')", 0.5):
        failures.append(f"{where}: a pad tap beside an open panel did not queue")
    held("a pad tap", False)
    page.click(sel)
    # Advanced Drums opens on its step grid: the Kit page has dials.
    if page.locator('.inst [data-page="drums:kit"]').count():
        page.click('.inst [data-page="drums:kit"]')
    dial = page.locator(".inst .body .dial").first
    if not dial.count():
        failures.append(f"{where}: the Drums panel shows no dial beside the pads")
    else:
        song0 = page.evaluate(f"JSON.stringify({E}.getSong())")
        b = dial.bounding_box()
        moved = False
        # Up, then down: a dial at its top or bottom moves the other way.
        for dy in (-40, 40):
            page.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
            page.mouse.down()
            page.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2 + dy, steps=4)
            page.mouse.up()
            moved = moved or page.evaluate(f"JSON.stringify({E}.getSong())") != song0
        if not moved:
            failures.append(f"{where}: a drag on the panel's dial changed nothing")
        held("a drag on the panel's dial", True)
    low = []
    end = time.time() + 0.5
    while time.time() < end:
        v = page.evaluate(f"{E}.level()")
        if v is None or v < floor:
            low.append(v)
        time.sleep(0.05)
    p1 = page.evaluate(f"{E}.position()")
    running = page.evaluate(f"{E}.running")
    if not (running and p1["playing"]) or (p1["bar"], p1["step"]) == (p0["bar"], p0["step"]):
        failures.append(f"{where}: the pads stopped while the panel was used (transport at {p0['bar']}.{p0['step']} then {p1['bar']}.{p1['step']}, running {running})")
    if low:
        failures.append(f"{where}: the level dropped under {floor:.1f} dB while the panel was used: {low[:4]}")
    if not page.locator(".dock .nowlist, .deskgrid").count():
        failures.append(f"{where}: the pads left the screen while the panel was used")


def walk_tablet(page, failures: list, out_dir: str | None, layout_only: str | None = None, half: int | None = None) -> int:
    """T1: the tablet sizes (1280 x 800, 1024 x 768 and 880 x 620 landscape, the desk; 800 x 1280, 768 x 1024 and 600 x 960
    portrait, the dock), in both modes, with every panel of the rail (each layer in each mode) and every page, a pad (or,
    on Simple portrait, an instrument's lane) waiting for the next bar and a section queued. Each screen gets the frame walk's
    checks (nothing scrolls, nothing cut off, text fits, no control under 48 px) and the layout's own; a missing
    screenshot fails. T2: an Advanced panel that PAGELESS names for the size (1280 x 800, 1024 x 768, 800 x 1280) and that
    still shows page chips fails, as does one whose XY pad or fader tracks keep less than 8 px over their floor, or that
    lacks a control of its phone pages (T2 review S1, S3). Then, at each size and in both modes, a pad tapped and a panel's dial dragged without changing screen
    (the panel and the layout held), the transport running and the level up throughout.
    The smoke's parts desk and dock run it without screenshots, each on the sizes of one layout (`layout_only`), after
    walk_frame at 412 x 915, which gives the phone's panels to compare with. Leaves the phone at 390 x 844 in Simple, on the Play tab."""
    tablets = [t for t in TABLET_SIZES if layout_only in (None, t[1])]
    if half:      # the smoke: the first size (whole panels) in one part, the other two in another
        tablets = tablets[:1] if half == 1 else tablets[1:]
    w = Walk(page, failures, out_dir)
    sec = page.evaluate(f"{E}.position().section")
    modes = {lid: page.evaluate(f"{E}.getSong().sections[{sec}].{lid}.mode") for lid in ["layer1", "layer2"]}
    bar_s = 240.0 / page.evaluate(f"{E}.bpm")

    def layout(size: tuple, orient: str, label: str) -> None:
        w.screen(size, label)
        for b in tablet_layout(page, orient):
            failures.append(f"{size[0]}x{size[1]} {label}: {b}")

    def pad_sel(orient: str, mode: str, s: int, inst: str) -> str:
        # Simple portrait's dock has the lanes: an instrument's label toggles it in the playing section.
        return f'[data-now="{inst}"]' if (orient, mode) == ("portrait", "simple") else f'[data-cell="{s}:{inst}"]'

    def settle_toggles() -> None:
        if not _wait(page, f"{E}.pendingShown().toggles.length === 0", bar_s * 2 + 1):
            failures.append("tablet walk: a pad's toggle never landed")

    for size, orient in tablets:
        page.set_viewport_size({"width": size[0], "height": size[1]})
        if not _wait(page, f"document.documentElement.dataset.size === {orient!r}", 2.0):
            failures.append(f"{size[0]}x{size[1]}: not the {orient} layout")
            continue
        whole_keys: dict = {}
        for mode in ("simple", "advanced"):
            page.click(f'[data-appmode="{mode}"]')
            adv = mode == "advanced"

            def no_pages(t: str, label: str, m: str | None = None) -> None:
                # T2: at a size of PAGELESS an Advanced panel it names shows no page chip.
                if adv and pageless(size, t, m):
                    _settle(page)
                    for b in page.evaluate(WHOLE, t):
                        failures.append(f"{size[0]}x{size[1]} {label}: {b}")
                    whole_keys.setdefault(f"{t}:{m}" if m else t, set()).update(page.evaluate(CONTROL_KEYS))
                    if t == "drums":  # D1 (item 018): the filter pad is in the Sound sheet; it counts only where it is found
                        page.click("#drums-sound")
                        page.wait_for_selector("[role=dialog], dialog[open]", timeout=5000)
                        whole_keys["drums"].update(page.evaluate(CONTROL_KEYS))
                        page.click("#sound-close")
                        page.wait_for_selector("dialog[open]", state="detached", timeout=5000)

            for t in PANELS:
                page.click(f'.rail [data-tab="{t}"]')
                label = f"{mode}-{orient}-{t}"
                if t == "harmony":
                    _settle(page)
                    HARMONY_SIZES.append((f"{size[0]}x{size[1]} {label}", page.evaluate(HARMONY_LANES)))
                if adv and t == "chords":
                    # T2 review E2: whole or paged does not follow the chord count (1 chord, then 8, then as it was).
                    _settle(page)
                    shape0 = page.evaluate(SHAPE)
                    ed = page.evaluate(f"(() => {{ const e = document.querySelector('.secs [data-strip].edit'); return e ? +e.dataset.strip : {E}.position().section; }})()")
                    seq0 = page.evaluate(f"{E}.getSong().sections[{ed}].chords")
                    for n in (1, 8):
                        page.evaluate(f"(n) => {E}.setChords({ed}, Array.from({{length: n}}, (_, i) => ({{degree: i % 7, bars: 1}})))", n)
                        _settle(page)
                        if page.evaluate(SHAPE) != shape0:
                            failures.append(f"{size[0]}x{size[1]} {label}: with {n} chords the panel turned {page.evaluate(SHAPE)} (it was {shape0})")
                    page.evaluate(f"(c) => {E}.setChords({ed}, c)", seq0)
                if t in ("layer1", "layer2"):
                    shapes = set()
                    for m in LAYER_MODES:
                        page.click(f'[data-mode="{t}:{m}"]')
                        _settle(page)
                        shapes.add(page.evaluate(SHAPE))
                        no_pages(t, f"{label}-{m}", m)
                        w.pages(size, f"{label}-{m}")
                        if m == "generative" and adv and pageless(size, t, m):
                            # Pulse adds its own dials and every other style has none: the whole panel holds both.
                            style = page.get_attribute("[data-leadstyle].on", "data-leadstyle")
                            for other in ("pulse", "hook"):
                                if other != style:
                                    page.click(f'[data-leadstyle="{other}"]')
                                    no_pages(t, f"{label}-{m}-{other}", m)
                                    w.pages(size, f"{label}-{m}-{other}")
                            page.click(f'[data-leadstyle="{style}"]')
                    page.click(f'[data-mode="{t}:{modes[t]}"]')
                    # T2 review E2, M5: a layer is whole or paged by size alone, the same in every mode.
                    if adv and len(shapes) > 1:
                        failures.append(f"{size[0]}x{size[1]} {label}: the layer is whole in some modes and paged in others")
                else:
                    no_pages(t, label)
                    w.pages(size, label)
                # The panel as it opens, with the layout's own checks.
                layout(size, orient, label)
            # A pad of the playing section waiting for the next bar (its hatched frame), then put back.
            sec = page.evaluate(f"{E}.schedulerSection()")
            sel = pad_sel(orient, mode, sec, "synth")
            was = page.evaluate(f"{E}.getSong().sections[{sec}].on.synth")
            # Tapped early in a bar, so the screen is taken well before the bar line.
            _wait(page, f"{E}.position().step <= 2", bar_s + 1)
            page.click(sel)
            if not _wait(page, f"!!document.querySelector('{sel}.pending')", 0.5):
                failures.append(f"{size[0]}x{size[1]} {mode}: a tapped pad does not show Next bar")
            layout(size, orient, f"{mode}-{orient}-pad-next-bar")
            page.click(sel)
            settle_toggles()
            if page.evaluate(f"{E}.getSong().sections[{sec}].on.synth") != was:
                page.click(sel)
                settle_toggles()
            # A section queued: the strip's Next bar (and on the grid the outlined column), then landed.
            n = page.evaluate(f"{E}.getSong().sections.length")
            nxt = (sec + 1) % n
            if n > 1:
                _wait(page, f"{E}.position().step <= 2", bar_s + 1)
                page.click(f'[data-strip="{nxt}"]')
                shown = f'[data-strip="{nxt}"].pending' if (orient, mode) == ("portrait", "simple") else f'[data-cell="{nxt}:drums"].nextcol'
                if not _wait(page, f"!!document.querySelector('{shown}')", 0.5):
                    failures.append(f"{size[0]}x{size[1]} {mode}: the queued section does not show Next bar")
                layout(size, orient, f"{mode}-{orient}-section-next-bar")
                if not _wait(page, f"{E}.position().section === {nxt}", bar_s * 2 + 1):
                    failures.append(f"{size[0]}x{size[1]} {mode}: the queued section never played")
        # T2 review S3: every control of the phone's Advanced panel (all its pages, at 412 x 915) is in the whole panel.
        for g, got in whole_keys.items():
            want = PHONE_KEYS.get(g)
            if not want:
                failures.append(f"{size[0]}x{size[1]}: no phone panel {g} to compare the whole one with")
                continue
            missing = sorted(want - got)
            if missing:
                failures.append(f"{size[0]}x{size[1]}: the whole {g} panel lacks controls of its phone pages: {', '.join(missing)}")
        # Pads and one instrument without changing screen, in both modes.
        for mode in ("advanced", "simple"):
            page.click(f'[data-appmode="{mode}"]')
            page.click('.rail [data-tab="drums"]')
            beside(page, failures, f"{size[0]}x{size[1]} {mode} {orient}", lambda s, o=orient, m=mode: pad_sel(o, m, s, "bass"))
            settle_toggles()
    page.click('[data-appmode="simple"]')
    page.set_viewport_size({"width": 390, "height": 844})
    _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    page.click('[data-tab="play"]')
    if out_dir:
        for size, orient in tablets:
            for label in TABLET_SCREENS[orient]:
                f = f"{size[0]}x{size[1]}-{label}.png"
                if not os.path.exists(os.path.join(out_dir, f)):
                    failures.append(f"tablet walk: no screenshot {f}")
    print(f"tablet walk: {w.count} screens at {len(tablets)} sizes in both modes")
    return w.count


def touch_page(browser):
    """The page of the walks: a phone or a tablet in the hands, so with touch and no fine pointer. The rules of the desktop
    (DESKTOP_QUERY of src/ui/size.ts) do not apply there."""
    return browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True).new_page()


# DT-5: the desktop, a wide screen with a mouse.
DESKTOP_SIZES = [(1024, 768), (1279, 800), (1440, 900), (1920, 1080)]
DESKTOP_MIN_TEXT = 14
# The Advanced panels that show whole there, with no page chips.
DESKTOP_WHOLE = {(1024, 768): ["chords", "mix"], (1279, 800): PANELS[1:], (1440, 900): PANELS[1:], (1920, 1080): PANELS[1:]}

# Every text on the screen that is under the least size.
SMALL_TEXT = r"""(least) => {
  const out = new Set();
  const all = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (all.nextNode()) {
    const t = all.currentNode, e = t.parentElement;
    if (!t.data.trim() || e.closest('script, style') || !e.checkVisibility({ visibilityProperty: true })) continue;
    const r = document.createRange();
    r.selectNodeContents(t);
    const b = r.getBoundingClientRect(), px = parseFloat(getComputedStyle(e).fontSize);
    if (b.width >= 2 && b.height >= 2 && px < least - 0.01) out.add(`${JSON.stringify(t.data.trim().slice(0, 30))} at ${px} px`);
  }
  return [...out];
}"""

# What was empty: the harmony pad's height and width in its half, the section columns against the row labels, the punch pads
# against the pads' half, and the margins of the two halves.
DESKTOP_FILL = r"""() => {
  const box = (q) => { const b = document.querySelector(q)?.getBoundingClientRect(); return b && { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height }; };
  const cells = [...document.querySelectorAll('.deskgrid .cell[data-cell$=":drums"]')].map((c) => c.getBoundingClientRect());
  return { vw: innerWidth, vh: innerHeight, inst: box('.inst'), body: box('.inst .body'), lanes: box('.hlanes'), rail: box('.rail'), row: box('.rowhead.deskrow'),
    cell: cells[0]?.width ?? 0, first: cells[0]?.left ?? 0, cellsEnd: cells.at(-1)?.right ?? 0, punch: box('.punchslot'), grid: box('.deskgrid'), deck: box('.deck .top') };
}"""


def desktop_fill(m: dict) -> list[str]:
    """What is still empty or uneven on the desktop, from DESKTOP_FILL with Harmony open."""
    out = []
    lanes, rail = m["lanes"], m["rail"]
    if lanes["h"] < 0.75 * m["body"]["h"] or lanes["w"] < 0.75 * rail["w"]:
        out.append(f"the harmony lanes are {lanes['w']:.0f} x {lanes['h']:.0f} px in a half of {rail['w']:.0f} x {m['body']['h']:.0f}")
    if m["vw"] >= 1440 and m["cell"] < 0.6 * m["row"]["w"]:
        out.append(f"a section column is {m['cell']:.0f} px beside row labels of {m['row']['w']:.0f}")
    if m["vw"] >= 1280 and (abs(m["punch"]["t"] - m["grid"]["t"]) > 1 or abs(m["punch"]["b"] - m["deck"]["b"]) > 1):
        out.append(f"the punch pads run from {m['punch']['t']:.0f} to {m['punch']['b']:.0f} px, the pads beside them from {m['grid']['t']:.0f} to {m['deck']['b']:.0f}")
    left, right = m["punch"]["l"], m["vw"] - rail["r"]
    if abs(left - right) > 1:
        out.append(f"{left:.0f} px at the left edge and {right:.0f} at the right")
    return out


def walk_desktop(browser, base: str, failures: list, out_dir: str | None = None) -> int:
    """DT-5: the desktop at 1024, 1440 and 1920 px wide, and at the last width under the 1280 px rules, in a page with a mouse and no touch. Every panel, page, layer mode
    and sheet, in both modes: the frame walk's checks, no text under 14 px, the panels of DESKTOP_WHOLE whole, and nothing left empty
    (desktop_fill). Then what a finger holds or drags, with the mouse and with the keys (desktop_hands)."""
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(BAG_SEED)
    n = 0
    try:
        page.goto(base)
        close_picker(page)
        page.evaluate("window.__keeper.create()")
        _wait(page, "window.__keeper.list().then(l => l.length >= 1 && l.some(s => s.name === 'Song 1'))", 3.0)
        page.click('[data-strip="1"]')
        for size in DESKTOP_SIZES:
            page.set_viewport_size({"width": size[0], "height": size[1]})
            w = Walk(page, failures, out_dir)

            def look(label: str, size=size, w=w) -> None:
                if label.startswith("sheet"):  # a sheet lies over the panel: its own checks, no page of a picker turned under it
                    _settle(page)
                    for b in page.evaluate(CHECK) + page.evaluate(SMALL):
                        failures.append(f"{size[0]}x{size[1]} desktop-{label}: {b}")
                    if out_dir:
                        page.screenshot(path=os.path.join(out_dir, f"{size[0]}x{size[1]}-desktop-{label}.png"))
                    w.count += 1
                else:
                    w.screen(size, f"desktop-{label}")
                for b in page.evaluate(SMALL_TEXT, DESKTOP_MIN_TEXT):
                    failures.append(f"{size[0]}x{size[1]} desktop-{label}: text under {DESKTOP_MIN_TEXT} px: {b}")

            def pages(label: str) -> None:
                keys = page.eval_on_selector_all(".inst .body [data-page]", "els => els.map(e => e.dataset.page)")
                for k in keys or [None]:
                    if k:
                        page.click(f'[data-page="{k}"]')
                    look(f"{label}-{k.split(':')[1]}" if k else label)
                if keys:
                    page.click(f'[data-page="{keys[0]}"]')

            for mode in ("simple", "advanced"):
                page.click(f'[data-appmode="{mode}"]')
                for t in PANELS:
                    page.click(f'.rail [data-tab="{t}"]')
                    _settle(page)
                    if t == "harmony":
                        failures += [f"{size[0]}x{size[1]} desktop-{mode}: {b}" for b in desktop_fill(page.evaluate(DESKTOP_FILL))]
                    if mode == "advanced" and t in DESKTOP_WHOLE[size] and page.evaluate(SHAPE) != "whole":
                        failures.append(f"{size[0]}x{size[1]} desktop-advanced-{t}: the panel is not whole")
                    if t in ("layer1", "layer2"):
                        was = page.get_attribute("[data-mode].on", "data-mode")
                        for m in LAYER_MODES:
                            page.click(f'[data-mode="{t}:{m}"]')
                            pages(f"{mode}-{t}-{m}")
                        page.click(f'[data-mode="{was}"]')
                    else:
                        pages(f"{mode}-{t}")
            for name, opens in DESKTOP_SHEETS:
                if name == "borrow":
                    page.click('[data-appmode="simple"]')
                    page.click('.rail [data-tab="chords"]')
                elif opens.startswith("#drums"):
                    page.click('.rail [data-tab="drums"]')
                    if not page.locator(opens).count():
                        continue
                if name == "section":
                    page.focus(opens)
                    page.keyboard.press("Shift+Enter")
                else:
                    page.click(opens)
                page.wait_for_selector("dialog[open]", timeout=5000)
                look(f"sheet-{name}")
                page.keyboard.press("Escape")
                page.wait_for_selector("dialog[open]", state="detached", timeout=5000)
            n += w.count
        page.set_viewport_size({"width": 1440, "height": 900})
        desktop_hands(page, failures)
        failures += [f"desktop: page error: {e}" for e in errors]
    finally:
        ctx.close()
    print(f"desktop walk: {n} screens at {len(DESKTOP_SIZES)} sizes, then the mouse and the keys")
    return n


DESKTOP_SHEETS = [("vibes", "#new-jam"), ("songs", "#songs-open"), ("section", '[data-strip="0"]'), ("sound", "#drums-sound"), ("borrow", "#chord-vibe")]


def desktop_hands(page, failures: list) -> None:
    """With the mouse and then with the keys: a dial, an XY pad and the harmony pad dragged, a punch pad held and let go, a
    section held for its sheet, a follow chip and Latch. The keys go to each one with Tab."""
    def say(ok: bool, what: str) -> None:
        if not ok:
            failures.append(f"desktop: {what}")

    def held(pad: str) -> bool:
        return page.evaluate(f"{E}.punchState().some(s => s.pad === '{pad}' && s.held)")

    def spot(sel: str) -> tuple:
        b = page.locator(sel).first.bounding_box()
        return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2

    def drag(sel: str, dx: int, dy: int, read) -> tuple:
        x, y = spot(sel)
        before = read()
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + dx, y + dy, steps=4)
        during = read()
        page.mouse.up()
        return before, during

    def tab_to(sel: str) -> bool:
        page.mouse.click(2, 2)
        for _ in range(140):
            page.keyboard.press("Tab")
            if page.evaluate("(s) => !!document.activeElement?.closest(s)", sel):
                return True
        return False

    page.click('[data-appmode="simple"]')
    page.click("#play")
    say(_wait(page, f"{E}.playing", 5.0), "Play did not start")
    # ---- the mouse
    page.click('.rail [data-tab="drums"]')
    for sel, at in ((".inst .dial", "data-value"), (".inst .xy", "data-value")):
        a, b = drag(sel, 30, -40, lambda s=sel, k=at: page.get_attribute(s, k))
        say(a != b, f"the mouse does not drag {sel}")
    # The tempo, a send and a fader are dragged, and the drum steps painted.
    a, b = drag("#bpm", 0, -40, lambda: page.evaluate(f"{E}.bpm"))
    say(a != b, "the mouse does not drag the tempo")
    page.click('[data-appmode="advanced"]')
    a, b = drag(".inst .send", 25, 0, lambda: page.inner_text(".inst .send b"))
    say(a != b, "the mouse does not drag a send")
    steps = "() => [...document.querySelectorAll('.drow .cell')].slice(1, 4).map((c) => c.classList.contains('on')).join()"
    x, y = spot(".drow .cell:nth-child(2)")
    x2, _ = spot(".drow .cell:nth-child(4)")
    a = page.evaluate(steps)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x2, y, steps=6)
    page.mouse.up()
    _settle(page)
    b = page.evaluate(steps)
    say(a == "false,false,false" and b == "true,true,true", f"the mouse does not paint the drum steps: {a} to {b}")
    page.click('.rail [data-tab="mix"]')
    a, b = drag(".fader .ftrack", 0, 30, lambda: page.inner_text(".fader .fval"))
    say(a != b, "the mouse does not drag a fader")
    page.click('[data-appmode="simple"]')
    page.click('.rail [data-tab="harmony"]')
    pos = f"{E}.harmonyState().pos"
    a, b = drag(".hlanes", 40, -60, lambda: page.evaluate(pos))
    say(a is None and b is not None, "the mouse does not play the harmony pad")
    say(page.evaluate(pos) is None, "the harmony pad stays on when the mouse lets go")
    page.mouse.move(*spot('[data-punch="cut"]'))
    page.mouse.down()
    say(held("cut"), "the mouse does not hold Cut")
    page.mouse.up()
    say(not held("cut"), "Cut stays held when the mouse lets go")
    page.mouse.move(*spot('[data-strip="0"]'))
    page.mouse.down()
    say(_wait(page, "!!document.querySelector('dialog[open]')", 2.0), "a held mouse button opens no sheet on a section")
    page.mouse.up()
    page.keyboard.press("Escape")
    page.wait_for_selector("dialog[open]", state="detached", timeout=5000)
    # ---- the keys
    for key in ("Space", "Enter"):
        say(tab_to('[data-punch="cut"]'), "Tab does not reach Cut")
        page.keyboard.down(key)
        say(held("cut"), f"{key} does not hold Cut")
        page.keyboard.up(key)
        say(not held("cut"), f"Cut stays held after {key}")
    page.keyboard.down("Space")
    page.keyboard.press("Tab")
    say(not held("cut"), "Cut stays held when the focus leaves it")
    page.keyboard.up("Space")
    say(tab_to(".hlanes"), "Tab does not reach the harmony pad")
    page.keyboard.press("ArrowUp")
    low = page.evaluate(pos)
    page.keyboard.press("ArrowUp")
    page.keyboard.press("ArrowRight")
    high = page.evaluate(pos)
    say(bool(low and high) and high["height"] > low["height"] and high["expression"] > low["expression"], f"the arrows do not move the harmony pad: {low} to {high}")
    page.keyboard.press("Control+ArrowUp")
    say(page.evaluate(pos) == high, "Control with an arrow moves the harmony pad")
    page.keyboard.press("Escape")
    say(page.evaluate(pos) is None, "Escape does not lift the harmony pad")
    page.keyboard.press("ArrowUp")
    page.keyboard.press("Tab")
    say(page.evaluate(pos) is None, "the harmony pad stays on when the focus leaves it")
    for sel, read in (('[data-follow="lead"]', "aria-checked"), ("[data-latch]", "aria-checked")):
        for key in ("Space", "Enter"):
            say(tab_to(sel), f"Tab does not reach {sel}")
            was = page.get_attribute(sel, read)
            page.keyboard.press(key)
            _settle(page)
            say(page.get_attribute(sel, read) != was, f"{key} does not switch {sel}")
    page.click("#play")


# The lab's own checks, shared with tools/smoke.py's walk_lab (M8 S2).
LAB_SMALL = ("[...document.querySelectorAll('.lab button, .lab textarea')].filter(b => { const r = b.getBoundingClientRect();"
             " return r.width > 0 && (r.width < 48 || r.height < 48) }).map(b => b.textContent.trim() || b.className)")


# M8 S2 (SPEC 8.6, text always fits its tile): a lab button whose label overflows its box or wraps to a second line,
# and a document wider than the viewport.
LAB_FIT = ("(() => { const bad = []; for (const b of document.querySelectorAll('.lab button')) {"
           " const r = b.getBoundingClientRect(); if (r.width === 0) continue;"
           " const t = b.textContent.trim(); if (b.scrollWidth > b.clientWidth) { bad.push(`${t}: overflows`); continue; }"
           " const g = document.createRange(); g.selectNodeContents(b);"
           " const tops = new Set([...g.getClientRects()].filter(q => q.width > 0).map(q => Math.round(q.top)));"
           " if (tops.size > 1) bad.push(`${t}: wraps to ${tops.size} lines`); }"
           " const w = document.documentElement.scrollWidth; if (w > innerWidth) bad.push(`document ${w} px wide in ${innerWidth}`);"
           " return bad })()")


# C55b (N1 slice d): the lab (`#lab`, MELODY-SPEC 8) at the phone's least size, in a fresh browser context so its own
# storage key starts empty: both rounds, at the top, at the first vibe's seeds and at the end of the list, and with Copy results' fallback box.
LAB_SIZES = [(360, 640), (1280, 800)]
# W5: the short round (round 3, the default) first; its "vibe" screen is the pair the page opens at.
LAB_SCREENS = [f"lab-round{r}-{at}" for r in (3, 2, 1) for at in ("top", "vibe", "end")] + ["lab-copy-fallback"]


def walk_lab_shots(browser, base: str, failures: list, out_dir: str | None) -> int:
    return sum(_walk_lab_size(browser, base, failures, out_dir, size) for size in LAB_SIZES)


def _walk_lab_size(browser, base: str, failures: list, out_dir: str | None, size) -> int:
    """`#lab` at each of LAB_SIZES: no control under 48 px (SMALL and LAB_SMALL, as the frame walk and the smoke's
    walk_lab), no lab label that overflows or wraps and a document no wider than the viewport (LAB_FIT), in the short
    round (the default), round 2 and round 1, at the top, at the first vibe and scrolled to the end, and with the fallback box Copy results shows when the clipboard refuses.
    Each screen is saved; a missing one fails the run. Returns the number of screens checked."""
    w, h = size
    ctx = browser.new_context(viewport={"width": w, "height": h})
    page = ctx.new_page()
    errors: list = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    count = 0
    try:
        page.goto(f"{base}/index.html#lab")
        opened = "!!window.__lab && !!document.querySelector('[data-lab-tally]') && !!document.querySelector('[data-lab-tally2]')"
        if not _wait(page, opened, 8.0):
            failures.append("lab walk: the page did not open")
            return 0

        def screen(label: str) -> None:
            nonlocal count
            where = f"{w}x{h} {label}"
            time.sleep(0.15)
            for b in page.evaluate(SMALL):
                failures.append(f"{where}: under 48 px: {b}")
            for b in page.evaluate(LAB_SMALL):
                failures.append(f"{where}: lab control under 48 px: {b}")
            for b in page.evaluate(LAB_FIT):
                failures.append(f"{where}: {b}")
            if out_dir:
                page.screenshot(path=os.path.join(out_dir, f"{w}x{h}-{label}.png"))
            count += 1

        if page.evaluate("window.__lab.round()") != 3:
            failures.append("lab walk: the short round is not the default")
        for r in ("3", "2", "1"):
            page.click(f'[data-lab-round="{r}"]')
            if page.evaluate("window.__lab.round()") != int(r):
                failures.append(f"lab walk: round {r} did not open")
            # The lab scrolls inside `.lab` (overflow-y auto), not the document.
            page.evaluate("document.querySelector('.lab').scrollTop = 0")
            screen(f"lab-round{r}-top")
            first = "[data-lab-open]" if r == "3" else "[data-lab-vibe]"
            page.evaluate(f"document.querySelector({first!r}).scrollIntoView({{block: 'start'}})")
            screen(f"lab-round{r}-vibe")
            page.evaluate("(() => { const l = document.querySelector('.lab'); l.scrollTop = l.scrollHeight })()")
            if page.evaluate("document.querySelector('.lab').scrollTop") <= 0:
                failures.append(f"lab walk: round {r}: the list did not scroll to its end")
            screen(f"lab-round{r}-end")
        page.evaluate("() => { Object.defineProperty(navigator.clipboard, 'writeText',"
                      " { configurable: true, value: () => Promise.reject(new Error('refused')) }) }")
        page.click("[data-lab-copy]")
        if not _wait(page, "!!document.querySelector('[data-lab-manual]')", 3.0):
            failures.append("lab walk: no fallback box when the clipboard refused")
        else:
            page.evaluate("document.querySelector('[data-lab-manual]').scrollIntoView({block: 'center'})")
            screen("lab-copy-fallback")
    finally:
        failures.extend(f"lab walk: page error: {e}" for e in errors)
        ctx.close()
    if out_dir:
        for label in LAB_SCREENS:
            f = f"{w}x{h}-{label}.png"
            if not os.path.exists(os.path.join(out_dir, f)):
                failures.append(f"lab walk: no screenshot {f}")
    print(f"lab walk: {count} screens at {w} x {h}")
    return count


class _Done(Exception):
    """Ends a --lab run early, inside the browser's context manager."""


def main() -> int:
    from playwright.sync_api import sync_playwright

    argv = sys.argv[1:]
    args = [a for a in argv if a != "--lab"]
    lab_only = "--lab" in argv
    root = args[0] if len(args) > 0 else "dist"
    out = args[1] if len(args) > 1 else "shots"
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):  # stale screens of earlier rows must not pass for the current build
        if f.endswith(".png"):
            os.remove(os.path.join(out, f))
    port = 4181
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--directory", root],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(1)
    failures: list[str] = []
    try:
        with sync_playwright() as p:
            chrome = "/usr/bin/google-chrome"
            kwargs = {"executable_path": chrome} if os.path.exists(chrome) else {}
            browser = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"], **kwargs)
            if lab_only:  # C55b: the lab walk alone (--lab)
                n = walk_lab_shots(browser, f"http://localhost:{port}", failures, out)
                browser.close()
                raise _Done
            page = touch_page(browser)
            errors: list[str] = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            # F1 review E1: the bag is seeded before the first load, so the run is the same every time. SHOTS_LAUNCH=<id>
            # keeps that vibe's launch jam open for the walks (a check of one vibe's screens, e.g. drone); by default the
            # default song is opened from Songs, as the smoke's open_app does, so the walks measure what they did
            # before F1.
            launch = os.environ.get("SHOTS_LAUNCH")
            page.add_init_script(bag_seed(launch) if launch else BAG_SEED)
            page.goto(f"http://localhost:{port}/index.html")
            end = time.time() + 5
            while time.time() < end and not page.evaluate("!!window.__groovebox"):
                time.sleep(0.05)
            close_picker(page)
            if launch:
                if page.evaluate(f"{E}.getSong().style") != launch:
                    failures.append(f"SHOTS_LAUNCH={launch}: the launch jam is {page.evaluate(f'{E}.getSong().style')!r}")
            else:
                page.evaluate("window.__keeper.create()")
                if not _wait(page, "window.__keeper.list().then(l => l.length === 1 && l[0].name === 'Song 1')", 3.0):
                    failures.append("the default song did not open from Songs")
            sample_play(page, failures, "first tap after load", True)
            page.click('[data-strip="1"]')  # Groove: every instrument on
            time.sleep(2.5)
            # F1: the vibe picker at the four sizes of its Done-when line.
            n = walk_picker(page, failures, out)
            n += walk_frame(page, failures, out)
            # F2: the kick quadrant at the four sizes of its Done-when line, both modes; DROP and Morph unmoved.
            n += walk_kick_pad(page, failures, out)
            n += walk_live(page, failures, out)
            # P10d: with Ambient (Morph on) playing, every tap during a morph.
            walk_play_button(page, failures, "Ambient, Morph on")
            # T1: the tablet sizes, last (the walks above are the phone's).
            n += walk_tablet(page, failures, out)
            n += walk_desktop(browser, page.url.split("#")[0], failures, out)
            # F6 (spec 10.6, review S1): PERFORM_MM at the Y700 viewport, both modes, and the opening panel.
            walk_perform_mm(page, failures)
            # T3 slice b: the punch pads pressed while playing, then while stopped.
            walk_punch(page, failures, True)
            # T3 slice c: many fingers, and the movement on and off.
            walk_fingers(page, failures)
            # F5 slice d (spec 9.6): the harmony pad with Cut, DROP and a section pad.
            walk_harmony_fingers(page, failures)
            page.click("#play")
            _wait(page, f"!{E}.playing", 3.0)
            walk_punch(page, failures, False)
            failures += [f"page error: {e}" for e in errors]
            # C55b: the lab at 360 x 640, in its own context.
            n += walk_lab_shots(browser, f"http://localhost:{port}", failures, out)
            browser.close()
    except _Done:
        pass
    finally:
        server.terminate()
    print(f"{n} screens saved to {out}/")
    for where, m in HARMONY_SIZES:
        print(f"harmony pad {where}: {m['wide']} wide lanes, shortest {m['min'] if m['min'] is None else round(m['min'], 1)} px")
    failures += harmony_failures(HARMONY_SIZES)
    if failures:
        print("SHOTS FAILED")
        for f in failures:
            print(" -", f)
        return 1
    print("SHOTS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
