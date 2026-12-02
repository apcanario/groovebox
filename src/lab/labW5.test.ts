/** W5 (MELODY-SPEC 8.5): the short round, the store's third shape, the tally's third line and Bright lead. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { validateSong } from "../engine/song.ts";
import { STYLES, TOP_ORDER, vibeSong, vibeStart } from "../music/styles.ts";
import { LEAD_VERSION } from "../music/leadPlanned.ts";
import { BANDED_IDS } from "../music/melodyTable.testkit.ts";
import {
  BRIGHT_CUTOFF,
  BRIGHT_DB,
  DEFAULT_ROUND,
  LAB_KEY,
  LAB_SEEDS,
  LAB_STREAM2,
  LAB_STREAM3,
  ORDERS3,
  SHORT_BARS,
  SHORT_SEEDS,
  answerOf,
  barStop,
  brightPatch,
  firstOpen,
  labOrders3,
  labSeeds,
  labSong,
  loadStore,
  pairLabel,
  parseStore,
  pickOf,
  roundDefaults,
  saveStore,
  seedKey3,
  setPick,
  shortPairs,
  shortVibes,
  shownPairs,
  sideBars,
  sideVersion3,
  tally,
  tally2,
  tally3,
  tallyLine,
  tallyLine2,
  tallyLine3,
  vibeEnded,
  type LabPick,
  type LabStore,
  type ShortPair,
} from "./lab.ts";

class FakeStorage {
  data = new Map<string, string>();
  writes: string[] = [];
  getItem(k: string): string | null {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.writes.push(k);
    this.data.set(k, v);
  }
}

const VIBES = TOP_ORDER.filter((id) => STYLES[id]);
const name = (id: string) => STYLES[id].name;
const R1 = JSON.parse(readFileSync(new URL("./fixtures/lab-r1-b2d8fc6.json", import.meta.url), "utf8")) as {
  labSeeds: Record<string, { seed: number; newSide: string }[]>;
  round1: { raw: string; tallyLineIds: string; tallyLineNames: string };
};
const R12 = JSON.parse(readFileSync(new URL("./fixtures/lab-r12-db55d38.json", import.meta.url), "utf8")) as {
  raw: string;
  tallyLineIds: string;
  tallyLineNames: string;
  tallyLine2Ids: string;
  tallyLine2Names: string;
};

/** The answer a side pick gives under a pair's order. */
const sideFor = (p: ShortPair, v: 3 | 4): "A" | "B" => (p.order[0] === v ? "A" : "B");

describe("W5: what must not move (8.1)", () => {
  it("LAB_KEY, LAB_SEEDS, LAB_STREAM2 and labSeeds are unchanged", () => {
    expect(LAB_KEY).toBe("groovebox.lab");
    expect(LAB_SEEDS).toBe(8);
    expect(LAB_STREAM2).toBe(7302);
    for (const v of VIBES) expect(labSeeds(v), v).toEqual(R1.labSeeds[v]);
  });

  it("a store of round 1 and round 2 entries (fixture from db55d38) parses, counts and reads out as before the row", () => {
    const st = parseStore(R12.raw);
    expect(st).toEqual(JSON.parse(R12.raw));
    expect(Object.keys(st).filter((k) => k.endsWith(":r2")).length).toBeGreaterThan(30);
    expect(tallyLine(st, VIBES)).toBe(R12.tallyLineIds);
    expect(tallyLine(st, VIBES, name)).toBe(R12.tallyLineNames);
    expect(tallyLine2(st, VIBES)).toBe(R12.tallyLine2Ids);
    expect(tallyLine2(st, VIBES, name)).toBe(R12.tallyLine2Names);
    // Round 1's own fixture still reads as it did.
    const r1 = parseStore(R1.round1.raw);
    expect(r1).toEqual(JSON.parse(R1.round1.raw));
    expect(tallyLine(r1, VIBES, name)).toBe(R1.round1.tallyLineNames);
    // Short round picks beside them move neither line nor any stored entry of rounds 1 and 2.
    let both = st;
    for (const p of shortPairs(VIBES).slice(0, 7)) both = setPick(both, p, "A");
    expect(tallyLine(both, VIBES, name)).toBe(R12.tallyLineNames);
    expect(tallyLine2(both, VIBES, name)).toBe(R12.tallyLine2Names);
    expect(tally(both, VIBES)).toEqual(tally(st, VIBES));
    expect(tally2(both, VIBES)).toEqual(tally2(st, VIBES));
    const back = parseStore(JSON.stringify(both));
    expect(back).toEqual(both);
    for (const k of Object.keys(st)) expect(back[k], k).toEqual(st[k]);
  });

  it("parseStore keeps all three shapes and drops a malformed short round entry", () => {
    const raw = JSON.stringify({
      "deepTechno:0": { newSide: "B", A: "keep" },
      "deepTechno:0:r2": { order: [3, 1, 4], best: "B" },
      "deepTechno:0:r3": { order: [4, 3], pick: "A" },
      "deepTechno:1:r3": { order: [3, 4], pick: "neither", extra: 1 },
      "deepTechno:2:r3": { order: [3, 4], pick: "C" },
      "deepHouse:0:r3": { order: [3, 3], pick: "A" },
      "deepHouse:1:r3": { order: [1, 3], pick: "A" },
      "deepHouse:2:r3": { order: [4, 3, 1], pick: "A" },
      "deepHouse:3:r3": { pick: "A" },
      "deepHouse:4:r3": "A",
      "deepHouse:r3": { order: [3, 4] },
    });
    expect(parseStore(raw)).toEqual({
      "deepTechno:0": { newSide: "B", A: "keep" },
      "deepTechno:0:r2": { order: [3, 1, 4], best: "B" },
      "deepTechno:0:r3": { order: [4, 3], pick: "A" },
      "deepTechno:1:r3": { order: [3, 4], pick: "neither" },
      "deepTechno:2:r3": { order: [3, 4] },
    });
  });
});

