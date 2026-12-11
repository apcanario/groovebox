# T3a: groovebox's portfolio/ folder rewritten to the tone

11 Dec 2026. Row T3a (Bundle 15) of `apcanario/portfolio`, run in this repo. Fable 5.2 design chat, no agents. This file is the chat's report: what left the page, what the record contradicts, and what waits for Pedro. The folder before: `2026-12-11-portfolio-before-t3a/`. The capture script: `2026-12-11-t3a-capture.py`.

Read: portfolio `docs/CASE-PROMPT.md`, `docs/TONE.md`, `docs/NARRATIVE.md`, `docs/CONTRACT.md`, `docs/archive/2026-12-10-groovebox-pilot.md` and its fixture (at b1034be); here `CLAUDE.md`, `README.md`, `docs/RUN.md`, `docs/BACKLOG.md` (head and Next), `docs/CHANGELOG.md` (7 Dec to 1 Dec in full, older rows through `portfolio/notes.md`), `portfolio/` in full. The clone is shallow, so the commit log was read through the notes.

## Result

`tools/check.py` (portfolio b1034be) on the folder: 0 errors, 0 warnings. Built into a scratch copy of the portfolio: build passes with `site.toml` unchanged, brief 263 words (ceiling 300), coverage 0 missing.

Words: why 44, result 30, use 45, learned 40, next 22; calls 36, 30, 29, 21; changes 49, 37, 43; `case.md` 77; six shots.

## Words removed from the pilot

| Field | Removed | Now |
|---|---|---|
| result | "From there I switch sections, bring layers in and out, and turn knobs while it plays." (the `line` field says it); "24" | "25" |
| learned | "The one thing no script does is listen" | "No script can listen" |
| I steer, it plays. | "Android is slow to answer a finger, so I stopped asking it to." | "I didn't fight touch latency. I took it out of the problem:" |
| Changes land on the bar. | "come out of the phone" | nothing |
| No samples. | "The install is about 4 MB." | "The whole Android app is about 4.4 MB." |
| I played it, then rewrote the plan. | "Four hours in there was"; "Bright, Warm, Dark, Tense," | "Under four hours in, there was" |
| Export records live. | "Recording live costs nothing extra, and a ten-minute take stays flat." | "So it records live, encoding while I play, and memory stays flat over a ten-minute take." |
| The build ran ahead of my ears. | the two bracket options left to Pedro | "New melodies now wait on a hidden test page: I hear two versions, eight bars each, and a new one reaches the app only when I pick it." |
| How it was built | "The reviewers caught" | "In the first week the reviewers caught" |
| Picker caption | "24 vibes; One tap loads a complete groove on the next bar." | "25 vibes; A tap loads a fresh take of the vibe on the next bar." |
| Desk caption | "the pads on the left, one panel with every control on the right" | "the pads and six punch effects on the left, the harmony pad on the right" |
| What I got | the bracket "[One line from you on how and when you play it.]" | Pedro's `use` line |

## Words removed from the folder as it stood (all kept in the archive folder)

- `why` (22 words) and `summary` (37 words), replaced by the passage and a result line.
- `[role].state` (56 words).
- `[[timeline]]`, 13 entries; `[[orchestration]]`, 3; `[[checks]]`, 4; `[[evidence]]`, 6 links.
- `[outcome]` `evidence` and `not_measured`; `result` and `next` rewritten.
- `[[decisions]]`: twelve, each with what, tradeoff, evidence, insight and a verdict, became four calls of one text. Gone from the folder: Plans wait on a branch; An automated end-to-end test run that survives a restart; Twenty-six tasks before my ears caught up (now the third change of course); A known failure pushed on my word; A click check loosened to pass; Phone CPU is the budget, measured on a server; An Android app no device has run; Built to replace the scroll, with nothing to show it does.
- Stat "1524 automated tests" (replaced by 25 vibes); the review stat's "383 findings from 38 reviews" (kept in `[method]`).
- `case.md`: 1,132 words in six fixed sections became 77 words. Gone: Problem; Three cuts and one rule; Riskiest thing first; the play-test table; One screen, four passes; the tier table and the starter block; Where it went wrong (six bullets).
- Diagrams `ia`, `next-bar`, `fx-cap`, `review-gate`, `smoke`. Shots `m-first`, `m-simple`, `m-look`. `chords` and `punch` are off the page but stay in `portfolio/shots/`, unchanged, because `tools/make_store.py` reads them. The other six were retaken.

## What the record contradicts or does not hold

1. The pilot's 24 vibes. There are 25 since F7 (6 Dec).
2. The name. The app is grv since S1 (7 Dec); `name` is now "grv", `id` stays "groovebox".
3. The 36 errors (and 383 findings in 38 reviews) stop at 29 Nov. Reviews of K1, the melody rows, F5 to F7, U1 to U3 and S2 are not tallied. The page says "in the first week".
4. 1524 tests is 2015 at S1.
5. "the first sound come out of the phone": the changelog says he heard the spike on Pages. Removed on 28 Nov pending his word; still pending.
6. "Android is slow to answer a finger": not in this repo. SPEC 2 says touch latency is not a design constraint. His to restore.
7. The passage's "no good way to jam on an Android phone" and "all those years when I was writing and producing music": his own words, nothing here supports or contradicts them. "AI wrote every line of the code" agrees with the changelog: every row names the models that built it.
8. The pilot's two endings for the third change ("Now I listen after every bundle" / "Next time"): the record shows neither.
9. README still says no device has run the APK (H4 open). The page does not claim an install.
10. The old shots: the picker had no Signature tile, the desk predated F6.
11. The loop's source line said RUN.md lists twelve smoke parts. It lists thirteen.

## Habits in portfolio's site.toml

None of the nine habits (A to I) quotes a groovebox field: they read academy, rstr, wado-ryu and rlx. The portfolio builds with this folder and `site.toml` unchanged.

## For Pedro

- Veto or keep: the name "grv" on the site; the third change's ending; call 1's opening line.
- `[shows]` is kept as it was for the home's tiles; it still says "36 errors" and the commit counts of the first week.
