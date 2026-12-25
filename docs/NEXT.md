GRV-7 (item 161, the phone layout on a short screen; item 144 only as a picture): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: the block "under 640 px of height" at the end of `src/style.css`; `tools/textroom.py` reads 700 x 600 and 360 x 600. The pull request is that of `restructure/GRV-7`.
Evidence: docs/CHANGELOG.md, 25 Dec 2026.
Not verified: a real phone or small tablet of that height.
For Pedro: `docs/reviews/GRV-7-ink/old-new.jpg` (item 144): yes or no to ink on the chosen vibe and on Root.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Item 166, "High notes crackle": one cause repaired (Crush on Lo-fi's keys), but it may not be the one that Pedro hears. Next: his answer in item 166 (which vibe). With a yes, item 144 (three lines, in the item). Then the paste line of GRV-5, below.

GRV-6 (item 162, the page could hang when the tempo was set again to what it is): DONE
Ran in: C-cloud, one worker session
Did: `src/engine/tempo.ts`, used by the dial and by `loadSong`. The pull request is that of `restructure/GRV-6`.
Evidence: docs/CHANGELOG.md, 25 Dec 2026; `src/engine/tempo.test.ts`.
Not verified: the full smoke; a real phone.
Carried from GRV-5, below: its concerns and its next step stand.

GRV-5 (ten items: 160, 005, 022, 024, 019, 020, 021, 023, 018 with 025): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh reader
Did: each item to its own "Done when", one commit each. The pull request is that of `restructure/GRV-5`; it also brings commit 053f23e of GRV-4 (the check of Punch's zero crossings), which came after the merge of pull request 30.
Evidence: docs/CHANGELOG.md, 25 Dec 2026; docs/reviews/GRV-5-desk-kick/old-new.jpg; tests/front/known.json.
Not verified: the full smoke; an APK with the new versionName; a real tablet; a real phone with larger text; part `clicks` three nights in a row on GitHub (item 003).
Concerns: (1) The desk's Drums column has a new look: the picture is for Pedro before the merge. From 1000 to about 1278 px wide the Drums panel has pages now, because the grid lay over the column there; the 1280 px desk is not touched by that. (2) Under 634 px of height the phone layout is up to 34 px taller than its place, now also on a small tablet (item 161). (3) `drop-4` and C4 can still be red by chance, rarely; `levels` stays in the quarantine until a week of nights is green. (4) Drum and bass stands near the level limit after the wind-down (item 042). (5) Item 158 stays open until three runs of the check `gate` end under 5 minutes.
Rulings: in the changelog entry.
For Pedro: `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox: when the pull request of restructure/GRV-5 is merged, make the record of the front end proof again from the new main and empty known.json (tests/front/README.md). Look at part `clicks` of three nights on GitHub and close item 003 if it is green in all three. Then the item that `python3 .agent/board.py next --agent` gives.
Notes:
