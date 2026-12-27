#!/usr/bin/env python3
"""L1 (spec 8.12): the three use tests of the look on the rendered Play and Layer 1, Simple and Advanced, at 412 x 915
(L2 slice a: also Chords, Drums, Bass and Synth, every page, and their room at 412 x 915 and 390 x 844),
with the transport playing. Run by src/ui/lookStyle.test.ts on a fresh build; prints one JSON object
{"pressable": [...], "chosen": [...], "areas": [...], "areasBody": [...]} of failures (areasBody: two blocks
inside a tab body under 12 px apart, carried as case 12 of docs/reviews/L1.md; not counted in the exit code), each "<screen>: <what>".

The exemptions are spec 8.12's own rules, not looser thresholds (each is recorded in docs/reviews/L1.md):
- a dial is pressable by its cap (8.12: the cap is the key; the dial sits on the body); a send bar or fader by its thumb
  (8.12: the track is a recess, the thumb a key); the bpm readout and the vibe's name are windows (8.12: readouts and
  the vibe name are windows); the XY pad is a window by the Done-when line itself;
- a two-way switch's chosen side is a key, the other side the recess (8.12, States), so its chosen item is checked
  against that rule, not a colour fill; the tab bar's chosen tab is shown by the orange marker over it (8.12's orange
  row names the marker), checked as such; a Play label block shows On by its colour bar (8.12, States), checked as such;
- L1b (Pedro's H13 note 6, 8.12 States): on a phone the sub-tabs (the page row, `.pager`) are plain text tabs on one
  hairline, edge to edge, like the tab bar: pressable as a tab, the one shown checked by its orange marker on the
  hairline and its 700 label, the others under 700;
- L1b review S5: a sub-tab or a tab of the tab bar is pressable as a text tab: its row has the 1 px --led hairline,
  the tab is 48 px or more with its icon, its label under 700 unless it is the one shown;
- L1b review S4: New idea on a Layer tab is filled in its layer's colour (the v6 JPEG; Pedro's rule for L1b that the
  JPEG wins over 8.12), the one named exemption to "an action that is not chosen carries no colour fill";
- L1b review E1: "room" lists every Layer page (Simple and Advanced, Layer 1 and 2, the Sound page in Advanced) at
  412 x 915 and 390 x 844 whose body's content is taller than the body or whose XY pad is under 96 px;
- the tab bar's eight tabs fill the width with no gap: eight 48 px tabs and seven 6 px gaps do not fit 412 px less the
  margins, so the bar is one group of keys edge to edge (case recorded).

Usage: python3 tools/lookuse.py <dist> [--size WxH]    (exits 1 on any failure)
L2 slice c (C71 M2): `--size` runs the three use tests at another phone size (390x844, 360x640); the room walk is the
same at every size (412 x 915 and 390 x 844).
"""
import json
import re
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots  # noqa: E402
from shots import BAG_SEED  # noqa: E402

CHECKS = r"""(opts) => {
  const out = { pressable: [], chosen: [], areas: [], areasBody: [], areasW1: [] };
  const tablet = !!(opts && opts.tablet);
  const perform = tablet && !!document.querySelector('.shell.tablet.landscape') && document.documentElement.clientWidth >= 1280;
  const root = document.documentElement;
  const probe = (host, value, prop = 'backgroundColor') => {
    const p = document.createElement('i');
    p.style.position = 'absolute';
    p.style[prop] = value;
    host.appendChild(p);
    const v = getComputedStyle(p)[prop];
    p.remove();
    return v;
  };
  const light = (rgb) => {
    const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const shell0 = document.querySelector('.shell');
  // L2 slice b: with a sheet or a picker open (a role=dialog), the screen is that dialog: what is behind its shade
  // cannot be pressed, so every test reads the dialog alone.
  const dlg = [...document.querySelectorAll('[role=dialog]')].find((d) => d.getClientRects().length);
  const shell = dlg || shell0;
  const T = {};
  for (const k of ['body', 'key', 'win', 'track', 'coral', 'teal', 'blue', 'purple', 'yellow', 'orange', 'red', 'led', 'ink'])
    T[k] = probe(shell0, `var(--${k})`);
  const name = (c) => Object.keys(T).find((k) => T[k] === c) || c;
  const COLOURS = ['coral', 'teal', 'blue', 'purple', 'yellow', 'orange'];
  const clear = (c) => c === 'rgba(0, 0, 0, 0)' || c === 'transparent';
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= innerHeight) return false;
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0;
  };
  /** The colour an element shows as its own ground: its background colour, or for the quick wipe (a two-stop gradient
   * whose position shows one half) the half shown; null when it draws none. */
  const own = (el) => {
    const s = getComputedStyle(el);
    if (s.backgroundImage.startsWith('linear-gradient(90deg')) {
      const shown = parseFloat(s.backgroundPositionX) < 50 ? 'var(--c, var(--key))' : 'var(--key)';
      return probe(el, shown);
    }
    return clear(s.backgroundColor) ? null : s.backgroundColor;
  };
  /** The ground under an element: its own, or the nearest ancestor's. */
  const ground = (el) => {
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const c = own(e);
      if (c) return c;
    }
    return T.body;
  };
  // A role=group that holds buttons is a set of keys (Simple Chords' feels), not one control: its keys are checked one
  // by one. The XY pad (a role=group with no button) stays a control (L2 slice a).
  const CTRL = 'button, a, input, [role=slider], [role=switch], [role=group]:not(:has(button))';
  const controls = [...shell.querySelectorAll(CTRL)].filter(vis);
  const tag = (el) => el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}${el.dataset.tab ? `[${el.dataset.tab}]` : ''}`;

  const isOn = (el) => el.matches('.on, .playing') || el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-current') === 'true';
  // ---- pressable ----
  for (const el of controls) {
    if (el.matches('.xy, .hlanes, #bpm, #vibe-open')) continue;  // L2 slice b: the harmony pad, a window (8.12)
    if (el.disabled) continue;  // the chosen test holds the disabled rule
    if (el.matches('.modesw .btn:not(.on), .seg.two button:not(.on)')) continue;  // a two-way switch's other side: the recess (chosen test)
    if (el.matches('.rail .tab')) {
      // L3 slice a: the tablet rail is the tab bar (8.12): on the body, a 1 px --led hairline drawn across it, each tab
      // 48 px or more with its icon, its label under 700 unless it is the one shown.
      const hl = getComputedStyle(el.closest('.rail'), '::before');
      if (hl.content === 'none' || hl.height !== '1px' || hl.backgroundColor !== T.led) out.pressable.push(`${tag(el)}: the rail has no 1 px led hairline`);
      if (ground(el) !== T.body) out.pressable.push(`${tag(el)}: a rail tab on ${name(ground(el))}, not body`);
      const r = el.getBoundingClientRect();
      if (r.height < 47.5 || r.width < 47.5) out.pressable.push(`${tag(el)}: a tab under 48 px (${r.width.toFixed(0)} x ${r.height.toFixed(0)})`);
      if (!el.querySelector('.ic, svg')) out.pressable.push(`${tag(el)}: a tab with no icon`);
      if (!isOn(el) && +getComputedStyle(el).fontWeight >= 700) out.pressable.push(`${tag(el)}: a tab not shown is 700`);
      continue;
    }
    if (el.matches('.pager button, .tabs .tab') && !(tablet && el.matches('.pager button'))) {  // L3 T2: on a tablet the page chips are keys
      // L1b review S5: a sub-tab or a tab of the tab bar is a text tab, not a key (8.12 States: the tab bar and
      // sub-tab lines): its row has the 1 px --led hairline, the tab is 48 px or more, has its icon, and its label is
      // under 700 unless it is the one shown (the chosen test holds that one's marker and 700).
      const row = el.closest('.pager, .tabs');
      const rs = getComputedStyle(row);
      const rule = el.matches('.tab') ? [rs.borderTopWidth, rs.borderTopStyle, rs.borderTopColor] : [rs.borderBottomWidth, rs.borderBottomStyle, rs.borderBottomColor];
      if (rule[0] !== '1px' || rule[1] !== 'solid' || rule[2] !== T.led) out.pressable.push(`${tag(el)}: its row has no 1 px led hairline`);
      const r = el.getBoundingClientRect();
      if (r.height < 47.5 || r.width < 47.5) out.pressable.push(`${tag(el)}: a tab under 48 px (${r.width.toFixed(0)} x ${r.height.toFixed(0)})`);
      if (!el.querySelector('.ic, svg')) out.pressable.push(`${tag(el)}: a tab with no icon`);
      if (!isOn(el) && +getComputedStyle(el).fontWeight >= 700) out.pressable.push(`${tag(el)}: a tab not shown is 700`);
      continue;
    }
    if (el.matches('.dial')) {
      const cap = el.querySelector('.cap');
      const fill = cap && getComputedStyle(cap).fill;
      if (fill !== T.key) out.pressable.push(`${tag(el)}: dial cap is ${name(fill)}, not key`);
      continue;
    }
    if (el.matches('.send, .fader, .ftrack')) {  // L3: the desk's Mix fader track (a recess), by its thumb
      const th = el.querySelector('.fill, .ffill');
      const c = th && getComputedStyle(th, '::after').backgroundColor;
      if (c !== T.key) out.pressable.push(`${tag(el)}: thumb is ${name(c)}, not key`);
      continue;
    }
    const g = ground(el);
    if (!(g === T.key || g === T.red || COLOURS.some((k) => T[k] === g)))
      out.pressable.push(`${tag(el)}: background ${name(g)}`);
  }
  // No element that is not a control (or inside one) has the key as its own ground.
  for (const el of shell.querySelectorAll('*')) {
    if (!vis(el) || el.closest(CTRL)) continue;
    if (own(el) === T.key) out.pressable.push(`${tag(el)}: not a control, but key`);
  }

  // ---- chosen ----
  for (const el of controls) {
    if (el.disabled) {
      const s = getComputedStyle(el);
      if (s.backgroundColor !== T.body) out.chosen.push(`${tag(el)}: disabled, background ${name(s.backgroundColor)}`);
      if (!(parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none')) out.chosen.push(`${tag(el)}: disabled, no outline`);
      continue;
    }
    if (!isOn(el) || el.matches('.pending, .drop, .xy, .hlanes')) continue;
    if (el.matches('#play')) {  // Play is Stop while it plays: stop on red (8.12), not a chosen item of a set
      if (ground(el) !== T.red) out.chosen.push(`#play: playing, Stop is ${name(ground(el))}, not red`);
      continue;
    }
    const sibs = [...el.parentElement.children].filter((s) => s !== el && s.matches(CTRL) && vis(s) && !isOn(s) && !s.disabled);
    const g = ground(el);
    if (el.closest('.modesw, .seg.two')) {
      if (g !== T.key) out.chosen.push(`${tag(el)}: a two-way switch's chosen side is ${name(g)}, not key`);
      for (const s of sibs) if (ground(s) !== T.track) out.chosen.push(`${tag(el)}: its other side is ${name(ground(s))}, not track`);
      continue;
    }
    if (el.matches('.rail .tab')) {  // L3 slice a: the rail's tab shown, its orange marker (::after) and 700
      const m = getComputedStyle(el, '::after');
      if (m.content === 'none' || m.backgroundColor !== T.orange) out.chosen.push(`${tag(el)}: the rail's tab shown has no orange marker`);
      if (+getComputedStyle(el).fontWeight < 700) out.chosen.push(`${tag(el)}: the rail's tab shown is not 700`);
      for (const s of sibs) if (+getComputedStyle(s).fontWeight >= 700) out.chosen.push(`${tag(el)}: ${tag(s)} is 700 too`);
      continue;
    }
    if (el.matches('.tab')) {
      const m = el.parentElement.querySelector('.marker');
      const mr = m.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (getComputedStyle(m, '::before').backgroundColor !== T.orange) out.chosen.push('tab bar: the marker is not orange');
      if (Math.abs(mr.left + mr.width / 2 - (r.left + r.width / 2)) > 1) out.chosen.push(`${tag(el)}: the marker is not over the tab shown`);
      if (+getComputedStyle(el).fontWeight < 700) out.chosen.push(`${tag(el)}: the tab shown is not 700`);
      continue;
    }
    if (el.matches('.pager button') && !tablet) {  // L1b: the sub-tab shown is its orange marker on the hairline and its 700 label
      const m = getComputedStyle(el, '::after');
      if (m.backgroundColor !== T.orange || m.content === 'none') out.chosen.push(`${tag(el)}: the sub-tab shown has no orange marker`);
      if (+getComputedStyle(el).fontWeight < 700) out.chosen.push(`${tag(el)}: the sub-tab shown is not 700`);
      for (const s of sibs) if (+getComputedStyle(s).fontWeight >= 700) out.chosen.push(`${tag(el)}: ${tag(s)} is 700 too`);
      continue;
    }
    if (el.matches('.now-tile')) {
      const bar = getComputedStyle(el, '::after').backgroundColor;
      if (bar !== probe(el, 'var(--c)')) out.chosen.push(`${tag(el)}: on, its bar is ${name(bar)}, not its colour`);
      continue;
    }
    if (!COLOURS.some((k) => T[k] === g)) out.chosen.push(`${tag(el)}: chosen, background ${name(g)}`);
    // Item 144: the words on the colour are ink (8.12), read as contrast: 4.5 to 1 or more.
    for (const w of [el, ...el.querySelectorAll('*')]) {
      if (![...w.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || !w.getClientRects().length) continue;
      const c = contrast(getComputedStyle(w).color, g);
      if (c < 4.5) out.chosen.push(`${tag(el)}: "${w.textContent.trim().slice(0, 20)}" is ${c.toFixed(2)} to 1 on its colour, not 4.5`);
    }
    if (el.matches('.sec') && g !== T.teal) out.chosen.push(`${tag(el)}: the playing section is ${name(g)}, not teal`);
    for (const s of sibs) if (ground(s) === g) out.chosen.push(`${tag(el)}: chosen and ${tag(s)} share ${name(g)}`);
  }
  // An enabled control that is not on shows no colour fill (review E4: New idea in purple read as chosen). The colour
  // fills 8.12 gives to a control that is not chosen: DROP (orange), a cell of the Advanced grid that is on (its
  // instrument's colour), Stop and record (red, not a colour token here).
  for (const el of controls) {
    if (el.disabled || isOn(el) || el.matches('.drop, .cell, .xy, .hlanes, #play, #rec, .pending')) continue;
    // One named exemption (L1b review S4): New idea on a Layer tab is filled in that layer's colour, as the v6 reference
    // (groovebox-v6-phone-2-advanced-layer.jpg) draws it; Pedro's rule for L1b is that the JPEG wins over any 8.12 line
    // it contradicts. Only that key, and only in its own layer's colour.
    if (el.matches('.layertab .btn.idea') && ground(el) === probe(el, 'var(--c)')) continue;
    if (el.closest('.modesw, .seg.two')) continue;  // a two-way switch's other side is the recess (above)
    const g = ground(el);
    const k = COLOURS.find((c) => T[c] === g);
    if (k) out.chosen.push(`${tag(el)}: not chosen, but filled ${k}`);
  }
  // An off label block's bar is --led.
  for (const el of shell.querySelectorAll('.now-tile.off')) {
    const bar = getComputedStyle(el, '::after').backgroundColor;
    if (bar !== T.led) out.chosen.push(`${tag(el)}: off, its bar is ${name(bar)}, not led`);
  }

  // ---- areas ----
  // Inside a group (one parent), two controls side by side or one above the other are 6 px apart.
  const groups = new Map();
  for (const el of controls) {
    if (el.matches('#bpm')) continue;  // a readout in the transport's window, not a key of a group
    if (el.closest('.modesw, .seg.two')) continue;  // a two-way switch: one recess, its two sides edge to edge (8.12)
    if (el.matches('.tab')) continue;  // the tab bar (and the tablet rail): one group of tabs edge to edge (see the docstring)
    if (el.matches('.pager button')) continue;  // the sub-tabs: one row of text tabs edge to edge (L1b)
    const p = el.parentElement;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(el);
  }
  for (const [p, els] of groups) {
    const rs = els.map((e) => [e, e.getBoundingClientRect()]);
    for (const [a, ra] of rs) {
      // the nearest neighbour to the right on the same row, and the nearest below in the same column
      let right = null, below = null;
      for (const [b, rb] of rs) {
        if (b === a) continue;
        if (rb.left >= ra.right - 0.5 && rb.top < ra.bottom - 1 && rb.bottom > ra.top + 1 && (!right || rb.left < right[1].left)) right = [b, rb];
        if (rb.top >= ra.bottom - 0.5 && rb.left < ra.right - 1 && rb.right > ra.left + 1 && (!below || rb.top < below[1].top)) below = [b, rb];
      }
      // Inside one parent every gap is 6 px (review M2); 12 px or more stands only between parents (the frame check below).
      // Two allowances, both 8.12's: exactly 12 px with the body showing (a set that stands apart, as the vibe's dice,
      // spec 10.1), and any width filled by something that is not a control (the transport's window between Stop and
      // record). Any other width fails.
      const between = (x, y) => { const h = document.elementFromPoint(x, y); return h && !h.closest(CTRL) && ground(h) !== T.body; };
      const apartX = (g, rb) => Math.abs(g - 6) <= 0.6 || Math.abs(g - 12) <= 0.6 || (g > 6 && between(ra.right + g / 2, Math.max(ra.top, rb.top) + 2));
      const apartY = (g, rb) => Math.abs(g - 6) <= 0.6 || Math.abs(g - 12) <= 0.6 || (g > 6 && between(Math.max(ra.left, rb.left) + 2, ra.bottom + g / 2));
      // L3 slice a, case W1: inside a whole tablet panel and in the dock's pad grid keys sit 2 px apart (the old look's
      // spacing, so the panel keeps its fit); listed apart, not counted, as areasBody is.
      // L3 slice b, case W3: on Perform (the desk from 1280 px wide, spec 10.6) the pads' half and the harmony pad keep
      // the old look's spacing (2 px keys, 10 px groups), so every performing control keeps the old look's place and size
      // (PERFORM_MM); listed with W1.
      // L3 fixer (review S2, E1): narrowed to the measured limits. The dock's grid, lanes and strip are 6 px apart now,
      // and on Perform the punch column and the deck too; only the grid and the strip (section pad 4 out of reach at
      // 6 px) and the harmony pad (wide lane 4 out of reach at 6 px) keep 2 px, so only they are listed with W3.
      const w1 = tablet && (a.closest('[data-whole]') || (perform && a.closest('.landscape .pads .deskpads, .landscape .pads .secs, .landscape .hpad')));
      const bin = w1 ? out.areasW1 : out.areas;
      if (right && !apartX(right[1].left - ra.right, right[1])) bin.push(`${tag(a)} and ${tag(right[0])}: ${(right[1].left - ra.right).toFixed(1)} px apart, not 6`);
      if (below && !apartY(below[1].top - ra.bottom, below[1])) bin.push(`${tag(a)} and ${tag(below[0])}: ${(below[1].top - ra.bottom).toFixed(1)} px apart, not 6`);
    }
  }
  // Between two groups: 12 px or more of the body. The groups of the frame are the header, each block of the tab body,
  // the strip, the transport and the tab bar, top to bottom.
  const body = dlg || shell.querySelector(tablet ? '.inst .body' : 'main.body');
  // L3 slice a: on a tablet the groups are read column by column (the desk: the pads' half, then the instrument's; the
  // dock: the panel, then the dock), top to bottom: each run of blocks is checked as the phone's frame is.
  const runs = tablet && !dlg ? [
    [shell.querySelector('.hdr'), ...(shell.querySelector('.tablet.portrait') ? [...body.children].flatMap((c) => [...c.children]) : [])],
    [...(shell.querySelector('.tablet.landscape') ? [shell.querySelector('.rail'), ...[...body.children].flatMap((c) => [...c.children])] : [])],
    [...shell.querySelectorAll('.shell .pads > *, .shell .pads .deskpads > *, .shell .pads .padsbody > *')].filter((e) => !e.matches('.deskpads, .padsbody')),
  ] : null;
  const blocks = runs ? [] : (dlg ? [...dlg.children] : [shell.querySelector('.hdr'), ...[...body.children].flatMap((c) => c.matches('.layertab, .playtab, .simpletab, .insttab, [class*="tab"]') && !c.matches('.nowlist, .grid') ? [...c.children] : [c]),
    shell.querySelector('.secs'), shell.querySelector('.top'), shell.querySelector('.tabs')]).filter((e) => e && vis(e));
  const boxOf = (e) => {
    // A block's extent is that of what it draws (its controls and windows), not its padding.
    // L2 slice b: the windows a block draws (the master meter, the harmony pad's Now / Next strip) and the Advanced
    // grid's heading row count as what it draws.
    const parts = [...e.querySelectorAll(`${CTRL}, .lane, .pill, .beats, .head, .glabel, .meter, .hstrip, .colhead`)].filter(vis).concat(e.matches(`${CTRL}, .lane, .head, .meter`) ? [e] : []);
    if (!parts.length) return null;
    const rs = parts.map((p) => p.getBoundingClientRect());
    return { top: Math.min(...rs.map((r) => r.top)), bottom: Math.max(...rs.map((r) => r.bottom)) };
  };
  let prev = null;
  const seq = runs ? runs.flatMap((r) => [null, ...r.filter((e) => e && vis(e))]) : blocks;
  for (const b of seq) {
    if (b === null) { prev = null; continue; }
    const box = boxOf(b);
    if (!box) continue;
    if (prev && box.top < prev.box.bottom - 0.5) { prev = { el: b, box }; continue; }  // side by side, not stacked
    const inBody = prev && body.contains(prev.el) && body.contains(b);
    // L3 fixer (review E1): the dock's and Perform's groups are 12 px apart now, so only a whole panel (W1) is listed.
    const w1 = tablet && prev && (b.closest('[data-whole]') || b.matches('[data-whole]'));
    if (prev && box.top - prev.box.bottom < (w1 ? 9.5 : 11.5))
      out[inBody ? 'areasBody' : 'areas'].push(`${tag(prev.el)} and ${tag(b)}: ${(box.top - prev.box.bottom).toFixed(1)} px between two groups, not 12 or more`);
    else if (w1 && prev && box.top - prev.box.bottom < 11.5) out.areasW1.push(`${tag(prev.el)} and ${tag(b)}: ${(box.top - prev.box.bottom).toFixed(1)} px between two groups (W1, W3: 10)`);
    if (prev && box.top - prev.box.bottom >= 9.5) {
      const y = (box.top + prev.box.bottom) / 2;
      const er = b.getBoundingClientRect();
      const hit = document.elementFromPoint(tablet ? er.left + 2 : 206, y);
      if (hit && ground(hit) !== T.body && !hit.closest('.tabs')) out.areas.push(`${tag(prev.el)} and ${tag(b)}: the gap shows ${name(ground(hit))}, not body`);
    }
    prev = { el: b, box };
  }
  return out;
}"""

ROOM = r"""() => {
  const out = [];
  const body = document.querySelector('.shell main.body');
  if (body.scrollHeight > body.clientHeight + 0.5) out.push(`the body's content is ${body.scrollHeight} px in a ${body.clientHeight} px body`);
  const xy = document.querySelector('.layertab .xy');
  if (!xy) out.push('no XY pad');
  else if (xy.getBoundingClientRect().height < 95.5) out.push(`the XY pad is ${xy.getBoundingClientRect().height.toFixed(0)} px, under 96`);
  return out;
}"""


# L2 slice a: the instrument tabs the use tests also walk, both modes, every page (sub-tab) of each.
INST_TABS = ["chords", "drums", "bass", "synth"]

ROOM_INST = r"""() => {
  const out = [];
  const body = document.querySelector('.shell main.body');
  if (body.scrollHeight > body.clientHeight + 0.5) out.push(`the body's content is ${body.scrollHeight} px in a ${body.clientHeight} px body`);
  for (const xy of document.querySelectorAll('.shell main.body .xy')) {
    const r = xy.getBoundingClientRect();
    if (r.width > 0 && r.height < 95.5) out.push(`an XY pad is ${r.height.toFixed(0)} px, under 96`);
  }
  return out;
}"""


# L2 slice b (spec 8.12, States; the row's Done-when): the playing column of the Advanced grid has a 3 px teal bar on
# each cell's top edge and its heading filled teal; no other heading is filled.
PLAYING_COLUMN = r"""() => {
  const out = [];
  const shell = document.querySelector('.shell');
  const p = document.createElement('i'); p.style.backgroundColor = 'var(--teal)'; shell.appendChild(p);
  const teal = getComputedStyle(p).backgroundColor; p.remove();
  const live = [...document.querySelectorAll('.grid .cell.live')];
  if (live.length !== 5) out.push(`${live.length} cells in the playing column, not 5`);
  for (const c of live) {
    const a = getComputedStyle(c, '::after');
    const r = c.getBoundingClientRect();
    if (a.content === 'none' || a.backgroundColor !== teal || Math.abs(parseFloat(a.height) - 3) > 0.1 || a.top !== '0px')
      out.push(`${c.dataset.cell}: no 3 px teal bar on its top edge (${a.backgroundColor}, ${a.height}, top ${a.top})`);
  }
  const heads = [...document.querySelectorAll('.grid .colhead[data-colhead]')];
  if (!heads.length) out.push('the grid has no heading row');
  const col = live.length ? live[0].dataset.cell.split(':')[0] : null;
  for (const h of heads) {
    const bg = getComputedStyle(h).backgroundColor;
    const r = h.getBoundingClientRect();
    const lit = h.dataset.colhead === col;
    if (lit && bg !== teal) out.push(`heading ${h.textContent} of the playing column is ${bg}, not teal`);
    if (!lit && bg === teal) out.push(`heading ${h.textContent} is teal but its column is not playing`);
    if (r.height < 1) out.push(`heading ${h.textContent} is not shown`);
  }
  return out;
}"""


def each_sheet(page, mode: str):
    """L2 slice b: show, in turn, the harmony pad, the section sheet, the Songs sheet, the vibe picker and (Simple) the
    borrowing picker or (Advanced) the effect picker; yield a name for each while it is shown, then close it."""
    page.click('[data-tab="play"]')
    page.click("#harmony")
    shots._settle(page)
    yield "harmony"
    page.click("#harmony")
    box = page.locator('[data-strip="0"]').bounding_box()
    page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    page.mouse.down()
    shots._wait(page, "!!document.querySelector('#section-close')", 3.0)
    page.mouse.up()
    shots._settle(page)
    yield "section-sheet"
    page.click("#section-close")
    page.click("#songs-open")
    shots._settle(page)
    yield "songs-sheet"
    page.click("#songs-close")
    page.click("#new-jam")
    shots._settle(page)
    yield "vibe-picker"
    page.keyboard.press("Escape")
    if mode == "simple":
        page.click('[data-tab="chords"]')
        page.click("#chord-vibe")
        shots._settle(page)
        yield "borrow-picker"
        page.keyboard.press("Escape")
    else:
        page.click('[data-tab="drums"]')
        page.click('[data-page="drums:fx"]')
        page.click('[data-fxslot="drums:0"]')
        cur = page.evaluate("window.__groovebox.getFx().drums[0].effect")
        page.click('[data-fxpick="drums:0"]')
        shots._settle(page)
        yield "fx-picker"
        page.click(f'[data-fxeffect="{cur}"]')
    page.click('[data-tab="play"]')
    shots._settle(page)


def each_chosen(page):
    """Item 144: what the walk's own song never shows: the chosen vibe in both pickers and the Root switch on. A name for
    each, or what is not there to be read."""
    page.click("#new-jam")
    shots._settle(page)
    yield "vibe-picker, a vibe chosen", ".vibe.on"
    page.keyboard.press("Escape")
    page.click('[data-tab="chords"]')
    page.click("#chord-vibe")
    page.locator("[data-borrow]").first.click()
    page.click("#chord-vibe")
    shots._settle(page)
    yield "borrow-picker, a vibe chosen", ".vibe.on"
    page.keyboard.press("Escape")
    page.click('[data-appmode="advanced"]')
    page.click('[data-tab="drums"]')
    page.click('[data-page="drums:kick"]')
    if not page.locator(".rootsw.on").count():
        page.click(".rootsw")
    shots._settle(page)
    yield "kick, Root on", ".rootsw.on"


def each_page(page, tab: str, paged: bool):
    """Yield a name for each page of the tab shown, after showing it: the tab alone when it has no sub-tabs or is not
    walked by page."""
    ids = page.eval_on_selector_all("[data-page]", "els => els.map(e => e.dataset.page)") if paged else []
    if not ids:
        yield tab
        return
    for pid in ids:
        page.click(f'[data-page="{pid}"]')
        shots._settle(page)
        yield f"{tab}:{pid.split(':', 1)[1]}"


TABLET_USE = [((1280, 800), "desk"), ((800, 1280), "dock")]
RAIL = ["harmony", "chords", "drums", "bass", "synth", "layer1", "layer2", "mix"]


# L3 slice b (Done-when: "a punch pad that is held reads as held by its fill"): the pads that are held (cut, filter,
# stutter, riser; echo and wash are taps, never held) are pressed one at a time while playing, and each is sampled
# twice, at once (before its start line: pending and held) and after half a second (in and held). The pixel a quarter
# in from the left and 85 % down (clear of the icon, the word, the outline and the hatched frame) must be the pad's own
# colour (--c) within 12 per channel. A held pad that keeps the key colour fails.
HELD_PADS = ["cut", "filter", "stutter", "riser"]
PAD_INFO = r"""(pad) => {
  const e = document.querySelector(`.shell [data-punch="${pad}"]`);
  if (!e || !e.getClientRects().length) return null;
  const b = e.getBoundingClientRect(), c = getComputedStyle(e).getPropertyValue('--c').trim();
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  return { x: b.left + b.width * 0.25, y: b.top + b.height * 0.85, cls: e.className, held: e.classList.contains('held'),
           c: m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null, raw: c };
}"""


def held_fill(pg, where: str, pads=HELD_PADS) -> list:
    """Hold each pad and sample its fill (see HELD_PADS); returns the failures, each "<where>: <what>"."""
    import io
    from PIL import Image

    bad = []
    for pad in pads:
        info = pg.evaluate(PAD_INFO, pad)
        if not info:
            bad.append(f"{where}: no punch pad {pad} on screen")
            continue
        pg.mouse.move(info["x"], info["y"])
        pg.mouse.down()
        for wait in (0.0, 0.6):
            time.sleep(wait)
            pg.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            info = pg.evaluate(PAD_INFO, pad)
            if not info["held"]:
                bad.append(f"{where}: {pad} pressed and held is not marked held ({info['cls']})")
                continue
            if not info["c"]:
                bad.append(f"{where}: {pad}'s colour {info['raw']!r} is not a hex token")
                continue
            png = pg.screenshot(clip={"x": info["x"] - 1, "y": info["y"] - 1, "width": 2, "height": 2})
            px = Image.open(io.BytesIO(png)).convert("RGB").getpixel((0, 0))
            if max(abs(a - b) for a, b in zip(px, info["c"])) > 12:
                bad.append(f"{where}: {pad} held ({info['cls'].replace('tog punchpad ', '')}) shows no fill: rgb{px} where its colour is rgb{tuple(info['c'])}")
        pg.mouse.up()
        time.sleep(1.2)
    return bad


def held_selftest(pg) -> list:
    """The held-fill check must fail a held pad drawn in the key colour: a style that takes the fill away is put on,
    the check run on Cut, the style taken off. Returns a failure when the check passed that pad."""
    pg.add_style_tag(content='.tog.punchpad.held { background: var(--key) !important; }')
    got = held_fill(pg, "self-test", ["cut"])
    pg.evaluate("document.head.lastElementChild.remove()")
    return [] if any("shows no fill" in g for g in got) else ["the held-fill check passed a held pad with no fill"]


def walk_tablet(browser, port: int, res: dict) -> None:
    """L3 slice a (spec 8.12 on 9.2 and 9.3): the three use tests on the desk and the dock, both modes, with every panel
    of the rail shown, playing in section B (Groove)."""
    for (w, h), where in TABLET_USE:
        pg = browser.new_page(viewport={"width": w, "height": h}, has_touch=True)  # a tablet in the hands, not the desktop (DT-5)
        pg.add_init_script(BAG_SEED)
        pg.goto(f"http://localhost:{port}/index.html")
        pg.wait_for_function("!!window.__groovebox", timeout=10000)
        shots.close_picker(pg)
        pg.evaluate("window.__keeper.create()")
        time.sleep(0.3)
        pg.click("#play")
        pg.click('[data-strip="1"]')
        time.sleep(2.5)
        for mode in ["simple", "advanced"]:
            pg.click(f'[data-appmode="{mode}"]')
            for t in RAIL:
                pg.click(f'.rail [data-tab="{t}"]')
                shots._settle(pg)
                got = pg.evaluate(CHECKS, {"tablet": True})
                for k, v in got.items():
                    res[k] += [f"{where} {mode}-{t}: {x}" for x in dict.fromkeys(v)]
            # L3 slice b: Perform (the desk at 1280 x 800 on Harmony, spec 10.6) and the dock: a held punch pad reads as
            # held by its fill; the three use tests again with a pad held.
            pg.click('.rail [data-tab="harmony"]')
            shots._settle(pg)
            res["held"] += held_fill(pg, f"{where} {mode}-harmony")
            info = pg.evaluate(PAD_INFO, "riser")
            pg.mouse.move(info["x"], info["y"])
            pg.mouse.down()
            time.sleep(0.6)
            got = pg.evaluate(CHECKS, {"tablet": True})
            for k, v in got.items():
                res[k] += [f"{where} {mode}-harmony, riser held: {x}" for x in dict.fromkeys(v)]
            pg.mouse.up()
            time.sleep(1.2)
        if where == "desk":
            res["held"] += held_selftest(pg)
        pg.click("#play")
        pg.close()


# L3 fixer: named exemptions of the tablet walk, each a pattern that matches one line kind exactly (its screens, its
# two elements and its measured width). Carried in C71 for Pedro at H14.
EXEMPT = [
    # A4: on the dock's Simple Drums, Bass and Synth panels the two effect keys stand in a column beside the XY pad,
    # spread over its height as the old look lays them out, so 106.1 px of body stands between them at 800 x 1280 (the test
    # allows 6 or 12). Closing it moves the second key.
    (r"^dock simple-(drums|bass|synth): button\.tog\.fxbtn\.off and button\.tog\.fxbtn\.off: 106\.1 px apart, not 6$",
     "A4, the two effect keys spread down the XY pad's height, 106.1 px of body"),
]


def main() -> int:
    from playwright.sync_api import sync_playwright

    argv = sys.argv[1:]
    size = (412, 915)
    if "--size" in argv:
        i = argv.index("--size")
        size = tuple(int(x) for x in argv[i + 1].split("x"))
        del argv[i : i + 2]
    # L2 fixer (review E2): --no-room skips the room walk (it already walks 412 x 915 and 390 x 844 in one run), so a
    # second run of the three use tests at another size does not repeat it.
    no_room = "--no-room" in argv
    # L3 slice a: --tablet also walks the desk (1280 x 800) and the dock (800 x 1280), both modes, every rail panel.
    tablet = "--tablet" in argv
    if tablet:
        argv.remove("--tablet")
    if no_room:
        argv.remove("--no-room")
    root = argv[0] if argv else "dist"
    port = 4183
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--directory", root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    res = {"pressable": [], "chosen": [], "areas": [], "areasBody": [], "areasW1": [], "room": [], "held": []}
    try:
        with sync_playwright() as p:
            chrome = "/usr/bin/google-chrome"
            kwargs = {"executable_path": chrome} if os.path.exists(chrome) else {}
            browser = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"], **kwargs)
            page = browser.new_page(viewport={"width": size[0], "height": size[1]})
            page.add_init_script(BAG_SEED)
            page.goto(f"http://localhost:{port}/index.html")
            page.wait_for_function("!!window.__groovebox", timeout=10000)
            shots.close_picker(page)
            page.evaluate("window.__keeper.create()")
            time.sleep(0.5)
            page.click("#play")
            page.click('[data-strip="1"]')
            time.sleep(2.5)
            for mode in ["simple", "advanced"]:
                page.click(f'[data-appmode="{mode}"]')
                for tab in ["play", "layer1", *INST_TABS, "mix"]:
                    page.click(f'[data-tab="{tab}"]')
                    shots._settle(page)
                    # L2 slice a: an instrument tab is walked page by page (every sub-tab); Play and Layer 1 as shown.
                    # L2 slice b: Mix too, every page.
                    for where in each_page(page, tab, tab in [*INST_TABS, "mix"]):
                        got = page.evaluate(CHECKS)
                        for k, v in got.items():
                            res[k] += [f"{mode}-{where}: {x}" for x in dict.fromkeys(v)]
                # L2 slice b: the harmony pad, the sheets and the pickers, each with the three tests.
                for where in each_sheet(page, mode):
                    got = page.evaluate(CHECKS)
                    for k, v in got.items():
                        res[k] += [f"{mode}-{where}: {x}" for x in dict.fromkeys(v)]
                if mode == "advanced":
                    page.click('[data-tab="play"]')
                    shots._settle(page)
                    res["chosen"] += [f"advanced-play: {x}" for x in page.evaluate(PLAYING_COLUMN)]
            page.click("#play")
            pg = browser.new_page(viewport={"width": size[0], "height": size[1]})
            pg.add_init_script(BAG_SEED)
            pg.goto(f"http://localhost:{port}/index.html")
            pg.wait_for_function("!!window.__groovebox", timeout=10000)
            shots.close_picker(pg)
            for where, sel in each_chosen(pg):
                if not pg.locator(sel).filter(visible=True).count():
                    res["chosen"].append(f"{where}: no {sel} on the screen, so nothing was read")
                res["chosen"] += [f"{where}: {x}" for x in dict.fromkeys(pg.evaluate(CHECKS)["chosen"])]
            pg.close()
            if tablet:
                walk_tablet(browser, port, res)
            for w, h in [] if no_room else [(412, 915), (390, 844)]:
                pg = browser.new_page(viewport={"width": w, "height": h})
                pg.add_init_script(BAG_SEED)
                pg.goto(f"http://localhost:{port}/index.html")
                pg.wait_for_function("!!window.__groovebox", timeout=10000)
                shots.close_picker(pg)
                pg.evaluate("window.__keeper.create()")
                time.sleep(0.3)
                for mode in ["simple", "advanced"]:
                    pg.click(f'[data-appmode="{mode}"]')
                    for tab in ["layer1", "layer2"]:
                        pg.click(f'[data-tab="{tab}"]')
                        shots._settle(pg)
                        # L2 fixer (review E1): every page of the Layer tab, not the Sound page alone (layer 1 is a
                        # Lead in the Pulse style from BAG_SEED, so its six pages are walked).
                        for where in each_page(pg, tab, True):
                            got = pg.evaluate(ROOM)
                            res["room"] += [f"{w}x{h} {mode}-{where}: {x}" for x in got]
                    for tab in INST_TABS:  # L2 slice a: every page of Chords, Drums, Bass and Synth fits its body
                        pg.click(f'[data-tab="{tab}"]')
                        shots._settle(pg)
                        for where in each_page(pg, tab, True):
                            got = pg.evaluate(ROOM_INST)
                            res["room"] += [f"{w}x{h} {mode}-{where}: {x}" for x in got]
                pg.close()
            browser.close()
    finally:
        server.terminate()
    # L3 fixer (review E1, A4): named exemptions, each one line kind with its measurement; any other line still counts,
    # and an exemption that no longer matches anything is reported, so it cannot outlive its cause.
    res["exempt"] = []
    for pat, why in EXEMPT:
        hit = [x for x in res["areas"] if re.search(pat, x)]
        if not hit:
            print(f"lookuse: exemption no longer matched, remove it: {pat}", file=sys.stderr)
        res["exempt"] += [f"{x} (exempt: {why})" for x in hit]
        res["areas"] = [x for x in res["areas"] if x not in hit]
    print(json.dumps(res))
    # Review S1: the summary line names what is listed and not counted.
    print("lookuse: " + ", ".join(f"{k} {len(res[k])}" for k in ("pressable", "chosen", "held", "room", "areas"))
          + f" (counted); exempt {len(res['exempt'])} (named); areasBody {len(res['areasBody'])} (C70) and areasW1"
          + f" {len(res['areasW1'])} (W1, W3) listed, not counted, accepted at H14", file=sys.stderr)
    return 1 if any(res[k] for k in ("pressable", "chosen", "areas", "room", "held")) else 0


if __name__ == "__main__":
    sys.exit(main())
