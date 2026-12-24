GRV-3 (a quick stroke or a swipe takes no tap away; the width check of drop-4; the record again): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh agent played with 1, 2 and 5 fingers
Did: the record part of item 154, item 155 (pull request 23, merged), then item 157: `noThrows` (`src/ui/tap.ts`) stops the throw for the whole shell. Item 156 is closed with it. Item 149 is a patch.
Evidence: docs/CHANGELOG.md, 24 Dec 2026; `npm run front`; `npm run front -- plant`; the table in item 155.
Not verified: a real finger on a phone; the APK; WebKit; the full smoke.
Concerns: (1) A red `drop-4` by chance is rarer now and not gone. (2) Item 149 waits for a yes to one line of `.agent/gate.toml`: the item names it. (3) After the merge of item 157 the record comes again from main and `tests/front/known.json` is emptied.
Rulings: in the changelog entry.
For Pedro: `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox, item 149 (backlog/149): the line of .agent/gate.toml when it is allowed, then docs/plans/grv-3/file-out.patch and npm run check. Then item 154, when its waits_for is true.
Notes:
