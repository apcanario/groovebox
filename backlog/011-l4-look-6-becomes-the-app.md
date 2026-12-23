---
id: 011-l4-look-6-becomes-the-app
type: code
size: M
state: done
blocked_by: [010-h14-approve-look-6-or-not]
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: no look-3 rule and no data-look is in src/ (tested), spec 8.12 is the look that the app shows, and check and the full smoke pass
claim:
closed: 2026-12-22
---

# L4. Look 6 becomes the app

Runs only when `Notes:` says "look approved" (H14); any other notes in the line are worked first. Before the first commit, tag the commit `look-3-last`. Three slices: (a) the default flips and the old look goes: `src/look6.css` becomes the stylesheet (its rules no longer scoped), `src/style.css`'s look rules, the look-3 branches of the components, the switch, `#look` and `look.test.ts` are removed, `look6.test.ts` becomes the look's test; `theme-color`, the Capacitor `backgroundColor` and the splash follow `--body`. (b) the record: spec 8.12 takes the text of 8.13 (8.12 as it stood goes to `docs/archive/` word for word, 8.13 is removed), README's "The look" and Status, `docs/design/look/` noted as `v6` being the reference. (c) the pictures: `tools/make_store.py` retakes the store screenshots and the feature graphic's screen; the six shots of `portfolio/shots/` retaken; `portfolio/case.toml` gains the look as a change of course, written to `apcanario/portfolio`'s `docs/CONTRACT.md` and `docs/TONE.md` from the dated lines of `portfolio/notes.md`, and checked with its `tools/check.py`. The launcher icon is not changed (V6's choice, for his veto).

**Done when:** no `data-look`, `look6` or look-3 rule remains in `src/` (tested); every Done-when test of L1 to L3 passes on the unscoped stylesheet; spec 8.12 is the look the app shows and 8.13 is gone; the portfolio's `tools/check.py` on `portfolio/` gives 0 errors; `tools/release_check.py` passes; `check` and the full `smoke` pass; the APK workflow is green or said to be unverified.

## The rules of bundles 22 to 24

Written by V6 (20 Dec 2026). **They run before bundle 13** (the same reason as bundle 15: no retouch is spent on a look about to change), from the usual starter. Read spec 8.13 in full, then 8.12, `docs/reviews/V6.md`, the `v6` set in `docs/design/look/` and "What failed" and "What the process missed" in `docs/archive/2026-12-07-ui-study-signature-look/README.md`.

**Why a switch.** The signature look was built across the whole app overnight and reverted after a few minutes on the phone. Look 6 is built beside the old one: `src/style.css` is not edited, every rule of look 6 lives in `src/look6.css` under `[data-look="6"]`, and the default is the old look until L4. Pedro uses it after bundle 22 (H13) and again after bundle 23 (H14). Withdrawing it at any point is deleting one stylesheet and one switch.

**Gates.** Bundle 23 runs only when the starter carries a `Notes:` line (H13). Bundle 24 runs only when the `Notes:` line says "look approved" (H14). A chat that finds bundle 23 or 24 next without its line builds nothing, says so in one line and repeats H13 or H14. `Notes: look withdrawn` is worked as one slice: remove `src/look6.css`, the switch and the look-6 branches of the components, close the bundles as withdrawn, archive as a study.

**Rules for the four rows.**
- A reskin, one to one (spec 8.13). No control moves, changes size or changes behaviour, except the dial (a cap with the value under it; its touch area stays 48 px or more) and the side margin and gaps 8.13 names. DROP and Morph keep their place: the `PLAY_PLACE` check stays as it is and passes in both looks.
- No sound changes. No file under `src/engine/`, `src/music/`, `src/data/` or `src/styles/` is touched. A row that finds it must touch one stops and says why.
- **The old look does not change** until L4: `git diff <commit before L1>..HEAD -- src/style.css` stays empty, and with look 3 `python3 tools/shots.py` passes as it does today. A component that needs different markup in look 6 (the dial) branches on the look; it does not change what look 3 renders.
- Where the build cannot follow 8.13, or 8.13 does not say how a state looks, the row records the case in its review file with a screenshot and carries it. It does not invent a look.
- **Use before style.** Every reviewer and the player answer, for each screen of the row, from its look-6 screenshot and in the review file: what can be pressed, where each group ends, what is on, playing or queued. A screen where one has no clear answer is an error, whatever the style tests say.
- **Pictures.** Before L1's first commit, the twelve screens of `python3 tools/shots.py` in look 3 go to `docs/archive/look-before-v6/` (the same twelve as `look-before-signature/`), with a row in `docs/archive/README.md`. Each row commits its look-6 screens to `docs/archive/look-v6-<row>/` at its close; L3 commits all twelve as `docs/archive/look-v6/`.
- **A lighter close for L1, L2 and L3**, as bundle 15 had on Pedro's instruction of 7 Dec 2026 ("skip the full smoke on U1 and U2, keep one at U3"); proposed here by V6 for the same reason and open to his veto. These rows change no sound. They close on `npm run check`, `python3 tools/shots.py` in both looks and the one smoke part `core`, and push on those. Inside a slice, builders, reviewers and fixers run `check` and `shots.py` only. **L4 closes on the full smoke**, all thirteen parts, before the APK.
- **The guard:** at each close the chat runs `git diff --name-only <commit before the row>..HEAD -- src index.html`; every path must be `src/look6.css`, `index.html`, under `src/assets/` or under `src/ui/` (in L4 also `src/style.css`). Any other path means the row is not a reskin, and it closes on the full smoke like any row.
- No chain: each bundle ends with a reply and waits for Pedro.

Section: Bundle 24
