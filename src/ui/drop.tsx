/**
 * The DROP button (spec 8.9, 8.12): a full-width yellow tile with its icon and four bar segments. A press is never
 * immediate: armed, it shows as queued for the next bar (the hatched frame); during the build it fills from the left
 * with marching stripes while the segments and the number count the bars down; while the drop is on it is lit with a
 * slow wide band; during the wind-down it drains. It reads the engine's heard state on every render (each step).
 */
import type { Ctx } from "./App.tsx";
import { LOOK, word } from "../look.ts";
import { Icon } from "./icons.tsx";
import { MorphButton } from "./morph.tsx";
import { dropLabel, dropSegments } from "./logic.ts";

/** DROP and, where the theme leaves it there, Morph beside it (spec 8.6, 8.11). */
export function DropRow({ ctx }: { ctx: Ctx }) {
  return (
    <div class="droprow">
      <DropButton ctx={ctx} />
      {LOOK.morph === "drop" && <MorphButton ctx={ctx} />}
    </div>
  );
}

export function DropButton({ ctx }: { ctx: Ctx }) {
  const { engine, pos } = ctx;
  const v = engine.dropShown();
  const counting = v.phase === "build" || v.phase === "wind" || (v.phase === "off" && v.intent === "on");
  const lit = dropSegments(v);
  return (
    <button
      id="drop"
      class={`drop ${v.phase}${v.intent !== "none" ? " pending" : ""}`}
      data-drop={v.phase}
      data-intent={v.intent}
      data-left={v.barsLeft}
      style={{ "--di": v.index, "--dl": Math.max(1, v.length) }}
      aria-pressed={v.phase !== "off"}
      aria-label={LOOK.words.DROP ? dropLabel(v, pos.playing).replace(/^Drop/, () => word("DROP")) : dropLabel(v, pos.playing)}
      // 9.6: a finger that taps it while others hold the pad or a punch pad makes a click too (tap.ts).
      onClick={() => engine.drop()}
    >
      <i class="dfill" aria-hidden="true" />
      <Icon thing="DROP" />
      <b>{word("DROP")}</b>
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
