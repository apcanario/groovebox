/**
 * The vibe picker's plan (F1, spec 10.1; F7): Signature on a full-width row, the top vibes in two columns, a line, the
 * other vibes in two columns. Where both groups fit the screen's height at 48 px a tile, both show; where they do not, the line carries a "More" switch
 * that swaps the top group for the others and back, and the group's place keeps the top group's height so the switch
 * does not move under the thumb. Pure: no DOM, no audio. The sizes here are the CSS's (`.pick*` in style.css).
 */

/** A tile row: the smallest touch target (spec 8.6). */
export const PICK_ROW = 48;
/** Between tiles of one group (spec 8.12). */
export const PICK_GAP = 2;
/** Between the sheet's parts: the title row, a group, the line (spec 8.12). */
export const PICK_GROUP = 10;
/** The sheet's padding, top and bottom together, and its 1 px top border. */
export const PICK_PAD = 25;
/** The title row: the title and "Surprise me". */
export const PICK_HEAD = 48;
/** The line between the groups: its word and rule; with the "More" switch it is a 48 px row. */
export const PICK_LINE = 28;
/** Tiles side by side, in both groups. */
export const PICK_COLS = 2;

/**
 * The height of `n` tiles in `cols` columns of 48 px rows, the first `wide` of them on a row of their own, full width
 * (F7, spec 10.1: Signature's tile).
 */
export function groupHeight(n: number, cols = PICK_COLS, wide = 0): number {
  const w = Math.min(wide, n);
  const rows = w + Math.ceil((n - w) / cols);
  return rows ? rows * PICK_ROW + (rows - 1) * PICK_GAP : 0;
}

/** The sheet's height with both groups showing; `wide`: the top group's full-width tiles (Signature). */
export function bothHeight(top: number, other: number, wide = 0): number {
  return PICK_PAD + PICK_HEAD + PICK_GROUP + groupHeight(top, PICK_COLS, wide) + PICK_GROUP + PICK_LINE + (other ? PICK_GROUP + groupHeight(other) : 0);
}

/** The sheet's height with one group at a time: the larger group's place, then the line as a 48 px row. */
export function swapHeight(top: number, other: number, wide = 0): number {
  return PICK_PAD + PICK_HEAD + PICK_GROUP + Math.max(groupHeight(top, PICK_COLS, wide), groupHeight(other)) + PICK_GROUP + PICK_ROW;
}

export interface PickerPlan {
  /** Both groups on screen; else one at a time, with the "More" switch. */
  both: boolean;
  /** The height the group's place keeps while groups swap (the larger group's), px. */
  place: number;
}

/**
 * Whether both groups fit a screen `height` px tall, and the place a swapped group keeps. `wide`: how many of the top
 * group's first tiles sit on a row of their own (F7: Signature, 1).
 */
export function pickerPlan(height: number, top: number, other: number, wide = 0): PickerPlan {
  return {
    both: other === 0 || bothHeight(top, other, wide) <= height,
    place: Math.max(groupHeight(top, PICK_COLS, wide), groupHeight(other)),
  };
}

/** Between the borrowing picker's rows where they are tightest (style.css, `.vibes` under 648 px). */
const BORROW_GAP = 1;

/**
 * The borrowing picker's grid of `n` vibes and "This jam's vibe" (F7): two columns; three where the rows of two are taller
 * than the screen at 48 px a tile (item 165), and there "This jam's vibe" takes two cells.
 */
export function borrowPlan(height: number, n: number): { cols: 2 | 3; rows: number } {
  const two = Math.ceil((n + 1) / 2);
  if (two * PICK_ROW + (two - 1) * BORROW_GAP <= height) return { cols: 2, rows: two };
  return { cols: 3, rows: Math.ceil((n + 2) / 3) };
}
