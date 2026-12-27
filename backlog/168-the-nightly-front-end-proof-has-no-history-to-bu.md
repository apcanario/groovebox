---
id: 168-the-nightly-front-end-proof-has-no-history-to-bu
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: the nightly run plays front-looks and front-hands to their end
claim:
closed: 2026-12-27
---

# The nightly front end proof has no history to build the old app from

Red on 25 and 26 December 2026 (run 51934957716). `full-nightly.yml` makes a shallow checkout. On GitHub the Chromium is not that of the record, so the proof builds the app of the record's commit, f197846, with `git archive`, and that commit is not there: `fatal: not a tree object`. `gate.yml` has `fetch-depth: 0` and passes. The repair is that line in the checkout of the nightly run, whose source is the toolkit.

**27 Dec 2026 (GR-17):** the line is in: `fetch-depth: 0` in the first checkout of the job `parts` of `full-nightly.yml` (Pedro's yes, 27 December). The cause is proved: in a fresh clone of depth 1 the `git archive` of the record's commit stops with `not a tree object`, and in a clone with the whole history it works. The same line in the toolkit's copy is the work of another session. Until the toolkit has it, a new copy of the file must keep the line: the head comment of the file and `[on_purpose]` in `.agent/profile.toml` do not name it. **What is left:** the first nightly run after the merge plays `front-looks` and `front-hands` to their end. Green in both closes this item. If one is red, read its log first: another cause than this one is a new item.

**Closed by GR-21, 27 Dec 2026.** Run 52088097972 (started by hand, on 59da993, 09:27 to 09:39 UTC) is green in every job. The logs: `front-looks` EQUAL, 100 states and 100 pictures, 12 of them drawn again from f197846; `front-hands` EQUAL, 113 cases of behaviour. So the old app was built from the history. What GR-17 says of the toolkit's copy stays true: a new copy of the file must keep the line.
