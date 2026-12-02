/**
 * F5 review S8, second fix pass: in the Drop, a short doubled note (a Synth stab) follows a harmony bend. The engine
 * itself, Tone, the audio graph and the recorder faked (the f5fix.engine.test.ts harness): every call into the graph is
 * kept with its path, so the test reads from that log what the engine asked the Drop's overlay to do. The overlay holds
 * nothing over the bar line here (`glideHeld` answers false), so a bend must reach the short doubling (`glideShort`).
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
        if (path === "drop.glideHeld") return false;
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

/** The engine's own scheduler step, as Tone's clock calls it. */
const tick = (e: Engine, time: number): void => (e as unknown as { tick: (t: number) => void }).tick(time);

beforeEach(() => {
  h.transport.state = "stopped";
  h.transport.ticks = 0;
  h.ctx.currentTime = 0;
  h.calls.length = 0;
  h.recorders.length = 0;
});

describe("F5 S8: the Drop's short doubling follows harmony glides (engine log)", () => {
  it("every Synth bend while the drop is on glides its doubled stab to the same notes", async () => {
    const e = new Engine();
    await e.init();
    const song = e.getSong();
    for (const sec of song.sections) sec.on.synth = true;
    e.loadSong(song);
    e.play();
    let i = 0;
    const step = (): void => {
      h.ctx.currentTime = i * 0.125;
      tick(e, i * 0.125 + 0.1);
      i++;
    };
    // Armed, then through the build to the drop (the plan the scheduler acts on; the button's Draw is faked).
    const phase = (): string => (e as unknown as { dropPlan: { phase: string } }).dropPlan.phase;
    e.drop();
    while (phase() !== "on" && i < 16 * 20) step();
    expect(phase()).toBe("on");
    const from = h.calls.length;
    e.harmony({ height: 0.7, expression: 0.5 }, { follow: { synth: true } });
    for (let k = 0; k < 64; k++) {
      // The finger moves on every other step: the stab sounding then bends.
      if (k % 2 === 1) e.harmony({ height: k % 4 === 1 ? 0.25 : 0.75, expression: 0.5 });
      step();
    }
    const calls = h.calls.slice(from);
    const bends = calls.filter((c) => c.path === "instruments.synth.bend");
    const glides = calls.filter((c) => c.path === "drop.glideShort" && c.args[0] === "synth");
    const doubled = calls.filter((c) => c.path === "drop.shortNotes" && c.args[0] === "synth");
    expect(doubled.length).toBeGreaterThan(0);
    expect(bends.length).toBeGreaterThan(0);
    // One glide of the doubling per bend, to the bend's own notes, at its time and over its glide.
    expect(glides.map((c) => c.args.slice(1))).toEqual(bends.map((c) => c.args));
  });
});
