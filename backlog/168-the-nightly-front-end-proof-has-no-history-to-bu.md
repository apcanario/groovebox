---
id: 168-the-nightly-front-end-proof-has-no-history-to-bu
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: the nightly run plays front-looks and front-hands to their end
claim:
---

# The nightly front end proof has no history to build the old app from

Red on 25 and 26 December 2026 (run 51934957716). `full-nightly.yml` makes a shallow checkout. On GitHub the Chromium is not that of the record, so the proof builds the app of the record's commit, f197846, with `git archive`, and that commit is not there: `fatal: not a tree object`. `gate.yml` has `fetch-depth: 0` and passes. The repair is that line in the checkout of the nightly run, whose source is the toolkit.
