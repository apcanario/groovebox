/**
 * F7 slice a (spec 10.2): Signature as data. The style file (top, signature, its bpm range, minor, its Colour clamp),
 * the beat "Signature" (Thump plus a quiet offbeat closed hat, no clap, no fills), its six Hook cells (two bars, 4 or 5
 * notes), its sections' progressions in the library and tagged with it, its drop (bigger by width, not level), its Morph
 * (on, slow limits), and its lead: 8 seeds inside its bands on the new planner (leadProfiles.test.ts runs the full set
 * of profile checks on it too).
 */
import { describe, expect, it } from "vitest";
import { CELL_LIST } from "./cells.ts";
import { FEELS, type StyleDef } from "./data.ts";
import { AUDIT_SEEDS, auditVibe } from "./leadAudit.ts";
import { leadWindow } from "./leadKit.ts";
import { LEAD_VERSION } from "./leadPlanned.ts";
import { DRUM_PATTERNS, DRUM_PRESETS } from "./presets.ts";
import { PROGRESSIONS, findProgression, progressionsFor } from "./progressions.ts";
import type { Mood } from "./scales.ts";
import { SIGNATURE_IDS, STYLES, STYLE_IDS, TOP_FOURTEEN, TOP_IDS, checkStyle, vibeBpmRange, vibeSong } from "./styles.ts";

const S = STYLES.signature;

describe("Signature, the style file (spec 10.2)", () => {
  it("is the 25th style, a top vibe marked signature, first in the style list", () => {
    expect(STYLE_IDS.length).toBe(25);
    expect(STYLE_IDS[0]).toBe("signature");
    expect(SIGNATURE_IDS).toEqual(["signature"]);
    expect(S.top).toBe(true);
    expect(S.signature).toBe(true);
    expect(TOP_IDS[0]).toBe("signature");
    expect(TOP_IDS.length).toBe(15);
    expect(TOP_FOURTEEN).not.toContain("signature");
    expect(TOP_FOURTEEN.length).toBe(14);
    expect(checkStyle(S, "signature")).toEqual([]);
  });

  it("is 123 bpm, drawn 121 to 125, minor, dark to neutral on the Colour strip", () => {
    expect(S.bpm).toBe(123);
    expect(vibeBpmRange(S)).toEqual([121, 125]);
    expect(S.mood).toBe("minor");
    expect(S.colour).toEqual([-1, 0]);
  });

  it("a signature style must be a top vibe, and the flag is a boolean", () => {
    expect(checkStyle({ ...S, top: false } as StyleDef, "x")).toContain("signature: Signature is a top vibe (top: true)");
    expect(checkStyle({ ...S, signature: "yes" as never } as StyleDef, "x")).toContain("signature: must be true or false");
  });

  it("a new jam stores the new lead planner; version 4 plays version 3's for it", () => {
    expect(vibeSong("signature")!.leadVersion).toBe(LEAD_VERSION);
    expect(S.melody).toBe("v3");
  });

  it("long sub roots, quiet pluck eighths with the filter mostly closed, a bell hook, an airy pad, pump high, air on", () => {
    const song = vibeSong("signature")!;
    expect(S.patches.bass).toBe("sub");
    expect(song.sections.every((s) => s.bass.rhythm === "long" && s.synth.rhythm === "pluck")).toBe(true);
    expect(song.patches.synth.cutoff).toBeLessThanOrEqual(0.35);
    expect(song.patches.layer1.attack).toBeLessThanOrEqual(0.005);
    expect(song.patches.layer1.reverb).toBeLessThanOrEqual(0.2);
    expect(song.mix!.pump).toBeGreaterThanOrEqual(0.7);
    expect(song.mix!.air).toBeGreaterThan(0);
    expect(song.sections[1].layer2.pad.motion).toBeGreaterThanOrEqual(0.8);
  });

  it("its sections: pad and lead, then everything, then no kick with the lead lower and sparser, then kick and pad", () => {
    const song = vibeSong("signature")!;
    const on = song.sections.map((s) => Object.entries(s.on).filter(([, v]) => v).map(([k]) => k).sort());
    expect(on[0]).toEqual(["layer1", "layer2"]);
    expect(on[1]).toEqual(["bass", "drums", "layer1", "layer2", "synth"]);
    expect(on[2]).not.toContain("drums");
    expect(on[3]).toEqual(["drums", "layer2"]);
    const [groove, brk] = [song.sections[1].layer1.gen, song.sections[2].layer1.gen];
    expect(brk.register!).toBeLessThan(groove.register!);
    // Spec 10.2 "an octave lower" (F7 review S2): the Break's pitch window sits 12 semitones under the Groove's.
    const [gw, bw] = [leadWindow(groove.range!, groove.register!), leadWindow(brk.range!, brk.register!)];
    expect(gw.lo - bw.lo).toBe(12);
    expect(gw.hi - bw.hi).toBe(12);
    expect(brk.density!).toBeLessThan(groove.density!);
  });
});

