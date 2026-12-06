/**
 * F3: the audit of the old planner (spec 10.3). docs/reviews/F3-before.md must hold the table the old planner gives
 * over the style files as they stood before F3: slice d moved Deep techno, Deep house, Ambient and Drum and bass to
 * their profiles, so their files as they were at e61db2d are pinned in fixtures/f3-before-styles-e61db2d.json.
 * docs/reviews/F3-after.md must hold the table the new planner (lead version 2) gives over the style files as they stood
 * when F3 closed: F4 moved Melodic techno, Minimal techno, Dub techno, Progressive and 2-step to their profiles, so their
 * files at 9cfa2da are pinned in fixtures/f3-after-styles-9cfa2da.json (and read for F3-before.md too, where e61db2d's
 * fixture does not hold them: their files did not change between the two). F4 slice b did the same for Breakbeat,
 * Lo-fi, Drone, Downtempo and Synthwave: their files at 003e196 (unchanged since 9cfa2da) are in
 * fixtures/f3-after-styles-b-003e196.json.
 */
import { describe, expect, it } from "vitest";
import { AUDIT_SEEDS, auditTable, auditVibe } from "./leadAudit.ts";
import type { StyleDef } from "./data.ts";
import { TOP_FOURTEEN } from "./styles.ts";
import before from "../../docs/reviews/F3-before.md?raw";
import after from "../../docs/reviews/F3-after.md?raw";
import afterF4 from "../../docs/reviews/F4-after.md?raw";
import { LEAD_VERSION } from "./leadPlanned.ts";
import pinned from "./fixtures/f3-before-styles-e61db2d.json";
import pinnedAfter from "./fixtures/f3-after-styles-9cfa2da.json";
import pinnedAfterB from "./fixtures/f3-after-styles-b-003e196.json";

const BEFORE = pinned as unknown as Record<string, StyleDef>;
const AFTER = { ...pinnedAfter, ...pinnedAfterB } as unknown as Record<string, StyleDef>;

describe("lead audit (F3)", () => {
  it("measures 8 seeds of every top vibe", () => {
    expect(TOP_FOURTEEN.length).toBe(14);
    for (const id of TOP_FOURTEEN) {
      const a = auditVibe(id);
      expect(a.measures.length).toBe(AUDIT_SEEDS);
      expect(new Set(a.seeds).size).toBe(AUDIT_SEEDS);
    }
  });

  it("F3-before.md holds the table the old planner gives", () => {
    const table = auditTable(TOP_FOURTEEN, (id) => ({ version: 1, def: BEFORE[id] ?? AFTER[id] }));
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.LEAD_AUDIT) console.log("\n" + table);
    else expect(before.replace(/\r/g, "")).toContain(table);
  });

  it("F3-after.md holds the table the new planner gives", () => {
    const table = auditTable(TOP_FOURTEEN, (id) => ({ version: 2, def: AFTER[id] }));
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.LEAD_AUDIT) console.log("\n" + table);
    else expect(after.replace(/\r/g, "")).toContain(table);
  });

  it("F4-after.md holds the table the new planner (LEAD_VERSION) gives over the style files as they stand", () => {
    const table = auditTable(TOP_FOURTEEN, () => ({ version: LEAD_VERSION }));
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.LEAD_AUDIT) console.log("\n" + table);
    else expect(afterF4.replace(/\r/g, "")).toContain(table);
  });
});
