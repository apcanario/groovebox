/**
 * The theme of the app itself: empty, for grv is what src/look.ts says. A build with `--theme <folder>` (tools/build.mjs)
 * puts the `front/theme.js` of that folder in the place of this file.
 */
import type { Look } from "../look.ts";

export const NAME = "grv";
const own: Partial<Look> = {};
export default own;
