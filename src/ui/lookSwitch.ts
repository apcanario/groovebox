/**
 * L1 slice a (spec 8.13, "The switch"): which look the app shows. A property of the phone, not of a song: stored
 * beside the Moving and Still choice (motion.ts), never in a saved jam. `#look=6` or `#look=3` in the address sets
 * it for that visit without storing it. Look 6 sets `data-look="6"` on the root, which scopes every rule of
 * src/look6.css; look 3 (Classic, spec 8.12) is the default until L4 and sets no attribute.
 */
import "../look6.tokens.css";
import "../look6.css";

export type Look = 3 | 6;

const KEY = "groovebox.look";

/** The choice stored on the phone; Classic when nothing is stored or storage is blocked. */
export function storedLook(): Look {
  try {
    return localStorage.getItem(KEY) === "6" ? 6 : 3;
  } catch {
    return 3;
  }
}

/** The look an address asks for (`#look=6`, `#look=3`), or null when it asks for none. */
export function hashLook(hash: string): Look | null {
  const m = /(?:^#|[#&])look=(3|6)(?:&|$)/.exec(hash);
  return m ? (Number(m[1]) as Look) : null;
}

/** The look of this visit: the address first, then the stored choice. */
export function currentLook(hash: string, stored: Look): Look {
  return hashLook(hash) ?? stored;
}

const listeners = new Set<() => void>();
let shown: Look = 3;
/** The theme-color look 3 ships with (index.html), read once so look 3 gets it back. */
let classicTheme: string | null = null;

/** The look on screen now. */
export function lookShown(): Look {
  return shown;
}

/** Sets the root's attribute and the browser bar's colour (the body token in look 6, index.html's in look 3). */
function apply(look: Look): void {
  shown = look;
  const root = document.documentElement;
  if (look === 6) root.dataset.look = "6";
  else delete root.dataset.look;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    if (classicTheme === null) classicTheme = meta.content;
    const body = look === 6 ? getComputedStyle(root).getPropertyValue("--body").trim() : "";
    meta.content = body || classicTheme;
  }
  for (const fn of listeners) fn();
}

/** The Mix tab's switch: stores the choice and shows it. A `#look` in the address is dropped, so the choice shows. */
export function setLook(look: Look): void {
  try {
    localStorage.setItem(KEY, String(look));
  } catch {
    // Storage blocked: the switch still acts for this visit.
  }
  if (hashLook(location.hash) !== null) history.replaceState(null, "", location.pathname + location.search);
  apply(look);
}

export function onLook(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Read at start; a `#look` typed into the address later applies too. */
export function startLook(): void {
  apply(currentLook(location.hash, storedLook()));
  window.addEventListener("hashchange", () => {
    const h = hashLook(location.hash);
    if (h !== null && h !== shown) apply(h);
  });
}

if (typeof document !== "undefined" && typeof window !== "undefined") startLook();
