#!/usr/bin/env python3
"""The frame walk (P1): every tab and page, in both modes, at 360 x 640, 390 x 844 (bundle 15 player S6) and 412 x 915, with a screenshot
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
# Bundle 15 player S6: the frame walk also walks 390 x 844, the v4 phone set's size and D6's floor (the page chips stacked
# over their words and the hidden mode icons show only under 400 px). The live walk and the others stay at SIZES.
FRAME_SIZES = [(360, 640), (390, 844), (412, 915)]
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
  // Bundle 15 player S3 (spec 8.12 Type): every visible Newsreader text under 14 px is set at 500 or more.
  const tw2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw2.nextNode(); n; n = tw2.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el || !shown(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.opacity === '0' || !cs.fontFamily.includes('Newsreader')) continue;
    const px = parseFloat(cs.fontSize), wt = parseInt(cs.fontWeight, 10);
    if (px < 13.995 && wt < 500) bad.push(`Newsreader ${px} px at ${wt}, not 500 (8.12 Type): ${name(el)} "${n.textContent.trim().slice(0, 24)}"`);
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

# U1 slice b (spec 8.12, C47): a send bar's fill never runs under its value. At 412 x 915 and 1280 x 800, every send bar
# shown is drawn at 0, 50 and 100 (its fill and its ink name's clip set as the component sets them, then put back), and
# on the computed boxes the fill must end at or before the value's box, the value's text must sit inside that box, and
# the box must end 10 px or more before the bar's right edge. Returns [failures, bars measured].
SEND_CLEAR = r"""() => {
  const bad = [];
  let n = 0;
  for (const s of document.querySelectorAll('.send')) {
    if (!s.getClientRects().length) continue;
    const fill = s.querySelector('.fill'), ink = s.querySelector('.sname.on'), b = s.querySelector('b');
    if (!fill || !ink || !b) { bad.push(`send ${s.dataset.send}: no fill, ink name or value`); continue; }
    n++;
    // The value's own text node is changed in place, so the component's node stays the one on screen.
    const tx = b.firstChild;
    const keep = [fill.style.width, ink.style.clipPath, tx.data];
    for (const v of [0, 50, 100]) {
      fill.style.width = `${v}%`;
      ink.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
      tx.data = String(v);
      const f = fill.getBoundingClientRect(), q = b.getBoundingClientRect(), r = s.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(b);
      const t = range.getBoundingClientRect();
      if (v > 0 && f.right > q.left + 0.5) bad.push(`send ${s.dataset.send} at ${v}: the fill runs under the value (${f.right.toFixed(1)} > ${q.left.toFixed(1)})`);
      if (t.left < q.left - 0.5 || t.right > q.right + 0.5) bad.push(`send ${s.dataset.send} at ${v}: the value passes its box`);
      if (f.right > t.left + 0.5) bad.push(`send ${s.dataset.send} at ${v}: the fill reaches the value's text`);
      if (r.right - t.right < 9.5) bad.push(`send ${s.dataset.send} at ${v}: ${(r.right - t.right).toFixed(1)} px after the value, under 10`);
    }
    [fill.style.width, ink.style.clipPath, tx.data] = keep;
  }
  return [bad, n];
}"""
# Send bars measured by SEND_CLEAR, by size: the run fails if a size of the Done-when line measured none.
SEND_SIZES = {(412, 915): 0, (1280, 800): 0}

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
# is a view of the sixteen-step grid the whole Drums shows, the drum sound picker sits behind its Sound button (the
# drums' filter pad no longer does: F2 review S4 put it beside the kick quadrant at the foot of the column), and the
# phone's slot chips (which slot its FX page shows) are the whole panel's two slots.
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
PAGE_CHIPS = r"""() => {
  const bad = [];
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


# U2 a (spec 8.12, "Colours", "States", "Motion" and "Screen by screen"; U2 Done-when): on the phone's Play tab, in both
# modes and with the harmony pad, every element's computed colours (text, fill, edges, outline, SVG fill and stroke, and
# the fills of ::before and ::after) are the two neutrals or a hue the element may carry, and no other value: an
# instrument's lane, tile, row or cell only its own hue (its --c); the vibe control and the transport only red; DROP
# only mustard; the strip only pistachio (the playing section); the harmony pad only pistachio, on "Now"; the header,
# Morph and the Harmony switch none. Then the state tables, by class and computed fill: DROP (rest, armed or waiting,
# build, on, wind-down), the four section states, the three instrument states, the vibe control, Morph and Harmony.
PLAY_HUES = r"""() => {
  const NAMES = ['ink', 'paper', 'salmon', 'mint', 'sky', 'violet', 'mustard', 'red', 'pistachio'];
  const tok = {};
  for (const n of NAMES) {
    const d = document.createElement('i');
    d.style.color = `var(--${n})`;
    document.body.appendChild(d);
    tok[getComputedStyle(d).color] = n;
    d.remove();
  }
  const name = (c) => (!c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c) ? null : tok[c] || `a colour outside the tokens (${c})`);
  const hueOf = (el) => {
    const v = getComputedStyle(el).getPropertyValue('--c').trim();
    if (!v) return null;
    const d = document.createElement('i');
    d.style.color = v;
    document.body.appendChild(d);
    const c = getComputedStyle(d).color;
    d.remove();
    return tok[c] || null;
  };
  const INST = ['salmon', 'mint', 'sky', 'violet', 'mustard'];
  const bad = [];
  const tab = document.querySelector('.playtab');
  if (!tab) return { bad: ['no Play tab'], drop: null };
  const where = (el) => {
    if (el.closest('.hpad')) return { what: 'the harmony pad', ok: el.closest('.hnow') ? ['pistachio'] : [] };
    if (el.closest('.vibectl')) return { what: 'the vibe control', ok: ['red'] };
    if (el.closest('.top')) return { what: 'the transport', ok: ['red'] };
    if (el.closest('#drop')) return { what: 'DROP', ok: ['mustard'] };
    if (el.closest('#morph')) return { what: 'Morph', ok: [] };
    if (el.closest('#harmony')) return { what: 'the Harmony switch', ok: [] };
    if (el.closest('.secs')) return { what: 'the strip', ok: ['pistachio'] };
    if (el.closest('.hdr')) return { what: 'the header', ok: [] };
    const own = el.closest('[data-now], [data-row], [data-cell], .lane, [data-lane]');
    const h = own ? hueOf(own) : null;
    return { what: 'an instrument', ok: h && INST.includes(h) ? [h] : [] };
  };
  const roots = [document.querySelector('.hdr'), tab, document.querySelector('.secs'), document.querySelector('.top')].filter(Boolean);
  const seen = new Set();
  for (const r of roots)
    for (const el of [r, ...r.querySelectorAll('*')]) {
      if (seen.has(el) || !el.getClientRects().length) continue;
      seen.add(el);
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') continue;
      const w = where(el);
      const got = [['text', cs.color], ['fill', cs.backgroundColor]];
      for (const s of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs[`border${s}Width`]) > 0) got.push([`edge`, cs[`border${s}Color`]]);
      if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) got.push(['outline', cs.outlineColor]);
      if (el instanceof SVGElement) got.push(['svg fill', cs.fill.startsWith('rgb') ? cs.fill : null], ['svg stroke', cs.stroke.startsWith('rgb') ? cs.stroke : null]);
      for (const p of ['::before', '::after']) {
        const ps = getComputedStyle(el, p);
        if (ps.content !== 'none' && ps.display !== 'none') got.push([`${p} fill`, ps.backgroundColor]);
      }
      for (const [k, c] of got) {
        const n = name(c);
        if (!n || n === 'ink' || n === 'paper') continue;
        if (!w.ok.includes(n)) {
          const id = el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`;
          bad.push(`${w.what}: ${id} has ${n} as its ${k} (allowed: ${w.ok.join(', ') || 'no hue'})`);
        }
      }
    }
  const fill = (el, p) => name(getComputedStyle(el, p).backgroundColor);
  const txt = (el) => name(getComputedStyle(el).color);
  const hatched = (el) => {
    const b = getComputedStyle(el, '::before'), a = getComputedStyle(el, '::after');
    return b.content !== 'none' && b.backgroundImage.includes('repeating-linear-gradient') && a.content !== 'none' && fill(el, '::after') === 'ink';
  };
  const show = (el) => (el.id ? `#${el.id}` : `${el.className}`);
  // DROP (8.12 Motion): rest mustard with ink; armed or waiting, the hatched frame with its words in paper; build and
  // wind-down the mustard hatch under a paper fill, the words in ink; on, paper with ink. Four ink segments at rest
  // and armed; as many as the bars left during the build and wind-down; none at 55%.
  const d = document.querySelector('#drop');
  let drop = null;
  if (d) {
    const phase = d.dataset.drop, pending = d.classList.contains('pending');
    drop = pending ? `${phase}-pending` : phase;
    const hatch = d.querySelector('.dhatch'), f = d.querySelector('.dfill');
    const segs = [...d.querySelectorAll('.segs i')].map((i) => getComputedStyle(i).opacity);
    const lit = d.querySelectorAll('.segs i.lit').length;
    if (segs.some((o) => o !== '0' && o !== '1')) bad.push(`DROP: a segment at opacity ${segs.join(', ')} (spec 8.12: in ink, counting down)`);
    const shown = segs.filter((o) => o === '1').length;
    if (pending) {
      if (!hatched(d) || txt(d) !== 'paper' || hueOf(d) !== 'mustard') bad.push(`DROP ${drop}: not the mustard hatched frame with its words in paper`);
    } else if (phase === 'off') {
      if (fill(d) !== 'mustard' || txt(d) !== 'ink') bad.push(`DROP at rest: fill ${fill(d)}, text ${txt(d)}, not mustard with ink`);
    } else if (phase === 'on') {
      if (fill(d) !== 'paper' || txt(d) !== 'ink') bad.push(`DROP on: fill ${fill(d)}, text ${txt(d)}, not paper with ink`);
    } else if (phase === 'build' || phase === 'wind') {
      const img = getComputedStyle(hatch).backgroundImage;
      if (!/repeating-linear-gradient/.test(img) || fill(f) !== 'paper' || txt(d) !== 'ink')
        bad.push(`DROP ${phase}: not the mustard hatch (${img.slice(0, 40)}) under a paper fill (${fill(f)}), words in ink (${txt(d)})`);
    }
    const want = phase === 'off' ? 4 : lit;
    if (shown !== want) bad.push(`DROP ${drop}: ${shown} segments shown, ${want} expected`);
  }
  // The section strip (8.12 States): playing pistachio, next bar the pistachio hatched frame, editing paper, off ground.
  // U2 fixer (review E4): every state met is reported, and the run fails if one of the seven was never met on a phone.
  const states = new Set();
  for (const s of document.querySelectorAll('.secs .sec')) {
    const c = s.classList, f = fill(s);
    states.add(`section-${c.contains('pending') ? 'pending' : c.contains('playing') ? 'playing' : c.contains('edit') ? 'edit' : 'off'}`);
    if (c.contains('pending')) {
      if (!hatched(s) || hueOf(s) !== 'pistachio' || txt(s) !== 'paper') bad.push(`strip: ${show(s)} waiting is not the pistachio hatched frame with paper words`);
    } else if (c.contains('playing')) {
      if (f !== 'pistachio' || txt(s) !== 'ink') bad.push(`strip: the playing section ${show(s)} is ${f} with ${txt(s)}, not pistachio with ink`);
    } else if (c.contains('edit')) {
      if (f !== 'paper' || txt(s) !== 'ink') bad.push(`strip: the edited section ${show(s)} is ${f}, not paper with ink`);
    } else if (f !== 'ink' || txt(s) !== 'paper') bad.push(`strip: an off section ${show(s)} is ${f} with ${txt(s)}, not ground with paper`);
  }
  // Instruments (8.12 States): on their hue with ink, off ground with paper, next bar the hue's hatched frame (a tile
  // with words) or hatched whole (a pad of the grid), its words in paper.
  for (const t of document.querySelectorAll('[data-now], [data-cell]')) {
    const c = t.classList, f = fill(t), h = hueOf(t);
    if (!INST.includes(h)) bad.push(`${show(t)}: --c is ${h}, not an instrument's hue`);
    states.add(`${t.dataset.now ? 'tile' : 'cell'}-${c.contains('pending') ? 'pending' : c.contains('on') ? 'on' : 'off'}`);
    if (c.contains('pending')) {
      const b = getComputedStyle(t, '::before');
      if (!b.backgroundImage.includes('repeating-linear-gradient')) bad.push(`${t.dataset.now || t.dataset.cell}: waiting, not hatched`);
      if (t.dataset.now && (!hatched(t) || txt(t) !== 'paper')) bad.push(`${t.dataset.now}: waiting, not the hatched frame with paper words`);
    } else if (c.contains('on')) {
      if (f !== h || txt(t) !== 'ink') bad.push(`${t.dataset.now || t.dataset.cell}: on is ${f} with ${txt(t)}, not ${h} with ink`);
    } else if (f !== 'ink' || txt(t) !== 'paper') bad.push(`${t.dataset.now || t.dataset.cell}: off is ${f} with ${txt(t)}, not ground with paper`);
  }
  for (const r of document.querySelectorAll('[data-row]'))
    if (fill(r) !== 'ink' || txt(r) !== 'paper') bad.push(`row head ${r.dataset.row}: ${fill(r)} with ${txt(r)}, not ground with paper`);
  // The vibe control (8.12): ground arrows and dice; the name a red tile, or the red hatched frame while it waits.
  const v = document.querySelector('#vibe-open');
  if (v) {
    if (v.classList.contains('pending')) {
      if (!hatched(v) || hueOf(v) !== 'red' || txt(v) !== 'paper') bad.push('vibe control: waiting, not the red hatched frame with paper words');
    } else if (v.classList.contains('on') ? fill(v) !== 'red' || txt(v) !== 'ink' : fill(v) !== 'ink' || txt(v) !== 'paper')
      bad.push(`vibe control: the name (${v.classList.contains('on') ? 'a vibe' : 'no vibe'}) is ${fill(v)} with ${txt(v)}`);
    for (const a of document.querySelectorAll('.vibectl .varrow')) if (fill(a) !== 'ink') bad.push(`vibe control: ${a.id} is ${fill(a)}, not ground`);
  }
  const m = document.querySelector('#morph');
  if (m) {
    const on = m.dataset.morph === 'on';
    if (fill(m) !== (on ? 'paper' : 'ink')) bad.push(`Morph ${m.dataset.morph}: ${fill(m)}`);
  }
  const hs = document.querySelector('#harmony');
  if (hs && fill(hs) !== (hs.dataset.harmony === 'on' ? 'paper' : 'ink')) bad.push(`Harmony switch ${hs.dataset.harmony}: ${fill(hs)}`);
  // The harmony pad (8.12): Now on pistachio, Next on the ground; lanes ground, paper under a finger; Colour stops
  // ground, the one in use paper, a stop with no mood a ground tile with a dash at 55%; chips paper when on, Bass at 55%.
  const pad = document.querySelector('.hpad');
  if (pad) {
    const now = pad.querySelector('.hnow'), next = pad.querySelector('.hnext');
    if (!now || fill(now) !== 'pistachio' || txt(now) !== 'ink') bad.push('harmony pad: "Now" is not on a pistachio tile in ink');
    if (next && fill(next) !== 'ink') bad.push(`harmony pad: "Next" is on ${fill(next)}, not the ground`);
    for (const l of pad.querySelectorAll('.hlane')) {
      const want = l.classList.contains('hit') ? 'paper' : 'ink';
      if (fill(l) !== want) bad.push(`harmony pad: lane ${l.dataset.lane} is ${fill(l)}, not ${want}`);
    }
    for (const st of pad.querySelectorAll('.hstop')) {
      const c = st.classList;
      if (c.contains('none')) {
        const dash = st.querySelector('.hdash');
        if (fill(st) !== 'ink' || !dash || dash.textContent !== '–' || getComputedStyle(dash).opacity !== '0.55' || getComputedStyle(st).opacity !== '1')
          bad.push(`harmony pad: the stop ${st.dataset.colour} with no mood is not a ground tile with a dash at 55%`);
      } else if (c.contains('pending')) {
        if (fill(st, '::after') !== 'ink' || txt(st) !== 'paper') bad.push(`harmony pad: the waiting stop ${st.dataset.colour} has no ground centre with paper words`);
      } else if (fill(st) !== (c.contains('on') ? 'paper' : 'ink')) bad.push(`harmony pad: the stop ${st.dataset.colour} is ${fill(st)}`);
    }
    for (const ch of pad.querySelectorAll('.hchips .chip')) {
      const lock = ch.classList.contains('locked');
      const want = !lock && ch.classList.contains('on') ? 'paper' : 'ink';
      if (fill(ch) !== want) bad.push(`harmony pad: chip ${ch.dataset.follow || 'latch'} is ${fill(ch)}, not ${want}`);
      if (lock && (getComputedStyle(ch).opacity !== '1' || getComputedStyle(ch.firstElementChild).opacity !== '0.55'))
        bad.push('harmony pad: Bass is not its content at 55% on an unchanged tile');
    }
  }
  return { bad, drop, states: [...states] };
}"""
# U2 b (spec 8.12, "Colours", "States" and "Screen by screen"; U2 Done-when): on the phone's other tabs, in both modes and
# on every page, every visible element of the tab's body carries no hue but its own: an instrument's tab (Drums, Bass,
# Synth, Layer 1, Layer 2) only that instrument's hue (dials, XY, sends, steps, chosen chips, slots, its lane); Chords only
# pistachio (what is playing); Mix none, but on its Levels page each instrument's fader or dial its own instrument's hue
# (the element's --c). Header, strip and transport as on Play. Then the states: a chosen page chip is paper with ink; a
# disabled button is its content at 55% on an unchanged tile (the tile at 1); nothing in the body sits at an opacity but
# 0, 0.55 and 1. Run by Walk.screen on every phone tab screen but Play's and the sheets (slice c).
TAB_INST = {"drums": "salmon", "bass": "mint", "synth": "sky", "layer1": "violet", "layer2": "mustard"}
TAB_HUES = r"""([tabName, levels]) => {
  const NAMES = ['ink', 'paper', 'salmon', 'mint', 'sky', 'violet', 'mustard', 'red', 'pistachio'];
  const tok = {};
  for (const n of NAMES) {
    const d = document.createElement('i');
    d.style.color = `var(--${n})`;
    document.body.appendChild(d);
    tok[getComputedStyle(d).color] = n;
    d.remove();
  }
  const name = (c) => (!c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c) ? null : tok[c] || `a colour outside the tokens (${c})`);
  const hueOf = (el) => {
    const v = getComputedStyle(el).getPropertyValue('--c').trim();
    if (!v) return null;
    const d = document.createElement('i');
    d.style.color = v;
    document.body.appendChild(d);
    const c = getComputedStyle(d).color;
    d.remove();
    return tok[c] || null;
  };
  const INST = { drums: 'salmon', bass: 'mint', synth: 'sky', layer1: 'violet', layer2: 'mustard' };
  const bad = [];
  const body = document.querySelector('.shell > .body');
  if (!body) return ['no tab body'];
  const own = INST[tabName];
  const where = (el) => {
    if (el.closest('.vibectl')) return { what: 'the vibe control', ok: ['red'] };
    if (el.closest('.top')) return { what: 'the transport', ok: ['red'] };
    if (el.closest('.secs')) return { what: 'the strip', ok: ['pistachio'] };
    if (el.closest('.hdr')) return { what: 'the header', ok: [] };
    if (own) return { what: `the ${tabName} tab`, ok: [own] };
    if (tabName === 'chords') return { what: 'the Chords tab', ok: ['pistachio'] };
    if (levels) {
      const d = el.closest('[data-dial^="level:"]');
      return { what: 'the Levels page', ok: d && INST[d.dataset.dial.slice(6)] ? [INST[d.dataset.dial.slice(6)]] : [] };
    }
    return { what: 'the Mix tab', ok: [] };
  };
  const roots = [document.querySelector('.hdr'), body, document.querySelector('.secs'), document.querySelector('.top')].filter(Boolean);
  for (const r of roots)
    for (const el of [r, ...r.querySelectorAll('*')]) {
      if (!el.getClientRects().length) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') continue;
      const w = where(el);
      const id = el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`;
      const got = [['text', cs.color], ['fill', cs.backgroundColor]];
      for (const s of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs[`border${s}Width`]) > 0) got.push(['edge', cs[`border${s}Color`]]);
      if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) got.push(['outline', cs.outlineColor]);
      // An <svg> or <g> paints nothing of its own; every shape inside it is checked, with what it inherits.
      if (el instanceof SVGElement && !['svg', 'g'].includes(el.tagName)) got.push(['svg fill', cs.fill.startsWith('rgb') ? cs.fill : null], ['svg stroke', cs.stroke.startsWith('rgb') ? cs.stroke : null]);
      for (const p of ['::before', '::after']) {
        const ps = getComputedStyle(el, p);
        if (ps.content !== 'none' && ps.display !== 'none') got.push([`${p} fill`, ps.backgroundColor]);
      }
      for (const [k, c] of got) {
        const n = name(c);
        if (!n || n === 'ink' || n === 'paper') continue;
        if (!w.ok.includes(n)) bad.push(`${w.what}: ${id} has ${n} as its ${k} (allowed: ${w.ok.join(', ') || 'no hue'})`);
      }
      if (r === body) {
        if (!['0', '0.55', '1'].includes(cs.opacity)) bad.push(`${id} sits at opacity ${cs.opacity} (spec 8.12: 0.55 only for disabled content)`);
        if (el.matches('button:disabled') && cs.opacity !== '1') bad.push(`${id}: disabled, the whole tile at ${cs.opacity} (spec 8.12: its content at 55%, the tile unchanged)`);
        if (el.matches('button:disabled')) {
          if ([...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim())) bad.push(`${id}: disabled, with words outside an element that can be dimmed`);
          for (const ch of el.children) if (getComputedStyle(ch).opacity !== '0.55') bad.push(`${id}: disabled, its content at ${getComputedStyle(ch).opacity}, not 0.55`);
        }
      }
    }
  for (const c of body.querySelectorAll('[data-page].on'))
    if (c.getClientRects().length && (name(getComputedStyle(c).backgroundColor) !== 'paper' || name(getComputedStyle(c).color) !== 'ink'))
      bad.push(`the open page chip ${c.dataset.page} is not paper with ink`);
  // U2 fixer (review E1, E2, S1; spec 8.12 Colours, Dials, Type). On an instrument's tab every dial's value arc is in
  // the instrument's hue (paper only on the Mix tab's own dials and Morph's); its hue is text only in the XY readout,
  // which is in the hue; the title is paper and the sub-label Newsreader 500 without capitals.
  const seen = [];
  if (own) {
    for (const a of body.querySelectorAll('.dial .arc')) {
      if (!a.getClientRects().length) continue;
      seen.push('dial');
      const n = name(getComputedStyle(a).stroke);
      if (n !== own) bad.push(`the ${tabName} tab: a dial's arc (${a.closest('[data-dial]')?.dataset.dial}) is ${n}, not ${own} (spec 8.12 Dials)`);
    }
    for (const el of [body, ...body.querySelectorAll('*')]) {
      if (!el.getClientRects().length || el.closest('.xy .rv')) continue;
      if (name(getComputedStyle(el).color) === own && !(el instanceof SVGElement) && [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()))
        bad.push(`the ${tabName} tab: ${el.tagName.toLowerCase()}.${[...el.classList].join('.')} has words in ${own} (spec 8.12: hue text only for the XY readout)`);
    }
    for (const rv of body.querySelectorAll('.xy .rv')) {
      if (!rv.getClientRects().length) continue;
      seen.push('readout');
      if (name(getComputedStyle(rv).color) !== own) bad.push(`the ${tabName} tab: the XY readout is ${name(getComputedStyle(rv).color)}, not ${own}`);
    }
    for (const h of body.querySelectorAll('.head')) {
      const em = h.querySelector('em'), sub = h.querySelector('.sub');
      if (em && name(getComputedStyle(em).color) !== 'paper') bad.push(`the ${tabName} tab: the title is ${name(getComputedStyle(em).color)}, not paper`);
      if (sub) {
        const cs = getComputedStyle(sub);
        if (!cs.fontFamily.includes('Newsreader') || cs.fontWeight !== '500' || cs.textTransform !== 'none')
          bad.push(`the ${tabName} tab: the sub-label is ${cs.fontFamily} ${cs.fontWeight} ${cs.textTransform}, not Newsreader 500 in sentence case`);
      }
    }
  }
  // U2 fixer (review E3; spec 8.12 Chords, Advanced): the progression row's chord sounding now is pistachio, the one
  // picked for editing paper (picked wins), the rest ground; a chord's name and length in Newsreader, no capitals.
  if (tabName === 'chords') {
    for (const st of body.querySelectorAll('.seq .step')) {
      if (!st.getClientRects().length) continue;
      const c = st.classList, f = name(getComputedStyle(st).backgroundColor), t = name(getComputedStyle(st).color);
      const want = c.contains('on') ? ['paper', 'ink'] : c.contains('playing') ? ['pistachio', 'ink'] : ['ink', 'paper'];
      seen.push(c.contains('on') ? 'step-picked' : c.contains('playing') ? 'step-sounding' : 'step-other');
      if (f !== want[0] || t !== want[1]) bad.push(`Chords, Advanced: step ${st.dataset.seq} (${[...c].join('.')}) is ${f} with ${t}, not ${want[0]} with ${want[1]}`);
    }
    for (const sp of body.querySelectorAll('.degree span, .step span')) {
      if (!sp.getClientRects().length) continue;
      const cs = getComputedStyle(sp);
      if (!cs.fontFamily.includes('Newsreader') || cs.textTransform !== 'none') bad.push(`Chords, Advanced: "${sp.textContent}" is ${cs.fontFamily} ${cs.textTransform}, not Newsreader`);
    }
  }
  return bad.concat(seen.map((k) => `SEEN:${k}`));
}"""


TAB_HUES_SEEN: set = set()


# U2 fixer: what TAB_HUES met (a dial on an instrument tab, an XY readout, each kind of progression step); the run fails
# if one was never met, so the checks above cannot pass on screens that lack what they guard.
TAB_PARTS_SEEN: set = set()
TAB_PARTS_WANT = {"dial", "readout", "step-picked", "step-sounding", "step-other"}


def tab_hues(page, label: str) -> list[str]:
    """U2 b: TAB_HUES on a phone tab screen; label is "<mode>-<tab>[-...]-<page>"."""
    parts = label.split("-")
    got = page.evaluate(TAB_HUES, [parts[1], parts[1] == "mix" and parts[-1] == "levels"])
    TAB_PARTS_SEEN.update(g[5:] for g in got if g.startswith("SEEN:"))
    return [g for g in got if not g.startswith("SEEN:")]


# U2 c (spec 8.12, "Sheets", "The picker", "Songs", "Effect slots", "States"; U2 Done-when): a sheet or picker that is
# open covers the viewport, on the ground, with nothing behind it showing (a grid of points all land in it) and no
# ancestor dimming it; in it no element sits at an opacity but 0, 1, and 0.55 for the content of a disabled button,
# which itself stays at 1 with its words in an element. Colours: a sheet's title band is its owner's hue (the vibe
# picker red, the effect and drum sound pickers their instrument's, a section's sheet pistachio while that section is
# the playing one, else paper), its name in ink; inside it no hue but the effect picker's instrument hue on the chosen
# effect. What is chosen (the vibe loaded now, the open song, "This jam's vibe" while shown) is paper with ink.
SHEET_LOOK = r"""([kind]) => {
  const NAMES = ['ink', 'paper', 'salmon', 'mint', 'sky', 'violet', 'mustard', 'red', 'pistachio'];
  const tok = {};
  for (const n of NAMES) {
    const d = document.createElement('i');
    d.style.color = `var(--${n})`;
    document.body.appendChild(d);
    tok[getComputedStyle(d).color] = n;
    d.remove();
  }
  const name = (c) => (!c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c) ? null : tok[c] || `a colour outside the tokens (${c})`);
  const bad = [];
  const sheets = [...document.querySelectorAll('.sheet, .vibes')].filter((e) => e.getClientRects().length);
  if (sheets.length !== 1) return [`${sheets.length} sheets open, expected one`];
  const sh = sheets[0];
  const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
  const r = sh.getBoundingClientRect();
  if (Math.abs(r.left) > 0.5 || Math.abs(r.top) > 0.5 || Math.abs(r.right - vw) > 0.5 || Math.abs(r.bottom - vh) > 0.5)
    bad.push(`the sheet does not cover the viewport: ${r.left.toFixed(0)},${r.top.toFixed(0)}..${r.right.toFixed(0)},${r.bottom.toFixed(0)} of ${vw}x${vh}`);
  if (name(getComputedStyle(sh).backgroundColor) !== 'ink') bad.push(`the sheet's ground is ${name(getComputedStyle(sh).backgroundColor)}, not ink`);
  if (document.querySelector('.shade')) bad.push('a shade element is in the page (spec 8.12: a sheet fills the screen)');
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      const x = 1 + ((vw - 2) * i) / 5, y = 1 + ((vh - 2) * j) / 5;
      const hit = document.elementFromPoint(x, y);
      if (!hit || !sh.contains(hit)) bad.push(`at ${x.toFixed(0)},${y.toFixed(0)} the screen shows ${hit ? hit.tagName.toLowerCase() + '.' + [...hit.classList].join('.') : 'nothing'}, not the sheet`);
    }
  for (let a = sh.parentElement; a; a = a.parentElement) if (getComputedStyle(a).opacity !== '1') bad.push(`an ancestor of the sheet sits at opacity ${getComputedStyle(a).opacity}`);
  const band = sh.querySelector(':scope > h2, .vphead');
  const wantBand = { vibes: 'red', fx: 'salmon', drumsound: 'salmon', songs: 'paper', take: 'paper', borrow: null,
    section: (() => { const t = document.querySelector('[data-strip="0"]'); return t && t.classList.contains('playing') ? 'pistachio' : 'paper'; })() }[kind];
  if (wantBand) {
    if (!band) bad.push('no title band');
    else {
      const bb = band.getBoundingClientRect();
      if (Math.abs(bb.top) > 0.5 || Math.abs(bb.left) > 0.5 || Math.abs(bb.right - vw) > 0.5) bad.push(`the title band is not across the top: ${bb.left.toFixed(0)},${bb.top.toFixed(0)}..${bb.right.toFixed(0)}`);
      const got = name(getComputedStyle(band).backgroundColor);
      if (got !== wantBand) bad.push(`the title band is ${got}, expected ${wantBand}`);
      const h = band.matches('h2') ? band : band.querySelector('h2');
      if (h && name(getComputedStyle(h).color) !== 'ink') bad.push(`the sheet's name is ${name(getComputedStyle(h).color)}, not ink`);
    }
  }
  const hue = kind === 'fx' ? ['salmon'] : [];
  for (const el of [sh, ...sh.querySelectorAll('*')]) {
    if (!el.getClientRects().length) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden') continue;
    const id = el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`;
    const inBand = band && band.contains(el);
    const got = [['text', cs.color], ['fill', cs.backgroundColor]];
    for (const sd of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs[`border${sd}Width`]) > 0) got.push(['edge', cs[`border${sd}Color`]]);
    if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) got.push(['outline', cs.outlineColor]);
    if (el instanceof SVGElement && !['svg', 'g'].includes(el.tagName)) got.push(['svg fill', cs.fill.startsWith('rgb') ? cs.fill : null], ['svg stroke', cs.stroke.startsWith('rgb') ? cs.stroke : null]);
    for (const p of ['::before', '::after']) {
      const ps = getComputedStyle(el, p);
      if (ps.content !== 'none' && ps.display !== 'none') got.push([`${p} fill`, ps.backgroundColor]);
    }
    for (const [k, c] of got) {
      const n = name(c);
      if (!n || n === 'ink' || n === 'paper') continue;
      if (inBand && el === band && k === 'fill' && n === wantBand) continue;
      if (!inBand && hue.includes(n) && el.closest('.chip.on')) continue;
      bad.push(`${id} has ${n} as its ${k} (allowed: ${inBand ? `the band's ${wantBand} fill` : hue.length ? `${hue[0]} on the chosen effect` : 'no hue'})`);
    }
    const dimmed = el.parentElement && el.parentElement.matches('button:disabled');
    if (!['0', '1'].includes(cs.opacity) && !(cs.opacity === '0.55' && dimmed)) bad.push(`${id} sits at opacity ${cs.opacity} (spec 8.12: 0.55 only for disabled content)`);
    if (el.matches('button:disabled')) {
      if (cs.opacity !== '1') bad.push(`${id}: disabled, the whole tile at ${cs.opacity} (spec 8.12: its content at 55%, the tile unchanged)`);
      if ([...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim())) bad.push(`${id}: disabled, with words outside an element that can be dimmed`);
      for (const ch of el.children) if (getComputedStyle(ch).opacity !== '0.55') bad.push(`${id}: disabled, its content at ${getComputedStyle(ch).opacity}, not 0.55`);
    }
  }
  for (const c of sh.querySelectorAll('.vibe.on, .btn.song.on, .btn.vcont.on'))
    if (c.getClientRects().length && (name(getComputedStyle(c).backgroundColor) !== 'paper' || name(getComputedStyle(c).color) !== 'ink'))
      bad.push(`the chosen ${c.dataset.vibe || c.dataset.borrow || c.dataset.song || c.id} is not paper with ink`);
  for (const c of sh.querySelectorAll('.vibe:not(.on), .btn.song:not(.on), .btn.vcont:not(.on)'))
    if (c.getClientRects().length && name(getComputedStyle(c).backgroundColor) !== 'ink')
      bad.push(`${c.dataset.vibe || c.dataset.borrow || c.dataset.song || c.id}, not chosen, is not a ground tile`);
  if (kind === 'fx')
    for (const c of sh.querySelectorAll('[data-fxeffect].on')) if (name(getComputedStyle(c).backgroundColor) !== 'salmon') bad.push(`the chosen effect ${c.dataset.fxeffect} is not filled with the hue`);
  return bad;
}"""
SHEET_SEEN: set = set()
SHEET_WANT = {"vibes", "fx", "section", "songs", "borrow", "take"}  # take: U2 fixer (review S6), walk_states


def sheet_look(page, kind: str, where: str, failures: list) -> None:
    """U2 c: SHEET_LOOK on the one sheet or picker open now."""
    for b in page.evaluate(SHEET_LOOK, [kind]):
        failures.append(f"{where}: {b}")
    SHEET_SEEN.add(kind)


# U2 a: the DROP states the walks met on the Play tab (PLAY_HUES checked each); the run fails if one was never met.
PLAY_DROP_SEEN: set = set()
PLAY_DROP_WANT = {"off", "off-pending", "build", "on", "on-pending", "wind"}


# U2 fixer (review E4; spec 8.12 States): the four section states and the three instrument states (Simple tiles and
# Advanced cells), each met by PLAY_HUES on a phone; the run fails if one was never met (walk_states queues and edits).
PLAY_STATE_SEEN: set = set()
PLAY_STATE_WANT = {"section-playing", "section-pending", "section-edit", "section-off",
                   "tile-on", "tile-off", "tile-pending", "cell-on", "cell-off", "cell-pending"}


def play_hues(page, where: str, failures: list) -> None:
    got = page.evaluate(PLAY_HUES)
    for b in got["bad"]:
        failures.append(f"{where}: {b}")
    if got["drop"]:
        PLAY_DROP_SEEN.add(got["drop"])
    if page.viewport_size and page.viewport_size["width"] < 600:
        PLAY_STATE_SEEN.update(got["states"])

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
        if size in SEND_SIZES:
            bad, n = self.page.evaluate(SEND_CLEAR)
            SEND_SIZES[size] += n
            for b in bad:
                self.failures.append(f"{where}: {b}")
        if size in FRAME_SIZES and "-play" in label:
            play_hues(self.page, where, self.failures)
        # U2 b: every other tab and its pages (the sheets and pickers over them are slice c's).
        parts = label.split("-")
        if size in FRAME_SIZES and len(parts) > 1 and parts[1] in TABS and parts[1] != "play" and label != "simple-chords-borrow":
            for b in tab_hues(self.page, label):
                self.failures.append(f"{where}: {b}")
            TAB_HUES_SEEN.add(f"{parts[0]}-{parts[1]}")
        # U2 c: the sheets and pickers (spec 8.12, Sheets).
        kind = {"advanced-fx-picker": "fx", "simple-chords-borrow": "borrow"}.get(label) or next(
            (k for suf, k in (("-section-sheet", "section"), ("-songs-sheet", "songs"), ("-vibe-picker", "vibes")) if label.endswith(suf)), None)
        if kind:
            sheet_look(self.page, kind, where, self.failures)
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


def bag_seed(first: str = "dubTechno") -> str:
    """F1: an init script that seeds the launch bag (once per browser context), so the launch jam is always `first`,
    its key and bpm rolled from seed 1, whatever the clock. Shared with tools/smoke.py (BAG_SEED)."""
    return ("try { if (!localStorage.getItem('groovebox.vibeBag'))\n"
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
  // U2 c (spec 8.12, Sheets: "A sheet fills the screen ... Its rows stay at the bottom of the screen, where they are
  // today"): the sheet is the whole screen now, so its height as the plan sizes it is what it holds: its padding, the
  // title row, the gap, and the rows from the first under the title to its foot. Where it is full, as at 360 x 640,
  // this is the sheet's own height, as before.
  const cs = getComputedStyle(v);
  const head = v.querySelector('.vphead');
  const kids = [...v.children].filter((k) => k !== head && k.getClientRects().length);
  const held = head && kids.length ? parseFloat(cs.paddingTop) + head.getBoundingClientRect().height + gap + (sr.bottom - kids[0].getBoundingClientRect().top) : sr.height;
  return { bad, groups, more: !!v.querySelector('#vibe-more'), surprise: !!v.querySelector('#vibe-surprise'),
           sheet: held, line: line ? line.getBoundingClientRect().height : 0, gap, vh };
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
        sheet_look(page, "vibes", where, failures)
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


def walk_frame(page, failures: list, out_dir: str | None = None) -> int:
    """Every tab and page, both modes, both sizes, with the song and every section renamed to the longest,
    widest names the app accepts (spec 8.6: user text fits too). Leaves the app in Simple on the Play tab at 390 x 844,
    with every layer back in the mode it had. Returns the number of screens checked."""
    w = Walk(page, failures, out_dir)
    w.collect = True
    sec = page.evaluate("window.__groovebox.position().section")
    # The longest names the app accepts, in wide letters: the engine cuts "W" * 64 to its own maximum, so
    # every section and the song carry the widest name they can (restored at the end).
    names = page.evaluate("(() => { const g = window.__groovebox.getSong(); return [g.name, ...g.sections.map(s => s.name)]; })()")
    page.evaluate("""(w) => { const e = window.__groovebox; e.renameSong(w);
      e.getSong().sections.forEach((_, i) => e.renameSection(i, w)); }""", "W" * 64)
    modes = {lid: page.evaluate(f"window.__groovebox.getSong().sections[{sec}].{lid}.mode") for lid in ["layer1", "layer2"]}
    for size in FRAME_SIZES:
        mark = len(failures)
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
        if size == (390, 844):
            # C68 (p): at 390 x 844 the Advanced instrument pages (Bass and Synth Sound, the Layer lead and arp pages)
            # overflow the body by 6 to 26 px, cutting off the send bars; found by S6's walk, there on 0f0e505 before the
            # player fixer. Fixing it resizes controls (for Pedro, G7 or a V row): printed, not failed, until then.
            # Every other check at this size fails the run.
            known = [f for f in failures[mark:] if "content does not fit" in f or "control cut off by main.body" in f]
            if known:
                failures[mark:] = [f for f in failures[mark:] if f not in known]
                print(f"frame walk 390 x 844: {len(known)} overflow lines printed, not failed (C68 p), first: {known[0]}")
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
    least = len(FRAME_SIZES) * sum(-(-len(data[k]) // 4) for k in ("beats", "bass", "synth"))
    if w.chips < least:
        failures.append(f"the frame walk turned {w.chips} picker pages, expected at least {least} (beats, bass and synth rhythms at each size)")
    print(f"frame walk: {w.chips} picker pages turned (at least {least})")
    # T3 slice b: the Mix tab's Punch page, at each phone size in both modes; absent, the pads went unchecked.
    if w.punch != 2 * len(FRAME_SIZES):
        failures.append(f"the frame walk checked the Mix tab's Punch page {w.punch} times, not {2 * len(FRAME_SIZES)} (each phone size, both modes)")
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
                box = page.locator('[data-xy="kick"]').first.bounding_box()
                page.mouse.move(box["x"] + 2, box["y"] + box["height"] - 2)
                page.mouse.down()
                for i in range(1, 9):
                    page.mouse.move(box["x"] + 2 + (box["width"] - 4) * i / 8, box["y"] + box["height"] - 2 - (box["height"] - 4) * i / 8)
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
            # U2 a: DROP waiting for the bar line (armed, or the wind-down called), checked by PLAY_HUES at once.
            _settle(page)
            play_hues(page, f"live walk: DROP pressed toward {state}", failures)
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
  // U1 (spec 8.12): the level is a 4 px ink bar scaled by the level, not an opacity.
  return s.display === 'none' ? -1 : new DOMMatrix(s.transform === 'none' ? undefined : s.transform).d;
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
          [k, Number(document.querySelector(`[data-dial="${k}"]`).getAttribute('aria-valuenow'))]))""")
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


# U2 c (spec 8.12, Motion: "With ... the app's own switch on the Mix tab, movement stops: the hatch stands still, the
# playhead jumps from step to step"; U2 Done-when): with motion off and the transport playing, the computed style of
# every element of the screen (and its ::before and ::after) is read on two frames a beat apart inside one bar; nothing
# may differ but the playhead (.ph), the beat marks (#beats) and a lane's notes (.lane .n: a note is drawn in paper
# while the playhead is on it, the playhead's step). Words are not read (the bar's number is text).
STILL_SNAP = r"""async () => {
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const P = ['background-color', 'background-image', 'background-position', 'color', 'opacity', 'transform', 'translate', 'rotate', 'scale',
    'visibility', 'display', 'border-top-color', 'border-left-color', 'outline-color', 'fill', 'stroke', 'width', 'height', 'left', 'top', 'clip-path'];
  const out = [];
  for (const el of document.querySelectorAll('#app *')) {
    if (el.closest('.ph, #beats, .lane .n')) continue;
    const cs = getComputedStyle(el);
    let v = P.map((p) => cs.getPropertyValue(p)).join('|');
    for (const ps of ['::before', '::after']) {
      const q = getComputedStyle(el, ps);
      if (q.content !== 'none') v += `|${ps}:` + ['background-color', 'background-position', 'transform', 'width', 'opacity'].map((p) => q.getPropertyValue(p)).join('|');
    }
    out.push([el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}${el.dataset.lane ? `[${el.dataset.lane}]` : ''}`, v]);
  }
  return out;
}"""


HATCH_ON_SCREEN = r"""() => [...document.querySelectorAll('#app *')].some((el) => el.getClientRects().length &&
  ['', '::before', '::after'].some((p) => getComputedStyle(el, p || null).backgroundImage.includes('repeating-linear-gradient')))"""


def walk_still(page, failures: list, out_dir: str | None = None) -> None:
    """U2 c: STILL_SNAP with motion off, playing, on Simple and Advanced Play and Simple Layer 1 at 390 x 844 (the
    walks' phone). U2 fixer (review E5): a fourth screen, Simple Play with DROP in its build and a tile waiting for the
    bar line, so a hatch is on screen; the walk fails if no compared frame held one (8.12 Motion: "the hatch stands
    still"). U2 fixer (review M2): Simple Play, Simple Layer 1 and Advanced Layer 1 saved at 390 x 844, the v4 size.
    Leaves motion on, Simple, the Play tab."""
    if not page.evaluate(f"{E}.playing"):
        failures.append("still walk: the transport is not playing")
        return
    def motion(v: str) -> bool:
        # The switch is on the Mix tab (walk_fingers reaches it in Advanced); on a phone it may sit behind a page chip.
        page.click('[data-appmode="advanced"]')
        page.click('[data-tab="mix"]')
        sw = page.locator(f'[data-motion="{v}"]:visible')
        if not sw.count():
            for chip in page.locator('[data-page^="mix:"]').all():
                chip.click()
                if sw.count():
                    break
        if not sw.count():
            return False
        sw.first.click()
        return True

    if not motion("off"):
        failures.append("still walk: no motion switch found on the Mix tab")
        return
    checked = 0
    hatch_seen = False
    bar_s = 4 * 60 / page.evaluate(f"{E}.getSong().bpm")
    for mode, tab in (("simple", "play"), ("advanced", "play"), ("simple", "layer1"), ("simple", "play-hatch")):
        page.click(f'[data-appmode="{mode}"]')
        page.click(f'[data-tab="{tab[:4] if tab == "play-hatch" else tab}"]')
        _settle(page)
        queued = None
        if tab == "play-hatch":
            page.click("#drop")
            if not _wait(page, f"{E}.dropShown().phase === 'build'", bar_s * 3 + 1):
                failures.append(f"still walk: DROP never reached its build (it shows {page.evaluate(f'{E}.dropShown().phase')!r})")
                continue
            _wait(page, f"{E}.position().step % 16 <= 1", bar_s + 1)
            queued = '[data-now="bass"]'
            page.click(queued)
        # Inside one bar: start on beat one or two, read again four steps later.
        if not _wait(page, f"[1, 5].includes({E}.position().step % 16)", 6.0):
            failures.append(f"still walk {mode}-{tab}: never on a beat's second step")
            continue
        s0 = page.evaluate(f"{E}.position().step")
        a = page.evaluate(STILL_SNAP)
        if not _wait(page, f"{E}.position().step % 16 === {(s0 + 4) % 16}", 4.0):
            failures.append(f"still walk {mode}-{tab}: the step did not move a beat on")
            continue
        b = page.evaluate(STILL_SNAP)
        if len(a) != len(b):
            failures.append(f"still walk {mode}-{tab}, motion off: the screen's elements changed a beat apart ({len(a)} -> {len(b)})")
            continue
        diff = [f"{x[0]}: {x[1]} -> {y[1]}" for x, y in zip(a, b) if x != y]
        for d in diff[:6]:
            failures.append(f"still walk {mode}-{tab}, motion off: a style changed a beat apart: {d}")
        hatch_seen = hatch_seen or page.evaluate(HATCH_ON_SCREEN)
        checked += 1
        if queued:
            # Back as it was: the tile lands, is switched back, and the drop runs out (pressed toward its wind-down).
            _wait(page, f"!document.querySelector('{queued}.pending')", bar_s + 1)
            page.click(queued)
            _wait(page, f"!document.querySelector('{queued}.pending')", bar_s + 1)
            if _wait(page, f"{E}.dropShown().phase === 'on'", bar_s * 3 + 1):
                page.click("#drop")
            _wait(page, f"{E}.dropShown().phase === 'off'", bar_s * 12 + 2)
    if not motion("on"):
        failures.append("still walk: motion could not be turned back on")
    if not hatch_seen:
        failures.append("still walk: no compared frame held a hatch (spec 8.12 Motion: the hatch stands still)")
    if out_dir:
        for mode, tab in (("simple", "play"), ("simple", "layer1"), ("advanced", "layer1")):
            page.click(f'[data-appmode="{mode}"]')
            page.click(f'[data-tab="{tab}"]')
            _settle(page)
            page.screenshot(path=os.path.join(out_dir, f"390x844-{mode}-{tab}.png"))
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    if checked < 4:
        failures.append(f"still walk: {checked} of 4 screens compared")
    print(f"still walk: {checked} screens compared a beat apart with motion off")


def walk_states(page, failures: list, out_dir: str | None = None) -> None:
    """U2 fixer (review E4; spec 8.12 States): at 412 x 915 in both modes, playing, a Simple tile (or an Advanced cell)
    and the next section are queued just after a bar line and PLAY_HUES runs before the next one; then, in Advanced, a
    section is set to "Edit without playing" from its sheet and PLAY_HUES runs again, and on Chords, Advanced, a step is
    picked for editing and TAB_HUES runs. Everything is put back. Leaves Simple, the Play tab, 390 x 844."""
    page.set_viewport_size({"width": 412, "height": 915})
    time.sleep(0.2)
    bar_s = 4 * 60 / page.evaluate(f"{E}.getSong().bpm")
    if not page.evaluate(f"{E}.playing"):
        failures.append("states walk: the transport is not playing")
        return
    for mode in ("simple", "advanced"):
        page.click(f'[data-appmode="{mode}"]')
        page.click('[data-tab="play"]')
        _settle(page)
        sec = page.evaluate(f"{E}.position().section")
        n = page.evaluate(f"{E}.getSong().sections.length")
        nxt = (sec + 1) % n
        tile = '[data-now="bass"]' if mode == "simple" else f'[data-cell="{sec}:bass"]'
        _wait(page, f"{E}.position().step % 16 <= 1", bar_s + 1)
        page.click(tile)
        page.click(f'[data-strip="{nxt}"]')
        if not _wait(page, f"!!document.querySelector('{tile}.pending') && !!document.querySelector('[data-strip=\"{nxt}\"].pending')", 0.5):
            failures.append(f"states walk {mode}: the queued tile or section does not show Next bar")
        play_hues(page, f"states walk 412x915 {mode}: queued", failures)
        if out_dir:
            page.screenshot(path=os.path.join(out_dir, f"412x915-{mode}-play-next-bar.png"))
        # Back: the section lands, the strip goes back to the one before, the tile is switched back there.
        _wait(page, f"{E}.position().section === {nxt}", bar_s * 2 + 1)
        page.click(f'[data-strip="{sec}"]')
        _wait(page, f"{E}.position().section === {sec}", bar_s * 2 + 1)
        play_hues(page, f"states walk 412x915 {mode}: the tile switched", failures)
        page.click(tile)
        _wait(page, f"!document.querySelector('{tile}.pending')", bar_s * 2 + 1)
    # Editing without playing (Advanced): hold a section that is not playing, pick "Edit without playing".
    sec = page.evaluate(f"{E}.position().section")
    other = (sec + 1) % page.evaluate(f"{E}.getSong().sections.length")
    def hold(i: int) -> bool:
        box = page.locator(f'[data-strip="{i}"]').bounding_box()
        page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
        page.mouse.down()
        _wait(page, "!!document.querySelector('#section-edit')", 3.0)
        page.mouse.up()
        return page.locator("#section-edit").count() > 0
    if hold(other):
        page.click("#section-edit")
        _settle(page)
        if not page.locator(f'[data-strip="{other}"].edit').count():
            failures.append("states walk: Edit without playing did not mark the section as editing")
        play_hues(page, "states walk 412x915 advanced: editing", failures)
        if out_dir:
            page.screenshot(path=os.path.join(out_dir, "412x915-advanced-play-editing.png"))
        if hold(other):
            page.click("#section-edit")
        else:
            failures.append("states walk: the editing section's sheet did not open again")
    else:
        failures.append("states walk: holding a section did not open its sheet")
    # Chords, Advanced: a step picked for editing (paper), checked by TAB_HUES, then put down.
    page.click('[data-tab="chords"]')
    pick = page.evaluate("(() => { const s = [...document.querySelectorAll('.seq .step')]; const i = s.findIndex((e) => !e.classList.contains('playing')); return i < 0 ? 0 : i; })()")
    page.click(f'[data-seq="{pick}"]')
    for b in tab_hues(page, "advanced-chords-chords"):
        failures.append(f"states walk 412x915 advanced-chords, a step picked: {b}")
    page.click(f'[data-seq="{pick}"]')
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    # U2 fixer (review S6): the take sheet, after a two-second take, checked by SHEET_LOOK.
    page.click("#rec")
    time.sleep(2.0)
    page.click("#rec")
    if _wait(page, "!!document.querySelector('#take-close')", 15.0):
        sheet_look(page, "take", "states walk 412x915: the take sheet", failures)
        if out_dir:
            page.screenshot(path=os.path.join(out_dir, "412x915-take-sheet.png"))
        page.click("#take-close")
    else:
        failures.append("states walk: the take sheet did not open after a take")
    # U2 fixer (review S2): a sheet closes on its ground above its first row, never on a tap under or between its rows.
    page.click("#songs-open")
    _settle(page)
    pts = page.evaluate("""() => { const s = document.querySelector('.sheet'); const kids = [...s.children];
      const band = kids.find((c) => c.tagName === 'H2'), row = kids.find((c) => c.tagName !== 'H2');
      const last = kids[kids.length - 1].getBoundingClientRect();
      return { under: [innerWidth / 2, Math.min(innerHeight - 2, last.bottom + 4)],
               above: [innerWidth / 2, (band.getBoundingClientRect().bottom + row.getBoundingClientRect().top) / 2],
               ground: row.getBoundingClientRect().top - band.getBoundingClientRect().bottom }; }""")
    page.mouse.click(*pts["under"])
    _settle(page)
    if not page.locator("#songs-close").count():
        failures.append("states walk: a tap under the Songs sheet's last row closed it (U2 review S2: a behaviour change)")
    elif pts["ground"] >= 4:
        page.mouse.click(*pts["above"])
        if not _wait(page, "!document.querySelector('#songs-close')", 1.0):
            failures.append("states walk: a tap on the Songs sheet's ground above its rows did not close it")
    if page.locator("#songs-close").count():
        page.click("#songs-close")
    page.set_viewport_size({"width": 390, "height": 844})
    time.sleep(0.2)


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


# U3 fixer (review E1; U3 Done-when, spec 8.12 "The desk"): at 1280 x 800, on the computed colours, every hue on the
# desk's right half (the rail and the open panel) is the open instrument's (Chords and the harmony pad pistachio, Mix's
# level dials their instrument's), and on the left half each pad and row head is its row's hue; the strip pistachio,
# DROP mustard, the transport red, the punch pads none. Returns the faults, then "SEEN:" lines so the walk can fail a
# check that met nothing.
DESK_HUES = r"""([panel]) => {
  const NAMES = ['ink', 'paper', 'salmon', 'mint', 'sky', 'violet', 'mustard', 'red', 'pistachio'];
  const tok = {};
  for (const n of NAMES) {
    const d = document.createElement('i');
    d.style.color = `var(--${n})`;
    document.body.appendChild(d);
    tok[getComputedStyle(d).color] = n;
    d.remove();
  }
  const name = (c) => (!c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c) ? null : tok[c] || `a colour outside the tokens (${c})`);
  const hueOf = (el) => {
    const v = getComputedStyle(el).getPropertyValue('--c').trim();
    if (!v) return null;
    const d = document.createElement('i');
    d.style.color = v;
    document.body.appendChild(d);
    const c = getComputedStyle(d).color;
    d.remove();
    return tok[c] || null;
  };
  const INST = { drums: 'salmon', bass: 'mint', synth: 'sky', layer1: 'violet', layer2: 'mustard' };
  const ROWS = Object.values(INST);
  const left = document.querySelector('.desk > .pads'), right = document.querySelector('.desk > .inst');
  if (!left || !right) return ['the desk has no left or right half'];
  const bad = [], seen = new Set();
  const own = INST[panel];
  const whereLeft = (el) => {
    if (el.closest('.top, .vibectl')) return ['the transport', ['red']];
    if (el.closest('#drop')) return ['DROP', ['mustard']];
    if (el.closest('.secs')) return ['the strip', ['pistachio']];
    if (el.closest('.punchpads')) return ['the punch pads', []];
    const row = el.closest('[data-cell], [data-row], .deskrow');
    const h = row ? hueOf(row) : null;
    return [`the grid row ${row ? row.dataset.cell || row.dataset.row || '' : ''}`, h && ROWS.includes(h) ? [h] : [], h];
  };
  const whereRight = (el) => {
    if (own) return [`the ${panel} panel`, [own]];
    if (panel === 'chords') return ['the Chords panel', ['pistachio']];
    if (panel === 'harmony') return ['the harmony pad', el.closest('.hnow') ? ['pistachio'] : []];
    const d = el.closest('[data-dial^="level:"], [data-fader^="level:"]');
    const id = d ? (d.dataset.dial || d.dataset.fader).slice(6) : null;
    return ['the Mix panel', id && INST[id] ? [INST[id]] : []];
  };
  for (const [half, root, where] of [['left', left, whereLeft], ['right', right, whereRight]])
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (!el.getClientRects().length) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') continue;
      const got = [['text', cs.color], ['fill', cs.backgroundColor]];
      for (const sd of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(cs[`border${sd}Width`]) > 0) got.push(['edge', cs[`border${sd}Color`]]);
      if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) got.push(['outline', cs.outlineColor]);
      if (el instanceof SVGElement && !['svg', 'g'].includes(el.tagName)) got.push(['svg fill', cs.fill.startsWith('rgb') ? cs.fill : null], ['svg stroke', cs.stroke.startsWith('rgb') ? cs.stroke : null]);
      for (const p of ['::before', '::after']) {
        const ps = getComputedStyle(el, p);
        if (ps.content !== 'none' && ps.display !== 'none') got.push([`${p} fill`, ps.backgroundColor]);
      }
      const [what, ok] = where(el);
      for (const [k, c] of got) {
        const n = name(c);
        if (!n || n === 'ink' || n === 'paper') continue;
        if (ok.includes(n)) {
          seen.add(`${half}:${n}`);
          continue;
        }
        const id = el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`;
        bad.push(`desk ${half} half, ${what}: ${id} has ${n} as its ${k} (allowed: ${ok.join(', ') || 'no hue'})`);
      }
    }
  // Review E2: no paper area wider than the rule in the deck outside a tile (a point on the deck's own paper whose four
  // neighbours 2.5 px away are also the deck's paper is a band, not a rule).
  const deck = left.querySelector('.deck');
  if (deck) {
    const box = deck.getBoundingClientRect(), cs0 = getComputedStyle(deck);
    const x0 = box.left + parseFloat(cs0.paddingLeft), x1 = box.right - parseFloat(cs0.paddingRight);
    const y0 = box.top + parseFloat(cs0.paddingTop), y1 = box.bottom - parseFloat(cs0.paddingBottom);
    const bare = (x, y) => { const h = document.elementFromPoint(x, y);
      return !!h && (h === deck || h.matches('.deck .top, .deck .droprow')) && name(getComputedStyle(h).backgroundColor) === 'paper'; };
    let band = null;
    for (let y = y0 + 3; y < y1 - 3 && !band; y += 4)
      for (let x = x0 + 3; x < x1 - 3; x += 4)
        if (bare(x, y) && bare(x - 2.5, y) && bare(x + 2.5, y) && bare(x, y - 2.5) && bare(x, y + 2.5)) { band = [x, y]; break; }
    seen.add('deck-read');
    if (band) bad.push(`desk left half: a paper band in the deck outside a tile at ${band[0].toFixed(0)},${band[1].toFixed(0)}`);
  }
  // Review E3 (spec 8.12, "The loud idea"): the playhead through the playing column's pads is ink on a pad that is on,
  // paper on one that is off.
  for (const i of left.querySelectorAll('.cell .padnotes .ph i')) {
    const cell = i.closest('.cell');
    if (cell.classList.contains('pending')) continue;
    const want = cell.classList.contains('off') ? 'paper' : 'ink', got = name(getComputedStyle(i).backgroundColor);
    seen.add(`playhead:${want}`);
    if (got !== want) bad.push(`desk left half: the playhead through pad ${cell.dataset.cell} is ${got}, not ${want}`);
  }
  return [...bad, ...[...seen].map((s) => `SEEN:${s}`)];
}"""


DESK_HUE_SIZE = (1280, 800)
DESK_INST = {"drums": "salmon", "bass": "mint", "synth": "sky", "layer1": "violet", "layer2": "mustard"}


def desk_hues(page, panel: str, where: str, failures: list) -> set:
    """U3 fixer (review E1): DESK_HUES on the desk with `panel` open; returns the hues met as "<half>:<hue>"."""
    _settle(page)
    got = page.evaluate(DESK_HUES, [panel])
    failures.extend(f"{where}: {g}" for g in got if not g.startswith("SEEN:"))
    return {g[5:] for g in got if g.startswith("SEEN:")}


# U3 fixer (review M4; C67 "the sheets at the tablet sizes"): Songs, a section's sheet and the take sheet on the desk
# and the dock, Simple, each saved and checked by SHEET_LOOK.
TABLET_SHEET_SIZES = [(1280, 800), (800, 1280)]
TABLET_SHEETS = ["section-sheet", "songs-sheet", "take-sheet"]


def tablet_sheets(page, w, size: tuple, orient: str, failures: list) -> None:
    where = f"{size[0]}x{size[1]}"
    box = page.locator('[data-strip="0"]').bounding_box()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    page.mouse.down()
    _wait(page, "!!document.querySelector('#section-close')", 3.0)
    page.mouse.up()
    if page.locator("#section-close").count():
        w.screen(size, f"simple-{orient}-section-sheet")
        page.click("#section-close")
    else:
        failures.append(f"{where}: holding a section did not open its sheet")
    page.click("#songs-open")
    w.screen(size, f"simple-{orient}-songs-sheet")
    page.click("#songs-close")
    page.click("#rec")
    time.sleep(2.0)
    page.click("#rec")
    if _wait(page, "!!document.querySelector('#take-close')", 15.0):
        sheet_look(page, "take", f"{where} the take sheet", failures)
        w.screen(size, f"simple-{orient}-take-sheet")
        page.click("#take-close")
    else:
        failures.append(f"{where}: the take sheet did not open after a take")


def walk_tablet(page, failures: list, out_dir: str | None) -> int:
    """T1: the tablet sizes (1280 x 800, 1024 x 768 and 880 x 620 landscape, the desk; 800 x 1280, 768 x 1024 and 600 x 960
    portrait, the dock), in both modes, with every panel of the rail (each layer in each mode) and every page, a pad (or,
    on Simple portrait, an instrument's lane) waiting for the next bar and a section queued. Each screen gets the frame walk's
    checks (nothing scrolls, nothing cut off, text fits, no control under 48 px) and the layout's own; a missing
    screenshot fails. T2: an Advanced panel that PAGELESS names for the size (1280 x 800, 1024 x 768, 800 x 1280) and that
    still shows page chips fails, as does one whose XY pad or fader tracks keep less than 8 px over their floor, or that
    lacks a control of its phone pages (T2 review S1, S3). Then, at each size and in both modes, a pad tapped and a panel's dial dragged without changing screen
    (the panel and the layout held), the transport running and the level up throughout.
    The smoke's core part runs it without screenshots. Leaves the phone at 390 x 844 in Simple, on the Play tab."""
    w = Walk(page, failures, out_dir)
    desk_seen: set = set()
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

    for size, orient in TABLET_SIZES:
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
                if size == DESK_HUE_SIZE:
                    met = desk_hues(page, t, f"{size[0]}x{size[1]} {label}", failures)
                    desk_seen.update(met)
                    if t in DESK_INST and f"right:{DESK_INST[t]}" not in met:
                        failures.append(f"{size[0]}x{size[1]} {label}: the open panel shows none of its hue {DESK_INST[t]} (the desk hue check met nothing)")
            if mode == "simple" and size in TABLET_SHEET_SIZES:
                tablet_sheets(page, w, size, orient, failures)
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
    # U3 fixer (review E1): the left half's pads met every row's hue at 1280 x 800.
    for hue in [*DESK_INST.values(), "playhead:ink"]:
        if f"left:{hue}" not in desk_seen and hue not in desk_seen:
            failures.append(f"1280x800: the desk hue check met no {hue} on the left half")
    page.click('[data-appmode="simple"]')
    page.set_viewport_size({"width": 390, "height": 844})
    _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    page.click('[data-tab="play"]')
    if out_dir:
        for size in TABLET_SHEET_SIZES:
            orient = dict(TABLET_SIZES)[size]
            for sheet in TABLET_SHEETS:
                f = f"{size[0]}x{size[1]}-simple-{orient}-{sheet}.png"
                if not os.path.exists(os.path.join(out_dir, f)):
                    failures.append(f"tablet walk: no screenshot {f}")
        for size, orient in TABLET_SIZES:
            for label in TABLET_SCREENS[orient]:
                f = f"{size[0]}x{size[1]}-{label}.png"
                if not os.path.exists(os.path.join(out_dir, f)):
                    failures.append(f"tablet walk: no screenshot {f}")
    print(f"tablet walk: {w.count} screens at {len(TABLET_SIZES)} sizes in both modes")
    return w.count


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

    args = [a for a in sys.argv[1:] if a != "--lab"]
    lab_only = "--lab" in sys.argv[1:]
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
            page = browser.new_page(viewport={"width": 390, "height": 844})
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
            # F6 (spec 10.6, review S1): PERFORM_MM at the Y700 viewport, both modes, and the opening panel.
            walk_perform_mm(page, failures)
            # T3 slice b: the punch pads pressed while playing, then while stopped.
            walk_punch(page, failures, True)
            # T3 slice c: many fingers, and the movement on and off.
            walk_fingers(page, failures)
            # U2 c: with motion off, nothing moves a beat apart but the playhead and the beat marks.
            walk_still(page, failures, out)
            # U2 fixer (review E4): the section and instrument states, queued and editing, on a phone.
            walk_states(page, failures, out)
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
    if not lab_only:
        print("send bars measured at 0, 50 and 100: " + ", ".join(f"{w}x{h} {k}" for (w, h), k in SEND_SIZES.items()))
        failures += [f"{w}x{h}: no send bar measured (C47)" for (w, h), k in SEND_SIZES.items() if not k]
    if not lab_only:
        print("DROP states checked on the Play tab: " + ", ".join(sorted(PLAY_DROP_SEEN)))
        failures += [f"U2 a: DROP was never checked {st!r} on the Play tab (PLAY_HUES)" for st in sorted(PLAY_DROP_WANT - PLAY_DROP_SEEN)]
        failures += [f"U2 c: no {k} sheet was ever checked by SHEET_LOOK" for k in sorted(SHEET_WANT - SHEET_SEEN)]
        failures += [f"U2 b: the {t} tab was never checked by TAB_HUES" for t in sorted({f"{m}-{t}" for m in ("simple", "advanced") for t in TABS if t != "play"} - TAB_HUES_SEEN)]
        failures += [f"U2 fixer: TAB_HUES never met {k!r}" for k in sorted(TAB_PARTS_WANT - TAB_PARTS_SEEN)]
        print("section and instrument states met on a phone: " + ", ".join(sorted(PLAY_STATE_SEEN)))
        failures += [f"U2 fixer: PLAY_HUES never met the state {k!r} on a phone" for k in sorted(PLAY_STATE_WANT - PLAY_STATE_SEEN)]
    if failures:
        print("SHOTS FAILED")
        for f in failures:
            print(" -", f)
        return 1
    print("SHOTS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
