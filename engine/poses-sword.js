// PAPER ENGINE, poses-sword: the moves of a sword in one hand, as poses beside the others (engine/poses.js): guard, cut (a swing from over the shoulder down across the front, stepping in) and draw (taking it out; put away, it
// goes backwards). A pose with a weapon also says blade: the way the blade points, in degrees as arms go: 0 down, 90 ahead, 180 up, 270 back; bare: the weapon isn't out yet.
// The swing always goes round the same way, but how long each part of it takes is up to whoever plays it (engine/combat.js): up to WIND it is lifted, from there to DONE it comes down and can cut (from CUTS on), then you stand up again.
// PART needs: base poses
PE.WeaponMoves = {sword: (() => {
  const {Poses, mix, clamp} = PE, {SOLE, LIST, P} = Poses, WIND = .3, CUTS = .47, MEET = .5, DONE = .6, ease = k => k * k * (3 - 2 * k);
  // KEYS: [when, hip, lean, head, near foot, far foot, near arm (shoulder, elbow), far arm, blade]
  const GUARD = [[-12, 462], 7, -5, [96, SOLE, 0], [-122, SOLE, 0], [24, 64], [-22, 58], 138];
  // BLOCK: the guard held up (engine/combat.js): the sword raised across the front, blade up and ahead, to take a blow on.
  const BLOCK = [[-20, 455], 3, -4, [100, SOLE, 0], [-128, SOLE, 0], [95, 45], [40, 60], 175];
  const CUT = [
    [0, ...GUARD],
    [.16, [-40, 458], 0, -2, [96, SOLE, 0], [-126, SOLE, 0], [88, 92], [6, 60], 208],
    [WIND, [-78, 446], -12, 8, [92, SOLE + 10, -12], [-136, SOLE, 0], [146, 88], [40, 40], 252],
    [.41, [-20, 432], 6, -4, [140, SOLE + 30, -12], [-176, SOLE + 12, 12], [122, 46], [4, 40], 188],
    [MEET, [34, 404], 22, -17, [192, SOLE, 0], [-222, SOLE + 30, 30], [82, 10], [-42, 34], 96],
    [DONE, [48, 392], 31, -24, [196, SOLE, 0], [-226, SOLE + 34, 34], [44, 6], [-62, 30], 48],
    [.74, [50, 388], 33, -26, [196, SOLE, 0], [-226, SOLE + 34, 34], [26, 12], [-58, 34], 40],
    [1, ...GUARD]];
  const DRAW = [
    // The draw: the sword comes out of the scabbard turned toward you (short), then swings up and forward into guard; the blade is
    // on the thumb side of the fist all the way (9th value: blade length, as in MOVES below).
    [0, [0, 500], 2, 0, [18, SOLE, 0], [-26, SOLE, 0], [4, 14], [-2, 14], 30, .15],
    [.4, [-8, 488], 9, -7, [40, SOLE, 0], [-60, SOLE, 0], [14, 84], [10, 34], 112, .15],
    [.72, [-6, 472], 9, -6, [90, SOLE, 0], [-104, SOLE, 0], [50, 42], [-20, 46], 118, .75],
    [1, ...GUARD, 1]];
  // Souls Hunter's moves, as key poses at real times in seconds (no frame is stretched or held: longer moves have more motion in them).
  // Their poses follow a knight sprite sheet the user chose as reference (motion only, drawn our own way); the timing follows game clips.
  // A key is [secs, hip, lean, head, near leg, far leg, near arm [upper, elbow], far arm, blade angle, blade length]. Blade angles are
  // absolute (0 down, 90 forward, 180 up, 270 back) and are blended the short way round. Blade length is how much of the sword faces
  // the camera: 1 is side on, near 0 points at or away from you, and below 0 means it has passed behind the body; that is how a flat,
  // sideways sweep reads in a side view. hit is when it can hit, chain when a remembered press may cut the recovery short, step is
  // [how far the body travels, from, to] in seconds, n the damage.
  // An attack is played at a chain step (STEPS): its first .16 s (GATHER) are shared by that step's light and power attack, so the choice
  // can wait until then. Lights go 1, 2, 3 and round (the step's light); powers alternate 1, 2 whatever the step.
  // The roll's turn baked every .02 s by harness pivots.js: [secs, turn, pivot, lift] (pose units), so the turning body keeps to the ground.
  const SPIN = [[0, 0, 462, 0], [0.02, 0, 462, 0], [0.04, 0, 452, 0], [0.06, 0, 433, 0], [0.08, 0, 420, 0], [0.1, 0.11, 420, 18], [0.12, 0.22, 413, 30], [0.14, 0.33, 394, 34], [0.16, 0.44, 372, 37], [0.18, 0.55, 360, 40], [0.2, 0.742, 360, 37], [0.22, 0.933, 352, 10], [0.24, 1.125, 327, -32], [0.26, 1.317, 296, 72], [0.28, 1.508, 270, 116], [0.3, 1.7, 270, 146], [0.32, 2, 260, 156], [0.34, 2.3, 251, 136], [0.36, 2.6, 232, 83], [0.38, 2.9, 210, 26], [0.4, 3.2, 210, -23], [0.42, 3.5, 194, -64], [0.44, 3.92, 191, -103], [0.46, 4.34, 200, -106], [0.48, 4.76, 215, -116], [0.5, 5.18, 215, -73], [0.52, 5.6, 227, -13], [0.54, 5.771, 231, 2], [0.56, 5.942, 241, 11], [0.58, 6.112, 255, 4], [0.6, 6.283, 255, -4], [0.62, 6.283, 260, 0], [0.64, 6.283, 274, 0], [0.66, 6.283, 304, 0], [0.68, 6.283, 343, 0], [0.7, 6.283, 343, 0], [0.72, 6.283, 385, 1], [0.74, 6.283, 423, 1], [0.76, 6.283, 451, 0], [0.78, 6.283, 462, 0]], GATHER = .16;
  const STEPS = [
    // Step 1's gather: the arm already going back, the tip dropping forward and down on its way behind.
    {light: 'l1', g: [[-30, 452], 2, 0, [94, SOLE, 0], [-128, SOLE, 0], [-30, 50], [10, 50], 60, 1]},
    {light: 'l2', g: [[30, 412], 6, -4, [196, SOLE, 0], [-200, SOLE + 30, 30], [150, 70], [-20, 50], 260, 1]},
    {light: 'l3', g: [[20, 404], 14, -8, [190, SOLE, 0], [-190, SOLE + 30, 30], [50, 140], [-10, 50], 260, -.6]}];
  const MOVES = {
    // Light 1: the sword lifted back by the head, the arm reaching far back with the blade behind, then a flat sweep across the front
    // (the blade turned toward you as it comes round) into a lunge, ending across the body with the blade passing away behind.
    l1: {end: 1.1, hit: [.34, .46], chain: .72, step: [.9, .24, .46], n: 10, keys: [
      [.30, [-52, 446], -10, 6, [112, SOLE + 24, -10], [-140, SOLE, 0], [-100, 12], [40, 50], 282, 1],
      [.36, [-4, 424], 6, -2, [170, SOLE + 30, 0], [-176, SOLE + 16, 20], [10, 40], [10, 44], 110, .15],
      [.42, [38, 400], 20, -12, [204, SOLE, 0], [-212, SOLE + 30, 30], [88, 8], [-30, 34], 96, 1],
      [.50, [46, 394], 24, -14, [208, SOLE, 0], [-216, SOLE + 32, 32], [60, 60], [-50, 36], 150, -.4],
      [.72, [48, 392], 26, -16, [210, SOLE, 0], [-218, SOLE + 34, 34], [50, 80], [-58, 38], 170, -.8],
      [1.1, ...GUARD, 1]]},
    // Light 2: the sword raised over the head, blade up and back, then a slash down on a slant across the front past the near leg,
    // finishing low with the blade pointing down and back.
    l2: {end: 1.1, hit: [.34, .46], chain: .72, step: [.8, .24, .44], n: 10, keys: [
      [.30, [10, 432], -12, 8, [150, SOLE + 20, -10], [-180, SOLE + 20, 20], [170, 20], [10, 60], 220, 1],
      [.36, [50, 410], 8, -4, [210, SOLE + 30, 0], [-180, SOLE + 30, 20], [130, 20], [-10, 50], 170, .5],
      [.42, [84, 388], 28, -14, [246, SOLE, 0], [-200, SOLE + 30, 30], [50, 10], [-40, 40], 62, .75],
      [.50, [90, 382], 32, -16, [250, SOLE, 0], [-204, SOLE + 32, 32], [-10, 20], [-50, 40], 20, -.4],
      [.72, [92, 380], 33, -18, [252, SOLE, 0], [-206, SOLE + 34, 34], [-50, 5], [-56, 40], 320, .9],
      [1.1, ...GUARD, 1]]},
    // Light 3: the sword drawn back across the chest, elbow forward and blade behind, then a straight thrust in a deep lunge (the blade
    // turned toward you as it comes round, so it never swings up over the head).
    l3: {end: 1.15, hit: [.36, .48], chain: .74, step: [1.1, .28, .46], n: 10, keys: [
      [.30, [-30, 420], 10, -4, [140, SOLE + 20, -10], [-170, SOLE, 0], [40, 160], [30, 60], 268, -.9],
      [.36, [30, 396], 22, -10, [220, SOLE + 30, 0], [-210, SOLE + 20, 20], [70, 80], [-20, 40], 180, .1],
      [.42, [78, 378], 30, -14, [254, SOLE, 0], [-250, SOLE + 34, 34], [92, 0], [-60, 30], 92, 1],
      [.52, [86, 372], 32, -16, [258, SOLE, 0], [-254, SOLE + 34, 34], [86, 4], [-64, 30], 90, 1],
      [.74, [88, 370], 33, -16, [260, SOLE, 0], [-256, SOLE + 34, 34], [76, 14], [-66, 32], 92, 1],
      [1.15, ...GUARD, 1]]},
    // Power 1: the arm let down and back with the blade pointing back at the hip, the coil sinking, then a long thrust in a very deep
    // lunge, held while it settles.
    h1: {end: 1.85, hit: [.68, .84], chain: 1.3, step: [1.5, .62, .82], n: 25, keys: [
      [.40, [-70, 412], -4, 2, [110, SOLE, 0], [-150, SOLE, 0], [-70, 4], [60, 60], 300, 1],
      [.62, [-94, 392], -8, 4, [118, SOLE + 10, -10], [-160, SOLE, 0], [-84, 2], [74, 50], 284, 1],
      [.69, [0, 372], 18, -8, [200, SOLE + 40, 0], [-200, SOLE + 20, 20], [20, 40], [20, 50], 80, .2],
      [.76, [80, 358], 32, -16, [262, SOLE, 0], [-262, SOLE + 34, 34], [92, 0], [-60, 30], 94, 1],
      [.86, [92, 352], 34, -18, [268, SOLE, 0], [-266, SOLE + 34, 34], [94, 0], [-64, 30], 94, 1],
      [1.30, [96, 348], 35, -18, [270, SOLE, 0], [-268, SOLE + 34, 34], [88, 6], [-68, 32], 96, 1],
      [1.85, ...GUARD, 1]]},
    // Power 2: the hand brought up by the face, blade flat behind the shoulder like a bat, the body winding back, then a flat swing
    // across the front at hip height, the blade passing away behind on the far side.
    h2: {end: 1.8, hit: [.68, .82], chain: 1.28, step: [1.2, .62, .8], n: 25, keys: [
      [.40, [-40, 440], -14, 8, [120, SOLE, 0], [-150, SOLE, 0], [150, 100], [70, 90], 268, 1],
      [.62, [-62, 430], -20, 10, [124, SOLE + 10, -10], [-156, SOLE, 0], [160, 100], [80, 90], 272, 1],
      [.70, [0, 404], 6, -4, [190, SOLE + 30, 0], [-190, SOLE + 20, 20], [60, 70], [30, 60], 150, .15],
      [.76, [50, 380], 26, -14, [240, SOLE, 0], [-230, SOLE + 34, 34], [86, 10], [-40, 40], 100, 1],
      [.86, [56, 376], 28, -16, [244, SOLE, 0], [-234, SOLE + 34, 34], [60, 60], [-50, 40], 150, -.5],
      [1.28, [58, 374], 29, -16, [246, SOLE, 0], [-236, SOLE + 34, 34], [50, 70], [-56, 40], 160, -.8],
      [1.8, ...GUARD, 1]]},
    // The roll: a low dive forward onto the near shoulder, legs over, up onto a knee and standing. spin is the turn table above, at how
    // far along the ground (0 to 1 of far) at each time.
    roll: {end: .78, chain: .62, far: 3.8, keys: [[.08, [-20, 420], 30, -10, [100, SOLE, 0], [-110, SOLE + 20, 20], [60, 60], [50, 60], 120, 1],
      [.18, [20, 360], 78, -24, [130, SOLE + 30, 0], [-270, SOLE + 70, 40], [110, 30], [120, 30], 150, 1],
      [.30, [-10, 260], 95, -55, [40, SOLE + 120, 30], [-80, SOLE + 160, 30], [60, 100], [40, 110], 250, 1],
      [.42, [-20, 190], 96, -60, [30, SOLE + 54, 30], [-20, SOLE + 14, 40], [40, 110], [30, 116], 250, 1],
      [.52, [-40, 230], 60, -30, [60, SOLE + 20, 0], [-60, SOLE, 30], [70, 60], [40, 70], 140, 1],
      [.60, [-60, 260], 34, -26, [80, SOLE, 0], [-150, SOLE + 10, 60], [40, 50], [20, 62], 120, 1],
      [.78, ...GUARD, 1]],
      turn: [[0, 0], [.08, 0], [.18, .55], [.30, 1.7], [.42, 3.5], [.52, 5.6], [.60, 6.283], [.78, 6.283]],
      spin: SPIN,
      at: [[0, 0], [.08, 0], [.18, .22], [.30, .52], [.42, .77], [.52, .91], [.60, .97], [.78, 1]]}
  };
  // A move played from a start pose: from guard, or from the pose another move stood in at its chain point. The frame list's name says
  // which: 'l2s1.l1' is light 2 at chain step 1 after light 1. step is the chain step for an attack (its gather pose), none for the roll.
  const startOf = from => from ? keyAt(MOVES[from].keys, MOVES[from].chain, [[0, ...GUARD, 1]]) : [...GUARD, 1];
  // The pose at s secs. The blade is blended as its angle past the forearm (grip), kept between GRIP[0] and GRIP[1]: the blade always leaves
  // the thumb side of the fist, so no frame, in between keys either, shows the sword held upside down.
  function keyAt(keys, s, lead) { const l = [...(lead || []), ...keys]; let n = 0; while (n < l.length - 2 && l[n + 1][0] < s) n++; const [a, b] = [l[n], l[n + 1]], k = clamp((s - a[0]) / (b[0] - a[0]), 0, 1), q = a.slice(1).map((v, i) => i === 7 ? v : between(v, b[i + 1], ease(k)));
    q[7] = q[5][0] + q[5][1] + between(grip(a), grip(b), ease(k)); return q; }
  const GRIP = [-5, 160], grip = key => clamp(turn(key[6][0] + key[6][1], key[8]), ...GRIP);
  const turn = (a, b) => ((b - a) % 360 + 540) % 360 - 180;
  function play(name, from, step) {
    const key = name + (step == null ? '' : 's' + step) + (from ? '.' + from : ''); if (LIST[key]) return key; const M = MOVES[name], l = [[0, ...startOf(from)], ...(step == null ? [] : [[GATHER, ...STEPS[step].g]]), ...M.keys];
    LIST[key] = {n: Math.round(M.end * 40), at: t => { const q = keyAt(l, t * M.end); return P(q[0], q[1], q[3], q[4], arm(q[5]), arm(q[6]), {head: q[2], hand: 'fist', blade: q[7], bl: q[8]}); }}; return key;
  }
  const along2 = (l, s) => { let n = 0; while (n < l.length - 2 && l[n + 1][0] < s) n++; const [a, b] = [l[n], l[n + 1]], k = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); return a.slice(1).map((v, i) => mix(v, b[i + 1], k)); };
  const between = (a, b, k) => typeof a === 'number' ? mix(a, b, k) : a.map((v, i) => mix(v, b[i], k)), arm = ([upper, elbow]) => ({upper, elbow});
  // through(keys, t, even): the pose t of the way through; even: that part of it goes at one speed, as a blade coming down does.
  const through = (keys, t, even) => { let n = 0; while (n < keys.length - 2 && keys[n + 1][0] < t) n++; const [a, b] = [keys[n], keys[n + 1]], k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), q = a.slice(1).map((v, i) => between(v, b[i + 1], even && even(a[0]) ? k : ease(k))); return P(q[0], q[1], q[3], q[4], arm(q[5]), arm(q[6]), {head: q[2], hand: 'fist', blade: q[7], bl: q[8]}); };
  Object.assign(LIST, {guard: {n: 1, at: () => through([[0, ...GUARD], [1, ...GUARD]], 0)}, block: {n: 1, at: () => through([[0, ...BLOCK], [1, ...BLOCK]], 0)}, cut: {n: 48, at: t => through(CUT, t, a => a >= WIND && a < DONE)}, draw: {n: 16, at: t => ({...through(DRAW, t), bare: t < .38})}});
  // pose(frame, style): the picture of that name with a sword in the hand: standing is on guard; walking and running, the sword arm is held ready while the rest goes on as always.
  function pose(frame, style) {
    const key = frame.split(':')[0], q = key === 'stand' ? LIST.guard.at(0) : Poses.at(frame, style); if (q.blade != null) return q; const a = q.nearArm.upper || 0;
    if (key === 'walk') return {...q, hand: 'fist', nearArm: arm([18 + .18 * a, 66]), blade: 136 + .18 * a}; if (key === 'run') return {...q, hand: 'fist', nearArm: arm([-8 + .5 * a, 78]), blade: 118 + .5 * a}; return {...q, hand: 'fist', blade: a + (q.nearArm.elbow || 0) + 62};
  }
  return {pose, WIND, CUTS, MEET, DONE, MOVES, STEPS, GATHER, GRIP, play, along: along2};
})()};
