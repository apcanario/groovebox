GRV-3 (a quick stroke takes no tap away; the width check of drop-4; the record again): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh agent played with 1, 2 and 5 fingers
Did: the record part of item 154, and item 155. Each place that a finger draws on has `drawnOn` (`src/ui/components.tsx`). The library is of toolkit 81103dd. Item 149 is ready.
Evidence: docs/CHANGELOG.md, 24 Dec 2026; `npm run front`; `npm run front -- plant`; the table in item 155.
Not verified: a real finger on a phone; the APK; WebKit; the full smoke.
Concerns: (1) a stroke that begins on a plain button or on the ground still takes the next tap away: item 157. (2) `drawnOn` is grv's own until the library's noThrow() has three repairs: item 156. (3) A red `drop-4` by chance is rarer now and not gone. (4) After the merge the record comes again from main and `tests/front/known.json` is emptied.
Rulings: in the changelog entry.
For Pedro: `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox, item 149: the engine file-out from the toolkit with the lock. The patch and its proof: docs/plans/en5/groovebox.patch of the toolkit. First the record again from main, known.json empty (tests/front/README.md). Then item 154, when its waits_for is true.
Notes:
