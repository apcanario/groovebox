/**
 * The DROP button (spec 8.9, 8.12): a full-width mustard tile with its icon and four bar segments in ink. A press is
 * never immediate: armed, it shows as queued for the next bar (the hatched frame); during the build the tile is the
 * marching mustard hatch (.dhatch) and a paper fill (.dfill) grows over it from the left a bar at a time while the
 * segments and the number count the bars down; while the drop is on it is paper; during the wind-down the paper fill
 * shrinks back over the hatch a bar at a time, then the tile cuts to mustard. It reads the engine's heard state on
 * every render (each step).
 */
import type { Ctx } from "./App.tsx";
import { Icon } from "./icons.tsx";
import { useTap } from "./components.tsx";
import { dropLabel, dropSegments } from "./logic.ts";

export function DropButton({ ctx }: { ctx: Ctx }) {
  const { engine, pos } = ctx;
  const v = engine.dropShown();
  const counting = v.phase === "build" || v.phase === "wind" || (v.phase === "off" && v.intent === "on");
  const lit = dropSegments(v);
  // 9.6: DROP acts for a finger tapping it while others hold the pad or a punch pad.
  const tap = useTap(() => engine.drop());
  return (
    <button
      id="drop"
      class={`drop ${v.phase}${v.intent !== "none" ? " pending" : ""}`}
      data-drop={v.phase}
      data-intent={v.intent}
      data-left={v.barsLeft}
      style={{ "--di": v.index, "--dl": Math.max(1, v.length), "--db": pos.bar % 4 }}
      aria-pressed={v.phase !== "off"}
      aria-label={dropLabel(v, pos.playing)}
      {...tap}
    >
      <i class="dhatch" aria-hidden="true" />
      <i class="dfill" aria-hidden="true" />
      <Icon thing="DROP" />
      <b>DROP</b>
      {counting && (
        <em class="dleft" data-nofit>
          {v.barsLeft}
        </em>
      )}
      <span class="segs" aria-hidden="true" data-nofit>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} class={i < lit ? "lit" : ""} />
        ))}
      </span>
    </button>
  );
}
