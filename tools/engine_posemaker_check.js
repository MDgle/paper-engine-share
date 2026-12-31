// engine_posemaker_check.js: the pose maker's rig (engine/pose-rig.js) and the animations the game plays (engine/anims.js): joints, toes, dragging with IK off (one bone, or every picked bone), IK on (a hand reaches, a foot goes where it is dragged and the
// hip follows while the other foot stays put), and the round trip to a picture's pose and to kit keys, in Node (no browser). Run from the repo root: node tools/engine_posemaker_check.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../engine');
global.window = global; global.document = {createElement: () => ({getContext: () => new Proxy({}, {get: () => () => {}}), width: 0, height: 0})};
global.parent = global; global.matchMedia = () => ({matches: false});
const store = {}; global.localStorage = {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }};
for (const n of ['base', 'figure', 'poses', 'people', 'poses-sword', 'poses-weapons', 'hitshape', 'weapon', 'pose-rig', 'anims']) vm.runInThisContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), {filename: n});
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const R = PE.PoseRig, W = PE.Weapon('short'), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), same = (a, b, e = 1) => d(a, b) < e;
const p = R.fromQ(W.pose('guard:0')), j = R.joints(p, W.blade[1]), pl = R.planted(p);
ok(R.HANDLES.every(([id]) => Array.isArray(j[id]) && j[id].every(Number.isFinite)), 'every handle has a place');
ok(j.head[1] > j.chest[1] && j.chest[1] > j.hip[1] && j.hip[1] > j.nKnee[1] && j.nKnee[1] > j.nFoot[1], 'head over chest over hip over knee over foot');
// IK off: the near knee dragged turns the thigh; the far leg and the arms stay.
let q = R.drag(p, 'nKnee', [j.hip[0] + 250, j.hip[1] - 60], {}), k = R.joints(q, W.blade[1]);
ok(!same(k.nKnee, j.nKnee) && same(k.fFoot, j.fFoot) && same(k.nHand, j.nHand) && same(k.hip, j.hip), 'IK off: the knee moves its leg only');
ok(Math.abs(Math.atan2(k.nKnee[0] - k.hip[0], k.hip[1] - k.nKnee[1]) - Math.atan2(250, 60)) < .05, 'IK off: the thigh points at the finger');
q = R.drag(p, 'nFoot', [j.nKnee[0] - 150, j.nKnee[1] - 150], {}); k = R.joints(q);
ok(same(k.nKnee, j.nKnee) && !same(k.nFoot, j.nFoot), 'IK off: the foot turns the shin about the knee');
// Picked together: the same turn goes to each picked bone, and an unpicked one stays.
q = R.drag(p, 'nElbow', [j.chest[0] + 200, j.chest[1] + 120], {picked: new Set(['nElbow', 'fElbow', 'nKnee'])}); k = R.joints(q);
const turn = (a, b) => a - b;
ok(Math.abs(turn(q.na.upper, p.na.upper) - turn(q.fa.upper, p.fa.upper)) < .5 && Math.abs(turn(q.na.upper, p.na.upper) - turn(q.nl.thigh, p.nl.thigh)) < .5 && Math.abs(q.na.upper - p.na.upper) > 5, 'picked: every picked bone turns the same');
ok(q.fl.thigh === p.fl.thigh, 'picked: an unpicked bone stays');
// IK on: a hand reaches the finger if it can.
const goal = [j.chest[0] + 180, j.chest[1] + 150]; q = R.drag(p, 'nHand', goal, {ik: true, planted: pl}); k = R.joints(q);
ok(same(k.nHand, goal, 3), 'IK on: the hand reaches the spot');
ok(same(k.nFoot, j.nFoot, 3) && same(k.fFoot, j.fFoot, 3), 'IK on: dragging a hand leaves the feet');
// IK on: a foot goes where it is dragged; out of reach the hip follows and the other foot stays planted.
const far = [j.hip[0] + 700, 60]; q = R.drag(p, 'nFoot', far, {ik: true, planted: pl}); k = R.joints(q);
ok(same(k.nFoot, far, 6), 'IK on: the foot goes to the spot');
ok(!same(k.hip, j.hip, 5), 'IK on: the hip follows a foot taken past its reach');
ok(same(k.fFoot, j.fFoot, 6), 'IK on: the other foot stays planted');
// IK on: the hip dragged down bends both knees with both feet kept.
q = R.drag(p, 'hip', [j.hip[0] + 30, j.hip[1] - 120], {ik: true, planted: pl}); k = R.joints(q);
ok(k.hip[1] < j.hip[1] - 100 && same(k.nFoot, j.nFoot, 6) && same(k.fFoot, j.fFoot, 6), 'IK on: the hip drops with the feet planted');
// The weapon tip turns the blade about the hand.
q = R.drag(p, 'tip', [j.nHand[0], j.nHand[1] + 300], {bladeLen: W.blade[1]}); k = R.joints(q, W.blade[1]);
ok(Math.abs(k.tip[0] - j.nHand[0]) < 3 && k.tip[1] > j.nHand[1], 'the tip points the blade');
// To a picture's pose and back, and drawing it.
const back = R.fromQ(R.toQ(p, PE.Poses.at('stand:0'))), b = R.joints(back, W.blade[1]);
ok(R.HANDLES.every(([id]) => same(b[id], j[id], 2)), 'to a picture pose and back keeps every joint');
let drew = true; try { const l = FF.Figure.side(R.toQ(q, PE.Poses.at('stand:0')), 'man', {hair: 'short', hat: 'none', top: 'tee', bottom: 'jeans', dress: '', shoes: 'sneakers', extra: 'none', rank: 'none'}, {}); W.steps(l, R.toQ(q, PE.Poses.at('stand:0'))); } catch (e) { drew = false; console.log(e); }
ok(drew, 'a dragged pose draws');
const m = R.mix(p, R.drag(p, 'nKnee', [j.hip[0] + 250, j.hip[1] - 60], {}), .5);
ok(m.nl.thigh > p.nl.thigh && m.fl.thigh === p.fl.thigh, 'mix is between two frames');
const keys = R.keys([{pose: p, secs: .2}, {pose: q, secs: .3}]);
ok(Array.isArray(keys) && keys.length === 2 && keys[0][0] === 0 && keys[1][0] === .2 && keys[1][1].every(Number.isFinite), 'frames copy as kit keys');
// Toes: the toe handle turns the foot about the ankle, and the toes go where they are dragged.
{ const a = j.nFoot, to = [a[0] + 40, a[1] - 100], q = R.drag(p, 'nToe', to, {}), k = R.joints(q);
  ok(same(k.nFoot, a) && q.nl.foot < -40 && Math.abs(Math.atan2(k.nToe[1] - a[1], k.nToe[0] - a[0]) - Math.atan2(-100, 40)) < .02, 'a toe points the foot down, the ankle staying');
  ok(R.drag(p, 'fToe', [j.fFoot[0] + 100, j.fFoot[1] + 60], {}).fl.foot > 20, 'the far foot points too'); }
