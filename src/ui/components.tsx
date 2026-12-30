/** Reusable controls: Dial, XYPad, SendBar, Toggle, and the drag and long-press hooks. No hover states. */
import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { LOOK } from "../look.ts";
import { Icon, iconThing, type IconThing } from "./icons.tsx";
import { chipPage, dragValue, fraction } from "./logic.ts";

type PE = PointerEvent & { currentTarget: HTMLElement };

/** What a part of the library tells the app (`partchange`), and the ref of the part. */
function usePart<T>(fn: (detail: T) => void) {
  const ref = useRef<HTMLDivElement | null>(null);
  const now = useRef(fn);
  now.current = fn;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const heard = (e: Event): void => {
      if (e.target === el) now.current((e as CustomEvent<T>).detail); // not a part in it: the event rises
    };
    el.addEventListener("partchange", heard);
    return () => el.removeEventListener("partchange", heard);
  }, []);
  return ref;
}

/** The last thing a hand did was a key: only then a control that gets the focus shows its ring. */
let keyed = false;
if (typeof document !== "undefined") for (const type of ["keydown", "pointerdown"]) document.addEventListener(type, () => (keyed = type === "keydown"), true);

/** `data-ring` on a control whose focus is on a range that no eye sees: a ring after a key, none after a finger. */
function ring(e: Event): void {
  const part = (e.currentTarget as HTMLElement).closest("[data-part], .dialline")!;
  if (e.type === "blur") part.removeAttribute("data-ring");
  else if (keyed) part.setAttribute("data-ring", "");
}
const RING = { onFocus: ring, onBlur: ring };

/** For a surface: with a tap handler it is a target of the browser's touch adjustment, so a finger near its edge stays on it
 * and is not moved onto the button beside it (G7). */
const noop = (): void => {};

export interface DialRangeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  /** None: the range counts in hundredths of the way, so that a screen reader has a step of one hundredth. */
  step?: number;
  /** The value in words. */
  text?: string;
  about?: string;
  /** The way of the finger from one end to the other: px, or the height of the control itself. */
  way?: string;
  onChange: (v: number) => void;
}

/** The range that has the value of a dial or a line for the keys and for a screen reader. No eye sees it. */
function useRange({ label, value, min, max, step = 0, text, about, onChange }: DialRangeProps) {
  const real = (v: number): number => (step ? v : min + (v / 100) * (max - min));
  const keys = useSliderKeys(value, min, max, onChange, step);
  const held = useRef(false); // Ctrl, Alt or Meta: not our key, and the range must not take it either
  return (
    <input
      type="range"
      class="axis"
      data-el="input"
      min={step ? min : 0}
      max={step ? max : 100}
      step={step || "any"}
      value={step ? value : fraction(value, min, max) * 100}
      aria-label={label}
      aria-valuetext={text}
      aria-description={about}
      onInput={(e) => {
        if (held.current) e.currentTarget.value = String(step ? value : fraction(value, min, max) * 100);
        else onChange(real(Number(e.currentTarget.value)));
      }}
      {...keys}
      onKeyDown={(e) => {
        ring(e);
        held.current = e.ctrlKey || e.metaKey || e.altKey;
        if (held.current) setTimeout(() => (held.current = false));
        if (e.key === "Delete" || e.key === "Backspace") e.preventDefault(); // the library sets a standard value on these
        keys.onKeyDown(e);
      }}
      {...RING}
    />
  );
}

/**
 * GRV-2c (item 154): dial, tempo and fader are the `dial` of the toolkit's behaviour library (src/lib/instruments/dial.js, a
 * copy with a lock). Up raises, down lowers, from anywhere on it and from the value that it has, also outside it. The
 * library hears the fingers and tells the app, the app draws and has the keys (`data-controlled`), and the feel is that of
 * grv: the first px counts and a tap changes nothing (`data-plain`), a second finger takes it (`data-last`).
 *
 * Gives back what the control takes, and its last child: the surface that the finger is on, over all of it, and the range
 * that has the value for the keys and for a screen reader. No eye sees them. What the control shows of its name and value is
 * hidden from a screen reader.
 */
