// PAPER ENGINE, kind-medhouse: medieval and fantasy buildings, for placing: timber houses, cottages, a tavern, a smithy, a chapel, a keep, a wizard's tower, a mushroom house. You walk into them as into any building
// (engine/kind-building.js), and everything of that but how they look and what stands inside comes from there.
// PART needs: base placed people building kind-building; is: Medieval and fantasy buildings
PE.MedHouses = (() => {
  const {INK, shade} = PE, GLASS = '#e9c877', WOOD = '#5d4330', rect = (d, a, e, y0, y1, c, s = null, w = 1.5) => d([[a, y0], [e, y0], [e, y1], [a, y1]], c, s, w);
  // pane: a window of small panes; slit: a narrow one in stone. clear: does it stay off the door?
  const pane = (d, m, y0, y1, w = 1.2) => { rect(d, m - w / 2, m + w / 2, y0, y1, GLASS, WOOD, 3); d([[m, y0], [m, y1]], null, WOOD, 1.5, true); d([[m - w / 2, (y0 + y1) / 2], [m + w / 2, (y0 + y1) / 2]], null, WOOD, 1.5, true); }, arch = (d, m, y0, y1, w, c = GLASS) => d([[m - w / 2, y0], [m + w / 2, y0], [m + w / 2, y1 - w * .5], [m + w * .28, y1 - w * .14], [m, y1], [m - w * .28, y1 - w * .14], [m - w / 2, y1 - w * .5]], c, WOOD, 2.5), clear = (m, way, w = .9) => !way || m + w < way[0] || m - w > way[1];
  // timber: posts, beams and braces with plaster between them, on a foot of stone.
  const timber = (d, L, high, way) => {
    const n = Math.max(2, Math.round(L / 2.4)), step = L / n, two = high > 6.4, floors = two ? [[.6, 3.8], [3.8, high]] : [[.6, high]], bar = (a, b, w = .16) => { const x = b[0] - a[0], y = b[1] - a[1], m = Math.hypot(x, y) || 1, p = -y / m * w, q = x / m * w; d([[a[0] + p, a[1] + q], [b[0] + p, b[1] + q], [b[0] - p, b[1] - q], [a[0] - p, a[1] - q]], WOOD, null); };
    for (const [a, e] of way ? [[0, way[0]], [way[1], L]] : [[0, L]]) rect(d, a, e, 0, .6, '#a5a199', INK, 1); floors.forEach(([lo, hi], f) => {
      for (let i = 0; i < n; i++) { const m = (i + .5) * step, free = f || clear(m, way, step / 2); if (!free) continue; if (i % 2 === (f ? 1 : 0) || i === n - 1 && !(i % 2)) pane(d, m, lo + (f ? .7 : 1), Math.min(hi - .5, lo + (f ? 2.1 : 2.5)), Math.min(1.3, step - .7)); else { bar([i * step + .2, lo + .1], [(i + 1) * step - .2, hi - .1], .1); if (f) bar([(i + 1) * step - .2, lo + .1], [i * step + .2, hi - .1], .1); } }
      for (let i = 0; i <= n; i++) { const x = Math.min(L - .16, Math.max(.16, i * step)); if (f || !way || x < way[0] - .1 || x > way[1] + .1) bar([x, lo], [x, hi]); } if (f || !way) bar([0, lo], [L, lo]); else { bar([0, lo], [way[0], lo], .1); bar([way[1], lo], [L, lo], .1); } }); bar([0, high - .16], [L, high - .16]);
  };
  // stone: courses of blocks; lights: what its windows are.
  const stone = (lights, tone = '#77737c') => (d, L, high, way) => {
    for (let y = .8, r = 0; y < high - .1; y += .8, r++) { const cut = way && y < 3.6; for (const [a, e] of cut ? [[0, way[0] - .15], [way[1] + .15, L]] : [[0, L]]) d([[a, y], [e, y]], null, tone, 1, true); for (let u = r % 2 ? 1.1 : 2.2; u < L; u += 2.2) if (!cut || u < way[0] - .2 || u > way[1] + .2) d([[u, y - .8], [u, y]], null, tone, 1, true); } lights(d, L, high, way);
  };
  const slits = (d, L, high, way) => { for (let y = 1.6; y < high - 1.6; y += 3.4) { const n = Math.max(1, Math.round(L / 4)); for (let i = 0; i < n; i++) { const m = L * (i + .5) / n; if (y > 3 || clear(m, way)) { if (y > 3) arch(d, m, y, y + 1.7, .8); else rect(d, m - .13, m + .13, y, y + 1.3, '#34323f', INK, 1); } } } }, arches = (d, L, high, way) => { const n = Math.max(2, Math.round(L / 3)); for (let i = 0; i < n; i++) { const m = L * (i + .5) / n; if (clear(m, way)) arch(d, m, 1.2, Math.min(high - .5, 4.2), 1.1, ['#7fb0c9', '#c98a9c', '#e6c46a'][i % 3]); } };
  const plaster = (d, L, high, way) => { const n = Math.max(2, Math.round(L / 3)); for (const [a, e] of way ? [[0, way[0] - .15], [way[1] + .15, L]] : [[0, L]]) rect(d, a, e, 0, .5, '#a5a199', INK, 1); for (let i = 0; i < n; i++) { const m = L * (i + .5) / n; if (clear(m, way)) pane(d, m, 1.3, 2.6); } };
  // chimney: on the roof's ridge, near one end; a smithy's is wide. It is painted with the roof's own height, so nothing of it shows below.
  const chimney = (k, w = .45, up = 1.5) => v => q => { const x = q.x0 + (q.x1 - q.x0) * k, z = (q.z0 + q.z1) / 2, r = {x0: x - w, x1: x + w, z0: z - w, z1: z + w, y0: q.peak - .25, y1: q.peak + up}; return [{...r, draw() { v.box(r, '#9a958f'); v.box({x0: x - w - .1, x1: x + w + .1, z0: z - w - .1, z1: z + w + .1, y0: r.y1, y1: r.y1 + .2}, '#7f7a76'); }}]; };
  // battlements: teeth all round a flat top, a turret on each corner of a wide one, and a flag.
  const battlements = v => q => { const {x0, x1, z0, z1, high: y} = q, teeth = [], big = x1 - x0 > 9, T = .45, put = (x, z) => teeth.push({x0: x - .4, x1: x + .4, z0: z - .3, z1: z + .3, y0: y, y1: y + .8}); const along = (a, e, f) => { const n = Math.max(2, Math.round((e - a) / 1.6)); for (let i = 0; i <= n; i++) f(a + (e - a) * i / n); };
    along(x0 + T, x1 - T, x => { put(x, z0 + T); put(x, z1 - T); }); along(z0 + T + 1.5, z1 - T - 1.5, z => { put(x0 + T, z); put(x1 - T, z); }); if (big) for (const x of [x0 + .8, x1 - .8]) for (const z of [z0 + .8, z1 - .8]) teeth.push({x0: x - 1.1, x1: x + 1.1, z0: z - 1.1, z1: z + 1.1, y0: y, y1: y + 2.6, roof: true});
    return [{x0, x1, z0, z1, y0: y, y1: y + (big ? 5 : 3.4), draw() {
      const far = b => v.ahead((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2), l = [...teeth].sort((a, b) => far(b) - far(a)), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; let flown = false; const flag = () => { flown = true; v.poly([[mx, y, mz], [mx, y + 3.2, mz]], null, INK, 3, true); v.poly([[mx, y + 3.2, mz], [mx + 1.7, y + 2.8, mz], [mx, y + 2.3, mz]], q.trim()); };
      for (const b of l) { if (!flown && far(b) < v.ahead(mx, mz)) flag(); v.box(b, q.colour()); if (b.roof) cone(v, b, q.roof(), 2.2); } if (!flown) flag(); }}]; };
  // cone: a four-sided pointed roof on a box.
  const cone = (v, b, c, up) => { const e = .25, m = [(b.x0 + b.x1) / 2, b.y1 + up, (b.z0 + b.z1) / 2], X = [b.x0 - e, b.x1 + e], Z = [b.z0 - e, b.z1 + e], y = b.y1; for (const [p, q, sees] of [[[X[0], y, Z[0]], [X[1], y, Z[0]], v.z < Z[0]], [[X[0], y, Z[1]], [X[1], y, Z[1]], v.z > Z[1]], [[X[0], y, Z[0]], [X[0], y, Z[1]], v.x < X[0]], [[X[1], y, Z[0]], [X[1], y, Z[1]], v.x > X[1]]]) if (sees) v.poly([p, q, m], q[0] === p[0] ? shade(c, .82) : c); };
  // steeple: a small bell tower at the front of a chapel's roof.
  const steeple = v => q => { const m = (q.x0 + q.x1) / 2, z = q.flip ? q.z1 - 1 : q.z0 + 1, b = {x0: m - .9, x1: m + .9, z0: z - .9, z1: z + .9, y0: q.peak - .9, y1: q.peak + 1.9}; return [{...b, y1: b.y1 + 3, draw() { v.box(b, q.colour()); for (const [f, s] of [[b.z0 - .01, v.z < b.z0], [b.z1 + .01, v.z > b.z1]]) if (s) v.poly([[m - .45, b.y0 + 1.1, f], [m + .45, b.y0 + 1.1, f], [m + .45, b.y1 - .6, f], [m, b.y1 - .2, f], [m - .45, b.y1 - .6, f]], '#34323f'); cone(v, b, q.roof(), 2.8); }}]; };
  // cap: a mushroom's, round from every side, with its spots.
  const cap = v => q => { const mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2, r = Math.max(q.x1 - q.x0, q.z1 - q.z0) / 2 + 1.5, up = r * .85, lo = q.high; return [{x0: mx - r, x1: mx + r, z0: mz - r, z1: mz + r, y0: lo, y1: lo + up, draw() {
    const p = v.P(mx, lo, mz), t = v.P(mx, lo + up, mz); if (!p || !t) return; const {g} = v, R = r * p[2], h = p[1] - t[1], c = q.roof(); g.strokeStyle = v.dark(INK); g.lineWidth = 2; g.lineJoin = 'round'; g.fillStyle = v.dark('#efe2c6'); g.beginPath(); g.ellipse(p[0], p[1], R, R * .16, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(p[0] - R, p[1]); g.bezierCurveTo(p[0] - R, p[1] - h * .8, p[0] - R * .5, t[1], p[0], t[1]); g.bezierCurveTo(p[0] + R * .5, t[1], p[0] + R, p[1] - h * .8, p[0] + R, p[1]); g.quadraticCurveTo(p[0], p[1] + R * .12, p[0] - R, p[1]); g.fillStyle = v.dark(c); g.fill(); g.stroke();
    g.fillStyle = v.dark('#fbf6e9'); for (const [a, b, s] of [[-.6, .3, .11], [-.22, .62, .14], [.25, .3, .13], [.5, .58, .1], [.05, .86, .08], [.78, .2, .07], [-.85, .12, .06]]) { g.beginPath(); g.ellipse(p[0] + a * R, p[1] - b * h, s * R, s * R * .75, 0, 0, 7); g.fill(); g.stroke(); } }}]; };
  // Every look: [its name, what it starts as, its style, what the people in it wear].
  const L = {
    timber: ['Timber house', {wide: 9, deep: 7, high: 7.2, colour: '#efe4cb', trim: '#5d4330', roof: '#a4553c'}, {ridge: 'x', rows: 6, skin: timber, tops: chimney(.8)}, ['villager']],
    cottage: ['Thatched cottage', {wide: 8, deep: 6, high: 4.4, colour: '#f0e6d0', trim: '#5d4330', roof: '#c9a65a'}, {ridge: 'x', rows: 9, peak: (w, d, h) => h + 3.6, skin: plaster, tops: chimney(.2, .5, 1)}, ['villager', 'farmhand']],
    tavern: ['Tavern', {wide: 13, deep: 9, high: 7.4, colour: '#e8d3a4', trim: '#7a3b2e', roof: '#7f5a43'}, {ridge: 'x', rows: 6, skin: timber, tops: chimney(.85, .6)}, ['merchant', 'villager']],
    smithy: ['Smithy', {wide: 10, deep: 7, high: 4.8, colour: '#a9a49c', trim: '#4a3a30', roof: '#5f5a60'}, {ridge: 'x', rows: 5, skin: stone(slits), tops: chimney(.75, .8, 2)}, ['farmhand']],
    guild: ['Guild hall', {wide: 15, deep: 9, high: 8, colour: '#f0e6d0', trim: '#46327e', roof: '#5c6b8f'}, {ridge: 'z', rows: 7, peak: (w, d, h) => h + Math.min(6, w * .4), skin: timber}, ['merchant']],
    chapel: ['Stone chapel', {wide: 8, deep: 12, high: 5.4, colour: '#c3beb4', trim: '#5d4330', roof: '#6b6f80'}, {ridge: 'z', rows: 6, peak: (w, d, h) => h + 4, skin: stone(arches, '#98938a'), tops: steeple}, ['monk']],
    stable: ['Stable', {wide: 12, deep: 7, high: 4.6, colour: '#a87c52', trim: '#5d4330', roof: '#c9a65a'}, {ridge: 'x', rows: 8, skin: (d, l, high, way) => { for (let u = .6; u < l; u += .6) if (!way || u < way[0] - .1 || u > way[1] + .1) d([[u, 0], [u, high]], null, '#7a5638', 1, true); rect(d, 0, l, high - .35, high, WOOD); }}, ['farmhand']],
    keep: ['Castle keep', {wide: 14, deep: 11, high: 7, colour: '#b3aea6', trim: '#a83a34', roof: '#5c6b8f'}, {skin: stone(slits, '#8d8880'), tops: battlements}, ['noble', 'knight']],
    watch: ['Watchtower', {wide: 5, deep: 5, high: 7.6, colour: '#b3aea6', trim: '#a83a34', roof: '#5c6b8f'}, {skin: stone(slits, '#8d8880'), tops: battlements}, ['guard']],
    wizard: ['Wizard\'s tower', {wide: 6, deep: 6, high: 6.4, colour: '#a7a3b5', trim: '#46327e', roof: '#5a4a9c'}, {ridge: 'point', rows: 7, peak: (w, d, h) => h + 5, skin: stone(slits, '#85819a')}, ['wizard']],
    mushroom: ['Mushroom house', {wide: 6, deep: 6, high: 4.2, colour: '#f3ead6', trim: '#6b8a4c', roof: '#c0453d'}, {skin: plaster, tops: cap}, ['villager', 'ranger']]
  };
  return {L};
})();
{
  const B = PE.Kinds.building, {L} = PE.MedHouses, sorts = {tavern: 'diner'};
  PE.Kinds.medhouse = {...B, name: 'Medieval building', shelved: true, titled: s => L[s.look][0],
    high: s => { const q = L[s.look][2]; return q.peak ? q.peak(s.wide, s.deep, s.high) + (s.look === 'chapel' ? 4 : 1) : s.high + 4; },
    fresh: (host, look = 'timber') => ({...B.fresh(host), look, floors: 2, awning: '#c0453d', ...L[look][1], name: ''}), group: '', wears: s => L[s.look][3],
    calls: s => s.name,
    // Its options are any building's, but for the looks, the insides and the job, which it has none of.
    options(host) { return B.options(host).filter(q => !/^(floors|awning)$/.test(q.k)).map(q => q.k === 'look' ? {...q, plain: 'timber', list: () => Object.entries(L).map(([k, v]) => [k, v[0]])} : q.k === 'high' ? {...q, max: 16} : q.k === 'open' ? {...q, when: undefined} : q); },
    plan(host, s, x, z) { const {tops, ...style} = L[s.look][2]; return PE.Building(host.view, {x0: x - s.wide / 2, x1: x + s.wide / 2, z0: z - s.deep / 2, z1: z + s.deep / 2, high: s.high, name: s.name.trim(), flip: s.turn === 1, look: 'old', shut: !s.open, colour: s.colour, trim: s.trim, roof: s.roof, inside: /keep|watch|chapel|smithy|wizard/.test(s.look) ? '#cfcac0' : '#efe2c6', floor: /keep|watch|chapel|smithy|wizard/.test(s.look) ? '#a7a39b' : '#b98a58', style: {...style, top: tops && tops(host.view)}}); },
    folk(host, s) { return B.folk(host, s).map(q => ({...q, sort: q.sort !== s.look ? q.sort : sorts[s.look] || (q.home ? 'house' : 'hall')})); }};
  for (const [k, [name, set]] of Object.entries(L)) PE.Catalog.push(['Buildings/Medieval', name, {kind: 'medhouse', look: k, ...set, name: ''}]);
}
