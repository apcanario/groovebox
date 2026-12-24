/**
 * Keep the screen on while playing (spec section 2). The work is the toolkit's engine `wake-lock`
 * (src/engines/wake-lock-native.js and wake-lock.js, copies with a lock: never edited here). In a browser it takes the
 * Screen Wake Lock, and takes it again when the page comes back into view. In the APK the WebView has no such lock, so it
 * asks the shell's KeepAwakePlugin (G6, keepAwake.ts finds the bridge). This file says when, as App.tsx did before GRV-1:
 * one call for each value of "playing", and off again when a playing run ends.
 */
import { awake } from "../engines/wake-lock-native.js";
import { KEEP_AWAKE_PLUGIN, nativeBridge } from "./keepAwake.ts";

const PLUGIN = { name: KEEP_AWAKE_PLUGIN, method: "set" };

/**
 * What useWakeLock (App.tsx) does for one value of "playing" (G6 review M5): tell the phone at once, and on cleanup
 * (the next value, or unmount) let the screen sleep if this run had asked to keep it on. Returns the cleanup.
 * The shell's plugin is named only where keepAwake.ts finds a real shell with it; else the engine takes the web lock.
 * A refused or failed call is swallowed by the engine: the screen then sleeps on the phone's timeout.
 */
export function holdAwake(on: boolean, scope: unknown = globalThis): () => void {
  const plugin = nativeBridge(scope) ? PLUGIN : undefined;
  void awake(on, plugin);
  return () => {
    if (on) void awake(false, plugin);
  };
}
