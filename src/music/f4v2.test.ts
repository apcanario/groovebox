/**
 * F4 slice a (spec 10.3, "old jams keep their notes"): a jam saved under F3 stores lead version 2. F4 gave Melodic
 * techno, Minimal techno, Dub techno, Progressive and 2-step their own profiles and cells, which version 3 plays; a
 * version-2 jam of these vibes still plays the generic profiles, note for note. The fixture holds each vibe's audit lead
 * (its knobs as the style file set them at 9cfa2da, the Groove's chords) and 16 bars of notes per audit seed, taken at
 * 9cfa2da before any F4 change.
 */
import { describe, expect, it } from "vitest";
import type { LeadParams } from "./lead.ts";
import { LEAD_VERSION } from "./leadPlanned.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { Lead } from "./leadStyles.ts";
import { STYLES } from "./styles.ts";
import fixture from "./fixtures/f4-v2-leads-9cfa2da.json";

type Entry = { gen: LeadParams; song: Playback; seeds: { seed: number; notes: PlayedNote[] }[] };
const F = fixture as unknown as Record<string, Entry>;

describe("lead version 2 after F4", () => {
  it("holds the five vibes F4 profiled, 8 seeds each", () => {
    expect(Object.keys(F).sort()).toEqual(["dubTechno", "melodicTechno", "minimalTechno", "progressive", "twoStep"]);
    for (const e of Object.values(F)) expect(e.seeds.length).toBe(8);
  });

  for (const [id, e] of Object.entries(F))
    it(`${id}: a version-2 jam plays its F3 notes, note for note; version 3 plays others where its lead is in the profile's style`, () => {
      let differs = 0;
      for (const { seed, notes } of e.seeds) {
        expect(playLead({ ...e.gen, seed }, 16, e.song, { version: 2, vibe: id }), `seed ${seed}`).toEqual(notes);
        if (JSON.stringify(playLead({ ...e.gen, seed }, 16, e.song, { version: LEAD_VERSION, vibe: id })) !== JSON.stringify(notes)) differs++;
      }
      // Melodic techno's F3 lead was a Roll and Minimal techno's a Pulse: in a style that is not its profile's, a vibe
      // plays the generic profile in both versions, so those notes are the same.
      expect(differs, id).toBe(e.gen.style === STYLES[id].lead!.style ? e.seeds.length : 0);
    });

  it("a lead keeps the version it was made with", () => {
    for (const v of [1, 2, 3]) expect(new Lead(1, 0, { version: v }).leadVersion).toBe(v);
    expect(new Lead(1, 0, { version: 4 }).leadVersion).toBe(1);
    expect(new Lead(1, 0).leadVersion).toBe(1);
  });
});
