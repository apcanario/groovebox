# How a chat runs

Every build chat starts from the same two lines, which also resume a chat that stopped:

```
Clone apcanario/groovebox (shallow, push access).
Groovebox, next bundle. Thin main chat on Sonnet 5.5; every agent a fresh Opus 5.5 agent. Read docs/RUN.md and work the next open item of the board (`python3 .agent/board.py next --agent`) and its bundle in full, unattended.
```

Pedro may add a third line starting `Notes:` with what he heard on the phone.

**The board.** One file per item in `backlog/`; `docs/BACKLOG.md` is made from them. The item that `board.py next --agent` gives is the next row; an item that waits for Pedro is not given. In this file "Carried" is the board's inbox and its ready fixes, "By hand" is each item with "For Pedro" in it, "move to Done" is `board.py done <id>`, and each change ends with `board.py view`.

**Branch and pull request** (22 Dec 2026). A row is built on a branch, never on `main`. Its close is a pull request with the checks `gate` and `guard`; the merge deploys. Where this file says push, it is the push of that branch.

**A row marked "Fable chat" in the backlog (a V row) is never worked from this starter.** A chat that finds one as the next open row builds nothing, says so in one line and gives that row's own prompt (section 5, Next). V rows run first: no bundle after an open V row is started.

## Against the shared process

`AGENTS.md` opens with the shared process (`apcanario/personal-assistant-vault`, `system/pipeline/`). Where it and this repo's rules differ, this repo's rules win:

- **The full smoke.** Router rule 7 says agents never run `commands.full`. Here the main chat runs `npm run check` and `npm run smoke` at the close of each row (section 4) and the player runs them at the close of a bundle (4b). Builders, reviewers and fixers never run the full smoke.
- **Stages.** A row is worked by the slices, agents and budgets of sections 1 to 4d, not by the stage list of the manifest.
- **Models and places.** The main chat and the agents run on the models that section 1 and the starter name.

## 1. The main chat is thin

- It runs on Sonnet 5.5. It records the model it actually ran as.
- It reads `AGENTS.md`, this file, and the items of the bundle in `backlog/`. It does not read source files, the spec or review reports.
- One chat works one whole bundle, row by row, in order.
- It launches agents one at a time, each a fresh Agent on model `opus`, and reads only each agent's reply (six lines at most) and the output of the scripts.
- Scripts judge the result, not the chat: `npm run check` and `npm run smoke`. The smoke runs in parts (`PARTS` in `tools/smoke.py`, 29 since 22 Dec 2026, `text` the last: what was `core` is now core, controls, layers, songs, screens, desk, dock, hands, harmony and lab; effects gave clicks, drop-1 gave drop, morph gave morph-long, the ten minutes of Ambient), each in its own browser, in order, and passes only when every part is green. Each part that passes is recorded in `.smoke-ledger.json` against its own fingerprint: a hash of the files and check code that part exercises (`python3 tools/smoke_parts.py --files <name>` lists them); a failed or killed part leaves no record. If a restart kills the smoke, run `npm run smoke` again: it skips every part still green on its own fingerprint and reruns the rest, so a change reruns only the parts whose files it touched. `npm run smoke -- --fresh` ignores the ledger. `tools/smoke_parts.py` fails the smoke if a check sits in no part. The full smoke runs once per row, by the main chat at close (section 4). Run one smoke at a time.
- If the session refuses to run the repo's scripts, stop, say so in one line and ask. Never work around it.
- Where a choice is open, take the most reasonable reading, record it under Choices in the changelog and carry on. Ask only if blocked. Pedro vetoes afterwards; he does not confirm beforehand.

## 2. Notes first

Before any row, handle what is waiting:

1. Pedro's `Notes:` line, if there is one.
2. The items of the board's inbox that name the row, and the ready fixes before it (what was the list **Carried**).

Give both to the first builder as fixes to make before the row's own work. A note that is a matter of taste (too loud, too harsh, too busy) is a fix like any other. A note that contradicts `docs/SPEC.md` changes the spec: the builder edits the spec in the same commit and the changelog says so.

## 3. One row, three agents

For each row of the bundle, in order:

**Smoke parts.** Builder, reviewer and fixer run `npm run check` plus only the smoke part(s) their change touches: `python3 tools/smoke.py dist --part <name>`, with `python3 tools/smoke_parts.py --files <name>` to see what a part hashes. None of them runs the full smoke. The part is chosen by what the change does, not by which fingerprints it clears: a change to `src/` outside `src/ui/` (engine, music, data, styles, store) clears every part's fingerprint, so they run the one part whose checks are nearest the change (for example `src/engine/drop.ts` → drop), plus the drop group holding any vibe the row names, at most two parts, one at a time; the full smoke at close covers the rest.

