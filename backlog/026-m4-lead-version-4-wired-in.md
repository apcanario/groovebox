---
id: 026-m4-lead-version-4-wired-in
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro:
waits_for: toolkit: a media kit that draws the app icons from code with the same pixels
place:
model:
done_when: the kit draws the same icons, and tools/make_icon.py and its test are gone
claim:
---

# M4. Lead version 4 wired in

**M4. Lead version 4 wired in** (30 Nov 2026). Built in one slice, reviewed (fix: `docs/reviews/M4.md`, 3 errors, 3 should-fix, 4 minor), applied except S3 and the rename of the `versions` option (kept as built). Fixtures of versions 1 to 3 for the fourteen top vibes (`src/music/fixtures/m4-v123-leads-7e0c701.json`) were committed first and replay note for note. `LEAD_VERSIONS` is 1 to 4, `LEAD_VERSION` stays 3, `planMotifPhrase` plans at version 4 through `stepPlanned`, Lock (4.8) is in `src/music/leadMotifLock.ts`, `melody: "v3"` plays version 3's planner, the audit and `playLead` take 4. A new jam and every vibe song still store 3; nothing the app plays changed. Unmet and carried: a song storing 4 does not validate, save or load, because `f4v2.test.ts:38` and `leadV2.test.ts:271` forbid it (C50, M8 needs it first); four knob cases (C51). Hook's Shape lean restored; five `it.fails` marks released because their lines became true (M3's Hook last unit and Hook Shape, and the Variation of Hook, Roll and Drift). Bundle 11c is done.

Section: Done

Waits for the media kit of `apcanario/toolkit`.
