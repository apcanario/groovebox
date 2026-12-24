/**
 * The drum steps on the `step-grid` of the toolkit's behaviour library (src/lib/instruments/step-grid.js, a copy with a lock;
 * GRV-2, item 153). A step turns when the finger comes down, and a slide paints: the first step says on or off, and each step
 * that the finger comes to gets the same (Pedro, 24 Dec 2026). `data-controlled`: the library hears the fingers and the keys,
 * the app draws the steps and tells the engine.
 *
 * What is no paint:
 * - A touch that the phone takes for itself (the back swipe from the edge, the shade from the top) ends with `pointercancel`:
 *   what that finger wrote is taken back. A finger that lifts leaves what it wrote.
 * - The page has no scroll and no swipe of its own, so a slide on the grid can mean nothing else. A finger that started on
 *   another control never paints, and one that leaves the grid presses nothing outside it.
 * - When the voice, the view or the section changes under a finger that is down, its slide ends there.
 */
import { useLayoutEffect, useRef } from "preact/hooks";
import { drawnOn } from "./components.tsx";
import { eighthOn, sectionDrumGrid, type DrumVoice, type Engine } from "../engine/index.ts";

/** One step: a sixteenth, or an eighth (two of them). */
export interface Step {
  voice: DrumVoice;
  k: number;
  sixteen: boolean;
}

interface Stroke {
  shown: string;
  section: number;
  /** The section had an edit of its own before the fingers that are down now came. */
  edited: boolean;
  wrote: { at: Step; on: boolean }[];
}

/** Give a step a state. False when it has it already. */
function write(engine: Engine, section: number, at: Step, on: boolean): boolean {
  const s = engine.getSong().sections[section];
  if (!s) return false;
  const row = sectionDrumGrid(s)[at.voice];
  if ((at.sixteen ? (row[at.k] ?? 0) > 0 : eighthOn(row, at.k)) === on) return false;
  return at.sixteen ? engine.toggleDrumStep(section, at.voice, at.k, true) : engine.toggleDrumStep(section, at.voice, at.k);
}

/** What the grid element takes. `at`: the step at a row and a place, from 0; `shown`: what the grid shows (voice and view). */
export function useStepGrid(engine: Engine, section: number, shown: string, at: (row: number, step: number) => Step) {
  const ref = useRef<HTMLDivElement | null>(null);
  const now = useRef({ engine, section, shown, at });
  now.current = { engine, section, shown, at };
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    drawnOn(el);
    const strokes = new Map<number, Stroke>();
    let finger = -1; // whose event it is: the library tells the step in the task of the event
    const off = new AbortController();
    const how = { capture: true, signal: off.signal };
    const what = (): string => `${now.current.section} ${now.current.shown}`;
    el.addEventListener("pointerdown", (e) => {
      const { engine: g, section: s } = now.current;
      finger = e.pointerId;
      const beside = [...strokes.values()].find((o) => o.section === s && o.wrote.length);
      strokes.set(finger, { shown: what(), section: s, edited: beside ? beside.edited : g.getSong().sections[s]?.drums.grid !== undefined, wrote: [] });
    }, how);
    el.addEventListener("pointermove", (e) => void (finger = e.pointerId), how);
    // On the document: the lift of a mouse can be outside the grid. After the library has heard it.
    document.addEventListener("pointerup", (e) => {
      const stroke = strokes.get(e.pointerId);
      strokes.delete(e.pointerId);
      // What this finger wrote stays, so the section has an edit now, also when the phone takes another finger away.
      if (stroke?.wrote.length) for (const o of strokes.values()) if (o.section === stroke.section) o.edited = true;
    }, { signal: off.signal });
    document.addEventListener("pointercancel", (e) => {
      const stroke = strokes.get(e.pointerId);
      strokes.delete(e.pointerId);
      if (!stroke?.wrote.length) return;
      const { engine: g } = now.current;
      for (const w of stroke.wrote.reverse()) write(g, stroke.section, w.at, !w.on);
      // Nothing of a hand is left: the section is its preset again, not an edit that is equal to it.
      if (!stroke.edited && ![...strokes.values()].some((o) => o.section === stroke.section && o.wrote.length)) g.revertDrums(stroke.section);
    }, { signal: off.signal });
    el.addEventListener("partchange", (e) => {
      const { on, row, step, by } = (e as CustomEvent<{ on: boolean; row: number; step: number; by: string }>).detail;
      const { engine: g, section: s, at: place } = now.current;
      const stroke = by === "hand" || by === "draw" ? strokes.get(finger) : undefined;
      if (stroke && stroke.shown !== what()) return;
      const cell = place(row, step);
      if (write(g, s, cell, on)) stroke?.wrote.push({ at: cell, on });
    }, { signal: off.signal });
    return () => off.abort();
  }, []);
  return { ref, "data-part": "step-grid", "data-controlled": "" };
}

/**
 * What each step button takes. The grid is one tab stop: the library moves it with the arrows. `ref`: a second finger can
 * change the view, and the step under the first one goes out of the grid with its touches.
 */
export const stepProps = (first: boolean) => ({ ref: drawnOn, "data-el": "step", tabIndex: first ? 0 : -1 });
