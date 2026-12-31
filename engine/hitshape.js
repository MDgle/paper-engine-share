// PAPER ENGINE, hitshape: where a swing (or later a spell) can hit, as a shape on the ground. A shape is laid from the swinger's feet along their aim: u forward, v to the side, both in reaches: 1 is as far as the weapon's blade reaches (engine/weapon.js reach()
// times its stats.reach), so a shape grows and shrinks with the weapon. The weapon maker (weaponmaker/) makes them; a weapon carries one for its light attacks and one for its power attacks (shapes: {light, power}).
// PE.HitShape: TEMPLATES (each kind's name and its numbers with their defaults), read(o): a shape made whole (null if it isn't one), poly(sh): its outline as [[u, v]...], hits(sh, far, c, q, w): does q stand
// in it, laid from c along w (far: the reach in world units), counting q by its edge (q.r). Every template and default is a placeholder of Claude's.
// PART needs: base
PE.HitShape = (() => {
  // TEMPLATES: kind: [words, {number: [default, least, most]}], where every shape starts. sweep: a slice of circle, spread degrees each side; thrust: a strip ahead, thick each side; around: a circle round you;
  // burst: a circle out ahead, its middle far away; cone: a wedge that starts near and widens to far; band: a curved strip from near to far, spread degrees each side; star: a burst with points; drawn: an outline
  // drawn by hand or a template's outline with its points moved (points).
  // MOVES: what any shape can then be: size, long (stretched along the aim), wide
  // (across it), turn (degrees), ahead and side (moved). Its outline is made in that order: stretched, turned, moved.
  const TEMPLATES = {
    sweep: ['Sweep', {far: [1, .2, 4], spread: [60, 5, 180]}],
    thrust: ['Thrust', {far: [1.15, .2, 5], thick: [.25, .05, 1.5]}],
    around: ['Around you', {far: [1, .2, 4]}],
    burst: ['Burst ahead', {at: [1.6, 0, 6], far: [.7, .1, 3]}],
    cone: ['Cone', {near: [.3, 0, 4], far: [1.6, .2, 6], spread: [25, 2, 85]}],
    band: ['Band', {near: [.7, 0, 4], far: [1.2, .1, 6], spread: [70, 5, 180]}],
    star: ['Star', {at: [1.6, 0, 6], far: [.9, .1, 3], tips: [5, 3, 12]}],
    drawn: ['Drawn', {}]
  };
  const MOVES = {size: [1, .1, 6], long: [1, .1, 6], wide: [1, .1, 6], turn: [0, -180, 180], ahead: [0, -6, 8], side: [0, -6, 6]};
  const made = new WeakMap();   // each shape's outline, worked out once
  const num = (v, [d, a, b]) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
  // read(o): {kind, its numbers} or {kind: 'drawn', points: [[u, v]...] (3 to 80, each within 8 reaches)}; anything else is null.
  function read(o) {
    if (!o || typeof o !== 'object' || !Object.hasOwn(TEMPLATES, o.kind)) return null; const sh = {kind: o.kind};
    for (const [k, r] of Object.entries({...TEMPLATES[o.kind][1], ...MOVES})) sh[k] = num(o[k], r); if (o.kind === 'star') sh.tips = Math.round(sh.tips);
    if (o.kind === 'drawn') { const p = Array.isArray(o.points) ? o.points.filter(q => Array.isArray(q) && q.length >= 2 && q.every(Number.isFinite)).slice(0, 80).map(([u, v]) => [Math.min(8, Math.max(-8, u)), Math.min(8, Math.max(-8, v))]) : []; if (p.length < 3) return null; sh.points = p.map(q => q.map(x => Math.round(x * 100) / 100)); }
    return sh;
  }
  // poly(sh): the outline, in reaches, going round once: the kind's own, then its moves.
  function poly(sh) { const c = Math.cos(sh.turn * Math.PI / 180), s = Math.sin(sh.turn * Math.PI / 180);
    return base(sh).map(([u, v]) => { u *= sh.size * sh.long; v *= sh.size * sh.wide; return [u * c - v * s + sh.ahead, u * s + v * c + sh.side]; }); }
  function base(sh) {
    const ring = (cu, r, n = 24) => Array.from({length: n}, (_, k) => [cu + r * Math.cos(k / n * 2 * Math.PI), r * Math.sin(k / n * 2 * Math.PI)]);
    if (sh.kind === 'sweep') { const h = sh.spread * Math.PI / 180; return [[0, 0], ...Array.from({length: 13}, (_, k) => { const a = -h + h * k / 6; return [sh.far * Math.cos(a), sh.far * Math.sin(a)]; })]; }
    if (sh.kind === 'thrust') return [[0, -sh.thick], [sh.far, -sh.thick], [sh.far, sh.thick], [0, sh.thick]];
    if (sh.kind === 'around') return ring(0, sh.far);
    if (sh.kind === 'burst') return ring(sh.at, sh.far);
    const arc = (r, h, n = 12, back) => Array.from({length: n + 1}, (_, k) => { const a = back ? h - 2 * h * k / n : -h + 2 * h * k / n; return [r * Math.cos(a), r * Math.sin(a)]; });
    if (sh.kind === 'cone') { const h = sh.spread * Math.PI / 180, n = Math.min(sh.near, sh.far - .05); return [...arc(Math.max(.001, n), h, 4, true), ...arc(sh.far, h, 8)]; }
    if (sh.kind === 'band') { const h = sh.spread * Math.PI / 180, n = Math.min(sh.near, sh.far - .05); return [...arc(sh.far, h, 14), ...arc(n, h, 14, true)]; }
    if (sh.kind === 'star') return Array.from({length: sh.tips * 2}, (_, k) => { const a = k / (sh.tips * 2) * 2 * Math.PI, r = k % 2 ? sh.far * .45 : sh.far; return [sh.at + r * Math.cos(a), r * Math.sin(a)]; });
    return sh.points;
  }
  // inside(p, u, v, r): is the point within the outline p, or within r of its edge.
  function inside(p, u, v, r) {
    let in_ = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > v) !== (d > v) && u < (c - a) * (v - b) / (d - b) + a) in_ = !in_; }
    if (in_ || !r) return in_;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j], ex = c - a, ey = d - b, L = ex * ex + ey * ey, t = L ? Math.max(0, Math.min(1, ((u - a) * ex + (v - b) * ey) / L)) : 0; if (Math.hypot(a + t * ex - u, b + t * ey - v) <= r) return true; }
    return false;
  }
  // hits(sh, far, c, q, w): q (with x, z, r and y) inside sh laid from c's feet along w, the shape scaled by far; and about as high as c.
  function hits(sh, far, c, q, w) {
    if (Math.abs((q.y || 0) - (c.y || 0)) > 1.5) return false; const dx = q.x - c.x, dz = q.z - c.z, u = (dx * w[0] + dz * w[1]) / far, v = (dz * w[0] - dx * w[1]) / far;
    let p = made.get(sh); if (!p) made.set(sh, p = poly(sh)); return inside(p, u, v, (q.r || 0) / far);
  }
  return {TEMPLATES, MOVES, read, poly: sh => { let p = made.get(sh); if (!p) made.set(sh, p = poly(sh)); return p; }, hits, inside};
})();
