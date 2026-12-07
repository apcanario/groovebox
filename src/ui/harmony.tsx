/**
 * F5 slice b (spec 10.4): the harmony pad. The chord strip (the chord now, the next one with beats to go), the lanes
 * (wide: the chord's tones with their role; thin: the scale between), low at the bottom, redrawn at every chord change
 * while a held finger keeps its height; under them the follow chips and Latch. Up and down picks the note, left to
 * right is expression. One pointer plays the pad; other fingers stay free for the punch pads, sections and DROP (9.6).
 */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { Ctx } from "./App.tsx";
import { MOOD_TABLE, WIDE_WEIGHT } from "../engine/index.ts";
import { deskLanes } from "./size.ts";
import { FOLLOW_CHIPS, padFollow, padLatch, padLift, padTouch, padView, posAt, songLaneUnits, type PadCall, type PadState } from "./harmonyPad.ts";

/**
 * F5 slice d (spec 10.4): Colour, five stops from darker (bottom) to brighter (top) beside the lanes, the vibe's own
 * mood in the middle. A stop lands on the next bar line (hatched until then); a stop with no mood (past the darkest or
 * brightest scale, or outside the vibe's clamp) is shown dim and cannot be chosen.
 */
function ColourStrip({ ctx }: { ctx: Ctx }) {
  const { engine, pending } = ctx;
  const c = engine.colourState();
  const stops = c.moods.map((m, i) => ({ stop: i - 2, mood: m }));
  return (
    <div class="hcolour" role="radiogroup" aria-label="Colour: darker to brighter, on the next bar line">
      {stops.map(({ stop, mood }) => {
        const on = stop === c.stop;
        const queued = pending.colour === stop && !on;
        return (
          <button
            key={stop}
            class={`hstop${on ? " on" : ""}${queued ? " pending" : ""}${mood ? "" : " none"}`}
            style={{ "--k": String(stop) }}
            role="radio"
            aria-checked={on}
            aria-label={mood ? `Colour ${MOOD_TABLE[mood].simple}${queued ? ", on the next bar" : ""}` : "Colour: not in this vibe"}
            data-colour={stop}
            disabled={!mood}
            onClick={() => engine.setColour(stop)}
          >
            {mood ? <span>{MOOD_TABLE[mood].simple}</span> : <span class="hdash">–</span>}
          </button>
        );
      })}
    </div>
  );
}

const noop = (): void => {};

