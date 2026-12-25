# The check `gate` in under 5 minutes, with the same tests

A plan, not applied (25 Dec 2026). `gate-5min.patch`, beside this file, is all of it: `git apply docs/plans/grv-3/gate-5min.patch`. It changes `.agent/gate.toml`, a guarded file, so it waits for Pedro's yes (item 158).

**The result, a forecast:** about 4:10, not 9:43. No run on GitHub has shown it yet.

## Where the time goes
On pull request 28 the longest machine ran `unit` and `front`: 558 s with its set-up. `pages` took 345 s and `play` 295 s. So a cut of `pages` and `play` alone leaves the check over 9 minutes.

## The lines of `.agent/gate.toml`
1. The first line of `parts`: `parts = ["pages-1", "pages-2", "play-1", "play-2", "sound", "low", "levels", "lab", "front-looks", "front-hands",`. The second line stays.
2. `default = ["play-1", "play-2"]`
3. In each line of `[smoke.map]`: `"pages"` becomes `"pages-1", "pages-2"`; `"play"` becomes `"play-1", "play-2"`; `"front"` becomes `"front-looks", "front-hands"`. Nothing else.
4. `[split.seconds]`: `unit = 165`, `pages-1 = 178`, `pages-2 = 179`, `play-1 = 136`, `play-2 = 178`, `sound = 164`, `low = 80`, `lab = 57`, `front-looks = 109`, `front-hands = 173`, one on each line.
5. The comment over `parts`: "a step of its own beside them" becomes "two steps of their own beside them".

## The files that are not guarded
- `tools/smoke.py`, `tools/shots.py`: `desk`, `dock` and `vibes` are cut in two. The first half of `desk` and of `dock` has the first tablet size, the second half the other two; `vibes` has 13 vibes, `vibes-2` the other 12 and all that comes after them. Each tablet half walks the phone's screens first, because it compares with them.
- `tools/smoke_group.py`: the lanes of the four new steps, and the two halves of `front`.
- `tests/front/front.mjs`: `--half looks` compares the screens, `--half hands` the cases.
- `src/ui/lookStates.test.ts`: the longest test of `lookStyle.test.ts` in a file of its own, unchanged, so that both run at the same time.
- `vite.config.ts`: the three longest test files start first. A fresh machine does not know their times; without this the longest one starts last and the gain is gone (196 s and not 115).
- `tools/test_smoke_parts.py`: the new names, and that a file starts one step or its two halves.

## The seconds
On one machine of four cores, one step at a time:

| Step | Whole | Halves |
|---|---|---|
| `pages` | 361 | 209 and 211 |
| `play` | 256 | 134 and 175 |
| `front` | 188 | 62 and 122 |
| `npm run check` | 209 | about 153 |

`npm run check` was measured in two pieces: 149 s to a test that had an old name in it, then the few seconds after it. The numbers of `[split.seconds]` are GitHub's own (`sound`, `low`, `lab`; the two halves of `front` from the log of pull request 28), or those of the table times the ratio of GitHub to this machine for the same step (`pages` 0.85, `play` 1.0, `unit` 1.1).

The check is the plan, the longest machine with its set-up, and the verdict. Before: 7 + 558 + 18 = 583 s. After: 7 + 44 + 179 + 18 = 248 s. `pages` differed by about 8 % between runs on GitHub, so up to about 265 s. A change like pull request 28 takes 7 machines (3 today), a change of `package.json` 9.

## The proof that no test is lost
- `gate.py` was asked for the plan of each of the 1435 files of the repo, with the old settings and with the new: the same steps, only halved. Each step stands in exactly one machine.
- All 32 parts of the smoke stand in exactly one step (`tools/test_smoke_parts.py`, green).
- The 25 vibes have the same names. Tablet screens: 248 = 52 + 196 and 307 = 93 + 214. Front: 100 states and 107 cases, as before. Unit tests: 2223, as before.
- The halves were green, but for one run of `text` (item 159).

## Still to do, in the pull request that applies it
- One planted fault in each half, in the app: the check is red and names the right half.
- Three green runs on GitHub, and their `measured, for [split.seconds]` in the place of the forecast.
