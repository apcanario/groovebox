// The stylesheets as one text each, for the tests: the built token blocks (design/tokens.json and
// design/look6/tokens.json), then the rules, with the value in place of each name that no look overrides.
import tokens from "../tokens.css?raw";
import style from "../style.css?raw";
import look6Tokens from "../look6.tokens.css?raw";
import look6 from "../look6.css?raw";

/** The names that hold one value everywhere (step G4). The others (--gap, --pad, --r ...) stay as var() in the rules. */
const FIXED = /^(?:(?:space|type|weight|stroke)-[\w-]+|white|black|unlit|unlit-alt|xy-dot|warn|shade)$/;
const values = new Map([...tokens.matchAll(/--([\w-]+):\s*([^;]+);/g)].filter((m) => FIXED.test(m[1])).map((m) => [m[1], m[2]]));

/** A rule's text with the fixed values put in. */
export const withValues = (css: string): string => css.replace(/var\(--([\w-]+)\)/g, (m, name) => values.get(name) ?? m);

export const styleCss = `${tokens}\n${withValues(style)}`;
/** Look 6's rules without its built token blocks, names kept: where no colour may appear. */
export const look6Rules = look6;
export const look6Css = `${look6Tokens}\n${withValues(look6)}`;
