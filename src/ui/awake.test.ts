/**
 * The screen lock while playing (spec section 2; G6, and GRV-1: the toolkit's engine `wake-lock` does the work). These are
 * the cases that keepAwake.test.ts held for the app's own code before GRV-1, now on the path that App.tsx takes.
 */
import { afterEach, describe, expect, it } from "vitest";
import { holdAwake } from "./awake.ts";
import { KEEP_AWAKE_PLUGIN, type NativeBridge } from "./keepAwake.ts";

const scope = globalThis as { Capacitor?: NativeBridge };

function shell(opts: { native?: boolean; plugin?: boolean; fail?: "reject" | "throw" } = {}) {
  const calls: unknown[][] = [];
  const cap: NativeBridge = {
    isNativePlatform: () => opts.native ?? true,
    isPluginAvailable: (n) => (opts.plugin ?? true) && n === KEEP_AWAKE_PLUGIN,
    nativePromise: (p, m, o) => {
      calls.push([p, m, o]);
      if (opts.fail === "throw") throw new Error("bridge gone");
      return opts.fail === "reject" ? Promise.reject(new Error("refused")) : Promise.resolve({});
    },
  };
  scope.Capacitor = cap;
  return { cap, calls };
}

/** A browser's Screen Wake Lock, written down. */
function browserLock() {
  const said: string[] = [];
  const wakeLock = {
    request: async (kind: string) => {
      said.push(`on ${kind}`);
      const lock = { released: false, release: async () => void ((lock.released = true), said.push("off")) };
      return lock;
    },
  };
  Object.defineProperty(globalThis, "navigator", { value: { wakeLock }, configurable: true });
  return said;
}
const turn = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

afterEach(() => {
  delete scope.Capacitor;
  Object.defineProperty(globalThis, "navigator", { value: undefined, configurable: true });
});

describe("the screen lock while playing (G6, GRV-1)", () => {
  it("asks the shell to keep the screen on while playing and lets it sleep on stop", () => {
    const { calls } = shell();
    holdAwake(true)();
    expect(calls).toEqual([
      ["KeepAwake", "set", { on: true }],
      ["KeepAwake", "set", { on: false }],
    ]);
  });

  it("swallows a refused or broken call", async () => {
    shell({ fail: "reject" });
    expect(() => holdAwake(true)).not.toThrow();
    await turn();
    shell({ fail: "throw" });
    expect(() => holdAwake(true)()).not.toThrow();
    await turn();
  });

  it("the native side: off on mount, on with Play, off again with Stop and on unmount (G6 review M5)", () => {
    const { calls } = shell();
    // Mount, stopped: the shell is told off; that run's cleanup sends nothing more.
    const mount = holdAwake(false);
    expect(calls).toEqual([["KeepAwake", "set", { on: false }]]);
    mount();
    expect(calls).toHaveLength(1);
    // Play: on. Stop: the play run's cleanup lets the screen sleep, then the stopped run sends off.
    const play = holdAwake(true);
    play();
    const stopped = holdAwake(false);
    expect(calls.slice(1)).toEqual([
      ["KeepAwake", "set", { on: true }],
      ["KeepAwake", "set", { on: false }],
      ["KeepAwake", "set", { on: false }],
    ]);
    stopped();
    // Unmount while playing: off.
    calls.length = 0;
    holdAwake(true)();
    expect(calls).toEqual([
      ["KeepAwake", "set", { on: true }],
      ["KeepAwake", "set", { on: false }],
    ]);
  });

  it("a Capacitor web shim or a shell without the plugin gets no call: the browser's lock is asked", async () => {
    for (const opts of [{ native: false }, { plugin: false }]) {
      const { calls } = shell(opts);
      const said = browserLock();
      const release = holdAwake(true);
      await turn();
      release();
      await turn();
      expect(calls).toEqual([]);
      expect(said).toEqual(["on screen", "off"]);
    }
  });

  it("in a browser: the lock while playing, given back at stop, nothing when stopped", async () => {
    const said = browserLock();
    holdAwake(false)();
    await turn();
    expect(said).toEqual([]);
    const release = holdAwake(true);
    await turn();
    expect(said).toEqual(["on screen"]);
    release();
    holdAwake(false);
    await turn();
    expect(said).toEqual(["on screen", "off"]);
  });

  it("where there is no wake lock at all it does nothing, and does not throw", async () => {
    expect(() => holdAwake(true)()).not.toThrow();
    await turn();
  });
});