export function useDial({ label, value, min, max, step = 0, text, about, way, onChange }: DialRangeProps) {
  const real = (v: number): number => (step ? v : min + (v / 100) * (max - min));
  const told = useRef(NaN);
  const ref = usePart<{ value: number }>((d) => {
    if (d.value === told.current) return; // a finger that goes to the side: what another hand set meanwhile stays
    told.current = d.value;
    onChange(real(d.value));
  });
  const range = (
    <div class="surface" data-el="surface" onClick={noop}>
      {useRange({ label, value, min, max, step, text, about, onChange })}
    </div>
  );
  return [{ ref, onPointerDown: () => void (told.current = NaN), "data-part": "dial", "data-controlled": "", "data-plain": "", "data-last": "", "data-way": way }, range] as const;
}

/**
 * Long-press (500 ms, finger held still) on an element; a short tap calls `onTap`. A press that fired the long action does
 * not also tap. A tap by a finger that is not alone on the glass comes as a click too (tap.ts). A key has no hold, so
 * Shift+Enter, the menu key and Shift+F10 do what the hold does (GRV-2, fault 5).
 */
export function useLongPress(onTap: () => void, onLong: () => void, ms = 500) {
  const timer = useRef<number | null>(null);
  const fired = useRef(false);
  const origin = useRef<[number, number]>([0, 0]);
  const clear = (): void => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  return {
    "aria-keyshortcuts": "Shift+Enter",
    onPointerDown(e: PointerEvent) {
      fired.current = false;
      origin.current = [e.clientX, e.clientY];
      clear();
      timer.current = window.setTimeout(() => {
        fired.current = true;
        timer.current = null;
        onLong();
      }, ms);
    },
    onPointerMove(e: PointerEvent) {
      const [x, y] = origin.current;
      if (Math.hypot(e.clientX - x, e.clientY - y) > 12) clear();
    },
    onPointerUp: clear,
    onPointerCancel: clear,
    onPointerLeave: clear,
    onKeyDown(e: KeyboardEvent) {
      fired.current = false; // a hold whose lift made no click (a phone makes none) does not eat the next key
      if (!((e.key === "Enter" && e.shiftKey) || e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey))) return;
      e.preventDefault(); // no click from this Enter
      if (!e.repeat) onLong();
    },
    onClick() {
      if (fired.current) {
        fired.current = false;
        return;
      }
      clear();
      onTap();
    },
    onContextMenu(e: Event) {
      e.preventDefault();
    },
  };
}

/**
 * The keys of a value that a finger drags (GRV-2, fault 4): the arrows go one step, or a hundredth of the way; Page Up and
 * Page Down a tenth; Home and End to the ends. The app may round what it is given, so a row of key presses goes on from
 * where the last one asked to be, as long as the value shown is that one, rounded.
 */
export function useSliderKeys(value: number, min: number, max: number, onChange: (v: number) => void, step = 0) {
  const asked = useRef(value);
  return {
    tabIndex: 0,
    onKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const one = step || (max - min) / 100;
      const ten = Math.max(one, (max - min) / 10);
      const way: Record<string, number> = { ArrowUp: one, ArrowRight: one, ArrowDown: -one, ArrowLeft: -one, PageUp: ten, PageDown: -ten, Home: min - max, End: max - min };
      const by = way[e.key];
      if (by === undefined) return;
      e.preventDefault();
      const from = Math.abs(asked.current - value) <= one ? asked.current : value;
      const to = dragValue(Math.max(min, Math.min(max, from + by)), 0, min, max, step);
      asked.current = to;
      if (to !== value) onChange(to);
    },
  };
}

