// engine_combat_check.js: the combat lab's way of fighting (PE.Styles.mix), with a stand-in for the mover, in Node (no browser). Run from the repo root: node tools/engine_combat_check.js
const fs = require('fs'), vm = require('vm'), path = require('path'), dir = path.join(process.argv[2] || '.', 'engine');
global.window = global; global.document = {createElement: () => ({getContext: () => new Proxy({}, {get: () => () => {}}), width: 0, height: 0})}; global.parent = global; global.matchMedia = () => ({matches: false});
for (const n of ['base', 'figure', 'poses', 'people', 'poses-sword', 'poses-weapons', 'hitshape', 'weapon', 'pose-rig', 'anims', 'fighter', 'combat']) vm.runInThisContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), {filename: n});
// The fighters' feints and pauses are drawn at random; a fixed sequence makes every run the same, so a check can't pass on one run and fail on the next.
let seed = 7; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
function rig(level) {
  const you = {x: 0, y: 0, z: 0, state: 'ground', face: 1, way: [1, 0], want: 'stand', stance: 'stand', look: {}};
  const move = {TALL: {stand: 2.95}, start: o => ({y: 0, state: 'ground', face: 1, way: [1, 0], ...o}), spot: c => ({}), free(c) { c.state = 'ground'; c.act = null; },
    act(c, fn) { c.state = 'act'; c.act = fn; },
    step(c, i, dt) { if (c.aim) { const a = c.aim(); if (a) c.way = a; } if (c.state === 'act') { const v = c.act(c, dt); if (!v) { c.act = null; c.state = 'ground'; return; } c.x += v[0] * dt; c.z += v[1] * dt; return; }
      const m = Math.hypot(i.x, i.y); if (m > .12) { c.way = [i.x / m, i.y / m]; c.x += i.x * 4.2 * dt; c.z += i.y * 4.2 * dt; if (Math.abs(i.x) > .12) c.face = Math.sign(i.x); } }};
  const notes = []; const host = {view: {g: new Proxy({}, {get: () => () => {}}), c: 1, s: 0, W: 400, H: 800, across: x => x, P: () => null, flat: () => ({})}, world: {roof: () => 99}, you, move, people: {picture: () => ({}), draw() {}, look: o => o || {}, someone: () => ({})}, placed: {list: []}, level, targets: [], systems: {note: w => notes.push(w)}};
  const C = host.combat = PE.Combat(host, 'mix'); const N = {x: 0, y: 0, run: false, jump: false, down: false, tap: false, flat: false, hold: false, a: false};
  const run = function (secs, f = () => ({})) { const seen = new Set(); for (let k = 0; k < Math.round(secs * 60); k++) { const t = k / 60, q = f(t); if (q.sword === true && !this.sw) { C.press(true); this.sw = 1; } if (q.sword === false || !q.sword && this.sw) { if (this.sw) C.press(false); this.sw = 0; } const i = C.input({...N, ...q}, 1 / 60); move.step(you, i, 1 / 60); for (const g of host.fighters || []) g.tick(1 / 60); seen.add(you.doing); } return seen; };
  return {C, you, host, run, notes, move};
}
// a still target at (x, z)
const post = (x, z) => ({x, y: 0, z, r: .45, high: 2.95, taken: 0, hits: 0, hurt({n}) { this.taken += n; this.hits++; }});
{ const {C, you, host, run} = rig(), d = post(1.7, 0); host.targets.push(d);
  run(.1, t => ({sword: t < .02 ? true : false})); run(.5); ok(C.out && C.lock === d, 'a tap draws the sword and locks on');
  run(.1, t => ({jump: t < .01, a: t < .05})); ok(C.st < 100, 'it costs stamina (' + C.st.toFixed(0) + ')'); run(1.5); ok(d.taken === 10, 'tap A: a light attack does 10 (' + d.taken + ')');
  // aimed: a target deep in the picture is hit when locked on, missed when not
  const deep = post(.6, 2.6); host.targets.splice(0, 9, deep); you.x = 0; you.z = 0; run(.1, t => ({sword: t < .02 ? true : false})); run(.2); ok(C.lock === deep, 'a tap moves the lock to the one left');
  deep.taken = 0; run(1.6, t => ({jump: t < .01})); ok(deep.taken > 0, 'locked on, the swing points at a target deep in the picture');
  run(.6, t => ({sword: t < .5})); run(.5); ok(!C.lock && !C.out, 'holding the sword button lets go and puts it away');
  run(.1, t => ({sword: t < .02 ? true : false})); run(.4); run(.6, t => ({sword: t < .5})); run(.5); // out and away again with nobody locked
  you.x = 0; you.z = 0; you.way = [1, 0]; deep.taken = 0; run(.1, t => ({sword: t < .02 ? true : false})); run(.4); C.press(true); C.press(false); // draw, then
  // unlock without putting away: tap moves along (cycle); with one target it stays; so test a free swing by clearing the lock directly
  run(.1); const lk = C.lock; ok(!!lk, 'locked again');
}
{ const {C, you, host, run} = rig(), d = post(.8, 2.6); host.targets.push(d); C.take(); run(.5); you.way = [1, 0]; run(1.6, t => ({jump: t < .01})); ok(d.taken === 0, 'not locked, the swing points your way and misses what is off to the side'); }
// B: roll, hop, guard, parry, block, hurt
{ const {C, you, host, run} = rig(); C.take(); run(.5);
  let s = run(.9, t => ({hold: t < .05, x: t < .3 ? 1 : 0})); ok(s.has('Roll'), 'C tapped with the stick rolls'); ok(you.x > 3, 'the roll goes the stick\'s way (' + you.x.toFixed(1) + ')');
  const x0 = you.x; you.way = [1, 0]; s = run(.6, t => ({hold: t < .05})); ok(s.has('Hop back') && you.x < x0 - 1, 'C tapped with the stick still hops back (' + (you.x - x0).toFixed(2) + ')');
  run(.5); const foe = {x: you.x + 1.5, z: you.z, n: 0, parried() { this.n++; }}; you.way = [1, 0];
  run(.05, () => ({hold: true})); ok(C.guard, 'C held raises the guard'); ok(C.strike(foe, 15) === 'parried' && foe.n === 1, 'a blow just after the guard went up is parried');
  run(.05, () => ({hold: true})); ok(/\.parry:/.test(you.frame || ''), 'a parry plays the parry, then'); run(.5, () => ({hold: true})); ok(!/\.parry:/.test(you.frame || ''), 'the guard goes back to the block after it');
  run(.4, () => ({hold: true})); const st0 = C.st; ok(C.strike(foe, 15) === 'blocked' && C.hp === 100 && C.st < st0, 'a later blow on the guard is blocked for stamina');
  run(.1); ok(!C.guard, 'letting B go lowers the guard'); run(.6); ok(C.strike(foe, 15) === 'hit' && C.hp === 85, 'without the guard a blow hurts (' + C.hp + ')');
  run(1); s = run(.2, t => ({hold: t < .05, x: 1})); ok(C.strike(foe, 15) === 'dodged', 'in a roll a blow misses');
  run(1); for (let k = 0; k < 6; k++) { C.strike(foe, 15); run(.5); } ok(C.beaten, 'health running out leaves you beaten'); run(2.3); ok(!C.beaten && C.hp === 100, 'and up again with it all back');
}
// weapons and power
{ const {C, you, host, run} = rig(), d = post(1.7, 0); host.targets.push(d); C.take(); run(.5); const time = () => { let t = 0; run(.02, k => ({jump: k < .01})); while (you.state === 'act' && t < 5) { run(1 / 60); t += 1 / 60; } return t; };
  const base = time(); C.arm('quick'); run(.3); const quick = time(); C.arm('great'); run(.3); const great = time();
  ok(quick < base * .8 && great > base * 1.2, `the quick blade swings faster, the great blade slower (${quick.toFixed(2)}, ${base.toFixed(2)}, ${great.toFixed(2)})`);
  C.arm('great'); d.taken = 0; you.x = 0; run(1.6, t => ({jump: t < .01})); ok(d.taken === 20, 'the great blade does twice the damage (' + d.taken + ')');
}
// fighters
{ const {C, you, host, run, notes} = rig(); C.take(); run(.5); const f = PE.Fighter(host, {x: 6, z: 0}); let hit = 0; const real = C.strike; C.strike = (from, n) => { hit++; return real(from, n); };
  run(6); ok(Math.abs(f.c.x - you.x) < 3, 'a fighter closes in (' + (f.c.x - you.x).toFixed(1) + ')'); ok(hit > 0, 'and swings at you (' + hit + ' times)');
  ok(C.hp < 100, 'and it hurts (' + C.hp + ')');
  // stance break and a critical hit
  const S = PE.CombatRules.stance; f.target.hurt({n: 10, way: [1, 0], stance: 60}); f.target.hurt({n: 10, way: [1, 0], stance: 60}); ok(f.target.broken && f.state === 'stun', 'wearing its stance down breaks it');
  const hp = f.target.hp, n = f.target.hurt({n: 10, way: [1, 0], stance: 20}); ok(n === 30 && f.target.hp === hp - 30, 'the next hit is a critical one (' + n + ')');
  for (let k = 0; k < 20; k++) f.target.hurt({n: 10, way: [1, 0]}); ok(f.target.down, 'its health running out beats it');
  f.remove(); ok(!host.fighters.has(f), 'removed');
}
// friendly fire: one fighter's swing at you also hits another standing in it, only with the switch on
for (const ff of [true, false]) { const {C, you, host, run} = rig(); C.take(); run(.5); C.rules({pack: {friendlyFire: ff}}); you.x = 2.4; you.z = 0;
  const a = PE.Fighter(host, {x: 0, z: 0}), b = PE.Fighter(host, {x: 1.3, z: 0}); C.strike = () => 'blocked'; let low = 120;
  for (let k = 0; k < 300; k++) { a.c.x = 0; a.c.z = 0; b.c.x = 1.3; b.c.z = 0; you.x = 2.4; run(1 / 60); low = Math.min(low, b.target.hp); }
  ok(ff ? low < 120 : low === 120, (ff ? 'with friendly fire a swing hits the fighter in front' : 'without it, it does not') + ' (' + low + ')'); }
