/** Item 166, "High notes crackle": what Crush adds that is not the note, read from the worklet's own code. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { crushBits, crushRate } from "../music/effects.ts";
import loFi from "../styles/loFi.ts";
import { CRUSH_WORKLET } from "./crush.ts";

const SR = 48000;
const N = 16384;
type Params = Record<string, number[]>;
type Proc = { process(i: Float32Array[][], o: Float32Array[][], p: Params): boolean };

function processor(): Proc {
  let made: (new () => Proc) | undefined;
  class Base {
    port = {};
  }
  new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", CRUSH_WORKLET)(Base, (_: string, c: new () => Proc) => (made = c), SR);
  return new made!();
}

/** Lo-fi's own Crush on a sine of whole cycles in N samples near `midi`: the output after one N of settling. */
function play(midi: number, split: number, level = 0.3, rate?: number): { y: Float64Array; bin: number } {
  const [b, r] = (loFi.fx.synth as { knobs: number[] }[])[0].knobs;
  const p = processor();
  const bin = Math.round((440 * 2 ** ((midi - 69) / 12) * N) / SR);
  const y = new Float64Array(N);
  for (let at = 0; at < 2 * N; at += 128) {
    const x = Float32Array.from({ length: 128 }, (_, i) => level * Math.sin((2 * Math.PI * bin * (at + i)) / N));
    const o = new Float32Array(128);
    p.process([[x]], [[o]], { bits: [crushBits(b)], rate: [crushRate(rate ?? r)], split: [split] });
    if (at >= N) y.set(o, at - N);
  }
  return { y, bin };
}

/** The energy that is not the note itself, in dB under the whole. */
function dirt(midi: number, split: number, rate?: number): number {
  const { y, bin } = play(midi, split, 0.3, rate);
  let re = 0, im = 0, all = 0;
  for (let i = 0; i < N; i++) {
    re += y[i] * Math.cos((2 * Math.PI * bin * i) / N);
    im += y[i] * Math.sin((2 * Math.PI * bin * i) / N);
    all += y[i] * y[i];
  }
  const note = (2 * (re * re + im * im)) / N;
  return 10 * Math.log10(Math.max(1e-12, (all - note) / all));
}

describe("Crush on a pitched instrument (item 166)", () => {
  it("adds no more to a high note than to a low one: 16 dB under it or less, where the plain hold came to 1 dB", () => {
    for (const midi of [72, 76, 81, 84, 91, 96, 103]) expect(dirt(midi, 1), `note ${midi}`).toBeLessThan(-16);
    for (const midi of [81, 84, 91, 96, 103]) expect(dirt(midi, 0), `note ${midi}, the plain hold`).toBeGreaterThan(-10);
  });

  it("leaves the low and middle notes their grit, within 1 dB", () => {
    for (const midi of [36, 48, 55, 60, 67]) expect(Math.abs(dirt(midi, 1) - dirt(midi, 0)), `note ${midi}`).toBeLessThan(1);
  });

  it("still crushes with Rate turned all the way down", () => {
    for (const midi of [48, 60, 67]) expect(dirt(midi, 1, 0), `note ${midi}`).toBeGreaterThan(-20);
  });

  it("without the split (drums, bass) is the plain hold and rounding, sample for sample", () => {
    const q = 2 ** (8 - 1), step = 6000 / SR;
    const x = Float32Array.from({ length: 128 * 40 }, (_, i) => 0.7 * Math.sin(i * 0.13) + 0.2 * Math.sin(i * 1.9));
    const p = processor();
    let ph = 1, held = 0;
    for (let at = 0; at < x.length; at += 128) {
      const o = new Float32Array(128);
      p.process([[x.slice(at, at + 128)]], [[o]], { bits: [8], rate: [6000], split: [0] });
      for (let i = 0; i < 128; i++) {
        ph += step;
        if (ph >= 1) {
          ph -= Math.floor(ph);
          held = Math.round(x[at + i] * q) / q;
        }
        expect(o[i]).toBe(Math.fround(held));
      }
    }
  });

  it("is on for the Synth and the layers, and off for the drums and the bass", () => {
    const audio = readFileSync(new URL("./audio.ts", import.meta.url), "utf8");
    expect(audio).toContain('inst !== "drums" && inst !== "bass"');
    // From the rack to the slot, to each effect that the slot builds, to the worklet.
    const fx = readFileSync(new URL("./fx.ts", import.meta.url), "utf8");
    expect(fx.match(/new FxSlotNode\([^)]*, pitched\)/g)).toHaveLength(2);
    expect(fx.match(/new MAKERS\[/g)).toHaveLength(1);
    expect(fx).toContain("new MAKERS[effect](this.clock, knobs, this.pitched)");
    expect(fx).toContain("split: this.pitched ? 1 : 0");
  });
});
