/**
 * F3 (spec 10.3, 10.6), M8 (MELODY-SPEC 8): the lab at `#lab`, a plain page not linked from the UI. It plays through an Engine of its own
 * (src/engine/, never Tone.js here), opens no song store and writes only LAB_KEY, so it has no effect on the app or on
 * saved jams.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { Engine } from "../engine/index.ts";
import { noThrows } from "../ui/tap.ts";
import { SIGNATURE_IDS, STYLES, TOP_ORDER, vibeSong, vibeStart } from "../music/styles.ts";
import {
  DEFAULT_ROUND,
  LAB_KEY,
  LAB_SEEDS,
  PICKS,
  ROUND1_NEW,
  SIDES3,
  copyText,
  hasRound2,
  isRound2,
  barStop,
  firstOpen,
  labOrders,
  labSeeds,
  labSong,
  loadStore,
  pairLabel,
  pickOf,
  pxPerMm,
  reachFrom,
  saveStore,
  seedKey,
  seedKey2,
  roundDefaults,
  setBest,
  setSame,
  setVerdict,
  setPick,
  setVerdict2,
  shortPairs,
  shownPairs,
  sideBars,
  sideVersion,
  sideVersion2,
  sideVersion3,
  tallyLine,
  tallyLine2,
  tallyLine3,
  type LabPick,
  type LabRound,
  type LabStore,
  type ShortPair,
  type Round2Verdicts,
  type SeedVerdicts,
  type Side,
  type Side3,
  type Verdict,
} from "./lab.ts";

/**
 * All fifteen top vibes, in spec 10.2's order: F7's Signature first, then the fourteen. Signature plays version 3's
 * planner either way ("v3"), so it has round 1 only and the short round leaves it out (SHORT_OUT).
 */
export const LAB_VIBES: readonly string[] = [...SIGNATURE_IDS, ...TOP_ORDER.filter((id) => STYLES[id] && !SIGNATURE_IDS.includes(id))];

const vibeName = (id: string) => STYLES[id]?.name ?? id;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function Viewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio, sw: screen.width, sh: screen.height });
  const [v, setV] = useState(read);
  useEffect(() => {
    const on = () => setV(read());
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("orientationchange", on);
    };
  }, []);
  return (
    <p class="lab-vp" data-lab-viewport>
      Viewport {v.w} x {v.h}, devicePixelRatio {v.dpr}, screen {v.sw} x {v.sh}
    </p>
  );
}

function Reach() {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => noThrows(box.current), []);
  const [reach, setReach] = useState({ left: 0, right: 0 });
  const [dot, setDot] = useState<{ x: number; y: number } | null>(null);
  const side = useRef<"left" | "right" | null>(null);
  const long = Math.max(screen.width, screen.height);
  const mm = (px: number) => (px / pxPerMm(long)).toFixed(0);
  const move = (e: PointerEvent) => {
    const el = box.current;
    if (!el || !side.current) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const d = Math.round(reachFrom(side.current, x, y, r.width, r.height));
    setDot({ x, y });
    setReach((was) => (d > was[side.current!] ? { ...was, [side.current!]: d } : was));
  };
  return (
    <section class="lab-reach">
      <h2>Reach test (H5)</h2>
      <p>
        Hold the tablet in landscape as you play. Put your left thumb in the left half of the box and drag it as far as
        it goes without changing your grip, then let go; the same with your right thumb in the right half. Left reach
        and right reach are the farthest distance from that bottom corner of the box, in CSS px, then in mm worked out
        from the Y700's 189.5 mm long side. Send the viewport line and both reach lines.
      </p>
      <div
        ref={box}
        class="lab-reach-box"
        data-lab-reach
        onPointerDown={(e) => {
          const el = box.current!;
          el.setPointerCapture(e.pointerId);
          const r = el.getBoundingClientRect();
          side.current = e.clientX - r.left < r.width / 2 ? "left" : "right";
          move(e);
        }}
        onPointerMove={move}
        onPointerUp={() => (side.current = null)}
        onPointerCancel={() => (side.current = null)}
      >
        {dot && <span class="lab-dot" style={{ left: `${dot.x}px`, top: `${dot.y}px` }} />}
      </div>
      <p data-lab-reach-left>Left reach {reach.left} px, about {mm(reach.left)} mm</p>
      <p data-lab-reach-right>Right reach {reach.right} px, about {mm(reach.right)} mm</p>
      <button class="lab-btn" onClick={() => setReach({ left: 0, right: 0 })}>
        Reset reach
      </button>
    </section>
  );
}

