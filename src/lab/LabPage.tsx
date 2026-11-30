/**
 * F3 (spec 10.3, 10.6), M8 (MELODY-SPEC 8): the lab at `#lab`, a plain page not linked from the UI. It plays through an Engine of its own
 * (src/engine/, never Tone.js here), opens no song store and writes only LAB_KEY, so it has no effect on the app or on
 * saved jams.
 */
import { useEffect, useRef, useState } from "preact/hooks";
import { Engine } from "../engine/index.ts";
import { STYLES, TOP_ORDER, vibeSong, vibeStart } from "../music/styles.ts";
import {
  LAB_KEY,
  LAB_SEEDS,
  ROUND1_NEW,
  SIDES3,
  copyText,
  hasRound2,
  isRound2,
  labOrders,
  labSeeds,
  labSong,
  loadStore,
  pxPerMm,
  reachFrom,
  saveStore,
  seedKey,
  seedKey2,
  setBest,
  setSame,
  setVerdict,
  setVerdict2,
  sideVersion,
  sideVersion2,
  tallyLine,
  tallyLine2,
  type LabStore,
  type Round2Verdicts,
  type SeedVerdicts,
  type Side,
  type Side3,
  type Verdict,
} from "./lab.ts";

/** All fourteen top vibes, in spec 10.2's order. */
export const LAB_VIBES: readonly string[] = TOP_ORDER.filter((id) => STYLES[id]);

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

/** What a Play button plays: round 1's side A or B, or round 2's A, B or C. */
type PlayKey = { vibe: string; index: number; round: 1 | 2; side: Side | Side3 };
const keyOf = (p: PlayKey) => (p.round === 1 ? `${p.vibe}:${p.index}:${p.side}` : `${p.vibe}:${p.index}:r2:${p.side}`);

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
  useEffect(() => {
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
  const [round, setRound] = useState<1 | 2>(2);
  const [forward, setForward] = useState(false);
  const line = tallyLine(store, LAB_VIBES, vibeName);
  const line2 = tallyLine2(store, LAB_VIBES, vibeName);
  const playingKey = playing ? keyOf(playing) : null;

  useEffect(() => {
    const w = window as unknown as { __lab: unknown };
    w.__lab = { engine: () => engine.current, playing: () => playingKey, store: () => store, key: LAB_KEY, round: () => round, forward: () => forward };
  });

  const versionOf = (p: PlayKey) =>
    p.round === 1 ? sideVersion(labSeeds(p.vibe)[p.index], p.side as Side) : sideVersion2(labOrders(p.vibe)[p.index], p.side as Side3);

  const start = async (p: PlayKey, fwd: boolean) => {
    if (!engine.current) {
      const e = new Engine();
      await e.init();
      engine.current = e;
    }
    const e = engine.current;
    e.stop();
    const base = vibeSong(p.vibe);
    if (!base) return;
    const s = labSeeds(p.vibe)[p.index];
    const { song, section } = labSong(base, vibeStart(p.vibe), s.seed, versionOf(p), fwd);
    e.loadSong(song, section);
    e.play();
    setPlaying(p);
    setError(null);
  };

  const play = async (p: PlayKey) => {
    try {
      if (playingKey === keyOf(p)) {
        engine.current?.stop();
        setPlaying(null);
        return;
      }
      await start(p, forward);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const toggleForward = () => {
    const next = !forward;
    setForward(next);
    // The side playing now is heard with the switch at once.
    if (playing) start(playing, next).catch((err) => setError(err instanceof Error ? err.message : String(err)));
  };

  const keep = (next: LabStore) => {
    setStore(next);
    setKept(saveStore(storage(), next));
  };

  const judge = (vibe: string, index: number, side: Side, v: Verdict) => keep(setVerdict(store, vibe, index, labSeeds(vibe)[index], side, v));

  return (
    <div class="lab">
      <h1>Lab</h1>
      <p>
        Each vibe, {LAB_SEEDS} seeds. Round 1: A and B are the old planner and version 3 on the same patch. Round 2: A, B
        and C are versions 1, 3 and 4 on the same patch and seeds, in an order drawn per seed. Play each, then Keep or Kill
        it (tap again to clear); in round 2 also pick the Best, or Same if you cannot tell them apart. Only your ears say
        whether a line is good.
      </p>
      <div class="lab-bar">
        <button class={`lab-btn${round === 1 ? " on" : ""}`} data-lab-round="1" aria-pressed={round === 1} onClick={() => setRound(1)}>
          Round 1
        </button>
        <button class={`lab-btn${round === 2 ? " on" : ""}`} data-lab-round="2" aria-pressed={round === 2} onClick={() => setRound(2)}>
          Round 2
        </button>
        <button class={`lab-btn${forward ? " on" : ""}`} data-lab-forward aria-pressed={forward} onClick={toggleForward}>
          Lead forward {forward ? "on" : "off"}
        </button>
      </div>
      <Viewport />
      <p class="lab-tally" data-lab-tally>
        Round 1: {line}
      </p>
      <p class="lab-tally" data-lab-tally2>
        Round 2: {line2}
      </p>
      <CopyResults />
      {!kept && <p class="lab-warn">Verdicts could not be stored on this device; they last until a reload.</p>}
      {error && <p class="lab-warn">{error}</p>}
      {LAB_VIBES.map((vibe) => {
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
