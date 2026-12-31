// plan.js: an area written in code (engine/plan.js, the guide is docs/AI_LEVELS.md) built, checked and drawn from above without a browser, so whoever writes levels can see what they made.
// node tools/plan.js AREA [--text] [--svg OUT.svg] [--png OUT.png] [--json OUT.json]. Run from the repo root. AREA: a .js file whose module.exports is a list of entries (PE.Plan.make), or a
// function (PE) => that list, or a level, or a world of several areas ({name, systems, story, items, talks, quests, areas: {id: list or level}}); or a .json file holding any of them. It prints the mistakes and the clashes (exit 1 if there are any); --text: every building, door and thing in words;
// --svg: the map; --png: the same as a picture (needs the Python package cairosvg: pip install cairosvg); --json: the level, as the engine and the World editor read it;
// --game OUT.html: the area as a game, one HTML file to open in a browser and play (or open in the World editor, Menu, Open, to go on with it), made the way the editor's Save as a game makes it.
// Folders for what it writes are made if they aren't there; a picture that can't be made (no cairosvg) is skipped with a line, and the rest is still written.
// node tools/plan.js --kinds: every kind of thing, its settings and what each takes, every animal, every part of a look, every step, check and system, read from the engine itself.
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
// write(f, data): f written, its folder made first.
const write = (f, data) => { fs.mkdirSync(path.dirname(path.resolve(f)), {recursive: true}); fs.writeFileSync(f, data); };
if (file === '--kinds') { console.log(kinds()); process.exit(0); }
if (!file) { console.log('node tools/plan.js AREA [--text] [--svg OUT.svg] [--png OUT.png] [--json OUT.json] [--game OUT.html]'); process.exit(2); }
const host = {people: PE.People({})}; let got = /\.js$/i.test(file) ? require(path.resolve(file)) : JSON.parse(fs.readFileSync(file, 'utf8'));
if (typeof got === 'function') got = got(PE);
// A world of several areas: {name, systems, story, items, talks, quests, areas: {id: an area's list or level, ...}}. The first area is where the game starts; each Area Door ({kind: 'way', to: 'an id'})
// leads to another by its id, and you come out at that area's own door back. The world's name, systems and lists belong to the first area, which is how a saved game of several places keeps them.
// Otherwise: an area's list, or a whole level, as before.
const world = got && !Array.isArray(got) && got.areas && typeof got.areas === 'object' ? got : null, ids = world ? Object.keys(world.areas) : ['here'], lists = ['story', 'items', 'talks', 'quests'], areas = {};
let errors = [], bad = 0;
for (const id of ids) { const e = world ? world.areas[id] : got; let l; if (Array.isArray(e)) { const m = PE.Plan.make(e, host); l = m.level; for (const q of m.errors) errors.push({...q, area: world ? id : ''});
    const a = e.find(q => q && q.kind === 'area'); if (a && a.name) l.name = String(a.name); if (a && a.backdrop) l.backdrop = a.backdrop; } else l = e;   // {kind: 'area', size, name, backdrop}: the area's name (the map, the doors) and what stands far behind it
  if (world) { if (!/^\w{1,24}$/.test(id)) errors.push({entry: '-', area: id, says: `an area's id is up to 24 letters, numbers and _, like "market" ("${id}" isn't)`}); l.id = id; if (!l.name || l.name === 'Area') l.name = id; } areas[id] = l; }
