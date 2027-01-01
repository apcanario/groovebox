---
id: 028-c60-version-4s-open-lines-for-the-ear
type: code
size:
state: dropped
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
closed: 2027-01-01
---

# C60. Version 4's open lines, for the ear

**C60. Version 4's open lines, for the ear** (1 Dec 2026, V2; MELODY-SPEC 7.1; W4 closed). Each line below is false after the fix its row names was built; numbers at 64 seeds and what was tried are in `docs/reviews/W3.md` and `docs/reviews/W4.md` ("Open"). Owner `V3`; key in `src/music/owners.testkit.ts`, every key named here (`w1Harness.test.ts`). **W3 left:** Phrase at U = 4, units one and three the same notes, 124 of 132 (`leadMotifPhrase:restate-u4`); Variation 1 `repeat` on Roll 122 of 576 slots, 21.2% (`leadMotifPhrase:variation-share-roll`); Variation's ends, 5 of 960 cases (`leadMotifPhrase:variation-ends`); Deep techno at Lock 0, 51 of 64 change points change a note (`w3d:deepTechno:lock0`); B's first bar moves, Lo-fi 47 and Downtempo 34 of 64 (`w3d:loFi:b-first-bar-moves`, `w3d:downtempo:b-first-bar-moves`); Downtempo `floorShape` null on 13 of 64 (`w3d:downtempo:floor-not-null`); Shape in a Hook, built and not wired (`leadMotifPhrase:hook-shape`); Phrase at U = 16, planned on 0 of 64 seeds (`leadMotifPhrase:u16-third`). **W4 left:** Minimal techno Busy, 40 of 64 on every block value (`knobs:minimalTechno:density`). The bands, set once from the 64-seed table (7.1): `motifShape`'s floor (0.6 on `floorShape`) and the kept bands are what stay false. Deep techno floorShape 63 of 64 (`m5:deepTechno:bands`, `m5:deepTechno:bands-lock`); Melodic techno 3 loop rows of the 8 seeds (`m5:melodicTechno:bands-lock`); Minimal techno floorShape 60 of 64, `endClosed` 0 of 64 (it ends on the last chord's fifth: the pool holds neither that chord's root nor its third; a spec question), kept range 4 of 64 (`m5:minimalTechno:bands`, `m5:minimalTechno:bands-lock`); Deep house floorShape 6 of 64 (`m5:deepHouse:bands`, `m5:deepHouse:bands-lock`); 2-step floorShape 22 of 64, kept rest 3 (`m5:twoStep:bands`, `m5:twoStep:bands-lock`); Drum and bass kept range 13 of 64, 6 before choice 5 (`peak` "any"): the price of Register and Variation being audible, a veto restores 6 and reopens those two; 20 range values tried with it, none true without a cost; floorShape 4 (`m6:drumAndBass:bands`, `m6:drumAndBass:bands-lock`); Breakbeat floorShape 58 of 64 (`m6:breakbeat:bands`, `m6:breakbeat:bands-lock`); Lo-fi floorShape 17 of 64, kept rest on 5 loop rows (`m6:loFi:bands`, `m6:loFi:bands-lock`); Downtempo floorShape 35 of 64, kept rest 10 (`m7:downtempo:bands`, `m7:downtempo:bands-lock`); Synthwave 1 loop row of the 8 seeds (`m6:synthwave:bands-lock`). Every kept-band and `endClosed` line above was worked with up to twenty `melody` values at 64 seeds (W4.md "Fix pass"); Downtempo's and 2-step's rest move only with `motifBars`. Band moves that drop what section 5 asks are W4.md choices 10 to 14, for Pedro's veto. H9's reply lists these per vibe; M9 reads them beside the tally; V3 (Later) works them only if Pedro asks. Nothing for a builder to clear from this item.

Section: Carried

**Dropped, 1 January 2027.** The same work as item 041, which decides these lines. The text above stays as its source: `src/music/w1Harness.test.ts` reads it.
