/**
 * Item 170: an effect that still fades (Echo's repeats) builds a fresh copy when the fade ends. If another engine
 * started in between, that copy was made in the new context and connected to the old slot: InvalidAccessError, and
 * the second engine fell silent. The contexts here throw that error on a cross-context connect, as Chrome does.
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => {
  class FakeParam {
    value = 0;
    owner: FakeNode;
    constructor(owner: FakeNode) {
      this.owner = owner;
    }
    cancelScheduledValues() {}
    setValueAtTime() {}
    setTargetAtTime() {}
    linearRampToValueAtTime() {}
    cancelAndHoldAtTime() {}
  }
  class FakeNode {
    ctx: FakeContext;
    gain: FakeParam;
    delayTime: FakeParam;
    frequency: FakeParam;
    Q: FakeParam;
    detune: FakeParam;
    pan: FakeParam;
    constructor(ctx: FakeContext) {
      this.ctx = ctx;
      this.gain = new FakeParam(this);
      this.delayTime = new FakeParam(this);
      this.frequency = new FakeParam(this);
      this.Q = new FakeParam(this);
      this.detune = new FakeParam(this);
      this.pan = new FakeParam(this);
    }
    connect(dst: FakeNode | FakeParam) {
      const other = dst instanceof FakeParam ? dst.owner : dst;
      if (other.ctx !== this.ctx) {
        throw new DOMException("cannot connect to an AudioNode belonging to a different audio context", "InvalidAccessError");
      }
      return dst;
    }
    disconnect() {}
    start() {}
    stop() {}
  }
  class FakeContext {
    currentTime = 0;
    sampleRate = 48000;
    lookAhead = 0.1;
    rawContext = this;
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
    setTimeout(fn: () => void) {
      this.timers.push(fn);
    }
    /** Run every fade callback, including those a callback itself schedules. */
    flush() {
      for (let n = 0; n < 20 && this.timers.length; n++) {
        const batch = this.timers.splice(0);
        for (const fn of batch) fn();
      }
    }
  }
  const now: { ctx: FakeContext } = { ctx: new FakeContext() };
  return { FakeContext, now };
});

vi.mock("tone", () => ({ getContext: () => h.now.ctx }));

const clock = { beatsAt: () => 0, bpm: () => 120 };
type Fx = typeof import("./fx.ts");
let fx: Fx;

beforeEach(async () => {
  vi.resetModules();
  h.now.ctx = new h.FakeContext();
  fx = await import("./fx.ts");
});
afterEach(() => vi.restoreAllMocks());

it("Echo that still rings: a second engine in the same page starts with no error, and its slot can switch on", async () => {
  const { EFFECT_DEFS } = await import("../music/effects.ts");
  const knobs = [...EFFECT_DEFS.echo.defaults] as [number, number, number];
  const first = new fx.FxSlotNode(clock, "echo", knobs);
  first.setOn(true);
  first.setOn(false); // still ringing: the fade ends after the context changes
  const old = h.now.ctx;
  const secondCtx = new h.FakeContext();
  h.now.ctx = secondCtx;
  const errors: unknown[] = [];
  const second = new fx.FxSlotNode(clock, "echo", knobs);
  second.setOn(true);
  try {
    old.flush();
    secondCtx.flush();
    old.flush();
  } catch (err) {
    errors.push(err);
  }
  expect(errors, errors.map(String).join("; ")).toEqual([]);
  expect(second.active).toBe(true);
  expect(second.wired).toBe(true);
});
