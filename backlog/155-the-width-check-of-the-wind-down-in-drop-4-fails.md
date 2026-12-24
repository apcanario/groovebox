---
id: 155-the-width-check-of-the-wind-down-in-drop-4-fails
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: the last bar's width in judge_wind (tools/dropcheck.py) is the mean of two wind-downs of the same vibe, WIND_LAST_SHARE stays 50 %, and a wind-down that is held at full and let go on the end bar line still fails
claim:
closed: 2026-12-24
---

# The width check of the wind-down in drop-4 fails by chance (Downtempo, night of 24 Dec 2026)

The nightly gate of 24 Dec 2026 (run 51569272371, 762b969) was red in drop-4 alone: "P10b downtempo: the width does not narrow over the wind-down (its last bar 0.126 holds 56% of the drop's extra width at that place; at most 50%)".

**No change moved the sound.** The night before (run 51312489870, bdc7257) was green in the same part. Between the two commits, of what the app is built from, only src/lab/LabPage.tsx and the time limit of the unit tests in vite.config.ts changed. The controls of the wind-down were equal in the two nights: layers 0.4, -2.7, -13.4 dB against 0.5, -2.6, -13.4; spread 0.726, 0.301 against 0.725, 0.300.

**How far it scatters.** 15 drops of Downtempo on main 52dfc4d in a cloud container (three browsers side by side, each Lo-fi first, 24 Dec 2026): none over this limit. The last bar's width was 0.039 to 0.076, the section's 0.057 to 0.062, the drop's 0.102 to 0.107. As a share of the drop's extra width (eight-bar mean, not the place in the loop): -43 % to +36 %, mean -3 %, standard deviation 28 points. So 50 % is about two standard deviations away: a red night now and then is expected. The two nights on GitHub gave about 32 % and 56 %.

**Why.** The check reads the master's width of one bar. In that bar the extra layers are at -48 dB, so what it reads is the width of the section's own notes. A single bar can jump: one of the 15 read 0.114 in the bar before (layers -31.5 dB). In another of the 15 the check beside it failed the same way: "the width after the wind-down is not the section's (two bars 0.087, the section's 0.057 within 0.028)".

**Recommendation.** Do not loosen the limit and do not touch the sound. Read two wind-downs of the vibe and judge their mean; the scatter falls to about 20 points. Until then it is a known flake (docs/RUN.md 3): run the part once more, and a second red is a finding. Lo-fi had the same at 51 % (item 042, C37).

**Done (GRV-3, 24 Dec 2026).** Each vibe has a second drop and wind-down, always, and the check judges the mean share of the two last bars. The limit is still 50 %. Downtempo in a cloud container, the width line alone:

| Sound | One wind-down (the old check) | Two (the new check) |
|---|---|---|
| Good, 58 wind-downs in two browsers | red 3 of 58, scatter 32 points, highest 90 % | red 0 of 28 pairs, scatter 23 points, highest 47 %; of all neighbours 1 of 56 |
| Held at full and let go on the end bar line, 22 wind-downs in two browsers | found 17 of 22 | found 18 of 20 neighbours |

A held wind-down is also found each time by the lines about the level, the spread and the voices. A third browser with the good sound played the same bars as the second one and is not counted. So a red night by chance is rarer and not gone. It costs about 20 s for each vibe, at night.
