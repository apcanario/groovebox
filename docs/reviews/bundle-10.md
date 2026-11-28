# Bundle 10 player pass (F0, F1, F2)

28 Nov 2026. Player: Opus 5.5, fresh agent. Final build: `main` at 580d357. No source file changed.

## Scripts

- `npm run check`: pass (type-check, unit tests, Python tool tests, build, offline check).
- `npm run smoke`: pass, 13 of 13 parts green on their current fingerprints (core 5b3889ec7e1e, vibes 17ca2f73f059, additions aa6f02ec0c74, effects 86c4bd0e95bb, drop-1 ae1e31c8833d, drop-2 216813e7173d, drop-3 2e18f2fa7eb5, drop-4 0269c75498c0, drop-5 e1575115a8b6, drop-6 003dd5c40431, kick 9d25d7971285, morph 8884869ab441, cost 50d31f9bcd44). The ledger skipped all 13 as green: the F2 close ran them on this tree, and the fingerprints were computed from the current tree in this run (RUN.md 4b). A `--fresh` rerun was refused by the session's permission check, so no part was played again in this pass.
- `python3 tools/shots.py`: pass, 845 screens (picker at 4 sizes, frame walk, kick quadrant at 4 sizes in both modes, tablet walk 523 screens at 6 sizes, punch and fingers walks). Looked at 360 x 640, 412 x 915, 800 x 1280 and 1280 x 800.

## Done-when, on the final build

### F0. The rubber-bass fix

| Line | True now | How |
|---|---|---|
| Stalled main thread: wave and sub correlate above 0.8 for the whole note (tested, fails on the old build) | Yes | `tools/basscheck.py` stall in smoke drop-5, green on its current fingerprint; `src/engine/bassRun.test.ts`. Fails on 059fc3b per F0 review. |
| Bundle 7b probe: no level line failed in 24 runs | Yes on F0's build (0 of 24); not repeated on the final build. F1 and F2 did not touch the bass voice. |
| drop-5 and drop-6 three times in a row | Yes on F0's build; once more at F2's close and in this ledger. |
| Every bass patch within tolerance of its level before | Yes (basscheck levels, within 0.29 dB of 059fc3b, drop-5). |
| Saved jams load | Yes (load fixtures in `check`). |
| `check` and `smoke` pass | Yes. |

### F1. Straight in

| Line | True now | How |
|---|---|---|
| Cold start shows Play with a top vibe, Play sounds in one tap (tested, smoke core) | Yes | `walk_cold_start` (core, green); `src/main.tsx` draws the launch jam; shots show Play with a top vibe loaded. |
| 14 draws give 14 vibes, the 15th differs from the 14th (tested) | Yes | `src/store/vibeBag.test.ts:57`, `:74`. |
| A draw rolls key and bpm in range (tested) | Yes | `vibeBag.test.ts:161`, `:188`. |
| An untouched launch jam adds nothing to Songs (tested) | Yes | `src/store/keeper.test.ts:211`. |
| Picker: no scroll, no tile under 48 px at four sizes, top group first (shots) | Yes | Seen: 360 x 640 top group with More (and the swapped group), 412 x 915, 800 x 1280 and 1280 x 800 both groups, Surprise me on top. |
| No label wraps or overflows (shots) | Yes | None seen; shots' text-fit check green. |
| Other vibes' fingerprints unchanged except where the opening changed them, in the changelog | Yes | CHANGELOG F1 row, `docs/reviews/F1-fingerprints.md`. |
| `check` and `smoke` pass | Yes. |

### F2. The kick and Thump