const level = areas[ids[0]];
if (world) { if (world.name) level.world = String(world.name); for (const k of ['systems', ...lists, 'stats', 'battle', 'title', 'sound', 'combat', 'weapons', 'weapon']) if (world[k] != null) level[k] = world[k]; }
for (const e of errors) console.log(`${e.area ? `area ${e.area}, ` : ''}entry ${e.entry}${e.name ? ' (' + e.name + ')' : ''}: ${e.says}`);
// Each area is checked with the world's lists (a conversation a person in the second area holds is in the first area's list) and knows the other areas, so an Area Door's "to" is checked.
// Then the world itself: every area can be come to by a door, and every door has one back (without it you would come out at that area's start, not by the door).
const seen = id => world ? {...areas[id], ...Object.fromEntries(lists.filter(k => level[k] != null).map(k => [k, level[k]]))} : areas[id], hostIn = id => world ? {...host, levels: () => ids.filter(k => k !== id).map(k => [k, areas[k].name])} : host;
const check = id => PE.Plan.check(seen(id), hostIn(id));
const all = [];
for (const id of ids) { const c = check(id); for (const q of c) all.push({...q, area: world ? id : ''}); }
if (world) for (const id of ids) { const ways = areas[id].things.filter(s => s.kind === 'way' && s.to);
  if (id !== ids[0] && !ids.some(k => k !== id && areas[k].things.some(s => s.kind === 'way' && s.to === id))) all.push({area: id, says: `no Area Door in another area leads to ${id}: nobody can come here`});
  for (const w of ways) if (areas[w.to] && !areas[w.to].things.some(s => s.kind === 'way' && s.to === id)) all.push({area: id, x: w.x, z: w.z, says: `the door to ${w.to} has no door back in ${w.to}: put {kind: 'way', to: '${id}', ...} there, or you come out at ${w.to}'s start` }); }
console.log(all.length ? all.map((q, i) => `${i + 1}. ${q.area ? `area ${q.area}, ` : ''}${q.x == null ? '' : `at ${q.x},${q.z}: `}${q.says}`).join('\n') : 'No clashes.');
if (opt.includes('--text')) for (const id of ids) console.log((world ? `\n== Area ${id} (${areas[id].name})${id === ids[0] ? ', where the game starts' : ''}\n` : '') + PE.Plan.describe(seen(id), hostIn(id)));
// --json and --game: the first area, with the others as its places (engine/save.js).
const places = world ? Object.fromEntries(ids.slice(1).map(k => [k, areas[k]])) : {};
if (arg('--json')) write(arg('--json'), JSON.stringify(world ? {...level, places} : level, null, 1));
// --svg and --png: one picture an area; in a world each file is named after its area (town.svg becomes town-market.svg).
const pic = (f, id) => world ? f.replace(/(\.\w+)$/, `-${id}$1`) : f;
for (const id of ids) { const svg = PE.Plan.map(areas[id], host); if (arg('--svg')) write(pic(arg('--svg'), id), svg);
  if (arg('--png')) { try { fs.mkdirSync(path.dirname(path.resolve(arg('--png'))), {recursive: true}); execFileSync('python3', ['-c', 'import sys, cairosvg; cairosvg.svg2png(bytestring=sys.stdin.buffer.read(), write_to=sys.argv[1])', pic(arg('--png'), id)], {input: svg, stdio: ['pipe', 'ignore', 'ignore']}); }
    catch (_) { if (!bad++) console.log(`The picture was skipped: it needs Python and its package cairosvg (pip install cairosvg). --svg ${arg('--png').replace(/\.png$/i, '.svg')} gives the same picture with nothing to install.`); } } }
// --game: engine/save.js reads every part from the page it is in ([data-part]); here they are given to it as such, read from the files.
(async () => { if (arg('--game')) { document.querySelectorAll = q => q === '[data-part]' ? Object.entries(parts).map(([n, t]) => ({dataset: {part: n}, textContent: t})) : [];
  const g = await PE.Save.make(level, places, true); write(arg('--game'), g.html); console.log(`The game: ${arg('--game')} (${g.size} KB${g.places ? `, ${g.places + 1} areas` : ''}). Open it in a browser to play it.`); }
  process.exit(errors.length || all.length ? 1 : 0); })().catch(e => { console.log('The game could not be made: ' + e.message); process.exit(1); });

