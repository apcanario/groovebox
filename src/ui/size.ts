/**
 * The size class (T1, spec 9.1): phone, tablet portrait or tablet landscape, chosen by the screen's size. One source of
 * truth for the UI: the shell reads it and switches layout live, and a rotation changes only what is shown, never the
 * engine (nothing here or in its listeners calls the engine). Display only.
 *
 * Reading of spec 9.1's table: a screen under 600 px on its short side is a phone in either orientation (a phone turned
 * sideways in a browser stays a phone; the APK locks phones to portrait). A tablet taller than wide is portrait when it
 * is 960 px tall or more, the least height that holds the header, a panel of the phone's height and the dock. Any other
 * tablet (wider than tall, square, or taller than wide but under 960 px tall) gets the desk from 800 px wide, the least
 * width that holds the rail of seven beside the pads; a screen that fits neither (under 800 px wide and under 960 px
 * tall) gets the phone layout (D7, item 022).
 */
export type SizeClass = "phone" | "portrait" | "landscape";

export const SIZE_CLASSES: readonly SizeClass[] = ["phone", "portrait", "landscape"];

/** Spec 9.1: under this width (the short side) the phone layout. */
export const TABLET_MIN_PX = 600;
/** Spec 9.1: from this height, and taller than wide, the tablet portrait layout (the dock). */
export const PORTRAIT_MIN_H_PX = 960;
/** Spec 9.1: from this width the tablet landscape layout (the desk) when the dock does not fit. */
export const LANDSCAPE_MIN_PX = 800;

/**
 * DT-5: the desktop, a wide screen with a mouse. It has the tablet's layouts and the same words in the same order; only the
 * sizes differ (src/style.css, "The desktop", which has the same query): no text under DESKTOP_MIN_TEXT_PX, and no control
 * held back to a thumb's reach (10.6). A tablet in the hands has no fine pointer and keeps every size of 9.1 and 10.6.
 */
export const DESKTOP_QUERY = "(min-width: 900px) and (hover: hover) and (pointer: fine)";
export const DESKTOP_MIN_TEXT_PX = 14;

/** The layout for a screen of `w` x `h` CSS px. */
export function sizeClass(w: number, h: number): SizeClass {
  if (!(w > 0 && h > 0)) return "phone";
  if (Math.min(w, h) < TABLET_MIN_PX) return "phone";
  if (h > w && h >= PORTRAIT_MIN_H_PX) return "portrait";
  if (w >= LANDSCAPE_MIN_PX) return "landscape";
  return "phone";
}

/** A forced class from the URL (`?size=phone|portrait|landscape`), for smoke and screenshots; null when none. */
export function parseForced(search: string): SizeClass | null {
  const v = new URLSearchParams(search).get("size");
  return SIZE_CLASSES.includes(v as SizeClass) ? (v as SizeClass) : null;
}

/** Tab body height (CSS px) from which the XY pad and sends sit under every page (moved from App.tsx for its test). */
export const ROOMY_PX = 560;
/**
 * T1 slice c: on tablet portrait the panel is wide, so its dials and pads are taller than a phone's; the XY pad and the
 * sends sit under every page only from this body height (at 800 x 1280 the panel has about 575 px and pages them).
 */
export const ROOMY_PORTRAIT_PX = 640;

/** Whether a tab body of `height` CSS px shows the XY pad and the sends under every page, for the layout shown. */
export function roomyFor(layout: SizeClass, height: number): boolean {
  return height >= (layout === "portrait" ? ROOMY_PORTRAIT_PX : ROOMY_PX);
}

/** The tabs the tablet rail and dock pick from (spec 9.2: Chords, Drums, Bass, Synth, Layer 1, Layer 2, Mix; F5, spec 10.4: Harmony first). */
export const PANEL_TABS = ["harmony", "chords", "drums", "bass", "synth", "layer1", "layer2", "mix"] as const;
export type PanelTab = (typeof PANEL_TABS)[number];

/**
 * F6 slice a (spec 10.6): the panel a tablet opens on. Tablet landscape (the desk, the Y700 held in two hands) opens with
 * the right half on Harmony, so the pads are under the left thumb and the harmony pad under the right; tablet portrait
 * opens on Chords as before. A phone has no panel half; Chords is kept as the tablet's last panel should it rotate.
 */
export function openingPanel(layout: SizeClass): PanelTab {
  return layout === "landscape" ? "harmony" : "chords";
}

/**
 * The panel a tablet shows for the chosen tab: the pads are always on screen, so Play picks no panel and the last
 * panel stays; any other tab is its own panel.
 */
export function tabletPanel(tab: string, last: PanelTab): PanelTab {
  return (PANEL_TABS as readonly string[]).includes(tab) ? (tab as PanelTab) : last;
}

