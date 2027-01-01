// PAPER ENGINE, backdrop: what stands far behind a place: the sky, the land out to where it ends, and one look (a skyline, hills, woods) between the two. A look is a part of its own (engine/back-*.js), so a game
// holds only the one it uses. The level's choice is {look, sky, land, trees, fence}: the last two are what stands round the field (engine/field.js).
// PE.Backs.<id> = {draw(B, host), whole: it paints the sky and the land itself, too (its B also has view, edge: the height where the land ends, and sky: the chosen sky)}. B: {band(o, fn), odd(n), tint(colour)}. band({far, follow, tile}, fn): one row of a look, far units away and tile units wide, over and over all the way round; follow: how much of your
// walk it slides by (0 not at all, 1 like something standing there). fn(put, i): draws tile i (0 is straight north of the middle) with put([[across, up], ...], fill, stroke, width, open).
// PE.Backdrop(view, bounds) gives draw(choice), and PE.Backdrop.read(o) makes a choice whole.
// PART needs: base view; is: The sky and the backdrop
PE.Backs = {};
PE.Backdrop = (view, b, host) => {
  const {g} = view, SKIES = PE.Backdrop.SKIES, LANDS = PE.Backdrop.LANDS, odd = n => Math.abs(Math.sin(n * 127.1 + 11.7) * 43758.5) % 1; let sky = SKIES.pale;
  function band({far, follow = 1, tile}, fn) {
    const hz = view.horizon(), k = view.F / far, n = Math.max(1, Math.round(far * Math.PI / 2 / tile)), mid = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2], off = ((view.fx - mid[0]) * view.c - (view.fz - mid[1]) * view.s) * follow + view.turn / (Math.PI / 2) * n * tile, half = view.W / 2 / k;
    for (let i = Math.floor((off - half) / tile + .5); i <= Math.ceil((off + half) / tile - .5); i++) fn((l, fill, stroke, w = 1, open) => {
      let e0 = 1e9, e1 = -1e9; const at = l.map(([u, y]) => { const x = view.W / 2 + (u + i * tile - off) * k; e0 = Math.min(e0, x); e1 = Math.max(e1, x); return [x, hz + (view.h - y) * k]; }); if (e1 < -2 || e0 > view.W + 2) return;
      g.beginPath(); for (const [x, y] of at) g.lineTo(x, y); if (!open) g.closePath(); if (fill) { g.fillStyle = view.dark(fill); g.fill(); } if (stroke) { g.strokeStyle = view.dark(stroke); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }
    }, ((i % (4 * n)) + 4 * n) % (4 * n));
  }
  // tint(c): a colour under this sky.
  const tint = c => { if (!sky.tint) return c; const [t, a] = sky.tint, p = h => [1, 3, 5].map(j => parseInt(h.slice(j, j + 2), 16)), q = p(c), r = p(t); return '#' + q.map((v, j) => Math.round(v + (r[j] - v) * a).toString(16).padStart(2, '0')).join(''); }, B = {band, odd, tint};
  // edge(): the height on the screen where the land ends.
  const edge = () => view.horizon() + view.F * view.h / 95;
  function draw(c) {
    if (PE.Backs[c.look] && PE.Backs[c.look].whole) { sky = SKIES[c.sky]; return PE.Backs[c.look].draw({...B, view, edge: edge(), sky}, host); }   // a whole look gets the view and where the land ends, to paint it all
    const {W, H} = view, e = edge(), land = LANDS[c.land][1]; sky = SKIES[c.sky];
    if (e > 0) { const l = g.createLinearGradient(0, Math.min(0, e - 300), 0, Math.max(1, e)); sky.fade.forEach((q, i) => l.addColorStop(i / (sky.fade.length - 1), q)); g.fillStyle = l; g.fillRect(0, 0, W, Math.min(H, e) + 1);
      if (sky.sun) { const q = 26, x = W * .2 - ((view.fx - (b.x0 + b.x1) / 2) * view.c) * .5 - (view.turn - Math.round(view.turn / Math.PI * 2) * Math.PI / 2) * view.F; if (Math.round(view.turn / Math.PI * 2) % 2 === 0 && view.c > 0) { g.fillStyle = sky.sun; g.beginPath(); g.arc(x, Math.max(44, e * .3), q, 0, 7); g.fill(); } }
      if (view.sky) view.sky(e, view.fx - (b.x0 + b.x1) / 2); const look = PE.Backs[c.look]; if (look) look.draw(B); }
    g.fillStyle = view.dark(land); g.fillRect(0, Math.max(0, e), W, H - Math.max(0, e));
  }
  return {draw, edge};
};
Object.assign(PE.Backdrop, {
  // The skies: from the top down to the land; sun; tint: what far things take on of its colour, and how much. The lands: the ground out there and the ground of the level itself.
  SKIES: {pale: {name: 'Pale', fade: ['#b8d8ea', '#eef4ee']}, blue: {name: 'Blue, with the sun', fade: ['#2f7fd1', '#6fb1e6', '#cfe8f7'], sun: '#ffe27a'}, grey: {name: 'Overcast', fade: ['#9aa6b2', '#d5dadd'], tint: ['#a7afb6', .45]}, dusk: {name: 'Sunset', fade: ['#5b4b8a', '#d97b6c', '#ffd08a'], sun: '#ffe9b0', tint: ['#7a4a72', .5]}},
  LANDS: {light: ['Light grass', '#c4d9b3', '#d3e4c0', '#9dbd88'], grass: ['Deep grass', '#5d8a48', '#5d8a48', '#4d7a3a'], dry: ['Dry grass', '#cdbd84', '#d6c892', '#a9975e'], sand: ['Sand', '#e3cd9c', '#ead7ab', '#cdb37c'], snow: ['Snow', '#e4ebf1', '#f1f5f8', '#c3d0db'], paved: ['Pavement', '#a19fab', '#b7b6c2', null]},
  BASE_LOOKS: {hills: 'Hills', farms: 'Farm hills', city: 'City skyline', roofs: 'Rooftops', woods: 'Woods', peaks: 'Mountains', sea: 'The sea', none: 'Only the sky'},
  read(o) { const q = o && typeof o === 'object' ? o : {}, one = (v, l, d) => typeof v === 'string' && Object.hasOwn(l, v) ? v : d, {LOOKS, SKIES, LANDS} = PE.Backdrop; return {look: one(q.look, LOOKS, 'hills'), sky: one(q.sky, SKIES, 'pale'), land: one(q.land, LANDS, 'light'), trees: q.trees !== false, fence: q.fence !== false}; }
});
// LOOKS: every look there is, the engine's and those modules add (PE.Backs.<author>_<name> = {name, draw(B, host), whole}; whole: it paints the sky and the land itself, as space would).
// A module's sky is one more entry in SKIES, {name, fade: [colours top down], sun, tint}.
Object.defineProperty(PE.Backdrop, 'LOOKS', {get: () => ({...PE.Backdrop.BASE_LOOKS, ...Object.fromEntries(Object.entries(PE.Backs).filter(([k, b]) => !Object.hasOwn(PE.Backdrop.BASE_LOOKS, k) && b && b.name).map(([k, b]) => [k, String(b.name)]))})});