describe("W5: the short round's pairs (8.5)", () => {
  it("is the page's default round; LEAD_VERSION stays 3", () => {
    expect(DEFAULT_ROUND).toBe(3);
    expect(LEAD_VERSION).toBe(3);
    expect(LAB_STREAM3).toBe(7303);
  });

  it("plays the ten banded vibes, the first three of labSeeds each: 30 pairs", () => {
    const sv = shortVibes(VIBES);
    expect(sv.length).toBe(10);
    expect([...sv].sort()).toEqual([...BANDED_IDS].sort());
    expect(sv).toEqual(VIBES.filter((v) => sv.includes(v)));
    const pairs = shortPairs(VIBES);
    expect(pairs.length).toBe(30);
    expect(SHORT_SEEDS).toBe(3);
    pairs.forEach((p, i) => {
      expect(p.n).toBe(i);
      expect(p.seed, `${p.vibe} ${p.index}`).toBe(labSeeds(p.vibe)[p.index].seed);
      expect(p.index).toBeLessThan(3);
    });
    for (const v of sv) expect(pairs.filter((p) => p.vibe === v).map((p) => p.seed)).toEqual(labSeeds(v).slice(0, 3).map((s) => s.seed));
    expect(pairLabel(pairs[0], VIBES)).toBe("pair 1 of 30");
    expect(pairLabel(pairs[29], VIBES)).toBe("pair 30 of 30");
  });

  it("puts versions 3 and 4 on A and B in an order from LAB_STREAM3, the same every visit, both orders used", () => {
    const pairs = shortPairs(VIBES);
    expect(shortPairs(VIBES)).toEqual(pairs);
    for (const p of pairs) {
      expect([...p.order].sort()).toEqual([3, 4]);
      expect(p.order).toEqual(labOrders3(p.vibe)[p.index]);
      expect(sideVersion3(p.order, "A")).toBe(p.order[0]);
      expect(sideVersion3(p.order, "B")).toBe(p.order[1]);
    }
    const used = new Set(pairs.map((p) => p.order.join()));
    expect([...used].sort()).toEqual(ORDERS3.map((o) => o.join()).sort());
  });

  it("the two sides of a pair are one song but for leadVersion, with every switch setting; each validates", () => {
    for (const p of shortPairs(VIBES)) {
      const base = vibeSong(p.vibe)!;
      for (const [fwd, bright] of [[false, false], [true, false], [false, true], [true, true]] as const) {
        const a = labSong(base, vibeStart(p.vibe), p.seed, sideVersion3(p.order, "A"), fwd, bright);
        const b = labSong(base, vibeStart(p.vibe), p.seed, sideVersion3(p.order, "B"), fwd, bright);
        expect(a.song.leadVersion).toBe(p.order[0]);
        expect(b.song.leadVersion).toBe(p.order[1]);
        expect({ ...a.song, leadVersion: 0 }, p.vibe).toEqual({ ...b.song, leadVersion: 0 });
        expect(a.song.sections[a.section][a.layer].gen.seed).toBe(p.seed);
        expect(validateSong(a.song), p.vibe).toEqual([]);
      }
    }
  });

  it("each side plays 8 bars in the short round; rounds 1 and 2 play until stopped", () => {
    expect(SHORT_BARS).toBe(8);
    expect(sideBars(3)).toBe(8);
    expect(sideBars(1)).toBeNull();
    expect(sideBars(2)).toBeNull();
  });
});

