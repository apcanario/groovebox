/**
 * S2 slice b: every way into a vibe goes through the draw (a picker tile, the vibe arrows, the dice, "Surprise me",
 * the launch), one seed per draw; the scripts' switch (FIXED_KEY) gives the fixed song instead; a drawn jam is stored
 * as drawn and comes back identical.
 */
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sequencer } from "../engine/sequencer.ts";
import { createRng } from "../music/random.ts";
import { drawVibe, rollVibe, STYLE_IDS, stepVibe, TOP_IDS, vibeSong } from "../music/styles.ts";
import { parseSong, validateSong, type Song } from "../engine/song.ts";
import { Library, MemoryKv } from "../store/library.ts";
import { drawFromBag, drawLaunch, FIXED_KEY, fixedSong, localBagStorage, vibeTake, type BagStorage } from "../store/vibeBag.ts";
import type { Ctx } from "./App.tsx";
import { loadDrawn, loadVibe, stepTo } from "./vibes.tsx";

function mapStore(init: Record<string, string> = {}): BagStorage {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
}

/** A context with only what the vibe paths use: the keeper's queue, the audio start and the engine's current vibe. */
function fakeCtx(style = "deepHouse"): { ctx: Ctx; loaded: { doc: Song; section: number }[] } {
  const loaded: { doc: Song; section: number }[] = [];
  const ctx = {
    keeper: {
      startVibeWith: (pick: () => { doc: Song; section: number } | null) => {
        const got = pick();
        if (got) loaded.push(got);
        return Promise.resolve(!!got);
      },
    },
    startAudio: () => Promise.resolve(false),
    engine: { pendingLoad: () => null, getSong: () => ({ style }), play: () => undefined },
  } as unknown as Ctx;
  return { ctx, loaded };
}

const same = (a: Song, b: Song): boolean => JSON.stringify(a) === JSON.stringify(b);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("S2: the UI paths go through the draw", () => {
  it("a picker tile opens drawVibe(id, seed), a new take for a new seed", async () => {
    for (const id of ["deepHouse", "dubTechno", "ambient"]) {
      const { ctx, loaded } = fakeCtx();
      expect(await loadVibe(ctx, id, true, 101)).toBe(true);
      expect(await loadVibe(ctx, id, true, 202)).toBe(true);
      expect(same(loaded[0].doc, drawVibe(id, 101)!)).toBe(true);
      expect(same(loaded[1].doc, drawVibe(id, 202)!)).toBe(true);
      expect(same(loaded[0].doc, vibeSong(id)!)).toBe(false);
    }
  });

  it("the arrows open a draw of the next and previous vibe", async () => {
    const { ctx, loaded } = fakeCtx("deepHouse");
    await stepTo(ctx, 1, 7);
    await stepTo(ctx, -1, 8);
    const next = stepVibe("deepHouse", 1)!;
    const prev = stepVibe("deepHouse", -1)!;
    expect(loaded[0].doc.style).toBe(next);
    expect(same(loaded[0].doc, drawVibe(next, 7)!)).toBe(true);
    expect(same(loaded[1].doc, drawVibe(prev, 8)!)).toBe(true);
  });

  it("the dice and Surprise me open a draw of the bag's vibe, from the bag's roll", async () => {
    // Without storage the bag is plain seeded random (vibeBag.ts): the dice's tap and "Surprise me" share loadDrawn.
    for (const seed of [3, 4, 5]) {
      const { ctx, loaded } = fakeCtx();
      expect(await loadDrawn(ctx, false, seed)).toBe(true);
      expect(await loadDrawn(ctx, true, seed)).toBe(true);
      const got = drawFromBag(seed, null)!;
      for (const l of loaded) expect(same(l.doc, drawVibe(got.id, got.roll)!)).toBe(true);
    }
  });

  it("the launch is a draw of the bag's vibe; two launches with different clocks differ", () => {
    const s1 = mapStore();
    const s2 = mapStore();
    const a = drawLaunch(11, s1, undefined, true)!;
    expect(TOP_IDS).toContain(a.id);
    const roll = drawFromBag(11, mapStore(), undefined, true)!.roll;
    expect(same(a.song, drawVibe(a.id, roll)!)).toBe(true);
    const b = drawLaunch(12, s2, undefined, true)!;
    expect(same(a.song, b.song)).toBe(false);
  });

  it("every way in, for every vibe, gives a song that validates", () => {
    for (const id of STYLE_IDS) expect(validateSong(vibeTake(id, 42, false))).toEqual([]);
  });
});

