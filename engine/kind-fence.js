// PAPER ENGINE, kind-fence: fences, hedges and low walls, of any length, along or across the level.
// PART needs: base view placed; is: Fences
PE.Kinds.fence = {
  name: 'Fence', group: 'Things/Plain', turns: 2, solid: true, high: 1.6,
  TALL: {rail: 1.4, chain: 3, hedge: 1.5, wall: 1.3, glass: 1.8},
  fresh: () => ({look: 'rail', long: 6, colour: '#dddddd'}),
  options: () => [{k: 'look', t: 'Kind', type: 'pick', plain: 'rail', list: () => [['rail', 'Rails'], ['chain', 'Chain link'], ['hedge', 'Hedge'], ['wall', 'Low wall'], ['glass', 'Glass']]}, {k: 'long', t: 'Length', type: 'size', plain: 6, min: 1, max: 320, step: 1}, {k: 'colour', t: 'Color', type: 'colour', plain: '#dddddd', when: s => /rail|wall/.test(s.look)}],
  size: s => s.turn ? [.4, s.long] : [s.long, .4],
  paint(host, s, x, z, a, e) {
    const {view} = host, up = s.turn === 1, top = this.TALL[s.look], box = (p, q, y0, y1, t, c, l) => view.box(up ? {x0: x - t, x1: x + t, z0: p, z1: q, y0, y1} : {x0: p, x1: q, z0: z - t, z1: z + t, y0, y1}, c, l), line = (l, c, w = 1) => view.poly(l.map(([k, y]) => up ? [x, y, k] : [k, y, z]), null, c, w, true);
    if (s.look === 'hedge') return box(a, e, 0, top, .4, '#4f7d45'); if (s.look === 'wall') return box(a, e, 0, top, .2, s.colour);
    if (s.look === 'glass') { view.g.save(); view.g.globalAlpha *= .3; box(a, e, .2, top, .06, '#a9d3e2'); view.g.restore(); line([[a, top], [e, top]], '#4c556c', 3); return; }
    const mid = PE.clamp(up ? view.fz : view.fx, a, e), l = []; for (let k = a; k <= e + .01; k += 3) if (Math.abs(k - mid) < 60) l.push(k); if (s.look === 'chain') { for (const k of l) line([[k, 0], [k, top]], '#6c6e72', 3); for (const y of [.1, 1, 2, top]) line([[a, y], [e, y]], '#8a8d92', y === top ? 2.5 : 1); for (let k = l[0]; k < Math.min(e, l[l.length - 1] + 3) - .5; k += 1) line([[k, .1], [k + 1, top]], '#8a8d9288'); return; }
    for (const k of l) box(k - .1, k + .1, 0, top, .1, s.colour); for (const y of [.5, 1]) box(a, e, y, y + .18, .05, s.colour);
  },
  sketch(host, s) { return (x, z) => { const m = s.turn ? z : x; this.paint(host, s, x, z, m - s.long / 2, m + s.long / 2); }; },
  onMap(host, s) { const [w, d] = PE.Kinds.fence.size(s); return [{x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - d / 2, z1: s.z + d / 2, c: s.look === 'hedge' ? '#5f8f52' : '#a89f8c', small: true}]; },
  // A long one is made of pieces, so that each is painted where it belongs between other things.
  make(host, s) { const K = this, n = Math.ceil(s.long / 24), l = [], up = s.turn === 1, m = up ? s.z : s.x; for (let i = 0; i < n; i++) { const a = m - s.long / 2 + s.long * i / n, e = a + s.long / n; l.push({...(up ? {x0: s.x - .2, x1: s.x + .2, z0: a, z1: e} : {x0: a, x1: e, z0: s.z - .2, z1: s.z + .2}), y0: 0, y1: K.TALL[s.look], noclimb: true, draw: () => K.paint(host, s, s.x, s.z, a, e)}); } return {solids: l}; }
};