describe("W5: one tap a pair, the early end, resuming (8.5)", () => {
  const pairs = shortPairs(VIBES);
  const of = (v: string, i: number) => pairs.find((p) => p.vibe === v && p.index === i)!;

  it("a tap stores the pick with its order; the same tap again clears it; another replaces it", () => {
    const p = of("deepHouse", 0);
    let st = setPick({}, p, "A");
    expect(st[seedKey3("deepHouse", 0)]).toEqual({ order: p.order, pick: "A" });
    st = setPick(st, p, "neither");
    expect(pickOf(st, p)).toBe("neither");
    st = setPick(st, p, "neither");
    expect(pickOf(st, p)).toBeUndefined();
    expect(st[seedKey3("deepHouse", 0)]).toEqual({ order: p.order });
  });

  it("a vibe whose first two pairs agree shows no third; one that splits does; one half-answered does", () => {
    const v = "deepTechno";
    const [p0, p1, p2] = [0, 1, 2].map((i) => of(v, i));
    const thirdShown = (st: LabStore) => shownPairs(st, VIBES).some((p) => p.vibe === v && p.index === 2);
    expect(shownPairs({}, VIBES).length).toBe(30);
    // Version 4 picked on both, whichever side it sat on: agree, so no third.
    let st = setPick(setPick({}, p0, sideFor(p0, 4)), p1, sideFor(p1, 4));
    expect(vibeEnded(st, v)).toBe(true);
    expect(thirdShown(st)).toBe(false);
    expect(shownPairs(st, VIBES).length).toBe(29);
    // Two Neithers agree too, and two Sames.
    for (const k of ["neither", "same"] as LabPick[]) expect(vibeEnded(setPick(setPick({}, p0, k), p1, k), v)).toBe(true);
    // The same letter on both is not the same answer when the orders differ (W5 review m4: Melodic techno, whose first
    // two pairs are drawn in opposite orders): A, A splits it; A, B agrees.
    const m = "melodicTechno";
    const [q0, q1] = [0, 1].map((i) => of(m, i));
    expect(q0.order).not.toEqual(q1.order);
    expect(vibeEnded(setPick(setPick({}, q0, "A"), q1, "A"), m)).toBe(false);
    expect(vibeEnded(setPick(setPick({}, q0, "A"), q1, "B"), m)).toBe(true);
    // A split shows the third.
    st = setPick(setPick({}, p0, sideFor(p0, 4)), p1, sideFor(p1, 3));
    expect(vibeEnded(st, v)).toBe(false);
    expect(thirdShown(st)).toBe(true);
    st = setPick(setPick({}, p0, "same"), p1, "neither");
    expect(thirdShown(st)).toBe(true);
    // Only one answered: the third is still to come.
    expect(thirdShown(setPick({}, p0, "A"))).toBe(true);
    // A third picked while split, then hidden by a change to agree, is not counted.
    st = setPick(setPick(setPick({}, p0, sideFor(p0, 4)), p1, sideFor(p1, 3)), p2, sideFor(p2, 3));
    expect(tally3(st, VIBES).byVibe[v]).toEqual({ v3: 2, v4: 1, same: 0, neither: 0 });
    st = setPick(st, p1, sideFor(p1, 4));
    expect(thirdShown(st)).toBe(false);
    expect(tally3(st, VIBES).byVibe[v]).toEqual({ v3: 0, v4: 2, same: 0, neither: 0 });
  });

  it("20 pairs when every vibe agrees early, 30 when every vibe splits", () => {
    let agree: LabStore = {};
    let split: LabStore = {};
    for (const p of pairs.filter((x) => x.index < 2)) {
      agree = setPick(agree, p, "neither");
      split = setPick(split, p, p.index === 0 ? "same" : "neither");
    }
    expect(shownPairs(agree, VIBES).length).toBe(20);
    expect(firstOpen(agree, VIBES)).toBeNull();
    expect(shownPairs(split, VIBES).length).toBe(30);
    expect(firstOpen(split, VIBES)).toEqual(pairs[2]);
  });

  it("a pick survives a reload, and the page opens at the first pair with none", () => {
    const fs = new FakeStorage();
    expect(firstOpen(loadStore(fs), VIBES)).toEqual(pairs[0]);
    let st = loadStore(fs);
    // Deep techno split (3, then 4) and Melodic techno's first pair picked; Deep techno's third left open.
    const tapped = [pairs[0], pairs[1], pairs[3]];
    for (const p of tapped) {
      st = setPick(st, p, p === pairs[0] ? sideFor(p, 3) : sideFor(p, 4));
      expect(saveStore(fs, st)).toBe(true);
    }
    const back = loadStore(fs);
    expect(back).toEqual(st);
    for (const p of tapped) expect(pickOf(back, p)).toBe(pickOf(st, p));
    expect(firstOpen(back, VIBES)).toEqual(pairs[2]);
    st = setPick(back, pairs[2], "same");
    saveStore(fs, st);
    expect(firstOpen(loadStore(fs), VIBES)).toEqual(pairs[4]);
    expect(pairLabel(firstOpen(loadStore(fs), VIBES)!, VIBES)).toBe("pair 5 of 30");
    expect(fs.writes.every((k) => k === LAB_KEY)).toBe(true);
  });
});

describe("W5: the tally's third line (8.5)", () => {
  it("unmasks each pick by its stored order, per vibe and in total", () => {
    const pairs = shortPairs(VIBES);
    const dt = pairs.filter((p) => p.vibe === "deepTechno");
    // Stored under orders opposite to today's draw: A on a stored [4, 3] is version 4, whatever today's order says.
    const st: LabStore = {
      [seedKey3("deepTechno", 0)]: { order: [4, 3], pick: "A" },
      [seedKey3("deepTechno", 1)]: { order: [3, 4], pick: "A" },
      [seedKey3("deepTechno", 2)]: { order: [3, 4], pick: "B" },
      [seedKey3("synthwave", 0)]: { order: [3, 4], pick: "neither" },
      [seedKey3("synthwave", 1)]: { order: [4, 3], pick: "same" },
      // Out of the short round: not counted.
      [seedKey3("drone", 0)]: { order: [3, 4], pick: "A" },
      [seedKey3("deepTechno", 5)]: { order: [3, 4], pick: "A" },
    };
    expect(answerOf(st[seedKey3("deepTechno", 0)] as never)).toBe("v4");
    expect(answerOf(st[seedKey3("deepTechno", 1)] as never)).toBe("v3");
    const t = tally3(st, VIBES);
    expect(t.byVibe.deepTechno).toEqual({ v3: 1, v4: 2, same: 0, neither: 0 });
    expect(t.byVibe.synthwave).toEqual({ v3: 0, v4: 0, same: 1, neither: 1 });
    expect(t.byVibe.drone).toBeUndefined();
    expect(t.total).toEqual({ v3: 1, v4: 2, same: 1, neither: 1 });
    expect(tallyLine3(st, VIBES, name)).toBe(
      `${name("deepTechno")}: v3 1, v4 2, same 0, neither 0; ${name("synthwave")}: v3 0, v4 0, same 1, neither 1; Total: v3 1, v4 2, same 1, neither 1`,
    );
    expect(tallyLine3({}, VIBES)).toBe("Total: v3 0, v4 0, same 0, neither 0");
    // A tap under today's order on an entry stored under another starts a fresh entry, not a mix.
    const p0 = dt[0];
    const other = ORDERS3.find((o) => o.join() !== p0.order.join())!;
    const mixed = setPick({ [seedKey3("deepTechno", 0)]: { order: [...other], pick: "A" } }, p0, "B");
    expect(mixed[seedKey3("deepTechno", 0)]).toEqual({ order: p0.order, pick: "B" });
    expect(pickOf({ [seedKey3("deepTechno", 0)]: { order: [...other], pick: "A" } }, p0)).toBeUndefined();
  });
});

