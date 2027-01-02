/**
 * Item 184: each of the 12 effects fades out while the page changes its audio context. Item 170 repaired this for
 * Echo alone; the effects with an Lfo (mods.ts) still built nodes in the new context. The contexts here throw on a
 * connect between two contexts, as Chrome does, and count the nodes made in them.
 */
import { beforeEach, expect, it, vi } from "vitest";
import { EFFECT_DEFS } from "../music/effects.ts";

const h = vi.hoisted(() => {
  class FakeParam {
    value = 0;
    constructor(readonly ctx: FakeContext) {}
    cancelScheduledValues() {}
    setValueAtTime() {}
    setTargetAtTime() {}
    linearRampToValueAtTime() {}
    cancelAndHoldAtTime() {}
  }
  class FakeNode {
    gain: FakeParam;
    delayTime: FakeParam;
    frequency: FakeParam;
    Q: FakeParam;
    detune: FakeParam;
    pan: FakeParam;
    offset: FakeParam;
    constructor(readonly ctx: FakeContext) {
      ctx.made++;
      this.gain = new FakeParam(ctx);
      this.delayTime = new FakeParam(ctx);
      this.frequency = new FakeParam(ctx);
      this.Q = new FakeParam(ctx);
      this.detune = new FakeParam(ctx);
      this.pan = new FakeParam(ctx);
      this.offset = new FakeParam(ctx);
    }
    connect(to: FakeNode | FakeParam) {
      if (to.ctx !== this.ctx) throw new DOMException("cannot connect to an AudioNode belonging to a different audio context", "InvalidAccessError");
      return to;
    }
    disconnect() {}
    setPeriodicWave() {}
    start() {}
    stop() {}
  }
  class FakeContext {
    currentTime = 0;
    sampleRate = 48000;
    lookAhead = 0.1;
    rawContext = this;
    /** Nodes made in this context. */
    made = 0;
    timers: Array<() => void> = [];
    createGain = () => new FakeNode(this);
    createDelay = () => new FakeNode(this);
    createChannelMerger = () => new FakeNode(this);
    createChannelSplitter = () => new FakeNode(this);
    createBiquadFilter = () => new FakeNode(this);
    createWaveShaper = () => new FakeNode(this);
    createStereoPanner = () => new FakeNode(this);
    createOscillator = () => new FakeNode(this);
    createConstantSource = () => new FakeNode(this);
    createPeriodicWave = () => ({});
    setTimeout(fn: () => void) {
      this.timers.push(fn);
    }
    /** Run each fade callback, and those that a callback schedules. */
    flush() {
      for (let n = 0; n < 20 && this.timers.length; n++) for (const fn of this.timers.splice(0)) fn();
    }
  }
  const now: { ctx: FakeContext } = { ctx: new FakeContext() };
  return { FakeContext, now };
});

vi.mock("tone", () => ({ getContext: () => h.now.ctx }));

const clock = { beatsAt: () => 0, bpm: () => 120 };
const IDS = Object.keys(EFFECT_DEFS) as Array<keyof typeof EFFECT_DEFS>;
let fx: typeof import("./fx.ts");

beforeEach(async () => {
  vi.resetModules();
  h.now.ctx = new h.FakeContext();
  fx = await import("./fx.ts");
});

it("the list below holds all 12 effects", () => {
  expect(IDS).toHaveLength(12);
});

it.each(IDS)("%s: a fade that ends after a second engine starts builds its fresh copy in the old context", (id) => {
  const slot = new fx.FxSlotNode(clock, id, [...EFFECT_DEFS[id].defaults] as [number, number, number]);
  slot.setOn(true);
  slot.setOn(false);
  const old = h.now.ctx;
  const second = new h.FakeContext();
  h.now.ctx = second;
  const before = old.made;
  for (let n = 0; n < 3; n++) {
    old.flush();
    second.flush(); // a fade of two steps (Echo) puts its second step on the page's current context
  }
  expect(old.made).toBeGreaterThan(before); // the fresh copy was built
  expect(second.made).toBe(0); // and no part of it in the new context
  expect(slot.wired).toBe(false);
});
