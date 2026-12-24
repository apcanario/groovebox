/**
 * GRV-1: the engines of the toolkit in src/engines/ (copies with a lock) give what the app's own code gave before them,
 * number for number. The app's old code stands here as the measure: mulberry32 as src/music/random.ts had it, and the
 * three places that worked out a frequency.
 */
import { describe, expect, it } from "vitest";
import { hz } from "./engines/pitch.js";
import { createRng, deriveSeed } from "./music/random.ts";
import { midiToHz } from "./music/scales.ts";

/** src/music/random.ts as it was on main 762b969. */
function oldRng(seed: number) {
  let a = seed >>> 0;
  const next = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (n: number) => Math.floor(next() * n),
    chance: (p: number) => next() < p,
    pick: <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)],
    clone: () => oldRng(a),
  };
}
const oldDerive = (seed: number, stream: number): number => oldRng((seed ^ Math.imul(stream + 1, 0x9e3779b1)) >>> 0).int(0x7fffffff);

describe("the engine random gives the app's numbers", () => {
  const seeds = [0, 1, 2, 7, 42, 0x7fffffff, 0x80000000, 0xffffffff, -1, -123456789, 2 ** 32 + 5, 1.9, 20261224, ...Array.from({ length: 64 }, (_, i) => Math.imul(i + 1, 0x9e3779b1))];

  it("next, for 72 seeds and 2000 numbers each, bit for bit", () => {
    for (const seed of seeds) {
      const was = oldRng(seed), now = createRng(seed);
      for (let i = 0; i < 2000; i++) expect(Object.is(now.next(), was.next()), `seed ${seed}, number ${i}`).toBe(true);
    }
  });

  it("int, chance and pick, mixed, and a clone at each hundredth call goes on with the same numbers", () => {
    const items = ["a", "b", "c", "d", "e", "f", "g"];
    for (const seed of seeds) {
      let was = oldRng(seed), now = createRng(seed);
      for (let i = 0; i < 1500; i++) {
        const kind = i % 4;
        if (kind === 0) expect(now.int(1 + (i % 97))).toBe(was.int(1 + (i % 97)));
        else if (kind === 1) expect(now.chance((i % 10) / 10)).toBe(was.chance((i % 10) / 10));
        else if (kind === 2) expect(now.pick(items)).toBe(was.pick(items));
        else expect(now.next()).toBe(was.next());
        if (i % 100 === 99) {
          const a = was.clone(), b = now.clone();
          for (let k = 0; k < 20; k++) expect(b.next()).toBe(a.next());
          if (i % 200 === 199) (was = a), (now = b); // go on with the clone: it is a whole generator
        }
      }
    }
  });

  it("a clone does not move the generator it came from", () => {
    const r = createRng(5), twin = createRng(5), c = r.clone();
    for (let i = 0; i < 50; i++) c.next();
    expect(r.next()).toBe(twin.next());
  });

  it("the derived seeds", () => {
    for (const seed of seeds) for (let stream = 0; stream < 40; stream++) expect(deriveSeed(seed, stream)).toBe(oldDerive(seed, stream));
  });
});

describe("the engine pitch gives the app's frequencies", () => {
  /** src/music/scales.ts, src/engine/index.ts and src/engine/drop.ts as they were on main 762b969. */
  const old = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);
  it("each note from -24 to 151, in steps of a hundredth of a semitone, bit for bit", () => {
    for (let c = -2400; c <= 15100; c++) {
      const midi = c / 100;
      expect(Object.is(hz(midi), old(midi)), `note ${midi}`).toBe(true);
      expect(Object.is(midiToHz(midi), old(midi)), `note ${midi}`).toBe(true);
    }
    expect(hz(69)).toBe(440);
  });
});