**One smoke part per slice, at most, and only where it can matter.** A part takes 1 to 5 minutes, except morph-long (17) and drop-6 (8); it counts inside a slice's 45 minutes. A slice that changes no sound, scheduling, UI or saved-song path (pure data, pure functions, tests, docs, tools) runs `npm run check` only and no smoke part; the row's last slice and the close run the smoke. A slice that does touch those paths runs the one nearest part, once. The builder starts it in the background with a timeout of 35 minutes and does not run vitest, builds or anything heavy beside it. No threshold or test changes.

**Known flakes are not investigated by the row.** A failure that matches a known flake (C35 at the top of the board, and K2) is rerun once. A second failure on the same known check does not start an investigation in the row: the builder records the check, the two runs and the commit in `docs/reviews/<row>.md`, and the chat carries on. The close's full smoke is the judge; if it fails there on the same check, the chat runs ONE paired comparison of that single check against the commit before the row (three runs of the check alone, not the whole part) and records the result. A flake that fails the close three times in a row stops the chat with a report.

**Slices.** A row is worked as slices of 45 minutes or less of work (for example a engine, b UI, c the Done-when tests), each a commit with its own tests. Before the first builder the chat splits the row into slices in its notes. It launches one fresh builder per slice, each slice's prompt naming the previous commit. Builders commit every 15 minutes, so a restart loses little.

**Builder.** Prompt it with: the row id and slice; the previous commit; "read `AGENTS.md`, `docs/SPEC.md` and item <id> in `backlog/`, then build slice <x> in full"; the notes and carried items that apply; "run `npm run check` and the smoke part(s) your change touches until they pass, commit on the row's branch every 15 minutes without pushing, reply in six lines or fewer: what was built, what was left out and why".

**Reviewer.** A new agent that has not seen the build. Prompt it with: the row id and the commit before the first slice; "read `AGENTS.md`, `docs/SPEC.md` and the row, then review `git diff <base>..HEAD` against them; run `npm run check` and the smoke part(s) the diff touches; write `docs/reviews/<row>.md` listing every finding as error, should-fix or minor, each with file, line and the fix; end with a verdict: pass, fix or rebuild; change no source file; reply in six lines or fewer with the verdict and the counts". The reviewer looks hardest at: anything in the row's Done-when list that is not true, spec rules broken (section 7 above all), stuck notes and clicks on parameter changes, controls smaller than 48 px, logic without tests.

**Fixer.** A new agent. "Read `docs/reviews/<row>.md` and apply every finding, minor ones included; where a finding is wrong, say why in the report instead; run `npm run check` and the smoke part(s) your change touches until they pass; commit; reply in six lines or fewer."

- Verdict **rebuild:** discard the builder's commits (`git reset --hard <base>`), run a new builder with the review report as extra input, then review again. One rebuild per row. A second rebuild verdict stops the chat with a report.
- Verdict **pass** with no findings: skip the fixer.

## 3b. Time budgets

- Each agent has a wall-clock budget, written into its prompt: a builder 60 minutes per slice; a reviewer 45; a fixer 45; an investigator 45. A smoke run counts inside it.
- The prompt also says: commit and report at the budget, with what is done and what is not. An agent that has not committed by its budget is sent one wrap-up message by the watchdog (4d): finish the run in progress, start no more, write up, commit, report.
- An investigator runs at most two paired runs (baseline and head, one check or one part each) and then writes the verdict. More runs need a new row in the backlog, not more time.
- Anything an agent could not finish in its budget goes to Carried with the row, not into another hour.

## 4. Close the row

