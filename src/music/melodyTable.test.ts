/**
 * Row W1 slice c: `docs/reviews/melody-table.md` is the table the code gives (melodyTable.testkit.ts), pinned here.
 * Under `npm run check` every part but the knob column is checked (the measures at 8 and 64 seeds, the bands, the
 * floors, and the unmet lines they show, each with its owner); the knob column costs about 80 s of CPU (knobLines.test.ts
 * runs the same harness under `npm run knobs`), so the whole file is checked by `npm run table` (MELODY_TABLE=1), and
 * `MELODY_TABLE=write npm run table` rewrites the file from the code. A second test proves the pin bites.
 */
import { describe, expect, it } from "vitest";
import type { MelodyDef } from "./data.ts";
import { AUDIT_SEEDS } from "./leadAudit.ts";
import { STYLES } from "./styles.ts";
import {
  bandsSection,
  floorsLine,
  knobParts,
  measuredParts,
  measuresSection,
  melodyTable,
  tableRows,
  tableUnowned,
  unmetSection,
  type MeasuredParts,
} from "./melodyTable.testkit.ts";
import pinned from "../../docs/reviews/melody-table.md?raw";

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const MODE = env?.MELODY_TABLE;
const file = pinned.replace(/\r/g, "");

let cache: MeasuredParts | undefined;
const parts = (): MeasuredParts => (cache ??= measuredParts());

describe("docs/reviews/melody-table.md is the table the code gives (row W1)", () => {
  it.skipIf(MODE)("its measures at 8 and 64 seeds, bands, floors and the unmet lines they show are the code's", () => {
    const m = parts();
    expect(file).toContain(measuresSection(m.data8));
    expect(file).toContain(measuresSection(m.data64));
    expect(file).toContain(bandsSection(m.bands, m.lockN));
    expect(file).toContain(floorsLine());
    for (const row of unmetSection(m.unmet).split("\n").slice(2)) expect(file).toContain(row);
  }, 120000);

  it.skipIf(MODE)("every unmet line the table shows has an owner", () => {
    expect(tableUnowned(parts().unmet)).toEqual([]);
  }, 120000);

  it("the pin bites: a profile that changes changes the table, and the file no longer holds it", () => {
    const m = STYLES.downtempo.melody as MelodyDef;
    const keep = m.pitches;
    const data = { ...parts().data8 };
    try {
      (m as { pitches: [number, number] }).pitches = [4, 4];
      data.downtempo = tableRows("downtempo", AUDIT_SEEDS);
    } finally {
      (m as { pitches: [number, number] }).pitches = keep;
    }
    const changed = measuresSection(data);
    expect(changed).not.toBe(measuresSection(parts().data8));
    expect(file).not.toContain(changed);
  }, 120000);

  it.runIf(MODE)("the whole file, knob column included, is the code's (npm run table)", async () => {
    const k = knobParts();
    const table = melodyTable(parts(), k);
    if (MODE === "write") {
      const fs = (await import("node:fs" as string)) as { writeFileSync: (p: URL, s: string) => void };
      fs.writeFileSync(new URL("../../docs/reviews/melody-table.md", import.meta.url), table);
    } else expect(file).toBe(table);
    expect(tableUnowned([...parts().unmet, ...k.unmet])).toEqual([]);
  }, 600000);
});