// kinds(): the reference an AI reads before writing an area: every kind with its settings and what each takes (as the World editor offers them), the animals, the parts of a look,
// the event steps and checks, and the systems with their sorts. Read from the engine and the modules as they are now, so it is never out of date.
function kinds() {
  const h = {people: PE.People({})}, L = ['KINDS OF THING: {kind, at: [x, z], ...settings}. A pick takes one of the words listed; a size a number in its range.'];
  for (const [k, K] of Object.entries(PE.Kinds)) { let o = []; try { o = K.options ? K.options(h) : []; } catch (_) {}
    L.push(`\n${k}: ${K.name}${K.indoors ? ' (can stand in a building: in)' : ''}${K.wet ? ' (may stand in water)' : ''}`);
    for (const q of o) { if (!q.k || !q.t) continue; let v = ''; try { v = /^(talk|item|catch)$/.test(q.k) && q.type === 'pick' ? 'an id from the world\'s list (level.talks or level.items)' + (q.k === 'talk' ? ', or line to say says' : '') : q.type === 'pick' && q.list ? q.list({}).map(e => e[0]).join(', ') : q.type === 'size' ? `${q.min} to ${q.max}` : q.type === 'yes' ? 'true or false' : q.type === 'colour' ? '#rrggbb' : q.type === 'look' ? (k === 'animal' ? 'use animal: \'gull\' instead' : 'use figure: {...} instead') : q.type === 'text' ? 'words' : q.type === 'sheet' ? 'an event: {if, then, else}' : q.type; } catch (_) { v = q.type; }
      L.push(`  ${q.k}: ${q.t || ''}${v ? ' = ' + v : ''}`); } }
  const a = PE.Plan.animals(h); L.push(`\nANIMALS (animal: 'name'): dog, cat or bird for any one; dogs: ${a.dogs.join(' ')}; cats: ${a.cats.join(' ')}; birds: ${a.birds.join(' ')}; others: ${a.others.join(' ')}`);
  const F = FF.Figure; L.push(`\nLOOKS (figure: {...}, for a person or a fighter; anything left out is random; old: true for grey hair): person: man woman; hair: ${Object.keys(F.HAIRS).join(' ')}; hat: ${Object.keys(F.HATS).join(' ')}; top: ${Object.keys(F.TOPS).join(' ')}; bottom: ${Object.keys(F.BOTTOMS).join(' ')}; dress: none ${Object.keys(F.DRESSES).join(' ')}; shoes: ${Object.keys(F.SHOES).join(' ')}; extra: ${Object.keys(F.EXTRAS).join(' ')}; colors: {skin, hair, hat, top, bottom, dress, shoes, accent, extra} as #rrggbb; body: {${Object.keys(F.SLIDERS).join(', ')}} from -100 to 100`);
  L.push(`\nEVENT STEPS ({do, ...}): ${PE.Events.all().map(d => `${d[0]} (${d[1]})`).join('; ')}. Fields: say, ask, end: text; on, off: key (a switch); add, put: key (a number), n; give, take: n (money); gain, lose: key (an item), n; xp, heal: n; wait: n seconds; walk: who, way, n; look: who, n; sound: key; fight: who (a fighter's name).`);
  for (const [k, M] of Object.entries(PE.Events.STEPS)) L.push(`  ${k}: ${(M.fields || []).map(f => `${f.k} (${f.type})`).join(', ')}`);
  L.push(`\nCHECKS ({is, key, n}): ${PE.Events.IF.map(d => d[0]).join(', ')}`);
  L.push(`\nITEM PICTURES (look): ${PE.Items.LOOKS.map(d => d[0]).join(' ')}. Gear slots (slot): ${PE.Items.SLOTS.map(d => d[0]).filter(Boolean).join(' ')}; ready-made gear: PE.Items.GEAR (${PE.Items.GEAR.map(q => q.id).join(' ')}).`);
  L.push(`\nSYSTEMS (level.systems = {id: true, or its sort}):`); for (const [k, S] of Object.entries(PE.SYS)) L.push(`  ${k}: ${S.name || k}${S.styles ? ' (sorts: ' + S.styles.map(q => q[0]).join(', ') + ')' : ''}`);
  return L.join('\n');
}