/** What a Play button plays: round 1's side A or B, round 2's A, B or C, or the short round's A or B. */
type PlayKey = { vibe: string; index: number; round: LabRound; side: Side | Side3 };
const keyOf = (p: PlayKey) => (p.round === 1 ? `${p.vibe}:${p.index}:${p.side}` : `${p.vibe}:${p.index}:r${p.round}:${p.side}`);
const pairKey = (p: ShortPair) => `${p.vibe}:${p.index}`;
const PICK_LABEL: Record<LabPick, string> = { A: "A", B: "B", same: "Same", neither: "Neither" };

/** Copy results (MELODY-SPEC 8.3): the clipboard where it takes the text, else a selected read-only box. */
function CopyResults() {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState<string | null>(null);
  // Bumped on every refusal, so a second refused copy selects the box again (M8 M2).
  const [refused, setRefused] = useState(0);
  const box = useRef<HTMLTextAreaElement>(null);
  // One "Copied" timer at a time, so a second tap within 2 s keeps the label its full 2 s (M8 M3).
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  // Before paint, together with the box: after paint, the box is there for a moment and not selected (backlog/001).
  useLayoutEffect(() => {
    if (manual !== null && box.current) {
      box.current.focus();
      box.current.select();
    }
  }, [manual, refused]);
  const copy = async () => {
    const text = copyText(storage());
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") throw new Error("no clipboard");
      await navigator.clipboard.writeText(text);
      setManual(null);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        setCopied(false);
      }, 2000);
    } catch {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      setCopied(false);
      setManual(text);
      setRefused((n) => n + 1);
    }
  };
  return (
    <div class="lab-copy">
      <button class={`lab-btn${copied ? " on" : ""}`} data-lab-copy onClick={() => void copy()}>
        {copied ? "Copied" : "Copy results"}
      </button>
      {manual !== null && (
        <label class="lab-manual">
          Copy this by hand
          <textarea ref={box} class="lab-manual-box" data-lab-manual readOnly value={manual} />
        </label>
      )}
    </div>
  );
}

