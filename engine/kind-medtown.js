// PAPER ENGINE, kind-medtown: what stands about in a medieval place, for placing: castle walls and a gate you walk through, a well, a market stall, a campfire, barrels, a signpost and a banner.
// PART needs: base view placed; is: Castle walls, a well, market stalls and the like
{
  const {INK, shade} = PE, C = ['#a83a34', '#dcab43', '#4c7a5a', '#e07b39'], STONE = '#b3aea6';
  // GOODS: what a market stall shows on its table, as the colours of its five heaps; mixed is the old four, each stall a little different.
  const GOODS = {mixed: ['Mixed', C], fruit: ['Fruit', ['#c0453d', '#e6ab02', '#6a3d9a', '#a0da39']], cheese: ['Cheese', ['#ffc33b', '#f2d98c', '#e6ab02']], bread: ['Bread', ['#c98352', '#e2b06b', '#a6761d']], cloth: ['Cloth', ['#0077bb', '#aa3377', '#46327e', '#eeeeee']], pots: ['Pots', ['#a0553f', '#8a6a48', '#c9a27e']], fish: ['Fish', ['#a9b8c6', '#7d8fa0', '#d8dee4']], veg: ['Vegetables', ['#228833', '#ee7733', '#8a5a2a', '#c0453d']]};
  // Each: [its name, its size [along, deep], how high, its colour, paint(view, b, colour, set), what is solid, if not all of it]. b(a, e, d0, d1, y0, y1): a box, measured from its middle, turned as it is.
  const teeth = (view, box, L, y, c, t) => { const n = Math.max(2, Math.round(L / 1.7)); for (let i = 0; i < n; i++) { const m = -L / 2 + L * (i + .5) / n; box(m - .45, m + .45, -t, t, y, y + .8, c); } };
  const blocks = (view, line, a, e, high, side) => { for (let y = .8, r = 0; y < high; y += .8, r++) { line([[a, y], [e, y]], side); for (let u = a + (r % 2 ? 1.1 : 2.2); u < e; u += 2.2) line([[u, y - .8], [u, y]], side); } };
  const K = {
    wall: ['Castle wall', s => [s.long, 1.4], 6.4, STONE, (view, box, c, s, line) => { const h = s.long / 2; box(-h, h, -.7, .7, 0, 5.6, c); blocks(view, line, -h, h, 5.6, .72); teeth(view, box, s.long, 5.6, c, .65); }],
    gate: ['Castle gate', () => [12, 3], 10, STONE, (view, box, c, s, line) => { const tower = m => { box(m - 1.9, m + 1.9, -1.5, 1.5, 0, 8, c); blocks(view, line, m - 1.9, m + 1.9, 8, 1.52); for (const x of [-1.4, 0, 1.4]) box(m + x - .45, m + x + .45, -1.5, 1.5, 8, 8.9, c); }, mid = () => { box(-2.2, 2.2, -1.1, 1.1, 4.4, 6.4, c); box(-1.9, 1.9, -1.15, 1.15, 5.1, 6, '#a83a34'); }; for (const m of [-4.1, 4.1]) tower(m); mid(); }, [[-6, -2.2, 0, 8.4], [2.2, 6, 0, 8.4], [-2.2, 2.2, 4.4, 6.4]]],
    well: ['Well', () => [2.4, 2.4], 4.4, '#a5a199', (view, box, c, s, line, roof) => { box(-1.1, 1.1, -1.1, 1.1, 0, 1.3, c); box(-.8, .8, -.8, .8, 1.3, 1.31, '#3a5a70'); box(-1.05, -.85, -.1, .1, 1.3, 3.2, '#5d4330'); box(.85, 1.05, -.1, .1, 1.3, 3.2, '#5d4330'); box(-.85, .85, -.06, .06, 2.7, 2.82, '#5d4330'); box(-.2, .2, -.2, .2, 1.9, 2.3, '#8a6546'); roof(1.4, 1.3, 3.2, 4.3, '#a4553c'); }, [[-1.1, 1.1, 0, 1.3]]],
    stall: ['Market stall', () => [4.4, 2.6], 4.4, '#a83a34', (view, box, c, s, line, roof) => { for (const x of [-2, 1.85]) box(x, x + .15, .9, 1.05, 0, 3.2, '#5d4330'); box(-2, 2, -.6, .6, 0, 1.4, '#9a7048'); for (let i = 0; i < 5; i++) box(-1.85 + i * .76, -1.2 + i * .76, -.45, .45, 1.4, 1.65, (g => g[(i + (s.pick || 0)) % g.length])((GOODS[s.goods] || GOODS.mixed)[1])); for (const x of [-2, 1.85]) box(x, x + .15, -1.05, -.9, 0, 3.2, '#5d4330'); roof(2.3, 1.35, 3.1, 4.2, c, true); }, [[-2, 2, 0, 1.6]]],
    fire: ['Campfire', () => [2, 2], 1.5, '#8f8a84', (view, box, c) => { for (const [x, d] of [[-.7, .3], [0, .7], [.7, .3]]) box(x - .22, x + .22, d - .2, d + .2, 0, .3, c); box(-.55, .55, -.12, .12, .05, .3, '#5d4330'); box(-.12, .12, -.55, .55, .25, .45, '#7a5638'); }, [[-.6, .6, 0, .5]]],
    barrels: ['Barrels and crates', () => [3, 1.6], 2.4, '#8a6546', (view, box, c) => { box(.2, 1.4, -.55, .65, 0, 1.2, '#b98a58'); box(.4, 1.2, -.35, .45, 1.2, 2, '#cda06a'); for (const x of [-1.35, -.55]) { box(x, x + .75, -.4, .35, 0, 1.4, c); for (const y of [.25, 1]) box(x - .03, x + .78, -.43, .38, y, y + .12, '#4c4f58'); } }],
    sign: ['Signpost', () => [1.6, .6], 3.6, '#8a6546', (view, box, c) => { box(-.1, .1, -.1, .1, 0, 3.4, '#5d4330'); box(-.2, 1, -.16, -.08, 2.6, 3.1, c); box(-1, .2, -.16, -.08, 1.9, 2.4, shade(c, 1.15)); }, [[-.2, .2, 0, 3.4]]],
    banner: ['Banner', () => [1.6, .6], 6, '#a83a34', (view, box, c, s, line) => { box(-.09, .09, -.09, .09, 0, 5.8, '#5d4330'); box(-.8, .8, -.05, .05, 5.3, 5.42, '#5d4330'); box(-.65, .65, -.13, -.09, 2.6, 5.3, c); box(-.3, .3, -.16, -.13, 3.7, 4.5, '#dcab43'); }, [[-.2, .2, 0, 5.8]]]
  };
  const paint = (host, s, x, z) => {
    const {view} = host, [, , , , f] = K[s.look], up = s.turn % 2, l = [], W = (a, d) => up ? [x + d, z + a] : [x + a, z + d];
    const box = (a, e, d0, d1, y0, y1, c) => { const p = W(a, d0), q = W(e, d1), b = {x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), z0: Math.min(p[1], q[1]), z1: Math.max(p[1], q[1]), y0, y1}; l.push([b, () => view.box(b, c)]); };
    // line: on the face of the last box, on either side of it. roof: two slopes over it, open below.
    const line = (pts, side) => { const b = l[l.length - 1], sees = up ? view.x > x ? 1 : -1 : view.z > z ? 1 : -1, was = b[1]; b[1] = () => { was(); view.poly(pts.map(([a, y]) => { const [p, q] = W(a, side * sees); return [p, y, q]; }), null, '#8d8880', 1, true); }; };
    const roof = (a, d, y0, y1, c, striped) => { const [p0, q0] = W(-a, -d), [p1, q1] = W(a, d), b = {x0: Math.min(p0, p1), x1: Math.max(p0, p1), z0: Math.min(q0, q1), z1: Math.max(q0, q1), y0, y1}, at3 = (u, v, y) => { const [p, q] = W(u, v); return [p, y, q]; }; b.last = true; l.push([b, () => { const away = up ? view.x > x ? -1 : 1 : view.z > z ? -1 : 1, n = striped ? 8 : 1; for (const e of [away, -away]) for (let i = 0; i < n; i++) { const u0 = -a + 2 * a * i / n, u1 = -a + 2 * a * (i + 1) / n; view.poly([at3(u0, d * e, y0), at3(u1, d * e, y0), at3(u1, 0, y1), at3(u0, 0, y1)], striped && i % 2 ? '#fbf6e9' : e === away ? shade(c, .8) : c, striped ? null : INK); } if (striped) view.poly([at3(-a, -d * away, y0), at3(a, -d * away, y0), at3(a, 0, y1), at3(-a, 0, y1)], null, INK); }]); };
    f(view, box, s.colour, s, line, roof); const far = ([b]) => b.last ? -1e9 : view.ahead((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) * 1000 - b.y0;
    // Far to near, and what stands on something after it.
    const under = (a, b) => a[0].y1 <= b[0].y0 + .02 && a[0].x0 < b[0].x1 && a[0].x1 > b[0].x0 && a[0].z0 < b[0].z1 && a[0].z1 > b[0].z0, done = new Set(), go = q => { if (done.has(q)) return; done.add(q); for (const o of l) if (o !== q && under(o, q)) go(o); q[1](); }; [...l].sort((a, b) => far(b) - far(a)).forEach(go);
    if (s.look === 'fire') { const p = view.P(x, .35, z); if (p) { const {g} = view, t = performance.now() / 130; if (view.light) view.light([p[0], p[1] - .4 * p[2]], .6 * p[2]); for (const [w, h, c] of [[.42, 1.15, '#e07b39'], [.24, .7, '#f4c542']]) { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0] - w * p[2], p[1]); g.quadraticCurveTo(p[0] - w * p[2], p[1] - h * .5 * p[2], p[0] + Math.sin(t) * .08 * p[2], p[1] - h * p[2]); g.quadraticCurveTo(p[0] + w * p[2], p[1] - h * .5 * p[2], p[0] + w * p[2], p[1]); g.closePath(); g.fill(); g.stroke(); } } }
  };
  PE.Kinds.medtown = {
    name: 'Medieval things', titled: s => K[s.look][0], turns: 2, solid: true, shelved: true, high: s => K[s.look][2],
    fresh: () => ({look: 'well', long: 12, colour: '#a5a199'}),
    options: () => [{k: 'look', t: 'Kind', type: 'pick', plain: 'well', list: () => Object.entries(K).map(([k, v]) => [k, v[0]])}, {k: 'long', t: 'Length', type: 'size', plain: 12, min: 2, max: 200, step: 1, when: s => s.look === 'wall'}, {k: 'goods', t: 'Goods on it', type: 'pick', plain: 'mixed', list: () => Object.entries(GOODS).map(([k, g]) => [k, g[0]]), when: s => s.look === 'stall'}, {k: 'colour', t: 'Color', type: 'colour', plain: '#b3aea6'}],
    size(s) { const [a, d] = K[s.look][1](s); return s.turn % 2 ? [d, a] : [a, d]; },
    sketch: (host, s) => (x, z) => paint(host, s, x, z),
    onMap(host, s) { const [w, d] = this.size(s); return [{x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - d / 2, z1: s.z + d / 2, c: s.colour, small: true}]; },
    // A long wall is made of pieces, so that each is painted where it belongs between other things.
    make(host, s) {
      const [L, D] = K[s.look][1](s), up = s.turn % 2, n = s.look === 'wall' ? Math.max(1, Math.round(L / 10)) : 1, solids = [], items = [], r = (a, e, d) => up ? {x0: s.x - d, x1: s.x + d, z0: s.z + a, z1: s.z + e} : {x0: s.x + a, x1: s.x + e, z0: s.z - d, z1: s.z + d};
      for (let i = 0; i < n; i++) { const a = -L / 2 + L * i / n, e = a + L / n, m = (a + e) / 2, q = {...s, long: L / n}; const x = up ? s.x : s.x + m, z = up ? s.z + m : s.z; for (const [p, o, y0, y1] of K[s.look][5] || [[a, e, 0, K[s.look][2] - .8]]) solids.push({...r(p, o, D / 2), y0, y1, noclimb: true, draw() {}}); items.push({...r(a, e, D / 2), y0: 0, y1: K[s.look][2], draw: () => paint(host, q, x, z)}); }
      return {solids, items: () => items};
    }
  };
  for (const [k, v] of Object.entries(K)) PE.Catalog.push(['Things/Medieval', v[0], {kind: 'medtown', look: k, long: 12, colour: v[3]}]);
}