// the combat crafter's rules: PE.CombatRead fills in what is missing and refuses what is wrong; a world's own rules (level.combat) are the game's; new rules while playing reach the fighters too
{ const r = PE.CombatRead({stamina: {max: 40, costs: {roll: 5}}, you: {health: 'lots'}, pack: {who: 'all'}, nonsense: 1, enemy: {n: -9, health: 5000}});
  ok(r.stamina.max === 40 && r.stamina.costs.roll === 5 && r.stamina.costs.light === PE.CombatRules.stamina.costs.light, 'rules read: a part of them is filled in from the defaults');
  ok(r.you.health === PE.CombatRules.you.health && r.pack.who === 'free' && !('nonsense' in r) && r.enemy.n === 0 && r.enemy.health === 1000, 'rules read: wrong numbers, words and names are put right');
  ok(PE.CombatRead(null).timing.buffer === PE.CombatRules.timing.buffer, 'rules read: nothing gives the defaults'); }
{ const {C, host, run} = rig({combat: {enemy: {n: 33}, you: {health: 50}}}); ok(C.R.enemy.n === 33 && C.hp === 50 && PE.CombatRules.enemy.n !== 33, "a world's own rules are its game's, and the defaults stay as they were");
  const f = PE.Fighter(host, {x: 3, z: 0}); C.rules({enemy: {wind: 2}, you: {health: 20}}); ok(C.R.enemy.wind === 2 && C.R.enemy.n === 15 && C.hp === 20, 'new rules while playing replace the old ones whole, and health over the new most is cut down');
}
{ const swing = wind => { const {C, you, run} = rig({combat: {timing: {wind}}}); C.take(); run(.4); run(.05, () => ({jump: true})); let n = 0; while (you.state === 'act' && n < 600) { run(1 / 60); n++; } return n; };
  const a = swing(1), b = swing(3); ok(b > a + 20, `a slower wind-up in the timing rules makes a swing take longer (${a} to ${b} steps)`); }
