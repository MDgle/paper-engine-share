// engine_souls_check.js: Souls Hunter's light and power attacks, the roll, and that Lock On is unchanged, with a stand-in for the mover, in Node (no browser). Run from the repo root: node tools/engine_souls_check.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../engine');
global.window = global; global.document = {createElement: () => ({getContext: () => new Proxy({}, {get: () => () => {}}), width: 0, height: 0})};
global.parent = global; global.matchMedia = () => ({matches: false});
for (const n of ['base', 'figure', 'poses', 'people', 'poses-sword', 'poses-weapons', 'hitshape', 'weapon', 'combat']) vm.runInThisContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), {filename: n});


let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
function rig(style) {
  const you = {x: 0, y: 0, z: 0, state: 'ground', face: 1, way: [1, 0], want: 'stand', stance: 'stand', look: {}};
  const move = {TALL: {stand: 2.95}, act(c, fn) { c.state = 'act'; c.act = fn; }, free() {},
    step(c, i, dt) { if (c.state === 'act') { const v = c.act(c, dt); if (!v) { c.act = null; c.state = 'ground'; return; } c.x += v[0] * dt; c.z += v[1] * dt; return; }
      if (i.down) c.want = c.want === 'stand' ? 'crouch' : 'stand'; if (i.jump) c.jumped = (c.jumped || 0) + 1; }};
  const dummy = {x: 1.6, y: 0, z: 0, r: .45, high: 2.95, taken: 0, hits: 0, hurt({n}) { dummy.taken += n; dummy.hits++; }};
  const host = {view: {g: {}, c: 1, s: 0, across: x => x, P: () => null}, world: {roof: () => 99}, you, move, people: {picture: () => ({})}, placed: {list: []}, targets: [dummy]};
  const C = PE.Combat(host, style); const N = {x: 0, y: 0, run: false, jump: false, down: false, tap: false, flat: false, hold: false, a: false};
  const run = (secs, f = () => ({})) => { const seen = new Set(); for (let k = 0; k < Math.round(secs * 60); k++) { const i = C.input({...N, ...f(k / 60)}, 1 / 60); move.step(you, i, 1 / 60); seen.add(you.doing); you.lastIn = i; } return seen; };
  return {C, you, dummy, run};
}
// Souls Hunter
{ const {C, you, dummy, run} = rig('souls'), frames = () => { const l = []; return {l, f: () => { l.push(you.frame); return {}; }}; }; C.take(); run(.5); ok(C.out && you.state === 'ground', 'sword drawn');
  const until = (secs, f) => { let end = 0; const seen = run(secs, t => { const i = f(t); if (you.state === 'ground' && t > .1 && !end) end = t; return i; }); return {seen, end}; };
  let r = until(1.6, t => ({jump: t < .01, a: t < .05})); ok(r.seen.has('Swing a sword') && !r.seen.has('Power attack'), 'tap A gives the light attack'); ok(dummy.taken === 10, 'light attack does 10 (' + dummy.taken + ')'); ok(r.end > 1.1 && r.end < 1.35, 'light attack takes about 1.15 s plus the hit pause (' + r.end.toFixed(2) + ')');
  dummy.taken = 0; you.x = 0; r = until(2.6, t => ({jump: t < .01, a: t < .6})); ok(r.seen.has('Power attack'), 'hold A gives the power attack'); ok(dummy.taken === 25, 'power attack does 25 (' + dummy.taken + ')'); ok(r.end > 1.8 && r.end < 2.1, 'power attack takes about 1.85 s plus the hit pause (' + r.end.toFixed(2) + ')');
  // A light attack pressed during a light attack chains into the second, backhand swing, from where the first one stood.
  dummy.taken = 0; you.x = 0; const fs = []; run(2.2, t => { fs.push(you.frame); return {jump: t < .01 || t >= .4 && t < .42, a: t < .05 || t > .4 && t < .45}; }); ok(fs.some(f => /^l2s1\.l1:/.test(f)), 'a second press chains into light 2'); ok(dummy.taken === 20, 'both light swings hit (' + dummy.taken + ')');
  const f3c = []; dummy.taken = 0; you.x = 0; run(4, t => { f3c.push(you.frame); return {jump: t < .01 || t >= .4 && t < .42 || t >= 1.1 && t < 1.12, a: t < .05 || t >= .4 && t < .45 || t >= 1.1 && t < 1.15}; }); ok(f3c.some(f => /^l3s2\.l2:/.test(f)), 'a third press chains into light 3, the thrust'); ok(dummy.taken === 30, 'all three light attacks hit (' + dummy.taken + ')'); run(1);
  const fh = []; dummy.taken = 0; you.x = 0; run(3.6, t => { fh.push(you.frame); return {jump: t < .01 || t >= 1 && t < 1.02, a: t < .5 || t > 1 && t < 1.6}; }); ok(fh.some(f => /^h1s0:/.test(f)) && fh.some(f => /^h2s1\.h1:/.test(f)), 'held presses chain power 1 into power 2'); ok(dummy.taken === 50, 'both power swings hit (' + dummy.taken + ')');
  run(1);
  you.x = 0; you.way = [-1, 0]; let tipMax = 0, liftMax = 0; r = until(1.2, t => { tipMax = Math.max(tipMax, you.tip || 0); liftMax = Math.max(liftMax, Math.abs(you.lift || 0)); return {hold: t < .3, x: -1}; });
  ok(r.seen.has('Roll'), 'Crouch rolls with the sword out'); ok(Math.abs(-you.x - 3.8) < .2, 'roll goes about 3.8 toward the stick (' + (-you.x).toFixed(2) + ')'); ok(r.end > .75 && r.end < .85, 'roll takes about .78 s (' + r.end.toFixed(2) + ')');
  ok(tipMax > 5.5 && !you.tip && !you.lift, 'the roll turns over and ends upright on the ground'); ok(you.want === 'stand', 'Crouch does not crouch while the sword is out'); ok(you.face === -1, 'roll faces where the stick pointed');
  const fr = []; run(1.6, t => { fr.push(you.frame); return {jump: t < .01, hold: t > .5 && t < .52}; }); ok(fr.some(f => /^roll\.l1:/.test(f)), 'a roll pressed during a swing comes at its chain point, from that pose');
  const f2 = []; run(1.6, t => { f2.push(you.frame); return {hold: t < .01, jump: t >= .5 && t < .52}; }); ok(f2.some(f => /^l1s0\.roll:/.test(f)), 'an attack pressed late in a roll comes straight after it');
  run(1.5); const f3 = []; run(2, t => { f3.push(you.frame); return {jump: t < .01 || t >= .1 && t < .12}; }); ok(!f3.some(f => /^l2/.test(f)), 'a press early in the wind-up is not remembered');
  run(2); C.put(); run(1); ok(!C.out, 'sword put away'); run(.05, t => ({down: t < .01})); ok(you.want === 'crouch', 'Crouch crouches again with the sword away'); }
// Lock On is unchanged
{ const {C, you, dummy, run} = rig('lock'); C.take(); run(.5); ok(C.lock === dummy, 'Lock On locks onto the dummy'); let seen = run(.05, t => ({tap: t < .02, a: true})); seen = new Set([...seen, ...run(.6)]); ok(seen.has('Swing a sword') && !seen.has('Power attack') && dummy.taken === 10, 'Lock On: B swings for 10, holding A changes nothing');
  run(.05, t => ({down: t < .01})); ok(you.want === 'crouch', 'Lock On: Crouch still crouches'); }
process.exit(fails ? 1 : 0);