export function HarmonyPad({ ctx }: { ctx: Ctx }) {
  const { engine, song, pos, playing } = ctx;
  const latched = !!song.sections[playing]?.harmony;
  const [state, setState] = useState<PadState>({ finger: null, latch: latched });
  const [, setRev] = useState(0);
  const pointer = useRef<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  // The Latch switch follows the section heard: a section with a latched position shows it on.
  useEffect(() => {
    setState((s) => ({ ...s, latch: latched }));
  }, [playing, latched]);
  // A finger on the pad when it goes away (tab switch, Harmony closed) lifts.
  useEffect(
    () => () => {
      if (pointer.current !== null) {
        pointer.current = null;
        send(padLift(stateRef.current).call);
      }
    },
    [],
  );
  const send = (call: PadCall): void => {
    engine.harmony(call[0], call[1]);
    setRev((r) => r + 1);
  };
  const act = engine.harmonyState();
  const view = padView(song, playing, pos.playing ? (pos.sectionStep ?? 0) : 0, act.pos);
  const lanesRef = useRef<HTMLDivElement | null>(null);
  const at = (e: PointerEvent) => posAt(e.clientX, e.clientY, lanesRef.current!.getBoundingClientRect());
  const down = (e: PointerEvent): void => {
    if (pointer.current !== null) return;
    pointer.current = e.pointerId;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const r = padTouch(stateRef.current, at(e));
    setState(r.state);
    send(r.call);
  };
  const move = (e: PointerEvent): void => {
    if (pointer.current !== e.pointerId) return;
    const r = padTouch(stateRef.current, at(e));
    setState(r.state);
    send(r.call);
  };
  const up = (e: PointerEvent): void => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    const r = padLift(stateRef.current);
    setState(r.state);
    send(r.call);
  };
  const dot = act.pos;
  // F6 slice b (spec 10.6): on the desk the lanes take a box fitted to 10 mm wide lanes under the right thumb's arc
  // (the variables are read by the tablet landscape rules only; the phone and tablet portrait ignore them). Worked out
  // once per song (F6 review M4), not on every render.
  const box = useMemo(() => deskLanes(songLaneUnits(song), WIDE_WEIGHT), [song]);
  return (
    <div class="hpad" data-hpad style={{ "--lanes-h": `${box.height}px`, "--lanes-w": `${box.width}px` }}>
      <div class="hstrip" aria-live="off">
        <span class="hnow">
          <small>Now</small>
          <b data-hchord>{view.now}</b>
        </span>
        {view.next && (
          <span class="hnext">
            <small>Next</small>
            <b data-hnext>{view.next.name}</b>
            <small class="hbeats">
              in {view.next.beats} {view.next.beats === 1 ? "beat" : "beats"}
            </small>
          </span>
        )}
      </div>
      <div class="hbody">
      <div
        class="hlanes"
        ref={lanesRef}
        role="slider"
        aria-label="Harmony pad: up and down picks the note, left to right is expression"
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={dot ? Math.round(dot.height * 100) / 100 : undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        // G7: a tap handler makes the lanes a target of the browser's touch adjustment, so a finger near their bottom or
        // right edge plays the pad instead of being moved onto a follow chip or a Colour stop (and cancelled there).
        onClick={noop}
      >
        {view.lanes.map((l, i) => (
          <div
            key={`${i}:${l.midi}`}
            class={`hlane${l.wide ? " wide" : ""}${i === view.touched ? " hit" : ""}`}
            style={{ flexGrow: l.hi - l.lo }}
            data-lane={l.midi}
            data-wide={l.wide ? "1" : "0"}
          >
            {l.wide && <LaneLabel label={l.label} />}
          </div>
        ))}
        {dot && <i class="hdot" style={{ left: `${dot.expression * 100}%`, bottom: `${dot.height * 100}%` }} aria-hidden="true" />}
      </div>
      <ColourStrip ctx={ctx} />
      </div>
      <div class="hchips">
        {FOLLOW_CHIPS.map((c) => (
          <button
            key={c.key}
            class={`chip tog ${act.follow[c.key] ? "on" : "off"}`}
            role="switch"
            aria-checked={act.follow[c.key]}
            aria-label={`${c.label} follows the pad: ${act.follow[c.key] ? "on" : "off"}`}
            data-follow={c.key}
            // G7: on the press, not a click: a second finger, while the first holds the pad, gets no click on a phone.
            onPointerDown={() => send(padFollow(stateRef.current, c.key, !engine.harmonyState().follow[c.key]))}
          >
            {c.label}
          </button>
        ))}
        <button class="chip tog off locked" disabled aria-label="Bass never follows the pad" data-follow="bass">
          <span>Bass</span>
        </button>
        <button
          class={`chip tog latch ${state.latch ? "on" : "off"}`}
          role="switch"
          aria-checked={state.latch}
          aria-label={`Latch: ${state.latch ? "on, the position stays with the section" : "off, release returns home"}`}
          data-latch={state.latch ? "on" : "off"}
          // G7: on the press, so Latch can be switched by a second finger while the first holds the pad (spec 10.4).
          onPointerDown={() => {
            const r = padLatch(stateRef.current);
            setState(r.state);
            if (r.call) send(r.call);
          }}
        >
          Latch
        </button>
      </div>
    </div>
  );
}

/** A wide lane's label (spec 8.12): the note in Anton, its role in Newsreader ("F" and "root"). */
function LaneLabel({ label }: { label: string }) {
  const [note, role] = label.split(" · ");
  return (
    <span>
      <b>{note}</b>
      {role && <small>{role}</small>}
    </span>
  );
}
