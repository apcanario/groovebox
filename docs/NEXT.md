GRV-4 (four reds by chance: the bar counter with larger text, the clap's gain, Ring's Follow, Punch's zero crossings): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; two fresh readers
Did: item 159, a fault of the app, repaired; items 042 (the clap's gain, Punch's zero crossings) and 003 (Ring's Follow), faults of the check, repaired. And the record of the front again from main f197846, `known.json` empty (by the session of GRV-3). The pull request is that of `restructure/GRV-4`.
Evidence: docs/reviews/GRV-4-three-reds.md; docs/CHANGELOG.md, 25 Dec 2026.
Not verified: part `clicks` three times in a row on GitHub (item 003 stays open for it); a real phone with larger text; the APK; WebKit; the full smoke.
Concerns: (1) With larger text the number of the bar counter is smaller now, from bar 1 on: the picture is docs/reviews/159-bar-counter/larger-text-360.jpg, for Pedro before the merge. (2) From bar 1000 on it still passes its edge (item 160). (3) `drop-4` and C4 can still be red by chance, rarely; `levels` stays in the quarantine until a week of nights is green. (4) Drum and bass stands near the level limit after the wind-down (item 042). (5) The check `gate` runs in halves since pull request 29; item 158 stays open until three runs end under 5 minutes.
Rulings: in the changelog entry.
For Pedro: `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox: when the pull request of restructure/GRV-4 is merged, look at part `clicks` of three nights on GitHub and close item 003 if it is green in all three. Then the item that `python3 .agent/board.py next --agent` gives.
Notes:
