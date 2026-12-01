/**
 * Row W1 slice c: `docs/reviews/melody-table.md` is the table the code gives (melodyTable.testkit.ts), pinned here.
 * Under `npm run check` the whole file but the knob column is compared exactly (the measures at 8 and 64 seeds, the
 * bands, the floors, and every unmet line with its owner; section 4 and the `knobs:` rows of section 5 cut from both);
 * the knob column costs about 80 s of CPU (knobLines.test.ts runs the same harness under `npm run knobs`), so the whole file is checked by `npm run table` (MELODY_TABLE=1), and
 * `MELODY_TABLE=write npm run table` rewrites the file from the code. A second test proves the pin bites.
 */
import { describe, expect, it } from "vitest";
import type { MelodyDef } from "./data.ts";
import { AUDIT_SEEDS } from "./leadAudit.ts";
import { STYLES } from "./styles.ts";
import {
  knobParts,
  measuredParts,
  measuresSection,
  melodyTable,
  tableRows,
  tableUnowned,
  type MeasuredParts,
} from "./melodyTable.testkit.ts";
import pinned from "../../docs/reviews/melody-table.md?raw";

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const MODE = env?.MELODY_TABLE;
const file = pinned.replace(/\r/g, "");

/** The table with section 4's body and every row of section 5 keyed `knobs:` cut out (what only `npm run table` checks). */
function withoutKnobs(t: string): string {
  const a = t.indexOf("## 4. Knobs, 64 seeds");
  const b = t.indexOf("## 5. Unmet lines and their owners");
  if (a < 0 || b < a) return t;
  return (t.slice(0, a) + t.slice(b))
    .split("\n")
    .filter((l) => !/^\| .* \| `knobs:[^`]*` \| [^|]* \|$/.test(l))
    .join("\n");
}

let cache: MeasuredParts | undefined;
const parts = (): MeasuredParts => (cache ??= measuredParts());

describe("docs/reviews/melody-table.md is the table the code gives (row W1)", () => {
  it.skipIf(MODE)("the whole file but the knob column (section 4, the knob rows of section 5) is the code's, exactly", () => {
    // The same cut of the file and of the code's table without the knob harness: every row of sections 1 to 3 and 5
    // is compared, so a row the code no longer gives (a stale unmet line, a vibe left behind) fails here too.
    expect(withoutKnobs(file)).toBe(withoutKnobs(melodyTable(parts())));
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
