---
id: 100-m5-version-4-profiles-deep-techno-melodic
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

# M5. Version 4 profiles: Deep techno, Melodic techno, Minimal

**M5. Version 4 profiles: Deep techno, Melodic techno, Minimal techno, Deep house, 2-step** (30 Nov 2026). Built in one slice, reviewed (fix: `docs/reviews/M5.md`, 2 errors, 5 should-fix, 1 minor), all applied. A `melody` block in each of the five style files (section 5's values, section 7's starting bands, plus `nctStrong` and `endLong`); `melodyAudit4` in `src/music/melodyAudit.ts`; `src/music/m5Profiles.test.ts`; `docs/reviews/M5-after.md`. No band moved, no other style field changed, versions 1 to 3 and the M4 fixtures replay; nothing the app plays changed. Most Done-when lines are unmet and carried as C52 with their numbers (each an `it.fails`; every `UNMET` line fails when its mark is lifted): all five miss `bands4`, Minimal techno always falls back to version 3, seven knob cases give the same notes. Held and tested: version 3 falls outside a band on all five, both floors, 2-step's Range 0.05 and Note length 0.65, Deep techno's Lock changes notes only.

Section: Done
