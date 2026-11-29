/**
 * F3 (spec 10.3, 10.6): the lab at `#lab`, a plain page not linked from the UI. It plays through an Engine of its own
 * (src/engine/, never Tone.js here), opens no song store and writes only LAB_KEY, so it has no effect on the app or on
 * saved jams.
 */
import { useEffect, useRef, useState } from "preact/hooks";
import { Engine } from "../engine/index.ts";
import { STYLES, TOP_ORDER, vibeSong, vibeStart } from "../music/styles.ts";
import { LEAD_VERSION } from "../music/leadPlanned.ts";
import {
  LAB_SEEDS,
  labSeeds,
  labSong,
  loadStore,
  pxPerMm,
  reachFrom,
  saveStore,
  seedKey,
  setVerdict,
  sideVersion,
  tallyLine,
  type LabStore,
  type Side,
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

export function LabPage() {
  const engine = useRef<Engine | null>(null);
  const [store, setStore] = useState<LabStore>(() => loadStore(storage()));
  const [kept, setKept] = useState(true);
  const [playing, setPlaying] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const line = tallyLine(store, LAB_VIBES, vibeName);

  useEffect(() => {
    const w = window as unknown as { __lab: unknown };
    w.__lab = { engine: () => engine.current, playing: () => playing, store: () => store };
  });

  const play = async (vibe: string, index: number, side: Side) => {
    const key = `${vibe}:${index}:${side}`;
    try {
      if (!engine.current) {
        const e = new Engine();
        await e.init();
        engine.current = e;
      }
      const e = engine.current;
      e.stop();
      if (playing === key) {
        setPlaying(null);
        return;
      }
      const base = vibeSong(vibe);
      if (!base) return;
      const s = labSeeds(vibe)[index];
      const { song, section } = labSong(base, vibeStart(vibe), s.seed, sideVersion(s, side));
      e.loadSong(song, section);
      e.play();
      setPlaying(key);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const judge = (vibe: string, index: number, side: Side, v: Verdict) => {
    const next = setVerdict(store, vibe, index, labSeeds(vibe)[index], side, v);
    setStore(next);
    setKept(saveStore(storage(), next));
  };

  return (
    <div class="lab">
      <h1>Lab</h1>
      <p>
        Each vibe, {LAB_SEEDS} seeds. A and B are the old and the new lead planner on the same patch, in an order drawn
        per seed. Play each, then Keep or Kill it (tap again to clear). Only your ears say whether a line is good.
      </p>
      <Viewport />
      <p class="lab-tally" data-lab-tally>
        {line}
      </p>
      {!kept && <p class="lab-warn">Verdicts could not be stored on this device; they last until a reload.</p>}
      {error && <p class="lab-warn">{error}</p>}
      {LAB_VIBES.map((vibe) => {
        const def = STYLES[vibe];
        const seeds = labSeeds(vibe);
        const base = vibeSong(vibe);
        const probe = base ? labSong(base, vibeStart(vibe), 0, LEAD_VERSION) : null;
        const lead = probe ? probe.song.sections[probe.section][probe.layer] : null;
        return (
          <section class="lab-vibe" data-lab-vibe={vibe} key={vibe}>
            <h2>{def.name}</h2>
            <p class="lab-note">
              {def.lead ? "Own profile" : "Generic profile"}, {lead?.gen.style ?? "pulse"} lead
              {probe?.forced ? "; its sections have no lead in Lead mode, so the lab switches Layer 1 to it" : ""}
              {(lead?.gen.style ?? "pulse") === "pulse" ? "; F3 leaves Pulse as it was, so A and B can sound the same" : ""}.
            </p>
            {seeds.map((s, i) => {
              const v = store[seedKey(vibe, i)];
              const given = v && v.newSide === s.newSide ? v : undefined;
              return (
                <div class="lab-seed" key={i}>
                  <span class="lab-seed-n">Seed {i + 1}</span>
                  {(["A", "B"] as const).map((side) => {
                    const key = `${vibe}:${i}:${side}`;
                    return (
                      <div class="lab-side" key={side}>
                        <button class={`lab-btn${playing === key ? " on" : ""}`} data-lab-play={key} onClick={() => void play(vibe, i, side)}>
                          {playing === key ? `Stop ${side}` : `Play ${side}`}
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
          </section>
        );
      })}
      <Reach />
    </div>
  );
}
