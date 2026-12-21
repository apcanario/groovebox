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
| 8 | Dial: small cap, cramped tiny ticks, thin pointer, bold value, bold name | fixed: 64 px knob (cap about 42 px), ticks 5 units off the rim and 6/8 units long at 2 units, pointer 4.5 units round-ended, value 500, name 13 px regular `--mut` | `src/ui/components.tsx` (`TICKS11`, pointer), `src/look6.css` |
| 19 | Weights heavier than the JPEGs | fixed for slice a's parts: keys, chips, mode keys 500; chosen 700; secondary text 400. The tab bar, strip, transport and Play lanes' weights are slice b's (notes 12, 13, 15, 16) | `src/look6.css` |
| F1 | Found: the Sound page repeats "sound" as a heading under the tab shown (C71 M1) | fixed: the heading is hidden on the Layer Sound page in look 6 (phone); the reference has none | `src/look6.css` |
| F2 | Found: the JPEG fills "new idea" purple | open, for Pedro: L1 review E4 and its use test say an action that is not chosen carries no colour fill (8.13 States). Not changed in this slice; the JPEG and E4 disagree, his call | none |
| F3 | Found: the JPEG's switch has its chosen side inset 4 px in the recess; the build's sides fill the recess | open for slice b (a frame part; it needs the switch's box, not a weight) | `src/look6.css` |
| F4 | Found: the header keys in the JPEG are narrower with more room after the wordmark (31 px) | content, not style: at 412 px the build's three keys need their width for 48 px targets and the words at 14 px; 8 px after the wordmark | none |
| 9, 10 | XY pad height, dot grid, crosshair, dot | open for slice b | |
| 11 | Delay and reverb sliders | open for slice b | |
| 12 to 14 | Section strip and transport | open for slice b | |
| 15 | Tab bar | open for slice b | |
| 16 to 18 | Play lanes and DROP (the inset of note 17 is already drawn by 7a, the playhead by 7b) | open for slice b | |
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
