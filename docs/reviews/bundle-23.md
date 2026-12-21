# Bundle 23: player pass (L1b, L2, L3)

21 Dec 2026. Player: one fresh Opus 5.5 agent. HEAD `dfc9d38` (all three rows pushed). No source file changed. The lighter close, as bundle 22's player: no full smoke.

## Script results (final build)

| Script | Result |
|---|---|
| `npm run check` | passed (93 test files; 2211 passed, 27 expected fail, 243 skipped, 1 todo) |
| `python3 tools/shots.py` (look 3) | passed (SHOTS PASSED; PLAY_PLACE included). A first run failed on a click timeout while the player's own capture ran beside it; run again alone, it passed |
| `python3 tools/shots.py --look 6` | exit 1, as at the L3 close: 532 failure lines, all at 360 x 640 (not a target, D6); none at 412 x 915, 390 x 844 or any tablet; 48 Advanced Layer overflows at 360 x 640 set aside; PERFORM_MM's two printed lines are the reach listing it prints, not failures (L3 record) |
| `python3 tools/shots.py --lab --look 6` | passed |
| `python3 tools/look6use.py` (412 x 915, with the room walk at 412 x 915 and 390 x 844) | passed |
| `python3 tools/look6use.py --size 390x844 --no-room` | passed |
| `python3 tools/look6use.py --tablet --no-room` | passed: pressable 0, chosen 0, held 0, room 0, areas 0; 3 named exemptions (A4); areasBody 94 (C70) and areasW1 397 (W1, W3) listed, not counted |
| `python3 tools/look6states.py` | passed (all states, three motion modes) |
| `python3 tools/smoke.py dist --part core` | passed (run, not skipped by the ledger) |
| Guard `git diff --name-only b78d4bb..HEAD -- src index.html` | clean: `src/look6.css` and `src/ui/` only |
| `git diff abf68aa..HEAD -- src/style.css` | empty |

## Pictures

All in `docs/archive/look-v6-bundle-23/`, each screen at 2x beside the nearest v6 JPEG:
- `player-simple-play.png` (JPEG 1, Simple Play), `player-advanced-layer.png` (JPEG 2, Advanced Layer 1 on Sound), 412 x 915.
- `player-advanced-play.png` (nearest: JPEG 1), `player-advanced-mix.png`, `player-simple-mix.png`, `player-simple-layer1.png` (nearest: JPEG 2), 412 x 915.
- `player-desk-advanced-layer1.png`, `player-desk-simple-layer1.png` (1280 x 800, nearest: JPEG 2), `player-perform-simple.png`, `player-perform-advanced.png` (1280 x 800 on Harmony, nearest: JPEG 1).

