---
id: 049-bundle-20-player-pass
type: code
size:
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
---

# Bundle 20 player pass

**Bundle 20 player pass** (8 Dec 2026, `docs/reviews/bundle-20.md`). S2 rechecked on the final build: every tested Done-when line held; a one-off check gave a take different from the fixed song on 20 of 20 draws for all 25 vibes through the launch, dice, "Surprise me", a tile and the arrows. Verdict pass: 0 errors, 0 should-fix, 2 minor (README and spec wording of the switch and the draw seed), both applied. `check` and `tools/shots.py` passed. The player's own `core` run failed once on a load-sensitive timing check (layer2 pad filter's move placed -70 ms before its step; the player's vitest runs overlapped it, C35 / K2); `core` run alone passed twice at close, so no threshold moved.

Section: Done

Built as the pick says. No answer is needed: Pedro can veto it in a `Notes:` line, and G7 works that.
