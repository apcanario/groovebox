# L1b: C4 paired comparison (investigator, 21 Dec 2026)

Why: smoke part `core` failed twice at HEAD 2968884 (look 3) on one line only, C4: layer2 generative +6.8 dB, then +6.9 dB from the median of the layer modes (line 6 dB). RUN.md §3: one paired comparison of the check alone.

How: C4 alone, not the whole part. A driver outside the repo (`/tmp/c4drv.py`, not committed) imports `tools/smoke.py` of each tree and runs `run_part` with one part that calls only `walk_c4` after `open_app` (the same page state as in `core`: the walks before it use their own browser contexts); `check_osc_patch` skipped. Baseline d86d21c in a worktree at `/tmp/base-d86d21c` (node_modules symlinked, `package.json`, lockfile and `tools/smoke.py` identical to HEAD), `npm run build` in each tree. Three runs per tree, one at a time, nothing beside them. No threshold, test or source file changed.

| Run | d86d21c (base) | 2968884 (HEAD) |
|---|---|---|
| 1 | -31.3 dB, +1.7 | -28.0 dB, +4.1 |
| 2 | -30.7 dB, +3.0 | -28.7 dB, +5.1 |
| 3 | -28.3 dB, +5.2 | -31.1 dB, +2.7 |

(layer2 generative level, then its offset from the median of the six layer modes.) All six runs passed.

Verdict: the known spread (C65 g, K2), not a change made by L1b. Base reads +1.7 to +5.2 dB, HEAD +2.7 to +5.1 dB: the ranges overlap, and base run 3 reached the same -28.3 dB as HEAD's first `core` failure. L1b changed no engine or audio file (only `src/look6.css` and `src/ui/`). Alone, C4 reads about 1.5 to 2 dB lower than inside `core` (+6.8, +6.9 there; S2 +7.5, U2 +7.8), so the load of the walks before it in `core` likely adds to the spread; not measured here. No threshold moved.