describe("S2: the scripts' switch", () => {
  it("reads the storage key; off without storage or without the key", () => {
    expect(fixedSong(null)).toBe(false);
    expect(fixedSong(mapStore())).toBe(false);
    expect(fixedSong(mapStore({ [FIXED_KEY]: "0" }))).toBe(false);
    expect(fixedSong(mapStore({ [FIXED_KEY]: "1" }))).toBe(true);
  });

  it("with the switch on, a tile and the arrows open the file's song and the dice, Surprise me and launch roll key and bpm only", async () => {
    vi.stubGlobal("localStorage", mapStore({ [FIXED_KEY]: "1" }));
    expect(fixedSong()).toBe(true);
    const { ctx, loaded } = fakeCtx("deepHouse");
    await loadVibe(ctx, "dubTechno", true, 1);
    await loadVibe(ctx, "dubTechno", true, 2);
    await stepTo(ctx, 1, 3);
    expect(same(loaded[0].doc, vibeSong("dubTechno")!)).toBe(true);
    expect(same(loaded[1].doc, vibeSong("dubTechno")!)).toBe(true);
    expect(same(loaded[2].doc, vibeSong(stepVibe("deepHouse", 1)!)!)).toBe(true);
    // The dice and "Surprise me": the bag in the stubbed storage, its vibe's song with key and bpm rolled (rollVibe).
    const before = mapStore({ [FIXED_KEY]: "1" });
    const want = drawFromBag(9, before)!;
    await loadDrawn(ctx, true, 9);
    expect(same(loaded[3].doc, rollVibe(want.id, createRng(want.roll))!)).toBe(true);
    // The launch (main.tsx passes fixedSong()).
    const store = mapStore();
    const launch = drawLaunch(5, store, undefined, true, true)!;
    const roll = drawFromBag(5, mapStore(), undefined, true)!.roll;
    expect(same(launch.song, rollVibe(launch.id, createRng(roll))!)).toBe(true);
  });
});

describe("S2: saved jams keep what was drawn", () => {
  it("a drawn jam saved and loaded is the same song, note for note", async () => {
    const lib = new Library(new MemoryKv());
    for (const id of ["signature", "deepHouse", "drumAndBass", "ambient"].filter((v) => STYLE_IDS.includes(v))) {
      const doc = drawVibe(id, 314)!;
      const key = await lib.create(doc);
      const back = await lib.load(key);
      expect(back).toEqual(doc);
      expect(parseSong(JSON.stringify(back))).toEqual(doc);
    }
  });
});

/** What a song plays: every step's events, applied switches, stops and retriggers, `bars` bars of each section. */
function played(song: Song, bars = 8): string {
  const out: string[] = [];
  song.sections.forEach((_, i) => {
    const seq = new Sequencer(JSON.parse(JSON.stringify(song)) as Song);
    seq.switchSection(i);
    seq.start();
    for (let k = 0; k < bars * 16; k++) out.push(JSON.stringify(seq.next()));
  });
  return out.join("\n");
}

describe("S2 slice c: a saved drawn jam reloads identical", () => {
  it("every vibe, three seeds: stored, loaded and parsed back the same song, and it plays note for note", async () => {
    const lib = new Library(new MemoryKv());
    for (const id of STYLE_IDS)
      for (const seed of [314, 2718, 16180]) {
        const doc = drawVibe(id, seed)!;
        const key = await lib.create(doc);
        const back = (await lib.load(key))!;
        expect(back, id).toEqual(doc);
        expect(parseSong(JSON.stringify(back)), id).toEqual(doc);
        if (seed === 314) expect(played(back), id).toBe(played(doc));
      }
  });

  it("a reloaded drawn jam is not redrawn: it differs from the fixed song and from another seed's take", async () => {
    const lib = new Library(new MemoryKv());
    const doc = drawVibe("deepHouse", 314)!;
    const back = (await lib.load(await lib.create(doc)))!;
    expect(same(back, vibeSong("deepHouse")!)).toBe(false);
    expect(same(back, drawVibe("deepHouse", 315)!)).toBe(false);
  });
});

describe("S2 slice c: the scripts set the switch", () => {
  const read = (f: string) => readFileSync(new URL(`../../tools/${f}`, import.meta.url), "utf8");

  it("FIXED_SONG in tools/shots.py writes the app's key with \"1\", and BAG_SEED carries it", () => {
    const shots = read("shots.py");
    expect(shots).toContain(`FIXED_SONG = "try { localStorage.setItem('${FIXED_KEY}', '1'); } catch (e) {}"`);
    expect(shots).toMatch(/return \(FIXED_SONG \+ "\\n" \+ "try \{ if \(!localStorage\.getItem\('groovebox\.vibeBag'\)\)/);
    // The string the scripts run turns the switch on as the app reads it.
    const store = mapStore();
    vi.stubGlobal("localStorage", store);
    new Function(`localStorage.setItem('${FIXED_KEY}', '1');`)();
    expect(fixedSong(localBagStorage())).toBe(true);
  });

  it("every app page the smoke, the shots and driftjump open sets it (FIXED_SONG, BAG_SEED or bag_seed)", () => {
    for (const f of ["smoke.py", "shots.py", "driftjump.py"]) {
      const calls = [...read(f).matchAll(/add_init_script\((.*?)\)\s*(?:#.*)?$/gm)].map((m) => m[1]);
      expect(calls.length, f).toBeGreaterThan(0);
      for (const c of calls) expect(c, f).toMatch(/^(FIXED_SONG|BAG_SEED|bag_seed\(launch\) if launch else BAG_SEED)$/);
    }
  });
});
