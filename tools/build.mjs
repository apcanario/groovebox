// One app, more than one theme (src/look.ts). Another home of the app builds it with its own theme, from any folder:
//   node tools/build.mjs --theme <folder> --out <folder> --name <the name on the page> [--over]
// The folder has tokens.css and style.css, which stand in the place of those of the app, front/theme.js (its default export is what
// src/look.ts reads), and the files that these load. --over: the sheets of the app stay under those of the theme, in the cascade layer `app`.
// The app's own page is built by `npm run build` (vite.config.ts), and nothing of this file is in it. docs/for-hikite.md says more.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { APP, BUILD } from './vite-app.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), said = {};
while (args.length) {
  const key = args.shift().replace(/^--/, '');
  if (key === 'over') said.over = true;
  else if (['theme', 'out', 'name'].includes(key) && args.length && !args[0].startsWith('--')) said[key] = args.shift();
  else throw new Error(`--${key}: not known, or it has no value. node tools/build.mjs --theme <folder> --out <folder> --name <name> [--over]`);
}
if (!said.theme || !said.out || !said.name) throw new Error('--theme, --out and --name are needed; the page of the app itself: npm run build');
const theme = resolve(said.theme), out = resolve(said.out), name = said.name.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const gone = ['tokens.css', 'style.css', 'front/theme.js'].filter(f => !existsSync(join(theme, f)));
if (gone.length) throw new Error(`the theme has no ${gone.join(', ')}`);
if ([root, theme].some(d => `${d}/`.replace(/\/+$/, '/').startsWith(`${out}/`))) throw new Error(`--out ${out}: it holds the app or the theme, and the build empties it`);
if (existsSync(out) && !statSync(out).isDirectory()) throw new Error(`--out ${out}: no folder`);

const MAIN = join(root, 'src/main.tsx'), OWN = '\0own', under = id => said.over && id.endsWith('.css?app');
const lay = {
  name: 'theme', enforce: 'pre',
  resolveId(id, from) {
    if (from?.split('?')[0] === MAIN && ['./tokens.css', './style.css'].includes(id)) return join(theme, id);
    if (from === join(root, 'src/look.ts') && id === './theme/own.ts') return OWN;
  },
  load: id => id === OWN ? `export { default } from ${JSON.stringify(join(theme, 'front/theme.js'))};\nexport const NAME = ${JSON.stringify(said.name)};` : undefined,
  transform(code, id) {
    if (id === MAIN && said.over) return { code: `import "./tokens.css?app";\nimport "./style.css?app";\n${code}`, map: null };
    // An !important in a layer wins over a sheet that has none, so the theme could not say otherwise.
    if (under(id)) return { code: `@layer app {\n${code.replace(/\s*!important/g, '')}\n}`, map: null };
  },
  transformIndexHtml: { order: 'pre', handler: html => {
    const next = html.replace('<title>grv</title>', () => `<title>${name}</title>`).replace('initial-scale=1,', 'initial-scale=1, viewport-fit=cover,').replace(/<meta name="(?:application-name|apple-mobile-web-app-title)"[^>]*>\n/g, '');
    if (!next.includes('viewport-fit=cover')) throw new Error('index.html: the page cannot go under the notch');
    if (next.includes('grv')) throw new Error('index.html: a name of the app itself is left in the page');
    return next;
  } },
};
await build({ root, configFile: false, logLevel: 'warn', ...APP, plugins: [lay], build: { ...BUILD, outDir: out, emptyOutDir: true } });
const page = readFileSync(join(out, 'index.html'), 'utf8');
if (!page.includes(`<title>${name}</title>`)) throw new Error('index.html: the title is not the name');
console.log(`${out} ready: ${said.name}`);
