/** Reusable controls: Dial, XYPad, SendBar, Toggle, and the drag and long-press hooks. No hover states. */
import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { Icon, iconThing, type IconThing } from "./icons.tsx";
import { chipPage, dragValue, faderDrag, fraction } from "./logic.ts";

type PE = PointerEvent & { currentTarget: HTMLElement };

/**
 * Vertical drag from anywhere on an element: up raises, down lowers. Returns the pointer handlers.
 * The value is read at the start of each drag, so the control stays in sync with outside changes.
 */
export function useVerticalDrag(
  value: number,
  min: number,
  max: number,
  onChange: (v: number) => void,
  step = 0,
  span?: number,
): {
  onPointerDown: (e: PE) => void;
  onPointerMove: (e: PE) => void;
  onPointerUp: (e: PE) => void;
  onPointerCancel: (e: PE) => void;
} {
  const drag = useRef<{ id: number; y: number; start: number; last: number } | null>(null);
  return {
    onPointerDown(e) {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, y: e.clientY, start: value, last: value };
    },
    onPointerMove(e) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const v = dragValue(d.start, e.clientY - d.y, min, max, step, span);
      if (v !== d.last) {
        d.last = v;
        onChange(v);
      }
    },
    // T3 (spec 9.6): only this dial's own finger ends its drag.
    onPointerUp(e) {
      if (drag.current?.id === e.pointerId) drag.current = null;
    },
    onPointerCancel(e) {
      if (drag.current?.id === e.pointerId) drag.current = null;
    },
  };
}

/**
 * Long-press (500 ms, finger held still) on an element; a short tap calls `onTap`. A press that
 * fired the long action does not also tap.
 */
/**
 * F5 slice d (spec 9.6): Chrome makes a click only from the primary pointer's tap, so a second or third finger tapping a
 * button while another finger holds a pad would do nothing. A tap by a non-primary pointer (down and up on the control,
 * moved under 12 px) acts on its pointerup; a click arriving for it after that is swallowed. Primary taps, the mouse and
 * the keyboard still act on click, as before.
 */
function useOtherFingerTap(onTap: () => void) {
  const down = useRef<{ id: number; x: number; y: number } | null>(null);
  const tapped = useRef(0);
  return {
    down(e: PointerEvent): void {
      down.current = e.isPrimary ? null : { id: e.pointerId, x: e.clientX, y: e.clientY };
    },
    move(e: PointerEvent): void {
      const d = down.current;
      if (d && d.id === e.pointerId && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) down.current = null;
    },
    /** True when this pointerup was another finger's tap, now acted on. */
    up(e: PointerEvent): boolean {
      const d = down.current;
      down.current = null;
      if (!d || d.id !== e.pointerId) return false;
      tapped.current = performance.now();
      onTap();
      return true;
    },
    cancel(): void {
      down.current = null;
    },
    /** True when a click is the echo of a tap already acted on. */
    echo(): boolean {
      const was = tapped.current !== 0 && performance.now() - tapped.current < 700;
      tapped.current = 0;
      return was;
    },
  };
}

/** A button that acts on a tap, by any finger (9.6). */
export function useTap(onTap: () => void) {
  const other = useOtherFingerTap(onTap);
  return {
    onPointerDown: other.down,
    onPointerMove: other.move,
    onPointerUp: (e: PointerEvent) => void other.up(e),
    onPointerCancel: other.cancel,
    onClick() {
      if (!other.echo()) onTap();
    },
  };
}

export function useLongPress(onTap: () => void, onLong: () => void, ms = 500) {
  const timer = useRef<number | null>(null);
  const fired = useRef(false);
  const origin = useRef<[number, number]>([0, 0]);
  const other = useOtherFingerTap(onTap);
  const clear = (): void => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  return {
    onPointerDown(e: PointerEvent) {
      fired.current = false;
      origin.current = [e.clientX, e.clientY];
      other.down(e);
      clear();
      timer.current = window.setTimeout(() => {
        fired.current = true;
        timer.current = null;
        other.cancel();
        onLong();
      }, ms);
    },
    onPointerMove(e: PointerEvent) {
      const [x, y] = origin.current;
      other.move(e);
      if (Math.hypot(e.clientX - x, e.clientY - y) > 12) clear();
    },
    onPointerUp(e: PointerEvent) {
      clear();
      other.up(e);
    },
    onPointerCancel() {
      clear();
      other.cancel();
    },
    onPointerLeave() {
      clear();
      other.cancel();
    },
    onClick() {
      if (other.echo()) return;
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
  const drag = useVerticalDrag(value, min, max, onChange, step);
  const f = fraction(value, min, max);
  const text = display ?? String(Math.round(f * 100));
  return (
    <div
      class={dim ? "dial dim" : "dial"}
      role="slider"
      aria-label={label}
      aria-description={dim ? "Not heard now" : undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={text}
      data-dial={id ?? label.toLowerCase()}
      {...drag}
    >
      <DialFace f={f} text={text} label={name ?? label} />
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
      <div class="val">{text}</div>
      <label>{label}</label>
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

/** Filter cutoff (x) and resonance (y), both 0..1. Acts at once while the finger moves. */
export function XYPad({ x, y, onChange, xLabel, yLabel, readout, id }: XYPadProps) {
  const active = useRef<number | null>(null);
  // L1b: the grid is 13 px (about 26 at 2x, as the v6 reference).
  const pitch = 13;
  const move = (e: PE): void => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const ny = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
    onChange(nx, ny);
  };
  return (
    <div
      class="xy"
      data-xy={id}
      role="group"
      aria-label={`${xLabel} and ${yLabel}`}
      data-value={`${Math.round(x * 100)} ${Math.round(y * 100)}`}
      style={{ "--fx": x, "--fy": 1 - y }}
      onPointerDown={(e: PE) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        active.current = e.pointerId;
        move(e);
      }}
      onPointerMove={(e: PE) => {
        if (active.current === e.pointerId) move(e);
      }}
      onPointerUp={(e: PE) => active.current === e.pointerId && (active.current = null)}
      onPointerCancel={(e: PE) => active.current === e.pointerId && (active.current = null)}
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
      onPointerUp={() => (active.current = null)}
      onPointerCancel={() => (active.current = null)}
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
  const drag = useRef<{ pointer: number; y0: number; v0: number } | null>(null);
  return (
    <div class="fader">
      <b class="fval">{Math.round(value * 100)}</b>
      <div
        class="ftrack"
        role="slider"
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        data-fader={id}
        onPointerDown={(e: PE) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { pointer: e.pointerId, y0: e.clientY, v0: value };
        }}
        onPointerMove={(e: PE) => {
          const d = drag.current;
          if (!d || d.pointer !== e.pointerId) return;
          const v = faderDrag(d.v0, d.y0, e.clientY, e.currentTarget.getBoundingClientRect().height);
          if (v !== value) onChange(v);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <div class="ffill" style={{ height: `${value * 100}%`, background: color }} />
        <div class="fmeter" data-meter={meter} />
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
      style={{ "--c": color }}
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

export function Sheet({ children, onClose }: { children: ComponentChildren; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const close = useRef(onClose);
  close.current = onClose;
  // The name of the sheet for a screen reader is its heading, read at each draw (the library writes nothing in a part that the app draws).
  useLayoutEffect(() => {
    const el = ref.current;
    const name = el?.querySelector("h2")?.textContent?.trim();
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
      class="shade"
      role="dialog"
      data-part="sheet"
      data-controlled=""
      closedby="none"
      tabIndex={-1}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault(); // a browser that does not know closedby would ask a second time, with `cancel`
        e.stopPropagation(); // the top sheet alone, when one lies over another
        onClose();
      }}
    >
      <div class="sheet">{children}</div>
    </dialog>
  );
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
}: {
  name: string;
  options: readonly T[];
  value: T | null;
  label: (v: T) => string;
  onPick: (v: T) => void;
  cols?: number;
}) {
  return (
    <div class="chips" style={{ gridTemplateColumns: `repeat(${cols ?? options.length}, minmax(0, 1fr))` }}>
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
export const CHIPS_PER_ROW = 5;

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
  if (pages === 1) return <Chips name={name} options={options} value={value} label={label} onPick={onPick} />;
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