// the sword at the start (draw.start), and only the sword button takes it out
{ const {C, run, you} = rig(); run(.1); ok(C.out, 'the sword is out from the start'); C.press(true); run(.6); C.press(false); run(.6); ok(!C.out, 'held, the sword button puts it away');
  const N0 = {x: 0, y: 0, run: false, jump: false, down: false, tap: false, flat: false, hold: false, a: false}, r = C.input({...N0, jump: true}, 1 / 60); run(.1);
  ok(!C.out && r.jump === true, 'with the sword away A jumps and never takes it out');
  C.press(true); C.press(false); run(.6); ok(C.out, 'the sword button takes it out'); const r2 = C.input({...N0, jump: true}, 1 / 60); ok(r2.jump === false, 'with the sword out A attacks and does not jump'); }
{ const {C, run} = rig({combat: {draw: {start: false}}}); run(.1); ok(!C.out, 'with draw.start off it starts put away'); }
// B still sprints with the sword out
{ const {C, run} = rig(); run(.1); const r = C.input({x: 1, y: 0, run: true, jump: false, down: false, tap: false, flat: false, hold: false, a: false}, 1 / 60); ok(C.out && r.run === true && !C.guard, 'with the sword out B still sprints, and does not guard'); }
// hit shapes (engine/hitshape.js) and weapons made in the weapon maker (PE.WeaponRead, PE.WeaponAdd)
{ const H = PE.HitShape, sweep = H.read({kind: 'sweep'}), burst = H.read({kind: 'burst', at: 2, far: .5}), drawn = H.read({kind: 'drawn', points: [[0, 0], [2, 1], [2, -1]]});
  ok(H.hits(sweep, 2, {x: 0, z: 0}, {x: 1.5, z: 0, r: .4}, [1, 0]) && !H.hits(sweep, 2, {x: 0, z: 0}, {x: -1.5, z: 0, r: .4}, [1, 0]), 'a sweep hits ahead, not behind');
  ok(H.hits(burst, 2, {x: 0, z: 0}, {x: 4, z: 0, r: .3}, [1, 0]) && !H.hits(burst, 2, {x: 0, z: 0}, {x: .5, z: 0, r: .3}, [1, 0]), 'a burst hits far away, not beside you');
  ok(H.hits(drawn, 1, {x: 0, z: 0}, {x: 0, z: 1.5, r: .1}, [0, 1]) && !H.hits(drawn, 1, {x: 0, z: 0}, {x: 0, z: 1.5, r: .1}, [1, 0]), 'a drawn shape turns with the aim');
  ok(H.read({kind: 'nope'}) === null && H.read({kind: 'drawn', points: [[1, 1]]}) === null && H.read({kind: 'sweep', spread: 999}).spread === 180, 'shapes read: unknown kinds, too few points and wild numbers are refused or put right');
  const w = PE.WeaponRead({name: '', look: 'laser', stats: {dmg: 99, wind: 'x'}, shapes: {light: {kind: 'around', far: 2}}}); ok(w.name === 'My weapon' && w.look === 'short' && w.stats.dmg === 10 && w.stats.wind === 1 && w.shapes.light.kind === 'around' && w.shapes.power === null, 'weapons read: put right where wrong');
  ok(PE.WeaponAdd('short', {}) === null && PE.WeaponAdd('bad id', {}) === null, "a made weapon can't take a built-in's name or a bad one");
  PE.WeaponAdd('ring1', {name: 'Ring', shapes: {light: {kind: 'around', far: 1.5}}, stats: {dmg: 2}}); const {C, you, host, run} = rig(); run(.1); C.arm('ring1'); you.way = [1, 0]; you.x = 0; you.z = 0;
  const back = {x: -1.5, y: 0, z: 0, r: .4, high: 2.9, taken: 0, hurt(o) { this.taken += o.n; }}; host.targets.push(back); run(1.4, t => ({jump: t < .01}));
  ok(C.W.name === 'Ring' && back.taken === 20, `a made weapon's own shape hits all round, behind you too, for its own damage (${back.taken})`); }
// The other weapon kinds (engine/poses-weapons.js):
// every one has finite poses, a melee one hits up close, and a ranged one shoots a fighter well past a sword's reach, the first one only where it hits the first in line.
for (const id of ['twohand', 'dagger', 'sabre', 'spear', 'axe', 'mace', 'hammer', 'bo', 'fists', 'staff', 'wand', 'bow', 'pistol', 'rifle', 'shotgun', 'crossbow', 'flamer', 'auto', 'launcher', 'thrown', 'shield']) {
  const W = PE.Weapon(id), M = W.moves, frames = ['guard:0', 'walk:2', ...['l1', 'h1'].flatMap(n => [.1, .4, .7, .95].map(t => PE.Poses.frame(M.play(n, null, 0), t)))];
  ok(frames.every(f => { const q = W.pose(f); return [q.x, q.y, q.nearArm.upper, q.farArm.elbow, q.blade].every(Number.isFinite); }), `${id}: its idle, walk and attacks are all real poses`);
  const {C, you, host, run} = rig(); run(.1); C.arm(id); you.way = [1, 0]; you.x = 0; you.z = 0; const far = C.W.reach() * C.W.stats.reach, at = M.shot ? Math.min(far * .7, 6) : far * .7;
  const mk = x => ({x, y: 0, z: 0, r: .4, high: 2.9, taken: 0, hurt(o) { this.taken += o.n; }}), d = mk(at), d2 = mk(at + 1); host.targets.push(d, d2); run(2.2, t => ({jump: t < .01}));
  ok(d.taken > 0, `${id}: a light attack lands at ${at.toFixed(1)} (${d.taken})`); if (M.shot && M.first && !M.MOVES.l1.blast) ok(d2.taken === 0, `${id}: its shot stops at the first in line`); if (M.MOVES.l1.blast) ok(d2.taken > 0, `${id}: it bursts and hits the one just behind too`); if (M.shot) ok(at > 3, `${id}: it shoots past a sword's reach`); }
// A made weapon changed in the weapon maker is drawn as it is now in every pose, the idle too: pictures were kept by the weapon's name, so an old picture came back.
{ global.Path2D = global.Path2D || function () { return new Proxy({}, {get: () => () => {}}); }; const pp = PE.People({g: new Proxy({}, {get: () => () => {}})}), me = pp.someone(); PE.WeaponAdd('mine', {name: 'A', look: 'short'}); const a = pp.picture(me, 'guard:0', PE.Weapon('mine'));
  PE.WeaponAdd('mine', {name: 'B', look: 'great'}); const b = pp.picture(me, 'guard:0', PE.Weapon('mine')); ok(a !== b && PE.Weapon('mine').key !== 'mine', 'a changed weapon gets a new picture in the idle, not the one kept from before'); }
// Two light attacks in a row are two different swings for every melee weapon,
// and the sword's first attack no longer turns its blade back on itself while it winds up ("this odd stutter like it flips aroind right at its begining").
for (const id of ['twohand', 'dagger', 'sabre', 'spear', 'axe', 'mace', 'hammer', 'bo', 'fists', 'shield', 'thrown']) { const M = PE.WeaponMoves[PE.Weapons[id].moves]; ok(M.STEPS[1].light === 'l2' && M.MOVES.l2.keys !== M.MOVES.l1.keys, `${id}: its second light attack is a swing of its own`); }
{ const W = PE.Weapon('short'), M = W.moves, k = M.play('l1', null, 0), turn = (a, b) => ((b - a) % 360 + 540) % 360 - 180; let dir = 0, back = 0, prev = null;
  for (let t = 0; t <= .3; t += .02) { const b = W.pose(PE.Poses.frame(k, t / M.MOVES.l1.end)).blade; if (prev != null) { const d = turn(prev, b); if (Math.abs(d) > 4) { if (dir && Math.sign(d) !== dir) back++; dir = Math.sign(d); } } prev = b; }
  ok(back === 0, "the sword's first attack winds up without turning its blade back"); }
