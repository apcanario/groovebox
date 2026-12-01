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
  "knobs:hook:tension": "W2",
  "knobs:roll:tension": "W2",
  "knobs:drift:tension": "W2",
  "knobs:drift:range": "W3",
  "knobs:drift:variation": "W3",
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
  "knobs:deepTechno:lock": "W3",
  "knobs:deepTechno:shape": "W3",
  "knobs:deepTechno:range": "W3",
  "knobs:deepTechno:tension": "W2",
  "knobs:deepTechno:phrase": "W3",
  "knobs:deepTechno:variation": "W3",
  "knobs:melodicTechno:range": "W3",
  "knobs:minimalTechno:density": "W4",
  "knobs:minimalTechno:range": "W3",
  "knobs:minimalTechno:phrase": "W3",
  "knobs:deepHouse:shape": "W3",
  "knobs:deepHouse:range": "W3",
  "knobs:deepHouse:register": "W3",
  "knobs:deepHouse:phrase": "W3",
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
  "knobs:drumAndBass:tension": "W3",
  "knobs:breakbeat:phrase": "W3",
  "knobs:breakbeat:variation": "W3",
  "knobs:loFi:density": "W3",
  "knobs:loFi:shape": "W3",
  "knobs:loFi:range": "W3",
  "knobs:loFi:variation": "W3",
  "knobs:synthwave:shape": "W3",
  "knobs:synthwave:tension": "W2",
  // m7Profiles.test.ts
  "m7:downtempo:bands": "W4",
  "m7:downtempo:bands-lock": "W4",
  "knobs:dubTechno:tension": "W2",
  "knobs:dubTechno:phrase": "W3",
  "knobs:dubTechno:variation": "W3",
  "knobs:ambient:tension": "W2",
  "knobs:ambient:phrase": "W3",
  "knobs:downtempo:tension": "W2",
  // melodyTable.testkit.ts (docs/reviews/melody-table.md): the fixed motif shape over 4 of 64 seeds on a banded vibe
  // (4.2 step 6, section 7; W1 slice c measured Deep techno 28, Breakbeat 14, Lo-fi 19, Synthwave 41). W2 owns 4.2's
  // "enough pitches" (its Done-when: 4 of 64 or fewer, or the vibe listed for W4 with the `pitches` value that meets it).
  "table:deepTechno:fixedShape": "W2",
  "table:breakbeat:fixedShape": "W2",
  "table:loFi:fixedShape": "W2",
  "table:synthwave:fixedShape": "W2",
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
