GRV-2 (taps by any finger, keys, the two pickers, the XY pad, the drum steps, options for the toolkit's dial): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh agent played with two and five fingers
Did: items 148, 152 and 153. All five faults of the proof are repaired, and the take that lay over the borrow picker. What the library needs for dial, tempo and fader is a patch with tests: `docs/plans/grv-2/toolkit/`. Item 150 is in: the front end proof has a machine of its own. The red `drop-4` of the night of 24 Dec 2026: item 155.
Evidence: docs/CHANGELOG.md, 24 Dec 2026; `npm run front`; `npm run front -- plant`.
Not verified: a real finger on a phone; the APK; a real screen reader; WebKit.
Concerns: (1) with item 150 a change of the engine alone does not run the front end proof before the night. (2) `tests/front/known.json` names each meant difference; after the merge the record comes again from main, as item 148 did. (3) A second finger on the harmony lanes is still not heard, and a page that is hidden keeps the position of the harmony pad until the finger lifts: both as before.
Rulings: in the changelog entry.
For Pedro: `python3 .agent/board.py next` shows the rest; first H8, the listen list. Answered on 24 Dec 2026: a tap beside the borrow picker only closes it, and item 150 is in.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox, GRV-2c (backlog/154). Read docs/plans/grv-2/toolkit/README.md and tests/front/README.md. First the record again from main, known.json empty. If the toolkit's dial has `data-plain` and `data-last`: dial, tempo and fader on it. `npm run front` equal but for what known.json names.
Notes:
