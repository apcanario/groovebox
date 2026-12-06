import { describe, expect, it } from "vitest";
import css from "../style.css?raw";
import { STYLES, vibeSong } from "../music/styles.ts";
import { WIDE_WEIGHT, harmonyLanes } from "../music/harmony.ts";
import { scalePitchClasses } from "../music/scales.ts";
import { chordAt } from "../engine/sequencer.ts";
import { deskColumns } from "./desk.ts";
import { songLaneUnits } from "./harmonyPad.ts";
import {
  DESK_EDGE_PX,
  DESK_FOOT_PX,
  DESK_GAP_PX,
  HCHIPS_PX,
  HCOLOUR_PX,
  Y700_VIEWPORT,
  deskColumnPx,
  deskLanes,
  inOwnReach,
  leftReach,
  performMinPx,
  performSized,
  reachArc,
  rightReach,
  stripCentreDy,
} from "./size.ts";
import appSource from "./App.tsx?raw";
import deskSource from "./tabs/DeskPads.tsx?raw";

const { w: W, h: H } = Y700_VIEWPORT;
const L = leftReach(), R = rightReach();
/** A CSS custom property's value inside the first rule for `sel`. */
const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
/** A custom property's value in the last rule for exactly `sel` that sets it. */
const ruleVar = (sel: string, name: string): string | null => {
  let last: string | null = null;
  for (const m of bare.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (m[1].trim() !== sel) continue;
    const v = m[2].match(new RegExp(`${name}:\\s*([^;]+);`));
    if (v) last = v[1].trim();
  }
  return last;
};

describe("F6 slice b: the desk's figures mirror the stylesheet", () => {
  it("--perform is 10 mm by the stored pixels per millimetre", () => {
    expect(ruleVar(".tablet.landscape", "--perform")).toBe(`${performMinPx()}px`);
    expect(ruleVar(".tablet.landscape", "--punch")).toBe("var(--perform)");
  });
  it("the frame's margin and gap, the harmony chips and the Colour column", () => {
    expect(ruleVar(":root", "--pad")).toBe(`${DESK_EDGE_PX}px`);
    expect(ruleVar(":root", "--gap")).toBe(`${DESK_GAP_PX}px`);
    expect(ruleVar(":root", "--hit")).toBe(`${HCHIPS_PX}px`);
    expect(css).toMatch(new RegExp(`\\.hcolour \\{[^}]*width: ${HCOLOUR_PX}px`));
    expect(css).toMatch(new RegExp(`\\.deck \\{[^}]*padding: var\\(--gap\\) var\\(--pad\\) ${DESK_FOOT_PX}px`));
  });
  it("the section pads, DROP and the punch pads take --perform on the desk only", () => {
    for (const sel of [".tablet.landscape .sec", ".tablet.landscape .deck .tog.morph"]) expect(css).toContain(`${sel} {\n  height: var(--perform);`);
    expect(css).toContain(".tablet.landscape .deck .drop,");
    expect(css.match(/--perform/g)!.length).toBeGreaterThan(3);
    // Nothing outside the desk reads it: every rule naming --perform sits under .tablet.landscape.
    for (const m of bare.matchAll(/([^{}]+)\{[^}]*var\(--perform\)/g)) expect(m[1].trim().split(",").every((s) => s.trim().startsWith(".tablet.landscape"))).toBe(true);
  });
});