| Line | True now | How |
|---|---|---|
| Measured fundamental within 30 cents of the root (or its octave in 45 to 60 Hz) with Root on, three keys (tested) | Yes | `tools/kickcheck.py` `check_tune` (A, G, F#, C, judged after the drive, `TUNE_CENTS` 30) in the kick part; `src/music/kick.test.ts:43`. |
| Punch at its ends changes the first 30 ms, Length the tail (tested) | Yes | kickcheck `check_axes` (kick part). |
| Thump: kick on 0, 4, 8, 12 and nothing else (tested) | Yes | `src/music/kickVibes.test.ts:25`, `:35`. |
| Ten other vibes' kick level and length within tolerance of the old voice (fixture from the old build) | Yes | kickcheck `check_others` against the d6052fd fixture (kick part). |
| Master peak under the limit with Pump full and a drop on | Yes | drop-1 (F2 close: -1.18 dBFS). |
| Quadrant at least 48 px a side on every size; DROP and Morph unmoved (shots, `PLAY_PLACE`) | Yes, by the letter | Smallest 74 x 106 px (1280 x 800 Advanced). See S1: it meets 48 px but is barely usable. |
| `check` and `smoke` pass | Yes. |

The spec deviations already carried for veto in C38 (tail 0.07 to 0.57 s against 0.15 to 0.5, Tune is the old Pitch dial) are not repeated here.

## Findings

### Errors

None.

### Should-fix

**S1. The desk's Advanced kick quadrant is 74 x 106 px, and its own handle covers its labels.** `src/style.css:3265-3277` (`.drumwhole .xypair`), `src/ui/tabs/InstrumentTab.tsx:510`. At 1280 x 800 Advanced the quadrant and the drums' filter pad share the 150 px foot of the Drums column, each about 71 px across; the handle is nearly as wide as the pad, so "Punch", the "50 · 50" readout and the filter's "Tone" sit under the dot, and Length has about 20 px of travel each side. It passes the 48 px check but is the main way to shape the kick on Pedro's tablet. Fix: give the pair the full column width stacked (quadrant over the filter pad, each at least 150 px wide), or take the empty right of the Kick/Click row for it; scale the handle to the pad (at most half its short side) on small XY pads; add a shots check that the quadrant on the desk is at least 120 px on its short side.

**S2. README "What it does today" is stale in four places.** `README.md`:
- line 29: the list of rows and the dates stop at G6 and the bundle 7b pass, 22 to 27 Nov. Fix: add F0, F1 and F2, 22 to 28 Nov 2026.
- line 31: "the Sound sheet on the desk": since 1ca1eec (F2 fix S4) the desk's drums filter pad sits beside the kick quadrant at the foot of the Drums column, and the Kick page's decay dial reads Length. Fix: "on the desk, beside the kick quadrant at the foot of the Drums column"; "level, Length, Tune (reads Root while Root is on), drive, Click and a Root switch".
- line 62: "the last one reopens on launch" is false since F1: a launch opens a new top-vibe jam and the last jam is first in Songs. Fix: "the jam from last time is first in Songs; a launch opens on a top vibe (Straight in, above)".
- No line says what F0 changed. Fix: one sentence in the Bass and Synth tabs bullet or a short F0 bullet: the bass's wave and sub run for the life of the voice, so a busy phone no longer thins the bass; every patch to be heard again (H8).

### Minor

**M1. README outside the two sections.** `README.md:105` says "twelve resumable parts"; there are thirteen since F2's kick part. `README.md:129` lists spec sections up to 9; add "section 10 phase 4".

**M2. Stale source comments.** `src/main.tsx:25` "The last song reopens on launch." (F1 opens a launch jam; the comment should say the last song is opened so it stays first in Songs). `src/ui/tabs/SimpleTab.tsx:68-70` "the Sound sheet on the desk" (now beside the quadrant at the foot of the column).

**M3. 800 x 1280 Advanced Kick page leaves a band of about 200 px empty above the dock.** `src/ui/tabs/InstrumentTab.tsx:539`: on roomy paged layouts the quadrant takes one 104 px cell beside Click and Root, while the Filter page on the same size gives its pad the whole height. Fix: on the Kick page let the quadrant fill the height the dials leave, as the filter pad does on its page.

**M4. The picker's swapped state still reads "More vibes" and "More".** `src/ui/vibes.tsx:169` and `:179`. At 360 x 640 with the other ten showing, the line still says "More vibes" and the button "More" (only its outline marks it on); the aria-label says it right. Fix: while on, label the line "Top vibes" and the button "Back" (or "Top"), same width.

**M5. 412 x 915 Advanced Kick page has an empty half row.** Click and Root take two of the four cells of the second dial row (`InstrumentTab.tsx`, Kick page). Cosmetic; leave unless S1's change touches it.

Not checked here, for Pedro's ear only: whether the kick thumps, whether the bass sounds as before F0, whether the opening feels right (H8, C36 to C38).

## Verdict

**Fix.** 0 errors, 2 should-fix, 5 minor. Every Done-when line of F0, F1 and F2 is true on the final build (F0's probe and three-in-a-row as measured on F0's build).
