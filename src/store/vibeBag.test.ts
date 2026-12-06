/** F1 (spec 10.1, 10.2): the launch bag of top vibes and the launch draw. */
import { describe, expect, it } from "vitest";
import { LIMITS, validateSong } from "../engine/song.ts";
import { NOTE_NAMES } from "../music/scales.ts";
import { STYLES, TOP_FOURTEEN, TOP_IDS, vibeBpmRange } from "../music/styles.ts";
import { BAG_KEY, drawFromBag, drawLaunch, type BagStorage } from "./vibeBag.ts";

class MapStorage implements BagStorage {
  data = new Map<string, string>();
  getItem(k: string): string | null {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.data.set(k, v);
  }
}

const TOP_NAMES = [
  "Deep techno",
  "Melodic techno",
  "Minimal techno",
  "Dub techno",
  "Deep house",
  "Progressive",
  "Drum and bass",
  "2-step",
  "Breakbeat",
  "Lo-fi",
  "Ambient",
  "Drone",
  "Downtempo",
  "Synthwave",
];

describe("top vibes (spec 10.2)", () => {
  it("are the fourteen the spec names, marked top: true in their files", () => {
    expect(TOP_FOURTEEN.map((id) => STYLES[id].name).sort()).toEqual([...TOP_NAMES].sort());
  });

  it("come in spec 10.2's order, the picker's top group order (F1 review M2)", () => {
    expect(TOP_FOURTEEN.map((id) => STYLES[id].name)).toEqual(TOP_NAMES);
  });

  it("each has a bpm range inside the app's limits that holds its own bpm, plus or minus 2 by default", () => {
    for (const id of TOP_FOURTEEN) {
      const def = STYLES[id];
      const [lo, hi] = vibeBpmRange(def);
      expect(lo, id).toBeGreaterThanOrEqual(LIMITS.bpm[0]);
      expect(hi, id).toBeLessThanOrEqual(LIMITS.bpm[1]);
      expect(lo <= def.bpm && def.bpm <= hi, id).toBe(true);
      if (!def.bpmRange) expect([lo, hi], id).toEqual([def.bpm - 2, def.bpm + 2]);
    }
  });
});

