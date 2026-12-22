/**
 * F5 review S8, second fix pass: in the Drop, a short doubled note (a Synth stab) follows a harmony bend. The engine
 * itself, Tone, the audio graph and the recorder faked (the f5fix.engine.test.ts harness): every call into the graph is
 * kept with its path, so the test reads from that log what the engine asked the Drop's overlay to do. The overlay holds
 * nothing over the bar line here (`glideHeld` answers false), so a bend must reach the short doubling (`glideShort`).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = await vi.hoisted(async () => {
  const { fakeClock, fakeRecorder, loggedGraph } = await import("./fakes.testkit.ts");
  return { ...fakeClock(), ...loggedGraph({ "drop.glideHeld": false }), ...fakeRecorder() };
});

vi.mock("tone", () => h.tone);
vi.mock("./audio.ts", () => ({ Graph: { build: async () => h.make("") } }));
vi.mock("./recorder.ts", () => h.recorder);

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
