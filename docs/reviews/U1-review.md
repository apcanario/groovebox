# U1 review: tokens, the two faces and the shared parts

7 Dec 2026. Reviewer: a fresh Opus 5.5 agent that had not seen the build (bundle 15, row U1). Base `8b526d0` (the
baseline commit), head `4c4efdf`. Read: `CLAUDE.md`, `docs/SPEC.md` 8.12 in full, `docs/design/SIGNATURE-UI.md`,
`docs/reviews/V4.md`, `docs/RUN.md` 3 and 4c, row U1 and "Rules for the three rows" in `docs/BACKLOG.md`,
`docs/reviews/U1.md`, and `git diff 8b526d0..HEAD`. No source file changed by this review.

## Runs

- `npm run check`: **passes** (tsc, vitest, the tool tests, build, `offline_check`: "dist loads nothing from the
  network, fonts bundled"), 2 min 36 s.
- `python3 tools/shots.py`: **passes** (`SHOTS PASSED`, exit 0; send bars measured at 0, 50 and 100: 182 at 412 x 915, 40 at 1280 x 800; the `PLAY_PLACE` and 48 px checks inside the walk pass), about 13 minutes, run alone.
- No smoke part (per the prompt). The part `core` runs at U1's close; finding E1 predicts it fails there.

## Guards

- **Path guard:** `git diff --name-only 8b526d0..HEAD -- src` lists only `src/style.css`, `src/assets/` (Anton in,
  Newsreader in, DM Sans out) and `src/ui/`. Nothing under `src/engine/`, `src/music/`, `src/data/` or
  `src/styles/`. Pass.
- **Fonts and licences:** `anton-latin-400.woff2` is Anton (no variation axes), `newsreader-latin-opsz-wght.woff2`
  is Newsreader with `wght` 200 to 800 and `opsz` 6 to 72; sha256 match `docs/reviews/U1.md`. Optical sizing is on.
  `public/LICENSES.txt` carries Anton (OFL 1.1), Newsreader (OFL 1.1) and Material Symbols Sharp 400 (Apache 2.0),
  each with its full text; DM Sans and Outlined 300 are gone. `offline_check` requires exactly the two faces and its
  new tests cover a third and a missing face. Pass.
- **Icons:** the same 53 names as before, every path changed (none left from Outlined 300); three checked byte for
  byte by the test. Pass.
- **DROP and Morph (`PLAY_PLACE`):** the check in `tools/shots.py` is unchanged by the diff; DROP widens by the
  12 px a side given back and Morph sits at the right edge, which 8.12 allows. The shots run passes with it.
- **Behaviour:** no engine call added or removed; `Dial` and `XYPad` drag code is unchanged; `SendBar`'s handlers are
  the same code moved into `SendFace` (but see S1); the record button's `cut` class is display only. No stuck-note or
  click path is touched (no sound file changed).
- **Colour literals, radius, shadow, gradient, opacity:** the tests hold and a manual read agrees, with S2 and M4 below.

## Done-when, line by line

| Line | True? | Test that would fail if false |
|---|---|---|
| Colour properties exactly ink, paper and the seven hues; no removed token defined or used | Yes | `look.test.ts` "colours". Weak spot: only properties with a literal value are compared (M5). |
| No colour value outside the token block | Yes | `look.test.ts` (index.html's theme-color excepted by its exact text and required equal to `--ink`). |
| Every `font-family` Anton or Newsreader through two variables; own files; the smoke loads exactly the two | Yes in the source and the build | `look.test.ts`, `offline_check` and its tests. The smoke's half is not run until `core` at the close (E1). |
| `text-transform: uppercase` only in Anton rules | Yes | `look.test.ts` (per rule; inheritance not checked, M6). |
| No radius but the record dot; no shadow, filter, blur | Yes | `look.test.ts` "shapes". |
| Every gradient the hatch or the dot grid | Yes | `look.test.ts`, by the class list. |
| Opacity only 0.55, 0, 1; none in a transition or `@keyframes` | Yes (but S2: 0.55 used where 8.12 forbids it) | `look.test.ts`. |
| Every icon ships as Sharp 400 | Yes | `look.test.ts` (table unchanged, three paths byte for byte). |
| The dial: no tick, no pointer; a ghost is one line | Yes | `look.test.ts` "the dial", on `DialFace`'s markup. |
| Send bar fill and value never overlap at 0, 50, 100 (C47) | Yes | `tools/shots.py` `SEND_CLEAR` at 412 x 915 and 1280 x 800; fails if a size measures none. |
| `tools/shots.py` passes at every size | Yes (this review's run) | `tools/shots.py`. |
| `check`, `shots.py` and the smoke part `core` pass | `check` yes; `core` predicted to fail (E1) | — |

Every "(tested)" line has a test that would fail if the line were false. No error from 4c on that count.

## Findings

### Errors

**E1. The smoke part `core` will fail at U1's close: its tile reader still needs the coloured edge 8.12 removed.**
`tools/smoke.py` 892 to 898 (`tile_state`): a tile reads as "off" only when its left 3 px are in its colour
(`edge`); otherwise "dark". U1 slice (a) removed that edge (`src/style.css` 156 to 161: "Off: a ground tile, text in
paper; no coloured edge"), as 8.12 says. `walk_look` (`tools/smoke.py` 1006, 1015, 1026) asks for "off" on a Now
tile, a Song cell and a layer switch while queuing them, so each will report "reads as dark, it is off". Read from
the code, not run (the prompt allows no smoke part); the close runs `core` and is the judge. Fix: in `tile_state`, a
tile with fill under 0.2 and no hatched frame is "off" (the ground tile of 8.12); drop the `edge` probe and the
"dark" state, and change the strip's call at 1008 from "dark" to "off". This follows the look; it loosens no
threshold. Run `python3 tools/smoke.py dist --part core` once after the fix, as the close would.

### Should-fix

**S1. A send bar's fill no longer ends under the finger.** `src/ui/components.tsx` 307 to 310: `SendBar` maps the
touch over the whole `.send` element (`e.currentTarget`), but since slice (b) the fill is drawn in `.strack`, which
stops about 52 px before the right edge (`src/style.css` 1362 to 1400: the value box of 2.6 em, 6 px and the 10 px
margin). A touch at the track's right end sets about 73, drawn at 73% of the track, well left of the finger; the
last 52 px (over the value) set 74 to 100. The value range is the same, the feel is not: a reskin must not change
how a control answers a touch. Fix: measure against the track (`e.currentTarget.querySelector(".strack")`'s rect),
clamped to 0 and 1, so the fill's end follows the finger and a touch on the value box sets 100.

**S2. The master meter is grey.** `src/style.css` 1564 to 1572: `.meter .fill` is paper at `opacity: 0.55`, which
draws a third neutral (`shots/412x915-advanced-mix-levels.png`: a grey bar with "MASTER" in paper on it). 8.12: no
grey; 55% is only for something disabled and an off lane; the master meter is "a paper fill on the ground with
'Master' in ink on it". The test passes because 0.55 is an allowed value. Fix: opacity 1, and draw "Master" in ink
on the fill with a clipped ink copy as `SendFace` does (paper on the ground beyond the fill). If the fixer leaves the
Mix line to U2 (b), it must at least not leave the grey: carry it by name.

**S3. The send's value is 14 px; 8.12 sets numbers at 20 to 30 px.** `src/style.css` 1388 to 1400 (`.send b`,
`font-size: 14px`). Type: "Numbers: bpm, bar, a dial's value, a send's value: Anton, 20 to 30 px". The send bar is
U1 (b)'s shared part, and the `v4` Layer image draws "50" and "35" at the send's full height. Fix: 20 px (the text
fit may shrink it to 10 px), and rerun `shots.py` (SEND_CLEAR checks the box).

**S4. The transport's units are Anton capitals; 8.12 sets them in Newsreader 500.** `src/style.css` 316 to 323
(`.pill span`: Anton, uppercase, 11 px), so the screens read "BPM" and "BAR" under the number
(`shots/412x915-simple-play.png`). 8.12 Type: "Sub-labels, units and words: ... bpm, bar ... Newsreader 500, 11 to
13.5 px", and the `v4` images set "bpm" and "bar" in Newsreader beside the number. The transport is the frame, slice
(c). Fix: `font-family: var(--serif); font-weight: 500;` with no capitals, 12 px. Placing them beside the number
instead of under it moves no control and can go with it, or to U2 (a).

**S5. Group headings at 20 px were in U1 (b) and are carried with no owner in the backlog.** `src/style.css` 547 to
557 (`.glabel`, 14 px) and `docs/reviews/U1.md` (slice b "Not done", slice c "Carried to U2"). The row's slice (b)
names "group headings as 20 px rows". The builder measured 66 failures in slice (b) and slice (c) then gave every
phone tab 14 px, which its own note says pays for two headings a page, but the 20 px was not tried again. U2's row
does not name the headings. Fix: try 20 px on the phone now that the frame has given the 14 px; if the walk still
fails, the close must add it to Carried in `docs/BACKLOG.md` with U2 (b) as owner and the numbers, not leave it only
in the review file.

**S6. DROP's spacing is +0.24em; 8.12 sets +0.16em.** `src/style.css` 2254 to 2261 (`.drop b`, `letter-spacing:
0.24em`). 8.12 Type: "DROP spaced +0.16em, the only wide spacing on a screen". A one-value fix that moves nothing
(DROP's place is its tile, not its word). Fix: 0.16em.

### Minor

**M1. Stale comments that describe the old look.** `src/style.css` 107 ("Material Symbols outlined, weight 300"),
1137 ("three ticks, white pointer, value 800"), 3265 ("a white inset line"); `src/ui/motion.ts` 26 and 100 (`--mo`
"its opacity"; it is now a `scaleX`). Fix: reword to what the code does.

**M2. An empty rule.** `src/style.css` 771 (`.tile.on > span {}`). Fix: delete it.

**M3. The archive index calls `U1.md` slice (a)'s record.** `docs/archive/README.md` 29. It now holds slices (a),
(b) and (c). Fix: "U1's record: slices (a) to (c), ..." and list this review beside it (done by this commit).

**M4. A chosen Colour stop is an outline, not the paper fill.** `src/style.css` 3671 to 3677 (`.hstop.on`: `outline:
2px solid var(--paper)`). `docs/reviews/U1.md` slice (a) says every inset line that marked a chosen thing became the
chosen fill; this one did not. 8.12: "Colour: ... the mood in use paper", and "Chosen ... no tick, outline ...". The
harmony pad is U2 (a)'s screen. Fix there, or here: `background: var(--paper); color: var(--ink);` with no outline.
Likewise `.chip.more` (1991 to 1995) keeps a paper outline that 8.12 gives only to the empty state and the name field;
U2 (b) to decide.

**M5. The colour-token test compares only properties with a literal value.** `src/ui/look.test.ts` 103 to 105: a new
alias such as `--accent: var(--red)` at the root would pass. Fix: also require that `:root` defines no custom property
whose value is a `var(--<hue or neutral>)`, so the root's colour properties are exactly the nine.

**M6. Capitals are tested per rule, not as drawn.** `src/ui/look.test.ts` 162 to 167: a Newsreader child of an
uppercase Anton rule would inherit the capitals and pass. A scan of the stylesheet finds no such case now. Fix (cheap):
in the frame walk, fail any element whose computed face is Newsreader and whose computed `text-transform` is
`uppercase`.

**M7. `.note` is Newsreader 400 at 12 px; 8.12 sets 500 under 14 px.** `src/style.css` 588 to 592. A hint is a
sub-label (Newsreader 500). Fix: `font-weight: 500`.

**M8. DROP's unlit segments use 0.55.** `src/style.css` 2283 to 2287 (`.drop .segs i`): not disabled, so 8.12's 55%
rule does not cover it; 8.12 draws "four bar segments in ink that count down". DROP is U2 (a)'s: carry it there.

## The phone screens at 412 x 915 against the `v4` images

U2 owns each screen's line and the hue reaching every control; `docs/reviews/U1.md` carries to U2 the tab margins
but Play's, the 10 px over the strip and 8 px under the transport (DROP's place), the group headings and the rules on
dials and between groups, the tab bar's rules, the vibe control's red hatched frame and the queued tiles' words in a
hue. Differences seen, beyond those carried:

- **Type, app-wide.** Words 8.12 sets in Newsreader are in Anton capitals: what an instrument plays ("FOUR FLOOR",
  "OFFBEAT" on Simple Play; `v4` "Four floor"), "ALL 25 VIBES", Morph's "OFF", "BACK" and "NEW IDEA" on a Layer,
  and the units (S4). Slice (a) moved every DM Sans 600 to 900 rule to Anton; the Type table puts these in
  Newsreader. U2 should take each screen's words through the Type table, not only its hues.
- **Simple Play** (`shots/412x915-simple-play.png` against `groovebox-v4-phone-1`): the default song has no vibe, so
  the name tile is a ground "PICK A VIBE" (the red tile shows only with a vibe; fine). The vibe row has no paper rules
  between its tiles. The strip's words are the walk's test names.
- **Advanced Layer 1** (`shots/412x915-advanced-layer1-generative-hook-sound.png` against `groovebox-v4-phone-3`):
  the XY pad's lines, handle and readout are paper, not violet (carried to U2 b, and its Done-when tests it); the
  dials sit on the ink page with no tiles or rules; 12 px margins; the send values are small (S3); the "More" chip is
  outlined (M4).
- **Mix, Levels** (`shots/412x915-advanced-mix-levels.png`): the master meter is grey (S2); the Levels dials' names
  carry icons, which 8.12 says a dial's name does not; the page leaves a large empty ground area under the dials (the
  layout as before).

## Verdict

**fix.** One error (E1, the smoke part `core` will fail on the new off tile), six should-fix and eight minor. The
tokens, faces, icons, dial, send bar, frame motion and the path guard are sound, and every "(tested)" line has a
test that would fail if the line were false. Nothing calls for a rebuild.
