/**
 * A tap by any finger on any button (spec 9.6; F5 slice d, and fault 1 of tests/front/README.md).
 *
 * The browser makes a click only from a touch that is alone: the first finger, with no second one on the glass before it
 * lifts. So a second finger on a tab, a chip or Play did nothing while the first held a pad, and two thumbs that overlap
 * lost both taps. This file listens one time, on the document, and gives a button the click that the browser does not make:
 * when the finger lifts, where it came down (12 px of play). A touch that is alone, the mouse and the keys keep the click of
 * the browser. A control with its own pointer handlers (dial, pad, punch pad, Follow, Latch) has no click handler, so a click
 * more does nothing there.
 */
import { LOOK } from "../look.ts";

const SLOP = 12; // px that a finger that taps may move
const ECHO = 700; // ms in which a click of the browser for the same tap is dropped
/** A button of the app, or a link that a theme put in an empty place: the way back has no other handler either. */
const KEY = "button, [data-slot] a";
/** What takes a tap: a button, and the shade of a sheet where the sheet does not cover it. */
const SHADE = "dialog.shade";

interface Press {
  el: HTMLElement;
  x: number;
  y: number;
  /** The first finger, and how many touches there had been when it came down: the browser clicks when none came after it. */
  first: boolean;
  touch: number;
}

/** Listen on the document. Gives back stop(). */
export function tapsByAnyFinger(root: Document): () => void {
  const presses = new Map<number, Press>();
  const acted = new WeakMap<Element, number>();
  let touches = 0;
  const off = new AbortController();
  const hear = <K extends "pointerdown" | "pointermove" | "pointerup" | "pointercancel" | "click">(type: K, fn: (e: DocumentEventMap[K]) => void): void =>
    root.addEventListener(type, fn, { capture: type !== "pointerup", signal: off.signal });

  hear("pointerdown", (e) => {
    const at = e.target as Element;
    const el = at.closest<HTMLElement>(KEY) ?? (at.matches(SHADE) ? (at as HTMLElement) : null);
    if (el) acted.delete(el); // a new press: its click is no echo of the tap before
    if (e.pointerType === "mouse") return;
    touches++;
    presses.delete(e.pointerId);
    // A button is one thing to press: a second finger on the same one is not heard.
    if (!el || [...presses.values()].some((p) => p.el === el)) return;
    presses.set(e.pointerId, { el, x: e.clientX, y: e.clientY, first: e.isPrimary, touch: touches });
  });
  hear("pointermove", (e) => {
    const p = presses.get(e.pointerId);
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > SLOP) presses.delete(e.pointerId);
  });
  hear("pointercancel", (e) => void presses.delete(e.pointerId));
  // After the handlers of the button itself: a hold ends its timer first (useLongPress).
  hear("pointerup", (e) => {
    const p = presses.get(e.pointerId);
    presses.delete(e.pointerId);
    if (!p || (p.first && p.touch === touches) || !p.el.isConnected) return;
    // A sheet that opened over the button while the finger was down has the screen now.
    const r = p.el.getBoundingClientRect();
    const shade = p.el.matches(SHADE);
    const top = root.elementFromPoint(shade ? p.x : r.left + r.width / 2, shade ? p.y : r.top + r.height / 2);
    if (!p.el.contains(top)) return;
    acted.set(p.el, e.timeStamp);
    p.el.click(); // a disabled button makes none
  });
  hear("click", (e) => {
    const el = e.isTrusted && (e.target as Element).closest(`${KEY}, ${SHADE}`);
    const at = el ? acted.get(el) : undefined;
    if (!el || at === undefined) return;
    acted.delete(el);
    if (e.timeStamp - at > ECHO || e.detail === 0) return; // detail 0: a key or a screen reader, not an echo
    e.preventDefault();
    e.stopImmediatePropagation();
  });
  return () => off.abort();
}

/**
 * No tap is lost after a quick stroke or a swipe (GRV-3). A finger that leaves the glass while it still moves is a throw for
 * the browser, also where nothing scrolls, and the next tap, on any button, then gives no click. So the page says at each
 * move that it uses the way of the finger itself. The `ref` of the shell, and of the reach box of the lab.
 * - From the first px: with two fingers down the browser asks one time, and after a move that is let through it listens no
 *   more. A finger that trembles still taps: alone on the glass, the browser keeps its first px for itself.
 * - On the touched element too: a chord change or a second finger can take it out of the page, and its touches go with it.
 * - Not in the songs list, which scrolls, and not in a text field, where a finger moves the cursor.
 */
export const noThrows = (el: HTMLElement | null): void => {
  el?.addEventListener("touchstart", (e) => e.target?.addEventListener("touchmove", ownWay as EventListener, { passive: false }), { passive: true });
  el?.addEventListener("touchmove", ownWay, { passive: false });
};
const SCROLLS = [".songlist", "input", ".chips.all", LOOK.scrolls].filter(Boolean).join();
const ownWay = (e: TouchEvent): void => {
  if (e.cancelable && !(e.target as Element).closest(SCROLLS)) e.preventDefault();
};

/** What a hand can press. */
const CONTROL = `button, a, input, [data-part], [role="slider"], ${SHADE}`;
const TWICE = 350; // ms in which a second tap still means what was there before
const NEAR = 24; // px that the two taps may lie apart

/**
 * A double tap does one thing (`guard` of src/look.ts). A tap can open a sheet, close one or change the view, and then the second
 * tap falls on what came under the finger. So a press that comes at once, at the same place, where another control
 * stands now, is not heard, with all that belongs to it. Where the same control still stands, both taps count.
 */
export function guardSecondTap(root: Document): () => void {
  let last: { el: Element | null; x: number; y: number; at: number } | null = null;
  let deaf: number | null = null;
  const off = new AbortController();
  const drop = (e: Event): void => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const control = (x: number, y: number): Element | null => root.elementFromPoint(x, y)?.closest(CONTROL) ?? null;
  const hear = (types: string[], fn: (e: PointerEvent) => void): void => {
    for (const t of types) window.addEventListener(t, fn as EventListener, { capture: true, passive: false, signal: off.signal });
  };
  hear(["pointerdown"], (e) => {
    deaf = null;
    if (last && e.timeStamp - last.at < TWICE && Math.hypot(e.clientX - last.x, e.clientY - last.y) < NEAR && control(last.x, last.y) !== last.el) {
      deaf = e.pointerId;
      drop(e);
    } else last = { el: control(e.clientX, e.clientY), x: e.clientX, y: e.clientY, at: Infinity };
  });
  hear(["pointerup"], (e) => {
    if (deaf === e.pointerId) drop(e);
    else if (last) last.at = e.timeStamp;
  });
  hear(["pointermove"], (e) => void (deaf === e.pointerId && drop(e)));
  hear(["pointercancel"], (e) => {
    if (deaf === e.pointerId) drop(e);
    else last = null; // a scroll: it was no tap
  });
  hear(["click"], (e) => {
    if (deaf === null || !e.isTrusted || e.detail === 0) return; // a key is no second tap
    deaf = null;
    drop(e);
  });
  return () => off.abort();
}
