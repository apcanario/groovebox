/**
 * F5 review fixes S4 and S5, on the engine itself (Tone, the audio graph and the recorder faked: no audio runs). The
 * graph is a recording stand-in: every call into it is kept with its path, so the test reads what the engine asked
 * the instruments to do (attacks, bends, the expression offset), and the take's log is the engine's own.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => {
  const calls: { path: string; args: unknown[] }[] = [];
  // A stand-in for any part of the graph: any property is another stand-in, a call is kept and returns a stand-in, and
  // read as a number it is 0.
  const make = (path: string): unknown =>
    new Proxy(function () {}, {
      get: (_t, k) => {
        if (k === "then") return undefined;
        if (k === Symbol.toPrimitive || k === "valueOf") return () => 0;
        if (k === "toString") return () => path;
        if (typeof k === "symbol") return undefined;
        return make(path ? `${path}.${k}` : k);
      },
      apply: (_t, _self, args: unknown[]) => {
        calls.push({ path, args });
        return make(`${path}()`);
      },
    });
  const transport = {
    state: "stopped" as "started" | "stopped",
    ticks: 0,
    PPQ: 192,
    bpm: { value: 120, rampTo: () => undefined, setValueAtTime: () => undefined },
    start() {
      this.state = "started";
    },
    stop() {
      this.state = "stopped";
    },
    scheduleRepeat: () => 0,
  };
  const ctx = { currentTime: 0, sampleRate: 48000, rawContext: {}, latencyHint: "balanced" };
  const recorders: { settle: { resolve: (t: unknown) => void } }[] = [];
  return { calls, make, transport, ctx, recorders };
});

vi.mock("tone", () => ({
  setContext: () => undefined,
  Context: class {},
  start: async () => undefined,
  getContext: () => h.ctx,
  getTransport: () => h.transport,
  getDraw: () => ({ schedule: () => undefined }),
  now: () => h.ctx.currentTime,
}));

vi.mock("./audio.ts", () => ({ Graph: { build: async () => h.make("") } }));

vi.mock("./recorder.ts", () => ({
  MP3_KBPS: 160,
  prepareTap: async () => undefined,
  Recorder: class {
    node = {};
    bytes = 0;
    private done: Promise<unknown>;
    constructor() {
      let settle!: { resolve: (t: unknown) => void };
      this.done = new Promise((resolve) => (settle = { resolve }));
      h.recorders.push({ settle });
    }
    stop(): Promise<unknown> {
      return this.done;
    }
  },
}));

import { Engine } from "./index.ts";
import { HARMONY_GLIDE, expressionOffset, releaseSeconds } from "../music/harmony.ts";

const take = { file: {} as File, bytes: 10, seconds: 2, sampleRate: 48000 };
const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

async function ready(): Promise<Engine> {
  const e = new Engine();
  await e.init();
  return e;
}

/** The engine's own scheduler step, as Tone's clock calls it. */
const tick = (e: Engine, time: number): void => (e as unknown as { tick: (t: number) => void }).tick(time);

/** Steps (0-based) on which `inst` was asked to start a note: its `trigger` calls (a bend is not one). */
function attacks(from: number, inst: string, stepOf: number[]): number[] {
  const out: number[] = [];
  h.calls.slice(from).forEach((c, i) => {
    if (c.path === `instruments.${inst}.trigger`) out.push(stepOf[from + i]);
  });
  return [...new Set(out)];
}

beforeEach(() => {
  h.transport.state = "stopped";
  h.transport.ticks = 0;
  h.ctx.currentTime = 0;
  h.calls.length = 0;
  h.recorders.length = 0;
});

