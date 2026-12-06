/**
 * M4 (MELODY-SPEC 3.1, row M4's first bullet): lead versions 1, 2 and 3 replay note for note after version 4 is wired
 * in. The fixture holds, for each of the fourteen top vibes, its audit lead (the style file's knobs, the Groove's
 * chords), and 16 bars of notes per audit seed (8 seeds), at the style file's Lock and at Lock 0, for versions 1, 2
 * and 3, taken at 7e0c701, before any M4 source change. `M4_FIXTURES=1 npx vitest run src/music/m4fixtures.test.ts`
 * writes it again (only ever on the commit it is named with).
 */
import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { nextSeed, type LeadParams } from "./lead.ts";
import { auditLead } from "./leadAudit.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { TOP_FOURTEEN } from "./styles.ts";
import fixture from "./fixtures/m4-v123-leads-7e0c701.json";

const VERSIONS = [1, 2, 3] as const;
const BARS = 16;
const SEEDS = 8;

type Entry = { gen: LeadParams; song: Playback; seeds: number[]; notes: Record<string, PlayedNote[][]> };

/** Each top vibe's lead, its seeds and its notes, keyed `v<version>@<lock>`. */
function take(): Record<string, Entry> {
  const out: Record<string, Entry> = {};
  for (const id of TOP_FOURTEEN) {
    const { gen, song } = auditLead(id);
    const seeds: number[] = [];
    for (let s = gen.seed; seeds.length < SEEDS; s = nextSeed(s)) seeds.push(s);
    const notes: Record<string, PlayedNote[][]> = {};
    for (const v of VERSIONS)
      for (const lock of [gen.lock, 0]) notes[`v${v}@${lock}`] = seeds.map((seed) => playLead({ ...gen, seed, lock }, BARS, song, { version: v, vibe: id }));
    out[id] = { gen, song, seeds, notes };
  }
  return out;
}

const F = fixture as unknown as Record<string, Entry>;

describe("lead versions 1 to 3 after M4 (fixture taken at 7e0c701)", () => {
  if (process.env.M4_FIXTURES === "1")
    it("writes the fixture", () => {
      writeFileSync(new URL("./fixtures/m4-v123-leads-7e0c701.json", import.meta.url), JSON.stringify(take()));
    });

  it("holds the fourteen top vibes, 8 seeds, three versions at the file's Lock and at Lock 0", () => {
    expect(Object.keys(F).sort()).toEqual([...TOP_FOURTEEN].sort());
    expect(TOP_FOURTEEN.length).toBe(14);
    for (const e of Object.values(F)) {
      expect(e.seeds.length).toBe(SEEDS);
      expect(Object.keys(e.notes).length).toBe(3 * new Set([e.gen.lock, 0]).size);
    }
  });

  for (const id of Object.keys(F))
    it(`${id}: versions 1, 2 and 3 replay note for note`, () => {
      const e = F[id];
      for (const [k, perSeed] of Object.entries(e.notes)) {
        const [v, lock] = k.slice(1).split("@").map(Number);
        e.seeds.forEach((seed, i) => {
          expect(playLead({ ...e.gen, seed, lock }, BARS, e.song, { version: v, vibe: id }), `${k} seed ${seed}`).toEqual(perSeed[i]);
        });
      }
    });
});
