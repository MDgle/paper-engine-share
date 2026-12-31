// PAPER ENGINE, friends: the people who live in a game (engine/cut-ties.js): each with a home, work and a week of their own, in whatever places the game has. You get to know them by working where they do, by being
// a regular where they are, or because the maker said so (a placed person who knows you). Friends ask you out by phone, and notice when you don't come. Anywhere you are not, they are only a row in a schedule.
// PE.Friends(host) gives {tick(dt), items(), tests, forget(), remove()} and is host.ties while it is on. What the places have comes from each kind's folk (engine/placed.js); a host without kinds says it itself: host.folks. Every number is a placeholder.
// PART needs: base systems placed places people purse talk life look cut-ties; is: Friends and the phone
PE.Friends = host => {
  const {you, view, world, people, move, keep, systems, places} = host, T = Object.assign({people: {}, plans: [], msgs: [], next: 1, day: null, last: null, clean: {}, worked: {}, all: false}, keep.get('ties', null) || {}), save = () => keep.set('ties', T), looks = new Map(), body = document.createElement('div');
  body.innerHTML = PE.LOOK.phone + PE.LOOK.phoneP; const [button, panel] = body.children; document.body.append(button, panel); button.hidden = false; panel.querySelector('[data-tab=town]').hidden = !host.making && !host.folks;
  let cut = null, key = '', at = null, wait = 0, shown = false; const area = () => host.room || you.car ? 'room' : places.id, scene = {tick() {}, draw() {}, end: () => cut.close()};
  const S = {jx: 0, jy: 0, get clock() { return host.time; }, talk: null, get menu() { return shown ? 'phone' : host.life && host.life.hospital ? 'hospital' : host.talk.on || host.scene ? 'ask' : null; },
    set menu(m) { if (m === 'phone') { shown = true; host.scene = scene; if (host.pad) host.pad.clear(); } else if (shown) { shown = false; if (host.scene === scene) host.scene = null; } }, get anchor() { return at; }, set anchor(a) { at = a === player ? null : a; }};
  const player = {get area() { return area(); }, get x() { return you.x; }, get z() { return you.z; }, face: 1, set sit(v) { if (you.state === 'sit') move.free(you, you.seat.x + (you.seat.off ? you.seat.off[0] : 0), you.seat.z + (you.seat.off ? you.seat.off[1] : -.8)); }};
  const till = PE.till(host), Game = {ask: (q, l) => host.talk.ask(at || you, q, l), close: () => host.talk.end(), wallet: PE.purse(host), checkout(...a) { till.at = at; till.checkout(...a); }}, Jobs = {get J() { return host.jobs ? host.jobs.J : {on: false}; }, get LIST() { return host.jobs ? host.jobs.kit.Jobs.LIST : {}; }, timeOfDay: () => host.clock()};
  const Life = new Proxy({}, {get: (_, k) => host.life[k]}), none = {list: () => [], PAID: {}, TAKEN: null}, Bills = new Proxy(none, {get: (o, k) => (host.bills || o)[k]}), Net = {note: w => systems.note(w)};
  // from(l): where you begin in a place; a host may say so itself (host.home).
  const from = l => host.home || l.start || {x: l.wide / 2, z: 5};
  // folkOf(id): what people know a place for, in this place and the others.
  const folkOf = id => { const l = places.all[id], h = {...host, level: l}; return [...(id === places.id && host.folks || []), ...l.things.flatMap(s => { const K = PE.Kinds[s.kind]; return K && K.folk ? K.folk(h, s) : []; })]; };
  // survey(): the places as the people there have them.
  function survey() {
    const SHOPS = [], OUT = {}, HOMES1 = [], PLACES = {}, AREAS = {}, lanes = {}, hand = [], names = {}; let home = null;
    for (const [id, l] of Object.entries(places.all)) {
      const h = {...host, level: l, world: {bounds: {x0: 0, x1: l.wide, z0: 0, z1: l.deep}}}, start = from(l), side = l.things.flatMap(s => { const K = PE.Kinds[s.kind]; return K && K.onMap && /street/.test(s.kind) ? K.onMap(h, s) : []; }).find(q => q.side != null);
      PLACES[id] = l.name; AREAS[id] = {xmin: 0, xmax: l.wide}; lanes[id] = side ? side.side : PE.clamp(start.z, 1, l.deep - 1);
      for (const f of folkOf(id)) {
        if (f.out) { const k = f.park && !OUT.park ? 'park' : `${id}:${f.name}`; if (!OUT[k]) OUT[k] = [f.name, id, f.x, f.z]; continue; } const n = names[id + f.name] = (names[id + f.name] || 0) + 1, name = f.name || (PE.JOBS && PE.JOBS[f.job] ? PE.JOBS[f.job].name : f.beds ? 'House' : 'Shop'), cx = (f.x0 + f.x1) / 2, door = [id, cx, f.front - .4 * f.f];
        if (f.yours || f.home && !home) { home = door; continue; } if (f.beds && l.homes) continue; if (f.beds) HOMES1.push([`${name}, ${l.name}`, ...door, f.beds]); else SHOPS.push({...f, id: `${id}:${f.name}${n > 1 ? n : ''}`, name, area: id, cx, none: !f.name && !f.job});
      }
      for (const [n, x, z, k] of l.homes || []) HOMES1.push([n, id, x, z, k]); for (const [n, x, z] of l.outs || []) OUT[`${id}:${n}`] = [n, id, x, z];
      // Placed by hand, and they know you: they live where they stand.
      l.things.flatMap(s => PE.Kinds[s.kind] && PE.Kinds[s.kind].holds ? PE.Kinds[s.kind].holds(h, s) : [s]).forEach(s => { if (s.kind !== 'person' || !s.knows || s.knows === 'no' || host.making) return; const n = [...`${id} ${s.x} ${s.z} ${s.name}`].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7) >>> 1; hand.push([1000 + n, id, s]); });
    }
    if (!OUT.park) { const k = Object.keys(OUT)[0], l = places.all[places.id], s = from(l); if (k) { OUT.park = OUT[k]; delete OUT[k]; } else OUT.park = [l.name, places.id, s.x + 3, s.z]; }
    // Nobody has a home here: they come in from the edges.
    if (!HOMES1.length) for (const id in PLACES) HOMES1.push(['Out of town', id, 1, lanes[id], 3], ['Out of town', id, AREAS[id].xmax - 1, lanes[id], 3]);
    if (!home) { const l = places.all[places.id], s = from(l); home = [places.id, s.x, s.z]; } return {SHOPS, OUT, HOMES1, PLACES, AREAS, lanes, hand, home};
  }
  // person(look): one of them, to walk about and be drawn.
  const person = look => { const b = {x: 0, y: 0, z: 0, sx: 1, side: 1, way: [1, 0], look: people.look(look), frame: 'stand:0', walkT: 0, area: 'none', ghost: true}; Object.defineProperty(b, 'face', {get: () => b.way[0] < 0 ? -1 : 1, set(v) { b.way = [v, 0]; }}); return b; };
  const pace = b => { const k = b.look && b.look.moves; return [PE.Poses.far('walk', k), PE.Poses.secs('walk', k)]; }, paceOf = b => { const [far, secs] = pace(b); return Math.min(1.3, 1.1 * far / secs); };
  const resolve = b => { if (b.area === area()) world.push(b, 2.9); };
  const walkStep = (b, vx, vz, dt) => { const [far, secs] = pace(b), v = Math.hypot(vx, vz); b.x += vx * dt; b.z += vz * dt; if (!b.ghost) resolve(b); b.moving = v > .25; if (b.moving) { b.walkT = (b.walkT + dt * Math.min(Math.max(v, .6) / far, 1.15 / secs)) % 1; b.way = [vx / v, vz / v]; } };
  // build(): the people of these places. It is done again only if the places change, which they do while a level is being made.
  function build() {
    const Q = survey(), now = JSON.stringify([Q.SHOPS, Q.OUT, Q.HOMES1, Q.lanes, Q.home, Q.hand]); if (cut && now === key) return; key = now; if (cut) cut.close();
    const of = k => Q.SHOPS.find(s => s.sort === k && !s.shut) || Q.SHOPS.find(s => s.sort === k), out = k => Object.keys(Q.OUT).find(o => o !== 'park' && Q.OUT[o][0].toLowerCase() === k), SPOTS = {}, the = n => /^(diner|game store|restaurant|cafe|shop)$/i.test(n) ? 'the ' + n : n;
    cut = PE.CutTies({T, save, S, player, Game, Jobs, Bills, Life, Net, ...Q, LANE: a => Q.lanes[a] ?? 5, COUNT: PE.clamp(Q.HOMES1.reduce((n, h) => n + h[4], 0), 6, 60), person, resolve, walkStep, paceOf,
      // WHAT(l): what there is to do here: only what there is a place for, by the name it has here.
      WHAT(l) { const q = {}; for (const k in l) { const s = of(k), o = out(k); if (/^(home|need)$/.test(k) || k === 'park' && Q.OUT.park) SPOTS[k] = k === 'home' ? 'home' : 'park'; else if (s) SPOTS[k] = s.id; else if (o) SPOTS[k] = o; else continue; q[k] = k === 'diner' && s ? {...l[k], say: `get dinner at ${the(s.name)}`} : k === 'games' && s ? {...l[k], say: `play a board game at ${the(s.name)}`} : k === 'park' ? {...l[k], say: `meet at ${Q.OUT.park[0]}`, did: `Time together at ${Q.OUT.park[0]}`} : l[k]; } return q; },
      SPOT: act => SPOTS[act] || 'park', TRUE: t => !/lake|trail|hiring/.test(t),
      // MEETAT(p): where they wait for you: before the door, on the sidewalk, or at your home.
      MEETAT(p) { if (p.place === 'home') return {area: Q.home[0], x: Q.home[1] + 1.6, z: Q.home[2] - .7}; const s = Q.SHOPS.find(s => s.id === p.place), o = Q.OUT[p.place] || Q.OUT.park; return s ? {area: s.area, x: s.cx + 3.4, z: s.front - 1.5 * s.f} : {area: o[1], x: o[2] + 1, z: o[3]}; },
      KNOWN: Q.hand.map(([id, a, s]) => { const b = person(s.look), r = {id, name: s.name.trim() || 'A friend', b, home: [Q.PLACES[a], a, s.x, s.z, 1, true], work: null, from: 8, days: [], reg: null, rdays: [], rh: 10, errand: -1, church: false, walks: false, start: {known: 1, friend: 2, close: 3}[s.knows], week: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, []])), says: s.says.trim(), path: [], stop: null, near: 0, nearDay: 0}; b.r = r; return r; }),
      inside: s => s.area === area() && you.x > s.x0 && you.x < s.x1 && (you.z - s.front) * s.f > 0 && (you.z - s.front) * s.f < 12,
      // placeOf(job): where you are doing it: the nearest place here that has it.
      placeOf: job => { const l = Q.SHOPS.filter(s => s.job === job || s.id === job), d = s => (s.area === places.id ? 0 : 1e4) + Math.hypot(s.cx - you.x, s.front - you.z); return l.length ? l.reduce((a, b) => d(b) < d(a) ? b : a).id : job; },
      goTo(r) { const s = cut.stopNow(r); if (s.area !== places.id) return systems.note(`They are in ${Q.PLACES[s.area]}.`); move.free(you, s.x + (s.gone ? 0 : 1.2), s.z); }});
    host.ties = cut; cut.badge();
  }
  // Whoever is nearest is who A speaks to.
  const here = () => cut ? cut.RESIDENTS.filter(r => r.b.area === area()) : [], act = {x: 0, z: 0, r: 1.9, at: null, when: () => !!act.at, label: () => act.at.r && cut.tier(act.at.r) ? `Talk to ${act.at.r.name}` : 'Talk', run: () => cut.meet(act.at)}; world.actions.push(act);
  const reach = () => { let best = null, d = 2.4; for (const r of here()) { const k = Math.hypot(r.b.x - you.x, r.b.z - you.z); if (k < d) { d = k; best = r.b; } } act.at = best; if (best) Object.assign(act, {x: best.x, z: best.z, y: best.y}); };
  return {
    tick(dt) {
      if (!cut || host.making && (wait -= dt) < 0 || host.folks && wait-- < 0) { wait = 2; build(); } const still = host.scene || host.talk.on; cut.tick(still ? 0 : dt);
      for (const r of here()) { const b = r.b; if (host.talk.now === b) b.way = [you.x - b.x || 1, 0]; b.frame = b.moving && !still ? PE.Poses.frame('walk', b.walkT) : 'stand:0'; view.face(b, dt); } if (!still) reach();
    },
    // items(): those who are here and in sight; somebody inside a building is seen only when you are in it too.
    items: () => here().filter(r => { const b = r.b, t = host.placed.inside(b); return (!t || t === host.placed.inside(you)) && !view.off(b.x, b.z, 2); }).map(r => ({who: true, ...view.flat(r.b.x, r.b.z, .3), y0: r.b.y, y1: r.b.y + 2.9, draw() { host.shadow(r.b); people.draw(r.b); }})),
    tests: [['A friend asks', () => { const l = cut.friends(2), r = l[Math.floor(Math.random() * l.length)]; if (!r) return systems.note('You have no friends yet.'); const d = cut.today() + (cut.hourOf(host.time) < 16 ? 0 : 1); cut.invite(r, d); }], ['Make three friends', () => { cut.RESIDENTS.slice(0, 3).forEach((r, i) => { cut.P(r).tier = i ? 2 : 3; }); save(); systems.note(`${cut.RESIDENTS.slice(0, 3).map(r => r.name).join(', ')}: friends now.`); }],
      ['Four days alone', () => { T.last = host.time - cut.ALONE * 60; if (host.life.has('stress')) host.life.nag('alone'); systems.note('Four days without anybody.'); }]],
    get cut() { return cut; }, build,
    remove() { if (cut) { cut.close(); save(); } host.ties = null; button.remove(); panel.remove(); const i = world.actions.indexOf(act); if (i >= 0) world.actions.splice(i, 1); }
  };
};
