---
id: 017-m9-new-jams-on-lead-version-4-vibe-by-vibe
type: code
size: M
state: inbox
blocked_by: [041-v3-the-open-lines-and-the-tally-fable-chat]
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: docs/reviews/M9.md holds the tally, each moved vibe stores leadVersion 4 (tested), and check and smoke pass
claim:
---

# M9. New jams on lead version 4, vibe by vibe

Runs only when the starter's `Notes:` line carries the lab's Copy results text with short-round picks or round 2 verdicts (H9). Read `docs/MELODY-SPEC.md` sections 3.1, 8 and 10. One slice.

- Read the pasted store with `parseStore`. **The short round decides** (MELODY-SPEC 8.5, V2): a vibe moves to version 4 when version 4 is picked on two of its pairs; two answers of Neither put the vibe in C60 as boring on both planners, for V3, and it stays on 3. Where a vibe has no short-round pick but has round 2 verdicts, the old rule holds for it: it moves when, over its seeds with a Best, version 4 is Best more often than version 3 and is killed no more often. Every other top vibe stays on 3. Where Pedro's note says otherwise for a vibe, his note wins.
- A per-vibe default: `styleSong` stores `leadVersion` 4 for the vibes that moved, 3 for the rest; the default song of `library.ts` stays 3. Jams already saved keep the version they stored.
- Read C60 beside the tally. A vibe with an open line moves on the tally like any other (his ear decides); `docs/reviews/M9.md` and README name the open line beside it. A vibe he marked "plainer" or "freer" in `Notes:` gets its `tension` moved one step of 0.5 (down for plainer, up for freer, inside 0.5 .. 3), `npm run knobs` and `npm run table` are run again, and the reply's "Listen for" names it.
- The tally and the list of vibes moved go into `docs/reviews/M9.md`. README's "What it does today" and Status say which vibes play which planner; spec 10.3 gains one line pointing to `docs/MELODY-SPEC.md`.
- This changes what new jams play: smoke part vibes, and the drop group of every vibe that moved (2-step is in drop-3), at most two parts in the slice; the close's full smoke covers the rest.

**Done when:** `docs/reviews/M9.md` holds the tally as parsed and, per vibe, the count behind its move or its stay (shown); a new jam of each moved vibe stores `leadVersion` 4 and of each other top vibe 3 (tested); a jam saved with 1, 2 or 3 loads and replays its M4 fixture note for note (tested); the ten other vibes' songs are as before (`otherVibes.test.ts` unedited); the lab's round 1 still plays versions 1 and 3 (tested); if 2-step moved, its drop still measures wider by `WIDER` with no threshold changed (drop-3); README and spec 10.3 are updated; `check` and `smoke` pass. A vibe whose drop group fails only on version 4 goes back to 3 in the same row and is carried with the numbers. Whether the moved vibes sound better in a jam than they did is Pedro's ear.

Section: Bundle 13: retouch

**1 January 2027.** H9 is closed with no round and no result: Pedro wants to research generative melodies first (item 014). So this waits for item 041.