// Automatic, launcher, thrown, shield, and the D-pad's up, down and side attacks ("a d pad that apears when you take your sword out", "hold dpad and push a").
const target = x => ({x, y: 0, z: 0, r: .4, high: 2.9, taken: 0, hits: 0, knocks: [], hurt(o) { this.taken += o.n; this.hits++; this.knocks.push(o.knock ?? 1); }});
{ const {C, you, host, run} = rig(); run(.1); C.arm('auto'); you.way = [1, 0]; const a = target(5), b = target(5); host.targets.push(a); run(2.8, t => ({jump: t < .01, a: t < .7})); host.targets.length = 0; host.targets.push(b); run(.1); run(3, t => ({jump: t < .01, a: t < 2.4}));
  ok(a.hits > 3 && b.hits > a.hits, `an automatic sprays while A is held and stops when let go (${a.hits} rounds, then ${b.hits} held longer)`); }
{ const costOf = id => { const {C, you, run} = rig(); run(.1); C.arm(id); run(.6, () => ({hold: true})); const before = C.st; C.strike({x: 1.5, z: 0, parried() {}}, 10); return before - C.st; };
  ok(costOf('shield') < costOf('short'), `blocking with a shield costs less stamina (${costOf('shield')} against ${costOf('short')})`); }
{ const {C, you, run} = rig(); run(.1); you.way = [1, 0]; C.pad('up', true); run(.2); ok(!/^Up: /.test(you.doing || ''), 'an arrow held alone does not attack');
  run(1 / 60, () => ({jump: true})); C.pad('up', false); run(.4); ok(/^Up: /.test(you.doing || ''), `an arrow held while A is pressed makes that way's attack (${you.doing})`); run(2);
  you.face = 1; you.way = [1, 0]; C.pad('left', true); run(1 / 60, () => ({jump: true})); C.pad('left', false); run(.3); ok(you.face === -1 && /^Side: /.test(you.doing || ''), 'left and A turns you left and makes a side attack'); run(2);
  C.pad('down', true); run(.6, t => ({jump: t < .01, a: true})); C.pad('down', false); run(.1); ok(/^Down: Power/.test(you.doing || ''), `down and A held is the power attack that way (${you.doing})`); run(2);
  run(1 / 60, () => ({jump: true})); run(.3); ok(!/^(Up|Down|Side): /.test(you.doing || ''), 'A with no arrow is the neutral attack');
  const q = PE.Poses.LIST, k = Object.keys(q).find(n => /@up$/.test(n)), base = k.replace(/@up$/, ''); ok(q[k].at(.5).nearArm.upper > q[base].at(.5).nearArm.upper + 20, 'an up attack swings the arms higher than the same attack straight'); }
// What every shot leaves in the air is drawn without an error, the burst of a rocket included (a burst once broke the drawing).
for (const id of ['launcher', 'thrown', 'shotgun', 'flamer', 'staff', 'bow']) { const {C, you, host, run} = rig(); run(.1); C.arm(id); you.way = [1, 0]; host.targets.push(target(4)); let err = null;
  for (let k = 0; k < 150; k++) { run(1 / 60, () => ({jump: k === 0, a: k < 40})); try { C.over(); } catch (e) { err = e; break; } } ok(!err, `${id}: its shots and bursts draw (${err && err.message})`); }
process.exit(fails ? 1 : 0);
