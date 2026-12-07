/**
 * S2 slice b: every way into a vibe goes through the draw (a picker tile, the vibe arrows, the dice, "Surprise me",
 * the launch), one seed per draw; the scripts' switch (FIXED_KEY) gives the fixed song instead; a drawn jam is stored
 * as drawn and comes back identical.
 */
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

// S2 review S2: the components' handlers are called as the buttons call them, without a DOM: their hooks answer as on
// a first render (state at its initial value, effects not run), so a component is a plain function of its props.
vi.mock("preact/hooks", () => ({
  useState: <T,>(init: T | (() => T)) => [typeof init === "function" ? (init as () => T)() : init, () => undefined],
  useEffect: () => undefined,
}));
import { Sequencer } from "../engine/sequencer.ts";
import { createRng } from "../music/random.ts";
import { drawVibe, rollVibe, STYLE_IDS, stepVibe, TOP_IDS, vibeSong } from "../music/styles.ts";
import { parseSong, validateSong, type Song } from "../engine/song.ts";
import { Library, MemoryKv } from "../store/library.ts";
import { BAG_KEY, drawFromBag, drawLaunch, FIXED_KEY, fixedSong, launchTake, localBagStorage, tapSeed, vibeTake, type BagStorage } from "../store/vibeBag.ts";
import type { Ctx } from "./App.tsx";
import { loadDrawn, loadVibe, stepTo, VibeControl, VibePicker } from "./vibes.tsx";

function mapStore(init: Record<string, string> = {}): BagStorage {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
}

/** A copy of what the bag and the switch keep in `store`, to work out what its next draw gives. */
function copyStore(store: BagStorage): BagStorage {
  const init: Record<string, string> = {};
  for (const k of [BAG_KEY, FIXED_KEY]) {
    const v = store.getItem(k);
    if (v !== null) init[k] = v;
  }
  return mapStore(init);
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
    engine: { pendingLoad: () => null, getSong: () => ({ style }), play: () => undefined, recordInfo: () => ({ state: "idle" }) },
    song: { style },
  } as unknown as Ctx;
  return { ctx, loaded };
}

const same = (a: Song, b: Song): boolean => JSON.stringify(a) === JSON.stringify(b);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

type Node = { type: unknown; props: Record<string, unknown> & { children?: unknown } };

/** Every element in a component's output (function components not expanded: their props are the handlers). */
function nodes(v: unknown, out: Node[] = []): Node[] {
  if (Array.isArray(v)) for (const c of v) nodes(c, out);
  else if (v && typeof v === "object" && "props" in v) {
    out.push(v as Node);
    nodes((v as Node).props.children, out);
  }
  return out;
}

const byId = (tree: Node[], id: string): Node => tree.find((n) => n.props.id === id)!;
const settle = () => new Promise((r) => setTimeout(r, 0));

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

  it("with a stored bag and the switch off, the dice and Surprise me draw from the bag in storage (review M1)", async () => {
    const store = mapStore();
    vi.stubGlobal("localStorage", store);
    expect(fixedSong()).toBe(false);
    const { ctx, loaded } = fakeCtx();
    const want: Song[] = [];
    for (const seed of [3, 4, 5, 6]) {
      const got = drawFromBag(seed, copyStore(store))!;
      want.push(drawVibe(got.id, got.roll)!);
      expect(await loadDrawn(ctx, seed % 2 === 0, seed)).toBe(true);
    }
    expect(loaded.length).toBe(4);
    loaded.forEach((l, i) => expect(same(l.doc, want[i])).toBe(true));
    // The bag moved on: four draws, four different vibes (each comes up once before any repeats).
    expect(new Set(loaded.map((l) => l.doc.style)).size).toBe(4);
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

describe("S2 review S2: the buttons go through the draw", () => {
  const T = 2_000_000_000_000;

  it("the dice, the arrows, Surprise me and a picker tile, tapped, open a draw seeded from the clock at the tap", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const store = mapStore();
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", { innerHeight: 844, addEventListener: () => undefined, removeEventListener: () => undefined });
    const { ctx, loaded } = fakeCtx("deepHouse");
    const control = nodes(VibeControl({ ctx, onOpen: () => undefined }));

    vi.setSystemTime(T);
    let got = drawFromBag(T, copyStore(store))!;
    (byId(control, "vibe-dice").props.onClick as () => void)();
    await settle();
    expect(same(loaded[0].doc, drawVibe(got.id, got.roll)!)).toBe(true);

    vi.setSystemTime(T + 10);
    (byId(control, "vibe-next").props.onClick as () => void)();
    await settle();
    expect(same(loaded[1].doc, drawVibe(stepVibe("deepHouse", 1)!, T + 10)!)).toBe(true);
    (byId(control, "vibe-prev").props.onClick as () => void)();
    await settle();
    // Same millisecond, a new seed (review M2).
    expect(same(loaded[2].doc, drawVibe(stepVibe("deepHouse", -1)!, T + 11)!)).toBe(true);

    let closed = 0;
    const picker = nodes(VibePicker({ ctx, onClose: () => void closed++ }));
    vi.setSystemTime(T + 20);
    got = drawFromBag(T + 20, copyStore(store))!;
    (byId(picker, "vibe-surprise").props.onClick as () => void)();
    await settle();
    expect(same(loaded[3].doc, drawVibe(got.id, got.roll)!)).toBe(true);

    const tile = picker.find((n) => (n.props.tile as { id?: string } | undefined)?.id === "dubTechno")!;
    vi.setSystemTime(T + 30);
    (tile.props.onPick as () => void)();
    await settle();
    expect(same(loaded[4].doc, drawVibe("dubTechno", T + 30)!)).toBe(true);
    expect(same(loaded[4].doc, vibeSong("dubTechno")!)).toBe(false);
    expect(closed).toBe(2);
  });

  it("under the switch, the same taps open the fixed song (a tile, the arrows) and the rolled song (the dice)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const store = mapStore({ [FIXED_KEY]: "1" });
    vi.stubGlobal("localStorage", store);
    vi.stubGlobal("window", { innerHeight: 844, addEventListener: () => undefined, removeEventListener: () => undefined });
    const { ctx, loaded } = fakeCtx("deepHouse");
    const control = nodes(VibeControl({ ctx, onOpen: () => undefined }));
    vi.setSystemTime(T + 1000);
    const got = drawFromBag(T + 1000, copyStore(store))!;
    (byId(control, "vibe-dice").props.onClick as () => void)();
    (byId(control, "vibe-next").props.onClick as () => void)();
    const picker = nodes(VibePicker({ ctx, onClose: () => undefined }));
    (picker.find((n) => (n.props.tile as { id?: string } | undefined)?.id === "ambient")!.props.onPick as () => void)();
    await settle();
    expect(same(loaded[0].doc, rollVibe(got.id, createRng(got.roll))!)).toBe(true);
    expect(same(loaded[1].doc, vibeSong(stepVibe("deepHouse", 1)!)!)).toBe(true);
    expect(same(loaded[2].doc, vibeSong("ambient")!)).toBe(true);
  });

  it("every tap's seed is new: the clock's, or one past the last when the clock has not moved (review M2)", () => {
    const a = tapSeed(3_000_000_000_000);
    expect(tapSeed(3_000_000_000_000)).toBe(a + 1);
    expect(tapSeed(2_999_999_999_999)).toBe(a + 2);
    expect(tapSeed(3_000_000_000_100)).toBe(3_000_000_000_100);
  });
});

