// The stylesheet as text, for the tests: the built token block (design/tokens.json), then the rules, with the value in
// place of each name that holds one value everywhere. `src/style.css` is the layout (`@layer base`), then the look.
import tokens from "../tokens.css?raw";
import style from "../style.css?raw";

/** The names that hold one value everywhere (step G4). The others (--gap, --pad, --r ...) stay as var() in the rules. */
const FIXED = /^(?:(?:space|type|weight|stroke)-[\w-]+|shade)$/;
// The first value of a name is that of :root; a later one is the desktop's (DT-5), so the list is read from its end.
const values = new Map([...tokens.matchAll(/--([\w-]+):\s*([^;]+);/g)].filter((m) => FIXED.test(m[1])).map((m): [string, string] => [m[1], m[2]]).reverse());

/** A rule's text with the fixed values put in. */
export const withValues = (css: string): string => css.replace(/var\(--([\w-]+)\)/g, (m, name) => values.get(name) ?? m);

/** Where the look's rules start: after the block of the layer. */
const lookAt = ((): number => {
  let i = style.indexOf("@layer base {") + "@layer base {".length;
  for (let depth = 1; depth > 0; i++) {
    if (style.startsWith("/*", i)) i = style.indexOf("*/", i) + 1;
    else if (style[i] === "{") depth++;
    else if (style[i] === "}") depth--;
    if (i >= style.length) throw new Error("style.css: @layer base does not end");
  }
  return i;
})();

/** The rules alone, in the order of the file. */
export const rulesCss = withValues(style);
export const styleCss = `${tokens}\n${withValues(style)}`;
/** The layout's rules (`@layer base`), before the look's. */
export const layoutRules = style.slice(0, lookAt);
/** The look's rules without the built token block, names kept: where no colour may appear. */
export const lookRules = style.slice(lookAt);
export const lookCss = `${tokens}\n${withValues(lookRules)}`;
