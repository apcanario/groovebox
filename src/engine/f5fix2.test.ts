/**
 * F5 fix (second pass): a second press of DROP during its build cancels the build, with the harmony pad held (spec
 * 8.9, 9.6, 10.4). The real engine, its scheduler driven step by step, with Tone and the audio graph faked (the
 * P10d harness).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = await vi.hoisted(async () => (await import("./fakes.testkit.ts")).fakeClock());

vi.mock("tone", () => h.tone);
vi.mock("./audio.ts", () => ({ Graph: { build: async () => h.anything } }));

import { Engine } from "./index.ts";
import { vibeSong, vibeStart } from "../music/styles.ts";

const { steps, frame } = h;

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
