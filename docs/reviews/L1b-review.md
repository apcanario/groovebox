# L1b review

Reviewer: a fresh Opus 5.5 agent that had not seen the build (21 Dec 2026). Diff: `d86d21c..6b184e6` (8 commits). Read: CLAUDE.md, RUN 3 and 4b (its "Look rows" line is there), SPEC 8.12 and 8.13, row L1b and the bundle rules, `L1b-notes.md` (Pedro's notes), `L1b.md` (the builders' table).

## Scripts

- `npm run check`: passes (93 files, 2209 tests; look6.test.ts and look.test.ts included).
- `python3 tools/shots.py` (look 3): **SHOTS PASSED**, PLAY_PLACE included. Slice b did not change look 3.
- `python3 tools/shots.py --look 6`: fails, 4162 lines (see "shots --look 6" below). PLAY_PLACE passes in look 6. The L1b screens pass at 412 x 915; L1b makes two other screens worse (E4).
- `python3 tools/look6use.py`: exit 0; pressable, chosen and areas empty; areasBody holds the 6 px gaps inside a Layer tab (C70, open as before). `src/ui/look6.test.ts` passes inside `check`.
- `git diff abf68aa..HEAD -- src/style.css`: empty.
- Guard (`git diff --name-only d86d21c..HEAD -- src index.html`): src/look6.css and files under src/ui/ only. Passes.
- `tools/look6use.py` changes: see S5.

## Method

The reviewer's own renders, at device scale 2, look 6, playing, from a new song (`window.__keeper.create()`), Layer pages on Sound, Advanced Layer 1 on Hook as in the JPEG:
- `docs/archive/look-v6-L1b/reviewer-simple-play.png`: Simple Play beside `groovebox-v6-phone-1-simple-play.jpg`.
- `reviewer-advanced-layer.png`: Advanced Layer 1 beside `groovebox-v6-phone-2-advanced-layer.jpg`.
- No JPEG for these, so compared to the nearest one: `reviewer-advanced-play.png` (Simple Play JPEG: header, strip, transport, tab bar, DROP, Morph); `reviewer-simple-layer1.png` and `reviewer-layer2.png` (Advanced Layer JPEG: title row, mode and style rows, pattern window, dials, XY pad, sliders).
- `reviewer-390x844-advanced-layer.png`: Advanced Layer 1 at 390 x 844 (the second phone size of the notes, item 9).

Measured (CSS px): XY pad 145 px at 412 x 915 Advanced Layer 1; 96 px at 390 x 844 with the body's content 22 px higher than the body (605 against 583); Advanced Layer 2 177 (412) and 106 (390); Simple Layer 1 82 px (412). Dial block 104 px. The JPEG at 1x: pad 252 px, dial block about 87, pattern window 42, window to the sub-tab hairline 40 (build 62).

## Pedro's 19 items, checked against the pictures

