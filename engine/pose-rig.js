// PAPER ENGINE, pose-rig: a pose as joints you can drag, for the pose maker (posemaker/).
// Toes point: each foot has a handle at its toes that turns the foot about the ankle (the leg's foot angle; 0 flat, below 0 the toes point down).
// A pose here: {hip: [x, height], lean, tilt, head, nl, fl: legs {thigh, knee, foot, toe}, na, fa: arms {upper, elbow}, blade, bl, spin (the whole body turned, in degrees, as in a roll), more (what a weapon
// holds: {pull, nock, glow}, and bare: the weapon not out)}, in the figure's units (a person about 960 tall, heights up from the
// ground), angles in degrees: a bone at 0 hangs straight down and turns forward as its angle grows (engine/figure.js frame()); lean tips the body forward from upright. The same numbers PE.Poses.P takes.
// PE.PoseRig gives: HANDLES (the joints you can drag: id, words, and the bone each one turns), fromQ(q) and toQ(pose, base) (to and from a picture's pose, engine/poses.js), joints(pose, bladeLen)
// (where every handle is), drag(pose, id, to, {ik, picked, planted, bladeLen}) (the pose with that handle taken to that spot), planted(pose) (where the ankles are, to hold them still), mix(a, b, k)
// (between two poses, the weapon the short way round), at(frames, s, loop) (the pose s seconds into a list of frames [{pose, secs}]), length(frames), and keys(frames) (a list of frames as the key poses a weapon's moves take, engine/poses-weapons.js).
// PART needs: base figure poses
PE.PoseRig = (() => {
  const {Figure} = window.FF, L = Figure.LEN, R = Math.PI / 180, D = 180 / Math.PI, clamp = PE.clamp, mixN = PE.mix, one = v => clamp(v, -1, 1);
  const turn = a => ((a % 360) + 540) % 360 - 180;
  // HANDLES: [id, words, what it turns]: the hip moves the whole body; the chest leans it; a knee or an elbow turns the bone above it, a foot or a hand the bone below; the tip turns the weapon.
  const HANDLES = [['hip', 'Hips', 'move'], ['chest', 'Chest', 'lean'], ['head', 'Head', 'head'], ['nKnee', 'Near knee', 'nl.thigh'], ['nFoot', 'Near foot', 'nl.shin'], ['nToe', 'Near toes', 'nl.foot'], ['fKnee', 'Far knee', 'fl.thigh'], ['fFoot', 'Far foot', 'fl.shin'], ['fToe', 'Far toes', 'fl.foot'],
    ['nElbow', 'Near elbow', 'na.upper'], ['nHand', 'Near hand', 'na.fore'], ['fElbow', 'Far elbow', 'fa.upper'], ['fHand', 'Far hand', 'fa.fore'], ['tip', 'Weapon', 'blade']];
  const copy = p => JSON.parse(JSON.stringify(p)), down = (o, a, len) => [o[0] + Math.sin(a * R) * len, o[1] - Math.cos(a * R) * len], angOf = (o, p) => Math.atan2(p[0] - o[0], o[1] - p[1]) * D;
  // TOE: the tip of the shoe from the ankle with the foot flat (engine/figure.js SHOE, its point, turned to heights up). toeAt(ankle, foot): where the toes are with the foot turned so.
  const TOE = [109, -42], TOE0 = Math.atan2(TOE[1], TOE[0]) * D, rot = (a, v, f) => { const c = Math.cos(f * R), s = Math.sin(f * R); return [a[0] + v[0] * c - v[1] * s, a[1] + v[0] * s + v[1] * c]; }, toeAt = (a, f) => rot(a, TOE, f);
  // shoulder: where the arms hang from, as engine/poses.js works it out.
  const shoulder = p => { const r = p.lean * R, q = (p.tilt || 0) * R; return [p.hip[0] + 62 * Math.sin(q) - 38 * Math.cos(r) + 165 * Math.sin(r), p.hip[1] + 62 * Math.cos(q) + 165 * Math.cos(r) + 38 * Math.sin(r)]; };
  // bend: the two-bone reach engine/poses.js uses (the angle to the spot, how far the first bone turns off it, how far the joint folds).
  const bend = (dx, dn, a, b) => { const d = clamp(Math.hypot(dx, dn), Math.abs(a - b) + 1, a + b - .5); return {line: Math.atan2(dx, dn) * D, off: Math.acos(one((a * a + d * d - b * b) / (2 * a * d))) * D, fold: 180 - Math.acos(one((a * a + b * b - d * d) / (2 * a * b))) * D}; };
  const legTo = (hip, at, foot = 0) => { const q = bend(at[0] - hip[0], hip[1] - at[1], L.thigh, L.shin); return {thigh: q.line + q.off, knee: q.fold, foot, toe: foot > 0 ? foot : 0}; };
  const armTo = (sh, at) => { const q = bend(at[0] - sh[0], sh[1] - at[1], L.upper, L.fore); return {upper: q.line - q.off, elbow: q.fold}; };
  function joints(p, bladeLen = 0) {
    const sh = shoulder(p), j = {hip: p.hip, chest: sh, head: [sh[0] + Math.sin((p.lean + (p.head || 0)) * R) * 150, sh[1] + Math.cos((p.lean + (p.head || 0)) * R) * 150]};
    for (const s of ['n', 'f']) { const l = p[s + 'l'], a = p[s + 'a'], k = down(p.hip, l.thigh, L.thigh), e = down(sh, a.upper, L.upper); j[s + 'Knee'] = k; j[s + 'Foot'] = down(k, l.thigh - l.knee, L.shin); j[s + 'Toe'] = toeAt(j[s + 'Foot'], l.foot || 0); j[s + 'Elbow'] = e; j[s + 'Hand'] = down(e, a.upper + a.elbow, L.fore); }
    if (bladeLen) j.tip = down(j.nHand, p.blade, bladeLen); return j;
  }
  const planted = p => { const j = joints(p); return {n: j.nFoot, f: j.fFoot}; };
  // fk(p, id, to): one bone turned so its handle points at the spot (IK off). The hip carries everything with it.
  function fk(p, id, to) {
    const j = joints(p, 1), q = copy(p);
    if (id === 'hip') q.hip = [to[0], to[1]];
    else if (id === 'chest') q.lean = turn(Math.atan2(to[0] - p.hip[0], to[1] - p.hip[1]) * D);
    else if (id === 'head') q.head = clamp(turn(Math.atan2(to[0] - j.chest[0], to[1] - j.chest[1]) * D - p.lean), -60, 60);
    else if (id === 'tip') q.blade = angOf(j.nHand, to);
    else if (id.endsWith('Toe')) { const s = id[0] + 'l', a = j[id[0] + 'Foot']; q[s].foot = clamp(turn(Math.atan2(to[1] - a[1], to[0] - a[0]) * D - TOE0), -175, 90); q[s].toe = 0; }
    else { const s = id[0] + (id.endsWith('Knee') || id.endsWith('Foot') ? 'l' : 'a');
      if (id.endsWith('Knee')) q[s].thigh = angOf(p.hip, to);
      else if (id.endsWith('Foot')) q[s].knee = clamp(turn(p[s].thigh - angOf(j[id[0] + 'Knee'], to)), -5, 170);
      else if (id.endsWith('Elbow')) q[s].upper = turn(angOf(j.chest, to));
      else q[s].elbow = clamp(turn(angOf(j[id[0] + 'Elbow'], to) - p[s].upper), -5, 170); }
    return q;
  }
  // turned(p, id): the angle a handle's bone has now, to turn several by the same amount (null for the hip, which moves instead).
  const BONE = {chest: p => p.lean, head: p => p.head || 0, tip: p => p.blade, nKnee: p => p.nl.thigh, fKnee: p => p.fl.thigh, nFoot: p => p.nl.thigh - p.nl.knee, fFoot: p => p.fl.thigh - p.fl.knee, nToe: p => p.nl.foot || 0, fToe: p => p.fl.foot || 0,
    nElbow: p => p.na.upper, fElbow: p => p.fa.upper, nHand: p => p.na.upper + p.na.elbow, fHand: p => p.fa.upper + p.fa.elbow};
  // spin(p, id, by): that bone turned by so many degrees about its own joint, the bones below it going with it.
  function spin(p, id, by) { const q = copy(p), s = id[0];
    if (id === 'chest') q.lean = turn(p.lean + by); else if (id === 'head') q.head = clamp((p.head || 0) + by, -60, 60); else if (id === 'tip') q.blade = p.blade + by;
    else if (id.endsWith('Knee')) q[s + 'l'].thigh = p[s + 'l'].thigh + by; else if (id.endsWith('Foot')) q[s + 'l'].knee = clamp(p[s + 'l'].knee - by, -5, 170); else if (id.endsWith('Toe')) q[s + 'l'].foot = clamp((p[s + 'l'].foot || 0) + by, -175, 90);
    else if (id.endsWith('Elbow')) q[s + 'a'].upper = p[s + 'a'].upper + by; else if (id.endsWith('Hand')) q[s + 'a'].elbow = clamp(p[s + 'a'].elbow + by, -5, 170); return q; }
  // ik(p, id, to, planted): IK on. A hand reaches for the spot (shoulder to hand). A foot goes there, and if the leg can't reach the hips come after it, the other foot staying where it stood.
  // The hips moved: both feet stay where they stood. The chest leans with the hands staying where they were. Knees, elbows, the head and the weapon turn as with IK off.
  // within(a, o, r): the spot a, pulled toward o until it is no more than r from it. near(h, spots, r): the place closest to h that is within r of every spot (the hips within a leg's reach of
  // both feet), found by stepping onto each circle in turn, which settles quickly for two.
  const within = (a, o, r) => { const d = Math.hypot(a[0] - o[0], a[1] - o[1]); return d <= r ? [a[0], a[1]] : [o[0] + (a[0] - o[0]) * r / d, o[1] + (a[1] - o[1]) * r / d]; };
  const near = (h, spots, r) => { let x = [h[0], h[1]]; for (let n = 0; n < 24; n++) for (const o of spots) x = within(x, o, r); return x; };
  function ik(p, id, to, plant) {
    const q = copy(p), j = joints(p), reach = L.thigh + L.shin - 2;
    if (id === 'nHand' || id === 'fHand') { q[id[0] + 'a'] = armTo(j.chest, to); return q; }
    if (id === 'nFoot' || id === 'fFoot') { const s = id[0], o = s === 'n' ? 'f' : 'n', t = within(to, plant[o], 2 * reach);
      q.hip = near(p.hip, [t, plant[o]], reach); q[s + 'l'] = legTo(q.hip, t, p[s + 'l'].foot); q[o + 'l'] = legTo(q.hip, plant[o], p[o + 'l'].foot); return q; }
    if (id === 'hip') { q.hip = near(to, [plant.n, plant.f], reach); for (const s of ['n', 'f']) q[s + 'l'] = legTo(q.hip, plant[s], p[s + 'l'].foot); return q; }
    if (id === 'chest') { const r = fk(p, 'chest', to), sh = shoulder(r); for (const s of ['n', 'f']) r[s + 'a'] = armTo(sh, j[s + 'Hand']); return r; }
    return fk(p, id, to);
  }
  // drag(p, id, to, o): what dragging that handle to the spot does. o.ik: IK on; o.picked: the handles picked together (IK off): the same turn goes to every picked bone, and the hip, if picked, moves.
  function drag(p, id, to, o = {}) {
    if (o.ik) return ik(p, id, to, o.planted || planted(p));
    const many = o.picked && o.picked.size > 1 && o.picked.has(id); if (!many) return fk(p, id, to);
    if (id === 'hip') return fk(p, 'hip', to);
    const now = fk(p, id, to), by = turn(BONE[id](now) - BONE[id](p)); let q = copy(p); for (const h of o.picked) if (h !== 'hip' && BONE[h]) q = spin(q, h, by); return q;
  }
  // fromQ(q): a picture's pose (engine/poses.js) as a pose here; toQ(p, base): back, with base giving everything else a picture needs.
  const fromQ = q => ({hip: [q.x || 0, -(q.y || 0)], lean: q.lean || 0, tilt: q.tilt || 0, head: q.head || 0, nl: {...q.nearLeg}, fl: {...q.farLeg}, na: {...q.nearArm}, fa: {...q.farArm}, blade: q.blade ?? 120, bl: q.bl ?? 1, spin: 0,
    more: {pull: q.pull || 0, nock: !!q.nock, glow: q.glow || 0, bare: !!q.bare}});
  const toQ = (p, base = {}) => ({hand: 'fist', flow: .3, sa: 1, sb: 0, ...base, x: p.hip[0], y: -p.hip[1], lean: p.lean, tilt: p.tilt || 0, head: p.head || 0, nearLeg: p.nl, farLeg: p.fl, nearArm: p.na, farArm: p.fa, blade: p.blade, bl: p.bl, ...(p.more || {})});
  // mix(a, b, k): between two poses; the weapon goes the short way round.
  const mixL = (a, b, k) => Object.fromEntries(Object.keys(a).map(n => [n, mixN(a[n], b[n] ?? a[n], k)]));
  const mix = (a, b, k) => ({hip: [mixN(a.hip[0], b.hip[0], k), mixN(a.hip[1], b.hip[1], k)], lean: mixN(a.lean, b.lean, k), tilt: mixN(a.tilt || 0, b.tilt || 0, k), head: mixN(a.head || 0, b.head || 0, k),
    nl: mixL(a.nl, b.nl, k), fl: mixL(a.fl, b.fl, k), na: mixL(a.na, b.na, k), fa: mixL(a.fa, b.fa, k), blade: a.blade + (((b.blade - a.blade) % 360 + 540) % 360 - 180) * k, bl: mixN(a.bl ?? 1, b.bl ?? 1, k),
    spin: mixN(a.spin || 0, b.spin || 0, k), more: mixMore(a.more, b.more, k)});
  const mixMore = (a = {}, b = {}, k) => ({pull: mixN(a.pull || 0, b.pull || 0, k), glow: mixN(a.glow || 0, b.glow || 0, k), nock: !!(k < .5 ? a.nock : b.nock), bare: !!(k < .5 ? a.bare : b.bare)});
  // length(frames): how long the list plays. at(frames, s, loop): the pose s seconds in, eased from one frame into the next (the last goes back to the first when it loops, and holds when it doesn't).
  const ease = k => k * k * (3 - 2 * k), length = frames => frames.reduce((t, f) => t + f.secs, 0);
  function at(frames, s, loop) { const T = length(frames); if (frames.length < 2 || !T) return frames[0].pose; s = loop ? (s % T + T) % T : clamp(s, 0, T);
    let i = 0; while (i < frames.length - 1 && s > frames[i].secs) { s -= frames[i].secs; i++; } const b = frames[i + 1] || (loop ? frames[0] : frames[i]); return mix(frames[i].pose, b.pose, ease(clamp(s / frames[i].secs, 0, 1))); }
  // keys(frames): [secs, hip, lean, head, near foot, far foot, near hand, far hand, weapon angle, how much of it faces you], each frame at the time it starts, limbs as their angles.
  const r1 = v => Math.round(v * 10) / 10, lim = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, r1(v)]));
  const keys = frames => { let t = 0; return frames.map(f => { const p = f.pose, m = p.more || {}, k = [r1(t), [r1(p.hip[0]), r1(p.hip[1])], r1(p.lean), r1(p.head || 0), lim(p.nl), lim(p.fl), lim(p.na), lim(p.fa), r1(p.blade), r1(p.bl ?? 1), {pull: r1(m.pull || 0), nock: !!m.nock, glow: r1(m.glow || 0)}]; t += f.secs; return k; }); };
  // turnOf(p): how a pose with spin is drawn, as a roll is in the game (engine/combat.js, engine/people.js): the picture turned by tip (radians, forward is clockwise) about the point pivot high over
  // where the body stands, then lifted by lift so its lowest point (the soles, the hands, the head) is on the ground.
  function turnOf(p) { const tip = (p.spin || 0) * R; if (!tip) return {tip: 0, pivot: 0, lift: 0}; const j = joints(p), h = p.hip[1], c = Math.cos(tip), sn = Math.sin(tip), pts = Object.values(j);
    for (const s of ['n', 'f']) for (const v of [[0, -56], [-34, -50]]) pts.push(rot(j[s + 'Foot'], v, p[s + 'l'].foot || 0));   // the sole and the heel
    pts.push(down(j.chest, 180 - p.lean - (p.head || 0), 290));   // the top of the head
    let lift = -1e9; for (const [x, y] of pts) lift = Math.max(lift, x * sn + (h - y) * c - h); return {tip, pivot: h, lift}; }
  // tidy(p): a pose with its numbers rounded to tenths, to keep saved ones small.
  const tidy = p => ({hip: p.hip.map(r1), lean: r1(p.lean), tilt: r1(p.tilt || 0), head: r1(p.head || 0), nl: lim(p.nl), fl: lim(p.fl), na: lim(p.na), fa: lim(p.fa), blade: r1(p.blade ?? 120), bl: r1(p.bl ?? 1), spin: r1(p.spin || 0), more: {...(p.more || {})}});
  return {HANDLES, joints, planted, drag, fk, ik, spin, fromQ, toQ, mix, at, length, keys, tidy, turnOf, shoulder};
})();
