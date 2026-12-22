## How work runs here (router, from apcanario/personal-assistant-vault system/pipeline/router.md)
1. Read `.agent/profile.toml`, then `docs/NEXT.md`. Pedro's `Notes:` line and carried items come first.
2. Before you start, say in one line where the task should run (`system/pipeline/places.md` in the vault). If it can run cheaper with the same quality, say so and give the line to paste there.
3. Class the request: type `code`, `text` or `data` (default: the profile's `type`); size `trivial`, `row`, `bundle` or `product`.
4. Say in one line which stages will run. The list is in the vault's `system/pipeline/manifest.toml`: the type's stages, less the ones its size drops.
5. Open a stage file (`system/pipeline/stages/<stage>.md` in the vault) only when that stage starts. Do not read them all.
6. Ask one question only when the type is unclear. Otherwise decide and write one `Ruling:` line.
7. No "done" without fresh output of the profile's commands. Agents never run `commands.full`.
8. End each session: write `docs/NEXT.md` in the hand-off shape of `stages/record.md`. Every hand-off names the next step, its place and its model.

The process is defined in `apcanario/personal-assistant-vault`, `system/pipeline/`. This repo holds only what is special to it.

# Groovebox

A phone groovebox: a web app (later wrapped in an APK) for jamming deep house, chill techno and simple drum and bass. Made by one user, for everybody to use, and released free (Pedro's rule for every app of his, 20 Dec 2026). Best on headphones.

## Read first
- `docs/SPEC.md` is what the app is. Decisions there are settled; do not reopen them.
- `docs/RUN.md` is how a chat works a row. Follow it.
- `docs/BACKLOG.md` is the queue. `docs/CHANGELOG.md` is the record.

## Stack
TypeScript, Vite, Tone.js. Preact from row G2. No other runtime dependency without a line in the changelog saying why.

## Commands
- `npm ci` installs.
- `npm run check` type-checks and builds (from G1 it also runs the unit tests). It must pass before any commit.
- `npm run smoke` is the full smoke: it builds, then plays the app in headless Chrome and checks that every layer makes sound. The main chat runs it once per row, at close; it must pass before any push.
- `python3 tools/smoke.py dist --part <name>` runs one smoke part. Builders, reviewers and fixers run only the part(s) their change touches (`python3 tools/smoke_parts.py --files <name>` lists what a part hashes), never the full smoke. An engine change (`src/` outside `src/ui/`) touches every part's fingerprint, so they run the one part nearest the change (for example `src/engine/drop.ts` → drop-1), at most two; the full smoke at close covers the rest.
- `npm run knobs` runs every version 4 knob line through the harness at 64 seeds (about 80 s); `npm run table` checks the whole of `docs/reviews/melody-table.md`, knob column included, against the code (about 65 s; `MELODY_TABLE=write npm run table` regenerates it). Neither is in `check`; bundle 11g runs both beside it.
- `npm run dev` serves locally.

## Rules
- Work on `main`. A push to `main` deploys to GitHub Pages.
- Never push with `check` or `smoke` failing.
- `.watchdog` is never committed.
- Every push that changes the app also updates `docs/BACKLOG.md` and `docs/CHANGELOG.md` in the same commit. Backlog: done rows leave the queue, nothing is worked that is not a row, Carried holds every known fix. Changelog: one line per row, newest first, no essays.
- `README.md` says what the app is and does. A row that changes what the app does updates the README's "What it does today" and "Status" in the same commit, and moves anything it built out of "Where it is going".
- The smoke test proves sound comes out. It cannot judge how it sounds. Only Pedro's ears do that, so never claim a sound is good.
- All audio code sits behind the engine layer in `src/engine/`. UI code never imports Tone.js.
- Every random choice comes from the seeded generator, never `Math.random()`.
- Phone first: portrait, one thumb, controls at least 48 px, no hover states.
- Tone: direct. No flattery, no filler.