| # | Item | Verdict |
|---|---|---|
| 1 | grv wordmark | fixed |
| 2 | Songs list icon | fixed |
| 3 | header key weights | fixed (500; switch 600/400) |
| 4 | layer title, "section B" | fixed, but the name is 24 px and the reference's is about 20 px (its "layer 1" is 55 px wide at 1x, the build's 67): "section B" is cut to "section..." on Layer 2 at 412 and to "secti..." on Layer 1 at 390. E3 |
| 5 | arp and drone icons | fixed at 412. At 390 the mode chips lose all icons (style.css:1559, `.modes.withtog .mode .ic`, from before L1b). M4 |
| 6 | sub-tabs | fixed: text tabs on one hairline, orange marker, 700 label. The "pulse" decision holds: Pulse is a real page of the app, shown only for the Pulse style; the JPEG shows Hook, so five tabs |
| 7 | pattern window inset, playhead, beat lines | fixed |
| 8 | dials | mostly fixed (cap about 42 px, ticks further out and longer, round pointer, value 500, name grey regular). The value is 17 px against about 14 to 15 px in the reference, and the ticks are darker and heavier than the reference's thin grey ones. M1 (and part of E1) |
| 9 | XY pad room | **not fixed. E1** |
| 10 | dot grid, crosshair, dot | fixed. But the 38 px dot now covers the value readout on short pads (S3) |
| 11 | sliders | fixed |
| 12 | strip: harmony, weights | fixed |
| 13 | transport readouts | one baseline and weights fixed. A short bar number leaves a wide gap before "bar" ("4.2      bar"); the JPEG has the unit next to the number. S1 |
| 14 | beat lights | fixed at 412. At 390 the fourth light is cut by the window's right edge. S2 |
| 15 | tab bar | fixed |
| 16 | lane label block | fixed |
| 17 | lane windows, playhead, Layer 2 bars | fixed |
| 18 | DROP | fixed (LEDs dark orange, chevron 32 px, label size). The chevron is a thinner outline than the reference's. M2 |
| 19 | type weights | fixed: tab labels 400/700, header keys 500, dial values 500, names and sub-labels 400, section letters 700. 8.13's Type line contradicts itself on one size. S6 |

## My own list of differences (Advanced Layer 1 and Simple Play at 412)

Each one is listed, with how it closes: header keys and chip rows are 48 px against the JPEG's 36 px (content: the 48 px floor). The "back" key is disabled (not style, from the notes). "new idea" is a plain key, not purple (S4). The empty body between the pattern window and the sub-tabs is about 22 px more than in the JPEG (E1). The pattern window is 52 px against 42 (E1). The dial block is 104 px against 87, and the dial values are larger (E1, M1). The pad is 145 against 252 (E1). The dot covers "4.0 kHz · 20%" (S3). The strip has no harmony tile on the Layer tab (content: harmony is a Play control on a phone, spec F5 and 10.4; a fair reason, but Pedro should see it, M3). The section words read "Intro, Break, Outro" against "4 bars" (content, from the notes). The bar number has a gap before its unit (S1). The lit beat lights are white (state). Simple Play: the vibe row is "pick a vibe" (content, from the notes). The label blocks are about 22 px wider than the JPEG's and the lanes are narrower (content: the label text at 16 px needs it; minor, no finding). Everything else matches.

## Findings

### Errors

**E1. Item 9: the XY pad was not given room.** `src/look6.css:933-938` says "The pad takes the room the dial block leaves (the layout rules below)", but no layout rule follows. The diff has no change that gives the pad height. The pad is 145 px at 412 x 915, stays at the 96 px floor at 390 x 844 (where the page overflows, E2), and is 82 px in Simple Layer 1, under the 96 px floor that L1 set for Advanced. The builder's reason ("content: the reference draws its keys 36 px tall") explains about 72 px of the 107 px difference (six rows of keys at 12 px more each). The rest is style that L1b can change, and Pedro allowed the dial block to take less room: the dial block is 104 px against 87 (17 px; the 64 px knob and the 17 px value), the pattern window is 52 px against 42 (10 px), and the space from the window to the sub-tab hairline is 62 px against 40 (about 22 px). The builder also did not say how it fits in Simple, which the note asks for. Fix in `src/look6.css` (phone, Layer tabs, look 6 only): knob up to 52 px and dial value 15 px, so the dial block is at most 88 px; pattern window 42 px tall; the sub-tab row's top margin at the 12 px group gap; Simple Layer's four macro dials in one row of four (not 2 x 2). Target at 412 x 915: Advanced Layer 1 pad 180 px or more; Simple Layer 1 140 px or more; at 390 x 844 120 px or more and no body overflow. State the heights in `L1b.md` and in 8.13's XY line (`docs/SPEC.md`, Windows) rather than "stated in docs/reviews/L1b.md". Add a look-6 check to `tools/shots.py` or `tools/look6use.py`: on each Layer page at 412 x 915 and 390 x 844, the body's scrollHeight is not more than its clientHeight and the pad is 96 px or more.