describe("F5 fixes on the engine (S4, S5)", () => {
  it("S4: a take holds exactly the harmony moves made, from the engine's own log", async () => {
    const e = await ready();
    e.play();
    e.record();
    expect(e.recordInfo().state).toBe("recording");
    e.harmony({ height: 0.6, expression: 0.5 }, { follow: { pad: true } });
    h.transport.ticks = 192;
    e.harmony(null);
    e.record();
    h.recorders[0].settle.resolve(take);
    await flush();
    const moves = (e.getLog()?.events ?? []).filter((x) => x.op === "harmony");
    expect(moves).toEqual([
      { b: 0, op: "harmony", a: [{ height: 0.6, expression: 0.5 }, { follow: { pad: true } }] },
      { b: 1, op: "harmony", a: [null] },
    ]);
  });

  it("S4: a held height adds no attack to any instrument through the engine's scheduler", async () => {
    const run = async (pad: boolean): Promise<Record<string, number[]>> => {
      h.calls.length = 0;
      h.transport.state = "stopped";
      const e = await ready();
      const song = e.getSong();
      for (const sec of song.sections) {
        for (const k of Object.keys(sec.on) as (keyof typeof sec.on)[]) sec.on[k] = true;
        sec.layer1.mode = "pad";
        sec.layer2.mode = "generative";
      }
      e.loadSong(song);
      e.play();
      if (pad) e.harmony({ height: 0.7, expression: 0.5 }, { follow: { pad: true } });
      const from = h.calls.length;
      const stepOf: number[] = [];
      for (let i = 0; i < 64; i++) {
        // The finger slides down a little mid-bar: what sounds then moves, nothing restarts.
        if (pad && i % 16 === 9) e.harmony({ height: i % 32 === 9 ? 0.3 : 0.7, expression: 0.5 });
        const before = h.calls.length;
        tick(e, i * 0.125);
        for (let k = before; k < h.calls.length; k++) stepOf[k] = i;
      }
      return Object.fromEntries(["bass", "synth", "layer1", "layer2"].map((id) => [id, attacks(from, id, stepOf)]));
    };
    const plain = await run(false);
    const held = await run(true);
    for (const id of ["bass", "synth", "layer1", "layer2"]) {
      expect(plain[id].length, id).toBeGreaterThan(0);
      expect(held[id], id).toEqual(plain[id]);
    }
    // ...and the followed chords and lead notes were moved while sounding (bends), not restarted.
    expect(h.calls.filter((c) => /^instruments\.(synth|layer1|layer2)\.bend$/.test(c.path)).length).toBeGreaterThan(0);
  });

  it("S5: release takes every followed instrument's expression home, 0 cents and gain 1, over one beat", async () => {
    const e = await ready();
    e.play();
    e.harmony({ height: 0.5, expression: 1 }, { follow: { synth: true, lead: true, arp: true, pad: true } });
    const on = h.calls.filter((c) => /^instruments\.\w+\.channel\.harmony$/.test(c.path));
    const want = expressionOffset(1);
    expect(on.map((c) => c.path).sort()).toEqual(["instruments.layer1.channel.harmony", "instruments.layer2.channel.harmony", "instruments.synth.channel.harmony"]);
    for (const c of on) expect(c.args).toEqual([want.cents, want.gain, HARMONY_GLIDE]);
    h.calls.length = 0;
    e.harmony(null);
    const off = h.calls.filter((c) => /^instruments\.\w+\.channel\.harmony$/.test(c.path));
    expect(off).toHaveLength(3);
    // One beat at the song's tempo (the channel's time constant is a quarter of it).
    const bpm = h.transport.bpm.value;
    for (const c of off) expect(c.args).toEqual([0, 1, releaseSeconds(bpm)]);
    expect(releaseSeconds(bpm)).toBe(60 / bpm);
  });

  it("S3: a chip switched off takes that instrument's expression off at once", async () => {
    const e = await ready();
    e.play();
    e.harmony({ height: 0.5, expression: 1 }, { follow: { synth: true } });
    h.calls.length = 0;
    e.harmony({ height: 0.5, expression: 1 }, { follow: { synth: false } });
    const synth = h.calls.filter((c) => c.path === "instruments.synth.channel.harmony");
    expect(synth.at(-1)?.args.slice(0, 2)).toEqual([0, 1]);
  });
});
