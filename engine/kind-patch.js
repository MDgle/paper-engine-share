// PAPER ENGINE, kind-patch: ground of another sort: a parking lot, a field of corn, a meadow, a pond. Square or round, of any size. It lies under streets; water stops you.
// PART needs: base view placed; is: Fields, lots and ponds
PE.Kinds.patch = {
  name: 'Ground', group: 'Streets and ground/Plain', turns: 1, ground: true, under: true, high: .05,
  LOOKS: {grass: ['Grass', '#6f9d58'], dry: ['Dry grass', '#c2b478'], crop: ['Corn', '#8a6d4c'], hay: ['Hay field', '#cdb96c'], lot: ['Parking lot', '#6a6975'], paved: ['Pavement', '#b7b6c2'], dirt: ['Dirt', '#b99c74'], gravel: ['Gravel', '#c4bcae'], sand: ['Sand', '#e6d3a3'], snow: ['Snow', '#eef3f7'], water: ['Water', '#5f9fc4']},
  fresh: () => ({look: 'grass', wide: 10, deep: 8, round: false}),
  options() { return [{k: 'look', t: 'Kind', type: 'pick', plain: 'grass', list: () => Object.entries(this.LOOKS).map(([k, l]) => [k, l[0]])}, {k: 'wide', t: 'Width', type: 'size', plain: 10, min: 2, max: 400, step: 2}, {k: 'deep', t: 'Depth', type: 'size', plain: 8, min: 2, max: 200, step: 2}, {k: 'round', t: 'Round', type: 'yes', plain: false}]; },
  size: s => [s.wide, s.deep],
  paint(host, s, x, z) {
    const {view} = host, a = {x0: x - s.wide / 2, x1: x + s.wide / 2, z0: z - s.deep / 2, z1: z + s.deep / 2}, c = this.LOOKS[s.look][1], edge = {crop: null, hay: null, grass: null, dry: null, snow: null, dirt: null, gravel: null}[s.look] === null ? null : PE.shade(c, .75);
    view.poly(s.round ? Array.from({length: 28}, (_, i) => { const t = i / 28 * Math.PI * 2; return [x + Math.cos(t) * s.wide / 2, 0, z + Math.sin(t) * s.deep / 2]; }) : [[a.x0, 0, a.z0], [a.x1, 0, a.z0], [a.x1, 0, a.z1], [a.x0, 0, a.z1]], c, edge, 1.5); if (s.round) return;
    const p = Math.max(a.x0, view.fx - 45 - 60 * Math.abs(view.s)), q = Math.min(a.x1, view.fx + 45 + 60 * Math.abs(view.s)), near = (k, step, from) => from + Math.ceil((k - from) / step) * step;
    if (s.look === 'lot') for (let k = near(p, 3.6, a.x0 + 1); k < Math.min(q, a.x1 - .5); k += 3.6) for (const [m, n] of s.deep > 9 ? [[a.z0 + .4, a.z0 + 4], [a.z1 - 4, a.z1 - .4]] : [[a.z1 - Math.min(4, s.deep - .5), a.z1 - .4]]) view.poly([[k, 0, m], [k, 0, n]], null, '#e2e1ea', 2, true);
    if (s.look === 'crop' || s.look === 'hay') { for (let k = near(Math.max(a.z0, view.fz - 60), 1.6, a.z0 + .8); k < Math.min(a.z1, view.fz + 60); k += 1.6) { view.poly([[p, 0, k], [q, 0, k]], null, s.look === 'crop' ? '#7d9a45' : '#b8a355', s.look === 'crop' ? 3 : 2, true); } }
  },
  sketch(host, s) { return (x, z) => this.paint(host, s, x, z); },
  onMap(host, s) { return [{x0: s.x - s.wide / 2, x1: s.x + s.wide / 2, z0: s.z - s.deep / 2, z1: s.z + s.deep / 2, c: this.LOOKS[s.look][1], round: s.round, up: -1}]; },
  setup(host) { const K = this; return {ground() { const {view} = host; for (const t of host.placed.list) if (t.set.kind === 'patch') { const s = t.set, r = (s.wide * Math.abs(view.c) + s.deep * Math.abs(view.s)) / 2, d = (s.wide * Math.abs(view.s) + s.deep * Math.abs(view.c)) / 2, a = view.ahead(s.x, s.z); if (a - d > 95 || a + d < -view.d || Math.abs(view.across(s.x, s.z)) - r > (Math.max(0, a + d) + view.d) * view.W / view.F / 2 + 4) continue; K.paint(host, s, s.x, s.z); } }}; },
  // Water is a low wall all round; a round pond is made of strips.
  make(host, s) { if (s.look !== 'water') return {}; const n = s.round ? 7 : 1, l = []; for (let i = 0; i < n; i++) { const m = ((i + .5) / n - .5) * 2, w = s.round ? Math.sqrt(1 - m * m) * s.wide / 2 : s.wide / 2, z = s.z + m * s.deep / 2, h = s.deep / n / 2; l.push({x0: s.x - w, x1: s.x + w, z0: z - h, z1: z + h, y0: 0, y1: .8, noclimb: true, hidden: true}); } return {solids: l}; }
};
