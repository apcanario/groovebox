# Bundles 15 and 16 as written, at `d794cf7`

Bundle 15 (U1 to U3) was built and then reverted; bundle 16 (Q1, Q2) was written and never run. Not a queue.

## Bundle 15: the signature look, built

**Bundle 15 is Done (7 Dec 2026)**: U1, U2 and U3 and the player pass (`docs/reviews/bundle-15.md`); what it left is C68 and H11. Written by V4 (6 Dec 2026). **Runs before bundle 13** (Pedro, 7 Dec 2026: the UI update is the priority), from the usual starter; it is the next open bundle, and it sits above bundle 13 in this file for that reason. G7's notes wait until it lands, so no retouch is spent on the old look. Read spec 8.12 in full, `docs/design/SIGNATURE-UI.md`, `docs/reviews/V4.md` and the `v4` set in `docs/design/look/`.

**The bundle's starter** (not the usual one: it carries Pedro's instruction on the smoke and the chain):

```
Clone apcanario/groovebox (shallow, push access).
RULE: Record everything: this session gets a docs/CHANGELOG.md line (what was done, decided, rejected and why, the models that ran), and every artifact it produces (reviews, screenshots) is committed under docs/ and listed in docs/archive/README.md, in the same commit as its work. Nothing lives only in a chat.
Allowed by Pedro for every chat of this chain: attaching apcanario/groovebox, cloning it and pushing to main. Do not stop to ask for either.
Groovebox, bundle 15, chain 1. Thin main chat on Sonnet 5.5; every agent a fresh Opus 5.5 agent. Read docs/RUN.md and work bundle 15 of docs/BACKLOG.md in full, unattended, from its first row not Done.
From Pedro: U1 and U2 skip the full smoke and close on check, tools/shots.py and the smoke part core; U3 runs the full smoke. This overrides CLAUDE.md's smoke rule for U1 and U2 only, under the path guard in the bundle's rules.
Chain: follow "The chain" in the bundle's rules. If this chat is not on Sonnet 5.5, build nothing, schedule nothing, and say so in one line.
```

**Rules for the three rows.**
- A reskin, one to one (spec 8.12). No control moves, changes size or changes behaviour, except where 8.12 says so (no margin, no group gap, sheets fill the screen). DROP and Morph keep their place: the `PLAY_PLACE` check stays as it is. Every control stays 48 px or more.
- No sound changes. No file under `src/engine/`, `src/music/`, `src/data/` or `src/styles/` is touched, so no fingerprint of the ten other vibes moves. A row that finds it must touch one stops and says why.
- `docs/design/SIGNATURE-UI.md` is not edited. Where the build cannot follow it, the row follows spec 8.12, and where it cannot follow that either it records the case in its review file and carries it; it does not invent a look.
- Before U1's first commit, save the look being replaced: run `python3 tools/shots.py` on the commit before U1 and commit a set of twelve screens (Simple and Advanced Play, Layer 1 in both modes, Chords, Drums, Mix, the picker, Songs and the harmony pad at 412 x 915; the desk at 1280 x 800; the dock at 800 x 1280) to `docs/archive/look-before-signature/`, with a row in `docs/archive/README.md`. U3 commits the same twelve after, to `docs/archive/look-signature/`.
- **A lighter close for U1 and U2** (Pedro's instruction, 7 Dec 2026: "skip the full smoke on U1 and U2, keep one at U3"; the bundle's starter carries it). These rows change no sound, and the smoke's parts hash the UI files, so a full smoke would rerun all thirteen parts at every close to measure audio nobody touched. U1 and U2 close on `npm run check`, `python3 tools/shots.py` and the one smoke part `core` (the frame walk, the font check, the lab), and push on those. Inside a slice, builders, reviewers and fixers run `check` and `shots.py` only. **U3 closes on the full smoke,** all thirteen parts, before the APK: that is where a control the reskin unhooked from the engine is caught. No threshold changes anywhere.
- **The guard:** at each close the chat runs `git diff --name-only <commit before the row>..HEAD -- src`; every path must be `src/style.css`, under `src/assets/` or under `src/ui/`. Any other path means the row is not a reskin, and it closes on the full smoke like any row.
- **The chain** (Pedro, 7 Dec 2026). A chat of this bundle that closed at least one row and leaves a row of the bundle not Done schedules the next chat itself as its last act before the reply: one one-shot scheduled task (`create_trigger`, `run_once_at` three minutes ahead, in this environment) whose prompt is this bundle's starter, word for word, with the chain number raised by one. It schedules nothing if it closed no row, if the bundle is Done, if the chain number is 5, or if it has no scheduling tool; it then says so in Next and gives the starter for Pedro to paste. One task only, never a recurring one.