**E2. Advanced Layer 1 (Sound) overflows at 390 x 844.** The body's content is 605 px in a 583 px body: the delay and reverb row is cut under the strip (`reviewer-390x844-advanced-layer.png`). The builders' table says every Layer page passes at 390 x 844; on Hook with the Sound page it does not. Fix: E1's room fixes it; the E1 check then guards it.

**E3. "section B" is cut off.** On Advanced Layer 2 at 412 x 915 it shows "section..." (`reviewer-layer2.png`) and on Layer 1 at 390 x 844 "secti...". The use question "what is on" cannot be read: the edited section is the row's whole content. The cause is the name at 24 px (`src/look6.css:795`), larger than the reference (about 20 px). Fix: name 20 px 600 (8.13's Header and title row line to match), and if "section B" still does not fit beside back and new idea at 390 px, let the sub-label drop under the name rather than cut it.

**E4. L1b makes the Bass and Synth Sound pages worse at 412 x 915.** `shots.py --look 6`: on `advanced-bass-sound` and `advanced-synth-sound` (all patch pages) the delay and reverb sends are cut off by the body (16 lines). At d86d21c, 412 x 915 had only the 10 `simple-mix` lines (the builders' own baseline). The builder says the cause is the dial value's line box (F7, the dials are 2 px taller) and calls the screens L2's. The screens are L2's, but this failure is new and comes from this row. Fix: E1's smaller dial block, then rerun `shots.py --look 6` and confirm these 16 lines are gone.

### Should-fix

**S1. Transport bar number.** `src/look6.css:1075` (`.pill.bar b { min-width: 3.2ch }`) keeps the number left in a fixed box, so "4.2" leaves a wide gap before "bar". Fix: `text-align: right` in that box, so the unit stays next to the number as in the JPEG and nothing shifts.

**S2. Beat lights cut at 390 x 844.** `src/look6.css:1088-1094`: `padding-right: clamp(0px, calc((100vw - 400px) * 1), 12px)` is 0 under 400 px, and the fourth light is cut by the window's edge. Fix: 8 px at least, with the gap or the light size taking the difference.

**S3. The XY dot covers the value.** On the 145 px pad (Advanced Layer 1) and on the 82 to 96 px pads, the 38 px orange dot sits on "4.0 kHz · 20%" and on "80 · 20". The labels also keep a window-coloured backing (`src/look6.css:951-958`, put back in 6b184e6), but 8.13's XY line says "none on a backing". Fix: E1's room fixes most of it. Make 8.13's line say what the code does (a backing in the window's colour, seen only over the dot).

**S4. "new idea" purple (F2 and P in L1b.md) is left open.** The row allows a difference to close only as fixed or as "content, not style". Pedro's rule for L1b is that the JPEG wins over any 8.13 line it contradicts, and that includes E4's States line. Fix: fill `.btn.idea` with the layer's colour on a Layer tab (`src/look6.css:721-728`), change 8.13 States and the use test's "an action is not filled" rule to match, and name it in the changelog. If the main chat wants Pedro's veto first, it must say so at close; the row cannot stay open on it.

**S5. `tools/look6use.py`.** The two chosen-test additions (the sub-tab shown has its orange marker and a 700 label, the others are under 700) and the areas exemption (the sub-tabs are one row edge to edge) are fair rules from 8.13 States. The two pressable exemptions (lines 84-85: `.pager button` and `.tabs .tab` skipped) remove the check for every tab that is not shown and put nothing in its place. That is a loosening, not an 8.13 rule. Fix: replace the skip with a positive check from 8.13: the row has its 1 px `--led` hairline, each tab is 48 px or more and has its icon, and its label is under 700.

