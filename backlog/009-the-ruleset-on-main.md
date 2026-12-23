---
id: 009-the-ruleset-on-main
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro: Run one script on the laptop, so that a red pull request cannot be merged.
place: laptop
model:
done_when: gh api repos/apcanario/groovebox/rulesets lists a ruleset with gate and guard
claim:
closed: 2026-12-23
---

# The ruleset on main

The checks `gate` and `guard` are required on `main` only after this script (toolkit `guard/README.md`, step 6). Until then a red pull request can be merged.

**Done, 23 Dec 2026.** The ruleset `guard-main` is active and requires `gate` and `guard` (`gh api repos/apcanario/groovebox/rulesets/30318949`, created 12:09 UTC).

## For Pedro
Device: laptop
App: Terminal, in a clone of apcanario/toolkit
Button: Run the command, after the P12 pull request is merged.
Paste: sh guard/ruleset.sh --apply groovebox
You see: The script says that the ruleset is set.
Minutes: 5
