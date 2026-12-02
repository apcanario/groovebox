# Bundle 11g player pass: W1, W2, W3, W4, W5

Head `89775fc` (main, clean). Player: Opus 5.5, fresh. Read: `CLAUDE.md`, `docs/RUN.md` 4b, `docs/MELODY-SPEC.md` 7.1 and 8.5 (the sections the rows' Done-when lines cite), the rows as last written before each moved to Done (W1 `git show 34a6928^:docs/BACKLOG.md`, W2 `d3ba93a^`, W3 `f7140a1^`, W4 `00e12c8^`, W5 `e14a320^`), their Done entries, `docs/CHANGELOG.md`, `docs/reviews/W1.md` to `W5.md` and `W1-review.md` to `W5-review.md`, C60. No source file changed; nothing committed.

**Verdict: pass.** Every Done-when line of W1 to W5 is either true on this build with a test that fails if it were false (or, where the line itself says "shown", shown in the row's review file), or false and listed open in C60 with owner `V3`. 0 errors, 0 should-fix, 3 minor (end of file). Whether any of it sounds good is Pedro's ear (H9); nothing here judges that.

## Runs

- `npm run check`: passed, 77 files, 1855 passed, 27 expected fail, 243 skipped (the knob and whole-table lines, run by the two gates below); build and offline check passed; 2 min 30 s.
- `npm run knobs`: passed, 243 passed, 1 expected fail (`knobs:minimalTechno:density`, V3).
- `npm run table`: passed (whole `docs/reviews/melody-table.md`, knob column included, equals the code).
- `npm run smoke`: `SMOKE PASSED: all 13 parts green on their fingerprints`; every part skipped as green in the ledger (`e14a320..89775fc` changes only `docs/BACKLOG.md`, `docs/CHANGELOG.md`, `docs/reviews/W5.md`, so the fingerprints are the W5 close's). No part ran in this pass; no K2 flake to rerun.
- `python3 tools/shots.py dist`: SHOTS PASSED, 865 screens (lab walk 10 at 360 x 640 and 10 at 1280 x 800). `python3 tools/shots.py dist --lab`: SHOTS PASSED, 20 screens. Looked at: short round top, first pair and end at 360 x 640, top and first pair at 1280 x 800: every control 48 px tall or more, every label on one line, nothing cut off; "Which one has a theme?" heads the pair list.
- Bite shown here: `C60_BACKLOG=<copy with m6:synthwave:bands-lock renamed> npx vitest run src/music/w1Harness.test.ts -t C60` fails naming the key (copy in `/tmp`, deleted with the session).
- `LEAD_VERSION` 3 (`src/music/leadPlanned.ts:32`, `labW5.test.ts` "is the page's default round; LEAD_VERSION stays 3").

## W1. The audit tells the truth

| Done-when line | Now | Proof |
|---|---|---|
| `melodyAudit4` reports `floorShape`, the testkit copy gone (Drum and bass leaves out B, Lo-fi B's first half, version 3 whole phrase) | holds | `melodyAudit.test.ts` "floorShape in the audit": "Drum and bass (A, A', A, B) ...", "Lo-fi and Downtempo (A, B) ...", "version 3's rows are read on the whole phrase", "the testkit holds no copy of the rule" |
| Fixed-shape count over 64 seeds in the table, equal to a hand count on one vibe (shown) | holds | table section 2 `fixed` column, pinned by `melodyTable.test.ts` (whole file under `npm run table`); hand count shown in `W1.md` "The fixed-shape count by hand" (Breakbeat 14 = 14 at W1; the count moved since with W2's planner, the column is regenerated and pinned) |
| Every knob line of the generic profiles and the vibes runs through the one harness at 64 seeds; the harness fails on a forced deaf knob and a forced fallback | holds (twelve vibes since V2 put Ambient on `"v3"`) | `knobLines.test.ts` (`npm run knobs`); `w1Harness.test.ts` "fails on a profile forced to ignore the knob", "fails on a profile forced to fall back on one seed, at one end", "is audible at 48 of 64 and not at 47" |
| After-Lock line reads every loop to the fourth change point at both Locks; a planner breaking a band only on loop 2 turns it red | holds | `w1Harness.test.ts` "reads every loop to the fourth change point ...", "turns red when a planner breaks a band only on loop 2" |
| Fixture guard fails when a style file's lead knob changes (shown, reverted) | holds | `w1Harness.test.ts` "the fixture guard" (fourteen `toEqual`s); shown in `W1.md` slice b (Deep techno accent 0.3: 1 failed) |
| No `bands4` holds a band V1 dropped | holds | `w1Harness.test.ts` "no bands4 holds a band V1 dropped ..." |
| Every mark has an owner | holds | `w1Harness.test.ts` "a key with no owner is named by unowned, and its marked body fails", "no test file of src/ holds a bare it.fails"; each file's "every UNMET key has an owner"; `melodyTable.test.ts` "every unmet line the table shows has an owner" |
| `melody-table.md` pinned and the pin bites | holds | `melodyTable.test.ts` "the whole file but the knob column ...", "the pin bites ...", and the whole file under `npm run table` |
| `git diff` on `src/styles/` shows `bands4` lines only | holds for W1's diff | `git diff 2b6c14f 34a6928 -- src/styles`: 13 files, only `bands4` entries; later rows' style edits sit inside `melody`, held by `n3After.test.ts` "the fourteen hash as recorded" and its bite test |
| Review file lists every rewritten test | holds | `W1.md` slice a and b tables (checked by W1-review) |
| `check` and `smoke` pass | holds | Runs above |

## W2. Links: the motif leaves the chord

| Done-when line | Now | Proof |
|---|---|---|
| At Tension 0 no link free, every onset a chord tone, generic and the vibes, 64 seeds | holds (twelve vibes) | `w2Links.test.ts` "at Tension 0 no link is free and every onset is a chord tone ..." |
| Free links = `round(Tension x tension x E)` clamped, floor of one, at 0.2, 0.5, 1 | holds | `w2Links.test.ts` "the free links of a unit are round(...) clamped ..." and "the count: ..." |
| No unresolved link at Tension 0.35, 0.5, 1, generic and the vibes, and after 16 Lock changes at Lock 0 | holds | `w2Links.test.ts` "no seed holds an unresolved link ... after each of 16 Lock changes"; `leadV4.test.ts` (generic profiles, the two tests named in `W2.md`) |
| Strong onsets on chord tones at or above the kept low end, 64 of 64 at Tension 1 | holds | `w2Links.test.ts` "strong onsets on chord tones stay at or above each banded vibe's kept low end ..." |
| Tension audible on Hook, Phrase, Roll, Drift and every vibe but Minimal techno, or named for W4 | holds | `knobLines.test.ts` (`npm run knobs`): no Tension key left in `UNMET`; Deep techno exempt by name (V2, `w1Harness.test.ts` "exempts by name only ..."), Ambient on `"v3"` |
| Fixed shape on 4 of 64 or fewer on the ten banded vibes | holds | over the cap the table emits `table:<vibe>:fixedShape`, which has no owner, so `melodyTable.test.ts` "every unmet line the table shows has an owner" fails (under `check`); Synthwave 1, the rest 0 |
| Fallbacks at default knobs 0 of 64 | holds | `table:<vibe>:fallbacks` the same way; `m5`/`m6`/`m7Profiles.test.ts` `<vibe>:fallback` "... used on 0 of 64 seeds" (plain); `leadMotifN1.test.ts` "Minimal techno falls back ... on 0 of 64" |
| Fixtures of versions 1 to 3 replay, F4-after unchanged | holds | `m4fixtures.test.ts`, `f4v2.test.ts`, `f4bv2.test.ts`, `leadAudit.test.ts` pass under `check` |
| Table regenerated | holds | `npm run table` |
| `check` and `smoke` pass | holds | Runs above |
| (Stop rule) | replaced by V2 (no stop rule; open lines to C60) | `docs/reviews/V2.md`, bundle rules |

## W3. V2's lines, statements, endings and knob ends

| Done-when line | Now | Proof or listing |
|---|---|---|
| Ambient plays version 3's planner at version 4, round 1 only in the lab | holds | `m7Profiles.test.ts` "Ambient at version 4 plays version 3's notes, note for note ...", `leadMotifN1.test.ts` "Ambient's version 4 notes are version 3's ... 64 seeds", `labM8.test.ts` "Drone and Ambient have round 1 only", `walk_lab` (smoke `core`) |
| No test or judged table line holds version 4 to kept Steps or an `nctShare` floor; the table prints `steps` | holds | `KEPT_NOT_JUDGED` in `profiles4.testkit.ts` read by `outside4` and `bandLines`; the printed column pinned by `melodyTable.test.ts` |
| Deep techno's Tension exempt by name, count printed | holds | `w1Harness.test.ts` "Deep techno's Tension is exempt and still counted, and the table prints its count ..." |
| Phrase U = 4: units one and three the same notes on 132 of 132 | **open**, 124 of 132 | C60 `leadMotifPhrase:restate-u4`; `W3.md` Open |
| Hook: only the last unit differs, 192 of 192 (plain `it`) | holds | `leadMotifPhrase.test.ts` "in Hook only the last unit differs from the first ..." (`checked` toBe 192) |
| No planned phrase owes a step back inside a unit, 192 a style | holds | `leadMotifN1.test.ts` "no planned phrase owes a step back inside a unit ..." |
| Tension audible on generic Drift and Dub techno | holds | `knobLines.test.ts` (`npm run knobs`; neither key in `UNMET`) |
| No held tone is the phrase's last onset | holds | `leadMotifN1.test.ts` "W3 fix E2": "the last onset is a tone and the note before it is not its held half ...", shown to fail without `unheld` (`W3.md` fix E2) |
| Drum and bass: one leap of a sixth or octave per 8 bars, 64 of 64, first phrase and every loop to the fourth change point, never inside a stated unit or the seeds listed (4 at most) | holds | `leadMotifN1.test.ts` "the leap sits at a unit start or inside a developed unit; ... (4 at most)", "Drum and bass: exactly one leap ... on every loop to the fourth change point, 64 seeds" (`won.size` <= 4); `m6Profiles.test.ts` `drumAndBass:bigLeap` |
| 0 of 64 fallbacks at both ends of Shape, Range 0, Phrase, both Register ends, twelve vibes | holds | `knobLines.test.ts` "version 4 never falls back at a knob's ends" (48 lines; `FALLS` holds no key since W4 released Drum and bass Register) |
| Every knob audible on Hook, Phrase, Roll, Drift | holds | `knobLines.test.ts` (no generic key in `UNMET`) |
| A developed slot plays `repeat` on 2% or fewer at Variation 1 | holds on Hook, Phrase, Drift; **open** on Roll, 122 of 576 | `leadMotifPhrase.test.ts` "<style>: at Variation 1 a developed slot plays repeat on 2% of slots or fewer"; C60 `leadMotifPhrase:variation-share-roll` |
| Lock 0: every change point changes on 60 of 64 or more, generic and Deep techno | holds generic; **open** on Deep techno, 51 of 64 | `leadMotifW3d.test.ts` "generic <style>: at Lock 0 ..."; C60 `w3d:deepTechno:lock0` |
| Lo-fi and Downtempo: B's first bar has A's onsets and moves on 64 of 64; `floorShape` judged, not null | onsets hold, Lo-fi `floorShape` holds; **open**: moves Lo-fi 47, Downtempo 34; Downtempo `floorShape` null on 13 | `leadMotifW3d.test.ts` "B's first bar has A's first bar's onsets on 64 of 64", "Lo-fi: floorShape is judged and not null on 64 of 64"; C60 `w3d:loFi:b-first-bar-moves`, `w3d:downtempo:b-first-bar-moves`, `w3d:downtempo:floor-not-null` |
| The U = 16 forms are 4.5's | holds as forms; unit 8's third-first ending **open** (no knob reaches U = 16; planned on 0 of 64) | `leadMotifPhrase.test.ts` "each form puts its slots and endings where 4.5's table does" and "each slot takes the moves 4.5 names" (U = 16 in `TABLE`); C60 `leadMotifPhrase:u16-third` |
| (Slice d, 4.6) Shape in a Hook | **open** (built, not wired) | C60 `leadMotifPhrase:hook-shape` |
| Variation's ends (the slice d test) | **open**, 5 of 960 | C60 `leadMotifPhrase:variation-ends` |
| Table regenerated; every unmet line names W4 or is open | holds (now all V3) | `npm run table`; `w1Harness.test.ts` "every owner is V3" |
| Review file lists each rewritten test | holds | `W3.md` four tables and the fix table |
| `check`, `knobs`, `table`, `smoke` | hold | Runs above |

## W4. The ten banded profiles

| Done-when line | Now | Proof or listing |
|---|---|---|
| Every `bands4` and kept band holds on the 8 seeds, first phrase and every loop to the fourth change point, both Locks, on the ten | **open on all ten** (Melodic techno and Synthwave first phrase hold; after Lock open) | `m5`/`m6`/`m7Profiles.test.ts` `<vibe>:bands`, `<vibe>:bands-lock`, marked V3; C60 names all 18 keys; table section 5 |
| Version 3 on the same seeds falls outside at least one band | holds | `<vibe>:v3` "version 3 on the same seeds falls outside at least one bands4 band (7.1)" (plain on all ten) |
| The three floors of 7.1 hold | band values hold; the knob floor **open** on Minimal techno Busy (40 of 64); the `motifShape` floor as measured **open** on the vibes C60 lists | "the floors hold on the style files ..." in m5, m6, m7; `table:<vibe>:floors` would be unowned; C60 `knobs:minimalTechno:density` and the `bands` keys |
| Fallbacks 0 of 64, fixed shape 4 of 64 or fewer | holds | `<vibe>:fallback` plain; `table:<vibe>:fixedShape`/`fallbacks` unowned (see W2) |
| 64-seed misses listed per band in `W4.md`, none over 8 of 64 | listed; over 8 **open**: `floorShape` on Deep techno 63, Minimal techno 60, 2-step 22, Breakbeat 58, Lo-fi 17, Downtempo 35; Drum and bass range 13; Downtempo rest 10; Minimal techno `endClosed` | `W4.md` slice c table and Open; table section 5 "64-seed misses over 8 of 64" rows keyed to the V3 `bands` marks; C60 |
| Every knob audible on the twelve but the named exemptions | holds but Minimal techno Busy, **open** | `knobLines.test.ts` (243 passed, 1 expected fail); C60 `knobs:minimalTechno:density` |
| Every block's `tension` meets section 5's rule, or value and cost listed | holds | `W4.md` slice a and b `tension` tables (twelve blocks, Minimal techno left); each value equals its style file (`grep tension: src/styles`); range checked by `w2Links.test.ts` "is a field, a multiplier from 0.5 to 3 ..." |
| Only V3 marks left; a test fails on another owner or when C60 misses a key | holds | `Owner` type is `"V3"` only (`owners.testkit.ts:17`); `w1Harness.test.ts` "every owner is V3", "C60 in docs/BACKLOG.md names every key owned by V3" (bite shown above) |
| Style files changed only inside `melody` (hash) | holds | `n3After.test.ts` "the fourteen hash as recorded" (outside `melody`, against `5a31f9b`, before the bundle) and "the check fails when a field outside the melody block changes" |
| Table pinned as final; `check`, `knobs`, `table`, `smoke` pass | holds | Runs above |
| A line that cannot be made true is open (review file, V3, C60) | holds | 28 marks, 28 keys in `OWNERS`, all in C60; `W4.md` Open and fix pass E1 with the values tried |
| In the reply (Choices, For Pedro by hand) | the main chat's reply, not judged here | |

## W5. The lab's short round and Bright lead

| Done-when line | Now | Proof |
|---|---|---|
| A store of rounds 1 and 2 parses, counts and reads out as before | holds | `labW5.test.ts` "a store of round 1 and round 2 entries (fixture from db55d38) parses, counts and reads out as before the row", "LAB_KEY, LAB_SEEDS, LAB_STREAM2 and labSeeds are unchanged" |
| Seeds are `labSeeds`' first three; the two sides one song but for `leadVersion` | holds | `labW5.test.ts` "plays the ten banded vibes, the first three of labSeeds each: 30 pairs", "the two sides of a pair are one song but for leadVersion, with every switch setting" |
| A vibe whose first two pairs agree shows no third; one that splits does | holds | `labW5.test.ts` "a vibe whose first two pairs agree shows no third; one that splits does; ...", "20 pairs when every vibe agrees early, 30 when every vibe splits"; `walk_lab_short` (29 shown) |
| A pick survives a reload, page opens at the first pair with none | holds | `labW5.test.ts` "a pick survives a reload, and the page opens at the first pair with none"; `walk_lab_short_reload` ("pair 6 of 30", in view) |
| Tally's third line unmasks by stored order | holds | `labW5.test.ts` "unmasks each pick by its stored order, per vibe and in total" |
| Bright lead and Lead forward change only the lab's copy, the same on both sides, write nothing but `groovebox.lab` | holds | `labW5.test.ts` "Bright lead opens the lead layer's filter ... and changes nothing else", "the two sides ... with every switch setting", "a short round pick's save writes only groovebox.lab"; `walk_lab_short` `lab_switch_check` (reads `engine().getSong()`) and storage byte for byte after four toggles (minor 3) |
| Each side stops after 8 bars | holds | `walk_lab_short` `lab_bars_ok` from the engine's positions, with `lab_bars_selftest` (passes 8 only, fails 5 to 7 and 9 to 12); green in the ledger at `core` `7d34e900a905` |
| No control under 48 px, no wrapped or cut text, 360 x 640 and 1280 x 800 | holds | `tools/shots.py --lab` SHOTS PASSED this pass; shots looked at (Runs) |
| `check`, `knobs`, `table`, `smoke` | hold | Runs above |
| In the reply (H9 first, Next the starter for bundle 12) | the main chat's reply, not judged here | |

## README

"What it does today" describes the lab's three rounds, Bright lead and version 4 as built, heard only in `#lab`; "Where it is going" names H9 next and the open lines per vibe, matching C60. Two stale Status cells (minor 1).

## Findings

Errors: none. Should-fix: none.

Minor:

1. `README.md:120` F5 to F7 "Planned (spec 10), waits for bundle 11g" and `README.md:122` M9 "from Pedro's round 2 tally": bundle 11g is done and M9 now reads the short round (`docs/BACKLOG.md` M9, MELODY-SPEC 8.5). Suggest "waits for H9" style wording at the next README touch; no row needed.
2. `docs/reviews/W4.md` slice c Open, the paste-ready C60 block: "Deep house floorShape 8 of 64"; C60 and the fix pass say 6 (after `pitches` [4, 4]). The block is the slice's history; C60 is right. No change needed beyond a note if the file is touched.
3. W5's "write nothing but `groovebox.lab` (tested, and in `walk_lab`)": for the switches, the unit part rests on `labSong` being pure (it has no storage access); the only test that a switch writes nothing is `walk_lab_short` (W5-review m6 retitled the unit test to a pick's save). True as built; noted so the "tested" half is not over-read.
