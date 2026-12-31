// PAPER ENGINE, world: what is solid, how high the ground is, where the water is. A place is only lists, so making one needs no new code:
// solids: {x0, x1, z0, z1, y0, y1, ramp: [height at x0, height at x1], ...}; pools: {x0, x1, z0, z1, level, floor(x)}; dips: [(x, z) => how high the bare ground is there, 0 if it is as everywhere]; ladders: {x, z0, z1, y0, y1, face} (face 1: you climb it looking right,
// standing to its left), or {x0, x1, z, y0, y1} (you climb it with your back to us); actions: {x, z, y, r, label(), run(), at: {x, y, z, high} if the green A goes over something else than where you stand for it}; bounds: {x0, x1, z0, z1}.
// PART needs: base
PE.World = ({solids = [], pools = [], ladders = [], actions = [], dips = [], bounds}) => {
  const {clamp, mix} = PE, STEP = .5;   // STEP: how high you step up without climbing
  // Each ladder gets its middle (mx, mz), the way you look climbing it (dx, dz) and half its width.
  for (const l of ladders) Object.assign(l, l.face ? {mx: l.x, mz: (l.z0 + l.z1) / 2, dx: l.face, dz: 0, wide: (l.z1 - l.z0) / 2} : {mx: (l.x0 + l.x1) / 2, mz: l.z, dx: 0, dz: 1, wide: (l.x1 - l.x0) / 2});
  const w = {solids, pools, ladders, actions, dips, bounds, STEP};
  const top = w.top = (s, x) => s.ramp ? mix(s.ramp[0], s.ramp[1], clamp((x - s.x0) / (s.x1 - s.x0), 0, 1)) : s.y1;
  const over = (s, x, z, r) => x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r;
  const pool = w.pool = (x, z) => pools.find(p => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) || null;
  // floor(x, z, y, step, skip): the height you stand at there, coming from height y; on: what you stand on.
  w.floor = (x, z, y, step = STEP, skip) => {
    const p = pool(x, z); let h = p ? p.floor(x) : dips.length ? dips.reduce((s, f) => s + f(x, z), 0) : 0, on = null;
    for (const s of solids) if (s !== skip && over(s, x, z, .12)) { const t = top(s, x); if (t <= y + step && t > h) { h = t; on = s; } }
    return {h, on};
  };
  // roof(x, z, y, r): how high the lowest thing over your head is.
  w.roof = (x, z, y, r = .25) => { let h = Infinity; for (const s of solids) if (over(s, x, z, r) && s.y0 > y + .3) h = Math.min(h, s.y0); return h; };
  // push(c, high, step, r, skip): moves c out of whatever is in the way of something `high` tall and r round. Returns what it hit, if anything.
  w.push = (c, high, step = STEP, r = .35, skip) => {
    let hit = null;
    for (let pass = 0; pass < 2; pass++) for (const s of solids) {
      if (s === skip || !over(s, c.x, c.z, r) || (s.y0 || 0) >= c.y + high - .02) continue;
      const qx = clamp(c.x, s.x0, s.x1), qz = clamp(c.z, s.z0, s.z1); if (top(s, qx) <= c.y + step) continue;
      const dx = c.x - qx, dz = c.z - qz, d = Math.hypot(dx, dz); if (d >= r) continue; hit = s;
      if (d > 1e-6) { c.x = qx + dx / d * r; c.z = qz + dz / d * r; continue; }
      const o = [[c.x - s.x0 + r, -1, 0], [s.x1 - c.x + r, 1, 0], [c.z - s.z0 + r, 0, -1], [s.z1 - c.z + r, 0, 1]].sort((a, b) => a[0] - b[0])[0]; c.x += o[1] * o[0]; c.z += o[2] * o[0];   // inside it: out the shortest way
    }
    // Down in a pool its sides hold you, except where its floor comes up to meet you.
    const p = c.y < -step && pools.find(q => over(q, c.x, c.z, 1.2)); if (p) { const x = clamp(c.x, p.x0 + r, p.x1 - r), z = clamp(c.z, p.z0 + r, p.z1 - r); if (x !== c.x || z !== c.z) hit = hit || p; c.x = x; c.z = z; }
    if (bounds) { c.x = clamp(c.x, bounds.x0, bounds.x1); c.z = clamp(c.z, bounds.z0, bounds.z1); }
    return hit;
  };
  // action(c): the nearest thing to do from where c is. One with a box is reached from every side of it, r from its edge.
  w.action = c => { let best = null, bd = 1e9; for (const a of actions) { const b = a.box, d = b ? Math.hypot(c.x - PE.clamp(c.x, b.x0, b.x1), c.z - PE.clamp(c.z, b.z0, b.z1)) : Math.hypot(a.x - c.x, (a.z - c.z) * .8); if (d < (a.r || 1.6) && Math.abs((a.y || 0) - c.y) < 1.5 && d < bd && (!a.when || a.when())) { bd = d; best = a; } } return best; };
  return w;
};
