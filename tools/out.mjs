// May a build empty this folder? For tools/build.mjs. It only looks and says why not; it changes nothing.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const holds = (a, b) => { const way = relative(a, b); return way !== '..' && !way.startsWith(`..${sep}`); };
/** A new folder, an empty one or an earlier build, and never one that holds the app or the theme or stands in one. Gives back the reason, or ''. All paths are absolute. */
export function refused(out, app, theme) {
  if ([app, theme].some(d => holds(out, d) || holds(d, out))) return 'it holds the app or the theme, or stands in one';
  if (existsSync(out) && !statSync(out).isDirectory()) return 'it is no folder';
  if (existsSync(out) && readdirSync(out).length && !existsSync(join(out, 'index.html'))) return 'it has files, and it is no earlier build';
  return '';
}
