---
id: 015-h5-reach-test-on-the-y700
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro: Do the reach test on the tablet. Which four numbers does it show?
place: tablet
model:
done_when: the four numbers are in tools/ and docs/SPEC.md in place of the assumed 1280 x 800 and 65 mm
claim:
---

# H5. Reach test on the Y700

**H5. Reach test on the Y700** (27 Nov 2026). After bundle 11 lands, open `https://apcanario.github.io/groovebox/#lab` on the tablet in landscape, run the reach test and put the four numbers it shows (viewport width and height, left reach, right reach) in the `Notes:` line of bundle 12. Without them F6 assumes 1280 x 800 and 65 mm.

Section: By hand (Pedro)

## For Pedro
Device: tablet (Y700), held sideways
App: Chrome
Button: Open https://apcanario.github.io/groovebox/#lab and run the reach test.
Paste: Notes: Y700 width <number>, height <number>, left reach <number>, right reach <number> (send it in a chat on apcanario/groovebox)
You see: Four numbers at the end of the test.
Minutes: 5
