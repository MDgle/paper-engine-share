// PAPER ENGINE, life: how you are doing: tired, hungry, stressed, sick, drunk, and what each does to the others (engine/cut-life.js). A level has as much of it as is switched on, in the Add menu: every one of its
// systems (engine/sys-tired.js, sys-food.js, sys-stress.js, sys-ill.js, sys-habits.js, sys-bills.js, sys-friends.js) is one share of this, and the shares that are off are held still, so they never weigh on the rest.
// PE.Life(host) gives {share(id, more): one of them switched on, as engine/systems.js wants it; has(id), and all that engine/cut-life.js gives}. While any is on it is host.life, and what else is in the game
// asks that: eat(food), rest(hours), slept(hours), hit(kind): something that weighs on you, soothe(kind, hours), greet(who), barred(job), bed(at), couch(). An hour is a minute. Every number is a placeholder.
// Who knows about bills is host.bills, about friends host.ties, as far as the game has them.
// PART needs: base systems placed purse talk look cut-skip cut-life cut-day cut-hosp cut-woozy cut-misread; is: How you are doing
PE.Life = host => host.lives || (host.lives = (() => {
  const {you, view, keep, systems} = host, {L, save} = PE.things(host), purse = PE.purse(host), NONE = () => {}, skip = PE.CutSkip(), on = new Set(); let t = 0, at = null, hosp = null, moving = false, was = [you.x, you.z], down = 0, cigar = 0, saved = 0;
  if (!('awake' in L)) { delete L.food; delete L.bac; }
  // STILL: what each share is while it is off: nothing the matter with you.
  const STILL = {tired: {ex: 0, awake: 0, tired: {}}, food: {food: 60, lb: 170, short: 0, over: 0, ran: 0, meals: 2, ate: 90}, stress: {stress: 0, strain: 0, high: 0, low: 0, burn: 0, why: {}, peace: 0, bad: 0, zz: 8, counsel: 0}, ill: {ill: 0, pills: 0, nip: null, hurt: null},
    habits: {buzz: 0, hook: 0, since: 0, perk: 0, brew: 0, dry: 0, volt: 0, jag: 0, slump: 0, fizz: 0, doze: 0, nods: 0, undosed: 0, groggy: 0, warm: 0, booze: 0, sober: 0, bac: 0, peak: 0, hang: 0}, bills: {}, friends: {}};
  const still = () => { for (const k in STILL) if (!on.has(k)) for (const [q, v] of Object.entries(STILL[k])) { if (!v || typeof v !== 'object') L[q] = v; else if (!L[q] || Object.keys(L[q]).length) L[q] = {}; } };
  // What the town's code knows the game by. S: the clock, the time, what is open; player: you; scenes that aren't a question hold everything still, but a shift goes on, and so does a drive.
  const S = {jx: 0, jy: 0, playing: false, get clock() { return host.time; }, set clock(v) { host.time = v; }, get t() { return t; }, get run() { return !!you.fast; }, get night() { return PE.DAY.nightAt(host.time); }, set night(v) {}, get fade() { return host.fade || 0; }, set fade(v) { host.fade = v; }, get talk() { return host.talk.on; },
    get menu() { return hosp ? 'hospital' : host.talk.on || host.scene ? 'ask' : null; }, set menu(m) { if (m === 'hospital') lieIn(); else if (hosp) letOut(); }, get anchor() { return at; }, set anchor(a) { at = a === player ? null : a; }};
  const home = () => { const s = host.level ? host.level.start : {x: 7, z: 5}; host.move.free(you, s.x, s.z); };
  const player = {area: 0, name: 'You', get x() { return you.x; }, get z() { return you.z; }, get moving() { return moving; }, set moving(v) {}, get down() { return down; }, set down(v) { down = v; }, flat: false, get cigar() { return cigar; }, set cigar(v) { cigar = v; }, get sit() { return you.state === 'sit' ? {seat: host.placed.inside(you) ? null : you.seat} : null; }, set sit(v) { if (!v) stand(); }};
  const stand = () => { if (you.state === 'sit') host.move.free(you, you.seat.x + (you.seat.off ? you.seat.off[0] : 0), you.seat.z + (you.seat.off ? you.seat.off[1] : -.8)); };
  const Game = {ask: (q, l) => host.talk.ask(at || you, q, l), close: () => host.talk.end(), wallet: purse}, Net = {note: w => systems.note(w), sleep: NONE};
  const shift = {on: false}, Jobs = {get J() { return host.jobs ? host.jobs.J : shift; }, get LIST() { return host.jobs ? host.jobs.kit.Jobs.LIST : {}; }, end() { host.jobs.end(); }, leave() { host.jobs.leave(); }}, Ties = {lonely: () => !!host.ties && host.ties.lonely(), visit() { if (host.ties) host.ties.visit(); }};
  // Without anybody who knows about bills, only what the hospital wants of you there and then.
  const owe = {left: 0}, alone = {on: false, PAID: {}, TAKEN: {}, HOSPITAL: {}, CARD: {left: 0}, list: () => [], owed: () => 0, late: () => 0, morning: NONE, mail: NONE, fixed: NONE, treated(n) { owe.left = n; }, debt: () => owe, settle() { if (purse.get() < owe.left) return false; purse.add(-owe.left); owe.left = 0; return true; }, empty() { purse.add(-Math.min(purse.get(), owe.left)); owe.left = 0; }};
  const Bills = new Proxy(alone, {get: (o, k) => k === 'on' ? !!host.bills : (host.bills || o)[k]});
  // green, sight: near something that does you good to walk among (a kind says calm: 'walk'), or to look at ('look'); what lies on the ground, or says everywhere, is so for the whole place.
  const near = kind => host.placed.list.some(q => { const K = PE.Kinds[q.set.kind]; if ((typeof K.calm === 'function' ? K.calm(q.set) : K.calm) !== kind) return false; if (K.ground || K.everywhere) return true; const r = q.room || host.placed.room(q.set); return you.x > r.x0 - 5 && you.x < r.x1 + 5 && you.z > r.z0 - 5 && you.z < r.z1 + 5; });
  const wakes = () => { const s = host.level ? host.level.start : {x: 7, z: 5}, b = host.world.bounds; return [[0, () => s.x, () => s.z, 'back where you started'], [0, () => PE.clamp(you.x + 30, b.x0 + 2, b.x1 - 2), () => PE.clamp(s.z, b.z0 + 1, b.z1 - 1), 'a long way down the street'], [0, () => PE.clamp(you.x - 30, b.x0 + 2, b.x1 - 2), () => PE.clamp(s.z, b.z0 + 1, b.z1 - 1), 'a long way up the street']]; };
  const HEFT = {weight: 0, belly: 0}, size = () => [view.W, view.H], hold = {go: o => H.go(o), tick: NONE};
  const cut = PE.CutLife({L, S, player, Game, Jobs, Bills, Ties, Net, Hosp: hold, HEFT, reshape() { you.heft = HEFT; }, meter: NONE, save, saveClock: NONE, go: (a, x, z) => host.move.free(you, x, z), green: () => near('walk'), sight: () => near('look'), rideOf: () => !!you.ride, stand, WAKE: wakes});
  const H = PE.CutHosp({S, g: view.g, size, Jobs, Scene: null, Life: {...cut, L, save}, Bills, Ties, Net, Game, player, stop() { host.talk.end(); stand(); }, home, saveClock: NONE});
  const W = PE.CutWoozy({S, g: view.g, C: view.canvas, size, Life: cut, LIST: () => host.placed.list.filter(q => q.guise), near: () => host.placed.list.filter(q => q.guise && !(q.has && q.has(you))).sort((a, b) => Math.abs(a.set.x - you.x) - Math.abs(b.set.x - you.x))}), M = PE.CutMisread({S, Jobs, Life: cut});
  M.plain = () => host.talk.on && !!at && !!at.plain;
  // The hospital is a scene of its own: a tap brings up Skip.
  const lie = {tick(dt) { t += dt; skip.tick(dt); H.tick(); still(); }, draw: () => H.draw(), end: () => H.touch(false)}, touched = yes => { if (hosp) H.touch(yes); };
  function lieIn() { hosp = lie; if (you.car) { you.car.driver = null; you.car = null; } host.scene = lie; if (host.pad) host.pad.clear(); } function letOut() { if (host.scene === lie) host.scene = null; hosp = null; skip.hide(); }
  view.canvas.addEventListener('pointerdown', () => touched(false)); addEventListener('keydown', e => { if (!hosp || e.repeat) return; e.preventDefault(); e.stopImmediatePropagation(); touched(/^( |Enter|a|z)$/i.test(e.key)); }, true);
  let guised = new Map(); const guises = () => { const now = W.Dream.now; for (const q of new Set([...guised.keys(), ...now.keys()])) if (guised.get(q) !== now.get(q)) { const o = now.get(q); q.guise(o && o !== q ? o.set : null); } guised = new Map(now); };
  const OF = {Food: '', Nutrition: 'food', 'Overate today': 'food', 'Ran today': 'food', Energy: '', 'Since you slept': 'tired', 'Worked out today': '', Fitness: '', Carrying: '', 'Credit card': 'bills', Stress: '', 'Problems hold it at': 'stress', "Counselor's help": 'stress', Appetite: 'food', Bite: 'ill', Health: 'ill'}, first = () => Object.keys(STILL).find(k => on.has(k));
  // rowsOf(id): the lines of that share for the inventory.
  const rowsOf = id => { const l = []; cut.rows((a, b) => { const of = a in OF ? OF[a] : Object.values(cut.HURTS).some(h => h.name === a) ? 'ill' : 'habits'; if (of === id) l.push([a, String(b)]); }); return l; };
  const life = {...cut, L, save, has: id => on.has(id), full: () => L.food >= cut.FULL, rowsOf, first, Dream: W.Dream, Misread: M, Hosp: H, get hospital() { return !!hosp; }, bed(a) { at = a || null; cut.askSleep(); },
    couch() { if (you.state === 'sit') cut.couch(); },
    tick(dt) {
      t += dt; const J = Jobs.J, work = J.on && !J.ended, d = Math.hypot(you.x - was[0], you.z - was[1]); moving = dt > 0 && d / dt > .5 && d < 3 && !you.car && you.state !== 'held'; was = [you.x, you.z]; if (hosp) return;
      if (!host.making || Object.keys(STILL).some(k => on.has(k))) cut.tick(host.talk.on || host.scene && !work && !(host.drive && host.drive.on) ? 0 : dt); still(); if (hosp) return; W.Dream.watch(host.talk.on || host.scene ? 0 : dt); if (guised.size || W.Dream.now.size) guises(); M.watch();
      const fell = cut.down(), n = cut.tipsy(); Object.assign(you, {slow: cut.SOFT(), lame: cut.lame(), held: fell, tip: fell ? player.flat ? 1.45 : .45 : 0, sway: cut.TOLL.sway[n], over: t < cigar ? (g, u, end) => { if (end !== 'back') W.cigar(g, u, end, t); } : null});
      if ((saved += dt) > 5) { saved = 0; save(); if (!host.making) keep.set('clock', host.time); }
    },
    // hud(): the picture is drawn: as you see it when you have been drinking.
    hud() { if (!hosp && cut.tipsy() > 1 || tilted) { W.woozy(); W.woozy(true); tilted = cut.tipsy() > 1; } },
    share(id, more = {}) {
      on.add(id); host.life = life; if (on.size === 1) { was = [you.x, you.z]; const k = +keep.get('clock', 0) || 0; if (!host.making && !host.time && k) host.time = k; } still(); cut.shape();
      return {...more, tick(dt) { if (first() === id) life.tick(dt); if (more.tick) more.tick(dt); }, hud(dt) { if (first() === id) life.hud(); if (more.hud) more.hud(dt); }, rows: () => [...(more.rows ? more.rows() : []), ...rowsOf(id)],
        remove() { if (more.remove) more.remove(); on.delete(id); still(); cut.shape(); save(); if (!on.size) { host.life = null; W.woozy(); M.watch(); for (const q of guised.keys()) q.guise(null); guised.clear(); Object.assign(you, {slow: 1, lame: false, held: false, tip: 0, sway: 0, over: null, heft: null}); } }};
    }};
  let tilted = false; return life;
})());
