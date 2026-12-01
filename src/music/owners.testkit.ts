/**
 * Test-only: who releases each mark (MELODY-SPEC 7.1, "no mark without an owner"; row W1). Every key of an `UNMET` set
 * in version 4's tests, and every other expected failure, is `<file>:<key>` here and maps to the row of bundle 11g that
 * makes it true. Version 4's tests mark a line only through `marked` or `owned`, never with a bare `it.fails`
 * (w1Harness.test.ts greps for it); a key with no owner registers a test that fails, naming the key.
 *
 * W2: links and Tension (4.2). W3: statements, endings, knob-end fallbacks, Hook's Shape, Variation, Lock (4.3, 4.5 to
 * 4.8). W4: the bands and every line left on the profiles (sections 5, 7). V3 (Later, added by V2): a line still false
 * after the fix its row names is built, listed as open with its numbers in the row's review file and in C60 (7.1).
 *
 * V2 closed (W3 slice a): Deep techno's Tension (exempt by name, 4.10), Ambient's Tension and Phrase (`melody: "v3"`,
 * 4.9); `nctShare`'s floor and the kept Steps band left the tests (6.1, 7.1). Dub techno's Tension moved from W4 to W3.
 */
import { it } from "vitest";

/** W4 slice c: no line is owned by a W row any more (7.1, V2); every mark left is open, for V3. */
export type Owner = "V3";

