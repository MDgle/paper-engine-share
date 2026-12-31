// plan.js: an area written in code (engine/plan.js, the guide is docs/AI_LEVELS.md) built, checked and drawn from above without a browser, so whoever writes levels can see what they made.
// node tools/plan.js AREA [--text] [--svg OUT.svg] [--png OUT.png] [--json OUT.json]. Run from the repo root. AREA: a .js file whose module.exports is a list of entries (PE.Plan.make), or a
// function (PE) => that list, or a level; or a .json file holding either. It prints the mistakes and the clashes (exit 1 if there are any); --text: every building, door and thing in words;
// --svg: the map; --png: the same as a picture (needs the Python package cairosvg: pip install cairosvg); --json: the level, as the engine and the World editor read it;
// --game OUT.html: the area as a game, one HTML file to open in a browser and play (or open in the World editor, Menu, Open, to go on with it), made the way the editor's Save as a game makes it.
// The modules in modules/ are loaded too (engine/modules.js), so an area may use their things.
const fs = require('fs'), vm = require('vm'), path = require('path'), {execFileSync} = require('child_process'), dir = path.join(__dirname, '..', 'engine');
global.window = global; global.parent = global; global.navigator = {}; global.addEventListener = () => {}; global.matchMedia = () => ({matches: false}); global.localStorage = {getItem: () => null, setItem() {}, removeItem() {}};
const el = () => ({getContext: () => new Proxy({}, {get: () => () => {}}), style: {}, classList: {add() {}, remove() {}, toggle() {}}, appendChild() {}, append() {}, addEventListener() {}, setAttribute() {}});
global.document = {createElement: el, getElementById: () => null, querySelectorAll: () => [], body: el(), head: el(), addEventListener() {}};
// Every engine file, a few times round, so each finds what it needs whatever order the folder lists them in.
let left = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort((a, b) => (b === 'base.js') - (a === 'base.js'));
for (let pass = 0; pass < 8 && left.length; pass++) left = left.filter(f => { try { vm.runInThisContext(fs.readFileSync(path.join(dir, f), 'utf8'), {filename: f}); return false; } catch (_) { return true; } });
// The modules (modules/index.js, made by tools/modules.js), each file checked as it loads, as the editor does. parts: every part a game may take, by name: the engine's files and the modules'.
const mods = path.join(__dirname, '..', 'modules'), parts = {};
for (const f of fs.readdirSync(dir)) if (/\.(js|css)$/.test(f)) parts[f.endsWith('.css') ? f : f.slice(0, -3)] = fs.readFileSync(path.join(dir, f), 'utf8');
if (fs.existsSync(path.join(mods, 'index.js'))) { vm.runInThisContext(fs.readFileSync(path.join(mods, 'index.js'), 'utf8')); PE.Modules.known(window.PE_MODULES);
  for (const m of window.PE_MODULES.ok) { for (const [part, f] of PE.Modules.parts(m)) { const t = fs.readFileSync(path.join(mods, m.id, f), 'utf8'); PE.Modules.begin(m.id, part); vm.runInThisContext(t, {filename: `modules/${m.id}/${f}`}); parts[part] = t; } PE.Modules.end(m.id); }
  for (const r of PE.Modules.refused) console.log(`module ${r.id} not loaded: ${r.why}`); }
const [file, ...opt] = process.argv.slice(2), arg = k => { const i = opt.indexOf(k); return i >= 0 ? opt[i + 1] : null; };
if (!file) { console.log('node tools/plan.js AREA [--text] [--svg OUT.svg] [--png OUT.png] [--json OUT.json] [--game OUT.html]'); process.exit(2); }
const host = {people: PE.People({})}; let got = /\.js$/i.test(file) ? require(path.resolve(file)) : JSON.parse(fs.readFileSync(file, 'utf8')), level, errors = [];
if (typeof got === 'function') got = got(PE); if (Array.isArray(got)) ({level, errors} = PE.Plan.make(got, host)); else level = got;
for (const e of errors) console.log(`entry ${e.entry}${e.name ? ' (' + e.name + ')' : ''}: ${e.says}`);
const c = PE.Plan.check(level, host); console.log(c.length ? c.map((q, i) => `${i + 1}. at ${q.x},${q.z}: ${q.says}`).join('\n') : 'No clashes.');
if (opt.includes('--text')) console.log(PE.Plan.describe(level, host));
if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(level, null, 1));
const svg = PE.Plan.map(level, host); if (arg('--svg')) fs.writeFileSync(arg('--svg'), svg);
if (arg('--png')) execFileSync('python3', ['-c', 'import sys, cairosvg; cairosvg.svg2png(bytestring=sys.stdin.buffer.read(), write_to=sys.argv[1])', arg('--png')], {input: svg});
// --game: engine/save.js reads every part from the page it is in ([data-part]); here they are given to it as such, read from the files.
(async () => { if (arg('--game')) { document.querySelectorAll = q => q === '[data-part]' ? Object.entries(parts).map(([n, t]) => ({dataset: {part: n}, textContent: t})) : [];
  const g = await PE.Save.make(level); fs.writeFileSync(arg('--game'), g.html); console.log(`The game: ${arg('--game')} (${g.size} KB). Open it in a browser to play it.`); }
  process.exit(errors.length || c.length ? 1 : 0); })().catch(e => { console.log('The game could not be made: ' + e.message); process.exit(1); });
