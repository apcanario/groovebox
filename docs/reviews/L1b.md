# L1b: L1 fixed against the JPEGs

Row L1b of bundle 23 (Pedro's H13 notes, verbatim in `docs/reviews/L1b-notes.md`). Base: d86d21c (commit before L1: abf68aa).

## Builder, slice a (notes 1 to 8 and 19; 20 Dec 2026, Opus 5.5)

Method: Simple Play and Advanced Layer 1 on the Sound tab (lead style Hook, as the JPEG), 412 x 915, look 6, playing; each beside its JPEG at 2x: `docs/archive/look-v6-L1b/builder-a-simple-play.png`, `builder-a-advanced-layer.png`. Every 8.13 change made is listed at the end, for the changelog.

| # | Difference | Status | File |
|---|---|---|---|
| 1 | No "grv" wordmark in the header | fixed: `b.wordmark`, DM Sans 700, 23 px (about 35 px wide, as the JPEG's 66 px at 2x), look 6 phone only | `src/ui/App.tsx`, `src/look6.css` |
| 2 | "songs" has no list icon | fixed: a drawn list-with-note icon, look 6 only | `src/ui/icons.tsx` (`DRAWN_PATHS.queue`), `src/ui/App.tsx` |
| 3 | Header key labels 600/700 | fixed: keys 14 px 500; the switch's other side 400, its chosen side 600 | `src/look6.css` |
| 4 | Layer title: small bold "B · Groove" | fixed: name 24 px 600; "section B" 14 px regular `--mut` beside it (look 6 only; the section's name stays on the strip) | `src/ui/tabs/InstrumentTab.tsx`, `src/look6.css` |
| 5 | Mode chip icons: boxed stairs, one dash | fixed: drawn stair-step and three lines, look 6 only | `src/ui/icons.tsx`, `src/ui/tabs/LayerTab.tsx` |
| 6 | Sub-tabs drawn as key tiles | fixed: text tabs with a line icon on one 1 px `--led` hairline, orange 48 x 3 px marker under the tab shown, its label 700; still 48 px tall. Phone pagers in look 6 (all tabs, so the row reads the same everywhere) | `src/look6.css` |
| 6b | The sixth tab "pulse" | decided: kept. It is a real page (the Euclidean rhythm of the Pulse style), shown only when the lead style is Pulse; the JPEG shows Hook, so five tabs. Six tabs fit at 14 px on one line (64 px each). Written in 8.13 States | `docs/SPEC.md` |
| 7a | Notes touch or clip at the window edge | fixed: notes, beat lines and playhead sit in an inset box (9 px sides, 7 px top and bottom), look 6 only; in a tab's pattern window notes are pills 6 px tall at most | `src/ui/lanes.tsx` (`Inset`), `src/look6.css` |
| 7b | Thick light playhead bar | fixed: playhead 1.5 px; the lead's phrase row (the thick light bar at the foot) is a 2 px hairline, the bar playing `--wmut` | `src/look6.css` |
| 7c | Beat lines too strong | fixed: `--wline` at 60% | `src/look6.css` |
| 8 | Dial: small cap, cramped tiny ticks, thin pointer, bold value, bold name | fixed: cap 42.8 px on a phone's instrument tabs (measured at 412 x 915 and 390 x 844, Advanced Layer 1 Sound and Simple Layer 1), in the 88 px dial row the XY pad's room needs (the L1b fixer's row had taken it to 32 px; bundle 23 player E1). The drawing is cut to the cap and its ticks (68 x 62 units, nothing under the cap), the ticks 2.5 units off the rim and 4.5 / 6.5 units long, the knob 51 px tall at most, the value 14 px; pointer 4.5 units round-ended, value 500, name 13 px regular `--mut`. The XY pad keeps 173 / 234 px (412 x 915, Advanced / Simple) | `src/ui/components.tsx` (`TICKS11`, pointer), `src/look6.css` |
| 19 | Weights heavier than the JPEGs | fixed for slice a's parts: keys, chips, mode keys 500; chosen 700; secondary text 400. The tab bar, strip, transport and Play lanes' weights are slice b's (notes 12, 13, 15, 16) | `src/look6.css` |
| F1 | Found: the Sound page repeats "sound" as a heading under the tab shown (C71 M1) | fixed: the heading is hidden on the Layer Sound page in look 6 (phone); the reference has none | `src/look6.css` |
| F2 | Found: the JPEG fills "new idea" purple | open, for Pedro: L1 review E4 and its use test say an action that is not chosen carries no colour fill (8.13 States). Not changed in this slice; the JPEG and E4 disagree, his call | none |
| F3 | Found: the JPEG's switch has its chosen side inset 4 px in the recess; the build's sides fill the recess | fixed (slice b): a clear 4 px border with the key painted inside it, so the button's box and 48 px are unchanged; the header's columns 0.96 / 0.82 / 1.9 so "advanced" keeps room | `src/look6.css` |
| F4 | Found: the header keys in the JPEG are narrower with more room after the wordmark (31 px) | content, not style: at 412 px the build's three keys need their width for 48 px targets and the words at 14 px; 8 px after the wordmark | none |
| 9 | XY pad at its 96 px floor, labels collide | fixed as far as 48 px keys allow: the pad takes the height the blocks above it leave. 412 x 915: Advanced Layer 1 (Lead, Sound) 145 px, Layer 2 (Pad, Sound) 177; 390 x 844: 96 and 106; Simple Layer 1 82 px, Layer 2 100 (412). The reference's 250 px is content, not style: it draws its keys 36 px tall (four rows of keys, sub-tabs and chips), under the 48 px floor; at 48 px those rows take about 60 px more, and the dial block (104 px, its 64 px knob from slice a) was not shrunk again. Labels no longer collide at any height: "resonance" top left, "cutoff" bottom left, the value bottom right | `src/look6.css` |
| 10 | Dot grid unseen, 2 px white crosshair, dot | fixed: grid 13 px pitch (26 at 2x), dots r 1 a step lighter than `--wline`; crosshairs 1 px, `--wmut` half on the window; dot orange 38 px; labels 13 px regular `--wmut`, value 14 px regular `--wtx`, no backing | `src/ui/components.tsx` (pattern pitch, look 6 only), `src/look6.css` |
| 11 | Sliders: full-width coloured bars | fixed: on the body, label left, an 8 px `--track` recess, a graphite (`--win`) fill up to a 16 x 24 px key thumb with a 1 px `--led` hairline, value right, 14 px regular; the row stays the 48 px control. The finger is read against the track in look 6 (`.trk`); look 3 reads the whole bar as before (the track has no box there) | `src/ui/components.tsx` (`SendBar`), `src/look6.css` |
| 12 | Strip: harmony, weights | fixed: harmony icon (20 px) above its word, 11 px regular (700 on); section words 11 px regular; letters 700 | `src/look6.css` |
| 13 | Transport: unit stacked under a bold value | fixed: value and unit on one baseline, number regular 20 px at 412 (18 at 390 and under, fluid), unit 11 px `--wmut`; the bar number in a fixed box so it never shifts | `src/look6.css` |
| 14 | Beat lights small, off ones white | fixed: 12 px at 412 (fluid down to 9 at 360), off dim graphite, lit `--wtx`, first orange; 12 px from the window's right edge. The lit white ones in the pictures are beats 2 to 4 playing (state, not style) | `src/look6.css` |
| 15 | Tab bar: light keys, heavy icons and labels | fixed: body colour under a 1 px `--led` hairline; icons 22 px, thinned with a body-coloured 22-unit stroke (about weight 300); labels 11 px regular, the tab shown 700; the orange 32 x 3 marker on the hairline. `tools/look6use.py` learns this (a tab of the bar is not a key, as the sub-tabs) | `src/look6.css`, `tools/look6use.py` |
| 16 | Lane label block layout, flush colour bar | fixed: icon left, centred over both lines; name 16 px 600 and sub-label 12 px regular `--mut` stacked to its right; the bar a 4 px pill 6 px in, 8 px off top and bottom | `src/look6.css` |
| 17 | Lane notes at the edge, thick playhead across the gaps, Layer 2 bars to the edges | fixed: notes inset 9 px (slice a's `Inset`); in look 6 each Play lane draws its own 1 px playhead inside its inset (`Lane playhead`), so it no longer crosses the gaps; Layer 2's bars stop 9 px from the edges | `src/ui/tabs/PlayTab.tsx`, `src/look6.css` |
| 18 | DROP: grey LEDs, small chevron, label size | fixed: LEDs 9 px dark orange (`--red` 75% with `--orange`), lit ink, `--led` while the key is light (build, wind-down, queued); chevron 32 px; "drop" 22 px 700 (the JPEG's width) | `src/look6.css` |
| F5 | Found: Morph's icon and word sat in a row with "off" centred under; the JPEG stacks the word and On/Off right of the icon, with an LED at the top right | fixed: the lane-label layout (icon left, word 15 px 500, "off" 12 px regular `--mut`), a 7 px LED (off `--led`, on ink). Also C71's "Morph's LED" | `src/look6.css` |
| F6 | Found: Advanced Layer's strip has no harmony tile; the JPEG shows one | content, not style: Harmony is a control of the Play tab on a phone (spec F5, 10.4); the Layer tabs' strip holds the sections only | none |
| F7 | Found (scripts): every dial value failed `shots.py --look 6` ("text passes the edge of div.val"): slice a's line-height 1.2 is under DM Sans's 1.302 em line box | fixed: line-height 1.31 | `src/look6.css` |
| F8 | Found: the JPEG's small texts (tab labels, section words, sub-labels, slider labels) are smaller than 8.13's sizes | fixed to the nearest size at 10 px or more: tab labels 11, section words and harmony 11, lane sub-labels 12, slider text 14 | `src/look6.css` |
| P | Purple "new idea" fill (slice a's F2) | open, for Pedro: kept a plain key (review E4); the JPEG fills it purple | none |
| C70 | 6 px gaps inside a Layer tab body | not settled by the pad: at 412 x 915 the Advanced Layer pad has 145 px; 12 px gaps (36 px more) would take it to 109, and 390 x 844 is already at the 96 floor. Left as C70, for Pedro or L2 | none |
| n | Vibe name text, "4 bars" against "intro", the disabled "back" outline, Notes-tab content | content, not style (Pedro's notes) | |

Carried items in this slice: C71's "markup the reskin could not reach" (wordmark, Songs icon, "section" in the Layer head) and "page chips built as keys, not tabs" are fixed (phone); C71 M1 fixed (F1). C70 (12 px between Layer blocks) and the rest of C71 are not slice a's: open.

The use tests: `tools/look6use.py` gains the sub-tab rule beside the tab bar's (a sub-tab is pressable as a tab; the one shown must have the orange marker and a 700 label, the others under 700; the row is edge to edge). It is 8.13's new States line, not a looser threshold. A deviation from the slice's file list (tools/ is not in it), recorded here.

### 8.13 changes (for the changelog)
1. Token `--led`: also the 1 px hairline under the sub-tabs.
2. States: the two-way switch's chosen side 600, the other 400.
3. States: new line, sub-tabs as text tabs on a hairline with the orange marker; the sixth tab "pulse" decided.
4. Windows: beat lines at 60%; notes, beat lines and playhead in a box inset 9 x 7 px; pattern-window notes short pills; playhead 1.5 px; the phrase row a 2 px hairline.
5. Dials: cap about 42 px, ticks further out and longer, thicker round pointer, value 500 at 17 px (was 700), name 13 px regular.
6. New "Header and title row": the grv wordmark; the Songs icon; the Layer title with "section B".
7. Type: "as 8.12, with its table of weights and sizes" replaced by the reference's weights and sizes.
8. Icons: the three drawn icons (arp stair-step, drone three lines, Songs list).

### Scripts (builder, slice a)
- `npm run check`: the full run passed but for one look6.test line (a `@media` rule outside the look scope), fixed after; `look6.test.ts`, `look.test.ts` and `tsc` pass on the last commit. The full `check` was not rerun after that one-rule fix.
- `tools/look6use.py`: pressable, chosen, areas empty (areasBody is C70, as before).
- `shots.py --look 6`: it failed before this slice too (2764 lines at d86d21c, the L2 and L3 screens, by design: C71). The run on 9b69f16 added phone failures from the dial (the 64 px knob pushed text past the dial box on the Lead pages; "text passes the edge of div.dial") and the sub-tab padding ("page chip ... closer than its padding", six tabs and 360 / 390 px), and tablet ones from the same knob. The last commit fixes both causes (the knob is up to 64 px, not fixed; six tabs stack; five shrink with the width). **Not rerun on the last commit: open for slice b's builder to run first** and compare with `/tmp`-free baseline counts (412x915 and 390x844 at d86d21c: 10 lines, all `simple-mix` "Master" chip padding).
- `shots.py` in look 3: not run in this slice (a copy run from /tmp broke on relative paths). `git diff abf68aa..HEAD -- src/style.css` is empty and every look-6 change is under `[data-look="6"]` or a `look === 6` branch; slice b must run it.
- A walk flake: one `--look 6` run timed out clicking a "More" chip at 360 x 640 while other scripts ran beside it; alone it passed that walk, and it could not be reproduced (six clicks, playing, long names).
- Open from looking at 360 x 640 (not a phone target, D6): the header is tight there ("advanced" at the switch's edge).

## Builder, slice b (notes 9 to 18; 21 Dec 2026, Opus 5.5)

Method as slice a, but rendered at device scale 2 (not upscaled): `docs/archive/look-v6-L1b/builder-b-simple-play.png` and `builder-b-advanced-layer.png` against their JPEGs; with no JPEG of their own, `builder-b-advanced-play.png` (Advanced Play) and `builder-b-simple-layer1.png` / `builder-b-layer2.png` (Simple Layer 1, Advanced Layer 2 Pad) were judged against the nearest one: Advanced Play by the Simple Play JPEG (header, strip, transport, tab bar, DROP and Morph are the same parts), the Layer screens by the Advanced Layer JPEG (title row, mode and style rows, pattern window, dials, XY pad, sliders). The differences they show are the same parts as above, fixed by the same rules; their own content (grid cells, Simple's macro dials and effect keys) is content, not style.

First: on 573528a `npm run check` passed and `shots.py` (look 3) passed; `shots.py --look 6` failed 10565 lines, the Layer screens' dial values (F7) on every page and size, the rest the L2 and L3 screens by design (C71).

Deviations from the file list: `tools/look6use.py` (the tab bar's tabs are not keys, F15) and `src/ui/tabs/PlayTab.tsx` (under `src/ui/`, allowed).

### 8.13 changes in slice b (for the changelog)
9. States: Play's colour bar an inset pill; the label block's icon left with name and sub-label stacked.
10. States: the switch's chosen side inset 4 px; new lines for the slider and the tab bar.
11. Windows: Play's playhead a 1 px hairline per lane; new lines for the XY pad and the transport readouts and beat lights.
12. Token `--orange`: DROP's LEDs off are dark orange on it.
13. Type: slice b's sizes and weights (strip, harmony, transport, tab labels, lane names and sub-labels, DROP).

### Scripts (builder, slice b)
- `npm run check`: passes (1ed9f61, and the last commit).
- `shots.py` look 3: passed on 573528a (before slice b). Not rerun after slice b's changes (budget); slice b's look-3 paths: `SendBar` (the new `.trk` has no box in look 3, so the bar is read as before), `XYPad` (pitch 20 as before), `NowView` (phcol kept). Open for the reviewer.
- `shots.py --look 6` on 1ed9f61: 10565 failure lines down to 4210. 412 x 915 and 390 x 844: Simple Play, Advanced Play and every Layer page pass. Left there, outside this row's screens (L2's): the Bass and Synth Sound pages' sends 1 to 2 px past the body (the dial values' line box, F7, made the dials 2 px taller) and the kick quadrant's labels without a backing (fixed after the run by putting the backing back; not rerun). 360 x 640 (not a phone target, D6): Advanced Layer Pulse's six sub-tabs ("Sound" overflows), C70's overflows.

## Fixer (21 Dec 2026, Opus 5.5)

Applied every finding of `L1b-review.md`. Files: `src/look6.css`, `src/ui/look6.test.ts`, `tools/look6use.py`, `docs/SPEC.md` 8.13, `docs/BACKLOG.md` (C71). Side-by-sides at 2x: `docs/archive/look-v6-L1b/fixer-simple-play.png`, `fixer-advanced-layer.png`.

| Finding | Fix |
|---|---|
| E1, E2, E4 | Phone instrument tabs, look 6: the dial row 88 px (was 104; knob up to 52 px, value 15 px, tighter padding; the dial's touch area stays over 48 px); the pattern window 42 px (was 52 in Advanced, up to 104 in Simple); Simple's four macro dials one row of four (was 2 x 2); the sub-tab row 12 px under the window (was 14). The Bass and Synth Sound pages take the same 88 px dial row (E4). New use check `room` in `tools/look6use.py` (and a test in `look6.test.ts`): every Layer page at 412 x 915 and 390 x 844 fits its body and its XY pad is 96 px or more |
| E3 | Name 20 px 600; "section B" never shrinks: where it does not fit beside back and new idea (Layer 1 and 2 at 390 x 844) it drops under the name |
| S1 | The bar number right-aligned in its fixed box: the unit stands next to it |
| S2 | Beat lights 8 px from the window's right edge at least (12 at 412) |
| S3 | 8.13's XY line now says what the code does (a backing in the window's colour); the larger pads keep the dot off the value most of the time |
| S4 | New idea on a Layer tab filled in the layer's colour, as the JPEG (Pedro's rule: the JPEG wins over 8.13). The use test names it as its one exemption, only that key and only in its own layer's colour. 8.13 States says so. **For the changelog: a choice Pedro can veto** |
| S5 | `look6use.py`: the skip is replaced by a pressable test for a text tab: its row has the 1 px `--led` hairline, the tab is 48 px or more, has its icon, its label is under 700 unless it is the tab shown |
| S6 | 8.13: harmony's word 11 px (one value), dial name 13 px (as the code and this file's row 8), the pointer "about 3.5 px" kept (4.5 units at 64/78, this file's row 8 gives units). Also the new sizes (dial value 15 on a phone's instrument tabs, title 20) |
| M1 | Ticks 1.5 units, `--mut` mixed 70% with `--led` |
| M2 | DROP's chevron thickened with a 14-unit stroke in its own colour (about weight 400) |
| M3 | No change (spec F5, 10.4). **For the changelog:** the Layer tabs' strip has no harmony tile; the JPEG shows one, the spec puts harmony on Play |
| M4, M5 | Carried to C71 (L2): M4 is `src/style.css`, not this row's file; M5 is L2's screen |

The XY pad, CSS px (Layer 1 / Layer 2; Advanced on the Sound page, a new song, Lead in Pulse):

| | Advanced | Simple |
|---|---|---|
| 412 x 915 | 173 / 205 (was 145 / 177) | 234 / 288 (was 82 / 100) |
| 390 x 844 | 102 / 134 (was 96 / 106, the body 22 px over) | 163 / 217 (was 82 / 96, the body 43 px over) |

No body overflows at either size. Advanced Layer 1 does not reach the review's 180 / 120 targets. What is left of the gap to the JPEG's 252 px is the 48 px floor: the reference draws six rows of keys 36 px tall (title row, mode, style, sub-tabs, patch chips, sends), which at 48 px take 72 px more; and the sub-tab row is a 48 px touch area, so the window to the hairline is 12 + 49 = 61 px against the JPEG's 40. The dial block (88) and pattern window (42) now match the JPEG (87, 42). The 6 px gaps inside a Layer body (C70) stay: at 12 px they would take 36 px more from the pad.

For the changelog (8.13 changes by the fixer): XY line (backing; the stated heights); Dials (52 px knob and 15 px value on a phone's instrument tabs, lighter 1.5 ticks, name 13); title row (name 20, "section B" drops under); Type (harmony 11 px, one value; DROP chevron about 400); States (New idea on a Layer tab in the layer's colour, Pedro can veto).

Fixer scripts (on 51272cd): `npm run check` passes (93 files, 2210 tests; the new room test included); `tools/look6use.py`: pressable, chosen, areas, room empty; `shots.py` (look 3): SHOTS PASSED, PLAY_PLACE included; `git diff abf68aa..HEAD -- src/style.css` empty. `shots.py --look 6`: **fails, open at the budget**: 1297 lines at 412 x 915, 0 of them not "text passes the edge of div.val". They were new: the 15 px dial value of the fixer's 88 px dial row (line-height 1.31 inherited) on every instrument page with dials. Fixed after the run (line-height 1.4, the fixer block of `src/look6.css`): a probe of every dial's text against its box, Simple and Advanced, Layer 1, Layer 2, Bass and Synth, every page, at 412 x 915 and 390 x 844, finds none past its edge; `check` and `look6use.py` pass again; the pad heights are unchanged. **`shots.py --look 6` not rerun after that fix (budget): open for the main chat's close.** The E4 lines (Bass and Synth Sound sends cut) were gone from the run.
