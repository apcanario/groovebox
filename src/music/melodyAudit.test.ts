/**
 * M1: the melody audit of versions 1 and 3 (MELODY-SPEC section 6). docs/reviews/M1-before.md must hold the table the
 * two planners give over the style files as they stand, so a change to either planner's notes (or to a top vibe's
 * lead settings) fails here. `npm run melody-audit` prints the table instead of checking it.
 */
import { describe, expect, it } from "vitest";
import { AUDIT_SEEDS } from "./leadAudit.ts";
import { MELODY_AUDIT_VERSIONS, melodyAuditTable, melodyAuditVibe } from "./melodyAudit.ts";
import { MELODY_MEASURES } from "./melodyMeasure.ts";
import { TOP_IDS } from "./styles.ts";
import before from "../../docs/reviews/M1-before.md?raw";

describe("melody audit (M1)", () => {
  it("measures 8 seeds of every top vibe on versions 1 and 3, all fourteen measures", () => {
    expect(TOP_IDS.length).toBe(14);
    expect([...MELODY_AUDIT_VERSIONS]).toEqual([1, 3]);
    expect(MELODY_MEASURES.length).toBe(14);
    for (const id of TOP_IDS)
      for (const v of MELODY_AUDIT_VERSIONS) {
        const a = melodyAuditVibe(id, v);
        expect(a.measures.length).toBe(AUDIT_SEEDS);
        expect(new Set(a.seeds).size).toBe(AUDIT_SEEDS);
        expect(["1", "2", "chain"]).toContain(a.unit);
      }
  });

  it("M1-before.md holds the table versions 1 and 3 give", () => {
    const table = melodyAuditTable();
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.MELODY_AUDIT) console.log("\n" + table);
    else expect(before.replace(/\r/g, "")).toContain(table);
  });

  it("the check fails when a planner's notes change", () => {
    // The same rows, labelled 1 and 3, with version 2's planner playing the rows labelled 3: version 2 plays the
    // generic profile for the vibes F3 did not profile, so their notes, and the table, differ from the filed one.
    const other = melodyAuditTable(TOP_IDS, MELODY_AUDIT_VERSIONS, (v) => (v === 3 ? 2 : v));
    expect(other.split("\n").length).toBe(2 + 2 * TOP_IDS.length);
    expect(before.replace(/\r/g, "")).not.toContain(other);
  });
});
