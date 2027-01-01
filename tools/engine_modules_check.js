// engine_modules_check.js: modules (engine/modules.js, docs/MODULES.md) in Node, with no browser: the example module loads the way a page loads it, and modules that break the contract are refused
// and taken out again whole. Also what the engine does with what modules add: event steps, saved games, the Library, and worlds keeping things from a module that is missing.
// Run from the repo root: node tools/engine_modules_check.js
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os'), root = path.resolve(__dirname, '..'), dir = path.join(root, 'engine');
const store = {}; global.window = global; global.parent = global; global.navigator = {}; global.addEventListener = () => {}; global.matchMedia = () => ({matches: false});
global.localStorage = {getItem: k => k in store ? store[k] : null, setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; }};
const el = () => ({getContext: () => new Proxy({}, {get: () => () => {}}), style: {}, classList: {add() {}, remove() {}, toggle() {}}, appendChild() {}, append() {}, addEventListener() {}, setAttribute() {}});
let written = ''; global.document = {createElement: el, getElementById: () => null, querySelectorAll: () => [], body: el(), head: el(), addEventListener() {}, write: h => { written += h; }};
vm.runInThisContext(fs.readFileSync(path.join(root, 'modules', 'index.js'), 'utf8'), {filename: 'modules/index.js'});
let left = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort((a, b) => (b === 'base.js') - (a === 'base.js'));
for (let pass = 0; pass < 8 && left.length; pass++) left = left.filter(f => { try { vm.runInThisContext(fs.readFileSync(path.join(dir, f), 'utf8'), {filename: f}); return false; } catch (_) { return true; } });
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
// run(base): what PE.Modules.write put in the page, run in order as a browser would: each inline script, and each file a tag names (base is where modules/ is on disk).
function run(base) { const h = written; written = ''; for (const x of h.matchAll(/<script(?: src="([^"]+)" data-part="[^"]+")?>([\s\S]*?)<\/script>/g)) { if (x[1]) { const f = x[1].replace(/^\.\.\/modules\//, base); vm.runInThisContext(fs.readFileSync(f, 'utf8'), {filename: f}); } else vm.runInThisContext(x[2]); } return h; }
const M = PE.Modules;

// ----- The example module, as the editor and the Test environment load it.
{ M.write('../modules/'); const h = run(path.join(root, 'modules') + '/');
  ok(/PE\.Modules\.begin\("example_well","example_well-well"\)/.test(h) && /data-part="example_well-thirst"/.test(h), 'write puts each file of a module in the page, with its part name and the checks around it');
  ok(!M.refused.length, 'the example module is not refused ' + JSON.stringify(M.refused));
  const m = M.list.find(q => q.id === 'example_well'); ok(m && m.got.kinds.includes('example_well') && m.got.systems.includes('example_thirst') && m.got.steps.length === 2 && m.got.sections.includes('example_water'), 'what its files add is seen: ' + JSON.stringify(m && m.got));
  ok(PE.Kinds.example_well.part === 'example_well-well' && PE.SYS.example_thirst.part === 'example_well-thirst' && PE.Events.STEPS.example_draw.part === 'example_well-well', 'each kind, system and step knows its file, so a saved game takes it along');
  ok(M.of('example_thirst') === m && M.of('tree') === null, 'of() says which module added a name');
  ok(PE.SYS_SECTIONS.some(s => s[0] === 'example_water'), 'a module can add a section to the Systems menu');
  ok(PE.Events.all().some(d => d[0] === 'example_draw' && d[1] === 'Give buckets of water'), 'its event steps are in the list a maker picks from');
}

// ----- Modules that break the rules, written to a folder of their own.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pe-mods-')) + '/';
const mod = (id, files, more = {}) => { fs.mkdirSync(tmp + id, {recursive: true}); for (const [f, t] of Object.entries(files)) fs.writeFileSync(tmp + id + '/' + f, `// PART needs: base placed\n${t}\n`);
  return {id, name: id, author: id.split('_')[0], version: '1.0.0', engine: '0.1', says: 'A test.', example: 'A test.', files: Object.keys(files), adds: {kinds: [id]}, ...more}; };
const thing = n => `{name: '${n}', group: 'Things/Test', turns: 1, fresh: () => ({}), options: () => [], size: () => [1, 1], sketch: () => () => {}, make: () => ({solids: [], items: () => []})}`;
const load = l => { window.PE_MODULES = {ok: l, refused: []}; M.write('../modules/'); run(tmp); };
{ const tree = PE.Kinds.tree, before = Object.keys(PE.Kinds).length;
  load([mod('bad_one', {'a.js': `PE.Kinds.bad_one = ${thing('One')}; PE.Kinds.other = ${thing('Other')};`}, {adds: {kinds: ['bad_one']}})]);
  ok(M.refused.some(r => r.id === 'bad_one' && /other doesn't start with bad_/.test(r.why)) && !PE.Kinds.bad_one && !PE.Kinds.other, 'a name without the author first refuses the module, and all it added goes again');
  load([mod('bad_two', {'a.js': `PE.Kinds.bad_two = ${thing('Two')};`, 'b.js': `PE.Kinds.tree = ${thing('Not a tree')};`})]);
  ok(M.refused.some(r => r.id === 'bad_two' && /changed the kind tree, which belongs to the engine/.test(r.why)) && PE.Kinds.tree === tree && !PE.Kinds.bad_two, 'changing a kind that is already there refuses it, and the engine\'s own is put back');
  load([mod('bad_three', {'a.js': `PE.Kinds.bad_three = ${thing('Three')}; PE.Kinds.bad_extra = ${thing('Extra')};`})]);
  ok(M.refused.some(r => r.id === 'bad_three' && /bad_extra, and its module.json doesn't name it/.test(r.why)), 'adding what module.json doesn\'t name refuses it');
  load([mod('bad_four', {'a.js': `PE.Kinds.bad_four = ${thing('Four')};`}, {adds: {kinds: ['bad_four'], steps: ['bad_step']}})]);
  ok(M.refused.some(r => r.id === 'bad_four' && /says it adds the step bad_step, and none of its files did/.test(r.why)) && !PE.Kinds.bad_four, 'naming what no file adds refuses it');
  load([mod('bad_five', {'a.js': `PE.Kinds.bad_five = ${thing('Five')}; globalThis.ranFive = true;`}, {engine: '99.0'})]);
  ok(M.refused.some(r => r.id === 'bad_five' && /needs engine 99.0, and this engine is/.test(r.why)) && !globalThis.ranFive, 'a module that needs a newer engine is refused before any of its code runs');
  load([mod('bad_six', {'a.js': `PE.Kinds.bad_six = ${thing('Six')};`}, {needs: ['nobody_here']})]);
  ok(M.refused.some(r => r.id === 'bad_six' && /needs the module nobody_here/.test(r.why)) && !PE.Kinds.bad_six, 'a module whose needs aren\'t here is refused');
  load([mod('bad_seven', {'a.js': `PE.Kinds.bad_seven = ${thing('Seven')}; PE.Events = {};`})]);
  ok(M.refused.some(r => r.id === 'bad_seven' && /replaced PE.Events/.test(r.why)) && typeof PE.Events === 'function' && !PE.Kinds.bad_seven, 'replacing one of the engine\'s lists refuses it and puts the engine\'s back');
  load([mod('good_one', {'a.js': `PE.Kinds.good_one = ${thing('Good')};`})]);
  ok(PE.Kinds.good_one && M.list.some(m => m.id === 'good_one') && Object.keys(PE.Kinds).length === before + 1, 'a module that keeps the rules loads beside the others, and nothing refused is left behind');
  delete PE.Kinds.good_one;
}
// ----- Jobs, checks, backdrops and skies from a module: each counted, and taken out again if the module is refused.
{ const files = {'a.js': `PE.Kinds.more_post = ${thing('Post')}; PE.JobCode('more_Work', () => ({one: {}})); PE.JOBS.more_job = {name: 'A job', from: [['more_Work', 'one', 1]]};
    PE.Events.CHECKS.more_rich = {words: 'Only if rich', n: true, test: (host, c) => c.n < 5}; PE.Backs.more_space = {name: 'Space', whole: true, draw() {}}; PE.Backdrop.SKIES.more_night = {name: 'Night', fade: ['#000000', '#111111']};`};
  load([mod('more_post', files, {adds: {kinds: ['more_post'], jobs: ['more_Work', 'more_job'], checks: ['more_rich'], backdrops: ['more_space'], skies: ['more_night']}})]);
  const m = M.list.find(q => q.id === 'more_post');
  ok(m && PE.JOBS.more_job && PE.JobCodes.more_Work && PE.JOBS.more_job.part === 'more_post-a', 'a module adds a job and the code that plays it, and the job knows its file');
  ok(PE.Events.IF.some(d => d[0] === 'more_rich') && PE.Events.counts('more_rich') && PE.Events.read({if: {is: 'more_rich', n: 3}}).if.is === 'more_rich', 'a module\'s check is one of the checks, asks how much, and is read');
  ok(PE.Backdrop.LOOKS.more_space === 'Space' && PE.Backdrop.read({look: 'more_space', sky: 'more_night'}).look === 'more_space' && PE.Backdrop.read({sky: 'more_night'}).sky === 'more_night', 'a module\'s backdrop and sky can be picked and are read');
  load([mod('oops_one', {'a.js': `PE.Kinds.oops_one = ${thing('Oops')}; PE.JOBS.oops_job = {name: 'x', from: []}; PE.Events.CHECKS.oops_c = {words: 'x', test: () => true};`}, {adds: {kinds: ['oops_one'], jobs: ['oops_job']}})]);
  ok(M.refused.some(r => r.id === 'oops_one' && /check oops_c, and its module.json doesn't name it/.test(r.why)) && !PE.JOBS.oops_job && !PE.Events.CHECKS.oops_c, 'a check the manifest doesn\'t name refuses the module, and its job goes too');
  const host = {keep: PE.Keep ? PE.Keep('t-') : null}; if (host.keep) host.keep.set('cash', 30);
  ok(!host.keep || PE.Events(host).ok({if: {is: 'cash', n: 20}}) && !PE.Events(host).ok({if: {is: 'cashbelow', n: 20}}), 'the checks cash and cashbelow ask about the money you have');
  ok(!host.keep || (host.keep.set('jobs', {shifts: {a1: 2, b2: 3}}), PE.JobsShifts(host) === 5), 'the shifts worked at every job can be read, for a check a module adds');
  for (const k of ['more_post']) delete PE.Kinds[k]; delete PE.JOBS.more_job; delete PE.JobCodes.more_Work; delete PE.Events.CHECKS.more_rich; delete PE.Backs.more_space; delete PE.Backdrop.SKIES.more_night;
}
{ const c = m => M.check({id: 'a_b', name: 'B', author: 'a', version: '1.0.0', engine: '0.1', says: 'x', example: 'x', files: ['b.js'], adds: {kinds: ['a_b']}, ...m});
  ok(!c({}).length, 'a whole manifest has nothing wrong');
  ok(/must start with its author/.test(c({id: 'z_b'})) && /author must be/.test(c({author: 'A B'})) && /example must tell/.test(c({example: ''})) && /adds names nothing/.test(c({adds: {}})) && /must start with a_/.test(c({adds: {kinds: ['b_c']}})), 'check says what is wrong with a manifest, in words');
  ok(/try must be ready-made things/.test(c({try: [{kind: 'tree'}]})) && !c({try: [{kind: 'a_b'}]}).length, 'its ready-made things must be of a kind it adds');
}

// ----- Event steps from a module: read, made whole, run.
{ const E = PE.Events.read({then: [{do: 'example_draw', n: 50}, {do: 'example_pour', n: 0}, {do: 'nobody_step'}]}).then;
  ok(E.length === 2 && E[0].n === 20 && E[1].n === 1, 'a module step is read by its own fields (20 at most, 1 at least), and a step nobody adds is dropped: ' + JSON.stringify(E));
  const said = [], host = {keep: PE.Keep('check-'), making: false, talk: {say: (at, name, t) => said.push(t), ask() {}, on: false}, level: null};
  const ev = PE.Events(host); ev.run(PE.Events.read({then: [{do: 'example_draw', n: 2}, {do: 'example_pour', n: 3}, {do: 'on', key: 's1'}]}), {x: 0, z: 0});
  ok(PE.example_Water.count(host) === 2 && /takes 3 buckets of water, and you have 2/.test(said[0]) && !host.story.is('s1'), 'a module step runs, and one that says no stops the steps after it: ' + said);
  ev.run(PE.Events.read({then: [{do: 'example_pour', n: 2}]}), {x: 0, z: 0}); ok(PE.example_Water.count(host) === 0 && store['check-example_water'] === '0', 'buckets are kept in the game under the module\'s own key');
}

// ----- A saved game takes a module's files only when the world uses them.
{ const parts = {}; for (const f of fs.readdirSync(dir)) { const t = fs.readFileSync(path.join(dir, f), 'utf8'), n = f.endsWith('.css') ? f : f.replace(/\.js$/, ''), m = t.match(/^\/\/ PART needs: ([\w -]+?)(?:;|$)/m); parts[n] = {name: n, needs: m && m[1] !== 'nothing' ? m[1].split(' ') : [], text: t}; }
  for (const m of M.list.filter(q => q.id === 'example_well')) for (const [n, f] of M.parts(m)) { const t = fs.readFileSync(path.join(root, 'modules', m.id, f), 'utf8'), q = t.match(/^\/\/ PART needs: ([\w -]+?)(?:;|$)/m); parts[n] = {name: n, needs: q[1].split(' '), text: t}; }
  const L = o => PE.Level.read({...PE.Level.fresh('Check'), ...o});
  ok(!PE.Save.uses(L({}), parts).some(n => n.startsWith('example_')), 'a world that uses no module takes none of its files');
  ok(PE.Save.uses(L({things: [{kind: 'example_well', x: 20, z: 7}]}), parts).includes('example_well-well'), 'a placed well takes the well\'s file');
  const s = PE.Save.uses(L({systems: {example_thirst: true}}), parts); ok(s.includes('example_well-thirst') && s.indexOf('example_well-well') < s.indexOf('example_well-thirst'), 'Thirst switched on takes its file, after the file it needs');
  ok(L({systems: {example_thirst: true}}).systems.example_thirst === true, 'a world keeps a module\'s system switched on (author_name ids)');
  const e = PE.Save.uses(L({things: [{kind: 'event', look: 'chest', x: 20, z: 7, ev: {then: [{do: 'example_draw', n: 1}]}}]}), parts); ok(e.includes('example_well-well'), 'an event with a module step takes that step\'s file');
}

// ----- A world keeps things from a module that isn't here.
{ const W = PE.World({solids: [], pools: [], ladders: [], actions: [], bounds: {x0: 0, x1: 60, z0: 0, z1: 20}}), host = {view: {}, world: W, you: {x: 1, z: 1}}; let p = null;
  try { p = PE.Placed(host); p.load([{kind: 'gone_thing', x: 5, z: 5, colour: '#123456'}]); } catch (e) { console.log(e.message); }
  ok(p && p.list.length === 0 && p.held.length === 1 && p.raw()[0].kind === 'gone_thing' && p.raw()[0].colour === '#123456', 'a thing whose module is missing is held as it is, and kept when the world is saved');
}

// ----- The Library: a module's shelves, from its module.json alone.
{ window.PE_MODULES = {ok: [{id: 'shelf_one', name: 'Shelf one', author: 'shelf', version: '1.0.0', engine: '0.1', says: 'x', example: 'x', files: ['a.js'], adds: {shelves: [{id: 'shelf_maps', name: 'Maps', words: 'Maps you drew.'}]}}], refused: []};
  vm.runInThisContext(fs.readFileSync(path.join(dir, 'library.js'), 'utf8'), {filename: 'library.js'}); M.shelf('shelf_maps').add({name: 'North map'});
  ok(PE.Library.SHELVES.some(s => s.id === 'shelf_maps') && PE.Library.items('shelf_maps')[0].name === 'North map' && PE.Library.KEYS.includes('pe-library-shelf_maps'), 'a module\'s shelf is in the Library, read and backed up like the rest');
}
fs.rmSync(tmp, {recursive: true, force: true});
console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
