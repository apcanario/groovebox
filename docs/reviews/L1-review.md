# L1. Review

20 Dec 2026. Opus 5.5 agent, fresh, 45-minute budget. Base `abf68aa` (the commit before the first slice; `ed190fc` adds pictures only), head `a9afe76`. Read: `CLAUDE.md`, spec 8.13 and 8.12, `docs/RUN.md` 3 and 4c, "Bundles 22 to 24" and row L1 in `docs/BACKLOG.md`, `docs/reviews/L1.md`. No source file changed.

## Runs

| Run | Result |
|---|---|
| `npm run check` | pass: 2208 passed, 27 expected fail, 243 skipped, 1 todo (`look6.test.ts:198`, case 12) |
| `python3 tools/shots.py` (look 3) | **SHOTS PASSED**, PLAY_PLACE included |
| `python3 tools/shots.py dist shots6 --look 6` | **SHOTS FAILED**, 3,972 lines. On this row's screens (phone, Play and both Layer tabs): 360 x 640 Advanced Layer 1 and 2 (every lead and generative page: dials, sends, XY pad and effect keys cut off by `main.body`; content 8 to 23 px taller than the page); 412 x 915 Advanced Layer 1 and 2, Arp, Pattern page (`main.body` 680 > 657, both sends cut off); PLAY_PLACE in Play at 360 x 640 (both modes) and 412 x 915 Advanced. No text-fit failure on the row's screens (slice b's dial value fix holds). The rest (Drums, Bass, Synth, every tablet size) belongs to L2 and L3. |
| Smoke part `core` | not run (not asked of this review; owed at close) |

Not committed: `shots/`, `shots6/`.

## Done-when, line by line

| Line | Verdict |
|---|---|
| No stored choice, no `#look`: no `data-look="6"`; look-3 checks pass; `src/style.css` unchanged | True. `git diff abf68aa..HEAD -- src/style.css` is empty; `shots.py` checks the root ("look 3") and passes. But look 3 does change in the tablet's whole Mix (S1). |
| Tokens of 8.13 exactly, no colour outside the block (tested) | True; tests `look6.test.ts` "defines exactly the tokens", "no colour appears outside" would fail if false. |
| Contrast (tested) | True; computed from the spec's values, tied to the CSS by the token-equality test. |
| No shadow, filter, blur; gradients by class list; one radius (tested) | True in `src/look6.css`. The quick wipe (a linear gradient from `style.css`) still renders in look 6 (L1.md case 6, kept under 8.13's motion row); acceptable. |
| Pressable reads as pressable (tested) | Test passes by exemptions: `#bpm` and `#vibe-open` are `--win` and are skipped (`tools/look6use.py:78`). As written the line is false on all four screens and the test would not fail. **E5.** |
| Chosen reads as chosen (tested) | Test passes by exemptions (two-way switch, tab bar, label block). The line as written is false for those sets. **E5.** It also misses an unchosen control with a colour fill (New idea, **E4**). |
| Areas end (tested) | **False.** Blocks inside a tab body are 6 px apart (`it.todo`, case 12); the tab bar's keys touch (exempted, `look6use.py:153`). **E3.** |
| Lane hue under the playhead (tested) | True; the CSS-text test would fail on a `--wtx`-only note. |
| Dial: pointer, eleven ticks, value outside, 48 px; look 3 markup as before (tested) | True. Look-3 `DialFace` renders the same tree as `abf68aa:src/ui/components.tsx` lines 225-237. |
| Lower case from the stylesheet; no label string changed case; a song name renders as typed (tested) | Strings: true (diff adds "Look", "Classic", "New", changes none). Song names: true in the Songs sheet. But section names Pedro typed are lower-cased in the strip (**S2**); the test reads CSS text only and cannot see it (M4). |
| `shots.py --look 6` passes for this row's screens; PLAY_PLACE in both looks | **False.** **E1**, **E2.** |
| Review file answers the use questions with the pictures beside the reference, differences listed | Done in `L1.md` slice c; this review's answers below differ on Layer 1 (E4). |
| `check`, `shots.py` both looks, smoke `core` | `check` and look 3 pass; look 6 fails; `core` not run. |

Guard: `git diff --name-only abf68aa..HEAD -- src index.html` gives `src/look6.css`, `src/ui/components.tsx`, `src/ui/icons.tsx`, `src/ui/look6.test.ts`, `src/ui/lookSwitch.ts`, `src/ui/tabs/MixTab.tsx`: all allowed. Outside the guard's scope: `vite.config.ts` (M1), `tools/shots.py` and `tools/look6use.py` (asked for by the row; justified). No file under `src/engine/`, `src/music/`, `src/data/` or `src/styles/` touched. `look.test.ts` not touched. `docs/SPEC.md` gains one icon-table row (Look: texture), as 8.12 asks of a new feature's icon.

## Use questions (look 6, 412 x 915, `docs/archive/look-v6-L1/` beside `groovebox-v6-*.jpg`)

| Screen | What can be pressed | Where each group ends | What is on, playing or queued |
|---|---|---|---|
| Play, Simple | Clear: header keys, dice and arrows, the five label blocks, DROP, Morph, Harmony, the strip, Stop, record, tabs. The vibe name is a window that opens the picker (E5). | Clear: body shows between header, vibe row, lanes, DROP row, strip, transport, tab bar. | Clear: colour bars on all five label blocks; B teal "playing"; nothing queued. |
| Play, Advanced | Clear: row heads and cells are keys or colour fills. | Clear. | Mostly clear: on cells filled; the playing column's 3 px teal bar is hard to see, and invisible on the teal bass cell (M3); the teal B tile in the strip settles it. |
| Layer 1, Simple | Clear. | **Not clear**: the mode row, style row, lane, dials and the Back / New idea row sit 6 px apart, so where the mode set ends and the style set begins is read only from the two purple fills (E3). | **Not clear**: New idea is filled purple, the same fill as the chosen Lead and Pulse, so it reads as on (E4). |
| Layer 1, Advanced | Clear. | **Not clear**, as Simple (E3). | **Not clear**: New idea purple (E4); the Reverb send's amount is teal, the colour of On and of the playing section (S3). |

Differences from the reference are as `L1.md` lists them; add: the reference has no colour-filled action key on Layer (New idea), and its sends carry no teal.

## Findings

### Errors

**E1. `shots.py --look 6` fails on this row's screens.** `src/look6.css:681-704` (12 px frame gaps) and the 6 px keys of slice b. 360 x 640 Advanced Layer 1 and 2: every generative and lead page cut off by `main.body` (dials, sends, XY, effect keys); 412 x 915 Advanced Layer, Arp, Pattern page: 23 px over, both sends cut off. Fix: find the room inside look 6 without shrinking a control: on a phone shorter than 700 px take the frame gaps back to the body's 8.12 values where 8.13 allows (`.shell:not(.tablet)` under a height query), lower the lane window's height (a window, not a control) on Advanced Layer pages, and trim the head's vertical padding; re-run `shots.py --look 6` until the phone Play and Layer screens pass. If it cannot fit, carry it for Pedro (H13) with the screenshot, and say the Done-when line is not met.

**E2. PLAY_PLACE fails in look 6.** `src/look6.css:687-688` (`.body { padding-top: var(--group6) }`) gives a 12 px band under the header, over the check's 8.5 px; at 412 x 915 Advanced the grid ends 12 px above DROP, over 10.5 px (`tools/shots.py:597-600`). The rules say the check stays as it is and passes in both looks. Fix: keep the check; take the visible 12 px partly inside the groups' own boxes (for example 4 px of padding at the bottom of `.hdr` and 8 px of `.body` padding-top; on Advanced Play, the grid's own bottom padding rather than margin), so the body still shows 12 px between controls (the areas test measures controls) and PLAY_PLACE measures 8 and 10.

**E3. "Areas end" is not met inside a tab body.** `src/look6.css:681-684` keeps the Layer tab's blocks 6 px apart; `src/ui/look6.test.ts:198` leaves it as `it.todo`; `tools/look6use.py:192` routes it to `areasBody`, which fails nothing. The tab bar's tabs touch and are skipped (`look6use.py:153`). On Layer 1 the mode row, style row, lane and dials read as one column. Fix: 12 px between the Layer tab's blocks where the screen fits (Simple, and every Advanced page that fits after E1's room is found); make `areasBody` a failure and turn the `it.todo` into a test; where a page still cannot fit, carry it for Pedro and keep the Done-when marked not met. For the tab bar: 8.13 and the drawing show words on the body with a marker; either draw tabs as words on the body (no key fill, so no gap is owed) or carry the exemption as a case for Pedro.

**E4. New idea reads as chosen.** `src/style.css:672-681` fills `.btn.idea` with `var(--c)`; `src/look6.css` does not override it, so in look 6 New idea is purple, the fill 8.13 reserves for chosen. On both Layer 1 screens "what is on" has no clear answer. The chosen test (`tools/look6use.py:117-141`) checks only items marked on. Fix: in `src/look6.css` add `:root[data-look="6"] .btn.idea { background: var(--key); color: var(--ink); }` (icon in ink); in `look6use.py`, fail any enabled control with a colour-token ground that is not on, not DROP, not a playing cell, not Stop or record.

**E5. Two "(tested)" lines pass only by exemptions the lines do not state.** Pressable: `tools/look6use.py:78` skips `#bpm` and `#vibe-open`, which are `--win`; the line says none has `--win` (the XY pad is its only exception). Chosen: `look6use.py:122-139` checks the two-way switch, the tab bar and the label block by other rules; the line says a colour fill in every set. Each exemption follows a rule of 8.13 (the vibe name and readouts are windows; the chosen side of a two-way switch is a key; the tab marker), so the code is right and the lines are wrong. Fix (docs, the main chat): amend the two Done-when lines in `docs/BACKLOG.md` (L1, and L2's "the three use tests" line) to name these exceptions by 8.13, and carry case 13 (a window that takes a tap) for Pedro at H13.

### Should-fix

**S1. Look 3 changes in the tablet's whole Mix.** `src/ui/tabs/MixTab.tsx:46-56`: the Motion switch goes from full width to half width so Look fits beside it (seen in `shots/1280x800-advanced-landscape-mix.png`). The row requires the switch on the Mix's Audio controls, so some change to look 3 there is unavoidable; halving Motion is the smallest that keeps the panel whole, and look 3's `shots.py` passes. But "no control changes size" and "the old look does not change" are broken, and `L1.md` has no slice a section that records it (nor the switch, the tokens or the `shots.py --look` flag). Fix: add a slice a section to `docs/reviews/L1.md` recording this as the one look-3 change, with the screenshot, and name it in the changelog line at close; Pedro can veto at H13. Also move the inline grid style to a class only if a stylesheet may hold it (it cannot be `style.css`; leave inline otherwise).

**S2. Section names Pedro typed are lower-cased in the strip.** `src/look6.css:358-369` lower-cases every `button`; `.sec span` shows the section's name when idle (`src/ui/logic.ts:92`), and sections can be renamed (`src/ui/sheets.tsx:43`). 8.13: anything Pedro typed is not lower-cased. Fix: mark the name in `src/ui/App.tsx:108` (for example `data-name` on the span when `view.sub` is the name) and add `:root[data-look="6"] .sec span[data-name] { text-transform: none; }`; test it on rendered markup with a renamed section.

**S3. Layer sends draw teal and blue.** `src/ui/tabs/LayerTab.tsx:275-276` passes `var(--blue)` and `var(--teal)`; in look 6 teal means On and the playing section, blue means Synth. Slice b's record says the amount is in the instrument's colour; it is not. Fix: in `src/look6.css` set the send fill to the tab's colour (`:root[data-look="6"] .layertab .send .fill { background: var(--chip); }` or the variable the tab sets), leaving look 3 alone.

### Minor

**M1. `vite.config.ts:11`** adds `look6.css` to `test.css.include`. Outside the guard's paths, no app effect. `look6.test.ts` reads the file with `?raw`, which does not need it; `components.tsx` imports `lookSwitch.ts`, which imports the CSS, so the include is at most needed for that import. Fix: remove it and run `check`; keep it only if a test fails, and fix its comment ("read as text" is the `?raw` import's job).

**M2. `tools/look6use.py:169`** accepts any gap of 11.5 px or more inside a group, so uneven spacing inside a group passes. Fix: inside one parent, every gap 6 px; 12 px or more only between parents.

**M3. Advanced Play's playing column.** `src/look6.css` (`.cell.live` rules near 650-665): the 3 px teal bar is lost on coloured cells and invisible on the teal bass cell. Per 8.13 as written; record the picture as a case for Pedro (H13).

**M4. `src/ui/look6.test.ts`, "lower case" test** reads CSS text only; it would not catch S2. Fix: with S2, a rendered check of a renamed section and a song name.

**M5. `src/ui/look6.test.ts:3`** still says the rendered-screen tests are `it.todo` until slices b and c land. Fix: update the header comment.

## Verdict

**Fix.** 5 errors, 3 should-fix, 5 minor. The switch, the tokens, the scoping and look 3 hold; look 6 fails its own `shots.py` and PLAY_PLACE on the row's screens, the inside-tab "areas end" is open, and Layer 1 shows an action key as chosen.
