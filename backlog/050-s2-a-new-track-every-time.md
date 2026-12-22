---
id: 050-s2-a-new-track-every-time
type: code
size:
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
---

# S2. A new track every time

**S2. A new track every time** (8 Dec 2026). Main chat Sonnet 5.5, thin; Opus 5.5 agents: builders for slices a, b and c, reviewer, fixer. `drawVibe(id, seed)` (`src/music/styles.ts`) draws key, bpm inside the vibe's range, chords from the progressions of the style's mood (the file's own as one more choice, shared sections shared) and a song seed for every layer; the launch, the dice, "Surprise me", a picker tile and the arrows all go through it, each tap with its own seed. The scripts get the fixed song through local storage `groovebox.fixedSong` (named in README's Run it); `styleSong`, `vibeSong`, `rollVibe` and `otherVibes.test.ts` unchanged. Review fix: 3 errors, 3 should-fix, 2 minor, all applied (cost.py, basscheck.py, record_long.py lacked the switch; the launch is one tested function; smoke part `vibes` now plays one drawn take). `check` passed; full smoke: `core` failed once on C4 (layer1 generative +7.5 dB from the median, C65 g) and passed on the rerun, the other 12 parts passed first time. All 25 vibes have progressions of their mood, so none keeps its own chords. Report in `docs/reviews/S2.md`.

Section: Done

Built as the pick says. No answer is needed: Pedro can veto it in a `Notes:` line, and G7 works that.
