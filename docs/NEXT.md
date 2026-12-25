GRV-4 (three reds by chance: the bar counter with larger text, the clap's gain, Ring's Follow): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh reader
Did: item 159, a fault of the app, repaired; items 042 (the clap's gain) and 003 (Ring's Follow), faults of the check, repaired. On the branch `restructure/GRV-4`, which stands on pull request 28 and has no pull request yet.
Evidence: docs/reviews/GRV-4-three-reds.md; docs/CHANGELOG.md, 25 Dec 2026.
Not verified: part `clicks` three times in a row on GitHub (item 003 stays open for it); a real phone with larger text; the APK; WebKit; the full smoke.
Concerns: (1) With larger text the number of the bar counter is smaller now, from bar 1 on: the picture is docs/reviews/159-bar-counter/larger-text-360.jpg, for Pedro before the merge. (2) From bar 1000 on it still passes its edge (item 160). (3) `drop-4` and C4 can still be red by chance, rarely; `levels` stays in the quarantine until a week of nights is green. (4) Drum and bass stands near the level limit after the wind-down (item 042). (5) After the merge of item 154 the record of the front comes again from main and `tests/front/known.json` is emptied. (6) The check `gate` takes about 10 minutes; the plan and the patch for under 5 wait for Pedro's yes (item 158, docs/plans/grv-3/gate-5min.md).
Rulings: in the changelog entry.
For Pedro: `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox: when pull request 28 is merged, open the one of restructure/GRV-4. Then the record of the front again from main, known.json empty (tests/front/README.md). Then the item that `python3 .agent/board.py next --agent` gives.
Notes:
