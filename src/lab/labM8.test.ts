/** M8 (MELODY-SPEC 8): what must not move, round 2, Lead forward and Copy results. */
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { validateSong } from "../engine/song.ts";
import { STYLES, TOP_ORDER, vibeSong, vibeStart } from "../music/styles.ts";
import {
  LAB_KEY,
  LAB_SEEDS,
  LAB_STREAM2,
  ORDERS,
  SIDES3,
  copyText,
  hasRound2,
  labOrders,
  labSeeds,
  labSong,
  loadStore,
  parseStore,
  saveStore,
  seedKey2,
  setBest,
  setSame,
  setVerdict2,
  sideVersion2,
  tally2,
  tallyLine,
  tallyLine2,
  type LabStore,
} from "./lab.ts";

class FakeStorage {
  data = new Map<string, string>();
  getItem(k: string): string | null {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.data.set(k, v);
  }
}

const VIBES = TOP_ORDER.filter((id) => STYLES[id]);
const R2_VIBES = VIBES.filter((v) => hasRound2(STYLES[v]));
const FIX = JSON.parse(readFileSync(new URL("./fixtures/lab-r1-b2d8fc6.json", import.meta.url), "utf8")) as {
  labSeeds: Record<string, unknown>;
  round1: { raw: string; tallyLineIds: string; tallyLineNames: string };
};

describe("M8: what must not move (8.1)", () => {
  it("LAB_KEY and LAB_SEEDS are unchanged; labSeeds matches the fixture taken before the row for all fourteen vibes", () => {
    expect(LAB_KEY).toBe("groovebox.lab");
    expect(LAB_SEEDS).toBe(8);
    expect(Object.keys(FIX.labSeeds).sort()).toEqual([...VIBES].sort());
    expect(VIBES.length).toBe(14);
    for (const v of VIBES) expect(labSeeds(v), v).toEqual(FIX.labSeeds[v]);
  });

  it("a store of only round 1 entries parses to the same store and tallyLine reads as before the row", () => {
    const st = parseStore(FIX.round1.raw);
    expect(st).toEqual(JSON.parse(FIX.round1.raw));
    expect(Object.keys(st).length).toBeGreaterThan(50);
    expect(tallyLine(st, VIBES)).toBe(FIX.round1.tallyLineIds);
    expect(tallyLine(st, VIBES, (id) => STYLES[id].name)).toBe(FIX.round1.tallyLineNames);
    // Round 2 entries beside them change neither round 1's line nor its entries.
    const order = labOrders("deepTechno")[0];
    const both = setBest(setVerdict2(st, "deepTechno", 0, order, "A", "keep"), "deepTechno", 0, order, "C");
    expect(tallyLine(both, VIBES, (id) => STYLES[id].name)).toBe(FIX.round1.tallyLineNames);
    expect(parseStore(JSON.stringify(both))).toEqual(both);
  });
});

