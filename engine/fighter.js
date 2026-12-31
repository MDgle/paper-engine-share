// PAPER ENGINE, fighter: somebody who fights you with a sword, the sparring fighter of the combat lab. Anyone Paper Figure can make, with a weapon from PE.Weapons, playing the same swing as
// your first light attack (engine/poses-sword.js), so whatever is learnt on them holds for you. How they go about it is PE.CombatRules (engine/combat.js): enemy (health, how long a wind-up and a rest take,
// damage, how wide their swing reaches round, how fast they walk) and pack (who may swing, whether the waiting ones circle you, how often a wind-up is a fake, whether their swings hit each other).
// They only fight while combat is on and you can be hurt (host.combat): otherwise they stand on guard. All of them in a game are host.fighters, so that they can take turns.
// An enemy (engine/kind-fighter.js, roadmap step 8) also has sees: how near you must come before it notices you (0: it always knows; once it has, it lets you go only twice as far off), and walks about
// near where it stands until then; down(): it was beaten (its loot); vanish: it leaves the picture a moment after.
// With Turn-based battles on (engine/sys-battle.js), an enemy that notices you starts a battle (host.battle) instead: won, it is beaten; lost or run from, it leaves you be for a few seconds.
// waits: it stands where it is and leaves you be until provoke() (an event's fight step, engine/events.js) sets it on you; name: what a fight step calls it.
// PE.Fighter(host, {x, z, look, weapon, sees, down, vanish, name, waits}) gives {c: the person, name, waiting, provoke(), target (engine/combat.js: what a swing can hit; with hp, max, stance, broken, down), tick(dt), item(): them for the picture, over(g): their health,
// stance and the warning of a wind-up, painted over the picture, parried(), remove()}.
// PART needs: base view people move weapon poses-sword combat
PE.Fighter = (host, at) => {
  const {view, people, move, you} = host, {clamp, Poses} = PE, Rule = () => host.combat ? host.combat.R : PE.CombatRules, W = PE.Weapon(at.weapon || 'short'), M = W.moves, MV = M.MOVES.l1, KEY = M.play('l1', null, 0);
  const all = host.fighters = host.fighters || new Set(), c = move.start({x: at.x, z: at.z, look: people.look(at.look || people.someone())}), still = {x: 0, y: 0, run: false, jump: false, down: false, flat: false, hold: false};
  c.weapon = W; c.face = c.sx = at.x > you.x ? -1 : 1; c.way = [c.face, 0];
  // state: 'idle' (closing in, or circling while waiting), 'wind' (the swing lifted: the warning), 'feint' (a wind-up that stops), 'hit', 'rest', 'stun' (thrown open by a parry, or reeling with a broken stance),
  // 'down' (beaten). t: how long in it; cd: how long before the next swing; ring: where round you it waits; flash: white after a hit.
  let calm = 0, aware = false, roam = null, roamT = 0, state = 'idle', t = 0, cd = 1 + Math.random(), ring = Math.random() * 6.28, flash = 0, stunFor = 0, hp = Rule().enemy.health, stance = Rule().stance.max, stanceT = 9, broken = 0, struck = new Set();
  const E = () => Rule().enemy, P = () => Rule().pack, busy = q => /wind|feint|hit/.test(q.state), others = () => [...all].filter(q => q !== o && q.state !== 'down');
  // hurt({n, way, stance, by}): a blow lands: health down (three times as much on a broken stance), the stance worn, and without stances a wind-up is stopped. Gives what it did.
  const target = {r: .45, high: 2.95, get x() { return c.x; }, get y() { return c.y; }, get z() { return c.z; }, get down() { return state === 'down'; }, get hp() { return hp; }, get max() { return E().health; }, get stance() { return stance; }, get broken() { return broken > 0; },
    hurt({n, way, stance: wear = 0, knock = 1}) {
      if (state === 'down') return 0; const S = Rule().stance; let dealt = n, crit = false; if (broken > 0) { crit = true; dealt = Math.round(n * S.crit); broken = 0; stance = S.max; if (state === 'stun') stunFor = Math.min(stunFor, t + .3); }
      hp -= dealt; flash = .15; stanceT = 0; const k = Rule().you.knock * .5 * (knock ?? 1); slide(way[0] * k, way[1] * k);   // knock: how hard (below 0 pulls toward whoever hit, a whip's)
      if (hp <= 0) { hp = 0; go('down'); c.tip = -Math.PI / 2 * c.face; if (at.down) at.down(); return dealt; }
      if (S.on && !crit && wear) { stance -= wear; if (stance <= 0) reel(); } else if (!S.on && /wind|feint/.test(state)) { go('stun'); stunFor = .35; }
      return dealt; }};
  const go = s => { state = s; t = 0; }, reel = () => { stance = 0; broken = Rule().stance.broken; go('stun'); stunFor = broken; if (host.systems) host.systems.note('Stance broken! Hit now.'); };
  // slide(dx, dz): pushed along the ground, stopped by walls as anybody walking is.
  const slide = (dx, dz) => { if (!dx && !dz || c.state !== 'ground') return; let once = true; move.act(c, () => once && !(once = false) ? [dx * 60, dz * 60] : null); move.step(c, still, 1 / 60); if (c.state === 'act') move.step(c, still, 0); };
  // swing(): the hit, from c's feet along its aim: you (host.combat.strike decides what it does to you) and, with friendly fire, any other fighter standing in it.
  function swing() {
    const far = W.reach() * W.stats.reach, half = E().spread * Math.PI / 180, w = c.way, inside = q => { const dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz), u = dx * w[0] + dz * w[1], v = Math.abs(dz * w[0] - dx * w[1]); return Math.abs((q.y || 0) - c.y) < 1.5 && d - .45 <= far && (d < 1 || Math.atan2(v, u) <= half + Math.asin(Math.min(1, .45 / d))); };
    if (!struck.has(you) && host.combat && inside(you)) { struck.add(you); host.combat.strike(o, Math.round(E().n * W.stats.dmg)); }
    if (P().friendlyFire) for (const q of others()) if (!struck.has(q) && inside(q.target)) { struck.add(q); const d = Math.hypot(q.c.x - c.x, q.c.z - c.z) || 1, n = q.target.hurt({n: Math.round(E().n * W.stats.dmg), way: [(q.c.x - c.x) / d, (q.c.z - c.z) / d], stance: Rule().stance.light}); if (host.combat) host.combat.float(q.target, n, '#d9a6ff'); }
  }
  // wander(dt): an enemy that hasn't seen you walks to a spot near where it was put, stands a while, and picks another.
  function wander(dt) { const i = {...still}; roamT -= dt; if (!roam && roamT <= 0) roam = [at.x + (Math.random() - .5) * 4, at.z + (Math.random() - .5) * 2]; if (roam) { const gx = roam[0] - c.x, gz = roam[1] - c.z, gd = Math.hypot(gx, gz); if (gd < .3 || c.hit) { roam = null; c.hit = null; roamT = 2 + Math.random() * 3; } else { i.x = gx / gd * .3; i.y = gz / gd * .3; if (Math.abs(gx) > .1) c.face = c.sx = Math.sign(gx); } } move.step(c, i, dt); }
  // pose(u): the swing's picture at u seconds of the move itself (engine/poses-sword.js).
  const pose = u => { c.frame = Poses.frame(KEY, Math.min(.999, u / MV.end)); c.doing = 'Swing a sword'; };
  let waiting = !!at.waits;
  const o = {c, target, name: at.name || '', get state() { return state; }, get x() { return c.x; }, get z() { return c.z; }, get waiting() { return waiting; },
    // provoke(): it has had words with you, and comes at you now (and starts a battle, with Turn-based battles on).
    provoke() { if (state === 'down') return; waiting = false; calm = 0; aware = true; },
    // parried(): your guard went up just in time: with stances on it wears theirs hard and throws them open for a moment (or breaks it); without, it breaks them open at once.
    parried() { const S = Rule().stance; if (!S.on) return reel(); stance -= S.parry; stanceT = 0; if (stance <= 0) reel(); else { go('stun'); stunFor = .5; } },
    tick(dt) {
      t += dt; flash = Math.max(0, flash - dt); broken = Math.max(0, broken - dt); stanceT += dt; const S = Rule().stance; if (stanceT > S.wait && broken <= 0 && state !== 'down') stance = Math.min(S.max, stance + S.refill * dt);
      const dx = you.x - c.x, dz = you.z - c.z, d = Math.hypot(dx, dz) || 1, far = W.reach() * W.stats.reach;
      if (waiting) { aware = false; if (state !== 'down') { go('idle'); c.frame = Poses.frame('stand', 0); c.face = c.sx = Math.sign(dx) || c.face; } return; }
      calm = Math.max(0, calm - dt); aware = !at.sees || calm <= 0 && (d < at.sees || aware && d < at.sees * 2);
      if (at.sees && aware && state !== 'down' && host.battle && host.systems && host.systems.on('battle')) { if (!host.battle.on) host.battle.start(o, at.name || 'Enemy', won => { if (won) target.hurt({n: 1e6, way: [0, 0]}); else { calm = 4; aware = false; } }); c.frame = Poses.frame('stand', 0); return; }
      const fight = host.combat && !host.combat.beaten && state !== 'down' && aware;
      if (state === 'down' || !fight && state !== 'stun') { if (state !== 'down') { go('idle'); c.frame = Poses.frame('stand', 0); if (at.sees && host.combat) wander(dt); } return; }
      if (state === 'stun') { c.frame = Poses.frame('stand', 0); c.doing = 'Reel'; if (t >= stunFor) { go('idle'); cd = .6; } return; }
      if (/wind|feint/.test(state)) { c.way = [dx / d, dz / d]; if (Math.abs(dx) > .1) c.face = c.sx = Math.sign(dx); }
      if (state === 'wind') { pose(MV.hit[0] * Math.min(1, t / E().wind)); if (t >= E().wind) { go('hit'); struck = new Set(); } return; }
      if (state === 'feint') { pose(MV.hit[0] * Math.min(1, t / E().wind)); if (t >= E().wind * .6) { go('idle'); cd = .3 + Math.random() * .4; } return; }
      if (state === 'hit') { const span = MV.hit[1] - MV.hit[0]; pose(MV.hit[0] + span * Math.min(1, t / span)); swing(); if (t >= span) go('rest'); return; }
      if (state === 'rest') { pose(MV.hit[1] + (MV.end - MV.hit[1]) * Math.min(1, t / E().rest)); if (t >= E().rest) { go('idle'); cd = .5 + Math.random() * .9 + others().length * .4; } return; }
      // idle: close in to swinging distance; while it may not swing yet (another's turn, or still waiting) and others are about, it circles you at a distance.
      cd -= dt; const may = P().who === 'free' || !others().some(busy), wait = P().circle && others().length > 0 && (!may || cd > .5), want = wait ? far * 1.9 : far * .8;
      if (wait) ring += dt * .5; const a = wait ? Math.atan2(-dz, -dx) + Math.sin(ring) * .9 : Math.atan2(-dz, -dx), gx = you.x + Math.cos(a) * want - c.x, gz = you.z + Math.sin(a) * want - c.z, gd = Math.hypot(gx, gz);
      const i = {...still}; if (gd > .3) { const sp = clamp(gd, 0, 1) * E().speed; i.x = gx / gd * sp; i.y = gz / gd * sp; } move.step(c, i, dt); if (Math.abs(dx) > .1) c.face = Math.sign(dx);
      if (may && cd <= 0 && d < far + .6 && you.state !== 'swim') { go(Math.random() < P().feint ? 'feint' : 'wind'); c.way = [dx / d, dz / d]; }
    },
    item() { if (at.vanish && state === 'down' && t > 1.5) return null; const p = move.spot(c); return {who: true, ...view.flat(c.x, c.z, .3), y0: c.y, y1: c.y + 2.9, draw() { if (host.shadow && state !== 'down') host.shadow(c); people.draw({...c, ...p}); }}; },
    // over(g): a bar of health (and stance) over their head, and a red mark while they wind up, so a swing can be read in time.
    over(g) {
      if (state === 'down') return; const p = view.P(c.x, c.y + 3.35, c.z); if (!p) return; const w = clamp(p[2] * 1.2, 34, 70), x = p[0] - w / 2, y = p[1];
      g.fillStyle = '#00000055'; g.fillRect(x, y, w, 6); g.fillStyle = flash > 0 ? '#fff' : '#e0533f'; g.fillRect(x, y, w * hp / E().health, 6); g.strokeStyle = PE.INK; g.lineWidth = 1.5; g.strokeRect(x, y, w, 6);
      if (Rule().stance.on) { g.fillStyle = broken > 0 ? '#ffd27a' : '#cfc8b8'; g.fillRect(x, y + 8, w * (broken > 0 ? 1 : clamp(stance / Rule().stance.max, 0, 1)), 4); }
      if (/wind|feint/.test(state)) { g.font = `900 ${clamp(p[2] * .6, 18, 34)}px "Exo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.lineWidth = 5; g.strokeStyle = PE.INK; g.strokeText('!', p[0], y - 4); g.fillStyle = '#ff5a3c'; g.fillText('!', p[0], y - 4); }
    },
    remove() { all.delete(o); }};
  all.add(o); return o;
};