export function LabPage() {
  const engine = useRef<Engine | null>(null);
  const [store, setStore] = useState<LabStore>(() => loadStore(storage()));
  const [kept, setKept] = useState(true);
  const [playing, setPlaying] = useState<PlayKey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [round, setRoundState] = useState<LabRound>(DEFAULT_ROUND);
  // Neither switch is stored: the page's state only, set from roundDefaults on a round change (MELODY-SPEC 8.5).
  const [forward, setForward] = useState(roundDefaults(DEFAULT_ROUND).forward);
  const [bright, setBright] = useState(roundDefaults(DEFAULT_ROUND).bright);
  // The short round's side stop: the bar counter of the side playing and its unsubscribe from the engine's positions.
  const bars = useRef<{ off: () => void; count: ReturnType<typeof barStop> } | null>(null);
  const [heard, setHeard] = useState(0);
  const line = tallyLine(store, LAB_VIBES, vibeName);
  const line2 = tallyLine2(store, LAB_VIBES, vibeName);
  const line3 = tallyLine3(store, LAB_VIBES, vibeName);
  const pairs = shownPairs(store, LAB_VIBES);
  // Where the short round opens: the first shown pair with no pick, as the page loads or the round is chosen.
  const [opened, setOpened] = useState(() => {
    const o = firstOpen(store, LAB_VIBES);
    return o ? pairKey(o) : null;
  });
  const playingKey = playing ? keyOf(playing) : null;

  useEffect(() => {
    const w = window as unknown as { __lab: unknown };
    w.__lab = {
      engine: () => engine.current,
      playing: () => playingKey,
      store: () => store,
      key: LAB_KEY,
      round: () => round,
      forward: () => forward,
      bright: () => bright,
      opened: () => opened,
      heard: () => heard,
      // W5 review: the vibe's own song, for the smoke to compare against the song the engine plays (Bright lead, Lead
      // forward). A fresh copy each call; the page never stores it.
      vibe: (id: string) => vibeSong(id),
    };
  });

  useEffect(() => {
    if (round !== 3 || !opened) return;
    document.querySelector(`[data-lab-pair="${opened}"]`)?.scrollIntoView({ block: "center" });
  }, [round, opened]);

  useEffect(() => () => bars.current?.off(), []);

  const versionOf = (p: PlayKey) => {
    if (p.round === 1) return sideVersion(labSeeds(p.vibe)[p.index], p.side as Side);
    if (p.round === 2) return sideVersion2(labOrders(p.vibe)[p.index], p.side as Side3);
    const pair = shortPairs(LAB_VIBES).find((x) => x.vibe === p.vibe && x.index === p.index);
    if (!pair) throw new Error(`no pair ${p.vibe}:${p.index}`);
    return sideVersion3(pair.order, p.side as Side);
  };

  const unwatch = () => {
    bars.current?.off();
    bars.current = null;
  };

  const stop = () => {
    unwatch();
    engine.current?.stop();
    setPlaying(null);
  };

  const start = async (p: PlayKey, fwd: boolean, brt: boolean) => {
    if (!engine.current) {
      const e = new Engine();
      await e.init();
      engine.current = e;
    }
    const e = engine.current;
    unwatch();
    e.stop();
    const base = vibeSong(p.vibe);
    if (!base) return;
    const s = labSeeds(p.vibe)[p.index];
    const { song, section } = labSong(base, vibeStart(p.vibe), s.seed, versionOf(p), fwd, brt);
    e.loadSong(song, section);
    const limit = sideBars(p.round);
    if (limit !== null) {
      // Each side of the short round plays SHORT_BARS bars, then stops; Play again starts it over.
      const count = barStop(limit);
      setHeard(0);
      const off = e.onPosition((pos) => {
        if (!pos.playing) return;
        const done = count.see(pos);
        setHeard(count.heard());
        if (done) stop();
      });
      bars.current = { off, count };
    }
    e.play();
    setPlaying(p);
    setError(null);
  };

  const fail = (err: unknown) => setError(err instanceof Error ? err.message : String(err));

  const play = async (p: PlayKey) => {
    try {
      if (playingKey === keyOf(p)) {
        stop();
        return;
      }
      await start(p, forward, bright);
    } catch (err) {
      fail(err);
    }
  };

  // The side playing now is heard with a switch at once.
  const toggleForward = () => {
    const next = !forward;
    setForward(next);
    if (playing) start(playing, next, bright).catch(fail);
  };
  const toggleBright = () => {
    const next = !bright;
    setBright(next);
    if (playing) start(playing, forward, next).catch(fail);
  };

  const setRound = (r: LabRound) => {
    if (r === round) return;
    if (playing) stop();
    const d = roundDefaults(r);
    setForward(d.forward);
    setBright(d.bright);
    setRoundState(r);
    if (r === 3) {
      const o = firstOpen(store, LAB_VIBES);
      setOpened(o ? pairKey(o) : null);
    }
  };

  const keep = (next: LabStore) => {
    setStore(next);
    setKept(saveStore(storage(), next));
  };

  const judge = (vibe: string, index: number, side: Side, v: Verdict) => keep(setVerdict(store, vibe, index, labSeeds(vibe)[index], side, v));

  const roundBtn = (r: LabRound, label: string) => (
    <button class={`lab-btn${round === r ? " on" : ""}`} data-lab-round={String(r)} aria-pressed={round === r} onClick={() => setRound(r)}>
      {label}
    </button>
  );

  return (
    <div class="lab">
      <h1>Lab</h1>
      <p>
        Short round (H9): lead versions 3 and 4 as A and B, in an order drawn per pair, on the ten vibes with a planned
        lead, three seeds each. Each side plays 8 bars and stops. Tap A, B, Same (cannot tell them apart) or Neither
        (both boring); a vibe whose first two answers agree skips its third pair.
      </p>
      <p>
        Round 1: A and B are the old planner and version 3, {LAB_SEEDS} seeds a vibe, Keep or Kill each. Round 2: A, B and
        C are versions 1, 3 and 4, Keep or Kill each, then Best or Same. Only your ears say whether a line is good.
      </p>
      <div class="lab-bar">
        {roundBtn(3, "Short round")}
        {roundBtn(1, "Round 1")}
        {roundBtn(2, "Round 2")}
      </div>
      <div class="lab-bar">
        <button class={`lab-btn${forward ? " on" : ""}`} data-lab-forward aria-pressed={forward} onClick={toggleForward}>
          Lead forward {forward ? "on" : "off"}
        </button>
        <button class={`lab-btn${bright ? " on" : ""}`} data-lab-bright aria-pressed={bright} onClick={toggleBright}>
          Bright lead {bright ? "on" : "off"}
        </button>
      </div>
      <Viewport />
      <p class="lab-tally" data-lab-tally>
        Round 1: {line}
      </p>
      <p class="lab-tally" data-lab-tally2>
        Round 2: {line2}
      </p>
      <p class="lab-tally" data-lab-tally3>
        Short round: {line3}
      </p>
      <CopyResults />
      {!kept && <p class="lab-warn">Verdicts could not be stored on this device; they last until a reload.</p>}
      {error && <p class="lab-warn">{error}</p>}
      {round === 3 && (
        <section class="lab-short" data-lab-short>
          <h2>Which one has a theme?</h2>
          {pairs.map((p) => {
            const k = pairKey(p);
            const picked = pickOf(store, p);
            return (
              <div class={`lab-pair${opened === k ? " open" : ""}`} data-lab-pair={k} data-lab-open={opened === k ? "" : undefined} key={k}>
                <p class="lab-pair-head">
                  <span data-lab-pair-label>{pairLabel(p, LAB_VIBES)}</span> · {vibeName(p.vibe)}
                </p>
                <div class="lab-side">
                  {(["A", "B"] as const).map((side) => {
                    const key = `${k}:r3:${side}`;
                    return (
                      <button key={side} class={`lab-btn${playingKey === key ? " on" : ""}`} data-lab-play={key} onClick={() => void play({ vibe: p.vibe, index: p.index, round: 3, side })}>
                        {playingKey === key ? `Stop ${side}` : `Play ${side}`}
                      </button>
                    );
                  })}
                </div>
                <div class="lab-side">
                  {PICKS.map((pick) => (
                    <button
                      key={pick}
                      class={`lab-btn${picked === pick ? " on" : ""}`}
                      data-lab-pick={`${k}:r3:${pick}`}
                      aria-pressed={picked === pick}
                      onClick={() => keep(setPick(store, p, pick))}
                    >
                      {PICK_LABEL[pick]}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}
      {round !== 3 &&
        LAB_VIBES.map((vibe) => {
        const def = STYLES[vibe];
        const seeds = labSeeds(vibe);
        const base = vibeSong(vibe);
        const probe = base ? labSong(base, vibeStart(vibe), 0, ROUND1_NEW) : null;
        const lead = probe ? probe.song.sections[probe.section][probe.layer] : null;
        const r2 = hasRound2(def);
        const orders = labOrders(vibe);
        return (
          <section class="lab-vibe" data-lab-vibe={vibe} key={vibe}>
            <h2>{def.name}</h2>
            <p class="lab-note">
              {def.lead ? "Own profile" : "Generic profile"}, {lead?.gen.style ?? "pulse"} lead
              {probe?.forced ? "; its sections have no lead in Lead mode, so the lab switches Layer 1 to it" : ""}
              {(lead?.gen.style ?? "pulse") === "pulse" ? "; F3 leaves Pulse as it was, so A and B can sound the same" : ""}.
            </p>
            {!r2 && (
              <p class="lab-note" data-lab-only1>
                Versions 3 and 4 are the same planner here, so this vibe has round 1 only.
              </p>
            )}
            {(round === 1 || !r2) &&
              seeds.map((s, i) => {
                const v = store[seedKey(vibe, i)] as SeedVerdicts | undefined;
                const given = v && v.newSide === s.newSide ? v : undefined;
                return (
                  <div class="lab-seed" key={i}>
                    <span class="lab-seed-n">Seed {i + 1}</span>
                    {(["A", "B"] as const).map((side) => {
                      const key = `${vibe}:${i}:${side}`;
                      return (
                        <div class="lab-side" key={side}>
                          <button class={`lab-btn${playingKey === key ? " on" : ""}`} data-lab-play={key} onClick={() => void play({ vibe, index: i, round: 1, side })}>
                            {playingKey === key ? `Stop ${side}` : `Play ${side}`}
                          </button>
                          <button class={`lab-btn${given?.[side] === "keep" ? " on" : ""}`} data-lab-keep={key} onClick={() => judge(vibe, i, side, "keep")}>
                            Keep
                          </button>
                          <button class={`lab-btn${given?.[side] === "kill" ? " on" : ""}`} data-lab-kill={key} onClick={() => judge(vibe, i, side, "kill")}>
                            Kill
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            {round === 2 &&
              r2 &&
              seeds.map((_s, i) => {
                const order = orders[i];
                const v = store[seedKey2(vibe, i)] as Round2Verdicts | undefined;
                const given = v && isRound2(v) && v.order.every((x, j) => x === order[j]) ? v : undefined;
                const base2 = `${vibe}:${i}:r2`;
                return (
                  <div class="lab-seed" key={i}>
                    <span class="lab-seed-n">Seed {i + 1}</span>
                    {SIDES3.map((side) => {
                      const key = `${base2}:${side}`;
                      return (
                        <div class="lab-side" key={side}>
                          <button class={`lab-btn${playingKey === key ? " on" : ""}`} data-lab-play={key} onClick={() => void play({ vibe, index: i, round: 2, side })}>
                            {playingKey === key ? `Stop ${side}` : `Play ${side}`}
                          </button>
                          <button class={`lab-btn${given?.[side] === "keep" ? " on" : ""}`} data-lab-keep={key} onClick={() => keep(setVerdict2(store, vibe, i, order, side, "keep"))}>
                            Keep
                          </button>
                          <button class={`lab-btn${given?.[side] === "kill" ? " on" : ""}`} data-lab-kill={key} onClick={() => keep(setVerdict2(store, vibe, i, order, side, "kill"))}>
                            Kill
                          </button>
                        </div>
                      );
                    })}
                    <div class="lab-side lab-best">
                      {SIDES3.map((side) => (
                        <button
                          key={side}
                          class={`lab-btn${given?.best === side ? " on" : ""}`}
                          data-lab-best={`${base2}:${side}`}
                          aria-pressed={given?.best === side}
                          onClick={() => keep(setBest(store, vibe, i, order, side))}
                        >
                          Best {side}
                        </button>
                      ))}
                      <button class={`lab-btn${given?.same ? " on" : ""}`} data-lab-same={base2} aria-pressed={!!given?.same} onClick={() => keep(setSame(store, vibe, i, order))}>
                        Same
                      </button>
                    </div>
                  </div>
                );
              })}
          </section>
        );
      })}
      <Reach />
    </div>
  );
}
