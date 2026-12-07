# U3 close: full smoke

Commit: `b2553e7` (main). Run 7 Dec 2026, 09:55Z to 12:34Z, by one agent whose whole job was the smoke. No source file and no threshold changed.

Result: **11 of 13 parts green in `.smoke-ledger.json`. `npm run smoke` exits 1 (`SMOKE FAILED: vibes, drop-5`).**

## How it ran

The agent's foreground calls end at 10 minutes and its watched runs at 30, so each `npm run smoke` was ended by the agent's wall clock, not by a fault, and the next one resumed from the ledger (`docs/RUN.md` §3). Only one smoke ran at a time. Five invocations of `npm run smoke`:

1. Killed at 10 min inside `core` (no part recorded).
2. `core` passed, `vibes` failed, `additions` passed; killed inside `effects`.
3. `vibes` failed, `effects`, `drop-1`, `drop-2`, `drop-3` passed; killed inside `drop-4`.
4. `vibes` failed, `drop-4` passed, `drop-5` failed, `drop-6` and `kick` passed; killed inside `morph`.
5. `vibes` failed, `drop-5` failed, `morph` and `cost` passed; ended, exit 1 (24.6 min).

## Parts

| Part | Result | Duration (passing run) | Runs |
|---|---|---|---|
| core | pass | 18.3 min | 1 |
| vibes | **FAIL** | 4.1 min per run | 5 failed: full smoke x4, `--part vibes` alone x1 |
| additions | pass | 1.9 min | 1 |
| effects | pass | 8.9 min | 1 (a first run was killed by the wall clock) |
| drop-1 | pass | 8.0 min | 1 |
| drop-2 | pass | 3.7 min | 1 |
| drop-3 | pass | 3.3 min | 1 |
| drop-4 | pass | 4.2 min | 1 (a first run was killed by the wall clock) |
| drop-5 | **FAIL in the full smoke**, passed alone twice | 4.5 min | 4: full smoke failed, alone passed, full smoke failed, alone passed |
| drop-6 | pass | 7.7 min | 1 |
| kick | pass | 5.2 min | 1 |
| morph | pass | 12.6 min | 1 (a first run was killed by the wall clock) |
| cost | pass | 3.4 min | 1 |

## Failures

### vibes: "the vibe button does not name the borrowed vibe: 'SIGNATURE'"

`tools/smoke.py` about line 2666: `if other["name"] not in page.inner_text("#chord-vibe")`. The borrow itself worked ("borrowed Signature's chords without loading it, then went back" passed just before). The button reads `SIGNATURE`. Playwright's `inner_text` applies CSS `text-transform`, so a button set in capitals no longer contains `Signature`. This looks deterministic: it failed all five runs (four in the full smoke, one alone with `python3 tools/smoke.py dist --part vibes`, 10:54Z to 10:58Z). Not a listed flake. No check or style was changed here. A fix is either a case-blind comparison in the check or reading `textContent`; which one is the row's call.

### drop-5: two different checks, each once

- Full smoke run 4 (about 11:46Z): "P10 synthwave: the master peaks at -0.46 dBFS (build), over -0.5 dBFS". This is the same kind of check as C63 e (`drop-3` drum and bass at -0.41 against -0.5). The rerun alone (`--part drop-5`, 12:00Z to 12:04Z) passed, with synthwave peaking at -1.1 dBFS.
- Full smoke run 5 (about 12:13Z): "P10b edm: the drop's last bar is not as wide as the drop at its place in the drop's 4-bar loop (0.188; that place 0.229 less at most 0.031)". In the same run the part printed that a stall dropped the bar line's Draw callbacks (C35), so the wind-down's bar reads were 1 bar late. This matches K2's "the drop's last bar not as wide as the drop" (C41) and "P10b edm wind-down bar line" (C41; K2 calls a second failure a finding). The rerun alone (12:29Z to 12:34Z) passed.

Neither check failed twice in a row. Because `--part` records nothing in the ledger, `drop-5` is not green there. Getting it green takes another `npm run smoke`, and that run will fail on `vibes` until that check or the button is fixed.

## Ledger at the end (seconds, when recorded)

core 1096 (10:33Z), additions 113, effects 532, drop-1 480, drop-2 222, drop-3 198, drop-4 254, drop-6 460, kick 314, morph 759, cost 202 (12:29Z).

## Rerun after fix

7 Dec 2026. `tools/smoke.py` (borrow check, about line 2666) now reads the button's DOM text with `text_content` instead of `inner_text`, with a comment citing SPEC.md 8.12 (Anton capitals by CSS text-transform). Same strictness: it still fails if the button does not carry the borrowed vibe's name exactly as written. No threshold, style or source file changed. The other `inner_text` reads in `tools/smoke.py` and `tools/dropcheck.py` either lower-case before comparing or did not fail; none was changed.

- `npm run build`, then `python3 tools/smoke.py dist --part vibes`: **passed** first run ("borrowed Signature's chords without loading it, then went back"; borrow picker lowest tile 48.3 px).
- `python3 tools/smoke.py dist --part drop-5`: **passed** first run, no rerun needed (loudness within 0.03 dB (edm), a single bar within 0.74 dB (edm), at least 2.21x wider (trance), highest peak -1.0 dBFS (trance)).
- `npm run check`: exit 0.

`--part` records nothing in the ledger, so `vibes` and `drop-5` go green there only in the next `npm run smoke`.

## Final run on 7e299fe

7 Dec 2026, 14:33Z to 16:00Z, by one agent whose whole job was the smoke. The ledger started empty (new fingerprints). One `npm run smoke`, run in the background and polled, never killed, only one smoke at a time. No source file, threshold or check changed.

Result: **13 of 13 parts green. `npm run smoke` exits 0 (`SMOKE PASSED: all 13 parts green on their fingerprints`), 87.0 min.** No part failed, so no part was rerun alone; no flake fired.

| Part | Result | Duration | Runs | Fingerprint |
|---|---|---|---|---|
| core | pass | 19.5 min | 1 | 93c05452da79 |
| vibes | pass | 4.2 min | 1 | 6617ca140b1f |
| additions | pass | 1.9 min | 1 | 0e0e656b4637 |
| effects | pass | 8.8 min | 1 | f85ad6607f61 |
| drop-1 | pass | 8.1 min | 1 | ed63e972cfef |
| drop-2 | pass | 3.6 min | 1 | 74a9cd675be0 |
| drop-3 | pass | 3.3 min | 1 | 0a7da3125264 |
| drop-4 | pass | 4.2 min | 1 | dc4e4d41aa49 |
| drop-5 | pass | 4.5 min | 1 | 4017f1851f7a |
| drop-6 | pass | 7.7 min | 1 | 3285dff4cd0f |
| kick | pass | 5.1 min | 1 | a4af794410e5 |
| morph | pass | 12.6 min | 1 | 54896c391762 |
| cost | pass | 3.4 min | 1 | 3172ac8d6a34 |

Note: core printed the 390 x 844 frame walk's 320 overflow lines as not failed (C68 p), as designed.
