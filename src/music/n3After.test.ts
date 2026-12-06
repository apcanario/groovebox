/**
 * Row N3's guard that a style file changed only inside its `melody` block, kept by row W1 slice c. N3's table
 * (docs/reviews/N3-after.md) and its pin were removed there: docs/reviews/melody-table.md, generated and pinned by
 * melodyTable.test.ts, replaced it on 1 Dec 2026. Its "only the `melody` block" column stays as the assertion below.
 */
import { describe, expect, it } from "vitest";
import { STYLES, TOP_FOURTEEN } from "./styles.ts";

/**
 * FNV-1a over each top vibe's style file without its `melody` block, as at `5a31f9b` (the commit before N3; `git diff
 * 5a31f9b -- src/styles` after N3 is `melody` lines only). A changed field outside the block changes the hash.
 */
const OUTSIDE_MELODY: Record<string, string> = {
  deepTechno: "2ab98fd1",
  melodicTechno: "55d5893e",
  minimalTechno: "7e3a33a6",
  dubTechno: "bcfa1783",
  deepHouse: "590167a1",
  progressive: "8f85bd68",
  drumAndBass: "99dc7c76",
  twoStep: "f4cc4866",
  breakbeat: "90864f8b",
  loFi: "45d7ab7b",
  ambient: "5536d6ae",
  drone: "7242313b",
  downtempo: "d744474d",
  synthwave: "fc0df9c9",
};

export function fnv(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
export const outsideMelody = (id: string): string => {
  // F5 (spec 10.4) names the `colour` clamp as a new block of the top vibes' files; it is left out with `melody`.
  const { melody: _m, colour: _c, ...rest } = STYLES[id];
  return fnv(JSON.stringify(rest));
};

describe("each top vibe's style file outside its melody block is as at 5a31f9b (N3; W1 slice c)", () => {
  it("the fourteen hash as recorded", () => {
    for (const id of TOP_FOURTEEN) expect(outsideMelody(id), id).toBe(OUTSIDE_MELODY[id]);
  });

  it("the check fails when a field outside the melody block changes", () => {
    const def = STYLES.downtempo as { name: string };
    const keep = def.name;
    try {
      def.name = keep + " x";
      expect(outsideMelody("downtempo")).not.toBe(OUTSIDE_MELODY.downtempo);
    } finally {
      def.name = keep;
    }
  });
});
