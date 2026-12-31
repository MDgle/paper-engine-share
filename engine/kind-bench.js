// PAPER ENGINE, kind-bench: benches, for placing, in any length and colour, that you can sit on.
// PART needs: base placed move; is: Benches
PE.Kinds.bench = {
  name: 'Bench', group: 'Things/Plain', indoors: true, turns: 2, high: 1, solid: true,
  fresh: () => ({long: 3, colour: '#d9a86c'}),
  options: () => [{k: 'long', t: 'Length', type: 'pick', plain: 3, list: () => [[2, 'Short'], [3, 'Medium'], [5, 'Long']]}, {k: 'colour', t: 'Color', type: 'colour', plain: '#d9a86c'}],
  size: s => s.turn % 2 ? [1.2, s.long] : [s.long, 1.2],
  folk: (host, s) => [{out: true, name: 'Bench', x: s.x, z: s.z - 1.6}],
  // parts(s, x, z): its boxes: two legs and the seat.
  parts(s, x, z) { const [w, d] = this.size(s), up = s.turn % 2, L = (up ? d : w) / 2, at = (a, b, y0, y1, o) => up ? {x0: x - o, x1: x + o, z0: z + a, z1: z + b, y0, y1} : {x0: x + a, x1: x + b, z0: z - o, z1: z + o, y0, y1}; return [at(-L + .2, -L + .45, 0, .72, .45), at(L - .45, L - .2, 0, .72, .45), at(-L, L, .72, .95, .6)]; },
  paint(host, s, x, z) { const {view} = host, l = this.parts(s, x, z); for (const b of l.slice(0, 2).sort((a, b) => view.ahead((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) - view.ahead((a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2)).concat(l[2])) view.box(b, b === l[2] ? s.colour : PE.shade(s.colour, .75)); },
  sketch(host, s) { return (x, z) => this.paint(host, s, x, z); },
  make(host, s) {
    const {you, move, view} = host, [w, d] = this.size(s), K = this, up = s.turn % 2, solid = {x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - d / 2, z1: s.z + d / 2, y0: 0, y1: .95, draw() { K.paint(host, s, s.x, s.z); }};
    // You sit down on the side you came from, and get up that way too.
    const act = {x: s.x, z: s.z, r: 1.7 + s.long / 4, high: 1.85, label: () => 'Sit', run() { const n = up ? Math.sign(you.x - s.x) || 1 : Math.sign(you.z - s.z) || -1, m = s.long / 2 - .5, k = PE.clamp(up ? you.z - s.z : you.x - s.x, -m, m); move.sit(you, up ? {x: s.x + n * .1, z: s.z + k, y: 0, high: .95, off: [n * 1.1, 0]} : {x: s.x + k, z: s.z + n * .1, y: 0, high: .95, off: [0, n * 1.1]}); }};
    return {solids: [solid], actions: [act]};
  }
};
