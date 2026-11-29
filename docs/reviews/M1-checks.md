# M1 close: paired comparison of the P9 Ring Follow click check (RUN.md 3, 3b)

Check: P9 "ring Follow turned low to high" on layer1 (fx_click_checks, KNOB_TURNS 3, CLICK_FACTOR 2.5 unchanged).
Close full smoke at HEAD failed it twice: 2.8, 0.8, 0.7 and 2.7, 1.0, 0.4.

Run alone: the effects part has no single-check switch, so a driver outside the repo (/tmp/p9drv/ring.py, not
committed) ran run_part's opening, walk_p9's setup and fx_click_checks on Ring only, printing every turn. No source
or test edited.

| Commit | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| HEAD db80a51 (M1) | 1.0, 1.0, 0.6 | 0.7, 0.8, 0.6 | 0.8, 0.8, 0.5 |
| c53235f (before M1) | 0.6, 1.0, 0.7 | 0.7, 0.8, 0.5 | 1.0, 1.0, 0.7 |

All 18 turns under 2.5 at both commits; same range. The two `dist` builds are byte-identical (`diff -rq` empty):
M1's files are not in the bundle and tools/smoke.py is unchanged.

Verdict: noise. The known K2 flake (Later), seen only inside the full part after the other eleven effects, not in the
check alone. Not run: the whole effects part at either commit.
