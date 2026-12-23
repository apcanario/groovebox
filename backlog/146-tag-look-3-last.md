---
id: 146-tag-look-3-last
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro: Put the tag look-3-last on the last commit with the old look.
place: laptop
model:
done_when: git ls-remote --tags origin look-3-last gives the commit
claim:
---

# Tag look-3-last

L4. A tag push from the cloud is refused.

## For Pedro
Device: laptop
App: terminal
Button: open a clone of apcanario/groovebox
Paste: git fetch origin && git tag look-3-last 80807c3f89650d4af740321732172bba3992b442 && git push origin look-3-last
You see: [new tag] look-3-last
Minutes: 2
