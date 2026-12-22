---
id: 104-m2-the-motif-and-its-realisation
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

# M2. The motif and its realisation

**M2. The motif and its realisation** (29 Nov 2026). Built in one slice, reviewed (fix: `docs/reviews/M2.md`: 3 errors, 4 should-fix, 6 minor), all applied; one Done-when line is unmet and carried: 16 different motifs over 16 seeds holds for Hook, Phrase and Roll, not Drift (C48a). `src/music/leadMotif.ts` has `drawMotif`, `realizeUnit`, `ladder`, `stair` and `GENERIC_MELODY` for the four planned styles on seed streams 41 to 49; `data.ts` gains the `MelodyDef` type only. Nothing calls it; nothing the app plays changed.

Section: Done
