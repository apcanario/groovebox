---
id: 166-high-notes-crackle
type: code
size: M
state: done
blocked_by: []
touches:
needs_pedro: In which vibe do the high notes crackle, and does it stop when you play less at once?
place: phone
model:
done_when: the voice, the notes and the level that crackle are named; a check gives a number that is red before the repair and green after; low and middle notes measure the same as before; two short files, before and after, are in docs/plans/grv-7/ for Pedro's ears
claim:
closed: 2026-12-25
---

# High notes crackle

Pedro, 25 Dec 2026, with headphones: "High notes crackle" (item 012, the listen list). Repair the cause, not the volume.

**Measured on 25 Dec 2026 (GRV-7), in headless Chrome, not on a phone.** All 25 vibes in the Groove section, and most of them in one or two more, each pitched instrument read at its own channel for sound over 14 kHz, where no note has a tone. Ruled out there: the limiter (its gain moves by 1 dB or less; not read on Drone), clicks at the start or the end of a note, the FM wave, the reverb and the delay. Acid house's lead has bright edges at an accent: that is the saw with its filter open. The steady hiss of many vibes is the air layer.

**One cause found and repaired: Crush on a pitched instrument.** It is on in one vibe only, on Lo-fi's keys, and in any song where a hand turns it on. Holding samples adds tones that grow with the pitch: 24 dB under note 48, 10 under note 81, 5 under note 91. Now only the low part of the sound is held (`src/engine/crush.ts`): 17 to 18 dB under notes 72 and 76, 21 dB or more from note 81 up, and within 0.5 dB of before up to note 67. That is at Lo-fi's setting of the knobs. In the app, on Lo-fi's chords of five notes, the false tones from 2.4 to 10 kHz are 5 to 6 dB lower. For the ear: `docs/plans/grv-7/lofi-keys-before.mp3` and `lofi-keys-after.mp3`, 10 s each, the keys alone.

**Open: is this what Pedro hears?** If he hears it in another vibe, this is not it. Then the next suspect is the phone: sound that comes too late for the buffer crackles too, and that cannot be measured here.

## For Pedro
Device: phone, with headphones
App: Chrome
Button: Play docs/plans/grv-7/lofi-keys-before.mp3, then lofi-keys-after.mp3. Then open the app and play the vibe in which you heard the crackle.
Paste: Notes: crackle. The vibe: <name>. The instrument: <synth, layer 1 or layer 2>. Does it stop with the other instruments off: <yes/no>. Before and after: <same or better> (send it in a chat on apcanario/groovebox)
You see: The Play page with that vibe.
Minutes: 5

**Closed, 25 Dec 2026.** Pedro heard the two files: "Grv is better now", and of the crackle: "For now it's gone" (both passed on by the conductor of the run). No more causes were looked for. If it comes back: the vibe and the instrument first, then the phone's buffer.
