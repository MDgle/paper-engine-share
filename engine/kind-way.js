// PAPER ENGINE, kind-way: an Area Door: the way to another area of the same world. In a game you just walk (or drive) through it, and come out at the door there that leads back. At the edge of an area it opens a gap in
// the fence and the trees (engine/field.js). While a world is made it is a frame drawn over everything else, with the name of where it leads, and it works the same: you walk through.
// by: a road only a car takes when you travel (engine/drive.js) needs no walking through; one only for walking no car can take.
// PART needs: base view placed; is: Area Doors
PE.Kinds.way = {
  name: 'Area Door', group: 'Things/Plain', turns: 2, ground: true, high: 4, begins: 1,
  fresh: host => ({to: host && host.area ? '+' : '', long: 8, flip: false, by: 'all'}),
  options: host => [{k: 'to', t: 'Leads to', type: 'pick', plain: '', list: () => [['', 'Nowhere yet'], ...(host.area ? [['+', 'A new area']] : []), ...(host.levels ? host.levels() : [])]}, {k: 'long', t: 'Width', type: 'size', plain: 8, min: 2, max: 60, step: 2}, {k: 'by', t: 'Who can use it', type: 'pick', plain: 'all', list: () => [['all', 'Everyone'], ['walk', 'Only on foot'], ['car', 'Only travel by car']]}, {k: 'flip', t: 'Come out on the other side', type: 'yes', plain: false}],
  // settle(host, s): put down, one that leads to a new area has it made (host.area, the editor's), with a door back in it. tip(s): what to say while you walk it to its place.
  settle(host, s) { if (s.to === '+') s.to = host.area ? host.area(s) : ''; }, tip: s => s.to === '+' ? 'Walk it to the edge, or anywhere, then press A' : '',
  size: s => s.turn ? [1.2, s.long] : [s.long, 1.2],
  // edge(b, s): the side of the area it stands on ('w', 'e', 's' or 'n'), or ''.
  edge: (b, s) => s.turn ? s.x < b.x0 + 1.6 ? 'w' : s.x > b.x1 - 1.6 ? 'e' : '' : s.z < b.z0 + 1.6 ? 's' : s.z > b.z1 - 1.6 ? 'n' : '',
  // snap(host, s, way): walked close to the edge you face, it stands right on it; and across a street that runs out there, as wide as that is if it is new.
  snap(host, s, [dx, dz]) {
    const b = host.world.bounds, up = Math.abs(dz) > Math.abs(dx), [p, q, d] = up ? ['z', 'x', dz] : ['x', 'z', dx], lo = b[p + '0'], hi = b[p + '1'], at = d < 0 ? lo : hi; if (s.to === '+') s.long = 8; if (Math.abs(s[p] - at) > 5) return;
    s.turn = up ? 0 : 1; s[p] = at + (d < 0 ? .6 : -.6);
    for (const t of host.placed.list) { const K = PE.Kinds[t.set.kind], r = K.road && K.road(host, t.set); if (!r || r.up !== up) continue; const a = host.placed.room(t.set), mid = (a[q + '0'] + a[q + '1']) / 2; if (Math.abs(mid - s[q]) < 5 && (d < 0 ? a[p + '0'] < lo + 2 : a[p + '1'] > hi - 2)) { s[q] = mid; if (s.to === '+') s.long = PE.clamp(a[q + '1'] - a[q + '0'], 2, 60); } }
    const h = Math.min(s.long, b[q + '1'] - b[q + '0']) / 2; s[q] = PE.clamp(s[q], b[q + '0'] + h, b[q + '1'] - h);
  },
  // frame(host, x, z, s): what an editor shows of it: a doorway, and over it where it leads.
  frame(host, x, z, s) {
    const {view} = host, {g} = view, h = s.long / 2, at = (a, y) => s.turn ? view.P(x, y, z + a) : view.P(x + a, y, z), p = [at(-h, 0), at(-h, 4), at(h, 4), at(h, 0)]; if (p.some(q => !q) || view.ahead(x, z) < 1 - view.d * .8) return; const c = s.to ? '#1f9a48' : '#e6ab02', l = s.to === '+' ? 'New area' : ((host.levels ? host.levels() : []).find(l => l[0] === s.to) || [0, 'Leads nowhere yet'])[1];
    g.save(); g.lineJoin = 'round'; g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); g.fillStyle = c + '30'; g.fill(); for (const [w, k] of [[10, '#fff'], [6, c]]) { g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.lineWidth = w; g.strokeStyle = k; g.stroke(); }
    g.font = '700 15px "Exo 2",system-ui,sans-serif'; const w = g.measureText(l).width + 20, X = PE.clamp((p[1][0] + p[2][0]) / 2, w / 2 + 4, Math.max(w / 2 + 4, view.W - w / 2 - 4)), Y = Math.max(76, Math.min(p[1][1], p[2][1]) - 20); if ((p[1][0] + p[2][0]) / 2 > -80 && (p[1][0] + p[2][0]) / 2 < view.W + 80) { g.beginPath(); g.roundRect(X - w / 2, Y - 14, w, 28, 9); g.fillStyle = c; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = s.to ? '#fff' : PE.INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, X, Y + 1); } g.restore();
  },
  sketch(host, s) { return (x, z) => this.frame(host, x, z, s); },
  // hits(s, c): is c (somebody, maybe in a car) in it? A car is longer than it is wide, so it counts from farther.
  hits(s, c) { const [w, d] = this.size(s), e = c.car ? s.turn ? 3.4 : .6 : 0; return Math.abs(c.x - s.x) < w / 2 + (s.turn ? e : 0) && Math.abs(c.z - s.z) < d / 2 + (s.turn ? 0 : e); },
  setup(host) {
    const K = this, ways = () => host.placed.list.filter(t => t.set.kind === 'way'), go = t => host.travel(t.set.to, ways().filter(w => w.set.to === t.set.to).indexOf(t));
    // openings(): the gaps at the edges: [{side, lo, hi}, ...].
    host.openings = () => ways().map(({set: s}) => ({side: K.edge(host.world.bounds, s), lo: (s.turn ? s.z : s.x) - s.long / 2, hi: (s.turn ? s.z : s.x) + s.long / 2})).filter(o => o.side);
    return {over() { if (host.making) for (const t of ways()) K.frame(host, t.set.x, t.set.z, t.set); },
      tick() { if (!host.travel) return; for (const t of ways()) if (t.set.to && t.set.by !== 'car' && !(t.set.by === 'walk' && host.you.car) && K.hits(t.set, host.you)) { if (t.out) return go(t); } else t.out = true; }};
  },
  make: () => ({})
};