// The time between frames, and a turned (rolling) pose kept on the ground.
{ const f = [{pose: p, secs: .2}, {pose: R.drag(p, 'nKnee', [j.hip[0] + 250, j.hip[1] - 60], {}), secs: .3}];
  ok(R.length(f) === .5 && R.at(f, 0).nl.thigh === p.nl.thigh && Math.abs(R.at(f, .2).nl.thigh - f[1].pose.nl.thigh) < 1e-9, 'frames play from one key to the next');
  ok(Math.abs(R.at(f, .55, true).nl.thigh - R.at(f, .05).nl.thigh) < 1e-9, 'a loop goes round');
  const r = R.turnOf({...p, spin: 180}); ok(r.tip > 3.1 && r.lift > 0 && r.lift < 120, 'upside down, a roll is lifted so it stays on the ground'); }
// The list: every body animation and the weapon's, the default as key frames.
const A = PE.Anims, L = A.list(W), body = L.filter(i => i.kind === 'body').map(i => i.key), arms = L.filter(i => i.kind !== 'body').map(i => i.key);
ok(['stand', 'walk', 'run', 'jump', 'climb', 'pull', 'swim'].every(k => body.includes(k)), 'the list has the body\'s animations');
ok(['guard', 'l1', 'l2', 'l3', 'h1', 'h2', 'block', 'parry', 'roll'].every(k => arms.includes(k)), 'and the sword\'s');
ok(!A.list(PE.Weapon('bow')).some(i => i.key === 'l2'), 'a light attack 2 only where a weapon has its own');
ok(L.every(i => { const f = A.frames(i, W); return f.length && f.every(x => R.HANDLES.every(([id]) => id === 'tip' || R.joints(x.pose)[id].every(Number.isFinite))); }), 'every one has frames to show');
ok(A.frames(L.find(i => i.key === 'roll'), W).some(x => x.pose.spin > 150), 'the roll\'s frames keep its turn');
// Used in the game: the body's own instead of the default, and back.
{ const it = L.find(i => i.key === 'walk'), f = A.frames(it, W), was = PE.Poses.at('walk:7').lean; f.forEach(x => { x.pose.lean += 25; }); A.setOwn(it, f);
  ok(Math.abs(PE.Poses.at('walk:7').lean - was - 25) < 3 && JSON.parse(store['pe-anim-own']).body.walk, 'a changed walk is played by the game and kept');
  A.clear(it); ok(Math.abs(PE.Poses.at('walk:7').lean - was) < 1e-9, 'back to the default'); }
