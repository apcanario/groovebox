/**
 * One app, more than one theme. Here stands all that a theme can say, and each thing has the answer of grv, so an empty
 * theme is grv. How to build with a theme, and each slot with an example: docs/for-hikite.md.
 *
 * A theme gives values, words and pictures. It never makes a sound, plays no note and saves nothing of its own here.
 */
import own, { NAME } from "./theme/own.ts";

/** What the page shows now, for `drawn`. */
export interface Shown {
  /** phone, portrait (the dock) or landscape (the desk). */
  size: "phone" | "portrait" | "landscape";
  /** The view chosen: play, harmony, chords, drums, bass, synth, layer1, layer2 or mix. On a tablet: the panel. */
  view: string;
  advanced: boolean;
  /** The transport runs. */
  running: boolean;
}

export interface Look {
  /** The first word of each name in the storage: `<key>.mode`, `<key>.motion`, `<key>.vibeBag`, and the database of the songs. */
  key: string;
  /** Html for the empty places: `bar-start`, `bar-end` (the two ends of the top bar), `foot` (the end of the page). A place that gets nothing is not on the page. */
  slots: Partial<Record<"bar-start" | "bar-end" | "foot", string>>;
  /** Other words on the controls, by the word of grv: see WORDS in docs/for-hikite.md. `Record` has none in grv; a theme can give it one. */
  words: Partial<Record<Word, string>>;
  /** The html of a picture, by the name in src/ui/icons.tsx (`casino`, `chevron_left`, `keyboard_double_arrow_down`), or `play`, `stop`, `record`; null or nothing: the one of grv. */
  icon: (name: string) => string | null | undefined;
  /** The name of a saved take; `name` is `<song> 2026-12-30 19-20.mp3`. */
  file: (name: string) => string;
  /** Where a link goes. */
  links: { privacy?: string };
  /** The page `#lab`, for the maker of the app. */
  lab: boolean;

  /** The name in the bar: on a phone alone, or on every screen. */
  wordmark: "phone" | "all";
  /** Simple and Advanced as a pair of keys, or `one` key, Advanced, that is on or off. */
  mode: "pair" | "one";
  /** DROP: on the Play view over the sections (on the desk: under them), or `foot`, the last thing of the page on each view (on the desk: of the side). */
  drop: "play" | "foot";
  /** Morph beside DROP, or in the transport bar before the record button. */
  morph: "drop" | "transport";
  /** The switch of the harmony pad in the section strip of a phone, or Harmony as a view of its own after Play. */
  harmony: "strip" | "views";
  /** The desk: the names of the instruments at the right of the sections or, `start`, at their left. */
  heads: "end" | "start";
  /** The desk: the transport bar under the sections or, `side`, under the panel of the instrument. */
  transport: "pads" | "side";
  /** The desk: the notes of the section that is heard, or `all`: each section that is on shows its first bar. */
  clips: "live" | "all";
  /** A dial that turns, or `line`: a name, a value and a line that a finger draws along. */
  dials: "turn" | "line";
  /** How many choices a row of sounds, beats or rhythms has before More; 0: all of them, with no More. */
  chips: number;

  /** What scrolls in the theme, as a selector: there the browser may use the way of the finger. */
  scrolls: string;
  /** True: a second tap right after one that changed what stands under the finger is not heard. */
  guard: boolean;
  /** False: no word is made smaller to fit its key. */
  fit: boolean;
  /** The layout for a screen of w by h px, where the theme has other limits; null: that of src/ui/size.ts. */
  size: (w: number, h: number) => Shown["size"] | null;

  /** One time, when the first picture stands. */
  start: () => void;
  /** After each change of the page. */
  drawn: (shown: Shown) => void;
}

export type Word = "New jam" | "Songs" | "Simple" | "Advanced" | "DROP" | "Morph" | "Record" | "bpm" | "bar" | "Sections" | "Play" | "Harmony" | "Chords" | "Drums" | "Bass" | "Synth" | "Layer 1" | "Layer 2" | "Mix";

const GRV: Look = {
  key: "groovebox",
  slots: {},
  words: {},
  icon: () => null,
  file: (name) => name,
  links: {},
  lab: true,
  wordmark: "phone",
  mode: "pair",
  drop: "play",
  morph: "drop",
  harmony: "strip",
  heads: "end",
  transport: "pads",
  clips: "live",
  dials: "turn",
  chips: 5,
  scrolls: "",
  guard: false,
  fit: true,
  size: () => null,
  start: () => undefined,
  drawn: () => undefined,
};

export const LOOK: Look = { ...GRV, ...own };
/** The name of the app on its page: `--name` of the build. */
export const APP_NAME = NAME;

/** A word on a control, as the theme says it. */
export const word = (w: Word): string => LOOK.words[w] ?? w;

/** The name of a take. The engine calls the take of a song whose name has no letter by the name of the app. */
export const fileName = (name: string): string => LOOK.file(name.replace(/^grv(?= \d{4}-)/, () => APP_NAME));