describe("M8: round 2 (8.2)", () => {
  it("Drone and Ambient have round 1 only (melody \"v3\"; Ambient since V2, MELODY-SPEC 4.9)", () => {
    expect(VIBES.filter((v) => !hasRound2(STYLES[v])).sort()).toEqual(["ambient", "drone"]);
  });

  it("the order is the same on every visit, a permutation of 1, 3 and 4, and uses all six orders across the page", () => {
    expect(LAB_STREAM2).toBe(7302);
    const seen = new Set<string>();
    for (const v of R2_VIBES) {
      const o = labOrders(v);
      expect(o.length).toBe(LAB_SEEDS);
      expect(labOrders(v)).toEqual(o);
      for (const x of o) {
        expect([...x].sort(), v).toEqual([1, 3, 4]);
        seen.add(x.join(""));
      }
    }
    expect(seen.size).toBe(6);
    expect(ORDERS.length).toBe(6);
  });

  it("the three sides of a seed play round 1's seed and are the same song but for leadVersion; each validates", () => {
    for (const v of R2_VIBES) {
      const base = vibeSong(v)!;
      labSeeds(v).forEach((s, i) => {
        const order = labOrders(v)[i];
        const songs = SIDES3.map((side) => labSong(base, vibeStart(v), s.seed, sideVersion2(order, side)));
        expect(songs.map((x) => x.song.leadVersion), v).toEqual(order);
        for (const x of songs) {
          expect(x.song.sections[x.section][x.layer].gen.seed, v).toBe(s.seed);
          expect({ ...x.song, leadVersion: 0 }, v).toEqual({ ...songs[0].song, leadVersion: 0 });
          if (i === 0) expect(validateSong(x.song), `${v} ${x.song.leadVersion}`).toEqual([]);
        }
      });
    }
  });

  it("Best holds one side per seed and tapping it again clears it", () => {
    const o = labOrders("deepHouse")[2];
    let st = setBest({}, "deepHouse", 2, o, "A");
    expect(st[seedKey2("deepHouse", 2)]).toEqual({ order: o, best: "A" });
    st = setBest(st, "deepHouse", 2, o, "C");
    expect(st[seedKey2("deepHouse", 2)]).toEqual({ order: o, best: "C" });
    st = setBest(st, "deepHouse", 2, o, "C");
    expect(st[seedKey2("deepHouse", 2)]).toEqual({ order: o });
  });

  it("Same is stored apart from the verdicts and the Best, and toggles", () => {
    const o = labOrders("ambient")[0];
    let st = setVerdict2({}, "ambient", 0, o, "B", "kill");
    st = setBest(st, "ambient", 0, o, "A");
    st = setSame(st, "ambient", 0, o);
    expect(st[seedKey2("ambient", 0)]).toEqual({ order: o, B: "kill", best: "A", same: true });
    st = setSame(st, "ambient", 0, o);
    expect(st[seedKey2("ambient", 0)]).toEqual({ order: o, B: "kill", best: "A" });
    st = setVerdict2(st, "ambient", 0, o, "B", "kill");
    expect(st[seedKey2("ambient", 0)]).toEqual({ order: o, best: "A" });
  });

  it("a round 2 entry survives a reload and the tally unmasks it by its stored order", () => {
    const fs = new FakeStorage();
    let st: LabStore = {};
    // deepTechno seed 0 under a stored order 4, 1, 3: A kept (v4), B killed (v1), Best C (v3); seed 1 Same.
    const stored = [4, 1, 3] as const;
    st = setVerdict2(st, "deepTechno", 0, [...stored], "A", "keep");
    st = setVerdict2(st, "deepTechno", 0, [...stored], "B", "kill");
    st = setBest(st, "deepTechno", 0, [...stored], "C");
    st = setSame(st, "deepTechno", 1, labOrders("deepTechno")[1]);
    const o = labOrders("melodicTechno")[3];
    st = setVerdict2(st, "melodicTechno", 3, o, "C", "keep");
    expect(saveStore(fs, st)).toBe(true);
    const back = loadStore(fs);
    expect(back).toEqual(st);
    const t = tally2(back, VIBES);
    expect(t.byVibe.deepTechno).toEqual({ v1: { kept: 0, killed: 1, best: 0 }, v3: { kept: 0, killed: 0, best: 1 }, v4: { kept: 1, killed: 0, best: 0 }, same: 1 });
    const mt = { v1: { kept: 0, killed: 0, best: 0 }, v3: { kept: 0, killed: 0, best: 0 }, v4: { kept: 0, killed: 0, best: 0 }, same: 0 };
    mt[`v${o[2]}` as "v1"].kept = 1;
    expect(t.byVibe.melodicTechno).toEqual(mt);
    expect(t.total.same).toBe(1);
    expect(t.total.v4.kept + t.total.v3.kept + t.total.v1.kept).toBe(2);
    const line = tallyLine2(back, VIBES, (id) => STYLES[id].name);
    expect(line.startsWith(`${STYLES.deepTechno.name}: v1 0 kept 1 killed 0 best, v3 0 kept 0 killed 1 best, v4 1 kept 0 killed 0 best, same 1; ${STYLES.melodicTechno.name}: `)).toBe(true);
    expect(line).toContain("Total: v1 ");
    expect(tallyLine2({}, VIBES)).toBe("Total: v1 0 kept 0 killed 0 best, v3 0 kept 0 killed 0 best, v4 0 kept 0 killed 0 best, same 0");
    // An entry given under another order than today's draw is kept and counted by its own order, not today's.
    const today = labOrders("deepTechno")[0];
    const other = ORDERS.find((x) => x.join() !== today.join())!;
    const flipped = setVerdict2({}, "deepTechno", 0, [...other], "A", "keep");
    expect(tally2(flipped, VIBES).byVibe.deepTechno[`v${other[0]}` as "v1"].kept).toBe(1);
    // A tap under today's order starts a fresh entry rather than mixing orders.
    expect(setVerdict2(flipped, "deepTechno", 0, today, "B", "kill")[seedKey2("deepTechno", 0)]).toEqual({ order: today, B: "kill" });
  });

  it("parseStore keeps both key shapes and drops a malformed entry of either", () => {
    const raw = JSON.stringify({
      "deepTechno:0": { newSide: "B", A: "keep", B: "maybe" },
      "deepTechno:1": { newSide: "C", A: "keep" },
      "deepTechno:0:r2": { order: [3, 1, 4], A: "keep", C: "nope", best: "B", same: true },
      "deepTechno:1:r2": { order: [1, 3, 3], A: "keep" },
      "deepTechno:2:r2": { order: [1, 2, 3], A: "keep" },
      "deepTechno:3:r2": { A: "keep" },
      "deepTechno:4:r2": "keep",
      "deepTechno:5:r2": { order: [4, 3, 1], best: "D", same: "yes" },
      "deepTechno:6:r3": { order: [4, 3, 1] },
      "deepTechno:r2": { order: [4, 3, 1] },
    });
    expect(parseStore(raw)).toEqual({
      "deepTechno:0": { newSide: "B", A: "keep" },
      "deepTechno:0:r2": { order: [3, 1, 4], A: "keep", best: "B", same: true },
      "deepTechno:5:r2": { order: [4, 3, 1] },
    });
  });
});