### U1. Tokens, the two faces and the shared parts

**Done (7 Dec 2026).** `docs/reviews/U1.md` (the record), `docs/reviews/U1-review.md` (verdict fix: 1 error, 6 should-fix, 8 minor, all applied or carried in C66). Closed on `check`, `tools/shots.py` and the smoke part `core`; what it left is C66. The text below is the row as written.

Three slices: (a) tokens, faces, icons and the tests; (b) the shared parts; (c) the frame.

- **(a)** `src/style.css` starts with the tokens of spec 8.12 and no other colour, radius, shadow or font variable; every rule that used a removed token is moved to one that stays. Anton and Newsreader (400 and 500, Latin, woff2) ship in `src/assets/`; DM Sans and its file go. If the Newsreader file has an optical-size axis, optical sizing is on. `src/ui/icon-paths.ts` is regenerated from Material Symbols Sharp, weight 400, the same names. `tools/smoke.py`'s font check and `tools/offline_check.py` follow the two faces. `src/ui/look.test.ts` is rewritten to the Done-when lines below; its icon-table, lane-geometry and playhead tests stay as they are.
- **(b)** The shared parts in `src/ui/components.tsx` and the stylesheet, each to 8.12: tile and rule, the two chosen fills, the hatch (frame and whole), the dial (no ticks, no pointer, the ghost as a paper line), the XY pad, the send bar and fader (settles C47 if G7 has not: the name on the fill, the value on the ground with 10 px before the edge, the fill never under the value), page chips, group headings as 20 px rows, lanes (dashed beat lines, a note in paper under the playhead, an off lane at 55%), the text-fit rule with both faces.
- **(c)** The frame on a phone: header, section strip with its four states, transport (beat marks that fill in turn, record as 8.12 says), tab bar in the rows it has today. `src/ui/motion.ts`: the label flash (`--f-*`, `flashLevel` and its test) and the beat ring go; the hatch marches on `--beat`; nothing animates opacity.