describe("F6 slice b: the section pads under the left thumb", () => {
  it("the strip's centre is DROP and a gap and half a pad over the deck's foot", () => {
    expect(stripCentreDy()).toBe(DESK_FOOT_PX + 68 + DESK_GAP_PX + 34);
  });
  it.each([1, 2, 3, 4])("%i sections: each pad at least 10 mm and its centre inside the left arc", (n) => {
    const w = deskColumnPx(n);
    expect(w).toBeGreaterThanOrEqual(performMinPx());
    expect(performSized(w, performMinPx())).toBe(true);
    const y = H - stripCentreDy();
    for (let k = 0; k < n; k++) {
      const x = DESK_EDGE_PX + k * (w + DESK_GAP_PX) + w / 2;
      expect(inOwnReach(x, y, W, L, R)).toBe(true);
    }
    // One pixel wider would take the last pad's centre past the slack.
    const x1 = DESK_EDGE_PX + (n - 1) * (w + 1 + DESK_GAP_PX) + (w + 1) / 2;
    expect(Math.hypot(x1, stripCentreDy())).toBeGreaterThan(L.r - 4 - 1e-9);
  });
  it("4 sections on the Y700: 115 px columns", () => {
    expect(deskColumnPx(4)).toBe(115);
  });
  it("where the arc is too short for 10 mm, 10 mm wins (never under)", () => {
    expect(deskColumnPx(4, reachArc("left", W, H, 10))).toBe(performMinPx());
  });
  it("the desk's columns lead from the left edge, the row labels last; elsewhere the labels lead", () => {
    expect(deskColumns(4, true)).toBe("repeat(4, minmax(0, var(--deskcol))) minmax(var(--rowhead), 1fr)");
    expect(deskColumns(3, false)).toBe("var(--rowhead) repeat(3, minmax(0, 1fr))");
    expect(appSource).toContain("deskColumnPx(ctx.song.sections.length)");
    expect(appSource).toContain('desk: size === "landscape"');
    expect(deskSource).toContain("<DeskGrid ctx={ctx} land={!!ctx.desk} />");
    expect(appSource).toContain("<DeskPads ctx={ctx} lanes={!advanced} />");
    expect(deskSource).toContain("gridTemplateColumns: deskColumns(cols, land)");
  });
});

describe("F6 slice b: the harmony lanes under the right thumb", () => {
  const top = (units: number) => {
    const b = deskLanes(units, WIDE_WEIGHT);
    const wide = (b.height * WIDE_WEIGHT) / units;
    const right = W - DESK_EDGE_PX - HCOLOUR_PX - DESK_GAP_PX;
    return { b, wide, x: right - b.width / 2, y: H - DESK_FOOT_PX - HCHIPS_PX - DESK_GAP_PX - b.height + wide / 2 };
  };
  it.each([10, 12, 14, 15, 16, 17])("%i units: wide lanes of 10 mm, the top one's centre in the right arc", (u) => {
    const t = top(u);
    expect(t.b.reach).toBe(true);
    expect(t.wide).toBeGreaterThanOrEqual(performMinPx() - 1e-9);
    expect(t.x).toBeGreaterThan(W / 2);
    expect(inOwnReach(t.x, t.y, W, L, R)).toBe(true);
    expect(t.b.width).toBeGreaterThanOrEqual(2 * performMinPx());
  });
  it("16 units (a seven-note scale under a triad): 363 px by 266 px", () => {
    expect(deskLanes(16, WIDE_WEIGHT)).toEqual({ height: 363, width: 266, reach: true });
  });
  it("more lanes than the arc holds: reach is false and the lanes keep 20 mm of width", () => {
    const b = deskLanes(21, WIDE_WEIGHT);
    expect(b.reach).toBe(false);
    expect(b.width).toBe(2 * performMinPx());
    expect((b.height * WIDE_WEIGHT) / 21).toBeGreaterThanOrEqual(performMinPx() - 1e-9);
  });
  it("songLaneUnits is the most units any chord of the song gives", () => {
    for (const id of Object.keys(STYLES)) {
      const s = vibeSong(id)!;
      const scale = scalePitchClasses(s.key, s.mood);
      let most = 0;
      for (const sec of s.sections)
        for (let step = 0; step < sec.chords.reduce((a, c) => a + Math.round(c.bars * 16), 0); step++)
          most = Math.max(most, harmonyLanes(chordAt(s, sec, step).chord, scale).reduce((a, l) => a + (l.wide ? WIDE_WEIGHT : 1), 0));
      expect(songLaneUnits(s)).toBe(most);
    }
  });
  it("every vibe's lanes reach on the Y700", () => {
    for (const id of Object.keys(STYLES)) expect(deskLanes(songLaneUnits(vibeSong(id)!), WIDE_WEIGHT).reach).toBe(true);
  });
});
