# Bundle 11b player pass (K1)

Player: Opus 5.5, fresh agent, on HEAD 34490e1 (main). No source file changed.

## Runs

- `npm ci`, `npm run check`: passed, 58 test files, 1524 tests, offline check clean.
- `npm run smoke`: SMOKE PASSED, 13 of 13 green on their fingerprints. Parts run: none; every part was skipped as green in the local ledger, which holds the K1 close's runs (core 17:42Z to kick 18:30Z, 29 Nov 2026) on the current fingerprints. No new part result comes from this pass.
- `python3 tools/shots.py`: SHOTS PASSED, 845 screens (808 files). Kick quadrant at 1280 x 800 Advanced 74 x 106 px (D1), every other size unchanged.
- Previous-build comparison: K1 changed no `src/` file (`git diff 96e890d HEAD -- src/` empty) and `dist/` built at 96e890d is byte-identical to `dist/` at HEAD. `tools/shots.py` at 96e890d was run on that build into a second folder: same 808 names, no size change; the largest pixel difference is 4.9 % of a screen (Simple Layer pad lanes, meters, bar counter, playhead), all live-playing content at a different bar. Side-by-side checks of the most changed screens show the same layout and text. No screenshot difference from the previous build.

## Done-when, line by line

1. **Every Carried item is fixed and removed, or on the decision list and marked "decision": true in part.** C12, C31, C32, C34, C38 to C42 sit on one Carried line marked "decision, D1 to D13", with full text in `docs/archive/backlog-carried-k1.md`; C33, C36, C37, C43 to C46 left Carried. C35 is still in Carried and is neither fixed nor a decision: it is a pointer to K2 in Later (S1).
2. **The decision list exists with Pick, up to 3 reasons of 12 words or fewer, one Override line per entry, D1 (the desk kick quadrant) first: true.** 13 entries, 13 Pick lines, 13 Override lines, every reason 12 words or fewer (counted), at most 3 reasons each, D1 first.
3. **No item on the list that a chat could have fixed: true.** D3, D5, D9 and D7 need spec edits, D1 a spec 9.2 layout change, D10 a device, D13 a wording choice the K1 review (E2) filed as a choice; the others keep the build as it is by choice.
4. **`check` and `smoke` pass: true** (smoke from the ledger, see Runs).
5. **README and CHANGELOG current: true in part.** README Status has the K1 row and the D2, D3 and H8 pointers; "What it does today" matches the app (K1 changed nothing the app does; the shots agree with it). CHANGELOG has the K1 line and a pointer for C12, C31 to C34 and C36 to C46. Not current: README cites removed C-numbers without the archive pointer (S2) and CHANGELOG cites C1 to C30 with no pointer (M1). K2's items carry their numbers (C33, C35, C36 to C38, C40, C41 and the effects line's readings).

## Errors

None.

## Should-fix

- **S1.** `docs/BACKLOG.md` 26: C35 stays in Carried as a pointer to K2, so Done-when line 1 ("fixed and removed, or ... marked decision") is literally false for it. Fix: either add one sentence to the K1 Done row (line 271) saying C35 stays in Carried by design as the known-flake pointer CLAUDE.md's "Carried holds every known fix" needs, or move K2's items into Carried under C35. The first is enough.
- **S2.** `README.md` 31 ("Not met: ... (C41)"), 32 ("for the ear (C40)") and 94 (F0 row, "(C24)"): C24, C40 and C41 are no longer in Carried and README has no archive pointer. Fix: line 31 to "(decisions D2, D3)", line 32 to "(H8)", line 94 keep "C24" with "(`docs/archive/backlog-to-phase-4.md`)" or drop the number.

## Minor

- **M1.** `docs/CHANGELOG.md` 5: the pointer covers C12, C31 to C34 and C36 to C46 only; older lines cite C1 to C30 (C21, C23, C24, C26 and others), which `docs/archive/backlog-to-phase-4.md` holds or names. Fix: add one sentence, "C1 to C30 are in `docs/archive/backlog-to-phase-4.md`".
- **M2.** `docs/BACKLOG.md` 251: K2's drop-6 item says "unconfirmed by a run", but the K1 close ran drop-6 green on the current fingerprint (ledger, 18:25Z, 460 s). Fix: "one green run at the K1 close; a second failure is a finding".
- **M3.** `README.md` 29: "22 to 28 Nov 2026" while F3 and F4 are dated 29 Nov 2026 in the Status table. Fix: "22 to 29 Nov 2026".
- **M4.** `docs/BACKLOG.md` 56: D2's Pick reads "the line goes: F4's 64-bar Done-when line is dropped for Ambient, one loop kept", a doubled clause. Fix: "Pick: drop F4's 64-bar line for Ambient; one loop kept."
- **M5.** `src/ui/tabs/InstrumentTab.tsx` 505 (seen in `shots/1280x800-advanced-landscape-drums.png` and the kick screen): in the desk's narrow Drums column the Reverb send bar's label and value touch ("Reverb15", "Reverb10"). Same on the previous build, so not a K1 change; for G7 with D1, since D1 rebuilds that column.

## Checked and true

- Every D entry carries "(decision; ...)" with its source C-number or review.
- `docs/archive/backlog-carried-k1.md` exists and holds the closed items.
- K1 review findings E1, E2, S1 to S6, M1 to M5 are recorded as applied in `docs/reviews/K1.md`; spot checks (D1 Pick wording, D6 reason 1, MELODY-SPEC pointers, README Status H8 and D2/D3) match.
- Screens at 360 x 640, 412 x 915, 600 x 960 and 1280 x 800 looked at: no new cut-off or wrapped text, controls at 48 px or more apart from the known D1 quadrant, screens as in `docs/design/look/` and as on the previous build.

## Verdict

Pass with fixes: 0 errors, 2 should-fix, 5 minor. All are docs edits except M5, which waits for G7.

## Fixer (bundle 11b fix)

Applied: S1 (C35 worded as a pointer that stays in Carried because `docs/RUN.md` §3 looks for known flakes there; the K1 Done entry says how Done-when line 1 reads it), S2, M1, M2, M3, M4. S2 in part as written: line 31's "(decisions D2, D3)" would be wrong, since D3 is Drone's Groove beat, not its steps over the first chord; no decision covers Drone's leaps, which are on H8. Line 31 reads "(decision D2; Drone's leaps are on the listen list, H8)". M5 not fixed here (a `src/ui` change): Carried as C47 for G7 with D1.