export const OWNERS: Readonly<Record<string, Owner>> = {
  // knobLines.test.ts: the knob lines of the four generic profiles and the twelve vibes (harness, 64 seeds).
  // knobs:drift:tension (31 of 64 at W2) and knobs:dubTechno:tension (24) released by W3 slice b (4.5, V2).
  // Other version 4 planner lines.
  // W3 slice b built 4.3's fix (the unit before a statement yields: two rungs toward it, then `repeat`) and it is still
  // false: 124 of 132 at the W3 fix (8 bent: dark 113867, 185138, 470222; major 113867, 185138, 272247, 391032,
  // 470222; 113867 bent by slice d's "a developed slot always differs"). Open (7.1), docs/reviews/W3.md.
  "leadMotifPhrase:restate-u4": "V3",
  // W2 slice a (links, 4.2): lines the links moved that W3's 4.3 to 4.8 work releases.
  // W3 slice d: still false on 5 cases of 960 (64 seeds): Phrase 4 bars 42596 falls back to version 3 at Variation 0;
  // Phrase 8 bars 98029 and Roll 8 bars 105948, 240571, 272247 take the all-repeat attempt at Variation 1. Open, W3.md.
  "leadMotifPhrase:variation-ends": "V3",
  // W3 fix (E1): Shape in a Hook (4.6, V1) built in drawMotif (`hook`, `hookNet`, `hookShapeOk`); wired into the
  // planner it turned kept lines red (Breakbeat: 317 unresolved links after Lock, a non-chord onset at Tension 0,
  // fallbacks 3 of 64; Hook: 4 of 192 phrases owing a step back inside a unit). Not wired; Open (7.1), W3.md.
  "leadMotifPhrase:hook-shape": "V3",
  // W3 fix (M3): a half-bar Phrase cell over 8 bars (U = 16, reached by no knob) is planned by version 4 on 0 of 64
  // seeds, so unit 8's third-first open ending cannot be judged. Open (7.1), W3.md.
  "leadMotifPhrase:u16-third": "V3",
  // W3 slice d built 4.5's "a developed slot always differs" (sequence by a rung, then tail on the last tone, then
  // repeat; a move realised as 4.3's plain restatement where the statement is too); Roll still 122 of 576 (21.2%).
  // Open (7.1), docs/reviews/W3.md.
  "leadMotifPhrase:variation-share-roll": "V3",
  // leadMotifW3d.test.ts. W3 slice d built 4.5's B (its move made of the second half only); still false at 64 seeds:
  // B's first bar's moves (Lo-fi 47, Downtempo 34 of 64), Downtempo's floorShape null on 13. Open (7.1), W3.md.
  "w3d:loFi:b-first-bar-moves": "V3",
  "w3d:downtempo:b-first-bar-moves": "V3",
  "w3d:downtempo:floor-not-null": "V3",
  // W3 slice d built 4.8's "every candidate tried"; Deep techno at Lock 0: every change point changes a note on 51 of 64.
  "w3d:deepTechno:lock0": "V3",
  // m5Profiles.test.ts, m6Profiles.test.ts, m7Profiles.test.ts. W4 slice c set every bands4 band once from the 64-seed
  // table (7.1) after slices a and b retuned the blocks; what is still false is motifShape's floor (0.6 on floorShape,
  // which no band may move) and the kept bands (6.1). Open, with the 64-seed numbers and what was tried, in
  // docs/reviews/W4.md. Released by slice c: m5:melodicTechno:bands, m6:synthwave:bands, m6:progressive:rise and :peak.
  "m5:deepTechno:bands": "V3",
  "m5:deepTechno:bands-lock": "V3",
  "m5:melodicTechno:bands-lock": "V3",
  "m5:minimalTechno:bands": "V3",
  "m5:minimalTechno:bands-lock": "V3",
  "m5:deepHouse:bands": "V3",
  "m5:deepHouse:bands-lock": "V3",
  "m5:twoStep:bands": "V3",
  "m5:twoStep:bands-lock": "V3",
  // W4 slice a retuned the block and Busy is 40 of 64 on every value tried (12; the cells' onsets decide it, not the
  // block). Open (7.1), docs/reviews/W4.md.
  "knobs:minimalTechno:density": "V3",
  "m6:drumAndBass:bands": "V3",
  "m6:drumAndBass:bands-lock": "V3",
  "m6:breakbeat:bands": "V3",
  "m6:breakbeat:bands-lock": "V3",
  "m6:loFi:bands": "V3",
  "m6:loFi:bands-lock": "V3",
  "m6:synthwave:bands-lock": "V3",
  // W4 slice b released Drum and bass Register and Variation, Lo-fi Tension and Downtempo Tension (knobLines.test.ts;
  // docs/reviews/W4.md).
  "m7:downtempo:bands": "V3",
  "m7:downtempo:bands-lock": "V3",
  // melodyTable.testkit.ts: the fixed motif shape over 4 of 64 on a banded vibe (4.2 step 6) was W2's; W2 slice b
  // released all four (Deep techno, Breakbeat, Lo-fi, Synthwave: 0 of 64 at the style files' knobs).
};

/** The keys of a file's UNMET set that have no owner (empty when all have one). */
export const unowned = (file: string, keys: Iterable<string>): string[] => [...keys].filter((k) => !OWNERS[`${file}:${k}`]);

type TestFn = (name: string, body: () => void | Promise<void>, timeout?: number) => void;

/**
 * An expected failure with its owner: `it.fails` when `<file>:<key>` has one; else a test that fails, naming the key.
 */
export function owned(key: string): TestFn {
  if (OWNERS[key]) return (name, body, timeout) => it.fails(`${name} [${OWNERS[key]}]`, body, timeout);
  return (name, body, timeout) => it(name, ownerBody(key, body), timeout);
}

/** The body a marked test runs: its own where the key has an owner, else one that fails naming the key. */
export function ownerBody(key: string, body: () => void | Promise<void>): () => void | Promise<void> {
  if (OWNERS[key]) return body;
  return () => {
    throw new Error(`${key}: an expected failure with no owner (owners.testkit.ts)`);
  };
}

/** A file's line: plain `it`, or `owned` when its UNMET set holds the key. */
export const marked =
  (file: string, unmet: ReadonlySet<string>) =>
  (id: string, key: string): TestFn =>
    unmet.has(`${id}:${key}`) ? owned(`${file}:${id}:${key}`) : (it as unknown as TestFn);
