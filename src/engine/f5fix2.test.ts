/**
 * F5 fix (second pass): a second press of DROP during its build cancels the build, with the harmony pad held (spec
 * 8.9, 9.6, 10.4). The real engine, its scheduler driven step by step, with Tone and the audio graph faked (the
 * P10d harness).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => {
  const anything: unknown = new Proxy(function () {}, {
    get: (_t, k) => (k === "then" ? undefined : k === Symbol.toPrimitive ? () => 0 : anything),
    apply: () => anything,
  });
  const tick: { fn: ((time: number) => void) | null } = { fn: null };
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
    scheduleRepeat: (fn: (time: number) => void) => {
      tick.fn = fn;
      return 0;
    },
  };
  const ctx = { currentTime: 0, sampleRate: 48000, rawContext: {}, latencyHint: "balanced" };
  const draw: (() => void)[] = [];
  return { anything, transport, ctx, tick, draw };
});

vi.mock("tone", () => ({
  setContext: () => undefined,
  Context: class {},
  start: async () => undefined,
  getContext: () => h.ctx,
  getTransport: () => h.transport,
  getDraw: () => ({ schedule: (fn: () => void) => void h.draw.push(fn) }),
  now: () => h.ctx.currentTime,
}));

vi.mock("./audio.ts", () => ({ Graph: { build: async () => h.anything } }));

import { Engine } from "./index.ts";
import { vibeSong, vibeStart } from "../music/styles.ts";

/** The scheduler's callback, `n` steps, a lookahead ahead of the clock; what it hands the screen waits in `h.draw`. */
function steps(n: number): void {
  for (let i = 0; i < n; i++) {
    h.ctx.currentTime += 0.125;
    h.tick.fn!(h.ctx.currentTime + 0.1);
  }
}
function frame(): void {
  for (const fn of h.draw.splice(0)) fn();
}

beforeEach(() => {
  h.transport.state = "stopped";
  h.ctx.currentTime = 0;
  h.draw.length = 0;
});

/** Steps (drawn as they go) until the heard position is on a bar line (step 0), then one more. */
function toBarLine(e: Engine): void {
  for (let k = 0; k < 64; k++) {
    steps(1);
    frame();
    if (e.position().step === 0) break;
  }
  expect(e.position().step).toBe(0);
  steps(1);
  frame();
}

describe("DROP pressed again during its build cancels it (F5 second fix, spec 8.9)", () => {
  for (const held of [false, true]) {
    it(`the build ends on the next bar line${held ? " with the harmony pad held" : ""}`, async () => {
      const e = new Engine();
      await e.init();
      e.loadSong(vibeSong("deepHouse")!, vibeStart("deepHouse"));
      e.play();
      steps(4);
      frame();
      if (held) e.harmony({ height: 0.8, expression: 0.5 });
      e.drop();
      expect(e.dropShown().intent).toBe("on");
      toBarLine(e);
      expect(e.dropShown().phase).toBe("build");
      expect(e.dropRecipe().build).toBeGreaterThan(1);
      // A bar into the build, DROP again: a cancel waits for the next bar line, the pad still held.
      steps(5);
      frame();
      e.drop();
      expect(e.dropShown().intent).toBe("cancel");
      if (held) expect(e.harmonyState().pos).not.toBeNull();
      toBarLine(e);
      expect(e.dropShown().phase).toBe("off");
      expect(e.dropShown().intent).toBe("none");
      // Through the build's length and more: it never falls.
      for (let k = 0; k < e.dropRecipe().build * 16 + 16; k++) {
        steps(1);
        frame();
        expect(e.dropShown().phase).toBe("off");
      }
    });
  }
});
