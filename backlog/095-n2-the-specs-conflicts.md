---
id: 095-n2-the-specs-conflicts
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

# N2. The spec's conflicts

**N2. The spec's conflicts** (30 Nov 2026). Built in one slice (the first builder was stopped by a session interrupt and a fresh one finished it), reviewed (fix: `docs/reviews/N2-review.md`, 1 error, 2 should-fix, 6 minor), applied (S2, the changelog line, is the close's, done). Seven lines of `docs/MELODY-SPEC.md` changed, each with its old text in `docs/reviews/N2.md` and the CHANGELOG: Hook at U = 2 (section 5's `a, a'`), Lo-fi's Shape clause and Contour, Progressive's Contour, Downtempo's B (`answer` or `fragment`), Synthwave's lengths, 7.1's motifShape floor. Tests updated in `m5`, `m6` and `m7Profiles.test.ts` with a shared test-only `profiles4.testkit.ts`; released: Synthwave's lengths at Slide 0. Not done, owned by N3: Lo-fi's Shape field `fall` and Downtempo's `rest` weight (their tests stay `it.fails`). Open and in `docs/reviews/11e-fable-handoff.md` for V1: 4.10 against Progressive's pick (Shape's two ends give the same notes), Lo-fi at Shape `fall` falls back to version 3 on 6 of 64 seeds, Lo-fi and Downtempo have no motifShape floor, the 7.1 rule lives only in the tests. No app code, style file, band or `LEAD_VERSION` changed.

Section: Done