**S6. 8.13 does not match itself or the code.** `docs/SPEC.md:547` (Type) gives harmony's word as "13 px" and, in the same line, "section words and harmony 11 px". The code is 11 (`src/look6.css:1044`). The Dials line says the name is 12 px, but `L1b.md` row 8 says 13. The 8.13 Dials line says the pointer is "about 3.5 px", which is correct (4.5 units at 64/78), but L1b.md gives "4.5 units". Fix: one value per size in 8.13, equal to the code; correct the L1b.md rows.

### Minor

**M1. Dial ticks** are darker and heavier than the reference's (`src/look6.css:909`, stroke-width 2 in `--mut`). Fix: 1.5 and a step lighter. The value size is in E1.

**M2. DROP's double chevron** is a thin outline; the reference's is heavier. Fix: a weight 400 or a drawn chevron at the same stroke as the tab icons.

**M3. No harmony tile on the Layer tabs' strip (F6).** The "content" reason holds by the spec. Name it in the changelog so Pedro sees that the JPEG and the spec disagree.

**M4. Mode chip icons hidden at 390 px** (`src/style.css:1559`, from before L1b, so not this row's file to change). In look 6 the drawn icons would fit if the chips' padding came down. Carry it to C71 or L2.

**M5. Advanced Play:** "layer 2" in the grid's label block touches the block's right edge at 412. A grid label is L2's screen; carry it.

## Use questions (412 x 915, look 6)

- **Simple Play:** what can be pressed: the light keys (header, dice, arrows, label blocks, Morph, strip, record), DROP in orange, Stop in red; the windows (vibe, lanes, transport) are graphite and read as not keys. Groups end at 12 px of body. What is on: each lane's colour pill; B playing is teal; Play's orange marker is on the tab bar's hairline. Clear.
- **Advanced Play:** the same, the grid cells filled when on, the playing column's teal bar. Clear; M5.
- **Advanced Layer 1:** pressable: keys, sub-tabs as text tabs with a marker, dials, sliders by their thumbs. Groups: clear, but the gap above the sub-tabs is too large (E1). On: lead, hook, bell purple, on teal, sound marked; the section being edited is clear at 412 and cut at 390 (E3).
- **Simple Layer 1:** clear, but the pad (82 px) is mostly dot, and the dot covers the value (E1, S3).
- **Advanced Layer 2:** clear, but "section..." hides which section is edited (E3); "warm pad" fills its chip with almost no side padding (look at it with E1's work).

## shots --look 6

On 6b184e6: 4162 failure lines (360 x 640: 540; 412 x 915: 16; the rest tablet sizes, L3's screens, by design). At 412 x 915 no failure is on Simple Play, Advanced Play or a Layer 1 or Layer 2 page. PLAY_PLACE passes. `shots.py` walks 360 x 640 and 412 x 915 only, so 390 x 844 (E2, E3, S2) is seen only in the reviewer's render. The 16 lines at 412 x 915 are E4. 360 x 640 is not a phone target (D6); its Simple Layer 1 lines ("content does not fit", the pad cut off) come from the same lack of room as E1.

## Verdict

**fix.** 4 errors, 6 should-fix, 5 minor. E1 (item 9) is the main one: the pad was not given room, and Pedro's "content" exception does not cover it. The fixer reruns `shots.py --look 6` and `shots.py` (look 3), and renders Advanced Layer 1 at 390 x 844, after the fix.

## Fixer

Every finding applied (see `L1b.md`, "Fixer"), with two partial results stated, none refused:
- E1: the targets of 180 px (Advanced Layer 1 at 412 x 915) and 120 px (390 x 844) are not reached: 173 and 102. Everything the finding named was taken (dial block 88, pattern window 42, the sub-tab row at the 12 px gap, Simple's macros in one row); the sub-tab row was already at 14 px, so that saved 2 px, not 22. The rest is the 48 px floor of six key rows and the 48 px sub-tab touch area. No body overflows; Simple Layer 1 is 234 px (target 140).
- S6: the pointer's "about 3.5 px" in 8.13 is right as the review says, so 8.13 keeps it; `L1b.md` row 8 gives the same pointer in SVG units and is not wrong, so it stays.
