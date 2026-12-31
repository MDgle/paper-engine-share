// PAPER ENGINE, combat: fighting. One way of doing it for everybody, with two sets of timings and buttons, PE.Styles: which of them a game has is up to whoever makes it (engine/sys-combat.js).
// A move goes through three parts: wind (lifting the weapon), hit (it comes down and can cut), rest (standing up again), in seconds. While it can cut, everything that can be hit and stands in a wedge of ground before you, as far as the blade
// reaches (engine/weapon.js), is hit once. The wedge is wider than the picture shows, since people are flat and the ground isn't.
// What can be hit says so: target: {x, y, z, r: how round it is, high, hurt({n, way})}, on a placed thing (engine/kind-dummy.js), in host.targets or a fighter's (host.fighters, engine/fighter.js). Nobody else can be.
// PE.Combat(host, style) gives {input(stick, dt): call it every step just before the mover, with what the controls read; it gives that back as the mover should have it; press(on): the sword button; over(): painted over the picture;
// out: is the weapon in the hand; lock: who you are locked on to; says(): what A does, in a word, or ''; away(): put away at once; remove()}. Every number here is a placeholder, to be tuned by hand.
// PART needs: base view poses move people weapon placed
// PE.CombatRules: every number of the way of fighting the combat lab settled on, as data, so that a combat crafter can change any of it later. All placeholders, to be tuned by hand.
// stamina: on, max, refill (a second), wait (before it refills), costs of each move, onEmpty: you may act on your last drop and go below empty. stance: the bar under an enemy's health that hits wear down; at 0 it reels for
// broken seconds and the next hit does crit times as much. guard: held C (the dodge button while the sword is out) blocks blows from in front; parry: raising it this long before a blow lands throws the attacker open. dodge: C tapped (shorter than tap) rolls the way
// the stick points, or with the stick still hops back; iframes: how long each can't be hit. lock: a tap of the sword button locks on and then moves to the next enemy (cycle); held, it lets go and puts the sword away.
// shapes: where a swing can hit is a shape on the ground pointing from your feet along your aim: toward who you are locked on to, or the way you last went; sweeps
// are a slice of circle spread degrees each side, thrusts a strip thrust units each side of the line; show: they are drawn while they can hit. stop: the hit pause. you: your health, knock-back, and safe: how long you
// can't be hit again after a hit. enemy: the sparring fighters (engine/fighter.js). pack: who may swing (free: anyone in reach, one: one at a time), circle: the waiting ones go round you, feint: how often a wind-up is
// a fake, friendlyFire: their swings hit each other too. timing: how long your own moves take, each part times the weapon's (wind, hit, rest) and the
// roll, 1 being as they are; buffer: how long before a move ends a press is remembered for the next one. draw: start: you begin with the sword out, as in the combat lab. With it put away A always jumps: only the sword button
// takes it out.
// A world may carry its own (level.combat, made in the combat crafter, combatcrafter/): PE.CombatRead fills in whatever it leaves out from these.
PE.CombatRules = {
  stamina: {on: true, max: 100, refill: 45, wait: .6, onEmpty: false, costs: {light: 18, power: 32, roll: 24, hop: 14, block: 22}},
  stance: {on: true, max: 100, refill: 30, wait: 2.5, light: 20, power: 40, parry: 55, broken: 1.8, crit: 3},
  guard: {on: true, parry: .18},
  dodge: {roll: true, hop: true, tap: .16, iframes: .43, hopIframes: .25, hopFar: 1.6, hopTime: .32},
  lock: {cycle: true},
  shapes: {spread: 60, thrust: .55, show: true},
  stop: .06,
  you: {health: 100, knock: .6, safe: 0},
  enemy: {health: 120, wind: .7, rest: .9, n: 15, spread: 55, speed: .55},
  pack: {who: 'free', circle: true, feint: .25, friendlyFire: false},
  timing: {wind: 1, hit: 1, rest: 1, roll: 1, buffer: .45},
  draw: {start: true}
};
// PE.CombatRead(o): a whole set of rules from o, which may be part of one or come from outside: every number, switch and choice o leaves out or gets wrong is PE.CombatRules' own. Numbers are kept between 0 and 1000;
// a word must be one of PE.CombatChoices.
PE.CombatChoices = {who: ['free', 'one']};
PE.CombatRead = (o, base = PE.CombatRules) => {
  const out = {}, has = o && typeof o === 'object';
  for (const k in base) { const d = base[k], v = has ? o[k] : undefined; out[k] = d && typeof d === 'object' ? PE.CombatRead(v, d) : typeof d === 'number' ? Number.isFinite(v) ? Math.min(1000, Math.max(0, v)) : d : typeof d === 'boolean' ? typeof v === 'boolean' ? v : d : (PE.CombatChoices[k] || []).includes(v) ? v : d; }
  return out;
};
PE.Styles = {
  // The combat lab's (2026-12-29, the default): A attacks (tap light, hold power); C (crouch's button, the dodge button) tapped rolls the way of the stick or hops back with it still, held guards, and a guard raised just in time parries; the sword
  // button locks on and moves along the enemies, and held lets go and puts the sword away. Stamina, stances, aimed hit shapes and the sparring fighters all go by PE.CombatRules.
  mix: {name: 'Combat lab', mix: true, lock: false, attack: 'jump', cut: {wind: .45, hit: .2, rest: .6, n: 10}, moves: true, roll: false, step: .7, stop: .06, early: .45},
  // Lock On: quick; you always face who you are locked on to, and each swing takes you into line with them. B attacks. step: how far a swing carries you at most, stop: how long both stand still when it lands, early: how long before the end of a move a press still counts.
  lock: {name: 'Lock On', lock: true, attack: 'tap', cut: {wind: .1, hit: .12, rest: .2, n: 10}, step: 2.4, stop: .05, early: .16},
  // Souls Hunter: slow and heavy; it goes where the stick pointed when you pressed, and nothing calls it off. A attacks.
  // Souls Hunter plays the timed moves in PE.WeaponMoves.sword.MOVES (moves: true): tap A for the light attack, hold A for the power
  // attack, a remembered press chains the next one the other way round, and Crouch rolls while the sword is out (roll: true).
  souls: {name: 'Souls Hunter', lock: false, attack: 'jump', cut: {wind: .45, hit: .2, rest: .6, n: 10}, moves: true, roll: true, step: .7, stop: .09, early: .45}
};
PE.Combat = (host, kind) => {
  const {view, world, you, move, people} = host, {clamp, Poses} = PE, {g} = view, S = PE.Styles[kind] || PE.Styles.mix, RULE = PE.CombatRead(host.level && host.level.combat || host.combatRules), HOLD = .35, FAR = 13, LOSE = 18, WEDGE = Math.cos(58 * Math.PI / 180);
  // early is what a press near the end of a move asked for next ('cut' or 'roll'), now the move playing ('l1', 'h2', 'roll'...),
  // cWas whether Crouch was down last frame, spun whether the roll turned the picture (cleared if the roll ends any other way).
  // W: the weapon in your hand (arm(name) changes it); SW its stats. The rest is the combat lab's: st your stamina and stUse how long since you spent it, hp your health, safe how long you can't be hit, guard whether
  // your guard is up and guardT when it went up, bT how long the dodge button (C) has been down, bWas whether it was down last step, downT how long you have lain beaten.
  // boost(k), MAX(): what levels and stats add (engine/stats.js: 'health' to your health, 'power' to every blow, 'guard' off every blow you take), and your health with it.
  const boost = k => host.stats && host.systems && host.systems.on('stats') ? host.stats.boost(k) : 0, MAX = () => RULE.you.health + boost('health');
  let W = PE.Weapon('short'), SW = W.stats, M = W.moves, st = RULE.stamina.max, stUse = 9, hp = MAX(), safe = 0, guard = false, guardT = -9, bT = 0, bWas = false, downT = 0;
  let out = false, lock = null, down = 0, held = false, taps = 0, early = false, left = 0, floats = [], t = 0, now = null, cWas = false, spun = false;
  const targets = () => [...new Set([...host.placed.list.map(q => q.target).filter(Boolean), ...(host.targets || []), ...[...(host.fighters || [])].map(f => f.target)])], gap = q => Math.hypot(q.x - you.x, q.z - you.z), note = w => { if (host.systems) host.systems.note(w); };
  const toward = q => { const d = gap(q); return d > .01 ? [(q.x - you.x) / d, (q.z - you.z) / d] : null; };
  // pick(): who to lock on to: the nearest, those before you sooner than those behind you.
  const pick = () => { const w = you.way || [you.face || 1, 0], cost = q => { const a = toward(q); return gap(q) * (a && a[0] * w[0] + a[1] * w[1] > -.1 ? 1 : 2); }; return targets().filter(q => !q.down && gap(q) < FAR && Math.abs(q.y - you.y) < 3).sort((a, b) => cost(a) - cost(b))[0] || null; };
  const hold = q => { lock = q; you.aim = q ? () => toward(q) : null; if (!q) you.back = false; };
  const ready = () => you.state === 'ground' && !you.car && !you.held && !you.ride && !(host.eyes && host.eyes.now) && world.roof(you.x, you.z, you.y) > you.y + move.TALL.stand;
  // take(), put(): the sword comes out, or goes away, in a short move of its own; away(): at once, as when you begin to climb or swim.
  const DRAW = .3, along = back => { let s = 0; move.act(you, (c, dt) => { s += dt; const k = clamp(s / DRAW, 0, 1); c.frame = Poses.frame('draw', Math.min(.999, back ? 1 - k : k)); c.doing = back ? 'Put the sword away' : 'Draw the sword'; if (k < 1) return [0, 0]; if (back) away(); return null; }); };
  function take() { if (!ready()) return note(you.ride ? 'Get off first.' : 'Not here.'); out = true; you.weapon = W; along(false); if (S.lock) hold(pick()); show(); }
  const put = () => { hold(null); early = false; if (ready()) along(true); else if (you.state !== 'act') away(); };
  function away() { out = false; you.weapon = you.sweep = null; early = false; guard = false; hold(null); show(); }
  const show = () => { if (o.changed) o.changed(); };
  // shapeOf(name): where a move of the combat lab's can hit: the weapon's own shape for light or power attacks if it has one (engine/hitshape.js), else the thrusts (light 3, power 1) a strip and the others a slice
  // of circle, as far as the blade reaches times the weapon's reach.
  const THRUSTS = {l3: 1, h1: 1}, base = name => { const far = W.reach() * SW.reach, which = name[0] === 'h' ? 'power' : 'light', own = W.shapes[which] || M.kit && M.kit[which]; if (own) return {own, far}; return THRUSTS[name] ? {line: true, far: far * 1.15, w: RULE.shapes.thrust} : {far, half: RULE.shapes.spread * Math.PI / 180}; };
  // A move from the D-pad (name@up, @down, @side): a melee up attack hits in a wide arc close in, a down attack all round your feet, a side attack reaches a little further; a weapon that shoots keeps its own shape.
  const DSHAPE = {up: PE.HitShape.read({kind: 'sweep', far: .85, spread: 80}), down: PE.HitShape.read({kind: 'around', far: .75})};
  const shapeOf = name => { const [nm, dir] = name.split('@'), sh = base(nm); if (!dir || M.shot) return sh; if (dir === 'side') return {...sh, far: sh.far * 1.15}; return {own: DSHAPE[dir], far: sh.far}; };
  // within(c, q, sh, w): does q stand in the shape sh, laid on the ground from c's feet along w? A body counts by its edge (q.r), and must be about as high as c.
  const within = (c, q, sh, w) => { const dx = q.x - c.x, dz = q.z - c.z, u = dx * w[0] + dz * w[1], v = Math.abs(dz * w[0] - dx * w[1]), d = Math.hypot(dx, dz); if (sh.own) return PE.HitShape.hits(sh.own, sh.far, c, q, w); if (Math.abs((q.y || 0) - c.y) > 1.5) return false;
    if (sh.line) return u > -q.r && u - q.r <= sh.far && v - q.r <= sh.w; return d - q.r <= sh.far && (d < q.r + .6 || Math.atan2(v, u) <= sh.half + Math.asin(Math.min(1, q.r / d))); };
  // hits(c, n, struck, name): whoever stands where the move can hit now and hasn't been hit by this swing yet: in the combat lab's way of fighting the move's shape, otherwise the old wedge.
  function hits(c, n, struck, name) {
    if (S.mix) { let any = false; const sh = shapeOf(name), w = c.way || [c.face, 0]; shown = {c, sh, w, t: .12}; for (const q of targets()) { if (struck.has(q) || q.down || !within(c, q, sh, w)) continue; struck.add(q); any = true;
      deal(c, q, n, name, w); } return any; }
    let any = false; const far = W.reach(), w = c.way || [c.face, 0];
    for (const q of targets()) { if (struck.has(q)) continue; const dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz); if (d - q.r > far || Math.abs(q.y - c.y) > 1.5 || d > q.r + .6 && (dx * w[0] + dz * w[1]) / d < WEDGE) continue;
      struck.add(q); any = true; sfx('hit'); const m = n + boost('power'); q.hurt({n: m, way: d > .01 ? [dx / d, dz / d] : w}); floats.push({x: q.x, y: q.y + q.high, z: q.z, n: m, t: 0, off: (floats.length % 3 - 1) * .5}); }
    return any;
  }
  // deal(c, q, n, name, w): a blow from c lands on q: its damage and the wear on its stance, as the weapon has them, and the number over q's head.
  // sfx(what): the game's sound for it, with Sound on (engine/sys-sound.js gives host.sfx).
  function sfx(what) { if (host.sfx) host.sfx(what); }
  function deal(c, q, n, name, w) { sfx('hit'); const d = Math.hypot(q.x - c.x, q.z - c.z), mv = M.MOVES[name.replace(/@.*/, '')] || {}, dealt = q.hurt({n: Math.round(n * SW.dmg) + boost('power'), way: d > .01 ? [(q.x - c.x) / d, (q.z - c.z) / d] : w, knock: mv.knock, stance: (name[0] === 'h' ? RULE.stance.power : RULE.stance.light) * SW.stance, by: c}); float(q, dealt != null ? dealt : Math.round(n * SW.dmg) + boost('power')); }
  // Weapons that shoot or cast (engine/poses-weapons.js, M.shot): when a move's shot goes, fire() works out at once who it hits, the first in the way or all in its shape, and they are hit when it gets
  // there (later: [secs, what to do]); fx: what is drawn for it (a laser beam, a muzzle flash and its trail, an arrow, a spark or a bolt flying, the ground shaking, a rifle's empty clip with its ting).
  let later = [], fx = [], rounds = 0;
  const tipOf = c => { const p = people.picture(c.look, c.frame, W), e = p.blade; if (!e) return [c.x, (c.y || 0) + 1.7, c.z]; const [x, y] = M.muzzle === 'mid' ? [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2] : e[1], f = c.face || 1; return [c.x + f * x * Poses.UNIT, (c.y || 0) - y * Poses.UNIT, c.z]; };
  function fire(c, name) {
    const mv = M.MOVES[name.split('@')[0]], kind = mv.shot || M.shot, speed = mv.speed || M.speed, first = mv.first != null ? mv.first : M.first, sh = shapeOf(name), w = c.way || [c.face || 1, 0], tip = tipOf(c), dist = q => Math.hypot(q.x - c.x, q.z - c.z);
    let hit = targets().filter(q => !q.down && within(c, q, sh, w)).sort((a, b) => dist(a) - dist(b)); if (first) hit = hit.slice(0, 1); shown = {c, sh, w, t: .12};
    const range = sh.far * (sh.own && sh.own.kind === 'thrust' ? sh.own.far * sh.own.size * sh.own.long : 1), to = hit[0] && kind !== 'quake' ? [hit[0].x, (hit[0].y || 0) + 1.6, hit[0].z] : [c.x + w[0] * range, tip[1], c.z + w[1] * range];
    const go = Math.hypot(to[0] - tip[0], to[2] - tip[2]), fly = speed && kind !== 'quake' && kind !== 'laser' && kind !== 'bullet' && kind !== 'pellets' ? go / speed : 0;
    // pellets: a spread of tracers, one each way across the cone; flame: puffs that drift out and swell, a little off the line each.
    // look(only): the weapon's own parts to draw in flight, centred on themselves:
    // the warhead for a rocket, what leaves the hand (nock) for a thrown thing.
    const look = only => { const all = (PE.Weapons[W.id] || {}).parts || [], l = all.filter(only); if (!l.length) return null; const pts = l.flatMap(p => p.shape), cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length; return l.map(p => ({colour: p.colour, shape: p.shape.map(q => [q[0] - cx, q[1] - cy])})); };
    const aim = Math.atan2(w[1], w[0]), ray = (a, r) => [c.x + Math.cos(aim + a) * r, tip[1], c.z + Math.sin(aim + a) * r];
    // rocket and lob: they burst where they land, hitting everyone within mv.blast of it.
    if (kind === 'rocket' || kind === 'lob') { const at = hit[0] ? [hit[0].x, 0, hit[0].z] : [c.x + w[0] * range, 0, c.z + w[1] * range], R = mv.blast || 1.5, f = Math.hypot(at[0] - tip[0], at[2] - tip[2]) / (speed || 10);
      fx.push({kind, from: tip, to: [at[0], kind === 'lob' ? 0 : tip[1] * .6, at[2]], t: 0, fly: f, life: f, arc: kind === 'lob' ? Math.max(1.5, f * 3) : 0, parts: look(kind === 'rocket' ? p => p.nock || p.label === 'blade' : p => p.nock), face: c.face || 1}); later.push([f, () => { fx.push({kind: 'boom', at, from: at, to: at, t: 0, life: .5, r: R}); for (const q of targets()) if (!q.down && Math.hypot(q.x - at[0], q.z - at[2]) < R + q.r) deal(c, q, mv.n, name, w); }]); return; }
    if (kind === 'pellets') { for (let n = -3; n <= 3; n++) fx.push({kind: 'bullet', from: tip, to: ray(n * .045, range * (.85 + Math.random() * .15)), t: 0, fly: 0, life: .3}); fx.push({kind: 'shell', from: tip, to: tip, t: 0, life: .7, face: c.face || 1}); }
    else if (kind === 'flame') for (let n = 0; n < 3; n++) { const r = range * (.6 + Math.random() * .4), q = ray((Math.random() - .5) * .3, r); q[1] += (Math.random() - .3) * .5; const f = Math.hypot(q[0] - tip[0], q[2] - tip[2]) / speed; fx.push({kind: 'flame', from: tip, to: q, t: 0, fly: f, life: f + .15, r: .15 + Math.random() * .1}); }
    else fx.push({kind, from: tip, to, t: 0, fly, parts: kind === 'knife' ? look(p => p.nock) : null, face: c.face || 1, life: fly + (kind === 'quake' ? .45 : kind === 'laser' ? .16 : kind === 'bullet' ? .4 : .2), at: [c.x, c.y || 0, c.z], r: sh.far * (sh.own && sh.own.kind === 'around' ? sh.own.far * sh.own.size : 1), big: name[0] === 'h'});
    for (const q of hit) later.push([fly * dist(q) / Math.max(.01, go), () => { if (!q.down) deal(c, q, mv.n, name, w); }]);
    if (kind === 'bullet' && M.name === 'rifle' && ++rounds % 8 === 0) { fx.push({kind: 'clip', from: tip, to: tip, t: 0, life: .7, face: c.face || 1}); float(c, 'ting', '#dfe6ea'); }
  }
  // float(q, n, col): a number or a word rising over q's head. shown: the hit shape last used, painted for a moment (RULE.shapes.show).
  let shown = null; const float = (q, n, col) => floats.push({x: q.x, y: (q.y || 0) + (q.high || 2.95), z: q.z, n, col, t: 0, off: (floats.length % 3 - 1) * .5});
  // close(c): does something that can be hit stand right before you already? Then a swing steps no nearer.
  const close = c => { const w = c.way || [c.face, 0]; return targets().some(q => { const dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz); return d < q.r + 1.1 && dx * w[0] + dz * w[1] > 0 && Math.abs(q.y - c.y) < 1.5; }); };
  // into(c, q, secs): how fast to go to stand in line with q, to its left or right on the screen, as far off as the sword is good for, in that many seconds.
  function into(c, q, secs) {
    const a = view.across(c.x, c.z) - view.across(q.x, q.z), s = Math.abs(a) > .15 ? Math.sign(a) : -(c.side || 1), off = clamp(Math.abs(a), q.r + 1, q.r + W.reach() * .72) * s, dx = q.x + view.c * off - c.x, dz = q.z - view.s * off - c.z, d = Math.hypot(dx, dz); if (d < .02) return [0, 0];
    return [dx / d * Math.min(d / Math.max(secs, 1 / 60), 14), dz / d * Math.min(d / Math.max(secs, 1 / 60), 14)];
  }
  // sweep(at): the pale arc a blade leaves in the air, painted with whoever swings it.
  const sweep = at => (g, k) => { const l = []; for (let i = 0; i <= 7; i++) { const u = M.WIND + (at - M.WIND) * i / 7; if (u > at - .17) { const s = people.picture(you.look, Poses.frame('cut', u), W); if (s.blade) l.push(s.blade); } } if (l.length < 2) return; g.beginPath(); l.forEach(([, b]) => g.lineTo(b[0] * k, b[1] * k)); l.reverse().forEach(([a, b]) => g.lineTo((a[0] + (b[0] - a[0]) * .45) * k, (a[1] + (b[1] - a[1]) * .45) * k)); g.closePath(); g.fillStyle = '#ffffffb0'; g.fill(); };
  // swing(): one cut, from beginning to end. It holds still for a moment when it lands, so you feel it.
  function swing(i) {
    const A = S.cut, whole = A.wind + A.hit + A.rest, struck = new Set(), meet = A.wind + A.hit * (M.MEET - M.WIND) / (M.DONE - M.WIND); let s = 0, stop = 0, gone = 0; early = false; left = whole; const m = Math.hypot(i.x, i.y); if (!lock && m > .2) you.way = [i.x / m, i.y / m];
    move.act(you, (c, dt) => {
      if (stop > 0) { stop -= dt; return [0, 0]; } s += dt; left = whole - s; if (s >= whole) { c.sweep = null; return null; }
      const at = s < A.wind ? M.WIND * s / A.wind : s < A.wind + A.hit ? M.WIND + (M.DONE - M.WIND) * (s - A.wind) / A.hit : M.DONE + (1 - M.DONE) * (s - A.wind - A.hit) / A.rest;
      c.frame = Poses.frame('cut', Math.min(.999, at)); c.doing = 'Swing a sword'; c.sweep = at > .4 && at < M.DONE + .06 ? sweep(at) : null;
      if (at >= M.CUTS && s < A.wind + A.hit + dt && hits(c, A.n, struck)) stop = S.stop;
      if (s > meet || gone >= S.step) return [0, 0];
      const v = lock ? into(c, lock, meet - s) : s > A.wind * .7 && !close(c) ? c.way.map(q => q * S.step / (meet - A.wind * .7)) : [0, 0]; gone += Math.hypot(...v) * dt; return v;
    });
  }
  // Plays one of Souls Hunter's moves as a move of the body. kind is 'cut' or 'roll'; from is the move this one cuts short at its chain
  // point (or null from guard), step the chain step (0 for a first attack, one more for each attack chained after an attack, round 3).
  // An attack plays its step's shared gather, then at M.GATHER becomes the power attack if A is held (h2 after h1, else h1), else the step's light.
  // Nothing breaks a move once started; a remembered press (early) ends it at its chain point and the next starts from that pose.
  // The swipe of a timed move, abstracted: three curved lines just behind the tip of the blade,
  // arcs about the chest (from the hip of the pose) from where the tip was .08 s ago to where it is, stepped out past the tip, the outer ones shorter, in ink with
  // a white (or gold, for a power attack) core. They fade over .08 s once the move can no longer hit. Drawn in the figure's own frame:
  // k turns pose units into pixels.
  const trail = (key, mv, s, gold) => (g, k) => {
    const f = Poses.frame(key, Math.min(.999, s / mv.end)), q = W.pose(f), CHEST = [q.x + 30, q.y - 190], tip = u => { const p = people.picture(you.look, Poses.frame(key, Math.min(.999, Math.max(0, u) / mv.end)), W); return p.blade && p.blade[1]; }, a = tip(s - .08), b = tip(s); if (!a || !b) return;
    const ang = q => Math.atan2(q[1] - CHEST[1], q[0] - CHEST[0]); let a1 = ang(b), d = Math.atan2(Math.sin(a1 - ang(a)), Math.cos(a1 - ang(a))); const dir = Math.sign(d) || 1; d = dir * clamp(Math.abs(d), .7, 1.6);
    const r0 = Math.max(220, Math.hypot(b[0] - CHEST[0], b[1] - CHEST[1]));
    g.save(); g.globalAlpha = clamp(1 - (s - mv.hit[1]) / .08, 0, 1); g.lineCap = 'round';
    for (let n = 0; n < 3; n++) {
      const r = (r0 + 30 + n * 42) * k, from = a1 - d * (1 - n * .22), to = a1 - d * .08, arc = () => { g.beginPath(); g.arc(CHEST[0] * k, CHEST[1] * k, r, Math.min(from, to), Math.max(from, to)); };
      arc(); g.strokeStyle = PE.INK; g.lineWidth = Math.max(2.5, 22 * k); g.stroke(); arc(); g.strokeStyle = gold ? '#ffd27a' : '#ffffff'; g.lineWidth = Math.max(1.2, 10 * k); g.stroke();
    }
    g.restore();
  };
  // In the combat lab's way (S.mix) a move costs stamina first (false if there isn't enough), the roll goes the way of the stick even while locked on and can't be hit for RULE.dodge.iframes, and an attack's lift,
  // cutting and recovery take as long as the weapon's stats say.
  // turned(key, dir): the frames of a move played with a D-pad arrow held: the same move with both arms and the weapon swung up (up) or down (down) about the shoulder, leaning back or forward, easing in and out; a side attack leans into a longer step.
  const DIRS = {up: {arm: 50, lean: -8, head: 10}, down: {arm: -48, lean: 16, head: -12}, side: {arm: 0, lean: 8, head: 0}};
  function turned(key, dir) { const k2 = key + '@' + dir, L = Poses.LIST; if (!L[k2]) { const A = L[key], D = DIRS[dir]; L[k2] = {n: A.n, at: t => { const q = A.at(t), e = Math.min(1, t / .25, (1 - t) / .2);
    return {...q, lean: (q.lean || 0) + D.lean * e, head: (q.head || 0) + D.head * e, nearArm: {...q.nearArm, upper: q.nearArm.upper + D.arm * e}, farArm: q.farArm && {...q.farArm, upper: q.farArm.upper + D.arm * e}, blade: q.blade == null ? q.blade : q.blade + D.arm * e}; }}; } return k2; }
  function play(kind, i, from, step = 0, pdir = null) {
    if (!you.way) you.way = [you.face || 1, 0]; const m = Math.hypot(i.x, i.y), struck = new Set(), T = RULE.timing, dir = m > .2 ? [i.x / m, i.y / m] : you.way || [you.face, 0];
    if (S.mix && !pay(kind === 'roll' ? RULE.stamina.costs.roll : RULE.stamina.costs.light * SW.stam)) return false;
    if (S.mix && kind === 'roll') { safe = RULE.dodge.iframes; if (Math.abs(dir[0]) > .12) you.face = Math.sign(dir[0]); }
    if (!lock && m > .2) { you.way = [i.x / m, i.y / m]; if (Math.abs(you.way[0]) > .12) you.face = Math.sign(you.way[0]); }
    // From the D-pad: left or right turns you that way across the screen first (unless locked on); up and down keep your way.
    if ((pdir === 'left' || pdir === 'right') && !lock) { const sg = pdir === 'right' ? 1 : -1, r = [(view.c ?? 1) * sg, -(view.s || 0) * sg]; you.way = r; if (Math.abs(r[0]) > .12) you.face = Math.sign(r[0]); }
    const dk = kind === 'roll' || !pdir ? null : pdir === 'up' || pdir === 'down' ? pdir : 'side', at = n => dk ? n + '@' + dk : n, look = k => dk ? turned(k, dk) : k;
    const st = kind === 'roll' ? null : step; let name = kind === 'roll' ? 'roll' : M.STEPS[step].light, mv = M.MOVES[name], key = look(M.play(name, from, st)), s = 0, stop = 0, gone = 0;
    early = false; now = name; left = mv.chain;
    if (kind === 'roll') { spun = true; you.pivot = 0; }
    move.act(you, (c, dt) => {
      if (stop > 0) { stop -= dt; return [0, 0]; } const was = s; s += !S.mix ? dt : kind === 'roll' ? dt / Math.max(.1, T.roll) : dt / Math.max(.05, s < mv.hit[0] ? SW.wind * T.wind : s < mv.hit[1] ? SW.hit * T.hit : SW.rest * T.rest);
      if (kind === 'cut' && name[0] === 'l' && s >= M.GATHER && was < M.GATHER && heavy() && (!S.mix || pay((RULE.stamina.costs.power - RULE.stamina.costs.light) * SW.stam, true))) { name = from === 'h1' ? 'h2' : 'h1'; mv = M.MOVES[name]; key = look(M.play(name, from, st)); now = name; }
      if (mv.release && s > mv.release[0] && s < mv.release[1] && !(aT > 0)) s = mv.release[1];   // a held move (an automatic's spray) ends when the button is let go
      left = mv.chain - s; if (s >= mv.end || early && s >= mv.chain) { if (early) { nextFrom = name; nextStep = kind === 'roll' ? 0 : (step + 1) % M.STEPS.length; } c.tip = 0; c.sweep = null; return null; }
      c.frame = Poses.frame(key, Math.min(.999, s / mv.end)); c.doing = kind === 'roll' ? 'Roll' : ({up: 'Up: ', down: 'Down: ', side: 'Side: '}[dk] || '') + ((M.doing || [])[name[0] === 'h' ? 1 : 0] || (name[0] === 'h' ? 'Power attack' : 'Swing a sword'));
      if (kind === 'roll') { const [tip, piv, lift] = M.along(mv.spin, s), a0 = M.along(mv.at, Math.max(0, s - dt))[0], a1 = M.along(mv.at, s)[0]; c.tip = tip % (Math.PI * 2); c.pivot = piv * Poses.UNIT; c.lift = lift * Poses.UNIT; return (S.mix ? dir : c.way).map(q => q * (a1 - a0) * mv.far / dt); }
      // A move that shoots fires once in each of its windows (mv.hits); one that cuts hits in its window, with a pause when it lands.
      c.sweep = M.melee !== false && s > mv.hit[0] && s < mv.hit[1] + .08 ? trail(key, mv, s, name[0] === 'h') : null;
      if (M.shot && S.mix) { const k = (mv.hits || [mv.hit]).findIndex(h => s >= h[0] && was < h[0]); if (k >= 0) fire(c, at(name)); }
      else if (s >= mv.hit[0] && s < mv.hit[1] + dt && hits(c, mv.n, struck, at(name))) stop = (S.mix ? RULE.stop : S.stop) * (name[0] === 'h' ? 1.6 : 1);
      const [f0, a, b] = mv.step, far = dk === 'side' ? f0 * 1.6 + .3 : f0; if (s < a || s > b || gone >= far || close(c)) return [0, 0];
      const v = (c.way || [c.face || 1, 0]).map(q => q * far / (b - a)); gone += far / (b - a) * dt; return v;
    });
  }
  // A counts as held for the power attack if it is still down at the gather point, or (for a remembered press) was held that long before it was let go.
  const HEAVY = .15, heavy = () => aT >= HEAVY || aLast >= HEAVY;
  let aT = 0, aLast = 0, nextFrom = null, nextStep = 0, pad = false, padDir = null, padNext = null; // aT: how long A has been down; aLast: how long the last press was held; nextFrom: the move a remembered press chains from
  // pay(n, quiet): spend n stamina if there is enough (or any at all, with RULE.stamina.onEmpty); without stamina everything is free.
  function pay(n, quiet) { const R = RULE.stamina; if (!R.on) return true; if (R.onEmpty ? st <= 0 : st < n) { if (!quiet) note('Out of stamina.'); return false; } st -= n; stUse = 0; return true; }
  // next(): the next one to lock on to, nearest first and round again; the one you are locked on to now moves you along.
  const next = () => { const l = targets().filter(q => !q.down && gap(q) < FAR && Math.abs(q.y - you.y) < 3).sort((a, b) => gap(a) - gap(b)); return l.length ? l[(l.indexOf(lock) + 1) % l.length] : null; };
  // raise(): the guard goes up while the dodge button (C) is held, and you can still step about slowly behind it. It comes down when it is let go, or another move is asked for.
  // parryT: when you last parried; the guard then plays the weapon's parry (engine/anims.js) before it goes back to the block.
  let stk = [0, 0], sheathe = false, parryT = -9; function raise() { guard = true; guardT = t; now = null; move.act(you, (c, dt) => { if (!guard) return null; left = 0; const pr = PE.Anims && t - parryT < 1.5 ? PE.Anims.parry(M) : null;
    c.frame = pr && t - parryT < pr.secs ? Poses.frame(pr.key, (t - parryT) / pr.secs) : Poses.frame('block', 0); c.doing = 'Guard'; c.sweep = null; const m = Math.hypot(...stk); return m > .2 ? stk.map(q => q / Math.max(1, m) * 1.4) : [0, 0]; }); }
  // hopBack(): the dodge button (C) tapped with the stick still: a short hop back, away from where you face, that can't be hit for RULE.dodge.hopIframes. The figure is lifted by its lift (engine/people.js lifts only a
  // turned picture, so it is turned by next to nothing).
  function hopBack() { const D = RULE.dodge, w = you.way || [you.face, 0]; if (!pay(RULE.stamina.costs.hop)) return; safe = D.hopIframes; spun = true; now = 'hop'; left = 0; let s = 0;
    move.act(you, (c, dt) => { s += dt; const k = s / D.hopTime; if (k >= 1) { c.tip = c.lift = 0; return null; } c.frame = Poses.frame('guard', 0); c.doing = 'Hop back'; c.tip = 1e-4; c.lift = Math.sin(Math.PI * k) * .45; return [-w[0] * D.hopFar / D.hopTime, -w[1] * D.hopFar / D.hopTime]; }); }
  // stagger(v, secs, doing): you are knocked back at v, slowing to a stop; nothing you press counts until it is over.
  function stagger(v, secs, doing = 'Hurt') { let s = 0; guard = false; early = false; now = null; left = 9; move.act(you, (c, dt) => { s += dt; if (s >= secs) return null; c.frame = Poses.frame(out ? 'block' : 'stand', 0); c.doing = doing; c.sweep = null; return v.map(q => q * (1 - s / secs)); }); }
  // strike(from, n): somebody's blow reaches you (engine/fighter.js): in a roll or a hop it misses; on a guard raised in time it is parried (from.parried() throws them open), on any other guard from in front it
  // is blocked for stamina, or breaks the guard when there is none left; otherwise it hurts and knocks you back. Says which: 'dodged', 'parried', 'blocked', 'broken', 'hit' or 'down'.
  function strike(from, n) {
    if (hp <= 0) return 'down'; if (safe > 0) { if (/Roll|Hop/.test(you.doing || '')) float(you, 'Dodged', '#cfe8ff'); return 'dodged'; }
    const dx = from.x - you.x, dz = from.z - you.z, d = Math.hypot(dx, dz) || 1, w = you.way || [you.face, 0];
    if (guard && dx * w[0] + dz * w[1] > 0) {
      if (RULE.guard.parry > 0 && t - guardT <= RULE.guard.parry) { from.parried(); parryT = t; float(you, 'Parried', '#ffd27a'); sfx('block'); return 'parried'; }
      if (RULE.stamina.on) { st -= RULE.stamina.costs.block * (M.blockCost || 1); stUse = 0; if (st <= 0) { stagger([0, 0], .6, 'Guard broken'); float(you, 'Guard broken', '#ffb0a8'); return 'broken'; } }
      float(you, 'Blocked', '#dfe6ea'); sfx('block'); return 'blocked'; }
    n = Math.max(1, n - boost('guard')); hp -= n; float(you, n, '#ff8a7a'); sfx('hurt'); safe = RULE.you.safe; if (hp <= 0) { hp = 0; beaten(); return 'down'; }
    stagger([-dx / d * RULE.you.knock * 3, -dz / d * RULE.you.knock * 3], .35); return 'hit';
  }
  // beaten(): your health ran out: you lie on the ground for a moment, then stand up with it all back. A game that wants more (losing, starting again) can watch o.beaten.
  function beaten() { note('Beaten. Up again in a moment.'); guard = false; early = false; spun = true; downT = 0; move.act(you, (c, dt) => { downT += dt; c.frame = Poses.frame('stand', 0); c.doing = 'Beaten'; c.sweep = null; c.tip = -Math.PI / 2 * (c.face || 1); c.pivot = 0; c.lift = 0;
    if (downT < 2) return [0, 0]; c.tip = 0; hp = MAX(); st = RULE.stamina.max; return null; }); }
  // mix(i, dt): the controls in the combat lab's way of fighting (see PE.Styles.mix).
  let began = false;   // the first step of the combat lab's way has been taken (draw.start)
  function mix(i, dt) {
    for (const l of later) l[0] -= dt; const due = later.filter(l => l[0] <= 0); later = later.filter(l => l[0] > 0); for (const l of due) l[1](); for (const e of fx) e.t += dt; fx = fx.filter(e => e.t < e.life);
    const SR = RULE.stamina; stUse += dt; if (stUse > SR.wait) st = Math.min(SR.max, st + SR.refill * dt); safe = Math.max(0, safe - dt); if (shown && (shown.t -= dt) <= 0) shown = null;
    if (hp <= 0) return {...i, x: 0, y: 0, jump: false, run: false, down: false, flat: false, hold: false, tap: false};
    if (down && !held && (down += dt) > HOLD) { held = true; if (out) { hold(null); guard = false; sheathe = true; } }
    if (sheathe && (!out || ready())) { sheathe = false; if (out) put(); }
    if (taps) { taps = 0; if (!out) { take(); if (out) hold(pick()); } else hold(lock && RULE.lock.cycle ? next() : lock ? null : pick()); if (out && !lock && taps === 0 && !targets().some(q => !q.down && gap(q) < FAR)) note('Nobody near to lock on to.'); }
    if (!began) { began = true; if (RULE.draw.start && !out && ready()) take(); }
    if (!out) return i;
    // The dodge button is C, crouch's; B stays sprint.
    // pd: the D-pad arrow held when A is pressed.
    stk = [i.x, i.y]; const press = i.jump, pd = press && pad ? padDir : null, b = !!i.hold; i = {...i, jump: false, down: false, flat: false, hold: false, tap: false};
    if (b && !bWas) bT = 0; if (b) bT += dt; const tapped = !b && bWas && bT < RULE.dodge.tap; bWas = b; if (!b) guard = false;
    const want = press ? 'cut' : tapped ? 'dodge' : null; if (want) guard = false;
    if (want && you.state === 'act' && left < buffer()) { early = want; nextFrom = now === 'hop' ? null : now; padNext = want === 'cut' ? pd : null; }
    else if (want === 'cut') padNext = pd;
    const go = want || early;
    if (go && ready()) { const from = early && nextFrom || null, step = from ? nextStep : 0; nextFrom = null; nextStep = 0; early = false;
      if (go === 'dodge') { const still = Math.hypot(...stk) < .3; if (RULE.dodge.hop && (still || !RULE.dodge.roll)) hopBack(); else if (RULE.dodge.roll) play('roll', {x: stk[0], y: stk[1]}, from, 0); }
      else { const d = padNext; padNext = null; play('cut', i, from, step, d); } return i; }
    if (b && RULE.guard.on && !guard && ready()) raise();
    return i;
  }
  // arm(name): another weapon in the hand (PE.Weapons), drawn at once if the sword is out.
  function arm(name) { W = PE.Weapon(name); SW = W.stats; M = W.moves; if (out) you.weapon = W; show(); }
  // buffer(): how long before a move ends a press still counts: the rules' in the combat lab's way, the style's in the others.
  const buffer = () => S.mix ? RULE.timing.buffer : S.early;
  // rules(o): new rules while playing (the combat crafter's sliders): o is read whole (PE.CombatRead) and copied into the rules everybody already holds, so the sparring fighters go by them at once too.
  function rules(o) { const into = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object') into(a[k], b[k]); else a[k] = b[k]; }; into(RULE, PE.CombatRead(o)); hp = Math.min(hp, MAX()); st = Math.min(st, RULE.stamina.max); }
  const o = {S, get W() { return W; }, targets, take, put, away, arm, strike, float, changed: null, R: RULE, rules,
    get hp() { return hp; }, get st() { return st; }, get beaten() { return hp <= 0; }, heal(n) { if (hp > 0) hp = Math.min(MAX(), hp + Math.max(0, n)); },   // heal(n): an event's Heal step (engine/events.js)
    get out() { return out; }, get lock() { return lock; }, get floats() { return floats; },
    says: () => out && !S.lock ? 'Attack' : '', get guard() { return guard; }, get safe() { return safe; },
    // press(on): the sword button goes down or up. A tap takes the sword out, or locks on and lets go; held, it is put away.
    press(on) { if (on) { down = 1e-6; held = false; } else { if (down && !held) taps++; down = 0; } },
    // pad(dir, on): a D-pad arrow ('up', 'down', 'left', 'right') goes down or up. Held while A is pressed, A's attack goes that way, light on a tap of A and power on a hold.
    pad(dir, on) { if (on) { pad = true; padDir = dir; } else if (padDir === dir) pad = false; },
    input(i, dt) {
      t += dt; for (const f of floats) f.t += dt; floats = floats.filter(f => f.t < .9);
      if (spun && you.state !== 'act') { you.tip = you.pivot = you.lift = 0; spun = false; } if (you.state !== 'act') now = null;
      if (i[S.attack]) aLast = 0; if (i.a) aT += dt; else if (aT) { aLast = aT; aT = 0; } const cNow = !!i.hold, rolls = !!S.roll && cNow && !cWas; cWas = cNow;
      if (out && (!/^(ground|air|land|act)$/.test(you.state) || you.car || you.held || you.ride || host.eyes && host.eyes.now)) away();
      if (lock && (!targets().includes(lock) || lock.down || gap(lock) > LOSE)) hold(null);
      if (S.mix) return mix(i, dt);
      if (down && !held && (down += dt) > HOLD) { held = true; if (out && you.state !== 'act') put(); }
      if (taps) { taps = 0; if (!out) take(); else if (S.lock) { if (lock) hold(null); else { hold(pick()); if (!lock) note('Nobody near to lock on to.'); } } }
      if (!out) return i; if (S.lock && !lock) { early = false; return i; }
      const press = i[S.attack]; i = {...i, [S.attack]: false}; if (S.lock) i.run = false;
      if (S.moves) { if (S.roll) i = {...i, down: false, flat: false, hold: false}; const want = rolls ? 'roll' : press ? 'cut' : null;
        if (want && you.state === 'act' && left < buffer()) { early = want; nextFrom = now; } const go = want || early;
        if (go && ready()) { const from = early && nextFrom || null, step = from ? nextStep : 0; nextFrom = null; nextStep = 0; play(go, i, from, step); } return i; }
      if (press && you.state === 'act' && left < buffer()) early = true;
      if ((press || early) && ready()) { swing(i); return i; } return i;
    },
    // over(): the mark over who you are locked on to, and how much each hit did.
    over() {
      // The combat lab's: the hit shape a swing used, faintly, the line your swings point along, the sparring fighters' marks, and your health and stamina at the top of the screen.
      if (S.mix) {
        const pt = (c, w, u, v) => view.P(c.x + u * w[0] - v * w[1], c.y || 0, c.z + u * w[1] + v * w[0]), path = (l, fill, line, dash) => { if (l.some(p => !p)) return; g.beginPath(); l.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); } if (line) { g.setLineDash(dash || []); g.strokeStyle = line; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); } };
        if (RULE.shapes.show && shown) { const {c, sh, w} = shown; path(sh.own ? PE.HitShape.poly(sh.own).map(([u, v]) => pt(c, w, u * sh.far, v * sh.far)) : sh.line ? [[0, -sh.w], [sh.far, -sh.w], [sh.far, sh.w], [0, sh.w]].map(([u, v]) => pt(c, w, u, v)) : [pt(c, w, 0, 0), ...Array.from({length: 13}, (_, n) => { const a = -sh.half + sh.half * n / 6; return pt(c, w, sh.far * Math.cos(a), sh.far * Math.sin(a)); })], '#3a78c255', '#3a78c2'); }
        if (out && RULE.shapes.show && hp > 0) { const w = you.way || [you.face, 0], far = W.reach() * SW.reach; path([pt(you, w, 0, 0), pt(you, w, far, 0)], null, '#3a78c2', [7, 6]); }
        // What a shot or a spell leaves in the air (fire(), above), and the shine on a staff's or wand's tip while it gathers (glow in its pose).
        const P3 = q => view.P(q[0], q[1], q[2]), seg = (a, b, col, w) => { const p = P3(a), q = P3(b); if (!p || !q) return; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }, dot = (a, r, col) => { const p = P3(a); if (!p) return; g.beginPath(); g.arc(p[0], p[1], Math.max(1.5, r * p[2]), 0, 7); g.fillStyle = col; g.fill(); };
        const lerp = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k);
        // drawn(parts, at, ang): a weapon's own parts at a point, turned by ang (its length pointing up the screen at 0), in its colours with an ink line.
        const drawn = (parts, at, ang) => { const p = P3(at); if (!p) return; const k = p[2] * Poses.UNIT; g.save(); g.translate(p[0], p[1]); g.rotate(ang); for (const part of parts) { g.beginPath(); part.shape.forEach(([x, y]) => g.lineTo(x * k, -y * k)); g.closePath(); g.fillStyle = part.colour; g.fill(); g.lineWidth = Math.max(1, 5 * k); g.strokeStyle = PE.INK; g.stroke(); } g.restore(); };
        const heading = (a, b) => { const p = P3(a), q = P3(b); return p && q ? Math.atan2(q[0] - p[0], -(q[1] - p[1])) : 0; };
        for (const e of fx) { const k = e.fly ? Math.min(1, e.t / e.fly) : 1, here = lerp(e.from, e.to, k), fade = 1 - e.t / e.life; g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade * 1.6));
          if (e.kind === 'laser') { seg(e.from, e.to, '#43c6c088', 10); seg(e.from, e.to, '#e9fffd', 3); dot(e.to, .25, '#43c6c0'); }
          else if (e.kind === 'bullet') { if (e.t < .06) { seg(e.from, e.to, '#ffe9a8', 1.6); const p = P3(e.from); if (p) { g.translate(p[0], p[1]); g.fillStyle = '#ffd27a'; g.beginPath(); for (let n = 0; n < 10; n++) { const a = n / 10 * 2 * Math.PI, r = (n % 2 ? .12 : .32) * p[2]; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); } } dot([e.from[0], e.from[1] + e.t * .8, e.from[2]], .12 + e.t * .5, '#9a9aa055'); }
          else if (e.kind === 'arrow') { if (k < 1) { const d = Math.hypot(e.to[0] - e.from[0], e.to[2] - e.from[2]) || 1, back = lerp(here, e.from, Math.min(1, .9 / d)); seg(back, here, '#7a4a2c', 2.5); dot(here, .07, '#c9a227'); } }
          else if (e.kind === 'spark' || e.kind === 'bolt') { const col = e.kind === 'bolt' ? '#7b4fd0' : '#ffd27a', r = (e.kind === 'bolt' ? .3 : .16) * (e.big ? 1.5 : 1); if (k < 1) { dot(lerp(here, e.from, .08), r * .7, col + '66'); dot(here, r, col); dot(here, r * .45, '#ffffff'); } else { const q = (e.t - e.fly) / Math.max(.01, e.life - e.fly); g.globalAlpha = 1 - q; dot(e.to, r * (1 + 3 * q), col + '88'); } }
          else if (e.kind === 'quake') { const q = e.t / e.life, p = P3(e.at); if (p) { g.beginPath(); g.ellipse(p[0], p[1], e.r * q * p[2], e.r * q * p[2] * .28, 0, 0, 7); g.strokeStyle = '#7b4fd0'; g.lineWidth = 4 * (1 - q) + 1; g.stroke(); } }
          else if (e.kind === 'rocket' || e.kind === 'lob' || e.kind === 'knife') { const lift = e.arc ? e.arc * 4 * k * (1 - k) : 0, p = [here[0], here[1] + lift, here[2]];
            if (e.kind === 'rocket') { dot(lerp(p, e.from, .06), .22, '#ffb04a88'); dot(lerp(p, e.from, .12), .16, '#9a9aa055'); if (e.parts) drawn(e.parts, p, heading(e.from, e.to)); else dot(p, .14, '#3d3a48'); }
            else if (e.parts) drawn(e.parts, p, e.t * (e.kind === 'lob' ? 10 : 18) * e.face);
            else if (e.kind === 'lob') dot(p, .14, '#3d3a48');
            else { const a = e.t * 26, d = .22; seg([p[0] - Math.cos(a) * d, p[1] - Math.sin(a) * d, p[2]], [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, p[2]], '#dfe6ea', 3); } }
          else if (e.kind === 'boom') { const q = e.t / e.life, P0 = P3(e.at); if (P0) { g.beginPath(); g.ellipse(P0[0], P0[1], e.r * q * P0[2], e.r * q * P0[2] * .4, 0, 0, 7); g.fillStyle = q < .3 ? '#ffe27a' : '#ff8a2a'; g.globalAlpha = 1 - q; g.fill(); } dot([e.at[0], .6 + q, e.at[2]], .3 + q * .8, '#9a9aa066'); }
          else if (e.kind === 'flame') { const q = Math.min(1, e.t / Math.max(.01, e.fly)), r = e.r * (1 + 3.5 * q), col = q < .35 ? '#ffe27a' : q < .7 ? '#ff8a2a' : '#c4472a'; g.globalAlpha *= 1 - .7 * q; dot(here, r * 1.6, col + '66'); dot(here, r, col); }
          else if (e.kind === 'shell') { const t = e.t, q = [e.from[0] - e.face * t * 1.2, e.from[1] + 2 * t - 6 * t * t, e.from[2]]; seg(q, [q[0] - e.face * .06, q[1] + .06, q[2]], '#b53a2a', 5); }
          else if (e.kind === 'clip') { const t = e.t, q = [e.from[0] - e.face * t * 1.4, e.from[1] + 2.4 * t - 6 * t * t, e.from[2]]; seg(q, [q[0] - e.face * .08, q[1] + .1, q[2]], '#9aa3ad', 4); }
          g.restore(); }
        if (out && hp > 0 && you.frame && M.shot) { const q = W.pose(you.frame); if (q.glow > .05) { const t = tipOf(you), col = M.shot === 'bolt' ? '#7b4fd0' : '#ffd27a'; g.save(); g.globalAlpha = q.glow * (.6 + .4 * Math.sin(host.time * 18)); dot(t, .35 * q.glow, col + '88'); dot(t, .15, '#ffffff'); g.restore(); } }
        for (const f of host.fighters || []) if (f.over) f.over(g);
        // bar(): on the left, its words to the left of it.
        const bar = (y, v, max, col, words) => { const x = 76, w = Math.min(180, view.W * .42); g.fillStyle = '#00000044'; g.fillRect(x, y, w, 9); g.fillStyle = col; g.fillRect(x, y, w * clamp(v / max, 0, 1), 9); g.strokeStyle = PE.INK; g.lineWidth = 2; g.strokeRect(x, y, w, 9); g.font = '700 11px "Exo 2",system-ui,sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = PE.INK; g.lineWidth = 3; g.strokeText(words, x - 6, y + 5); g.fillText(words, x - 6, y + 5); };
        if (out || hp < MAX()) { const y = Math.max(64, view.H * .09); bar(y, hp, MAX(), '#5fbf6a', 'Health'); if (RULE.stamina.on) bar(y + 16, st, RULE.stamina.max, '#e6b34a', 'Stamina'); }
      }
      if (lock) { const p = view.P(lock.x, lock.y + lock.high + .45 + Math.sin(t * 5) * .07, lock.z); if (p) { const k = Math.max(9, p[2] * .24); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] - k, p[1] - k * 1.25); g.lineTo(p[0] + k, p[1] - k * 1.25); g.closePath(); g.fillStyle = '#ee7733'; g.fill(); g.strokeStyle = PE.INK; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); } }
      for (const f of floats) { const p = view.P(f.x + f.off * view.c, f.y + .1 + 1.5 * (1 - (1 - f.t / .9) ** 2), f.z - f.off * view.s); if (!p) continue; g.save(); g.globalAlpha = clamp((.9 - f.t) / .3, 0, 1); g.font = `800 ${clamp(p[2] * .8, 22, 46) * (f.t < .1 ? 1.35 - f.t * 3.5 : 1)}px "Exo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = PE.INK; g.strokeText(f.n, p[0], p[1]); g.fillStyle = f.col || '#fff'; g.fillText(f.n, p[0], p[1]); g.restore(); }
    },
    remove() { away(); if (you.state === 'act') move.free(you, you.x, you.z); }
  };
  return o;
};
