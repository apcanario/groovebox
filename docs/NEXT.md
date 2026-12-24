GRV-2 (taps by any finger, keys, the two pickers, the XY pad, the drum steps, options for the toolkit's dial): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh agent played with two and five fingers
Did: items 148, 152 and 153. All five faults of the proof are repaired, and the take that lay over the borrow picker. What the library needs for dial, tempo and fader is a patch with tests: `docs/plans/grv-2/toolkit/`. The gate diff of item 150 is a file: `docs/plans/grv-2/gate-front.patch`. The red `drop-4` of the night of 24 Dec 2026: item 155.
Evidence: docs/CHANGELOG.md, 24 Dec 2026; `npm run front`; `npm run front -- plant`.
Not verified: a real finger on a phone; the APK; a real screen reader; WebKit.
Concerns: (1) with item 150 a change of the engine alone does not run the front end proof before the night. (2) `tests/front/known.json` names each meant difference; after the merge the record comes again from main, as item 148 did. (3) A second finger on the harmony lanes is still not heard, and a page that is hidden keeps the position of the harmony pad until the finger lifts: both as before.
Rulings: in the changelog entry.
For Pedro: (1) A tap beside the borrow picker on a tablet closes it now (recommended); before, it pressed what lay there. The other answer: it does nothing. (2) Item 150: yes or no to `docs/plans/grv-2/gate-front.patch`. (3) `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox, GRV-2c (backlog/154). Read docs/plans/grv-2/toolkit/README.md and tests/front/README.md. First the record again from main, known.json empty. If the toolkit's dial has `data-plain` and `data-last`: dial, tempo and fader on it. `npm run front` equal but for what known.json names.
Notes:
