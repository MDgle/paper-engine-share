// PAPER ENGINE, kind-lamp: street lamps, for placing.
// PART needs: base view placed; is: Street lamps
PE.Kinds.lamp = {
  name: 'Street lamp', group: 'Things/Plain', turns: 1, solid: true, high: 5.6,
  fresh: () => ({colour: '#232034'}), options: () => [{k: 'colour', t: 'Color', type: 'colour', plain: '#232034'}], size: () => [.5, .5],
  sketch: (host, s) => (x, z) => { const {view} = host, {g} = view, t = view.P(x, 5.2, z); view.board(x, z, .07, 0, 5.2, s.colour); if (!t) return; if (view.light) view.light([t[0], t[1] + .02 * t[2]], .32 * t[2]); g.fillStyle = '#ffe9b0'; g.strokeStyle = PE.INK; g.lineWidth = 2; g.beginPath(); g.arc(t[0], t[1] - .3 * t[2], .32 * t[2], 0, 7); g.fill(); g.stroke(); },
  make(host, s) { const draw = this.sketch(host, s); return {solids: [{x0: s.x - .15, x1: s.x + .15, z0: s.z - .15, z1: s.z + .15, y0: 0, y1: 5.2, noclimb: true}], items: () => [{...host.view.flat(s.x, s.z, .35), y0: 0, y1: 5.8, draw: () => draw(s.x, s.z)}]}; }
};