// ---- Dial -------------------------------------------------------------------------

/** The centre of the dial's drawing. */
const C = 39;
const pt = (a: number, r: number): [number, number] => [C + r * Math.cos((a * Math.PI) / 180), C + r * Math.sin((a * Math.PI) / 180)];
/** A short radial line at angle `a` from radius r0 to r1. */
function tick(a: number, r0: number, r1: number): string {
  const [x0, y0] = pt(a, r0);
  const [x1, y1] = pt(a, r1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}L${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

export interface DialProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Text under the cap; defaults to the value as 0..100. */
  display?: string;
  onChange: (v: number) => void;
  id?: string;
  /** The name under the dial when it is more than its label's words (an instrument's icon and name). */
  name?: ComponentChildren;
  /** Drawn dimmed: the dial still turns, but nothing hears it now (F2 review M6: Tune while Root is on). */
  dim?: boolean;
}

/**
 * A large dial turned by dragging up and down from anywhere on it, never by tracing a circle. Drawn as
 * spec 8.12 says (DialFace): a flat cap with a pointer, the value and the name under it.
 */
export function Dial({ label, value, min, max, step = 0, display, onChange, id, name, dim }: DialProps) {
  const f = fraction(value, min, max);
  const text = display ?? String(Math.round(f * 100));
  // One of the two for the whole life of the page, so the hooks keep their order.
  if (LOOK.dials === "line") return <DialLine {...{ label, value, min, max, step, text, onChange, id, name, dim }} />;
  const [part, range] = useDial({ label, value, min, max, step, text, about: dim ? "Not heard now" : undefined, onChange });
  return (
    <div {...part} class={dim ? "dial dim" : "dial"} data-dial={id ?? label.toLowerCase()} data-value={value}>
      <DialFace f={f} text={text} label={name ?? label} />
      {range}
    </div>
  );
}

/**
 * The same value as a line, for a theme (`dials: "line"` of src/look.ts): the name, the value, and a track that a finger draws
 * along, from the value that it has. The first px counts and a tap changes nothing, as on the dial.
 */
function DialLine({ label, value, min, max, step = 0, text, onChange, id, name, dim }: DialProps & { text: string }) {
  const drag = useRef<{ id: number; x: number; from: number; wide: number } | null>(null);
  const range = useRange({ label, value, min, max, step, text, about: dim ? "Not heard now" : undefined, onChange });
  const lift = (e: PE): void => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };
  return (
    <div
      class={`dialline${dim ? " dim" : ""}`}
      data-dial={id ?? label.toLowerCase()}
      data-value={value}
      style={{ "--at": fraction(value, min, max) }}
      onPointerDown={(e: PE) => {
        if (drag.current) return; // the finger that has it keeps it
        e.currentTarget.setPointerCapture(e.pointerId);
        const wide = e.currentTarget.querySelector(".trk")!.getBoundingClientRect().width;
        drag.current = { id: e.pointerId, x: e.clientX, from: value, wide: wide || 1 };
      }}
      onPointerMove={(e: PE) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const to = d.from + ((e.clientX - d.x) / d.wide) * (max - min);
        const next = dragValue(Math.max(min, Math.min(max, to)), 0, min, max, step);
        if (next !== value) onChange(next);
      }}
      onPointerUp={lift}
      onPointerCancel={lift}
      onClick={noop}
    >
      {range}
      <label aria-hidden="true">{name ?? label}</label>
      <b class="val" aria-hidden="true">
        {text}
      </b>
      <i class="trk" aria-hidden="true">
        <i class="fill" />
        <i class="thumb" />
      </i>
    </div>
  );
}

