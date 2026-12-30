/**
 * The frame (P1, spec 8.6), top to bottom on every tab: the header (New jam, Songs, Simple and
 * Advanced), the tab's own content, the section strip, the transport bar and the tab bar. Nothing
 * scrolls. The UI reads the song and the position from the engine and calls the engine for every
 * change; it never touches audio.
 */
import type { JSX } from "preact";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { Engine, LIMITS, type LaneBar, type LatencyHint, type Pending, type Position, type RecordInfo, type Song, type Take } from "../engine/index.ts";
import type { Keeper } from "../store/keeper.ts";
import { APP_NAME, LOOK, fileName, word } from "../look.ts";
import { Choice, Sheet, radio, useDial, useLongPress } from "./components.tsx";
import { startFit } from "./fit.ts";
import { holdAwake } from "./awake.ts";
import { canShare as canShareFiles, save as saveFile, share as shareFiles } from "../engines/file-out.js";
import { stopInBackground } from "./background.ts";
import { nativeSave, nativeShare, takeBridge } from "./takeOut.ts";
import { DrawnIcon, Icon, Shape } from "./icons.tsx";
import { noThrows } from "./tap.ts";
import { showLanes, startMotion } from "./motion.ts";
import { deskColumns } from "./desk.ts";
import { PunchPads } from "./punch.tsx";
import { barLabel, beatLights, clockLabel, editedSection, keepChosen, recordLabel, sectionLetter, sizeLabel, stripState, stripWord, tapPlay, widestBar } from "./logic.ts";
import { SectionSheet, SongsSheet } from "./sheets.tsx";
import { VibeControl, VibePicker } from "./vibes.tsx";
import { loadMode, saveMode } from "./mode.ts";
import { TAB_COLOR, TabIcon, VIEWS, tabWord, type Tab } from "./theme.tsx";
import { deskColumnPx, deskLeftPx, openingPanel, PANEL_TABS, roomyFor, tabletPanel, type PanelTab, type SizeClass, type SizeWatch } from "./size.ts";
import { PlayTab } from "./tabs/PlayTab.tsx";
import { DeskPads } from "./tabs/DeskPads.tsx";
import { DropRow } from "./drop.tsx";
import { MorphButton } from "./morph.tsx";
import { ChordsTab } from "./tabs/ChordsTab.tsx";
import { HarmonyPad } from "./harmony.tsx";
import { InstrumentTab } from "./tabs/InstrumentTab.tsx";
import { MixTab } from "./tabs/MixTab.tsx";
import { LayerTab } from "./tabs/LayerTab.tsx";
import { SimpleInstrumentTab, SimpleLayerTab } from "./tabs/SimpleTab.tsx";

/** What every tab gets: the engine, a fresh copy of the song, the position and the edited section. */
export interface Ctx {
  engine: Engine;
  song: Song;
  pos: Position;
  pending: Pending;
  /** Section being edited. */
  edit: number;
  /** Section heard now (or the one Play starts from). */
  playing: number;
  /** Every instrument's bar as notes (spec 8.12): the bar shown, or the first bar Play starts with. */
  lanes: LaneBar;
  goTab: (t: Tab) => void;
  hint: LatencyHint;
  keeper: Keeper;
  /** Advanced mode (spec 8.1): app-wide, remembered; it changes what is shown, never what is heard. */
  advanced: boolean;
  /**
   * The tab body is tall enough to show the filter XY pad and the sends under every page. When it is
   * not, instrument tabs give them a page of their own, so nothing scrolls.
   */
  roomy: boolean;
  /** A tablet layout (spec 9.1): display only. T2: Advanced panels there show every page at once where they fit (useFull in tabs/full.ts). */
  tablet: boolean;
  /** F6 slice b (spec 10.6): the desk (tablet landscape), where the performing controls are fitted to the thumbs' reach. */
  desk?: boolean;
  /** The first bar of each section, for a theme whose desk shows them all (src/look.ts, `clips`). */
  clips?: LaneBar[];
  /** Start the audio (from a tap); false when it failed (the error is shown). */
  startAudio: () => Promise<boolean>;
  /** Open the vibe picker. */
  openVibes: () => void;
}

