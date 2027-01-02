146 (the old look on a branch of its own): DONE
Ran in: C-cloud
Did: the branch `archive/look-3` stands on 80807c3, the last commit with the old look. No file of the app.
Evidence: `git ls-remote --heads origin archive/look-3` gives 80807c3.
Not verified: nothing.
For Pedro: nothing. Item 184, below, is merged with pull request 55.
Next: item 183, the red nights of Drone's drop. Then 180 and 181.
Where: C-cloud | Model: the one in the item | Other place: none
Paste:
  Clone apcanario/groovebox and take item 183, the red nights of Drone's drop (`backlog/183-drop-6-drone-is-over-its-line-in-three-nights.md`).
Notes:

184 (six effects still built nodes in the new audio context after a fade): DONE, waits for the review of Claude
Ran in: X-cloud, Grok Build
Did: one `raw` and one `hold` in `src/engine/mods.ts`; `src/engine/fx.ts` imports them. The `Lfo` of Chorus, Phaser, Flanger, Tremolo, Pan and Vowel is made in the slot's context.
Evidence: `src/engine/fxFadeAll.test.ts` 6 failed before, 17 passed after with the two older fade tests; smoke part `effects` two walks of six effects, page errors 0; hashes as the brief; `npm run check` 2277 tests; row gate green.
Not verified: the full smoke; a real phone.
For Pedro: the pull request waits for the review of Claude. Do not merge it yet.
Next: item 183, the red nights of Drone's drop. Then 180, 181 and 146.
Where: C-cloud | Model: the one in the item | Other place: none
Paste:
  Clone apcanario/groovebox and take the next item that `python3 .agent/board.py next --agent` gives.
Notes:

170 (an effect that fades out while the page changes its audio context): DONE
Ran in: X-cloud, Grok Build
Did: `FxSlotNode` keeps the context it was made in (`src/engine/fx.ts`). A fade that ends after a second engine starts rebuilds in that old context, so the new engine is not hit by `InvalidAccessError`.
Evidence: `src/engine/fxFade.test.ts` red before, green after; smoke part `effects` walk of Echo across the context change, 0.219 of the input, 0 page errors; `npm run check` 2264 tests; row gate green.
Not verified: the full smoke; a real phone.
For Pedro: nothing of this row. This app never changes Audio without a reload.
Next: item 183, the red nights of Drone's drop. Then 180, 181 and 146.
Where: C-cloud | Model: the one in the item | Other place: none
Paste:
  Clone apcanario/groovebox and take the next item that `python3 .agent/board.py next --agent` gives.
Notes:

RECORDS (the board brought up to the truth, 1 January 2027): DONE
Ran in: C-cloud
Did: six items closed (003, 012, 015, 016, 028, 177), nine put right, one new (183). No file of the app.
Evidence: docs/CHANGELOG.md, 1 Jan 2027; the last lines of each item.
Not verified: nothing was run but the board's check; no phone.
For Pedro: nothing now. With the next APK, in one visit: items 026 and 145.
Next: item 183, the red nights of Drone's drop. Then 180, 181 and 146. Items 177 and 003, named as next in the entries below, are closed; the theme of hikite (HK-40) is built and live.
Where: C-cloud | Model: the one in the item | Other place: none

HK-61 (item 182, the app takes a second theme): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: `src/look.ts`, all that a theme can say, empty for the app itself; `tools/build.mjs --theme`; `files` in `package.json`; `tests/theme/`, `tests/front/same.mjs`; `docs/for-hikite.md`. The pull request is that of `run/HK-61`.
Evidence: docs/CHANGELOG.md, 30 Dec 2026.
Not verified: the full smoke; a real phone; the look of hikite itself, which is built there.
For Pedro: nothing of this row. Item 181 is new: Record in the first moment after Play waits for the next Play.
Next: the theme in the repo hikite (HK-40), from docs/for-hikite.md. Here: item 177, then item 003, as below.
Where: C-cloud | Model: the one in the item | Other place: hikite, for HK-40; the vault, for item 177

DT-5 (item 179, the desktop layout): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: the desktop's sizes in `src/style.css` and `design/tokens.json` (spec 9.7); keys for the punch pads and the harmony pad; `walk_desktop` in `tools/shots.py`. The pull request is that of `run/DT-5`.
Evidence: docs/CHANGELOG.md, 27 Dec 2026; docs/reviews/DT-5/.
Not verified: the full smoke; Safari and Firefox; a real mouse and screen.
For Pedro: the look on a computer, before and after, in the pull request.
Next: item 177, then item 003, as below.
Where: C-cloud | Model: the one in the item | Other place: the vault, for item 177

