---
id: 184-six-effects-still-build-nodes-in-the-new-audio-c
type: code
size: S
state: done
blocked_by: []
touches: src/engine/fx.ts, src/engine/mods.ts
needs_pedro:
place: X-cloud
model:
done_when: each of the 12 effects fades out while the page changes its audio context: no page error and no node made in the new context; red before, green after
claim:
closed: 2027-01-02
---

# Six effects still build nodes in the new audio context after a fade

The repair of item 170 held for Echo and five others. Chorus, Phaser, Flanger, Tremolo and Pan still threw InvalidAccessError, and Vowel made nodes in the new context without an error: their Lfo is in src/engine/mods.ts, which still read the page's current context. Item 170 and its tests named only Echo. The repair here: one raw() and one hold() in mods.ts for both files.
