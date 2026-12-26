/**
 * SU-17: a page that makes a second audio context (the first engine is dropped, another one starts) has Crush and Shifter in
 * it too. The contexts here are stand-ins with the browser's rule: a worklet node is made only in a context whose own module
 * is loaded, else NotSupportedError. The same in real Chrome: `walk_second_context` in tools/smoke.py (part `effects`).
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => {
  class FakeContext {
    currentTime = 0;
    sampleRate = 48000;
    lookAhead = 0.1;
    /** Times the effects' module was asked for, and the processors it brought. */
    asked = 0;
    processors = new Set<string>();
    made: string[] = [];
    gate: Promise<void> = Promise.resolve();
    rawContext = this;
    audioWorklet = {
      addModule: async (): Promise<void> => {
        this.asked++;
        await this.gate;
        for (const p of ["gb-crush", "gb-shift"]) this.processors.add(p);
      },
    };
    param = () => ({ value: 0, cancelScheduledValues() {}, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, cancelAndHoldAtTime() {} });
    createGain = () => ({ gain: this.param(), connect() {}, disconnect() {} });
    createAudioWorkletNode(name: string): object {
      if (!this.processors.has(name)) throw new DOMException(`the node name '${name}' is not defined in this context`, "NotSupportedError");
      this.made.push(name);
      return { connect() {}, disconnect() {}, port: { postMessage() {}, close() {} }, parameters: new Map([["bits", this.param()], ["rate", this.param()]]) };
    }
    setTimeout(): void {}
  }
  const now: { ctx: FakeContext } = { ctx: new FakeContext() };
  return { FakeContext, now };
});

vi.mock("tone", () => ({ getContext: () => h.now.ctx }));

const clock = { beatsAt: () => 0, bpm: () => 120 };
type Fx = typeof import("./fx.ts");
let fx: Fx;

/** Crush and Shifter switched on in the context of now, as an instrument's two slots. */
async function both(): Promise<void> {
  const { EFFECT_DEFS } = await import("../music/effects.ts");
  const knobs = (e: "crush" | "shifter") => [...EFFECT_DEFS[e].defaults] as [number, number, number];
  const rack = new fx.FxRackNode(clock, ["crush", "shifter"], [knobs("crush"), knobs("shifter")]);
  for (const s of rack.slots) s.setOn(true);
}

beforeEach(async () => {
  vi.resetModules(); // a fresh page
  h.now.ctx = new h.FakeContext();
  fx = await import("./fx.ts");
});
afterEach(() => vi.restoreAllMocks());

it("one context: the module loads once, and Crush and Shifter each make their node", async () => {
  await Promise.all([fx.loadFxWorklet(), fx.loadFxWorklet()]);
  await fx.loadFxWorklet();
  await both();
  expect(h.now.ctx.asked).toBe(1);
  expect(h.now.ctx.made).toEqual(["gb-crush", "gb-shift"]);
});

it("a second context after the first: it loads the module of its own, and Crush and Shifter sound in it", async () => {
  await fx.loadFxWorklet();
  await both();
  const second = new h.FakeContext();
  h.now.ctx = second;
  await fx.loadFxWorklet();
  await both();
  expect(second.asked).toBe(1);
  expect(second.made).toEqual(["gb-crush", "gb-shift"]);
});

it("a context whose module is not there yet passes the sound through, also when another one has it", async () => {
  await fx.loadFxWorklet();
  const second = new h.FakeContext();
  let open = (): void => undefined;
  second.gate = new Promise((r) => (open = r));
  h.now.ctx = second;
  const loading = fx.loadFxWorklet();
  await both(); // no error, no node
  expect(second.made).toEqual([]);
  open();
  await loading;
  await both();
  expect(second.made).toEqual(["gb-crush", "gb-shift"]);
});
