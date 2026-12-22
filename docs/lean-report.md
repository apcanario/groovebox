# Lean report: groovebox

Measured 2026-12-22. Stack: TypeScript/JavaScript, Python. This report changes no code; the test gate proves each deletion.

Tools: knip 6.53.0, jscpd 5.4.3, size-limit 14.3.0, ruff 0.17.6 (F401, F811, F841), vulture 2.16, deptry 0.25.1 (only those that fit the stack).
Duplication threshold: the jscpd default, a clone of at least 5 lines and 50 tokens (mild mode, no percent limit).

## Findings

priority = (impact + risk) x (6 - effort). Each score is 1 to 5, set by rule for the kind of finding. Risk is the harm of keeping the code.

| what | where | lines | impact | risk | effort | priority |
|---|---|---:|---:|---:|---:|---:|
| unused class 'PartFingerprints' (60% sure) | tools/test_smoke_parts.py:22 | 168 | 4 | 3 | 2 | 28 |
| unused class 'ReleaseCheck' (60% sure) | tools/test_release_check.py:41 | 98 | 3 | 3 | 2 | 24 |
| unused class 'HitFigures' (60% sure) | tools/test_kickcheck.py:35 | 48 | 3 | 3 | 2 | 24 |
| unused class 'DropLevel' (60% sure) | tools/test_smoke_parts.py:238 | 38 | 3 | 3 | 2 | 24 |
| unused class 'Layout' (60% sure) | tools/test_make_icon.py:13 | 35 | 3 | 3 | 2 | 24 |
| unused class 'OfflineCheck' (60% sure) | tools/test_offline_check.py:34 | 30 | 3 | 3 | 2 | 24 |
| unused class 'Write' (60% sure) | tools/test_make_icon.py:55 | 29 | 3 | 3 | 2 | 24 |
| unused class 'PerformMm' (60% sure) | tools/test_perform_mm.py:12 | 22 | 3 | 3 | 2 | 24 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:22-74) | src/engine/f5fix2.drop.test.ts:24-76 | 49 | 3 | 4 | 3 | 21 |
| duplicate block (copy of src/engine/f5fix2.test.ts:6-48) | src/engine/p10d.test.ts:6-48 | 39 | 3 | 4 | 3 | 21 |
| duplicate block (copy of src/music/m6Profiles.test.ts:172-202) | src/music/m7Profiles.test.ts:101-130 | 26 | 3 | 4 | 3 | 21 |
| duplicate block (copy of src/engine/f5fix2.test.ts:6-30) | src/engine/p11release.test.ts:6-31 | 25 | 3 | 4 | 3 | 21 |
| duplicate block (copy of tools/kickcheck.py:166-187) | tools/kickcheck.py:355-376 | 22 | 3 | 4 | 3 | 21 |
| duplicate block (copy of src/engine/record.test.ts:5-26) | src/ui/background.test.ts:6-27 | 21 | 3 | 4 | 3 | 21 |
| duplicate block (copy of src/styles/ambient.ts:54-73) | src/styles/drone.ts:51-70 | 20 | 3 | 4 | 3 | 21 |
| unused class 'DropGroups' (60% sure) | tools/test_smoke_parts.py:214 | 19 | 2 | 3 | 2 | 20 |
| unused export `forgetFits` | src/ui/tabs/full.ts:94 | 3 | 2 | 2 | 1 | 20 |
| unused exported type `MixState` | src/engine/audio.ts:1404 | 1 | 2 | 2 | 1 | 20 |
| unused export `MP3_KBPS` | src/engine/index.ts:167 | 1 | 2 | 2 | 1 | 20 |
| unused export `FX_SLOTS` | src/engine/index.ts:171 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `EffectDef` | src/engine/index.ts:173 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `FxKnobDef` | src/engine/index.ts:175 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `FxRack` | src/engine/index.ts:177 | 1 | 2 | 2 | 1 | 20 |
| unused export `COLOUR_STOPS` | src/engine/index.ts:66 | 1 | 2 | 2 | 1 | 20 |
| unused export `colourMood` | src/engine/index.ts:66 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `Chord` | src/engine/index.ts:68 | 1 | 2 | 2 | 1 | 20 |
| unused export `CORE_DRUM_VOICES` | src/engine/index.ts:71 | 1 | 2 | 2 | 1 | 20 |
| unused export `DRUM_PATTERNS` | src/engine/index.ts:72 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `MacroDef` | src/engine/index.ts:85 | 1 | 2 | 2 | 1 | 20 |
| unused export `LOCK_FROZEN` | src/engine/index.ts:87 | 1 | 2 | 2 | 1 | 20 |
| unused export `PHRASE_BARS` | src/engine/index.ts:87 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `LeadParams` | src/engine/index.ts:87 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `LeadShape` | src/engine/index.ts:87 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `LeadStyle` | src/engine/index.ts:87 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `PhraseBars` | src/engine/index.ts:87 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `PendingChords` | src/engine/index.ts:88 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `PendingToggle` | src/engine/index.ts:88 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `LaneNote` | src/engine/index.ts:89 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `LaneNotes` | src/engine/index.ts:89 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `LanePhrase` | src/engine/index.ts:89 | 1 | 2 | 2 | 1 | 20 |
| unused export `FOLLOW_DEFAULT` | src/engine/index.ts:91 | 1 | 2 | 2 | 1 | 20 |
| unused export `LOG_OPS` | src/engine/index.ts:93 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `LogEvent` | src/engine/index.ts:93 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `DropBuild` | src/engine/index.ts:94 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `DropCliff` | src/engine/index.ts:94 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `DropWind` | src/engine/index.ts:94 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `WindState` | src/engine/index.ts:94 | 1 | 2 | 2 | 1 | 20 |
| unused export `PUNCH_RULES` | src/engine/index.ts:96 | 1 | 2 | 2 | 1 | 20 |
| unused exported type `PunchRule` | src/engine/index.ts:96 | 1 | 2 | 2 | 1 | 20 |
| unused export `ROUND2_VERSIONS` | src/lab/lab.ts:211 | 1 | 2 | 2 | 1 | 20 |
| unused export `ROUND3_VERSIONS` | src/lab/lab.ts:377 | 1 | 2 | 2 | 1 | 20 |
| unused export `CELL_IDS` | src/music/cells.ts:12 | 1 | 2 | 2 | 1 | 20 |
| unused export `CELLS` | src/music/cells.ts:15 | 1 | 2 | 2 | 1 | 20 |
| unused export `SIMPLE_WAVE_LABEL` | src/ui/logic.ts:370 | 1 | 2 | 2 | 1 | 20 |
| duplicate block (copy of src/music/m5Profiles.test.ts:109-129) | src/music/m6Profiles.test.ts:174-193 | 17 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:6-22) | src/engine/f5fix2.drop.test.ts:7-23 | 16 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadProfiles.test.ts:128-143) | src/music/leadStyles.test.ts:18-34 | 16 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:25-39) | src/engine/t3.test.ts:31-45 | 15 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/cost.py:168-182) | tools/cost.py:226-240 | 15 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/f4bv2.test.ts:20-34) | src/music/f4v2.test.ts:21-35 | 14 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadProfiles.test.ts:130-143) | src/music/leadV2.test.ts:35-48 | 14 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/melodicTechno.ts:35-46) | src/styles/progressive.ts:33-46 | 14 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:25-37) | src/engine/f5fix2.test.ts:13-25 | 13 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix2.test.ts:48-59) | src/engine/p10d.test.ts:49-62 | 12 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:41-54) | src/engine/p11release.test.ts:32-45 | 12 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:41-54) | src/engine/record.test.ts:30-43 | 12 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:41-54) | src/engine/t3.test.ts:46-59 | 12 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/lab/lab.test.ts:19-32) | src/lab/labM8.test.ts:29-42 | 12 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadStyles.test.ts:51-63) | src/music/leadV2.test.ts:64-76 | 12 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:41-54) | src/ui/background.test.ts:41-54 | 12 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/ui/tabs/DeskPads.tsx:45-60) | src/ui/tabs/PlayTab.tsx:35-47 | 12 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/knobHarness.testkit.ts:27-37) | src/music/leadProfiles.test.ts:133-143 | 11 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/m5Profiles.test.ts:25-38) | src/music/m6Profiles.test.ts:27-40 | 11 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/m6Profiles.test.ts:191-204) | src/music/m7Profiles.test.ts:120-132 | 11 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/m5Profiles.test.ts:25-38) | src/music/m7Profiles.test.ts:28-41 | 11 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/ambient.ts:74-84) | src/styles/drone.ts:71-81 | 11 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/ui/components.tsx:506-516) | src/ui/components.tsx:550-560 | 11 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/ui/tabs/LayerTab.tsx:168-178) | src/ui/tabs/LayerTab.tsx:197-207 | 11 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:30-39) | src/engine/record.test.ts:17-26 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadKit.ts:641-650) | src/music/leadMotif.ts:907-918 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/lab/lab.test.ts:22-32) | src/store/vibeBag.test.ts:8-18 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:67-76) | src/styles/drumAndBass.ts:75-84 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:67-76) | src/styles/dubstep.ts:29-38 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:87-96) | src/styles/electro.ts:43-52 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/deepTechno.ts:89-98) | src/styles/minimalTechno.ts:84-93 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/edm.ts:23-32) | src/styles/progressive.ts:67-76 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/edm.ts:23-32) | src/styles/trance.ts:27-36 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/deepHouse.ts:70-79) | src/styles/twoStep.ts:70-79 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:88-97) | src/styles/twoStep.ts:91-100 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/record.test.ts:74-84) | src/ui/background.test.ts:110-120 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/dropcheck.py:59-72) | tools/morphcheck.py:22-35 | 10 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:41-50) | src/engine/f5fix2.test.ts:32-41 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/p5.test.ts:14-22) | src/engine/p6.test.ts:15-23 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/m5Profiles.test.ts:145-151) | src/music/m7Profiles.test.ts:140-148 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/m5Profiles.test.ts:73-82) | src/music/m7Profiles.test.ts:63-71 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/ambient.ts:43-52) | src/styles/drone.ts:41-49 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/deepHouse.ts:69-77) | src/styles/drumAndBass.ts:74-82 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/edm.ts:23-31) | src/styles/melodicTechno.ts:71-79 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/deepHouse.ts:70-78) | src/styles/synthwave.ts:70-78 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/synthwave.ts:91-99) | src/styles/trap.ts:44-52 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/ui/background.test.ts:246-254) | src/ui/background.test.ts:269-277 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/look6states.py:300-308) | tools/look6use.py:565-573 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/shots.py:236-244) | tools/shots.py:258-266 | 9 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/audio.ts:833-840) | src/engine/audio.ts:1120-1127 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:98-106) | src/engine/f5fix2.drop.test.ts:81-89 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/p11.test.ts:57-64) | src/engine/p11.test.ts:86-93 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix.engine.test.ts:75-84) | src/engine/record.test.ts:69-78 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/m5Profiles.test.ts:76-84) | src/music/m7Profiles.test.ts:65-72 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:67-74) | src/styles/deepHouse.ts:70-77 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/afroHouse.ts:45-52) | src/styles/downtempo.ts:88-95 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/dubTechno.ts:80-88) | src/styles/dubTechno.ts:111-118 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/deepTechno.ts:69-76) | src/styles/dubTechno.ts:62-69 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:89-96) | src/styles/edm.ts:45-52 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/acidHouse.ts:72-79) | src/styles/edm.ts:66-73 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/electro.ts:41-48) | src/styles/electro.ts:71-78 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/idm.ts:41-48) | src/styles/idm.ts:71-78 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/loFi.ts:94-101) | src/styles/loFi.ts:124-131 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:67-74) | src/styles/synthwave.ts:70-77 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/electro.ts:45-52) | src/styles/synthwave.ts:92-99 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/trance.ts:45-52) | src/styles/trance.ts:75-82 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/electro.ts:55-62) | src/styles/trap.ts:55-62 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/dubstep.ts:71-78) | src/styles/trap.ts:65-72 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/trap.ts:45-52) | src/styles/tropicalHouse.ts:46-53 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/tropicalHouse.ts:42-49) | src/styles/tropicalHouse.ts:72-79 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/twoStep.ts:88-95) | src/styles/twoStep.ts:118-125 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:67-74) | src/styles/twoStep.ts:70-77 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/look6use.py:108-115) | tools/look6use.py:122-129 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/look6use.py:486-493) | tools/look6use.py:597-604 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/smoke.py:2798-2805) | tools/smoke.py:3199-3206 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/dropcheck.py:59-68) | tools/smoke.py:3492-3501 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/record_long.py:79-86) | tools/smoke.py:4649-4656 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/shots.py:2192-2197) | tools/smoke.py:4656-4663 | 8 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5.test.ts:122-128) | src/engine/f5.test.ts:160-166 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/mods.ts:16-26) | src/engine/oscPatch.ts:13-20 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix2.test.ts:6-13) | src/engine/t3.test.ts:7-14 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadMotifN1.test.ts:84-90) | src/music/leadMotifN1.test.ts:113-119 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadProfiles.test.ts:100-105) | src/music/leadV2.test.ts:173-179 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadStyles.test.ts:65-72) | src/music/leadV2.test.ts:77-84 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/ambient.ts:82-88) | src/styles/ambient.ts:112-118 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:91-97) | src/styles/downtempo.ts:90-96 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/drone.ts:79-85) | src/styles/drone.ts:110-116 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/drumAndBass.ts:99-105) | src/styles/dubTechno.ts:87-93 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/progressive.ts:85-91) | src/styles/progressive.ts:115-121 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/afroHouse.ts:46-52) | src/styles/progressive.ts:90-96 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/signature.ts:85-91) | src/styles/signature.ts:117-123 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/drumAndBass.ts:99-105) | src/styles/signature.ts:91-97 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/breakbeat.ts:110-116) | src/styles/synthwave.ts:113-119 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/afroHouse.ts:47-53) | src/styles/synthwave.ts:94-100 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/progressive.ts:101-107) | src/styles/trance.ts:61-67 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/synthwave.ts:114-120) | src/styles/trance.ts:71-77 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/cost.py:83-89) | tools/cost.py:169-175 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/basscheck.py:66-72) | tools/dropcheck.py:59-65 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/cost.py:82-88) | tools/look6states.py:289-295 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/basscheck.py:66-72) | tools/morphcheck.py:22-28 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/basscheck.py:66-72) | tools/smoke.py:3492-3498 | 7 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/drop.ts:884-889) | src/engine/drop.ts:909-914 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5d.test.ts:8-14) | src/engine/f5fix.test.ts:11-17 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5fix2.test.ts:41-48) | src/engine/p11release.test.ts:41-48 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/p2.test.ts:37-42) | src/engine/p7.test.ts:45-50 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/punch.ts:309-314) | src/engine/punch.ts:336-341 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/record.test.ts:103-108) | src/engine/record.test.ts:119-124 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadKit.ts:512-517) | src/music/leadKit.ts:541-546 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadMotifN1.test.ts:78-83) | src/music/leadMotifN1.test.ts:108-113 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadMotifN1.test.ts:198-203) | src/music/leadMotifN1.test.ts:230-235 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadStyles.test.ts:10-17) | src/music/leadV2.test.ts:18-23 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadAudit.ts:65-70) | src/music/melodyAudit.ts:57-62 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadAudit.ts:83-89) | src/music/melodyAudit.ts:75-81 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/drop.ts:61-66) | src/styles/deepHouse.ts:73-78 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/drop.ts:62-67) | src/styles/edm.ts:27-32 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/downtempo.ts:90-95) | src/styles/progressive.ts:91-96 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/deepHouse.ts:63-68) | src/styles/signature.ts:48-53 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/progressive.ts:89-94) | src/styles/synthwave.ts:112-117 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/styles/tropicalHouse.ts:42-47) | src/styles/tropicalHouse.ts:52-57 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/ui/lanes.tsx:73-78) | src/ui/tabs/DeskPads.tsx:27-32 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/ui/vibeDraw.test.ts:151-157) | src/ui/vibeDraw.test.ts:191-196 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/cost.py:83-88) | tools/cost.py:129-134 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/look6states.py:289-294) | tools/look6use.py:558-563 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/cost.py:168-173) | tools/shots.py:2192-2197 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of tools/morphcheck.py:43-48) | tools/smoke.py:100-105 | 6 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadMotifW3d.test.ts:111-118) | src/music/leadMotifW3d.test.ts:119-123 | 5 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadStyles.test.ts:213-219) | src/music/leadStyles.test.ts:222-226 | 5 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/knobLines.test.ts:20-25) | src/music/leadV2.test.ts:16-21 | 5 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadV2.test.ts:18-23) | src/music/leadV4.test.ts:25-29 | 5 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/drop.ts:88-93) | src/music/morph.ts:112-117 | 5 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadMotif.ts:1899-1904) | src/music/leadMotif.ts:1905-1908 | 4 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadMotifW3d.test.ts:22-27) | src/music/leadProfiles.test.ts:51-55 | 4 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/knobLines.test.ts:20-25) | src/music/leadV4.test.ts:23-27 | 4 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadV2.test.ts:28-33) | src/music/leadV4.test.ts:35-39 | 4 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/leadV2.test.ts:28-33) | src/music/m5Profiles.test.ts:73-77 | 4 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/m6Profiles.test.ts:79-85) | src/music/m7Profiles.test.ts:60-64 | 4 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/engine/f5.test.ts:32-37) | src/engine/f5c.test.ts:28-31 | 3 | 2 | 4 | 3 | 18 |
| duplicate block (copy of src/music/knobHarness.testkit.ts:72-80) | src/music/leadProfiles.test.ts:41-42 | 2 | 2 | 4 | 3 | 18 |
| unused variable 'exc' (100% sure) | tools/basscheck.py:101 | 1 | 1 | 2 | 1 | 15 |
| unused variable: Local variable `energy` is assigned to but never used | tools/dropcheck.py:552 | 1 | 1 | 2 | 1 | 15 |
| unused variable: Local variable `vh` is assigned to but never used | tools/shots.py:426 | 1 | 1 | 2 | 1 | 15 |
| unused variable: Local variable `vw` is assigned to but never used | tools/shots.py:426 | 1 | 1 | 2 | 1 | 15 |
| unused variable: Local variable `layer` is assigned to but never used | tools/smoke.py:1299 | 1 | 1 | 2 | 1 | 15 |
| unused variable 'exc' (100% sure) | tools/test_smoke_parts.py:158 | 1 | 1 | 2 | 1 | 15 |
| unused export `Instrument` (drop `export` only) | src/engine/audio.ts:538 | 0 | 1 | 2 | 1 | 15 |
| unused export `VOICE_CAP` (drop `export` only) | src/engine/drop.ts:26 | 0 | 1 | 2 | 1 | 15 |
| unused export `MAX_ACTIVE_FX` (drop `export` only) | src/engine/index.ts:172 | 0 | 1 | 2 | 1 | 15 |
| unused export `RECORD_TAIL` (drop `export` only) | src/engine/index.ts:195 | 0 | 1 | 2 | 1 | 15 |
| unused export `STEPS_PER_BAR` (drop `export` only) | src/engine/index.ts:2509 | 0 | 1 | 2 | 1 | 15 |
| unused export `colourMoods` (drop `export` only) | src/engine/index.ts:66 | 0 | 1 | 2 | 1 | 15 |
| unused export `songColour` (drop `export` only) | src/engine/index.ts:66 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `MacroInstrument` (drop `export` only) | src/engine/index.ts:85 | 0 | 1 | 2 | 1 | 15 |
| unused export `macroPosition` (drop `export` only) | src/engine/index.ts:86 | 0 | 1 | 2 | 1 | 15 |
| unused export `LEAD_SHAPES` (drop `export` only) | src/engine/index.ts:87 | 0 | 1 | 2 | 1 | 15 |
| unused export `windSteps` (drop `export` only) | src/engine/index.ts:94 | 0 | 1 | 2 | 1 | 15 |
| unused export `HANDS_BARS` (drop `export` only) | src/engine/index.ts:99 | 0 | 1 | 2 | 1 | 15 |
| unused export `KICK_KEYS` (drop `export` only) | src/engine/kick.ts:91 | 0 | 1 | 2 | 1 | 15 |
| unused export `nativeParam` (drop `export` only) | src/engine/mods.ts:16 | 0 | 1 | 2 | 1 | 15 |
| unused export `glideParam` (drop `export` only) | src/engine/mods.ts:29 | 0 | 1 | 2 | 1 | 15 |
| unused export `PUNCH_SEED` (drop `export` only) | src/engine/punch.ts:20 | 0 | 1 | 2 | 1 | 15 |
| unused export `MP3_KBPS` (drop `export` only) | src/engine/recorder.ts:55 | 0 | 1 | 2 | 1 | 15 |
| unused export `FINISH_TIMEOUT_MS` (drop `export` only) | src/engine/recorder.ts:58 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `LanePhrase` (drop `export` only) | src/engine/sequencer.ts:208 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `P7PatchKey` (drop `export` only) | src/engine/song.ts:144 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `ChordBars` (drop `export` only) | src/engine/song.ts:240 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `DrumsPattern` (drop `export` only) | src/engine/song.ts:242 | 0 | 1 | 2 | 1 | 15 |
| unused export `CHORD_LENGTHS` (drop `export` only) | src/engine/song.ts:354 | 0 | 1 | 2 | 1 | 15 |
| unused export `OLD_LAYER2_LEVEL` (drop `export` only) | src/engine/song.ts:654 | 0 | 1 | 2 | 1 | 15 |
| unused export `LAB_VIBES` (drop `export` only) | src/lab/LabPage.tsx:62 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `VersionTally` (drop `export` only) | src/lab/lab.ts:310 | 0 | 1 | 2 | 1 | 15 |
| unused export `SHORT_OUT` (drop `export` only) | src/lab/lab.ts:382 | 0 | 1 | 2 | 1 | 15 |
| unused export `isRound3` (drop `export` only) | src/lab/lab.ts:403 | 0 | 1 | 2 | 1 | 15 |
| unused export `labSection` (drop `export` only) | src/lab/lab.ts:61 | 0 | 1 | 2 | 1 | 15 |
| unused export `chordLabel` (drop `export` only) | src/music/chords.ts:28 | 0 | 1 | 2 | 1 | 15 |
| unused export `fileId` (drop `export` only) | src/music/data.ts:125 | 0 | 1 | 2 | 1 | 15 |
| unused export `CELL_BEATS` (drop `export` only) | src/music/data.ts:229 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `PatchFor` (drop `export` only) | src/music/data.ts:251 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `StyleSection` (drop `export` only) | src/music/data.ts:292 | 0 | 1 | 2 | 1 | 15 |
| unused export `MAX_ROLL` (drop `export` only) | src/music/data.ts:45 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `DropWind` (drop `export` only) | src/music/drop.ts:10 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `DropCliff` (drop `export` only) | src/music/drop.ts:13 | 0 | 1 | 2 | 1 | 15 |
| unused export `HELD_ORDER` (drop `export` only) | src/music/drop.ts:435 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `DropBuild` (drop `export` only) | src/music/drop.ts:8 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `FxKnobDef` (drop `export` only) | src/music/effects.ts:167 | 0 | 1 | 2 | 1 | 15 |
| unused export `SYNC_RATE_LABEL` (drop `export` only) | src/music/effects.ts:41 | 0 | 1 | 2 | 1 | 15 |
| unused export `SWEEP_RATE_LABEL` (drop `export` only) | src/music/effects.ts:56 | 0 | 1 | 2 | 1 | 15 |
| unused export `ECHO_BEATS` (drop `export` only) | src/music/effects.ts:66 | 0 | 1 | 2 | 1 | 15 |
| unused export `ECHO_LABEL` (drop `export` only) | src/music/effects.ts:67 | 0 | 1 | 2 | 1 | 15 |
| unused export `VOWEL_RATES` (drop `export` only) | src/music/effects.ts:71 | 0 | 1 | 2 | 1 | 15 |
| unused export `VOWEL_RATE_LABEL` (drop `export` only) | src/music/effects.ts:72 | 0 | 1 | 2 | 1 | 15 |
| unused export `VOWELS` (drop `export` only) | src/music/effects.ts:76 | 0 | 1 | 2 | 1 | 15 |
| unused export `scaleSteps` (drop `export` only) | src/music/harmony.ts:165 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `LaneRole` (drop `export` only) | src/music/harmony.ts:43 | 0 | 1 | 2 | 1 | 15 |
| unused export `KICK_CLICK_S` (drop `export` only) | src/music/kick.ts:41 | 0 | 1 | 2 | 1 | 15 |
| unused export `KICK_CLICK_MAX` (drop `export` only) | src/music/kick.ts:43 | 0 | 1 | 2 | 1 | 15 |
| unused export `KICK_PUNCH_BAND` (drop `export` only) | src/music/kick.ts:53 | 0 | 1 | 2 | 1 | 15 |
| unused export `AUDIBLE_AT` (drop `export` only) | src/music/knobHarness.testkit.ts:20 | 0 | 1 | 2 | 1 | 15 |
| unused export `KNOB_BARS` (drop `export` only) | src/music/knobHarness.testkit.ts:21 | 0 | 1 | 2 | 1 | 15 |
| unused export `fullNotes` (drop `export` only) | src/music/knobHarness.testkit.ts:72 | 0 | 1 | 2 | 1 | 15 |
| unused export `knobBars` (drop `export` only) | src/music/knobHarness.testkit.ts:91 | 0 | 1 | 2 | 1 | 15 |
| unused export `LEAD_RANGE` (drop `export` only) | src/music/lead.ts:79 | 0 | 1 | 2 | 1 | 15 |
| unused export `summary` (drop `export` only) | src/music/leadAudit.ts:83 | 0 | 1 | 2 | 1 | 15 |
| unused export `DRIFT_MAX` (drop `export` only) | src/music/leadDrift.ts:13 | 0 | 1 | 2 | 1 | 15 |
| unused export `DRIFT_END_REST` (drop `export` only) | src/music/leadDrift.ts:41 | 0 | 1 | 2 | 1 | 15 |
| unused export `anchorPath` (drop `export` only) | src/music/leadMotif.ts:1012 | 0 | 1 | 2 | 1 | 15 |
| unused export `freeShape` (drop `export` only) | src/music/leadMotif.ts:1048 | 0 | 1 | 2 | 1 | 15 |
| unused export `PEAK_TRIES` (drop `export` only) | src/music/leadMotif.ts:1061 | 0 | 1 | 2 | 1 | 15 |
| unused export `unitSteps` (drop `export` only) | src/music/leadMotif.ts:117 | 0 | 1 | 2 | 1 | 15 |
| unused export `motifPitches` (drop `export` only) | src/music/leadMotif.ts:129 | 0 | 1 | 2 | 1 | 15 |
| unused export `placeBigLeaps` (drop `export` only) | src/music/leadMotif.ts:1352 | 0 | 1 | 2 | 1 | 15 |
| unused export `LEAN_WEIGHT` (drop `export` only) | src/music/leadMotif.ts:173 | 0 | 1 | 2 | 1 | 15 |
| unused export `leanTargets` (drop `export` only) | src/music/leadMotif.ts:179 | 0 | 1 | 2 | 1 | 15 |
| unused export `REALIZE_TRIES` (drop `export` only) | src/music/leadMotif.ts:28 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `MotifRole` (drop `export` only) | src/music/leadMotif.ts:34 | 0 | 1 | 2 | 1 | 15 |
| unused export `motifOnsets` (drop `export` only) | src/music/leadMotif.ts:372 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `RealizedNote` (drop `export` only) | src/music/leadMotif.ts:486 | 0 | 1 | 2 | 1 | 15 |
| unused export `tailLast` (drop `export` only) | src/music/leadMotif.ts:855 | 0 | 1 | 2 | 1 | 15 |
| unused export `halfMove` (drop `export` only) | src/music/leadMotif.ts:870 | 0 | 1 | 2 | 1 | 15 |
| unused export `rollSequence` (drop `export` only) | src/music/leadMotif.ts:992 | 0 | 1 | 2 | 1 | 15 |
| unused export `bigLeapAt` (drop `export` only) | src/music/leadPlanned.ts:299 | 0 | 1 | 2 | 1 | 15 |
| unused export `vary` (drop `export` only) | src/music/leadPlanned.ts:355 | 0 | 1 | 2 | 1 | 15 |
| unused export `PRINT_SONG` (drop `export` only) | src/music/leadPrint.ts:24 | 0 | 1 | 2 | 1 | 15 |
| unused export `printStyle` (drop `export` only) | src/music/leadPrint.ts:53 | 0 | 1 | 2 | 1 | 15 |
| unused export `PULSE_LEN` (drop `export` only) | src/music/leadStyles.ts:56 | 0 | 1 | 2 | 1 | 15 |
| unused export `planFor` (drop `export` only) | src/music/leadStyles.ts:66 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `BandLine` (drop `export` only) | src/music/melodyTable.testkit.ts:129 | 0 | 1 | 2 | 1 | 15 |
| unused export `bandLines` (drop `export` only) | src/music/melodyTable.testkit.ts:140 | 0 | 1 | 2 | 1 | 15 |
| unused export `bandsSection` (drop `export` only) | src/music/melodyTable.testkit.ts:164 | 0 | 1 | 2 | 1 | 15 |
| unused export `floorMisses` (drop `export` only) | src/music/melodyTable.testkit.ts:177 | 0 | 1 | 2 | 1 | 15 |
| unused export `unmetSection` (drop `export` only) | src/music/melodyTable.testkit.ts:208 | 0 | 1 | 2 | 1 | 15 |
| unused export `otherMarks` (drop `export` only) | src/music/melodyTable.testkit.ts:273 | 0 | 1 | 2 | 1 | 15 |
| unused export `TABLE_HEAD` (drop `export` only) | src/music/melodyTable.testkit.ts:280 | 0 | 1 | 2 | 1 | 15 |
| unused export `assemble` (drop `export` only) | src/music/melodyTable.testkit.ts:286 | 0 | 1 | 2 | 1 | 15 |
| unused export `floorsLine` (drop `export` only) | src/music/melodyTable.testkit.ts:308 | 0 | 1 | 2 | 1 | 15 |
| unused export `BAND_FILE` (drop `export` only) | src/music/melodyTable.testkit.ts:33 | 0 | 1 | 2 | 1 | 15 |
| unused export `FIXED_CAP` (drop `export` only) | src/music/melodyTable.testkit.ts:42 | 0 | 1 | 2 | 1 | 15 |
| unused export `TABLE_SEEDS` (drop `export` only) | src/music/melodyTable.testkit.ts:43 | 0 | 1 | 2 | 1 | 15 |
| unused export `speedRate` (drop `export` only) | src/music/morph.ts:231 | 0 | 1 | 2 | 1 | 15 |
| unused export `MORPH_SPEED` (drop `export` only) | src/music/morph.ts:80 | 0 | 1 | 2 | 1 | 15 |
| unused export `MORPH_DEPTH` (drop `export` only) | src/music/morph.ts:81 | 0 | 1 | 2 | 1 | 15 |
| unused export `textSeed` (drop `export` only) | src/music/morph.ts:94 | 0 | 1 | 2 | 1 | 15 |
| unused export `UNIT_BEATS` (drop `export` only) | src/music/punch.ts:25 | 0 | 1 | 2 | 1 | 15 |
| unused export `RAMP_MAX` (drop `export` only) | src/music/punch.ts:55 | 0 | 1 | 2 | 1 | 15 |
| unused export `REVERB_IR` (drop `export` only) | src/music/sound.ts:139 | 0 | 1 | 2 | 1 | 15 |
| unused export `REVERB_FADE_IN` (drop `export` only) | src/music/sound.ts:152 | 0 | 1 | 2 | 1 | 15 |
| unused export `DRUM_DECAY_BASE` (drop `export` only) | src/music/sound.ts:18 | 0 | 1 | 2 | 1 | 15 |
| unused export `DRUM_DECAY_MAX_BEATS` (drop `export` only) | src/music/sound.ts:20 | 0 | 1 | 2 | 1 | 15 |
| unused export `styleSeed` (drop `export` only) | src/music/styles.ts:83 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `SongRecord` (drop `export` only) | src/store/library.ts:22 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `BagState` (drop `export` only) | src/store/vibeBag.ts:47 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `Stoppable` (drop `export` only) | src/ui/background.ts:18 | 0 | 1 | 2 | 1 | 15 |
| unused export `VIEW6` (drop `export` only) | src/ui/components.tsx:243 | 0 | 1 | 2 | 1 | 15 |
| unused export `CHIPS_PER_ROW` (drop `export` only) | src/ui/components.tsx:522 | 0 | 1 | 2 | 1 | 15 |
| unused export `NO_FIT` (drop `export` only) | src/ui/fit.ts:100 | 0 | 1 | 2 | 1 | 15 |
| unused export `overflows` (drop `export` only) | src/ui/fit.ts:38 | 0 | 1 | 2 | 1 | 15 |
| unused export `FIT_CONTROLS` (drop `export` only) | src/ui/fit.ts:8 | 0 | 1 | 2 | 1 | 15 |
| unused export `fitAll` (drop `export` only) | src/ui/fit.ts:82 | 0 | 1 | 2 | 1 | 15 |
| unused export `fitSoon` (drop `export` only) | src/ui/fit.ts:88 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `PadLane` (drop `export` only) | src/ui/harmonyPad.ts:23 | 0 | 1 | 2 | 1 | 15 |
| unused export `DRAWN_PATHS` (drop `export` only) | src/ui/icons.tsx:107 | 0 | 1 | 2 | 1 | 15 |
| unused export `DRAG_SPAN_PX` (drop `export` only) | src/ui/logic.ts:15 | 0 | 1 | 2 | 1 | 15 |
| unused export `LAYER_MODE_TITLE` (drop `export` only) | src/ui/logic.ts:470 | 0 | 1 | 2 | 1 | 15 |
| unused export `LEAD_SHAPE_LABEL` (drop `export` only) | src/ui/logic.ts:509 | 0 | 1 | 2 | 1 | 15 |
| unused exported type `LeadKnobKey` (drop `export` only) | src/ui/logic.ts:512 | 0 | 1 | 2 | 1 | 15 |
| unused export `FM_RATIOS` (drop `export` only) | src/ui/logic.ts:609 | 0 | 1 | 2 | 1 | 15 |
| unused export `storedLook` (drop `export` only) | src/ui/lookSwitch.ts:14 | 0 | 1 | 2 | 1 | 15 |
| unused export `startLook` (drop `export` only) | src/ui/lookSwitch.ts:75 | 0 | 1 | 2 | 1 | 15 |
| unused export `MORPH_NAME` (drop `export` only) | src/ui/morph.tsx:36 | 0 | 1 | 2 | 1 | 15 |
| unused export `GHOSTS` (drop `export` only) | src/ui/motion.ts:101 | 0 | 1 | 2 | 1 | 15 |
| unused export `motionOn` (drop `export` only) | src/ui/motion.ts:52 | 0 | 1 | 2 | 1 | 15 |
| unused export `MOVERS` (drop `export` only) | src/ui/motion.ts:98 | 0 | 1 | 2 | 1 | 15 |
| unused export `PICK_PAD` (drop `export` only) | src/ui/picker.ts:15 | 0 | 1 | 2 | 1 | 15 |
| unused export `PICK_HEAD` (drop `export` only) | src/ui/picker.ts:17 | 0 | 1 | 2 | 1 | 15 |
| unused export `PICK_LINE` (drop `export` only) | src/ui/picker.ts:19 | 0 | 1 | 2 | 1 | 15 |
| unused export `PICK_COLS` (drop `export` only) | src/ui/picker.ts:21 | 0 | 1 | 2 | 1 | 15 |
| unused export `PUNCH_NAME` (drop `export` only) | src/ui/punch.tsx:18 | 0 | 1 | 2 | 1 | 15 |
| unused export `SIZE_CLASSES` (drop `export` only) | src/ui/size.ts:15 | 0 | 1 | 2 | 1 | 15 |
| unused export `TABLET_MIN_PX` (drop `export` only) | src/ui/size.ts:18 | 0 | 1 | 2 | 1 | 15 |
| unused export `PORTRAIT_MIN_H_PX` (drop `export` only) | src/ui/size.ts:20 | 0 | 1 | 2 | 1 | 15 |
| unused export `LANDSCAPE_MIN_PX` (drop `export` only) | src/ui/size.ts:22 | 0 | 1 | 2 | 1 | 15 |
| unused export `HeadName` (drop `export` only) | src/ui/tabs/InstrumentTab.tsx:142 | 0 | 1 | 2 | 1 | 15 |
| unused export `cramped` (drop `export` only) | src/ui/tabs/full.ts:32 | 0 | 1 | 2 | 1 | 15 |
| unused export `FAMILY_COLOR` (drop `export` only) | src/ui/vibes.tsx:17 | 0 | 1 | 2 | 1 | 15 |
| unused export `drawNext` (drop `export` only) | src/ui/vibes.tsx:60 | 0 | 1 | 2 | 1 | 15 |
| unused import: `math` imported but unused | tools/driftjump.py:17 | 1 | 1 | 1 | 1 | 10 |

