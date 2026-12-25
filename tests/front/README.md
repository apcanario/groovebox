# The front end proof

It proves that a change of the front end changes nothing that a person sees, feels or hears. The way of work is that of `apcanario/esc`, `test/front/`. Made in restructure step GRV-1 (24 Dec 2026).

```
npm run front                      # the check: 100 states and 113 cases against the record (about 90 s on 4 cores, about 135 s where the Chromium is another one than the record's; the gate runs it on a machine of its own, item 150)
npm run front -- plant             # 83 planted faults: each one must be found (about 120 s)
npm run front -- twice             # two runs of the same app: 0 differences
npm run front -- write <commit>    # the record again, from a commit of main. Never to make a red check green
FRONT_RUN=write npx vitest run tests/front/run.test.ts   # the record of the notes again, the same rule
```
`--only a,b` takes the states and cases whose name begins so, `--screens p390,desk` one screen, `--shots <dir>` keeps each picture.

| File | What |
|---|---|
| `states.mjs` | each tab, page, sheet and state, on the phone (390 by 844) and on the desk (1280 by 800): the picture, the words, the tree of names, each computed style and box of each element |
| `cases.mjs` | what a hand does: a tap by any finger, two and five fingers, a hold, a drag on dial, fader, send, pad and lane, "next bar", a quick stroke and the tap after it, the keys, each sheet, save and share, a hidden page, a call. After each step: each call of the engine with its values, what is stored, what the phone is asked, the words that changed |
| `run.test.ts` | the notes, times and values of a seeded song in each style, with a fake audio context: 25 vibes, two songs each, and three runs with a hand on them. It is a unit test, so `vitest` runs it |
| `plants.mjs` | the planted faults |
| `known.json` | each difference that is meant, with its reason |
| `still.js`, `app.mjs`, `front.mjs` | time held still in the page; the build, the server, the fingers; the commands |
| `record/` | the answers of the app of `main`: `looks.json.gz`, `behaviour.txt`, `run.txt.gz` |

## The faults that the record of 762b969 named, all repaired
In GRV-1, for the five sheets: Escape did not close a sheet; the focus stayed behind it; Tab left it; a key behind it acted. In GRV-2 the same four for the vibe picker and the borrow picker, and
- 1: a second finger on a button did nothing while the first was down, and two thumbs that overlap lost the first tap (`src/ui/tap.ts`);
- 2: a finger that slid over the drum steps turned none of them (`src/ui/steps.ts`);
- 3: the radios of the mode were two tab stops with no arrows;
- 4: no key reached or moved a dial, a fader, a send, the tempo or a pad;
- 5: no key opened the sheet of a section;
- and what GRV-1 left: a take that ended while the borrow picker was open lay over it.

Not in the record, and repaired in GRV-3: a quick stroke took the next tap away (the browser takes a stroke that ends while it moves for a throw). The cases `throw: ...` play it with real touch input at the speed of a finger, and the browser alone decides if the tap gives a click. One place stops the throw for the whole app: `noThrows` in `src/ui/tap.ts`, on the shell. A list that scrolls must be named there, as the songs list is. A new control that a finger draws on needs nothing but a case and a line in `plants.mjs`. Its surface needs a tap handler, also an empty one, or a thumb at its edge goes to the button beside it: `r.wide(12)` gives the finger of a case the width of a thumb.

A case with the word `fault` in `cases.mjs` names a fault of today. There is none now.

## The record and what is meant to differ
The record is of `main` 692565b (24 Dec 2026, after item 157; the blocks of behaviour and the notes were equal to the record before it, byte for byte). `known.json` holds each difference that a later row means: `looks` (a state, a place, a property, a reason; with `only`, the one part of a text that may differ) and `cases` (a case whose block is another one now; with `lines`, only those lines may differ and the rest is compared with `main`). `FRONT_OTHER=1 npm run front` takes the way of another Chromium on purpose. A case that `known.json` names whole (with no `lines`) is not played on the old app there and so is not compared; it is compared where the Chromium is that of the record. Try this way before a push: GitHub takes it. `npm run front -- accept` writes the blocks of those cases new, and no other block. After a row is merged, the next session makes the whole record again from the new `main` and empties `known.json`.

## What it does not prove
- **How it sounds.** The audio of the page is the real one of the browser, with our clock under it, so what the page plays is not the sound of the app. The notes are proved in `run.test.ts`, where the audio graph is a stand-in.
- **The lift after a long press.** A phone makes no click when a finger lifts after a hold. The browser of the proof makes one, so the proof takes that click away. What the phone does there is not measured.
- **Another browser.** Chromium alone. On another version of Chromium than that of the record, the check builds the app of the record's commit and compares with that.
- **A real download.** The click of the download link is written down and not made. Chromium was tried by hand on 24 Dec 2026: the file comes, also from the open sheet. Safari and Firefox were not tried.
- **A take.** A real take has the length of real time: the sheet is shown with a take of fixed size, and the MP3 worker does not run here.