/*
 * F6 (spec 10.6): sizing in millimetres on the Lenovo Legion Y700. The screen is about 189.5 x 118.5 mm (8.8 inch,
 * 16:10). H5's reach test gives the viewport and each thumb's reach; no `Notes:` numbers came with F6, so the row
 * assumes a 1280 x 800 viewport and a 65 mm reach on both sides (recorded under Choices in docs/reviews/F6.md). Other
 * tablets keep spec 9.1's rules; the millimetre rule converts by the Y700's pixels per millimetre (Y700_PX_PER_MM),
 * never by their own. Pure numbers and functions, exported for slices b (the controls) and c (the PERFORM_MM checks).
 */

/** The Y700's screen in mm (spec 10.6), long side and short side. Kept equal to the lab's `Y700_LONG_MM`. */
export const Y700_LONG_MM = 189.5;
export const Y700_SHORT_MM = 118.5;

/** The Y700's CSS viewport in landscape: assumed, as no H5 numbers were given (F6 Choices). */
export const Y700_VIEWPORT = { w: 1280, h: 800 } as const;
/** Each thumb's reach on the Y700 in mm, from its bottom corner: assumed, as no H5 numbers were given (F6 Choices). */
export const Y700_REACH_MM = { left: 65, right: 65 } as const;

/** Spec 10.6: wide lanes, punch pads, section pads and DROP measure at least this on their short side. */
export const PERFORM_MIN_MM = 10;

/**
 * CSS px per mm for a Y700 viewport of `w` x `h` CSS px, either orientation: the long side over the screen's long side
 * (the lab's reach test converts the same way). 0 for an unmeasured viewport.
 */
export function pxPerMm(w: number, h: number): number {
  if (!(w > 0 && h > 0)) return 0;
  return Math.max(w, h) / Y700_LONG_MM;
}

/** The stored pixels per millimetre: the Y700 at its viewport (1280 / 189.5, about 6.75). */
export const Y700_PX_PER_MM = pxPerMm(Y700_VIEWPORT.w, Y700_VIEWPORT.h);

/** `mm` millimetres in CSS px at `ppmm` (default: the stored Y700 figure). */
export function mmToPx(mm: number, ppmm: number = Y700_PX_PER_MM): number {
  return mm * ppmm;
}

/** `px` CSS px in millimetres at `ppmm` (default: the stored Y700 figure); 0 when `ppmm` is not positive. */
export function pxToMm(px: number, ppmm: number = Y700_PX_PER_MM): number {
  return ppmm > 0 ? px / ppmm : 0;
}

/** The least whole CSS px a performing control's short side takes (10 mm at `ppmm`, rounded up): 68 px on the Y700. */
export function performMinPx(ppmm: number = Y700_PX_PER_MM): number {
  // The epsilon keeps a product like 67.000000001 from rounding up a whole pixel.
  return Math.ceil(mmToPx(PERFORM_MIN_MM, ppmm) - 1e-9);
}

/** Whether a control whose box is `w` x `h` CSS px is at least 10 mm on its short side at `ppmm`. */
export function performSized(w: number, h: number, ppmm: number = Y700_PX_PER_MM): boolean {
  return pxToMm(Math.min(w, h), ppmm) >= PERFORM_MIN_MM - 1e-9;
}

export type Side = "left" | "right";

/** A thumb's reach: a quarter disc centred on a bottom corner of the viewport, radius in CSS px (y grows downward). */
export interface ReachArc {
  side: Side;
  cx: number;
  cy: number;
  r: number;
}

/**
 * The reach arc of one thumb on a `w` x `h` viewport: centred on that side's bottom corner (where the lab's reach test
 * measures from), its radius the reach in mm at `ppmm`.
 */
export function reachArc(side: Side, w: number, h: number, reachMm: number, ppmm: number = pxPerMm(w, h)): ReachArc {
  return { side, cx: side === "left" ? 0 : w, cy: h, r: Math.max(0, mmToPx(reachMm, ppmm)) };
}

/** The left thumb's arc (default: the Y700 viewport and its stored left reach). */
export function leftReach(w: number = Y700_VIEWPORT.w, h: number = Y700_VIEWPORT.h, reachMm: number = Y700_REACH_MM.left): ReachArc {
  return reachArc("left", w, h, reachMm);
}

/** The right thumb's arc (default: the Y700 viewport and its stored right reach). */
export function rightReach(w: number = Y700_VIEWPORT.w, h: number = Y700_VIEWPORT.h, reachMm: number = Y700_REACH_MM.right): ReachArc {
  return reachArc("right", w, h, reachMm);
}

/** Whether the point (x, y) in CSS px lies inside the arc (its edge counts as inside). */
export function inReach(arc: ReachArc, x: number, y: number): boolean {
  return Math.hypot(x - arc.cx, y - arc.cy) <= arc.r + 1e-9;
}

