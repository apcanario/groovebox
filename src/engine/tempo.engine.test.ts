/** GRV-6: each place where the engine moves the tempo goes the safe way (`tempo.ts`): the tempo it has already is never glided to. */
import { expect, it, vi } from "vitest";

const h = await vi.hoisted(async () => (await import("./fakes.testkit.ts")).fakeClock());
vi.mock("tone", () => h.tone);
vi.mock("./audio.ts", () => ({ Graph: { build: async () => h.anything } }));

import { Engine } from "./index.ts";
import { vibeSong } from "../music/styles.ts";

it("the dial and a loaded song glide to another tempo, and set the one that is there", async () => {
  const e = new Engine();
  await e.init();
  const at = { bpm: 120 };
  const glides: number[] = [];
  Object.assign(h.transport.bpm, {
    getValueAtTime: () => at.bpm,
    rampTo: (v: number) => void (glides.push(v), (at.bpm = v)),
    setValueAtTime: (v: number) => void (at.bpm = v),
  });
  const song = { ...vibeSong("deepHouse")!, bpm: 145 };
  e.loadSong(song);
  e.loadSong(song);
  e.bpm = 145;
  expect(glides).toEqual([145]);
  e.bpm = 146;
  e.bpm = 146;
  e.bpm = 145;
  expect(glides).toEqual([145, 146, 145]);
  expect(at.bpm).toBe(145);
});
