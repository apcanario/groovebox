import { describe, expect, it } from "vitest";
import { validateSong } from "../engine/song.ts";
import { STYLES, TOP_ORDER, vibeSong, vibeStart } from "../music/styles.ts";
import { LEAD_VERSION } from "../music/leadPlanned.ts";
import {
  LAB_KEY,
  LAB_SEEDS,
  labSeeds,
  labSong,
  loadStore,
  parseStore,
  reachFrom,
  saveStore,
  setVerdict,
  sideVersion,
  tally,
  tallyLine,
  type LabStore,
  type SeedVerdicts,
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

describe("lab A/B assignment", () => {
  it("lists all fourteen top vibes", () => {
    expect(VIBES.length).toBe(14);
  });

  it("each of the fourteen has its own lead profile (\"Own profile\"), and the lab's lead plays the profile's style (F4)", () => {
    for (const v of VIBES) {
      const lp = STYLES[v].lead;
      expect(lp, v).toBeDefined();
      const s = labSeeds(v)[0];
      const b = labSong(vibeSong(v)!, vibeStart(v), s.seed, LEAD_VERSION);
      expect(b.song.sections[b.section][b.layer].gen.style, v).toBe(lp!.style);
    }
  });

  it("draws 8 seeds per vibe, the same every time, both orders used", () => {
    const sides = new Set<string>();
    for (const v of VIBES) {
      const a = labSeeds(v);
      expect(a.length).toBe(LAB_SEEDS);
      expect(labSeeds(v)).toEqual(a);
      expect(new Set(a.map((s) => s.seed)).size).toBe(LAB_SEEDS);
      for (const s of a) sides.add(s.newSide);
    }
    expect([...sides].sort()).toEqual(["A", "B"]);
    expect(labSeeds("deepTechno")).not.toEqual(labSeeds("deepHouse"));
  });

  it("puts the new planner on newSide and the old on the other", () => {
    expect(sideVersion({ newSide: "A" }, "A")).toBe(LEAD_VERSION);
    expect(sideVersion({ newSide: "A" }, "B")).toBe(1);
    expect(sideVersion({ newSide: "B" }, "B")).toBe(LEAD_VERSION);
    expect(sideVersion({ newSide: "B" }, "A")).toBe(1);
  });

  it("plays both planners on the same patch, a lead in Lead mode on in the section, a valid song", () => {
    for (const v of VIBES) {
      const base = vibeSong(v)!;
      const s = labSeeds(v)[0];
      const a = labSong(base, vibeStart(v), s.seed, 1);
      const b = labSong(base, vibeStart(v), s.seed, LEAD_VERSION);
      expect(a.song.leadVersion, v).toBe(1);
      expect(b.song.leadVersion, v).toBe(LEAD_VERSION);
      expect({ ...a.song, leadVersion: 0, name: "" }, v).toEqual({ ...b.song, leadVersion: 0, name: "" });
      const sec = a.song.sections[a.section];
      expect(sec[a.layer].mode, v).toBe("generative");
      expect(sec.on[a.layer], v).toBe(true);
      expect(sec[a.layer].gen.seed, v).toBe(s.seed);
      expect(validateSong(a.song), v).toEqual([]);
      // The vibe's own song is left as it was.
      expect(base.leadVersion, v).not.toBe(1);
    }
  });
});

describe("lab tally", () => {
  const seedsOf = (v: string) => labSeeds(v);
  const fill = (): LabStore => {
    let st: LabStore = {};
    const d = seedsOf("deepTechno");
    const other = (s: "A" | "B") => (s === "A" ? "B" : "A");
    // Seed 0: new kept, old killed. Seed 1: new killed. Seed 2: old kept.
    st = setVerdict(st, "deepTechno", 0, d[0], d[0].newSide, "keep");
    st = setVerdict(st, "deepTechno", 0, d[0], other(d[0].newSide), "kill");
    st = setVerdict(st, "deepTechno", 1, d[1], d[1].newSide, "kill");
    st = setVerdict(st, "deepTechno", 2, d[2], other(d[2].newSide), "keep");
    const h = seedsOf("ambient");
    st = setVerdict(st, "ambient", 3, h[3], h[3].newSide, "keep");
    return st;
  };

  it("unmasks each verdict by its stored order", () => {
    const st = fill();
    const t = tally(st, VIBES);
    expect(t.byVibe.deepTechno).toEqual({ newKept: 1, newKilled: 1, oldKept: 1, oldKilled: 1 });
    expect(t.byVibe.ambient).toEqual({ newKept: 1, newKilled: 0, oldKept: 0, oldKilled: 0 });
    expect(t.total).toEqual({ newKept: 2, newKilled: 1, oldKept: 1, oldKilled: 1 });
    // A stored order is believed over the current draw: the same side, given under the other order, counts the other way.
    const flipped: LabStore = { "deepTechno:0": { newSide: "A", A: "keep" }, "deepTechno:1": { newSide: "B", A: "keep" } };
    expect(tally(flipped, VIBES).byVibe.deepTechno).toEqual({ newKept: 1, newKilled: 0, oldKept: 1, oldKilled: 0 });
  });

  it("reads out per vibe in order, then the total", () => {
    const line = tallyLine(fill(), VIBES, (id) => STYLES[id].name);
    expect(line).toBe(
      `${STYLES.deepTechno.name}: new 1 kept 1 killed, old 1 kept 1 killed; ${STYLES.ambient.name}: new 1 kept 0 killed, old 0 kept 0 killed; ` +
        "Total: new 2 kept 1 killed, old 1 kept 1 killed",
    );
    expect(tallyLine({}, VIBES)).toBe("Total: new 0 kept 0 killed, old 0 kept 0 killed");
  });

  it("clears a verdict tapped twice and changes it on the other tap", () => {
    const d = seedsOf("deepHouse")[0];
    let st = setVerdict({}, "deepHouse", 0, d, "A", "keep");
    expect(st["deepHouse:0"]).toEqual({ newSide: d.newSide, A: "keep" });
    st = setVerdict(st, "deepHouse", 0, d, "A", "kill");
    expect((st["deepHouse:0"] as SeedVerdicts).A).toBe("kill");
    st = setVerdict(st, "deepHouse", 0, d, "A", "kill");
    expect((st["deepHouse:0"] as SeedVerdicts).A).toBeUndefined();
  });

  it("survives a reload from storage", () => {
    const fs = new FakeStorage();
    const st = fill();
    expect(saveStore(fs, st)).toBe(true);
    const back = loadStore(fs);
    expect(back).toEqual(st);
    expect(tallyLine(back, VIBES)).toBe(tallyLine(st, VIBES));
  });

  it("reads a corrupt or missing value as an empty store, and drops bad entries", () => {
    const fs = new FakeStorage();
    expect(loadStore(fs)).toEqual({});
    for (const bad of ["{not json", "[]", "null", "42", '"x"']) {
      fs.setItem(LAB_KEY, bad);
      expect(loadStore(fs), bad).toEqual({});
    }
    fs.setItem(
      LAB_KEY,
      JSON.stringify({
        "deepTechno:0": { newSide: "B", A: "keep", B: "maybe" },
        "deepTechno:1": { newSide: "C", A: "keep" },
        "bad key": { newSide: "A", A: "keep" },
        "ambient:2": "keep",
      }),
    );
    expect(loadStore(fs)).toEqual({ "deepTechno:0": { newSide: "B", A: "keep" } });
    expect(parseStore(null)).toEqual({});
    const throwing = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
    };
    expect(loadStore(throwing)).toEqual({});
    expect(saveStore(throwing, fill())).toBe(false);
    expect(saveStore(null, fill())).toBe(false);
  });
});

describe("lab reach test", () => {
  it("measures from the bottom corner of its side", () => {
    expect(reachFrom("left", 300, 400, 1000, 800)).toBe(500);
    expect(reachFrom("right", 700, 400, 1000, 800)).toBe(500);
    expect(reachFrom("left", 0, 800, 1000, 800)).toBe(0);
  });
});
