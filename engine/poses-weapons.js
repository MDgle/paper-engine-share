// PAPER ENGINE, poses-weapons: the moves of every other kind of weapon beside the one-handed sword (engine/poses-sword.js), each an idle pose and its attacks: the two-handed sword chops over the head and sweeps round; the staff is raised to the
// sky and points, or slammed down; the wand points; the bow is lifted and drawn and loosed; the pistol is held up and fired with a kick; the rifle is shouldered and fired twice, or from a knee. Drawn our own way
// on our own figure, never traced.
// PE.WeaponKit(def) makes a kind with the same handles as the sword's (pose, MOVES, STEPS, GATHER, play, along, WIND, CUTS, MEET, DONE), so engine/combat.js plays any of them. A key here is
// [secs, hip, lean, head, near foot, far foot, near hand, far hand, weapon angle, how much of it faces the camera, more]: hands as the spot the wrist reaches [x, height] (or {upper, elbow}); the far hand as a
// number is on the weapon, that far along it from the near hand (both hands on it). more: {pull: how far the string is drawn back (0 to 1), nock: an arrow on the string, glow: the tip shines}.
// def: name, two (both hands), doing (what a light and a power attack are called), muzzle ('tip', or 'mid' for a bow: where a shot leaves), reach (world units, for a weapon that shoots or casts: how far it goes; left out, the blade decides), shot (what flies: 'laser', 'bullet', 'arrow', 'spark', 'bolt'; or 'quake' for a
// blow on the ground), speed (how fast it flies, units a second; left out, at once), first (only the first in the way is hit), shapes ({light, power}: where its attacks hit when the weapon says nothing,
// engine/hitshape.js), guard, block, gather (the pose at GATHER that a light and a power attack share), light and power ({end, hit or hits: [[from, to]...] (one shot each), chain, step, n, keys, and shot or first of their own}); light2 and light3 (the second and third light attack in a row, each with a gather of its own).
// Every key, number and default is a placeholder of Claude's, to be tuned by hand.
// PART needs: base poses poses-sword hitshape
PE.WeaponKit = def => {
  const {Poses, clamp, mix} = PE, {LIST, P} = Poses, SW = PE.WeaponMoves.sword, GATHER = SW.GATHER, ease = k => k * k * (3 - 2 * k), deg = Math.PI / 180;
  const turn = (a, b) => ((b - a) % 360 + 540) % 360 - 180, blend = (a, b, k) => a == null || b == null ? a ?? b : typeof a === 'number' ? mix(a, b, k) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : {upper: mix(a.upper, b.upper, k), elbow: mix(a.elbow, b.elbow, k)};
  // poseOf(q): the pose of a key (without its time); the far hand put on the weapon when it is a number.
  const poseOf = q => { const [hip, lean, head, nf, ff, nh, fh, blade, bl, more = {}] = q, far = typeof fh === 'number' ? [nh[0] + Math.sin(blade * deg) * fh, nh[1] - Math.cos(blade * deg) * fh] : fh;
    return P(hip, lean, nf, ff, Array.isArray(nh) ? nh : {...nh}, Array.isArray(far) ? far : {...far}, {head, hand: 'fist', blade, bl, pull: more.pull || 0, nock: !!more.nock, glow: more.glow || 0}); };
  // keyAt(keys, s): the key at s seconds, blended from those either side: the weapon's angle the short way round; a hand given one way in one key and another way in the next (a spot, an angle, on the weapon)
  // is blended as the arm's angles.
  const kind = v => typeof v === 'number' ? 'n' : Array.isArray(v) ? 'a' : 'o', more = (v, w, k) => ({pull: mix((v || {}).pull || 0, (w || {}).pull || 0, k), nock: k < .5 ? !!(v || {}).nock : !!(w || {}).nock, glow: mix((v || {}).glow || 0, (w || {}).glow || 0, k)});
  const keyAt = (keys, s) => { let n = 0; while (n < keys.length - 2 && keys[n + 1][0] < s) n++; const pad = q => { const l = q.slice(1); while (l.length < 10) l.push(undefined); return l; }, a = pad(keys[n]), b = pad(keys[n + 1]), k = ease(clamp((s - keys[n][0]) / (keys[n + 1][0] - keys[n][0] || 1), 0, 1));
    return a.map((v, i) => { const w = b[i]; if (i === 7) return v + turn(v, w) * k; if (i === 9) return more(v, w, k); if (i === 8) return mix(v, w, k);
      if ((i === 5 || i === 6) && kind(v) !== kind(w)) { const arm = i === 5 ? 'nearArm' : 'farArm', x = poseOf(a)[arm], y = poseOf(b)[arm]; return {upper: mix(x.upper, y.upper, k), elbow: mix(x.elbow, y.elbow, k)}; } return blend(v, w, k); }); };
  const name = def.name, G = def.guard, guard = () => poseOf(G), MOVES = {}, at = name + '.';
  const move = m => ({...m, hit: m.hit || m.hits[0], keys: m.keys});
  // Light attacks chain: a second press plays light2, a third light3, or light again when there is none.
  const LIGHT = {l1: def.light, l2: def.light2 || def.light, l3: def.light3 || def.light};
  MOVES.l1 = move(LIGHT.l1); MOVES.l2 = move(LIGHT.l2); MOVES.l3 = move(LIGHT.l3); MOVES.h1 = MOVES.h2 = move(def.power); MOVES.roll = SW.MOVES.roll;
  const STEPS = [{light: 'l1'}, {light: 'l2'}, {light: def.light3 ? 'l3' : 'l1'}];
  // gatherOf(step): the pose at GATHER shared by that step's light and the power attack: that light's own gather, or the kind's.
  const gatherOf = step => step != null && STEPS[step] && LIGHT[STEPS[step].light].gather || def.gather || def.guard;
  // play(name, from, step): the frames of a move, from guard or from where another of this kind left off (its chain point); the roll is the sword's.
  function play(nm, from, step) {
    if (nm === 'roll') return SW.play('roll', null);
    const key = at + nm + (step == null ? '' : 's' + step) + (from ? '.' + from : ''); if (LIST[key]) return key; const M = MOVES[nm], start = from && MOVES[from] ? keyAt([[0, ...G], [GATHER, ...(MOVES[from].gather || def.gather || G)], ...MOVES[from].keys], MOVES[from].chain) : G;
    const l = [[0, ...start], [GATHER, ...gatherOf(step)], ...M.keys]; LIST[key] = {n: Math.round(M.end * 40), at: t => poseOf(keyAt(l, t * M.end))}; return key;
  }
  // The guard, the block, and the draw (the weapon out of sight for the first part of it) under this kind's own names.
  LIST[at + 'guard'] = {n: 1, at: () => guard()}; LIST[at + 'block'] = {n: 1, at: () => poseOf(def.block || G)}; LIST[at + 'draw'] = {n: 16, at: t => ({...guard(), bare: t < .38})};
  // pose(frame, style): the picture of that name with this weapon: standing is its guard; walking and running, the hands stay where the guard holds them, carried along with the hips; the sword's own named
  // poses (guard, block, draw) become this kind's, and cut (what its reach is measured on) is its light attack where it hits.
  function pose(frame, style) {
    const [key, i] = frame.split(':'), own = {guard: 'guard', block: 'block', draw: 'draw', stand: 'guard'}[key];
    if (own) return Poses.at(at + own + ':' + (i || 0), style); if (key === 'cut') { const L = def.light, h = L.hit || L.hits[0]; return poseOf(keyAt([[0, ...G], [GATHER, ...(def.gather || G)], ...L.keys], (h[0] + h[1]) / 2)); }
    const q = Poses.at(frame, style); if (q.blade != null) return q;
    const [hip, , , , , nh, fh, blade, bl, gm = {}] = G, qx = q.x || 0, d = [qx - hip[0], -q.y - hip[1]], hand = [nh[0] + d[0], nh[1] + d[1]], far = typeof fh === 'number' ? [hand[0] + Math.sin(blade * deg) * fh, hand[1] - Math.cos(blade * deg) * fh] : null;
    return {...P([qx, -q.y], q.lean, q.nearLeg, q.farLeg, hand, far || q.farArm, {head: q.head, tilt: q.tilt}), hand: 'fist', blade, bl, flow: q.flow, sa: q.sa, sb: q.sb, tilt: q.tilt || 0, nock: !!gm.nock, pull: gm.pull || 0};   // what the guard holds (a loaded bolt, a knife in the hand) stays while walking
  }
  const along = SW.along; let made = null;   // made: its hit shapes, read once (engine/hitshape.js)
  return {name, pose, MOVES, STEPS, GATHER, play, along, WIND: SW.WIND, CUTS: SW.CUTS, MEET: SW.MEET, DONE: SW.DONE, GRIP: SW.GRIP, reach: def.reach || 0, shot: def.shot || null, speed: def.speed || 0, first: !!def.first, melee: !def.shot, get kit() { return made || (made = {light: PE.HitShape.read((def.shapes || {}).light), power: PE.HitShape.read((def.shapes || {}).power)}); }, two: !!def.two, muzzle: def.muzzle || 'tip', doing: def.doing || null, blockCost: def.blockCost || 1};
};
// The kinds. SOLE: the ankle's height standing. Hands are wrists, in the figure's units (a person about 960 tall, shoulders near 690 standing up straight).
{ const S = PE.Poses.SOLE, K = PE.WeaponKit, ST = [96, S, 0], BK = [-122, S, 0];
  PE.WeaponMoves.twohand = K({name: 'twohand', two: true, doing: ['Chop', 'Sweep'],
    shapes: {light: {kind: 'sweep', far: 1.05, spread: 28}, power: {kind: 'sweep', far: 1.05, spread: 115}},
    guard: [[-10, 455], 6, -4, [110, S, 0], [-130, S, 0], [130, 560], -70, 150, 1],
    block: [[-18, 452], 4, -4, [106, S, 0], [-134, S, 0], [150, 680], -70, 178, 1],
    gather: [[-24, 452], 0, 0, [106, S, 0], [-134, S, 0], [90, 680], -70, 175, 1],
    // Light: lifted high over the head, blade back, then chopped straight down ahead in a step.
    light: {end: 1.2, hit: [.5, .62], chain: .86, step: [.8, .42, .6], n: 18, keys: [
      [.42, [-50, 450], -10, 8, [104, S + 10, -10], [-140, S, 0], [0, 900], -70, 205, 1],
      [.52, [12, 420], 14, -8, [170, S, 0], [-190, S + 20, 20], [210, 760], -70, 110, 1],
      [.62, [42, 396], 28, -16, [200, S, 0], [-222, S + 30, 30], [230, 520], -70, 40, 1],
      [.86, [46, 394], 28, -16, [202, S, 0], [-224, S + 30, 30], [220, 500], -70, 36, 1],
      [1.2, [-10, 455], 6, -4, [110, S, 0], [-130, S, 0], [130, 560], -70, 150, 1]]},
    // Light 2: from low where the chop ended, a rising cut back up across the front (a cut from below after one from above).
    light2: {end: 1.1, hit: [.38, .5], chain: .78, step: [.5, .24, .42], n: 18, gather: [[30, 410], 20, -10, [190, S, 0], [-210, S + 26, 26], [120, 470], -70, 330, -.6], keys: [
      [.3, [10, 420], 12, -6, [170, S, 0], [-200, S + 20, 20], [40, 470], -70, 300, -.8],
      // the blade swept round down and forward, then up, so it travels the arc of the cut
      [.36, [24, 420], 14, -8, [186, S, 0], [-206, S + 22, 22], [140, 470], -70, 10, .2],
      [.42, [40, 420], 14, -10, [200, S, 0], [-214, S + 26, 26], [230, 620], -70, 90, 1],
      [.48, [44, 424], 10, -12, [204, S, 0], [-216, S + 26, 26], [200, 820], -70, 150, 1],
      [.56, [44, 426], 6, -12, [204, S, 0], [-216, S + 26, 26], [110, 920], -70, 205, 1],
      [.78, [44, 426], 6, -12, [204, S, 0], [-216, S + 26, 26], [100, 910], -70, 208, 1],
      [1.1, [-10, 455], 6, -4, [110, S, 0], [-130, S, 0], [130, 560], -70, 150, 1]]},
    // Power: wound back with the blade behind, then swept flat round the front, passing away behind on the far side.
    power: {end: 1.75, hit: [.74, .9], chain: 1.3, step: [1, .66, .88], n: 32, keys: [
      [.5, [-58, 440], -14, 8, [112, S, 0], [-146, S, 0], [-110, 640], -70, 272, 1],
      [.66, [-70, 432], -18, 10, [114, S + 8, -8], [-150, S, 0], [-130, 650], -70, 282, .7],
      [.76, [16, 410], 14, -6, [180, S, 0], [-190, S + 20, 20], [140, 600], -70, 160, .1],
      [.84, [50, 400], 24, -12, [220, S, 0], [-226, S + 30, 30], [220, 590], -70, 92, 1],
      [.96, [56, 396], 26, -14, [224, S, 0], [-230, S + 32, 32], [130, 600], -70, 62, -.6],
      [1.3, [58, 394], 27, -14, [226, S, 0], [-232, S + 32, 32], [110, 600], -70, 70, -.8],
      [1.75, [-10, 455], 6, -4, [110, S, 0], [-130, S, 0], [130, 560], -70, 150, 1]]}});
  // Each melee weapon its own way. One hand: dagger, sabre, axe, mace. Both hands: spear, hammer (the far hand a number: that far down the haft from the near one).
  const ONE = {upper: -6, elbow: 14}, UP = {upper: 40, elbow: 100};
  // Dagger: held low and forward, quick; light: a short stab from the hip, then a blow from above; power: a deep lunge rising into the body.
  PE.WeaponMoves.dagger = K({name: 'dagger', doing: ['Stab', 'Drive down'],
    shapes: {light: {kind: 'thrust', far: 1.1, thick: .14}, power: {kind: 'sweep', far: 1.1, spread: 30}},
    guard: [[-6, 452], 8, -4, [110, S, 0], [-120, S, 0], [170, 600], UP, 80, 1],
    gather: [[-12, 452], 6, -4, [110, S, 0], [-120, S, 0], [90, 610], UP, 95, 1],
    light: {end: .7, hit: [.3, .37], chain: .5, step: [.4, .22, .34], n: 9, keys: [
      [.24, [-18, 450], 4, -2, [104, S, 0], [-126, S, 0], [70, 620], UP, 92, 1],
      [.33, [28, 440], 20, -8, [180, S, 0], [-160, S + 14, 14], [320, 650], {upper: -20, elbow: 10}, 90, 1],
      [.5, [28, 440], 20, -8, [180, S, 0], [-160, S + 14, 14], [300, 646], {upper: -20, elbow: 10}, 90, 1],
      [.7, [-6, 452], 8, -4, [110, S, 0], [-120, S, 0], [170, 600], UP, 80, 1]]},
    // Light 2: a quick blow from above, the point driven down and forward (the dagger's commonest stab, from above).
    light2: {end: .8, hit: [.34, .42], chain: .58, step: [.4, .24, .38], n: 9, gather: [[10, 456], 6, 0, [130, S, 0], [-130, S, 0], [170, 860], UP, 200, 1], keys: [
      [.28, [8, 458], 2, 4, [130, S, 0], [-132, S, 0], [180, 930], UP, 210, 1],
      [.38, [36, 432], 20, -10, [196, S, 0], [-176, S + 18, 18], [290, 610], {upper: -20, elbow: 10}, 40, 1],
      [.58, [36, 432], 20, -10, [196, S, 0], [-176, S + 18, 18], [280, 600], {upper: -20, elbow: 10}, 36, 1],
      [.8, [-6, 452], 8, -4, [110, S, 0], [-120, S, 0], [170, 600], UP, 80, 1]]},
    // Power: a deep lunge, the point coming up from below into the body.
    power: {end: 1.1, hit: [.52, .62], chain: .8, step: [1.1, .3, .56], n: 16, keys: [
      [.36, [-24, 440], 10, -2, [104, S, 0], [-140, S, 0], [40, 460], UP, 110, 1],
      [.48, [-20, 436], 12, -2, [110, S, 0], [-146, S, 0], [30, 450], UP, 112, 1],
      [.6, [60, 396], 30, -14, [250, S, 0], [-226, S + 30, 30], [340, 690], {upper: -24, elbow: 8}, 118, 1],
      [.8, [60, 396], 30, -14, [250, S, 0], [-226, S + 30, 30], [330, 686], {upper: -24, elbow: 8}, 118, 1],
      [1.1, [-6, 452], 8, -4, [110, S, 0], [-120, S, 0], [170, 600], UP, 80, 1]]}});
  // Sabre: light: a cut to the head from high down across the front, then a cut to the flank, then a cut to the chest with a lunge; power: a cut that wheels right round the head and comes in flat.
  PE.WeaponMoves.sabre = K({name: 'sabre', doing: ['Cut', 'Moulinet'],
    shapes: {light: {kind: 'sweep', far: 1.05, spread: 50}, power: {kind: 'sweep', far: 1.1, spread: 130}},
    guard: [[-6, 458], 4, -2, [100, S, 0], [-124, S, 0], [160, 640], {upper: -40, elbow: 60}, 120, 1],
    gather: [[-14, 458], 0, 0, [100, S, 0], [-124, S, 0], [60, 860], {upper: -40, elbow: 60}, 200, 1],
    light: {end: .95, hit: [.42, .5], chain: .7, step: [.5, .3, .45], n: 12, keys: [
      [.34, [-20, 460], -4, 2, [100, S, 0], [-128, S, 0], [-10, 900], {upper: -40, elbow: 60}, 230, 1],
      [.44, [16, 448], 12, -6, [160, S, 0], [-150, S + 10, 10], [240, 760], {upper: -60, elbow: 30}, 120, 1],
      [.52, [26, 440], 18, -8, [176, S, 0], [-160, S + 14, 14], [230, 520], {upper: -60, elbow: 30}, 40, 1],
      [.7, [26, 440], 18, -8, [176, S, 0], [-160, S + 14, 14], [220, 510], {upper: -60, elbow: 30}, 36, 1],
      [.95, [-6, 458], 4, -2, [100, S, 0], [-124, S, 0], [160, 640], {upper: -40, elbow: 60}, 120, 1]]},
    // Light 2: a cut to the flank: turned back across the chest, then drawn flat round the front the other way.
    light2: {end: .95, hit: [.38, .48], chain: .7, step: [.5, .26, .44], n: 12, gather: [[20, 446], 14, -6, [176, S, 0], [-160, S + 14, 14], [90, 700], {upper: -60, elbow: 30}, 255, -.8], keys: [
      [.3, [10, 448], 10, -4, [170, S, 0], [-156, S + 12, 12], [40, 720], {upper: -60, elbow: 30}, 272, -.9],
      [.4, [30, 440], 18, -8, [186, S, 0], [-166, S + 14, 14], [250, 700], {upper: -60, elbow: 30}, 120, .2],
      [.48, [34, 436], 20, -8, [190, S, 0], [-170, S + 16, 16], [250, 690], {upper: -60, elbow: 30}, 88, 1],
      [.7, [34, 436], 20, -8, [190, S, 0], [-170, S + 16, 16], [200, 680], {upper: -60, elbow: 30}, 66, -.6],
      [.95, [-6, 458], 4, -2, [100, S, 0], [-124, S, 0], [160, 640], {upper: -40, elbow: 60}, 120, 1]]},
    // Light 3: a cut to the chest with a lunge, the point straight out.
    light3: {end: 1.0, hit: [.38, .48], chain: .72, step: [.8, .26, .44], n: 13, gather: [[0, 450], 8, -2, [130, S, 0], [-140, S, 0], [110, 680], {upper: -40, elbow: 60}, 100, 1], keys: [
      [.3, [-10, 452], 4, 0, [120, S, 0], [-140, S, 0], [80, 690], {upper: -40, elbow: 60}, 96, 1],
      [.42, [56, 400], 30, -14, [240, S, 0], [-220, S + 30, 30], [370, 690], {upper: -70, elbow: 10}, 92, 1],
      [.72, [56, 400], 30, -14, [240, S, 0], [-220, S + 30, 30], [360, 686], {upper: -70, elbow: 10}, 92, 1],
      [1.0, [-6, 458], 4, -2, [100, S, 0], [-124, S, 0], [160, 640], {upper: -40, elbow: 60}, 120, 1]]},
    power: {end: 1.4, hit: [.7, .82], chain: 1.06, step: [.8, .5, .74], n: 20, keys: [
      [.36, [-14, 460], 0, 0, [100, S, 0], [-124, S, 0], [120, 900], {upper: -40, elbow: 60}, 160, 1],
      [.5, [-24, 460], -6, 4, [100, S, 0], [-130, S, 0], [-40, 880], {upper: -40, elbow: 60}, 250, .4],
      [.62, [-20, 456], -4, 2, [104, S, 0], [-130, S, 0], [-60, 720], {upper: -40, elbow: 60}, 290, -.4],
      [.74, [30, 436], 18, -8, [180, S, 0], [-170, S + 14, 14], [240, 680], {upper: -60, elbow: 30}, 96, 1],
      [.84, [34, 432], 20, -8, [184, S, 0], [-172, S + 16, 16], [180, 660], {upper: -60, elbow: 30}, 70, -.6],
      [1.06, [34, 432], 20, -8, [184, S, 0], [-172, S + 16, 16], [150, 650], {upper: -60, elbow: 30}, 72, -.8],
      [1.4, [-6, 458], 4, -2, [100, S, 0], [-124, S, 0], [160, 640], {upper: -40, elbow: 60}, 120, 1]]}});
  // Spear, both hands, the back hand far down the shaft: light: a thrust, then a thrust rising from a low guard; power: lifted high by the head, the point above, and driven down in a lunge.
  PE.WeaponMoves.spear = K({name: 'spear', two: true, doing: ['Thrust', 'Lunge'],
    shapes: {light: {kind: 'thrust', far: 1.05, thick: .1}, power: {kind: 'thrust', far: 1.15, thick: .12}},
    guard: [[-14, 452], 6, -4, [120, S, 0], [-140, S, 0], [190, 620], -250, 104, 1],
    block: [[-20, 452], 2, -2, [116, S, 0], [-144, S, 0], [170, 720], -250, 140, 1],
    gather: [[-26, 452], 4, -2, [116, S, 0], [-146, S, 0], [120, 626], -250, 100, 1],
    light: {end: .9, hit: [.38, .46], chain: .66, step: [.4, .26, .42], n: 13, keys: [
      [.3, [-30, 452], 2, -2, [114, S, 0], [-148, S, 0], [90, 630], -250, 98, 1],
      [.42, [30, 438], 18, -8, [190, S, 0], [-170, S + 14, 14], [370, 660], -200, 94, 1],
      [.66, [30, 438], 18, -8, [190, S, 0], [-170, S + 14, 14], [360, 658], -200, 94, 1],
      [.9, [-14, 452], 6, -4, [120, S, 0], [-140, S, 0], [190, 620], -250, 104, 1]]},
    // Light 2: from a low guard, the point up at the face, a thrust rising from below.
    light2: {end: .95, hit: [.4, .48], chain: .7, step: [.5, .28, .44], n: 13, gather: [[-20, 430], 14, -6, [140, S, 0], [-160, S + 10, 10], [140, 470], -250, 108, 1], keys: [
      [.3, [-26, 426], 16, -6, [136, S, 0], [-164, S + 10, 10], [100, 470], -250, 110, 1],
      [.44, [40, 420], 22, -10, [210, S, 0], [-190, S + 20, 20], [370, 600], -190, 100, 1],
      [.7, [40, 420], 22, -10, [210, S, 0], [-190, S + 20, 20], [360, 598], -190, 100, 1],
      [.95, [-14, 452], 6, -4, [120, S, 0], [-140, S, 0], [190, 620], -250, 104, 1]]},
    // Power: the spear lifted high by the head, the point forward and above, then driven down and forward in a long lunge.
    power: {end: 1.4, hit: [.72, .82], chain: 1.06, step: [1.2, .56, .8], n: 24, keys: [
      [.44, [-40, 450], -4, 2, [110, S, 0], [-160, S, 0], [60, 830], -250, 70, 1],
      [.6, [-44, 448], -6, 2, [110, S, 0], [-164, S, 0], [40, 840], -250, 70, 1],
      [.76, [60, 400], 30, -14, [250, S, 0], [-220, S + 30, 30], [430, 660], -180, 84, 1],
      [1.06, [60, 400], 30, -14, [250, S, 0], [-220, S + 30, 30], [420, 656], -180, 84, 1],
      [1.4, [-14, 452], 6, -4, [120, S, 0], [-140, S, 0], [190, 620], -250, 104, 1]]}});
  // Axe, one hand: light: lifted over the shoulder and chopped down on a diagonal; power: the other hand joins it at the end of the haft for an overhead chop with a step.
  PE.WeaponMoves.axe = K({name: 'axe', doing: ['Chop', 'Cleave'],
    shapes: {light: {kind: 'sweep', far: 1.05, spread: 30}, power: {kind: 'sweep', far: 1.1, spread: 24}},
    guard: [[-8, 456], 6, -4, [104, S, 0], [-124, S, 0], [140, 580], ONE, 140, 1],
    gather: [[-16, 458], 0, 2, [104, S, 0], [-124, S, 0], [40, 880], ONE, 210, 1],
    light: {end: 1.05, hit: [.46, .56], chain: .78, step: [.5, .32, .5], n: 16, keys: [
      [.36, [-22, 460], -6, 4, [104, S, 0], [-128, S, 0], [0, 900], ONE, 225, 1],
      [.48, [20, 440], 16, -8, [170, S, 0], [-160, S + 12, 12], [220, 720], ONE, 110, 1],
      [.58, [32, 428], 24, -12, [186, S, 0], [-172, S + 18, 18], [240, 500], ONE, 30, 1],
      [.78, [32, 428], 24, -12, [186, S, 0], [-172, S + 18, 18], [230, 490], ONE, 28, 1],
      [1.05, [-8, 456], 6, -4, [104, S, 0], [-124, S, 0], [140, 580], ONE, 140, 1]]},
    // Light 2: from low where the chop ended, swung back up on the other diagonal, the head coming up across the front.
    light2: {end: 1.0, hit: [.38, .48], chain: .72, step: [.4, .26, .42], n: 15, gather: [[24, 434], 18, -8, [180, S, 0], [-166, S + 14, 14], [140, 470], ONE, 330, -.6], keys: [
      [.3, [10, 438], 14, -6, [170, S, 0], [-160, S + 12, 12], [60, 470], ONE, 315, -.8],
      [.42, [30, 440], 14, -8, [186, S, 0], [-170, S + 14, 14], [230, 720], ONE, 130, -.2],
      [.5, [30, 444], 8, -10, [186, S, 0], [-170, S + 14, 14], [180, 880], ONE, 172, 1],
      [.72, [30, 444], 8, -10, [186, S, 0], [-170, S + 14, 14], [170, 870], ONE, 170, 1],
      [1.0, [-8, 456], 6, -4, [104, S, 0], [-124, S, 0], [140, 580], ONE, 140, 1]]},
    power: {end: 1.6, hit: [.84, .94], chain: 1.2, step: [.9, .6, .88], n: 28, keys: [
      [.5, [-30, 470], -10, 8, [100, S, 0], [-132, S, 0], [20, 960], -90, 200, 1],
      [.72, [-34, 474], -12, 10, [100, S, 0], [-136, S, 0], [-10, 970], -90, 215, 1],
      [.86, [30, 420], 20, -8, [190, S, 0], [-180, S + 20, 20], [230, 720], -90, 100, 1],
      [.96, [50, 392], 30, -14, [210, S, 0], [-200, S + 30, 30], [240, 470], -90, 20, 1],
      [1.2, [50, 392], 30, -14, [210, S, 0], [-200, S + 30, 30], [236, 460], -90, 18, 1],
      [1.6, [-8, 456], 6, -4, [104, S, 0], [-124, S, 0], [140, 580], ONE, 140, 1]]}});
  // Mace, one hand: light: a short hard blow over the top; power: swung low behind and brought up from underneath.
  PE.WeaponMoves.mace = K({name: 'mace', doing: ['Bash', 'Upswing'],
    shapes: {light: {kind: 'sweep', far: 1.05, spread: 34}, power: {kind: 'sweep', far: 1.1, spread: 60}},
    guard: [[-8, 456], 6, -4, [104, S, 0], [-124, S, 0], [150, 620], ONE, 150, 1],
    gather: [[-14, 458], 2, 0, [104, S, 0], [-124, S, 0], [90, 820], ONE, 190, 1],
    light: {end: .95, hit: [.4, .5], chain: .7, step: [.4, .26, .44], n: 15, keys: [
      [.3, [-18, 460], -2, 2, [104, S, 0], [-126, S, 0], [70, 880], ONE, 200, 1],
      [.42, [24, 440], 16, -8, [170, S, 0], [-160, S + 12, 12], [250, 680], ONE, 100, 1],
      [.52, [28, 434], 20, -10, [176, S, 0], [-166, S + 14, 14], [240, 560], ONE, 60, 1],
      [.7, [28, 434], 20, -10, [176, S, 0], [-166, S + 14, 14], [234, 556], ONE, 58, 1],
      [.95, [-8, 456], 6, -4, [104, S, 0], [-124, S, 0], [150, 620], ONE, 150, 1]]},
    // Light 2: a backhand blow: turned back across the chest, then swung flat round the front.
    light2: {end: .95, hit: [.38, .48], chain: .7, step: [.4, .26, .44], n: 14, gather: [[22, 438], 16, -8, [176, S, 0], [-164, S + 14, 14], [90, 660], ONE, 290, -.8], keys: [
      [.3, [12, 440], 12, -6, [170, S, 0], [-160, S + 12, 12], [40, 670], ONE, 280, -.9],
      [.4, [30, 436], 18, -8, [186, S, 0], [-170, S + 14, 14], [250, 680], ONE, 110, .3],
      [.48, [32, 434], 20, -8, [188, S, 0], [-172, S + 14, 14], [236, 672], ONE, 84, 1],
      [.7, [32, 434], 20, -8, [188, S, 0], [-172, S + 14, 14], [190, 660], ONE, 62, -.6],
      [.95, [-8, 456], 6, -4, [104, S, 0], [-124, S, 0], [150, 620], ONE, 150, 1]]},
    power: {end: 1.45, hit: [.74, .86], chain: 1.1, step: [.7, .5, .8], n: 26, keys: [
      [.42, [-30, 440], 4, 4, [104, S, 0], [-140, S, 0], [-90, 440], ONE, 330, 1],
      [.6, [-36, 432], 8, 4, [104, S, 0], [-146, S, 0], [-120, 420], ONE, 340, 1],
      [.76, [20, 430], 12, -4, [170, S, 0], [-160, S + 12, 12], [190, 520], ONE, 70, 1],
      [.88, [36, 446], 4, -12, [180, S, 0], [-168, S + 14, 14], [230, 860], ONE, 150, 1],
      [1.1, [36, 446], 4, -12, [180, S, 0], [-168, S + 14, 14], [220, 860], ONE, 152, 1],
      [1.45, [-8, 456], 6, -4, [104, S, 0], [-124, S, 0], [150, 620], ONE, 150, 1]]}});
  // Hammer, both hands at the end of the haft: light: wound back over the shoulder and swung flat round the front; power: lifted right up over the head and brought straight down onto the ground.
  PE.WeaponMoves.hammer = K({name: 'hammer', two: true, doing: ['Swing', 'Smash'],
    shapes: {light: {kind: 'sweep', far: 1.05, spread: 80}, power: {kind: 'cone', far: 1.2, spread: 35}},
    guard: [[-12, 452], 6, -4, [112, S, 0], [-132, S, 0], [120, 540], -60, 150, 1],
    gather: [[-24, 452], 0, 0, [110, S, 0], [-136, S, 0], [20, 760], -60, 230, 1],
    light: {end: 1.35, hit: [.76, .88], chain: 1.0, step: [.6, .5, .76], n: 22, keys: [
      [.46, [-50, 446], -10, 6, [112, S, 0], [-146, S, 0], [-90, 680], -60, 268, 1],
      [.6, [-56, 442], -12, 8, [114, S + 6, -6], [-150, S, 0], [-110, 680], -60, 276, .6],
      [.72, [20, 420], 14, -6, [180, S, 0], [-180, S + 18, 18], [170, 640], -60, 120, .1],
      [.82, [44, 410], 20, -10, [210, S, 0], [-206, S + 24, 24], [220, 620], -60, 90, 1],
      [1.0, [50, 406], 22, -12, [214, S, 0], [-210, S + 26, 26], [140, 620], -60, 60, -.7],
      [1.35, [-12, 452], 6, -4, [112, S, 0], [-132, S, 0], [120, 540], -60, 150, 1]]},
    // Light 2: the hammer is never stopped: the first swing carries on round, up behind the head and over, and comes flat round the front again the same way.
    light2: {end: 1.15, hit: [.48, .6], chain: .82, step: [.6, .3, .52], n: 22, gather: [[30, 420], 10, -4, [200, S, 0], [-200, S + 20, 20], [40, 920], -60, 225, -.3], keys: [
      [.32, [-30, 440], -6, 4, [150, S, 0], [-170, S + 10, 10], [-90, 700], -60, 274, .5],
      [.44, [20, 420], 14, -6, [190, S, 0], [-196, S + 18, 18], [170, 640], -60, 120, .1],
      [.54, [44, 410], 20, -10, [214, S, 0], [-208, S + 24, 24], [220, 620], -60, 90, 1],
      [.82, [50, 406], 22, -12, [218, S, 0], [-212, S + 26, 26], [140, 620], -60, 60, -.7],
      [1.15, [-12, 452], 6, -4, [112, S, 0], [-132, S, 0], [120, 540], -60, 150, 1]]},
    power: {end: 1.9, hit: [1.02, 1.12], chain: 1.46, step: [.6, .78, 1.02], n: 38, keys: [
      [.56, [-30, 470], -10, 10, [104, S, 0], [-140, S, 0], [-20, 980], -60, 200, 1],
      [.86, [-34, 476], -14, 12, [104, S + 8, 0], [-144, S, 0], [-40, 990], -60, 210, 1],
      [.98, [20, 430], 16, -6, [180, S, 0], [-190, S + 20, 20], [170, 800], -60, 120, 1],
      [1.08, [44, 370], 34, -16, [214, S, 0], [-224, S + 40, 40], [230, 420], -60, 14, 1],
      [1.46, [44, 370], 34, -16, [214, S, 0], [-224, S + 40, 40], [226, 410], -60, 12, 1],
      [1.9, [-12, 452], 6, -4, [112, S, 0], [-132, S, 0], [120, 540], -60, 150, 1]]}});
  PE.WeaponMoves.staff = K({name: 'staff', reach: 7, shot: 'bolt', speed: 16, first: true, muzzle: 'mid', doing: ['Cast', 'Slam'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .06}, power: {kind: 'around', far: .45}},
    guard: [[-6, 460], 2, -2, ST, BK, [110, 560], {upper: -6, elbow: 14}, 180, 1],
    gather: [[-8, 462], 0, 4, ST, BK, [90, 680], {upper: -10, elbow: 20}, 180, 1, {glow: .3}],
    // Light: the staff raised to the sky in both hands, its head shining, and the bolt flies from it; it stays up a moment and comes down to the guard,
    // never swung forward.
    light: {end: 1.3, hit: [.56, .6], chain: .96, step: [0, 0, 0], n: 14, keys: [
      [.4, [-10, 470], -6, 12, [90, S, 0], [-112, S, 0], [40, 900], -90, 182, 1, {glow: 1}],
      [.56, [-10, 472], -6, 12, [90, S, 0], [-112, S, 0], [44, 910], -90, 180, 1, {glow: 1}],
      [.66, [-12, 470], -8, 10, [90, S, 0], [-112, S, 0], [36, 916], -90, 178, 1, {glow: .5}],
      [.96, [-10, 468], -4, 8, [90, S, 0], [-112, S, 0], [40, 880], -90, 180, 1],
      [1.3, [-6, 460], 2, -2, ST, BK, [110, 560], {upper: -6, elbow: 14}, 180, 1]]},
    // Power: raised high in both hands, held, then slammed down on the ground: everything round you is hit.
    power: {end: 1.8, hit: [.9, .98], chain: 1.36, step: [0, .8, .9], n: 26, shot: 'quake', first: false, keys: [
      [.5, [-8, 474], -4, 12, [90, S, 0], [-110, S, 0], [40, 1000], -70, 180, 1, {glow: .8}],
      [.8, [-6, 482], -6, 14, [86, S + 8, 0], [-104, S + 8, 0], [44, 1012], -70, 180, 1, {glow: 1}],
      [.92, [22, 384], 22, -8, [160, S, 0], [-180, S + 30, 30], [170, 520], -70, 180, 1, {glow: .4}],
      [1.36, [22, 384], 22, -8, [160, S, 0], [-180, S + 30, 30], [170, 520], -70, 180, 1],
      [1.8, [-6, 460], 2, -2, ST, BK, [110, 560], {upper: -6, elbow: 14}, 180, 1]]}});
  PE.WeaponMoves.wand = K({name: 'wand', reach: 7, shot: 'spark', speed: 24, first: true, doing: ['Cast', 'Burst'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .05}, power: {kind: 'burst', at: .9, far: .16}},
    guard: [[-10, 460], 3, -2, ST, BK, [120, 580], {upper: -8, elbow: 16}, 120, 1],
    gather: [[-12, 460], 0, 0, ST, BK, [60, 700], {upper: -8, elbow: 16}, 170, 1],
    // Light: a flick from by the shoulder to pointing straight ahead; a spark flies.
    light: {end: .8, hit: [.38, .44], chain: .6, step: [.2, .3, .4], n: 8, keys: [
      [.3, [-18, 462], -4, 2, ST, BK, [-10, 770], {upper: -8, elbow: 16}, 200, 1],
      [.4, [10, 452], 8, -4, [130, S, 0], [-130, S, 0], [270, 720], {upper: -14, elbow: 10}, 88, 1, {glow: 1}],
      [.6, [10, 452], 8, -4, [130, S, 0], [-130, S, 0], [262, 716], {upper: -14, elbow: 10}, 92, 1],
      [.8, [-10, 460], 3, -2, ST, BK, [120, 580], {upper: -8, elbow: 16}, 120, 1]]},
    // Power: a circle drawn in the air, then a hard point: the spark bursts where it lands.
    power: {end: 1.3, hit: [.8, .86], chain: 1.0, step: [.3, .7, .8], n: 16, first: false, keys: [
      [.4, [-10, 462], 0, 2, ST, BK, [60, 860], {upper: -8, elbow: 16}, 160, 1, {glow: .5}],
      [.55, [-6, 462], 0, 2, ST, BK, [170, 880], {upper: -8, elbow: 16}, 120, 1, {glow: .7}],
      [.68, [-6, 460], 2, 0, ST, BK, [170, 700], {upper: -8, elbow: 16}, 70, 1, {glow: .9}],
      [.8, [20, 448], 12, -6, [150, S, 0], [-140, S + 10, 10], [280, 724], {upper: -20, elbow: 8}, 88, 1, {glow: 1}],
      [1.0, [20, 448], 12, -6, [150, S, 0], [-140, S + 10, 10], [276, 720], {upper: -20, elbow: 8}, 90, 1],
      [1.3, [-10, 460], 3, -2, ST, BK, [120, 580], {upper: -8, elbow: 16}, 120, 1]]}});
  PE.WeaponMoves.bow = K({name: 'bow', reach: 10, shot: 'arrow', speed: 30, first: true, muzzle: 'mid', doing: ['Shoot', 'Full draw'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .04}, power: {kind: 'thrust', far: 1.3, thick: .04}},
    guard: [[-8, 460], 2, -2, ST, BK, [70, 500], {upper: -6, elbow: 14}, 140, 1],
    gather: [[0, 500], 0, 0, [60, S, 0], [-60, S, 0], [170, 660], [120, 660], 175, 1, {nock: 1}],
    // The pose: standing up straight side on, feet a little apart, the bow arm straight out at the shoulder,
    // the string hand drawn to the face with its elbow back at shoulder height.
    light: {end: 1.2, hit: [.66, .7], chain: .92, step: [0, 0, 0], n: 14, keys: [
      [.32, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [230, 716], [170, 716], 180, 1, {nock: 1, pull: .15}],
      [.6, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [272, 726], [6, 762], 180, 1, {nock: 1, pull: 1}],
      [.68, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [274, 726], [-34, 768], 180, 1],
      [.92, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [270, 724], [-24, 756], 180, 1],
      [1.2, [-8, 460], 2, -2, ST, BK, [70, 500], {upper: -6, elbow: 14}, 140, 1]]},
    // Power: the same stance, a long full draw held while it settles, then loosed: it flies further and hits harder.
    power: {end: 1.8, hit: [1.22, 1.26], chain: 1.5, step: [0, 0, 0], n: 28, keys: [
      [.4, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [230, 716], [170, 716], 180, 1, {nock: 1, pull: .15}],
      [.8, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [274, 728], [-2, 764], 180, 1, {nock: 1, pull: 1.1}],
      [1.18, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [275, 729], [-6, 765], 180, 1, {nock: 1, pull: 1.15}],
      [1.26, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [276, 728], [-44, 770], 180, 1],
      [1.5, [0, 502], 0, 0, [60, S, 0], [-60, S, 0], [270, 724], [-28, 756], 180, 1],
      [1.8, [-8, 460], 2, -2, ST, BK, [70, 500], {upper: -6, elbow: 14}, 140, 1]]}});
  PE.WeaponMoves.pistol = K({name: 'pistol', reach: 11, shot: 'laser', first: true, doing: ['Shoot', 'Bang bang'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .03}, power: {kind: 'thrust', far: 1, thick: .03}},
    // The pose: standing up straight, feet close, the arm held out level at the shoulder, the other arm down.
    guard: [[0, 500], 0, 0, [34, S, 0], [-34, S, 0], [150, 560], {upper: -4, elbow: 8}, 120, 1],
    gather: [[0, 500], 0, 0, [34, S, 0], [-34, S, 0], [240, 702], {upper: -4, elbow: 8}, 96, 1],
    // Light: the arm straight out at shoulder height and fired, the hand kicking up with it, then level again.
    light: {end: .7, hit: [.22, .26], chain: .44, step: [0, 0, 0], n: 9, keys: [
      [.2, [0, 502], 0, 0, [34, S, 0], [-34, S, 0], [262, 712], {upper: -4, elbow: 8}, 90, 1],
      [.27, [-6, 502], -2, 2, [34, S, 0], [-34, S, 0], [250, 744], {upper: -4, elbow: 8}, 106, 1],
      [.44, [0, 502], 0, 0, [34, S, 0], [-34, S, 0], [262, 712], {upper: -4, elbow: 8}, 90, 1],
      [.7, [0, 500], 0, 0, [34, S, 0], [-34, S, 0], [150, 560], {upper: -4, elbow: 8}, 120, 1]]},
    // Power: the same stance, bang bang: two shots, each with its kick.
    power: {end: 1.2, hits: [[.3, .33], [.58, .61]], chain: .9, step: [0, 0, 0], n: 11, keys: [
      [.28, [0, 502], 0, 0, [34, S, 0], [-34, S, 0], [262, 712], {upper: -4, elbow: 8}, 90, 1],
      [.35, [-6, 502], -2, 2, [34, S, 0], [-34, S, 0], [250, 744], {upper: -4, elbow: 8}, 106, 1],
      [.56, [0, 502], 0, 0, [34, S, 0], [-34, S, 0], [262, 712], {upper: -4, elbow: 8}, 90, 1],
      [.63, [-6, 502], -2, 2, [34, S, 0], [-34, S, 0], [250, 744], {upper: -4, elbow: 8}, 106, 1],
      [.9, [0, 502], 0, 0, [34, S, 0], [-34, S, 0], [262, 712], {upper: -4, elbow: 8}, 91, 1],
      [1.2, [0, 500], 0, 0, [34, S, 0], [-34, S, 0], [150, 560], {upper: -4, elbow: 8}, 120, 1]]}});
  PE.WeaponMoves.rifle = K({name: 'rifle', two: true, reach: 14, shot: 'bullet', first: true, doing: ['Bang bang', 'Kneel and fire'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .03}, power: {kind: 'thrust', far: 1.3, thick: .03}},
    guard: [[-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1],
    gather: [[0, 496], 4, -4, [70, S, 0], [-80, S, 0], [176, 710], 110, 92, 1],
    // Light: standing up straight like the archer, shouldered, bang, the kick into the shoulder, bang again.
    light: {end: 1.05, hits: [[.2, .23], [.52, .55]], chain: .82, step: [0, 0, 0], n: 12, keys: [
      [.18, [0, 496], 4, -4, [70, S, 0], [-80, S, 0], [176, 712], 110, 90, 1],
      [.26, [-12, 498], 0, -2, [70, S, 0], [-80, S, 0], [158, 734], 110, 100, 1],
      [.48, [0, 496], 4, -4, [70, S, 0], [-80, S, 0], [176, 712], 110, 90, 1],
      [.58, [-12, 498], 0, -2, [70, S, 0], [-80, S, 0], [158, 734], 110, 100, 1],
      [.82, [0, 496], 4, -4, [70, S, 0], [-80, S, 0], [176, 712], 110, 91, 1],
      [1.05, [-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1]]},
    // Power: down on one knee, a steady aim, one hard shot.
    power: {end: 1.7, hit: [.86, .9], chain: 1.3, step: [0, 0, 0], n: 30, keys: [
      [.5, [-20, 300], 18, -8, [120, S, 0], [-150, S + 10, 80], [150, 530], 110, 92, 1],
      [.84, [-20, 298], 20, -8, [120, S, 0], [-150, S + 10, 80], [154, 528], 110, 90, 1],
      [.94, [-34, 302], 14, -6, [120, S, 0], [-150, S + 10, 80], [134, 552], 110, 102, 1],
      [1.3, [-20, 298], 20, -8, [120, S, 0], [-150, S + 10, 80], [152, 528], 110, 91, 1],
      [1.7, [-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1]]}});
  // The next kinds, each a base to reskin.
  const RF = [[0, 496], 4, -4, [70, S, 0], [-80, S, 0]], KICK = [[-12, 498], 0, -2, [70, S, 0], [-80, S, 0]];
  // Crossbow: shouldered like the rifle; one bolt, then lowered and spanned again (the bolt shows only while one is loaded: nock). Power: down on one knee for a long aimed shot.
  PE.WeaponMoves.crossbow = K({name: 'crossbow', two: true, reach: 12, shot: 'arrow', speed: 40, first: true, doing: ['Shoot and span', 'Aimed shot'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .03}, power: {kind: 'thrust', far: 1.3, thick: .03}},
    guard: [[-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1, {nock: 1}],
    gather: [...RF, [176, 710], 110, 92, 1, {nock: 1}],
    light: {end: 1.6, hit: [.24, .27], chain: 1.4, step: [0, 0, 0], n: 16, keys: [
      [.22, ...RF, [176, 712], 110, 90, 1, {nock: 1}],
      [.3, ...KICK, [166, 722], 110, 95, 1],
      [.56, [0, 470], 22, 6, [90, S, 0], [-90, S, 0], [180, 520], 110, 20, 1],
      [.9, [0, 466], 24, 8, [90, S, 0], [-90, S, 0], [180, 520], {upper: 10, elbow: 110}, 20, 1],
      [1.1, [0, 466], 24, 8, [90, S, 0], [-90, S, 0], [180, 520], {upper: 30, elbow: 50}, 20, 1, {nock: 1}],
      [1.4, ...RF, [176, 712], 110, 90, 1, {nock: 1}],
      [1.6, [-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1, {nock: 1}]]},
    power: {end: 2.2, hit: [.9, .94], chain: 1.9, step: [0, 0, 0], n: 30, keys: [
      [.5, [-20, 300], 18, -8, [120, S, 0], [-150, S + 10, 80], [150, 530], 110, 92, 1, {nock: 1}],
      [.88, [-20, 298], 20, -8, [120, S, 0], [-150, S + 10, 80], [154, 528], 110, 90, 1, {nock: 1}],
      [.98, [-30, 302], 14, -6, [120, S, 0], [-150, S + 10, 80], [140, 544], 110, 97, 1],
      [1.3, [-10, 300], 30, 8, [120, S, 0], [-150, S + 10, 80], [160, 400], {upper: 20, elbow: 100}, 30, 1],
      [1.7, [-10, 300], 30, 8, [120, S, 0], [-150, S + 10, 80], [160, 400], {upper: 30, elbow: 50}, 30, 1, {nock: 1}],
      [2.2, [-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1, {nock: 1}]]}});
  // Flamethrower: held at the hip in both hands; light: a burst of flame; power: a long stream swept from high to low and back. Everything in the cone burns, a little each puff.
  PE.WeaponMoves.flamer = K({name: 'flamer', two: true, reach: 5.5, shot: 'flame', speed: 9, first: false, doing: ['Burst', 'Sweep the flame'],
    shapes: {light: {kind: 'cone', far: 1, spread: 18}, power: {kind: 'cone', far: 1, spread: 30}},
    guard: [[-8, 460], 4, -2, ST, BK, [120, 540], 160, 100, 1],
    gather: [[0, 466], 10, -4, [104, S, 0], [-116, S, 0], [150, 556], 160, 94, 1],
    light: {end: 1.0, hits: [[0.20, 0.21], [0.27, 0.28], [0.34, 0.35], [0.41, 0.42], [0.48, 0.49], [0.55, 0.56], [0.62, 0.63]], chain: .8, step: [0, 0, 0], n: 3, keys: [
      [.2, [0, 466], 10, -4, [104, S, 0], [-116, S, 0], [156, 560], 160, 94, 1],
      [.42, [-4, 466], 8, -4, [104, S, 0], [-116, S, 0], [150, 566], 160, 91, 1],
      [.66, [0, 466], 10, -4, [104, S, 0], [-116, S, 0], [156, 560], 160, 95, 1],
      [1.0, [-8, 460], 4, -2, ST, BK, [120, 540], 160, 100, 1]]},
    power: {end: 1.8, hits: [[0.30, 0.31], [0.38, 0.39], [0.46, 0.47], [0.54, 0.55], [0.62, 0.63], [0.70, 0.71], [0.78, 0.79], [0.86, 0.87], [0.94, 0.95], [1.02, 1.03], [1.10, 1.11], [1.18, 1.19], [1.26, 1.27]], chain: 1.5, step: [0, 0, 0], n: 3, keys: [
      [.3, [0, 466], 10, -4, [110, S, 0], [-120, S, 0], [156, 590], 160, 110, 1],
      [.8, [6, 456], 16, -6, [116, S, 0], [-124, S, 0], [160, 540], 160, 74, 1],
      [1.3, [0, 466], 10, -4, [110, S, 0], [-120, S, 0], [156, 580], 160, 104, 1],
      [1.8, [-8, 460], 4, -2, ST, BK, [120, 540], 160, 100, 1]]}});
  // Shotgun: shouldered; one blast of shot that spreads (everything in the cone), the kick, and the pump worked by the front hand. Power: two blasts with a pump between.
  PE.WeaponMoves.shotgun = K({name: 'shotgun', two: true, reach: 7, shot: 'pellets', first: false, doing: ['Blast', 'Double blast'],
    shapes: {light: {kind: 'cone', far: 1, spread: 16}, power: {kind: 'cone', far: 1, spread: 20}},
    guard: [[-8, 460], 4, -2, ST, BK, [90, 600], 120, 120, 1],
    gather: [...RF, [176, 710], 120, 92, 1],
    light: {end: 1.1, hit: [.2, .23], chain: .9, step: [0, 0, 0], n: 14, keys: [
      [.18, ...RF, [176, 712], 120, 90, 1],
      [.27, ...KICK, [150, 740], 120, 106, 1],
      [.44, ...RF, [176, 712], 120, 92, 1],
      [.56, ...RF, [176, 712], 60, 92, 1],
      [.68, ...RF, [176, 712], 120, 92, 1],
      [1.1, [-8, 460], 4, -2, ST, BK, [90, 600], 120, 120, 1]]},
    power: {end: 1.5, hits: [[.2, .23], [.72, .75]], chain: 1.3, step: [0, 0, 0], n: 14, keys: [
      [.18, ...RF, [176, 712], 120, 90, 1],
      [.27, ...KICK, [150, 740], 120, 106, 1],
      [.44, ...RF, [176, 712], 60, 92, 1],
      [.56, ...RF, [176, 712], 120, 92, 1],
      [.7, ...RF, [176, 712], 120, 90, 1],
      [.79, ...KICK, [150, 740], 120, 106, 1],
      [.96, ...RF, [176, 712], 60, 92, 1],
      [1.08, ...RF, [176, 712], 120, 92, 1],
      [1.5, [-8, 460], 4, -2, ST, BK, [90, 600], 120, 120, 1]]}});
  // Bo staff: a long plain staff held in the middle in both hands, either end striking. Light: the front end down from above, then the back end swung through and up, then a straight thrust;
  // power: spun round twice like a windmill and brought down.
  PE.WeaponMoves.bo = K({name: 'bo', two: true, doing: ['Strike', 'Windmill'],
    shapes: {light: {kind: 'sweep', far: 1.05, spread: 40}, power: {kind: 'around', far: .9}},
    guard: [[-10, 456], 6, -4, [110, S, 0], [-128, S, 0], [190, 640], -320, 112, 1],
    gather: [[-14, 456], 2, 0, [110, S, 0], [-128, S, 0], [120, 820], -320, 168, 1],
    light: {end: 1.0, hit: [.36, .46], chain: .7, step: [.5, .24, .42], n: 11, keys: [
      [.3, [-16, 458], 0, 2, [110, S, 0], [-130, S, 0], [100, 860], -320, 190, 1],
      [.42, [30, 436], 18, -8, [180, S, 0], [-166, S + 14, 14], [270, 660], -320, 70, 1],
      [.7, [30, 436], 18, -8, [180, S, 0], [-166, S + 14, 14], [262, 650], -320, 66, 1],
      [1.0, [-10, 456], 6, -4, [110, S, 0], [-128, S, 0], [190, 640], -320, 112, 1]]},
    light2: {end: 1.0, hit: [.36, .48], chain: .72, step: [.4, .24, .42], n: 11, gather: [[24, 440], 14, -6, [176, S, 0], [-162, S + 12, 12], [200, 760], -320, 150, 1], keys: [
      [.28, [20, 442], 10, -4, [170, S, 0], [-160, S + 12, 12], [150, 820], -320, 210, 1],
      [.38, [30, 440], 16, -6, [186, S, 0], [-170, S + 14, 14], [200, 720], -320, 262, 1],
      [.48, [36, 436], 18, -8, [190, S, 0], [-174, S + 16, 16], [220, 660], -320, 300, 1],
      [.72, [36, 436], 18, -8, [190, S, 0], [-174, S + 16, 16], [210, 650], -320, 302, 1],
      [1.0, [-10, 456], 6, -4, [110, S, 0], [-128, S, 0], [190, 640], -320, 112, 1]]},
    light3: {end: 1.0, hit: [.36, .46], chain: .72, step: [.8, .24, .42], n: 12, gather: [[0, 450], 8, -2, [130, S, 0], [-140, S, 0], [120, 660], -320, 94, 1], keys: [
      [.28, [-10, 452], 4, 0, [120, S, 0], [-140, S, 0], [90, 664], -320, 92, 1],
      [.4, [56, 404], 28, -14, [240, S, 0], [-220, S + 30, 30], [380, 680], -320, 90, 1],
      [.72, [56, 404], 28, -14, [240, S, 0], [-220, S + 30, 30], [370, 676], -320, 90, 1],
      [1.0, [-10, 456], 6, -4, [110, S, 0], [-128, S, 0], [190, 640], -320, 112, 1]]},
    power: {end: 1.5, hit: [.92, 1.04], chain: 1.16, step: [.5, .8, 1.0], n: 22, keys: [
      [.3, [-14, 460], 2, 0, [110, S, 0], [-128, S, 0], [150, 760], -160, 290, 1],
      [.42, [-14, 460], 2, 0, [110, S, 0], [-128, S, 0], [150, 760], -160, 410, 1],
      [.54, [-14, 460], 2, 0, [110, S, 0], [-128, S, 0], [150, 760], -160, 530, 1],
      [.66, [-14, 460], 2, 0, [110, S, 0], [-128, S, 0], [150, 760], -160, 650, 1],
      [.78, [-14, 460], 2, 0, [110, S, 0], [-128, S, 0], [150, 760], -160, 770, 1],
      [.9, [-14, 462], 0, 2, [110, S, 0], [-130, S, 0], [110, 860], -320, 900, 1],
      [1.0, [34, 430], 20, -8, [186, S, 0], [-172, S + 16, 16], [270, 640], -320, 1000, 1],
      [1.16, [34, 430], 20, -8, [186, S, 0], [-172, S + 16, 16], [262, 630], -320, 1004, 1],
      [1.5, [-10, 456], 6, -4, [110, S, 0], [-128, S, 0], [190, 640], -320, 112, 1]]}});
  // Fists: up at the chin, side on; light: a jab with the lead hand, then a cross with the rear; power: an uppercut. The weapon is what is worn on the lead hand (wraps, a glove, claws).
  PE.WeaponMoves.fists = K({name: 'fists', doing: ['Jab, cross', 'Uppercut'],
    shapes: {light: {kind: 'thrust', far: 1.2, thick: .3}, power: {kind: 'sweep', far: 1.2, spread: 40}},
    guard: [[-8, 458], 8, -4, [100, S, 0], [-112, S, 0], [160, 760], [90, 740], 100, 1],
    gather: [[-10, 458], 8, -4, [100, S, 0], [-112, S, 0], [150, 770], [90, 740], 100, 1],
    light: {end: .55, hit: [.22, .28], chain: .38, step: [.25, .17, .27], n: 6, keys: [
      [.25, [6, 456], 12, -6, [130, S, 0], [-112, S, 0], [360, 770], [90, 740], 92, 1],
      [.36, [-4, 458], 9, -4, [110, S, 0], [-112, S, 0], [200, 765], [90, 740], 98, 1],
      [.55, [-8, 458], 8, -4, [100, S, 0], [-112, S, 0], [160, 760], [90, 740], 100, 1]]},
    light2: {end: .65, hit: [.24, .32], chain: .44, step: [.3, .17, .3], n: 8, gather: [[0, 456], 12, -4, [110, S, 0], [-110, S, 0], [130, 765], [100, 740], 100, 1], keys: [
      [.28, [26, 450], 20, -8, [140, S, 0], [-100, S, 0], [110, 770], [380, 770], 100, 1],
      [.44, [16, 452], 16, -6, [130, S, 0], [-104, S, 0], [130, 765], [240, 760], 100, 1],
      [.65, [-8, 458], 8, -4, [100, S, 0], [-112, S, 0], [160, 760], [90, 740], 100, 1]]},
    power: {end: 1.0, hit: [.38, .48], chain: .74, step: [.3, .26, .42], n: 16, keys: [
      [.3, [-6, 420], 16, 0, [110, S, 0], [-120, S, 0], [140, 560], [90, 730], 150, 1],
      [.42, [20, 470], 0, -12, [130, S, 0], [-112, S, 0], [270, 880], [90, 740], 170, 1],
      [.74, [20, 470], 0, -12, [130, S, 0], [-112, S, 0], [260, 870], [90, 740], 168, 1],
      [1.0, [-8, 458], 8, -4, [100, S, 0], [-112, S, 0], [160, 760], [90, 740], 100, 1]]}});
  // More.
  // Automatic: shouldered; light: a burst of three; power: held, it sprays for as long as the button is down (release: let go after the first, it skips to its end), the muzzle climbing.
  PE.WeaponMoves.auto = K({name: 'auto', two: true, reach: 12, shot: 'bullet', first: true, doing: ['Burst', 'Spray'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .04}, power: {kind: 'thrust', far: 1, thick: .06}},
    guard: [[-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1],
    gather: [...RF, [176, 710], 110, 92, 1],
    light: {end: .95, hits: [[.2, .21], [.28, .29], [.36, .37]], chain: .7, step: [0, 0, 0], n: 5, keys: [
      [.18, ...RF, [176, 712], 110, 90, 1],
      [.24, ...KICK, [170, 718], 110, 93, 1],
      [.3, ...RF, [176, 714], 110, 92, 1],
      [.4, ...KICK, [170, 720], 110, 95, 1],
      [.6, ...RF, [176, 712], 110, 91, 1],
      [.95, [-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1]]},
    power: {end: 2.3, hits: [[0.30, 0.31], [0.38, 0.39], [0.46, 0.47], [0.54, 0.55], [0.62, 0.63], [0.70, 0.71], [0.78, 0.79], [0.86, 0.87], [0.94, 0.95], [1.02, 1.03], [1.10, 1.11], [1.18, 1.19], [1.26, 1.27], [1.34, 1.35], [1.42, 1.43], [1.50, 1.51], [1.58, 1.59], [1.66, 1.67], [1.74, 1.75], [1.82, 1.83], [1.90, 1.91]], release: [.32, 1.95], chain: 2.05, step: [0, 0, 0], n: 4, keys: [
      [.28, ...RF, [176, 712], 110, 90, 1],
      [1.0, ...KICK, [170, 722], 110, 97, 1],
      [1.92, ...KICK, [164, 730], 110, 104, 1],
      [1.95, ...RF, [176, 712], 110, 92, 1],
      [2.3, [-8, 460], 4, -2, ST, BK, [90, 600], 110, 120, 1]]}});
  // Launcher: a tube over the shoulder; light: one rocket that bursts where it lands (blast: how far round it reaches); power: aimed up for a longer, bigger one.
  PE.WeaponMoves.launcher = K({name: 'launcher', two: true, reach: 13, shot: 'rocket', speed: 12, first: true, doing: ['Fire', 'Big shot'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .05}, power: {kind: 'thrust', far: 1.2, thick: .05}},
    // The warhead (nock) is the rocket: it leaves the tube when fired and a new one is pushed in from the front before it is up again.
    guard: [[-8, 460], 4, -2, ST, BK, [120, 560], 150, 108, 1, {nock: 1}],
    gather: [...RF, [150, 708], 150, 92, 1, {nock: 1}],
    light: {end: 1.5, hit: [.3, .32], chain: 1.3, step: [0, 0, 0], n: 22, blast: 1.6, keys: [
      [.28, ...RF, [150, 710], 150, 90, 1, {nock: 1}],
      [.38, [-22, 500], -4, 0, [70, S, 0], [-80, S, 0], [120, 730], 150, 98, 1],
      [.62, ...RF, [140, 640], 150, 104, 1],
      [.9, ...RF, [140, 640], {upper: 80, elbow: 10}, 104, 1],
      [1.02, ...RF, [140, 640], {upper: 80, elbow: 10}, 104, 1, {nock: 1}],
      [1.2, ...RF, [150, 708], 150, 92, 1, {nock: 1}],
      [1.5, [-8, 460], 4, -2, ST, BK, [120, 560], 150, 108, 1, {nock: 1}]]},
    power: {end: 2.1, hit: [.7, .72], chain: 1.8, step: [0, 0, 0], n: 34, blast: 2.4, keys: [
      [.5, [-20, 300], 18, -12, [120, S, 0], [-150, S + 10, 80], [140, 560], 150, 108, 1, {nock: 1}],
      [.68, [-20, 298], 20, -14, [120, S, 0], [-150, S + 10, 80], [140, 560], 150, 110, 1, {nock: 1}],
      [.8, [-34, 304], 12, -10, [120, S, 0], [-150, S + 10, 80], [110, 580], 150, 116, 1],
      [1.2, [-20, 300], 18, -10, [120, S, 0], [-150, S + 10, 80], [130, 520], {upper: 80, elbow: 10}, 104, 1],
      [1.36, [-20, 300], 18, -10, [120, S, 0], [-150, S + 10, 80], [130, 520], {upper: 80, elbow: 10}, 104, 1, {nock: 1}],
      [1.6, [-20, 300], 18, -10, [120, S, 0], [-150, S + 10, 80], [140, 560], 150, 108, 1, {nock: 1}],
      [2.1, [-8, 460], 4, -2, ST, BK, [120, 560], 150, 108, 1, {nock: 1}]]}});
  // Thrown: what is in the hand leaves it (nock: it is there) and a new one is drawn. Light: an overhand throw, then a sidearm one; power: lobbed high, bursting where it lands.
  PE.WeaponMoves.thrown = K({name: 'thrown', reach: 9, shot: 'knife', speed: 22, first: true, doing: ['Throw', 'Lob'],
    shapes: {light: {kind: 'thrust', far: 1, thick: .06}, power: {kind: 'thrust', far: 1, thick: .1}},
    guard: [[-6, 458], 6, -4, [100, S, 0], [-120, S, 0], [140, 600], ONE, 100, 1, {nock: 1}],
    gather: [[-14, 458], 0, 2, [100, S, 0], [-124, S, 0], [40, 830], ONE, 200, 1, {nock: 1}],
    light: {end: .8, hit: [.27, .28], chain: .55, step: [.3, .18, .3], n: 9, keys: [
      [.22, [-18, 460], -4, 4, [100, S, 0], [-126, S, 0], [20, 840], ONE, 210, 1, {nock: 1}],
      [.27, [20, 448], 16, -6, [160, S, 0], [-150, S + 10, 10], [270, 760], ONE, 95, 1, {nock: 1}],
      [.3, [26, 444], 18, -8, [170, S, 0], [-156, S + 12, 12], [290, 700], ONE, 80, 1],
      [.6, [26, 444], 18, -8, [170, S, 0], [-156, S + 12, 12], [270, 640], ONE, 70, 1],
      [.7, [-6, 458], 6, -4, [100, S, 0], [-120, S, 0], [140, 600], ONE, 100, 1, {nock: 1}],
      [.8, [-6, 458], 6, -4, [100, S, 0], [-120, S, 0], [140, 600], ONE, 100, 1, {nock: 1}]]},
    light2: {end: .8, hit: [.28, .29], chain: .55, step: [.3, .18, .3], n: 9, gather: [[-10, 452], 8, -2, [110, S, 0], [-130, S, 0], [-20, 640], ONE, 270, -.6, {nock: 1}], keys: [
      [.22, [-16, 452], 4, 0, [110, S, 0], [-132, S, 0], [-40, 640], ONE, 275, -.7, {nock: 1}],
      [.28, [20, 444], 16, -6, [170, S, 0], [-150, S + 10, 10], [280, 660], ONE, 92, 1, {nock: 1}],
      [.31, [24, 442], 18, -6, [176, S, 0], [-154, S + 12, 12], [270, 640], ONE, 70, -.4],
      [.6, [24, 442], 18, -6, [176, S, 0], [-154, S + 12, 12], [230, 620], ONE, 60, -.6],
      [.7, [-6, 458], 6, -4, [100, S, 0], [-120, S, 0], [140, 600], ONE, 100, 1, {nock: 1}],
      [.8, [-6, 458], 6, -4, [100, S, 0], [-120, S, 0], [140, 600], ONE, 100, 1, {nock: 1}]]},
    power: {end: 1.3, hit: [.52, .53], chain: 1.0, step: [0, 0, 0], n: 20, shot: 'lob', first: false, blast: 1.6, speed: 9, keys: [
      [.36, [-24, 440], 10, 0, [104, S, 0], [-140, S, 0], [-60, 420], ONE, 330, 1, {nock: 1}],
      [.52, [10, 470], -6, -10, [150, S, 0], [-150, S + 8, 8], [210, 820], ONE, 160, 1, {nock: 1}],
      [.56, [12, 472], -6, -10, [150, S, 0], [-150, S + 8, 8], [220, 840], ONE, 170, 1],
      [.9, [12, 472], -6, -10, [150, S, 0], [-150, S + 8, 8], [200, 800], ONE, 170, 1],
      [1.1, [-6, 458], 6, -4, [100, S, 0], [-120, S, 0], [140, 600], ONE, 100, 1, {nock: 1}],
      [1.3, [-6, 458], 6, -4, [100, S, 0], [-120, S, 0], [140, 600], ONE, 100, 1, {nock: 1}]]}});
  // Shield: carried up in front; blocking with it costs less stamina (blockCost); light: a bash straight out, then the rim swung up; power: a charge behind it that pushes them back (knock).
  PE.WeaponMoves.shield = K({name: 'shield', blockCost: .4, doing: ['Bash', 'Charge'],
    shapes: {light: {kind: 'thrust', far: 1.6, thick: .5}, power: {kind: 'thrust', far: 1.8, thick: .6}},
    guard: [[-6, 458], 8, -4, [104, S, 0], [-120, S, 0], [190, 660], ONE, 178, 1],
    block: [[-14, 452], 10, -6, [110, S, 0], [-130, S, 0], [210, 690], ONE, 180, 1],
    gather: [[-14, 456], 6, -4, [104, S, 0], [-124, S, 0], [130, 650], ONE, 178, 1],
    light: {end: .85, hit: [.28, .36], chain: .6, step: [.4, .2, .32], n: 7, keys: [
      [.24, [-18, 456], 4, -2, [104, S, 0], [-126, S, 0], [110, 650], ONE, 178, 1],
      [.32, [30, 440], 18, -8, [180, S, 0], [-160, S + 12, 12], [320, 690], ONE, 178, 1],
      [.6, [30, 440], 18, -8, [180, S, 0], [-160, S + 12, 12], [300, 680], ONE, 178, 1],
      [.85, [-6, 458], 8, -4, [104, S, 0], [-120, S, 0], [190, 660], ONE, 178, 1]]},
    light2: {end: .9, hit: [.3, .38], chain: .64, step: [.3, .2, .32], n: 8, gather: [[10, 446], 12, -4, [150, S, 0], [-150, S + 8, 8], [180, 560], ONE, 140, 1], keys: [
      [.24, [6, 444], 14, -2, [150, S, 0], [-150, S + 8, 8], [170, 540], ONE, 130, 1],
      [.34, [24, 452], 4, -10, [170, S, 0], [-156, S + 10, 10], [260, 830], ONE, 200, 1],
      [.64, [24, 452], 4, -10, [170, S, 0], [-156, S + 10, 10], [250, 820], ONE, 198, 1],
      [.9, [-6, 458], 8, -4, [104, S, 0], [-120, S, 0], [190, 660], ONE, 178, 1]]},
    power: {end: 1.4, hit: [.5, .74], chain: 1.1, step: [2.2, .4, .74], n: 14, knock: 4, keys: [
      [.36, [-30, 440], 14, -4, [100, S, 0], [-150, S, 0], [150, 640], ONE, 178, 1],
      [.5, [40, 420], 26, -10, [210, S, 0], [-190, S + 20, 20], [300, 670], ONE, 178, 1],
      [.62, [-10, 430], 26, -10, [150, S + 20, 0], [-200, S, 0], [250, 670], ONE, 178, 1],
      [.74, [40, 420], 26, -10, [210, S, 0], [-190, S + 20, 20], [300, 670], ONE, 178, 1],
      [1.1, [40, 420], 24, -10, [210, S, 0], [-190, S + 20, 20], [290, 664], ONE, 178, 1],
      [1.4, [-6, 458], 8, -4, [104, S, 0], [-120, S, 0], [190, 660], ONE, 178, 1]]}}); }
