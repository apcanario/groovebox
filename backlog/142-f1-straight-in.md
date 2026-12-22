---
id: 142-f1-straight-in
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

# F1. Straight in

**F1. Straight in** (28 Nov 2026). Built in three slices (a top flags, the bag and the launch jam; b the cold start, dice and picker sheet; c the smoke's cold-start check, the picker walk at four sizes, the fingerprint report), reviewed (fix: 1 error, 6 should-fix, 4 minor, all applied except S5, S6 and M3, which were the close's; the error was `tools/shots.py` drawing a clock-dependent opening vibe). Report in `docs/reviews/F1.md`. The app opens on the Play tab with a top vibe from a seeded shuffle bag (`src/store/vibeBag.ts`), key and bpm rolled in range, nothing sounding until Play; dice and "Surprise me" land on the bar line; the picker is a sheet with the fourteen top vibes first, a line, the other ten, and a More switch where both do not fit at 48 px (`src/ui/picker.ts`); an untouched launch jam adds nothing to Songs. `walk_cold_start`, `walk_launch_draws` and `walk_picker` in core. Full smoke 12 of 12 after one drop-4 rerun. Carried and choices in C37.

Section: Done
