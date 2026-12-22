---
id: 056-m7-version-4-profiles-dub-techno-ambient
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

# M7. Version 4 profiles: Dub techno, Ambient, Downtempo

**M7. Version 4 profiles: Dub techno, Ambient, Downtempo; Drone on version 3** (30 Nov 2026). Built in one slice, reviewed (fix: `docs/reviews/M7.md`, 0 errors, 4 should-fix, 5 minor), all applied. A `melody` block in Dub techno, Ambient and Downtempo; `melody: "v3"` on Drone (no `bands4`; notes identical to version 3, tested); `checkMelodyBlock` in `src/music/leadPlanned.ts` (one field at a time, unknown keys, a `melody` with no `lead`); `melodyAudit4Table` and `docs/reviews/M7-after.md` with the table of all fourteen, kept true by a test; `src/music/m7Profiles.test.ts`. No band moved, no planner change, the ten other style files unchanged. Held: version 3 falls outside a band on all three, both floors, 0 of 64 fallbacks, Downtempo's Lock never changes an onset, every knob but Tension differs on Dub techno and Downtempo. The rest is unmet and carried as C54 (bands, Tension, Ambient's chain). Bundle 11d goes on with M8.

Section: Done
