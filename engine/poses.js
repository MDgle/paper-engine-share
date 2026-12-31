// PAPER ENGINE, poses: every way a body can be. A pose is where the hips are and how the back, arms and legs bend, in the figure's own units (about 960 to a standing person; x forward,
// heights up from the ground). LIST: key: {n: pictures to one time round, at(t): the pose at t, 0 to 1}. Walking, running, standing and jumping come from Paper Figure itself.
// PART needs: base figure
PE.Poses = (() => {
  const {Figure, Styles} = window.FF, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2, deg = 180 / Math.PI, mix = PE.mix, clamp = PE.clamp, SOLE = 56;
  // UNIT: world units to one figure unit: a person stands about 2.9 units (5 foot 10) tall.
  const UNIT = 3.3 * 70 / 80 / 960, one = v => clamp(v, -1, 1);
  const bend = (dx, down, a, b) => { const d = clamp(Math.hypot(dx, down), Math.abs(a - b) + 1, a + b - .5);
    return {line: Math.atan2(dx, down) * deg, off: Math.acos(one((a * a + d * d - b * b) / (2 * a * d))) * deg, fold: 180 - Math.acos(one((a * a + b * b - d * d) / (2 * a * b))) * deg}; };
  // leg(hip, [x, h, foot]): the leg that puts its ankle there. arm(hip, lean, [x, h]): the arm that puts its hand there.
  const leg = (hip, [x, h, foot = 0]) => { const q = bend(x - hip[0], hip[1] - h, Figure.LEN.thigh, Figure.LEN.shin); return {thigh: q.line + q.off, knee: q.fold, foot, toe: foot > 0 ? foot : 0}; };
  const shoulder = (hip, lean, tilt = 0) => { const r = lean / deg, q = tilt / deg; return [hip[0] + 62 * sin(q) - 38 * cos(r) + 165 * sin(r), hip[1] + 62 * cos(q) + 165 * cos(r) + 38 * sin(r)]; };
  const arm = (at, [x, h]) => { const q = bend(x - at[0], at[1] - h, Figure.LEN.upper, Figure.LEN.fore); return {upper: q.line - q.off, elbow: q.fold}; };
  // An elbow or a knee out to the side, towards you or away: limbs given by where their joints are ({knee, ankle, foot} or {elbow, wrist}), their bones drawn as short as they look.
  const bone = (a, b, long) => [Math.atan2(b[0] - a[0], a[1] - b[1]) * deg, clamp(Math.hypot(b[0] - a[0], b[1] - a[1]) / long, .35, 1.02)];
  const legBy = (hip, o) => { const [a, tl] = bone(hip, o.knee, Figure.LEN.thigh), [b, sl] = bone(o.knee, o.ankle, Figure.LEN.shin); return {thigh: a, knee: a - b, foot: o.foot, toe: 0, tl, sl}; };
  const armBy = (at, o) => { const [a, ul] = bone(at, o.elbow, Figure.LEN.upper), [b, fl] = bone(o.elbow, o.wrist, Figure.LEN.fore); return {upper: a, elbow: b - a, ul, fl}; };
  const A = (upper, elbow) => ({upper, elbow}), L = (thigh, knee, foot = 0, toe = 0) => ({thigh, knee, foot, toe});
  // P(hip, lean, near leg, far leg, near arm, far arm, more): legs and arms as angles (L, A), as the spot they reach ([x, h]) or by their joints.
  const P = (hip, lean, nl, fl, na, fa, more = {}) => { const at = shoulder(hip, lean, more.tilt), l = q => Array.isArray(q) ? leg(hip, q) : q.ankle ? legBy(hip, q) : q, a = q => Array.isArray(q) ? arm(at, q) : q.wrist ? armBy(at, q) : q;
    return {x: hip[0], y: -hip[1], lean, tilt: 0, head: 0, nearLeg: l(nl), farLeg: l(fl), nearArm: a(na), farArm: a(fa), hand: 'open', flow: .3, sa: 1, sb: 0, ...more}; };
  // hold(t): something that holds still on the ground (or a rung) for HOLD of the time while the body goes past it, then goes on ahead: [where: 1 ahead to 0 behind, how far lifted: 0 to 1].
  const HOLD = .6, hold = t => { t = (t % 1 + 1) % 1; if (t < HOLD) return [1 - t / HOLD, 0]; const q = (t - HOLD) / (1 - HOLD); return [q * q * (3 - 2 * q), sin(q * Math.PI)]; };
  const reachOf = l => { const r = a => a / deg; return Figure.LEN.thigh * cos(r(l.thigh)) + Figure.LEN.shin * cos(r(l.thigh - l.knee)) + Figure.shoeDrop(l); };
  const land = p => ({...p, y: -Math.max(reachOf(p.nearLeg), reachOf(p.farLeg))});
  // BACK: a foot with its toes pointed back, as when you lie on your front.
  const BACK = -158;
  // ----- Climbing a ladder, hand over hand: a hand or a foot stays on its rung while the body goes up past it. RUNG: how far apart the rungs are, LOW: the first one, in world units.
  const RUNG = .6, LOW = .31, up = v => v / UNIT, onRung = (t, high) => { const [k, q] = hold(t); return [high - up(2 * RUNG) * HOLD * (1 - k), q]; };
  function rungs(t) { const h = q => { const [y, o] = onRung(q, up(LOW + 4 * RUNG)); return [118 - 34 * o, y - 22]; }, f = q => { const [y, o] = onRung(q, up(LOW + RUNG)); return [78 - 46 * o, y + SOLE, 10 * o]; }; return {h: [h(t), h(t + .5)], f: [f(t + .5), f(t)]}; }
  // ----- Pulling yourself up onto something, all measured from its edge: x past the edge, heights from its top. Hands stay on the edge, then on top. KEYS: [how far through, hip, lean, near ankle
  // and foot, far ankle and foot, near hand, far hand]. pullFrom(d): how far through it you are when the edge is d units above your feet.
  const KEYS = [
    [0, [-92, -548], 2, [-46, -930, -34], [-96, -985, -40], [6, -6], [6, -6]],
    [.2, [-104, -452], 6, [-46, -690, 34], [-104, -880, -30], [6, -6], [6, -6]],
    [.42, [-112, -262], 20, [-46, -640, 30], [-48, -470, 38], [10, -4], [10, -4]],
    [.6, [-96, -52], 42, [-52, -400, 10], [-60, -330, 34], [30, 14], [30, 14]],
    [.78, [-46, 118], 58, [70, SOLE, 0], [-120, -190, -50], [132, 20], [120, 20]],
    [.9, [28, 208], 54, [84, SOLE, 0], [-60, SOLE + 30, -40], [190, 60], [170, 40]],
    [1, [96, 285], 40, [206, SOLE, 0], [36, SOLE + 34, 34], [230, 190], [210, 170]]];
  const along = (t, i) => { let n = 0; while (n < KEYS.length - 2 && KEYS[n + 1][0] < t) n++; const [a, b] = [KEYS[n], KEYS[n + 1]], q = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), k = i === 1 ? q : q * q * (3 - 2 * q); return typeof a[i] === 'number' ? mix(a[i], b[i], k) : a[i].map((v, j) => mix(v, b[i][j], k)); };
  const pullFrom = d => { let t = 0; while (t < .78 && along(t, 1)[1] < 470 - up(d)) t += .02; return t; };
  // facing(pose, back, hands): a pose seen from behind or from the front; hands: where each is, [out to its side, height], or none to have them follow the pose.
  function facing(p, back, hands) {
    const q = {...p, view: back ? 'back' : 'front'}; if (!hands) return q; const sh = -p.y + 62 + 165 * cos(p.lean / deg);
    // The elbow hangs out to the side and below the hand, whatever the hand holds; the bones look shorter as they point away from us. UP, FO: how long they are, from the shoulder and to the grip.
    const UP = 165, FO = 122, l = hands.map(([x, h]) => { const dx = x - 88, dy = h - sh, ex = dx + 26 - 18 * clamp(dy / 200, 0, 1), ey = clamp(dy - 112, -128, 96), w = Math.atan2(ex, -ey) * deg, f = Math.atan2(dx - ex, ey - dy) * deg; return [w, w - (f < 0 ? f + 360 : f), clamp(Math.hypot(dx - ex, dy - ey) / FO, .5, 1.12), clamp(Math.hypot(ex, ey) / UP, .42, 1.12)]; });
    return {...q, arms: back ? [l[1], l[0]] : l, under: back ? [true, true] : [false, false]};
  }
  const sneak = t => { const s = sin(t * TAU), f = q => { const [k, o] = hold(q); return [-140 + 250 * k, SOLE + 74 * o, -26 * o]; }; return P([-52, 374 + 6 * cos(t * 2 * TAU)], 38, f(t), f(t + .5), A(2 - 6 * s, 104), A(16 + 6 * s, 96), {head: -28, tilt: 10, hand: 'fist'}); };
  // The army crawl. high: up on the forearms and knees, elbows and knees going out to the sides. low: flat on the belly, pulling with the forearms, a knee drawn up to the side to push.
  const high = t => {
    const hip = [-150, 150 + 4 * cos(t * 2 * TAU)], e = (q, side) => { const [k, o] = hold(q), x = -4 + 160 * k; return {elbow: [x + side, 34 + 44 * o], wrist: [x + side + 112, 26 + 34 * o]}; }, k = q => { const [a, o] = hold(q), x = -246 + 160 * a; return {knee: [x, 46 + 14 * o], ankle: [x - 214, 40 + 10 * o], foot: BACK}; };
    return P(hip, 98, k(t + .5), k(t), e(t, 0), e(t + .5, 14), {tilt: 86, head: -62, hand: 'fist'}); };
  const low = t => {
    const hip = [-150, 82], e = q => { const [k, o] = hold(q), x = 34 + 150 * k; return {elbow: [x - 6, 34 + 16 * o], wrist: [x + 62 + 46 * k, 26 + 20 * o]}; }, k = q => { const [a, o] = hold(q), x = -384 + 150 * a; return {knee: [x, 44 + 8 * o], ankle: [x - 216 + 30 * a, 40], foot: BACK}; };
    return P(hip, 82, k(t + .5), k(t), e(t), e(t + .5), {tilt: 86, head: -40, hand: 'fist'}); };
  const LIST = {
    crouch: {n: 1, at: () => P([-70, 285], 40, [70, SOLE], [-130, SOLE + 34, 34], A(34, 44), A(20, 62), {head: -34, hand: 'fist'})},
    // Sneaking: bent low, long slow steps set down with care, the arms held still and close.
    sneak: {n: 32, far: 250 / HOLD, at: sneak},
    crawl: {n: 32, far: 160 / HOLD, at: high},
    prone: {n: 32, far: 150 / HOLD, at: low},
    climb: {n: 32, far: up(2 * RUNG), at: t => { const r = rungs(t); return P([-66, 484 + 6 * cos(t * 2 * TAU)], 8, ...r.f, ...r.h, {head: -14, hand: 'fist'}); }},
    // The same from behind, for a ladder that faces you.
    climbaway: {n: 32, far: up(2 * RUNG), at: t => { const r = rungs(t); return facing(P([0, 484 + 6 * cos(t * 2 * TAU)], 8, ...r.f, ...r.h, {head: -8, hand: 'fist'}), true, r.h.map(q => [126, q[1]])); }},
    climbnear: {n: 32, far: up(2 * RUNG), at: t => { const r = rungs(t); return facing(P([0, 484 + 6 * cos(t * 2 * TAU)], 8, ...r.f, ...r.h, {head: -8, hand: 'fist'}), false, r.h.map(q => [126, q[1]])); }},
    pull: {n: 32, at: t => P(along(t, 1), along(t, 2), along(t, 3), along(t, 4), along(t, 5), along(t, 6), {head: mix(-24, -30, t)})},
    pullaway: {n: 32, at: t => facing(P(along(t, 1), along(t, 2), along(t, 3), along(t, 4), A(20, 40), A(20, 40), {head: -10}), true, [along(t, 5), along(t, 6)].map(q => [mix(104, 86, t), q[1]]))},
    pullnear: {n: 32, at: t => facing(P(along(t, 1), along(t, 2), along(t, 3), along(t, 4), A(20, 40), A(20, 40), {head: -10}), false, [along(t, 5), along(t, 6)].map(q => [mix(104, 86, t), q[1]]))},
    fall: {n: 12, at: t => { const a = sin(t * TAU); return land(P([0, 500], 8, L(34 + 10 * a, 52), L(-14 - 10 * a, 40), A(128 + 16 * a, 24), A(-112 + 16 * a, 24), {head: -10, flow: .9})); }},
    // Landing: 0 deep down on the feet, 1 most of the way up.
    land: {n: 10, at: t => { const k = t * t * (3 - 2 * t); return P([mix(-110, -10, k), mix(235, 470, k)], mix(52, 8, k), [40, SOLE], [-40, SOLE], A(mix(60, 8, k), mix(20, 12, k)), A(mix(-60, -6, k), 20), {head: mix(-30, -4, k)}); }},
    sit: {n: 1, at: () => land(P([0, 300], -3, L(86, 86), L(82, 82), A(24, 52), A(18, 52), {head: 2}))},
    // In the water: the hips' height is measured from the surface. The toes point back and the legs beat from the hip.
    swim: {n: 24, far: 620, at: t => { const h = k => { const r = (k % 1 + 1) % 1; return A(95 - 360 * r, 10 + 70 * Math.max(0, sin((r - .5) * TAU))); }, q = sin(t * TAU * 3) * 11; return P([0, -40], 82, L(-84 + q, 5 + .4 * q, BACK), L(-84 - q, 5 - .4 * q, BACK), h(t), h(t + .5), {head: -34 + 10 * sin(t * TAU), flow: .6, tilt: 78}); }},
    tread: {n: 16, at: t => { const a = sin(t * TAU), b = cos(t * TAU); return P([0, -318 + 14 * b], 4, L(30 + 18 * a, 42 + 16 * b, -20), L(18 - 18 * a, 42 - 16 * b, -20), A(62 + 14 * a, 34 - 10 * a), A(-48 - 14 * a, 30 - 10 * a), {head: -4, flow: .5}); }},
    dive: {n: 24, far: 620, at: t => { const q = sin(t * TAU * 2) * 14, s = .5 - .5 * cos(t * TAU); return P([0, 0], 86, L(-86 + q, 6 + .4 * q, BACK), L(-86 - q, 6 - .4 * q, BACK), A(mix(100, -60, s), 8 + 40 * sin(s * Math.PI)), A(mix(94, -66, s), 8 + 40 * sin(s * Math.PI)), {head: -20, flow: .6, tilt: 82}); }}
  };
  const STEPS = 60, LEAP = 24, moves = Styles.LISTS;
  // frame(key, t): the name of the picture for a pose at t. at(frame, style): the pose of a named picture.
  const frame = (key, t = 0) => { t = (t % 1 + 1) % 1; const n = key === 'walk' || key === 'run' ? STEPS : key === 'jump' ? LEAP : key === 'stand' ? 1 : LIST[key].n; return key + ':' + Math.floor(t * n) % n; };
  // A picture's name can end in >front or >back: the same pose seen from there.
  const at = (f, style) => { const [side, end] = f.split('>'); if (end) return facing(at(side, style), end === 'back'); const [key, i] = f.split(':'), M = moves[style] || moves.normal; if (key === 'stand') return M.stand.at(0); if (key === 'walk' || key === 'run') return M[key].at(+i / STEPS);
    if (key === 'jump') return land(M.jump.at(.3 + .45 * i / (LEAP - 1), 14)); return LIST[key].at(+i / (LIST[key].n - (/^pull|land/.test(key) ? 1 : 0))); };
  // far(key, style): how much ground one time round covers, in world units.
  const far = (key, style) => (LIST[key] ? LIST[key].far || 1 : (moves[style] || moves.normal)[key].stride) * UNIT;
  // secs(key, style): how long one time round takes, walking or running as drawn.
  const secs = (key, style) => (moves[style] || moves.normal)[key].secs;
    // hipOver(t): how high the hips are over the edge, pulling up, t of the way through.
  const hipOver = t => along(t, 1)[1];
  return {LIST, P, hipOver, UNIT, RUNG, LOW, SOLE, pullFrom, frame, at, far, secs};
})();
