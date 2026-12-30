/**
 * Icons (spec 8.12): Material Symbols, outlined, weight 300, shipped as SVG. An icon always sits beside
 * its word, never in place of it; the exceptions (vibe arrows, play and stop, record) are drawn shapes, and the vibe
 * control's dice (F1, spec 10.1: New idea's icon), whose word is "Surprise me" in the picker.
 */
import { LOOK } from "../look.ts";
import { ICON_PATHS, type IconName } from "./icon-paths.ts";

export type { IconName };

/**
 * The spec's icon table, thing by thing. Things that do not exist yet (Drone, the FX
 * page, Morph, DROP and the effects) are listed so the rows that build them use the same icon.
 */
export const ICON_FOR = {
  Play: "grid_view",
  Chords: "piano",
  Drums: "adjust",
  Bass: "graphic_eq",
  Synth: "airwave",
  "Layer 1": "layers",
  "Layer 2": "stacks",
  Mix: "tune",
  Lead: "show_chart",
  Arp: "stairs",
  Pad: "cloud",
  Drone: "horizontal_rule",
  Notes: "music_note",
  Feel: "gesture",
  Sound: "tune",
  FX: "bolt",
  // P6: Pulse's own page (its Euclidean rhythm), from the set already shipped.
  Pulse: "timeline",
  // P7: the drums' Kit page (Perc, Shaker, the drum sounds), the Mod page (FM, LFO, drift), the Mix tab's Space page.
  Kit: "adjust",
  Steps: "view_week",
  Mod: "speed",
  Space: "water",
  "New jam": "add",
  Back: "undo",
  "New idea": "casino",
  Morph: "all_inclusive",
  DROP: "keyboard_double_arrow_down",
  Cut: "content_cut",
  Filter: "filter_alt",
  Stutter: "fast_rewind",
  Echo: "repeat",
  Wash: "water",
  Riser: "trending_up",
  // T3: the Mix tab's Punch page on a phone (the six punch pads), a grid of pads from the set already shipped.
  Punch: "apps",
  Chorus: "blur_on",
  // P9: the other effects (spec 8.8), each beside its name on the effect buttons; Echo and Chorus are above.
  Phaser: "cyclone",
  Flanger: "flight",
  Fuzz: "local_fire_department",
  Crush: "texture",
  Tremolo: "earthquake",
  Pan: "swap_horiz",
  Gate: "fence",
  Ring: "notifications",
  Vowel: "record_voice_over",
  Shifter: "moving",
  // Page chips and group headings that are not in P6's set (P1b review M1, M2).
  Beat: "apps",
  "Kick · Clap": "radio_button_checked",
  Hats: "grain",
  Rhythm: "timeline",
  Key: "key",
  Master: "speaker",
  Levels: "equalizer",
  Audio: "headphones",
  Wave: "waves",
  Sequencer: "view_week",
  Motion: "motion_blur",
  Direction: "swap_vert",
  Rate: "speed",
  Octaves: "height",
  // F5 (spec 10.4): the harmony pad (its Play-tab control and tablet rail button), lanes stacked low to high.
  Harmony: "height",
  // P10: the Mix tab's Drop page (its chip carries DROP's icon) and its group headings.
  Drop: "keyboard_double_arrow_down",
  Build: "trending_up",
  Cliffhanger: "content_cut",
  "Wind-down": "undo",
} as const satisfies Record<string, IconName>;

export type IconThing = keyof typeof ICON_FOR;

/** The thing a label names: the whole label ("Kick · Clap"), else its part before " · " ("Lead · B"). */
/** Short page words that stand for a thing of the table (P7: "Kick" where "Kick · Clap" does not fit). */
const SHORT: Record<string, IconThing> = { Kick: "Kick · Clap" };

export function iconThing(label: string): IconThing | null {
  if (label in SHORT) return SHORT[label];
  for (const t of [label, label.split(" · ")[0]]) if (t in ICON_FOR) return t as IconThing;
  return null;
}

/**
 * L1b (spec 8.12, Icons): three line icons the app draws itself, after the v6 reference images, in the same 960 grid
 * and at the stroke of Material's weight 300 (45 units): Arp's stair-step and Drone's three lines (Material's "stairs"
 * is boxed and "horizontal_rule" is one dash), and the Songs key's list with a note.
 */
const rect = (x: number, y: number, w: number, h: number): string => `M${x} ${y}h${w}v${h}h${-w}Z`;
export const DRAWN_PATHS = {
  steps: [rect(150, -262, 192, 45), rect(297, -422, 45, 205), rect(297, -422, 205, 45), rect(457, -582, 45, 205), rect(457, -582, 205, 45), rect(617, -742, 45, 205), rect(617, -742, 193, 45)].join(""),
  lines3: [rect(180, -662, 600, 45), rect(180, -502, 600, 45), rect(180, -342, 600, 45)].join(""),
  queue: [rect(110, -722, 470, 45), rect(110, -562, 470, 45), rect(110, -402, 300, 45), rect(673, -742, 45, 442), rect(673, -742, 170, 45)].join("") +
    "M603-300a92 92 0 1 0 184 0a92 92 0 1 0-184 0ZM648-300a47 47 0 1 1 94 0a47 47 0 1 1-94 0Z",
} as const;
export type DrawnName = keyof typeof DRAWN_PATHS;

/** The picture that a theme has for a name, or null (src/look.ts). */
function themed(name: string) {
  const html = LOOK.icon(name);
  return html === null ? null : <span class="ic" aria-hidden="true" data-icon={name} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Play, stop and record: shapes that the stylesheet draws, or the picture of a theme. */
export function Shape({ name }: { name: "play" | "stop" | "record" }) {
  return themed(name) ?? <i />;
}

/** One of the app's own drawn icons, sized and coloured as `Icon`. */
export function DrawnIcon({ name }: { name: DrawnName }) {
  const own = themed(name);
  if (own) return own;
  return (
    <svg class="ic" viewBox="0 -960 960 960" aria-hidden="true" data-icon={name}>
      <path d={DRAWN_PATHS[name]} />
    </svg>
  );
}

/** One icon, sized by the font size of its control (1.35em by default in style.css). */
export function Icon({ name, thing }: { name?: IconName; thing?: IconThing }) {
  const n: IconName = name ?? ICON_FOR[thing!];
  const own = themed(n);
  if (own) return own;
  return (
    <svg class="ic" viewBox="0 -960 960 960" aria-hidden="true" data-icon={n}>
      <path d={ICON_PATHS[n]} />
    </svg>
  );
}