describe("S2 review E3: the launch as main.tsx runs it", () => {
  it("without the switch, launchTake is a fresh take of the bag's vibe; with it, the vibe's song with key and bpm rolled", () => {
    for (const now of [11, 12, 99]) {
      const roll = drawFromBag(now, mapStore(), undefined, true)!;
      const off = launchTake(now, mapStore())!;
      expect(off.id).toBe(roll.id);
      expect(same(off.song, drawVibe(roll.id, roll.roll)!)).toBe(true);
      const on = launchTake(now, mapStore({ [FIXED_KEY]: "1" }))!;
      expect(on.id).toBe(roll.id);
      expect(same(on.song, rollVibe(roll.id, createRng(roll.roll))!)).toBe(true);
      expect(same(on.song, off.song)).toBe(false);
    }
    expect(launchTake(5, null)).not.toBeNull();
  });

  it("main.tsx launches only through launchTake, from the clock and local storage", () => {
    const main = readFileSync(new URL("../main.tsx", import.meta.url), "utf8");
    expect(main).toContain("const launch = launchTake(Date.now(), localBagStorage());");
    expect(main).not.toMatch(/drawLaunch\(|drawFromBag\(|drawVibe\(|rollVibe\(/);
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

  it("every app page any tool opens sets it before its goto (review E2: tools/*.py, #lab and files excepted)", () => {
    const dir = new URL("../../tools/", import.meta.url);
    const INIT = /^(FIXED_SONG|BAG_SEED|bag_seed\([^)]*\)(?: if \w+ else BAG_SEED)?)$/;
    const checked = new Set<string>();
    const bad: string[] = [];
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".py"))) {
      const lines = read(f).split("\n");
      lines.forEach((line, i) => {
        const g = line.match(/^(\s*).*?\b(\w+)\.goto\((.*)$/);
        if (!g || /#lab|file:\/\//.test(g[3])) return;
        const [, indent, v] = g;
        // The enclosing function: back to the first def less indented than the goto.
        let start = i - 1;
        while (start >= 0 && !(/^\s*def /.test(lines[start]) && lines[start].search(/\S/) < indent.length)) start--;
        let opened = -1;
        for (let j = i - 1; j > start; j--)
          if (new RegExp(`^\\s*${v}\\s*=.*(new_page\\(|\\.pages\\[)`).test(lines[j])) {
            opened = j;
            break;
          }
        checked.add(f);
        // A page passed in (a reload of a page opened elsewhere) carries the script it was opened with.
        if (opened < 0) return;
        const ctx = lines[opened].match(/=\s*(\w+)\.new_page\(/)?.[1];
        const owners = ctx && ctx !== "browser" ? [v, ctx] : [v];
        let ok = false;
        for (let j = start + 1; j < i; j++) {
          const m = lines[j].match(/^\s*(\w+)\.add_init_script\((.*?)\)\s*(?:#.*)?$/);
          if (m && owners.includes(m[1]) && (m[1] !== v || j > opened) && INIT.test(m[2])) ok = true;
        }
        if (!ok) bad.push(`${f}:${i + 1} ${v}.goto with no add_init_script(FIXED_SONG | BAG_SEED) on its page`);
      });
    }
    expect(bad).toEqual([]);
    for (const f of ["smoke.py", "shots.py", "driftjump.py", "cost.py", "basscheck.py", "record_long.py"]) expect(checked, f).toContain(f);
  });
});
