---
id: 150-the-front-proof-as-a-part-of-its-own-in-the-gate
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro: 
place:
model:
done_when: the gate runs npm run front on a machine of its own, and npm run check does not
claim:
closed: 2026-12-24
---

# The front proof as a part of its own in the gate

GRV-1 put the proof at the end of npm run check: about 70 s on 4 cores, more when GitHub's Chromium is another version than the record's (then the app of the record's commit is built and looked at too). tests/** is in no list of gate.toml, so a change there runs check and the smoke step play.

For Pedro: yes or no to the diff of `.agent/gate.toml` in the report of GRV-1 (a worker may not change that file).
