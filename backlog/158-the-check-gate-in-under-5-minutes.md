---
id: 158-the-check-gate-in-under-5-minutes
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro: May the steps of the check be cut in two, so that it takes about 4 minutes and not 10? The tests stay the same.
place: C-cloud
model: opus
done_when: docs/plans/grv-3/gate-5min.patch is applied after Pedro's yes, a planted fault in each half is found, and three runs on GitHub are green in under 5 minutes
claim:
---

# The check gate in under 5 minutes

The plan, the patch, the seconds and the proof: docs/plans/grv-3/gate-5min.md. It changes .agent/gate.toml, a guarded file.

## For Pedro
Device: phone
App: Claude
Button: Open the chat of the restructure run.
Paste: Notes: yes to the check in under 5 minutes (item 158).
You see: The answer that the settings change goes in as a pull request.
Minutes: 1

The lines of `docs/plans/grv-3/gate-5min.md` are in `.agent/gate.toml` since 25 December 2026, on Pedro's yes, with the files that go with them. Open: a planted fault in each half, three green runs on GitHub, and their measured seconds in `[split.seconds]`.
