// PAPER ENGINE, move: how someone gets about in a world: walk, run, jump, crouch, sneak, army crawl, crawl flat, climb ladders, pull up onto things, fall, land, swim and dive.
// PE.Mover(world) gives step(c, input, dt) for anybody, you or not. input: {x, y (up the screen: away), run, jump (just pressed), down (just pressed), hold (the down button is held)}.
// input.x is east and input.y north; with a view that turns, input.up and input.side are the stick itself, and set.view is the view.
// c needs {x, y, z}; step keeps c.state, c.frame (its picture), c.sx, c.doing (the move's name, in words).
// PART needs: base world poses
PE.Mover = (world, set = {}) => {
  const {clamp, Poses} = PE;
  // seen(dx, dz): how somebody going that way looks from here: 'away' from us, 'near' (towards us) or '' (side on).
  const eye = set.view, seen = (dx, dz) => { const a = eye ? dx * eye.s + dz * eye.c : dz; return a > .7 ? 'away' : a < -.7 ? 'near' : ''; };
  const T = {walk: 4.2, run: 10.5, crouch: 1.7, crawl: 1.25, prone: .8, climb: 1.7, swim: 3, sprint: 4.6, dive: 3.2, jump: 7.4, gravity: 20, reach: 3.5, hard: 5.5, ...set};
  // TALL: how much room each way of standing needs over it, in units (two feet each).
  const TALL = {stand: 2.95, crouch: 2.35, crawl: 1.62, prone: 1}, R = .35, FLOAT = 1.9;
  const NAMES = {stand: ['Stand', 'Walk', 'Run'], crouch: ['Crouch', 'Sneak'], crawl: ['On your elbows', 'Crawl'], prone: ['Lie flat', 'Flat crawl']};
  const start = c => Object.assign({state: 'ground', want: 'stand', stance: 'stand', y: 0, vy: 0, vx: 0, vz: 0, face: 1, sx: 1, t: 0, frame: 'stand:0', doing: 'Stand', peak: 0}, c);
  const go = (c, state, more) => Object.assign(c, {state, st: 0}, more);
  // play(c, key, dist, dt): the picture of a move that goes round as ground is covered, but walking and running never much quicker than legs go.
  const play = (c, key, dist, dt) => { if (dt) dist = Math.min(dist, 1.15 * dt * Poses.far(key, c.look && c.look.moves) / Poses.secs(key, c.look && c.look.moves)); if (c.key !== key) { c.key = key; if (!/walk|run/.test(key)) c.t = 0; } c.t = ((c.t + (c.back ? -1 : 1) * dist / Poses.far(key, c.look && c.look.moves)) % 1 + 1) % 1; c.frame = Poses.frame(key, c.t); };
  const show = (c, key, t) => { c.key = key; c.frame = Poses.frame(key, Math.min(.999, t)); };
  // slide(c, vx, vz, dt, high, step): moves c by that much, held back by what is solid. Returns how far it really went.
  const slide = (c, vx, vz, dt, high, step) => { const x = c.x, z = c.z; c.x += vx * dt; c.z += vz * dt; c.hit = world.push(c, high, step, R); return Math.hypot(c.x - x, c.z - z); };
  // ladder(c, v): the ladder c is walking against, or stands at the top of.
  // on(c, l): where c is by a ladder: [how far past it, how far to its side].
  const on = (c, l) => [(c.x - l.mx) * l.dx + (c.z - l.mz) * l.dz, Math.abs((c.x - l.mx) * l.dz + (c.z - l.mz) * l.dx)];
  const ladder = c => world.ladders.find(l => { const [a, b] = on(c, l); return b < l.wide + .3 && Math.abs(a + .5) < .6 && c.y < l.y1 - .6 && c.y > l.y0 - 2.4; });
  const headOf = c => world.ladders.find(l => { const [a, b] = on(c, l); return b < l.wide + .3 && Math.abs(c.y - l.y1) < .3 && Math.abs(a - .6) < 1; });
  const pushing = (i, l) => i.x * l.dx + i.y * l.dz;   // how hard the stick is pushed towards a ladder
  const grab = (c, l, y) => go(c, 'ladder', {ladder: l, pushed: true, way: [l.dx, l.dz], x: l.mx - l.dx * .42, z: l.mz - l.dz * .42, y, vy: 0, face: l.dx || c.face, want: 'stand'});
  // edge(c, i): something ahead that can be climbed onto: {x, z, y: its edge; dx, dz: which way over it}, or null.
  function edge(c, i) {
    const m = Math.hypot(i.x, i.y), dirs = m > .3 ? [[i.x / m, i.y / m]] : [c.way || [c.face, 0]];
    for (const [dx, dz] of dirs) for (const far of [.6, .85]) { const x = c.x + dx * far, z = c.z + dz * far, p = world.pool(c.x, c.z), {h, on} = world.floor(x, z, c.y, T.reach);
      if (on && on.noclimb || h - c.y <= world.STEP || !on && !(p && !world.pool(x, z))) continue;
      if (world.roof(x, z, h, .1) - h < TALL.crawl || world.roof(c.x, c.z, c.y) < h + 1) continue; return brink(c, dx, dz, h); }
    return null;
  }
  // brink(c, dx, dz, h): the edge of what is h high, straight ahead or straight to the side of c, whichever is nearer to the way they are going.
  function brink(c, dx, dz, h) {
    const ways = [[Math.sign(dx), 0], [0, Math.sign(dz)]].filter(([a, b]) => a || b).sort((a, b) => Math.abs(b[0] * dx + b[1] * dz) - Math.abs(a[0] * dx + a[1] * dz));
    for (const [a, b] of ways) for (let d = 0; d < 1.6; d += .04) { const x = c.x + a * d, z = c.z + b * d; if (Math.abs(world.floor(x, z, c.y, T.reach + 1).h - h) < .05) return {x: a ? x + a * .12 : c.x, z: b ? z + b * .12 : c.z, y: h, dx: a, dz: b}; }
    return {x: c.x + dx * .4, z: c.z, y: h, dx: Math.sign(dx) || 1, dz: 0};
  }
  // climb(c, e): up and over an edge. It starts as far through the pull as the edge is high; one too high to stand and hold is jumped for (from).
  const climb = (c, e) => { const k = Poses.pullFrom(e.y - c.y), short = Math.min(0, (470 - Poses.hipOver(k)) * Poses.UNIT - (e.y - c.y)); return go(c, 'pull', {edge: e, k0: k, short, from: [c.x, c.y, c.z], secs: .3 + 1.25 * (1 - k), vy: 0, face: e.dx || c.face, way: [e.dx, e.dz]}); };
  const S = {
    ground(c, i, dt) {
      const m = Math.min(1, Math.hypot(i.x, i.y)), w = world.pool(c.x, c.z); if (Math.abs(i.x) > .12) c.face = Math.sign(i.x);
      if (w && world.floor(c.x, c.z, c.y).h < w.level - FLOAT - .15 && c.y < w.level - FLOAT) return go(c, 'swim', {want: 'stand'});
      const rd = c.want === 'stand' && c.stance === 'stand' && c.ride; c.pushing = i.run; const press = i.jump; if (press) {
        if (c.want === 'prone') { c.want = 'crouch'; } else {
          const e = !rd && edge(c, i); if (e && !(c.fast && e.y - c.y < 1.1)) return climb(c, e);
          if (c.stance !== 'crawl' && world.roof(c.x, c.z, c.y) > c.y + TALL.stand + .5) { if (rd && !rd.hop) return; c.want = 'stand'; return go(c, 'air', {vy: T.jump * (rd ? Math.sqrt(rd.hop) : 1), peak: c.y, leapt: true}); } } }
      if (i.down && !rd) c.want = c.want === 'stand' ? 'crouch' : 'stand'; if (i.flat) c.want = 'prone';
      // How much room there is, here and just ahead, decides how low you go: crouched, you go down to a crawl by yourself to fit under something.
      const d = m || 1, room = Math.min(world.roof(c.x, c.z, c.y), world.roof(c.x + i.x / d * .9, c.z + i.y / d * .9, c.y)) - c.y, here = world.roof(c.x, c.z, c.y) - c.y;
      c.stance = c.want === 'prone' ? 'prone' : c.want === 'stand' && here >= TALL.stand ? 'stand' : here < TALL.crawl ? 'prone' : room >= TALL.crouch ? 'crouch' : 'crawl';
      const st = c.stance, deep = w && c.y < w.level - .6, on = st === 'stand' && rd, run = !on && i.run && st === 'stand' && m > .4 && !deep, sp = (st === 'stand' ? on ? T.walk * m * on.speed * (i.run ? on.push : 1) : run ? T.run : T.walk * m : T[st] * m) * (c.slow || 1) * (deep ? .55 : 1);
      const high = st === 'stand' ? TALL.stand : st === 'prone' ? TALL.prone : TALL.crawl; c.fast = run;
      const l = m > .4 && st === 'stand' && ladder(c); if (l && pushing(i, l) > .4) return grab(c, l, Math.max(c.y, l.y0));
      const went = slide(c, i.x / d * sp, i.y / d * sp, dt, high, world.STEP), f = world.floor(c.x, c.z, c.y), moving = went > .25 * dt;
      if (f.h < c.y - (f.on && f.on.ramp ? .6 : .55)) return go(c, 'air', {vy: 0, peak: c.y, leapt: false});
      c.y += clamp(f.h - c.y, -9 * dt, 7 * dt); c.on = f.on; if (on) return on.pose(c, moving, dt);
      const key = {stand: run && went / dt > T.walk * 1.2 * (c.slow || 1) ? 'run' : 'walk', crouch: 'sneak', crawl: 'crawl', prone: 'prone'}[st];
      if (moving) play(c, key, went, st === 'stand' ? dt : 0); else if (st === 'stand') show(c, 'stand', 0); else if (st === 'crouch') show(c, 'crouch', 0); else { c.key = key; c.frame = Poses.frame(key, c.t); }
      c.doing = moving && deep ? 'Wade' : moving && f.on && f.on.says && st === 'stand' ? f.on.says : NAMES[st][moving ? key === 'run' ? 2 : 1 : 0];
    },
    air(c, i, dt) {
      const m = Math.max(1, Math.hypot(i.x, i.y)), rd = c.want === 'stand' && c.ride, sp = rd ? T.walk * rd.speed * (i.run ? rd.push : 1) : c.fast ? T.run : T.walk; if (Math.abs(i.x) > .12) c.face = Math.sign(i.x);
      slide(c, i.x / m * sp, i.y / m * sp, dt, 2.4, .25); c.vy -= T.gravity * dt; c.y += c.vy * dt; c.peak = Math.max(c.peak, c.y);
      const roof = world.roof(c.x, c.z, c.y); if (c.vy > 0 && c.y + 2.7 > roof) { c.y = roof - 2.7; c.vy = 0; }
      if (i.jump) { const e = edge(c, i); if (e) return climb(c, e); }
      const w = world.pool(c.x, c.z), f = world.floor(c.x, c.z, c.y, .3), fell = c.peak - c.y; c.doing = c.leapt && fell < 2.5 ? 'Jump' : 'Fall';
      if (w && f.h < w.level - FLOAT && c.y < w.level - FLOAT) return go(c, 'dive', {vy: clamp(c.vy * .45, -7, 0), splash: 1, sink: .9});
      if (c.y <= f.h) { const hard = fell > T.hard && !(f.on && f.on.soft); c.y = f.h; c.on = f.on; if (fell < 1.6 && !hard) return go(c, 'ground', {vy: 0}); return go(c, 'land', {vy: 0, hard, secs: hard ? .95 : .28}); }
      if (rd && c.leapt) rd.pose(c, false, dt, true); else if (c.leapt && fell < 2.2) show(c, 'jump', (1 - c.vy / T.jump) / 2); else { c.key = 'fall'; c.frame = Poses.frame('fall', c.st * 1.6); }
    },
    land(c, i, dt) { const k = c.st / c.secs; if (k >= 1) return go(c, 'ground'); show(c, 'land', c.hard ? Math.max(0, k * 1.8 - .8) : k); c.doing = c.hard ? 'Hard landing' : 'Land'; },
    // On a ladder up and down go up and down, and so does walking into it or away from it. The picture is worked out from the height, so hands and feet stay on the rungs.
    ladder(c, i, dt) {
      const l = c.ladder, into = pushing(i, l), up = i.up ?? i.y, side = i.side ?? i.x; if (into < .3) c.pushed = false;
      // Still pushing into it, as when you walked up to it, is up, whichever way you look.
      const way = c.pushed || Math.abs(side) > Math.abs(up) ? into : up, v = Math.abs(way) > .2 ? way * T.climb : 0; c.doing = v ? v > 0 ? 'Climb up' : 'Climb down' : 'Hang on a ladder'; if (l.dx) c.face = l.dx;
      if (i.jump) return go(c, 'air', {vy: 3.5, peak: c.y, x: c.x - l.dx * .5, z: c.z - l.dz * .5, leapt: true, face: l.dx ? -l.dx : c.face, way: [-l.dx, -l.dz]});
      c.y += v * dt; if (c.y > l.y1 - 1.5 && v > 0) return climb(c, {x: l.mx, z: l.mz, y: l.y1, dx: l.dx, dz: l.dz});
      const w = world.pool(c.x, c.z), f = world.floor(c.x, c.z, c.y, .2).h; if (v < 0 && w && c.y < w.level - FLOAT - .4) return go(c, 'swim', {x: c.x - l.dx * .6, z: c.z - l.dz * .6}); if (c.y <= f && v < 0) { c.y = f; c.x -= l.dx * .5; c.z -= l.dz * .5; return go(c, 'ground'); }
      c.key = 'climb' + seen(l.dx, l.dz); c.t = (((c.y - l.y0) / (2 * Poses.RUNG)) % 1 + 1) % 1; c.frame = Poses.frame(c.key, c.t);
    },
    // Pulling up: the picture hangs from the edge itself (at), so the hands never leave it; x, y, z go along for the camera and what is in front of what.
    pull(c, i, dt) {
      const q = Math.min(1, c.st / c.secs), k = c.k0 + (1 - c.k0) * q, e = c.edge, up = clamp(c.st / .2, 0, 1), over = k > .8, on = over ? .5 * (k - .8) / .2 + .02 : -.12, [x, y, z] = c.from, go2 = clamp(c.st / .15, 0, 1);
      c.at = {x: e.x, y: e.y + c.short * (1 - up) * (1 - up), z: e.z}; c.x = x + (e.x + e.dx * on - x) * (over ? 1 : go2); c.z = z + (e.z + e.dz * on - z) * (over ? 1 : go2); c.y = over ? e.y : y + (e.y - y) * clamp((k - c.k0) / (.8 - Math.min(.79, c.k0)), 0, 1) * .98;
      c.doing = 'Pull up'; show(c, 'pull' + seen(e.dx, e.dz), k);
      if (q >= 1) { c.at = null; c.x = e.x + e.dx * .5; c.z = e.z + e.dz * .5; c.y = e.y; world.push(c, TALL.crawl); go(c, 'land', {hard: false, secs: .3}); }
    },
    swim(c, i, dt) {
      const w = world.pool(c.x, c.z); if (!w) return go(c, 'air', {vy: 0, peak: c.y}); const m = Math.min(1, Math.hypot(i.x, i.y)), d = m || 1, sp = (i.run ? T.sprint : T.swim) * m; if (Math.abs(i.x) > .12) c.face = Math.sign(i.x);
      const l = m > .4 && ladder(c); if (l && pushing(i, l) > .4) return grab(c, l, c.y);
      if (i.jump) { const e = edge(c, i); if (e) return climb(c, e); } if (i.down || i.flat) return go(c, 'dive', {vy: -2.5, sink: .5});
      const went = slide(c, i.x / d * sp, i.y / d * sp, dt, 2, world.STEP); c.y += (w.level - FLOAT - c.y) * Math.min(1, dt * 6); if (w.floor(c.x) > w.level - FLOAT) return go(c, 'ground');
      if (went > .3 * dt) { play(c, 'swim', went); c.doing = 'Swim'; } else { c.key = 'tread'; c.frame = Poses.frame('tread', c.st * .6); c.doing = 'Tread water'; }
    },
    // Under the water: hold down to go deeper, jump to come up; let go of both and you rise slowly.
    dive(c, i, dt) {
      const w = world.pool(c.x, c.z); if (!w) return go(c, 'air', {vy: 0, peak: c.y}); const m = Math.min(1, Math.hypot(i.x, i.y)), d = m || 1; if (Math.abs(i.x) > .12) c.face = Math.sign(i.x); c.sink = Math.max(0, (c.sink || 0) - dt); if (i.jump) c.rise = .8; c.rise = Math.max(0, (c.rise || 0) - dt);
      const want = i.hold ? -2.6 : c.rise ? 3.4 : c.sink ? -1.5 : 1.3; c.vy += (want - c.vy) * Math.min(1, dt * 4); const went = slide(c, i.x / d * T.dive * m, i.y / d * T.dive * m, dt, 1.4, world.STEP);
      c.y = Math.max(w.floor(c.x) - .5, c.y + c.vy * dt); if (c.y >= w.level - FLOAT && c.vy > 0) return go(c, w.floor(c.x) > w.level - FLOAT ? 'ground' : 'swim', {vy: 0, rise: 0}); if (w.floor(c.x) > w.level - FLOAT) return go(c, 'ground', {vy: 0, y: w.floor(c.x)});
      play(c, 'dive', went + dt * .5); c.doing = 'Underwater';
    },
    sit(c, i) { show(c, 'sit', 0); c.doing = 'Sit'; if (c.st > .3 && (i.jump || i.down || Math.hypot(i.x, i.y) > .4)) go(c, 'ground', {x: c.seat.x + (c.seat.off ? c.seat.off[0] : 0), z: c.seat.z + (c.seat.off ? c.seat.off[1] : -.8), y: c.seat.y || 0}); },
    // In a move of its own, such as a swing (engine/combat.js): c.act(c, dt) does the drawing and says how fast to go, [east, north], or null when it is over. Walls and the ground hold as always.
    act(c, i, dt) { const v = c.act(c, dt); if (!v) { c.act = null; return go(c, 'ground'); } if (v[0] || v[1]) slide(c, v[0], v[1], dt, TALL.stand, world.STEP); const f = world.floor(c.x, c.z, c.y); if (f.h < c.y - .6) { c.act = c.sweep = null; return go(c, 'air', {vy: 0, peak: c.y, leapt: false}); } c.y += clamp(f.h - c.y, -9 * dt, 7 * dt); c.on = f.on; },
    // Held by something else (a car, a scene): it does the moving.
    held() {}
  };
  // held: not on their feet for now, or not up to walking; sway: how crooked they walk; lame: no running (engine/life.js sets them). aim(): the way they keep facing whichever way they go, [east, north] (engine/combat.js); back: they are walking backwards.
  function step(c, i, dt) { if (c.held || c.sway) { const a = c.sway ? Math.sin((c.swayT = (c.swayT || 0) + dt) * 1.9) * c.sway : 0; i = c.held ? {x: 0, y: 0} : {...i, x: i.x * Math.cos(a) - i.y * Math.sin(a), y: i.x * Math.sin(a) + i.y * Math.cos(a)}; } if (c.lame && i.run) i = {...i, run: false}; c.st = (c.st || 0) + dt; c.keen = Math.hypot(i.x, i.y);  if (/ground|air|swim|dive/.test(c.state) && Math.hypot(i.x, i.y) > .12) { const m = Math.hypot(i.x, i.y); c.way = [i.x / m, i.y / m]; } if (c.aim) { const a = c.aim(), m = Math.hypot(i.x, i.y); if (a) { c.back = m > .12 && (i.x * a[0] + i.y * a[1]) / m < -.35; c.way = a; } } S[c.state](c, i, dt); if (eye) { eye.face(c, dt); return c; } const a = clamp(c.face - c.sx, -dt * 9, dt * 9); c.sx += a; return c; }
  // sit(c, seat {x, y, z, high, off: which way you get up, [x, z]}). down(c): from the top of a ladder, onto it.
  return {start, step, TALL, T, act: (c, fn) => go(c, 'act', {act: fn, want: 'stand', stance: 'stand', fast: false}), sit: (c, seat) => go(c, 'sit', {seat, x: seat.x, z: seat.z, y: seat.high, want: 'stand', face: seat.face || 1, way: [seat.face || 1, 0]}), headOf, down: (c, l) => grab(c, l, l.y1 - 1.6), hold: c => go(c, 'held'), free: (c, x, z) => go(c, 'ground', {x, z, y: 0, vy: 0, want: 'stand'}),
    // spot(c): where c is drawn {x, y, z}: in the water a pose is measured from the surface, or from the middle of the body under it; pulling up, from the edge.
    spot: c => c.state === 'pull' && c.at ? c.at : {x: c.x, z: c.z, y: /^(swim|tread)/.test(c.frame) ? world.pool(c.x, c.z) ? world.pool(c.x, c.z).level : c.y : c.frame.startsWith('dive') ? c.y + 1 : c.y}};
};
