// THE TEST ENVIRONMENT: a yard with one thing to try for every tool of the engine, in a row from left to right. It is made of engine tools only: nothing of any game is in it.
// Every size, colour, name and price is a placeholder.
(() => {
PE.Hud(); const $ = id => document.getElementById(id), {INK, PAPER, shade, clamp} = PE, view = PE.View($('view')), {g} = view, people = PE.People(view);
const Keep = PE.Keep('paperengine-');
const WOOD = '#d9a86c', BLUE = '#7fa8d8', GREEN = '#8fc08a', RED = '#d98078', STONE = '#c3bfd0', GOLD = '#e6c25c';

// ----- What stands in the yard. block(): a solid box painted in one colour.
const solids = [], extra = [], ladders = [], actions = [], signs = [];
const block = (x0, x1, z0, z1, y0, y1, c, more) => { const s = {x0, x1, z0, z1, y0, y1, draw() { view.box(this, c); if (this.trim) this.trim(); }, ...more}; solids.push(s); return s; };
const prop = (x0, x1, z0, z1, y0, y1, draw) => extra.push({x0, x1, z0, z1, y0, y1, draw});
const sign = (x, z, words) => { signs.push([x, words]); const w = Math.max(1.6, words.length * .19); extra.push({x0: x - .3, x1: x + .3, z0: z, z1: z + .1, y0: 0, y1: 3.9, draw: () => { view.board(x, z, .08, 0, 2.8, '#8a6a48'); view.board(x, z, w, 2.7, 3.9, PAPER); view.text(words, x, 3.3, z, .62); }}); };
const B = 12.5;   // where the back row of signs stands
// Stairs up, a landing, a slope down.
sign(20, B, 'Stairs'); for (let i = 0; i < 8; i++) block(15 + i, 16 + i, 6, 10.5, 0, (i + 1) * .37, WOOD, {says: 'Stairs'});
block(23, 28, 6, 10.5, 0, 2.96, WOOD); sign(33, B, 'Slope'); block(28, 38, 6, 10.5, 0, 2.96, GREEN, {ramp: [2.96, 0], says: 'Slope'});
// A tower with a ladder, a drop onto the bare ground on its far side, and a mat under a lower one.
sign(45, B, 'Ladder'); const tower = block(45, 50, 6, 10.5, 0, 7.4, STONE); block(50, 54, 6, 10.5, 0, 3.7, STONE); sign(55.5, B, 'Drop'); block(54, 58, 6, 10.5, 0, .28, BLUE, {soft: true});
ladders.push({x: 45, z0: 7.4, z1: 9.2, y0: 0, y1: 7.4, face: 1}, {x0: 47.1, x1: 48.7, z: 6, y0: 0, y1: 7.4});
// Its two ladders: one you climb with your back to us, one seen from the side. RUNG and LOW are where the climbing pose puts hands and feet.
{ const {RUNG, LOW} = PE.Poses, rungs = f => { for (let y = LOW; y < 7.3; y += RUNG) f(y); }, W = '#8a6a48', R = '#b98d5c';
  prop(47, 48.8, 5.84, 5.98, 0, 7.4, () => { rungs(y => view.box({x0: 47.1, x1: 48.7, y0: y - .05, y1: y + .05, z0: 5.86, z1: 5.95}, R)); for (const x of [47.1, 48.7]) view.box({x0: x - .08, x1: x + .08, y0: 0, y1: 7.4, z0: 5.84, z1: 5.98}, W); });
  prop(44.7, 44.95, 9.2, 9.32, 0, 7.4, () => view.box({x0: 44.72, x1: 44.92, y0: 0, y1: 7.4, z0: 9.2, z1: 9.32}, W));
  prop(44.86, 44.98, 7.5, 9.1, 0, 7.4, () => rungs(y => view.box({x0: 44.74, x1: 44.9, y0: y - .06, y1: y + .06, z0: 7.4, z1: 9.2}, R)));
  prop(44.7, 44.95, 7.28, 7.4, 0, 7.4, () => { g.save(); g.globalAlpha *= you.state === 'ladder' ? .45 : 1; view.box({x0: 44.72, x1: 44.92, y0: 0, y1: 7.4, z0: 7.28, z1: 7.4}, W); g.restore(); rungs(y => view.box({x0: 44.76, x1: 44.88, y0: y - .06, y1: y + .06, z0: 7.24, z1: 7.28}, R)); }); }
// Walls to jump and to pull yourself up onto.
sign(67, B, 'Climb'); [[62, .75, RED], [66, 1.9, RED], [70, 3.3, RED]].forEach(([x, h, c]) => block(x, x + 2.2, 6, 10.5, 0, h, c, {trim() { view.text(`${h * 2} ft`, x + 1.1, Math.max(.36, h - .5), 5.98, .42, INK, [1, 0]); }}));
// A bar to crouch under, a low net to lie flat under.
sign(78.5, B, 'Crouch'); for (const [z0, z1] of [[5.9, 6.1], [10.4, 10.6]]) block(78.35, 78.65, z0, z1, 0, 2.5, '#8a6a48'); block(78.2, 78.8, 5.9, 10.6, 2.5, 2.9, GOLD, {noclimb: true});
sign(85, B, 'Lie flat'); block(82, 88, 6, 10.5, 1.15, 1.25, GOLD, {noclimb: true, draw() { g.save(); g.globalAlpha *= .35; view.box(this, GOLD); g.restore(); for (let x = 82; x <= 88; x++) view.poly([[x, 1.25, 6], [x, 1.25, 10.5]], null, INK, 1.5, true); for (let z = 6; z <= 10.5; z += .9) view.poly([[82, 1.25, z], [88, 1.25, z]], null, INK, 1.5, true); }});
for (const x of [82, 88]) for (const z of [6, 10.5]) block(x - .08, x + .08, z - .08, z + .08, 0, 1.25, '#8a6a48', {noclimb: true});
// The tube: a black ribbed pipe on its side. Solid walls and a roof; you see into it while you are in it.
const TUBE = {x0: 92, x1: 103, z: 8, r: 1.25, y: .75}; sign(97.5, B, 'Crawl tube');
for (const s of [{z0: 6.7, z1: 7.05, y0: 0, y1: 2}, {z0: 8.95, z1: 9.3, y0: 0, y1: 2}, {z0: 6.7, z1: 9.3, y0: 1.85, y1: 2}]) solids.push({x0: TUBE.x0, x1: TUBE.x1, noclimb: true, hidden: true, ...s});
const inTube = () => you.x > TUBE.x0 - .3 && you.x < TUBE.x1 + .3 && you.z > 6.8 && you.z < 9.2 && you.y < 1; let seeIn = 0;
{ const ring = (x, a) => [x, Math.max(0, TUBE.y + TUBE.r * Math.sin(a)), TUBE.z - TUBE.r * Math.cos(a)], N = 9, A0 = -.64, A1 = Math.PI + .64, ang = i => A0 + (A1 - A0) * i / N;
  const half = (from, to, col) => { for (let x = TUBE.x0; x < TUBE.x1; x += 1) for (let i = from; i < to; i++) { const k = .75 + .5 * Math.sin(clamp(ang(i + .5), 0, Math.PI)); view.poly([ring(x, ang(i)), ring(x + 1, ang(i)), ring(x + 1, ang(i + 1)), ring(x, ang(i + 1))], shade(col, k), null); } for (let x = TUBE.x0; x <= TUBE.x1; x += .5) view.poly(Array.from({length: to - from + 1}, (_, i) => ring(x, ang(from + i))), null, x % 1 ? '#55525f' : '#17151f', 2, true); };
  const mouth = x => view.poly(Array.from({length: N + 1}, (_, i) => ring(x, ang(i))), '#0d0c12', '#17151f', 3);
  const outside = (from, to) => { g.save(); g.globalAlpha *= 1 - .8 * seeIn; if (view.x < TUBE.x0) mouth(TUBE.x0); if (view.x > TUBE.x1) mouth(TUBE.x1); half(from, to, '#3a3745'); g.restore(); }, south = () => view.z < TUBE.z;
  extra.push({x0: TUBE.x0, x1: TUBE.x1, z0: TUBE.z + .9, z1: TUBE.z + 1.3, y0: 0, y1: 2, stay: true, draw: () => south() ? half(5, N, '#24222c') : outside(3, N)}, {x0: TUBE.x0, x1: TUBE.x1, z0: 6.7, z1: 7.05, y0: 0, y1: 2, stay: true, draw: () => south() ? outside(0, 6) : half(0, 4, '#24222c')}); }
// The pool: a shallow end you walk into, a deep end with a ladder out.
const pool = {x0: 109, x1: 129, z0: 5.5, z1: 11.5, level: -.25, floor: x => -clamp((x - 109) / 9, 0, 1) * 4.8}; sign(119, B, 'Water'); ladders.push({x: 129, z0: 7.8, z1: 9.2, y0: -4.5, y1: 0, face: 1});
prop(128.8, 129.3, 7.7, 9.3, 0, 1.4, () => { for (const z of [9.2, 7.8]) view.poly([[128.9, 0, z], [128.9, 1.2, z], [129.6, 1.2, z], [129.6, 0, z]], null, '#8e8a9c', 4, true); });
// A hut with a room of its own behind its door: only the room is there while you are in it.
sign(170, B, 'Room'); block(167.5, 172.5, 8, 11, 0, 4.6, GOLD, {noclimb: true, trim() { view.poly([[169.2, 0, 7.98], [170.8, 0, 7.98], [170.8, 3.4, 7.98], [169.2, 3.4, 7.98]], '#8a6a48', INK, 2); }});
function room() {
  const R = {wide: 14, deep: 10, tall: 5.5}, w = (l, c) => view.poly(l, c, INK, 2), {wide: W, deep: D, tall: H} = R, table = {x0: 9, x1: 12, z0: 6, z1: 7.4, y0: 0, y1: .95};
  const r = PE.Room(host, {name: 'Room', ...R, at: [W / 2, 1.6], way: [0, 1], solids: [table], folk: [{x: 4, z: 6.5, look: people.random(), name: 'Room', says: 'The yard waits till you go out again.'}], items: () => [{...table, draw: () => view.box(table, WOOD)}],
    paint() { g.fillStyle = '#17151f'; g.fillRect(0, 0, view.W, view.H); w([[0, 0, 0], [W, 0, 0], [W, 0, D], [0, 0, D]], '#d9c39a'); w([[0, 0, D], [W, 0, D], [W, H, D], [0, H, D]], '#f0e2c4'); for (const x of [0, W]) w([[x, 0, 0], [x, 0, D], [x, H, D], [x, H, 0]], '#e2d0ab'); w([[W / 2 - 1.2, .01, 0], [W / 2 + 1.2, .01, 0], [W / 2 + 1.2, .01, .8], [W / 2 - 1.2, .01, .8]], GREEN); },
    walk(c, [, hz]) { if (hz < -.5 && c.z < .8 && Math.abs(c.x - W / 2) < 1.3) r.out(); }});
}
actions.push({x: 170, z: 7.2, r: 1.5, at: {x: 170, y: 0, z: 7.9, high: 3.6}, label: () => 'Go in', run: room});
// A bench, the mirror, the shop, the car.
sign(151, B, 'Bed'); block(149.8, 152.2, 9.3, 10.8, 0, .9, '#5b7da8'); actions.push({x: 151, z: 8.9, r: 1.6, high: 1.9, label: () => 'Sleep', run: () => { const bed = {x: 151, y: 0, z: 9.6, high: 1.9}; if (!host.life) return talk.say(bed, '', 'Not tired. Switch on Exhaustion in Systems, and this is where you sleep.'); tried.add('Sleep in a bed'); host.life.bed(bed); }});
sign(9.5, B, 'Bench'); block(8, 11, 9.4, 10.6, 0, .95, WOOD); actions.push({x: 9.5, z: 9, r: 1.5, high: 1.85, label: () => 'Sit', run: () => move.sit(you, {x: 9.5, z: 9.5, y: 0, high: .95})});
sign(6.4, B, 'Mirror'); block(2.2, 4.8, 10.8, 11.1, 0, 4, '#8a6a48', {noclimb: true, trim() { if (view.z > 10.8) return; view.poly([[2.45, .3, 10.78], [4.55, .3, 10.78], [4.55, 3.75, 10.78], [2.45, 3.75, 10.78]], '#d7e8ee'); view.poly([[2.8, 2.2, 10.77], [3.7, 3.4, 10.77]], null, '#fff', 4, true); view.poly([[3.3, 2, 10.77], [4.2, 3.2, 10.77]], null, '#fff', 4, true); }});
const shopB = PE.Building(view, {x0: 134, x1: 147, z0: 5.5, z1: 12, door: 140, name: 'Shop', colour: '#7fb0a4'}); solids.push(...shopB.solids); extra.push(...shopB.items);
block(142.6, 146, 9, 9.8, 0, 1.6, WOOD, {noclimb: true, of: shopB}); block(135, 137.6, 8.2, 8.9, 0, 1.6, WOOD, {noclimb: true, of: shopB, trim() { view.box({x0: 135.7, x1: 136.5, y0: 1.6, y1: 1.85, z0: 8.35, z1: 8.8}, '#4c556c'); view.box({x0: 135.8, x1: 136.4, y0: 1.85, y1: 2.3, z0: 8.65, z1: 8.75}, '#34323f'); }}); for (const x of [135.4, 137.6]) block(x, x + 1.8, 11, 11.7, 0, 3, WOOD, {noclimb: true, of: shopB, trim() { if (view.z < 11) for (const y of [.5, 1.4, 2.3]) for (let i = 0; i < 3; i++) view.box({x0: x + .2 + i * .52, x1: x + .56 + i * .52, y0: y, y1: y + .42, z0: 10.9, z1: 11}, [RED, BLUE, GOLD, GREEN][(i + y * 10 | 0) % 4]); }});
sign(182, B, 'Dogs');
const bounds = {x0: 0, x1: 236, z0: -5.4, z1: 12.2};
const span = () => [Math.max(-40, view.fx - 40 - 60 * Math.abs(view.s)), Math.min(252, view.fx + 40 + 60 * Math.abs(view.s))], from = (l) => view.s < -.1 ? l : l.reverse();
// A fence along both sides. Its rails are painted from the far end on.
for (const z of [13, -6.5]) solids.push({x0: -3, x1: 239, z0: z - .1, z1: z + .1, y0: 0, y1: 1.4, noclimb: true, draw() { if ((z - you.z) * view.c < 0 && Math.abs(view.c) > .7) return; const [a, b] = span(), l = []; for (let x = Math.floor(a / 3) * 3; x < b; x += 3) if (x >= -3 && x < 239) l.push(x); for (const x of from(l)) { view.box({x0: x, x1: x + .25, y0: 0, y1: 1.4, z0: z - .1, z1: z + .1}, '#e9dfc6'); view.box({x0: x + .25, x1: x + 3, y0: .85, y1: 1.1, z0: z - .05, z1: z + .05}, '#e9dfc6'); } }});
// Across the street, behind the other fence: paper houses to look at once you turn round. They stand well back, so they never come between you and the picture looking north.
const houses = []; for (let i = 0; i < 9; i++) { const x = 4 + i * 22 + (i * 7) % 5, w = 9 + i % 3 * 1.5, h = 5 + i % 2 * 1.6, z = -16 - i % 3 * 2, c = [RED, BLUE, GOLD, GREEN, STONE][i % 5]; houses.push({x0: x, x1: x + w, z0: z - 7, z1: z, y0: 0, y1: h + 3, draw() {
  view.box({x0: x, x1: x + w, y0: 0, y1: h, z0: z - 7, z1: z}, c); const m = x + w / 2, o = .5, e = h - .2, t = h + 3, side = view.x < m ? 1 : -1, slope = (a, k) => view.poly([[a, e, z + o], [m, t, z + o], [m, t, z - 7 - o], [a, e, z - 7 - o]], shade('#8a6a58', k)); view.poly([[x, h, z], [m, t - .2, z], [x + w, h, z]], c); if (side > 0) { slope(x + w + o, .9); slope(x - o, 1.1); } else { slope(x - o, .9); slope(x + w + o, 1.1); } view.poly([[x, h, z], [m, t - .2, z], [x + w, h, z]], c);
  view.poly([[m - .9, 0, z + .02], [m + .9, 0, z + .02], [m + .9, 3.5, z + .02], [m - .9, 3.5, z + .02]], '#8a6a48'); for (const a of [x + 1, x + w - 2.8]) view.poly([[a, 1.6, z + .02], [a + 1.8, 1.6, z + .02], [a + 1.8, 3.6, z + .02], [a, 3.6, z + .02]], '#cfe3ea'); }}); }
sign(158, B, 'Car');

const world = PE.World({solids, pools: [pool], ladders, actions, bounds}), move = PE.Mover(world, {view});

// ----- You, the shopkeeper, the car.
const you = move.start({x: 7, z: 5, look: people.look(Keep.get('look', null) || people.random())}), keeper = {x: 144.3, y: 0, z: 10.5, sx: -1, way: [-1, 0], look: people.look({person: 'woman', hair: 'bun', top: 'polo', bottom: 'pants', colors: {top: '#4a7a5c', bottom: '#3b3f45', hair: '#5c3f30'}}), frame: 'stand:0'};
const saveLook = () => Keep.set('look', you.look);
const car = PE.Car(view, world, {x: 158, z: 6, enter: c => { move.hold(c); }}); solids.push(car.solid); actions.push(car.action);
const wallet = {n: Keep.get('cash', 60), get: () => wallet.n, add(x) { wallet.n = Math.round((wallet.n + x) * 100) / 100; Keep.set('cash', wallet.n); }}, mirror = PE.Mirror({el: $('mirror'), page: '../paperfigure/index.html'});
// The shopkeeper has one of every counter there is.
const COUNTERS = [['Clothes', 'clothes'], ['Hats and boots', 'hats'], ['A haircut', 'salon'], ['Something to eat', 'diner'], ['Something to drink', 'bar'], ['Beer and cigarettes', 'corner'], ['A doctor', 'clinic'], ['The bank', 'bank'], ['Groceries', 'grocery'], ['Something to ride', 'rides']], ask = () => talk.ask(keeper, 'What would you like?', [...COUNTERS.map(([t, id]) => [t, () => { tried.add({clothes: 'Buy clothes', hats: 'Buy clothes', salon: 'Get a haircut', rides: 'Ride something', bar: 'Have a drink', corner: 'Have a drink', clinic: 'See the doctor'}[id] || 'Buy something to eat'); PE.sold(host, {says: 'Hello', wares: ''}, keeper, id); }]), ['Bye']]);
actions.push({x: 144.3, z: 8.4, r: 1.7, at: keeper, label: () => 'Shop', run: ask}, {x: 3.5, z: 10, r: 1.7, label: () => 'Look in the mirror', run: () => mirror.open(you.look, l => { you.look = people.look(l); saveLook(); PE.Wear(host).came(you.look); })});

// ----- The hub: what you spawn stands in the yard too, and is kept. A tap on it changes it.
const host = {view, world, people, move, you, keep: Keep, scene: null, room: null, ownPets: true, purse: wallet, within: c => shopB.has(c), shadow: c => shadow(c)}, placed = host.placed = PE.Placed(host); actions.push({x: 136.3, z: 7.4, r: 1.5, at: {x: 136.1, z: 8.5, high: 3.1}, label: () => 'Work', run: () => PE.Jobs(host).open('cashier')});
// The desk where bills are paid, and the car they can take.
{ const d = PE.Kinds.desk.make(host, {...PE.Kinds.desk.fresh(), x: 163.5, z: 9.8, turn: 0}), [q] = d.actions, look = q.run; sign(163.5, B, 'Desk'); q.run = () => { tried.add('Pay a bill'); look(); }; solids.push(...d.solids); actions.push(q); host.ownDesk = true; host.home = {x: 7, z: 4}; host.folks = [{name: 'Shop', sort: 'diner', x0: 134, x1: 147, front: 5.5, f: 1, beds: 0, job: 'cashier'}, {name: 'The hut', sort: 'games', x0: 167.5, x1: 172.5, front: 8, f: 1, shut: true, beds: 0}, {out: true, name: 'Bench', park: true, x: 9.5, z: 7}, ...houses.slice(0, 4).map(h => ({name: 'House', x0: h.x0, x1: h.x1, front: -5, f: -1, shut: true, beds: 3}))]; host.ownCar = {gone() { car.x = 999; }, back() { car.x = 158; car.z = 6; }}; }
// The systems a game can have, switched on and off in the Systems menu. The map is of the yard, with what you spawned.
host.places = Object.assign(PE.Places(() => ({yard: {name: 'Tests', wide: 236, deep: 13, backdrop: PE.Backdrop.read(), things: placed.data(), names: signs.map(([x, words]) => [words, x, 8, null]), stops: signs.map(([x, words]) => [words, x]), road: {z: -1, c: '#b7b6c2', line: true, x: [0, 236]}, start: you, map: [[0, 'rect', 0, 212, 0, 4.4, '#d8d0bd'], ...solids.filter(s => s.y1 > .3 && s.x1 - s.x0 < 60).map(s => [0, 'rect', s.x0, s.x1, s.z0, s.z1, '#a89f8c']), [0, 'rect', pool.x0, pool.x1, pool.z0, pool.z1, '#7fb8d8'], [0, 'rect', 134, 147, 5.5, 12, '#7fb0a4', 1]]}})), {id: 'yard'}); const systems = PE.Systems(host);
// Two dummies to swing at, one farther into the picture, and a board that turns combat on or off and opens the combat crafter (craftCombat: its rules are kept on the phone for the tests, host.combatRules,
// and taken at once by the fight going on).
// Switches and numbers for trying out here: a list of the yard's own, kept on the phone (host.storyList); the story system, if on, takes it at once.
const storyList = after => PE.StoryEdit({list: host.storyList || PE.Story.example(), done(l) { host.storyList = l; Keep.set('storyList', l); if (host.story) host.story.define(l); if (after) after(l); }});
// Items, the same way (host.itemList, engine/items.js); turning Items on turns the Inventory on, where they show.
const itemList = after => PE.ItemEdit({list: host.itemList || PE.Items.example(), story: () => host.storyList || PE.Story.example(), stats: () => host.statRules || PE.Stats.example(), done(l) { host.itemList = l; Keep.set('itemList', l); if (host.items) host.items.define(l); if (after) after(l); }});
// Conversations, the same way (host.talkList, engine/dialogue.js); the keeper holds the example's first one.
const talkList = after => PE.TalkEdit({list: host.talkList || PE.Dialogue.example(), story: () => host.storyList || PE.Story.example(), items: () => host.itemList || PE.Items.example(), storyEdit: storyList, itemEdit: itemList, done(l) { host.talkList = l; Keep.set('talkList', l); if (host.dialogue) host.dialogue.define(l); if (after) after(l); }});
// Quests, the same way (host.questList, engine/quests.js); the journal is the Quests system's.
const questList = after => PE.QuestEdit({list: host.questList || PE.Quests.example(), story: () => host.storyList || PE.Story.example(), items: () => host.itemList || PE.Items.example(), storyEdit: storyList, itemEdit: itemList, done(l) { host.questList = l; Keep.set('questList', l); if (host.quests) host.quests.define(l); if (after) after(l); }});
// Levels and stats, the same way (host.statRules, engine/stats.js); beating the enemy by the Combat sign gives experience.
const statRules = after => PE.StatsEdit({rules: host.statRules || PE.Stats.example(), done(l) { host.statRules = l; Keep.set('statRules', l); if (host.stats) host.stats.define(l); if (after) after(l); }});
// Turn-based battles, the same way (host.battleRules, engine/battle.js); with them on, the enemy by the Combat sign starts a battle when it notices you.
// The title screen, the same way (host.titleRules, engine/title.js): its settings, a look at it (nothing is kept) and an ending, all from the Systems menu.
// Sound, the same way (host.soundRules, engine/sound.js): every fight, chest, level and quest in the yard makes its sound with Sound on.
const soundRules = () => PE.SoundEdit({rules: host.soundRules || PE.Sound.example(), done(l) { host.soundRules = l; Keep.set('soundRules', l); if (host.sound) host.sound.define(l); }});
const titleRules = (which = 'title') => PE.Title.craft(host, which, host.titleRules || PE.Title.example(), l => { host.titleRules = l; Keep.set('titleRules', l); });
const battleRules = after => PE.BattleEdit({rules: host.battleRules || PE.Battle.example(), done(l) { host.battleRules = l; Keep.set('battleRules', l); if (host.battle) host.battle.define(l); if (after) after(l); }});
const itemsOn = () => { for (const k of ['items', 'bag']) if (!systems.on(k)) systems.set(k, true); keepSystems(); };
const craftCombat = () => mirror.open(host.combatRules || {}, r => { host.combatRules = PE.CombatRead(r); Keep.set('combat', host.combatRules); if (host.combat) host.combat.rules(host.combatRules); }, 'combatcrafter');
// The weapon maker, the same way: the weapons it gives back are kept on the phone (host.weaponsMade, host.weaponHeld) and the one in hand is held at once.
const makeWeapons = () => mirror.open({weapons: host.weaponsMade || [], weapon: host.weaponHeld || '', combat: host.combatRules || null}, r => { host.weaponsMade = Array.isArray(r.weapons) ? r.weapons : []; host.weaponHeld = typeof r.weapon === 'string' ? r.weapon : ''; Keep.set('weapons', host.weaponsMade); Keep.set('weapon', host.weaponHeld); for (const w of host.weaponsMade) PE.WeaponAdd(w.id, w); if (host.combat && PE.Weapons[host.weaponHeld]) host.combat.arm(host.weaponHeld); }, 'weaponmaker');
{ const l = [[201, 5.5], [207, 9.5]].map(([x, z]) => PE.Kinds.dummy.make(host, {...PE.Kinds.dummy.fresh(), x, z, turn: 0})); host.dummies = l; host.targets = l.map(q => q.target); for (const q of l) solids.push(...q.solids); sign(203.5, B, 'Combat');
  const pick = v => { systems.set('combat', v); keepSystems(); }, at = {x: 203.5, y: 0, z: B, high: 3.9}; actions.push({x: 203.5, z: 11.2, r: 2, at, label: () => 'Combat', run: () => talk.ask(at, 'Combat', [['On', () => pick(true)], ['Combat crafter', () => { pick(true); craftCombat(); }], ['Weapon maker', () => { pick(true); makeWeapons(); }], ['Levels and stats', () => { pick(true); systems.set('stats', true); keepSystems(); statRules(); }], ['Turn-based battles', () => { systems.set('battle', !systems.on('battle')); keepSystems(); if (systems.on('battle')) { battleRules(); systems.note('Turn-based battles on: walk up to the enemy'); } else systems.note('Turn-based battles off'); }], ['Off', () => pick(false)]])}); }
// An enemy by the Combat sign (engine/kind-fighter.js, the ready-made one): it walks about until you come within 3.5, fights while combat is on, drops $5 and 10 experience when beaten and is back 20 seconds later.
// Losing to it shows what When you are beaten (engine/sys-defeat.js) does; Start over and Back to where you came in take you to the yard's start.
host.foe = PE.Kinds.fighter.make(host, {...PE.Kinds.fighter.fresh(host), side: 'foe', sees: 3.5, back: 'soon', key: 'yardfoe', x: 211, z: 10, look: people.look({person: 'man', hair: 'short', top: 'tee', bottom: 'pants', colors: {top: '#8a2f2f', bottom: '#2e2a28', hair: '#1e1a18'}})});
host.startAt = {x: 7, z: 5}; host.startOver = () => { Object.assign(you, move.start({look: you.look, ...host.startAt})); };
host.combatRules = Keep.get('combat', null);   // the rules of fighting made in the combat crafter, for the tests
host.weaponsMade = Keep.get('weapons', []); host.weaponHeld = Keep.get('weapon', '');   // and the weapons made in the weapon maker
// ----- Story: the example of switches and numbers played out (PE.Story.example, engine/story.js). The chest turns Found the key on; the keeper counts your talks and remembers meeting you; the gate opens only once the key is found (it moves the yard's east edge). The sign turns
// Story on or off, opens the list, and starts the example over. Talking to the keeper turns on Conversations and Quests, so the journal starts The keeper's gate. The keeper holds the example conversation (PE.Dialogue.example, 'The keeper'). Items join in (PE.Items.example): the chest also gives the Brass key, and an Apple lies on the ground to pick up and eat from the Inventory. The keeper turns Story on when talked to; the chest and the gate are events, which keep the story going themselves. They go by the example's ids (s1, s2, n1), so renaming keeps them working.
const storyAt = 214, gateX = storyAt + 13.5, teller = {x: storyAt + 9, y: 0, z: 9.6, sx: -1, way: [-1, 0], look: people.look({person: 'man', hair: 'short', top: 'tee', bottom: 'pants', colors: {top: '#7a5c9c', bottom: '#3b3f45', hair: '#2e2a28'}}), frame: 'stand:0'};
// The chest and the gate are real events (engine/kind-event.js), as a maker would place them, so trying them is trying events.
const storyEv = (o, key) => { const s = {kind: 'event', turn: 0, when: 'a', long: 4, ...o, ev: PE.Events.read(o.ev), key}, m = PE.Kinds.event.make(host, s); solids.push(...m.solids); extra.push(...m.items()); actions.push(...m.actions); return m; };
host.itemList = Keep.get('itemList', null); host.talkList = Keep.get('talkList', null); host.questList = Keep.get('questList', null); host.statRules = Keep.get('statRules', null); host.titleRules = Keep.get('titleRules', null); host.soundRules = Keep.get('soundRules', null); host.battleRules = Keep.get('battleRules', null);   // before the chest is made, which starts what you carry
{ const X = storyAt, sayAt = (at, name, lines) => talk.say(at, name, lines.join('\n'));
  const story = () => { if (!systems.on('story')) { systems.set('story', true); keepSystems(); } return host.story; }, has = (S, ...ids) => ids.every(id => [...S.list.switches, ...S.list.numbers].some(q => q.id === id));
  const gone = at => sayAt(at, 'Story', ['This part of the example was taken off the list.', 'Bring the example back at the Story sign.']), talkOn = () => { for (const k of ['dialogue', 'quests']) if (!systems.on(k)) systems.set(k, true); keepSystems(); }, questsOn = () => { if (!systems.on('quests')) { systems.set('quests', true); keepSystems(); } };
  sign(X + 2, B, 'Story'); const evs = host.storyThings = [PE.Kinds.event.setup(host),
    storyEv({look: 'chest', label: 'Open the chest', x: X + 5.2, z: 6.05, ev: {if: {is: 'off', key: 's1'}, then: [{do: 'on', key: 's1'}, {do: 'gain', key: 'i1', n: 1}, {do: 'say', text: 'A key!\nThe switch Found the key is now on, so the gate opens.\nThe Brass key is in your Inventory.'}], else: [{do: 'say', text: 'Empty.\nFound the key is already on.'}]}}, 'yardchest'),
    host.storyGate = storyEv({look: 'gate', label: 'Gate', turn: 1, long: 18, x: gateX, z: 3.4, ev: {if: {is: 'on', key: 's1'}, then: [{do: 'say', text: 'The gate stands open.'}], else: [{do: 'say', text: 'Locked. Found the key is off.\nTry the chest.'}]}}, 'yardgate'),
    storyEv({look: 'item', item: 'i2', label: 'Pick up', x: X + 11.5, z: 6.5, ev: {then: [{do: 'gain', key: 'i2', n: 1}, {do: 'say', text: 'You picked up the Apple.\nUse it from the Inventory to eat it.'}], once: true}}, 'yardapple')];
    // The cutscene example (roadmap step 11, engine/events.js): a sign that plays one, a real event as a maker would place it. The keeper walks over and back, by name (host.cast names him).
    host.cast = {Keeper: teller}; storyEv({look: 'sign', label: 'Watch a cutscene', x: X + 8.3, z: 6.2, ev: {then: [{do: 'fade'}, {do: 'say', text: 'Meanwhile, at the gate...'}, {do: 'walk', who: 'Keeper', way: 'west', n: 3}, {do: 'look', who: 'Keeper', n: 2}, {do: 'say', text: 'Cutscenes are steps too: fade, wait, walk someone, look at someone.'}, {do: 'walk', who: 'Keeper', way: 'east', n: 3}, {do: 'look', who: '', n: 1}]}}, 'ycut');
  for (const a of actions.slice(-3)) { const run = a.run; a.run = (...v) => { itemsOn(); return run(...v); }; }   // the chest, gate and apple turn Items on, so the Inventory shows what they give
  host.storyTick = () => { for (const q of evs) q.tick(); };
  // Past the gate, a board that says you made it.
  extra.push({x0: X + 18.7, x1: X + 19.3, z0: B, z1: B + .1, y0: 0, y1: 3.9, draw: () => { view.board(X + 19, B, .08, 0, 2.8, '#8a6a48'); view.board(X + 19, B, 3, 2.7, 3.9, PAPER); view.text('Through the gate', X + 19, 3.3, B, .62); }});
  const pick = v => { systems.set('story', v); keepSystems(); }, at = {x: X + 2, y: 0, z: B, high: 3.9};
  actions.push({x: X + 2, z: 11.2, r: 2, at, label: () => 'Story', run: () => talk.ask(at, 'Story', [['On', () => pick(true)], ['Switches and numbers', () => { pick(true); storyList(); }], ['Items', () => { itemsOn(); itemList(); }], ['Conversations', () => { talkOn(); talkList(); }], ['Quests', () => { questsOn(); questList(); }], ['Start the example over', () => { host.storyList = PE.Story.example(); host.itemList = PE.Items.example(); host.talkList = PE.Dialogue.example(); host.questList = PE.Quests.example(); Keep.set('questList', host.questList); if (host.quests) { host.quests.define(host.questList); host.quests.reset(); } Keep.set('storyList', host.storyList); Keep.set('itemList', host.itemList); Keep.set('talkList', host.talkList); PE.Dialogue(host).define(host.talkList); Keep.set('events', null); story().define(host.storyList); host.story.reset(); PE.Items(host).define(host.itemList); host.items.reset(); systems.note('The example starts over'); }], ['Off', () => pick(false)]])},
    {x: teller.x - 1.2, z: 9.2, r: 1.7, at: teller, label: () => 'Talk to the keeper', run() { const S = story(); talkOn(); if (!has(S, 's2', 'n1') || !PE.Dialogue(host).run('c1', teller, 'Keeper')) gone(teller); }}); }
// ----- Gear: a chest by the Combat sign that gives one of each ready-made gear (PE.Items.GEAR, engine/items.js), putting them on the yard's item list if they aren't there, and turns Items, the
// Inventory and Levels and stats on, so they can be worn there at once and tried on the enemy.
{ sign(197.5, B, 'Gear'); const g = storyEv({look: 'chest', label: 'Take the gear', x: 197.5, z: 6.5, ev: {then: [...PE.Items.GEAR.map(q => ({do: 'gain', key: q.id, n: 1})), {do: 'say', text: 'Iron sword, Leather armour, Helmet and Lucky charm are in your Inventory.\nWear them there to add to your stats.'}]}}, 'yardgear');
  host.storyThings.push(g); const a = actions[actions.length - 1], run = a.run;
  a.run = (...v) => { const l = host.itemList || PE.Items.example(), add = PE.Items.GEAR.filter(q => !l.some(i => i.id === q.id)); if (add.length) { host.itemList = PE.Items.read([...l, ...add]); Keep.set('itemList', host.itemList); PE.Items(host).define(host.itemList); }
    for (const k of ['items', 'bag', 'stats']) if (!systems.on(k)) systems.set(k, true); keepSystems(); return run(...v); }; }
// ----- Modules (engine/modules.js, docs/MODULES.md): a sign that places each module's ready-made things (its try in module.json) and opens the Library, where every module shows what it adds, its
// example and an On and Off for its systems, and any that wasn't loaded says why. Its systems are in the Systems menu too, like any other.
{ const X = 194, at = {x: X, y: 0, z: B, high: 3.9}; sign(X, B, 'Modules');
  actions.push({x: X, z: 11.2, r: 2, at, label: () => 'Modules', run() { const M = PE.Modules, l = M ? M.list : [], ready = l.flatMap(m => (Array.isArray(m.try) ? m.try : m.try ? [m.try] : []).filter(t => Object.hasOwn(PE.Kinds, t.kind)).map(t => [`Place: ${PE.Kinds[t.kind].name}`, () => placing.fresh(t.kind, t)]));
    if (!l.length) return talk.say(at, 'Modules', M && M.refused.length ? `No module is loaded.\n${M.refused[0].name || M.refused[0].id}: ${M.refused[0].why}.` : 'No modules here yet.\nA module is a folder in modules/.');
    talk.ask(at, 'Modules', [...ready, ['Open the Library', () => placing.library()]]); }}); }
const keepSystems = () => Keep.set('systems', Object.fromEntries(Object.keys(PE.SYS).filter(systems.on).map(k => [k, systems.is(k)])));
// Travelling by car (engine/drive.js): from sign to sign, along the front of the yard.
Object.assign(host, {making: false, storyList: Keep.get('storyList', null), time: 0, clock: () => { const m = Math.floor(360 + host.time) % 1440, h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; }, ground: () => { ground(); placed.ground(); surface(); }, stands: () => standing(), stir(dt) { T += dt; pets.tick(dt, {x: -99, z: -99}); placed.tick(dt); }, face: () => aim(0)});
{ const D = host.drive = PE.Drive(host), get = car.action.run, t = {at: () => car, set: {kind: 'car', colour: '#c0453d', x: car.x, z: car.z}}; car.action.run = c => D.offer(t, true, () => get(c)); }
const placing = PE.Placing({host, keep: Keep, mirror, send: {words: 'Copy to world', go: s => sides.go(s)}, systems: {list: () => Object.entries(PE.SYS).map(([k, s]) => [k, s.name, s.says, !!systems.on(k), s.styles, systems.is(k), s.craft, s.section, s.example]), set(k, on) { systems.set(k, on); keepSystems(); },
  craft(k, which) { if (k === 'combat') (which === 'weapons' ? makeWeapons : craftCombat)(); if (k === 'story') storyList(); if (k === 'items') itemList(); if (k === 'dialogue') talkList(); if (k === 'quests') questList(); if (k === 'stats') statRules(); if (k === 'battle') battleRules(); if (k === 'title') titleRules(which); if (k === 'sound') soundRules(); }}, can: () => !blocked(), changed() { sides.keepTests(level, placed.data()); undoB(); you.placed = true; if (systems.on('map')) systems.on('map').forget(); }}), undoB = () => { $('undoB').hidden = !placing.undos(); };
$('spawnB').onclick = placing.menu; $('sysB').onclick = () => placing.sysMenu(); $('libB').onclick = () => placing.library(); $('undoB').onclick = placing.undo;
// The tests belong to the world that is open in the World editor: another world, other things standing here. World goes over to it.
let level = null, asleep = false; const sides = Sides({me: 'test', other: 'level', keep: Keep, sleep: on => { asleep = on; pad.clear(); }, shown});
let eyes = null; const frontsB = () => { if (!eyes) return; $('eyes').textContent = `Camera: ${eyes.says.toLowerCase()}`; $('eyes').setAttribute('aria-pressed', eyes.on); $('cam').setAttribute('aria-pressed', eyes.on); $('cam').setAttribute('aria-label', 'Camera: ' + eyes.says); $('fronts').textContent = `Front views: ${view.fronts ? 'on' : 'off'}`; $('fronts').setAttribute('aria-pressed', view.fronts); };
$('fronts').onclick = () => { view.fronts = !view.fronts; sides.setFlag(level, 'fronts', view.fronts); frontsB(); };
$('eyes').onclick = () => { eyes.next(); if (sides.flag(level, 'eyes') !== 'pick') sides.setFlag(level, 'eyes', eyes.mode === 'first' || eyes.mode); frontsB(); };
function shown() { const id = Keep.get('world', null), l = Worlds(Keep).worlds[id]; $('where').textContent = l ? `${l.name}: tests` : 'Tests'; if (id !== level || !shown.once) { shown.once = true; level = id; placing.stop(); placing.forget(); placed.load(sides.tests(level)); undoB(); } view.fronts = sides.flag(level, 'fronts'); if (eyes) eyes.set(sides.flag(level, 'eyes')); frontsB(); const s = sides.brought(); if (s) placing.fresh(s.kind, s); }
$('levelB').onclick = () => sides.go(); setTimeout(shown, 90); systems.load(Keep.get('systems', {})); const shop = PE.Shop(host); PE.Ride(host);

// The dogs: a list of settings, one to a dog. Two keep near the start, the others have the far end to themselves.
const pets = host.pets = PE.Pets({view, world}), DOGS = [{breed: 'lab', look: 0, x: 13, z: 3, box: [4, 30, 1.4, 4.6]}, {breed: 'corgi', look: 0, x: 176, z: 6, box: [172, 192, 1.5, 11]}, {breed: 'beagle', look: 0, x: 184, z: 4, box: [172, 192, 1.5, 11]}, {breed: 'border', look: 0, x: 188, z: 8, box: [172, 192, 1.5, 11]}];
// They are made a moment after the yard shows, since setting up their drawing takes the longest.
setTimeout(() => DOGS.forEach(d => pets.add(d)), 60);
const petting = PE.Petting({view, people, scene: close, good: dt => host.life && host.life.soothe('pet', dt / 60), keep: {get: () => Keep.get('trust', {}), set: t => Keep.set('trust', t)}});
function pet(a) { document.body.classList.add('petting'); a.held = true; a.move = 'stand'; you.face = Math.sign(a.x - you.x) || 1; pad.clear(); snap = null; petting.open(a, you.look, view.across(a.x, a.z) <= view.across(you.x, you.z) ? 1 : -1, huffy => { document.body.classList.remove('petting'); a.held = false; a.calm = huffy ? 12 : 5; pets.rest(a, huffy ? 'stand' : 'sit', huffy ? 0 : 4); you.doing = 'Pet a dog'; hud(); }); }
// close(a, v): the yard behind while you pet: painted once through a longer lens, without the two of you, and washed pale.
let snap = null;
function close(a, v) {
  if (!snap || snap.W !== view.W || snap.H !== view.H) { const was = {x: view.fx, y: view.y, z: view.fz, d: view.d, pitch: view.pitch, rise: view.rise}; view.aim(a.x, .9, a.z, 0, {d: 11, pitch: 8}); world_(a, {who: true, ...view.flat(a.x, a.z, .3), y0: 0, y1: 2, draw() {}}); g.globalAlpha = .35; g.fillStyle = PAPER; g.fillRect(0, 0, view.W, view.H); g.globalAlpha = 1; const c = document.createElement('canvas'); c.width = view.canvas.width; c.height = view.canvas.height; c.getContext('2d').drawImage(view.canvas, 0, 0); snap = {c, W: view.W, H: view.H, y: view.P(a.x, 0, a.z)[1]}; view.aim(was.x, was.y, was.z, 0, {d: was.d, pitch: was.pitch * 180 / Math.PI, rise: was.rise ?? .2}); }
  g.fillStyle = '#f7f1e0'; g.fillRect(0, 0, view.W, view.H); g.drawImage(snap.c, 0, v.y - snap.y, view.W, view.H);
}

// ----- Buttons, menus.
const blocked = () => !!host.scene || placing.busy() || shop.on || ['menu', 'mirror', 'petting'].some(k => !$(k).hidden);
// use(): A does what the bubble says, if there is one; otherwise it is the jump.
function use() { if (you.car) { const [x, z] = you.car.leave(you); move.free(you, x, z); return true; } const a = near(); if (!a) return false; a.run(you); return true; }
const top = () => you.state === 'ground' && move.headOf(you);
const near = () => { const a = nearest(); return a && !a.quiet && !host.room && eyes.now && !eyes.sees(a.at || a) ? null : a; }, nearest = () => talk.on ? null : host.room ? host.room.near() : !you.car && placing.carry() || (host.combat && host.combat.out || you.state !== 'ground' || you.stance !== 'stand' ? null : petAt() || world.action(you) || (top() && {x: you.x, y: you.y, z: you.z, label: () => 'Climb down', run: () => move.down(you, top())}));
const petAt = () => { const a = pets.near(you); return a && {x: a.x, y: 0, high: 2, z: a.z, label: () => 'Pet', run: () => pet(a)}; };
const pad = host.pad = PE.Controls({canvas: $('view'), A: $('bA'), B: $('bB'), C: $('bC'), stick: $('stick'), onA: use, blocked, talk: () => talk}), talk = host.talk = PE.Talk({view, stick: $('stick'), rest: () => pad.rest()});
const turn = PE.Turn({view, button: $('turn'), compass: $('comp'), can: () => !talk.on && !host.room && !placing.shut() && !shop.on && !['menu', 'mirror', 'petting'].some(k => !$(k).hidden)});
eyes = host.eyes = PE.Eyes({view, you, turn, able: () => !you.car && !host.room && !placing.focus() && !shopB.has(you) && placed.still(you) == null && !world.pool(you.x, you.z)}); eyes.set(sides.flag(level, 'eyes')); frontsB();
$('cam').hidden = false; $('cam').onclick = () => { if (!talk.on && !host.scene && !host.room) { eyes.next(); frontsB(); } };
const TRY = ['Walk', 'Run', 'Jump', 'Sneak', 'Crawl', 'Flat crawl', 'Stairs', 'Slope', 'Climb up', 'Climb down', 'Pull up', 'Fall', 'Hard landing', 'Wade', 'Swim', 'Underwater', 'Sit', 'Drive', 'Travel by car', 'Pet a dog', 'Turn round', 'Forward facing', 'First person', 'Over the shoulder', 'Place something', 'Go inside', 'A room apart', 'Work a shift', 'Buy clothes', 'Get a haircut', 'Buy something to eat', 'Have a drink', 'See the doctor', 'Sleep in a bed', 'Pay a bill', 'Talk to somebody who lives here', 'Look at your phone', 'See the night', 'Ride something', 'Swing a sword', 'Hit a dummy', 'Beat a sparring fighter', 'Switch on a system'], tried = new Set(Keep.get('tried', []));
function menu() { $('sysTests').replaceChildren(...systems.tests().map(([t, f]) => { const b = document.createElement('button'); b.className = 'pb'; b.textContent = t; b.onclick = f; return b; })); $('tried').textContent = `${tried.size} of ${TRY.length}`; $('moves').textContent = ''; for (const t of TRY) { const s = document.createElement('span'); s.textContent = (tried.has(t) ? '✓ ' : '') + t; if (tried.has(t)) s.className = 'ok'; $('moves').append(s); } $('menu').hidden = false; pad.clear(); }
const jumpTo = x => { if (you.car) you.car.leave(you); move.free(you, x, 3.2); view.aim(x, 0, 3.2, 0, lens()); $('menu').hidden = true; };
for (const [x, words] of signs.slice().sort((a, b) => a[0] - b[0]).concat([[140, 'Shop']]).sort((a, b) => a[0] - b[0])) { const b = document.createElement('button'); b.className = 'pb'; b.textContent = words; b.onclick = () => jumpTo(words === 'Car' ? 155 : x - 2 > 0 ? x - 2 : x); $('goes').append(b); }
$('home').onclick = e => { if (PE.inside('test')) { e.preventDefault(); parent.postMessage({paper: 'home'}, '*'); } }; $('menuB').onclick = menu; document.querySelectorAll('[data-shut]').forEach(b => { b.onclick = () => { b.closest('.panel').hidden = true; }; });
addEventListener('keydown', e => { if (e.key === 'Escape') { petting.end(); shop.shut(); $('menu').hidden = true; } });
// Reset the Test environment: everything here starts over: money, the clock,
// which systems are on, the story and its examples, events, items, conversations, jobs, bills, friends, what you own, the moves tried, and the things placed in the tests. What was made elsewhere stays:
// your look, worlds, presets, the combat crafter's rules and the weapon maker's weapons, the Library, and every saved game. Asks once more first. It starts over at once (fresh), then clears what is kept and
// loads the page again; where a frame won't load again, what was made at once still holds.
const RESET = ['cash', 'clock', 'systems', 'story', 'storyList', 'items', 'itemList', 'talkList', 'questList', 'quests', 'statRules', 'stats', 'battleRules', 'titleRules', 'soundRules', 'events', 'tried', 'trust', 'ties', 'jobs', 'bills', 'car-taken', 'own', 'things', 'mini', 'foes', 'tests', 'hub', 'bring'];
// Reset also clears what each module keeps (its adds.keys in module.json).
$('resetT').onclick = () => { const b = $('resetT'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Sure? Everything here starts over'; return; } fresh(); for (const k of [...RESET, ...(PE.Modules ? PE.Modules.list.flatMap(m => m.adds.keys || []) : [])]) localStorage.removeItem('paperengine-' + k); location.reload(); };
// fresh(): the same start made at once, here, so the Test environment is new even where the page can't be loaded again (inside a frame): nothing placed, every system off, the examples back, the story,
// events, items, conversations and quests from the start, $60, and you back where you first stand.
function fresh() {
  placing.stop(); placing.forget(); placed.load([]); sides.keepTests(level, []); undoB(); systems.load({}); keepSystems(); Keep.set('events', null);
  host.storyList = PE.Story.example(); host.itemList = PE.Items.example(); host.talkList = PE.Dialogue.example(); host.questList = PE.Quests.example(); host.statRules = PE.Stats.example(); PE.Stats(host).define(host.statRules); host.stats.reset(); host.battleRules = PE.Battle.example(); if (host.battle) host.battle.define(host.battleRules); host.titleRules = PE.Title.example(); host.soundRules = PE.Sound.example(); if (host.sound) host.sound.define(host.soundRules);
  if (host.story) { host.story.define(host.storyList); host.story.reset(); } PE.Items(host).define(host.itemList); host.items.reset(); PE.Dialogue(host).define(host.talkList); PE.Quests(host).define(host.questList); host.quests.reset();
  wallet.n = 60; tried.clear(); Object.assign(you, move.start({look: you.look, x: 7, z: 5})); $('menu').hidden = true; systems.note('The Test environment starts over');
}
$('cash20').onclick = () => { wallet.add(20); $('cash20').textContent = `Added. You have $${wallet.get().toFixed(0)}`; };
let shapes = false; $('solid').onclick = () => { shapes = !shapes; $('solid').classList.toggle('on', shapes); };
$('full').onclick = () => { const d = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen ? d.requestFullscreen() : Promise.reject()).catch(() => {}); };

// ----- The picture. The yard lies on graph paper: a line every two units, four feet.
// With combat on, outside, you stand in the middle of the screen: the lens aims at your middle (MID up
// from your feet) with nothing below it (rise 0), so the buttons cover less of the fight. As engine/game.js does.
const MID = 1.45, fight = () => !!host.combat && !you.car && !placed.inside(you) && !shopB.has(you);
const lens = host.lens = () => { const wide = view.W > view.H; if (you.car) return wide ? {d: 34, pitch: 12} : {d: 42, pitch: 18}; return placed.inside(you) ? {d: 15.6, pitch: 40} : shopB.has(you) ? {d: 21, pitch: 17} : {...(wide ? {d: 25, pitch: 13} : {d: 27, pitch: 19}), rise: fight() ? 0 : .2}; };
const TREES = []; { const tree = (x, z, n, row, q) => TREES.push({x, z, q, h: 4 + q * 3, r: 1.3 + q * .7, c: ['#a9c99b', '#b7d3a4', '#9dc09a'][n * 7 + row & 1 ? 1 : row % 3]}), odd = (n, row) => Math.abs(Math.sin(n * 127.1 + row * 311.7) * 43758.5) % 1;
  for (let row = 0; row < 6; row++) { const z = 17 + row * row * 2.2 + row * 3, step = 9 + row * 3; for (let n = Math.floor(-90 / step); n <= 290 / step; n++) { const q = odd(n, row), k = odd(n, row + 9); tree((n + q * .8) * step, z, n, row, q); tree((n + k * .8) * step, -z - 12, n, row, k); }
    for (const [x, way] of [[-3, -1], [215, 1]]) for (let n = 0; n < 3; n++) { const q = odd(n, row + 20 + way), at = n * 11 - 12 + q * 9; tree(x + way * (6 + row * 9 + q * 5), at, n, row, q); } } }
function ground() {
  const {W, H} = view, hz = view.horizon(), sky = g.createLinearGradient(0, 0, 0, Math.max(1, hz)); sky.addColorStop(0, '#b8d8ea'); sky.addColorStop(1, '#eef4ee'); g.fillStyle = sky; g.fillRect(0, 0, W, H); if (view.sky) view.sky(hz, view.fx - 97); 
  // Two rows of paper hills, the far one slower as you walk.
  for (const [k, up, c] of [[.9, 58, '#c3d8c6'], [1.8, 30, '#b3cfb0']]) { g.fillStyle = view.dark(c); g.beginPath(); g.moveTo(0, hz + 2); for (let x = 0; x <= W + 12; x += 12) { const u = (x + (view.fx * view.c - view.fz * view.s) * k * 6 + view.turn * 600) / 150; g.lineTo(x, hz - up * (.55 + .28 * Math.sin(u) + .17 * Math.sin(u * 2.3 + k))); } g.lineTo(W + 12, hz + 2); g.fill(); }
  g.fillStyle = view.dark('#d6e3cb'); g.fillRect(0, hz, W, H);
  // Trees in the field behind the fence, each always the same, the far ones first.
  for (const {x, z, h, r, q, c} of TREES.map(t => ({t, a: view.ahead(t.x, t.z)})).filter(({t, a}) => a > 2 && a < 95 && Math.abs(view.across(t.x, t.z)) < (a + view.d) * W / view.F * .5 + 6).sort((a, b) => b.a - a.a).map(o => o.t)) { const at = (e, y) => [x + e * view.c, y, z - e * view.s]; g.globalAlpha = clamp((view.ahead(x, z) - 2) / 2, 0, 1);
    view.poly([at(-.18, 0), at(.18, 0), at(.14, h * .5), at(-.14, h * .5)], '#a58a68', '#6f7f6a', 1); view.poly(Array.from({length: 9}, (_, i) => { const a = i * Math.PI * 2 / 9 + q; return at(Math.cos(a) * r, h * .7 + Math.sin(a) * h * .32); }), c, '#6f7f6a', 1); } g.globalAlpha = 1;
  const far = 70 + 60 * Math.abs(view.s), x0 = Math.floor((view.fx - far) / 2) * 2, x1 = view.fx + far, n0 = -8; view.poly([[x0, 0, n0], [x1, 0, n0], [x1, 0, 13], [x0, 0, 13]], '#f7f1e0', null);
  view.poly([[x0, 0, -.2], [x1, 0, -.2], [x1, 0, 4.4], [x0, 0, 4.4]], '#e4e0ea', null);
  for (let x = x0; x < x1; x += 2) view.poly([[x, 0, n0], [x, 0, 13]], null, '#c9d6e6', 1, true); for (let z = n0; z <= 13; z += 2) view.poly([[x0, 0, z], [x1, 0, z]], null, '#c9d6e6', 1, true);
  for (let x = Math.floor(x0 / 6) * 6; x < x1; x += 6) view.poly([[x, 0, 2], [x + 3, 0, 2], [x + 3, 0, 2.25], [x, 0, 2.25]], '#fffdf6', null);
  shopB.ground();
  // The pool is a hole: its far side, ends and floor, then the water over them.
  const p = pool, bot = p.floor, w = (pts, c) => view.poly(pts, c, '#4d86a8', 1), mid = 118;
  if (Math.abs(clamp(view.fx, p.x0, p.x1) - view.fx) < 45 + 50 * Math.abs(view.s)) {
    // Seen from above, its near edge hides the deep end; while you are under the water the ground in front of it opens like a cut through it (cut: 0 to 1).
    const inside = () => { w([[p.x0, 0, p.z0], [mid, bot(mid), p.z0], [mid, bot(mid), p.z1], [p.x0, 0, p.z1]], '#a9d3e2'); w([[mid, bot(mid), p.z0], [p.x1, bot(p.x1), p.z0], [p.x1, bot(p.x1), p.z1], [mid, bot(mid), p.z1]], '#8fc3d8'); const side = z => w([[p.x0, 0, z], [mid, bot(mid), z], [p.x1, bot(p.x1), z], [p.x1, 0, z]], '#bfe0ea'); if (view.z < p.z1) side(p.z1); if (view.z > p.z0) side(p.z0); if (view.x < p.x1) w([[p.x1, 0, p.z0], [p.x1, bot(p.x1), p.z0], [p.x1, bot(p.x1), p.z1], [p.x1, 0, p.z1]], '#b2d8e5'); };
    g.save(); g.beginPath(); for (const q of [[p.x0, 0, p.z0], [p.x1, 0, p.z0], [p.x1, 0, p.z1], [p.x0, 0, p.z1]]) { const s = view.P(...q); if (s) g.lineTo(s[0], s[1]); } g.closePath(); g.clip(); inside(); g.restore();
    if (cut > 0) { g.save(); g.globalAlpha *= cut; inside(); const z = view.z < p.z0 ? p.z0 : view.z > p.z1 ? p.z1 : null; if (z != null) view.poly([[p.x0, 0, z], [mid, bot(mid), z], [p.x1, bot(p.x1), z], [p.x1, 0, z]], '#5aa9cf44', INK, 3); g.restore(); }
    view.poly([[p.x0, 0, p.z0], [p.x1, 0, p.z0], [p.x1, 0, p.z1], [p.x0, 0, p.z1]], null, INK, 3); }
}
// surface(): the top of the water, see-through, with slow lines on it.
function surface() { const p = pool, y = p.level, a = p.x0 + .45; view.poly([[a, y, p.z0], [p.x1, y, p.z0], [p.x1, y, p.z1], [a, y, p.z1]], '#5aa9cf66', null); for (let i = 0; i < 9; i++) { const x = p.x0 + 2 + (i * 7.3 + T * .25) % 17, z = p.z0 + .5 + i * 1.9 % 5; view.poly([[x, y, z], [x + .6, y, z + .08], [x + 1.2, y, z]], null, '#ffffffaa', 2, true); } }
let T = 0, splash = 0, at = 0, cut = 0;
function shadow(c) { const f = (host.room && host.room.world || world).floor(c.x, c.z, c.y), p = view.P(c.x, f.h, c.z); if (!p || world.pool(c.x, c.z)) return; const k = clamp(1 - (c.y - f.h) * .1, .4, 1); g.fillStyle = '#23203433'; g.beginPath(); g.ellipse(p[0], p[1], p[2] * .55 * k, p[2] * .16 * k, 0, 0, 7); g.fill(); }
const who = c => { const wet = world.pool(c.x, c.z), s = move.spot(c), low = /crawl|prone|swim|dive/.test(c.frame); return {who: true, ...view.flat(c.x, c.z, .3), y0: c.y, y1: c.y + (low ? 1 : 2.9), draw() { shadow(c); people.draw({...c, ...s}, wet && c.y < wet.level ? wet.level : null); }}; };
const standing = (c = Object.assign(car.item(people), {car}), skip) => [...solids.filter(s => s.draw), ...extra, ...(view.c < .99 ? houses : []), {...who(keeper), of: shopB}, who(teller), c, ...pets.items(skip), ...placed.items(skip), ...host.foe.items(), ...systems.items()];
// world_(skip): everything there is, but not that animal and not you.
const world_ = (skip, me) => { ground(); placed.ground(); surface(); const c = Object.assign(car.item(people), {car}); view.paint([...standing(c, skip), ...placing.items(), ...(me ? [me] : [])], me || (you.car ? you.car === car ? c : placed.items().find(i => i.car === you.car) : null)); };
let stood = 0; const aim = dt => { stood = you.state === 'air' ? Math.min(stood, you.y) : you.y; const f = placing.focus(); if (f) view.aim(f.x, f.y, f.z, dt, f); else if (host.lookAt) view.aim(host.lookAt.x, 0, host.lookAt.z, dt, lens()); else view.aim(you.x, Math.max(stood, -1.5) * .85 + (fight() ? MID : 0), you.z, dt, lens()); };
const dark = () => { if (host.fade > 0) { g.globalAlpha = Math.min(1, host.fade); g.fillStyle = INK; g.fillRect(0, 0, view.W, view.H); g.globalAlpha = 1; } };
function render() {
  if (petting.now || host.scene) eyes.drop(); if (petting.now) return petting.draw(); if (host.drive.on || host.life && host.life.hospital) return host.scene.draw(); if (host.room) { host.room.draw(); mark(); return dark(); }
  const first = eyes.active(); if (first) { eyes.drop(); aim(0); eyes.see(); } else aim(view.dt); world_(null, you.car || first && eyes.first ? null : who(you));
  if (host.combat) host.combat.over();
  if (splash > 0) { const p = view.P(...at, pool.level, you.z); g.strokeStyle = `rgba(255,255,255,${splash})`; g.lineWidth = 3; for (const k of [1, 1.7]) { g.beginPath(); g.ellipse(p[0], p[1], p[2] * k * (1.6 - splash), p[2] * k * .35 * (1.6 - splash), 0, 0, 7); g.stroke(); } }
  mark(); dark();
  if (shapes) for (const s of solids) if (Math.abs(s.x0 - view.fx) < 40) { const {x0, x1, z0, z1, y0 = 0} = s, [a, b] = s.ramp || [s.y1, s.y1]; for (const q of [[[x0, y0, z0], [x1, y0, z0], [x1, b, z0], [x0, a, z0]], [[x0, a, z0], [x1, b, z0], [x1, b, z1], [x0, a, z1]]]) view.poly(q, '#d8424a22', '#d8424a', 1); }
}
let said = '', saidA = '';
const mark = () => { if (blocked() || talk.on) return; if (you.car) { if (Math.abs(you.car.v) < .5) talk.mark({x: you.car.x, y: 0, z: you.car.z, high: 3.2}); return; } const a = near(); if (a && !a.quiet) talk.mark(a.at || a); };
function hud() {
  if (you.turned) { you.turned = false; if (!tried.has('Turn round')) { tried.add('Turn round'); Keep.set('tried', [...tried]); } }
  for (const [t, is] of [['Talk to somebody who lives here', !!host.ties && talk.on && !!talk.now && !!talk.now.r], ['Look at your phone', !!host.ties && !$('phoneP').hidden], ['See the night', view.night > .9], ['Go inside', shopB.has(you) || placed.inside(you)], ['A room apart', !!host.room], ['Travel by car', host.drive.on], ['Forward facing', eyes.mode === 'ahead' && !!you.end], ['First person', eyes.first], ['Over the shoulder', eyes.now && eyes.mode === 'shoulder'], ['Work a shift', host.jobs && host.jobs.J.ended], ['Hit a dummy', host.targets.some(q => q.hits)], ['Beat a sparring fighter', [...(host.fighters || [])].some(f => f.target.down)], ['Switch on a system', Object.keys(PE.SYS).some(systems.on)]]) if (is && !tried.has(t)) { tried.add(t); Keep.set('tried', [...tried]); }
  if (you.placed) { you.placed = false; if (!tried.has('Place something')) { tried.add('Place something'); Keep.set('tried', [...tried]); } }
  if (you.doing !== said) { said = you.doing; $('doing').textContent = said; const t = said === 'Climb down' || TRY.includes(said) ? said : null; if (t && !tried.has(t)) { tried.add(t); Keep.set('tried', [...tried]); } }
  talk.hud(); systems.hud(view.dt || 0); const a = blocked() || talk.on ? null : you.car ? {label: () => 'Get out'} : near(), s = a ? a.label() : /swim|dive/.test(you.state) ? 'Up, out' : host.combat && host.combat.says() || 'Jump'; if (s !== saidA) { saidA = s; $('bA').setAttribute('aria-label', 'A: ' + s); }
}
// update(dt): one step of the yard.
function update(dt, input) {
  T += dt; host.time += dt; talk.tick(dt); const raw = talk.on ? {x: 0, y: 0, run: false, jump: false, down: false, flat: false, hold: false} : input || pad.read(dt); if (host.room) { host.fade = Math.max(0, (host.fade || 0) - dt * 2.5); return host.room.tick(dt, raw); } turn.tick(dt, !raw.x && !raw.y); const i = eyes.active() ? eyes.steer(raw, dt) : turn.steer(raw); if (turn.busy) you.turned = true; if (you.car) you.car.drive(you, i, dt); else move.step(you, host.combat ? host.combat.input(i, dt) : i, dt); if (you.splash) { you.splash = 0; splash = 1; at = [you.x]; } splash = Math.max(0, splash - dt * 1.4);
  pets.tick(dt, you); placed.tick(dt); for (const q of host.dummies) q.tick(dt); host.foe.tick(dt); host.storyTick(); host.fade = Math.max(0, (host.fade || 0) - dt * 2.5); turn.hold(placed.still(you)); placing.tick(dt); car.tick(dt); shopB.tick(you, dt); seeIn = clamp(seeIn + (inTube() ? 4 : -4) * dt, 0, 1); cut = clamp(cut + (you.state === 'dive' ? 3 : -3) * dt, 0, 1); keeper.way = [you.x > keeper.x ? 1 : -1, 0]; view.face(keeper, dt);
}
let last = 0, frozen = false;
function frame(t) { requestAnimationFrame(frame); if (frozen || asleep) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; view.dt = dt; if (!blocked() || host.jobs && host.jobs.J.on) systems.tick(dt); if (petting.now) petting.tick(dt); else if (host.scene) { host.fade = Math.max(0, (host.fade || 0) - dt * 2.5); host.scene.tick(dt); } else if (!blocked()) update(dt); else if (placing.busy()) turn.tick(dt, true); if ($('mirror').hidden) render(); hud(); }
view.size(); addEventListener('resize', view.size); render(); requestAnimationFrame(frame);
// For the tests: freeze the loop and play by hand.
window.Yard = {near, get asleep() { return asleep; }, placed, placing, host, turn, pets, petting, pet, you, car, world, move, view, people, wallet, tried, shopB, freeze: on => { frozen = on; }, put: (x, z, y = 0) => { Object.assign(you, move.start({look: you.look, x, z, y})); }, sim(secs, i = {}) { const one = {x: 0, y: 0, run: false, jump: false, down: false, flat: false, hold: false, ...i}; const n = Math.round(secs * 60), seen = new Set(); view.dt = 1 / 60; for (let k = 0; k < n; k++) { update(1 / 60, one); one.jump = one.down = one.tap = one.flat = false; seen.add(you.doing); if (host.room) { if (host.room.aim) host.room.aim(1 / 60); continue; } if (eyes.active()) eyes.drop(); aim(1 / 60); } render(); hud(); return [...seen]; }};
})();
