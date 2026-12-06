# F7 review (Signature)

Reviewer: fresh Opus 5.5 agent, 6 Dec 2026. Diff `de0c8d4..bb259aa` (slices a and b). Read: CLAUDE.md, RUN.md (reviewer), the F7 row, spec 8.6, 10.1, 10.2, `docs/reviews/F7.md`.

## Runs

- `npm run check` at bb259aa: passed (tsc; vitest 88 files, 1982 passed, 27 expected fail, 243 skipped; test_smoke_parts and the other tool tests; build; offline check).
- `python3 tools/smoke.py dist --part core` at bb259aa: PASSED, first run, no flake met. It holds slice b's new picker check (Signature first on a full-width tile) and the lab check (15 vibes, Signature first, round-1-only note on Ambient, Drone, Signature); both printed clean ("vibe picker: 5 screens ... tiles 48 px", the lab lines).
- Not run here: morph, drop-2 to drop-6, full shots.py (left to the close). The builder's vibes and drop-1 runs are taken as recorded in F7.md.

## Done-when, line by line

| Line | State |
|---|---|
| Loads from the picker and from the bag and plays every section (vibes part) | Picker: yes (vibes part, groove section). Bag and every section: not shown by the vibes part (B1). |
| Lead inside its bands for 8 seeds (tested) | Yes: `signature.test.ts` "Signature's lead", would fail if a seed left a band; `leadProfiles.test.ts` also runs the full profile suite. See N5. |
| Drop wider and within 8.9's level rule (drop group) | Yes per drop-1 at 33cfcf7: -0.06 dB, 2.7 times wider, peak -1.2 dBFS. |
| Morph ten minutes, no repeat, by the morph check | Shown by a unit test (`p11.test.ts`, `morphDry`, 308 bars), not by the morph check (S1). |
| Picker fits every size (shots) | Yes: core part's picker walk at four sizes, builder's shots incl. the borrow picker at 360 x 640. |
| README lists 25 vibes | Yes (Signature section, Drop "25 vibes", bag fifteen). N2. |
| check and smoke pass | check yes; full smoke is the close's. |

## Findings

### Blocker

- **B1. "Loads from the bag and plays every section" has no proof in the vibes part.** `tools/smoke.py` `walk_p3` loads every vibe from the picker and checks only its groove section; nothing loads Signature from the bag or plays its Intro, Break and Outro. The bag unit tests show the bag can draw it, not that it loads and sounds. Fix: in the vibes part, after the picker loop, seed the bag (`localStorage` `BAG_KEY` with `bag: ["signature"]`) and press `#vibe-dice` (or reload onto a launch draw) so Signature lands from the bag; then step through its four sections (section pads or `__groovebox` section select) and run `tone_check` per section on the instruments each section has on (Intro layer1, layer2; Groove all five; Break bass, synth, layer1, layer2; Outro drums, layer2). Run the vibes part.

### Should-fix

- **S1. Morph's ten minutes are proven by a unit test, not by "the morph check" the Done-when names.** `src/engine/p11.test.ts` 82-103 is a sound test of `morphDry`; the morph part (`tools/morphcheck.py`) still covers Ambient only. Extending it by ten more minutes of audio is not needed: add to `walk_morph` a dry run in the page, `window.__morphDry(window.__vibeSong('signature'), start, 308)`, and fail on a repeated 16-bar stretch or a note out of key (seconds, no audio). The live-equals-dry proof for Ambient covers the rest. Or, if the close accepts the unit test, say so in the changelog line.
- **S2. The Break's lead is not "an octave lower".** `src/styles/signature.ts` Break `register: 0.35` against 0.7: `leadWindow` (`src/music/leadKit.ts` 82) centres at `60 + 24 * register`, so 0.35 drops 8.4 semitones. Spec 10.2: "lead an octave lower". Set 0.2 (12 semitones) and make `signature.test.ts` assert the window centre falls by 12, not just "lower".
- **S3. "Its highest note around bar 6" (spec 10.2, Layer 1) is not built.** Signature plays `"v3"`, whose Hook has no peak placement. F7.md says "Carried" but no Carried item exists yet. The close must add it to Carried with an owner (M9 or V3, version 4's `peak`/`peakAt`), and the README status row already says so.
- **S4. `kickVibes.test.ts` narrowed to `TOP_FOURTEEN` drops Signature's kick from checks it passes.** Lines 52-68 (every kick setting present and in range, Root on, carried by `vibeSong`) are not tied to a fixture; Signature's kick (`kickPunch 0.4, kickClick 0.05, kickRoot 1`) meets them. Run that `it` over `TOP_IDS` (15) so spec 10.2's "round tuned kick" is tested.
- **S5. The launch tests of `vibeBag.test.ts` test the fourteen, not the list the app launches from.** "14 launches from a fresh bag ...", the two "never the last launch's" tests and "a launch that skips ..." pass `TOP_FOURTEEN` with `launch = true`, while `drawLaunch` uses the default `TOP_IDS` (15) since slice b. Same logic, but the production list is untested on the launch path. Use the default list with 15/16 counts (the last test's fixed bag can stay).

### Nit

- **N1.** Spec 8.6's bold lead "The vibe picker fits 24 tiles at 360 x 640" now reads stale beside the new F7 sentence; "25 tiles" or "the tiles". The added sentence itself is a layout fact and reopens nothing.
- **N2.** README Signature line: "the synth's filter opens" is the generic drop (the build's sweep released and the overlay's bright saws); the song synth's own cutoff (0.3) does not move. And "ten minutes of Morph ... measured" is a dry run in a unit test, not audio. Say both plainly.
- **N3.** `src/engine/f5fix.test.ts` describe "the fourteen Colour clamps, pinned" now pins fifteen.
- **N4.** Spec 10.2 Sections: Outro "kick and pad" plays the drums layer, so the quiet offbeat hat too; Intro "kick enters late" is read as no kick in the Intro. Both defensible readings; note them in F7.md's choices.
- **N5.** The bands were set on the same 8 seeds the test runs (`chordTones` lowered 0.75 to 0.6 after one seed failed). New bands, not a loosened threshold, and `leadProfiles.test.ts` gives teeth (the old planner breaks a band), but the 8-seed test is close to self-fulfilling. A 64-seed note of how many seeds sit inside would show the margin.
- **N6.** The borrow picker's "This jam's vibe" cell (two stacked lines, 15 px, half width) is checked for fit only by the builder's scratch shots; the smoke checks tile height and on-screen, not its text. Add `#borrow-own` to the text-fit check of `walk_p4` at 360 x 640.

## Other checks

- Seeded random only: no new `Math.random` in `src/`. UI imports no Tone.js (`src/ui`, `src/lab` clean).
- 48 px: Signature's tile is a grid row (`.vibe.vsig`, `grid-column: 1 / -1`) at the picker's 48 px; the borrow grid's rows `minmax(48px, 64px)` with "This jam's vibe" as a cell, 13 rows x 48 + 12 = 636 px. Core part's picker walk clean.
- Test edits, each judged: `TOP_FOURTEEN` in leadAudit, m4fixtures, m7Profiles, melodyAudit, n3After, w1Harness, melodyTable.testkit, leadAudit.ts/melodyAudit.ts defaults: justified (fixtures and tables taken over the fourteen; Signature plays v3). picker.test (two-column group via `TOP_FOURTEEN`, 740 px from both to swap): justified, the arithmetic is unchanged and 777 px follows from one more row. Counts 24 to 25 (styles, progressions, drop, wind, drop groups): enumeration. morph.test (on by default adds Signature), f5fix (Signature's clamp pinned), leadProfiles (Signature added): additions. kickVibes and vibeBag launch tests: S4, S5. No threshold moved.
- H6: F7.md uses the tracks as mood notes against the table's decisions, says none was heard and nothing was copied; README and the style file claim no sound is good.
- smoke_parts: no new walk; the new checks sit inside walks already placed (core: picker, lab; vibes: p3/p4); `drop_group`'s 25-vibe split tested in `test_smoke_parts.py` (5, 4, 4, 4, 4, 4; Signature in drop-1; Ambient and Drone last).
- Lab and bag order: `LAB_VIBES` Signature first then `TOP_ORDER`; `SHORT_OUT` adds Signature so the short round keeps 30 pairs; the bag's list is `TOP_IDS` with Signature first, shuffled by the seeded generator (first in order, not first drawn: a fair reading).
- Borrow picker layout change: Signature second in the grid after "This jam's vibe" is still the first vibe listed; not full width there, recorded in spec 8.6.

## Verdict

**FIX.** 1 blocker, 5 should-fix, 6 nits. Nothing needs a rebuild: B1 and S1 are smoke coverage, S2 one value and a test, S3 a Carried item, S4 and S5 test lists.

## Fixes

Fixer: fresh Opus 5.5 agent, 6 Dec 2026, base fbf8959.

| Finding | State | What |
|---|---|---|
| B1 | Fixed | `tools/smoke.py` `walk_signature_bag` (called at the end of `walk_p3`, vibes part): the bag seeded in local storage (`groovebox.vibeBag`, seed 7, bag `["signature"]`), the dice pressed mid-bar, Signature checked to land on the bar line as a whole song, then each of its four sections in turn from the next bar line, its on-instruments checked against spec 10.2 (Intro layer1, layer2; Groove all five; Break bass, synth, layer1, layer2; Outro drums, layer2) and four bars of each through `TONAL` (above -60 dB, a tone in at least half the sounding windows). Morph is switched off for that walk so an instrument it takes out for a phrase is not read as silence. The last picker vibe is loaded again after, so P4 starts where it did. |
| S1 | Fixed | `tools/morphcheck.py` `walk_morph`: after Ambient's live-equals-dry proof, ten minutes of Signature (308 bars at 123 bpm) through `window.__morphDry` in the page: fails on a repeated 16-bar stretch, a note out of key, fewer notes than bars, or no macro and voicing moves. |
| S2 | Fixed | `src/styles/signature.ts` Break `register` 0.35 to 0.2; `src/music/signature.test.ts` asserts the Break's `leadWindow` sits exactly 12 semitones under the Groove's (lo and hi). `leadProfiles.test.ts` and the 8-seed band test pass with it. F7.md's Sections row updated. |
| S3 | Carried | Item text written in `docs/reviews/F7.md` (Lead bands) for the close to add to Carried in `docs/BACKLOG.md`, owner M9 or V3. |
| S4 | Fixed | `src/music/kickVibes.test.ts`: the kick-settings `it` runs over `TOP_IDS` (15, Signature's kick included). |
| S5 | Fixed | `src/store/vibeBag.test.ts`: the launch tests call `drawFromBag(..., undefined, true)`, the default list `drawLaunch` uses (15): 15 launches all different and the 16th not the 15th; 15 launches empty the bag before the dice; the fixed-bag test on the default list too. |
| N1 | Fixed | Spec 8.6: "The vibe picker fits its tiles at 360 x 640 (...; 25 tiles since F7)". |
| N2 | Fixed | README Signature line: the drop's opening is the build's filter sweep and the drop's bright saws, the song synth's own filter stays; the ten Morph minutes are a dry run without audio (unit test and the morph check). |
| N3 | Fixed | `src/engine/f5fix.test.ts` describe renamed: the top vibes' Colour clamps, fifteen since F7. |
| N4 | Fixed | F7.md Sections row: the two readings (Outro's drums layer brings the quiet hat; Intro has no kick). |
| N5 | Noted, no change | The 8-seed band test is not loosened or changed. A one-off run of `auditVibe("signature", 64)` (scratch test, not kept): 63 of 64 seeds inside every band; the one outside is under `chordTones`' floor 0.6. The margin is thin on `chordTones`; recorded here, no threshold moved. |
| N6 | Fixed | `walk_p4` (vibes part): at 360 x 640 `#borrow-own` must fit its text: no overflow of the cell, no line overflowing or wrapping (a Range's line boxes), each line inside the cell. |

### Runs

- `npm run check` at the final commit: passed.
- `python3 tools/smoke.py dist --part morph` at 467f013 (morphcheck.py as final): PASSED. Signature dry: 308 bars, 7988 notes, 0 out of key, 0 16-bar stretches repeated, moves setMacro 1071, setParams 66, setPad 18, toggleInstrument 21, setGen 24.
- `python3 tools/smoke.py dist --part vibes`: run 1 (84676aa+N6 draft) stopped on the N6 check's own JavaScript (a newline in a Python string); run 2 failed on two checks of the new walk, both the walk's own errors, not the app's: the bag rolls a bpm in Signature's range (125) where the walk expected the default 123, and the reload of the last picker vibe read the pending load before the tap's async queue. Both fixed (the range, as core's dice check; the wait the picker loop uses). Run 3 at ec0bfca: PASSED. Signature from the bag at 125 bpm (121 to 125), windows with a tone: Intro layer1 59/61, layer2 132/132; Groove drums 103/115, bass 129/129, synth 129/129, layer1 59/61, layer2 129/129; Break bass 130/130, synth 130/130, layer1 53/55, layer2 130/130; Outro drums 106/120, layer2 132/132. "This jam's vibe / Trap" fits its text at 360 x 640. No known flake met.
- `python3 tools/smoke_parts.py`: every check sits in a part. Sound measured, not judged: whether any of it sounds good is Pedro's ear.