/**
 * The arc's top edge at column x: the least y still inside it, or null where the column lies outside the reach (more
 * than `r` across from the corner). For slice b to fit controls under the arc.
 */
export function arcTop(arc: ReachArc, x: number): number | null {
  const dx = Math.abs(x - arc.cx);
  if (dx > arc.r) return null;
  return arc.cy - Math.sqrt(arc.r * arc.r - dx * dx);
}

/** The side whose thumb plays a control centred at x on a `w` px wide viewport: the left half left, the right half right. */
export function sideOf(x: number, w: number): Side {
  return x < w / 2 ? "left" : "right";
}

/** Whether a control centred at (x, y) on a `w` px wide viewport lies inside the reach of the thumb on its own side. */
export function inOwnReach(x: number, y: number, w: number, left: ReachArc, right: ReachArc): boolean {
  return inReach(sideOf(x, w) === "left" ? left : right, x, y);
}

/*
 * F6 slice b (spec 10.6): where the performing controls sit on the desk (tablet landscape), from the layout's own edges.
 * Each figure mirrors src/style.css (the test reads it back): the frame's side margin (--pad), the gap between tiles
 * (--gap), the instrument half's bottom padding, the harmony chips (--hit) and the Colour column. The left thumb plays
 * the section pads under the grid, the right thumb the harmony pad's wide lanes; both are fitted under their arc here.
 */

/** The frame's side margin (--pad) and the gap between tiles of a group (--gap), CSS px. */
export const DESK_EDGE_PX = 12;
export const DESK_GAP_PX = 2;
/** The deck's bottom padding (8 px) under DROP, and the instrument half's bottom padding under the harmony chips. */
export const DESK_FOOT_PX = 8;
/** The harmony chips' row (--hit) under the lanes, and the Colour column (56 px) at the lanes' right. */
export const HCHIPS_PX = 48;
export const HCOLOUR_PX = 56;
/** What a fitted control leaves inside its arc, so a rounding of the layout does not take its centre out. */
export const REACH_SLACK_PX = 4;

/**
 * How far above the viewport's bottom edge the section strip's centre sits on the desk: the deck's foot, DROP (10 mm),
 * the deck's top gap and half a strip tile (10 mm). 112 px on the Y700.
 */
export function stripCentreDy(ppmm: number = Y700_PX_PER_MM, stacked: boolean = false): number {
  const p = performMinPx(ppmm);
  return DESK_FOOT_PX + (stacked ? DESK_TRANSPORT_PX + DESK_GAP_PX : 0) + p + DESK_GAP_PX + p / 2;
}

/** The transport bar's height on the desk (.deck .top), which DROP with Morph sits over when the deck is stacked. */
export const DESK_TRANSPORT_PX = 52;

/**
 * The widest column of the desk's grid (and so of its strip tiles, the section pads) for which the last of `n` section
 * pads still has its centre inside the left thumb's arc: the columns start at the frame's edge, the row labels at their
 * right (F6). Never under 10 mm: where 10 mm does not fit the arc, 10 mm wins and the shots check reports it.
 */
export function deskColumnPx(
  n: number,
  arc: ReachArc = leftReach(),
  ppmm: number = Y700_PX_PER_MM,
  left: number = DESK_EDGE_PX,
  stacked: boolean = false,
): number {
  const p = performMinPx(ppmm);
  const k = Math.max(1, Math.round(n));
  const dy = stripCentreDy(ppmm, stacked);
  if (dy >= arc.r) return p;
  const dx = Math.sqrt(arc.r * arc.r - dy * dy) - REACH_SLACK_PX;
  // The last pad's centre: left + (k - 1) (w + gap) + w / 2 <= dx.
  const w = Math.floor((dx - left - (k - 1) * DESK_GAP_PX) / (k - 0.5));
  return Math.max(p, w);
}

/*
 * F6 slice c (spec 9.2, 10.6): the punch pads under the left thumb. On a desk from DESK_PUNCH_COLUMN_MIN_W wide (the
 * Y700's 1280 x 800 among them) the six punch pads stand as one column at the frame's left edge, 10 mm square, from the
 * deck's foot upward, Cut on top; the grid, the strip and the deck sit at its right. A narrower desk keeps the band over
 * the grid (spec 9.2): beside the column its grid's pads fall under 48 px (880 x 620) and Advanced's DROP under 10 mm
 * wide (47 px at 1200 x 800). With the column, Advanced's half is too narrow for DROP with Morph beside the transport bar
 * (DROP 79 px, its word 144 px), so DROP with Morph sits over the bar, as from 1000 to 1199 px (`stacked`).
 */

/** From this viewport width (CSS px) the desk shows the punch pads as a column at the left edge. Mirrors src/style.css. */
export const DESK_PUNCH_COLUMN_MIN_W = 1280;