**Done when:**
- The stylesheet's custom properties for colour are exactly `--ink`, `--paper` and the seven hues, with the values of spec 8.12, and none of `--bg`, `--card`, `--line`, `--grid`, `--text`, `--dim`, `--mute`, `--coral`, `--orange`, `--teal`, `--blue`, `--purple`, `--yellow`, `--body`, `--pad`, `--r`, `--gap`, `--group` is defined or used in any source file (tested).
- No colour value appears in any source file outside the token block: no hex, `rgb(` or `hsl(` (tested; the token block and the test itself excepted).
- Every `font-family` is Anton or Newsreader through two variables; no third face, no monospace, no font from the network; both faces are the app's own files (tested, and the smoke's font check loads exactly the two).
- `text-transform: uppercase` appears only in rules whose face is Anton (tested).
- No `border-radius` but `50%` on the record dot; no `box-shadow`, `text-shadow`, `filter`, `backdrop-filter` or `blur` (tested).
- Every gradient in the stylesheet is the hatch or the dot grid: `repeating-linear-gradient` with hard stops of one hue and ink, or the `radial-gradient` of paper dots (tested: each gradient is one of the two, by a class list in the test).
- No `opacity` value but `0.55`, `0` and `1`, and no `opacity` in a `transition` or `@keyframes` (tested).
- Every icon of the spec's table ships as Sharp 400 path data (tested: the table test unchanged, and a fingerprint of three paths against the Sharp set).
- The dial has no tick and no pointer element; a dial with a ghost has one line (tested on the rendered markup).
- A send bar's fill and its value never overlap at 0, 50 and 100 (tested on the computed boxes at 1280 x 800 and 412 x 915: C47).
- `tools/shots.py` passes at every size it walks: no wrap, no overflow, nothing under 48 px, nothing under 10 px.
- `check`, `tools/shots.py` and the smoke part `core` pass (the bundle's lighter close).

### U2. The phone screens

**Done (7 Dec 2026).** `docs/reviews/U2.md` (the record, slices a to c and the fixer), `docs/reviews/U2-review.md` (verdict fix: 6 errors, 7 should-fix, 7 minor, all applied or carried in C67). Closed on `check`, `tools/shots.py` and the smoke part `core`; what it left is C67. The text below is the row as written.

Three slices: (a) Play in both modes, the vibe control, DROP and Morph in all their states, the harmony pad; (b) Chords, Drums, Bass, Synth, both Layers, Mix and its pages; (c) the picker, Songs, the section sheet, the effect picker, toasts.

- Each screen to its line of spec 8.12 "Screen by screen" and to the `v4` phone images.
- Takes **C61 b** and **C64 a**: a Colour stop with no mood is a tile with a dash at 55%, not an empty cell.
- Takes what is open of **C61 c** only if it is a matter of drawing (a bend in the Simple lanes); otherwise it stays with G7.
- Sheets fill the screen with their rows where they are today (8.12); the shade element goes.

**Done when:**
- On every instrument tab and its pages, in both modes, every element that carries a hue carries that instrument's hue and no other (tested per tab on the computed colours: dials, XY, sends, steps, chosen chips, slots).
- Chords, Mix (Levels aside), the picker, Songs and the harmony pad show no hue but pistachio for what is playing and red in the vibe control and transport (tested on the computed colours).
- The four section states and the three instrument states look as 8.12's table says (tested on class and computed fill; shown in `tools/shots.py`'s next-bar screens).
- DROP's top edge and Morph's are where they were before U1 on Simple and Advanced Play at 360 x 640 and 412 x 915 (`PLAY_PLACE`, unchanged).
- A sheet covers the viewport and no element sits at an opacity between 0 and 1 behind or in it but disabled content at 0.55 (tested).
- The picker fits 25 tiles at 360 x 640 with every tile 48 px (the walk's picker check, unchanged).
- With motion off, no computed style changes between two frames a beat apart except the playhead's step and the beat marks (tested).
- `tools/shots.py` passes; the reviewer looks at every phone screenshot against the `v4` images and lists each difference.
- `check`, `tools/shots.py` and the smoke part `core` pass (the bundle's lighter close).

### U3. Tablet, the lab, the player pass and the APK

**Done (7 Dec 2026).** `docs/reviews/U3.md` (the record, slices a to c and the fixer), `docs/reviews/U3-review.md` (verdict fix: 5 errors, 6 should-fix, 6 minor, applied or carried in C68), `docs/reviews/U3-smoke.md` (the close's full smoke), `docs/reviews/bundle-15.md` (the player pass: 0 errors, 7 should-fix, 5 minor; its fixer's section says what was applied and what went to C68). Closed on the full smoke, 13 of 13 (the vibes check fixed to read `text_content`; `drop-5` passed alone). The APK's Gradle build is unverified (`apk.yml` on `main` decides, H11). What it left is C68. The text below is the row as written.

Three slices: (a) the desk and the dock, punch pads, the rail, every rail panel; (b) `#lab`, the app icon (`tools/make_icon.py`, in the new tokens) and the APK; (c) the docs.

- The desk and dock to the two `v4` tablet images and spec 8.12; the millimetre rules of 10.6 and `tools/test_perform_mm.py` hold unchanged. **C64 b** (the Harmony panel's blank area at 1280 x 800) is not this row's: it waits for H5's numbers.
- A pad of the grid shows its level as the ink bar of 8.12; `--m-*` drives a transform, not a colour.
- The player pass (RUN.md 4b) covers bundle 15 at the phone floor (412 x 915 and 390 x 844) and at 1280 x 800 and 800 x 1280, and reads the small Newsreader labels in the screenshots at their real size: any it cannot read is a finding (`docs/reviews/V4.md` (d): under 11 px was not tested).
- README's look paragraph and Status, `portfolio/` where it describes the look, and the after set in `docs/archive/look-signature/`.
- Takes what U2 carried to it, by name (C67): the paper rules between headingless groups on the instrument tabs, Advanced Chords' degree and progression rows, the Advanced Play grid, `.menu`'s rules and the picker's swapped-in group, the sheets at the tablet sizes, the take sheet's rows, and `tools/dropcheck.py`'s motion-off check (the full smoke's `drop-1` runs it).

**Done when:**
- `tools/shots.py` passes at all six tablet sizes and in `#lab`; `tools/test_perform_mm.py` passes unedited.
- Every hue on the desk's right half is the open instrument's, and the left half's pads are their rows' hues (tested on the computed colours at 1280 x 800).
- The APK builds from `main` with the new icon and `tools/release_check.py` passes (the `apk.yml` run is green, or the reply says it is unverified).
- The before and after sets are in `docs/archive/` with their rows in `docs/archive/README.md`.
- README says what the app looks like now; spec 8.12's "Not built yet" line is replaced by the date it was built.
- The bundle's player pass is written to `docs/reviews/bundle-15.md`, every finding fixed or carried.
- `check` and the full `smoke` pass (all thirteen parts; the bundle's one full smoke). Whether it looks right in the hand is Pedro's eye (a new H row in By hand: open the app on the phone and the Y700 and send what looks wrong; G7 works it).

## Bundle 16: the signature look, made usable

Written by V5 (7 Dec 2026) from Pedro's five screens of the bundle 15 build (`docs/archive/2026-12-07-v5-notes/`) and his words: the look is applied "so directly that there's no concern for usability"; "this is just a visual restyling", "we are not touching the engine anymore". **Runs next, before bundle 13**, and sits above it in this file for that reason. Read spec 8.12 "Relaxed for use" in full (it wins over the rest of 8.12 where they differ), `docs/reviews/V5.md`, and look at the five screens before writing a line.

**The bundle's starter:**

```
Clone apcanario/groovebox (shallow, push access).
RULE: Record everything: this session gets a docs/CHANGELOG.md line (what was done, decided, rejected and why, the models that ran), and every artifact it produces (reviews, screenshots) is committed under docs/ and listed in docs/archive/README.md, in the same commit as its work. Nothing lives only in a chat.
Allowed by Pedro for every chat of this chain: attaching apcanario/groovebox, cloning it and pushing to main. Do not stop to ask for either.
Groovebox, bundle 16, chain 1. Thin main chat on Sonnet 5.5; every agent a fresh Opus 5.5 agent. Read docs/RUN.md and work bundle 16 of docs/BACKLOG.md in full, unattended, from its first row not Done.
From Pedro: a visual restyle only, front end only, no engine file touched. Q1 skips the full smoke and closes on check, tools/shots.py and the smoke part core; Q2 runs the full smoke once, at the bundle's close. This overrides CLAUDE.md's smoke rule for Q1 only, under the path guard in the bundle's rules.
Chain: follow "The chain" in bundle 15's rules, with this starter. If this chat is not on Sonnet 5.5, build nothing, schedule nothing, and say so in one line.
```

**Rules for both rows.**
- **Front end only.** At each close the chat runs `git diff --name-only <commit before the row>..HEAD -- src`; every path must be `src/style.css`, under `src/assets/` or under `src/ui/`. No file under `src/engine/`, `src/music/`, `src/data/` or `src/styles/` is touched and nothing the engine is asked changes. A row that finds it must touch one stops and says why; it does not close.
- **Nothing moves.** No control moves, changes size, changes behaviour or drops under 48 px. `PLAY_PLACE` is not edited. The only new things on a screen are the grid's column bands (8.12 "Relaxed for use" 5), drawn inside existing pads.
- **Mostly the stylesheet.** The work is `src/style.css`. Markup changes only where a rule needs a hook the markup does not give (a class for a group's edge, the column bands and their letters, a `live` flag already computed). No new component, no new state, no new setting.
- **The checks follow the spec, at the same strictness** (as U1 did for 8.12). `src/ui/look.test.ts` and `tools/shots.py` assert the strict look (the root's colours "exactly" nine, an off tile's fill `ink`, row heads in paper, the harmony lanes, the `nextcol` outline). Each such check is rewritten to assert the relaxed rule it now stands for, citing its "Relaxed for use" point; none is deleted, loosened to "any colour", or skipped. A check with no relaxed rule behind it stays as it is.
- **No invention.** Where a screen has a case the eight points do not cover, the row applies points 1 and 2 (pressable is raised, groups are closed in paper) and records the case in its review file. It adds no token, no ninth colour, no radius, no shadow.
- Q1's lighter close, the guard and the chain are bundle 15's, as written there. Q2 closes on the full smoke, all thirteen parts, once.

### Q1. Grounds, rules, hues and lanes, on every phone screen

Two slices, each its own builder; one fresh review and one fixer for the row.

- **(a) Tokens and the shared parts.** The eight tokens in the token block. Point 1 on every shared class (`.tile`, `.cell`, `.tog`, `.sec`, `.chip`, `.mode`, `.btn`, `.rowhead`, the tab bar, the transport, the header row, Morph, Latch, Harmony's switch, Back and the other plain buttons): at rest and pressable, `--ink-2`; disabled, canvas with content at 55%. Point 2: every group listed in 8.12 closed in paper, its inner rules in `--line` (most groups draw their rules as a paper background showing through a 2 px gap: the inner gap's colour changes, the outer edge stays paper). Point 4: the instrument icons in their hue on the tab bar, the row heads and Levels. Point 6: the note flip limited to notes of four steps or less (in the same `transform`, from `--s` and `--e`, no render per frame), the off lane's notes in the dim tone, the beat line in `--line`. `look.test.ts` brought to the block. (Its token test reads 8.12's first colour table by the shape "token, value"; V5 wrote the eight new tokens' table with the value last so that test passes unedited until this slice. This slice makes the test read both tables and require all seventeen.)
- **(b) Every phone screen walked.** Simple and Advanced, at 390 x 844 and 412 x 915: Play, Chords (Simple), Drums, Bass, Synth, Layer 1, Layer 2, Mix and its pages, the picker, Songs, the section sheet, the take sheet, the effect and drum sound pickers. On each: is every pressable thing raised, is every group closed, is anything dead on a raised ground. `tools/shots.py` gains the three walks named in Done-when and has its `ink`-fill checks brought to the block.

**Done when:** the token block holds the nine old colours and the eight new ones at the spec's values and no colour value sits outside it (tested); on every phone screen `shots.py` walks, every enabled `button` and every element with a pointer handler rests on `--ink-2`, `--ink-3`, paper, pistachio, red or its hue, none on `--ink`, the lane label blocks and the XY pad excepted by name, and every disabled one rests on `--ink` with its content at 0.55 (walked, counts printed); between any two adjacent groups of 8.12's list the 2 px between them computes to paper, and between two tiles of one group to `--line` (walked on Simple and Advanced Play, Layer 1 and Drums, counts printed); the instrument icons on the tab bar and the Advanced row heads compute to their hue and their words to paper (walked); in a lane, a 16-step note under the playhead computes to its hue and a 2-step note to paper, and an off instrument's notes to its dim tone at opacity 1 (tested or walked); the beat line is `--line` at opacity 1; no opacity but 0.55, 0 and 1 anywhere (the existing check, unedited); paper on `--ink-2`, on `--ink-3` and on each dim tone is 6:1 or more, and `--ink-2` against `--ink`, `--ink-3` against `--ink-2` and `--line` against `--ink-3` are each 1.2:1 or more (computed in a test); `PLAY_PLACE` passes unedited; the guard prints only allowed paths; `check`, `shots.py` and smoke part `core` pass.

### Q2. The grid's playing column, Harmony, Advanced Chords, the tablet, and the close

Three slices, each its own builder; one fresh review and one fixer for the row; then the bundle's player pass.

- **(a) The playing column** (point 5), on the phone's Advanced Play (`src/ui/tabs/PlayTab.tsx`, which already marks the playing column's cells `live`) and on the desk and dock grid (`src/ui/tabs/DeskPads.tsx`: `live`, `nextcol`). The column bands and letters, the lit and unlit pads of playing and other columns, the queued column's hatched bands in place of the outline. The pads' notes and the ink playhead inside a lit pad of the playing column stay; on a dim pad the notes are paper.
- **(b) Harmony and Advanced Chords** (points 7 and 8), phone and tablet. Pedro's words on Harmony: "I don't know what the hell I'm supposed to click on, or even if it's clickable"; "they're just lines. I don't know that one vertical area ends in where other begins."
- **(c) The tablet carries the block.** The desk at 1280 x 800 and the dock at 800 x 1280, then 880 x 620, 768 x 1024 and 600 x 960: points 1, 2 and 4 on the header, the halves, the rail, the punch pads, the strip, the deck and every panel. `#lab` is not touched.
- **The close.** Twelve screens after, the same twelve and file names as `docs/archive/look-signature/`, to `docs/archive/look-relaxed/`, plus the five screens Pedro sent, retaken at 412 x 915 with the same state as near as the walk allows (Harmony open on Advanced Play; Advanced Chords; Advanced Play playing section A; Simple Layer 2 on Pad; Simple Play, Downtempo), to `docs/archive/look-relaxed/pedro-five/`; both listed in `docs/archive/README.md`. The player pass looks at each of the five beside Pedro's original and answers, per complaint in `docs/reviews/V5.md`, fixed or not and why. README's look paragraph and Status say what changed. Full smoke. The push starts `apk.yml`; its result is recorded as U3's was.

**Done when:** on Advanced Play at 412 x 915 and on the desk at 1280 x 800, with section A playing and at least one instrument on in A and one on in B: A's column shows a pistachio band with "A" in ink at its top and a pistachio band at its foot, B to D show `--line` bands with paper letters, a lit pad in A computes to its hue and in B to its dim tone, an unlit pad in A to `--ink-3` and in B to `--ink-2` (walked, each printed); after a tap on section B and before the bar line, B's bands are the hatch and no `outline` is left on `nextcol` (walked); every pad's box is the same before and after the row to the pixel at the four sizes, and a tap on the band area of a pad toggles that pad (walked); on Harmony, wide lanes compute to `--ink-3`, narrow to `--ink-2`, the touched one to paper, the Colour stops to `--ink-2` with the chosen one paper, and the 2 px between the lanes and the Colour column is paper for the lanes' full height (walked, phone and desk); on Advanced Chords the seven degrees are `--ink-2`, the progression's cards `--ink-3` with the sounding one pistachio and the picked one paper, and the four tools are `--ink` at 0.55 with no card picked and `--ink-2` with one picked (walked); Q1's three walks pass at the five tablet sizes; the seventeen screens are committed and listed; the player pass's file answers every complaint of `docs/reviews/V5.md`; the guard prints only allowed paths; `check`, `shots.py`, `tools/test_perform_mm.py` and the full smoke pass with no threshold changed. Whether it now reads at a glance in the hand is Pedro's eye (H11).