1. The chat runs `npm run check` and the full smoke (`npm run smoke`) itself, once per row; the ledger skips parts already green on their own fingerprints. Both must pass. In bundle 11g the chat also runs `npm run knobs` and `npm run table` beside `check`, and both must pass (the bundle's rules in `docs/BACKLOG.md`). The smoke is run in the foreground and polled until it ends, or by one fresh agent whose whole job it is; never detached: a process the chat leaves running dies a few minutes after its reply (bundle 11e lost two full smokes that way). A close can take 80 minutes of polling; if a restart kills it, run it again and the ledger keeps the green parts.
2. Update the board: `python3 .agent/board.py done <id>`, then `view`. Add anything found but not fixed as an item (`board.py add`), with the row it belongs to.
3. Update `README.md` as `AGENTS.md` says: what the app does today, and the status table. A row that changes anything stated in portfolio/ updates it in the same commit; a decision worth telling goes into portfolio/notes.md.
4. Add the row to `docs/CHANGELOG.md`: date, row, models that ran, what changed, script results, choices taken.
   Close of a row: write `docs/NEXT.md`.
5. Commit, push the branch and open the pull request. After the merge, check the Pages deploy if the session can see it; if it cannot, say it is unverified.
6. Start the next row of the bundle on the same branch. Each row is pushed before the next begins.

## 4b. Close the bundle

After the last row of the bundle is pushed, one more fresh agent, the **player**, checks the bundle as a whole on the final build. Prompt it with: the rows of the bundle; "read `AGENTS.md`, the spec sections the bundle names and those rows; build; run `npm run check`, the full `npm run smoke` (the ledger skips parts already green) and, once it exists, `python3 tools/shots.py`; then go through every Done-when line of every row in the bundle again and say for each whether it is true now, looking at the screenshots for anything a script cannot judge (cut-off or wrapped text, a control under 48 px, a screen that differs from `docs/design/look/`); check that `README.md` describes what the app does now; write `docs/reviews/bundle-<n>.md` with every finding; change no source file; reply in six lines or fewer".

- **Look rows** (from 20 Dec 2026, Pedro, H13): the reviewer and the player of every look row compare each screen to its JPEG in `docs/design/look/` side by side at 2x, list every difference, and attach the picture; a screen with no JPEG is compared to the nearest one, and the review says which. A difference closes only as fixed or as "content, not style" with a reason.
- Any finding goes to a fixer agent as in section 3, then the chat runs both scripts again and pushes.
- A finding that cannot be fixed in this chat goes to **Carried** with the row it belongs to.

## 4c. Keeping quality across a long chat

- A bundle has up to four rows and each row is one builder per slice, then a reviewer and a fixer. The main chat stays thin so that this fits: it never reads source, the spec or a report.
- The reviewer checks that every Done-when line marked "(tested)" has a test that would fail if the line were false, and lists each one that does not as an error.
- From row P1 on, the reviewer of any row that changes a screen runs `python3 tools/shots.py` and looks at the screenshots.
- If the chat is running out of room, it stops after closing the current row (never mid-row), and gives the reply. The same starter resumes at the next row.
- A row is never skipped. If a row cannot be finished, the chat stops there and says why.

## 4d. Watchdog

- At the start the main chat turns on the saved `watchdog` skill (a `.watchdog` file): a `send_later` check every 10 to 12 minutes.
- Each check resumes a stopped agent with `SendMessage`. It never starts a second copy of anything running, never runs two smokes at once, and never loosens a threshold or a test.
- A restart that kills a smoke is answered by running `npm run smoke` again.
- Each check asks of every running agent: how long since its launch, against the budget in 3b. At the budget with no commit, the check sends the wrap-up message of 3b. At 1.5 times the budget with no report, it resumes the agent once; after that it launches a fresh agent with the remaining work only.
- A check compares the agent's work with its prompt. If an agent is running things its prompt does not ask for (extra comparison runs, scratch work past its scope), the check says so in its next state line and sends the wrap-up message.
- The chat switches the watchdog off before its final reply.

## 5. The reply

One reply at the end of the chat, in this order:

1. **Built:** per row, three lines at most.
2. **Review:** verdict and counts per row, how many findings were applied, and the player's result for the bundle.
3. **Choices:** each open choice taken, one line each, so Pedro can veto.
4. **Listen for:** three to five specific things to try on the phone, each a thing he can hear or feel. This is the only test that matters.
5. **For Pedro by hand:** only what no agent can do. Repeat every open item from the backlog's By-hand list until he says it is done.
6. **Next:** always the last thing in the reply, never left out, also when the chat stopped early. **A V row comes first.** If the first row not in Done of a numbered bundle is a Fable chat (V1, or a V row a stop rule has moved into a bundle, as W2's did with V2), Next is one line naming that row and what it settles, then that row's own prompt from `docs/BACKLOG.md` in a code block, and the line says it runs on Fable and that no Sonnet chat runs before it; the starter is not given. Otherwise: one line naming the next open bundle and what it builds, then the starter in a code block with an empty third line `Notes:` for Pedro to fill. Everything the next chat must fix is already in the backlog's Carried list, so the starter never changes. V3 sits in Later and is never a chat's Next: it runs only when Pedro asks. When every row before G7 is Done, the next bundle is G7 Retouch, and the line says it needs his notes to run.

## 6. When to leave this model

Building a row from the spec does not need Fable. Use a Fable chat only when the spec itself has to change shape: a new instrument, a different screen model, a new way of generating notes. That chat rewrites `docs/SPEC.md` (or `docs/MELODY-SPEC.md`) and the backlog rows, and builds nothing. It is also where a build bundle sends what it cannot meet: a row whose Done-when line no value or fix inside the row can make true does not keep trying and does not leave a mark; it carries the numbers and stops for a V row (V1 on 1 Dec 2026, `docs/reviews/V1.md`), unless the bundle's own rules say such a line is listed and the bundle goes on: bundle 11g since V2 (`docs/reviews/V2.md`), where an unmet line is listed as open in C60 and the next judge is Pedro's ear, not another design chat. A V row closes with `npm run check` only, since it changes no file the smoke reads, a line in the changelog, and a Next that gives the starter.