/** Whether a desk `w` CSS px wide stands the punch pads as a column at the left edge (else a band over the grid). */
export function deskPunchColumn(w: number): boolean {
  return w >= DESK_PUNCH_COLUMN_MIN_W;
}

/** The section columns' left edge on the desk: the frame's margin, and with the punch column its width and a margin. */
export function deskLeftPx(column: boolean, ppmm: number = Y700_PX_PER_MM): number {
  return column ? DESK_EDGE_PX + performMinPx(ppmm) + DESK_EDGE_PX : DESK_EDGE_PX;
}

/** The six punch pads' centres in the column on a viewport `h` px tall, top (Cut) to bottom (Riser). */
export function punchColumnCentres(h: number, ppmm: number = Y700_PX_PER_MM): { x: number; y: number }[] {
  const p = performMinPx(ppmm);
  return Array.from({ length: 6 }, (_, i) => ({
    x: DESK_EDGE_PX + p / 2,
    y: h - DESK_FOOT_PX - p / 2 - (5 - i) * (p + DESK_GAP_PX),
  }));
}

/** The harmony lanes' box on the desk: its height and width in CSS px, and whether every wide lane's centre is in reach. */
export interface LanesBox {
  height: number;
  width: number;
  reach: boolean;
}

/**
 * The harmony pad's lanes on the desk (F6): tall enough that a wide lane is 10 mm with `units` thin-lane units in the
 * octave (a wide lane counts `weight`), and narrow enough, against the Colour column at the bottom right, that the top
 * wide lane's centre (the highest, so the farthest) lies inside the right thumb's arc. The lowest wide lanes are nearer.
 * Where no width reaches (too many lanes for the arc), the lanes keep 20 mm of width and `reach` is false.
 */
export function deskLanes(units: number, weight: number, arc: ReachArc = rightReach(), ppmm: number = Y700_PX_PER_MM): LanesBox {
  const p = performMinPx(ppmm);
  const u = Math.max(weight, units);
  const height = Math.ceil((u * p) / weight - 1e-9);
  const wide = (height * weight) / u;
  const dy = DESK_FOOT_PX + HCHIPS_PX + DESK_GAP_PX + height - wide / 2;
  const right = DESK_EDGE_PX + HCOLOUR_PX + DESK_GAP_PX;
  const min = 2 * p;
  if (dy >= arc.r) return { height, width: min, reach: false };
  const dx = Math.sqrt(arc.r * arc.r - dy * dy) - REACH_SLACK_PX;
  const width = Math.floor(2 * (dx - right));
  return width >= min ? { height, width, reach: true } : { height, width: min, reach: false };
}

type Listener = (c: SizeClass) => void;

/**
 * The live size class: measured from the window on every resize and orientation change, or forced. Listeners hear a
 * change only when the class itself changes.
 */
export class SizeWatch {
  private forcedClass: SizeClass | null;
  private measured: SizeClass;
  private listeners = new Set<Listener>();
  private last: SizeClass;

  constructor(
    private readonly measure: () => { w: number; h: number },
    forced: SizeClass | null = null,
    /** Other limits, where a theme has them; null: those of `sizeClass`. */
    private readonly limits: (w: number, h: number) => SizeClass | null = () => null,
  ) {
    this.forcedClass = forced;
    this.measured = this.read();
    this.last = this.current;
  }

  get current(): SizeClass {
    return this.forcedClass ?? this.measured;
  }

  get forced(): SizeClass | null {
    return this.forcedClass;
  }

  /** Re-measure (on resize); tells the listeners if the class changed. */
  update(): void {
    this.measured = this.read();
    this.emit();
  }

  private read(): SizeClass {
    const { w, h } = this.measure();
    return this.limits(w, h) ?? sizeClass(w, h);
  }

  /** Force a class (null: follow the screen again). */
  force(c: SizeClass | null): void {
    this.forcedClass = c;
    this.emit();
  }

  on(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    const c = this.current;
    if (c === this.last) return;
    this.last = c;
    for (const fn of this.listeners) fn(c);
  }
}

/** The app's one watch, wired to the window: resize and orientation changes re-measure; the root carries `data-size`. */
export function startSizeWatch(win: Window = window, limits?: (w: number, h: number) => SizeClass | null): SizeWatch {
  const watch = new SizeWatch(() => ({ w: win.innerWidth, h: win.innerHeight }), parseForced(win.location.search), limits);
  const root = win.document.documentElement;
  const mark = (c: SizeClass): void => {
    root.dataset.size = c;
  };
  mark(watch.current);
  watch.on(mark);
  const re = (): void => watch.update();
  win.addEventListener("resize", re);
  win.addEventListener("orientationchange", re);
  return watch;
}
