/**
 * Test-only fakes for the tests that drive the real `Engine`: Tone, the audio graph and the recorder are stand-ins, so
 * no audio runs. A test takes them inside `vi.hoisted` and hands them to its own `vi.mock` calls.
 */

/** Any property is the same proxy again (0 as a number): stands in for the audio graph. */
const anything: unknown = new Proxy(function () {}, {
  get: (_t, k) => (k === "then" ? undefined : k === Symbol.toPrimitive ? () => 0 : anything),
  apply: () => anything,
});

/**
 * Tone's clock: `tone` is the module mock. The transport keeps the engine's scheduler callback in `tick`, and Draw keeps
 * what the engine hands it in `draw` until `frame` runs it, as the screen's frame does.
 */
export function fakeClock<R = unknown>(rawContext = {} as R) {
  const tick: { fn: ((time: number) => void) | null } = { fn: null };
  const transport = {
    state: "stopped" as "started" | "stopped",
    ticks: 0,
    PPQ: 192,
    bpm: { value: 120, getValueAtTime: () => 120, setRampPoint: () => undefined, rampTo: () => undefined, setValueAtTime: () => undefined },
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
  const ctx = { currentTime: 0, sampleRate: 48000, rawContext, latencyHint: "balanced" };
  const draw: (() => void)[] = [];
  const tone = {
    setContext: () => undefined,
    Context: class {},
    start: async () => undefined,
    getContext: () => ctx,
    getTransport: () => transport,
    getDraw: () => ({ schedule: (fn: () => void) => void draw.push(fn) }),
    now: () => ctx.currentTime,
  };
  /** The scheduler's callback, `n` steps, a lookahead ahead of the clock. */
  const steps = (n: number): void => {
    for (let i = 0; i < n; i++) {
      ctx.currentTime += 0.125;
      tick.fn!(ctx.currentTime + 0.1);
    }
  };
  /** The screen's frame: run what Draw holds. */
  const frame = (): void => {
    for (const fn of draw.splice(0)) fn();
  };
  return { anything, transport, ctx, tick, draw, tone, steps, frame };
}

/**
 * A graph that records: every call into it is kept in `calls` with its path. Any property is another stand-in, a call
 * returns a stand-in (or the value `answers` names for its path), and read as a number it is 0.
 */
export function loggedGraph(answers: Record<string, unknown> = {}) {
  const calls: { path: string; args: unknown[] }[] = [];
  const make = (path: string): unknown =>
    new Proxy(function () {}, {
      get: (_t, k) => {
        if (k === "then") return undefined;
        if (k === Symbol.toPrimitive || k === "valueOf") return () => 0;
        if (k === "toString") return () => path;
        if (typeof k === "symbol") return undefined;
        return make(path ? `${path}.${k}` : k);
      },
      apply: (_t, _self, args: unknown[]) => {
        calls.push({ path, args });
        if (path in answers) return answers[path];
        return make(`${path}()`);
      },
    });
  return { calls, make };
}

/** The recorder module: each `Recorder` made is kept in `recorders`, its `stop()` pending until the test settles it. */
export function fakeRecorder() {
  const recorders: { settle: { resolve: (t: unknown) => void } }[] = [];
  const recorder = {
    MP3_KBPS: 160,
    prepareTap: async () => undefined,
    Recorder: class {
      node = {};
      bytes = 0;
      private done: Promise<unknown>;
      constructor() {
        let settle!: { resolve: (t: unknown) => void };
        this.done = new Promise((resolve) => (settle = { resolve }));
        recorders.push({ settle });
      }
      stop(): Promise<unknown> {
        return this.done;
      }
    },
  };
  return { recorders, recorder };
}
