// PAPER ENGINE, placed: things put down in a world from their settings alone, so a menu, a saved level or a list can make them. What kinds there are is PE.Kinds: each kind is its own file
// (engine/kind-*.js) and brings its own menu entry and options, so a new kind needs no change here.
// A thing's settings: {kind, x, z, turn: quarter turns, ...its options}. A kind: {name, turns: how many ways it can stand (1, 2 or 4), fresh(host): the settings of a new one,
//   size(settings, host): [how long, how deep] it is, solid: does it stop you, wet: it may stand in water (a jetty: the area check, engine/plan.js, allows it), ground: does it lie flat, with anything on it, under: under everything else that lies flat, calm: 'walk' or 'look': what it does for you to be near it (engine/life.js), onMap(host, settings): how it looks on a map (engine/sys-map.js), high: how high (a number, or high(settings, host)), was: {an old kind: (settings, host) => its settings now}, uses(settings): parts it needs only when set so,
//   options(host): [{k, t: words, type: 'pick' (list(settings): [[value, words]]), 'colour', 'text' (most), 'yes', 'inside' (a pick of what stands in a building), 'within' (the list of it, engine/insides.js), 'size' (min, max, step: a number of units; count: it is a number of things; zero: what none is called) or 'wear' (a list of outfit types, engine/outfits.js; clean(v)) or 'look' (page: what makes one, clean(v), random(v), any(v): can another be picked at random, another: words) or 'sheet' (a sheet of its own: says(v): it in a line, open(v, set), clean(v)), plain: what it is if left out, when(settings): is it asked}],
//   folk(host, settings): what the people who live here know it for (engine/friends.js): [{name, sort: what it sells or its job, x0, x1, front: where its front is, f: 1 if its door looks south, -1 north, shut: nobody goes in, beds: how many live there, job}], or {out: true, name, x, z} for a place out of doors,
//   doorway: a building: the A at its door changes it, holds(host, settings): what stands in it, enters(settings): can you go in, wears(settings): kinds of outfit for whoever is in it; indoors: it can stand in one; renew(settings): settings from before made new,
//   part: the file it is in, if that isn't called kind- and its name,
//   sketch(host, settings): draw(x, z) of it, for placing it; setup(host): what all of that kind share here ({tick, items, near, ground}, each if wanted);
//   make(host, settings, id): one of it: {solids, actions, items(skip), tick(dt), ground(): what it paints on the ground, has(c): is c inside it, dip(x, z): how far the bare ground goes down (below 0) or up there, at(): where it is now, remove()}, each if wanted.}
// PE.Placed(host): host is the game it is in: {view, world, people, move, you, bounds, ...}.
// PART needs: base view world
PE.Kinds = {};
// COLOURS: what a colour option offers.
PE.COLOURS = ['#c0453d', '#ee7733', '#e6ab02', '#228833', '#009988', '#33bbee', '#0077bb', '#46327e', '#aa3377', '#a6761d', '#d9a86c', '#dddddd', '#6c6e72', '#232034'];
// PE.Catalog: ready-made things for the menu, [group, name, settings] each; a part can add its own.
PE.Catalog = [];
// PE.Sells: what somebody at a counter can sell: {name, kind: true if they are kind whatever state you are in, part: the file that knows how, open(host, at: who sells, hello: what they say, wares: the maker's own list)}; those files add theirs. PE.selling: the option, for whoever has a counter;
// PE.sellPart(settings): the part it takes; PE.sold(host, settings, at): sells it, false if they sell nothing.
PE.Sells = {};
PE.selling = (when = () => true) => [{k: 'sells', t: 'Sells', type: 'pick', plain: 'none', when, list: () => [['none', 'Nothing'], ...Object.entries(PE.Sells).map(([k, s]) => [k, s.name])]}, {k: 'wares', t: 'Their list, with prices', type: 'text', most: 200, plain: 'Lemonade 3, Cake 5', when: s => when(s) && s.sells === 'own'}];
PE.sellPart = s => PE.Sells[s.sells] ? [PE.Sells[s.sells].part] : []; PE.sold = (host, s, at, k = s.sells) => { const q = PE.Sells[k]; if (!q) return false; if (host.pad) host.pad.clear(); q.open(host, at, q.kind ? s.says : host.placed.heard(s.says), s.wares); return true; };
PE.Placed = host => {
  const {clamp} = PE, {view, world} = host, list = [], shared = {}, held = []; let made = 0;   // held: things of a kind that isn't here (a module that is missing or was refused), kept as they are so nothing is lost
  const share = kind => { if (!(kind in shared)) shared[kind] = PE.Kinds[kind].setup ? PE.Kinds[kind].setup(host) || {} : {}; return shared[kind]; };
  // now(o): settings of a kind that has another name by now, as they are written today.
  const now = o => { if (o && typeof o === 'object' && !Object.hasOwn(PE.Kinds, o.kind)) for (const k in PE.Kinds) { const w = PE.Kinds[k].was; if (w && Object.hasOwn(w, o.kind)) return w[o.kind](o, host); } return o; };
  const high = s => { const h = PE.Kinds[s.kind].high; return typeof h === 'function' ? h(s, host) : h || 1.5; };
  // clean(o): settings made whole and safe, whoever wrote them; null if there is no such kind.
  function clean(o) {
    o = now(o); if (!o || !Object.hasOwn(PE.Kinds, o.kind)) return null; const K = PE.Kinds[o.kind]; if (K.renew) o = K.renew(o); const num = v => Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
    const s = {kind: o.kind, x: num(o.x), z: num(o.z), turn: (Math.round(num(o.turn)) % K.turns + K.turns) % K.turns};
    for (const q of K.options(host)) { const v = o[q.k];
      s[q.k] = q.type === 'within' ? s.inside === 'own' && Array.isArray(v) ? v.slice(0, 200).map(clean).filter(e => e && PE.Kinds[e.kind].indoors) : [] : /pick|inside/.test(q.type) ? (l => l.some(e => e[0] === v) ? v : l.some(e => e[0] === q.plain) ? q.plain : l[0][0])(q.list(s)) : q.type === 'colour' ? typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : q.plain
        : q.type === 'size' ? PE.clamp(num(Number.isFinite(v) ? v : q.plain), q.min, q.max) : q.type === 'yes' ? typeof v === 'boolean' ? v : q.plain : /look|wear|sheet/.test(q.type) ? q.clean(v && typeof v === 'object' ? v : {}) : typeof v === 'string' ? v.slice(0, q.most) : q.plain; }
    return s;
  }
  // room(s): the ground its settings take up: {x0, x1, z0, z1}.
  const room = s => { let [w, d] = PE.Kinds[s.kind].size(s, host); if (PE.Kinds[s.kind].turns === 4 && s.turn % 2) [w, d] = [d, w]; return {x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - d / 2, z1: s.z + d / 2}; };
  // indoors(s, r): while the inside of a building is made (engine/indoors.js): would it stand in its doorway?
  const indoors = (s, r) => { const b = host.indoors && host.indoors.shell && host.indoors.shell.building; if (!b) return false; const q = b.deep(0, 1.5); return r.x0 < b.door + 1.15 && r.x1 > b.door - 1.15 && r.z0 < q.z1 - .02 && r.z1 > q.z0 + .02; };
  // refuse(s): why it can't stand there, in words, or null if it can.
  function refuse(s) {
    const r = room(s), b = world.bounds, meets = (q, e = .02) => r.x0 < q.x1 - e && r.x1 > q.x0 + e && r.z0 < q.z1 - e && r.z1 > q.z0 + e, body = c => ({x0: c.x - .4, x1: c.x + .4, z0: c.z - .4, z1: c.z + .4});
    if (PE.Kinds[s.kind].whole && PE.Kinds[s.kind].whole(s)) return null; if (r.x0 < b.x0 || r.x1 > b.x1 || r.z0 < b.z0 || r.z1 > b.z1) { if (!host.shape) return 'Too close to the edge'; if (!host.shape.holds(r)) return 'The place can\'t get any bigger'; }
    if (PE.Kinds[s.kind].ground) return null; if (world.pools.some(p => meets(p))) return 'That is water'; if (indoors(s, r)) return 'Keep the doorway clear'; if (world.solids.some(q => meets(q) && !(host.indoors && host.indoors.shell && q.of === host.indoors.shell.building))) return 'Something is in the way'; if (meets(body(host.you))) return 'You are standing there';
    for (const t of list) { const K = PE.Kinds[t.set.kind]; if (K.ground || host.indoors && t === host.indoors.shell) continue; if (K.solid ? meets(room(t.set)) : meets(body(t.at ? t.at() : t.set))) return `The ${K.name.toLowerCase()} is in the way`; }
    return null;
  }
  // spot(s): the nearest place it fits, looking outwards from where it is; there itself if there is none.
  function spot(s) { for (let r = 0; r < 24; r += .5) for (let i = 0, n = r ? Math.ceil(r * 6) : 1; i < n; i++) { const a = i / n * Math.PI * 2, q = {...s, x: Math.round((s.x + Math.cos(a) * r) * 2) / 2, z: Math.round((s.z + Math.sin(a) * r) * 2) / 2}; if (!refuse(q)) return q; } return s; }
  // knob(t): the A at the door of a building, where whoever makes the place changes it (host.edit, engine/placing.js).
  const knob = t => { const b = t.building, at = {x: b.door, y: 0, z: b.at(-.2), high: 4}; return {x: b.door, z: b.at(-.5), r: 1.9, at, when: () => !!host.edit && !host.indoors, label: () => 'Change this building', run: () => host.edit(t)}; };
  function add(o) {
    const set = clean(o); if (!set) return null; const t = {set, id: ++made, solids: [], actions: []}; share(set.kind); Object.assign(t, PE.Kinds[set.kind].make(host, set, t.id)); if (PE.Kinds[set.kind].doorway && t.building) t.actions = [...(t.actions || []), knob(t)];
    world.solids.push(...t.solids); world.actions.push(...t.actions); if (t.dip) world.dips.push(t.dip); list.push(t); return t;
  }
  const out = (from, what) => { for (const q of what) { const i = from.indexOf(q); if (i >= 0) from.splice(i, 1); } };
  function remove(t) { if (!list.includes(t)) return; out(list, [t]); out(world.solids, t.solids); out(world.actions, t.actions); if (t.dip) out(world.dips, [t.dip]); if (t.remove) t.remove(); }
  // raw(): the settings of all there is. data(): the same for keeping: while the inside of a building is made, the whole place with that building in it.
  // A thing whose kind isn't here (its module is missing or was refused, engine/modules.js) isn't placed, but is held as it is and kept with the rest, so the world loses nothing.
  const raw = () => [...list.map(t => JSON.parse(JSON.stringify(t.set))), ...held.map(s => JSON.parse(JSON.stringify(s)))], data = () => host.indoors ? host.indoors.fold() : raw();
  const unknown = s => !!s && typeof s === 'object' && typeof s.kind === 'string' && !Object.hasOwn(PE.Kinds, (now(s) || {}).kind);
  function load(sets) { if (host.room) host.room.out(); for (const t of [...list]) remove(t); hush(); held.length = 0; for (const s of Array.isArray(sets) ? sets : []) if (!add(s) && unknown(s)) held.push(JSON.parse(JSON.stringify(s))); }
  const tick = dt => { for (const k in shared) if (shared[k].tick) shared[k].tick(dt); for (const t of list) if (t.tick) t.tick(dt); };
  // off(t): it stands too far off, or too far to a side, to be on the picture, so nothing more is worked out for it.
  const off = t => { const c = t.at ? t.at() : t.set, b = t.room || (t.room = room(t.set)), w = Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 + 2; return view.off(c.x, c.z, w); };
  const items = skip => [...Object.values(shared).flatMap(s => s.items ? s.items(skip) : []), ...list.flatMap(t => t.items && t !== skip && !off(t) ? t.items() : [])];
  // ground(): what lies on the ground, before anything that stands. inside(c): the building c is in, or null.
  const ground = () => { for (const low of [true, false]) for (const k in shared) if (shared[k].ground && !!PE.Kinds[k].under === low) shared[k].ground(); for (const t of list) if (t.ground && !off(t)) t.ground(); }, inside = c => list.find(t => t.has && t.has(c)) || null;
  // still(c): the way to look while c is in a building whose view doesn't turn (0 north, 2 south), or null.
  const still = c => { const t = inside(c); return t && t.still != null && !c.car ? t.still : null; };
  const near = c => { for (const k in shared) { const a = shared[k].near && shared[k].near(c); if (a) return a; } return null; };
  // hit(sx, sy): the thing at that place on the screen, the nearest first, or null.
  function hit(sx, sy) {
    let best = null, bd = 1e9; for (const flat of [false, true]) if (!best) for (const t of list) { if (!!PE.Kinds[t.set.kind].ground !== flat || host.edit && PE.Kinds[t.set.kind].doorway) continue; if (t.building && view.you && view.passed({of: t.building}, view.you) > .1) continue; const c = t.at ? t.at() : t.set, r = room({...t.set, x: c.x, z: c.z}), up = high(t.set); let l = 1e9, e = -1e9, u = 1e9, d = -1e9;
      for (const x of [r.x0, r.x1]) for (const y of [0, up]) for (const z of [r.z0, r.z1]) { const p = view.P(x, y, z); if (!p) continue; l = Math.min(l, p[0]); e = Math.max(e, p[0]); u = Math.min(u, p[1]); d = Math.max(d, p[1]); }
      const a = view.ahead(c.x, c.z); if (sx > l - 14 && sx < e + 14 && sy > u - 10 && sy < d + 14 && a < bd) { bd = a; best = t; } }
    return best;
  }
  // say(c, words, name): c says something, in a bubble over their head (engine/talk.js), as far as the game has them.
  const hush = () => { if (host.talk) host.talk.end(); }, say = (c, words, name = '') => { if (host.talk) { if (host.pad) host.pad.clear(); host.talk.say(c, name, words); } };
  // heard(words): what you hear when somebody says it: not always that, if you are doing badly (engine/life.js). hello(c, words, name): c greets you.
  const heard = w => host.life && host.life.cold() ? host.life.greet({lines: [w]}) : w, hello = (c, w, name) => say(c, heard(w), name);
  // over(): what is painted over the whole picture, while a world is made.
  const over = () => { for (const k in shared) if (shared[k].over) shared[k].over(); };
  return {over, heard, hello, list, held, share, clean, now, high, room, refuse, spot, add, remove, load, data, raw, tick, items, near, ground, inside, still, hit, say, hush};
};
