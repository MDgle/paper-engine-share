// PAPER ENGINE, sys-map: what the map (engine/cut-map.js) is of: the levels of the game, one beside the other as their ways join them, always with north up. A kind says how it looks from above: onMap(host, settings):
// [{x0, x1, z0, z1, c: colour, round, up: over what (0), small: only seen from near by, line: with an outline}], a building {.., name (it may be ''), job: its id}, a name for a spot with nothing drawn {.., name, bare: true},
// and a street says side: where you walk along it. A level can bring a drawing of its own too, map: [[small, 'rect' 'line' 'shape' or 'dot', ...what engine/cut-map.js gives them]], with names: [[words, x, z, its box or null]] and mapTo: how far north the map goes, if that is past the level. Grass is the map's own green.
// PART needs: systems placed places backdrop cut-map; is: Map
PE.SYS.map = {example: 'A small map sits in the corner. Tap it to see the whole place, with its areas, its streets and what you put in them.', section: 'screen', name: 'Map', says: 'A small map in the corner; a tap shows all of it', make(host, {el}) {
  const {you, view, places: P} = host, S = {menu: null, get talk() { return host.talk && host.talk.on; }}, player = {}, CAR = {}; let A = null, dom = [], scene = null;
  // land(id): a level as the map wants it.
  function land(id) {
    const l = P.all[id], h = {...host, level: l, world: {bounds: {x0: 0, x1: l.wide, z0: 0, z1: l.deep}}}, all = l.things.flatMap(s => { const K = PE.Kinds[s.kind]; return K && K.onMap ? K.onMap(h, s) : []; }), built = all.filter(q => q.name != null && !q.bare).map(q => ({...q, wall: q.c})), ground = all.filter(q => q.c && q.name == null).sort((a, b) => (a.up || 0) - (b.up || 0)), street = all.find(q => q.side != null);
    const spot = (name, x, z, box, job) => ({name, area: id, x, z, box, job}), spots = [...all.filter(q => q.name || q.job).map(q => spot(q.name || PE.JOBS[q.job].name, (q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, q, q.job && PE.JOBS && PE.JOBS[q.job] ? q.job : null)), ...(l.names || []).map(q => spot(q[0], q[1], q[2], q[3] && {x0: q[3][0], x1: q[3][1], z0: q[3][2], z1: q[3][3]}, null))];
    return {name: l.name, xmin: 0, xmax: l.wide, zmin: 0, zmax: l.mapTo || l.deep, wild: !street, side: street ? street.side : null, land: ['light', 'grass'].includes(l.backdrop.land) ? null : PE.Backdrop.LANDS[l.backdrop.land][2], built, spots, exits: P.ways(id).filter(w => w.by !== 'car').map((w, i, all) => { const n = all.slice(0, i).filter(q => q.to === w.to).length; return {to: w.to, at: P.out(P.all[w.to], P.back(id, w.to, n))}; }),
      ground(D, near, seen) { if (l.map) { for (const [small, op, ...q] of l.map) if (near || !small) D[op](...q); } for (const q of ground) if ((near || !q.small) && seen(q)) { if (q.round) D.dot((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, (q.x1 - q.x0) / 2, q.c, (q.z1 - q.z0) / 2); else D.rect(q.x0, q.x1, q.z0, q.z1, q.c, q.line); } }};
  }
  const car = () => { for (const t of host.placed.list) if (PE.Kinds[t.set.kind].rides) { const c = t.at(); return [P.id, c.x, c.z, t.set.colour]; } for (const id in P.all) if (id !== P.id) { const s = P.all[id].things.find(s => PE.Kinds[s.kind] && PE.Kinds[s.kind].rides); if (s) return [id, s.x, s.z, s.colour]; } return []; };
  const now = () => { const at = host.room ? host.room.from : you; Object.assign(player, {area: P.id, x: at.x, z: at.z}); const [area, x, z, col] = car(); Object.assign(CAR, {area, x, z, col}); if (dom[1]) dom[1].querySelector('#mapCar').hidden = !area; };
  // The world waits while the big map is open.
  const stop = end => { if (host.scene) return false; host.scene = scene = {tick() {}, draw() {}, end}; if (host.pad) host.pad.clear(); return true; }, go = () => { if (scene && host.scene === scene) host.scene = null; scene = null; };
  function make() {
    const AREAS = Object.fromEntries(Object.keys(P.all).map(id => [id, land(id)])), START = Object.fromEntries(Object.entries(P.all).filter(([, l]) => l.at).map(([k, l]) => [k, l.at])); if (!START[P.id]) { if (Object.keys(START).length) for (const k in START) delete START[k]; START[P.id] = [0, 0]; }
    dom = [PE.LOOK.mini, PE.LOOK.mapP].map(s => { document.body.insertAdjacentHTML('beforeend', s); return document.body.lastElementChild; }); now();
    A = PE.CutMap({AREAS, START, LIST: () => Object.values(AREAS).flatMap(a => a.spots), JOBS: j => ({name: PE.JOBS[j].name, levels: []}), player, CAR, S, heading: () => Math.atan2(view.s, view.c) * 180 / Math.PI, kept: {get: () => host.keep.get('mini', true) !== false, set: on => host.keep.set('mini', on)}, stop, go});
  }
  function forget() { if (A) { A.close(); for (const e of dom) e.remove(); A = null; } }
  const key = e => { if (e.key.toLowerCase() === 'm' && !e.repeat && A && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) A[S.menu === 'map' ? 'close' : 'open'](); }, redo = () => { if (A) A.M.dirty = true; }; addEventListener('keydown', key); addEventListener('resize', redo);
  return {hud() { if (!A || !A.AT[P.id]) { forget(); make(); } now(); A.draw(); }, forget, remove() { forget(); removeEventListener('keydown', key); removeEventListener('resize', redo); }, get map() { return A; }};
}};
