// PAPER ENGINE, kind-tree: trees, for placing, in three sizes and any colour.
// PART needs: base view placed; is: Trees
PE.Kinds.tree = {
  name: 'Tree', group: 'Things/Plain', calm: 'walk', turns: 1, solid: true, high: s => s.tall,
  fresh: () => ({look: 'leafy', tall: 6, colour: '#7fa877'}),
  options: () => [{k: 'look', t: 'Kind', type: 'pick', plain: 'leafy', list: () => [['leafy', 'Leafy'], ['pine', 'Pine'], ['bare', 'Bare']]}, {k: 'tall', t: 'Height', type: 'size', plain: 6, min: 3, max: 12, step: 1}, {k: 'colour', t: 'Color', type: 'colour', plain: '#7fa877'}],
  size: () => [.8, .8],
  sketch: (host, s) => (x, z) => { const {view} = host, r = s.tall * .27, at = (e, y) => [x + e * view.c, y, z - e * view.s]; if (s.look === 'pine') { view.board(x, z, .16, 0, s.tall * .2, '#8a6a48'); for (const [k, w] of [[.15, 1], [.4, .75], [.65, .5]]) view.poly([at(-r * w, s.tall * k), at(r * w, s.tall * k), at(0, s.tall * Math.min(1, k + .4))], s.colour); return; }
    if (s.look === 'bare') { const b = (l, w) => view.poly(l.map(([e, y]) => at(e * s.tall, y * s.tall)), null, '#6b513e', w, true); b([[0, 0], [0, .9]], 5); for (const [y, e] of [[.35, .24], [.45, -.26], [.58, .22], [.66, -.2], [.76, .14]]) b([[0, y], [e, y + .24]], 2.5); return; }
    view.board(x, z, .16, 0, s.tall * .55, '#8a6a48'); view.poly(Array.from({length: 11}, (_, i) => { const a = i * Math.PI * 2 / 11 + s.tall; return at(Math.cos(a) * r, s.tall * .68 + Math.sin(a) * s.tall * .32); }), s.colour); },
  onMap: (host, s) => [{x0: s.x - s.tall * .2, x1: s.x + s.tall * .2, z0: s.z - s.tall * .2, z1: s.z + s.tall * .2, c: PE.shade(s.colour, .85), round: true, small: true}],
  make(host, s) { const draw = this.sketch(host, s); return {solids: [{x0: s.x - .3, x1: s.x + .3, z0: s.z - .3, z1: s.z + .3, y0: 0, y1: s.tall * .5, noclimb: true}], items: () => [{...host.view.flat(s.x, s.z, s.tall * .27), y0: 0, y1: s.tall, draw: () => draw(s.x, s.z)}]}; }
};