describe("the launch bag (spec 10.1)", () => {
  it("F7: the bag holds the fifteen top vibes, Signature first in its order", () => {
    expect(TOP_IDS).toHaveLength(15);
    expect(STYLES[TOP_IDS[0]].signature).toBe(true);
    expect(TOP_IDS.slice(1)).toEqual(TOP_FOURTEEN);
  });

  it("15 draws from a fresh bag give 15 different vibes, Signature among them, and the 16th differs from the 15th", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const store = new MapStorage();
      const got = Array.from({ length: 16 }, (_, i) => drawFromBag(seed * 7919 + i, store)!.id);
      expect(new Set(got.slice(0, 15)).size, `seed ${seed}`).toBe(15);
      expect([...got.slice(0, 15)].sort()).toEqual([...TOP_IDS].sort());
      expect(got[15], `seed ${seed}`).not.toBe(got[14]);
    }
  });

  it("every bag after the first also holds each vibe once and never opens on the last draw", () => {
    const store = new MapStorage();
    const got = Array.from({ length: 15 * 6 }, () => drawFromBag(42, store)!.id);
    for (let b = 0; b < 6; b++) expect(new Set(got.slice(b * 15, b * 15 + 15)).size).toBe(15);
    for (let i = 1; i < got.length; i++) expect(got[i]).not.toBe(got[i - 1]);
  });

  it("15 launches from a fresh bag (the default list, the fifteen the app launches from) give 15 different vibes and the 16th differs from the 15th", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const store = new MapStorage();
      const got = Array.from({ length: 16 }, (_, i) => drawFromBag(seed * 31 + i, store, undefined, true)!.id);
      expect(new Set(got.slice(0, 15)).size, `seed ${seed}`).toBe(15);
      expect(got[15], `seed ${seed}`).not.toBe(got[14]);
    }
  });

  it("F1 review S4: a dice draw between two launches never lets the next launch repeat the last launch's vibe", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const store = new MapStorage();
      // 15 launches empty the bag; the last of them is X.
      let x = "";
      for (let i = 0; i < 15; i++) x = drawFromBag(seed * 13 + i, store, undefined, true)!.id;
      expect(JSON.parse(store.getItem(BAG_KEY)!).bag, `seed ${seed}`).toEqual([]);
      // The dice refills the bag (X allowed in it, just not first) and draws once.
      const dice = drawFromBag(seed, store)!.id;
      expect(dice, `seed ${seed}`).not.toBe(x);
      expect(drawFromBag(seed, store, undefined, true)!.id, `seed ${seed}`).not.toBe(x);
    }
    // The same after any number of dice draws: the next launch is never the last launch's vibe.
    for (let seed = 1; seed <= 50; seed++) {
      const store = new MapStorage();
      const x = drawFromBag(seed, store, undefined, true)!.id;
      for (let d = 0; d < seed % 20; d++) drawFromBag(seed + d, store);
      expect(drawFromBag(seed, store, undefined, true)!.id, `seed ${seed}`).not.toBe(x);
    }
  });

  it("a launch that skips the last launch's vibe leaves it in the bag for a later draw", () => {
    const store = new MapStorage();
    store.setItem(BAG_KEY, JSON.stringify({ seed: 3, bag: ["drone", "ambient"], last: "loFi", lastLaunch: "drone" }));
    expect(drawFromBag(1, store, undefined, true)!.id).toBe("ambient");
    expect(JSON.parse(store.getItem(BAG_KEY)!)).toMatchObject({ bag: ["drone"], last: "ambient", lastLaunch: "ambient" });
    expect(drawFromBag(1, store)!.id).toBe("drone");
    expect(JSON.parse(store.getItem(BAG_KEY)!).lastLaunch).toBe("ambient");
  });

  it("is kept in storage: the same storage goes on with the same bag, whatever seed the launch passes", () => {
    const a = new MapStorage();
    const b = new MapStorage();
    drawFromBag(5, a);
    drawFromBag(5, b);
    expect(drawFromBag(111, a)).toEqual(drawFromBag(999, b));
    expect(JSON.parse(a.getItem(BAG_KEY)!).bag).toHaveLength(13);
  });

  it("is seeded only: the same seed and storage draw the same vibes", () => {
    const run = () => {
      const s = new MapStorage();
      return Array.from({ length: 20 }, () => drawFromBag(77, s)!.id);
    };
    expect(run()).toEqual(run());
  });

  it("without storage the draw is plain seeded random over the top vibes", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 400; seed++) {
      const got = drawFromBag(seed, null)!;
      expect(TOP_IDS).toContain(got.id);
      expect(drawFromBag(seed, null)).toEqual(got);
      seen.add(got.id);
    }
    expect(seen.size).toBe(TOP_IDS.length);
  });

  it("broken or refusing storage still draws a top vibe; a stale id leaves the bag", () => {
    const bad = new MapStorage();
    bad.setItem(BAG_KEY, "{not json");
    expect(TOP_IDS).toContain(drawFromBag(3, bad)!.id);
    const refusing: BagStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(TOP_IDS).toContain(drawFromBag(3, refusing)!.id);
    const stale = new MapStorage();
    stale.setItem(BAG_KEY, JSON.stringify({ seed: 9, bag: ["gone"], last: null }));
    expect(TOP_IDS).toContain(drawFromBag(3, stale)!.id);
  });
});

describe("the launch draw (spec 10.1)", () => {
  it("rolls a key and a whole bpm inside the vibe's range, and the song still loads", () => {
    const keys = new Set<string>();
    const bpms = new Map<string, Set<number>>();
    for (let seed = 0; seed < 600; seed++) {
      const got = drawLaunch(seed, null)!;
      const [lo, hi] = vibeBpmRange(STYLES[got.id]);
      expect(got.song.style).toBe(got.id);
      expect(NOTE_NAMES).toContain(got.song.key);
      expect(Number.isInteger(got.song.bpm)).toBe(true);
      expect(got.song.bpm, got.id).toBeGreaterThanOrEqual(lo);
      expect(got.song.bpm, got.id).toBeLessThanOrEqual(hi);
      expect(got.song.mood).toBe(STYLES[got.id].mood);
      expect(validateSong(got.song), got.id).toEqual([]);
      keys.add(got.song.key);
      bpms.set(got.id, (bpms.get(got.id) ?? new Set()).add(got.song.bpm));
    }
    expect(keys.size).toBe(NOTE_NAMES.length);
    // One vibe does not open the same twice: its bpm varies across draws.
    for (const id of TOP_IDS) expect(bpms.get(id)?.size ?? 0, id).toBeGreaterThan(1);
  });

  it("uses the bag when there is storage", () => {
    const s = new MapStorage();
    const ids = Array.from({ length: 15 }, () => drawLaunch(8, s)!.id);
    expect(new Set(ids).size).toBe(15);
  });

  it("through the bag too, rolls the key from the twelve and the bpm inside the vibe's range", () => {
    const s = new MapStorage();
    for (let i = 0; i < 15 * 4; i++) {
      const got = drawLaunch(8, s)!;
      const [lo, hi] = vibeBpmRange(STYLES[got.id]);
      expect(NOTE_NAMES, got.id).toContain(got.song.key);
      expect(Number.isInteger(got.song.bpm) && got.song.bpm >= lo && got.song.bpm <= hi, `${got.id} ${got.song.bpm}`).toBe(true);
    }
  });
});
