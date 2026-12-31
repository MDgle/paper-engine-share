// PAPER ENGINE, kind-street: streets and paths, for placing, along or across the level, with a sidewalk on either side. They lie on the ground: anything can stand on them, and where two meet the roads run into each other.
// PART needs: base view placed; is: Streets
PE.Kinds.street = {
  name: 'Street', group: 'Streets and ground/Plain', turns: 2, ground: true, high: .05,
  fresh: () => ({look: 'street', long: 0, a: 3, b: 3, dress: []}),
  options() { const walk = () => [[0, 'None'], [1.5, 'Narrow'], [3, 'Wide']], paved = s => s.look !== 'path'; return [{k: 'look', t: 'Kind', type: 'pick', plain: 'street', list: () => [['street', 'Paved street'], ['country', 'Country road'], ['cobble', 'Cobbled street'], ['path', 'Dirt path']]}, {k: 'long', t: 'Length', type: 'size', plain: 0, min: 0, max: 300, step: 10, zero: 'Edge to edge'},
    {k: 'a', t: 'Sidewalk, north or west', type: 'pick', plain: 3, list: walk, when: paved}, {k: 'b', t: 'Sidewalk, south or east', type: 'pick', plain: 3, list: walk, when: paved}, {k: 'dress', t: 'Outfits', type: 'wear', plain: [], clean: v => Array.isArray(v) ? v.filter(k => typeof k === 'string' && /^\w{1,20}$/.test(k)).slice(0, 80) : []}]; },
  // wide(s): [the sidewalk north or west, the road, the sidewalk south or east].
  wide: s => s.look === 'path' ? [0, 2.4, 0] : [s.a, 6, s.b],
  size(s, host) { const b = host.world.bounds, w = this.wide(s).reduce((a, n) => a + n), up = s.turn === 1, l = Math.min(s.long || 1e9, up ? b.z1 - b.z0 : b.x1 - b.x0); return up ? [w, l] : [l, w]; },
  // parts(host, s): its strips on the ground: {road, walks}, each {x0, x1, z0, z1}.
  parts(host, s, x = s.x, z = s.z) { const [w, d] = this.size(s, host), r = {x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2}, [a, , b] = this.wide(s), up = s.turn === 1; return {up, s, road: up ? {...r, x0: r.x0 + a, x1: r.x1 - b} : {...r, z0: r.z0 + b, z1: r.z1 - a}, walks: up ? [a && {...r, x1: r.x0 + a}, b && {...r, x0: r.x1 - b}] : [a && {...r, z0: r.z1 - a}, b && {...r, z1: r.z0 + b}]}; },
  // paint(host, l): streets, all of them together: the sidewalks, then the roads over them, then the lines, left out where roads cross.
  paint(host, l) {
    const {view} = host, flat = (r, c, s = null) => view.poly([[r.x0, 0, r.z0], [r.x1, 0, r.z0], [r.x1, 0, r.z1], [r.x0, 0, r.z1]], c, s, 1.5), FAR = 60, ROAD = {street: '#5a5b66', country: '#77736c', cobble: '#a39d93', path: '#cdb48c'};
    for (const p of l) for (const w of p.walks) if (w) { flat(w, '#b7b6c2', '#e2e1ea'); const mid = p.up ? view.fz : view.fx, a = p.up ? w.z0 : w.x0, e = p.up ? w.z1 : w.x1; for (let k = a + Math.max(1, Math.ceil((mid - FAR - a) / 1.5)) * 1.5; k < Math.min(e, mid + FAR); k += 1.5) view.poly(p.up ? [[w.x0, 0, k], [w.x1, 0, k]] : [[k, 0, w.z0], [k, 0, w.z1]], null, '#a3a2b0', 1, true); }
    for (const p of l) if (p.s.look === 'path') flat(p.road, ROAD.path); for (const p of l) if (p.s.look !== 'path') flat(p.road, ROAD[p.s.look]);
    // Cobbles: rows of stones, only near the lens, since further off they would run together.
    for (const p of l) if (p.s.look === 'cobble') { const {road: r, up} = p, mid = up ? view.fz : view.fx, a = up ? r.z0 : r.x0, e = up ? r.z1 : r.x1, c = up ? r.x0 : r.z0, d = up ? r.x1 : r.z1, W = (u, v) => up ? [v, 0, u] : [u, 0, v], lo = Math.max(a, mid - 26), hi = Math.min(e, mid + 26); for (let v = c + .75, i = 0; v < d + .01; v += .75, i++) { if (v < d - .1) view.poly([W(lo, v), W(hi, v)], null, '#8a847b', 1, true); for (let u = a + Math.ceil((lo - a) / 1.1) * 1.1 + (i % 2) * .55; u < hi; u += 1.1) view.poly([W(u, v - .75), W(u, Math.min(d, v))], null, '#8a847b', 1, true); } }
    for (const p of l) if (p.s.look === 'street') { const {road: r, up} = p, m = up ? (r.x0 + r.x1) / 2 : (r.z0 + r.z1) / 2, mid = up ? view.fz : view.fx, a = (up ? r.z0 : r.x0) + .5, e = up ? r.z1 : r.x1; for (let k = a + Math.max(0, Math.ceil((mid - FAR - a) / 3)) * 3; k < Math.min(e - 1.6, mid + FAR); k += 3) {
      const d = up ? {x0: m - .07, x1: m + .07, z0: k, z1: k + 1.6} : {x0: k, x1: k + 1.6, z0: m - .07, z1: m + .07}; if (!l.some(q => q !== p && q.s.look !== 'path' && d.x0 < q.road.x1 && d.x1 > q.road.x0 && d.z0 < q.road.z1 && d.z1 > q.road.z0)) flat(d, '#d9c55c'); } }
  },
  onMap(host, s) { const p = this.parts(host, s), w = p.up ? null : p.walks[0] || p.walks[1] || p.road; return [...p.walks.filter(Boolean).map(r => ({...r, c: '#d8d0bd', up: -.5})), {...p.road, c: s.look === 'path' ? '#d9c79f' : '#77757f', ...(w ? {side: (w.z0 + w.z1) / 2} : {})}]; },
  // road(host, s): the road itself, for a car's travels.
  road(host, s) { const p = this.parts(host, s); return s.look === 'path' ? null : {...p.road, up: p.up, c: s.look === 'cobble' ? '#a39d93' : s.look === 'country' ? '#77736c' : '#5a5b66', line: s.look === 'street'}; },
  sketch(host, s) { return (x, z) => this.paint(host, [this.parts(host, s, x, z)]); },
  // A street from edge to edge runs on out of its area, if no fence stands there, or a door opens it (host.openings, engine/kind-way.js).
  setup: host => ({ground: () => { const b = host.world.bounds, gaps = host.openings ? host.openings() : [], on = p => { if (!host.level) return p; const m = p.up ? (p.road.x0 + p.road.x1) / 2 : (p.road.z0 + p.road.z1) / 2, out = side => !host.level.backdrop.fence || gaps.some(o => o.side === side && o.lo < m && o.hi > m), s = p.up && out('s'), n = p.up && out('n'), w = !p.up && out('w'), e = !p.up && out('e'); for (const r of [p.road, ...p.walks]) if (r) { if (s && r.z0 <= b.z0) r.z0 -= 60; if (n && r.z1 >= b.z1) r.z1 += 60; if (w && r.x0 <= b.x0) r.x0 -= 60; if (e && r.x1 >= b.x1) r.x1 += 60; } return p; }; const K = PE.Kinds.street; K.paint(host, host.placed.list.filter(t => t.set.kind === 'street').map(t => on(K.parts(host, t.set)))); }}),
  make: () => ({})
};
PE.Catalog.push(['Streets and ground/Medieval', 'Cobbled street', {kind: 'street', look: 'cobble', a: 0, b: 0}]);