// A weapon's own animations come with it.
{ const it = L.find(i => i.key === 'l1'), f = A.frames(it, W); f[3].pose.lean += 30; f.forEach(x => { x.secs *= 1.5; });
  const M2 = PE.Weapon(PE.WeaponAdd('mine', {name: 'Mine', look: 'short', anims: {l1: {frames: f}, block: {frames: [f[0]]}}})).moves, base = PE.WeaponMoves.sword.MOVES.l1, mv = M2.MOVES.l1, k2 = M2.play('l1', null, 0);
  ok(Math.abs(mv.end - (R.length(f) - f[f.length - 1].secs)) < 1e-9 && Math.abs(mv.hit[0] / mv.end - base.hit[0] / base.end) < 1e-9, 'its light attack plays its frames, hitting the same share of the way through');
  ok(PE.Poses.LIST[k2] && PE.Poses.frame(k2, .5) && M2.play('l2', 'l1', 1) === PE.WeaponMoves.sword.play('l2', 'l1', 1), 'the moves it doesn\'t have its own are its kind\'s');
  ok(PE.Anims.parry(M2).key.endsWith('.parry') && PE.Anims.parry(M2).secs > .1, 'it has a parry');
  ok(PE.WeaponRead({anims: {l1: {frames: [{pose: {hip: 'x'}}]}}}).anims === null && PE.WeaponRead({anims: {l1: {frames: f}}}).anims.l1.frames.length === f.length, 'its animations read from outside, junk left out'); }
// A kind's own (every sword) from this browser, beneath a weapon's own.
{ const it = L.find(i => i.key === 'h1'), f = A.frames(it, W); A.setOwn(it, f.slice(0, 3)); ok(PE.Weapon('short').moves.MOVES.h1 !== PE.WeaponMoves.sword.MOVES.h1, 'a kind\'s own goes to every weapon of the kind'); A.clear(it);
  ok(PE.Weapon('short').moves === PE.WeaponMoves.sword, 'and leaves when cleared'); }
// A world carries its animations: its own play in it, edits go to it and not the library, and the two can be copied either way; a level read from outside keeps them, and a weapon's.
for (const n of ['game']) { try { vm.runInThisContext(fs.readFileSync(path.join(dir, n + '.js'), 'utf8'), {filename: n}); } catch (e) { console.log('(game.js not loaded:', e.message, ')'); } }
{ const it = L.find(i => i.key === 'run'), f = A.frames(it, W); f.forEach(x => { x.pose.lean += 20; }); A.setOwn(it, f); const libLean = PE.Poses.at('run:3').lean;
  A.world({body: {}, kinds: {}}); ok(Math.abs(PE.Poses.at('run:3').lean - libLean + 20) < 3, 'a world with its own set (empty) plays the defaults, not the library');
  A.setOwn(L.find(i => i.key === 'sit'), A.frames(L.find(i => i.key === 'sit'), W)); ok(A.own.body.sit && !A.library.body.sit && !JSON.parse(store['pe-anim-own']).body.sit, 'a change in a world goes to the world, not the library');
  ok(A.libraryIn() === 1 && A.own.body.run, 'the library\'s brought into the world'); ok(A.toLibrary() === 2 && A.library.body.sit && JSON.parse(store['pe-anim-own']).body.sit, 'the world\'s put in the library');
  A.world(null); ok(Math.abs(PE.Poses.at('run:3').lean - libLean) < 1e-9, 'a world without its own plays the library');
  if (PE.Level) { PE.Backdrop = PE.Backdrop || {read: () => ({look: 'none'})}; PE.Kinds = PE.Kinds || {}; const lv = PE.Level.read({v: 1, name: 'x', things: [], anims: A.library, weapons: [{id: 'mine', name: 'Mine', look: 'short', anims: {l1: {frames: A.frames(L.find(i => i.key === 'l1'), W)}}}]});
    ok(lv.anims && lv.anims.body.run.frames.length === 8 && lv.anims.body.sit, 'a world read from outside keeps its animations');
    ok(lv.weapons[0].anims && lv.weapons[0].anims.l1.frames.length === 8 && lv.weapons[0].anims.l1.frames[2].pose.nl.thigh != null, 'and its weapons\' own, whole'); }
  A.clear(it); A.clear(L.find(i => i.key === 'sit')); }
console.log(fails ? `${fails} failed` : 'all ok'); process.exit(fails ? 1 : 0);
