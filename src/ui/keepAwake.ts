/**
 * G6: the native keep-screen-on path for the APK (spec section 2). Android's WebView has no Screen Wake Lock
 * API, so inside the Capacitor shell the screen is kept on by KeepAwakePlugin (android/.../KeepAwakePlugin.java,
 * FLAG_KEEP_SCREEN_ON, no permission). The bridge is reached through the global that Capacitor injects into the
 * page, so the web build imports nothing from Capacitor; in a browser there is no bridge. This file finds the bridge;
 * awake.ts asks for the screen, through the toolkit's engine `wake-lock` (GRV-1).
 */

/** The part of Capacitor's injected `window.Capacitor` this file uses. */
export interface NativeBridge {
  isNativePlatform?: () => boolean;
  isPluginAvailable?: (name: string) => boolean;
  nativePromise?: (plugin: string, method: string, options?: unknown) => Promise<unknown>;
}

export const KEEP_AWAKE_PLUGIN = "KeepAwake";

/** The injected bridge with `plugin` registered (KeepAwake by default), or null in a browser. */
export function nativeBridge(scope: unknown = globalThis, plugin: string = KEEP_AWAKE_PLUGIN): NativeBridge | null {
  const cap = (scope as { Capacitor?: NativeBridge } | null | undefined)?.Capacitor;
  if (!cap || typeof cap.nativePromise !== "function") return null;
  if (typeof cap.isNativePlatform === "function" && !cap.isNativePlatform()) return null;
  if (typeof cap.isPluginAvailable === "function" && !cap.isPluginAvailable(plugin)) return null;
  return cap;
}
