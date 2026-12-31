// PAPER ENGINE, kind-dummy: a training dummy, for placing: straw in a sack on a post. It can be hit (engine/combat.js), rocks away from where the blow came from, and never breaks.
// PART needs: base view placed; is: Training dummies
PE.Kinds.dummy = {
  name: 'Training dummy', group: 'Things/Combat', indoors: true, turns: 1, high: 3, solid: true,
  fresh: () => ({colour: '#d9b87c'}),
  options: () => [{k: 'colour', t: 'Color', type: 'colour', plain: '#d9b87c'}],
  size: () => [1, 1],
  // paint(host, s, x, z, lean): it always faces you, so it looks right from every side. lean: how far it is rocked to the right on the screen, in radians.
  paint(host, s, x, z, lean = 0) {
    const {view} = host, {shade} = PE, c = Math.cos(lean), n = Math.sin(lean), at = (e, y) => { const a = e * c + y * n, h = y * c - e * n; return [x + a * view.c, Math.max(0, h), z - a * view.s]; }, W = '#8a6a48', ring = (cx, cy, rx, ry, k = 14) => Array.from({length: k}, (_, i) => { const a = i * Math.PI * 2 / k; return at(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); });
    view.box({x0: x - .5, x1: x + .5, y0: 0, y1: .16, z0: z - .16, z1: z + .16}, W); view.box({x0: x - .16, x1: x + .16, y0: 0, y1: .16, z0: z - .5, z1: z + .5}, W);
    view.poly([at(-.1, .1), at(.1, .1), at(.1, 1.3), at(-.1, 1.3)], W); view.poly([at(-.86, 1.86), at(.86, 1.86), at(.86, 2.04), at(-.86, 2.04)], W);
    view.poly([at(-.36, .95), at(.36, .95), at(.46, 1.3), at(.44, 1.95), at(.3, 2.2), at(-.3, 2.2), at(-.44, 1.95), at(-.46, 1.3)], s.colour); for (const y of [1.25, 1.75]) view.poly([at(-.45, y), at(0, y - .06), at(.45, y)], null, shade(W, .7), 4, true);
    for (const e of [-.3, -.12, .08, .26]) view.poly([at(e, .96), at(e * 1.15, .74)], null, '#c9a04e', 3, true); for (const e of [-1, 1]) for (const d of [-.07, 0, .07]) view.poly([at(e * .84, 1.95 + d), at(e * 1.04, 1.95 + d * 2)], null, '#c9a04e', 3, true);
    view.poly(ring(0, 2.56, .3, .36), shade(s.colour, 1.08)); view.poly([at(-.2, 2.24), at(0, 2.2), at(.2, 2.24)], null, shade(W, .7), 4, true); for (const e of [-.11, .11]) for (const q of [-1, 1]) view.poly([at(e - .05, 2.6 - .05 * q), at(e + .05, 2.6 + .05 * q)], null, PE.INK, 2, true);
  },
  sketch(host, s) { return (x, z) => this.paint(host, s, x, z); },
  make(host, s) {
    // lean, v: how far it is rocked and how fast that changes: a spring pulls it upright.
    const K = this, {view} = host; let lean = 0, v = 0; const target = {x: s.x, y: 0, z: s.z, r: .45, high: 2.95, taken: 0, hits: 0, get lean() { return lean; }, hurt({n, way}) { const a = way[0] * view.c - way[1] * view.s; target.taken += n; target.hits++; v += (Math.abs(a) > .3 ? a : .5 * (Math.sign(a) || 1)) * (2.2 + n * .09); }};
    return {target, solids: [{x0: s.x - .4, x1: s.x + .4, z0: s.z - .4, z1: s.z + .4, y0: 0, y1: 2.9, noclimb: true, draw() { K.paint(host, s, s.x, s.z, lean); }}], actions: [], tick(dt) { if (!lean && !v) return; v += (-95 * lean - 5.5 * v) * dt; lean = PE.clamp(lean + v * dt, -.5, .5); if (Math.abs(lean) < .002 && Math.abs(v) < .02) lean = v = 0; }};
  }
};
