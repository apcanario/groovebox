---
id: 181-record-right-after-play-waits
type: code
size: S
state: inbox
blocked_by: []
touches: src/engine/index.ts, src/engine/record.test.ts
needs_pedro:
place: C-cloud
model:
done_when: a press on Record at any time after Play records the jam that plays, with a test that was red before
claim:
---

# Record in the first moment after Play waits for the next Play

Found by HK-61, in the test of a take; it is so on `main`. The transport starts 50 ms after Play (`play()`, `src/engine/index.ts`). `record()` asks the transport and not the state of the button, so a press in those 50 ms only arms the take, and nothing is recorded until Stop and Play. By hand it is rare: two fingers, one on each key. `tapPlay` in `src/ui/logic.ts` had the same fault and asks `running` now.
