/**
 * F3: the audit of the old planner (spec 10.3). docs/reviews/F3-before.md must hold the table the old planner gives
 * over the style files as they stood before F3: slice d moved Deep techno, Deep house, Ambient and Drum and bass to
 * their profiles, so their files as they were at e61db2d are pinned in fixtures/f3-before-styles-e61db2d.json.
 * docs/reviews/F3-after.md must hold the table the new planner (lead version 2) gives over the style files as they stand.
 */
import { describe, expect, it } from "vitest";
import { AUDIT_SEEDS, auditTable, auditVibe } from "./leadAudit.ts";
import type { StyleDef } from "./data.ts";
import { TOP_IDS } from "./styles.ts";
import before from "../../docs/reviews/F3-before.md?raw";
import after from "../../docs/reviews/F3-after.md?raw";
import pinned from "./fixtures/f3-before-styles-e61db2d.json";

const BEFORE = pinned as unknown as Record<string, StyleDef>;

describe("lead audit (F3)", () => {
  it("measures 8 seeds of every top vibe", () => {
    expect(TOP_IDS.length).toBe(14);
    for (const id of TOP_IDS) {
      const a = auditVibe(id);
      expect(a.measures.length).toBe(AUDIT_SEEDS);
      expect(new Set(a.seeds).size).toBe(AUDIT_SEEDS);
    }
  });

  it("F3-before.md holds the table the old planner gives", () => {
    const table = auditTable(TOP_IDS, (id) => ({ version: 1, def: BEFORE[id] }));
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.LEAD_AUDIT) console.log("\n" + table);
    else expect(before.replace(/\r/g, "")).toContain(table);
  });

  it("F3-after.md holds the table the new planner gives", () => {
    const table = auditTable(TOP_IDS, () => ({ version: 2 }));
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.LEAD_AUDIT) console.log("\n" + table);
    else expect(after.replace(/\r/g, "")).toContain(table);
  });
});
