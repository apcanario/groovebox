// May a build empty this folder? For tools/build.mjs. It only looks and says why not; it changes nothing.
import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';

const holds = (a, b) => { const way = relative(a, b); return way !== '..' && !way.startsWith(`..${sep}`); };
/** The place itself, behind any link; of a folder that is not there yet, by its nearest parent that is. */
const real = p => existsSync(p) || dirname(p) === p ? realpathSync(p) : join(real(dirname(p)), basename(p));
/** A new folder, an empty one or an earlier build, and never one that holds the app or the theme or stands in one. Gives back the reason, or ''. All paths are absolute. */
export function refused(out, app, theme) {
  const to = real(out);
  if ([app, theme].map(real).some(d => holds(to, d) || holds(d, to))) return 'it holds the app or the theme, or stands in one';
  if (!existsSync(to)) return '';
  if (!statSync(to).isDirectory()) return 'it is no folder';
  const there = readdirSync(to);
  // an index.html alone says nothing: the root of a repo can have one
  if (there.length && !(['index.html', 'assets'].every(f => there.includes(f)) && !['.git', 'package.json', 'src'].some(f => there.includes(f)))) return 'it has files, and it is no earlier build';
  return '';
}