describe("W5: Bright lead and Lead forward (8.5)", () => {
  it("both on by default in the short round, both off in rounds 1 and 2", () => {
    expect(roundDefaults(3)).toEqual({ forward: true, bright: true });
    expect(roundDefaults(2)).toEqual({ forward: false, bright: false });
    expect(roundDefaults(1)).toEqual({ forward: false, bright: false });
  });

  it("Bright lead opens the lead layer's filter to BRIGHT_CUTOFF and raises its level by BRIGHT_DB, and changes nothing else", () => {
    expect(BRIGHT_CUTOFF).toBe(0.85);
    expect(BRIGHT_DB).toBe(4);
    for (const v of VIBES) {
      const base = vibeSong(v)!;
      const before = structuredClone(base);
      const s = labSeeds(v)[0];
      for (const ver of [1, 3, 4] as const) {
        for (const fwd of [false, true]) {
          const off = labSong(base, vibeStart(v), s.seed, ver, fwd, false);
          const on = labSong(base, vibeStart(v), s.seed, ver, fwd, true);
          const was = off.song.patches[on.layer];
          const now = on.song.patches[on.layer];
          expect(now.cutoff, v).toBe(Math.max(was.cutoff, BRIGHT_CUTOFF));
          expect(now.cutoff).toBeGreaterThanOrEqual(was.cutoff);
          const want = Math.min(1, was.level * Math.pow(10, BRIGHT_DB / 20));
          expect(now.level, v).toBeCloseTo(want, 5);
          expect(now.level).toBeGreaterThan(was.level);
          const back = structuredClone(on.song);
          back.patches[on.layer] = { ...now, cutoff: was.cutoff, level: was.level };
          expect(back, v).toEqual(off.song);
          expect(validateSong(on.song), v).toEqual([]);
        }
      }
      // The vibe's own song (the jam's) is left as it was.
      expect(base, v).toEqual(before);
      expect(vibeSong(v), v).toEqual(before);
    }
    expect(brightPatch({ cutoff: 0.95, level: 0.9 })).toEqual({ cutoff: 0.95, level: 1 });
  });

  // W5 review m6: what the switches write is walk_lab's check (four toggles, storage byte for byte); this one is the save.
  it("a short round pick's save writes only groovebox.lab", () => {
    const fs = new FakeStorage();
    const ls = globalThis.localStorage as Storage | undefined;
    const p = shortPairs(VIBES)[0];
    saveStore(fs, setPick(loadStore(fs), p, "A"));
    expect(fs.writes).toEqual([LAB_KEY]);
    if (ls) expect(ls.length).toBe(0);
  });
});

describe("W5 slice b: a short round side stops after 8 bars", () => {
  const steps = (bars: number, from = 0, perBar = 16) => {
    const out: { bar: number; step: number }[] = [];
    for (let b = from; b < from + bars; b++) for (let s = 0; s < perBar; s++) out.push({ bar: b, step: s });
    return out;
  };
  it("stops on the first step of bar 9, after 8 whole bars, wherever the section starts", () => {
    for (const from of [0, 3, 17]) {
      const c = barStop(SHORT_BARS);
      const ps = steps(10, from);
      const at = ps.findIndex((p) => c.see(p));
      expect(at).toBe(8 * 16);
      expect(c.heard()).toBe(8);
    }
  });
  it("counts a one-bar section's repeats by the step wrapping", () => {
    const c = barStop(SHORT_BARS);
    const ps = Array.from({ length: 10 }, () => steps(1)).flat();
    expect(ps.findIndex((p) => c.see(p))).toBe(8 * 16);
  });
  it("does not count a position repeated within a bar, and never stops when bars is null", () => {
    const c = barStop(2);
    expect(c.see({ bar: 0, step: 0 })).toBe(false);
    expect(c.see({ bar: 0, step: 0 })).toBe(false);
    expect(c.see({ bar: 0, step: 4 })).toBe(false);
    expect(c.see({ bar: 1, step: 0 })).toBe(false);
    expect(c.see({ bar: 2, step: 0 })).toBe(true);
    const n = barStop(null);
    expect(steps(40).some((p) => n.see(p))).toBe(false);
    expect(n.heard()).toBe(40);
  });
});
