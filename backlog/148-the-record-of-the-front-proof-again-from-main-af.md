---
id: 148-the-record-of-the-front-proof-again-from-main-af
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: tests/front/record/ is written from the new main (npm run front -- write, and FRONT_RUN=write for the runs), known.json has no rule and no case, and npm run front is green
claim:
closed: 2026-12-24
---

# The record of the front proof again from main, after GRV-1 is merged

GRV-1 left the record of main 762b969 and named each meant difference in tests/front/known.json (five rules of looks, one of cases). One of them is wide: the tree of names in each state with a sheet. With a new record none is needed.
