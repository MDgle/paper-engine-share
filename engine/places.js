// PAPER ENGINE, places: how several levels of one game are joined, by the ways between them (engine/kind-way.js).
// PART needs: base
// PE.Places(all(): {id: level}): ways(id): the ways out of one (car: only those a car can take); back(from, to, n): where you come out going from the nth way to it: its own nth way back, or the last there is; out(l, w, far): where you stand
// when you come out of way w in level l: before it, facing in; its start if it has none.
PE.Places = all => {
  const ways = (id, car) => (all()[id] ? all()[id].things : []).filter(t => t.kind === 'way' && t.to && all()[t.to] && !(car && t.by === 'walk')), back = (from, to, n = 0, car) => { const l = ways(to, car).filter(w => w.to === from); return l[Math.min(Math.max(0, n), l.length - 1)] || null; };
  const out = (l, w, far = 1.8) => { if (!w) return l.start ? [l.start.x, l.start.z] : [l.wide / 2, l.deep / 2]; const s = (w.turn ? w.x < l.wide / 2 : w.z < l.deep / 2) === !w.flip ? 1 : -1; return w.turn ? [w.x + s * far, w.z] : [w.x, w.z + s * far]; };
  return {get all() { return all(); }, ways, back, out};
};
