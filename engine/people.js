// PAPER ENGINE, people: puts Paper Figure's people into a view. A look is the text Paper Figure's Copy button gives, as an object. Each pose is drawn once and kept as a picture.
// PART needs: base figure poses
PE.People = view => {
  const {Figure, Styles, Looks} = window.FF, {Poses} = PE, ENDS = /^(stand|walk|run|jump|fall|land|crouch|sneak|(bike|skate|carve|scoot)(still|hop)?):?/, SHARP = .3, KEEP = 520, pics = new Map(), ids = new Map();
  const BASE = {character: 1, person: 'man', hair: 'short', hat: 'none', top: 'tee', bottom: 'jeans', dress: 'none', shoes: 'sneakers', extra: 'none', rank: 'none', moves: 'normal',
    colors: {skin: '#eac0a0', hair: '#805434', hat: '#4a5a86', top: '#c0453d', bottom: '#5b7da8', dress: '#dcab43', shoes: '#ffffff', accent: '#efe4cb', extra: '#c0453d'}, body: {}, nose: 'straight'};
  const PARTS = {person: {man: 1, woman: 1}, hair: Figure.HAIRS, hat: Figure.HATS, top: Figure.TOPS, bottom: Figure.BOTTOMS, dress: {none: 1, ...Figure.DRESSES}, shoes: Figure.SHOES, extra: Figure.EXTRAS, rank: Figure.RANKS, moves: Styles.LISTS, nose: Figure.NOSES};
  // look(o): o made whole and safe: anything unknown in it becomes the plain one.
  const look = (o = {}) => { const c = {character: 1, colors: {...BASE.colors}, body: {}};
    for (const k in PARTS) c[k] = Object.hasOwn(PARTS[k], o[k]) ? o[k] : BASE[k];
    for (const k in c.colors) if (o.colors && /^#[0-9a-f]{6}$/i.test(o.colors[k])) c.colors[k] = o.colors[k].toLowerCase();
    for (const k in Figure.SLIDERS) c.body[k] = o.body && Number.isFinite(o.body[k]) ? PE.clamp(Math.round(o.body[k]), -100, 100) : 0; return c; };
  const idOf = c => { const k = JSON.stringify(c); if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k); };
  // dress(look): what Paper Figure's drawing needs to draw that person: {person, wear, body, colors}.
  const dress = c => { const t = c.colors; return {person: c.person, wear: {hair: c.hair, hat: c.hat, top: c.top, bottom: c.bottom, dress: c.dress === 'none' ? '' : c.dress, shoes: c.shoes, extra: c.extra, rank: c.rank}, body: {...c.body, noseshape: c.nose},
    colors: {skin: t.skin, hair: t.hair, tie: c.dress === 'none' ? t.top : t.dress, hat: t.hat, shirt: t.top, pants: t.bottom, shorts: t.bottom, dress: t.dress, shoe: t.shoes, accent: t.accent, extra: t.extra, dark: '#3b3f45', gold: '#dcb23c'}}; };
  // picture(look, frame): that person in that pose, {c: canvas, ox, oy: where the spot they stand on is in it, high: how far up they reach, in world units}.
  // weapon: what they hold (engine/weapon.js); the picture then has blade: where its blade begins and ends. Pictures are kept by weapon.key,
  // which changes when a made weapon is changed: kept by its name alone, an idle drew the weapon as it was before.
  function picture(c, frame, weapon) {
    if (c.id == null) Object.defineProperty(c, 'id', {value: idOf(c)});
    const key = c.id + frame + (weapon ? '|' + (weapon.key || weapon.id) : '') + (PE.Anims && '~' + PE.Anims.v || ''), had = pics.get(key); if (had) { pics.delete(key); pics.set(key, had); return had; }
    const {wear, body, colors} = dress(c), q = weapon ? weapon.pose(frame, c.moves) : Poses.at(frame, c.moves), drawn = q.view ? Figure.front({pose: q, back: q.view === 'back', ...(q.arms ? {arms: q.arms, under: q.under, hand: q.hand} : {})}, c.person, wear, body) : Figure.side(q, c.person, wear, body), {steps, ends} = weapon ? weapon.steps(drawn, q) : {steps: drawn}; if (weapon) Object.assign(colors, weapon.colours);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of steps) for (const [pts] of s.shapes) for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const m = 16, cv = document.createElement('canvas'), ox = (m - x0) * SHARP, oy = (m - y0) * SHARP; cv.width = Math.ceil((x1 - x0 + 2 * m) * SHARP); cv.height = Math.ceil((y1 - y0 + 2 * m) * SHARP);
    const g = cv.getContext('2d'); g.setTransform(SHARP, 0, 0, SHARP, ox, oy);
    Figure.ink(g, steps, {line: 11, ink: '#1c1a26', colors});
    const s = {c: cv, ox, oy, high: -y0 * Poses.UNIT, blade: ends || null}; if (pics.size >= KEEP) pics.delete(pics.keys().next().value); pics.set(key, s); return s;
  }
  // random(o): somebody new. someone(): the same, but an editor may choose their clothes by where you stand (engine/outfits.js).
  // draw(c): c is {x, y, z, sx (which way, -1 to 1: they turn like paper), look, frame, end: 'front' or 'back' if they are seen from there}. water: the height of a surface they are in: below it they show faintly.
  // stout(look, heft {weight, belly}): the same person, heavier or thinner; their look itself stays as it is.
  const stouts = new Map(), stout = (l, h) => { const k = h.weight + '/' + h.belly; let m = stouts.get(l); if (!m || m[0] !== k) { const add = (n, v) => PE.clamp(((l.body || {})[n] || 0) + v, -100, 100); stouts.clear(); stouts.set(l, m = [k, look({...l, body: {...l.body, weight: add('weight', h.weight), belly: add('belly', h.belly)}})]); } return m[1]; };
  // weapon: what they hold: they are then always seen side on. sweep(g, scale): painted behind them, in the figure's own units.
  function draw(c, water) {
    if (c.heft && c.heft.weight) return draw({...c, look: stout(c.look, c.heft), heft: null}, water);
    if (c.ride) return c.ride.draw(c, q => draw({...q, ride: null}, water));
    const g = view.g, p = view.P(c.x, c.y, c.z); if (!p) return; const end = c.end && !c.weapon && ENDS.test(c.frame) ? c.end : '', sx = end ? 1 : c.sx || .01, s = picture(c.look, end ? c.frame + '>' + end : c.frame, c.weapon), k = p[2] * Poses.UNIT / SHARP;
    const pic = () => { g.save(); g.translate(p[0], p[1]); g.scale(sx, 1); if (c.tip) { const h = (c.pivot || 0) * p[2]; g.translate(0, -h - (c.lift || 0) * p[2]); g.rotate(c.tip); g.translate(0, h); } if (c.sweep) c.sweep(g, p[2] * Poses.UNIT); g.imageSmoothingQuality = 'medium'; g.drawImage(s.c, -s.ox * k, -s.oy * k, s.c.width * k, s.c.height * k); if (c.over) c.over(g, p[2] * .1, end, s); g.restore(); };
    if (water == null) return pic();
    const y = view.P(c.x, water, c.z)[1]; for (const [a, b, f] of [[-9e3, y, 1], [y, 9e3, .4]]) { g.save(); g.beginPath(); g.rect(-9e3, a, 2e4, b - a); g.clip(); g.globalAlpha = f; pic(); g.restore(); }
  }
  return {look, dress, picture, draw, random: o => look(Looks.random(o)), someone: () => look(Looks.random()), count: () => pics.size};
};