describe("M8: Lead forward (8.2)", () => {
  it("turns the Synth and the other layer off in the lab's section, and changes no level or patch field", () => {
    for (const v of VIBES) {
      const base = vibeSong(v)!;
      const s = labSeeds(v)[0];
      for (const ver of [1, 3, 4] as const) {
        const off = labSong(base, vibeStart(v), s.seed, ver);
        const on = labSong(base, vibeStart(v), s.seed, ver, true);
        const sec = on.song.sections[on.section];
        const other = on.layer === "layer1" ? "layer2" : "layer1";
        expect(sec.on.synth, v).toBe(false);
        expect(sec.on[other], v).toBe(false);
        expect(sec.on[on.layer], v).toBe(true);
        expect([on.section, on.layer], v).toEqual([off.section, off.layer]);
        const back = structuredClone(on.song);
        back.sections[on.section].on.synth = off.song.sections[off.section].on.synth;
        back.sections[on.section].on[other] = off.song.sections[off.section].on[other];
        expect(back, v).toEqual(off.song);
      }
    }
  });
});

describe("M8: Copy results (8.3)", () => {
  it("copyText returns the stored string verbatim, and {} for an empty store", () => {
    const fs = new FakeStorage();
    expect(copyText(fs)).toBe("{}");
    expect(copyText(null)).toBe("{}");
    fs.setItem(LAB_KEY, FIX.round1.raw);
    expect(copyText(fs)).toBe(FIX.round1.raw);
    const odd = '{ "deepTechno:0" : {"newSide":"A"} ,"x":1}';
    fs.setItem(LAB_KEY, odd);
    expect(copyText(fs)).toBe(odd);
    expect(copyText({ getItem: () => { throw new Error("blocked"); } })).toBe("{}");
  });
});

describe("M8: the lab imports nothing from Tone.js", () => {
  it("no file under src/lab names tone", () => {
    const dir = new URL(".", import.meta.url).pathname;
    const files = readdirSync(dir).filter((f) => /\.(ts|tsx)$/.test(f));
    expect(files).toContain("LabPage.tsx");
    for (const f of files) {
      const src = readFileSync(join(dir, f), "utf8");
      expect(/from\s+["']tone["']|import\(\s*["']tone["']\s*\)|require\(\s*["']tone["']\s*\)/.test(src), f).toBe(false);
    }
  });
});
