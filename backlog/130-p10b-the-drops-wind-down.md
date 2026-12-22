---
id: 130-p10b-the-drops-wind-down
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

# P10b. The Drop's wind-down

**P10b. The Drop's wind-down** (26 Nov 2026). Built in two slices, reviewed (fix: 3 errors, 5 should-fix, 5 minor), then fixed four times. The second press now eases the extra layers, level, width and overlay voices down bar by bar over the 2 or 4 wind-down bars (`windSteps` in `src/music/drop.ts`, `DropOverlay.wind` in `src/engine/drop.ts`); the Filter value kept during the drop is applied at the end; a press during the wind-down does nothing; the song is unchanged. The smoke's drop parts judge the descent bar by bar. Pushed with drop-5 and drop-6 red on a known defect, C24 (Pedro's decision, 26 Nov). Report in `docs/reviews/P10b.md`.

Section: Done
