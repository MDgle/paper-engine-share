// engine_plan_check.js: an area written in code by coordinates (engine/plan.js), in Node (no browser): built, its doors and rooms worked out, checked for clashes and drawn from above.
// Run from the repo root: node tools/engine_plan_check.js
const fs = require('fs'), vm = require('vm'), path = require('path'), dir = path.join(process.argv[2] || '.', 'engine');
global.window = global; global.parent = global; global.navigator = {}; global.addEventListener = () => {}; global.matchMedia = () => ({matches: false}); global.localStorage = {getItem: () => null, setItem() {}, removeItem() {}};
const el = () => ({getContext: () => new Proxy({}, {get: () => () => {}}), style: {}, classList: {add() {}, remove() {}, toggle() {}}, appendChild() {}, append() {}, addEventListener() {}, setAttribute() {}});
global.document = {createElement: el, getElementById: () => null, querySelectorAll: () => [], body: el(), head: el(), addEventListener() {}};
let left = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort((a, b) => (b === 'base.js') - (a === 'base.js'));
for (let pass = 0; pass < 8 && left.length; pass++) left = left.filter(f => { try { vm.runInThisContext(fs.readFileSync(path.join(dir, f), 'utf8'), {filename: f}); return false; } catch (_) { return true; } });
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const P = PE.Plan, host = {people: PE.People({})}, build = l => P.make(l, host), says = (l, w) => P.check(l, host).some(q => q.says.includes(w));
const B = (name, x, z, w, d, more = {}) => ({kind: 'building', look: 'house', name, at: [x, z], size: [w, d], ...more});

{ const m = build(P.EXAMPLE); ok(!m.errors.length, 'the example builds with no mistakes ' + JSON.stringify(m.errors)); ok(!P.check(m.level, host).length, 'and nothing in it clashes ' + JSON.stringify(P.check(m.level, host)));
  ok(m.level.wide === 100 && m.level.deep === 50 && m.level.start.x === 50, 'area and start set the size and where you begin');
  const inn = m.level.things.find(s => s.name === 'Inn'); ok(inn && inn.kind === 'medhouse' && inn.look === 'tavern' && inn.inside === 'own' && inn.within.length === 2, 'what is "in" the Inn goes in its list');
  ok(PE.Level.read(JSON.parse(JSON.stringify(m.level))).things.length === m.level.things.length, 'the engine reads the level it makes');
  const f = P.facts(m.level, host), i = f.buildings.find(b => b.name === 'Inn'), k = i.inside.find(q => q.name === 'Innkeeper');
  ok(i.door.x === 76 && i.door.z === 31 && i.out.z === 29 && i.faces === 'south', 'a south door is in the middle of the south wall, the step out two units south');
  ok(k && k.set.x === 76 && k.set.z === 38.5, 'inside, at 0,7.5 is the middle, seven and a half in from the door (' + (k && [k.set.x, k.set.z]) + ')');
  const s = f.buildings.find(b => b.name === 'Smithy'); ok(s.faces === 'north' && s.door.z === 17.5 && s.out.z === 19.5, 'a north door is on the north wall, the step out to the north');
  const sign = m.level.things.find(q => q.kind === 'event'); ok(sign.label === 'Crossroads' && sign.ev.then[0].text.startsWith('North'), "a sign's name is on its button, and says is what it says");
  const svg = P.map(m.level, host); ok(/^<svg/.test(svg) && svg.includes('Inn') && svg.includes('no clashes'), 'the map is a picture with the names on it');
  ok(P.describe(m.level, host).includes('Door faces south at 76,31'), 'the words say where each door is');
}
{ const m = P.make([B('Home', 10, 10, 8, 6, {colour: '#c0453d'}), {kind: 'building', name: 'Hall', at: [30, 10], door: 'east'}, {kind: 'spaceship', at: [1, 1]}, {kind: 'person', name: 'Ann', in: 'Nowhere', at: [1, 1]}, B('Shed'), {kind: 'event', ready: 'teleport', at: [5, 5]}], host), all = m.errors.map(e => e.says).join(' | ');
  ok(m.level.things[0].colour === '#c0453d', 'any setting of the kind passes through');
  ok(/north or south/.test(all) && /Nothing is called "spaceship"/.test(all) && /No building is called Nowhere/.test(all) && /has no place/.test(all) && /No ready-made event/.test(all), 'mistakes are said in words with the entry: ' + all);
  ok(m.errors.every(e => Number.isInteger(e.entry)), 'each mistake names the entry it is in');
}
{ const l = build([{kind: 'area', size: [60, 30]}, B('A', 10, 10, 8, 6), B('B', 14, 12, 8, 6), B('C', 30, 10, 8, 6), {kind: 'tree', at: [30, 6]}, {kind: 'patch', look: 'water', at: [50, 10], size: [6, 6]}, {kind: 'lamp', at: [50, 10]}, B('D', 57, 20, 8, 6), {kind: 'start', at: [30, 10]}]).level;
  ok(says(l, 'A and B overlap'), 'two houses on top of each other'); ok(says(l, 'blocks the door of C'), 'a tree on the step of a door'); ok(says(l, 'stands in water'), 'a lamp in a pond');
  ok(says(l, 'past the edge'), 'a house hanging off the area'); ok(says(l, 'start is inside C'), 'the start inside a house');
  const r = P.check(l, host)[0]; ok(Number.isFinite(r.x) && Number.isFinite(r.z), 'each clash has its coordinates');
}
{ const f = (what, at) => ({kind: 'furniture', what, in: 'H', at}), l = build([{kind: 'area', size: [60, 30]}, B('H', 20, 15, 10, 8), f('bed', [6, 4]), f('chair', [0, 1]), f('table', [-2, 5]), f('chair', [-2, 5])]).level;
  ok(says(l, 'through a wall: it is moved in'), 'a bed through the wall of the room is moved in, and the check says so'); ok(says(l, 'stands in the doorway'), 'a chair in the doorway'); ok(says(l, 'Table and Chair in H overlap'), 'two things on top of each other inside');
}
{ const l = build([{kind: 'street', at: [30, 5], size: 60, runs: 'east'}, {kind: 'fence', at: [5, 20], size: 8, runs: 'north'}, {kind: 'furniture', what: 'bed', at: [10, 10], faces: 'west'}]).level; ok(l.things[0].turn === 0 && l.things[1].turn === 1 && l.things[1].long === 8 && l.things[2].turn === 3, 'runs and faces turn things, size is a length'); }
{ fs.writeFileSync('/tmp/plan-area.js', 'module.exports = PE => [{kind: "area", size: [60, 30]}, ...[10, 25, 40].map((x, i) => ({kind: "building", look: "house", name: "House " + i, at: [x, 15], size: [8, 6]}))];');
  const r = require('child_process').spawnSync('node', [path.join(__dirname, 'plan.js'), '/tmp/plan-area.js', '--text']); ok(r.status === 0 && String(r.stdout).includes('House 2'), 'tools/plan.js builds an area written as a function in a .js file ' + String(r.stdout).slice(0, 120)); }
console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
