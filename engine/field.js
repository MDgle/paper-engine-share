// PAPER ENGINE, field: an empty field to build on, before a backdrop (engine/backdrop.js), with trees and a fence round it if the level has them. PE.Field(view, bounds, you, choice) gives ground(), which paints the
// sky and the land, and items(), the fence. choice(): the level's backdrop.
// Where a door stands at the edge (host.openings, engine/kind-way.js) the fence is open, no tree stands in the way, and a path leads out.
// Colours are placeholders.
// PART needs: base view backdrop
PE.Field = (view, b, you, choice, host) => {
  const {clamp} = PE, {g} = view, odd = n => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1, RAIL = '#e9dfc6', F = {}; let fitted = '', fence = [];
  const back = PE.Backdrop(view, b, host);
  // The trees stand in rings round the field, each always the same; tufts of grass show that you are getting along.
  const TREES = []; let n = 0; const tree = (x, z) => { const q = odd(++n); TREES.push({x, z, q, h: 4 + q * 3, r: 1.3 + q * .7, c: ['#8fb583', '#a3c491', '#7fa877'][n % 3]}); };
  // fit(): laid out for the level there is now.
  function fit() { const k = [b.x0, b.x1, b.z0, b.z1].join(); if (k === fitted) return; fitted = k; Object.assign(F, {x0: b.x0 - .8, x1: b.x1 + .8, z0: b.z0 - .8, z1: b.z1 + .8}); TREES.length = 0; n = 0; fence = [side('n', F.z1), side('s', F.z0), side('w', null, F.x0), side('e', null, F.x1)];
  for (let row = 0; row < 5; row++) { const far = 5 + row * row * 2 + row * 4, step = 9 + row * 3; for (let x = F.x0 - 50; x < F.x1 + 50; x += step) { tree(x + odd(n + 7) * step * .8, F.z1 + far); tree(x + odd(n + 9) * step * .8, F.z0 - far); } for (let z = F.z0; z < F.z1; z += step) { tree(F.x0 - far, z + odd(n + 5) * step * .8); tree(F.x1 + far, z + odd(n + 3) * step * .8); } }
  }
  // open(side): the gaps on that side ('w', 'e', 's', 'n'). clear(t): does a tree stand clear of them all?
  const open = side => (host && host.openings ? host.openings() : []).filter(o => !side || o.side === side), clear = (t, l) => l.every(({side, lo, hi}) => { const [a, out] = side === 'w' ? [t.z, t.x < F.x0] : side === 'e' ? [t.z, t.x > F.x1] : side === 's' ? [t.x, t.z < F.z0] : [t.x, t.z > F.z1]; return !out || a < lo - 3 || a > hi + 3; });
  const seen = (x, z, near = 2) => { const a = view.ahead(x, z); return a > near - view.d && a < 95 && Math.abs(view.across(x, z)) < (a + view.d) * view.W / view.F * .5 + 6; };
  function ground() {
    fit(); const c = choice(), [, , near, tuft] = PE.Backdrop.LANDS[c.land]; back.draw(c); view.poly([[F.x0, 0, F.z0], [F.x1, 0, F.z0], [F.x1, 0, F.z1], [F.x0, 0, F.z1]], near, null);
    const gaps = c.fence || c.trees ? open() : []; for (const {side, lo, hi} of gaps) { const up = side === 'n' || side === 's', e = {w: b.x0, e: b.x1, s: b.z0, n: b.z1}[side], o = side === 'w' || side === 's' ? -1 : 1, at = (u, v) => up ? [v, 0, u] : [u, 0, v]; view.poly([at(e - o * 2, lo + .6), at(e + o * 26, lo + .6), at(e + o * 26, hi - .6), at(e - o * 2, hi - .6)], '#cdb48c', '#b89c70', 1.5); }
    if (tuft) for (let i = Math.max(b.x0, b.x0 + Math.floor((view.fx - 45 - b.x0) / 3) * 3); i < Math.min(b.x1, view.fx + 45); i += 3) for (let j = Math.max(b.z0, b.z0 + Math.floor((view.fz - 45 - b.z0) / 3) * 3); j < Math.min(b.z1, view.fz + 45); j += 3) { const q = odd(i * 3.7 + j * 11.3), x = i + q * 4, z = j + odd(i + j * 5) * 2.6; if (q < .6 && seen(x, z, 6)) for (const o of [-.16, 0, .16]) view.poly([[x + o * view.c, 0, z - o * view.s], [x + o * 1.7 * view.c, .22, z - o * 1.7 * view.s]], null, tuft, 1.5, true); }
    if (c.trees) for (const {x, z, h, r, q, c} of TREES.filter(t => (!gaps.length || clear(t, gaps)) && (view.ahead(t.x, t.z) > 2 && seen(t.x, t.z))).sort((a, b) => view.ahead(b.x, b.z) - view.ahead(a.x, a.z))) { const at = (e, y) => [x + e * view.c, y, z - e * view.s]; g.globalAlpha = clamp((view.ahead(x, z) - 2) / 2, 0, 1);
      view.poly([at(-.18, 0), at(.18, 0), at(.14, h * .5), at(-.14, h * .5)], '#a58a68', '#6f7f6a', 1); view.poly(Array.from({length: 9}, (_, i) => { const a = i * Math.PI * 2 / 9 + q; return at(Math.cos(a) * r, h * .7 + Math.sin(a) * h * .32); }), c, '#6f7f6a', 1); } g.globalAlpha = 1;
  }
  // A side of the fence is left out while it stands between you and the lens.
  const side = (name, z, x) => { const along = z != null, a = along ? F.x0 : F.z0, e = along ? F.x1 : F.z1, box = (p, q, y0, y1, t) => along ? {x0: p, x1: q, y0, y1, z0: z - t, z1: z + t} : {x0: x - t, x1: x + t, y0, y1, z0: p, z1: q};
    return {...box(a, e, 0, 1.4, .1), stay: true, draw() { if (along ? (z - you.z) * view.c < 0 && Math.abs(view.c) > .7 : (x - you.x) * view.s < 0 && Math.abs(view.s) > .7) return; const l = []; let p0 = a; for (const {lo, hi} of [...open(name).sort((p, q) => p.lo - q.lo), {lo: e, hi: e}]) { for (let p = p0; p < Math.min(lo, e) - .1; p += 3) if (Math.abs(p - (along ? view.fx : view.fz)) < 75) l.push([p, Math.min(lo, e, p + 3), p + 3 >= Math.min(lo, e) - .1 && lo < e]); p0 = Math.max(p0, hi); } l.sort(([p], [q]) => view.ahead(along ? q : x, along ? z : q) - view.ahead(along ? p : x, along ? z : p)); for (const [p, q, last] of l) { view.box(box(p, p + .25, 0, 1.4, .1), RAIL); if (last) view.box(box(q - .25, q, 0, 1.4, .1), RAIL); view.box(box(p + .25, q, .85, 1.1, .05), RAIL); } }}; };
  return {ground, items: () => choice().fence ? fence : []};
};
