// PAPER ENGINE, drive: travelling by car: A at it asks where to, and the way over is seen from the driver's seat (engine/cut-drive.js), through the places on the way, along their streets. A tap brings up Skip.
// PE.Drive(host) gives {on: are you on the way, stops(id): where a car can stop in a place, [[name, x]], offer(car thing, drive, get): what A at it does: with drive on you are asked whether to drive yourself (get) or travel, ask(car thing): "Drive to?", go(car thing, {id, x}): there, skip()}.
// Where to: a level's stops ([[name, x]]) if it has them, else its buildings that have a name, else just the level. A stop named with home (a third thing, true) stands at the top of the list.
// A car is a thing whose kind rides (engine/kind-car.js): the kind says deep (half as wide as the car) and may have a roadside(host, x, z, n): a tree there, for the roads out of a place.
// A level can say where its road is itself, road: {z: its south edge, c, line, x: [from, to]}. A kind of street says road(host, settings): {x0, x1, z0, z1, c: colour, line: a yellow line down its middle, up}. Where a place has none, the road is where the way in for cars is.
// PART needs: base view placed places talk look cut-drive
PE.Drive = host => {
  const {view, you} = host, S = {get night() { return view.night; }, set fade(v) { host.fade = v; }, left: 0}, CAR = {col: '#c0453d'}, EYE = 2.05, WAY = 130, LINE = '#d9c55c'; let trip = null, drawn = null;
  const all = () => host.places.all, kind = s => PE.Kinds[s.kind] || {}, in_ = id => ({...host, level: all()[id], world: {bounds: {x0: 0, x1: all()[id].wide, z0: 0, z1: all()[id].deep}}});
  // street(id): the road of a place that runs east and west: z where its south edge is, its colour, line.
  const street = id => { const l = all()[id]; if (l.road) return l.road; for (const s of l.things) { const r = kind(s).road && kind(s).road(in_(id), s); if (r && !r.up) return {z: r.z0, c: r.c, line: r.line, x: [Math.max(0, r.x0), Math.min(l.wide, r.x1)]}; } const w = host.places.ways(id, true).find(w => w.turn); return {z: (w ? w.z : l.start.z) - 3, c: '#b9b0a0', line: false}; };
  // edge(id, w): the way out w as the drive knows it: a side road north or south at x, or the street's east or west end.
  const edge = (id, w) => { const l = all()[id], z = w.z - street(id).z; return w.turn ? w.x > l.wide / 2 ? {k: 'e', x: ends(id)[1]} : {k: 'w', x: ends(id)[0]} : {k: w.z > l.deep / 2 || z > 9 ? 'n' : 's', x: w.x, z}; };
  const route = (from, to) => { const got = {[from.area]: []}, q = [from.area]; while (q.length && !got[to.area]) { const a = q.shift(), n = {}; for (const w of host.places.ways(a, true)) { const i = n[w.to] = (n[w.to] ?? -1) + 1, back = host.places.back(a, w.to, i, true); if (got[w.to] || !back) continue; got[w.to] = [...got[a], {to: w.to, at: edge(a, w), back: edge(w.to, back)}]; q.push(w.to); } } return got[to.area]; };
  // ends(id): where the street stops: where it does, or where the ways in are if a place has none.
  const ends = id => { const at = street(id).x; if (at) return at; const l = host.places.ways(id, true).filter(w => w.turn).map(w => w.x), wide = all()[id].wide; return [l.find(x => x < wide / 2) ?? 0, l.find(x => x > wide / 2) ?? wide]; };
  const D = PE.CutDrive({g: view.g, C: view.canvas, S, CAR, size: () => [view.W, view.H], ends, route, world, look: () => you.look.colors, fuel: () => host.fuel ? host.fuel() : 1, clock: () => host.clock(), over: arrive});
  // touches(l, b): it stands where the car goes, and is left out.
  const touches = (P, z, b, r = .55) => P.some(p => p[0] > b.x0 - r && p[0] < b.x1 + r && p[1] + z > b.z0 - r && p[1] + z < b.z1 + r);
  // world(r, q): the place the car is in, from the driver's eyes. The next place is put on the stage as the car comes into it.
  function world(r, q) {
    const id = q.leg.area, tall = view.H > view.W; if (drawn !== q.leg) { if (host.places.id !== id) host.stage(all()[id], -500, 0); drawn = q.leg; drawn.road = street(id); drawn.sides = sides(drawn); }
    const z = drawn.road.z; view.see({x: q.x, y: EYE + Math.sin(r.t * 9) * .012 * q.v / 17, z: q.z + z, turn: q.h + q.look, F: tall ? Math.min(view.W * .8, view.H * .5) : Math.min(view.W * .56, view.H * 1.1), mid: view.H * (tall ? .4 : .43)});
    try { host.ground(); out(drawn); view.paint([...host.stands(), ...drawn.sides].filter(i => !(i.car && i.car === trip.car) && !(touches(q.leg.P, z, i, i.who ? .3 : .55) && (i.stay || i.x1 - i.x0 < 14))), null); } finally { view.see(null); }
  }
  // out(l): the plain road past the place's edge, where the car comes in and goes out. sides(l): the trees along it.
  function out(l) {
    const {z, c, line} = l.road, flat = (x0, x1, z0, z1, c) => view.poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], c, null), dash = (a, b, f) => { if (line) for (let k = a + .5; k < b - 1; k += 3) f(k); };
    for (const d of [l.i, l.o]) if (d.k === 'e' || d.k === 'w') { const [a, b] = d.k === 'e' ? [d.x - 1, d.x + WAY] : [d.x - WAY, d.x + 1]; flat(a, b, z, z + 6, c); dash(a, b, k => { if (Math.abs(k - view.x) < 90) flat(k, k + 1.6, z + 2.93, z + 3.07, LINE); }); }
      else if (d.k !== 'at') { const [a, b] = d.k === 'n' ? [d.z - .5 + z, d.z + z + WAY] : [d.z + z - WAY, d.z + .5 + z]; flat(d.x - 3, d.x + 3, a, b, c); dash(a, b, k => { if (Math.abs(k - view.z) < 90) flat(d.x - .07, d.x + .07, k, k + 1.6, LINE); }); }
  }
  const odd = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
  function sides(l) {
    const K = kind(trip.set), list = [], z0 = l.road.z, tree = (x, z, n) => { if (l.P.every(p => Math.hypot(p[0] - x, p[1] - z) > 4)) { const t = K.roadside && K.roadside(host, x, z + z0, n); if (t) list.push(t); } };
    for (const d of [l.i, l.o]) if (d.k !== 'at') for (let u = 5, n = 40 + l.area.length * 91 + d.k.charCodeAt(0) * 7; u < 95; u += 5.5, n += 2) for (const s of [-1, 1]) { const far = 6 + odd(n + s) * 5; if (d.k === 'n') tree(d.x + s * far, d.z + u, n + s); else if (d.k === 's') tree(d.x + s * far, d.z - u, n + s); else tree(d.k === 'e' ? d.x + u : d.x - u, 3 + s * (far + 1.5), n + s); }
    return list;
  }
  // stops(id), and near: not where the car stands already.
  const stops = id => { const l = all()[id]; if (l.stops) return l.stops; const b = l.things.filter(s => kind(s).calls && kind(s).calls(s)).map(s => [kind(s).calls(s), s.x]).sort((a, b) => a[1] - b[1]); return b.length ? b : [[l.name, l.wide / 2]]; };
  const there = (id, x, car) => id === host.places.id && Math.abs(x - car.x) < 3;
  function ask(t) {
    const car = t.at(), from = {area: host.places.id, x: car.x}, at = {x: car.x, z: car.z, high: 3.2}, ids = host.making ? [host.places.id] : Object.keys(all()).filter(id => route(from, {area: id})).sort((a, b) => ((all()[b].at || [0, 0])[1] - (all()[a].at || [0, 0])[1]));   // north to south
    const to = (id, [name, x]) => [name, () => go(t, {id, x})], list = id => stops(id).filter(s => !there(id, s[1], car)), pick = id => host.talk.ask(at, all()[id].name, [...list(id).map(s => to(id, s)), ['Back', open]]);
    const home = ids.flatMap(id => list(id).filter(s => s[2]).map(s => to(id, s)));
    function open() { const streets = ids.filter(id => list(id).length); if (!streets.length) return host.talk.ask(at, 'There is nowhere to drive to yet.', [['OK']]); host.talk.ask(at, 'Drive to?', [...home, ...(streets.length === 1 ? list(streets[0]).map(s => to(streets[0], s)) : streets.map(id => [all()[id].name, () => pick(id)])), ['No']]); }
    open();
  }
  // offer: with nowhere to go to and drive on, you just get in.
  const offer = (t, drive, get) => { const c = t.at(); return drive ? host.talk.ask({x: c.x, z: c.z, high: 3.2}, 'Drive it yourself, or travel?', [['Drive', get], ['Travel', () => ask(t)], ['No']]) : ask(t); };
  // go(t, to): off you go: the car is taken out of the place it stands in, and put down where it is going to when you get there.
  function go(t, to) {
    const car = t.at(), from = {area: host.places.id, x: car.x}, L = host.life; if (L && L.level() >= 4) { const l = Object.keys(all()).flatMap(id => stops(id).map(q => ({id, x: q[1]}))).filter(q => (q.id !== from.area || Math.abs(q.x - car.x) > 6) && route(from, {area: q.id})); if (l.length) to = l[Math.floor(Math.random() * l.length)]; } if (!all()[to.id] || !route(from, {area: to.id})) return false;
    trip = {t, car, set: t.set, to, from}; CAR.col = t.set.colour; drawn = null; S.left = 0; if (host.pad) host.pad.clear(); host.talk.end();
    host.scene = {tick(dt) { host.stir(dt); D.tick(dt); }, draw() { D.draw(); }, end: () => touch(false)}; document.body.classList.add('drive');
    if (from.area !== to.id) host.leave(t); return D.play(from, {area: to.id, x: to.x}, {worn: L ? L.worn() : 0, drunk: L ? L.tipsy() : 0});
  }
  function arrive() {
    const {set, to, car, from} = trip, l = all()[to.id], z = street(to.id).z, K = kind(set), x = PE.clamp(to.x, 5, l.wide - 9), at = {...set, x: Math.round(x * 100) / 100, z: Math.round((z + 6 - .2 - (K.deep || 1.5)) * 100) / 100, turn: 0}, stand = [at.x + (K.long || 3.75) + .7, z + 6.8];
    host.scene = null; document.body.classList.remove('drive'); host.time += S.left; if (host.life && S.left) host.life.hours(S.left / 60, false); if (from.area === to.id) { car.park(at.x, at.z); Object.assign(set, {x: at.x, z: at.z, turn: 0}); host.move.free(you, ...stand); host.face(); } else { l.things.push(at); host.stage(l, ...stand); } you.way = [-1, 0]; trip = null; drawn = null;
  }
  // A tap, or any key: Skip is there for a few seconds; A while it is there is Skip.
  const touch = yes => { if (D.now) D.touch(yes); }; view.canvas.addEventListener('pointerdown', () => touch(false)); addEventListener('keydown', e => { if (!D.now || e.repeat) return; e.preventDefault(); e.stopImmediatePropagation(); touch(/^( |Enter|a|z)$/i.test(e.key)); }, true);
  return {offer, ask, go, stops, skip: () => D.skip(), get on() { return !!D.now; }, get cut() { return D; }};
};