/** Watches the tab body's height. */
function useRoomy(ref: { current: HTMLElement | null }, layout: SizeClass): boolean {
  const [roomy, setRoomy] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = (): void => setRoomy(roomyFor(layout, el.clientHeight));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
    // T1: a new layout mounts a new tab body; watch that one.
  }, [ref, layout]);
  return roomy;
}

/** One tile of the section strip: a tap plays it from the next bar line; a hold opens its sheet. */
function StripTile({
  i,
  name,
  view,
  onTap,
  onHold,
}: {
  i: number;
  name: string;
  view: ReturnType<typeof stripState>;
  onTap: () => void;
  onHold: () => void;
}) {
  const press = useLongPress(onTap, onHold);
  return (
    <button
      class={`sec${view.isPlaying ? " playing" : ""}${view.isEdit ? " edit" : ""}${view.isNext ? " pending" : ""}`}
      data-strip={i}
      aria-label={`Section ${sectionLetter(i)} ${name}: ${view.sub}. Tap to play from the next bar, hold for options`}
      {...press}
    >
      <b>{sectionLetter(i)}</b>
      {/* L1 review S2: the section's own name (stored, as a song name is) is marked, so the stylesheet does not lower-case it. */}
      <span data-name={view.sub === stripWord(name) ? "" : undefined}>{view.sub}</span>
    </button>
  );
}

/**
 * Keep the screen on while playing (spec section 2). Released on stop; re-taken when the page returns. In the APK
 * the WebView has no Wake Lock API, so the native shell's keep-screen-on flag is set (G6). The toolkit's engine
 * `wake-lock` does both (awake.ts).
 */
function useWakeLock(on: boolean): void {
  useEffect(() => holdAwake(on), [on]);
}

/** The record state, re-read on every engine change and four times a second while a take runs (display only). */
function useRecordInfo(engine: Engine): RecordInfo {
  const [info, setInfo] = useState<RecordInfo>(() => engine.recordInfo());
  useEffect(() => engine.onChange(() => setInfo(engine.recordInfo())), [engine]);
  const running = info.state === "recording" || info.state === "finishing";
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setInfo(engine.recordInfo()), 250);
    return () => clearInterval(t);
  }, [engine, running]);
  return info;
}

/** An empty place for a theme (src/look.ts); one that gets nothing is not on the page. */
function Slot({ name }: { name: keyof typeof LOOK.slots }) {
  const html = LOOK.slots[name];
  return html === undefined ? null : <div data-slot={name} dangerouslySetInnerHTML={{ __html: html }} />;
}

type NamedTake = Take & { name: string };

/**
 * A finished take: save it to the phone or share it. In the APK both go through the native TakePlugin (G6 review E1,
 * takeOut.ts) and the message is the plugin's answer; in a browser the download link and the Web Share API, through
 * the engine file-out (GRV-1).
 */