/** The dial (spec 8.12): eleven ticks outside the cap, the first, middle and last longer. */
const CAP = 26;
// Bundle 23 player E1: the ticks stand 2.5 units off the rim, 6.5 long for the first, middle and last and 4.5 for the
// rest, and the drawing is cut to what it holds (VIEW: no room under the cap, where no tick is), so the cap fills
// more of the knob: about 42 px in a phone's 88 px dial row (Pedro's note 8), with the XY pad's room kept.
/** The drawing: 68 x 62 units around the cap and its ticks (the knob's aspect ratio in src/style.css). */
const VIEW = "5 3 68 62";
export const TICKS11 = Array.from({ length: 11 }, (_, i) => tick(135 + 27 * i, CAP + 2.5, CAP + (i % 5 === 0 ? 9 : 7))).join("");

/**
 * What a dial draws (no hooks, so a test can read its markup; spec 8.12): a flat round cap, an orange pointer line from
 * near the rim toward the centre, eleven ticks outside the cap; the value under the cap and the name under the value.
 */
export function DialFace({ f, text, label }: { f: number; text: string; label: ComponentChildren }) {
  return (
    <>
      <div class="knob">
        <svg viewBox={VIEW} aria-hidden="true">
          <path d={TICKS11} class="ticks" />
          <circle cx={C} cy={C} r={CAP} class="cap" />
          <path d={tick(135 + 270 * f, CAP - 5, CAP - 17)} class="pointer" />
        </svg>
        {/* T3 (spec 9.5): where a punch pad or the filter LFO moves this dial now; shown by the motion loop only. */}
        <i class="ghost" aria-hidden="true" />
      </div>
      <div class="val" aria-hidden="true">
        {text}
      </div>
      <label aria-hidden="true">{label}</label>
    </>
  );
}

// ---- XY pad -------------------------------------------------------------------------

export interface XYPadProps {
  x: number;
  y: number;
  onChange: (x: number, y: number) => void;
  xLabel: string;
  yLabel: string;
  readout?: string;
  id?: string;
}

/** How many fingers the library follows on one pad. The last one that came down has the pad, so more than two are a spare. */
const PAD_FINGERS = [0, 1, 2, 3, 4];

/**
 * Filter cutoff (x) and resonance (y), both 0..1. Acts at once while the finger moves.
 *
 * GRV-2: the `touch-pad` of the toolkit's behaviour library (src/lib/instruments/touch-pad.js, a copy with a lock), with
 * `data-controlled`: the library hears the fingers and the keys and tells the app (`partchange`), the app draws the pad as
 * before, with its own layout. For a finger it is the pad from before: a touch sets both values, out of the box holds the
 * edge, and a second finger on a pad that is held takes it (the library gives each finger its number; the last one down
 * counts). New are the keys and a name and a value for a screen reader: each axis is a native range that no eye sees.
 */
export function XYPad({ x, y, onChange, xLabel, yLabel, readout, id }: XYPadProps) {
  const held = useRef<number | null>(null);
  const ref = usePart<{ phase: string; finger: number; at: { x: number; y: number }; by: string }>(({ phase, finger, at, by }) => {
    const key = by === "key";
    if (phase === "up") {
      if (held.current === finger && !key) held.current = null;
      return;
    }
    if (key && held.current !== null) return; // the finger has the pad
    if (phase === "down" && !key) held.current = finger;
    if (key || held.current === finger) onChange(at.x, at.y);
  });
  // L1b: the grid is 13 px (about 26 at 2x, as the v6 reference).
  const pitch = 13;
  const axis = (a: "x" | "y", label: string, value: number, set: (v: number) => void) => (
    <input
      type="range"
      class="axis"
      data-el={a}
      min={0}
      max={1}
      step="any"
      value={value}
      tabIndex={a === "x" ? 0 : -1}
      aria-label={label}
      aria-orientation={a === "x" ? "horizontal" : "vertical"}
      aria-valuetext={String(Math.round(value * 100))}
      onInput={(e) => set(Number(e.currentTarget.value))}
      onKeyDown={ring}
      {...RING}
    />
  );
  return (
    <div
      ref={ref}
      class="xy"
      data-xy={id}
      data-part="touch-pad"
      data-controlled=""
      role="group"
      aria-label={`${xLabel} and ${yLabel}`}
      data-value={`${Math.round(x * 100)} ${Math.round(y * 100)}`}
      style={{ "--fx": x, "--fy": 1 - y }}
    >
      <svg class="dots" aria-hidden="true">
        <defs>
          <pattern id={`xy-dots-${id ?? "pad"}`} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
            <circle cx={pitch / 2} cy={pitch / 2} r={1} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#xy-dots-${id ?? "pad"})`} />
      </svg>
      <div class="hx" />
      <div class="hy" />
      <div class="dot" />
      <div class="ly">{yLabel}</div>
      <div class="lx">{xLabel}</div>
      {readout && <div class="rv">{readout}</div>}
      {axis("x", xLabel, x, (v) => onChange(v, y))}
      {axis("y", yLabel, y, (v) => onChange(x, v))}
      {PAD_FINGERS.map((n) => (
        <i key={n} data-el="finger" hidden />
      ))}
      <div class="surface" data-el="surface" onClick={noop} />
    </div>
  );
}

// ---- Send bar -------------------------------------------------------------------------

export interface SendBarProps {
  label: string;
  value: number; // 0..1
  onChange: (v: number) => void;
  id?: string;
}

/** A horizontal amount: touch or drag anywhere on the bar to set it. */
export function SendBar({ label, value, onChange, id }: SendBarProps) {
  const active = useRef<number | null>(null);
  const keys = useSliderKeys(value, 0, 1, onChange, 0.01);
  const lift = (e: PE): void => {
    if (active.current === e.pointerId) active.current = null; // the lift of another finger leaves this drag alone
  };
  const set = (e: PE): void => {
    // L1b: the amount is drawn in a track between the label and the value (.trk); the finger is read against that track.
    const r = (e.currentTarget.querySelector(".trk") ?? e.currentTarget).getBoundingClientRect();
    onChange(Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100) / 100);
  };
  return (
    <div
      class="send"
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      data-send={id ?? label.toLowerCase()}
      onPointerDown={(e: PE) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        active.current = e.pointerId;
        set(e);
      }}
      onPointerMove={(e: PE) => {
        if (active.current === e.pointerId) set(e);
      }}
      onPointerUp={lift}
      onPointerCancel={lift}
      {...keys}
    >
      <i class="trk">
        <div class="fill" style={{ width: `${value * 100}%` }} />
      </i>
      <span>{label}</span>
      <b>{Math.round(value * 100)}</b>
    </div>
  );
}

// ---- Fader ------------------------------------------------------------------------------

/**
 * T2 (spec 9.2): a vertical level fader with its live meter, for the Mix panel on the desk. A drag moves it from where
 * it was (up is louder; a touch alone changes nothing, T2 review M3). The meter beside the fill shows what the
 * instrument `meter` plays now; the motion loop draws it (src/ui/motion.ts), not this component (T2 review S2).
 * The value sits at the top, the name at the bottom.
 */
export function Fader({ label, name, value, meter, color, onChange, id }: { label: string; name?: ComponentChildren; value: number; meter: string; color: string; onChange: (v: number) => void; id: string }) {
  const percent = Math.round(value * 100);
  const [part, range] = useDial({ label, value, min: 0, max: 1, text: String(percent), way: "surface", onChange: (v) => {
    const hundredth = Math.round(v * 100) / 100;
    if (hundredth !== value) onChange(hundredth);
  } });
  return (
    <div class="fader">
      <b class="fval">{percent}</b>
      <div {...part} class="ftrack" data-fader={id}>
        <div class="ffill" style={{ height: `${value * 100}%`, background: color }} />
        <div class="fmeter" data-meter={meter} />
        {range}
      </div>
      <span class="fname">{name ?? label}</span>
    </div>
  );
}

// ---- Toggle ---------------------------------------------------------------------------

/** An instrument's on/off for a section: filled when on, dark with its colour's edge when off, hatched while it waits for the bar. */
export function Toggle({
  on,
  pending,
  color,
  label,
  onToggle,
  id,
}: {
  on: boolean;
  pending: boolean;
  color: string;
  label: string;
  onToggle: () => void;
  id?: string;
}) {
  return (
    <button
      class={`tog${on ? " on" : " off"}${pending ? " pending" : ""}`}
      style={id ? undefined : { "--c": color }} // with an id it is an On switch, teal by the tokens
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-toggle={id}
      onClick={onToggle}
    >
      {pending ? "Next bar" : on ? "On" : "Off"}
    </button>
  );
}

/**
 * A bottom sheet over the screen; tapping the shade closes it, and so does Escape (GRV-1).
 *
 * GRV-1: it is the sheet of the toolkit's behaviour library (src/lib/sheet.js, a copy with a lock), on a native modal
 * `dialog`, with `data-controlled`: the app draws it and says when it is open; the library keeps the focus inside and
 * tells the app of a wish to close (`partchange`, open: false). The dialog is the shade, as large as the screen, so the
 * look is the one from before. The browser puts the page behind it out of reach, gives the focus to the sheet when it
 * opens and gives it back to where it was when it closes.
 * - `closedby="none"`: Android's back button stays what it was (it does not close a sheet). So Escape is heard here.
 * - The focus goes to the sheet itself (`tabindex="-1"`), not to its first control. The first control of two sheets is
 *   a text field, and a phone would open its keyboard.
 * - The name of the sheet for a screen reader is its heading. `role="dialog"` is written out, though a dialog has it:
 *   tools/lookuse.py finds the open sheet by that attribute.
 */
/** The sheets that another sheet closes and opens again at once, to keep the order (see Sheet). */
const raised = new WeakSet<HTMLDialogElement>();

/**
 * GRV-2: the vibe picker and the borrow picker are this sheet too. `cls` is the class of the box in the shade, `label` the
 * name where the heading is not the name, `bare` a shade that draws no ground (the borrow picker covers a phone; on a wide
 * screen the page beside it stays as light as it was).
 */
export function Sheet({ children, onClose, cls = "sheet", label, bare }: { children: ComponentChildren; onClose: () => void; cls?: string; label?: string; bare?: boolean }) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const close = useRef(onClose);
  // A lift that began before the sheet came (a take ends while a finger is on DROP) makes a click on the shade: it is no tap on it.
  const pressed = useRef(false);
  close.current = onClose;
  // The name of the sheet for a screen reader is its heading, read at each draw (the library writes nothing in a part that the app draws).
  useLayoutEffect(() => {
    const el = ref.current;
    const name = label ?? el?.querySelector("h2")?.textContent?.trim();
    if (el && name && el.getAttribute("aria-label") !== name) el.setAttribute("aria-label", name);
  });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const had = document.activeElement as HTMLElement | null;
    if (!el.open) el.showModal();
    el.focus(); // the sheet itself, not its first control
    // The browser lays the dialog that opened last on top. Before GRV-1 the sheet that stands later in the page lay on top (a
    // take that ends under an open section sheet stays under it): each open sheet after this one is laid on top again, in
    // the order of the page, and what had the focus there has it again.
    for (const d of document.querySelectorAll<HTMLDialogElement>("dialog.shade[open]")) {
      if (!(el.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      raised.add(d);
      d.close();
      d.showModal();
      (had && d.contains(had) ? had : d).focus();
    }
    const wish = (e: Event): void => {
      if (e.target === el && (e as CustomEvent<{ open?: boolean }>).detail?.open === false) close.current();
    };
    // A browser that does not know `closedby` can close the dialog by itself (a second Escape or back with no tap between):
    // then the app is told, or the shade would stay on the screen as a plain box with the page in reach behind it.
    const gone = (e: Event): void => {
      if (e.target !== el) return;
      if (raised.delete(el)) return; // closed for a moment by a sheet that opened under it, see above
      close.current();
    };
    el.addEventListener("partchange", wish);
    el.addEventListener("close", gone);
    return () => {
      el.removeEventListener("partchange", wish);
      el.removeEventListener("close", gone);
      if (el.open) el.close(); // the browser gives the focus back to where it was
    };
  }, []);
  return (
    <dialog
      ref={ref}
      class={bare ? "shade bare" : "shade"}
      role="dialog"
      data-part="sheet"
      data-controlled=""
      closedby="none"
      tabIndex={-1}
      onPointerDown={(e) => (pressed.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (e.target === e.currentTarget && pressed.current) onClose();
        pressed.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault(); // a browser that does not know closedby would ask a second time, with `cancel`
        e.stopPropagation(); // the top sheet alone, when one lies over another
        onClose();
      }}
    >
      <div class={cls}>{children}</div>
    </dialog>
  );
}

// ---- One of a few: radios (GRV-2, fault 3) ---------------------------------------------

/**
 * Radio buttons, one of them on: the `choice` of the toolkit's behaviour library (src/lib/choice.js), with
 * `data-controlled`. The app draws the state; the library makes the group one tab stop and lets the arrow keys choose, and
 * tells the app of a tap or a key (`partchange`). `up`: the group is drawn from the bottom to the top, so the key up goes
 * on in the list.
 */
export function Choice({ children, onPick, label, cls, up }: { children: ComponentChildren; onPick: (value: string) => void; label: string; cls: string; up?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const pick = useRef(onPick);
  pick.current = onPick;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const heard = (e: Event): void => pick.current((e as CustomEvent<{ value: string }>).detail.value);
    el.addEventListener("partchange", heard);
    return () => el.removeEventListener("partchange", heard);
  }, []);
  const turn = (e: KeyboardEvent): void => {
    const key = ({ ArrowUp: "ArrowRight", ArrowDown: "ArrowLeft" } as Record<string, string>)[e.key];
    if (!up || !key || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    e.stopPropagation();
    e.target?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  };
  return (
    <div ref={ref} class={cls} role="radiogroup" aria-label={label} data-part="choice" data-controlled="" onKeyDown={turn}>
      {children}
    </div>
  );
}

/** What each radio button of a Choice has. The library says nothing of a tap on the one that is on; the app hears that one itself, as before (a colour that waits for the bar is taken back so). */
export function radio(value: string, on: boolean, onPick: (value: string) => void) {
  return { "data-el": "item", "data-value": value, role: "radio" as const, "aria-checked": on, tabIndex: on ? 0 : -1, onClick: on ? () => onPick(value) : undefined };
}

// ---- Chips and pages (G3) -------------------------------------------------------------

/** One row of choices, one of them on. `data-<name>` carries each value for tests. */
export function Chips<T extends string>({
  name,
  options,
  value,
  label,
  onPick,
  cols,
  all,
}: {
  name: string;
  options: readonly T[];
  value: T | null;
  label: (v: T) => string;
  onPick: (v: T) => void;
  cols?: number;
  /** Each choice there is, however many (a theme with `chips: 0`): the stylesheet lets the row scroll or wrap. */
  all?: boolean;
}) {
  return (
    <div class={all ? "chips all" : "chips"} style={all ? undefined : { gridTemplateColumns: `repeat(${cols ?? options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o}
          class={`chip${value === o ? " on" : ""}`}
          {...{ [`data-${name}`]: o }}
          aria-pressed={value === o}
          onClick={() => onPick(o)}
        >
          {label(o)}
        </button>
      ))}
    </div>
  );
}

/** Most chips one row holds before the rest go to further pages (P3: pickers list whatever exists). */
export const CHIPS_PER_ROW = LOOK.chips || Infinity;

/**
 * A picker that lists whatever exists without scrolling (spec 8.6): up to CHIPS_PER_ROW chips in one row; when
 * there are more, the row shows a page of them and a last chip, More, that turns to the next page (wrapping).
 * It opens on the page holding the chosen value.
 */
export function PagedChips<T extends string>({
  name,
  options,
  value,
  label,
  onPick,
  what,
}: {
  name: string;
  options: readonly T[];
  value: T | null;
  label: (v: T) => string;
  onPick: (v: T) => void;
  /** What the options are, for the More chip's label ("beats"). */
  what: string;
}) {
  const [page, setPage] = useState(() => chipPage(options, value, CHIPS_PER_ROW).page);
  const { pages, page: p, shown, pad } = chipPage(options, value, CHIPS_PER_ROW, page);
  if (pages === 1) return <Chips name={name} options={options} value={value} label={label} onPick={onPick} all={!LOOK.chips} />;
  return (
    <div class="chips" style={{ gridTemplateColumns: `repeat(${CHIPS_PER_ROW}, minmax(0, 1fr))` }}>
      {shown.map((o) => (
        <button
          key={o}
          class={`chip${value === o ? " on" : ""}`}
          {...{ [`data-${name}`]: o }}
          aria-pressed={value === o}
          onClick={() => onPick(o)}
        >
          {label(o)}
        </button>
      ))}
      {Array.from({ length: pad }, (_, i) => (
        <i key={`gap${i}`} aria-hidden="true" />
      ))}
      <button
        class="chip more"
        data-more={name}
        data-page-of={`${p + 1}/${pages}`}
        aria-label={`More ${what}: page ${p + 1} of ${pages}, tap for the next`}
        onClick={() => setPage((p + 1) % pages)}
      >
        More
      </button>
    </div>
  );
}

/** A page chip's icon: every page chip carries one (spec 8.12's table; P1b review M1). */
function PageIcon({ label }: { label: string }) {
  const t = iconThing(label);
  return t ? <Icon thing={t} /> : null;
}

/** A group heading over a chip row, with its icon beside the word (spec 8.12; P1b review M2). */
export function GroupLabel({ thing, children, split }: { thing: IconThing; children?: ComponentChildren; split?: ComponentChildren }) {
  return (
    <div class={`glabel${split ? " split" : ""}`}>
      <span class="gl">
        <Icon thing={thing} />
        {children ?? thing}
      </span>
      {split && <span>{split}</span>}
    </div>
  );
}

/** Page chips at the top of a tab (spec 8.6): where a tab holds more than fits one screen. */
export function Pager<K extends string>({
  pages,
  page,
  onPage,
  id,
}: {
  pages: readonly (readonly [K, string])[];
  page: K;
  onPage: (k: K) => void;
  id: string;
}) {
  return (
    <div class={`seg pager${pages.length > 6 ? " many" : pages.length === 6 ? " six" : pages.length === 5 ? " five" : ""}`} style={{ gridTemplateColumns: `repeat(${pages.length}, minmax(0, 1fr))` }}>
      {pages.map(([k, label]) => (
        <button key={k} class={k === page ? "on" : ""} data-page={`${id}:${k}`} aria-pressed={k === page} onClick={() => onPage(k)}>
          <PageIcon label={label} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

/** A horizontal level meter: `fill` 0..1, `peak` 0..1 marked as a line. */
/**
 * The master meter. Its fill, peak line and reading are drawn by the one motion loop (`src/ui/motion.ts`, T3 review S2)
 * through `data-master`: the component sets none of them, so a render never undoes a frame's drawing.
 */
export function Meter() {
  return (
    <div class="meter" id="meter" data-master="" aria-label="Master level">
      <div class="mtrack">
        <div class="fill" />
        <div class="pk" />
      </div>
      <span>Master</span>
      <b>–</b>
    </div>
  );
}