describe("the beat Signature (spec 10.2)", () => {
  it("is Thump plus a quiet offbeat closed hat: no clap, no open hat, no fills", () => {
    expect(DRUM_PRESETS).toContain("signature");
    const g = DRUM_PATTERNS.signature.grid;
    expect(g.kick).toEqual(DRUM_PATTERNS.thump.grid.kick);
    const hits = (r: readonly number[]) => r.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0);
    expect(hits(g.hat)).toEqual([2, 6, 10, 14]);
    expect(Math.max(...g.hat)).toBeLessThanOrEqual(0.35);
    expect(hits(g.clap)).toEqual([]);
    expect(hits(g.open)).toEqual([]);
    expect(Object.keys(DRUM_PATTERNS.signature.rolls)).toEqual([]);
    expect(S.sections.every((s) => s.beat === "signature")).toBe(true);
  });
});

describe("Signature's cells and progressions", () => {
  it("has at least six Hook cells, each a two-bar hook of 4 or 5 notes", () => {
    const cells = CELL_LIST.filter((c) => c.vibes.includes("signature"));
    expect(cells.length).toBeGreaterThanOrEqual(6);
    for (const c of cells) {
      expect(c.styles, c.name).toEqual(["hook"]);
      expect(c.beats, c.name).toBe(8);
      expect(c.onsets.length, c.name).toBeGreaterThanOrEqual(4);
      expect(c.onsets.length, c.name).toBeLessThanOrEqual(5);
    }
  });

  it("every section plays a library progression tagged signature, and every feel has at least seven cards", () => {
    for (const s of S.sections) {
      const found = findProgression(S.mood as Mood, s.chords.map(([degree, bars]) => ({ degree, bars })));
      expect(found, s.name).not.toBeNull();
      expect(PROGRESSIONS[found!].vibes, s.name).toContain("signature");
    }
    for (const f of FEELS) expect(progressionsFor("signature", f).length, f).toBeGreaterThanOrEqual(7);
  });
});

describe("Signature's drop and Morph (spec 10.2)", () => {
  it("the drop opens the synth, brings the hats up, widens and doubles the lead: bigger by width, not level", () => {
    const d = S.drop;
    expect(d.layers.synth).toBeGreaterThan(0);
    expect(d.layers.drums).toBeGreaterThan(0);
    expect(d.layers.leads).toBeGreaterThan(0);
    expect(d.layers.bass).toBe(0);
    expect(d.width).toBe(1);
    expect(d.parts.roll).toBe(false);
    expect(d.impact.sub).toBe(false);
    expect(d.impact.burst).toBe(false);
    expect(d.pump).toBeLessThanOrEqual(0.05);
  });

  it("Morph is on by default with narrow, slow limits that never drop the drums, the bass or the pad", () => {
    const m = S.morph!;
    expect(m.on).toBe(true);
    expect(m.sections).toBe(32);
    expect(m.bright![1] - m.bright![0]).toBeLessThanOrEqual(0.3 + 1e-9);
    expect(m.lock).toBeLessThanOrEqual(0.25);
    expect(m.drop).not.toContain("drums");
    expect(m.drop).not.toContain("bass");
    expect(m.drop).not.toContain("layer2");
  });
});

describe("Signature's lead (spec 10.2, 10.3)", () => {
  it(`plays Hook on Layer 1 over an 8-bar phrase, and ${AUDIT_SEEDS} seeds sit inside its bands on the new planner`, () => {
    const a = auditVibe("signature", AUDIT_SEEDS, { version: LEAD_VERSION });
    expect(a.layer).toBe("layer1");
    expect(a.playing).toBe(true);
    expect(a.style).toBe("hook");
    expect(a.bars).toBe(8);
    const bands = S.lead!.bands;
    for (const [i, m] of a.measures.entries())
      for (const [k, b] of Object.entries(bands)) {
        const x = m[k as keyof typeof m];
        expect(x, `seed ${a.seeds[i]} ${k}`).not.toBeNull();
        expect(x!, `seed ${a.seeds[i]} ${k}`).toBeGreaterThanOrEqual(b[0] - 1e-9);
        expect(x!, `seed ${a.seeds[i]} ${k}`).toBeLessThanOrEqual(b[1] + 1e-9);
      }
  });
});
