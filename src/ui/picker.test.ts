import { describe, expect, it } from "vitest";
import { rulesCss, styleCss as css } from "./css.testkit.ts";
import { STYLES, TOP_FOURTEEN, TOP_IDS, STYLE_IDS, vibeBpmRange, vibeStart } from "../music/styles.ts";
import type { Song } from "../engine/song.ts";
import type { Ctx } from "./App.tsx";
import { loadDrawn } from "./vibes.tsx";
import { bothHeight, groupHeight, pickerPlan, PICK_GAP, PICK_GROUP, PICK_ROW, swapHeight } from "./picker.ts";

// F7: the top group is Signature on a full-width row of its own (WIDE), then the fourteen in two columns.
const TOP = TOP_IDS.length;
const WIDE = 1;
const OTHER = STYLE_IDS.length - TOP_IDS.length;

describe("vibe picker plan (F1, spec 10.1)", () => {
  it("counts the vibes it plans for: Signature, the fourteen top vibes and the other ten", () => {
    expect(TOP).toBe(15);
    expect(TOP_IDS.slice(1)).toEqual(TOP_FOURTEEN);
    expect(STYLES[TOP_IDS[0]].signature).toBe(true);
    expect(OTHER).toBe(10);
  });

  it("F7: measures Signature's full-width tile as a row of its own above the two columns", () => {
    expect(groupHeight(15, 2, 1)).toBe(8 * PICK_ROW + 7 * PICK_GAP);
    expect(groupHeight(16, 2, 1)).toBe(9 * PICK_ROW + 8 * PICK_GAP);
    expect(groupHeight(16, 2, 1)).toBeGreaterThan(groupHeight(16));
    expect(groupHeight(1, 2, 1)).toBe(PICK_ROW);
    expect(groupHeight(0, 2, 1)).toBe(0);
  });

  it("measures a group as 48 px rows in two columns with 2 px gaps", () => {
    expect(groupHeight(0)).toBe(0);
    expect(groupHeight(1)).toBe(PICK_ROW);
    expect(groupHeight(14)).toBe(7 * PICK_ROW + 6 * PICK_GAP);
    expect(groupHeight(13)).toBe(groupHeight(14));
    expect(groupHeight(10)).toBe(5 * PICK_ROW + 4 * PICK_GAP);
  });

  it("shows both groups where they fit at 48 px a tile, and the More switch where they do not", () => {
    expect(pickerPlan(640, TOP, OTHER, WIDE).both).toBe(false);
    // F7: Signature's row makes both groups 777 px; a 740 px screen now swaps them.
    expect(bothHeight(TOP, OTHER, WIDE)).toBe(777);
    expect(pickerPlan(740, TOP, OTHER, WIDE).both).toBe(false);
    expect(pickerPlan(915, TOP, OTHER, WIDE).both).toBe(true);
    expect(pickerPlan(1280, TOP, OTHER, WIDE).both).toBe(true);
    expect(pickerPlan(800, TOP, OTHER, WIDE).both).toBe(true);
    // At its edge: exactly the height both need.
    const need = bothHeight(TOP, OTHER, WIDE);
    expect(pickerPlan(need, TOP, OTHER, WIDE).both).toBe(true);
    expect(pickerPlan(need - 1, TOP, OTHER, WIDE).both).toBe(false);
  });

  it("fits one group at a time with the More switch on the smallest phone, 360 x 640", () => {
    expect(swapHeight(TOP, OTHER, WIDE)).toBeLessThanOrEqual(640);
  });

  it("keeps the larger group's height for a swapped group, so the More switch stays under the thumb", () => {
    expect(pickerPlan(640, TOP, OTHER, WIDE).place).toBe(groupHeight(TOP, 2, WIDE));
    expect(pickerPlan(640, 4, 10).place).toBe(groupHeight(10));
  });

  it("needs no switch when there are no other vibes", () => {
    expect(pickerPlan(100, TOP, 0, WIDE).both).toBe(true);
  });

  it("matches the stylesheet's sizes", () => {
    const rule = (sel: string): string => {
      const i = rulesCss.indexOf(`${sel} {`);
      expect(i).toBeGreaterThanOrEqual(0);
      return rulesCss.slice(i, rulesCss.indexOf("}", i));
    };
    expect(rule(".sheet.vpick")).toContain("padding: 12px var(--pad)");
    expect(rule(".sheet.vpick")).toContain("gap: var(--group)");
    expect(rule(".vpick .vibegrid")).toContain("grid-auto-rows: var(--hit)");
    expect(rule(".vline")).toContain("min-height: 28px");
    expect(rule(".vline.swap")).toContain("min-height: var(--hit)");
    expect(rule(".vphead")).toContain("min-height: var(--hit)");
    expect(css).toMatch(/--hit: 48px;/);
    expect(css).toMatch(/--group: 10px;/);
    expect(css).toMatch(/--gap: 2px;/);
    expect(PICK_GROUP).toBe(10);
  });
});

describe("straight in (F1, spec 10.1)", () => {
  // F1 review M1: behaviour, not source text. The cold start itself is checked in the browser (smoke core's
  // walk_cold_start), the dice and "Surprise me" taps there too (walk_vibe_draws).
  type Fake = { ctx: Ctx; picked: { doc: Song; section: number }[]; plays: () => number; starts: () => number };
  const fake = (playing: boolean): Fake => {
    const picked: { doc: Song; section: number }[] = [];
    let plays = 0;
    let starts = 0;
    const ctx = {
      startAudio: () => {
        starts++;
        return Promise.resolve(true);
      },
      engine: { playing, play: () => void plays++ },
      keeper: {
        startVibeWith: async (pick: () => { doc: Song; section: number } | null) => {
          const got = pick();
          if (got) picked.push(got);
          return !!got;
        },
      },
    } as unknown as Ctx;
    return { ctx, picked, plays: () => plays, starts: () => starts };
  };

  it("the dice and Surprise me draw a top vibe from the bag, rolled inside its bpm range", async () => {
    for (let i = 0; i < 20; i++) {
      const f = fake(false);
      expect(await loadDrawn(f.ctx, false)).toBe(true);
      const { doc, section } = f.picked[0];
      expect(TOP_IDS).toContain(doc.style);
      const [lo, hi] = vibeBpmRange(STYLES[doc.style!]);
      expect(doc.bpm >= lo && doc.bpm <= hi, `${doc.style} ${doc.bpm}`).toBe(true);
      expect(section).toBe(vibeStart(doc.style!));
      // The dice does not start the transport.
      expect(f.starts()).toBe(0);
      expect(f.plays()).toBe(0);
    }
  });

  it("C28: Surprise me calls play() whether or not the transport already runs (play() returns early on a running one)", async () => {
    for (const playing of [false, true]) {
      const f = fake(playing);
      expect(await loadDrawn(f.ctx, true)).toBe(true);
      expect(f.starts(), `playing ${playing}`).toBe(1);
      expect(f.plays(), `playing ${playing}`).toBe(1);
    }
  });
});
