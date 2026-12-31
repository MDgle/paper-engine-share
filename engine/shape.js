// PAPER ENGINE, shape: how big a place is, for an editor. Each side can be moved out or in, and a place grows by itself to hold what is put down past its edge.
// PE.Shape({host, levels()}): levels(): every copy of the open level that must hear of it. It gives holds(r): could the place grow to hold that ground; hold(r): grow until it does; by(west, east, south, north): move the sides out (or, below
// nothing, in), null if done, or why not in words; both give how far everything was moved over in `moved`, since a place always begins at 0, 0; now(), back(was): its size, to be put back by an undo.
// PART needs: base placed; is: Changing the size of a place
PE.Shape = ({host, levels}) => {
  const MOST = [400, 320], LEAST = [40, 14], ROOM = 2, {placed, bounds: b, you} = host, origin = [0, 0], whole = ([lo, hi], [a, e]) => lo <= a + .05 && hi >= e - .05; let moved = [0, 0];
  const more = d => d > 0 ? Math.ceil(d + ROOM) : 0, grow = r => [more(b.x0 - r.x0), more(r.x1 - b.x1), more(b.z0 - r.z0), more(r.z1 - b.z1)], past = r => r.x0 < b.x0 || r.x1 > b.x1 || r.z0 < b.z0 || r.z1 > b.z1;
  const holds = r => { const [w, e, s, n] = grow(r); return b.x1 + w + e <= MOST[0] && b.z1 + s + n <= MOST[1]; };
  // shift(l, x, z): everything a level has written down by where it is, moved over.
  function shift(l, x, z) {
    const go = (q, i, d) => { q[i] = Math.round((q[i] + d) * 100) / 100; }; go(l.start, 'x', x); go(l.start, 'z', z); if (l.at) { go(l.at, 0, -x); go(l.at, 1, -z); } if (l.zero) { go(l.zero, 0, x); go(l.zero, 1, z); } if (l.follow) { go(l.follow, 0, x); go(l.follow, 1, x); go(l.follow, 2, z); go(l.follow, 3, z); }
    for (const q of l.between || []) { go(q, 0, x); go(q, 1, x); go(q, 2, z); go(q, 3, z); } for (const q of l.stops || []) go(q, 1, x); for (const q of [...l.homes || [], ...l.outs || []]) { go(q, 1, x); go(q, 2, z); } if (l.mapTo) l.mapTo += z;
    for (const q of l.names || []) { go(q, 1, x); go(q, 2, z); if (q[3]) q[3] = [q[3][0] + x, q[3][1] + x, q[3][2] + z, q[3][3] + z]; } for (const q of l.map || []) if (q[1] === 'rect') { go(q, 2, x); go(q, 3, x); go(q, 4, z); go(q, 5, z); } else if (q[1] === 'dot') { go(q, 2, x); go(q, 3, z); } else q[2] = q[2].map(p => [p[0] + x, p[1] + z]);
  }
  function by(w, e, s, n) {
    if (you.car) host.move.free(you, ...you.car.leave(you)); const wide = b.x1 + w + e, deep = b.z1 + s + n, was = [b.x1, b.z1]; moved = [0, 0]; if (wide > MOST[0] || deep > MOST[1]) return 'It can\'t get any bigger'; if (wide < LEAST[0] && w + e < 0 || deep < LEAST[1] && s + n < 0) return 'It can\'t get any smaller';
    // What reaches from edge to edge goes on doing so, and a way out at an edge goes along with it. Everything else has to be inside still.
    const l = placed.data(), rooms = l.map(q => placed.room(q)), nears = (v, size) => v < 1.6 ? -1 : v > size - 1.6 ? 1 : 0;
    const plan = l.map((q, i) => { const r = rooms[i], way = q.kind === 'way'; return [whole([r.x0, r.x1], [0, was[0]]) ? 'all' : way && q.turn ? nears(q.x, was[0]) : 0, whole([r.z0, r.z1], [0, was[1]]) ? 'all' : way && !q.turn ? nears(q.z, was[1]) : 0]; });
    if (l.some((q, i) => { const r = rooms[i], [x, z] = plan[i]; return !x && (w < 0 && r.x0 >= 0 && r.x0 < -w || e < 0 && r.x1 <= was[0] && r.x1 > was[0] + e) || !z && (s < 0 && r.z0 >= 0 && r.z0 < -s || n < 0 && r.z1 <= was[1] && r.z1 > was[1] + n); })) return 'Something stands there';
    const over = (v, d, at, lo, hi, size) => Math.round((at === 'all' ? size / 2 : v + d + (at < 0 ? -lo : at > 0 ? hi : 0)) * 100) / 100; l.forEach((q, i) => { q.x = over(q.x, w, plan[i][0], w, e, wide); q.z = over(q.z, s, plan[i][1], s, n, deep); });
    for (const t of new Set(levels())) { shift(t, w, s); t.wide = wide; t.deep = deep; t.start.x = PE.clamp(t.start.x, 1, wide - 1); t.start.z = PE.clamp(t.start.z, 1, deep - 1); }
    b.x1 = wide; b.z1 = deep; origin[0] += w; origin[1] += s; moved = [w, s]; placed.load(l); host.move.free(you, PE.clamp(you.x + w, 0, wide), PE.clamp(you.z + s, 0, deep)); host.face(); return null;
  }
  const hold = r => { moved = [0, 0]; if (past(r)) by(...grow(r)); return moved; };
  const now = () => ({wide: b.x1, deep: b.z1, from: [...origin]}), back = o => { const w = o.from[0] - origin[0], s = o.from[1] - origin[1], l = placed.data(); if (!w && !s && o.wide === b.x1 && o.deep === b.z1) return; placed.load([]); by(w, o.wide - b.x1 - w, s, o.deep - b.z1 - s); placed.load(l); };
  return {holds, hold, by, now, back, past, clear() { origin[0] = origin[1] = 0; }};
};
