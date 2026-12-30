/** Names, colours and tab icons. Colours are the tokens of design/tokens.json. */
import type { InstrumentId } from "../engine/song.ts";
import { LOOK, word } from "../look.ts";
import { Icon, type IconThing } from "./icons.tsx";

export const INST_COLOR: Record<InstrumentId, string> = {
  drums: "var(--coral)",
  bass: "var(--teal)",
  synth: "var(--blue)",
  layer1: "var(--purple)",
  layer2: "var(--yellow)",
};

export const INST_NAME: Record<InstrumentId, "Drums" | "Bass" | "Synth" | "Layer 1" | "Layer 2"> = {
  drums: "Drums",
  bass: "Bass",
  synth: "Synth",
  layer1: "Layer 1",
  layer2: "Layer 2",
};

/** The colour of each tab's marker and active icon. */
export const TAB_COLOR: Record<Tab, string> = {
  play: "var(--coral)",
  harmony: "var(--teal)",
  chords: "var(--yellow)",
  mix: "var(--orange)",
  ...INST_COLOR,
};

/** An instrument's name, as the theme says it. */
export const instWord = (id: InstrumentId): string => word(INST_NAME[id]);

/** An instrument's icon and name (spec 8.12: an icon beside every instrument name). */
export function InstName({ id }: { id: InstrumentId }) {
  return (
    <>
      <Icon thing={INST_NAME[id]} />
      <span class="nm">{instWord(id)}</span>
    </>
  );
}

export const TABS = ["play", "chords", "drums", "bass", "synth", "layer1", "layer2", "mix"] as const;
/** F5: Harmony is a tablet rail panel only (spec 10.4); on a phone it is a control on the Play tab. */
export type Tab = (typeof TABS)[number] | "harmony";

export const TAB_NAME: Record<Tab, IconThing> = {
  play: "Play",
  harmony: "Harmony",
  chords: "Chords",
  mix: "Mix",
  ...INST_NAME,
};

/** The views of a phone's tab bar. A theme can have Harmony among them (src/look.ts). */
export const VIEWS: readonly Tab[] = LOOK.harmony === "views" ? ["play", "harmony", ...TABS.slice(1)] : TABS;

/** The word of a tab, as the theme says it. */
export const tabWord = (t: Tab): string => word(TAB_NAME[t] as Parameters<typeof word>[0]);

/** The tab bar's icon (spec 8.12's table), drawn above the tab's word. */
export function TabIcon({ tab }: { tab: Tab }) {
  return <Icon thing={TAB_NAME[tab] as IconThing} />;
}