function TakeSheet({ take, onClose }: { take: NamedTake; onClose: () => void }) {
  // Built once per take: App re-renders on every position change (G5 review M4).
  const { file, canShare, bridge } = useMemo(() => {
    const f = new File([take.file], take.name, { type: "audio/mpeg" });
    const b = takeBridge();
    return { file: f, bridge: b, canShare: b !== null || canShareFiles([f]) };
  }, [take]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const native = async (run: () => Promise<string>, working: string): Promise<void> => {
    setBusy(true);
    setMsg(working);
    try {
      setMsg(await run());
    } finally {
      setBusy(false);
    }
  };
  const save = (): void => {
    if (bridge) {
      void native(() => nativeSave(bridge, file, take.name), "Saving…");
      return;
    }
    // GRV-1: the download and the share sheet are the engine file-out (src/engines/file-out.js).
    saveFile(file);
    setMsg("Saved to Downloads.");
  };
  const share = async (): Promise<void> => {
    if (bridge) return native(() => nativeShare(bridge, file, take.name), "Opening share…");
    // false when the user left the sheet, or the browser refused: the Save button still works.
    await shareFiles([file], { title: take.name });
  };
  return (
    <Sheet onClose={onClose}>
      <h2>Take recorded</h2>
      <p class="note" id="take-info">
        {take.name} · {clockLabel(take.seconds)} · {sizeLabel(take.bytes)} MP3
      </p>
      <div class="menu">
        <button class="btn" id="take-save" disabled={busy} onClick={save}>
          Save MP3
        </button>
        <button class="btn" id="take-share" disabled={!canShare || busy} onClick={() => void share()}>
          Share
        </button>
        <button class="btn" id="take-close" onClick={onClose}>
          Close
        </button>
      </div>
      {msg && <p class="note">{msg}</p>}
      <p class="note">The event log of this take is saved with the song.</p>
    </Sheet>
  );
}

/** The live size class (spec 9.1). Display only: a change re-lays the screen and never calls the engine. */
function useSizeClass(watch: SizeWatch): SizeClass {
  const [size, setSize] = useState<SizeClass>(() => watch.current);
  useEffect(() => {
    setSize(watch.current);
    return watch.on(setSize);
  }, [watch]);
  return size;
}

/** The tablet rail (spec 9.2): the seven instruments, icon over word; the chosen one's panel shows beside the pads. */
function Rail({ panel, setTab }: { panel: PanelTab; setTab: (t: Tab) => void }) {
  return (
    <nav class="rail">
      {PANEL_TABS.map((t) => (
        <button
          key={t}
          class={`tab${t === panel ? " on" : ""}`}
          style={{ "--c": TAB_COLOR[t] }}
          data-tab={t}
          aria-current={t === panel}
          onClick={() => setTab(t)}
        >
          <TabIcon tab={t} />
          <span>{tabWord(t)}</span>
        </button>
      ))}
    </nav>
  );
}

/**
 * The tablet frame (T1 slice a, spec 9.1 to 9.3): the pads (the Play tab, the section strip, the transport) and one
 * instrument (the rail and the chosen panel) both on screen. Landscape puts them side by side, the pads on the left;
 * portrait puts the panel on top and the pads in a dock at the bottom, the rail as its tab bar. Landscape's pads are the
 * desk (slice b, DeskPads); portrait's dock (slice c) is the same pads with the lanes in Simple; the panels are the
 * phone's instrument tabs in either mode (T2 shows Advanced without pages).
 */
function TabletShell(p: {
  size: SizeClass;
  ctx: Ctx;
  advanced: boolean;
  panel: PanelTab;
  setTab: (t: Tab) => void;
  bodyRef: { current: HTMLElement | null };
  header: JSX.Element;
  errors: JSX.Element;
  strip: JSX.Element;
  transport: JSX.Element;
  overlays: JSX.Element;
}) {
  const { ctx, advanced, panel } = p;
  const land = p.size === "landscape";
  const rail = <Rail panel={panel} setTab={p.setTab} />;
  // Landscape (slice b, spec 9.2): the punch pads' space and the grid as large pads, the strip as its column labels,
  // then DROP (with Morph beside it, P11) and the transport bar side by side. Portrait (slice c, spec 9.3): the dock, top
  // to bottom: the punch pads' space, the five lanes (Simple) or the grid (Advanced), DROP with Morph, the strip, the
  // transport bar and the rail as its tab bar.
  const drop = <DropRow ctx={ctx} />;
  const foot = LOOK.drop === "foot";
  const side = LOOK.transport === "side";
  // F6 slice b (spec 10.6): the section columns' widest, so the last section pad sits in the left thumb's reach.
  // F6 slice c (spec 9.2, 10.6): from 1280 px wide the punch pads stand as a column at the left edge (the stylesheet
  // places them and switches --deskcol to --deskcolp, the columns' widest beside them); narrower, a band over the grid.
  const pads = land ? (
    <section
      class="pads"
      style={{ "--deskcol": `${deskColumnPx(ctx.song.sections.length)}px`, "--deskcolp": `${deskColumnPx(ctx.song.sections.length, undefined, undefined, deskLeftPx(true), advanced)}px` }}
    >
      <PunchPads ctx={ctx} band />
      <main class="body padsbody">
        <DeskPads ctx={ctx} />
      </main>
      {p.strip}
      {!(foot && side) && (
        <div class="deck">
          {!foot && drop}
          {!side && p.transport}
        </div>
      )}
    </section>
  ) : (
    <section class="pads dock">
      <main class="body padsbody">
        <DeskPads ctx={ctx} lanes={!advanced} />
        {!foot && drop}
      </main>
      {p.strip}
      {p.transport}
      {rail}
      {foot && drop}
    </section>
  );
  const inst = (
    <section class="inst" data-panel={panel}>
      {land && rail}
      <main class="body" ref={p.bodyRef}>
        {p.errors}
        {panel === "harmony" && <HarmonyPad ctx={ctx} />}
        {panel === "chords" && <ChordsTab ctx={ctx} />}
        {panel === "mix" && <MixTab ctx={ctx} />}
        {(panel === "layer1" || panel === "layer2") &&
          (advanced ? <LayerTab ctx={ctx} id={panel} key={panel} /> : <SimpleLayerTab ctx={ctx} id={panel} key={`s${panel}`} />)}
        {(panel === "drums" || panel === "bass" || panel === "synth") &&
          (advanced ? (
            <InstrumentTab ctx={ctx} inst={panel} key={panel} />
          ) : (
            <SimpleInstrumentTab ctx={ctx} inst={panel} key={`s${panel}`} />
          ))}
      </main>
      {land && side && p.transport}
      {land && foot && drop}
    </section>
  );
  return (
    // The pads are always on screen: the Play tab's taller strip ("atplay") and, in Simple, the Now view ("now").
    <div ref={noThrows} class={`shell tablet ${p.size} atplay${advanced ? " adv" : ""}${advanced || land ? "" : " now"}`}>
      {p.header}
      {/* One order in both orientations, so a rotation re-lays the halves without remounting them; portrait's CSS puts
          the panel above the dock. */}
      <div class="desk">
        {pads}
        {inst}
      </div>
      <Slot name="foot" />
      {p.overlays}
    </div>
  );
}

export function App({ engine, hint, keeper, sizes }: { engine: Engine; hint: LatencyHint; keeper: Keeper; sizes: SizeWatch }) {
  const size = useSizeClass(sizes);
  const tablet = size !== "phone";
  const [song, setSong] = useState<Song>(() => engine.getSong());
  const [pos, setPos] = useState<Position>(() => engine.position());
  // P10d: the Play button shows the transport as Play and Stop set it, not the heard position (a lookahead behind).
  const [running, setRunning] = useState(() => engine.running);
  useEffect(() => engine.onRunning(setRunning), [engine]);
  const [pending, setPending] = useState<Pending>(() => engine.pendingShown());
  const [chosen, setChosen] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>("play");
  // F5 (spec 10.4): whether the phone's Play tab shows the harmony pad; kept across tab visits for the session (display
  // only). A tablet rotated to a phone with Harmony chosen shows the Play tab with the pad.
  const [padOn, setPadOn] = useState(false);
  const padShown = (padOn && LOOK.harmony === "strip") || tab === "harmony";
  const togglePad = (): void => {
    setPadOn(!padShown);
    if (padShown && tab === "harmony") setTab("play");
  };
  // T1: on a tablet the pads are always on screen, so the instrument half keeps its last panel while Play is chosen.
  // F6 (spec 10.6): tablet landscape opens on Harmony, tablet portrait on Chords as before.
  const lastPanel = useRef<PanelTab>(openingPanel(size));
  const panel = tabletPanel(tab, lastPanel.current);
  lastPanel.current = panel;
  const [advanced, setAdvancedState] = useState(() => loadMode() === "advanced");
  const setAdvanced = (on: boolean): void => {
    saveMode(on ? "advanced" : "simple");
    setAdvancedState(on);
  };
  const pickMode = (m: string): void => setAdvanced(m === "advanced");
  const [held, setHeld] = useState<number | null>(null);
  const [songs, setSongs] = useState(false);
  // F1 (spec 10.1): the app opens on the Play tab with the launch jam loaded; the picker opens only when asked.
  const [vibes, setVibes] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [take, setTake] = useState<NamedTake | null>(null);
  const [saveFailed, setSaveFailed] = useState(keeper.failed);
  const bodyRef = useRef<HTMLElement | null>(null);
  const roomy = useRoomy(bodyRef, size);
  const rec = useRecordInfo(engine);
  useEffect(() => engine.onTake((t) => setTake({ ...t, name: fileName(t.name) })), [engine]);
  useEffect(() => keeper.onChange(() => setSaveFailed(keeper.failed)), [keeper]);

  useEffect(() => {
    let lastSection = engine.position().section;
    const offPos = engine.onPosition((p) => {
      setPos(p);
      setPending(engine.pendingShown());
      // Switches land on the bar line: re-read the song there, and whenever the section changes.
      if (p.step === 0 || p.section !== lastSection || !p.playing) setSong(engine.getSong());
      lastSection = p.section;
    });
    const offChange = engine.onChange(() => {
      setSong(engine.getSong());
      setPending(engine.pendingShown());
      setPos(engine.position());
    });
    return () => {
      offPos();
      offChange();
    };
  }, [engine, keeper]);

  // Text fits its tile: re-fitted after any change on screen and on resize (display only).
  useEffect(() => (LOOK.fit ? startFit(document.body) : undefined), []);
  // One loop for every movement on screen (spec 8.12, Motion).
  useEffect(() => startMotion(engine), [engine]);

  // The lanes: read from the engine when the bar shown changes, and after a song change at most once per
  // animation frame (a dial drag changes the song on every event; P1b review M9), never per frame otherwise.
  const [songRev, setSongRev] = useState(0);
  const revFrame = useRef(0);
  useEffect(() => {
    if (revFrame.current) return;
    revFrame.current = requestAnimationFrame(() => {
      revFrame.current = 0;
      setSongRev((r) => r + 1);
    });
  }, [song]);
  useEffect(() => () => cancelAnimationFrame(revFrame.current), []);
  const lanes = useMemo(
    () => engine.lanes(pos.playing ? pos.bar : undefined),
    [engine, songRev, pos.bar, pos.playing, pos.section],
  );
  useEffect(() => showLanes(lanes), [lanes]);
  // A theme can show the first bar of each section: worked out on an engine without audio, as Morph's dry run (main.tsx).
  const clips = useMemo(() => {
    if (LOOK.clips !== "all" || size !== "landscape") return undefined;
    const e = new Engine();
    return song.sections.map((_, i) => (e.loadSong(song, i), e.lanes()));
  }, [songRev, size]);

  useWakeLock(pos.playing);
  // G6 (spec section 2): in the APK the jam stops when the app goes to the background (background.ts).
  useEffect(() => stopInBackground(engine, document), [engine]);

  const count = song.sections.length;
  const playing = Math.min(pos.section, count - 1);
  const edit = editedSection(chosen, playing, count);
  // A chosen section that no longer exists, or that is now the playing one, goes back to following;
  // Simple has no editing without playing.
  useEffect(() => {
    const keep = advanced ? keepChosen(chosen, playing, count) : null;
    if (keep !== chosen) setChosen(keep);
  }, [chosen, count, playing, advanced]);

  const startAudio = async (): Promise<boolean> => {
    if (engine.ready) return true;
    setStarting(true);
    try {
      await engine.init(hint);
      setError(null);
      return true;
    } catch (err) {
      setError(`Audio failed to start: ${String(err)}`);
      return false;
    } finally {
      setStarting(false);
    }
  };

  const togglePlay = (): Promise<void> => tapPlay(engine, startAudio);

  const [bpmPart, bpmRange] = useDial({ label: "Tempo, drag up or down", value: song.bpm, min: LIMITS.bpm[0], max: LIMITS.bpm[1], step: 1, way: "400", onChange: (v) => (engine.bpm = v) });
  const ctx: Ctx = {
    engine,
    song,
    pos,
    pending,
    edit,
    playing,
    lanes,
    goTab: setTab,
    hint,
    keeper,
    advanced,
    roomy,
    tablet,
    desk: size === "landscape",
    clips,
    startAudio,
    openVibes: () => setVibes(true),
  };
  const taking = rec.state === "recording" || rec.state === "finishing";
  // P10: a section tapped during the drop waits for its wind-down.
  const dropHeld = engine.dropShown().queued;
  const lights = beatLights(pos.playing, pos.step);
  // On the Advanced Play tab the strip is the grid's column labels: indented under its four columns.
  // T1: on tablet landscape the strip is the desk grid's column labels in both modes.
  const gridStrip = size === "landscape" || ((tablet || tab === "play") && advanced);
  // F5 slice d (spec 10.4, 8.9): on a phone's Play tab the Harmony switch is the strip's first cell, in the column under
  // the grid's row heads (Advanced's "Sections" label), in both modes, so DROP and Morph keep the whole of their row.
  const harmonyCell = !tablet && LOOK.harmony === "strip" && (tab === "play" || tab === "harmony");
  // F6 slice b (spec 10.6): on the desk the section pads lead from the left edge and the "Sections" label is last.
  const deskStrip = size === "landscape" && LOOK.heads === "end";
  const stripCols = size === "landscape"
    ? deskColumns(count, true)
    : `${gridStrip || harmonyCell ? "var(--rowhead) " : ""}repeat(${count}, minmax(0, 1fr))`;

  useLayoutEffect(() => LOOK.drawn({ size, view: tablet ? panel : tab, advanced, running }));

  // The pieces every layout shares (T1): the phone stacks them as spec 8.6 says; a tablet arranges them by spec 9.2 and 9.3.
  const header = (
    <header class="hdr">
      <Slot name="bar-start" />
      {/* L1b (spec 8.12): on a phone the header leads with the grv wordmark. */}
      {(!tablet || LOOK.wordmark === "all") && (
        <b class="wordmark" aria-hidden="true">
          {APP_NAME}
        </b>
      )}
      <button
        class="btn"
        id="new-jam"
        aria-label={`${word("New jam")}: pick a vibe; this jam stays in ${word("Songs")}`}
        onClick={() => setVibes(true)}
      >
        <Icon thing="New jam" />
        <span>{word("New jam")}</span>
      </button>
      <button class="btn" id="songs-open" aria-label={`${word("Songs")}: ${song.name}`} onClick={() => setSongs(true)}>
        <DrawnIcon name="queue" />
        <span>{word("Songs")}</span>
      </button>
      {/* T1 (spec 9.2, and the portrait reference image): on a tablet the header carries the vibe control. */}
      {tablet && <VibeControl ctx={ctx} onOpen={() => setVibes(true)} />}
      {LOOK.mode === "one" ? (
        <button class={`btn modeone${advanced ? " on" : ""}`} data-appmode="advanced" aria-pressed={advanced} onClick={() => setAdvanced(!advanced)}>
          {word("Advanced")}
        </button>
      ) : (
        <Choice cls="modesw" label="Mode" onPick={pickMode}>
          {(["simple", "advanced"] as const).map((m) => {
            const on = (m === "advanced") === advanced;
            return (
              <button key={m} class={`btn${on ? " on" : ""}`} data-appmode={m} {...radio(m, on, pickMode)}>
                {word(m === "simple" ? "Simple" : "Advanced")}
              </button>
            );
          })}
        </Choice>
      )}
      <Slot name="bar-end" />
    </header>
  );
  const errors = (
    <>
      {error && <p class="err">{error}</p>}
      {rec.error && rec.state === "off" && (
        <p class="err" id="rec-err">
          {rec.error}
        </p>
      )}
      {saveFailed && <p class="err">The song could not be saved on this phone (storage full or blocked).</p>}
    </>
  );
  const strip = (
    <div class="secs" style={{ gridTemplateColumns: stripCols }}>
      {harmonyCell ? (
        <button
          id="harmony"
          class={`tog harm ${padShown ? "on" : "off"}`}
          style={{ "--c": "var(--teal)" }}
          role="switch"
          aria-checked={padShown}
          aria-label={`Harmony pad: ${padShown ? "shown" : "hidden"}`}
          data-harmony={padShown ? "on" : "off"}
          onClick={togglePad}
        >
          <span class="mword">
            <Icon thing="Harmony" />
            <b>Harmony</b>
          </span>
        </button>
      ) : (
        gridStrip && !deskStrip && <div class="seclabel">{word("Sections")}</div>
      )}
      {song.sections.map((s, i) => (
        <StripTile
          key={i}
          i={i}
          name={s.name}
          view={stripState(i, { chosen, playing, running: pos.playing, queued: pending.section, name: s.name, afterDrop: dropHeld === i })}
          onTap={() => engine.switchSection(i)}
          onHold={() => setHeld(i)}
        />
      ))}
      {deskStrip && <div class="seclabel">{word("Sections")}</div>}
    </div>
  );
  const transport = (
    <div class="top">
      <button
        id="play"
        class={`play${running ? " on" : ""}`}
        aria-label={running ? "Stop" : "Play"}
        disabled={starting}
        onClick={() => void togglePlay()}
      >
        <Shape name={running ? "stop" : "play"} />
      </button>
      <div {...bpmPart} class="pill drag" id="bpm">
        <b aria-hidden="true">{song.bpm}</b>
        <span aria-hidden="true">{word("bpm")}</span>
        {bpmRange}
      </div>
      <div class="pill bar" aria-label="Bar and beat" data-nofit>
        <b id="bar" data-widest={widestBar(pos.playing, pos.bar)}>{barLabel(pos.playing, pos.bar, pos.step)}</b>
        <span>{word("bar")}</span>
      </div>
      <div class="beats" id="beats" data-nofit aria-label={`Beat ${lights.lastIndexOf(true) + 1} of 4`}>
        {lights.map((on, b) => (
          <i key={b} class={`${on ? "on" : ""}${b === 0 ? " one" : ""}`} data-beat={b} />
        ))}
      </div>
      {LOOK.morph === "transport" && <MorphButton ctx={ctx} />}
      <button
        id="rec"
        class={`rec ${rec.state}`}
        aria-label={LOOK.words.Record && rec.state === "off" ? `${LOOK.words.Record}: arm` : recordLabel(rec.state)}
        aria-pressed={rec.state !== "off"}
        disabled={rec.state === "finishing"}
        onClick={() => engine.record()}
      >
        <Shape name="record" />
        {LOOK.words.Record && !taking && <span>{LOOK.words.Record}</span>}
        {taking && (
          <b id="rec-time" data-nofit>
            {clockLabel(rec.seconds)}
          </b>
        )}
      </button>
    </div>
  );
  const overlays = (
    <>
      {vibes && <VibePicker ctx={ctx} onClose={() => setVibes(false)} />}
      {take && <TakeSheet take={take} onClose={() => setTake(null)} />}
      {songs && <SongsSheet ctx={ctx} onClose={() => setSongs(false)} />}
      {held !== null && (
        <SectionSheet
          ctx={ctx}
          index={held}
          advanced={advanced}
          chosen={chosen}
          onChoose={setChosen}
          onClose={() => setHeld(null)}
          key={held}
        />
      )}
    </>
  );

  if (tablet) return <TabletShell {...{ size, ctx, advanced, panel, setTab, bodyRef, header, errors, strip, transport, overlays }} />;
  // F5: Harmony is a rail panel on a tablet; on a phone (after a rotation) it is the Play tab with the pad shown.
  const ptab = tab === "harmony" ? "play" : tab;
  const view = VIEWS.includes(tab) ? tab : ptab;

  return (
    // P10d: "atplay" on the Play tab in both modes (the taller strip and DROP's row under the grid or the lanes, so DROP
    // and Morph keep one screen position); "now" on Simple's alone.
    <div ref={noThrows} class={`shell${ptab === "play" ? " atplay" : ""}${ptab === "play" && !advanced ? " now" : ""}`}>
      {header}

      <main class="body" ref={bodyRef}>
        {errors}
        {ptab === "play" && <PlayTab ctx={ctx} pad={padShown} />}
        {ptab === "chords" && <ChordsTab ctx={ctx} />}
        {ptab === "mix" && <MixTab ctx={ctx} />}
        {(tab === "layer1" || tab === "layer2") &&
          (advanced ? <LayerTab ctx={ctx} id={tab} key={tab} /> : <SimpleLayerTab ctx={ctx} id={tab} key={`s${tab}`} />)}
        {(tab === "drums" || tab === "bass" || tab === "synth") &&
          (advanced ? <InstrumentTab ctx={ctx} inst={tab} key={tab} /> : <SimpleInstrumentTab ctx={ctx} inst={tab} key={`s${tab}`} />)}
      </main>

      {strip}

      {transport}

      <nav
        class="tabs"
        style={{
          "--ti": VIEWS.indexOf(view),
          "--ti4x": VIEWS.indexOf(view) % 4,
          "--ti4y": Math.floor(VIEWS.indexOf(view) / 4),
        }}
      >
        <i class="marker" aria-hidden="true" />
        {VIEWS.map((t) => (
          <button
            key={t}
            class={`tab${t === view ? " on" : ""}`}
            style={{ "--c": TAB_COLOR[t] }}
            data-tab={t}
            aria-current={t === view}
            onClick={() => setTab(t)}
          >
            <TabIcon tab={t} />
            <span>{tabWord(t)}</span>
          </button>
        ))}
      </nav>

      {LOOK.drop === "foot" && <DropRow ctx={ctx} />}
      <Slot name="foot" />

      {overlays}
    </div>
  );
}
