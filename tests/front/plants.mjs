// Planted faults: a change of the app that a person could see, feel or hear. `npm run front -- plant` puts each one in the app
// that the test builds (never on the disk) and looks if the record finds it. see: states to look at; feel: cases of behaviour;
// hear: the runs of tests/front/run.test.ts (the plant goes into that test by tests/front/plant.config.ts).
const edit = (file, from, to) => ({ [file]: t => t.replace(from, to) }), add = rule => ({ 'src/style.css': t => `${t}\n${rule}\n` });
const parts = (from, to) => edit('src/ui/components.tsx', from, to), app = (from, to) => edit('src/ui/App.tsx', from, to);
export const PLANTS = [
  // ---- what a person sees ----
  { name: 'a tab is 1 px higher', files: add('.tabs .tab{padding-top:1px}'), see: ['p390 simple play'] },
  { name: 'one colour of the tokens, one step', files: edit('src/tokens.css', '--orange: #e67d45', '--orange: #e67d46'), see: ['p390 simple play'] },
  { name: 'the pointer of a dial is one degree off', files: parts('tick(135 + 270 * f,', 'tick(136 + 270 * f,'), see: ['p390 simple drums'] },
  { name: 'the title of a sheet is one step bolder', files: add('.sheet h2{font-weight:700}'), see: ['p390 sheet songs'] },
  { name: 'a rule for wide screens alone', files: add('@media (min-width:1000px){.rail .tab{gap:5px}}'), see: ['desk simple harmony'] },
  { name: 'a word of a switch has another letter', files: parts('"Next bar" : on', '"Next Bar" : on'), see: ['p390 plays advanced, a switch waits for the bar'] },
  { name: 'a dial loses its name for a screen reader', files: parts('      aria-label={label}\n      aria-description', '      aria-description'), see: ['p390 simple drums'] },
  { name: 'the focus mark of a button is gone', files: add('button:focus-visible{outline:0 !important}'), see: ['p390 focus on a tab'] },
  { name: 'the sheet of a take, one button less', files: app('disabled={!canShare || busy}', 'hidden disabled={!canShare || busy}'), see: ['p390 sheet take'] },
  { name: 'reduced motion still moves the marker', files: add('@media (prefers-reduced-motion:reduce){.tabs .marker{transition:translate 1s !important}}'), see: ['p390 low motion, plays'] },
  { name: 'the bar counts from 0', files: edit('src/ui/logic.ts', 'return bar + 1 >= 100 ? `${bar + 1}` : `${bar + 1}.', 'return bar + 1 >= 100 ? `${bar + 1}` : `${bar}.'), see: ['p390 plays, bar 2'] },
  // ---- what a hand feels ----
  { name: 'a hold opens the sheet after 0.4 s', files: parts('onLong: () => void, ms = 500)', 'onLong: () => void, ms = 400)'), feel: ['hold: a section'] },
  { name: 'a second finger cannot tap DROP', files: parts('down.current = e.isPrimary ? null : {', 'down.current = true ? null : {'), feel: ['any finger: DROP'] },
  { name: 'a dial moves two times as fast', files: parts('const v = dragValue(d.start, e.clientY - d.y,', 'const v = dragValue(d.start, 2 * (e.clientY - d.y),'), feel: ['dial: a drag up'] },
  { name: 'a dial reads its value again while it is dragged', files: parts('drag.current = { id: e.pointerId, y: e.clientY, start: value, last: value };', 'drag.current = { id: e.pointerId, y: e.clientY + 1, start: value, last: value };'), feel: ['dial: a drag up'] },
  { name: 'the fader jumps to the finger', files: parts('faderDrag(d.v0, d.y0, e.clientY,', 'faderDrag(d.v0, d.y0 + 10, e.clientY,'), feel: ['fader: a touch'] },
  { name: 'the pad does not hold its edge', files: parts('const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));', 'const nx = (e.clientX - r.left) / r.width;'), feel: ['pad: a tap sets'] },
  { name: 'the second finger moves a pad that is held', files: parts('if (active.current === e.pointerId) move(e);', 'move(e);'), feel: ['two fingers: the second'] },
  { name: 'the send reads the whole bar and not its track', files: parts('(e.currentTarget.querySelector(".trk") ?? e.currentTarget)', '(e.currentTarget)'), feel: ['send:'] },
  { name: 'the shade does not close a sheet', files: parts('onClick={(e) => e.target === e.currentTarget && onClose()}\n      onKeyDown', 'onClick={(e) => e.target === null && onClose()}\n      onKeyDown'), feel: ['sheet: Songs opens'] },
  { name: 'Escape does nothing', files: parts('if (e.key !== "Escape" || e.defaultPrevented) return;', 'if (e.key !== "Esc" || e.defaultPrevented) return;'), feel: ['sheet: Escape'] },
  { name: 'the focus goes out of the sheet', files: edit('src/lib/sheet.js', "e.key !== 'Tab'", 'true'), feel: ['sheet: Tab from'] },
  { name: 'a sheet opens with the focus on its text field', files: parts('    el.focus(); // the sheet itself, not its first control\n', ''), feel: ['sheet: Songs opens'] },
  { name: 'the focus does not go back when a sheet closes', files: parts('if (el.open) el.close(); // the browser gives the focus back to where it was', 'void el;'), feel: ['sheet: Songs opens'] },
  { name: 'a sheet has no name', files: parts('el.setAttribute("aria-label", name);', 'void name;'), feel: ['take: Save MP3'] },
  { name: 'the newest sheet lies on top', files: parts('if (!(el.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;', 'if (el !== null) continue;'), see: ['p390 sheet section over a sheet of a take'] },
  { name: 'the dialog keeps the edge that the browser gives it', files: edit('src/style.css', '  border: 0;\n  color: inherit;', '  color: inherit;'), see: ['p390 sheet songs'] },
  { name: 'the saved file has another name', files: edit('src/ui/file-out.js', 'a.download = file.name;', "a.download = 'take.mp3';"), feel: ['take: Save MP3'] },
  { name: 'the share has no title', files: app('{ title: take.name }', '{ title: "" }'), feel: ['take: Save MP3'] },
  { name: 'the address of a saved file is kept for 6 s', files: edit('src/ui/file-out.js', 'setTimeout(() => urls.revokeObjectURL(url), keep);', "setTimeout(() => { urls.revokeObjectURL(url); console.error('gone'); }, keep / 10);"), feel: ['take: Save MP3'] },
  { name: 'the mode is not stored', files: edit('src/ui/mode.ts', 'storage?.setItem(KEY, mode);', 'void storage;'), feel: ['mode:'] },
  { name: 'the screen lock is not given back at stop', files: edit('src/engines/wake-lock.js', 'try { await had?.release(); }', 'try { void had; }'), feel: ['wake lock:'] },
  { name: 'the tempo moves faster under the finger', files: app('(v) => (engine.bpm = v), 1, 400)', '(v) => (engine.bpm = v), 1, 300)'), feel: ['tempo:'] },
  { name: 'a tap on a section does not wait for the bar line', files: app('onTap={() => engine.switchSection(i)}', 'onTap={() => { engine.switchSection(i); engine.switchSection(i); }}'), feel: ['next bar: a section'] },
  { name: 'an error at the start', files: edit('src/main.tsx', 'console.log("release: page ready");', 'console.log("release: page ready"); console.error("x");'), feel: ['tabs: a tap'] },
  { name: 'a file that the page does not find', files: edit('src/main.tsx', 'import "./tokens.css";', 'import "./tokens.css"; void fetch("./assets/none.js").then((r) => { if (!r.ok) console.error("missing file"); });'), feel: ['tabs: a tap'] },
  { name: 'the engine does not ask for the screen again when the page comes back', files: edit('src/engines/wake-lock.js', "'visibilitychange'", "'none'"), feel: ['phone: the page is hidden'] },
  // ---- what the ear gets: notes, times, values ----
  { name: 'one constant of the random numbers', files: edit('src/engines/random.js', '0x6D2B79F5', '0x6D2B79F7'), hear: true },
  { name: 'A is 440.1 Hz', files: edit('src/engines/pitch.js', '440 * 2', '440.1 * 2'), hear: true },
  { name: 'the seed of a stream', files: edit('src/music/random.ts', '0x9e3779b1', '0x9e3779b3'), hear: true },
  { name: 'the swing moves a note a little more', files: edit('src/engine/index.ts', 'const t = time + e.shift * sixteenth;', 'const t = time + e.shift * sixteenth * 1.001;'), hear: true },
  { name: 'a chance that is one in a hundred more', files: edit('src/music/random.ts', 'chance: (p) => next() < p,', 'chance: (p) => next() <= p * 1.01,'), hear: true },
];
