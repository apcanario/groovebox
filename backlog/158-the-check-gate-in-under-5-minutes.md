---
id: 158-the-check-gate-in-under-5-minutes
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: three runs on GitHub in a row that change the app are green in under 5 minutes
claim:
---

# The check gate in under 5 minutes

The plan, the patch, the seconds and the proof: docs/plans/grv-3/gate-5min.md. It changes .agent/gate.toml, a guarded file.

## For Pedro
Device: phone
App: Claude
Button: Open the chat of the restructure run.
Paste: Notes: yes to the check in under 5 minutes (item 158).
You see: The answer that the settings change goes in as a pull request.
Minutes: 1

The lines of `docs/plans/grv-3/gate-5min.md` are in `.agent/gate.toml` since 25 December 2026, on Pedro's yes, with the files that go with them.

**A planted fault in each half, 25 December 2026** (one at a time, on one machine; without a fault all six were green): the right half was red and its partner green each time.

| Half | Fault | Red with |
|---|---|---|
| pages-1 | the top of the dock 40 px lower on a tall tablet | "the Advanced bass panel still has pages" |
| pages-2 | the deck in a row from 1000 px | "control under 48 px: button.drop" |
| play-1 | no synth in the Groove of Afro house | "afroHouse: silent in its groove section" |
| play-2 | no synth in the Groove of Electro | "electro: silent in its groove section" |
| front-looks | one colour, one step of blue | 99 of 100 states different |
| front-hands | a long press of 400 ms, not 500 | "hold: a section tile opens its sheet after 0.5 s" |

**Three runs on GitHub,** from the plan to the verdict: 4 min 50 s, about 4 min 50 s, 5 min 2 s (before: 9 min 43 s). The first ended red, only for a missing changelog entry. The longest part took up to 256 s. So the limit is met in two of three, and this item stays open. Seconds of the first run, for `[split.seconds]` (guarded): front-looks 87, low 89, unit 166, play-1 137, play-2 174, front-hands 168, sound 172, pages-1 202, pages-2 216.

**1 January 2027.** The limit is not met. Green runs of the check since then took from about 4 to 10 min 35 s; for example GR-21 7 min 52 s, DT-5 6 min 30 s and HK-61, the last one, 7 min 46 s, each the whole run.
