/** M8 (MELODY-SPEC 8.1): round 1's new side is pinned to version 3, whatever LEAD_VERSION is. */
import { describe, expect, it, vi } from "vitest";

vi.mock("../music/leadPlanned.ts", async (orig) => ({ ...(await orig<typeof import("../music/leadPlanned.ts")>()), LEAD_VERSION: 4 }));

import { LEAD_VERSION } from "../music/leadPlanned.ts";
import { STYLES, TOP_ORDER, vibeSong, vibeStart } from "../music/styles.ts";
import { ROUND1_NEW, labSeeds, labSong, sideVersion } from "./lab.ts";

describe("M8: round 1 pinned to version 3", () => {
  it("with LEAD_VERSION set to 4, round 1's new side still plays 3 and the old side 1", () => {
    expect(LEAD_VERSION).toBe(4);
    expect(ROUND1_NEW).toBe(3);
    for (const v of TOP_ORDER.filter((id) => STYLES[id])) {
      for (const s of labSeeds(v)) {
        const other = s.newSide === "A" ? "B" : "A";
        expect(sideVersion(s, s.newSide)).toBe(3);
        expect(sideVersion(s, other)).toBe(1);
      }
      const s = labSeeds(v)[0];
      expect(labSong(vibeSong(v)!, vibeStart(v), s.seed, sideVersion(s, s.newSide)).song.leadVersion, v).toBe(3);
    }
  });
});
