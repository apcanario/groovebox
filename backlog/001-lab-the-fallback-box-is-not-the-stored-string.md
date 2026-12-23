---
id: 001-lab-the-fallback-box-is-not-the-stored-string
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: the cause is named in docs/reviews/, and smoke part `lab` passes three times in a row on GitHub with the check unchanged
claim:
closed: 2026-12-23
---

# Lab: the fallback box is not the stored string

Found by the first nightly run, 22 Dec 2026 (run 51036530547, commit f605349). From its log:

```
- lab: the fallback box is not the stored string, read-only and selected: {'v': '{"deepTechno:0:r3":{"order":[3,4],"pick":"same"},"deepTechno:1:r3":{"order":[3,4],"pick":"same"},"melodicTechno:0:r3":{"order":[3,4],"pick":"same"},"melodicTechno:1:r3":{"order":[4,3],"pick":"neither"},"deepTechno:0:r2":{"order":[3,4,1],"best":"B","A":"kill"},"deepTechno:1:r2":{"order":[4,1,3],"same":true},"deepTechno:0":{"newSide":"B","A":"keep"}}', 'ro': True, 'sel': 0, 'hand': True}
```

`sel` is 0: the text is there and read-only, but it is not selected. K2 holds the older failures and a cause to try: the selection is made in a `useEffect` (`src/lab/LabPage.tsx`), after paint. Smoke part `lab`.

**Done, 23 Dec 2026.** Cause: the box came into the page with one step and was selected in the next, after the paint (`useEffect`). Now both happen in one step (`useLayoutEffect`, `src/lab/LabPage.tsx`). Smoke part `lab` passed three times in a row on GitHub with the check unchanged: runs 51333949175, 51334337695 and 51335013649. The part is out of `[quarantine]`.
