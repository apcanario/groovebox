GRV-1 (the proof of the front end, three engines, file out, the five sheets, the map): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one agent drafted the map, one fresh reader tried to break the diff
Did: `npm run front` proves the front end against a record of `main` 762b969 (97 states, 73 cases, 53 seeded runs). `random`, `pitch` and `wake-lock` come from the toolkit with a lock. The engine file out is written for the toolkit and used. The five sheets are the library's `sheet`: Escape closes, the focus stays in. The map for the controls is `docs/plans/grv-1/map.md`. Items 151 (done), 148 to 150, 152 to 154.
Evidence: docs/CHANGELOG.md, 24 Dec 2026; tests/front/README.md; `npm run front -- plant`.
Not verified: the sheets under a real finger and with a real keyboard on the phone; Android's back in the APK with a sheet open (`closedby="none"` is to keep it as it was); a real download from the open sheet in Safari and Firefox; how GitHub's Chromium compares (the proof then builds the app of the record's commit and compares with that).
Concerns: (1) a take that ends while the borrow picker is open lies over the picker now; before, it waited under it (case "sheet: a take ends while the borrow picker is open"). (2) The record is of `main` before GRV-1; `tests/front/known.json` names each meant difference (item 148 makes it new after the merge). (3) The proof is at the end of `npm run check`, about 70 s; the place for it is a part of its own in the gate (item 150, a diff of `.agent/gate.toml` that needs Pedro's yes).
Rulings: in the changelog entry.
For Pedro: (1) Yes or no to the diff of `.agent/gate.toml` (item 150; the report of GRV-1 has it). (2) Two answers for item 153 (the map, part 9): may a drum step turn when the finger comes down; a second finger on a held pad. (3) `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: Opus main chat and agents (item 152) | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox, GRV-2a (backlog/152). Read docs/RUN.md, docs/plans/grv-1/map.md parts 6 to 9 and tests/front/README.md. First item 148 if GRV-1 is merged: the record again from main, known.json empty. Then steps 1 to 5 of part 8 of the map, one commit for each, `npm run front` equal but for what known.json names, each repaired fault loses its `fault` word.
Notes:
