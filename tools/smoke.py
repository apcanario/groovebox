#!/usr/bin/env python3
"""Headless smoke test: serve a built folder, press Play, check that audio runs and switches land on the bar,
then walk the shell (every tab, section strip, Play grid, chords, XY pad, dials, section menu) and every G3 control
(drum presets and sequencer, bass and synth rhythms, waves and dials, mix levels and meter, DnB at 174 bpm) and
every G4 layer control (three modes, lead row, new seed, pattern and sound dials), G5 (two takes saved as MP3
and walked frame by frame, the event log, songs surviving a reload, new and delete) and the P1 frame (header,
one section strip whose tap always plays from the next bar, Simple's Now tiles, the frame walk of tools/shots.py
at 360 x 640 and 412 x 915: nothing scrolls, no control cut off, no text that wraps, clips or overflows) and the
P1b look (DM Sans only, the spec's icons where its table says, lanes that match the engine's notes, a playhead
in time, sentence case, the motion switch and the states without motion) with no page error, no control under
48 px and no more than six dials on one screen. P3: the vibe picker opens the app, every vibe loads mid-jam on the bar line
as a new song and plays every instrument audibly in its groove section, and the vibe arrows step on the bar.
P5: Layer 1 sounds in each of the five lead styles, and its voice glides and accents notes.
P6: every lead dial of every style turned while playing reaches the section, the output never clips, the lane
counts the phrase's bars, and the layer switched off lets every voice go (no stuck note); Simple picks the style.
P10: the Drop (tools/dropcheck.py): its button and motion, a drop that stays on, the wind-down landing on a bar line in
the same section and in a tapped one, the song document unchanged, a cancel, the Drop page; and in all 25 vibes the
drop within 1 dB of its section, measurably wider, the master never clipping (parts drop-1 to drop-6: five vibes in drop-1, Signature first, four in each other).
P11: Morph (tools/morphcheck.py): its switch beside DROP, the Speed dial and the Morph page; Morph off moving nothing;
ten minutes of Ambient never repeating a 16-bar stretch and never leaving the key, its journey the seeded one; a hand
holding a dial for 16 bars; a drop holding Morph.
T1: the layout follows the screen (phone, tablet portrait, tablet landscape) live, and a rotation while playing leaves
the transport running with no gap in the level and nothing changed in the engine. The tablet walk of tools/shots.py
(walk_tablet) checks the six tablet sizes (the row's four, 600 x 960 and 880 x 620) in both modes: nothing scrolls or is cut off, text fits, no control under
48 px, the desk's and the dock's layouts, and the pads and a panel used without changing screen.
T2: the Advanced panels of shots.PAGELESS show whole, with no page chips: at 1280 x 800 every panel of the rail
(Chords, Drums, Bass, Synth, Layer 1 and 2 in every mode, a lead with and without Pulse, and Mix); at 800 x 1280 (slice
c, the dock) Chords, Bass, Synth, Mix and each layer in Arp, Pad and Drone. On every screen an XY pad's axis names stay
clear of its readout (shots.XY_CLEAR).
T3 slice b: the six punch pads (shots.PUNCH) on the phone's Punch page of the Mix tab and in the band over the tablet
pads, present, 48 px, on screen and not overlapping; a finger on Cut holds it, sliding onto Filter keeps Cut and leaves
Filter, the lift lets go (shots.walk_punch); stopped, a press does nothing.
T3 slice c: many fingers through real touch points (shots.walk_fingers): two dials, an XY pad with a pad, three pads,
each ending with its own value; the pads' pulse and the Filter dial's ghost with motion on, neither with it off. The cost
part measures the worst main-thread stall and the audio load at the desk with motion on and off (walk_motion_cost).
F2 (spec 10.5): the kick part. The kick quadrant at 360 x 640, 412 x 915, 800 x 1280 and 1280 x 800 in both modes, 48 px
a side, its words fitting, DROP and Morph unmoved (shots.walk_kick_pad), and the Drums panel of five desks (shots.walk_drum_desks); then tools/kickcheck.py on the kick's own
samples: its body within 30 cents of the root in A, G, F# and C with Root on; Punch's ends changing the first 30 ms and
Length's the tail; each axis (Punch, Length, Click, Tune, Root) swept through the UI while the kick plays with no step,
no retrigger and acting at once; the ten other vibes' kick level and length within tolerance of the fixture recorded
from the old voice. drop-1 adds the master under the limit through a drop with Pump at full and the loudest kick.

Usage: python3 tools/smoke.py dist [screenshot.png] [--fresh]
The walk runs in parts (PARTS), each in its own browser and its own process, in order. A part that passes is recorded
in .smoke-ledger.json against its own fingerprint: the files that part exercises (tools/smoke_parts.py: part_inputs;
`python3 tools/smoke_parts.py --files NAME` lists them). A run skips each part still green on its fingerprint, so a
run cut off by a restart resumes and a change reruns only the parts it can reach. --fresh ignores the ledger.
`python3 tools/smoke.py dist --part NAME` runs one part alone and records nothing.
Exits 1 on any failure. Needs Python Playwright and Chrome or Chromium.
It checks that sound is produced and nothing throws. It cannot judge how it sounds.
"""
import json
import math
import os
import re
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mp3check import mp3_info  # noqa: E402
from shots import BAG_SEED, FIXED_SONG, LAB_FIT, LAB_SMALL, SIZES, SMALL, sample_play, simple_words, walk_fingers, walk_frame, walk_harmony_fingers, walk_picker, walk_play_button, walk_punch, walk_tablet  # noqa: E402
from textroom import SCALE as TEXT_SCALE, walk_text_room  # noqa: E402
from dropcheck import CLICK_FACTOR, drop_vibes, walk_drop  # noqa: E402
from morphcheck import walk_morph, walk_morph_ten  # noqa: E402
from basscheck import walk_bass_run  # noqa: E402
from kickcheck import check_axes, check_others, check_peak, check_sweep, check_tune  # noqa: E402
from shots import walk_drum_desks, walk_kick_pad  # noqa: E402
from shots import HARMONY_SIZES, harmony_failures, touch_page, walk_desktop, walk_perform_mm  # noqa: E402
from shots import E, Fingers, _settle, _wait  # noqa: E402
from dropcheck import drop_group  # noqa: E402

LAYERS = ["drums", "bass", "synth", "layer1", "layer2"]
PORT = int(os.environ.get("GROOVEBOX_SMOKE_PORT", "4179"))  # tools/smoke_group.py gives each lane its own
TABS = ["play", "chords", "drums", "bass", "synth", "layer1", "layer2", "mix"]

# Controls whose right edge passes the viewport (clipped, or reachable only by a sideways swipe),
# and labels wider than their own button.
OFF_SCREEN = """() => {
  const bad = [];
  const w = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll('button, a, input, [role=slider], [role=switch], [role=group]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.right > w + 0.5 || r.left < -0.5)
      bad.push(`${el.tagName.toLowerCase()}.${el.className} ${JSON.stringify(el.dataset)} at x ${r.left.toFixed(0)}..${r.right.toFixed(0)} of ${w}`);
  }
  for (const el of document.querySelectorAll('.tab, .pill')) {
    if (el.scrollWidth > el.clientWidth + 1)
      bad.push(`label overflows ${el.className} ${JSON.stringify(el.dataset)}: ${el.scrollWidth} > ${el.clientWidth}`);
  }
  return bad;
}"""

SONG = "window.__groovebox.getSong()"


def drag(page, selector: str, dx: float, dy: float, hold: float = 0.0) -> None:
    """Press in the middle of an element, move by (dx, dy) in steps, release."""
    box = page.locator(selector).bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    if hold:
        time.sleep(hold)
    for i in range(1, 11):
        page.mouse.move(x + dx * i / 10, y + dy * i / 10)
    page.mouse.up()


def check_sizes(page, where: str, failures: list) -> None:
    for b in page.evaluate(SMALL):
        failures.append(f"control under 48 px on {where}: {b}")
    for b in page.evaluate(OFF_SCREEN):
        failures.append(f"control off screen on {where}: {b}")


def narrow_pass(page, failures: list, width: int = 360, height: int = 740) -> None:
    """The smallest phone the spec plays on: every tab again, every control 48 px and on screen."""
    page.set_viewport_size({"width": width, "height": height})
    time.sleep(0.2)
    for tab in TABS:
        page.click(f'[data-tab="{tab}"]')
        time.sleep(0.15)
        check_sizes(page, f"tab {tab} at {width} px", failures)
        if tab in ("layer1", "layer2"):
            # P7 review M8: the four modes beside the On switch are drawn at one size (fit.ts shrank "Drone").
            sizes = page.evaluate("[...document.querySelectorAll('.modes .mode span')].filter(e => e.getClientRects().length).map(e => getComputedStyle(e).fontSize)")
            if len(set(sizes)) > 1:
                failures.append(f"tab {tab} at {width} px: the mode words are drawn at different sizes {sizes}")
    page.click('[data-tab="play"]')
    page.set_viewport_size({"width": 390, "height": 844})
    print(f"all {len(TABS)} tabs checked at {width} x {height}")


def pick_chip(page, name: str, value: str) -> None:
    """Click a picker's chip (P3: a picker with more entries than fit shows them a page at a time behind More)."""
    sel = f'[data-{name}="{value}"]'
    for _ in range(12):
        if page.locator(sel).count() and page.locator(sel).is_visible():
            page.click(sel)
            return
        if not page.locator(f'[data-more="{name}"]').count():
            break
        page.click(f'[data-more="{name}"]')
    page.click(sel)  # fails with Playwright's own message


def hold(page, selector: str) -> None:
    """Long-press an element (the section sheet, a Now tile)."""
    drag(page, selector, 0, 0, hold=0.8)


def walk_now(page, failures: list) -> None:
    """P1, Simple, while playing: the Play tab's Now view (five tiles of the playing section; a tap switches
    at the next bar, a hold opens the tab), no Edit without playing, and a strip tap on another tab
    plays that section from the next bar, as on the Play tab."""
    page.click('[data-tab="play"]')
    tiles = page.eval_on_selector_all("[data-now]", "els => els.map(e => e.dataset.now)")
    if tiles != LAYERS:
        failures.append(f"the Now view shows {tiles}, not the five instruments")
    sec = page.evaluate("window.__groovebox.position().section")
    was = page.evaluate(f"{SONG}.sections[{sec}].on.layer2")
    wait_for(page, "window.__groovebox.position().step === 2", 3.0)
    page.click('[data-now="layer2"]')
    if "pending" not in (page.get_attribute('[data-now="layer2"]', "class") or ""):
        failures.append("a tapped Now tile is not shown as switching on the next bar")
    if page.evaluate(f"{SONG}.sections[{sec}].on.layer2") != was:
        failures.append("a Now tile switched at once, not on the next bar")
    if not wait_for(page, f"{SONG}.sections[{sec}].on.layer2 === {str(not was).lower()}", 4.0):
        failures.append("a Now tile's switch did not land")
    page.click('[data-now="layer2"]')
    wait_for(page, "window.__groovebox.pending().toggles.length === 0", 4.0)
    hold(page, '[data-now="bass"]')
    if page.get_attribute('[data-tab="bass"]', "aria-current") != "true":
        failures.append("holding a Now tile did not open its tab")
    if page.evaluate("window.__groovebox.pending().toggles.length"):
        failures.append("holding a Now tile also switched it")
    # On the Bass tab: a strip tap plays that section from the next bar.
    other = (sec + 1) % page.evaluate(f"{SONG}.sections.length")
    page.click(f'[data-strip="{other}"]')
    if page.evaluate("window.__groovebox.pending().section") != other:
        failures.append("a strip tap on the Bass tab did not queue the section")
    if not wait_for(page, f"window.__groovebox.position().section === {other}", 4.0):
        failures.append("a strip tap on the Bass tab did not land")
    page.click(f'[data-strip="{sec}"]')
    wait_for(page, f"window.__groovebox.position().section === {sec}", 4.0)
    hold(page, f'[data-strip="{other}"]')
    if page.locator("#section-edit").count():
        failures.append("Simple offers Edit without playing")
    page.click("#section-close")
    page.click('[data-tab="play"]')
    print(f"Now view: {len(tiles)} tiles, tap lands on the bar, hold opens the tab; strip tap from Bass played {sectionLetter(other)}")


def sectionLetter(i: int) -> str:
    return chr(65 + i)


def walk_shell(page, failures: list) -> None:
    """The G2 shell, played with the mouse as one thumb would, while the transport runs."""
    for tab in TABS:
        page.click(f'[data-tab="{tab}"]')
        time.sleep(0.15)
        if not page.locator(".body section").count():
            failures.append(f"tab {tab} shows nothing")
        check_sizes(page, f"tab {tab}", failures)
    print(f"opened all {len(TABS)} tabs")

    # Chords, following the playing section (B): add a chord, replace one, change length, move, remove.
    playing = page.evaluate("window.__groovebox.position().section")
    page.click('[data-tab="chords"]')
    before = page.evaluate(f"{SONG}.sections[{playing}].chords")
    page.click('[data-degree="3"]')
    after = page.evaluate(f"{SONG}.sections[{playing}].chords")
    if len(after) != len(before) + 1 or after[-1]["degree"] != 3:
        failures.append(f"adding a chord failed: {before} -> {after}")
    page.click('[data-seq="0"]')
    check_sizes(page, "chords with a chord selected", failures)
    page.click('[data-degree="4"]')
    page.click("#chord-length")
    seq = page.evaluate(f"{SONG}.sections[{playing}].chords")
    if seq[0] != {"degree": 4, "bars": 2}:
        failures.append(f"replacing a chord or its length failed: {seq[0]}")
    page.click("#chord-right")
    page.click("#chord-remove")
    seq2 = page.evaluate(f"{SONG}.sections[{playing}].chords")
    if len(seq2) != len(seq) - 1 or seq2[0] != seq[1]:
        failures.append(f"move and remove failed: {seq} -> {seq2}")
    page.click('[data-page="chords:key"]')
    check_sizes(page, "chords key page", failures)
    page.click('[data-mood="deep"]')
    page.click('[data-key="D"]')
    song = page.evaluate(SONG)
    if song["mood"] != "deep" or song["key"] != "D":
        failures.append("mood or key did not change")
    page.click('[data-mood="house"]')
    page.click('[data-key="A"]')
    page.click('[data-page="chords:chords"]')
    print(f"chords edited in section {playing}: {[c['degree'] for c in seq2]}")

    # Advanced: hold section C and choose "Edit without playing": it is edited silently while B plays.
    hold(page, '[data-strip="2"]')
    if not page.locator("#section-edit").count():
        failures.append("the section sheet offers no Edit without playing in Advanced")
        return
    page.click("#section-edit")
    tile = page.inner_text('[data-strip="2"]')
    if "editing" not in tile.lower():
        failures.append(f"edit without playing did not mark section C: {tile!r}")
    if page.evaluate("window.__groovebox.pending().section") is not None:
        failures.append("edit without playing queued a section switch")
    page.click('[data-degree="1"]')
    if page.evaluate(f"{SONG}.sections[2].chords.slice(-1)[0].degree") != 1:
        failures.append("chord edit did not reach the edited section")
    if page.evaluate("window.__groovebox.position().section") != playing:
        failures.append("editing another section changed the playing one")

    # Instrument tab on the edited (not playing) section: on/off acts at once; the XY pad moves the filter.
    page.click('[data-tab="synth"]')
    was = page.evaluate(f"{SONG}.sections[2].on.synth")
    page.click('[data-toggle="synth"]')
    if page.evaluate(f"{SONG}.sections[2].on.synth") == was:
        failures.append("instrument toggle on a silent section did not act at once")
    page.click('[data-toggle="synth"]')
    cut = page.evaluate(f"{SONG}.patches.synth.cutoff")
    drag(page, '[data-xy="synth"]', -80, 40)
    p = page.evaluate(f"{SONG}.patches.synth")
    if abs(p["cutoff"] - cut) < 0.05:
        failures.append("XY pad did not move the synth cutoff")
    drag(page, '[data-send="reverb"]', 30, 0)
    print(f"synth cutoff {cut:.2f} -> {p['cutoff']:.2f}, resonance {p['resonance']:.2f}")
    hold(page, '[data-strip="2"]')
    if page.inner_text("#section-edit").lower() != "stop editing":
        failures.append("the edited section's sheet does not offer Stop editing")
    page.click("#section-edit")  # back to following
    if "editing" in page.inner_text('[data-strip="2"]').lower():
        failures.append("Stop editing left section C marked Editing")

    # Mix dial: vertical drag.
    page.click('[data-tab="mix"]')
    drag(page, '[data-dial="sweep"]', 0, 60)
    sweep = page.evaluate("window.__groovebox.getMix().sweep")
    if sweep > -0.2:
        failures.append(f"dragging the filter dial down did not sweep low-pass ({sweep:.2f})")
    drag(page, '[data-dial="sweep"]', 0, -60)
    sweep = page.evaluate("window.__groovebox.getMix().sweep")
    if abs(sweep) > 0.02:
        failures.append(f"filter dial did not come back to open ({sweep:.2f})")

    # Buffer choice reloads and resets the song: refused while playing.
    page.click('[data-page="mix:audio"]')
    for h in ["interactive", "playback"]:
        if not page.locator(f'[data-hint="{h}"]').is_disabled():
            failures.append(f"buffer choice {h} is not disabled while playing")
    page.click('[data-page="mix:master"]')

    # Tempo: drag up on the bpm pill.
    bpm = page.evaluate(f"{SONG}.bpm")
    drag(page, "#bpm", 0, -40)
    bpm2 = page.evaluate(f"{SONG}.bpm")
    if bpm2 <= bpm:
        failures.append(f"bpm drag did nothing ({bpm} -> {bpm2})")
    drag(page, "#bpm", 0, 40)

    # Section sheet: hold a section in the strip, rename, delete, add back.
    page.click('[data-tab="play"]')
    hold(page, '[data-strip="3"]')
    if not page.locator("#section-name").count():
        failures.append("holding a section did not open the section sheet")
        return
    check_sizes(page, "section menu", failures)
    page.fill("#section-name", "Drop")
    page.click("#section-rename")
    if page.evaluate(f"{SONG}.sections[3].name") != "Drop":
        failures.append("rename failed")
    if page.evaluate("window.__groovebox.pending().section") is not None:
        failures.append("a long-press also switched section")
    hold(page, '[data-strip="3"]')
    page.click("#section-delete")
    n = page.evaluate(f"{SONG}.sections.length")
    if n != 3:
        failures.append(f"delete failed: {n} sections")
    hold(page, '[data-strip="0"]')
    page.click("#section-add")
    n = page.evaluate(f"{SONG}.sections.length")
    if n != 4 or page.locator('[data-strip="3"]').count() != 1:
        failures.append(f"add section failed: {n} sections")
    print("section menu: rename, delete, add")

    # Copy section A while B plays: B moves to index 2, and positions scheduled before the copy
    # (carrying the old index) must still name Groove once drawn.
    hold(page, '[data-strip="3"]')
    page.click("#section-delete")
    hold(page, '[data-strip="0"]')
    page.click("#section-copy")
    names = page.evaluate(f"{SONG}.sections.map(s => s.name)")
    if len(names) != 4 or names[1] != names[0] + " 2":
        failures.append(f"copy did not land right after its source: {names}")
    bad = []
    for _ in range(20):
        sec = page.evaluate("window.__groovebox.position().section")
        name = page.evaluate(f"{SONG}.sections[window.__groovebox.position().section].name")
        if name != "Groove":
            bad.append((sec, name))
        time.sleep(0.03)
    if bad:
        failures.append(f"after a copy the playing position named another section: {bad[:3]}")
    if "playing" not in page.inner_text('[data-strip="2"]').lower():
        failures.append(f"section strip lost the playing section after a copy: {[page.inner_text(f'[data-strip="{i}"]') for i in range(4)]}")
    print(f"copied section A while Groove plays: {names}")


def turn(page, selector: str) -> float:
    """Drag a dial up (or down when it sits high) and return how far its value moved."""
    # Item 154: the limits stand on the dial's range (with no step it counts from 0 to 100), the app's own value on the dial.
    value = "(s) => Number(document.querySelector(s).dataset.value)"
    before = page.evaluate(value, selector)
    up = page.evaluate("(s) => { const r = document.querySelector(s + ' input'); return r.valueAsNumber < (Number(r.min) + Number(r.max)) / 2; }", selector)
    drag(page, selector, 0, -70 if up else 70)
    time.sleep(0.03)
    return abs(page.evaluate(value, selector) - before)


def dials_on_screen(page, where: str, failures: list) -> list:
    ids = page.eval_on_selector_all(".body [data-dial]", "els => els.map(e => e.dataset.dial)")
    if len(ids) > 6:
        failures.append(f"{len(ids)} dials on one screen on {where}")
    return ids


def turn_all(page, where: str, failures: list) -> int:
    """Turn every dial on screen; each must move, and the patch or mix must follow."""
    ids = dials_on_screen(page, where, failures)
    for d in ids:
        song = page.evaluate(SONG)
        mix = page.evaluate("window.__groovebox.getMix()")
        if turn(page, f'[data-dial="{d}"]') < 0.05:
            failures.append(f"dial {d} on {where} did not move")
        if page.evaluate(SONG) == song and page.evaluate("window.__groovebox.getMix()") == mix:
            failures.append(f"dial {d} on {where} changed nothing in the engine")
    check_sizes(page, where, failures)
    return len(ids)


def read_level(page, seconds: float, settle: float) -> float:
    """Loudest master reading over `seconds`, after `settle` seconds. The meter's RMS falls only by its
    smoothing each time it is read, so it is read through the settle too: a reading after an unread
    pause would still carry the level from before the change."""
    end = time.time() + settle
    while time.time() < end:
        page.evaluate("window.__groovebox.level()")
        time.sleep(0.05)
    peak = -999.0
    for _ in range(int(seconds / 0.1)):
        time.sleep(0.1)
        v = page.evaluate("window.__groovebox.level()")
        if v is not None:
            peak = max(peak, v)
    return peak


def read_peak(page, seconds: float, settle: float) -> float:
    """Loudest raw sample at the output over `seconds`, after `settle` seconds, in dBFS (-999 for silence). The scope
    holds the last ~0.37 s and is read every 0.1 s, so every sample is seen. read_level's meter is an RMS of the last
    256 samples (5 ms) at each read: a short hit between two reads is missed, and with the reads about 110 ms apart,
    nine of them span a clap's beat at 122 bpm, so all of a 3 s window's claps can fall between reads (the smoke's
    "drum voice clap alone is silent (-108.6 dB)", reproduced headlessly with every clap started)."""
    time.sleep(settle)
    peak = -999.0
    for _ in range(int(seconds / 0.1)):
        time.sleep(0.1)
        v = page.evaluate("window.__groovebox.peak()")
        if v is not None:
            peak = max(peak, v)
    return peak


def solo_level(page, layer: str, seconds: float = 2.0, settle: float = 0.4, windows: int = 1) -> float:
    """Loudest master reading with one instrument soloed, after `settle` seconds (the shared reverb tail). `windows`: the
    middle of that many readings of `seconds` each, one after the other (an odd number)."""
    solo = "(keep)=>{const e=window.__groovebox;for(const l of %r)e.setLayer(l,keep===null||l===keep)}" % LAYERS
    page.evaluate(solo, layer)
    peaks = sorted(read_level(page, seconds, 0.0 if i else settle) for i in range(windows))
    page.evaluate(solo, None)
    return peaks[windows // 2]


DRUM_VOICES = ["kick", "clap", "hat", "open"]
TRIMS = {"kick": 0.95, "clap": 0.6, "hat": 0.22, "open": 0.18}  # src/engine/audio.ts Drums.trims


def wait_for_value(page, expr: str, want: float, seconds: float = 1.0) -> float:
    """Poll a numeric expression until it is within 1e-3 of `want`; return the last reading."""
    end = time.time() + seconds
    v = page.evaluate(expr)
    while abs(v - want) > 1e-3 and time.time() < end:
        time.sleep(0.03)
        v = page.evaluate(expr)
    return v


# Item 042: when each drum voice's hits start, by the audio clock: a late one starts 50 ms from now (LATE_LEAD in
# src/engine/attacks.ts). `false` takes the watch off.
DRUM_HITS = """(on) => {
  const d = window.__groovebox.graph.instruments.drums;
  delete d.trigger;
  window.__drumHits = {};
  if (!on) return;
  const trigger = d.trigger;
  d.trigger = function (voice, time, ...rest) { (window.__drumHits[voice] ??= []).push(Math.max(time, window.__groovebox.fxClock().now + 0.05)); return trigger.call(this, voice, time, ...rest); };
}"""


# How long after a hit's start a drum voice's gain may take to its value, in audio time: the ramp is over in 60 ms.
GAIN_LANDS_S = 0.1


def wait_for_gain(page, voice: str, want: float, failures: list) -> float:
    """The native value of a drum voice's gain after its dial moved: it must be there within GAIN_LANDS_S of the voice's
    next hit, by the audio clock (item 042); returns the last reading. Chrome moves a gain only while sound runs through
    it: between two claps (983 ms at 122 bpm) the native value stands, or stops half way in its ramp when a clap ends, and
    goes on with the next clap. Nobody hears it, as the voice is silent then. A second by the wall, counted from the dial,
    was too short for that on a full machine, where the audio clock runs slower. A gain that comes later than the hit is
    red, also when it comes in the same second. Each voice of the preset hits in every bar; no hit in a bar is a
    failure of its own."""
    bar = 4 * 60 / page.evaluate(f"{SONG}.bpm")
    at = page.evaluate("window.__groovebox.fxClock().now")
    read = f"""() => {{
      const now = window.__groovebox.fxClock().now, hit = (window.__drumHits.{voice} ?? []).find((t) => t > {at});
      return [window.__groovebox.drumGain('{voice}'), now > Math.min(hit ?? Infinity, {at + bar}) + {GAIN_LANDS_S}, hit !== undefined];
    }}"""
    end = time.time() + 15.0  # the audio clock stands: judged as it is
    v, late, hit = page.evaluate(read)
    while abs(v - want) > 1e-3 and not late and time.time() < end:
        time.sleep(0.03)
        v, late, hit = page.evaluate(read)
    if abs(v - want) > 1e-3 and not hit:
        failures.append(f"no hit of the {voice} in a bar: its gain is not measured")
    return v


def walk_drum_levels(page, saved: dict, failures: list) -> None:
    """Each drum voice alone (G3 review E1): its level at 0 brings its own gain to 0, with the other
    three at their settings, and takes that voice out of the sound; back at its setting it returns."""
    set_level = "([v,x])=>window.__groovebox.setParam('drums', v+'Level', x)"
    gain = "window.__groovebox.drumGain('%s')"
    # The drums soloed for the whole walk, with no sends, the filter open and every decay at its middle,
    # so each reading is the voice itself: no other instrument's reverb tail comes back between two
    # readings, and a hat turned to its shortest decay does not read as silence.
    page.evaluate("()=>window.__groovebox.setParams('drums', {delay: 0, reverb: 0, cutoff: 1, kickDecay: 0.5, clapDecay: 0.5, hatDecay: 0.5, openDecay: 0.5})")
    solo = "(keep)=>{const e=window.__groovebox;for(const l of %r)e.setLayer(l,keep===null||l===keep)}" % LAYERS
    page.evaluate(solo, "drums")
    page.evaluate(DRUM_HITS, True)
    read_level(page, 0.0, settle=4.0)
    report = []
    for v in DRUM_VOICES:
        others = [o for o in DRUM_VOICES if o != v]
        # 1. Every voice at its setting, then this one to 0: its gain reaches 0, the others' stay.
        for o in DRUM_VOICES:
            want = TRIMS[o] * saved[o + "Level"]
            if abs(wait_for_gain(page, o, want, failures) - want) > 1e-3:
                failures.append(f"{o}Level back to {saved[o + 'Level']} left its gain at {page.evaluate(gain % o):.3f}")
        page.evaluate(set_level, [v, 0])
        g = wait_for_gain(page, v, 0.0, failures)
        if abs(g) > 1e-3:
            failures.append(f"{v}Level 0 left its gain at {g:.3f}")
        for o in others:
            want = TRIMS[o] * saved[o + "Level"]
            if abs(page.evaluate(gain % o) - want) > 1e-3:
                failures.append(f"{v}Level 0 moved the {o} gain to {page.evaluate(gain % o):.3f} (want {want:.3f})")
        # 2. Heard alone: the other three at 0, this one at its setting, then at 0.
        for o in others:
            page.evaluate(set_level, [o, 0])
        page.evaluate(set_level, [v, saved[v + "Level"]])
        g = wait_for_gain(page, v, TRIMS[v] * saved[v + "Level"], failures)
        if abs(g - TRIMS[v] * saved[v + "Level"]) > 1e-3:
            failures.append(f"{v}Level back to {saved[v + 'Level']} left its gain at {g:.3f}")
        alone = read_peak(page, 3.0, settle=1.0)
        page.evaluate(set_level, [v, 0])
        gone = read_peak(page, 2.2, settle=1.0)
        gains = [round(page.evaluate(gain % o), 4) for o in DRUM_VOICES]
        if any(gains):
            failures.append(f"every drum level at 0 left gains {dict(zip(DRUM_VOICES, gains))}")
        report.append(f"{v} {alone:.1f} -> {gone:.1f}")
        # Read as the output's peak sample (read_peak): every hit is seen. Silence reads below -100 dBFS.
        if alone < -90:
            failures.append(f"drum voice {v} alone is silent ({alone:.1f} dB)")
        if not gone < alone - 20:
            failures.append(f"{v}Level 0 did not silence the {v} ({alone:.1f} -> {gone:.1f} dB)")
        for o in DRUM_VOICES:
            page.evaluate(set_level, [o, saved[o + "Level"]])
    page.evaluate(DRUM_HITS, False)
    page.evaluate(solo, None)
    page.evaluate("(p)=>window.__groovebox.setParams('drums', p)", saved)
    print("drum voices alone, level at setting -> 0 (peak dBFS): " + ", ".join(report))


def walk_held_synth(page, sec: int, failures: list) -> None:
    """Synth on Held: Detune ramps the sounding chord's sub-oscillators to the new spread (G3 review S1),
    and a switch to Stabs mid-chord lets go of the held chord within a bar (G3 review M8)."""
    S = f"{SONG}.sections[{sec}]"
    chords = page.evaluate(f"{S}.chords")
    patch = page.evaluate(f"{SONG}.patches.synth")
    # Two-bar chords, so a held chord would outlast the bar if the switch did not release it; short
    # attack and release, so the voice count follows the notes.
    page.evaluate(f"window.__groovebox.setChords({sec}, [{{degree: 0, bars: 2}}, {{degree: 3, bars: 2}}])")
    page.evaluate("window.__groovebox.setParams('synth', {attack: 0.005, release: 0.05})")
    page.click('[data-page="synth:rhythm"]')
    pick_chip(page, "rhythm", "sustained")
    if not wait_for(page, "window.__groovebox.activeVoices('synth') >= 3", 5.0):
        failures.append(f"synth on Held sounds no chord ({page.evaluate('window.__groovebox.activeVoices(' + chr(39) + 'synth' + chr(39) + ')')} voices)")
    time.sleep(0.3)
    held = page.evaluate("window.__groovebox.activeVoices('synth')")

    # Detune on the held chord: every sub-oscillator lands on +-spread/2 of the new spread.
    page.click('[data-page="synth:sound"]')
    # K1 (C35): read early in a bar, past its bar line. A chord the scheduler has handed over for the next bar line is
    # already among the active voices, but its sub-oscillators' detunes are set for its start, a lookahead on, and read
    # 0 before it sounds (F3-smoke.md: the last readings 0); the Held chord starts only on bar lines.
    # K1 review E1: the turn is made early in a bar and the read is in the same bar, so the chord read is the chord that
    # was sounding at the turn, never one that starts after it with the new Detune. A read that crosses a bar line is
    # retaken once in the next bar; a second crossing fails.
    pos = "window.__groovebox.position()"
    bar_s = 4 * 60 / page.evaluate(f"{SONG}.bpm")
    before = after = None
    spread = 0.0
    for attempt in range(2):
        if not wait_for(page, f"(() => {{ const s = {pos}.step; return s >= 0 && s <= 4; }})()", bar_s + 1.0):
            print(f"held chord Detune: the wait for steps 0 to 4 timed out (step {page.evaluate(pos + '.step')}); turned anyway")
        bar_at_turn = page.evaluate(f"{pos}.bar")
        before = page.evaluate("window.__groovebox.detunes('synth')")
        turn(page, '[data-dial="synth:detune"]')
        spread = page.evaluate(f"{SONG}.patches.synth.detune") * 60
        time.sleep(0.25)
        if not wait_for(page, f"{pos}.step >= 2", bar_s):
            print(f"held chord Detune: the wait for step 2 timed out (step {page.evaluate(pos + '.step')}); read anyway")
        after = page.evaluate("window.__groovebox.detunes('synth')")
        bar_at_read = page.evaluate(f"{pos}.bar")
        if bar_at_read == bar_at_turn:
            break
        print(f"held chord Detune: the read crossed a bar line ({bar_at_turn} -> {bar_at_read}), attempt {attempt + 1}")
    else:
        failures.append(f"the held chord's Detune read crossed a bar line twice ({bar_at_turn} -> {bar_at_read}): not judged")
    if not after:
        failures.append("no sub-oscillator detunes read on the held chord")
    elif any(abs(abs(d) - spread / 2) > 0.05 for d in after):
        failures.append(f"Detune on a held chord did not land on +-{spread / 2:.1f} cents: {after}")
    if before and after and max(map(abs, before)) == max(map(abs, after)):
        failures.append(f"Detune did not change the held chord's spread ({before} -> {after})")
    print(f"held chord {held} voices, detune {max(map(abs, before or [0])):.1f} -> {spread / 2:.1f} cents each way")

    # Held -> Stabs mid-chord: the held chord is released, so within a bar there is a moment between
    # two short stabs with no voice sounding. A held chord left on (two-bar chords) never lets it reach 0.
    bar = 4 * 60 / page.evaluate(f"{SONG}.bpm")
    page.click('[data-page="synth:rhythm"]')
    pick_chip(page, "rhythm", "stabs")
    low = held
    end = time.time() + bar + 0.3
    while time.time() < end:
        low = min(low, page.evaluate("window.__groovebox.activeVoices('synth')"))
        time.sleep(0.02)
    print(f"Held -> Stabs: synth voices {held} -> as low as {low} within a bar")
    if low != 0:
        failures.append(f"switching Held to Stabs kept the held chord ({held} voices, never below {low} within a bar)")

    page.evaluate(f"(c)=>window.__groovebox.setChords({sec}, c)", chords)
    page.evaluate("(p)=>window.__groovebox.setParams('synth', {attack: p.attack, release: p.release})", patch)


def walk_g3(page, failures: list) -> None:
    """G3: every control of the Drums, Bass, Synth and Mix tabs, used while the transport runs."""
    sec = page.evaluate("window.__groovebox.position().section")
    S = f"{SONG}.sections[{sec}]"

    # Drums: the five presets, the sequencer for each voice, revert, both dial pages.
    page.click('[data-tab="drums"]')
    for preset in page.evaluate("window.__data.beats"):
        pick_chip(page, "preset", preset)
        time.sleep(0.1)
        if page.evaluate(f"{S}.drums.preset") != preset:
            failures.append(f"drum preset {preset} did not take")
    pick_chip(page, "preset", "fourFloor")
    page.click('[data-page="drums:steps"]')  # P7: the sequencer has its own page
    for voice in ["kick", "clap", "hat", "open", "perc", "shaker"]:
        page.click(f'[data-voice="{voice}"]')
        before = page.evaluate(f"{S}.drums.grid ? {S}.drums.grid.{voice} : null")
        page.click(f'[data-step="{voice}:5"]')
        after = page.evaluate(f"{S}.drums.grid && {S}.drums.grid.{voice}")
        if not after or after == before:
            failures.append(f"sequencer step did not change the {voice} row")
        check_sizes(page, f"drums sequencer {voice}", failures)
    if page.evaluate(f"{S}.drums.preset") != "fourFloor" or not page.evaluate(f"!!{S}.drums.grid"):
        failures.append("the sequencer did not open the preset")
    time.sleep(0.6)  # hear the edited beat
    page.click("#drums-revert")
    if page.evaluate(f"{S}.drums.grid !== undefined"):
        failures.append("revert did not drop the sequencer edit")
    page.click('[data-page="drums:kick"]')
    n = turn_all(page, "drums page 1", failures)
    page.click('[data-page="drums:hats"]')
    n += turn_all(page, "drums page 2", failures)
    page.click('[data-page="drums:beat"]')
    if n != 11:
        failures.append(f"drums tab has {n} dials, expected 11 over two pages (Swing since P2)")

    # Drum level is audible: the kick, clap and hats down to 0 silence the drum solo.
    loud = solo_level(page, "drums")
    saved = page.evaluate(f"{SONG}.patches.drums")
    page.evaluate("()=>{for(const v of ['kick','clap','hat','open'])window.__groovebox.setParam('drums', v+'Level', 0)}")
    quiet = solo_level(page, "drums", settle=4.0)
    page.evaluate("(p)=>{for(const v of ['kick','clap','hat','open'])window.__groovebox.setParam('drums', v+'Level', p[v+'Level'])}", saved)
    print(f"drums solo {loud:.1f} dB, every voice level 0: {quiet:.1f} dB")
    if not quiet < loud - 20:
        failures.append(f"drum voice levels did not silence the drums ({loud:.1f} -> {quiet:.1f} dB)")
    walk_drum_levels(page, saved, failures)

    # Bass and Synth: every rhythm, every wave, every dial.
    for inst, rhythms in [("bass", page.evaluate("window.__data.bass")), ("synth", page.evaluate("window.__data.synth"))]:
        page.click(f'[data-tab="{inst}"]')
        page.click(f'[data-page="{inst}:rhythm"]')
        for r in rhythms:
            pick_chip(page, "rhythm", r)
            time.sleep(0.25)
            if page.evaluate(f"{S}.{inst}.rhythm") != r:
                failures.append(f"{inst} rhythm {r} did not take")
        pick_chip(page, "rhythm", rhythms[0])
        for w in ["square", "triangle", "sine", "sawtooth"]:
            page.click(f'[data-wave="{w}"]')
            time.sleep(0.25)
            if page.evaluate(f"{SONG}.patches.{inst}.wave") != w:
                failures.append(f"{inst} wave {w} did not take")
        page.click(f'[data-page="{inst}:sound"]')
        k = turn_all(page, f"{inst} tab", failures)
        page.click(f'[data-page="{inst}:rhythm"]')
        print(f"{inst}: {len(rhythms)} rhythms, 4 waves, {k} dials")
        lvl = solo_level(page, inst)
        if lvl < -60:
            failures.append(f"{inst} went silent after its controls were moved ({lvl:.1f} dB)")
        if inst == "synth":
            walk_held_synth(page, sec, failures)

    # Mix: the meter reads, both pages of dials, the levels act.
    page.click('[data-tab="mix"]')
    time.sleep(0.3)
    meter = page.inner_text("#meter")
    if "db" not in meter.lower():
        failures.append(f"master meter shows no level: {meter!r}")
    page.click('[data-page="mix:levels"]')
    ids = dials_on_screen(page, "mix levels", failures)
    if sorted(ids) != sorted(f"level:{i}" for i in LAYERS):
        failures.append(f"mix levels page has {ids}")
    for i in LAYERS:
        before = page.evaluate(f"{SONG}.patches.{i}.level")
        turn(page, f'[data-dial="level:{i}"]')
        if abs(page.evaluate(f"{SONG}.patches.{i}.level") - before) < 0.05:
            failures.append(f"mix level {i} did not move")
    check_sizes(page, "mix levels", failures)
    bass = solo_level(page, "bass")
    lvl = page.evaluate(f"{SONG}.patches.bass.level")
    page.evaluate("window.__groovebox.setParam('bass','level',0)")
    muted = solo_level(page, "bass", settle=4.0)
    page.evaluate(f"window.__groovebox.setParam('bass','level',{lvl})")
    print(f"master meter {meter.split()[-2:]}; bass solo {bass:.1f} dB, level 0: {muted:.1f} dB")
    if not muted < bass - 20:
        failures.append(f"bass level 0 did not silence the bass ({bass:.1f} -> {muted:.1f} dB)")
    page.click('[data-page="mix:master"]')
    if len(dials_on_screen(page, "mix master", failures)) != 3:
        failures.append("mix master page lost its dials")

    # Drum and bass tempo: the DnB beat and sub at 174 bpm, then back.
    bpm = page.evaluate(f"{SONG}.bpm")
    page.evaluate(f"()=>{{const e=window.__groovebox;e.bpm=174;e.setDrumPreset({sec},'dnb');e.setBassRhythm({sec},'dnbSub')}}")
    peaks = []
    levels = []
    for _ in range(12):
        time.sleep(0.2)
        levels.append(page.evaluate("window.__groovebox.level()"))
        peaks.append(page.evaluate("window.__groovebox.peak()"))
    print(f"at 174 bpm, dnb + dnbSub: level up to {max(levels):.1f} dB, peak {max(peaks):.1f} dBFS")
    if max(levels) < -40:
        failures.append("drum and bass at 174 bpm is silent")
    if max(peaks) >= 0:
        failures.append(f"drum and bass at 174 bpm clips ({max(peaks):.1f} dBFS)")
    for name in ["drums", "bass"]:
        lv = solo_level(page, name, 1.2)
        if lv < -60:
            failures.append(f"{name} silent at 174 bpm ({lv:.1f} dB)")
    page.evaluate(f"()=>{{const e=window.__groovebox;e.bpm={bpm};e.setDrumPreset({sec},'fourFloor');e.setBassRhythm({sec},'offbeat')}}")


# ---- P1b: the look --------------------------------------------------------------------------

LANE_MATCH = """([sel, id]) => {
  const e = window.__groovebox, p = e.position(), l = e.lanes(p.playing ? p.bar : undefined);
  const el = document.querySelector(sel);
  if (!el) return {missing: true};
  // Each note by where it starts and what it is (pitch or drum voice), in the order the lane draws them.
  const want = l.notes[id].filter(n => n.step + n.shift < 16).map(n => `${n.step + n.shift}:${n.voice ?? n.pitch}`);
  const drawn = [...el.querySelectorAll('.n')].map(n => `${n.dataset.s}:${n.dataset.k}`);
  return {got: Number(el.dataset.notes), drawn, want, on: l.on[id],
          cls: el.classList.contains('on'), bar: p.bar, step: p.step};
}"""


def check_lane(page, sel: str, inst: str, failures: list, where: str) -> None:
    """A lane draws exactly the notes the engine reports for its instrument this bar, each at its step with
    its pitch or voice, greyed when off."""
    for attempt in range(6):
        r = page.evaluate(LANE_MATCH, [sel, inst])
        if r.get("missing"):
            failures.append(f"{where}: no lane for {inst}")
            return
        # A bar line may pass between the render and the read: read again away from the bar's last steps.
        if r["step"] >= 14 or r["step"] <= 1:
            time.sleep(0.15)
            continue
        if r["got"] != len(r["want"]) or r["drawn"] != r["want"]:
            if attempt < 5:
                time.sleep(0.15)
                continue
            failures.append(f"{where}: {inst} lane draws {r['drawn']}, the engine plays {r['want']} (bar {r['bar']})")
        if r["on"] != r["cls"]:
            failures.append(f"{where}: {inst} lane shows {'on' if r['cls'] else 'off'}, the engine has it {'on' if r['on'] else 'off'}")
        return
    failures.append(f"{where}: could not read the {inst} lane away from a bar line")


PLAYHEAD = """(sel) => {
  const ph = document.querySelector(sel);
  if (!ph) return null;
  const w = ph.getBoundingClientRect().width;
  const m = new DOMMatrixReadOnly(getComputedStyle(ph).transform);
  const p = window.__groovebox.position();
  return {at: (m.m41 / w) * 16, step: p.step, playing: p.playing,
          p16: parseFloat(getComputedStyle(ph).getPropertyValue('--p16'))};
}"""


def check_playhead(page, sel: str, failures: list, where: str, still: bool = False) -> None:
    """The playhead keeps time: it sits within about a step of the step heard, and sweeps the whole bar."""
    seen = set()
    bad = []
    for _ in range(30):
        time.sleep(0.05)
        r = page.evaluate(PLAYHEAD, sel)
        if r is None:
            failures.append(f"{where}: no playhead")
            return
        d = (r["at"] - r["step"]) % 16
        d = min(d, 16 - d)
        if d > 1.6:
            bad.append(f"{r['at']:.2f} at step {r['step']}")
        if still and abs(r["at"] - round(r["at"])) > 0.02:
            bad.append(f"moves between steps with motion off ({r['at']:.2f})")
        seen.add(int(r["at"]) // 4)
    if bad:
        failures.append(f"{where}: playhead out of time: {bad[:4]}")
    if len(seen) < 3:
        failures.append(f"{where}: playhead does not sweep the bar (quarters seen {sorted(seen)})")


FONTS = r"""() => {
  const loaded = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, ''));
  const faces = [...document.fonts].map(f => f.family.replace(/"/g, ''));
  const files = performance.getEntriesByType('resource').map(r => r.name).filter(n => /\.(woff2?|ttf|otf)(\?|$)|fonts\./.test(n));
  const other = new Set();
  for (const el of document.querySelectorAll('body *')) {
    const f = getComputedStyle(el).fontFamily.replace(/"/g, '');
    if (!f.startsWith('DM Sans')) other.add(f);
  }
  return {loaded, faces, files, other: [...other]};
}"""


def check_fonts(page, failures: list) -> None:
    """No font but DM Sans is loaded, and it is the app's own file (spec 8.12)."""
    r = page.evaluate(FONTS)
    if set(r["faces"]) != {"DM Sans"} or "DM Sans" not in r["loaded"]:
        failures.append(f"fonts: faces {r['faces']}, loaded {r['loaded']}; only DM Sans may be loaded")
    for f in r["files"]:
        if "localhost" not in f or "dm-sans" not in f:
            failures.append(f"fonts: a font file other than the app's DM Sans was fetched: {f}")
    if not r["files"]:
        failures.append("fonts: the DM Sans file was not fetched")
    if r["other"]:
        failures.append(f"fonts: elements drawn in another face: {r['other']}")
    print(f"fonts: {sorted(set(r['loaded']))} from {[f.rsplit('/', 1)[-1] for f in r['files']]}")


# Spec 8.12's icon table, where each icon goes at this row (Drone, Notes, Feel, FX, Morph, DROP and
# the effects do not exist yet).
ICON_PLACES = [
    ('[data-tab="play"]', "grid_view"), ('[data-tab="chords"]', "piano"), ('[data-tab="drums"]', "adjust"),
    ('[data-tab="bass"]', "graphic_eq"), ('[data-tab="synth"]', "airwave"), ('[data-tab="layer1"]', "layers"),
    ('[data-tab="layer2"]', "stacks"), ('[data-tab="mix"]', "tune"), ("#new-jam", "add"),
    ('[data-now="drums"]', "adjust"), ('[data-now="bass"]', "graphic_eq"), ('[data-now="synth"]', "airwave"),
    ('[data-now="layer1"]', "layers"), ('[data-now="layer2"]', "stacks"),
]
LAYER_ICONS = [
    ('[data-mode="layer1:generative"]', "show_chart"), ('[data-mode="layer1:arp"]', "steps"),
    ('[data-mode="layer1:pad"]', "cloud"), ('[data-seed="layer1"]', "casino"), ('[data-back="layer1"]', "undo"),
    (".headrow .head", "layers"),
]

CAPS = r"""() => {
  const bad = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!n.parentElement || !n.parentElement.getClientRects().length) continue;
    for (const w of n.textContent.split(/[^A-Za-z]+/)) {
      if (w.length > 1 && w === w.toUpperCase() && w !== 'DROP' && !/^[IV]+$/.test(w) && !/^W+$/.test(w)) bad.push(n.textContent.trim());
    }
    const tt = getComputedStyle(n.parentElement).textTransform;
    if (tt === 'uppercase') bad.push(`uppercase: ${n.textContent.trim()}`);
  }
  return bad;
}"""


BARE = """() => [...document.querySelectorAll('.pager button, .glabel, .dials.n5 .dial label')]
  .filter(e => e.getClientRects().length && !e.querySelector('[data-icon]')).map(e => e.textContent.trim())"""


def check_bare(page, failures: list, where: str) -> None:
    """Every page chip, group heading and instrument dial name on screen carries its icon (P1b review M1 to M3)."""
    for t in page.evaluate(BARE):
        failures.append(f"{where}: {t!r} has no icon")


def check_icons(page, places: list, failures: list, where: str) -> None:
    for sel, icon in places:
        got = page.eval_on_selector_all(f"{sel} [data-icon]", "els => els.map(e => e.dataset.icon)")
        if icon not in got:
            failures.append(f"{where}: {sel} has icons {got}, the spec's table says {icon}")
        # An icon always sits beside its word.
        text = page.inner_text(sel).strip() if page.locator(sel).count() else ""
        if not text:
            failures.append(f"{where}: {sel} has an icon but no word")


PROBE = """(sel) => {
  // The colours a tile draws, resolved (--c and --key may be var() chains), and its hatch layer.
  const el = document.querySelector(sel);
  if (!el) return null;
  const probe = (v) => { const i = document.createElement('i'); i.style.color = v; el.appendChild(i);
    const c = getComputedStyle(i).color; i.remove(); return c.match(/[\\d.]+/g).slice(0, 3).map(Number); };
  const b = getComputedStyle(el, '::before');
  return {c: probe('var(--c)'), card: probe('var(--key)'), cls: el.className,
          before: b.display, hatch: b.backgroundImage, march: b.backgroundPosition};
}"""

# Hide words and icons while a tile is photographed, so only its fill and frame are read.
HIDE_TEXT = "[data-probe], [data-probe] * { color: transparent !important; text-shadow: none !important; }"


def read_tile(page, sel: str) -> dict | None:
    """What a tile shows, from its pixels: `fill`, the share of its centre in its colour; `frame`, the share
    of its bottom edge in its colour (the top one carries the playing column's bar); `turns`, how often that edge
    changes between colour and key (hatching); `bar`, whether the pill 6 px from its left edge is in its colour (a
    label block of Play, spec 8.12 States). Plus the hatch layer's computed style."""
    import io
    from PIL import Image

    st = page.evaluate(PROBE, sel)
    if not st:
        return None
    page.evaluate("(sel) => document.querySelector(sel).setAttribute('data-probe', '')", sel)
    try:
        img = Image.open(io.BytesIO(page.locator(sel).first.screenshot(animations="disabled"))).convert("RGB")
    finally:
        page.evaluate("(sel) => document.querySelector(sel).removeAttribute('data-probe')", sel)
    w, h = img.size
    c, card = st["c"], st["card"]

    def mine(x: int, y: int) -> bool:
        p = img.getpixel((x, y))
        dc = sum((a - b) ** 2 for a, b in zip(p, c))
        dk = sum((a - b) ** 2 for a, b in zip(p, card))
        return dc < dk

    inner = [mine(x, y) for x in range(9, w - 9) for y in range(9, h - 9)]
    low = [mine(x, h - 3) for x in range(9, w - 9)]
    turns = sum(1 for a, b in zip(low, low[1:]) if a != b)

    def is_c(x: int, y: int) -> bool:
        return all(abs(a - b) <= 6 for a, b in zip(img.getpixel((x, y)), c))

    st.update(fill=sum(inner) / max(len(inner), 1), frame=sum(low) / max(len(low), 1), turns=turns,
              bar=all(is_c(8, y) for y in range(12, h - 12)))
    return st


def tile_state(t: dict) -> str:
    """on, off or next, as a person reads it (spec 8.12, States): filled, or a label block with the bar in its colour;
    a key with neither; a hatched frame round a key-coloured centre."""
    if t["fill"] > 0.8:
        return "on"
    if t["fill"] < 0.2 and 0.2 < t["frame"] < 0.8 and t["turns"] >= 4:
        return "next"
    if t["fill"] < 0.2 and t["frame"] < 0.2:
        return "on" if t["bar"] else "off"
    return f"unreadable (fill {t['fill']:.2f}, frame {t['frame']:.2f}, {t['turns']} turns, bar {t['bar']})"


def check_tile(page, sel: str, want: str, failures: list, where: str) -> dict | None:
    t = read_tile(page, sel)
    if not t:
        failures.append(f"{where}: no {sel}")
        return None
    got = tile_state(t)
    if got != want:
        failures.append(f"{where}: {sel} reads as {got}, it is {want} ({t['cls']})")
    if want == "next":
        if t["before"] == "none" or "repeating-linear-gradient" not in (t["hatch"] or ""):
            failures.append(f"{where}: {sel} is queued but its hatched frame is hidden ({t['before']}, {t['hatch']})")
    return t


def queued_tile(page, sel: str, want_now: str, undo, failures: list, where: str) -> None:
    """Read a tile before and after a tap queues it, then tap again to cancel. Reads early in a bar so the
    queue cannot land between tap and read; if it lands anyway, `undo` puts the song back."""
    page.evaluate(f"document.head.insertAdjacentHTML('beforeend', '<style id=probe-style>{HIDE_TEXT}</style>')")
    try:
        for attempt in range(3):
            wait_for(page, "window.__groovebox.position().step === 1", 3.0)
            before = page.evaluate("JSON.stringify([window.__groovebox.getSong().sections.map(s => s.on), window.__groovebox.position().section])")
            check_tile(page, sel, want_now, failures, where)
            page.click(sel)
            time.sleep(0.05)
            check_tile(page, sel, "next", failures, where)
            m1 = (read_tile(page, sel) or {}).get("march")
            time.sleep(0.25)
            m2 = (read_tile(page, sel) or {}).get("march")
            if m1 != m2:
                failures.append(f"{where}: {sel} hatching still marches ({m1} -> {m2})")
            page.click(sel)
            time.sleep(0.05)
            after = page.evaluate("JSON.stringify([window.__groovebox.getSong().sections.map(s => s.on), window.__groovebox.position().section])")
            p = page.evaluate("window.__groovebox.pending()")
            if after == before and not p["toggles"] and p["section"] is None:
                return
            wait_for(page, "window.__groovebox.pending().toggles.length === 0 && window.__groovebox.pending().section === null", 4.0)
            undo()
            wait_for(page, "window.__groovebox.pending().toggles.length === 0 && window.__groovebox.pending().section === null", 4.0)
        failures.append(f"{where}: {sel}: a bar line kept passing between tap and read")
    finally:
        page.evaluate("document.getElementById('probe-style')?.remove()")


def walk_look(page, failures: list) -> None:
    """P1b, Simple, while playing: DM Sans only; the icons of the spec's table where it says; the five lanes
    match the engine's notes, one playhead keeps time; sentence case; the motion switch on the Mix tab, and
    with motion off every state still told apart by fill and hatching."""
    check_fonts(page, failures)
    page.click('[data-tab="play"]')
    time.sleep(0.2)
    check_icons(page, ICON_PLACES, failures, "Play tab")
    for inst in LAYERS:
        check_lane(page, f'[data-lane="{inst}"]', inst, failures, "Now view")
    check_playhead(page, ".nowlist .lane .ph", failures, "Now view")
    for b in page.evaluate(CAPS):
        failures.append(f"all-capital text on the Play tab: {b!r}")
    for tab in ["drums", "bass", "synth"]:
        page.click(f'[data-tab="{tab}"]')
        time.sleep(0.15)
        check_lane(page, f'[data-lane="{tab}"]', tab, failures, f"{tab} tab")
        check_icons(page, [(".headrow .head", {"drums": "adjust", "bass": "graphic_eq", "synth": "airwave"}[tab])], failures, f"{tab} tab")
        for b in page.evaluate(CAPS):
            failures.append(f"all-capital text on the {tab} tab: {b!r}")
        check_bare(page, failures, f"{tab} tab")
    page.click('[data-tab="layer1"]')
    sec = page.evaluate("window.__groovebox.position().section")
    mode = page.evaluate(f"{SONG}.sections[{sec}].layer1.mode")
    page.click('[data-mode="layer1:generative"]')
    time.sleep(0.15)
    check_icons(page, LAYER_ICONS, failures, "Layer 1 tab")
    check_bare(page, failures, "Layer 1 tab")
    check_lane(page, '[data-lane="layer1"]', "layer1", failures, "layer1 tab")
    page.click(f'[data-mode="layer1:{mode}"]')

    # The motion switch: off, nothing moves; the states still read by fill and hatching.
    page.click('[data-tab="mix"]')
    page.click('[data-page="mix:levels"]')
    check_bare(page, failures, "Mix tab, Levels")
    page.click('[data-page="mix:audio"]')
    check_bare(page, failures, "Mix tab, Audio")
    page.click('[data-motion="off"]')
    page.click('[data-tab="play"]')
    time.sleep(0.2)
    if not page.evaluate("document.documentElement.classList.contains('still')"):
        failures.append("motion off: the root is not still")
    sec = page.evaluate("window.__groovebox.schedulerSection()")
    on = page.evaluate(f"{SONG}.sections[{sec}].on")
    going_off = next(i for i in LAYERS if on[i])
    going_on = next((i for i in LAYERS if not on[i]), None)
    if going_on is None:
        page.evaluate(f"()=>{{window.__groovebox.toggleInstrumentInPlaying('layer2')}}")
        wait_for(page, "window.__groovebox.pending().toggles.length === 0", 4.0)
        going_on = "layer2"
        on = page.evaluate(f"{SONG}.sections[{sec}].on")

    def toggle_back(inst):
        return lambda: page.evaluate(f"()=>window.__groovebox.toggleInstrumentInPlaying('{inst}')")

    # Simple: a Now tile going off, one going on, a section tile.
    queued_tile(page, f'[data-now="{going_off}"]', "on", toggle_back(going_off), failures, "motion off, Now tile")
    queued_tile(page, f'[data-now="{going_on}"]', "off", toggle_back(going_on), failures, "motion off, Now tile")
    other = (sec + 1) % page.evaluate(f"{SONG}.sections.length")
    queued_tile(page, f'[data-strip="{other}"]', "off", lambda: page.evaluate(f"()=>window.__groovebox.switchSection({sec})"),
                failures, "motion off, section tile")
    check_playhead(page, ".nowlist .lane .ph", failures, "Now view, motion off", still=True)
    # Advanced: a cell of the playing section going off and one going on.
    page.click('[data-appmode="advanced"]')
    time.sleep(0.15)
    queued_tile(page, f'[data-cell="{sec}:{going_off}"]', "on", toggle_back(going_off), failures, "motion off, Song cell")
    queued_tile(page, f'[data-cell="{sec}:{going_on}"]', "off", toggle_back(going_on), failures, "motion off, Song cell")
    page.click('[data-appmode="simple"]')
    # The instrument tab's switch, on and off.
    tab = going_off if going_off in ("drums", "bass", "synth") else "drums"
    if on[tab]:
        page.click(f'[data-tab="{tab}"]')
        time.sleep(0.15)
        queued_tile(page, f'[data-toggle="{tab}"]', "on", toggle_back(tab), failures, f"motion off, {tab} switch")
    if going_on in ("drums", "bass", "synth"):
        page.click(f'[data-tab="{going_on}"]')
        time.sleep(0.15)
        queued_tile(page, f'[data-toggle="{going_on}"]', "off", toggle_back(going_on), failures, f"motion off, {going_on} switch")
    if page.evaluate(f"{SONG}.sections[{sec}].on") != on:
        failures.append("motion off: the walk left the playing section's instruments changed")
    page.click('[data-tab="play"]')
    page.click('[data-tab="mix"]')
    page.click('[data-page="mix:audio"]')
    page.click('[data-motion="on"]')
    page.click('[data-page="mix:master"]')
    page.click('[data-tab="play"]')
    time.sleep(0.2)
    if page.evaluate("document.documentElement.classList.contains('still')"):
        failures.append("motion on again: the root stays still")
    print(f"look: DM Sans only, {len(ICON_PLACES) + len(LAYER_ICONS)} icons placed, 5 lanes match the engine, playhead in time, motion switch")


def walk_c4(page, failures: list) -> None:
    """C4 (P2), on the default song's Groove section with its default patches: each layer soloed in Lead, Arp
    and Pad (the lead at the G4 walk's settings). A mode switch keeps the layer's level, and Layer 2 sits with
    Layer 1: each of the six within 6 dB of their median (before P2 the pad sat about 13 dB over the lead and
    Layer 2 10 to 16 dB under Layer 1). Reported, so the balance can be read against Pedro's ear."""
    page.evaluate("window.__groovebox.switchSection(1)")
    wait_for(page, "window.__groovebox.position().section === 1", 4.0)
    S = f"{SONG}.sections[1]"
    saved = {lid: page.evaluate(f"{S}.{lid}") for lid in ["layer1", "layer2"]}
    levels = {}
    for lid in ["layer1", "layer2"]:
        page.evaluate(f"()=>window.__groovebox.setGen(1, '{lid}', {{hits: 9, density: 1, lock: 0.5}})")
        for mode in ["generative", "arp", "pad"]:
            page.evaluate(f"()=>window.__groovebox.setLayerMode(1, '{lid}', '{mode}')")
            # Item 002: one window of 3 s jumps by some dB with the same music, and Layer 2's lead stands 5 dB over the
            # median (docs/reviews/002-c4-levels.md)
            levels[(lid, mode)] = solo_level(page, lid, seconds=3.0, settle=1.0, windows=9)
    mid = sorted(levels.values())[len(levels) // 2]
    print("C4, solo levels (dB): " + ", ".join(f"{l} {m} {v:.1f}" for (l, m), v in levels.items()) + f"; median {mid:.1f}")
    for (lid, mode), v in levels.items():
        if abs(v - mid) > 6:
            failures.append(f"C4: {lid} {mode} at {v:.1f} dB, {v - mid:+.1f} dB from the median of the layer modes")
    for lid, layer in saved.items():
        page.evaluate(f"()=>window.__groovebox.setLayerMode(1, '{lid}', '{layer['mode']}')")
        gen = {k: layer["gen"][k] for k in ["hits", "density", "lock"]}
        page.evaluate(f"(g)=>window.__groovebox.setGen(1, '{lid}', g)", gen)
    page.evaluate("window.__groovebox.switchSection(0)")
    wait_for(page, "window.__groovebox.position().section === 0", 4.0)


LEAD_STYLES = ["hook", "phrase", "roll", "drift", "pulse"]  # src/music/lead.ts


def walk_p5(page, failures: list) -> None:
    """P5, on the default song's Groove section: Layer 1's lead in each of the five styles, soloed, makes sound;
    with Slide and Accent at 1 the layer voice glides notes and opens its filter (per note). Reported, so the
    levels can be read against Pedro's ear. The layer goes back to what it was."""
    page.evaluate("window.__groovebox.switchSection(1)")
    wait_for(page, "window.__groovebox.position().section === 1", 4.0)
    S = f"{SONG}.sections[1]"
    saved = page.evaluate(f"{S}.layer1")
    page.evaluate("()=>window.__groovebox.setLayerMode(1, 'layer1', 'generative')")
    levels = {}
    for style in LEAD_STYLES:
        page.evaluate(f"()=>window.__groovebox.setGen(1, 'layer1', {{style: '{style}', density: 1, slide: 1, accent: 1}})")
        before = page.evaluate("window.__groovebox.leadMarks('layer1')")
        # Drift rests up to a bar and a quarter at Busy 1 (P5 review E1): read it over three bars or so.
        levels[style] = solo_level(page, "layer1", seconds=6.0 if style == "drift" else 2.5, settle=0.5)
        after = page.evaluate("window.__groovebox.leadMarks('layer1')")
        if levels[style] < -50:
            failures.append(f"P5: Layer 1's {style} lead is silent ({levels[style]:.1f} dB)")
        if after["glides"] <= before["glides"]:
            failures.append(f"P5: {style} with Slide at 1 started no glide")
        if after["accentAt"] <= before["accentAt"]:
            failures.append(f"P5: {style} with Accent at 1 opened no accent")
    print("P5, Layer 1 lead solo levels (dB): " + ", ".join(f"{k} {v:.1f}" for k, v in levels.items()))
    marks = page.evaluate("window.__groovebox.leadMarks('layer1')")
    print(f"P5, Layer 1 glides: {marks['glides']} started, {marks['glideDrops']} not started (no voice free)")
    gen = dict(saved["gen"])
    gen.pop("seed", None)
    # A knob the song did not set goes back to unset (null clears it, P5 review M4).
    for k in ["style", "slide", "accent"]:
        gen.setdefault(k, None)
    page.evaluate("(g)=>window.__groovebox.setGen(1, 'layer1', g)", gen)
    restored = page.evaluate(f"{S}.layer1.gen")
    if restored != saved["gen"]:
        failures.append(f"P5: Layer 1's lead did not go back to what it was: {restored} != {saved['gen']}")
    page.evaluate(f"()=>window.__groovebox.setLayerMode(1, 'layer1', '{saved['mode']}')")
    page.evaluate("window.__groovebox.switchSection(0)")
    wait_for(page, "window.__groovebox.position().section === 0", 4.0)


# Pages of lead dials in Advanced (P6): Notes and Feel for every style, Pulse's own page for Pulse.
LEAD_DIAL_PAGES = {"notes": 6, "feel": 6, "pulse": 3}
OPTIONAL_GEN = ["style", "shape", "phrase", "range", "register", "noteLength", "variation", "repeats", "slide", "accent"]


# A click: a window whose largest sample-to-sample jump, over its largest sample, is this many times the steady
# sound's. Measured on a sine (a saw's own edge is as large as a click): there the wave's own jump is 2 pi f / rate
# of its peak, under a tenth for a lead's notes, and a step in level is up to the whole peak. CLICK_FACTOR (2.5) is
# defined in tools/dropcheck.py, imported above, so the Drop's wind-down is judged by the same threshold.


def read_jumps(page, inst: str) -> tuple:
    """Largest sample-to-sample jump and largest sample of one instrument's own output since the last read, and
    the jump over the peak (0 when silent). The first read starts the watch."""
    r = page.evaluate(f"window.__groovebox.jumps({inst!r})") or {"jump": 0.0, "peak": 0.0}
    return r["jump"], r["peak"], (r["jump"] / r["peak"] if r["peak"] > 1e-3 else 0.0)


def steady_jumps(page, inst: str, seconds: float, stat: str = "median") -> float:
    """The steady sound's own jump over peak: the median of its quarter-second reads over `seconds` (P9 review E3:
    the median, so one stray read cannot raise the reference and blind the check). `stat="max"` takes the largest
    instead, for a sound that is not steady but moves by itself (a lead's notes, Ring following an arp): there every
    read is its own sound."""
    return steady_many(page, [inst], seconds, stat)[inst]


def read_many(page, insts: list) -> dict:
    """read_jumps for several watches at once (one read each, at the same moment)."""
    rs = page.evaluate("(ids) => Promise.all(ids.map((i) => window.__groovebox.jumps(i)))", insts)
    out = {}
    for i, r in zip(insts, rs):
        r = r or {"jump": 0.0, "peak": 0.0}
        out[i] = (r["jump"], r["peak"], (r["jump"] / r["peak"] if r["peak"] > 1e-3 else 0.0))
    return out


def steady_many(page, insts: list, seconds: float, stat: str = "median") -> dict:
    """steady_jumps for several watches over the same stretch: the median (or largest) of each one's quarter-second reads."""
    read_many(page, insts)
    reads: dict = {i: [] for i in insts}
    for _ in range(max(1, int(seconds / 0.25))):
        time.sleep(0.25)
        for i, r in read_many(page, insts).items():
            reads[i].append(r[2])
    if stat == "max":
        return {i: max(v) for i, v in reads.items()}
    return {i: sorted(v)[len(v) // 2] for i, v in reads.items()}


def check_continuity(page, inst: str, steady: float, where: str, failures: list, read: tuple | None = None) -> float:
    """Level continuity (P6 review S2; P9 reuses it): since the last read (or in `read`), no jump well above the
    steady sound's own. Returns the jump over peak as a multiple of `steady`, the reference it was judged against
    (P9 review E3: every printed figure is against its own check's reference)."""
    jump, pk, ratio = read or read_jumps(page, inst)
    if steady > 0 and ratio > CLICK_FACTOR * steady:
        failures.append(f"{where}: a click on {inst} (jump {jump:.4f} at peak {pk:.3f}: {ratio / steady:.1f} times the steady sound's)")
    return ratio / steady if steady > 0 else 0.0


def walk_p6(page, failures: list) -> None:
    """P6, Advanced Layer 1 in Lead while the transport runs: for each of the five styles, picked from the style row,
    every dial of every lead page is turned and must reach the section; the output never clips; the lane's phrase bar
    counts the phrase's bars. From Drift with long notes and Busy high, the layer's output must stay continuous
    (no click) while each dial turns and each style is picked. Then Busy goes to 0 in Pulse (no new note): every
    voice must end on its own within the longest note and the release (no stuck note); then the layer is switched
    off on the bar line and must fall silent. Simple: the style picker sets the style. The layer goes back to what
    it was."""
    lists = page.evaluate("window.__groovebox.leadLists()")
    if lists["styles"] != LEAD_STYLES:
        failures.append(f"P6: smoke's LEAD_STYLES {LEAD_STYLES} differ from the app's {lists['styles']}")
    sec = page.evaluate("window.__groovebox.position().section")
    L = f"{SONG}.sections[{sec}].layer1"
    saved = page.evaluate(L)
    page.click('[data-appmode="advanced"]')
    page.click('[data-tab="layer1"]')
    page.click('[data-mode="layer1:generative"]')
    peak = -999.0
    turned = 0
    # Long notes sounding, so a step in level would land inside a note; a sine, so a step stands out from the wave.
    wave = page.evaluate(f"{SONG}.patches.layer1.wave")
    page.evaluate("window.__groovebox.setParam('layer1', 'wave', 'sine')")
    page.evaluate(f"()=>window.__groovebox.setGen({sec}, 'layer1', {{style: 'drift', noteLength: 1, density: 0.9}})")
    # A lead's notes start all the time: every read is its own sound, so the reference is the largest (not the median).
    steady = steady_jumps(page, "layer1", 3.0, "max")
    worst = 0.0
    for style in LEAD_STYLES:
        read_jumps(page, "layer1")
        page.click(f'[data-leadstyle="{style}"]')
        if page.evaluate(f"{L}.gen.style") != style:
            failures.append(f"P6: the style row did not pick {style}")
        time.sleep(0.3)
        switched = read_jumps(page, "layer1")
        # The steady sound grows by this style's own (a style can sit higher than the one before).
        steady = max(steady, steady_jumps(page, "layer1", 1.5, "max"))
        worst = max(worst, check_continuity(page, "layer1", steady, f"P6: picking {style}", failures, switched))
        pages = page.eval_on_selector_all(".body [data-page]", "els => els.map(e => e.dataset.page.split(':')[1])")
        want = ["notes", "feel"] + (["pulse"] if style == "pulse" else [])
        if [k for k in pages if k in LEAD_DIAL_PAGES] != want:
            failures.append(f"P6: {style} shows the lead pages {pages}, wanted {want}")
        for k in want:
            page.click(f'[data-page="layer1:{k}"]')
            ids = dials_on_screen(page, f"layer1 {style} {k}", failures)
            if len(ids) != LEAD_DIAL_PAGES[k]:
                failures.append(f"P6: {style}'s {k} page has {len(ids)} dials, not {LEAD_DIAL_PAGES[k]}")
            for d in ids:
                before = page.evaluate(f"{L}.gen")
                read_jumps(page, "layer1")
                turn(page, f'[data-dial="{d}"]')
                turned += 1
                time.sleep(0.1)
                worst = max(worst, check_continuity(page, "layer1", steady, f"P6: turning {d} ({style})", failures))
                if page.evaluate(f"{L}.gen") == before:
                    failures.append(f"P6: dial {d} ({style}) changed nothing in the section")
                pk = page.evaluate("window.__groovebox.peak()")
                if pk is not None:
                    peak = max(peak, pk)
            check_sizes(page, f"layer1 {style} {k}", failures)
        # The step row: the lane shows which bar of the phrase plays, one segment per bar.
        g = page.evaluate(f"{L}.gen")
        bars = max(2, g.get("phrase", 4)) if style == "phrase" else g.get("phrase")
        time.sleep(0.6)
        shown = page.get_attribute('[data-lane="layer1"] .phr', "data-phrase") if page.locator('[data-lane="layer1"] .phr').count() else None
        if not shown:
            failures.append(f"P6: {style}: the lane shows no phrase bar")
        elif bars is not None and shown.split("/")[1] != str(bars):
            failures.append(f"P6: {style}: the lane shows phrase bar {shown}, the phrase has {bars} bars")
        elif page.locator('[data-lane="layer1"] .phr i').count() != int(shown.split("/")[1]):
            failures.append(f"P6: {style}: the phrase bar draws {page.locator('[data-lane=layer1] .phr i').count()} segments for {shown}")
    print(f"P6: {turned} lead dials turned over five styles while playing; output peak {peak:.1f} dBFS; "
          f"largest jump {worst:.2f} times the steady sound's (a click above {CLICK_FACTOR:.1f})")
    if peak >= 0:
        failures.append(f"P6: the output clipped while lead dials were turned ({peak:.1f} dBFS)")
    # No stuck note: with the layer still on and no new note (Pulse at Busy 0), every voice ends on its own
    # within the longest note (8 bars) and the release.
    page.evaluate(f"()=>window.__groovebox.setGen({sec}, 'layer1', {{style: 'pulse', density: 0}})")
    bpm = page.evaluate(f"{SONG}.bpm")
    release = page.evaluate(f"{SONG}.patches.layer1.release")
    voices = "window.__groovebox.activeVoices('layer1')"
    if not wait_for(page, f"{voices} === 0", 8 * 4 * 60 / bpm + release + 1.0):
        left = page.evaluate(voices)
        failures.append(f"P6: {left} Layer 1 voices still sound with no new note past the longest note and release (stuck notes)")
    # Switched off on the bar line, the layer falls silent.
    page.evaluate(f"window.__groovebox.toggleInstrument({sec}, 'layer1')")
    if not wait_for(page, f"!{L}.on && window.__groovebox.pending().toggles.length === 0", 4.0):
        failures.append("P6: Layer 1 did not switch off on the bar line")
    if not wait_for(page, f"{voices} === 0", 6.0):
        left = page.evaluate(voices)
        failures.append(f"P6: {left} Layer 1 voices still sound after it went off (stuck notes)")
    page.evaluate(f"window.__groovebox.toggleInstrument({sec}, 'layer1')")
    wait_for(page, "window.__groovebox.pending().toggles.length === 0", 4.0)
    # Simple: the style picker beside Busy, Evolve, Bright and Space.
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="layer1"]')
    page.click('[data-mode="layer1:generative"]')
    for style in ["drift", "hook"]:
        page.click(f'[data-leadstyle="{style}"]')
        if page.evaluate(f"{L}.gen.style") != style:
            failures.append(f"P6: Simple's style picker did not pick {style}")
    for w in simple_words(page):
        failures.append(f"P6: Simple Layer 1 in Lead: {w}")
    page.click('[data-appmode="advanced"]')
    gen = dict(saved["gen"])
    gen.pop("seed", None)
    for k in OPTIONAL_GEN:
        gen.setdefault(k, None)
    page.evaluate(f"(g)=>window.__groovebox.setGen({sec}, 'layer1', g)", gen)
    page.evaluate(f"()=>window.__groovebox.setLayerMode({sec}, 'layer1', '{saved['mode']}')")
    page.evaluate(f"window.__groovebox.setParam('layer1', 'wave', {wave!r})")
    if page.evaluate(f"{L}.gen") != saved["gen"]:
        failures.append(f"P6: Layer 1's lead did not go back to what it was")


def jsround(x: float) -> int:
    """Math.round: halves go up (Python's round goes to even)."""
    return math.floor(x + 0.5)


def env_seconds_text(v: float) -> str:
    """src/ui/logic.ts envSecondsText: ".075" under 0.1 s, two decimals under 1 s, one under 10 s, then whole seconds."""
    if v < 0.1:
        return f"{v:.3f}"[1:]
    if v < 1:
        return f"{v:.2f}"
    return f"{v:.1f}" if v < 10 else str(jsround(v))


def advanced_read(page, sec: int, inst: str, t: dict) -> tuple:
    """In Advanced, on the tab already shown: what the control of a macro target shows, and what it should show
    for the song's value. Goes to the page (and for a layer, the mode) that holds the control."""
    S = f"{SONG}.sections[{sec}]"
    layer = inst in ("layer1", "layer2")

    def go(page_key: str) -> None:
        sel = f'[data-page="{inst}:{page_key}"]'
        if page.locator(sel).count():
            page.click(sel)

    def dial(dial_id: str) -> str:
        return page.get_attribute(f'[data-dial="{dial_id}"] input', "aria-valuetext")

    kind, key = t["kind"], t.get("key")
    if kind == "swing":
        go("kit")  # F2: Swing moved from Hats to Kit to make room for the clap on Hats
        return dial("drums:swing"), str(page.evaluate(f"Math.round(window.__groovebox.getSong().sections[{sec}].drums.swing * 100)"))
    if kind in ("gen", "arp", "pad"):
        page.click(f'[data-mode="{inst}:{ {"gen": "generative", "arp": "arp", "pad": "pad"}[kind] }"]')
        if kind == "gen" and key in ("hits", "rotate", "length"):
            # P6: Pulse's own knobs sit on its own page, shown while the style is Pulse; the style goes back after.
            style = page.evaluate(f"{S}.{inst}.gen.style ?? null")
            page.click(f'[data-leadstyle="pulse"]')
            go("pulse")
            v = page.evaluate(f"{S}.{inst}.gen.{key}")
            got = dial(f"{inst}:gen:{key}")
            page.evaluate(f"(s) => window.__groovebox.setGen({sec}, '{inst}', {{style: s}})", style)
            return got, str(jsround(v))
        go("notes" if kind == "gen" else "pattern")
        v = page.evaluate(f"{S}.{inst}.{kind}.{key}")
        if kind == "arp":
            name = {"rate": "arprate", "octaves": "arpoct"}[key]
            on = page.eval_on_selector_all(f'.body [data-{name}][aria-pressed="true"]', f"els => els.map(e => e.dataset.{name})")
            return ",".join(on), str(v)
        want = str(jsround(v)) if key == "hits" else str(jsround(v * 100))
        return dial(f"{inst}:{kind}:{key}"), want
    v = page.evaluate(f"{SONG}.patches.{inst}.{key}")
    if key in ("kickPunch", "kickDecay"):
        # F2 review S2: the drums' Punch dial moves the kick quadrant's Punch; the quadrant reads Length · Punch on the
        # Kick page (a song that never set Punch reads its default, 0.5).
        go("kick")
        x, y = page.get_attribute('.body [data-xy="kick"]', "data-value").split()
        v = 0.5 if v is None else v
        return (y if key == "kickPunch" else x), str(jsround(v * 100))
    if key in ("cutoff", "resonance"):
        go("filter")
        x, y = page.get_attribute(f'.body [data-xy="{inst}"]', "data-value").split()
        return (x if key == "cutoff" else y), str(jsround(v * 100))
    if key in ("delay", "reverb"):
        go("filter")
        return page.get_attribute(f'.body [data-send="{key}"]', "aria-valuenow"), str(jsround(v * 100))
    if key == "level":
        page.click('[data-tab="mix"]')
        page.click('[data-page="mix:levels"]')
        got = dial(f"level:{inst}")
        page.click(f'[data-tab="{inst}"]')
        return got, str(jsround(v * 100))
    # A patch dial: the drums' Kick or Hats page, the Bass and Synth Sound page.
    for p in ["kick", "hats", "sound"]:
        go(p)
        if page.locator(f'.body [data-dial="{inst}:{key}"]').count():
            label = page.evaluate(f"document.querySelector('[data-dial=\"{inst}:{key}\"] label').textContent")
            if label.endswith(" s"):  # P7 review S3: envelope times to 20 s, in seconds (envSecondsText)
                return dial(f"{inst}:{key}"), env_seconds_text(v)
            return dial(f"{inst}:{key}"), str(jsround(v * 1000)) if label.endswith(" ms") else str(jsround(v * 100))
    return None, f"{key} (no dial in Advanced)"


def walk_p2(page, failures: list) -> None:
    """P2, while playing, starting in Simple: switching mode changes nothing in the song document; each Simple
    tab shows one picker, four macro dials and the XY pad; each macro dial moves its values, and Advanced
    shows them; New idea and Back on both layers, in both modes; Simple shows no Advanced words."""
    doc = "JSON.stringify(window.__groovebox.getDocument())"
    sec = page.evaluate("window.__groovebox.position().section")
    for tab in TABS:
        page.click(f'[data-tab="{tab}"]')
        before = page.evaluate(doc)
        page.click('[data-appmode="advanced"]')
        time.sleep(0.1)
        mid = page.evaluate(doc)
        page.click('[data-appmode="simple"]')
        time.sleep(0.1)
        if not (before == mid == page.evaluate(doc)):
            failures.append(f"switching mode on the {tab} tab changed the song document")
    print(f"mode switched on all {len(TABS)} tabs: the song document identical before and after")

    # Simple instrument tabs: one picker (drums, bass, synth), four dials, the XY pad, plain words.
    for inst in LAYERS:
        page.click(f'[data-tab="{inst}"]')
        time.sleep(0.1)
        ids = page.eval_on_selector_all(".body [data-dial]", "els => els.map(e => e.dataset.dial)")
        want = [f"{inst}:macro:{m}" for m in {"drums": ["punch", "hats", "swing", "level"], "bass": ["bright", "weight", "punch", "level"],
                "synth": ["bright", "punch", "space", "level"]}.get(inst, ["busy", "evolve", "bright", "space"])]
        if ids != want:
            failures.append(f"Simple {inst}: dials {ids}, the spec's table says {want}")
        # F2 (spec 10.5): the Simple Drums pad is the kick quadrant.
        pad = "kick" if inst == "drums" else inst
        if not page.locator(f'[data-xy="{pad}"]').count():
            failures.append(f"Simple {inst}: no XY pad")
        if inst in ("drums", "bass", "synth"):
            n = page.locator(".body .chips").count()
            if n != 1:
                failures.append(f"Simple {inst}: {n} pickers, not one")
        for b in simple_words(page):
            failures.append(f"Simple {inst}: {b}")
        check_sizes(page, f"Simple {inst}", failures)
        for d in ids:
            song = page.evaluate(SONG)
            if turn(page, f'[data-dial="{d}"]') < 0.05:
                failures.append(f"macro dial {d} did not move")
            if page.evaluate(SONG) == song:
                failures.append(f"macro dial {d} changed nothing in the song")
    print("Simple tabs: one picker, four macro dials and the XY pad each; every macro dial moves the song")

    # Every Simple move is visible in Advanced (spec 8.1; P2 review E1): after each macro turn, every value the
    # macro maps reads on its Advanced control as the song holds it.
    n = 0
    modes = {lid: page.evaluate(f"{SONG}.sections[{sec}].{lid}.mode") for lid in ["layer1", "layer2"]}
    for inst in LAYERS:
        for m in page.evaluate(f"window.__macros['{inst}']"):
            page.click(f'[data-tab="{inst}"]')
            turn(page, f'[data-dial="{inst}:macro:{m["id"]}"]')
            page.click('[data-appmode="advanced"]')
            for t in m["targets"]:
                got, want = advanced_read(page, sec, inst, t)
                n += 1
                if got != want:
                    failures.append(f"Simple {inst} {m['id']}: Advanced shows {t.get('key', t['kind'])} as {got}, the song holds {want}")
            page.click('[data-appmode="simple"]')
        if inst in modes:
            page.click(f'[data-mode="{inst}:{modes[inst]}"]')
    print(f"every Simple macro move read back on its Advanced control ({n} values)")

    # New idea and Back on both layers, in both modes.
    S = f"{SONG}.sections[{sec}]"
    for mode in ["simple", "advanced"]:
        page.click(f'[data-appmode="{mode}"]')
        for lid in ["layer1", "layer2"]:
            L = f"{S}.{lid}"
            page.click(f'[data-tab="{lid}"]')
            was = page.evaluate(f"{L}.mode")
            page.click(f'[data-mode="{lid}:generative"]')
            seed = page.evaluate(f"{L}.gen.seed")
            page.click(f'[data-seed="{lid}"]')
            page.click(f'[data-seed="{lid}"]')
            if page.evaluate(f"{L}.gen.seed") == seed:
                failures.append(f"{mode} {lid}: New idea did not change the seed")
            page.click(f'[data-back="{lid}"]')
            page.click(f'[data-back="{lid}"]')
            if page.evaluate(f"{L}.gen.seed") != seed:
                failures.append(f"{mode} {lid}: Back twice did not return to the seed before two new ideas")
            if not page.locator(f'[data-back="{lid}"]').is_disabled():
                failures.append(f"{mode} {lid}: Back is offered with no earlier seed")
            page.click(f'[data-mode="{lid}:{was}"]')
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    print("New idea and Back on both layers, in both modes")


def walk_g4(page, failures: list) -> None:
    """G4: Layer 1 and Layer 2 while the transport runs: every mode makes sound, every pattern dial and
    chip reaches the section, the lead row follows the playing step, new seed, the Sound page's patch dials."""
    sec = page.evaluate("window.__groovebox.position().section")
    for lid in ["layer1", "layer2"]:
        L = f"{SONG}.sections[{sec}].{lid}"
        page.click(f'[data-tab="{lid}"]')
        saved_mode = page.evaluate(f"{L}.mode")

        # Generative: the 16-step row, the six dials, new seed.
        page.click(f'[data-mode="{lid}:generative"]')
        time.sleep(0.1)
        if page.evaluate(f"{L}.mode") != "generative":
            failures.append(f"{lid}: generative mode did not take")
        # The layer's own lane above its controls, matching the engine's notes, with its playhead in time (P1b).
        check_lane(page, f'[data-lane="{lid}"]', lid, failures, f"{lid} tab")
        check_playhead(page, f'[data-lane="{lid}"] .ph', failures, f"{lid} tab")
        ids = dials_on_screen(page, f"{lid} generative", failures)
        if len(ids) != 6:
            failures.append(f"{lid}: generative page has {len(ids)} dials, not 6")
        for d in ids:
            before = page.evaluate(f"{L}.gen")
            turn(page, f'[data-dial="{d}"]')
            if page.evaluate(f"{L}.gen") == before:
                failures.append(f"dial {d} changed nothing in the section")
        seed = page.evaluate(f"{L}.gen.seed")
        page.click(f'[data-seed="{lid}"]')
        if page.evaluate(f"{L}.gen.seed") == seed:
            failures.append(f"{lid}: new seed did not change the seed")
        check_sizes(page, f"{lid} generative", failures)
        page.evaluate(f"()=>window.__groovebox.setGen({sec}, '{lid}', {{hits: 9, density: 1, lock: 0.5}})")
        lvl = solo_level(page, lid)
        print(f"{lid} generative: {lvl:.1f} dB")
        if lvl < -60:
            failures.append(f"{lid} generative is silent ({lvl:.1f} dB)")

        # Arp: direction, rate, octaves chips and the gate dial.
        page.click(f'[data-mode="{lid}:arp"]')
        for d in ["down", "updown", "random", "up"]:
            page.click(f'[data-arpdir="{d}"]')
        for r in ["1", "4", "2"]:
            page.click(f'[data-arprate="{r}"]')
        for o in ["3", "1", "2"]:
            page.click(f'[data-arpoct="{o}"]')
        arp = page.evaluate(f"{L}.arp")
        if (arp["direction"], arp["rate"], arp["octaves"]) != ("up", 2, 2):
            failures.append(f"{lid}: arp chips did not take: {arp}")
        for d in dials_on_screen(page, f"{lid} arp", failures):
            if turn(page, f'[data-dial="{d}"]') < 0.05:
                failures.append(f"dial {d} did not move")
        if page.evaluate(f"{L}.arp.gate") == arp["gate"]:
            failures.append(f"{lid}: arp gate did not change")
        check_sizes(page, f"{lid} arp", failures)
        lvl = solo_level(page, lid)
        print(f"{lid} arp: {lvl:.1f} dB")
        if lvl < -60:
            failures.append(f"{lid} arp is silent ({lvl:.1f} dB)")

        # Pad: six dials (P7 adds Swoop, P11 Voicing); brightness moves the pad filter at once; it opens again outside Pad mode.
        page.click(f'[data-mode="{lid}:pad"]')
        ids = dials_on_screen(page, f"{lid} pad", failures)
        if len(ids) != 6:
            failures.append(f"{lid}: pad page has {len(ids)} dials, not 6")
        for d in ids:
            before = page.evaluate(f"{L}.pad")
            turn(page, f'[data-dial="{d}"]')
            if page.evaluate(f"{L}.pad") == before:
                failures.append(f"dial {d} changed nothing in the section")
        page.evaluate(f"()=>window.__groovebox.setPad({sec}, '{lid}', {{brightness: 0.2, attack: 0.05}})")
        want = 300 * (10000 / 300) ** 0.2
        got = wait_for_value(page, f"window.__groovebox.padHz('{lid}')", want, 1.5)
        if abs(got - want) > 1:
            failures.append(f"{lid}: pad brightness did not reach the filter ({got:.0f} Hz, wanted {want:.0f})")
        check_sizes(page, f"{lid} pad", failures)
        lvl = solo_level(page, lid, settle=1.0)
        print(f"{lid} pad: {lvl:.1f} dB, pad filter {got:.0f} Hz")
        if lvl < -60:
            failures.append(f"{lid} pad is silent ({lvl:.1f} dB)")
        walk_pad_to_arp(page, sec, lid, failures)

        # Sound page: wave chips and the shared patch dials.
        page.click(f'[data-page="{lid}:mod"]')  # P7: the wave chips sit on the Mod page
        for w in ["square", "sine", "sawtooth", "triangle"]:
            page.click(f'[data-wave="{w}"]')
            time.sleep(0.1)
            if page.evaluate(f"{SONG}.patches.{lid}.wave") != w:
                failures.append(f"{lid} wave {w} did not take")
        k = turn_all(page, f"{lid} mod", failures)
        if k != 6:
            failures.append(f"{lid}: mod page has {k} dials, not 6")
        page.click(f'[data-page="{lid}:sound"]')
        k = turn_all(page, f"{lid} sound", failures)
        if k != 5:
            failures.append(f"{lid}: sound page has {k} dials, not 5")
        page.click(f'[data-page="{lid}:pattern"]')

        page.click(f'[data-mode="{lid}:{saved_mode}"]')
        if saved_mode != "pad":
            got = wait_for_value(page, f"window.__groovebox.padHz('{lid}')", 10000, 6.0)
            if abs(got - 10000) > 1:
                failures.append(f"{lid}: pad filter did not open again outside Pad mode ({got:.0f} Hz)")
        print(f"{lid}: three modes walked, back to {saved_mode}")


def read_pad_to_arp(page, sec: int, lid: str):
    """Wait for a bar line, switch the layer from Pad to Arp, then read the pad filter in the page as soon as the
    scheduler has placed its move, while the audio clock is still before it. None if the move never came. Also
    returns how far ahead the move was when first seen (`first`, s) and the longest the page's thread went between two
    wake-ups while waiting for the read (`gap`, ms): a read that lands late after a move first seen in time is a stall."""
    return page.evaluate(
        """async ([sec, lid]) => {
          const e = window.__groovebox;
          const sleep = (ms) => new Promise((f) => setTimeout(f, ms));
          let last = e.position().step;
          for (let i = 0; i < 2000; i++) {
            const s = e.position().step;
            if (s < last) break;
            last = s;
            await sleep(2);
          }
          const before = e.padMove(lid).at;
          e.setLayerMode(sec, lid, 'arp');
          for (let i = 0; i < 1000; i++) {
            const m = e.padMove(lid);
            if (m.at !== before) {
              const first = m.at - m.now;
              // Wait until just before the step time, so a move made at once would have shown by now.
              let gap = 0;
              let t = performance.now();
              while (e.padMove(lid).now < m.at - 0.015) {
                await sleep(1);
                const n = performance.now();
                gap = Math.max(gap, n - t);
                t = n;
              }
              const hz = e.padHz(lid);
              return { at: m.at, now: e.padMove(lid).now, hz, step: e.position().step, first, gap };
            }
            await sleep(1);
          }
          return null;
        }""",
        [sec, lid],
    )


def walk_pad_to_arp(page, sec: int, lid: str, failures: list) -> None:
    """Pad to Arp just after a bar line (G4 review S1, M6): the pad filter holds the brightness value
    until the switch's step time on the audio clock, then opens over the pad's release; the held pad
    voices let go within the pad release plus a bar. Leaves the layer in Arp mode."""
    release = 0.3
    page.evaluate(f"()=>window.__groovebox.setPad({sec}, '{lid}', {{brightness: 0.2, release: {release}}})")
    page.evaluate(f"()=>window.__groovebox.setArp({sec}, '{lid}', {{rate: 4, gate: 0.25}})")
    want = 300 * (10000 / 300) ** 0.2
    wait_for_value(page, f"window.__groovebox.padHz('{lid}')", want, 1.5)
    solo = "(keep)=>{const e=window.__groovebox;for(const l of %r)e.setLayer(l,keep===null||l===keep)}" % LAYERS
    page.evaluate(solo, lid)
    # P11 review M1: a read that lands after the switch's step time, of a move first seen more than the read's 15 ms
    # ahead of it, is a stall of the page's thread past the scheduler's lookahead, not a reading of the filter. Only then
    # is the measurement made again, from Pad, on a later bar line, at most twice more. A move first seen late (placed at
    # once, or after its step) fails at once; a read in time is judged at once; three stalled reads still fail.
    held = 0
    for attempt in range(3):
        if attempt:
            page.evaluate(f"()=>window.__groovebox.setLayerMode({sec}, '{lid}', 'pad')")
            wait_for_value(page, f"window.__groovebox.padHz('{lid}')", want, 3.0)
        if not wait_for(page, f"window.__groovebox.activeVoices('{lid}') >= 3", 5.0):
            failures.append(f"{lid}: pad sounds no chord before the switch")
        held = page.evaluate(f"window.__groovebox.activeVoices('{lid}')")
        r = read_pad_to_arp(page, sec, lid)
        if r is None:
            failures.append(f"{lid}: Pad to Arp never moved the pad filter")
            break
        ahead = (r["at"] - r["now"]) * 1000
        print(f"{lid} Pad -> Arp (attempt {attempt + 1}): read {ahead:.0f} ms before the filter's move (step {r['step']}): "
              f"{r['hz']:.0f} Hz; move first seen {r['first'] * 1000:.0f} ms ahead, longest stall {r['gap']:.0f} ms")
        if ahead <= 0:
            if r["first"] <= 0.015:
                failures.append(f"{lid}: the pad filter's move was placed only {r['first'] * 1000:.0f} ms before its step time; read {ahead:.0f} ms after it")
                break
            if attempt == 2:
                failures.append(f"{lid}: pad filter read after the switch's step time three times ({ahead:.0f} ms); the check could not run")
            continue
        if abs(r["hz"] - want) > 1:
            failures.append(f"{lid}: pad filter left the brightness value before the switch's step time ({r['hz']:.0f} Hz, wanted {want:.0f})")
        break
    bar = 4 * 60 / page.evaluate(f"{SONG}.bpm")
    low = held
    end = time.time() + release + bar
    while time.time() < end:
        low = min(low, page.evaluate(f"window.__groovebox.activeVoices('{lid}')"))
        time.sleep(0.02)
    print(f"{lid} Pad -> Arp: voices {held} -> as low as {low} within the pad release plus a bar")
    if low >= min(held, 3):
        failures.append(f"{lid}: switching Pad to Arp kept the pad voices ({held}, never below {low})")
    page.evaluate(solo, None)


REC = "window.__groovebox.recordInfo()"


def save_take(page, failures: list, want: float, where: str) -> dict | None:
    """Wait for the take sheet, save the MP3 through its Save button and walk every frame."""
    if not wait_for(page, "!!document.querySelector('#take-save')", 10.0):
        failures.append(f"{where}: the take sheet did not open")
        return None
    check_sizes(page, f"take sheet ({where})", failures)
    with page.expect_download() as dl:
        page.click("#take-save")
    path = dl.value.path()
    name = dl.value.suggested_filename
    with open(path, "rb") as f:
        info = mp3_info(f.read())
    print(f"{where}: {name}: {info['frames']} frames, {info['sample_rate']} Hz, {info['kbps']} kbps, "
          f"{info['seconds']:.2f} s, {info['bytes']} bytes")
    if info["error"]:
        failures.append(f"{where}: MP3 not valid: {info['error']}")
    if not name.endswith(".mp3"):
        failures.append(f"{where}: saved file is not named .mp3: {name}")
    # LAME pads the start and end by under 0.1 s; the timer may lead the audio by a block.
    if abs(info["seconds"] - want) > 0.35:
        failures.append(f"{where}: MP3 lasts {info['seconds']:.2f} s, expected about {want:.2f} s")
    page.click("#take-close")
    return info


def rec_timer_ok(shown: str, elapsed: float, tol: float = 1.5) -> bool:
    """The record timer (m:ss) agrees with the measured time since the take began, within tol seconds.

    The sleep before the reading is at least 2 s, so a frozen timer (0:00) or one counting at twice
    the rate is off by at least 2 s and fails; a slow machine only makes both numbers larger together.
    """
    try:
        m, sec = shown.strip().split(":")
        value = int(m) * 60 + int(sec)
    except ValueError:
        return False
    return abs(value - elapsed) <= tol


def walk_g5_record(page, failures: list) -> None:
    """G5 while playing: a take with the indicator and timer, knob moves in its log, saved as MP3."""
    page.click('[data-tab="mix"]')
    page.click("#rec")
    if page.evaluate(REC)["state"] != "recording":
        failures.append("record while playing did not start a take")
        return
    t0 = time.time()
    if "recording" not in (page.get_attribute("#rec", "class") or ""):
        failures.append("record button does not show the take")
    drag(page, '[data-dial="pump"]', 0, 30)
    drag(page, '[data-dial="pump"]', 0, -30)
    page.click('[data-tab="play"]')
    page.click('[data-cell="1:layer2"]')
    time.sleep(2.0)
    shown = page.inner_text("#rec-time")
    elapsed = time.time() - t0
    if not rec_timer_ok(shown, elapsed):
        failures.append(f"record timer shows {shown!r} after {elapsed:.1f} s")
    narrow_pass(page, failures)  # the wider record button must still fit at 360 px
    page.click('[data-cell="1:layer2"]')
    while time.time() - t0 < 6.0:
        time.sleep(0.1)
    secs = page.evaluate(REC)["seconds"]
    page.click("#rec")
    info = save_take(page, failures, secs, "take while playing")
    log = page.evaluate("window.__groovebox.getLog()")
    if not log:
        failures.append("no event log after the take")
        return
    ops = [e["op"] for e in log["events"]]
    print(f"take log: {len(ops)} events {sorted(set(ops))}, {log['seconds']:.2f} s")
    if "setMix" not in ops or ops.count("toggleInstrument") != 2:
        failures.append(f"take log is missing the knob moves or mutes: {ops}")
    if info and abs(log["seconds"] - info["seconds"]) > 0.35:
        failures.append(f"log says {log['seconds']:.2f} s, MP3 {info['seconds']:.2f} s")
    if page.evaluate(REC)["state"] != "off":
        failures.append("record did not return to off after the take")


# F5 slice e (spec 10.4, F5 Done-when "a slide across all lanes makes no jump above the continuity threshold"): the
# instruments the pad can move, each watched on its own output (src/engine/continuity.ts); the bass never follows.
SLIDE_WATCH = ["synth", "layer1", "layer2"]
# The vibes the core part slides in: one deep house, one chill techno, one drum and bass (spec section 1).
SLIDE_VIBES = ["deepHouse", "melodicTechno", "drumAndBass"]
# One sweep, bottom to top or back, in this many finger moves this far apart: about 3 s, so at the slowest top vibe's
# sixteenth (deep house, about 0.12 s) every lane of the octave sounds for two steps or more.
SLIDE_MOVES = 60
SLIDE_GAP = 0.05
# The finger stays this far inside the lanes' top and bottom edges: Chrome's touch adjustment moves a touch at the very
# edge onto the nearest button (a follow chip under the pad). The end lanes are wide (the root), so both are still hit.
SLIDE_INSET = 16


def drop_one_vibes(page) -> list:
    """The vibe ids of drop group 1 in the order drop-1 measures them (tools/dropcheck.py drop_vibes)."""
    vibes = page.evaluate("window.__vibes")
    slow = ["ambient", "drone"]
    vibes = [v for v in vibes if v["id"] not in slow] + [v for s in slow for v in vibes if v["id"] == s]
    return [v["id"] for v in drop_group(vibes, 1)]


def _slide(page, t, box, frm: float, to: float, hits: set, diagonal: bool = False) -> None:
    """One finger (id 1, already down) from height `frm` to `to` of the lanes' box, the expression at the middle (it
    adds nothing), or with `diagonal` (F5 fix S7) the expression moving with the height, left to right, noting each
    lane the pad lights."""
    x = box["x"] + box["width"] / 2
    for k in range(1, SLIDE_MOVES + 1):
        h = frm + (to - frm) * k / SLIDE_MOVES
        if diagonal:
            x = box["x"] + SLIDE_INSET + (box["width"] - 2 * SLIDE_INSET) * h
        y = box["y"] + box["height"] * (1 - h)
        t.move(1, x, min(max(y, box["y"] + SLIDE_INSET), box["y"] + box["height"] - SLIDE_INSET))
        time.sleep(SLIDE_GAP)
        hit = page.evaluate("(() => { const ls = [...document.querySelectorAll('.hpad .hlanes .hlane')];"
                            " return [ls.length, ls.findIndex((l) => l.classList.contains('hit'))]; })()")
        if hit[1] >= 0:
            hits.add((hit[0], hit[1]))


def walk_harmony_phone(page, failures: list) -> None:
    """G7 (Pedro: "The harmony isn't doing anything"): on the phone (412 x 915, Simple, the Play tab's Harmony page), playing,
    the pad takes a touch 2 and 5 px inside the lanes' bottom and right edges (before G7 the browser's touch adjustment
    moved such a touch onto a follow chip or a Colour stop, where it was cancelled: 12 of 33 edge touches lost), and a
    second finger on Latch while the first holds the pad latches it (before G7 Latch acted on click, which a phone
    does not send for a second finger). The latch is cleared, the pad hidden and the viewport put back."""
    size = page.viewport_size
    page.set_viewport_size({"width": 412, "height": 915})
    if not _wait(page, "document.documentElement.dataset.size === 'phone'", 2.0):
        failures.append("harmony phone: 412x915 is not the phone")
        return
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    if not page.evaluate(f"{E}.playing"):
        page.click("#play")
        wait_for(page, f"{E}.playing", 4.0)
    shown = page.get_attribute("#harmony", "data-harmony") if page.locator("#harmony").count() else None
    if shown is None:
        failures.append("harmony phone: no Harmony switch on the phone's Play tab")
        return
    if shown != "on":
        page.click("#harmony")
    _settle(page)
    box = page.locator(".hpad .hlanes").first.bounding_box()
    if not box:
        failures.append("harmony phone: no harmony pad")
        return
    t = Fingers(page)
    lost = []
    pts = [(box["x"] + box["width"] * f, box["y"] + box["height"] - d) for f in (0.15, 0.5, 0.85) for d in (2, 5)]
    pts += [(box["x"] + box["width"] - d, box["y"] + box["height"] * f) for f in (0.3, 0.6, 0.85) for d in (2, 5)]
    for x, y in pts:
        t.down(1, x, y)
        time.sleep(0.12)
        if page.evaluate(f"{E}.harmonyState().pos") is None:
            lost.append(f"({x - box['x']:.0f}, {y - box['y']:.0f})")
        t.up(1)
        time.sleep(0.12)
    if lost:
        failures.append(f"harmony phone: {len(lost)} of {len(pts)} touches just inside the lanes' edges did not reach the pad: {', '.join(lost)}")
    sec = page.evaluate(f"{E}.position().section")
    lb = page.locator("[data-latch]").first.bounding_box()
    t.down(1, box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    time.sleep(0.2)
    t.down(2, lb["x"] + lb["width"] / 2, lb["y"] + lb["height"] / 2)
    time.sleep(0.08)
    t.up(2)
    time.sleep(0.15)
    t.up(1)
    time.sleep(0.3)
    latched = page.evaluate(f"{E}.getSong().sections[{sec}].harmony ?? null")
    if page.get_attribute("[data-latch]", "data-latch") != "on" or latched is None:
        failures.append(f"harmony phone: Latch tapped by a second finger while the first held the pad did not latch (switch {page.get_attribute('[data-latch]', 'data-latch')}, section {latched})")
    print(f"harmony phone: {len(pts) - len(lost)} of {len(pts)} edge touches reached the pad; second-finger Latch {'latched' if latched else 'did not latch'}", flush=True)
    if page.get_attribute("[data-latch]", "data-latch") == "on":
        page.click("[data-latch]")
    page.evaluate(f"{E}.harmony(null, {{ latch: false }})")
    if page.get_attribute("#harmony", "data-harmony") == "on":
        page.click("#harmony")
    if size:
        page.set_viewport_size(size)


def walk_harmony_slide(page, failures: list, vibes: list, label: str) -> None:
    """F5 slice e (spec 10.4): in each vibe, playing, a recorded take of one finger on the harmony pad (the desk, Simple,
    the Harmony panel) sliding across every lane, bottom to top and back, then lifted. On every instrument that can follow
    (Synth, Layer 1, Layer 2), no sample-to-sample jump during the slides or the return home is more than CLICK_FACTOR times
    the sound's own (the largest quarter-second read of it standing with no finger, held at the bottom and held at the
    top: a lead moving up an octave has a larger jump of its own). Every lane is lit on the way; the take's log holds
    the slide's harmony moves and the lift. The song and the viewport are put back, in Simple."""
    if not page.evaluate(f"{E}.playing"):
        page.click("#play")
        if not wait_for(page, f"{E}.playing", 4.0):
            failures.append(f"{label}: the transport did not start")
            return
    saved = page.evaluate(f"({{ doc: {E}.getDocument(), section: {E}.position().section }})")
    size = page.viewport_size
    page.set_viewport_size({"width": 1280, "height": 800})
    if not _wait(page, "document.documentElement.dataset.size === 'landscape'", 2.0):
        failures.append(f"{label}: 1280x800 is not the desk")
        return
    page.click('[data-appmode="simple"]')
    known = {v["id"]: v for v in page.evaluate("window.__vibes")}
    worst = 0.0
    for vid in vibes:
        v = known.get(vid)
        if not v:
            failures.append(f"{label}: no vibe {vid}")
            continue
        page.evaluate(f"(v) => {E}.loadAtBar(window.__vibeSong(v.id), v.start)", v)
        if not wait_for(page, f"{E}.getSong().style === {vid!r} && !{E}.pendingLoad()", 10.0):
            failures.append(f"{label} {vid}: did not load")
            continue
        # F5 fix S7: in the last vibe Layer 1 is a drone that follows (the Pad chip on), and the finger slides
        # diagonally, so the expression's filter and level ramps and the drone's hand glides reach the check.
        diag = vid == vibes[-1]
        follow = page.evaluate(f"{E}.harmonyState().follow")
        if diag:
            sec = page.evaluate(f"{E}.position().section")
            page.evaluate(f"{E}.setLayerMode({sec}, 'layer1', 'drone')")
            if not page.evaluate(f"{E}.getSong().sections[{sec}].on.layer1"):
                page.evaluate(f"{E}.toggleInstrumentInPlaying('layer1')")
            page.evaluate(f"{E}.harmony(null, {{ follow: {{ pad: true }} }})")
            time.sleep(4 * 60.0 / page.evaluate(f"{E}.bpm"))
        page.click('.rail [data-tab="harmony"]')
        _settle(page)
        box = page.locator(".hpad .hlanes").first.bounding_box() if page.locator(".hpad .hlanes").count() else None
        if not box:
            failures.append(f"{label} {vid}: no harmony pad at the desk")
            continue
        beat = 60.0 / page.evaluate(f"{E}.bpm")
        time.sleep(0.5)
        ref = steady_many(page, SLIDE_WATCH, 2.0, "max")
        page.evaluate(f"{E}.record()")
        if page.evaluate(REC)["state"] != "recording":
            failures.append(f"{label} {vid}: the take did not start")
        t = Fingers(page)
        x = box["x"] + (SLIDE_INSET if diag else box["width"] / 2)
        t.down(1, x, box["y"] + box["height"] - SLIDE_INSET)
        time.sleep(0.4)
        for i, r in steady_many(page, SLIDE_WATCH, 1.5, "max").items():
            ref[i] = max(ref[i], r)
        hits: set = set()
        read_many(page, SLIDE_WATCH)
        _slide(page, t, box, 0.0, 1.0, hits, diag)
        up = read_many(page, SLIDE_WATCH)
        for i, r in steady_many(page, SLIDE_WATCH, 1.5, "max").items():
            ref[i] = max(ref[i], r)
        read_many(page, SLIDE_WATCH)
        _slide(page, t, box, 1.0, 0.0, hits, diag)
        down = read_many(page, SLIDE_WATCH)
        t.up(1)
        time.sleep(beat + 0.3)
        home = read_many(page, SLIDE_WATCH)
        page.evaluate(f"{E}.record()")
        if page.evaluate(f"{E}.harmonyState().pos") is not None:
            failures.append(f"{label} {vid}: the pad did not go home after the lift")
        sounding = [i for i in SLIDE_WATCH if ref[i] > 0]
        if not sounding:
            failures.append(f"{label} {vid}: none of {SLIDE_WATCH} sounds, so the slide was not heard")
        for i in sounding:
            for what, r in (("sliding up", up), ("sliding down", down), ("going home", home)):
                worst = max(worst, check_continuity(page, i, ref[i], f"{label} {vid}: {what} across the harmony lanes", failures, r[i]))
        n = max((h[0] for h in hits), default=0)
        lit = {h[1] for h in hits if h[0] == n}
        if not n or lit != set(range(n)):
            failures.append(f"{label} {vid}: the slide did not light every lane: {sorted(lit)} of {n}")
        if not wait_for(page, "!!document.querySelector('#take-save')", 10.0):
            failures.append(f"{label} {vid}: the take sheet did not open")
        else:
            page.click("#take-close")
        log = page.evaluate(f"{E}.getLog()")
        moves = [e for e in (log or {}).get("events", []) if e["op"] == "harmony"]
        if len(moves) < 2 or moves[-1]["a"][0] is not None:
            failures.append(f"{label} {vid}: the take's log does not hold the slide and the lift: {len(moves)} harmony moves")
        if diag:
            page.evaluate(f"(f) => {E}.harmony(null, {{ follow: {{ pad: f.pad }} }})", follow)
        print(f"{label} {vid}{' (diagonal, Layer 1 a drone, Pad chip on)' if diag else ''}: {n} lanes lit, worst jump {max((check_continuity(page, i, ref[i], '', [], r[i]) for i in sounding for r in (up, down, home)), default=0):.2f} "
              f"times the sound's own on {', '.join(sounding)} (line {CLICK_FACTOR}); {len(moves)} harmony moves in the take", flush=True)
    print(f"{label}: worst jump {worst:.2f} times the sound's own (line {CLICK_FACTOR})", flush=True)
    # The Harmony panel stays chosen at the desk; a caller that walks on puts its own panel back (core: Chords).
    page.evaluate(f"(s) => {E}.loadAtBar(s.doc, s.section)", saved)
    wait_for(page, f"!{E}.pendingLoad()", 10.0)
    if size:
        page.set_viewport_size(size)


def walk_g5_songs(page, failures: list, url: str) -> None:
    """G5 stopped: rename, survive a reload, new and delete, armed record starting with Play and a Stop tail."""
    page.click('[data-tab="play"]')
    page.click("#songs-open")
    check_sizes(page, "songs sheet", failures)
    page.fill("#song-name", "Smoke jam")
    page.click("#song-rename")
    page.click('[data-tab="mix"]')
    drag(page, '[data-dial="saturation"]', 0, -40)
    before = page.evaluate("window.__groovebox.getDocument()")
    time.sleep(0.8)  # the save follows edits after 0.4 s
    page.goto(url)
    if not wait_for(page, "!!window.__groovebox", 5.0):
        failures.append("the app did not come back after a reload")
        return
    # F1 (spec 10.1): a reload opens on a launch jam from the bag; the jam from last time is first in Songs.
    walk_picker_open(page, failures)
    if not wait_for(page, "window.__keeper.list().then(l => l[0]?.name === 'Smoke jam')", 3.0):
        failures.append("the jam from last time is not first in Songs after a reload")
    page.evaluate("window.__keeper.list().then(l => window.__keeper.open(l[0].id))")
    wait_for(page, "window.__groovebox.getSong().name === 'Smoke jam'", 3.0)
    # P2: the Simple / Advanced switch is remembered (the walk left it on Advanced).
    if page.get_attribute('[data-appmode="advanced"]', "aria-checked") != "true":
        failures.append("the Advanced mode was not remembered over a reload")
    else:
        print("the mode switch was remembered over a reload: Advanced")
    after = page.evaluate("window.__groovebox.getDocument()")
    for k in ["name", "bpm", "key", "mood", "sections", "patches", "mix", "macros"]:
        if after.get(k) != before.get(k):
            failures.append(f"reload lost the song's {k}")
    if (after.get("log") or {}).get("events") != (before.get("log") or {}).get("events"):
        failures.append("reload lost the event log")
    print(f"reload kept {after['name']!r}: {len(after['sections'])} sections, mix {after['mix']}, "
          f"log of {len((after.get('log') or {}).get('events', []))} events")
    if "Smoke jam" not in (page.get_attribute("#songs-open", "aria-label") or ""):
        failures.append("the Songs button does not name the reopened song")

    # New jam, in the header, opens the vibe picker (P3): a tile loads a new song and plays; the jam it replaces
    # stays in Songs.
    page.click('[data-tab="mix"]')
    if page.locator("#new-jam").is_disabled():
        failures.append("New jam is disabled while stopped")
    page.click("#new-jam")
    page.click('[data-vibe="deepHouse"]')
    wait_for(page, "window.__groovebox.playing", 3.0)
    time.sleep(0.3)
    name = page.evaluate("window.__groovebox.getSong().name")
    n = page.evaluate("window.__keeper.list().then(l => l.length)")
    if n != 2 or name != "Deep house" or page.evaluate("window.__groovebox.getLog()") is not None:
        failures.append(f"new jam from a vibe failed: {n} songs, open {name!r}")
    if not page.evaluate("window.__groovebox.playing"):
        failures.append("a vibe tile did not start playing")
    page.click("#play")
    page.click("#songs-open")
    page.click("#song-delete")
    page.click("#song-delete")
    time.sleep(0.3)
    n = page.evaluate("window.__keeper.list().then(l => l.length)")
    if n != 1 or page.evaluate("window.__groovebox.getSong().name") != "Smoke jam":
        failures.append(f"delete did not go back to the other song ({n} songs)")
    page.goto(url)
    wait_for(page, "!!window.__groovebox", 5.0)
    # F1: the launch jam opens; the last song is first in Songs and opens from there.
    if not wait_for(page, "window.__keeper.list().then(l => l[0]?.name === 'Smoke jam')", 3.0):
        failures.append("the last song is not first in Songs on launch")
    page.evaluate("window.__keeper.list().then(l => window.__keeper.open(l[0].id))")
    if not wait_for(page, "window.__groovebox.getSong().name === 'Smoke jam'", 3.0):
        failures.append("the last song did not reopen from Songs")

    # Armed while stopped: the take starts with Play, and Stop keeps a tail.
    page.click("#rec")
    if page.evaluate(REC)["state"] != "armed" or "armed" not in (page.get_attribute("#rec", "class") or ""):
        failures.append("record while stopped did not arm")
    played = time.monotonic()
    page.click("#play")
    if not wait_for(page, "window.__groovebox.recordInfo().state === 'recording'", 3.0):
        failures.append("an armed take did not start with Play")
        return
    time.sleep(2.0)
    # The take's length is audio-clock seconds, so it is measured against the audio clock, not this sleep (a
    # busy host can stall the audio clock or delay the click; P5 review): the take's seconds just before and
    # just after Stop bracket the moment Stop landed.
    before = page.evaluate(REC)["seconds"]
    waited = time.monotonic() - played
    page.click("#play")
    info = page.evaluate(REC)
    after = info["seconds"]
    if info["state"] != "finishing":
        failures.append("Stop did not keep a tail")
    # The tail closes on a 1.5 s timer; the last reading while it runs is how far the audio clock got by then
    # (capped at Stop + 1.5 s), so a stalled audio clock is seen rather than counted as a short tail.
    reached = after
    page.click("#songs-open")
    if not page.locator("#song-new").is_disabled():
        failures.append("new song is allowed while a take finishes")
    page.click("#songs-close")
    deadline = time.monotonic() + 6.0
    while time.monotonic() < deadline:
        r = page.evaluate(REC)
        if r["state"] != "finishing":
            break
        reached = max(reached, r["seconds"])
        time.sleep(0.02)
    wait_for(page, "!!document.querySelector('#take-save')", 6.0)
    secs = page.evaluate("window.__groovebox.getLog().seconds")
    tail = 1.5  # RECORD_TAIL, src/engine/index.ts
    # It started with Play (the audio clock cannot run ahead of the wall clock) and recorded something.
    if not 0.5 <= before <= waited + 0.1:
        failures.append(f"armed take was {before:.2f} s long {waited:.2f} s after Play")
    # It holds everything up to Stop and the whole tail: at least to Stop + 1.5 s, or as far as the audio
    # clock got before the take closed if that was less, and never less than half the tail; at most Stop +
    # 1.5 s plus the encoder's last block and the timer's lateness.
    lo = max(before + tail / 2, min(before + tail, reached) - 0.1)
    hi = after + tail + 0.5
    if not lo <= secs <= hi:
        failures.append(f"armed take with tail lasts {secs:.2f} s, expected {lo:.2f}..{hi:.2f} (Stop at {before:.2f}..{after:.2f} s)")
    print(f"armed take: Stop at {before:.2f}..{after:.2f} s, tail reached {reached:.2f} s, take {secs:.2f} s")
    save_take(page, failures, secs, "armed take")


PICKER = """() => {
  const v = document.querySelector('.vpick');
  if (!v) return null;
  const r = v.getBoundingClientRect();
  const tiles = [...v.querySelectorAll('[data-vibe]')].map((t) => {
    const b = t.getBoundingClientRect();
    return { id: t.dataset.vibe, name: t.innerText.trim(), x: b.left, y: b.top, bottom: b.bottom, hgt: b.height, w: b.width, c: getComputedStyle(t).getPropertyValue('--c').trim() };
  });
  return { tiles, scrolls: v.scrollHeight > v.clientHeight + 1, bottom: r.bottom, h: window.innerHeight,
           groups: [...v.querySelectorAll('[data-group]')].map((g) => g.dataset.group), more: !!v.querySelector('#vibe-more'),
           surprise: !!v.querySelector('#vibe-surprise') };
}"""


def walk_picker_open(page, failures: list) -> None:
    """F1 (spec 10.1): the app opens on the Play tab with a top vibe loaded and no picker. The picker, a sheet from the
    vibe control's name: Signature first on a full-width tile (F7), the top vibes in two columns, coloured by family, then the other vibes; where both do not
    fit at 48 px a tile, a More switch swaps them; "Surprise me"; no scroll and no tile under 48 px. Closed with Escape."""
    E = "window.__groovebox"
    if not wait_for(page, "!!document.querySelector('.shell')", 3.0) or page.locator(".vpick, .vibes").count():
        failures.append("the app did not open straight on the Play tab")
    if page.evaluate("document.querySelector('.tabs .tab.on')?.dataset.tab") != "play":
        failures.append("the app did not open on the Play tab")
    vibes = page.evaluate("window.__vibes")
    # F1 review M2: the top group in spec 10.2's order (window.__topIds), the others in the arrows' order.
    top = page.evaluate("window.__topIds")
    ids = [v["id"] for v in vibes]
    others = [i for i in ids if i not in top]
    if page.evaluate(f"{E}.getSong().style") not in top or page.evaluate(f"{E}.playing"):
        failures.append(f"the app did not open on a top vibe, stopped: {page.evaluate(f'{E}.getSong().style')}")
    for size in [(360, 640), (390, 844)]:
        page.set_viewport_size({"width": size[0], "height": size[1]})
        time.sleep(0.15)
        # The vibe control's name on Simple Play; New jam in the header where there is no vibe control (Advanced).
        opener = "#vibe-open" if page.locator("#vibe-open").count() else "#new-jam"
        page.click(opener)
        if not wait_for(page, "!!document.querySelector('.vpick')", 2.0):
            failures.append(f"{size}: {opener} did not open the picker")
            continue
        time.sleep(0.15)
        where = f"vibe picker at {size[0]} x {size[1]}"
        p = page.evaluate(PICKER)
        sets = [p]
        if p["more"]:
            if p["groups"] != ["top"]:
                failures.append(f"{where}: with More, the groups shown are {p['groups']}, expected the top group first")
            page.click("#vibe-more")
            time.sleep(0.15)
            q = page.evaluate(PICKER)
            sets.append(q)
            if q["groups"] != ["other"]:
                failures.append(f"{where}: More did not swap in the other vibes ({q['groups']})")
            check_sizes(page, f"{where}, More", failures)
            page.click("#vibe-more")
        elif p["groups"] != ["top", "other"]:
            failures.append(f"{where}: groups {p['groups']}, expected the top group first, then the others")
        got = [t["id"] for q in sets for t in q["tiles"]]
        if got != top + others:
            failures.append(f"{where}: tiles {got}, expected the top vibes then the others")
        # F7 (spec 10.1): Signature first, on a tile of its own across both columns.
        tt = sets[0]["tiles"]
        if len(tt) > 2 and (tt[0]["id"] != "signature" or tt[0]["w"] < 2 * tt[1]["w"] or abs(tt[1]["y"] - tt[0]["y"]) < 1 or abs(tt[1]["y"] - tt[2]["y"]) > 0.5):
            failures.append(f"{where}: Signature is not first on a full-width tile of its own: {tt[:3]}")
        for q in sets:
            xs = sorted({round(t["x"]) for t in q["tiles"]})
            if len(xs) != 2:
                failures.append(f"{where}: tiles in {len(xs)} columns, expected two")
            if q["scrolls"] or any(t["bottom"] > q["h"] + 0.5 for t in q["tiles"]):
                failures.append(f"{where}: the picker scrolls or a tile is off the screen")
            low = [f"{t['id']} {t['hgt']:.1f}" for t in q["tiles"] if t["hgt"] < 47.99]
            if low:
                failures.append(f"{where}: tiles under 48 px tall: {low}")
            if not q["surprise"]:
                failures.append(f"{where}: no Surprise me")
        if len({t["c"] for q in sets for t in q["tiles"]}) < 4:
            failures.append(f"{where}: tiles not coloured by family")
        check_sizes(page, where, failures)
        for b in page.evaluate(OFF_SCREEN):
            failures.append(f"{where}: {b}")
        page.keyboard.press("Escape")
        if not wait_for(page, "!document.querySelector('.vpick')", 2.0):
            failures.append(f"{where}: Escape did not close the picker")
    page.set_viewport_size({"width": 390, "height": 844})
    time.sleep(0.1)
    print(f"vibe picker: {len(top)} top vibes first, then {len(others)} others, two columns, no scroll")


def solo_bar(page, layer: str, bar_s: float) -> float:
    """Highest level of one instrument over a little more than a bar, read on its own channel's meter (P3 review
    S2): before the shared sends, so another instrument's reverb tail cannot pass a silent one."""
    top = -999.0
    end = time.time() + bar_s + 0.3
    while time.time() < end:
        v = page.evaluate(f"window.__groovebox.instrumentLevel({layer!r})")
        if v is not None:
            top = max(top, v)
        time.sleep(0.05)
    return top


# P8 review S2: whether each instrument plays tones, judged by what a frozen 0 Hz oscillator cannot do. Every ~60 ms
# it reads 8192 samples (about 0.17 s) of each instrument's own sound before its effects, takes the mean out (a held
# DC level is the mean), and counts the windows with AC energy above -60 dB ("sounding") and those of them that also
# cross zero at least TONE_CROSSINGS times with hysteresis ("tonal": a tone of 24 Hz or more; a gated DC level crosses
# about twice per note edge). A peak or level meter reads a held DC level as sound; this does not.
TONE_CROSSINGS = 8
# The share of sounding windows that must hold a tone. On the fixed build the lowest was 0.68 (a bass's windows that
# catch only a note's edge); with the G5 patch restored Acid house, Breakbeat and Dubstep read 0, Synthwave 0.05,
# Trance 0.07 and Future garage 0.35 (24 Nov 2026).
TONAL_SHARE = 0.5
TONAL = """async ([ids, seconds, need]) => {
  const e = window.__groovebox, out = {};
  const taps = ids.map((id) => [id, e.instrumentScope(id)]);
  const n = taps[0][1].fftSize, buf = new Float32Array(n);
  for (const [id] of taps) out[id] = { sounding: 0, tonal: 0, top: -999 };
  const end = performance.now() + seconds * 1000;
  while (performance.now() < end) {
    for (const [id, an] of taps) {
      an.getFloatTimeDomainData(buf);
      let mean = 0;
      for (let i = 0; i < n; i++) mean += buf[i];
      mean /= n;
      let ss = 0;
      for (let i = 0; i < n; i++) ss += (buf[i] - mean) ** 2;
      const rms = Math.sqrt(ss / n), db = rms > 0 ? 20 * Math.log10(rms) : -999, o = out[id];
      o.top = Math.max(o.top, db);
      if (db < -60) continue;
      o.sounding++;
      const th = 0.05 * rms;
      let side = 0, c = 0;
      for (let i = 0; i < n; i++) {
        const x = buf[i] - mean;
        if (x > th) { if (side < 0) c++; side = 1; } else if (x < -th) { if (side > 0) c++; side = -1; }
      }
      if (c >= need) o.tonal++;
    }
    await new Promise((r) => setTimeout(r, 60));
  }
  return out;
}"""


def check_osc_probe(page, failures: list) -> None:
    """P8 review S1: a short note, then the next one 5 ms after its release ends, must keep its pitch (220 Hz). The
    G5 patch left the second at 0 Hz in every run; a check of every wave, every time, not a chance in a vibe."""
    for wave in ("sine", "sawtooth", "square"):
        hz = page.evaluate(f"window.__groovebox.oscProbe(220, {wave!r})")
        if not 200 <= hz <= 240:
            failures.append(f"oscillator probe ({wave}): the note after a short note plays {hz:.1f} Hz, not 220 (a frozen oscillator)")
        print(f"oscillator probe {wave}: the note after a short note at {hz:.1f} Hz")


def check_osc_patch(page, failures: list) -> None:
    """P8 review S1: the oscillator patch disconnected ended oscillators all through the walk and never threw."""
    st = page.evaluate("window.__groovebox.oscPatchStats()")
    if st["throws"] or not st["disconnects"]:
        failures.append(f"the oscillator patch: {st['disconnects']} disconnects, {st['throws']} threw (expected some and none)")
    print(f"oscillator patch: {st['disconnects']} ended oscillators disconnected, {st['throws']} threw")


def tone_check(page, bar_s: float) -> dict:
    """P8 review S2: two bars of every instrument's tone count at once (see TONAL)."""
    return page.evaluate(TONAL, [LAYERS, 2 * bar_s + 0.3, TONE_CROSSINGS])


CUTOFF_TRACE = """(id) => {
  const e = window.__groovebox, trace = [], end = performance.now() + 12000;
  window.__cutoffTrace = trace;
  const loop = () => {
    const c = e.cutoffNow(id);
    if (c) trace.push([c.now, c.hz]);
    if (window.__cutoffTrace === trace && performance.now() < end) setTimeout(loop, 2);
  };
  loop();
}"""


def check_landing_cutoff(page, failures: list, v: dict) -> bool:
    """P3 review E1: a vibe's patch changes on its bar line, not a lookahead early. Reads the synth's native
    cutoff traced through the landing: the old value 10 ms before the bar line (the review asked 30; 10 also
    catches a small lead), the new one 60 ms after.
    Returns whether the old and new cutoffs differed (so the check could judge anything)."""
    E = "window.__groovebox"
    at = (page.evaluate(f"{E}.landed.slice(-1)[0]") or {}).get("loaded", {}).get("at")
    trace = page.evaluate("window.__cutoffTrace") or []
    page.evaluate("window.__cutoffTrace = null")
    if at is None or len(trace) < 10:
        failures.append(f"{v['id']}: no cutoff trace through the landing ({len(trace)} samples, at {at})")
        return False
    old, new = trace[0][1], trace[-1][1]
    if abs(new - old) / old < 0.05 or trace[0][0] > at - 0.05 or trace[-1][0] < at + 0.1:
        return False
    before = [hz for t, hz in trace if t <= at - 0.01]
    after = [hz for t, hz in trace if t >= at + 0.06]
    if not before or not after:
        failures.append(f"{v['id']}: cutoff trace misses the bar line at {at:.3f}")
        return True
    if abs(before[-1] - old) / old > 0.01:
        failures.append(f"{v['id']}: synth cutoff {before[-1]:.0f} Hz 10 ms before the bar line, expected the old {old:.0f} Hz (changed early)")
    if abs(after[0] - new) / new > 0.02:
        failures.append(f"{v['id']}: synth cutoff {after[0]:.0f} Hz 60 ms after the bar line, expected the new {new:.0f} Hz")
    return True


def load_vibe_and_check(page, failures: list, v: dict, how: str) -> bool:
    """After a vibe was asked for mid-bar: it waits for the bar line, then lands whole on it."""
    E = "window.__groovebox"
    pend = page.evaluate(f"{E}.pendingLoad()")
    if not pend or pend.get("style") != v["id"]:
        failures.append(f"{v['id']} ({how}): not queued for the bar line (pending {pend})")
    if page.evaluate(f"{E}.getSong().style") == v["id"] and pend:
        failures.append(f"{v['id']} ({how}): loaded before the bar line")
    if pend and "pending" not in (page.get_attribute("#vibe-open", "class") or ""):
        failures.append(f"{v['id']} ({how}): the vibe control does not show it as next bar")
    if not wait_for(page, f"{E}.getSong().style === {v['id']!r}", 10.0):
        failures.append(f"{v['id']} ({how}): did not land")
        return False
    time.sleep(0.4)  # the scheduler runs a look-ahead before what is heard
    landed = page.evaluate(f"{E}.landed.slice(-1)[0]")
    if not landed or (landed.get("loaded") or {}).get("style") != v["id"] or landed["pending"]["section"] != v["start"]:
        failures.append(f"{v['id']} ({how}): not landed on a bar line as a whole song: {landed}")
    if page.evaluate(f"{E}.bpm") != v["bpm"] or page.evaluate(f"{E}.position().section") != v["start"]:
        failures.append(f"{v['id']} ({how}): plays at {page.evaluate(f'{E}.bpm')} bpm in section {page.evaluate(f'{E}.position().section')}")
    return True


def walk_p3(page, failures: list, half: int) -> None:
    """P3: every vibe loads from the picker mid-jam, lands on the bar line as a new song, and plays every instrument
    audibly in its groove section; the arrows step to the next vibe from the next bar. F7: Signature loads from the bag
    and every one of its sections sounds (walk_signature_bag)."""
    E = "window.__groovebox"
    if page.locator("#take-close").count():
        page.click("#take-close")
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    if not page.evaluate(f"{E}.playing"):
        page.click("#play")
        wait_for(page, f"{E}.playing", 3.0)
    check_osc_probe(page, failures)
    before = page.evaluate("window.__keeper.list().then(l => l.length)")
    vibes = page.evaluate("window.__vibes")
    timed = 0
    fx_rates = 0
    mine = vibes[:13] if half == 1 else vibes[13:]
    for v in mine:
        page.click("#new-jam")
        wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
        page.evaluate(CUTOFF_TRACE, "synth")
        page.click(f'[data-vibe="{v["id"]}"]')
        wait_for(page, f"!!{E}.pendingLoad() || {E}.getSong().style === {v['id']!r}", 2.0)
        wait_for(page, "!document.querySelector('.vpick')", 2.0)
        if page.locator(".vpick").count():
            failures.append(f"{v['id']}: the picker stayed open after a tap")
            page.keyboard.press("Escape")
        if not load_vibe_and_check(page, failures, v, "picker"):
            page.evaluate("window.__cutoffTrace = null")
            continue
        if check_landing_cutoff(page, failures, v):
            timed += 1
        # P9: the vibe's effect slots play as its song sets them.
        fst = page.evaluate(f"{E}.fxState()")
        song_fx = page.evaluate(f"{E}.getFx()")
        playing = {i: [(x["effect"], x["on"]) for x in fst["slots"][i]] for i in LAYERS}
        wanted = {i: [(x["effect"], x["on"]) for x in song_fx[i]] for i in LAYERS}
        if playing != wanted:
            failures.append(f"{v['id']}: the effect slots playing {playing} are not the vibe's {wanted}")
        # P9 review S2: its synced effects run at its tempo.
        fx_rates += check_fx_tempo(page, failures, f"{v['id']} at {v['bpm']} bpm")
        bar_s = 4 * 60 / v["bpm"]
        # P8 review S2: each instrument's own sound over two bars, its mean (a held DC level) taken out: it must
        # sound above -60 dB and most of the windows that sound must hold a tone (a frozen oscillator does not).
        quiet, frozen = [], []
        tones = tone_check(page, bar_s)
        for inst in LAYERS:
            t = tones[inst]
            if t["top"] < -60:
                quiet.append(f"{inst} {t['top']:.1f} dB")
            elif t["tonal"] < TONAL_SHARE * t["sounding"]:
                frozen.append(f"{inst} {t['tonal']} of {t['sounding']}")
        if quiet:
            failures.append(f"{v['id']}: silent in its groove section: {', '.join(quiet)}")
        if frozen:
            failures.append(f"{v['id']}: sound without a tone (a frozen oscillator's DC level) in its groove section, windows with a tone: {', '.join(frozen)}")
        bad = (f"SILENT {', '.join(quiet)} " if quiet else "") + (f"NO TONE {', '.join(frozen)}" if frozen else "")
        print(f"vibe {v['name']}: landed on the bar at {v['bpm']} bpm, " + (bad or "every instrument audible with a tone ("
              + ", ".join(f"{i} {tones[i]['tonal']}/{tones[i]['sounding']}" for i in LAYERS) + ")"))
    if timed < 3:
        failures.append(f"the synth cutoff was checked across only {timed} vibe landings, expected at least 3")
    print(f"vibe landings: synth cutoff old before the bar line, new after it, on {timed} landings; synced effect rates at the vibe's tempo checked: {fx_rates}")
    after = page.evaluate("window.__keeper.list().then(l => l.length)")
    if after != before + len(mine):
        failures.append(f"each vibe should be a new song kept in Songs: {before} songs before, {after} after {len(mine)} vibes")
    if half == 1:
        return
    # The arrows: the next vibe from the next bar line; the middle opens the picker.
    wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
    page.click("#vibe-next")
    wait_for(page, f"!!{E}.pendingLoad()", 2.0)
    load_vibe_and_check(page, failures, vibes[0], "next arrow")
    wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
    page.click("#vibe-prev")
    wait_for(page, f"!!{E}.pendingLoad()", 2.0)
    load_vibe_and_check(page, failures, vibes[-1], "previous arrow")
    page.click("#vibe-open")
    if not page.locator(".vpick").count():
        failures.append("the vibe control's middle did not open the picker")
    else:
        # F1: the picker is a sheet; a tap outside it closes it.
        page.mouse.click(10, 10)
        if not wait_for(page, "!document.querySelector('.vpick')", 2.0):
            failures.append("a tap outside the picker did not close it")
    check_sizes(page, "simple play with the vibe control", failures)
    print("vibe arrows: next and previous landed on the bar")
    walk_signature_bag(page, failures, vibes)


# F7 (spec 10.2): what each of Signature's sections plays, by name.
SIGNATURE_SECTIONS = {
    "Intro": ["layer1", "layer2"],
    "Groove": ["drums", "bass", "synth", "layer1", "layer2"],
    "Break": ["bass", "synth", "layer1", "layer2"],
    "Outro": ["drums", "layer2"],
}


def walk_signature_bag(page, failures: list, vibes: list) -> None:
    """F7 review B1: Signature loads from the bag (the dice, the bag seeded in local storage so the draw is Signature)
    and every section sounds: each section in turn from the next bar line, four bars of each instrument it has on, a
    tone and above -60 dB. Morph is switched off for the walk so an instrument it drops for a while is not read as
    silence (Morph's own walk is the morph part's). Then the last vibe of the picker walk is loaded again, so P4's walk
    starts where it did."""
    E = "window.__groovebox"
    sig = next((v for v in vibes if v["id"] == "signature"), None)
    if not sig:
        return failures.append("Signature is not among the vibes")
    page.evaluate("(k) => localStorage.setItem(k, JSON.stringify({ seed: 7, bag: ['signature'], last: null, lastLaunch: null }))",
                  "groovebox.vibeBag")
    wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
    page.click("#vibe-dice")
    if not wait_for(page, f"!!{E}.pendingLoad() || {E}.getSong().style === 'signature'", 2.0):
        return failures.append("Signature from the bag: the dice queued nothing")
    pend = page.evaluate(f"{E}.pendingLoad()")
    if not pend or pend.get("style") != "signature":
        failures.append(f"Signature from the bag: the dice did not queue Signature for the bar line (pending {pend})")
    if not wait_for(page, f"{E}.getSong().style === 'signature'", 10.0):
        return failures.append("Signature from the bag: did not land")
    time.sleep(0.4)  # the scheduler runs a look-ahead before what is heard
    # The bag rolls a bpm inside the vibe's range in the same draw (spec 10.1), so the range, not the default bpm.
    landed = page.evaluate(f"{E}.landed.slice(-1)[0]")
    if not landed or (landed.get("loaded") or {}).get("style") != "signature" or landed["pending"]["section"] != sig["start"]:
        failures.append(f"Signature from the bag: not landed on a bar line as a whole song: {landed}")
    lo, hi = sig["range"]
    bpm = page.evaluate(f"{E}.bpm")
    if not lo <= bpm <= hi or page.evaluate(f"{E}.position().section") != sig["start"]:
        failures.append(f"Signature from the bag: plays at {bpm} bpm (range {lo} to {hi}) in section "
                        f"{page.evaluate(f'{E}.position().section')}, expected {sig['start']}")
    left = page.evaluate("JSON.parse(localStorage.getItem('groovebox.vibeBag'))")
    if (left or {}).get("last") != "signature":
        failures.append(f"Signature from the bag: the bag's state after the draw is {left}")
    page.evaluate(f"{E}.setMorph({{on: false}})")
    bar = 4 * 60 / page.evaluate(f"{E}.bpm")
    names = [x["name"] for x in page.evaluate(f"{E}.getSong().sections")]
    if names != list(SIGNATURE_SECTIONS):
        failures.append(f"Signature's sections are {names}, expected {list(SIGNATURE_SECTIONS)}")
    said = []
    for i, name in enumerate(names):
        want = SIGNATURE_SECTIONS.get(name, [])
        on = [k for k in LAYERS if page.evaluate(f"{E}.getSong().sections[{i}].on[{k!r}]")]
        if on != want:
            failures.append(f"Signature {name}: plays {on}, expected {want}")
        if page.evaluate(f"{E}.position().section") != i:
            wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
            page.evaluate(f"{E}.switchSection({i})")
            if not wait_for(page, f"{E}.position().section === {i}", 2 * bar + 2.0):
                failures.append(f"Signature {name}: section {i} never started")
                continue
        time.sleep(0.4)  # the scheduler runs a look-ahead before what is heard
        tones = page.evaluate(TONAL, [on, 4 * bar + 0.3, TONE_CROSSINGS]) if on else {}
        quiet = [f"{k} {tones[k]['top']:.1f} dB" for k in on if tones[k]["top"] < -60]
        frozen = [f"{k} {tones[k]['tonal']} of {tones[k]['sounding']}" for k in on
                  if tones[k]["top"] >= -60 and tones[k]["tonal"] < TONAL_SHARE * tones[k]["sounding"]]
        if quiet:
            failures.append(f"Signature from the bag, {name}: silent: {', '.join(quiet)}")
        if frozen:
            failures.append(f"Signature from the bag, {name}: sound without a tone, windows with a tone: {', '.join(frozen)}")
        said.append(f"{name} " + (", ".join(f"{k} {tones[k]['tonal']}/{tones[k]['sounding']}" for k in on) or "nothing on"))
    print(f"Signature from the bag (dice): landed on the bar at {bpm} bpm (range {lo} to {hi}); every section audible with a tone: " + "; ".join(said))
    # Back to where the picker walk left the jam.
    last = vibes[-1]
    wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
    page.click("#vibe-open")
    if wait_for(page, "!!document.querySelector('.vpick')", 2.0):
        page.click(f'[data-vibe="{last["id"]}"]')
        wait_for(page, f"!!{E}.pendingLoad() || {E}.getSong().style === {last['id']!r}", 2.0)
        load_vibe_and_check(page, failures, last, "picker, after the bag")
    else:
        failures.append("the vibe control did not open the picker after Signature's sections")


# What Simple Chords must not show (P4 Done when: no scale or degree name). Scale names and the mood words that
# are not also a feel or part of a vibe or card name ("Warm", "Dark", "Deep" and "House" are; they are checked
# by the mood's own words "Major", "Minor" and "Sad"); roman numerals, either case, with or without a degree sign;
# note names as words.
NO_THEORY = [
    re.compile(r"\b(major|minor|ionian|dorian|phrygian|lydian|mixolydian|aeolian|locrian|pentatonic|scale|degree|key)\b", re.I),
    re.compile(r"\bSad\b"),
    re.compile(r"(?<![\w-])(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)°?(?![\w-])"),
    re.compile(r"(?<![\w-])[A-G][#b♯♭]?(?![\w-])"),
]


def theory_words(text: str) -> list:
    return sorted({m.group(0) for r in NO_THEORY for m in r.finditer(text)})


def walk_p4(page, failures: list) -> None:
    """P4: Simple Chords while playing. Every feel shows four cards for the vibe; a tapped card plays from the next
    bar line (mood and chords together, nothing before it), and is then shown playing; a card tapped twice cancels;
    More chords turns the page; the vibe button borrows another vibe's cards and loads nothing; Lower and Higher
    move the key; Advanced shows the progression as ordinary chords."""
    E = "window.__groovebox"
    page.click('[data-appmode="simple"]')
    if not page.evaluate(f"{E}.playing"):
        page.click("#play")
        wait_for(page, f"{E}.playing", 3.0)
    page.click('[data-tab="chords"]')
    feels = page.eval_on_selector_all("[data-feel]", "els => els.map(e => e.dataset.feel)")
    if feels != ["bright", "warm", "dreamy", "dark", "tense", "uplifting"]:
        failures.append(f"Simple Chords shows the feels {feels}")
    style = page.evaluate(f"{E}.getSong().style")
    landings = 0
    for feel in feels:
        page.click(f'[data-feel="{feel}"]')
        bad = theory_words(page.inner_text(".chordtab.simple"))
        if bad:
            failures.append(f"Simple Chords ({feel}) shows scale or degree words: {bad}")
        cards = page.eval_on_selector_all("[data-prog]", "els => els.map(e => e.dataset.prog)")
        if len(cards) != 4:
            failures.append(f"{style}/{feel}: {len(cards)} cards, not four")
            continue
        free = [c for c in cards if "playing" not in (page.get_attribute(f'[data-prog="{c}"]', "class") or "")]
        if not free:
            failures.append(f"{style}/{feel}: every card shows playing")
            continue
        card = free[0]
        sec = page.evaluate(f"{E}.position().section")
        wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
        before = page.evaluate(f"JSON.stringify([{E}.getSong().mood, {E}.getSong().sections[{sec}].chords])")
        bar = page.evaluate(f"{E}.position().bar")
        page.click(f'[data-prog="{card}"]')
        want = page.evaluate(f"{E}.pending().chords")
        if not want:
            failures.append(f"{style}/{feel}: tapping card {card} queued nothing")
            continue
        if "pending" not in (page.get_attribute(f'[data-prog="{card}"]', "class") or ""):
            failures.append(f"{style}/{feel}: card {card} not shown as Next bar")
        if page.evaluate(f"JSON.stringify([{E}.getSong().mood, {E}.getSong().sections[{sec}].chords])") != before:
            failures.append(f"{style}/{feel}: card {card} changed the chords before the bar line")
        if not wait_for(page, f"!{E}.pending().chords", 6.0):
            failures.append(f"{style}/{feel}: card {card} did not land")
            continue
        last = page.evaluate(f"{E}.landed.slice(-1)[0]")
        got = page.evaluate(f"[{E}.getSong().mood, {E}.getSong().sections[{sec}].chords]")
        if not last or not last["pending"].get("chords") or last["bar"] != bar + 1:
            failures.append(f"{style}/{feel}: card {card} did not land on the next bar line ({bar} -> {last})")
        elif got != [want["mood"], want["chords"]]:
            failures.append(f"{style}/{feel}: card {card} landed as {got}, not {want}")
        else:
            landings += 1
        wait_for(page, f"{E}.position().bar > {bar + 1}", 6.0)
        if "playing" not in (page.get_attribute(f'[data-prog="{card}"]', "class") or ""):
            failures.append(f"{style}/{feel}: card {card} is not shown playing after it landed")
        check_sizes(page, f"simple chords {feel}", failures)
    print(f"Simple Chords ({style}): {landings} of {len(feels)} cards landed on the next bar line, one per feel")
    lvl = solo_bar(page, "synth", 4 * 60 / page.evaluate(f"{E}.bpm"))
    if lvl < -60:
        failures.append(f"the synth is silent on a card's progression ({lvl:.1f} dB)")

    # Tapped twice before the bar line: cancelled, nothing lands.
    wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
    cards = page.eval_on_selector_all("[data-prog]:not(.playing)", "els => els.map(e => e.dataset.prog)")
    sec = page.evaluate(f"{E}.position().section")
    before = page.evaluate(f"JSON.stringify({E}.getSong().sections[{sec}].chords)")
    page.click(f'[data-prog="{cards[0]}"]')
    page.click(f'[data-prog="{cards[0]}"]')
    if page.evaluate(f"{E}.pending().chords"):
        failures.append("a card tapped twice before the bar line is still queued")
    bar = page.evaluate(f"{E}.position().bar")
    wait_for(page, f"{E}.position().bar > {bar + 1}", 6.0)
    if page.evaluate(f"JSON.stringify({E}.getSong().sections[{sec}].chords)") != before:
        failures.append("a cancelled card changed the chords")

    # More chords: the next four, wrapping back to the first page.
    first = page.eval_on_selector_all("[data-prog]", "els => els.map(e => e.dataset.prog)")
    of = page.get_attribute("#chord-more", "data-page-of")
    pages = int(of.split("/")[1])
    seen = {tuple(first)}
    for _ in range(pages):
        page.click("#chord-more")
        seen.add(tuple(page.eval_on_selector_all("[data-prog]", "els => els.map(e => e.dataset.prog)")))
    again = page.eval_on_selector_all("[data-prog]", "els => els.map(e => e.dataset.prog)")
    if pages > 1 and len(seen) != pages:
        failures.append(f"More chords showed {len(seen)} different pages, not {pages}")
    if again != first:
        failures.append("More chords did not wrap back to the first page")
    print(f"More chords: {pages} pages, wraps")

    # Borrow another vibe's chords: the cards change, nothing loads.
    vibes = page.evaluate("window.__vibes")
    other = next(v for v in vibes if v["id"] != style)
    page.click("#chord-vibe")
    if not page.locator(f'[data-borrow="{other["id"]}"]').count():
        failures.append("the vibe button in the Chords title did not open the vibe picker")
    else:
        check_sizes(page, "borrow picker", failures)
        # P8 review M3: the borrow picker's tiles too, every vibe at 48 px or more on one screen at 360 x 640.
        page.set_viewport_size({"width": 360, "height": 640})
        time.sleep(0.15)
        tiles = page.evaluate("""() => [...document.querySelectorAll('[data-borrow]')].filter((t) => t.id !== 'borrow-own')
          .map((t) => { const b = t.getBoundingClientRect(); return { id: t.dataset.borrow, hgt: b.height, bottom: b.bottom }; })""")
        if sorted(t["id"] for t in tiles) != sorted(v["id"] for v in vibes):
            failures.append(f"borrow picker at 360 x 640: tiles {[t['id'] for t in tiles]}, expected every vibe")
        low = [f"{t['id']} {t['hgt']:.1f}" for t in tiles if t["hgt"] < 47.99]
        if low:
            failures.append(f"borrow picker at 360 x 640: tiles under 48 px tall: {low}")
        if any(t["bottom"] > 640.5 for t in tiles):
            failures.append("borrow picker at 360 x 640: a tile is off the screen")
        check_sizes(page, "borrow picker at 360 x 640", failures)
        print(f"borrow picker at 360 x 640: {len(tiles)} tiles, lowest {min(t['hgt'] for t in tiles):.1f} px")
        # F7 review N6: "This jam's vibe" (two stacked lines in a half-width cell) fits its text at 360 x 640: no
        # line wraps, clips or overflows the cell.
        own = page.evaluate("""() => { const b = document.querySelector('#borrow-own'); if (!b) return null;
          const r = b.getBoundingClientRect(), bad = [];
          if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) bad.push(`cell ${b.scrollWidth}x${b.scrollHeight} > ${b.clientWidth}x${b.clientHeight}`);
          for (const c of b.children) { const q = c.getBoundingClientRect();
            if (c.scrollWidth > c.clientWidth + 1) bad.push(`${c.tagName} overflows ${c.scrollWidth} > ${c.clientWidth}`);
            const rg = document.createRange(); rg.selectNodeContents(c);
            const tops = new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top)));
            if (tops.size > 1) bad.push(`${c.tagName} wraps onto ${tops.size} lines`);
            if (q.left < r.left - 0.5 || q.right > r.right + 0.5 || q.top < r.top - 0.5 || q.bottom > r.bottom + 0.5) bad.push(`${c.tagName} outside the cell`); }
          return { text: [...b.children].map((c) => c.textContent).join(' / '), bad }; }""")
        if not own:
            failures.append("borrow picker at 360 x 640: no This jam's vibe cell")
        elif own["bad"]:
            failures.append(f"borrow picker at 360 x 640: This jam's vibe ({own['text']}) does not fit its text: {own['bad']}")
        else:
            print(f"borrow picker at 360 x 640: This jam's vibe ({own['text']}) fits its text")
        page.set_viewport_size({"width": 390, "height": 844})
        time.sleep(0.15)
        page.click(f'[data-borrow="{other["id"]}"]')
        if page.evaluate(f"{E}.pendingLoad()") or page.evaluate(f"{E}.getSong().style") != style:
            failures.append("borrowing a vibe's chords loaded the vibe")
        if other["name"].lower() not in page.inner_text("#chord-vibe").lower():
            failures.append(f"the vibe button does not name the borrowed vibe: {page.inner_text('#chord-vibe')!r}")
        page.click("#chord-vibe")
        page.click("#borrow-own")
        print(f"borrowed {other['name']}'s chords without loading it, then went back")

    # Lower and Higher: a semitone each way, at once.
    names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    key = page.evaluate(f"{E}.getSong().key")
    page.click('[data-transpose="1"]')
    up = page.evaluate(f"{E}.getSong().key")
    page.click('[data-transpose="-1"]')
    back = page.evaluate(f"{E}.getSong().key")
    if up != names[(names.index(key) + 1) % 12] or back != key:
        failures.append(f"Higher then Lower moved the key {key} -> {up} -> {back}")

    # Advanced shows the progression as ordinary chords.
    sec = page.evaluate(f"{E}.position().section")
    n = page.evaluate(f"{E}.getSong().sections[{sec}].chords.length")
    page.click('[data-appmode="advanced"]')
    shown = page.locator("[data-seq]").count()
    if shown != n:
        failures.append(f"Advanced shows {shown} chords of the card's {n}")
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')


# P7: the cost of everything on. The scene the base had (every instrument on, synth held, Layer 1 arp, Layer 2
# pad, drive, saturation and both sends up) plus, where the engine has them, every P7 addition (Perc and Shaker
# with hat rolls, FM and noise waves, the synced filter LFO, the drone with swoop and slow drift, the air layer,
# a 20 s reverb, the lo-fi master). Read from Chrome's trace of the audio thread: load is the share of wall time
# spent rendering; the worst stall is the longest single render callback against the callback's period.
COST_SCENE = """async (extras) => {
  const e = window.__groovebox;
  const s = e.getSong();
  const sec = e.position().section;
  for (const id of ['drums', 'bass', 'synth', 'layer1', 'layer2']) if (!s.sections[sec].on[id]) e.toggleInstrumentInPlaying(id);
  e.setSynthRhythm(sec, 'sustained');
  e.setLayerMode(sec, 'layer1', 'arp');
  e.setLayerMode(sec, 'layer2', 'pad');
  e.setArp(sec, 'layer1', { rate: 1, octaves: 3 });
  for (const id of ['bass', 'synth', 'layer1', 'layer2']) { e.setParam(id, 'drive', 0.5); e.setParam(id, 'delay', 0.5); e.setParam(id, 'reverb', 0.5); }
  e.setMix('saturation', 0.5);
  // P9: "fx" in the list switches on all ten effect slots in turn (two per instrument, ten of the twelve effects; Pan
  // and Gate, the cheapest, are left out): under the app's cap the last six stay on. "all" is every P7 addition.
  // "fx10" lifts the app's cap of six active slots first, so all ten play (the measure that set the cap).
  if (extras && extras !== true && extras.includes('fx10') && e.fxCapForCost) e.fxCapForCost(10);
  if (extras && extras !== true && (extras.includes('fx') || extras.includes('fx10')) && e.setFx) {
    const pick = { drums: ['crush', 'echo'], bass: ['fuzz', 'phaser'], synth: ['chorus', 'shifter'], layer1: ['flanger', 'vowel'], layer2: ['ring', 'tremolo'] };
    for (const [id, fx] of Object.entries(pick)) fx.forEach((f, i) => e.setFx(id, i, { effect: f, on: true }));
  }
  // P9 review S1: "fx1:<effect>" switches one effect on (Synth's slot 1), to rank the effects by cost; "fx6max" the
  // six heaviest by that ranking (FX_HEAVIEST in tools/smoke.py), two per instrument at most.
  const one = extras && extras !== true ? extras.find((x) => x.startsWith('fx1:')) : null;
  if (one && e.setFx) e.setFx('synth', 0, { effect: one.slice(4), on: true });
  if (extras && extras !== true && extras.includes('fx6max') && e.setFx) {
    const heavy = %s;
    const ids = ['drums', 'bass', 'synth', 'layer1', 'layer2'];
    heavy.forEach((f, n) => e.setFx(ids[Math.floor(n / 2)], n %% 2, { effect: f, on: true }));
  }
  if (!extras || !e.p7) return false;
  const all = extras === true || extras.includes('all');
  const want = (k) => all || extras.includes(k);
  if (want('drums')) { e.setDrumPreset(sec, 'trap'); for (const k of [3, 6, 11, 14]) e.toggleDrumStep(sec, 'perc', k, true); }
  if (want('fm')) e.setParam('synth', 'wave', 'fm');
  if (want('noise')) e.setParam('layer1', 'wave', 'noise');
  if (want('lfo')) e.setParam('bass', 'lfoDepth', 0.7);
  if (want('drone')) { e.setLayerMode(sec, 'layer2', 'drone'); e.setPad(sec, 'layer2', { swoop: 0.5 }); }
  if (want('drift')) for (const id of ['synth', 'layer1', 'layer2']) e.setParam(id, 'drift', 0.8);
  if (want('air')) e.setMix('air', 0.6);
  if (want('reverb')) e.setMix('reverbDecay', 20);
  if (!all && extras.includes('reverb8')) e.setMix('reverbDecay', 8);
  if (!all && extras.includes('reverb12')) e.setMix('reverbDecay', 12);
  if (want('lofi')) e.setMix('lofi', 1);
  return true;
}"""
# P9 review S1: the six heaviest effects, by a one-at-a-time measure (tools/cost.py dist 3 all,fx1:<effect>, 24 Nov
# 2026: each adds 0 to 1.5 points over 64.7%, inside the measure's spread; these six had the highest medians).
FX_HEAVIEST = ["shifter", "flanger", "tremolo", "vowel", "crush", "pan"]
COST_SCENE = COST_SCENE % json.dumps(FX_HEAVIEST)



def trace_audio(browser, page, during) -> list:
    """The audio thread's render callbacks traced while `during()` runs."""
    import json as _json
    import tempfile
    path = os.path.join(tempfile.mkdtemp(), "trace.json")
    browser.start_tracing(page=page, path=path, categories=["webaudio"])
    during()
    browser.stop_tracing()
    data = _json.load(open(path))
    ev = data["traceEvents"] if isinstance(data, dict) else data
    return [x for x in ev if x.get("name") == "AudioDestination::Render" and x.get("ph") == "X"]


def tail_drag(page) -> None:
    """P7 review E2: the Tail dial dragged from 20 s down to 4 s, 19 moves 0.35 s apart (each builds a reverb)."""
    for i in range(19):
        page.evaluate("(v) => window.__groovebox.setMix('reverbDecay', v)", 20 - 16 * i / 18)
        time.sleep(0.35)
    time.sleep(1.0)


def measure_cost(browser, page, label: str, extras, drag: bool = False) -> dict:
    """Play the cost scene for six seconds under Chrome's webaudio trace and read the audio thread's load. With
    `drag`, the trace covers a drag of the Tail dial instead (P7 review E2)."""
    had = page.evaluate(COST_SCENE, extras)
    time.sleep(3.0)  # every change has landed and the reverb has been built
    renders = trace_audio(browser, page, (lambda: tail_drag(page)) if drag else (lambda: time.sleep(6.0)))
    out = {"label": label, "extras": had, "callbacks": len(renders)}
    if len(renders) > 2:
        t0 = min(x["ts"] for x in renders)
        t1 = max(x["ts"] + x["dur"] for x in renders)
        busy = sum(x["dur"] for x in renders)
        starts = sorted(x["ts"] for x in renders)
        period = (starts[-1] - starts[0]) / (len(starts) - 1)
        out.update(load=100.0 * busy / (t1 - t0), worst_ms=max(x["dur"] for x in renders) / 1000.0, period_ms=period / 1000.0,
                   mean_ms=busy / len(renders) / 1000.0)
    print(f"cost {label}: audio load {out.get('load', float('nan')):.1f}%, worst stall {out.get('worst_ms', float('nan')):.2f} ms "
          f"(callback every {out.get('period_ms', float('nan')):.2f} ms, mean {out.get('mean_ms', float('nan')):.2f} ms), "
          f"{out['callbacks']} callbacks, P7 additions {'on' if had else 'absent'}")
    return out



def master_switches(page, failures: list, st) -> float:
    """P7's master switches (lo-fi, air, reverb 20 s), P9 review E3: judged on the master output with only a steady
    sine in it (the probe through Layer 2, loud enough that the lo-fi's 8-bit staircase is small beside it; the pump
    off), so the reference is the sine's, not the groove's. Each is switched as shipped (must not click) and stepped
    (fxHardSwitch). The lo-fi's stepped switch must be caught: at 62.5 Hz its 8 ms delay puts its sound half a cycle
    from the dry one, so a step is most of the peak. The air's and the reverb's stepped switches are counted, not
    judged: the air steps the level of a quiet noise, whose onset is no larger a jump than the noise's own, and the
    reverb swaps the input of two reverbs, whose output a step at the input cannot step. Returns the largest shipped
    jump against its own reference."""
    E = "window.__groovebox"
    pump = page.evaluate(f"{E}.getMix().pump")
    page.evaluate(f"{E}.setMix('pump', 0)")
    page.evaluate(f"{E}.fxProbe({MASTER_PROBE_HZ}, ['layer2'], 1)")
    time.sleep(1.5)
    base = steady_jumps(page, "master", 1.5)
    worst = 0.0
    report = []
    for name, on, off, running in [
        ("lo-fi", f"{E}.setMix('lofi', 1)", f"{E}.setMix('lofi', 0)", lambda s: s["lofi"]),
        ("air", f"{E}.setMix('air', 1)", f"{E}.setMix('air', 0)", lambda s: s["air"]),
        ("reverb 20 s", f"{E}.setMix('reverbDecay', 20)", f"{E}.setMix('reverbDecay', 1.9)", lambda s: s["reverbDecay"] > 19),
    ]:
        read_jumps(page, "master")
        page.evaluate(on)
        time.sleep(1.2)
        r_on = read_jumps(page, "master")
        wet = steady_jumps(page, "master", 1.0)
        ref = max(base, wet)
        worst = max(worst, check_continuity(page, "master", ref, f"P7: {name} on", failures, r_on))
        if not running(st()):
            failures.append(f"P7: {name} is not running when switched on")
        read_jumps(page, "master")
        page.evaluate(off)
        time.sleep(1.2)
        worst = max(worst, check_continuity(page, "master", ref, f"P7: {name} off", failures))
        if running(st()):
            failures.append(f"P7: {name} still runs when switched off")
        time.sleep(0.5)
        page.evaluate(f"{E}.fxHardSwitch(true)")
        n = 0
        for i in range(8):
            read_jumps(page, "master")
            page.evaluate(on if i % 2 == 0 else off)
            time.sleep(0.6)
            if check_continuity(page, "master", ref, "", []) > CLICK_FACTOR:
                n += 1
        page.evaluate(f"{E}.fxHardSwitch(false)")
        time.sleep(0.6)
        report.append(f"{name} {n} of 8")
        if name == "lo-fi" and n < 6:
            failures.append(f"P7: the master click check caught only {n} of 8 stepped {name} switches")
    page.evaluate(f"{E}.fxProbe(null)")
    page.evaluate(f"{E}.setMix('pump', {pump})")
    print(f"P7 master switches on a {MASTER_PROBE_HZ} Hz sine alone (reference {base:.4f}): largest shipped jump {worst:.2f} times "
          f"its own reference; stepped switches caught: {', '.join(report)}")
    return worst


def walk_p7(page, failures: list) -> None:
    """P7 (spec 8.7, 8.10), on the first song's groove while playing: each addition is audible or running when on and
    stops when off; switching each while a steady drone sounds makes no click (level continuity, on the layer and on
    the master output); the drone holds, glides at chord changes and stays inside the voice cap."""
    E = "window.__groovebox"
    page.evaluate("(s) => window.__groovebox.loadSong(s)", FIRST_SONG[0])
    if not page.evaluate(f"{E}.playing"):
        page.click("#play")
    page.evaluate(f"{E}.switchSection(1)")
    wait_for(page, f"{E}.position().section === 1", 4.0)
    sec = 1
    st = lambda: page.evaluate(f"{E}.p7State()")  # noqa: E731
    # Perc and Shaker alone: the four G1 voices at level 0, Afro's perc and shaker still sound.
    page.evaluate(f"{E}.setDrumPreset({sec}, 'afro')")
    page.evaluate("()=>{for(const v of ['kick','clap','hat','open'])window.__groovebox.setParam('drums', v+'Level', 0)}")
    lvl = solo_level(page, "drums", settle=1.0)
    print(f"P7 Perc and Shaker alone: {lvl:.1f} dB")
    if lvl < -60:
        failures.append(f"P7: Perc and Shaker are silent ({lvl:.1f} dB)")
    # P7 review S4: Perc and Shaker at level 0 read silent, as the four G1 voices do.
    saved = page.evaluate(f"(()=>{{const p={E}.getSong().patches.drums;return {{perc:p.percLevel,shaker:p.shakerLevel}}}})()")
    page.evaluate("()=>{for(const v of ['perc','shaker'])window.__groovebox.setParam('drums', v+'Level', 0)}")
    gone = solo_level(page, "drums", settle=1.0)
    print(f"P7 Perc and Shaker at level 0: {gone:.1f} dB")
    if not gone < lvl - 20:
        failures.append(f"P7: Perc and Shaker at level 0 did not go silent ({lvl:.1f} -> {gone:.1f} dB)")
    page.evaluate("(s)=>{for(const v of ['perc','shaker'])window.__groovebox.setParam('drums', v+'Level', s[v])}", saved)
    page.evaluate("()=>{for(const v of ['kick','clap','hat','open'])window.__groovebox.setParam('drums', v+'Level', 1)}")
    page.evaluate(f"{E}.setDrumPreset({sec}, 'trap')")
    # The FM and noise waves sound.
    for inst, wave, mode in [("synth", "fm", None), ("layer1", "noise", "pad"), ("layer1", "fm", "pad")]:
        if mode:
            page.evaluate(f"{E}.setLayerMode({sec}, '{inst}', '{mode}')")
        page.evaluate(f"{E}.setParam('{inst}', 'wave', '{wave}')")
        lvl = solo_level(page, inst, settle=1.0)
        print(f"P7 {inst} {wave} wave: {lvl:.1f} dB")
        if lvl < -60:
            failures.append(f"P7: the {wave} wave on {inst} is silent ({lvl:.1f} dB)")
    page.evaluate(f"{E}.setParam('layer1', 'wave', 'triangle')")
    page.evaluate(f"{E}.setParam('synth', 'wave', 'sawtooth')")
    # A steady drone on Layer 2 (a sine, long notes): the continuity reference.
    page.evaluate(f"{E}.setLayerMode({sec}, 'layer2', 'drone')")
    page.evaluate(f"{E}.setPad({sec}, 'layer2', {{attack: 0.3, release: 2, swoop: 0.3}})")
    page.evaluate(f"{E}.setParam('layer2', 'wave', 'sine')")
    page.evaluate(f"{E}.setChords({sec}, [{{degree: 0, bars: 1}}, {{degree: 3, bars: 1}}])")
    time.sleep(2.5)
    s0 = st()
    if s0["held"]["layer2"] != 2:
        failures.append(f"P7: the drone holds {s0['held']['layer2']} notes, not root and fifth")
    time.sleep(2.5)
    s1 = st()
    if s1["swoops"]["layer2"] <= s0["swoops"]["layer2"]:
        failures.append("P7: the drone did not glide at a chord change")
    lvl = solo_level(page, "layer2", settle=0.5)
    print(f"P7 drone: {s1['held']['layer2']} notes held, {s1['swoops']['layer2']} glides, {lvl:.1f} dB")
    if lvl < -60:
        failures.append(f"P7: the drone is silent ({lvl:.1f} dB)")
    steady = steady_jumps(page, "layer2", 2.0)
    worst = 0.0
    switches = [
        ("drift", "layer2", f"{E}.setParam('layer2', 'drift', 1)", f"{E}.setParam('layer2', 'drift', 0)", lambda s: s["drift"]["layer2"]),
        ("synced LFO", "layer2", f"{E}.setParam('layer2', 'lfoDepth', 1)", f"{E}.setParam('layer2', 'lfoDepth', 0)", lambda s: s["lfo"]["layer2"]),
        ("swoop", "layer2", f"{E}.setPad({sec}, 'layer2', {{swoop: 1}})", f"{E}.setPad({sec}, 'layer2', {{swoop: 0.3}})", None),
        ("fifth", "layer2", f"{E}.setDrone({sec}, 'layer2', {{fifth: false}})", f"{E}.setDrone({sec}, 'layer2', {{fifth: true}})", None),
    ]
    for name, where, on, off, running in switches:
        read_jumps(page, where)
        page.evaluate(on)
        time.sleep(1.2)
        worst = max(worst, check_continuity(page, where, steady, f"P7: {name} on", failures))
        if running and not running(st()):
            failures.append(f"P7: {name} is not running when switched on")
        page.evaluate(off)
        time.sleep(1.2)
        worst = max(worst, check_continuity(page, where, steady, f"P7: {name} off", failures))
        if running and running(st()):
            failures.append(f"P7: {name} still runs when switched off")
    # The master switches (lo-fi, air, reverb), P9 review E3: judged on the master with nothing in it but a steady
    # sine (the probe, through Layer 2's channel), not over the whole groove, whose own jumps hid a click.
    worst = max(worst, master_switches(page, failures, st))
    # P7 review S4: rate changes while the LFO and the drift move, and a mode change away from the drone and back.
    for name, on, change, off in [
        ("LFO rate", f"{E}.setParam('layer2', 'lfoDepth', 1)", [f"{E}.setParam('layer2', 'lfoRate', 0.9)", f"{E}.setParam('layer2', 'lfoRate', 0.3)"], f"{E}.setParam('layer2', 'lfoDepth', 0)"),
        ("drift rate", f"{E}.setParam('layer2', 'drift', 1)", [f"{E}.setParam('layer2', 'driftRate', 1)", f"{E}.setParam('layer2', 'driftRate', 0.2)"], f"{E}.setParam('layer2', 'drift', 0)"),
    ]:
        page.evaluate(on)
        time.sleep(1.2)
        for c in change:
            read_jumps(page, "layer2")
            page.evaluate(c)
            time.sleep(1.2)
            worst = max(worst, check_continuity(page, "layer2", steady, f"P7: {name} change", failures))
        page.evaluate(off)
        time.sleep(1.2)
    page.evaluate(f"{E}.setLayerMode({sec}, 'layer2', 'arp')")
    time.sleep(2.5)
    arp_steady = steady_jumps(page, "layer2", 1.5)
    read_jumps(page, "layer2")
    page.evaluate(f"{E}.setLayerMode({sec}, 'layer2', 'drone')")
    time.sleep(1.5)
    worst = max(worst, check_continuity(page, "layer2", max(steady, arp_steady), "P7: arp -> drone", failures))
    time.sleep(1.5)
    # The drone back: a wave change while it holds (E1). Two changes and a chord change later it still sounds at its
    # level and holds its notes, now on the newest voice set.
    s3 = st()
    before = solo_level(page, "layer2", settle=0.3)
    page.evaluate(f"{E}.setParam('layer2', 'wave', 'triangle')")
    time.sleep(0.8)
    page.evaluate(f"{E}.setParam('layer2', 'wave', 'sine')")
    time.sleep(2.6)
    s4 = st()
    after = solo_level(page, "layer2", settle=0.3)
    print(f"P7 drone over two wave changes and a chord change: {before:.1f} -> {after:.1f} dB, held {s4['held']['layer2']}, "
          f"moved {s4['reholds']['layer2'] - s3['reholds']['layer2']} times, {s4['swoops']['layer2'] - s3['swoops']['layer2']} glides")
    if abs(after - before) > 6:
        failures.append(f"P7: the drone went from {before:.1f} to {after:.1f} dB over two wave changes (E1)")
    if s4["held"]["layer2"] != 2 or s4["reholds"]["layer2"] - s3["reholds"]["layer2"] != 2:
        failures.append(f"P7: after two wave changes the drone holds {s4['held']['layer2']} notes, moved {s4['reholds']['layer2'] - s3['reholds']['layer2']} times (want 2, 2)")
    if s4["swoops"]["layer2"] <= s3["swoops"]["layer2"]:
        failures.append("P7: no chord change reached the drone after two wave changes")
    # Wave changes while it holds, through FM and noise: no click over either wave's own sound. P9 review E3: each
    # is judged, and reported, against its own reference (the larger of the two waves' own jumps); a saw's or a
    # noise's edge is its sound, not a click, so it is never scaled back to the sine's.
    prev = steady_jumps(page, "layer2", 1.0)
    for wave in ["sawtooth", "fm", "noise", "sawtooth"]:
        read_jumps(page, "layer2")
        page.evaluate(f"{E}.setParam('layer2', 'wave', '{wave}')")
        time.sleep(1.2)
        r = read_jumps(page, "layer2")
        new = steady_jumps(page, "layer2", 1.0)
        worst = max(worst, check_continuity(page, "layer2", max(prev, new), f"P7: wave to {wave} while the drone holds", failures, r))
        prev = new
        if wave == "noise" and not st()["breath"]["layer2"]:
            failures.append("P7: the noise wave's breath is not running")
    time.sleep(2.6)  # the pad release (2 s) of the breath
    if st()["breath"]["layer2"]:
        failures.append("P7: the breath noise still runs after the wave left noise")
    page.evaluate(f"{E}.setParam('layer2', 'wave', 'sine')")
    s2 = st()
    # Off costs nothing (P7 review M5): with the LFOs, the drift, the air and the lo-fi off, no LFO source runs and
    # no drift pitch is wired to the voices.
    if s2["lfoSources"] != 0 or any(s2["driftWired"].values()):
        failures.append(f"P7: with every LFO off, {s2['lfoSources']} LFO sources run; drift pitch wired {s2['driftWired']}")
    for inst in ["synth", "layer1", "layer2"]:
        if s2["voices"][inst] > 2 * s2["cap"][inst]:
            failures.append(f"P7: {inst} has {s2['voices'][inst]} voices, over twice its cap of {s2['cap'][inst]} (live and ringing sets)")
    act = page.evaluate(f"{E}.activeVoices('layer2')")
    if act > s2["cap"]["layer2"]:
        failures.append(f"P7: layer2 sounds {act} voices, over its cap {s2['cap']['layer2']}")
    print(f"P7: switches made while a drone sounds; largest jump {worst:.2f} times its own check's reference "
          f"(a click above {CLICK_FACTOR:.1f}); voices {s2['voices']}, caps {s2['cap']}")
    # The breath runs only while the transport plays (P7 review M6).
    page.evaluate(f"{E}.setParam('synth', 'wave', 'noise')")
    time.sleep(0.3)
    if not st()["breath"]["synth"]:
        failures.append("P7: the synth's noise breath is not running while playing")
    page.click("#play")
    time.sleep(1.5)
    if st()["breath"]["synth"]:
        failures.append("P7: the noise breath runs while stopped")
    page.evaluate(f"{E}.setParam('synth', 'wave', 'sawtooth')")


# P9 (spec 8.8): the twelve effects, read from the app so the list is never copied.
FX_NAMES = """() => Object.fromEntries(Object.entries(window.__fx.defs).map(([k, d]) => [k, d.name]))"""
# An effect is audible when the instrument's sound after its slots differs from the sound going in by this much
# (RMS of the difference over RMS of the input, -20 dB). With every slot off the two must be the same (-60 dB).
FX_AUDIBLE = 0.1
FX_BYPASS = 0.001


def fx_diff(page, inst: str, seconds: float = 0.6) -> tuple:
    """The difference ratio and input RMS of one instrument's slots over `seconds` (the first read starts it)."""
    E = "window.__groovebox"
    page.evaluate(f"{E}.fxDiff('{inst}')")
    time.sleep(seconds)
    d = page.evaluate(f"{E}.fxDiff('{inst}')")
    return (d["diff"] / d["ref"] if d["ref"] > 1e-6 else 0.0), d["ref"]


def all_fx_off(page) -> None:
    page.evaluate("""() => { const e = window.__groovebox; for (const id of ['drums', 'bass', 'synth', 'layer1', 'layer2'])
      for (const i of [0, 1]) e.setFx(id, i, { on: false }); }""")


# P9 review E2: the click checks feed every instrument's slots a steady sine (the probe; the instruments' own sound
# is cut from their slots meanwhile), so every instrument has the same clean reference, its own jump 2 pi f / rate of
# its peak. Each effect is checked at knobs that keep its own sound about as smooth as the sine (no staircase, no
# clipped edge, no fast carrier or moving filter), so a step stands out of it, and where a hard switch makes a large
# step: then a stepped switch must be caught and the shipped (ramped) one must not be.
PROBE_HZ = 110.0
MASTER_PROBE_HZ = 62.5
# P10 fix, K1 review S6: each knob is turned this many times and every turn is judged (see fx_click_checks).
KNOB_TURNS = 3

FX_CHECK_KNOBS = {
    "chorus": [1, 0.35, 0],  # an even blend, no depth: two fixed delays
    "phaser": [1, 0, 0],  # an even blend, no depth: fixed allpasses
    "flanger": [1, 0, 0],  # an even blend, the slowest sweep, no feedback
    "fuzz": [0, 0, 1],  # the least drive, the darkest tone, all wet
    "crush": [1, 1, 0.5],  # 12 bits at the top rate (no staircase), half mix (3 dB up)
    "tremolo": [1, 4 / 7, 0],  # full depth, a beat, a sine
    "pan": [1, 4 / 7, 0],  # full depth, a beat, a sine
    "gate": [5 / 7, 1, 0],  # Stab (open one sixteenth in four), full depth, the quickest smooth
    "ring": [1, 0, 0],  # all wet, a 30 Hz carrier, no follow
    "vowel": [1, 0, 0],  # all wet, A, still
    "shifter": [1, 0.5, 0],  # all wet, no shift
    "echo": [1, 0, 0],  # all wet, a sixteenth, no feedback
}
# When a timed switch lands: on a peak of the probe, and where the effect's sound differs from the dry one (Gate on
# a closed sixteenth of Stab, Tremolo low in its cycle, Pan to a side, Ring's carrier away from 1, Flanger's delayed
# sound away from the dry one).
FX_SWITCH_AT = """(a) => {
  const e = window.__groovebox, c = e.fxClock(), spb = 60 / c.bpm;
  const beats = (t) => c.beats + (t - c.now) / spb;
  const x = (t) => Math.sin(2 * Math.PI * a.hz * (t - a.t0));
  // Crush and Shifter open their path 30 ms after a switch on (Effect.startDelay: their worklet starts first).
  const d = a.on && (a.fx === 'crush' || a.fx === 'shifter') ? 0.03 : 0;
  const ok = (t) => {
    if (Math.abs(x(t + d)) < 0.95) return false;
    const b = beats(t);
    if (a.fx === 'gate') { const q = b * 4, s = Math.floor(q) % 4, f = q - Math.floor(q); return s >= 2 && f > 0.2 && f < 0.8; }
    if (a.fx === 'tremolo') return Math.cos(2 * Math.PI * b) < -0.8;
    if (a.fx === 'pan') return Math.abs(Math.cos(2 * Math.PI * b)) > 0.8;
    if (a.fx === 'ring' && !a.on) return Math.sin(2 * Math.PI * 30 * (t - a.tOn)) < -0.6;
    if (a.fx === 'flanger' && !a.on) {
      // Its delay sweeps 3.3 to 10.3 ms from the top of a 0.05 Hz cycle at the switch on: off where wet and dry differ.
      const D = 0.0068 + 0.0035 * Math.cos(2 * Math.PI * 0.05 * (t - a.tOn));
      return Math.abs(0.707 * x(t - D) - 0.293 * x(t)) > 0.3;
    }
    return true;
  };
  let t = c.now + 0.15;
  while (!ok(t) && t < c.now + 4) t += 1 / (64 * a.hz);
  for (const i of a.insts) e.setFx(i, a.slot, { on: a.on }, t);
  return { t, now: c.now };
}"""


def fx_switch_at(page, insts: list, fx: str, on: bool, t0: float, t_on: float, slot: int = 0) -> float:
    """A timed switch of every instrument's slot; waits until it has sounded (an Echo step comes two delays later)
    and returns the audio time it landed."""
    r = page.evaluate(FX_SWITCH_AT, {"insts": insts, "fx": fx, "on": on, "hz": PROBE_HZ, "t0": t0, "tOn": t_on, "slot": slot})
    time.sleep(r["t"] - r["now"] + 0.35)
    return r["t"]


# Item 003: the notes told to each instrument's effects (Ring's Follow), with the audio times at which they start:
# never before 30 ms from now (`soon` in src/engine/fx.ts), so a note that is told late starts late. `false` takes the watch off.
FX_NOTES = """(on) => {
  const g = window.__groovebox.graph;
  delete g.fxNote;
  window.__fxNotes = [];
  if (!on) return;
  const tell = g.fxNote;
  g.fxNote = function (id, hz, time) { window.__fxNotes.push([id, hz, Math.max(time, window.__groovebox.fxClock().now + 0.03)]); return tell.call(this, id, hz, time); };
}"""


# Turns Follow up and reads the jumps in slices of 40 ms for 0.6 s, both by the audio clock (a shorter slice can miss the
# crest of the wave, and its peak is then too low), each with the audio times it lies between.
FOLLOW_TURN = """async (a) => {
  const e = window.__groovebox, all = () => Promise.all(a.ids.map((i) => e.jumps(i))), out = [];
  await all();
  let from = e.fxClock().now;
  const turn = from, told = window.__fxNotes.length, stop = performance.now() + 15000;
  for (const i of a.ids) e.setFx(i, 0, { knobs: a.k });
  while (from < turn + 0.6 && performance.now() < stop) {
    do await new Promise((r) => setTimeout(r, 5)); while (e.fxClock().now < from + 0.04 && performance.now() < stop);
    const asked = e.fxClock().now, jumps = await all();
    out.push([from, e.fxClock().now, jumps.map((j) => [j.jump, j.peak])]);
    from = asked;
  }
  return { turn, told, slices: out, notes: window.__fxNotes, rate: e.info().sampleRate };
}"""


def follow_turn(page, knobs: list, dry: dict, failures: list) -> dict:
    """Ring's Follow turned up (item 003): per instrument, the largest jump over peak of any slice of the turn, each as a
    multiple of what the notes of that slice make by themselves, and no others. The carrier is a sine at the note, so that
    is 2 pi f / rate (the sine of the probe alone, `dry`, where that is more). At the turn the carrier goes to the last note
    told by then (Ring.set in src/engine/fx.ts), then to each note told since. A note counts from 30 ms before its time to
    60 ms after the next one's: the glide between them, and how exactly the page reads the audio clock."""
    r = page.evaluate(FOLLOW_TURN, {"ids": LAYERS, "k": knobs})
    if r["slices"][-1][1] < r["turn"] + 0.6:
        failures.append("P9: ring Follow turned low to high: the audio clock did not go on for 0.6 s, so the turn is not measured")
    out = {}
    for n, i in enumerate(LAYERS):
        if not any(jumps[n][1] > 1e-3 for _start, _end, jumps in r["slices"]):
            failures.append(f"P9: ring Follow turned low to high: no sound on {i}, so the turn is not measured")
        line = [(r["turn"], hz) for id_, hz, _t in r["notes"][: r["told"]] if id_ == i][-1:]
        line += [(max(t, r["turn"]), hz) for id_, hz, t in r["notes"][r["told"]:] if id_ == i]
        ends = [t for t, _hz in line[1:]] + [math.inf]
        worst = 0.0
        for start, end, jumps in r["slices"]:
            jump, peak = jumps[n]
            top = max((hz for (t, hz), e in zip(line, ends) if t - 0.03 <= end and start <= e + 0.06), default=0.0)
            if peak > 1e-3:
                worst = max(worst, jump / peak / max(dry[i], 2 * math.pi * top / r["rate"]))
        out[i] = worst
    return out


def fx_click_checks(page, failures: list, effects: list) -> None:
    """P9 review E2, S4: every effect, on every instrument at once. Stepped switches (fxHardSwitch) must be caught,
    at least 6 of 8 on every instrument, and the shipped ramped ones never; each knob turned low to high, and the slot's
    effect changed while on, make no click either. Each check is judged against its own reference: the larger of the
    sine alone and the effect's steady sound."""
    E = "window.__groovebox"
    cap = page.evaluate(f"{E}.fxState().cap")
    page.evaluate(f"{E}.fxCapForCost(10)")
    all_fx_off(page)
    page.evaluate(FX_NOTES, True)
    time.sleep(0.5)
    t0 = page.evaluate(f"(ids) => {E}.fxProbe({PROBE_HZ}, ids)", LAYERS)["t0"]
    time.sleep(1.0)
    dry = steady_many(page, LAYERS, 1.5)
    stepped: dict = {}
    ramped_clicks = 0
    ramped_worst = 0.0
    knob_worst = 0.0
    change_worst = 0.0
    prev = None
    for fx in effects:
        knobs = FX_CHECK_KNOBS.get(fx)
        if knobs is None:
            failures.append(f"P9: no click-check knobs for {fx}")
            continue
        page.evaluate("(a) => { for (const i of a.ids) window.__groovebox.setFx(i, 0, { effect: a.fx, knobs: a.k, on: false }); }",
                      {"ids": LAYERS, "fx": fx, "k": knobs})
        page.evaluate(f"{E}.fxHardSwitch(false)")
        t_on = fx_switch_at(page, LAYERS, fx, True, t0, 0.0)
        time.sleep(0.3)
        wet = steady_many(page, LAYERS, 1.0)
        ref = {i: max(dry[i], wet[i]) for i in LAYERS}
        counts = {}
        for hard in (False, True):
            page.evaluate(f"{E}.fxHardSwitch({'true' if hard else 'false'})")
            n = {i: 0 for i in LAYERS}
            on = True
            for _ in range(8):
                on = not on
                read_many(page, LAYERS)
                t = fx_switch_at(page, LAYERS, fx, on, t0, t_on)
                if on:
                    t_on = t
                for i, r in read_many(page, LAYERS).items():
                    k = r[2] / ref[i] if ref[i] > 0 else 0.0
                    if k > CLICK_FACTOR:
                        n[i] += 1
                    if not hard:
                        ramped_worst = max(ramped_worst, k)
            counts[hard] = n
        page.evaluate(f"{E}.fxHardSwitch(false)")
        stepped[fx] = counts[True]
        for i in LAYERS:
            if counts[True][i] < 6:
                failures.append(f"P9: the click check caught only {counts[True][i]} of 8 stepped {fx} switches on {i}: it could not see a click")
            if counts[False][i]:
                failures.append(f"P9: {counts[False][i]} of 8 ramped {fx} switches clicked on {i}")
                ramped_clicks += counts[False][i]
        # The slot ends on (8 switches from on). Each knob turned low to high while it plays (S4).
        # P10 fix: some settings move by themselves (an LFO's sweep, Ring's Follow tracking the notes the layer plays,
        # whose carrier, and so the size of the wave's steps, rises with the note), so a turn can land on a high note
        # while the reads round it hold lower ones: 3.6 times in one full smoke run, 1.0 to 1.7 in twenty runs of the
        # check alone. K1 review S6: every one of the TURNS turns is judged, with the same threshold; a knob that
        # clicks above CLICK_FACTOR on any turn on an instrument fails (before K1 it failed only if all three clicked).
        # Item 003: Follow turned up puts the carrier on the arp's notes, 220 to 1568 Hz, and the reads after the turn often
        # held lower ones than the turn: the note's own wave was called a click. So this one knob is read in slices, each
        # judged against its own notes (follow_turn). The factor is the same.
        label_of = lambda k: page.evaluate(f"window.__fx.defs[{fx!r}].knobs[{k}].label")  # noqa: E731
        for k in range(3):
            lo = list(knobs)
            lo[k] = 0.0
            hi = list(lo)
            hi[k] = 1.0
            clicked: set = set()
            seen: dict = {}
            follow = fx == "ring" and k == 2
            than = "its own notes'" if follow else "the steady sound's"
            for _turn in range(KNOB_TURNS):
                page.evaluate("(a) => { for (const i of a.ids) window.__groovebox.setFx(i, 0, { knobs: a.k }); }", {"ids": LAYERS, "k": lo})
                time.sleep(0.4)
                if follow:
                    ratios = follow_turn(page, hi, dry, failures)
                else:
                    # The largest read, not the median (settings that move by themselves).
                    before = steady_many(page, LAYERS, 0.5, "max")
                    read_many(page, LAYERS)
                    page.evaluate("(a) => { for (const i of a.ids) window.__groovebox.setFx(i, 0, { knobs: a.k }); }", {"ids": LAYERS, "k": hi})
                    time.sleep(0.6)
                    turned = read_many(page, LAYERS)
                    after = steady_many(page, LAYERS, 0.5, "max")
                    refs = {i: max(dry[i], before[i], after[i]) for i in LAYERS}
                    ratios = {i: turned[i][2] / refs[i] if refs[i] > 0 else 0.0 for i in LAYERS}
                for i in LAYERS:
                    ratio = ratios[i]
                    seen.setdefault(i, []).append(ratio)
                    if ratio > CLICK_FACTOR:
                        clicked.add(i)
            for i in LAYERS:
                knob_worst = max(knob_worst, max(seen[i]))
                if i in clicked:
                    n = sum(1 for x in seen[i] if x > CLICK_FACTOR)
                    failures.append(f"P9: {fx} {label_of(k)} turned low to high: a click on {i} in {n} of {KNOB_TURNS} turns "
                                    f"({', '.join(f'{x:.1f}' for x in seen[i])} times {than})")
        page.evaluate("(a) => { for (const i of a.ids) window.__groovebox.setFx(i, 0, { knobs: a.k }); }", {"ids": LAYERS, "k": knobs})
        # The slot's effect changed while it is on: a crossfade from the one before (slot 2).
        if prev:
            page.evaluate("(a) => { for (const i of a.ids) window.__groovebox.setFx(i, 1, { effect: a.fx, knobs: a.k, on: true }); }",
                          {"ids": LAYERS, "fx": prev, "k": FX_CHECK_KNOBS[prev]})
            time.sleep(0.6)
            before = steady_many(page, LAYERS, 0.5, "max")
            read_many(page, LAYERS)
            page.evaluate("(a) => { for (const i of a.ids) window.__groovebox.setFx(i, 1, { effect: a.fx, knobs: a.k }); }",
                          {"ids": LAYERS, "fx": fx, "k": knobs})
            time.sleep(0.6)
            changed = read_many(page, LAYERS)
            after = steady_many(page, LAYERS, 0.5, "max")
            for i in LAYERS:
                change_worst = max(change_worst, check_continuity(page, i, max(dry[i], before[i], after[i]), f"P9: {prev} changed to {fx} while on", failures, changed[i]))
            page.evaluate("(ids) => { for (const i of ids) window.__groovebox.setFx(i, 1, { on: false }); }", LAYERS)
        page.evaluate("(ids) => { for (const i of ids) window.__groovebox.setFx(i, 0, { on: false }); }", LAYERS)
        time.sleep(0.4)
        prev = fx
    page.evaluate(FX_NOTES, False)
    page.evaluate(f"{E}.fxProbe(null)")
    page.evaluate(f"{E}.fxCapForCost({cap})")
    all_fx_off(page)
    caught = ", ".join(f"{fx} {sum(n.values())}" for fx, n in stepped.items())
    least = min((min(n.values()) for n in stepped.values()), default=0)
    print(f"P9: click check on a {PROBE_HZ:.0f} Hz sine through slot 1 of all five instruments: stepped switches caught of 40 "
          f"per effect: {caught} (least on one instrument: {least} of 8); ramped switches clicked: {ramped_clicks} of "
          f"{8 * len(stepped) * len(LAYERS)}, largest jump {ramped_worst:.2f} times its own reference (a click above {CLICK_FACTOR:.1f})")
    print(f"P9: every knob of every effect turned low to high while playing, {KNOB_TURNS} times each, every turn judged: largest jump {knob_worst:.2f}; the slot's effect "
          f"changed while on: {change_worst:.2f} (times its own reference)")



def check_fx_tempo(page, failures: list, where: str) -> int:
    """P9 review S2: every synced effect that is on runs at the tempo: its LFO at bpm / 60 / its beats, Echo at its
    beats of the bpm. Returns how many rates it checked."""
    E = "window.__groovebox"
    st = page.evaluate(f"{E}.fxState()")
    bpm = page.evaluate(f"{E}.bpm")
    n = 0
    for i in LAYERS:
        for s, x in enumerate(st["slots"][i]):
            if not x["on"]:
                continue
            if x.get("beats") and x.get("lfoHz") is not None:
                want = bpm / 60 / x["beats"]
                n += 1
                if abs(x["lfoHz"] - want) > 0.01 * want:
                    failures.append(f"{where}: {x['effect']} in {i}'s slot {s + 1} moves at {x['lfoHz']:.3f} Hz, {bpm} bpm wants {want:.3f}")
            if x.get("echoS") is not None:
                want = x["echoBeats"] * 60 / bpm
                n += 1
                if abs(x["echoS"] - want) > 0.002:
                    failures.append(f"{where}: Echo in {i}'s slot {s + 1} repeats every {x['echoS']:.3f} s, {bpm} bpm wants {want:.3f}")
    return n


def fx_song(page, failures: list, sec: int) -> dict:
    """The song that P9's parts (effects, clicks) play: the first song's groove, Layer 1 an arp, Layer 2 a pad, every slot
    off. Returns the effects by id with their names."""
    E = "window.__groovebox"
    page.evaluate("(s) => window.__groovebox.loadSong(s)", FIRST_SONG[0])
    if not page.evaluate(f"{E}.playing"):
        page.click("#play")
    page.evaluate(f"{E}.switchSection({sec})")
    wait_for(page, f"{E}.position().section === {sec}", 4.0)
    page.evaluate(f"{E}.setLayerMode({sec}, 'layer1', 'arp')")
    page.evaluate(f"{E}.setLayerMode({sec}, 'layer2', 'pad')")
    all_fx_off(page)
    time.sleep(1.0)
    names = page.evaluate(FX_NAMES)
    if len(names) != 12:
        failures.append(f"P9: {len(names)} effects, not twelve")
    return names


def walk_p9(page, failures: list) -> None:
    """P9 (spec 8.8), on the first song's groove while playing. Every effect on every instrument is audible (its sound
    after the slots differs from the sound going in) and an off slot is disconnected and passes the sound unchanged;
    slot 2 the same on Bass. The synced effects follow the tempo. The clicks of each switch and knob are the part `clicks`
    (fx_click_checks). The cap keeps six slots on, the newest, and
    its switch-off makes no click. Simple: two on/off buttons per instrument tab named after its slots, and the lo-fi
    master as one on/off on the Mix tab. Advanced: the FX page of every instrument picks the effect, switches it and
    turns its three knobs."""
    E = "window.__groovebox"
    sec = 1
    names = fx_song(page, failures, sec)
    effects = list(names)
    fs = lambda: page.evaluate(f"{E}.fxState()")  # noqa: E731
    # Every effect on every instrument: audible; off: the slot passes the sound unchanged and is disconnected.
    weakest = (9.0, "")
    built_on = 0
    for inst in LAYERS:
        r, ref = fx_diff(page, inst)
        if ref < 1e-3:
            failures.append(f"P9: {inst} is silent in the groove (input RMS {ref:.5f})")
        if r > FX_BYPASS:
            failures.append(f"P9: with both slots off, {inst}'s sound changes through them ({r:.4f})")
        for fx in effects:
            page.evaluate(f"{E}.setFx('{inst}', 0, {{effect: '{fx}'}})")
            built = fs()["built"]
            page.evaluate(f"{E}.setFx('{inst}', 0, {{on: true}})")
            built_on += fs()["built"] - built
            # Echo is heard from its first repeat on (both sides: two of its times).
            time.sleep(0.25 + 2 * (fs()["slots"][inst][0]["echoS"] or 0))
            r, ref = fx_diff(page, inst)
            weakest = min(weakest, (r, f"{fx} on {inst}"))
            if r < FX_AUDIBLE:
                failures.append(f"P9: {fx} on {inst} is not audible (difference {r:.3f} of the input, wanted {FX_AUDIBLE})")
            st = fs()["slots"][inst][0]
            if not (st["on"] and st["wired"] and st["effect"] == fx):
                failures.append(f"P9: {fx} on {inst}: the slot is {st}")
            page.evaluate(f"{E}.setFx('{inst}', 0, {{on: false}})")
        time.sleep(0.4)
        # Echo rings on after it is switched off (review M7): the slot is cut once its repeats have died away.
        wait_for(page, f"!window.__groovebox.fxState().slots.{inst}.some((x) => x.wired)", 6.0)
        st = fs()["slots"][inst]
        if any(x["wired"] for x in st):
            failures.append(f"P9: {inst}: a slot switched off is still connected: {st}")
        r, _ = fx_diff(page, inst, 0.4)
        if r > FX_BYPASS:
            failures.append(f"P9: {inst}: after its effects went off its sound still changes through the slots ({r:.4f})")
    # P9 review M3: slot 2 too, on one instrument: every effect audible there, and off it passes the sound unchanged
    # and is disconnected.
    weakest2 = (9.0, "")
    for fx in effects:
        page.evaluate(f"{E}.setFx('bass', 1, {{effect: '{fx}'}})")
        built = fs()["built"]
        page.evaluate(f"{E}.setFx('bass', 1, {{on: true}})")
        built_on += fs()["built"] - built
        time.sleep(0.25 + 2 * (fs()["slots"]["bass"][1]["echoS"] or 0))
        r, ref = fx_diff(page, "bass")
        weakest2 = min(weakest2, (r, fx))
        if r < FX_AUDIBLE:
            failures.append(f"P9: {fx} in Bass's slot 2 is not audible (difference {r:.3f} of the input, wanted {FX_AUDIBLE})")
        st = fs()["slots"]["bass"][1]
        if not (st["on"] and st["wired"] and st["effect"] == fx):
            failures.append(f"P9: {fx} in Bass's slot 2: the slot is {st}")
        page.evaluate(f"{E}.setFx('bass', 1, {{on: false}})")
    # Echo rings on after it is switched off (review M7): the slot is cut once its repeats have died away.
    if not wait_for(page, "!window.__groovebox.fxState().slots.bass.some((x) => x.wired)", 6.0):
        failures.append(f"P9: bass: slot 2 switched off is still connected: {fs()['slots']['bass']}")
    r, _ = fx_diff(page, "bass", 0.4)
    if r > FX_BYPASS:
        failures.append(f"P9: bass: after slot 2's effects went off its sound still changes through the slots ({r:.4f})")
    print(f"P9: slot 2 (on Bass): all {len(effects)} effects audible, weakest {weakest2[1]} at {weakest2[0]:.3f}; off passes the sound unchanged")
    if built_on:
        failures.append(f"P9: switching a slot on built {built_on} effects (they are built in advance)")

    # P9 review S2: the synced effects follow the tempo. Tremolo at 1/4 and Echo at 1/8 on Drums, at 120 then 90 bpm.
    was_bpm = page.evaluate(f"{E}.bpm")
    page.evaluate(f"{E}.bpm = 120")
    page.evaluate(f"{E}.setFx('drums', 0, {{effect: 'tremolo', knobs: [0.7, 4 / 7, 0.3], on: true}})")
    page.evaluate(f"{E}.setFx('drums', 1, {{effect: 'echo', knobs: [0.45, 0.2, 0.45], on: true}})")
    seen = []
    for bpm, hz, sec_ in [(120, 2.0, 0.25), (90, 1.5, 1 / 3)]:
        page.evaluate(f"{E}.bpm = {bpm}")
        time.sleep(0.5)
        sl = fs()["slots"]["drums"]
        seen.append(f"{bpm} bpm: Tremolo {sl[0]['lfoHz']:.3f} Hz, Echo {sl[1]['echoS']:.3f} s")
        if sl[0]["lfoHz"] is None or abs(sl[0]["lfoHz"] - hz) > 0.01 or sl[1]["echoS"] is None or abs(sl[1]["echoS"] - sec_) > 0.002:
            failures.append(f"P9: at {bpm} bpm Tremolo at 1/4 runs at {sl[0]['lfoHz']} Hz (want {hz}) and Echo at 1/8 is {sl[1]['echoS']} s (want {sec_:.3f})")
    n = check_fx_tempo(page, failures, "P9 at 90 bpm")
    print(f"P9: the synced effects follow the tempo: {'; '.join(seen)} ({n} rates checked)")
    page.evaluate(f"{E}.bpm = {was_bpm}")
    all_fx_off(page)
    time.sleep(0.3)
    print(f"P9: all {len(effects)} effects audible on all five instruments; weakest {weakest[1]} at {weakest[0]:.3f} of the input "
          f"(wanted {FX_AUDIBLE}); every slot off passes the sound unchanged and is disconnected")

    page.evaluate(f"{E}.setChords({sec}, [{{degree: 0, bars: 2}}])")
    page.evaluate(f"{E}.setLayerMode({sec}, 'layer2', 'drone')")
    page.evaluate(f"{E}.setPad({sec}, 'layer2', {{attack: 0.3, release: 2, swoop: 0.3}})")
    page.evaluate(f"{E}.setParam('layer2', 'wave', 'sine')")
    time.sleep(2.0)
    dry = steady_jumps(page, "layer2", 1.0)

    # The cap (spec 8.8): Layer 2's slot on first, then six more: Layer 2's goes off (the oldest), without a click.
    all_fx_off(page)
    time.sleep(0.5)
    cap = fs()["cap"]
    page.evaluate(f"{E}.setFx('layer2', 0, {{effect: 'chorus', on: true}})")
    time.sleep(1.0)
    ref = max(dry, steady_jumps(page, "layer2", 1.0))
    others = [(i, s) for i in ["drums", "bass", "synth", "layer1"] for s in (0, 1)][:cap]
    read_jumps(page, "layer2")
    for i, s in others:
        page.evaluate(f"{E}.setFx('{i}', {s}, {{on: true}})")
    time.sleep(1.0)
    worst = check_continuity(page, "layer2", ref, "P9: the cap switching Layer 2's slot off", failures)
    st = fs()
    on = [f"{i}:{s}" for i in LAYERS for s, x in enumerate(st["slots"][i]) if x["on"]]
    song_on = page.evaluate("(() => { const f = window.__groovebox.getFx(); return Object.entries(f).flatMap(([i, r]) => r.flatMap((x, s) => x.on ? [i + ':' + s] : [])); })()")
    want = [f"{i}:{s}" for i, s in others]
    if sorted(on) != sorted(want) or sorted(song_on) != sorted(want) or len(on) != cap:
        failures.append(f"P9: with the cap of {cap}, playing {on} and the song {song_on}, wanted {want}")
    print(f"P9: cap of {cap}: the seventh switch turned the oldest off (Layer 2's), jump {worst:.2f} times the steady sound's")
    all_fx_off(page)
    time.sleep(0.4)

    # Simple: two buttons per instrument tab, named after the slots; a tap switches the slot.
    page.click('[data-appmode="simple"]')
    for inst in LAYERS:
        page.click(f'[data-tab="{inst}"]')
        fx = page.evaluate(f"{E}.getFx().{inst}")
        for s in (0, 1):
            sel = f'[data-fx="{inst}:{s}"]'
            if not page.locator(sel).count():
                failures.append(f"P9: Simple {inst} has no button for slot {s + 1}")
                continue
            text = page.inner_text(sel).strip()
            if text.lower() != names[fx[s]["effect"]].lower():
                failures.append(f"P9: Simple {inst}'s slot {s + 1} button says {text!r}, its effect is {names[fx[s]['effect']]}")
            page.click(sel)
            if not page.evaluate(f"{E}.getFx().{inst}[{s}].on") or page.get_attribute(sel, "aria-checked") != "true":
                failures.append(f"P9: Simple {inst}'s {text} button did not switch its slot on")
            page.click(sel)
            if page.evaluate(f"{E}.getFx().{inst}[{s}].on"):
                failures.append(f"P9: Simple {inst}'s {text} button did not switch its slot off")
        if page.locator(f'.body [data-dial^="{inst}:fx"]').count():
            failures.append(f"P9: Simple {inst} shows effect knobs")
        check_sizes(page, f"simple {inst} effect buttons", failures)
    page.click('[data-tab="mix"]')
    page.click('[data-page="mix:space"]')
    # P9 review E3: the button's switch is click-checked on the master, with a steady sine alone in it (as in P7).
    pump = page.evaluate(f"{E}.getMix().pump")
    page.evaluate(f"{E}.setMix('pump', 0)")
    page.evaluate(f"{E}.fxProbe({MASTER_PROBE_HZ}, ['layer2'], 1)")
    time.sleep(1.0)
    mref = steady_jumps(page, "master", 1.0)
    was = page.evaluate(f"{E}.getMix().lofi ?? 0")
    read_jumps(page, "master")
    page.click("#lofi")
    time.sleep(1.0)
    r_on = read_jumps(page, "master")
    mref = max(mref, steady_jumps(page, "master", 1.0))
    lofi_jump = check_continuity(page, "master", mref, "P9: the Lo-fi button", failures, r_on)
    if (page.evaluate(f"{E}.getMix().lofi ?? 0") > 0) == (was > 0):
        failures.append("P9: the Mix tab's Lo-fi button did not switch the lo-fi master")
    read_jumps(page, "master")
    page.click("#lofi")
    time.sleep(1.0)
    lofi_jump = max(lofi_jump, check_continuity(page, "master", mref, "P9: the Lo-fi button back", failures))
    if (page.evaluate(f"{E}.getMix().lofi ?? 0") > 0) != (was > 0):
        failures.append("P9: the Mix tab's Lo-fi button did not switch the lo-fi master back")
    page.evaluate(f"{E}.fxProbe(null)")
    page.evaluate(f"{E}.setMix('pump', {pump})")
    print(f"P9: the Lo-fi button on and off: largest jump {lofi_jump:.2f} times its own reference (a click above {CLICK_FACTOR:.1f})")

    # Advanced: the FX page of each instrument: pick the effect from the sheet, switch the slot, turn its three knobs.
    page.click('[data-appmode="advanced"]')
    for n, inst in enumerate(LAYERS):
        page.click(f'[data-tab="{inst}"]')
        if inst in ("layer1", "layer2"):
            page.click(f'[data-mode="{inst}:arp"]')
        page.click(f'[data-page="{inst}:fx"]')
        for s in (0, 1):
            page.click(f'[data-fxslot="{inst}:{s}"]')
            pick = effects[(2 * n + s + 5) % len(effects)]
            page.click(f'[data-fxpick="{inst}:{s}"]')
            check_sizes(page, f"advanced {inst} effect picker", failures)
            if page.locator("[data-fxeffect]").count() != len(effects):
                failures.append(f"P9: the effect picker lists {page.locator('[data-fxeffect]').count()} effects")
            page.click(f'[data-fxeffect="{pick}"]')
            if page.evaluate(f"{E}.getFx().{inst}[{s}].effect") != pick or page.locator("[data-fxeffect]").count():
                failures.append(f"P9: Advanced {inst} slot {s + 1}: picking {pick} did not set it (or the sheet stayed open)")
            page.click(f'[data-fx="{inst}:{s}"]')
            if not page.evaluate(f"{E}.getFx().{inst}[{s}].on"):
                failures.append(f"P9: Advanced {inst} slot {s + 1}: the on/off did not switch it on")
            for k in range(3):
                d = f'[data-dial="{inst}:fx{s}:{k}"]'
                before = page.evaluate(f"{E}.getFx().{inst}[{s}].knobs[{k}]")
                if turn(page, d) < 0.02 or page.evaluate(f"{E}.getFx().{inst}[{s}].knobs[{k}]") == before:
                    failures.append(f"P9: Advanced {inst} slot {s + 1}: knob {k + 1} ({pick}) did not move the slot")
            check_sizes(page, f"advanced {inst} fx page", failures)
            page.click(f'[data-fx="{inst}:{s}"]')
    all_fx_off(page)
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    print("P9: Simple effect buttons and the Lo-fi switch, and every Advanced FX page (picker, on/off, three knobs), work")


FIRST_SONG: list = []


def audio_load(browser, page, seconds: float = 4.0) -> float:
    """The audio thread's load (busy over wall time of its render callbacks) over `seconds`, as measure_cost reads it."""
    renders = trace_audio(browser, page, lambda: time.sleep(seconds))
    if len(renders) < 3:
        return float("nan")
    t0 = min(x["ts"] for x in renders)
    t1 = max(x["ts"] + x["dur"] for x in renders)
    return 100.0 * sum(x["dur"] for x in renders) / (t1 - t0)


def walk_fx_load(browser, page, failures: list) -> None:
    """P9 review E1: with the transport stopped, 150 rounds of picking Crush, switching it on and off, then the same
    for Shifter (300 worklet effects built, run and freed) leave no worklet alive and do not raise the audio load
    (within 3 points; it used to climb from 32% to 83%)."""
    E = "window.__groovebox"
    if page.evaluate(f"{E}.playing"):
        page.click("#play")
    all_fx_off(page)
    time.sleep(1.5)
    before = audio_load(browser, page)
    for _ in range(15):
        page.evaluate("""() => { const e = window.__groovebox;
          for (let n = 0; n < 10; n++) for (const fx of ['crush', 'shifter']) {
            e.setFx('drums', 0, { effect: fx }); e.setFx('drums', 0, { on: true }); e.setFx('drums', 0, { on: false }); } }""")
        time.sleep(0.2)
    time.sleep(2.0)
    alive = page.evaluate(f"{E}.fxState().worklets")
    after = audio_load(browser, page)
    print(f"P9: 300 Crush and Shifter effects built, run and freed with the transport stopped: audio load {before:.1f}% -> "
          f"{after:.1f}%, worklets alive {alive}")
    if alive != 0:
        failures.append(f"P9: {alive} worklet nodes alive with every slot off")
    if not after <= before + 3:
        failures.append(f"P9: building effects raised the stopped audio load from {before:.1f}% to {after:.1f}% (E1)")


def walk_second_context(browser, failures: list) -> None:
    """SU-17: an app that drops its engine and starts another one gets a second audio context in the same page (this app
    loads its page again instead). In a page of its own: Crush on Drums and Shifter on Synth, in the first engine and then in
    the second, each with a running worklet and audible, with no error."""
    E = "window.__groovebox"
    page = browser.new_page(viewport={"width": 390, "height": 844})
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(BAG_SEED)
    page.goto(f"http://localhost:{PORT}/index.html")
    wait_for(page, f"!!{E}", 5.0)
    heard = []
    for turn in ("first", "second"):
        if turn == "second":
            # The first engine comes to rest first: every slot off and cut, Echo's repeats too. A fade that ends after the
            # change of context is another fault (item 170), not the one this check is for.
            all_fx_off(page)
            page.evaluate(f"{E}.stop()")
            if not wait_for(page, f"!Object.values({E}.fxState().slots).flat().some((x) => x.wired)", 12.0):
                failures.append("SU-17: the first engine's effects are still connected 12 s after they went off")
            page.evaluate(f"() => {{ {E} = new {E}.constructor(); }}")
        page.evaluate(f"async (s) => {{ const e = {E}; await e.init(); e.loadSong(s); e.play(); e.switchSection(1); }}", FIRST_SONG[0])
        if not wait_for(page, f"{E}.position().section === 1", 4.0):
            failures.append(f"SU-17: the {turn} engine did not reach the groove")
        all_fx_off(page)
        # Both instruments sound at the input of their slots before an effect is judged (a fresh engine may take a moment).
        end = time.time() + 10.0
        while min(fx_diff(page, i)[1] for i in ("drums", "synth")) < 1e-3 and time.time() < end:
            pass
        for inst, fx in (("drums", "crush"), ("synth", "shifter")):
            err = page.evaluate(f"""([i, effect]) => {{ try {{ {E}.setFx(i, 0, {{ effect, on: true }}); return ''; }}
              catch (e) {{ return e.name + ': ' + e.message; }} }}""", [inst, fx])
            if err:
                failures.append(f"SU-17: {fx} in the {turn} audio context of a page throws: {err}")
                continue
            time.sleep(0.3)
            r, ref = fx_diff(page, inst)
            heard.append(f"{fx} {r:.3f}")
            if ref < 1e-3 or r < FX_AUDIBLE:
                failures.append(f"SU-17: {fx} on {inst} in the {turn} audio context is not audible (difference {r:.3f} of an input of {ref:.5f}, wanted {FX_AUDIBLE})")
        alive = page.evaluate(f"{E}.fxState().worklets")
        if alive != 2:
            failures.append(f"SU-17: {alive} worklets alive in the {turn} audio context, wanted 2")
    failures.extend(f"SU-17: page error: {e}" for e in errors)
    page.close()
    print(f"SU-17: two audio contexts, one after the other, in one page: {', '.join(heard)} of the input; page errors {len(errors)}")


def walk_echo_fade_context(browser, failures: list) -> None:
    """Item 170: Echo still rings when the first engine is dropped; a second engine starts in the same page. No page
    error, and Echo on the second engine is audible."""
    E = "window.__groovebox"
    page = browser.new_page(viewport={"width": 390, "height": 844})
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(BAG_SEED)
    page.goto(f"http://localhost:{PORT}/index.html")
    wait_for(page, f"!!{E}", 5.0)
    page.evaluate(f"async (s) => {{ const e = {E}; await e.init(); e.loadSong(s); e.play(); e.switchSection(1); }}", FIRST_SONG[0])
    if not wait_for(page, f"{E}.position().section === 1", 4.0):
        failures.append("170: the first engine did not reach the groove")
    all_fx_off(page)
    end = time.time() + 10.0
    while fx_diff(page, "synth")[1] < 1e-3 and time.time() < end:
        pass
    page.evaluate(f"{E}.setFx('synth', 1, {{ effect: 'echo', on: true }})")
    time.sleep(0.4)
    r, ref = fx_diff(page, "synth")
    if ref < 1e-3 or r < FX_AUDIBLE:
        failures.append(f"170: Echo on the first engine is not audible (difference {r:.3f} of an input of {ref:.5f})")
    page.evaluate(f"{E}.setFx('synth', 1, {{ on: false }})")
    page.evaluate(f"{E}.stop()")
    page.evaluate(f"() => {{ {E} = new {E}.constructor(); }}")
    page.evaluate(f"async (s) => {{ const e = {E}; await e.init(); e.loadSong(s); e.play(); e.switchSection(1); }}", FIRST_SONG[0])
    if not wait_for(page, f"{E}.position().section === 1", 4.0):
        failures.append("170: the second engine did not reach the groove")
    # Echo's tail is at most 4 s; then the slot rebuilds. The old fade must end with no error.
    time.sleep(6.0)
    failures.extend(f"170: page error: {e}" for e in errors)
    all_fx_off(page)
    end = time.time() + 10.0
    while fx_diff(page, "synth")[1] < 1e-3 and time.time() < end:
        pass
    err = page.evaluate(f"""() => {{ try {{ {E}.setFx('synth', 1, {{ effect: 'echo', on: true }}); return ''; }}
      catch (e) {{ return e.name + ': ' + e.message; }} }}""")
    if err:
        failures.append(f"170: Echo in the second audio context throws: {err}")
    else:
        time.sleep(0.3)
        r, ref = fx_diff(page, "synth")
        if ref < 1e-3 or r < FX_AUDIBLE:
            failures.append(f"170: Echo on the second engine is not audible (difference {r:.3f} of an input of {ref:.5f})")
        print(f"170: Echo after a fade across a change of context: {r:.3f} of the input; page errors {len(errors)}")
    page.close()


# Item 184: the 12 effects in two rounds of six, one in each slot of three instruments.
FADE_ROUNDS = (("echo", "chorus", "phaser", "flanger", "tremolo", "pan"), ("fuzz", "crush", "gate", "ring", "vowel", "shifter"))


def walk_all_fade_context(browser, failures: list) -> None:
    """Item 184: each of the 12 effects still fades when the first engine is dropped and a second one starts in the same
    page. No page error, and the second engine sounds. Item 170 checked Echo alone."""
    E = "window.__groovebox"
    for effects in FADE_ROUNDS:
        page = browser.new_page(viewport={"width": 390, "height": 844})
        errors: list[str] = []
        page.on("pageerror", lambda e, errors=errors: errors.append(str(e)))
        page.add_init_script(BAG_SEED)
        page.goto(f"http://localhost:{PORT}/index.html")
        wait_for(page, f"!!{E}", 5.0)
        page.evaluate(f"async (s) => {{ const e = {E}; await e.init(); e.loadSong(s); e.play(); e.switchSection(1); }}", FIRST_SONG[0])
        if not wait_for(page, f"{E}.position().section === 1", 4.0):
            failures.append("184: the first engine did not reach the groove")
        all_fx_off(page)
        time.sleep(1.0)
        places = [[inst, slot, fx] for (inst, slot), fx in zip(((i, s) for i in ("drums", "bass", "synth") for s in (0, 1)), effects)]
        page.evaluate(f"(places) => {{ for (const [i, s, effect] of places) {E}.setFx(i, s, {{ effect, on: true }}); }}", places)
        time.sleep(0.6)
        # Off, and the second engine in the same call: the shortest fade lasts about a quarter of a second.
        page.evaluate(f"""async ([places, song]) => {{
          let e = {E};
          for (const [i, s] of places) e.setFx(i, s, {{ on: false }});
          e.stop();
          e = {E} = new e.constructor();
          await e.init(); e.loadSong(song); e.play(); e.switchSection(1); }}""", [places, FIRST_SONG[0]])
        if not wait_for(page, f"{E}.position().section === 1", 4.0):
            failures.append("184: the second engine did not reach the groove")
        time.sleep(6.0)  # Echo's tail is at most 4 s
        all_fx_off(page)
        end = time.time() + 10.0
        ref = 0.0
        while ref < 1e-3 and time.time() < end:
            ref = fx_diff(page, "synth")[1]
        if ref < 1e-3:
            failures.append(f"184: the second engine is silent after {', '.join(effects)} faded across the change of context")
        if errors:
            failures.append(f"184: {len(errors)} page errors with {', '.join(effects)}; the first: {errors[0]}")
        print(f"184: {', '.join(effects)} faded across a change of context: synth input {ref:.4f}; page errors {len(errors)}")
        page.close()


def walk_cost(browser, page, failures: list) -> None:
    """P7: the cost with everything on, on a fresh default song in its groove."""
    page.evaluate("(s) => window.__groovebox.loadSong(s)", FIRST_SONG[0])
    if not page.evaluate("window.__groovebox.playing"):
        page.click("#play")
    page.evaluate("window.__groovebox.switchSection(1)")
    wait_for(page, "window.__groovebox.position().section === 1", 4.0)
    out = measure_cost(browser, page, "everything on", True)
    # Reported, not judged: the headless trace already shows callbacks longer than their period before P7.
    if out.get("worst_ms") is None:
        failures.append("cost: no audio render callbacks traced")
    # P9 (spec 8.8): the effect slots, all ten on (the cap lifted for the measure) and under the app's cap of six,
    # against all off above. tools/cost.py takes the median of several runs (all, all,fx10, all,fx).
    E = "window.__groovebox"
    cap = page.evaluate(f"{E}.fxState().cap")
    ten = measure_cost(browser, page, "everything on, all ten effect slots on", ["all", "fx10"])
    st = page.evaluate(f"{E}.fxState()")
    n10 = sum(x["on"] for r in st["slots"].values() for x in r)
    page.evaluate(f"{E}.fxCapForCost({cap})")
    all_fx_off(page)
    six = measure_cost(browser, page, f"everything on, effect slots on under the cap of {cap}", ["all", "fx"])
    st = page.evaluate(f"{E}.fxState()")
    n6 = sum(x["on"] for r in st["slots"].values() for x in r)
    if n10 != 10 or n6 != cap:
        failures.append(f"cost: the effect measure played {n10} slots (wanted 10) and {n6} under the cap (wanted {cap})")
    all_fx_off(page)
    heavy = measure_cost(browser, page, f"everything on, the six heaviest effects on ({', '.join(FX_HEAVIEST)})", ["all", "fx6max"])
    print(f"cost P9: effect slots off {out.get('load', 0):.1f}% / {out.get('worst_ms', 0):.1f} ms; all ten on "
          f"{ten.get('load', 0):.1f}% / {ten.get('worst_ms', 0):.1f} ms; {cap} on {six.get('load', 0):.1f}% / {six.get('worst_ms', 0):.1f} ms; "
          f"the heaviest six {heavy.get('load', 0):.1f}% / {heavy.get('worst_ms', 0):.1f} ms")
    all_fx_off(page)
    # P7 review E2: a drag of the Tail dial keeps at most two reverbs alive (it used to pile one up per move).
    drag = measure_cost(browser, page, "everything on, Tail dial dragged", True, drag=True)
    st = page.evaluate("window.__groovebox.p7State()")
    print(f"cost: reverbs alive during the drag at most {st['reverbMaxSlots']}, now {st['reverbSlots']}")
    if st["reverbMaxSlots"] > 2:
        failures.append(f"cost: dragging the Tail dial kept {st['reverbMaxSlots']} reverbs alive at once (at most 2)")
    if drag.get("load", 0) > out.get("load", 0) + 15:
        failures.append(f"cost: dragging the Tail dial raised the audio load from {out.get('load', 0):.1f}% to {drag['load']:.1f}%")
    page.click("#play")


def wait_for(page, expr: str, timeout: float) -> bool:
    end = time.time() + timeout
    while time.time() < end:
        if page.evaluate(expr):
            return True
        time.sleep(0.02)
    return False


def open_app(page, failures: list) -> None:
    """The opening of every part: F1 (spec 10.1), the Play tab with the launch jam (from the bag run_part seeds) and no
    picker, the picker's check, then the default song (FIRST_SONG) from Songs, the app in Simple, Play."""
    walk_picker_open(page, failures)
    # The parts were measured on the default song, which a first launch opened before F1: a new song from Songs is
    # that song, and the untouched launch jam it replaces is not kept. F1 review S3: the scratch flag is the app's
    # only where there are no top vibes (main.tsx); it is set here only to reproduce the pre-F1 baseline the parts'
    # fingerprints were measured on (the first vibe loaded over the default song replaces it in Songs, as before F1).
    # The path the app runs, a vibe loaded over the untouched launch jam, is checked in core (walk_launch_draws).
    page.evaluate("window.__keeper.create().then(() => { window.__keeper.scratch = true; })")
    if not wait_for(page, "window.__keeper.list().then(l => l.length === 1 && l[0].name === 'Song 1')", 3.0):
        failures.append(f"the untouched launch jam was kept in Songs: {page.evaluate('window.__keeper.list().then(l => l.map(e => e.name))')}")
    FIRST_SONG.append(page.evaluate(SONG))
    if page.get_attribute('[data-appmode="simple"]', "aria-checked") != "true":
        failures.append("the app does not start in Simple")
    # P10d: the first tap after load shows Stop from the tap on, for 2 s while it plays.
    sample_play(page, failures, "first tap after load", True)


# T1 (spec 9.1): the sizes a rotation walks through, with the layout each must show.
ROTATE_SIZES = [
    ((800, 1280), "portrait"),
    ((1280, 800), "landscape"),
    ((1024, 768), "landscape"),
    ((768, 1024), "portrait"),
    ((360, 640), "phone"),
    ((412, 915), "phone"),
    ((1280, 800), "landscape"),
    # T1 review E2 and S1: the dock at its least height, a square tablet on the desk.
    ((600, 960), "portrait"),
    ((900, 900), "landscape"),
    ((390, 844), "phone"),
]

ROTATE_READ = """() => {
  const e = window.__groovebox, p = e.position(), sh = document.querySelector('.shell');
  return { size: document.documentElement.dataset.size, shown: window.__size.get(), cls: sh ? sh.className : '',
           running: e.running, playing: p.playing, bar: p.bar, step: p.step, attacks: e.attacks(), level: e.level(),
           panes: document.querySelectorAll('.shell .pads, .shell .inst').length, play: document.querySelectorAll('#play').length };
}"""


def walk_rotate(page, failures: list) -> None:
    """T1 (spec 9.1): the layout follows the screen live (phone, tablet portrait, tablet landscape), in both modes, and a
    rotation mid-jam never touches the engine: the transport keeps running and counting, notes keep starting, the level
    never drops out, the song and its landed switches are unchanged and the engine reports no change. The size can be
    forced (window.__size) for smoke and screenshots. Leaves the phone at 390 x 844 on the mode and tab it found."""
    if not page.evaluate("window.__groovebox.playing"):
        failures.append("T1 rotate: the transport is not running before the rotation")
        return
    tab0 = page.evaluate("document.querySelector('.tabs .tab.on')?.dataset.tab || 'play'")
    mode0 = "advanced" if page.get_attribute('[data-appmode="advanced"]', "aria-checked") == "true" else "simple"
    base = []
    for _ in range(10):
        time.sleep(0.1)
        v = page.evaluate("window.__groovebox.level()")
        if v is not None and v > -200:
            base.append(v)
    floor = max(-80.0, (min(base) if base else -60.0) - 20.0)
    song0 = page.evaluate(SONG)
    landed0 = page.evaluate("window.__groovebox.landed.length")
    page.evaluate("window.__t1chg = 0; window.__t1off = window.__groovebox.onChange(() => window.__t1chg++)")
    low = []
    last = page.evaluate(ROTATE_READ)
    for mode in ("advanced", "simple"):
        page.click(f'[data-appmode="{mode}"]')
        for (w, h), want in ROTATE_SIZES:
            page.set_viewport_size({"width": w, "height": h})
            where = f"T1 rotate ({mode}) to {w} x {h}"
            if not wait_for(page, f"document.documentElement.dataset.size === {want!r}", 1.0):
                failures.append(f"{where}: layout {page.evaluate('document.documentElement.dataset.size')!r}, expected {want}")
            end = time.time() + 0.5
            while time.time() < end:
                v = page.evaluate("window.__groovebox.level()")
                if v is None or v < floor:
                    low.append(f"{where}: {v}")
                time.sleep(0.05)
            r = page.evaluate(ROTATE_READ)
            tablet = want != "phone"
            if r["shown"] != want or (("tablet" in r["cls"].split()) != tablet) or (tablet and want not in r["cls"].split()):
                failures.append(f"{where}: shell {r['cls']!r}, size {r['shown']!r}")
            if r["panes"] != (2 if tablet else 0) or r["play"] != 1:
                failures.append(f"{where}: {r['panes']} tablet halves and {r['play']} Play buttons")
            if not (r["running"] and r["playing"]):
                failures.append(f"{where}: the transport stopped")
            if (r["bar"], r["step"]) == (last["bar"], last["step"]):
                failures.append(f"{where}: the position did not advance ({last['bar']}.{last['step']} to {r['bar']}.{r['step']})")
            if r["attacks"] <= last["attacks"]:
                failures.append(f"{where}: no note started across the rotation")
            if page.evaluate("document.documentElement.scrollHeight > innerHeight + 0.5 || document.documentElement.scrollWidth > innerWidth + 0.5"):
                failures.append(f"{where}: the page scrolls")
            last = r
    if low:
        failures.append(f"T1 rotate: the level dropped under {floor:.1f} dB during a rotation: {low[:4]}")
    if page.evaluate("window.__t1chg"):
        failures.append(f"T1 rotate: the engine reported {page.evaluate('window.__t1chg')} changes during the rotations")
    page.evaluate("window.__t1off()")
    if page.evaluate(SONG) != song0:
        failures.append("T1 rotate: the song changed during the rotations")
    if page.evaluate("window.__groovebox.landed.length") != landed0:
        failures.append("T1 rotate: a switch landed during the rotations")
    # The debug hook: a forced size holds whatever the screen, and null follows the screen again.
    page.evaluate("window.__size.force('landscape')")
    if "landscape" not in (page.get_attribute(".shell", "class") or "").split():
        failures.append("T1 rotate: __size.force('landscape') did not show the landscape layout")
    page.evaluate("window.__size.force(null)")
    if page.evaluate("document.documentElement.dataset.size") != "phone" or "tablet" in (page.get_attribute(".shell", "class") or ""):
        failures.append("T1 rotate: __size.force(null) did not return to the phone layout at 390 x 844")
    page.click(f'[data-appmode="{mode0}"]')
    page.click(f'[data-tab="{tab0}"]')
    print(f"rotation: {len(ROTATE_SIZES)} sizes in both modes while playing, level floor {floor:.1f} dB, transport running")


# C55c (N1 slice d): the lab's lead layer, the one in Lead mode (generative) and on in the section playing (labSection
# in src/lab/lab.ts: layer1 before layer2).
LAB_LEAD = ("(() => { const e = window.__lab.engine(); if (!e) return null; const s = e.getSong();"
            " const sec = s.sections[e.position().section] || s.sections[0];"
            " return ['layer1', 'layer2'].find(l => sec.on[l] && sec[l].mode === 'generative') || null })()")

# W5 review S2: the song the engine plays against the vibe's own song (window.__lab.vibe), in the section playing: the
# lead layer's cutoff and level, and the Synth's and the other layer's on flags.
LAB_SWITCHED = """(vibe) => { const L = window.__lab, e = L.engine(); if (!e) return null;
  const s = e.getSong(), b = L.vibe(vibe), i = e.position().section, sec = s.sections[i], bs = b.sections[i];
  const lead = ['layer1', 'layer2'].find(l => sec.on[l] && sec[l].mode === 'generative'); if (!lead) return null;
  const other = lead === 'layer1' ? 'layer2' : 'layer1';
  return { lead, cutoff: s.patches[lead].cutoff, level: s.patches[lead].level, baseCutoff: b.patches[lead].cutoff,
    baseLevel: b.patches[lead].level, synth: sec.on.synth, other: sec.on[other], baseSynth: bs.on.synth,
    baseOther: bs.on[other] } }"""


def lab_switch_check(page, vibe: str, fwd: bool, brt: bool, label: str, failures: list):
    """Bright lead and Lead forward as the engine plays them (MELODY-SPEC 8.5): with Bright lead the lead's cutoff at
    least 0.85 and its level above the vibe's (raised 4 dB, at most 1), without it the vibe's; with Lead forward the
    Synth and the other layer off, without it the vibe's flags. Returns what it read, to compare sides."""
    r = page.evaluate(LAB_SWITCHED, vibe)
    if r is None:
        failures.append(f"lab: {label}: no lead layer to read Bright lead and Lead forward on")
        return None
    if brt:
        cut, lvl = max(r["baseCutoff"], 0.85), min(1.0, r["baseLevel"] * 10 ** (4 / 20))
        if r["cutoff"] < 0.85 or not r["level"] > r["baseLevel"] or abs(r["cutoff"] - cut) > 1e-6 or abs(r["level"] - lvl) > 1e-5:
            failures.append(f"lab: {label}: Bright lead is not in the song the engine plays: {r}")
    elif r["cutoff"] != r["baseCutoff"] or r["level"] != r["baseLevel"]:
        failures.append(f"lab: {label}: the lead's patch is not the vibe's with Bright lead off: {r}")
    if fwd and (r["synth"] or r["other"]):
        failures.append(f"lab: {label}: Lead forward is not in the song the engine plays: {r}")
    if not fwd and (r["synth"] != r["baseSynth"] or r["other"] != r["baseOther"]):
        failures.append(f"lab: {label}: the on flags are not the vibe's with Lead forward off: {r}")
    return (r["lead"], r["cutoff"], r["level"], r["synth"], r["other"])


def lab_level(page, seconds: float, settle: float, layer: str | None = None) -> float:
    """read_level for the lab page, whose engine is window.__lab.engine(): the master, or one layer's own level."""
    what = f"e.instrumentLevel({layer!r})" if layer else "e.level()"
    expr = f"(() => {{ const e = window.__lab.engine(); return e ? {what} : null }})()"
    end = time.time() + settle
    while time.time() < end:
        page.evaluate(expr)
        time.sleep(0.05)
    peak = -999.0
    for _ in range(int(seconds / 0.1)):
        time.sleep(0.1)
        v = page.evaluate(expr)
        if v is not None:
            peak = max(peak, v)
    return peak


def walk_lab(browser, failures: list) -> None:
    """F3 (spec 10.3) and M8 (MELODY-SPEC 8.4), in a fresh browser context at 1280 x 800: `#lab` lists the fifteen top
    vibes (F7: Signature first) with 8 seeds each, a viewport readout and the reach test. Round 1 (pinned to version 3): both sides of Deep
    techno's first seed play (versions 1 and 3), Keep on A is stored, and after a reload the round 1 tally still counts
    it. Round 2 (the default): versions 1, 3 and 4 each sound on Deep techno's first seed, read on the lead layer (C55c); Best and Same are stored and
    survive a reload; Drone, Ambient and Signature offer round 1 only. Copy results puts the stored string on the clipboard, and the fallback
    box appears, selected, when the clipboard refuses. The lab writes nothing but its own key: no song store. No control
    is under 48 px at 1280 x 800 and at 360 x 640; at 360 x 640 no button label overflows or wraps and the document is
    no wider than the viewport, in both rounds and with the fallback box (M8 S2).

    W5 (MELODY-SPEC 8.5): the short round is the default round, with Lead forward and Bright lead on; it lists 30 pairs
    and opens at the first with no pick, "pair 1 of 30". Both sides of Deep techno's first pair sound (versions 3 and
    4), each stops by itself after 8 bars, and Play again starts it over. A vibe whose first two pairs agree shows no
    third, one that splits does; the picks are stored, survive a reload, and the page reopens at the first pair with
    none. Bright lead and Lead forward write nothing but `groovebox.lab`; rounds 1 and 2 open with both off."""
    E = "window.__lab"
    ctx = browser.new_context(viewport={"width": 1280, "height": 800})
    try:
        ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=f"http://localhost:{PORT}")
    except Exception as e:  # noqa: BLE001
        print(f"lab: clipboard permissions not granted: {e}")
    page = ctx.new_page()
    errors: list = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    opened = (f"!!{E} && !!document.querySelector('[data-lab-tally]') && !!document.querySelector('[data-lab-tally2]')"
              " && !!document.querySelector('[data-lab-tally3]')")
    try:
        page.goto(f"http://localhost:{PORT}/index.html#lab")
        if not wait_for(page, opened, 8.0):
            failures.append("lab: the page did not open")
            return
        if page.locator(".shell").count():
            failures.append("lab: the app's shell opened beside the lab")
        walk_lab_short(page, failures)
        page.click('[data-lab-round="2"]')
        if not wait_for(page, f"{E}.round() === 2", 3.0) or page.evaluate(f"{E}.forward() || {E}.bright()"):
            failures.append("lab: round 2 opened with Lead forward or Bright lead on")
        vibes = page.evaluate("[...document.querySelectorAll('[data-lab-vibe]')].map(e => e.dataset.labVibe)")
        # F7: the fifteen top vibes, Signature first.
        if len(vibes) != 15 or vibes[0] != "signature":
            failures.append(f"lab: {len(vibes)} vibes listed, not the fifteen top vibes with Signature first: {vibes}")
        only1 = page.evaluate("[...document.querySelectorAll('[data-lab-only1]')].map(e => e.closest('[data-lab-vibe]').dataset.labVibe)")
        # W3 c: Ambient's melody is "v3" since V2 (MELODY-SPEC 4.9, 8.2), so the note is on Ambient and Drone; F7's
        # Signature plays "v3" too.
        if sorted(only1) != ["ambient", "drone", "signature"]:
            failures.append(f"lab: the round-1-only note is on {only1}, not on Ambient, Drone and Signature")
        n2 = page.evaluate("document.querySelectorAll('[data-lab-play*=\":r2:\"]').length")
        if n2 != (len(vibes) - 3) * 8 * 3:
            failures.append(f"lab: round 2 shows {n2} play buttons, not 8 seeds of A, B and C for {len(vibes) - 3} vibes")
        if page.evaluate("document.querySelectorAll('[data-lab-play^=\"drone:\"]:not([data-lab-play*=\":r2:\"])').length") != 16:
            failures.append("lab: Drone does not offer round 1 in the round 2 view")
        small = page.evaluate(LAB_SMALL)
        if small:
            failures.append(f"lab: {len(small)} controls under 48 px at 1280 x 800 (round 2): {small[:6]}")
        vp = page.inner_text("[data-lab-viewport]")
        if "1280 x 800" not in vp or "devicePixelRatio" not in vp:
            failures.append(f"lab: the viewport readout says {vp!r}")
        if not page.locator("[data-lab-reach-left]").count() or not page.locator("[data-lab-reach-right]").count():
            failures.append("lab: no reach test")

        def sound(key: str, label: str):
            before = page.evaluate(f"(() => {{ const e = {E}.engine(); return e ? e.attacks() : 0 }})()")
            page.click(f'[data-lab-play="{key}"]')
            if not wait_for(page, f"!!{E}.engine() && {E}.engine().playing && {E}.playing() === {key!r}", 5.0):
                failures.append(f"lab: Play {label} did not start")
                return None
            # C55c: the lead layer's own level, not the whole mix (the drums and bass sound whatever the lead does).
            lead = page.evaluate(LAB_LEAD)
            if lead is None:
                failures.append(f"lab: Play {label}: no lead layer in Lead mode in the section playing")
                return None
            level = lab_level(page, 3.0, 0.3, lead)
            hits = page.evaluate(f"{E}.engine().attacks()") - before
            version = page.evaluate(f"{E}.engine().getSong().leadVersion")
            if key.endswith((":r2:A", ":r2:B", ":r2:C")):
                lab_switch_check(page, "deepTechno", False, False, f"Play {label}", failures)
            print(f"lab: Deep techno seed 1 {label} (leadVersion {version}): {lead} {level:.1f} dB, {hits} attacks")
            if level < -60:
                failures.append(f"lab: Play {label}: the lead ({lead}) made no sound ({level:.1f} dB)")
            if hits <= 0:
                failures.append(f"lab: Play {label} started no notes")
            return version

        # Round 2: versions 1, 3 and 4 each sound on Deep techno's first seed.
        v2 = {}
        for side in ["A", "B", "C"]:
            v = sound(f"deepTechno:0:r2:{side}", f"round 2 {side}")
            if v is not None:
                v2[side] = v
        if sorted(v2.values()) != [1, 3, 4]:
            failures.append(f"lab: round 2's A, B and C are not versions 1, 3 and 4: {v2}")
        page.click('[data-lab-play="deepTechno:0:r2:C"]')
        if not wait_for(page, f"!{E}.engine().playing", 3.0):
            failures.append("lab: a second tap on Play C did not stop it")
        page.click('[data-lab-best="deepTechno:0:r2:B"]')
        page.click('[data-lab-same="deepTechno:1:r2"]')
        page.click('[data-lab-kill="deepTechno:0:r2:A"]')
        want2 = f"v{v2.get('B')} 0 kept 0 killed 1 best"

        # Round 1: pinned to version 3 against version 1.
        page.click('[data-lab-round="1"]')
        n = page.evaluate("document.querySelectorAll('[data-lab-play]').length")
        if n != len(vibes) * 8 * 2:
            failures.append(f"lab: round 1 shows {n} play buttons for {len(vibes)} vibes, not 8 seeds of A and B each")
        small = page.evaluate(LAB_SMALL)
        if small:
            failures.append(f"lab: {len(small)} controls under 48 px at 1280 x 800 (round 1): {small[:6]}")
        versions = {}
        for side in ["A", "B"]:
            v = sound(f"deepTechno:0:{side}", f"round 1 {side}")
            if v is not None:
                versions[side] = v
        if sorted(versions.values()) != [1, 3]:
            failures.append(f"lab: round 1's A and B are not versions 1 and 3: {versions}")
        page.click('[data-lab-play="deepTechno:0:B"]')
        if not wait_for(page, f"!{E}.engine().playing", 3.0):
            failures.append("lab: a second tap on Play B did not stop it")
        page.click('[data-lab-keep="deepTechno:0:A"]')
        want = "new 1 kept" if versions.get("A") == 3 else "old 1 kept"
        line = page.inner_text("[data-lab-tally]")
        if want not in line:
            failures.append(f"lab: Keep on A is not in the tally ({line!r}, want {want!r})")

        # Copy results: the stored string on the clipboard, verbatim; "Copied" on the button.
        stored = page.evaluate("localStorage.getItem('groovebox.lab')")
        page.click("[data-lab-copy]")
        if not wait_for(page, "document.querySelector('[data-lab-copy]').textContent.includes('Copied')", 3.0):
            failures.append("lab: Copy results did not say Copied")
        try:
            clip = page.evaluate("navigator.clipboard.readText()")
        except Exception as e:  # noqa: BLE001
            clip = f"<clipboard unreadable: {e}>"
        if clip != stored:
            failures.append(f"lab: Copy results put {clip[:80]!r} on the clipboard, not the stored string {str(stored)[:80]!r}")
        if page.locator("[data-lab-manual]").count():
            failures.append("lab: the fallback box showed although the clipboard took the text")
        # A clipboard that refuses: the same text in a selected read-only box.
        page.evaluate("() => { Object.defineProperty(navigator.clipboard, 'writeText',"
                      " { configurable: true, value: () => Promise.reject(new Error('refused')) }) }")
        page.click("[data-lab-copy]")
        if not wait_for(page, "!!document.querySelector('[data-lab-manual]')", 3.0):
            failures.append("lab: no fallback box when the clipboard refused")
        else:
            box = page.evaluate("(() => { const t = document.querySelector('[data-lab-manual]');"
                                " return { v: t.value, ro: t.readOnly, sel: t.selectionEnd - t.selectionStart,"
                                " hand: t.closest('label').textContent.includes('Copy this by hand') } })()")
            if box["v"] != stored or not box["ro"] or box["sel"] != len(stored or "") or not box["hand"]:
                failures.append(f"lab: the fallback box is not the stored string, read-only and selected: {box}")
            small = page.evaluate(LAB_SMALL)
            if small:
                failures.append(f"lab: {len(small)} controls under 48 px with the fallback box: {small[:6]}")

        page.reload()
        if not wait_for(page, opened, 8.0):
            failures.append("lab: the page did not reopen after a reload")
            return
        after = page.inner_text("[data-lab-tally]")
        after2 = page.inner_text("[data-lab-tally2]")
        print(f"lab: tallies after a reload: {after} | {after2}")
        walk_lab_short_reload(page, failures)
        page.click('[data-lab-round="2"]')
        if want not in after or "Deep techno" not in after:
            failures.append(f"lab: the round 1 tally did not survive a reload ({after!r}, want {want!r})")
        if want2 not in after2 or "same 1" not in after2 or f"v{v2.get('A')} 0 kept 1 killed" not in after2:
            failures.append(f"lab: the round 2 tally did not survive a reload ({after2!r}, want {want2!r}, same 1)")
        if "on" not in (page.get_attribute('[data-lab-best="deepTechno:0:r2:B"]', "class") or ""):
            failures.append("lab: Best B is not shown after a reload")
        if "on" not in (page.get_attribute('[data-lab-same="deepTechno:1:r2"]', "class") or ""):
            failures.append("lab: Same is not shown after a reload")
        page.click('[data-lab-round="1"]')
        if "on" not in (page.get_attribute('[data-lab-keep="deepTechno:0:A"]', "class") or ""):
            failures.append("lab: Keep on A is not shown after a reload")
        keys = page.evaluate("Object.keys(localStorage)")
        if keys != ["groovebox.lab"]:
            failures.append(f"lab: localStorage holds {keys}, not the lab's key alone")
        dbs = page.evaluate("indexedDB.databases ? indexedDB.databases().then(l => l.map(d => d.name)) : []")
        if dbs:
            failures.append(f"lab: opened a song store ({dbs})")
        # The phone: no control under 48 px and no label cut off or wrapped at 360 x 640, in both rounds and with the
        # fallback box.
        page.set_viewport_size({"width": 360, "height": 640})
        for r in ["3", "1", "2"]:
            page.click(f'[data-lab-round="{r}"]')
            small = page.evaluate(LAB_SMALL)
            if small:
                failures.append(f"lab: {len(small)} controls under 48 px at 360 x 640 (round {r}): {small[:6]}")
            unfit = page.evaluate(LAB_FIT)
            if unfit:
                failures.append(f"lab: {len(unfit)} labels that do not fit at 360 x 640 (round {r}): {unfit[:6]}")
        page.evaluate("() => { Object.defineProperty(navigator.clipboard, 'writeText',"
                      " { configurable: true, value: () => Promise.reject(new Error('refused')) }) }")
        page.click("[data-lab-copy]")
        if not wait_for(page, "!!document.querySelector('[data-lab-manual]')", 3.0):
            failures.append("lab: no fallback box at 360 x 640 when the clipboard refused")
        else:
            small = page.evaluate(LAB_SMALL)
            if small:
                failures.append(f"lab: {len(small)} controls under 48 px at 360 x 640 with the fallback box: {small[:6]}")
            unfit = page.evaluate(LAB_FIT)
            if unfit:
                failures.append(f"lab: {len(unfit)} labels that do not fit at 360 x 640 with the fallback box: {unfit[:6]}")
    finally:
        for e in errors:
            failures.append(f"lab: page error: {e}")
        ctx.close()


# W5: the short round's first two vibes (Deep techno, Melodic techno): the first is made to agree, the second to split.
LAB_AGREE = "deepTechno"
LAB_SPLIT = "melodicTechno"

# W5 review E1: the 8 bars, counted from the engine's own positions, not from the page's counter. Armed before Play is
# tapped: a listener on the engine (attached as soon as the page has one) stamps the time of every new bar it hears
# playing and the time it first hears the engine stop. It ignores a stop before the side starts and anything after it.
LAB_BARS_ARM = """() => { const p = { starts: [], first: null, stop: null, started: false, last: null };
  window.__barProbe = p;
  const attach = () => { const e = window.__lab.engine(); if (!e) return false;
    const off = e.onPosition((pos) => { const t = performance.now() / 1000;
      if (p.stop !== null) return;
      if (!pos.playing) { if (p.started) { p.stop = t; off(); } return; }
      if (!p.started) { p.started = true; p.first = pos.step; }
      if (!p.last || pos.bar !== p.last.bar || pos.step < p.last.step) p.starts.push(t);
      p.last = { bar: pos.bar, step: pos.step }; });
    return true; };
  if (!attach()) { const id = setInterval(() => { if (attach()) clearInterval(id); }, 2); } }"""


def lab_bars(starts: list, stop, bar: float) -> tuple:
    """Bars heard and the time they took: a bar counts when it started at least half a bar before the stop (the first
    position of the bar the page stops on is not a bar heard); the span runs from the first bar's start to the stop."""
    if stop is None or not starts:
        return 0, 0.0
    return sum(1 for t in starts if stop - t >= bar / 2), stop - starts[0]


def lab_bars_ok(n: int, span: float, bar: float, want: int = 8) -> bool:
    """Exactly `want` bars, and a span within half a bar of `want` bars: 7 bars, or 9 and more, cannot pass."""
    return n == want and abs(span - want * bar) <= bar / 2


def lab_bars_selftest() -> list:
    """The measure against known stops at 124 BPM: a side stopped on the first position of bar k + 1 (as the page stops)
    after k bars, with and without a late first position and timing jitter. Passes 8 only; returns what it got wrong."""
    bar = 4 * 60 / 124
    wrong = []
    for k in range(5, 13):
        for late, jit in [(0.0, 0.0), (0.05, 0.02), (0.0, -0.03)]:
            starts = [i * bar + (late if i == 0 else 0.0) + (jit if i % 2 else 0.0) for i in range(k + 1)]
            n, span = lab_bars(starts, k * bar + abs(jit), bar)
            if lab_bars_ok(n, span, bar) != (k == 8):
                wrong.append(f"{k} bars (late {late}, jitter {jit}): read {n} bars, {span:.2f} s")
    return wrong


def walk_lab_short(page, failures: list) -> None:
    """W5, on a fresh store: the short round as the page opens, both sides of Deep techno's first pair, the 8-bar stop,
    Play again, the switches writing nothing, the early end and the third tally line."""
    E = "window.__lab"
    if page.evaluate(f"{E}.round()") != 3:
        failures.append("lab: the short round is not the default")
    if not page.evaluate(f"{E}.forward() && {E}.bright()"):
        failures.append("lab: the short round did not open with Lead forward and Bright lead on")
    if page.locator("[data-lab-vibe]").count():
        failures.append("lab: the short round shows round 1 and 2's vibe rows")
    pairs = page.evaluate("[...document.querySelectorAll('[data-lab-pair]')].map(e => e.dataset.labPair)")
    if len(pairs) != 30 or pairs[0] != f"{LAB_AGREE}:0" or pairs[3] != f"{LAB_SPLIT}:0":
        failures.append(f"lab: the short round lists {len(pairs)} pairs, not 30 from Deep techno's first: {pairs[:4]}")
    first = page.evaluate(f"{E}.opened()")
    label = page.inner_text(f'[data-lab-pair="{LAB_AGREE}:0"] [data-lab-pair-label]')
    if first != f"{LAB_AGREE}:0" or label != "pair 1 of 30":
        failures.append(f"lab: a fresh short round opens at {first!r} ({label!r}), not Deep techno's first pair, pair 1 of 30")
    small = page.evaluate(LAB_SMALL)
    if small:
        failures.append(f"lab: {len(small)} controls under 48 px at 1280 x 800 (short round): {small[:6]}")
    unfit = page.evaluate(LAB_FIT)
    if unfit:
        failures.append(f"lab: {len(unfit)} labels that do not fit at 1280 x 800 (short round): {unfit[:6]}")

    wrong = lab_bars_selftest()
    if wrong:
        failures.append(f"lab: the 8-bar measure passes a side that is not 8 bars, or fails one that is: {wrong[:3]}")
    versions = {}
    patches = {}
    for side in ["A", "B"]:
        key = f"{LAB_AGREE}:0:r3:{side}"
        page.evaluate(LAB_BARS_ARM)
        page.click(f'[data-lab-play="{key}"]')
        if not wait_for(page, f"!!{E}.engine() && {E}.engine().playing && {E}.playing() === {key!r}", 5.0):
            failures.append(f"lab: short round Play {side} did not start")
            continue
        lead = page.evaluate(LAB_LEAD)
        if lead is None:
            failures.append(f"lab: short round Play {side}: no lead layer in Lead mode in the section playing")
            continue
        before = page.evaluate(f"{E}.engine().attacks()")
        level = lab_level(page, 3.0, 0.3, lead)
        hits = page.evaluate(f"{E}.engine().attacks()") - before
        versions[side] = page.evaluate(f"{E}.engine().getSong().leadVersion")
        patches[side] = lab_switch_check(page, LAB_AGREE, True, True, f"short round Play {side}", failures)
        bpm = page.evaluate(f"{E}.engine().bpm")
        bar = 4 * 60 / bpm
        want = 8 * bar
        print(f"lab: short round Deep techno pair 1 {side} (leadVersion {versions[side]}): {lead} {level:.1f} dB, {hits} attacks")
        if level < -60:
            failures.append(f"lab: short round Play {side}: the lead ({lead}) made no sound ({level:.1f} dB)")
        if hits <= 0:
            failures.append(f"lab: short round Play {side} started no notes")
        if not wait_for(page, f"!{E}.engine().playing && {E}.playing() === null", want + 6.0):
            failures.append(f"lab: short round {side} did not stop by itself within 8 bars ({want:.1f} s) and 6 s")
            page.click(f'[data-lab-play="{key}"]')
            continue
        # Counted from the engine's positions (LAB_BARS_ARM), not the page's counter: exactly 8 bars, within half a bar.
        wait_for(page, "window.__barProbe.stop !== null", 2.0)
        probe = page.evaluate("window.__barProbe")
        n, span = lab_bars(probe["starts"], probe["stop"], bar)
        print(f"lab: short round {side} stopped after {n} bars by the engine's positions, {span:.2f} s from the first"
              f" (8 bars at {bpm} BPM: {want:.2f} s; first step seen {probe['first']}; page counter {page.evaluate(f'{E}.heard()')})")
        if probe["first"] is None or probe["first"] > 1:
            failures.append(f"lab: short round {side}: the bar count missed the side's start (first step {probe['first']})")
        if not lab_bars_ok(n, span, bar):
            failures.append(f"lab: short round {side} stopped after {n} bars and {span:.2f} s, not 8 bars ({want:.2f} s)")
    if sorted(versions.values()) != [3, 4]:
        failures.append(f"lab: the short round's A and B are not versions 3 and 4: {versions}")
    if len(patches) == 2 and patches["A"] != patches["B"]:
        failures.append(f"lab: the short round's A and B play different lead patches or on flags: {patches}")
    # Play again: a side that stopped starts over; a second tap stops it.
    again = f"{LAB_AGREE}:0:r3:A"
    page.click(f'[data-lab-play="{again}"]')
    if not wait_for(page, f"!!{E}.engine() && {E}.engine().playing && {E}.playing() === {again!r}", 5.0):
        failures.append("lab: short round Play A did not play again")
    # W5 review S2: a switch tapped while a side plays reaches the song the engine plays: Bright lead off gives back the
    # vibe's patch, Lead forward off the vibe's on flags; both back on gives both back.
    for sel, fwd, brt in [("[data-lab-bright]", True, False), ("[data-lab-forward]", False, False),
                          ("[data-lab-forward]", True, False), ("[data-lab-bright]", True, True)]:
        page.click(sel)
        if not wait_for(page, f"{E}.forward() === {str(fwd).lower()} && {E}.bright() === {str(brt).lower()}"
                              f" && {E}.engine().playing && {E}.playing() === {again!r}", 3.0):
            failures.append(f"lab: short round Play A stopped or did not switch (Lead forward {fwd}, Bright lead {brt})")
            continue
        lab_switch_check(page, LAB_AGREE, fwd, brt, f"short round Play A (Lead forward {fwd}, Bright lead {brt})", failures)
    page.click(f'[data-lab-play="{again}"]')
    if not wait_for(page, f"!{E}.engine().playing", 3.0):
        failures.append("lab: a second tap on short round Play A did not stop it")

    # The early end: Deep techno agrees (Same, Same), Melodic techno splits (Same, Neither).
    for key in [f"{LAB_AGREE}:0:r3:same", f"{LAB_AGREE}:1:r3:same", f"{LAB_SPLIT}:0:r3:same", f"{LAB_SPLIT}:1:r3:neither"]:
        page.click(f'[data-lab-pick="{key}"]')
    if page.locator(f'[data-lab-pair="{LAB_AGREE}:2"]').count():
        failures.append("lab: Deep techno's first two pairs agree and its third is still shown")
    if not page.locator(f'[data-lab-pair="{LAB_SPLIT}:2"]').count():
        failures.append("lab: Melodic techno's first two pairs split and its third is not shown")
    n = page.locator("[data-lab-pair]").count()
    if n != 29:
        failures.append(f"lab: {n} pairs shown after one vibe ended early, not 29")
    stored = page.evaluate("JSON.parse(localStorage.getItem('groovebox.lab') || '{}')")
    if (stored.get(f"{LAB_AGREE}:0:r3") or {}).get("pick") != "same" or (stored.get(f"{LAB_SPLIT}:1:r3") or {}).get("pick") != "neither":
        failures.append(f"lab: the short round's picks are not stored at once: {stored}")
    line3 = page.inner_text("[data-lab-tally3]")
    if "Total: v3 0, v4 0, same 3, neither 1" not in line3:
        failures.append(f"lab: the third tally line reads {line3!r}")
    # The switches are the page's state only: toggling both writes nothing but the lab's key, and that unchanged.
    raw = page.evaluate("localStorage.getItem('groovebox.lab')")
    for sel in ["[data-lab-bright]", "[data-lab-forward]", "[data-lab-bright]", "[data-lab-forward]"]:
        page.click(sel)
    if not wait_for(page, f"{E}.forward() && {E}.bright()", 3.0):
        failures.append("lab: Lead forward and Bright lead did not toggle back on")
    keys = page.evaluate("Object.keys(localStorage)")
    if keys != ["groovebox.lab"] or page.evaluate("localStorage.getItem('groovebox.lab')") != raw:
        failures.append(f"lab: Bright lead or Lead forward wrote to storage: {keys}")


def walk_lab_short_reload(page, failures: list) -> None:
    """W5, after the reload: the short round again, its picks shown, opening at the first pair with none (Melodic
    techno's third, "pair 6 of 30": a vibe that ends early does not renumber the pairs after it)."""
    E = "window.__lab"
    if page.evaluate(f"{E}.round()") != 3:
        failures.append("lab: the short round is not the default after a reload")
    first = page.evaluate(f"{E}.opened()")
    if first != f"{LAB_SPLIT}:2":
        failures.append(f"lab: after a reload the short round opens at {first!r}, not Melodic techno's third pair")
    else:
        label = page.inner_text(f'[data-lab-pair="{first}"] [data-lab-pair-label]')
        seen = page.evaluate(f"(() => {{ const r = document.querySelector('[data-lab-open]').getBoundingClientRect();"
                             " return r.top >= 0 && r.bottom <= innerHeight })()")
        if label != "pair 6 of 30" or not seen:
            failures.append(f"lab: the pair the page opens at reads {label!r} (want 'pair 6 of 30') and is in view: {seen}")
    for key in [f"{LAB_AGREE}:0:r3:same", f"{LAB_SPLIT}:1:r3:neither"]:
        if "on" not in (page.get_attribute(f'[data-lab-pick="{key}"]', "class") or ""):
            failures.append(f"lab: the pick {key} is not shown after a reload")
    if page.locator(f'[data-lab-pair="{LAB_AGREE}:2"]').count():
        failures.append("lab: Deep techno's third pair is shown after a reload")
    line3 = page.inner_text("[data-lab-tally3]")
    print(f"lab: short round tally after a reload: {line3}")
    if "Total: v3 0, v4 0, same 3, neither 1" not in line3:
        failures.append(f"lab: the third tally line did not survive a reload ({line3!r})")


def walk_cold_start(browser, failures: list) -> None:
    """F1 (spec 10.1), a cold start in a fresh browser context (no storage, no bag, no songs): the app opens on the
    Play tab with a top vibe loaded and no picker, nothing sounding and nothing in Songs; one tap on Play starts the
    transport and sound comes out (the master over the smoke's -60 dB silence line, attacks started), and the jam,
    now played, is the one song in Songs."""
    E = "window.__groovebox"
    ctx = browser.new_context(viewport={"width": 390, "height": 844})
    page = ctx.new_page()
    page.add_init_script(FIXED_SONG)  # S2: the scripts' switch, the fixed song (no bag: the launch is still the clock's)
    errors: list = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        page.goto(f"http://localhost:{PORT}/index.html")
        if not wait_for(page, "!!window.__groovebox && !!document.querySelector('.shell')", 8.0):
            failures.append("cold start: the app did not open")
            return
        time.sleep(0.3)
        tab = page.evaluate("document.querySelector('.tabs .tab.on')?.dataset.tab")
        if tab != "play":
            failures.append(f"cold start: opened on the {tab} tab, not Play")
        if page.locator(".vpick, .vibes").count():
            failures.append("cold start: a picker shows before the Play tab")
        top = page.evaluate("window.__vibes.filter((v) => v.top).map((v) => v.id)")
        style = page.evaluate(f"{E}.getSong().style")
        if style not in top:
            failures.append(f"cold start: the launch jam is {style!r}, not a top vibe")
        if not page.evaluate("window.__keeper.launch"):
            failures.append("cold start: the open song is not the launch jam")
        if page.evaluate(f"{E}.playing"):
            failures.append("cold start: playing before Play")
        songs = page.evaluate("window.__keeper.list().then(l => l.map(e => e.name))")
        if songs:
            failures.append(f"cold start: Songs holds {songs} before anything was played or edited")
        before = page.evaluate(f"{E}.attacks()")
        quiet = read_level(page, 1.0, 0.2)
        if quiet > -60:
            failures.append(f"cold start: sound before Play ({quiet:.1f} dB)")
        # One tap, the only one.
        page.click("#play")
        if not wait_for(page, f"{E}.playing", 3.0):
            failures.append("cold start: one tap on Play did not start the transport")
            return
        level = read_level(page, 3.0, 0.3)
        hits = page.evaluate(f"{E}.attacks()") - before
        print(f"cold start: Play tab, {style} at {page.evaluate(f'{E}.bpm')} bpm in {page.evaluate(f'{E}.getSong().key')}; "
              f"one tap on Play: {level:.1f} dB, {hits} attacks")
        if level < -60:
            failures.append(f"cold start: one tap on Play made no sound ({level:.1f} dB)")
        if hits <= 0:
            failures.append("cold start: one tap on Play started no notes")
        if page.evaluate(f"{E}.getSong().style") != style:
            failures.append("cold start: Play changed the launch jam")
        if not wait_for(page, "window.__keeper.list().then(l => l.length === 1 && !!window.__keeper.id && l[0].id === window.__keeper.id"
                              " && !window.__keeper.launch)", 3.0):
            failures.append(f"cold start: the played launch jam is not the one song in Songs: "
                            f"{page.evaluate('window.__keeper.list().then(l => l.map(e => e.name))')}")
        page.click("#play")
    finally:
        for e in errors:
            failures.append(f"cold start: page error: {e}")
        ctx.close()


def walk_launch_draws(browser, failures: list) -> None:
    """F1 review S2 and S3, in a fresh browser context with the bag seeded (BAG_SEED), so the launch jam is Dub techno:
    a picker tile tapped over the untouched launch jam plays that vibe, and it is the one song in Songs, named after it
    (the path Pedro's phone runs, which the parts' opening skips); then, playing, the dice queues a top vibe from the bag
    that lands whole on the next bar line, its bpm inside the vibe's range, and sound goes on; then, stopped, Surprise
    me in the picker closes it and plays a top vibe."""
    E = "window.__groovebox"
    ctx = browser.new_context(viewport={"width": 390, "height": 844})
    page = ctx.new_page()
    errors: list = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    where = "launch draws"
    try:
        page.add_init_script(BAG_SEED)
        page.goto(f"http://localhost:{PORT}/index.html")
        if not wait_for(page, "!!window.__groovebox && !!document.querySelector('.shell')", 8.0):
            failures.append(f"{where}: the app did not open")
            return
        time.sleep(0.3)
        vibes = {v["id"]: v for v in page.evaluate("window.__vibes")}
        top = page.evaluate("window.__topIds")
        first = page.evaluate(f"{E}.getSong().style")
        if not page.evaluate("window.__keeper.launch") or page.evaluate("window.__keeper.list().then(l => l.length)"):
            failures.append(f"{where}: the app did not open on an untouched launch jam")
        # S3: a tile over the untouched launch jam.
        pick = next(i for i in top if i != first)
        page.click("#vibe-open")
        if not wait_for(page, "!!document.querySelector('.vpick')", 2.0):
            failures.append(f"{where}: the vibe control did not open the picker")
            return
        page.click(f'[data-vibe="{pick}"]')
        if not wait_for(page, f"{E}.playing && {E}.getSong().style === {pick!r}", 4.0):
            failures.append(f"{where}: a tile over the launch jam did not play {pick} ({page.evaluate(f'{E}.getSong().style')})")
            return
        if page.locator(".vpick").count():
            failures.append(f"{where}: the picker stayed open after a tile")
        want = vibes[pick]["name"]
        if not wait_for(page, f"window.__keeper.list().then(l => l.length === 1 && l[0].name === {want!r} && l[0].id === window.__keeper.id)"
                              " && !window.__keeper.launch", 3.0):
            failures.append(f"{where}: after a tile over the launch jam, Songs holds "
                            f"{page.evaluate('window.__keeper.list().then(l => l.map(e => e.name))')}, expected [{want!r}] "
                            f"(launch {page.evaluate('window.__keeper.launch')})")
        # S2: the dice while playing, asked mid-bar.
        wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
        page.click("#vibe-dice")
        if not wait_for(page, f"!!{E}.pendingLoad()", 2.0):
            failures.append(f"{where}: the dice did not queue a vibe for the bar line")
            return
        pend = page.evaluate(f"{E}.pendingLoad()")
        got = pend.get("style")
        if got not in top:
            failures.append(f"{where}: the dice queued {got!r}, not a top vibe")
        if page.evaluate(f"{E}.getSong().style") != pick:
            failures.append(f"{where}: the dice's vibe loaded before the bar line")
        if "pending" not in (page.get_attribute("#vibe-open", "class") or ""):
            failures.append(f"{where}: the vibe control does not show the dice's vibe as next bar")
        if got not in vibes or not wait_for(page, f"{E}.getSong().style === {got!r}", 10.0):
            failures.append(f"{where}: the dice's vibe {got!r} did not land")
            return
        time.sleep(0.4)  # the scheduler runs a look-ahead before what is heard
        landed = page.evaluate(f"{E}.landed.slice(-1)[0]")
        v = vibes[got]
        if not landed or (landed.get("loaded") or {}).get("style") != got or landed["pending"]["section"] != v["start"]:
            failures.append(f"{where}: the dice's {got} did not land on a bar line as a whole song: {landed}")
        bpm = page.evaluate(f"{E}.bpm")
        lo, hi = v["range"]
        if not lo <= bpm <= hi or page.evaluate(f"{E}.position().section") != v["start"]:
            failures.append(f"{where}: the dice's {got} plays at {bpm} bpm (range {lo} to {hi}) in section "
                            f"{page.evaluate(f'{E}.position().section')}, expected {v['start']}")
        level = read_level(page, 2.0, 0.2)
        if not page.evaluate(f"{E}.playing") or level < -60:
            failures.append(f"{where}: after the dice's landing, playing {page.evaluate(f'{E}.playing')} at {level:.1f} dB")
        if page.evaluate("window.__keeper.list().then(l => l.length)") != 2:
            failures.append(f"{where}: the dice's vibe is not a new song in Songs beside the first")
        print(f"dice: {got} queued mid-bar, landed on the bar line at {bpm} bpm (range {lo} to {hi}), {level:.1f} dB after")
        # S2: Surprise me, stopped.
        page.click("#play")
        if not wait_for(page, f"!{E}.playing", 3.0):
            failures.append(f"{where}: Stop did not stop")
        page.click("#vibe-open")
        if not wait_for(page, "!!document.querySelector('#vibe-surprise')", 2.0):
            failures.append(f"{where}: the picker has no Surprise me")
            return
        page.click("#vibe-surprise")
        if not wait_for(page, f"{E}.playing && !document.querySelector('.vpick')", 4.0):
            failures.append(f"{where}: Surprise me did not close the picker and play "
                            f"(playing {page.evaluate(f'{E}.playing')}, picker {page.locator('.vpick').count()})")
        s = page.evaluate(f"{E}.getSong().style")
        bpm = page.evaluate(f"{E}.bpm")
        if s not in top or s == got or not vibes[s]["range"][0] <= bpm <= vibes[s]["range"][1]:
            failures.append(f"{where}: Surprise me plays {s!r} at {bpm} bpm, expected a new top vibe inside its range")
        level = read_level(page, 2.0, 0.3)
        if level < -60:
            failures.append(f"{where}: Surprise me made no sound ({level:.1f} dB)")
        print(f"tile over the launch jam: {pick} kept as {want!r}; Surprise me, stopped: {s} at {bpm} bpm, {level:.1f} dB")
        page.click("#play")
    finally:
        for e in errors:
            failures.append(f"{where}: page error: {e}")
        ctx.close()


def start_groove(page, failures: list) -> None:
    """Where the old single `core` walk stood after its sound checks, for each part cut out of it (P12): the default song
    in Advanced, playing, in section B (Groove, every instrument on), on the Play tab."""
    if not page.evaluate("window.__groovebox.playing"):
        page.click("#play")
        wait_for(page, "window.__groovebox.playing", 3.0)
    page.click('[data-appmode="advanced"]')
    page.click('[data-tab="play"]')
    page.evaluate("window.__groovebox.switchSection(1)")
    if not wait_for(page, "window.__groovebox.position().section === 1", 6.0):
        failures.append("the part's start: section B did not land")


def still_playing(page, failures: list, walk: str) -> None:
    if not page.evaluate("window.__groovebox.playing"):
        failures.append(f"the transport stopped during the {walk} walk")


def stop_on_the_bar(page, failures: list) -> None:
    """Stop just after a bar line: nothing scheduled in the lookahead may start after Stop."""
    wait_for(page, "window.__groovebox.position().step === 0", 3.0)
    page.click("#play")
    at_stop = page.evaluate("window.__groovebox.attacks()")
    time.sleep(1.0)
    after = page.evaluate("window.__groovebox.attacks()")
    if after != at_stop:
        failures.append(f"{after - at_stop} attacks started after Stop")
    else:
        print("no attacks after Stop")
    if page.evaluate("window.__groovebox.playing"):
        failures.append("transport did not stop")


# P12 (22 Dec 2026): `core` was one part of 14 minutes on GitHub. It is now core, levels, controls, layers, songs, screens,
# desk, dock, hands, harmony and lab: the same walks, each part from start_groove, so that a change runs the walk that it
# can break and not all of them (.agent/gate.toml).
def part_core(browser, page, failures: list, shot) -> None:
    # Sound and switching: the Now view, the P1b look, P2's modes, a section and three toggles landing on the bar, the
    # master level and peak, every layer soloed, Stop. The walks count on section A playing first, as walk_c4 left it.
    page.evaluate("window.__groovebox.switchSection(0)")
    if not wait_for(page, "window.__groovebox.position().section === 0", 6.0):
        failures.append("the part's start: section A did not land")
    walk_now(page, failures)
    walk_look(page, failures)
    walk_p2(page, failures)
    # The rest of the walk uses Advanced's controls (the Song grid, Edit without playing).
    page.click('[data-appmode="advanced"]')

    # Section B (Groove) has every instrument on. A tap on the strip waits for the bar line.
    page.click('[data-strip="1"]')
    if "pending" not in (page.get_attribute('[data-strip="1"]', "class") or ""):
        failures.append("queued section is not shown as pending")
    if "next bar" not in page.inner_text('[data-strip="1"]').lower():
        failures.append(f"queued section does not say Next bar: {page.inner_text('.secs')!r}")
    if page.evaluate("window.__groovebox.pending().section") != 1:
        failures.append("section switch was not queued")
    if not wait_for(page, "window.__groovebox.position().section === 1", 4.0):
        failures.append("section switch did not land")
    landed = page.evaluate("window.__groovebox.landed.slice(-1)[0]")
    if not landed or landed["pending"]["section"] != 1:
        failures.append("section switch did not land on a bar line")

    # Three toggles tapped inside one bar land on the same bar line.
    wait_for(page, "window.__groovebox.position().step === 1", 3.0)
    for inst in ["bass", "synth", "layer1"]:
        page.click(f'[data-cell="1:{inst}"]')
        time.sleep(0.05)
    if "pending" not in (page.get_attribute('[data-cell="1:bass"]', "class") or ""):
        failures.append("queued toggle is not shown as pending")
    n = page.evaluate("window.__groovebox.pending().toggles.length")
    if n != 3:
        failures.append(f"expected 3 pending toggles, got {n}")
    if not wait_for(page, "window.__groovebox.pending().toggles.length === 0", 4.0):
        failures.append("toggles did not land")
    last = page.evaluate("window.__groovebox.landed.slice(-1)[0]")
    got = sorted(t["instrument"] for t in last["pending"]["toggles"]) if last else []
    if got != ["bass", "layer1", "synth"]:
        failures.append(f"toggles did not land together: {got}")
    on = page.evaluate("window.__groovebox.getSong().sections[1].on")
    if on["bass"] or on["synth"] or on["layer1"]:
        failures.append("toggled instruments are still on")
    print(f"three toggles landed together on bar {last['bar'] + 1 if last else '?'}")
    # Turn them back on for the solos.
    for inst in ["bass", "synth", "layer1"]:
        page.click(f'[data-cell="1:{inst}"]')
    wait_for(page, "window.__groovebox.pending().toggles.length === 0", 4.0)

    levels = []
    peaks = []
    for _ in range(32):
        time.sleep(0.25)
        v = page.evaluate("window.__groovebox.level()")
        if v is not None and v > -200:
            levels.append(v)
        pk = page.evaluate("window.__groovebox.peak()")
        if pk is not None and pk > -200:
            peaks.append(pk)
    if not page.evaluate("window.__groovebox.playing"):
        failures.append("transport did not start")
    if not levels:
        failures.append("no output level measured")
    else:
        lo, hi = min(levels), max(levels)
        print(f"master level: {lo:.1f} to {hi:.1f} dB")
        if hi < -40:
            failures.append(f"output too quiet ({hi:.1f} dB)")
        if hi > -3:
            failures.append(f"output too hot before the limiter ({hi:.1f} dB)")
    # The meter is a smoothed RMS; the peak reads raw samples after the limiter.
    if not peaks:
        failures.append("no output peak measured")
    else:
        top = max(peaks)
        print(f"output peak: {top:.1f} dBFS")
        if top >= 0:
            failures.append(f"output clips ({top:.1f} dBFS)")

    solo = "(keep)=>{const e=window.__groovebox;for(const l of %r)e.setLayer(l,keep===null||l===keep)}" % LAYERS
    for layer in LAYERS:
        page.evaluate(solo, layer)
        time.sleep(0.6)
        peak = -999.0
        for _ in range(16):
            time.sleep(0.125)
            v = page.evaluate("window.__groovebox.level()")
            if v is not None:
                peak = max(peak, v)
        print(f"  solo {layer}: {peak:.1f} dB")
        if peak < -60:
            failures.append(f"layer {layer} is silent ({peak:.1f} dB)")
    page.evaluate(solo, None)
    if shot:
        page.click('[data-tab="layer1"]')
        page.click('[data-mode="layer1:generative"]')
        time.sleep(0.3)
        page.screenshot(path=shot)
    stop_on_the_bar(page, failures)


def part_levels(browser, page, failures: list, shot) -> None:
    # The C4 and P5 layer levels: each layer in Lead, Arp and Pad, and each lead style, alone.
    walk_c4(page, failures)
    walk_p5(page, failures)


def part_controls(browser, page, failures: list, shot) -> None:
    # In Advanced: the G2 shell (tabs, chords, XY pad, section menu), then every G3 control (Drums, Bass, Synth, Mix).
    start_groove(page, failures)
    walk_shell(page, failures)
    walk_g3(page, failures)
    still_playing(page, failures, "shell")


def part_layers(browser, page, failures: list, shot) -> None:
    # In Advanced: both layers in every mode (G4), then every lead dial of every style (P6).
    start_groove(page, failures)
    walk_g4(page, failures)
    walk_p6(page, failures)
    still_playing(page, failures, "layer")


def part_songs(browser, page, failures: list, shot) -> None:
    # F1 (spec 10.1): a cold start opens on the Play tab with a top vibe, and one tap on Play sounds.
    walk_cold_start(browser, failures)
    # F1 review S2, S3: a tile over the untouched launch jam; the dice while playing and Surprise me stopped.
    walk_launch_draws(browser, failures)
    # G5: a take while playing, then stopped: songs over a reload and the armed take.
    start_groove(page, failures)
    walk_g5_record(page, failures)
    if page.locator("#new-jam").is_disabled():
        failures.append("New jam is disabled while playing (P3 enables it: a vibe loads as a new song)")
    stop_on_the_bar(page, failures)
    walk_g5_songs(page, failures, f"http://localhost:{PORT}/index.html")


def walk_old_choice(browser, failures: list) -> None:
    """L4: a phone that had chosen a look before the switch went (local storage `groovebox.look`, or `#look=` in a kept
    link) opens the app as any other: the one look, no page error, Play plays."""
    for stored in ("3", "6"):
        for link in ("#look=3", "#look=6", ""):
            where = f"old choice {stored}, link {link or 'plain'}"
            ctx = browser.new_context(viewport={"width": 412, "height": 915})
            page = ctx.new_page()
            errors: list = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.add_init_script(BAG_SEED)
            page.add_init_script(f"try {{ localStorage.setItem('groovebox.look', '{stored}') }} catch (e) {{}}")
            page.goto(f"http://localhost:{PORT}/index.html{link}")
            if not wait_for(page, "!!window.__groovebox && !!document.querySelector('.shell')", 8.0):
                failures.append(f"{where}: the app did not open")
            else:
                got = page.evaluate("""() => { const c = (v) => { const i = document.createElement('i'); i.style.color = v;
                  document.body.append(i); const r = getComputedStyle(i).color; i.remove(); return r; };
                  return [getComputedStyle(document.body).backgroundColor === c('var(--body)'), document.documentElement.hasAttribute('data-look'),
                    document.querySelectorAll('[data-look-choice]').length, document.querySelectorAll('.wordmark').length]; }""")
                if got != [True, False, 0, 1]:
                    failures.append(f"{where}: not the app's look (body colour, root attribute, switch, wordmark: {got})")
                page.click("#play")
                if not wait_for(page, "window.__groovebox.playing", 4.0):
                    failures.append(f"{where}: Play did not start")
            failures.extend(f"{where}: page error: {e}" for e in errors)
            ctx.close()
    print("a look chosen before L4 (stored, or in the link): the app opens in its one look and plays, 6 ways")


PRIVACY_URL = "https://apcanario.github.io/groovebox/privacy.html"
PRIVACY_READ = """() => {
  const all = [...document.querySelectorAll('a')].filter((a) => a.textContent.trim() === 'Privacy policy' && a.getClientRects().length);
  if (all.length !== 1) return { n: all.length };
  const a = all[0], r = a.getBoundingClientRect(), s = a.closest('.mixtab'), b = s.getBoundingClientRect();
  const over = [...document.querySelectorAll('button, .dial, .fader, .note, .meter, .pill')].filter((e) => { const o = e.getBoundingClientRect();
    return o.width && Math.min(o.right, r.right) - Math.max(o.left, r.left) > 0.5 && Math.min(o.bottom, r.bottom) - Math.max(o.top, r.top) > 0.5; });
  const c = getComputedStyle(a);
  return { n: 1, seen: c.opacity === '1' && c.visibility === 'visible' && c.color !== c.backgroundColor, w: r.width, h: r.height, whole: s.classList.contains('whole'), notes: document.querySelectorAll('.mixtab .note').length,
    inside: r.left >= b.left - 0.5 && r.right <= b.right + 0.5 && r.bottom <= b.bottom + 0.5 && s.scrollHeight <= s.clientHeight + 1,
    over: over.map((e) => e.id || e.className) };
}"""


def walk_privacy(page, failures: list) -> None:
    """PL-8: the one link to the privacy page, on Mix, Audio (in the whole Mix of a tablet beside Morph's dials): in its
    place and over nothing on low phones too, also with the two more notes of a jam that plays and a phone that wants less
    motion, and with larger text (x1.15). A tap and Enter open the published address in a new tab, and the jam plays on. The
    network is not used. Headless Chrome leaves the first page visible under the new tab: that a browser which hides it plays
    on is background.test.ts's ("does nothing in a browser")."""
    asked: list = []

    def answer(route) -> None:
        asked.append(route.request.url)
        route.fulfill(status=200, content_type="text/html", body="<title>privacy</title>")

    page.context.route("https://apcanario.github.io/**", answer)
    page.emulate_media(reduced_motion="reduce")
    if not page.evaluate("window.__groovebox.playing"):
        page.click("#play")
    ways = (("simple", (360, 600)), ("simple", (384, 740)), ("simple", (700, 600)), ("simple", (412, 915)), ("advanced", (360, 600)),
            ("simple", (1280, 800)), ("advanced", (800, 1280)), ("advanced", (1024, 768)), ("advanced", (1280, 800)))
    for mode, (w, h) in ways:
        where = f"privacy link, {mode} {w}x{h}"
        page.set_viewport_size({"width": w, "height": h})
        page.click(f'[data-appmode="{mode}"]')
        page.click('[data-tab="mix"]')
        time.sleep(0.3)
        whole = page.locator(".mixtab.whole").count() > 0
        if whole != (mode == "advanced" and w >= 800):
            failures.append(f"{where}: the Mix panel is {'whole' if whole else 'in pages'}")
        if not whole:
            page.click('[data-page="mix:audio"]')
        got = page.evaluate(PRIVACY_READ)
        if got["n"] != 1:
            failures.append(f"{where}: {got['n']} links on screen, not one")
            continue
        if not got["seen"] or min(got["w"], got["h"]) < 48 or not got["inside"] or got["over"]:
            failures.append(f"{where}: not to be seen, under 48 px, past its panel or over another part: {got}")
        page.evaluate(TEXT_SCALE, 1.15)
        big = page.evaluate(PRIVACY_READ)
        page.evaluate(TEXT_SCALE, 1)
        if big["n"] != 1 or min(big["w"], big["h"]) < 48 or not big["inside"] or big["over"]:
            failures.append(f"{where}, larger text: {big}")
        if not whole and got["notes"] != 4:
            failures.append(f"{where}: {got['notes']} notes on the page, not the four of its fullest state")
    for how in ("tap", "Enter"):
        before = len(asked)
        page.focus("#privacy")
        with page.expect_popup(timeout=5000) as opened:
            page.click("#privacy") if how == "tap" else page.keyboard.press("Enter")
        opened.value.wait_for_load_state()
        if opened.value.url != PRIVACY_URL or asked[before:] != [PRIVACY_URL]:
            failures.append(f"privacy link, {how}: opened {opened.value.url}, asked for {asked[before:]}")
        opened.value.close()
        bar = page.evaluate("window.__groovebox.position().bar")
        if not wait_for(page, f"window.__groovebox.playing && window.__groovebox.position().bar > {bar}", 6.0):
            failures.append(f"privacy link, {how}: the jam did not play on")
    page.context.unroute("https://apcanario.github.io/**", answer)
    page.emulate_media(reduced_motion="no-preference")
    print(f"privacy link: in its place {len(ways)} ways; a tap and Enter open {PRIVACY_URL} and the jam plays on")


def part_screens(browser, page, failures: list, shot) -> None:
    walk_old_choice(browser, failures)
    start_groove(page, failures)
    # The frame walk at its first size; at the second it opens the parts desk and dock.
    n = walk_frame(page, failures, None, SIZES[:1])
    print(f"frame walk: {n} screens at {SIZES[0][0]} x {SIZES[0][1]}, both modes")
    # F1 (spec 10.1): the vibe picker at 360 x 640, 412 x 915, 800 x 1280 and 1280 x 800 (tools/shots.py).
    walk_picker(page, failures)
    page.click('[data-appmode="advanced"]')
    narrow_pass(page, failures)
    still_playing(page, failures, "frame")
    walk_rotate(page, failures)
    walk_privacy(page, failures)
    # F5 slice c (spec 10.4): every harmony pad the frame walk opened has its wide lanes at least 48 px.
    failures += harmony_failures(HARMONY_SIZES)


def part_text(browser, page, failures: list, shot) -> None:
    """L4 (tools/textroom.py): the room between every word or icon and its control's edge, on every tab, page and sheet at
    360, 390 and 412 px and on the desk, at normal and larger text."""
    walk_text_room(page, failures)


def tablet_half(page, failures: list, layout: str, half: int) -> None:
    """T1: the tablet sizes of one layout (the desk in landscape, the dock in portrait) in both modes, every panel and page,
    each with the frame checks and its layout's own, and a pad and a panel's dial used without changing screen. T2 compares
    a whole panel with the phone's pages, so the frame walk at 412 x 915 comes first, in this browser."""
    start_groove(page, failures)
    n = walk_frame(page, failures, None, SIZES[1:])
    print(f"frame walk: {n} screens at {SIZES[1][0]} x {SIZES[1][1]}, both modes")
    n = walk_tablet(page, failures, None, layout, half)
    print(f"tablet walk: {n} screens, {layout}, half {half}, both modes")
    # F5 slice c (spec 10.4): every harmony pad the walks opened has its wide lanes at least 48 px.
    failures += harmony_failures(HARMONY_SIZES)
    still_playing(page, failures, "tablet")


def part_desk(browser, page, failures: list, shot) -> None:
    tablet_half(page, failures, "landscape", 1)
    # F6 slice c (spec 10.6): at the Y700 viewport every performing control 10 mm and inside its thumb's reach.
    walk_perform_mm(page, failures)


def part_desk_2(browser, page, failures: list, shot) -> None:
    tablet_half(page, failures, "landscape", 2)
    # DT-5: a wide screen with a mouse, in a page of its own.
    walk_desktop(browser, page.url.split("#")[0], failures)


def part_dock(browser, page, failures: list, shot) -> None:
    tablet_half(page, failures, "portrait", 1)


def part_dock_2(browser, page, failures: list, shot) -> None:
    tablet_half(page, failures, "portrait", 2)


def part_hands(browser, page, failures: list, shot) -> None:
    start_groove(page, failures)
    # T3 slice b: the punch pads on the phone's Mix page and both tablet layouts, a finger held, slid off and lifted.
    walk_punch(page, failures, True)
    # T3 slice c (spec 9.5, 9.6): two dials, an XY pad and a pad, three pads, each its own finger; the pads' pulse and
    # a moved dial's ghost with motion on and off.
    walk_fingers(page, failures)
    # F5 slice d (spec 9.6): the harmony pad with Cut, DROP and a section pad, each its own finger.
    walk_harmony_fingers(page, failures)
    # walk_harmony_fingers leaves the phone on the Play tab.
    # P10d: later taps of Play and Stop in Simple and Advanced, and a Stop during a drop's build, each sampled.
    walk_play_button(page, failures, "hands")
    page.click('[data-appmode="advanced"]')
    stop_on_the_bar(page, failures)
    # T3 slice b: a punch pad pressed while stopped does nothing visible.
    walk_punch(page, failures, False)


def part_harmony(browser, page, failures: list, shot) -> None:
    # F5 slice e (spec 10.4): a recorded take of a slide across every lane, no jump past the line: in three vibes, then
    # in the first three of drop group 1. walk_harmony_slide puts back the viewport and the song it found.
    start_groove(page, failures)
    walk_harmony_slide(page, failures, SLIDE_VIBES, "harmony slide")
    walk_harmony_slide(page, failures, drop_one_vibes(page)[:3], "harmony slide (drop group 1)")
    # G7: the phone's pad takes touches at its edges, and Latch a second finger.
    walk_harmony_phone(page, failures)


def part_lab(browser, page, failures: list, shot) -> None:
    # F3 (spec 10.3): the lab at #lab plays both planners of one seed, and its tally survives a reload.
    walk_lab(browser, failures)


def part_vibes(browser, page, failures: list, shot) -> None:
    # P3's vibes (25 since F7) from the picker and P4's Simple Chords.
    walk_p3(page, failures, 1)


def part_vibes_2(browser, page, failures: list, shot) -> None:
    walk_p3(page, failures, 2)
    walk_p4(page, failures)
    # S2 review S3: one drawn take, the switch off, through the real engine.
    walk_drawn_take(page, failures)


# S2 review S3: what a song draws (key, bpm, each section's chords, every layer seed), read in the page.
DRAWN_PARTS = """(s) => {
  const seeds = [];
  const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object')
    for (const [k, v] of Object.entries(o)) { if (k === 'seed' && typeof v === 'number') seeds.push(v); else walk(v); } };
  walk(s.sections);
  return { key: s.key, bpm: s.bpm, chords: JSON.stringify(s.sections.map((x) => x.chords)), seeds: JSON.stringify(seeds) };
}"""


def walk_drawn_take(page, failures: list, vid: str = "deepHouse") -> None:
    """S2 review S3: the scripts' switch off for one tile tap, so a drawn take (drawVibe: library chords, new layer
    seeds) plays through the real engine: it lands, differs from the vibe's fixed song, and every instrument sounds
    with a tone in its first two bars. The switch is set back after it (the page's init script sets it on a reload)."""
    E = "window.__groovebox"
    page.click('[data-appmode="simple"]')
    page.click('[data-tab="play"]')
    if not page.evaluate(f"{E}.playing"):
        page.click("#play")
        wait_for(page, f"{E}.playing", 3.0)
    v = next(x for x in page.evaluate("window.__vibes") if x["id"] == vid)
    page.evaluate("localStorage.removeItem('groovebox.fixedSong')")
    try:
        page.click("#new-jam")
        wait_for(page, f"{E}.position().step >= 2 && {E}.position().step <= 8", 6.0)
        page.click(f'[data-vibe="{vid}"]')
        if not wait_for(page, f"{E}.getSong().style === {vid!r} && !{E}.pendingLoad()", 10.0):
            failures.append(f"drawn take of {vid}: did not land")
            return
    finally:
        page.evaluate("localStorage.setItem('groovebox.fixedSong', '1')")
    time.sleep(0.4)  # the scheduler's look-ahead
    got = page.evaluate(f"({DRAWN_PARTS})({E}.getSong())")
    fixed = page.evaluate(f"({DRAWN_PARTS})(window.__vibeSong({vid!r}))")
    differ = [k for k in ("key", "bpm", "chords", "seeds") if got[k] != fixed[k]]
    if not differ:
        failures.append(f"drawn take of {vid}: the fixed song loaded with the switch off ({got['key']}, {got['bpm']} bpm)")
    lo, hi = v["range"]
    if not lo <= got["bpm"] <= hi:
        failures.append(f"drawn take of {vid}: {got['bpm']} bpm outside its range {v['range']}")
    bar_s = 4 * 60 / got["bpm"]
    tones = tone_check(page, bar_s)
    quiet = [f"{i} {tones[i]['top']:.1f} dB" for i in LAYERS if tones[i]["top"] < -60]
    frozen = [f"{i} {tones[i]['tonal']} of {tones[i]['sounding']}" for i in LAYERS
              if tones[i]["top"] >= -60 and tones[i]["tonal"] < TONAL_SHARE * tones[i]["sounding"]]
    if quiet:
        failures.append(f"drawn take of {vid}: silent: {', '.join(quiet)}")
    if frozen:
        failures.append(f"drawn take of {vid}: sound without a tone: {', '.join(frozen)}")
    print(f"drawn take of {v['name']}: {got['key']} at {got['bpm']} bpm, differs from the fixed song in {', '.join(differ) or 'nothing'}; "
          + ("every instrument audible with a tone" if not quiet and not frozen else "SILENT or NO TONE"))


def part_additions(browser, page, failures: list, shot) -> None:
    # P7's additions and their switches on a drone.
    walk_p7(page, failures)


def part_effects(browser, page, failures: list, shot) -> None:
    # P9's effects: audible, tempo-synced, the cap, the Simple and Advanced FX pages.
    walk_p9(page, failures)
    # SU-17: Crush and Shifter in the second audio context of a page (a page of its own).
    walk_second_context(browser, failures)
    # Item 170: Echo still ringing when the first engine is dropped; the second engine must sound.
    walk_echo_fade_context(browser, failures)
    # Item 184: the same for all 12 effects.
    walk_all_fade_context(browser, failures)


def part_clicks(browser, page, failures: list, shot) -> None:
    # P9 review E2, S4: switching each effect on and off, turning each knob and changing a slot's effect make no click on
    # any instrument, each fed a steady sine, and the check is shown to catch a stepped switch of every effect.
    fx_click_checks(page, failures, list(fx_song(page, failures, 1)))


# P10's Drop (spec 8.9, tools/dropcheck.py): the part `drop` walks the Drop, its button and Drop page; then each of
# six parts measures its loudness and width in one group of the 25 vibes (five in drop-1, Signature first; four in each
# other; Ambient and Drone in drop-6, which also makes the drop at the loudest settings), each group in its own browser so a failure on one vibe reruns only its group.
def part_drop(browser, page, failures: list, shot) -> None:
    walk_drop(page, failures)


def part_drop_1(browser, page, failures: list, shot) -> None:
    drop_vibes(page, failures, 1)
    # F2 (spec 10.5, tools/kickcheck.py): in Deep house (this group's), the master under the limit through a drop with
    # Pump at full and the loudest kick (Punch 1, Click 1, Root on). It stays after the group's drops, where it always
    # stood: right after walk_drop it once read the drop's first bar 3 dB up; the cause was in the check (docs/reviews/006-first-bar.md).
    failures += check_peak(page)


def part_drop_2(browser, page, failures: list, shot) -> None:
    drop_vibes(page, failures, 2)


def part_drop_3(browser, page, failures: list, shot) -> None:
    drop_vibes(page, failures, 3)


def part_drop_4(browser, page, failures: list, shot) -> None:
    drop_vibes(page, failures, 4)


def part_drop_5(browser, page, failures: list, shot) -> None:
    drop_vibes(page, failures, 5)


def part_drop_6(browser, page, failures: list, shot) -> None:
    drop_vibes(page, failures, 6)


def part_kick(browser, page, failures: list, shot) -> None:
    # F2 (spec 10.5): the kick quadrant on every size and mode (tools/shots.py), then the kick's own sound
    # (tools/kickcheck.py): Root's tuning in three keys and C, Punch's and Length's ends.
    walk_kick_pad(page, failures)
    walk_drum_desks(page, failures)
    failures += check_tune(page)
    failures += check_axes(page)


def part_bass(browser, page, failures: list, shot) -> None:
    # F0 review S1, S2, E1, M1 (tools/basscheck.py): the main thread stalled in bass note starts, for the vibe's square,
    # FM and noise; the old wave set never disposed under its sub; no voice set's start given up.
    walk_bass_run(page, failures)


def part_kick_sweep(browser, page, failures: list, shot) -> None:
    # F2 (spec 10.5, tools/kickcheck.py): every axis swept while the kick plays (no step, no retrigger, at once), the ten
    # other vibes against the old voice's fixture.
    # The sweep needs a quiet machine (F2 review S3): a main-thread stall hands kicks to the audio clock late. Steps are
    # measured from each kick's onset in the audio; a capture with a late kick is taken again once, and a kick late
    # in both fails as late, by its own message.
    failures += check_sweep(page)
    failures += check_others(page)


def part_morph(browser, page, failures: list, shot) -> None:
    # P11 (spec 8.11): Morph, its controls, ten minutes of Signature run dry, a hand, a drop, and Morph off.
    walk_morph(page, failures)


def part_morph_long(browser, page, failures: list, shot) -> None:
    # P11 (spec 8.11): ten minutes of Ambient left to Morph, live, against the seeded journey.
    walk_morph_ten(page, failures)


# T3 slice c (spec 9.5): the page's own thread while the trace runs: the longest gap between animation frames and the
# longest task the browser reports (PerformanceObserver longtask, 50 ms and over).
STALL_START = """() => {
  const s = { worst: 0, longest: 0, frames: 0, run: true, last: performance.now() };
  window.__stall = s;
  try {
    s.obs = new PerformanceObserver((l) => { for (const e of l.getEntries()) s.longest = Math.max(s.longest, e.duration); });
    s.obs.observe({ type: 'longtask', buffered: false });
  } catch (e) { s.longest = -1; }
  const tick = () => { const n = performance.now(); s.worst = Math.max(s.worst, n - s.last); s.last = n; s.frames++; if (s.run) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}"""
STALL_READ = """() => { const s = window.__stall; s.run = false; if (s.obs) s.obs.disconnect(); return { worst: s.worst, longest: s.longest, frames: s.frames }; }"""


# T3 review S3: the order of the motion cost's runs, alternating which comes first, so drift over the run (the container
# warming, a background task) falls on both sides alike: four runs each way.
MOTION_ORDER = (True, False, False, True, True, False, False, True)


def _median(xs: list) -> float:
    v = sorted(xs)
    n = len(v)
    return float("nan") if not n else (v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2)


def walk_motion_cost(browser, page, failures: list) -> dict:
    """T3 slice c, review S3: at the desk (1280 x 800, Advanced, the whole Mix beside the pads: meters, pulses, the ghost
    dials), everything on and playing, the audio load (measure_cost, six seconds of the webaudio trace) and the worst
    stall of the page's thread over six seconds of its own, untraced, with motion on and off (the Mix switch), four runs
    each way in MOTION_ORDER. Prints every run, then the median, the best and the worst of each way. Reported, not
    judged: figures in docs/reviews/T3-measure.md."""
    page.set_viewport_size({"width": 1280, "height": 800})
    wait_for(page, "document.documentElement.dataset.size === 'landscape'", 2.0)
    page.click('[data-appmode="advanced"]')
    page.click('[data-tab="mix"]')
    page.evaluate("(s) => window.__groovebox.loadSong(s)", FIRST_SONG[0])
    if not page.evaluate("window.__groovebox.playing"):
        page.click("#play")
    page.evaluate("window.__groovebox.switchSection(1)")
    wait_for(page, "window.__groovebox.position().section === 1", 4.0)
    runs: dict = {"motion on": [], "motion off": []}
    for i, on in enumerate(MOTION_ORDER):
        page.click(f'[data-motion="{"on" if on else "off"}"]')
        label = f"motion {'on' if on else 'off'}"
        time.sleep(0.5)
        out = measure_cost(browser, page, f"desk, everything on, {label}, run {i + 1}", True)
        # The stall over six seconds of its own, without the trace (starting and stopping a trace stalls the page).
        page.evaluate(STALL_START)
        time.sleep(6.0)
        st = page.evaluate(STALL_READ)
        out.update(stall_ms=st["worst"], longtask_ms=st["longest"], frames=st["frames"])
        print(f"cost T3 run {i + 1} {label}: worst main-thread stall {st['worst']:.1f} ms between frames ({st['frames']} frames), "
              f"longest task {st['longest']:.1f} ms; audio load {out.get('load', float('nan')):.1f}%, worst render {out.get('worst_ms', float('nan')):.2f} ms")
        if out.get("worst_ms") is None or st["frames"] < 2:
            failures.append(f"cost T3 {label} run {i + 1}: nothing measured ({out['callbacks']} render callbacks, {st['frames']} frames)")
        runs[label].append(out)
    res = {}
    for label, outs in runs.items():
        summary = {}
        for k in ("load", "worst_ms", "stall_ms", "longtask_ms", "frames"):
            xs = [o[k] for o in outs if o.get(k) is not None]
            summary[k] = {"median": _median(xs), "min": min(xs) if xs else float("nan"), "max": max(xs) if xs else float("nan")}
        print(f"cost T3 {label}, {len(outs)} runs (median, best..worst): "
              f"audio load {summary['load']['median']:.1f}% ({summary['load']['min']:.1f}..{summary['load']['max']:.1f}); "
              f"worst render {summary['worst_ms']['median']:.2f} ms ({summary['worst_ms']['min']:.2f}..{summary['worst_ms']['max']:.2f}); "
              f"stall {summary['stall_ms']['median']:.1f} ms ({summary['stall_ms']['min']:.1f}..{summary['stall_ms']['max']:.1f}); "
              f"longest task {summary['longtask_ms']['median']:.1f} ms (..{summary['longtask_ms']['max']:.1f}); "
              f"frames {summary['frames']['median']:.0f} ({summary['frames']['min']:.0f}..{summary['frames']['max']:.0f})")
        res[label] = {"runs": outs, "summary": summary}
    page.click('[data-motion="on"]')
    page.click("#play")
    page.click('[data-appmode="simple"]')
    page.set_viewport_size({"width": 390, "height": 844})
    wait_for(page, "document.documentElement.dataset.size === 'phone'", 2.0)
    return res


def part_cost(browser, page, failures: list, shot) -> None:
    # The P9 worklet load with the transport stopped, then P7's and P9's cost with everything on.
    walk_fx_load(browser, page, failures)
    walk_cost(browser, page, failures)
    # T3: the cost of the movement, on and off, at the desk.
    walk_motion_cost(browser, page, failures)


def setup_vibes(page) -> None:
    # Where the single run's songs walk left the app: the jam renamed and edited, so it is kept in Songs (an untouched
    # first-launch song is replaced by the first vibe, not kept), Advanced, the transport stopped.
    page.click('[data-tab="play"]')
    page.click("#songs-open")
    page.fill("#song-name", "Smoke jam")
    page.click("#song-rename")
    page.click('[data-tab="mix"]')
    drag(page, '[data-dial="saturation"]', 0, -40)
    time.sleep(0.8)  # the save follows edits after 0.4 s
    page.click('[data-appmode="advanced"]')
    page.click("#play")
    wait_for(page, "!window.__groovebox.playing", 3.0)


# The smoke in parts, run in this order, each in its own browser from a first launch (open_app). Together they run
# every check of the old single run, with the drop's vibes split into groups drop-1 to drop-6 (tools/smoke_parts.py
# checks that every check sits in a part and that DROP_GROUPS matches the drop parts).
PARTS = [
    ("core", part_core, None),
    ("levels", part_levels, None),
    ("controls", part_controls, None),
    ("layers", part_layers, None),
    ("songs", part_songs, None),
    ("screens", part_screens, None),
    ("text", part_text, None),
    ("desk", part_desk, None),
    ("desk-2", part_desk_2, None),
    ("dock", part_dock, None),
    ("dock-2", part_dock_2, None),
    ("hands", part_hands, None),
    ("harmony", part_harmony, None),
    ("lab", part_lab, None),
    ("vibes", part_vibes, setup_vibes),
    ("vibes-2", part_vibes_2, setup_vibes),
    ("additions", part_additions, None),
    ("effects", part_effects, None),
    ("clicks", part_clicks, None),
    ("drop", part_drop, None),
    ("drop-1", part_drop_1, None),
    ("drop-2", part_drop_2, None),
    ("drop-3", part_drop_3, None),
    ("drop-4", part_drop_4, None),
    ("drop-5", part_drop_5, None),
    ("drop-6", part_drop_6, None),
    ("kick", part_kick, None),
    ("kick-sweep", part_kick_sweep, None),
    ("bass", part_bass, None),
    ("morph", part_morph, None),
    ("morph-long", part_morph_long, None),
    ("cost", part_cost, None),
]
LEDGER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".smoke-ledger.json")


def run_part(root: str, name: str, shot) -> int:
    """One part in its own browser: open_app, the part's setup, the part, then the oscillator patch check (which the
    single run made once at its end). Exits 1 on any failure or page error."""
    fn, setup = next((f, s) for n, f, s in PARTS if n == name)
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(PORT), "--directory", root],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(1)
    failures: list[str] = []
    errors: list[str] = []
    try:
        with sync_playwright() as p:
            chrome = "/usr/bin/google-chrome"
            kwargs = {"executable_path": chrome} if os.path.exists(chrome) else {}
            browser = p.chromium.launch(
                args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"], **kwargs
            )
            page = touch_page(browser)  # DT-5: a phone and a tablet are touched; the desktop has a walk of its own
            # The error and where it was thrown (the first frames of its stack), also printed where it happens in the walk.
            def page_error(e) -> None:
                msg = f"{e} [{' | '.join(x.strip() for x in (getattr(e, 'stack', '') or '').splitlines()[1:9])}]"
                errors.append(msg)
                print(f"PAGE ERROR: {msg}")

            page.on("pageerror", page_error)
            page.on(
                "response",
                lambda r: errors.append(f"{r.status} {r.url}")
                if r.status >= 400 and "localhost" in r.url
                else None,
            )
            # F1: the launch bag is seeded before the first load, so every part opens on the same launch jam (Dub
            # techno, its key and bpm rolled from seed 1); later loads draw from the bag as the app does.
            page.add_init_script(BAG_SEED)
            page.goto(f"http://localhost:{PORT}/index.html")
            wait_for(page, "!!window.__groovebox", 5.0)
            open_app(page, failures)
            if setup:
                setup(page)
            fn(browser, page, failures, shot)
            check_osc_patch(page, failures)
            browser.close()
    finally:
        server.terminate()
        server.wait()

    for e in errors:
        failures.append(f"page error: {e}")
    if failures:
        print(f"PART {name} FAILED")
        for f in failures:
            print(" -", f)
        return 1
    print(f"PART {name} PASSED")
    return 0


def read_ledger(fps: dict) -> dict:
    """The parts green in .smoke-ledger.json on the fingerprint each has now (tools/smoke_parts.py: valid_green)."""
    from smoke_parts import valid_green

    try:
        with open(LEDGER) as fh:
            return valid_green(json.load(fh), fps)
    except (OSError, ValueError):
        return {}


def write_ledger(green: dict) -> None:
    tmp = LEDGER + ".tmp"
    with open(tmp, "w") as fh:
        json.dump({"green": green}, fh, indent=1)
    os.replace(tmp, LEDGER)


def main() -> int:
    args = sys.argv[1:]
    fresh = "--fresh" in args
    part = None
    if "--part" in args:
        part = args[args.index("--part") + 1]
        args = [a for a in args if a not in ("--part", part)]
    args = [a for a in args if a != "--fresh"]
    root = args[0] if args else "dist"
    shot = args[1] if len(args) > 1 else None
    if part:
        return run_part(root, part, shot)

    from smoke_parts import uncovered

    missing = uncovered()
    if missing:
        print("SMOKE FAILED: checks in no part: " + ", ".join(missing))
        print("exit code 1")
        return 1
    from smoke_parts import fingerprints

    fps = fingerprints()
    green = {} if fresh else read_ledger(fps)
    write_ledger(green)
    ran, skipped, failed = [], [], []
    t_all = time.time()
    for name, _, _ in PARTS:
        if name in green:
            skipped.append(name)
            print(f"=== part {name}: green in the ledger for its fingerprint {fps[name][:12]}, skipped", flush=True)
            continue
        print(f"=== part {name}: running", flush=True)
        t0 = time.time()
        cmd = [sys.executable, "-u", os.path.abspath(__file__), root, "--part", name]
        if shot and name == "core":
            cmd.append(shot)
        rc = subprocess.call(cmd)
        mins = (time.time() - t0) / 60
        ran.append(f"{name} {'passed' if rc == 0 else 'FAILED'} ({mins:.1f} min)")
        if rc == 0:
            green[name] = {"fingerprint": fps[name], "seconds": round(time.time() - t0),
                           "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
            write_ledger(green)
        else:
            failed.append(name)
        print(f"=== part {name}: {'passed' if rc == 0 else 'FAILED'} in {mins:.1f} min", flush=True)
    print("smoke fingerprints: " + ", ".join(f"{n} {fps[n][:12]}" for n, _, _ in PARTS)
          + (" (--fresh: ledger ignored)" if fresh else ""))
    print("parts run: " + (", ".join(ran) if ran else "none"))
    print("parts skipped, green in the ledger: " + (", ".join(skipped) if skipped else "none"))
    print(f"this run: {(time.time() - t_all) / 60:.1f} min")
    if failed:
        print(f"SMOKE FAILED: {', '.join(failed)} (exit code 1)")
        return 1
    print(f"SMOKE PASSED: all {len(PARTS)} parts green on their fingerprints (exit code 0)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
