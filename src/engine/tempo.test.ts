/**
 * GRV-6: a tempo set again to what it is must not break Tone's clock. The tempo and the walk over the ticks are Tone's own
 * (`TickParam`, `TickSource.forEachTickBetween`); only the browser's audio parameter under them is a stand-in.
 */
import { describe, expect, it, vi } from "vitest";

const h = await vi.hoisted(async () => {
  // Tone asks the window for its AudioParam when it loads.
  class AudioParam {
    defaultValue = 0;
    minValue = -3.4e38;
    maxValue = 3.4e38;
    setValueAtTime(): void {}
    linearRampToValueAtTime(): void {}
    cancelScheduledValues(): void {}
    cancelAndHoldAtTime(): void {}
  }
  const g = globalThis as { window?: unknown };
  const before = g.window;
  g.window = { AudioParam };
  const { TickParam } = await import("../../node_modules/tone/build/esm/core/clock/TickParam.js");
  const { TickSource } = await import("../../node_modules/tone/build/esm/core/clock/TickSource.js");
  g.window = before;
  return { AudioParam, TickParam, TickSource };
});

import { glideTempo, SAME_TEMPO } from "./tempo.ts";

const SAMPLE = 1 / 48000;
type Tempo = InstanceType<typeof h.TickParam>;

/** The transport's tempo as the app starts with it: `bpm`, 192 ticks a beat. */
function tempoOf(bpm: number): Tempo {
  const context = { currentTime: 0, sampleRate: 48000, now: () => 0 };
  return new h.TickParam({ context, param: new h.AudioParam(), units: "bpm", multiplier: 192, value: bpm } as never);
}

/** The times of the ticks from `from` to `to`, in the clock's windows of 20 ms. A clock that stands still throws "hang". */
function ticks(tempo: Tempo, from: number, to: number): number[] {
  const started = { state: "started", time: 0 };
  // What the walk reads of the source; the ticks of a time before the start throw in Tone too.
  const source = {
    sampleTime: SAMPLE,
    frequency: tempo,
    _state: { get: () => started, forEachBetween: () => undefined },
    getTicksAtTime: (t: number) => {
      if (!(t >= 0)) throw new Error(`a tick at ${t} s`);
      return tempo.getTicksAtTime(t);
    },
  };
  const out: number[] = [];
  for (let t = from; t < to; t += 0.02) {
    let n = 0;
    h.TickSource.prototype.forEachTickBetween.call(source as never, t, Math.min(t + 0.02, to), (at: number) => {
      if (++n > 500) throw new Error("hang");
      // A tick on the very edge of two windows comes in both by a rounding error, at any tempo: one tick.
      if (!(at - out[out.length - 1] < 1e-9 && n === 1)) out.push(at);
    });
  }
  return out;
}

const BPMS = Array.from({ length: 121 }, (_, i) => 60 + i);
/** What goes wrong at each whole tempo, after `sets` ([seconds, bpm, glide]) from `start`. */
function faults(set: typeof glideTempo, start: (b: number) => number, sets: (b: number) => [number, number, number][]): string[] {
  const out: string[] = [];
  for (const b of BPMS) {
    for (const t0 of [1.0371, 5.1777, 34.5696, 268.8277]) {
      const tempo = tempoOf(start(b));
      for (const [dt, v, glide] of sets(b)) set(tempo, v, glide, t0 + dt);
      try {
        const got = ticks(tempo, t0 - 0.05, t0 + 0.6);
        const gap = Math.max(...got.slice(1).map((t, i) => t - got[i]));
        const least = Math.min(...got.slice(1).map((t, i) => t - got[i]));
        const tick = 60 / 192 / b;
        // A step up and back in one moment shifts the next tick by a quarter of a tick, at each tempo, in Tone too.
        if (gap > tick * 1.5 || least < tick * 0.5) out.push(`${b}: a gap`);
      } catch (e) {
        out.push(`${b}: ${(e as Error).message}`);
      }
    }
  }
  return [...new Set(out)];
}

const bare: typeof glideTempo = (tempo, bpm, seconds, now) => void tempo.rampTo(bpm, seconds, now);
/** The hands: a song of the same tempo (the lab), and one step up and back in one moment after a glide (two keys, a finger). */
const HANDS = {
  "the same tempo again": [(b: number) => b, (b: number) => [[0, b, 0.1]]],
  "a step up and back": [(b: number) => b - 1, (b: number) => [[0, b, 0.05], [0.2, b + 1, 0.05], [0.2, b, 0.05]]],
} as const satisfies Record<string, readonly [(b: number) => number, (b: number) => [number, number, number][]]>;

describe("the tempo set again to what it is", () => {
  it.each(Object.entries(HANDS))("%s: every tick comes, one time, at each whole tempo", (_, [start, sets]) => {
    expect(faults(glideTempo, start, sets)).toEqual([]);
  });

  it("Tone's bare glide breaks there: the fault this guards against", () => {
    expect(faults(bare, ...HANDS["the same tempo again"]).map((f) => f.split(":")[0])).toEqual(["66", "81", "132", "162"]);
    expect(faults(bare, ...HANDS["a step up and back"]).filter((f) => f.endsWith("hang"))).toEqual(["145: hang", "153: hang"]);
  });

  it("where the bare glide did not break, each tick stays in its place", () => {
    for (const [start, sets] of Object.values(HANDS)) {
      const broken = new Set(faults(bare, start, sets).map((f) => Number(f.split(":")[0])));
      for (const b of BPMS.filter((x) => !broken.has(x))) {
        const [was, is] = [bare, glideTempo].map((set) => {
          const tempo = tempoOf(start(b));
          for (const [dt, v, glide] of sets(b)) set(tempo, v, glide, 1.0371 + dt);
          return ticks(tempo, 1, 1.6);
        });
        expect(is.length, `${b}`).toBe(was.length);
        expect(Math.max(...is.map((t, i) => Math.abs(t - was[i]))), `${b}`).toBeLessThan(SAMPLE / 100);
      }
    }
  });

  it("the smallest step that still glides does not break the clock", () => {
    expect(faults(glideTempo, (b) => b, (b) => [[0, b + SAME_TEMPO * 1.01, 0.1]])).toEqual([]);
  });

  it("another tempo glides as before, tick for tick", () => {
    const run = (set: typeof glideTempo): number[] => {
      const tempo = tempoOf(120);
      set(tempo, 121, 0.05, 1);
      set(tempo, 124, 0.05, 1.02);
      set(tempo, 90, 0.1, 1.4);
      return ticks(tempo, 0.9, 2);
    };
    expect(run(glideTempo)).toEqual(run(bare));
  });
});