PV-6 (item 178, the promise on the privacy page): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: the promise, its sentence under Changes and the part Copyright in `public/privacy.html`, in Pedro's approved words; the tag `tdm-reservation` in both published pages. The pull request is that of `run/PV-6`.
Evidence: docs/CHANGELOG.md, 27 Dec 2026; the finding of the check of the code is in the pull request.
Not verified: the full smoke, but the smoke parts that the gate names for `index.html` run on GitHub; the published page, which the merge deploys.
For Pedro: nothing new of this row.
Next: item 177, then item 003, as below.
Where: C-cloud | Model: the one in the item | Other place: the vault, for item 177

GR-21 (items 168, 172, 176: store checks and two small choices): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh reader
Did: three guarded lines for `fastlane/**` (`.agent/gate.toml`, `apk.yml`, `pages.yml`; authorization reported by Conductor 16); the readout of the XY pad at the top right on the Advanced Layer tabs. The pull request is that of `sprint/GR-21`; its check `guard` is red without its label, which the conductor decides.
Evidence: docs/CHANGELOG.md, 27 Dec 2026; docs/reviews/GR-21/; the last lines of items 168, 172, 176 and 177.
Not verified: the full smoke; a real phone; a merge of the store text alone. Concern: item 177 stays open, because this session could not see Pedro's yes in the vault. The rest of its `done_when` is seen.
For Pedro: nothing new of this row. The ruling of item 176 is easy to turn back; the item says how.
Next: a session that reads the vault looks for `grv 177: yes` and closes item 177. Then item 003, part `clicks` of the nights.
Where: C-cloud | Model: the one in the item | Other place: the vault, for item 177

