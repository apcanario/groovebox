# Archive

Plans and mockups as they were when each phase was designed. Nothing here is a rule; the rules are `docs/SPEC.md`, and the queue is `docs/BACKLOG.md`.

| What | Where | From |
|---|---|---|
| Phase 1 plan | `phase-1-plan.md` | 22 Nov 2026 |
| Phase 1 mockup: the Layer tab | `../design/layer1-tab.jpg` | 22 Nov 2026 |
| Phases 2 and 3 plan page, as published | `plan-page/index.html` (open in a browser) | 23 Nov 2026 |
| Phase 2 mockups: six phone screens | `../design/phase2/groovebox-1` to `groovebox-6` | 23 Nov 2026 |
| Phase 3 mockups: two tablet screens | `../design/phase2/groovebox-7` and `groovebox-8` | 23 Nov 2026 |
| The approved look: three phone and two tablet screens (`v3`) | `../design/look/` | 23 Nov 2026 |
| Mockup sources | `../design/phase2/gen.py`, `gen_tablet.py` | 23 Nov 2026 |
| Phase 4 plan page, as published | `phase-4-plan/index.html` (open in a browser) | 27 Nov 2026 |
| Phase 4 mockups: three phone and four tablet screens, drawn before the desk was read (spec 10 wins) | `../design/phase4/` | 27 Nov 2026 |
| Backlog items retired when phase 4 was planned, full text | `backlog-to-phase-4.md` | 27 Nov 2026 |
| Phase 4 mockup sources | `../design/phase4/mock.html`, `gen.py` | 27 Nov 2026 |
| Carried items closed by K1, full text | `backlog-carried-k1.md` | 29 Nov 2026 |
| Signature UI style spec v1 (the single source for every app) | `../design/SIGNATURE-UI.md` | 6 Dec 2026 |
| Signature look mockups: Simple Play and Simple Layer 1, with source | `../design/signature/` | 6 Dec 2026 |
| Spec 8.12 as it stood before V4 (the look approved 23 Nov 2026), word for word | `spec-8.12-v3.md` | 6 Dec 2026 |
| Row V4 as written, before it ran | `backlog-v4-row.md` | 6 Dec 2026 |
| The signature look, reference set (`v4`): three phone screens (390 x 844), the desk (1280 x 800), tablet portrait (800 x 1280) | `../design/look/groovebox-v4-*.jpg` | 6 Dec 2026 |
| `v4` source (needs Playwright, Anton, and Newsreader and Material Symbols from npm, outside the repo) | `../design/look/gen_v4.py` | 6 Dec 2026 |
| V4's Newsreader test: Advanced Layer at 360 x 640 and the desk at 1280 x 800, small Newsreader at weight 400 and 500 | `../design/look/type-test/` | 6 Dec 2026 |
| The APK of the build before the signature look: `main` at `7d421be` (app source as at `60328a3`), from the `apk.yml` run of 7 Dec 2026, debug-signed with the repo's key; sha256 `5d551519…a056238`. Kept so the old look can be installed again | `apk/groovebox-debug-2026-12-07-7d421be-before-signature-look.apk` | 7 Dec 2026 |
| The look before the signature look (bundle 15, U1's baseline): twelve screenshots from `python3 tools/shots.py` on `main` at `57cf76f`, default song, unchanged source. Phone 412 x 915, Simple unless named: `01` Simple Play, `02` Advanced Play, `03` Simple Layer 1 (Generative, Hook), `04` Advanced Layer 1 (Generative, Hook, Sound page), `05` Chords, `06` Drums, `07` Mix (Levels page), `08` the vibe picker, `09` the Songs sheet, `10` the harmony pad on Play; `11` the desk at 1280 x 800 (Simple, opening panel Harmony); `12` the dock at 800 x 1280 (Simple, opening panel Chords). U3 saves the same twelve after, to `look-signature/` | `look-before-signature/` | 7 Dec 2026 |
| V4's record: what was read, what each overridden sentence became, the type test, choices, requests | `../reviews/V4.md` | 6 Dec 2026 |
| U1's record: slices (a) to (c) (tokens, faces, icons and tests; the shared parts; the frame), how each removed token was moved, Done-when state, carried cases, and the fixer's section on the review | `../reviews/U1.md` | 7 Dec 2026 |
| U1's review (fresh reviewer): check and shots.py results, the path guard, Done-when line by line, findings (1 error, 6 should-fix, 8 minor), the phone screens against `v4`, verdict fix | `../reviews/U1-review.md` | 7 Dec 2026 |
| U2's record: slices (a) to (c) (Play, the vibe control, DROP, Morph and the harmony pad; the instrument tabs, Chords and Mix; the picker, Songs and the sheets), Done-when state, carried cases, and the fixer's section on the review | `../reviews/U2.md` | 7 Dec 2026 |
| U2's review (fresh reviewer): check and the smoke part drop-1 results, the path guard, Done-when line by line, the phone screens against `v4`, the tools edits, findings (6 errors, 7 should-fix, 7 minor), verdict fix | `../reviews/U2-review.md` | 7 Dec 2026 |
| U3's record: slice (a) (the desk and the dock on paper rules, punch pads, the rail, the rail panels, C67's tablet side), slice (b) (`#lab`, the app icon, the APK checks) and slice (c) (`dropcheck.py`'s motion-off check on `.dhatch`, the README, spec 8.12's first bullet, the portfolio lines, the after set), choices, carried cases, and the fixer's section on the review | `../reviews/U3.md` | 7 Dec 2026 |
| U3's review (fresh reviewer): check and shots.py results, the path guard, Done-when line by line, C67 by name, the desk, the dock and `#lab` against `v4`, findings (5 errors, 6 should-fix, 6 minor), verdict fix | `../reviews/U3-review.md` | 7 Dec 2026 |
| U3's close smoke on `b2553e7`: every part, pass or fail, reruns and durations; 11 of 13 green, `vibes` failing on the borrowed-vibe name (the button in capitals) and `drop-5` failing twice in the full smoke on two different checks and passing alone twice | `../reviews/U3-smoke.md` | 7 Dec 2026 |
| Bundle 15's player pass on `25bc9a5` (U1, U2, U3): check, the full smoke (13 of 13 green, `vibes` and `drop-5` run green), shots.py, test_perform_mm, release_check (Gradle unverified), small type read at 390 x 844, 412 x 915, 1280 x 800 and 800 x 1280, Done-when line by line, findings (0 errors, 7 should-fix, 5 minor) and what the close still owes; its "Fixer" section: what was applied, what went to C68 and why, and the weight check shown failing on the build before the fix | `../reviews/bundle-15.md` | 7 Dec 2026 |
| U3 slice (b)'s pictures: `icon.png` (the app icon from `tools/make_icon.py` in the 8.12 tokens: the adaptive foreground on its ink background, the monochrome layer on grey, the legacy square and round icons, xxxhdpi), and `#lab` from `tools/shots.py --lab` (`lab-360x640-short-round.png`, `lab-360x640-copy-fallback.png`, `lab-1280x800-vibe.png`) | `u3b/` | 7 Dec 2026 |
| The look after (bundle 15, U3 slice c): the same twelve screens as `look-before-signature/`, same file names, first from `python3 tools/shots.py` on `main` at `9ce6625`, retaken by the bundle 15 player fixer from the final build (`0f0e505` with the fixer's changes, the commit that carries them; after the U3 fixer's E2, E4 and E5) (the signature look built, default song). Phone 412 x 915, Simple unless named: `01` Simple Play, `02` Advanced Play, `03` Simple Layer 1 (Generative, Hook), `04` Advanced Layer 1 (Generative, Hook, Sound page), `05` Chords, `06` Drums, `07` Mix (Levels page), `08` the vibe picker, `09` the Songs sheet, `10` the harmony pad on Play; `11` the desk at 1280 x 800 (Simple, opening panel Harmony); `12` the dock at 800 x 1280 (Simple, opening panel Chords) | `look-signature/` | 7 Dec 2026 |
| Pedro's five phone screens of the bundle 15 build, the brief for V5 and bundle 16 (Harmony on Advanced Play, Advanced Chords, the Advanced grid, Simple Layer 2 on Pad, Simple Play) | `2026-12-07-v5-notes/` | 7 Dec 2026 |
| V5's mockups for Pedro's validation: the five screens, now beside relaxed, 412 x 850. Taken from the real build of `20f954b` with `proto.css` injected (a prototype of 8.12 "Relaxed for use", not the build's stylesheet; where it and the spec differ the spec wins) | `2026-12-07-v5-mockups/` | 7 Dec 2026 |
| V5's record: the look relaxed for use, what each screen shows, the choices taken | `../reviews/V5.md` | 7 Dec 2026 |
| **UI study: the signature look on grv**, tried and reverted. The study, spec 8.12 as it stood, bundles 15 and 16 as written, C66 to C68, and an index of every other record of the attempt | `2026-12-07-ui-study-signature-look/README.md` | 7 Dec 2026 |
| The APK of the signature build (`d794cf7`) | `apk/groovebox-debug-2026-12-07-d794cf7-signature-look.apk` | 7 Dec 2026 |
| `portfolio/` as it stood before the portfolio's row T3a: `case.toml` and `case.md` in the old shape, the six diagrams, the eight app shots of 29 Nov and the three mockups | `2026-12-11-portfolio-before-t3a/` | 11 Dec 2026 |
| T3a's report: every word removed from the pilot and from the folder, what the record contradicts, the habits check, what waits for Pedro; and the script that took the six new shots | `2026-12-11-t3a-portfolio-rewrite.md`, `2026-12-11-t3a-capture.py` | 11 Dec 2026 |
| Test and review of T3a (this repo) and T3b (rstr, read only) against the portfolio's checks, build and fast suite; it corrects the T3a report on `chords.jpg` and `punch.jpg` | `2026-12-11-t3a-t3b-review.md` | 11 Dec 2026 |

The mockups were drawn before the screens were built. Names and values in them are placeholders, and the built app may differ where a later note changed the spec.
| UI study: grv as Braun or teenage engineering would draw it. Ten mockups in four rounds (A, B, C, D, E; Simple Play and Advanced Layer 1, 412 x 915), Pedro's words on each round, what was decided and rejected, the sources | `2026-12-20-braun-look-study/` | 20 Dec 2026 |
| Look 6, reference set (`v6`): Simple Play and Advanced Layer 1 at 412 x 915, D in the tokens of spec 8.13, drawn by hand (source `2026-12-20-braun-look-study/src/gen_v6.py`) | `../design/look/groovebox-v6-phone-1-simple-play.jpg`, `groovebox-v6-phone-2-advanced-layer.jpg` | 20 Dec 2026 |
| V6's record: what was read, the rounds, each choice taken for Pedro's veto, what the plan takes from the signature study | `../reviews/V6.md` | 20 Dec 2026 |
| The look before look 6 (bundle 22, L1's baseline): twelve screenshots from `python3 tools/shots.py` on `main` at `abf68aa`, default song, unchanged source. Same twelve and names as `look-before-signature/`: phone 412 x 915, Simple unless named: `01` Simple Play, `02` Advanced Play, `03` Simple Layer 1 (Generative, Hook), `04` Advanced Layer 1 (Generative, Hook, Sound page), `05` Chords, `06` Drums, `07` Mix (Levels page), `08` the vibe picker, `09` the Songs sheet, `10` the harmony pad on Play; `11` the desk at 1280 x 800 (Simple, Harmony); `12` the dock at 800 x 1280 (Simple, Chords) | `look-before-v6/` | 20 Dec 2026 |
| L1 slice c: look 6 on a phone, 412 x 915, transport playing, section B: Play and Layer 1 in Simple and Advanced (`412x915-simple-play`, `-advanced-play`, `-simple-layer1`, `-advanced-layer1`) | `look-v6-L1/` | 20 Dec 2026 |
