GRV-3 (a quick stroke or a swipe takes no tap away; the width check of drop-4; the record again): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh agent played with 1, 2 and 5 fingers
Did: items 155 and the record (pull request 23), 157 and 156 (24), 149 (25), 006 (26), 002 (27), all merged; item 154: dial, tempo and fader on the library's dial.
Evidence: docs/CHANGELOG.md, 24 and 25 Dec 2026; `npm run front`; `npm run front -- plant`; docs/reviews/006-first-bar.md and 002-c4-levels.md.
Not verified: a real finger on a phone; the APK; WebKit; a real screen reader; the full smoke.
Concerns: (1) `drop-4` and C4 can still be red by chance, rarely; `levels` stays in the quarantine until a week of nights is green. (2) Drum and bass stands near the level limit after the wind-down (item 042). (3) After the merge of item 154 the record of the front comes again from main and `tests/front/known.json` is emptied. (4) The check `gate` takes about 10 minutes; the plan and the patch for under 5 wait for Pedro's yes (item 158, docs/plans/grv-3/gate-5min.md). (5) With larger text the bar counter passes its edge, so the smoke part `text` can be red by chance (item 159).
Rulings: in the changelog entry.
For Pedro: `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox: the record of the front again from main, known.json empty (tests/front/README.md). Then the item that `python3 .agent/board.py next --agent` gives.
Notes:
