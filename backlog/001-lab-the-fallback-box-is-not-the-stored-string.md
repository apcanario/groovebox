---
id: 001-lab-the-fallback-box-is-not-the-stored-string
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: the cause is named in docs/reviews/, and smoke part `lab` passes three times in a row on GitHub with the check unchanged
claim:
---

# Lab: the fallback box is not the stored string

Found by the first nightly run, 22 Dec 2026 (run 51036530547, commit f605349). From its log:

```
- lab: the fallback box is not the stored string, read-only and selected: {'v': '{"deepTechno:0:r3": ... }', 'ro': True, 'sel': 0, 'hand': True}
```

`sel` is 0: the text is there and read-only, but it is not selected. K2 holds the older failures and a cause to try: the selection is made in a `useEffect` (`src/lab/LabPage.tsx`), after paint. Smoke part `lab`.