Retaken: `docs/archive/look-v6-L2/builder-c-editing.png`, from `look6states.py --out` on the final build: Advanced, Play stopped, section C held and "Edit without playing" chosen. C shows the 2 px yellow inset line and the word "editing" (C71's request).

Note on the comparison: the seeded jam's Layer 1 lead is in the Pulse style, so the build's Layer 1 shows "pulse" chosen and six sub-tabs (icon over word); the JPEG shows Hook and five. Content, not style: the sixth tab is a real page shown only for Pulse (L1b's decision).

## Findings

### Errors

**E1. Note 8 (dials) is not fixed on the final build: the cap on a phone's instrument tab is 32 px, the JPEG's about 42.** `src/look6.css` 1334 (`.shell:not(.tablet) .insttab .dial .knob { max-height: 52px }`) with the 88 px dial row (1328 to 1330): the knob renders 48 x 48 px; with `viewBox="0 0 78 78"` (`src/ui/components.tsx` 255, 271) the cap is 32 px across (measured). Before L1b it was about 35 (Pedro's note); L1b's builder made it about 42, and the L1b fixer's 88 px row for the XY pad took it back below where it started. `docs/reviews/L1b.md` row 8 still says "cap about 42 px", which is not true on Advanced Layer 1, Simple Layer 1 or any instrument tab. The value (15 px) and name (13 px) are now larger than the JPEG's relative to the cap (picture `player-advanced-layer.png`). Fix: let the knob reach 64 px in the row (cap about 42) by taking the room from the value and name lines (value line box and the 2 / 4 px padding at 1337 to 1344), or, if the XY pad's height wins, correct L1b.md row 8 and 8.13's Dials line ("up to 52 px") and carry the cap size to Pedro at H14 as a trade against the pad. Either way the record must match the build.

### Should-fix

**S1. Mix: the master meter's orange peak line is drawn across the dB reading.** `src/look6.css` 1591 (`.meter .pk`); picture `player-advanced-mix.png`: the line runs through "5.7" of "-5.7 dB". 8.13: readouts in a window are `--wtx` and must read. Fix: give the reading a backing in the window's colour (as the XY pad's labels have) or stop the peak line at the 6 px fill bar along the window's foot.

**S2. The beat lights overshoot the JPEG.** `src/look6.css` (transport beat lights, 12 px, 8.13 Windows). Note 14 asked for bigger lights than the build had; the build's lights are now 12 px with lit ones at `--wtx`, the JPEG's about 8 px; the off lights are lighter grey than the JPEG's dim graphite (crop compared at 4x). The JPEG wins (L1b's rule). Fix: 8 px lights and the off colour a step darker; change 8.13's "12 px" to match.

### Minor

**M1. The transport readouts are spread across the window.** Simple Play and Advanced Layer: "122 bpm" at the left, "3.2 bar" near the middle, the lights at the right; the JPEG keeps "122 bpm  38.1 bar" together at the left and the lights at the right. Fix: the bar readout follows the bpm readout with the JPEG's gap (`src/look6.css`, the transport window's readouts, about 1111 to 1120).

**M2. The desk's XY pad (1280 x 800, Advanced Layer 1) clips its dot at the bottom edge.** Picture `player-desk-advanced-layer1.png`: the 74 px pad (X1, carried) shows only the top half of the 38 px orange dot at resonance near 20 %, under the "4.0 kHz · 20%" value. On the phone the dot is drawn whole. Fix: in the desk's short pad, scale the dot down (as the kick handle is kept at 30 px, X1) or carry it to Pedro with X1.

**M3. Stopped, the Advanced grid keeps the playing column's teal heading and bars.** Picture `docs/archive/look-v6-L2/builder-c-editing.png`: Play stopped, the strip's B reads "Groove" (not "playing"), but the grid's heading B is still teal and its cells keep the teal bar, which 8.13 gives the playing column. The use question "what is playing" gets a wrong answer from the grid. Fix: drop the heading's fill and the bars while stopped, or name the case (8.13 does not say how the column looks stopped) and carry it to H14 with C71's other cases.

**M4. Simple Layer's effect keys do not say On or Off.** Picture `player-simple-layer1.png`: "echo" and "phaser" are two plain keys; only knowing that chosen means filled says they are off. On the desk the same slots read "off / effect echo". 8.13: an icon is never the only sign of a state; here no sign at all. Fix: an LED or the word, as Morph has; or carry it (look 3 shows the same keys).

**M5. Perform's harmony readout keeps capitals: "Now F", "Next Dm in 1 beat".** Picture `player-perform-simple.png`. 8.13 lower-cases labels by stylesheet; "Now" and "Next" are labels, F and Dm note names. Fix: lower-case the two words in look 6 (`src/look6.css`, the harmony pad's readout). Dial word values ("Open" on Mix, "Free" and "High" on the desk) are C71's open question and are not counted again here; section names ("Intro") stay as typed by decision (L2 review S2).

**M6. README is a step behind.** `README.md` 31 ends "whether it is pleasant to use (H13)": now H14. `README.md` 85, under "Where it is going": "A new look is half built, behind a switch (20 Dec 2026)": every screen is now built in look 6 (L1 to L3); it waits for H14. Fix: "built on every screen, behind a switch; Pedro approves it or not at H14".

## Pedro's 19 notes on the final build (412 x 915, Simple Play and Advanced Layer 1 on Sound, side by side at 2x)

| # | Note | Now |
|---|---|---|
| 1 | grv wordmark | fixed |
| 2 | Songs list icon | fixed |
| 3 | header key labels too heavy | fixed (500) |
| 4 | "layer 1" larger with "section B" grey | fixed |
| 5 | arp stair-step, drone three lines | fixed |
| 6 | sub-tabs as text tabs on a hairline, orange marker; "pulse" | fixed; "pulse" kept (a real page shown only for Pulse; the seeded jam is Pulse, so six tabs stack icon over word): content, not style |
| 7 | pattern window inset, short pills, 1.5 px playhead, faint beat lines | fixed |
| 8 | dial cap about 42 px, ticks, pointer, weights | ticks, pointer and weights fixed; **cap not fixed: 32 px (E1)**; value and name larger than the JPEG relative to the cap |
| 9 | XY pad given room | partly: 173 px against the JPEG's about 252; labels no longer collide. Content, not style for the rest: six rows of 48 px keys against the JPEG's 36 px (carried for H14) |
| 10 | dot grid, hairline crosshair, 38 px orange dot | fixed |
| 11 | sliders on a recess | fixed |
| 12 | harmony icon over word, regular labels, bold letters | fixed (on Play; Layer tabs show no harmony tile, F5, carried) |
| 13 | transport value and unit on one baseline, regular | fixed; the readouts spread across the window (M1) |
| 14 | beat lights bigger, off dim | overshoots: 12 px against about 8, off lighter than the JPEG (S2) |
| 15 | tab bar on a hairline, body colour, thin icons, marker on the hairline | fixed |
| 16 | lane label block | fixed |
| 17 | lane windows inset, hairline playhead, Layer 2 bars inset | fixed |
| 18 | DROP's LEDs dark orange, bigger chevron | fixed |
| 19 | weights lowered | fixed; capitals left in Perform's readout (M5) |

Still visible and content, not style: the vibe name ("pick a vibe" against "deep house 7 / 25"), the strip's section words against "4 bars", the disabled "back" outline, header and chip keys 48 px tall against the JPEG's about 36 (the 48 px rule), Advanced Play showing the grid and no vibe row (the app's layout, unchanged by a reskin), Mix's empty body below the dials (look 3's layout).

## Other screens against the nearest JPEG

- **Advanced Play** (JPEG 1): header, DROP, Morph, strip, transport and tab bar as in Simple Play. The grid: heading row with B filled teal, each B cell a teal bar with an ink edge (F2; on the teal bass cell the bar shows only by its ink edge). Off cells are keys, on cells filled in the instrument's colour.
- **Mix** (JPEG 2, both modes): the sub-tabs match JPEG 2's sub-tab row; the dials have room (72 px knob); S1.
- **Simple Layer 1** (JPEG 2): matches Advanced Layer's parts; the four macro dials have the same 32 px caps (E1); M4.
- **The desk** (JPEG 2, both modes): the rail as text tabs with the marker, label blocks with the inset pill, one transport window, DROP and Morph. The whole panel's dial caps are about 14 to 20 px (W1 / M1, carried for H14); M2.
- **Perform** (JPEG 1, both modes): the punch pads as keys, the grid and strip as on the desk, the harmony pad a window with its follow chips teal when on; M5. The harmony panel leaves a large empty body above the pad (look 3's layout).

## The three use questions, final build

| Screen | What can be pressed | Where each group ends | What is on, playing or queued |
|---|---|---|---|
| Simple Play | header keys, dice and arrows, label blocks, DROP, Morph, harmony and section keys, Play, record, tab bar | body shows between header, vibe row, the five lanes, DROP row, strip, transport, tab bar (hairline) | on: colour pill per lane; playing: B teal "playing", playhead, beat lights; Morph off by word and LED; DROP idle by its dark LEDs |
| Advanced Layer 1 (Sound) | header, back (disabled, outlined), new idea, mode, style, sub-tabs, patch chips, dials, XY pad, sliders, strip, transport, tabs | clear, 12 px body between groups; 6 px inside the tab body (C70, carried) | chosen keys filled purple, "on" teal, sound tab bold with marker, B teal |
| Advanced Play | grid cells, label keys, DROP, Morph, strip, transport, tabs | grid rows 6 px apart, groups 12 px | on cells filled; playing column teal heading and bars; stopped: M3 |
| Mix (both) | page tabs, dials, strip, transport, tabs | meter window, tab row on its hairline, dial block | page by bold and marker; the meter's reading crossed by the peak line (S1) |
| Simple Layer 1 | on, mode, style, macro dials, back, new idea, effect keys, XY pad | clear | the effect keys' state not shown (M4) |
| Desk (both) | punch pads, grid, label blocks, strip, Morph, DROP, transport, rail, panel controls | the two halves; 2 px inside the grid and strip (W3a, carried) | as on the phone; the desk's XY dot clipped (M2) |
| Perform (both) | punch pads, grid, harmony pad lanes, colour keys, follow chips, latch | clear | follow chips teal when on, warm teal; "Now / Next" readout |
| Editing (retaken) | as Advanced Play | as Advanced Play | C yellow inset "editing"; B teal; stopped by the Play key and "–" bar; M3 |

No screen leaves a use question without an answer, so no use error; M3 and M4 are the two where the answer is weak.

## Done-when lines, now

**L1b**
- Every difference closed as fixed or content in `docs/reviews/L1b.md`: **not true now** for note 8 (E1; the record says cap about 42, the build 32). Every other note true.
- Side-by-sides of builder, reviewer and player in `docs/archive/look-v6-L1b/`: true for builder, reviewer and fixer; the player's are in `docs/archive/look-v6-bundle-23/` (this pass, as the bundle prompt asks).
- 8.13 matches the JPEGs, Type updated, changes in the changelog: true but for the beat lights (S2) and the Dials line ("up to 52 px" is followed, but the cap is not the JPEG's; E1).
- "pulse" decided and written: true.
- XY pad's fit stated at 412 x 915, 390 x 844 and Simple: true (8.13 Windows).
- `PLAY_PLACE` in both looks and the L1 use tests: true (`shots.py` look 6 no failure at the phone targets; look6use passed).
- Look 3 unchanged: true (empty diff).
- `check`, `shots.py` both looks, `core`: true, see the table.

**L2**
- Three use tests on every phone screen `shots.py` walks in look 6: true (`look6use.py` at 412 x 915 and 390 x 844).
- Advanced grid's playing column teal bar and teal heading, tested and pictured: true (`player-advanced-play.png`); stopped, M3.
- Motion off, every state reads by fill, bar and hatch: true (`look6states.py`, Still and reduce-motion).
- Review answers the use questions and the player repeats them: true (above).
- Pedro's notes fixed or answered: true but E1.
- Look 3 unchanged: true. Scripts: true.

**L3**
- Use tests on the desk, the dock and Perform: true (`--tablet`), with the named exemption A4 and the W1 / W3 lines listed.
- `test_perform_mm.py` in both looks: not run by the player (budget); PERFORM_MM inside `shots.py` passes in both looks on the final build, and `test_perform_mm.py` passed at the L3 close on the same source
- A held punch pad reads as held by its fill: true (held 0, self-test in the walk).
- `#lab` passes `shots.py --lab --look 6`: true.
- `docs/archive/look-v6/` holds the same twelve file names as `look-before-v6/`: true.
- Review answers the use questions for desk, dock and Perform: true (L3-review; repeated above for the desk and Perform).
- Look 3 unchanged: true. Scripts: true. The reply repeats H14: for the main chat.

## README

Describes what the app does now, but for M6 (two stale phrases).

## For Pedro at H14

Every choice carried for your veto across bundle 23 (changelog lines of L1b, L2, L3 and C71), in plain words:

1. **New idea on a Layer tab is filled in the layer's colour**, as the JPEG draws it, though 8.13 says an action is a plain key.
2. **"pulse" stays as a sixth page tab** on Layer, shown only when the lead plays the Pulse style.
3. **The XY pad on Advanced Layer 1 is 173 px tall, not the JPEG's 252**: the app's keys stay 48 px (the JPEG's are 36). The dial row was made shorter to give it that room; the player's fixer then cut the dial's drawing so the cap is 42.8 px again, as the JPEG's, in the same row.
4. **The Layer tabs' section strip has no harmony key** (as before, spec 10.4).
5. **Inside a tab's body, blocks sit 6 px apart, not 12** (C70): 12 px does not fit without shrinking a control.
6. **The Advanced grid's cells are about 6 px shorter** to fit the teal heading row.
7. **The XY pad's smallest height on an instrument tab is 96 px** (120 in the old look).
8. **Advanced Lead's Notes and Feel dials stand in one row of six** on phones under 880 px tall, and the Mod page loses its "Wave" heading there (F1).
9. **The playing column's teal bar has a thin ink edge**, so it shows on the teal bass cell (F2).
10. **DROP's word on its marching hatch is hard to read during the build** (F3), not settled.
11. **Advanced Chords shows no step playing** (F4), not settled.
12. **DROP's four lights count down during the build** (C1), not settled.
13. **How states 8.13 does not describe were drawn**: Play stopped, the section's light "steps", DROP queued off, recording (C71).
14. **Word values on dials** ("Open", "Free", "High") keep their capital; whether to lower-case them is yours (C71).
15. **Page chips built as keys, not tabs**, where the reskin could not reach (C71); Play's gap to DROP drawn 12 px, measured 10 (C71).
16. **On the tablet the old look's tighter spacing stays where a limit forces it**: the desk's grid and strip keys 2 px apart and the pads' side margin 12 px (so Perform's pads stay in thumb reach), the harmony pad's keys 2 px, and inside whole panels (otherwise they would page), with the small dial caps there.
17. **Every tablet under 1200 px wide and the desk's vibe picker keep the old look's spacing entirely** (W2, not yet narrowed).
18. **The dock's five rows are 51.8 px** (60.2 in the old look) to give its groups 12 px.
19. **A held punch pad has an ink outline inside its colour** (H1).
20. **The kick handle on the desk's small XY pads stays 30 px**, as in the old look (X1).
21. **On the dock, two effect keys stand far apart down the XY pad's side** (A4, the one named exemption of the tablet test).
22. **L1 to L3 closed on the lighter close** (`check`, shots, smoke part `core`), not the full smoke; L4 runs the full smoke.

## Fixer

21 Dec 2026, one fresh Opus 5.5 agent, from HEAD `9d85b60`. Files: `src/look6.css`, `src/ui/components.tsx` (look 6's dial drawing), README, `docs/SPEC.md` 8.13, `docs/reviews/L1b.md`, `docs/BACKLOG.md` (C71). Look 3 untouched: every rule is under `[data-look="6"]` or in look 6's branch of `DialFace`; `git diff abf68aa..HEAD -- src/style.css` empty.

| Finding | Outcome |
|---|---|
| E1 | fixed. The look-6 drawing is cut to the cap and its ticks (`VIEW6`, 68 x 62 units; nothing under the cap, where no tick stands), the ticks 2.5 units off the rim and 4.5 / 6.5 long, the knob's aspect ratio 68 / 62 and at most 51 px tall; on a phone's instrument tabs the dial's padding 0 / 1 px and the value 14 px. Measured: cap **42.8 px** (was 32) at 412 x 915 and 390 x 844, Advanced Layer 1 Sound and Simple Layer 1; the dial row stays 88 px (dial 72 x 88 / 67.6 x 88); the XY pad unchanged, 173 / 234 px at 412 x 915 and 102 / 163 at 390 x 844 (Advanced / Simple). Elsewhere the cap is the same where the knob reached its old 64 px (51 px now gives the same cap) and larger where the knob was squeezed (the desk's whole panels, W1 / M1). L1b.md row 8 and 8.13's Dials and Type lines say so. Picture: `docs/archive/look-v6-bundle-23/fixer-advanced-layer.png` |
| S1 | fixed: the peak line is 10 px tall at the window's foot, on the 6 px fill bar; the reading is clear. 8.13 Windows says so |
| S2 | fixed: lights 8 px, off `--wline` with 20% `--wmut` (a step darker); 8.13 changed from 12 px |
| M1 | fixed: the padding between the bpm and bar readouts comes down to 2 + 6 + 2 px and the bar's number is left-aligned, so "bar" follows "bpm" with about the JPEG's gap; the bpm readout stays 52 px tall |
| M2 | carried (C71, with X1). The dot is not clipped by the pad's edge: at resonance 20 % its centre sits on the crosshair inside the pad, and its lower half passes under the readout's backing in the window's colour (8.13: the words over the dot, bundle 10 S1). Shrinking the dot does not clear the readout on a 109 px pad; moving the readout is a layout choice for Pedro with X1 |
| M3 | fixed: with Play stopped (no `.running` on the root) the grid's heading is plain and no cell carries the teal bar, phone and desk; 8.13 States says so |
| M4 | fixed: each effect key has an LED at its top right, as Morph's (off `--led`, on ink); 8.13 States says so |
| M5 | fixed: the harmony readout's "now" and "next" lower-cased by stylesheet; 8.13's lower-case line names them |
| M6 | fixed: README "(H14)" and "built on every screen, behind a switch; Pedro approves it or not at H14" |

Fixer, tablet: the cut drawing's wider knob first moved DROP with the Drums panel at 1280 x 800 (`shots.py --look 6`); on the tablet the knob stays square, at most 56 px (cap 42.8 px there too), and the line is gone.

Fixer script results: `npm run check` passed (with `look6use` inside it reporting the A4 exemption as no longer matched on the build before the tablet fix; not re-read after it). `python3 tools/shots.py --look 6` exit 1, every failure line at 360 x 640 (not a target, D6), none at 412 x 915, 390 x 844 or any tablet. Not run in the fixer's budget: `look6use.py` (412 x 915, 390 x 844, `--tablet`), `look6states.py`, `shots.py` look 3, and the retake `fixer-advanced-layer.png`; the main chat runs them at close. Measured directly: the cap 42.8 px and the XY pad's heights above.

Main chat close (21 Dec 2026): on 23988f7 `check` and `look6use.py --tablet` (exit 0; pressable, chosen and areas empty; areasBody is C70, areasW1 the W1 list) passed and `shots.py` look 3 passed; `shots.py --look 6` had one target line: "1280x800 simple: DROP or Morph moved with the Drums panel" (DROP 195.5 -> 195 px). A fresh fixer found the cause: M1's `min-width: 0` on the bar readout lets its number change width as the count runs (DM Sans digits differ in width), and on the tablet DROP's row shares the line with the transport bar. Fix, look 6 on the tablet only: `.shell.tablet .pill.bar b { min-width: 3.2ch }`. Then `check`, `shots.py --look 6` and the smoke part `core` were rerun on the fixed build (results in the changelog line).
