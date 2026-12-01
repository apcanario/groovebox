/**
 * Test-only: who releases each mark (MELODY-SPEC 7.1, "no mark without an owner"; row W1). Every key of an `UNMET` set
 * in version 4's tests, and every other expected failure, is `<file>:<key>` here and maps to the row of bundle 11g that
 * makes it true. Version 4's tests mark a line only through `marked` or `owned`, never with a bare `it.fails`
 * (w1Harness.test.ts greps for it); a key with no owner registers a test that fails, naming the key.
 *
 * W2: links and Tension (4.2). W3: statements, endings, knob-end fallbacks, Hook's Shape, Variation, Lock (4.3, 4.5 to
 * 4.8). W4: the bands and every line left on the profiles (sections 5, 7).
 */
import { it } from "vitest";

export type Owner = "W2" | "W3" | "W4";

export const OWNERS: Readonly<Record<string, Owner>> = {
  // knobLines.test.ts: the knob lines of the four generic profiles and the thirteen vibes (harness, 64 seeds).
  // W2 slice b: Drift's held tone as a count, 31 of 64 (the held tone needs a bar or half bar to hold over and a tone of
  // two sixteenths after it; a unit's last onset is never split). W3, whose Done-when holds every knob audible on the
  // four generic profiles (W2 fix, S2). No block value moves it: V2 (W2.md, For Carried).
  "knobs:drift:tension": "W3",
  // Other version 4 planner lines.
  "leadMotifPhrase:restate-u4": "W3",
  "leadMotifN1:leap-at-boundary": "W3",
  "leadMotifN1:no-step-back-owed": "W3",
  // W2 slice a (links, 4.2): lines the links moved that W3's 4.3 to 4.8 work releases.
  "leadMotifN1:back-no-worse": "W3",
  "leadMotifPhrase:variation-ends": "W3",
  "leadMotifPhrase:variation-share": "W3",
  // m5Profiles.test.ts
  "m5:deepTechno:bands": "W4",
  "m5:deepTechno:bands-lock": "W4",
  "m5:melodicTechno:bands": "W4",
  "m5:melodicTechno:bands-lock": "W4",
  "m5:melodicTechno:peak": "W4",
  "m5:minimalTechno:bands": "W4",
  "m5:minimalTechno:bands-lock": "W4",
  "m5:deepHouse:bands": "W4",
  "m5:deepHouse:bands-lock": "W4",
  "m5:twoStep:bands": "W4",
  "m5:twoStep:bands-lock": "W4",
  "knobs:deepTechno:range": "W3",
  // W2 slice b: 31 of 64 (the kept chordTones cap and pitches 3 .. 4 leave E = 0 on many units). No block value moves
  // it: V2 (W2.md, For Carried); W4 until V2 decides.
  "knobs:deepTechno:tension": "W4",
  "knobs:deepTechno:phrase": "W3",
  "knobs:minimalTechno:density": "W4",
  "knobs:minimalTechno:range": "W3",
  "knobs:minimalTechno:phrase": "W3",
  "knobs:deepHouse:range": "W3",
  "knobs:deepHouse:register": "W3",
  "knobs:twoStep:range": "W3",
  // m6Profiles.test.ts
  "m6:drumAndBass:bands": "W4",
  "m6:drumAndBass:bands-lock": "W4",
  "m6:breakbeat:bands": "W4",
  "m6:breakbeat:bands-lock": "W4",
  "m6:loFi:bands": "W4",
  "m6:loFi:bands-lock": "W4",
  "m6:synthwave:bands": "W4",
  "m6:synthwave:bands-lock": "W4",
  // W2 slice a (links, 4.2): Progressive's rise and late peak on one seed (lab only).
  "m6:progressive:rise": "W4",
  "m6:progressive:peak": "W4",
  "m6:drumAndBass:bigLeap": "W3",
  "knobs:progressive:range": "W3",
  "knobs:progressive:variation": "W3",
  "knobs:drumAndBass:range": "W3",
  "knobs:drumAndBass:register": "W3",
  "knobs:drumAndBass:variation": "W3",
  "knobs:breakbeat:phrase": "W3",
  "knobs:breakbeat:variation": "W3",
  "knobs:loFi:shape": "W3",
  "knobs:loFi:range": "W3",
  "knobs:loFi:variation": "W3",
  // W2 slice b: 52 of 64 (fallbacks 0 / 6 at Tension 1). W4, whose Done-when holds every knob audible on the thirteen
  // vibes; W3's knob-end fallbacks name Shape, Range, Phrase and Register, not Tension (W2 fix, S3).
  "knobs:loFi:tension": "W4",
  // m7Profiles.test.ts
  "m7:downtempo:bands": "W4",
  "m7:downtempo:bands-lock": "W4",
  "knobs:dubTechno:phrase": "W3",
  // W2 slice b: 31 of 64 (the chain's onsets, 4.9, drop the held tone on most seeds). No block value moves it: V2
  // (W2.md, For Carried); W4 until V2 decides.
  "knobs:ambient:tension": "W4",
  // W2 slice b: 24 of 64 (two-onset units whose second onset holds over no bar line, Half and Answer: no held tone).
  // No block value moves it: V2 (W2.md, For Carried); W4 until V2 decides.
  "knobs:dubTechno:tension": "W4",
  "knobs:ambient:phrase": "W3",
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
