import { describe, expect, it } from "vitest";
import source from "./keepAwake.ts?raw";
import { KEEP_AWAKE_PLUGIN, nativeBridge, type NativeBridge } from "./keepAwake.ts";

function fake(opts: { native?: boolean; plugin?: boolean } = {}) {
  const calls: unknown[][] = [];
  const cap: NativeBridge = {
    isNativePlatform: () => opts.native ?? true,
    isPluginAvailable: (n) => (opts.plugin ?? true) && n === KEEP_AWAKE_PLUGIN,
    nativePromise: (p, m, o) => {
      calls.push([p, m, o]);
      return Promise.resolve({});
    },
  };
  return { cap, calls };
}

describe("native keep-awake bridge (G6, spec section 2)", () => {
  it("finds no bridge in a browser", () => {
    expect(nativeBridge({})).toBeNull();
    expect(nativeBridge(null)).toBeNull();
    expect(nativeBridge({ Capacitor: {} })).toBeNull();
  });

  it("finds the shell that has the plugin", () => {
    const { cap } = fake();
    expect(nativeBridge({ Capacitor: cap })).toBe(cap);
  });

  it("ignores a Capacitor web shim or a shell without the plugin", () => {
    expect(nativeBridge({ Capacitor: fake({ native: false }).cap })).toBeNull();
    expect(nativeBridge({ Capacitor: fake({ plugin: false }).cap })).toBeNull();
  });

  it("imports nothing: no Capacitor, no Tone in the web build", () => {
    expect(source).not.toMatch(/^\s*import\s/m);
  });
});
