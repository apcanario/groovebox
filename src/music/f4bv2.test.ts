/**
 * F4 slice b (spec 10.3, "old jams keep their notes"): a jam saved under F3 stores lead version 2. F4b gave Breakbeat,
 * Lo-fi, Drone, Downtempo and Synthwave their own profiles and cells and changed their leads' knobs, which version 3
 * plays; a version-2 jam of these vibes still plays the generic profiles, note for note. The fixture holds each vibe's
 * audit lead (its knobs as the style file set them at 003e196, the same as at 9cfa2da: F4a did not touch these five)
 * and 16 bars of notes per audit seed, taken at 003e196 before any F4b change. f4v2.test.ts holds F4a's five.
 */
import { describe, expect, it } from "vitest";
import type { LeadParams } from "./lead.ts";
import { LEAD_VERSION } from "./leadPlanned.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { STYLES } from "./styles.ts";
import fixture from "./fixtures/f4-v2-leads-b-003e196.json";

type Entry = { gen: LeadParams; song: Playback; seeds: { seed: number; notes: PlayedNote[] }[] };
const F = fixture as unknown as Record<string, Entry>;

describe("lead version 2 after F4 slice b", () => {
  it("holds the five vibes F4b profiled, 8 seeds each", () => {
    expect(Object.keys(F).sort()).toEqual(["breakbeat", "downtempo", "drone", "loFi", "synthwave"]);
    for (const e of Object.values(F)) expect(e.seeds.length).toBe(8);
  });

  for (const [id, e] of Object.entries(F))
    it(`${id}: a version-2 jam plays its F3 notes, note for note; version 3 plays others where its lead is in the profile's style`, () => {
      let differs = 0;
      for (const { seed, notes } of e.seeds) {
        expect(playLead({ ...e.gen, seed }, 16, e.song, { version: 2, vibe: id }), `seed ${seed}`).toEqual(notes);
        if (JSON.stringify(playLead({ ...e.gen, seed }, 16, e.song, { version: LEAD_VERSION, vibe: id })) !== JSON.stringify(notes)) differs++;
      }
      // Synthwave's F3 lead was a Phrase; its profile is a Hook, so on its old knobs version 3 plays the generic Phrase
      // profile, the same notes.
      expect(differs, id).toBe(e.gen.style === STYLES[id].lead!.style ? e.seeds.length : 0);
    });
});
