/**
 * Test-only: who releases each mark (MELODY-SPEC 7.1, "no mark without an owner"; row W1). Every key of an `UNMET` set
 * in version 4's tests, and every other expected failure, is `<file>:<key>` here and maps to the row of bundle 11g that
 * makes it true. Version 4's tests mark a line only through `marked` or `owned`, never with a bare `it.fails`
 * (owners.test.ts greps for it); a key with no owner registers a test that fails, naming the key.
 *
 * W2: links and Tension (4.2). W3: statements, endings, knob-end fallbacks, Hook's Shape, Variation, Lock (4.3, 4.5 to
 * 4.8). W4: the bands and every line left on the profiles (sections 5, 7).
 */
import { it } from "vitest";

export type Owner = "W2" | "W3" | "W4";

export const OWNERS: Readonly<Record<string, Owner>> = {
  // leadV4.test.ts: the generic profiles' knob lines (harness, 64 seeds).
  "leadV4:hook:tension": "W2",
  "leadV4:roll:tension": "W2",
  "leadV4:drift:tension": "W2",
  "leadV4:drift:range": "W3",
  "leadV4:drift:variation": "W3",
  // Other version 4 planner lines.
  "leadMotifPhrase:restate-u4": "W3",
  "leadMotifN1:leap-at-boundary": "W3",
  "leadMotifN1:no-step-back-owed": "W3",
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
  "m5:deepTechno:knob:lock": "W3",
  "m5:deepTechno:knob:shape": "W3",
  "m5:deepTechno:knob:range": "W3",
  "m5:deepTechno:knob:tension": "W2",
  "m5:deepTechno:knob:phrase": "W3",
  "m5:deepTechno:knob:variation": "W3",
  "m5:melodicTechno:knob:range": "W3",
  "m5:minimalTechno:knob:density": "W4",
  "m5:minimalTechno:knob:range": "W3",
  "m5:minimalTechno:knob:phrase": "W3",
  "m5:deepHouse:knob:shape": "W3",
  "m5:deepHouse:knob:range": "W3",
  "m5:deepHouse:knob:register": "W3",
  "m5:deepHouse:knob:phrase": "W3",
  "m5:twoStep:knob:range": "W3",
  // m6Profiles.test.ts
  "m6:drumAndBass:bands": "W4",
  "m6:drumAndBass:bands-lock": "W4",
  "m6:breakbeat:bands": "W4",
  "m6:breakbeat:bands-lock": "W4",
  "m6:loFi:bands": "W4",
  "m6:loFi:bands-lock": "W4",
  "m6:synthwave:bands": "W4",
  "m6:synthwave:bands-lock": "W4",
  "m6:drumAndBass:bigLeap": "W3",
  "m6:progressive:knob:range": "W3",
  "m6:progressive:knob:variation": "W3",
  "m6:drumAndBass:knob:range": "W3",
  "m6:drumAndBass:knob:tension": "W3",
  "m6:breakbeat:knob:phrase": "W3",
  "m6:breakbeat:knob:variation": "W3",
  "m6:loFi:knob:density": "W3",
  "m6:loFi:knob:shape": "W3",
  "m6:loFi:knob:range": "W3",
  "m6:loFi:knob:variation": "W3",
  "m6:synthwave:knob:shape": "W3",
  "m6:synthwave:knob:tension": "W2",
  // m7Profiles.test.ts
  "m7:downtempo:bands": "W4",
  "m7:downtempo:bands-lock": "W4",
  "m7:dubTechno:knob:tension": "W2",
  "m7:dubTechno:knob:phrase": "W3",
  "m7:dubTechno:knob:variation": "W3",
  "m7:ambient:knob:tension": "W2",
  "m7:ambient:knob:phrase": "W3",
  "m7:downtempo:knob:tension": "W2",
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
