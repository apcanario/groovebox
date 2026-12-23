---
id: 004-c72-bundle-23-player-pass-held-off-main
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: the changes of branch bundle-23-player are on main by a merged pull request with `gate` green, and smoke part `core` passed on it
claim:
closed: 2026-12-22
---

# C72. Bundle 23 player pass, held off main

**C72. Bundle 23 player pass, held off `main`** (21 Dec 2026). The player's fixes (dial cap 42.8 px, meter peak, beat lights, readouts, stopped grid, effect LEDs, the tablet bar readout) are on branch `bundle-23-player`, not on `main`: the close's smoke part `core` failed three runs in a row, every time on known flakes only (C4 at the edge of its 6 dB line: +6.0, +6.6 dB and -7.5/-6.2 dB; harmony fingers C63 e), and RUN §3 stops the chat on that. `check`, `look6use.py --tablet` and `shots.py --look 6` (no failure on a target) passed on it. Next chat: rerun `python3 tools/smoke.py dist --part core` on the branch; if green, fast-forward `main` to it and push. C4's spread at the edge of its line is K2's, for Pedro (C65 f, g).

Section: Carried

Since 22 Dec 2026 `main` takes a pull request, not a push: merge `main` into the branch, open one. Part `core` was cut into smaller parts the same day; the flaky check C4 is still in `core`, now under 3 minutes.
