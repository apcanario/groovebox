/**
 * F3 slice c (spec 10.3, "Old jams keep their notes"): a song saved before F3 (Deep house as its vibe saved it at
 * 583fda0, no `leadVersion`) plays through the old planner note for note. The notes it played at 583fda0, for every
 * lead style on the Groove's Layer 1, at the Lock it was saved with and at a Lock that lets the line change, are in
 * fixtures/f3-old-notes-583fda0.json; this test plays the same song through today's engine and compares.
 */
import { describe, expect, it } from "vitest";
import songJson from "./fixtures/f3-deep-house-583fda0.json?raw";
import notesJson from "./fixtures/f3-old-notes-583fda0.json?raw";
import { LEAD_STYLES } from "../music/lead.ts";
import { Sequencer } from "./sequencer.ts";
import { parseSong } from "./song.ts";

const BARS = 32;
const LOCKS = [0.75, 0.3];

/** Layer 1's notes in the Groove for `BARS` bars, one string per note: step, pitch, velocity, length, glide, accent, repeat. */
function grooveNotes(style: string, lock: number, leadVersion?: 2): string[] {
  const song = parseSong(songJson);
  if (leadVersion) song.leadVersion = leadVersion;
  const g = song.sections[1];
  g.layer1.mode = "generative";
  g.layer1.gen = { ...g.layer1.gen, style: style as never, lock };
  const seq = new Sequencer(song);
  seq.switchSection(1);
  seq.start();
  const out: string[] = [];
  for (let i = 0; i < BARS * 16; i++) {
    const r = seq.next();
    for (const e of r.events)
      if (e.inst === "layer1" && e.mode === "generative")
        out.push(`${i}:${e.notes.join(",")}:${e.vel.toFixed(6)}:${e.len.toFixed(6)}:${e.glideFrom ?? ""}:${e.accent ? 1 : ""}:${e.repeat ?? ""}`);
  }
  return out;
}

function allNotes(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const style of LEAD_STYLES) for (const lock of LOCKS) out[`${style}@${lock}`] = grooveNotes(style, lock);
  return out;
}

describe("a song saved before F3 (spec 10.3)", () => {
  it("has no leadVersion", () => {
    expect((parseSong(songJson) as { leadVersion?: number }).leadVersion).toBeUndefined();
  });

  it("plays every lead style note for note as at 583fda0", () => {
    const now = allNotes();
    const was = JSON.parse(notesJson) as Record<string, string[]>;
    expect(Object.keys(was).sort()).toEqual(Object.keys(now).sort());
    for (const k of Object.keys(was)) {
      expect(was[k].length, k).toBeGreaterThan(8);
      expect(now[k], k).toEqual(was[k]);
    }
  });

  it("the same song stored with the new version plays the new planner, Pulse aside", () => {
    const was = JSON.parse(notesJson) as Record<string, string[]>;
    for (const style of LEAD_STYLES) {
      const now = grooveNotes(style, 0.75, 2);
      if (style === "pulse") expect(now).toEqual(was["pulse@0.75"]);
      else expect(now, style).not.toEqual(was[`${style}@0.75`]);
    }
  });
});