## Totals

- Lines of code (non-blank, TypeScript/JavaScript, Python): 61974
- Lines flagged: 1753
- Duplicate blocks: 145
- Unused dependencies: 0
- Full test run: not available (no .gate/ledger.json)
- Bundle, dist js: 247071 bytes
- Bundle, dist css: 14077 bytes

## Likely false positives

Not counted above. Check each one before any deletion.

- No finding matched the rules for this list.

Files loaded by HTML, a worker or a worklet. knip got them as entry points for this run. To make that permanent, add an `entry` (not an ignore) to the knip config:

```json
{"entry": ["src/engine/mp3.worker.ts", "src/main.tsx"]}
```

- `src/engine/mp3.worker.ts`, loaded by `src/engine/recorder.ts`
- `src/main.tsx`, loaded by `index.html`

## Proposed budgets

Today's value plus 5 %, for `.agent/profile.toml`. A budget stops growth; cutting comes later.

```toml
[budget]
code_lines = 65073
# full_minutes: not proposed, no full-run time
```

## Notes

- Not counted: `docs/`, build output, vendored and minified files; lines in HTML, CSS and other languages.
- deptry: not applicable, no pyproject.toml or requirements.txt at the root.

## Checked by hand (lane 2, 22 Dec 2026)

54 findings have priority 20 or more. 44 hold and are rows LR1 to LR44 in `docs/BACKLOG.md`. 10 are false:

- The 9 "unused class" findings in `tools/test_*.py` are `unittest.TestCase` classes; `unittest.main()` finds them and `npm run check` runs them.
- `src/styles/drone.ts:51-70` against `src/styles/ambient.ts:54-73`: two vibes' own data with the same shape and different values. Sharing it would tie one vibe's sound to the other's.

Checked for the exports: no file imports the name through the flagged file, and no `import *` or dynamic import of it. Not checked: a build and test run with each export removed.

## Step H3 (22 Dec 2026): rows LR1 to LR44

All 44 rows held; none was false. Checked again for LR1 to LR38: every `import` and `export ... from` of each name, `import *`, dynamic `import()`, and the name as text in `src`, `tools` and the lab.

- LR1 and LR34 to LR38: nothing else used the code, so the code went too.
- LR2 to LR33: the re-export went; the code stays where it is defined.
- LR39, LR40, LR42 and LR44: one file of fakes, `src/engine/fakes.testkit.ts`.
- LR41: `profileLines` in `src/music/profiles4.testkit.ts`. Test names are the same.
- LR43: `RAW_TAP` in `tools/kickcheck.py`. `RAW_READ` and `RAW_START` are the same strings as before.

Build against main's, same machine: `dist/` differs in the app's script only (and its name in `index.html`). Unminified, the one difference is that `cells.ids;` and `cells.byId;` are gone: two property reads the bundler had kept from `CELL_IDS` and `CELLS`. They read a plain object and use nothing, so sound cannot change.
