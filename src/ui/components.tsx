/** Reusable controls: Dial, XYPad, SendBar, Toggle, and the drag and long-press hooks. No hover states. */
import type { ComponentChildren } from "preact";
import { useRef, useState } from "preact/hooks";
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

/** Ring radius and centre in the dial's 78 x 78 drawing. */
const R = 30;
const C = 39;
const pt = (a: number, r = R): [number, number] => [C + r * Math.cos((a * Math.PI) / 180), C + r * Math.sin((a * Math.PI) / 180)];
function arc(a0: number, a1: number): string {
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
export interface DialProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Text in the middle; defaults to the value as 0..100. */
  display?: string;
  color: string;
  onChange: (v: number) => void;
  /** Draw the arc from the middle (for bipolar values such as the filter sweep). */
  bipolar?: boolean;
  id?: string;
  /** The name under the dial when it is more than its label's words (an instrument's icon and name). */
  name?: ComponentChildren;
  /** Drawn dimmed: the dial still turns, but nothing hears it now (F2 review M6: Tune while Root is on). */
  dim?: boolean;
}

/**
 * What a dial draws (spec 8.12): a 270 degree arc, a 2 px paper track, the value as an 11 px square-cut arc in the
 * owner's hue, the value in the centre and the name under it. No ticks and no pointer. The ghost (spec 9.5: where a
 * punch pad, the filter LFO or Morph puts the dial) is one short 2 px paper line across the track, placed and shown
 * by the motion loop (`--mv`, `--mo`). No hooks, so a test can draw it.
 */
export function DialFace({ value, min, max, color, bipolar, text, label, name }: Pick<DialProps, "value" | "min" | "max" | "color" | "bipolar" | "label" | "name"> & { text: string }) {
  const f = fraction(value, min, max);
  const end = 135 + 270 * f;
  const from = bipolar ? Math.min(270, end) : 135;
  const to = bipolar ? Math.max(270, end) : end;
  return (
    <>
      <div class="knob">
        <svg viewBox="0 0 78 78" aria-hidden="true">
          <path d={arc(135, 405)} class="track" />
          {to - from > 0.5 && <path d={arc(from, to)} style={{ stroke: color }} class="arc" />}
        </svg>
        <div class="val">{text}</div>
        <i class="ghost" aria-hidden="true" />
      </div>
      <label>{name ?? label}</label>
    </>
  );
}

/** A large dial turned by dragging up and down from anywhere on it, never by tracing a circle. */
export function Dial({ label, value, min, max, step = 0, display, color, onChange, bipolar, id, name, dim }: DialProps) {
  const drag = useVerticalDrag(value, min, max, onChange, step);
  const text = display ?? String(Math.round(fraction(value, min, max) * 100));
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
      <DialFace value={value} min={min} max={max} color={color} bipolar={bipolar} text={text} label={label} name={name} />
    </div>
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
  color: string;
  onChange: (v: number) => void;
  id?: string;
}

/**
 * A horizontal amount: touch or drag anywhere on the bar to set it. Spec 8.12 (C47): the bar fills with the owner's
 * hue from the left, the name in ink on the fill (in paper on the ground beyond it), the value on the ground at the
 * right with 10 px before the edge. The fill runs in the track left of the value, so it never runs under the value.
 */
export function SendBar({ label, value, color, onChange, id }: SendBarProps) {
  const active = useRef<number | null>(null);
  const set = (e: PE): void => {
    // Measured on the track, where the fill is drawn, so the fill's end follows the finger; a touch on the value
    // box (right of the track) sets 100.
    const el = e.currentTarget as HTMLElement;
    const r = (el.querySelector(".strack") ?? el).getBoundingClientRect();
    onChange(Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100) / 100);
  };
  return <SendFace label={label} value={value} color={color} id={id} handlers={{
    onPointerDown: (e: PE) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      active.current = e.pointerId;
      set(e);
    },
    onPointerMove: (e: PE) => {
      if (active.current === e.pointerId) set(e);
    },
    onPointerUp: () => (active.current = null),
    onPointerCancel: () => (active.current = null),
  }} />;
}

/** What a send bar draws, without hooks (so a test can draw it). */
export function SendFace({ label, value, color, id, handlers }: Omit<SendBarProps, "onChange"> & { handlers?: Record<string, unknown> }) {
  const pct = Math.round(value * 100);
  return (
    <div
      class="send"
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      data-send={id ?? label.toLowerCase()}
      style={{ "--c": color }}
      {...handlers}
    >
      <div class="strack">
        <span class="sname">{label}</span>
        <div class="fill" style={{ width: `${value * 100}%` }} />
        <span class="sname on" aria-hidden="true" style={{ clipPath: `inset(0 ${100 - value * 100}% 0 0)` }}>
          {label}
        </span>
      </div>
      <b>{pct}</b>
    </div>
  );
}

// ---- Fader ------------------------------------------------------------------------------

/**
 * T2 (spec 9.2): a vertical level fader with its live meter, for the Mix panel on the desk. A drag moves it from where
 * it was (up is louder; a touch alone changes nothing, T2 review M3). The meter beside the fill shows what the
 * instrument `meter` plays now; the motion loop draws it (src/ui/motion.ts), not this component (T2 review S2).
 * The value sits at the top on the ground, above the track, so the fill never runs under it; the name at the bottom.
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
        {/* Spec 8.12: the fill from the bottom in the hue, the meter a 4 px ink bar on the fill. */}
        <div class="ffill" style={{ height: `${value * 100}%`, background: color }}>
          <div class="fmeter" data-meter={meter} />
        </div>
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
 * A sheet (spec 8.12, Sheets): it fills the screen, with nothing dimmed behind it and no shade element. Its title
 * (the first child, an <h2>) is a band across the top in its owner's hue (`band`, a token), in paper where it has no
 * owner; its rows stay at the bottom of the screen, where they were, and the ground between is the sheet. Tapping
 * that ground closes it, as tapping the shade did.
 */
export function Sheet({ children, onClose, band }: { children: ComponentChildren; onClose: () => void; band?: string }) {
  return (
    <div class="sheet" role="dialog" style={band ? { "--band": band } : undefined} onClick={(e) => groundAbove(e) && onClose()}>
      {children}
    </div>
  );
}

/**
 * Whether a tap on a sheet is on its own ground above its first row, or on its title band off its buttons: the place
 * the shade held before U2 (U2 review S2). A tap in the gaps between the rows, or under the last one, was a tap on the sheet before and still closes
 * nothing. The first row is the first child after the title band (an <h2>, or the picker's `.vphead`).
 */
export function groundAbove(e: MouseEvent): boolean {
  const sheet = e.currentTarget as HTMLElement | null;
  const t = e.target as HTMLElement | null;
  if (!sheet || !t) return false;
  // The band sits where the top of the shade was: a tap on it, off its buttons, closes the sheet as the shade did.
  const band = [...sheet.children].find((c) => c.tagName === "H2" || c.classList.contains("vphead"));
  if (band && band.contains(t)) return !t.closest("button");
  if (t !== sheet) return false;
  const row = [...sheet.children].find((c) => c.tagName !== "H2" && !c.classList.contains("vphead"));
  return !row || e.clientY < row.getBoundingClientRect().top;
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
      <b>
        –<small class="unit" />
      </b>
      {/* Spec 8.12: "Master" in ink on the paper fill. An ink copy, clipped to the fill by --mf (U1 review S2). */}
      <div class="mink" aria-hidden="true">
        <span>Master</span>
        <b>
          –<small class="unit" />
        </b>
      </div>
    </div>
  );
}