GR-17 (item 168, the nightly parts get the history): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh reader
Did: `fetch-depth: 0` in the first checkout of the job `parts` of `.github/workflows/full-nightly.yml` (guarded; Pedro's yes, 27 Dec). The pull request is that of `sprint/GR-17`; its check `guard` is red until the conductor session sets the label `guard-change`, after the last push.
Evidence: docs/CHANGELOG.md, 27 Dec 2026; the last lines of item 168.
Not verified: a nightly run with the line. Concern: item 168 stays open until a night plays `front-looks` and `front-hands` to their end.
For Pedro: nothing new of this row.
Next: look at the first nightly run after the merge; green in both parts closes item 168. Then item 172.
Where: C-cloud | Model: the one in the item | Other place: the toolkit, for the same line in its copy

GR-20 (item 177, the release `latest` can become a draft): PROPOSAL, it waits for Pedro's yes
Ran in: C-cloud, one worker session; one fresh reader
Did: the step "Publish release latest" of `.github/workflows/apk.yml` (guarded) keeps the release, moves its tag, replaces the file and checks the download; class `PublishLatest` in `tools/test_release_check.py`. The draft pull request is that of `sprint/GR-20`; its check `guard` is red without its label.
Evidence: docs/CHANGELOG.md, 27 Dec 2026; docs/reviews/GR-20-latest-draft.md.
Not verified: a real run of `apk.yml`; the full smoke (no change of the app). The cause is the best reading of the logs, not proved.
For Pedro: item 177, one question: may the new lines be merged?
Next: after Pedro's yes, the merge, then a look at the first run of `apk.yml`. Item 172 also changes `apk.yml`: after this one.
Where: C-cloud | Model: the one in the item | Other place: esc, rdr and ram have the same steps

GR-12 (items 029, 030, 032 to 036, leftovers of the panels): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: `record` in `src/engine/sequencer.ts` (a glide ends the old note in the lane); one selector in `src/style.css` (no second "drone" on the Drone page of a phone); tests in `lanes.test.ts`, `f6desk.test.ts` and `tools/shots.py`. The pull request is that of `sprint/GR-12`.
Evidence: docs/CHANGELOG.md, 27 Dec 2026; docs/reviews/GR-12/; the last lines of each of the seven items.
Not verified: the full smoke; a real phone or tablet.
For Pedro: item 176, two questions: the numbers over the dot of the XY pad, and sharps in chord names.
Next: item 172, then item 168, as below; item 176 when Pedro has answered.
Where: C-cloud | Model: the one in the item | Other place: the toolkit, for item 168

GR-7 (item 003, Ring's Follow on layer 1): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh reader
Did: `tools/ringcheck.py`, a recording of Ring's carrier; no click in it, so no change of the sound. The pull request is that of `sprint/GR-7`.
Evidence: docs/CHANGELOG.md, 27 Dec 2026; docs/reviews/GR-7-ring-follow.md.
Not verified: the full smoke; a phone. Concern: item 003 stays open, because part `clicks` needs two more green nights on GitHub (it has one with the repaired check, 26 Dec).
For Pedro: nothing new of this row.
Next: look at part `clicks` of the nights of 27 and 28 Dec; green in both closes item 003. Then item 172 and item 168, as below.
Where: C-cloud | Model: the one in the item | Other place: the toolkit, for item 168

ICON, STORE (items 174 and 175, the new app icon and the pictures of the Play listing): DONE
Ran in: C-cloud, one worker session; one fresh reader for each part
Did: `tools/icon.svg`, the one drawing; `tools/make_icon.py` makes every icon file from it; `tools/store.py` makes the feature graphic and nine screenshots; `npm run store` runs both. Tests: `tools/test_make_icon.py`, `tools/test_store.py`. The installed name is ks grv, in small letters (Pedro), which replaces the KS GRV of KS-NAME below. The pull request is that of `sprint/ICON`.
Evidence: docs/CHANGELOG.md, 26 Dec 2026; docs/reviews/ICON/before-after.png and store-pictures.png.
Not verified: the full smoke; the icon on a real phone; an upload to Play.
For Pedro: the captions and pictures in docs/reviews/ICON/store-pictures.png. No picture shows the desk of a tablet on its side now. `portfolio/shots/` is not touched: picker.jpg is older than the dark words on the chosen vibe.
Next: item 172, then item 168, as below.
Where: C-cloud | Model: the one in the item | Other place: the toolkit, for item 168

KS-NAME (item 173, the installed name is KS GRV): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: `strings.xml`, `capacitor.config.ts`, `title.txt` of the Play listing, two name tags in `index.html`; five tests in `tools/test_release_check.py`. The pull request is that of `sprint/KS-NAME`.
Evidence: docs/CHANGELOG.md, 26 Dec 2026.
Not verified: the full smoke; the name under the icon on a real phone.
For Pedro: nothing new of this row.
Next: item 172, then item 168, as below.
Where: C-cloud | Model: the one in the item | Other place: the toolkit, for item 168

PL-11 (item 007, the Play listing in fastlane/): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: texts and pictures in `fastlane/metadata/android/en-US/`, unchanged; `store/README.md` points there; new paths in `media.toml`, `media.lock`, `store/tmpl/feature.html`, `tools/make_icon.py`; two tests. The pull request is that of `sprint/PL-11`.
Evidence: docs/CHANGELOG.md, 26 Dec 2026.
Not verified: the media kit itself on the new paths; an upload to Play.
For Pedro: nothing new of this row. Item 172 is new: the one line of the gate for `fastlane/**`.
Next: item 172, then item 168, as below.
Where: C-cloud | Model: the one in the item | Other place: the toolkit, for item 168

PL-8 (item 171, the way to the privacy page inside the app): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: `PrivacyLink` in `src/ui/tabs/MixTab.tsx`, on the Audio page and in the whole Mix; `src/ui/tabs/privacy.test.ts`; `walk_privacy` in smoke part `screens`; rules in `tests/front/known.json`. The pull request is that of `sprint/PL-8`.
Evidence: docs/CHANGELOG.md, 26 Dec 2026; docs/reviews/PL-8-privacy/audio-page-phone.jpg.
Not verified: the full smoke; the link in a real APK (read in Capacitor's code only). There the jam stops when the browser opens, as the spec says of the background.
For Pedro: nothing new of this row.
Next: item 168, as below.
Where: C-cloud | Model: the one in the item | Other place: the toolkit, for item 168

SU-17 (item 169, Crush and Shifter in the second audio context of a page): DONE
Ran in: C-cloud, one worker session
Did: `src/engine/fx.ts` remembers the effects' worklet by context; `src/engine/fxContext.test.ts`; `walk_second_context` in smoke part `effects`. The pull request is that of `sprint/SU-17-grv`.
Evidence: docs/CHANGELOG.md, 26 Dec 2026.
Not verified: the full smoke; a real phone; the suite with this repair (its sync takes it after the merge).
For Pedro: nothing new of this row. Item 170 is new: an effect that still fades when the context changes. This app never does that.
Next: item 168, as below.
Where: C-cloud | Model: the one in the item | Other place: the suite, which takes the repair by its sync

GR-3, GR-4, GR-5 (items 163, 164, 165: the error line, the page tabs, the vibe pickers): DONE
Ran in: C-cloud, one worker session
Did: `.err`, the five page tabs and `.vibegrid.three` in `src/style.css`; two overrides in `design/tokens.json`; `borrowPlan` in `src/ui/picker.ts`; `tools/textroom.py` reads 384 x 740 and what stands over another part in a sheet. The pull request is that of `sprint/GR-3`.
Evidence: docs/CHANGELOG.md, 26 Dec 2026; docs/reviews/GR-3-low-screens/.
Not verified: the full smoke; a real phone.
For Pedro: nothing new of this row. Items 167 (color-scheme, needs a try on a phone) and 168 (the red nightly run) are new.
Next: item 168, one line in the checkout of the nightly run (`fetch-depth: 0`), at its source, the toolkit.
Where: C-cloud | Model: the one in the item | Other place: the toolkit, for item 168

GRV-7 (item 161, the phone layout on a short screen; item 144, dark words on a colour; item 166, high notes crackle): DONE
Ran in: C-cloud, one worker session; one fresh reader
Did: the block "under 640 px of height" at the end of `src/style.css`; `tools/textroom.py` reads 700 x 600 and 360 x 600. The pull request is that of `restructure/GRV-7`.
Evidence: docs/CHANGELOG.md, 25 Dec 2026; docs/reviews/GRV-7-ink/old-new.jpg.
Not verified: a real phone or small tablet of that height.
For Pedro: nothing new of this row. `python3 .agent/board.py next` shows the rest.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Item 166 is closed: Crush on Lo-fi's keys is repaired (commit 00bf070), and Pedro said "For now it's gone". Next: when the pull request is merged, the paste line of GRV-5, below.

GRV-6 (item 162, the page could hang when the tempo was set again to what it is): DONE
Ran in: C-cloud, one worker session
Did: `src/engine/tempo.ts`, used by the dial and by `loadSong`. The pull request is that of `restructure/GRV-6`.
Evidence: docs/CHANGELOG.md, 25 Dec 2026; `src/engine/tempo.test.ts`.
Not verified: the full smoke; a real phone.
Carried from GRV-5, below: its concerns and its next step stand.

GRV-5 (ten items: 160, 005, 022, 024, 019, 020, 021, 023, 018 with 025): DONE_WITH_CONCERNS
Ran in: C-cloud, one worker session; one fresh reader
Did: each item to its own "Done when", one commit each. The pull request is that of `restructure/GRV-5`; it also brings commit 053f23e of GRV-4 (the check of Punch's zero crossings), which came after the merge of pull request 30.
Evidence: docs/CHANGELOG.md, 25 Dec 2026; docs/reviews/GRV-5-desk-kick/old-new.jpg; tests/front/known.json.
Not verified: the full smoke; an APK with the new versionName; a real tablet; a real phone with larger text; part `clicks` three nights in a row on GitHub (item 003).
Concerns: (1) The desk's Drums column has a new look: the picture is for Pedro before the merge. From 1000 to about 1278 px wide the Drums panel has pages now, because the grid lay over the column there; the 1280 px desk is not touched by that. (2) Under 634 px of height the phone layout is up to 34 px taller than its place, now also on a small tablet (item 161). (3) `drop-4` and C4 can still be red by chance, rarely; `levels` stays in the quarantine until a week of nights is green. (4) Drum and bass stands near the level limit after the wind-down (item 042). (5) Item 158 stays open until three runs of the check `gate` end under 5 minutes.
Rulings: in the changelog entry.
For Pedro: `python3 .agent/board.py next` shows the rest; first H8, the listen list.
Where: C-cloud | Model: the one in the item | Other place: none named in this repo
Paste:
  Clone apcanario/groovebox (shallow, push access) and, read only, apcanario/toolkit.
  Groovebox: when the pull request of restructure/GRV-5 is merged, make the record of the front end proof again from the new main and empty known.json (tests/front/README.md). Look at part `clicks` of three nights on GitHub and close item 003 if it is green in all three. Then the item that `python3 .agent/board.py next --agent` gives.
Notes:
