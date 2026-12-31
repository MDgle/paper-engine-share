// PAPER ENGINE, pets: animals that live in a world, drawn by Animal Figure. PE.Pets({view, world}) gives add(settings), all, tick(dt, you), items(), near(you), breeds(), and beast(), plain() and random() for their looks.
// add({beast: how it looks (or kind: 'dog' or 'cat', breed, look: which of the breed's coats), name, x, z, box: [x0, x1, z0, z1] it keeps to, pettable: true or false, size}): each animal is only its settings, so a menu
// or a place's list can make one. They stand, sit and stroll in their box, keep off what is solid and out of the water, get out of the way of a car, and come over to someone who stands still.
// PART needs: base view world animal; is: Animals that live there
PE.Pets = ({view, world}) => {
  const {clamp} = PE, SHARP = 105, KEEP = 420, kinds = new Map(), pics = new Map(), all = []; let made = 0;
  const kit = () => PE.animalKit(), EYE = {dog: {brown: '#8a5630', amber: '#d99a35', blue: '#6db3e0'}, cat: {green: '#9dbb5c', gold: '#e0b13c', copper: '#c9762c', blue: '#6db3e0', aqua: '#7cc4b4'}, bird: {dark: '#2f211b', yellow: '#f0cf4a', amber: '#d99a35', orange: '#e2822f', red: '#c0392b', blue: '#6db3e0'}}, HEX = /^#[0-9a-f]{6}$/i;
  // MAKER: the animals that are made up part by part: [their breeds, what draws one, its parts: {part: what it can be}].
  const MAKER = {dog: ['BREEDS', 'dress', {pattern: 'PATCH', ears: 'EARS', tail: 'TAILS', collar: 'COLLARS'}, 'abc'], cat: ['CATS', 'dressCat', {pattern: 'CATPATCH', ears: 'CATEARS', tail: 'CATTAILS', collar: 'COLLARS'}, 'abc'], bird: ['FLOCK', 'dressBird', {pattern: 'PLUMAGE', beak: 'BEAKS', crest: 'CRESTS', tail: 'BIRDTAILS'}, 'abcdgkls']};
  // breeds(kind): every breed there is, for a menu: {key: {name, looks: [names of its coats]}}.
  const breeds = (kind = 'dog') => Object.fromEntries(Object.entries(kit().Animal[MAKER[kind][0]]).map(([k, b]) => [k, {name: b.name, looks: b.looks.map(l => l[0])}]));
  // A beast is everything about how one animal looks, as Animal Figure gives it: {kind, name, coat, design: how a dog, a cat or a bird is made up, or null, colors, tall: metres to one unit of its drawing, bare}.
  // plain(kind, breed, look): a dog, a cat or a bird of a breed in one of its coats, as a beast.
  function plain(kind, breed, look = 0) {
    const B = kit().Animal[MAKER[kind][0]][breed]; if (!B) throw new Error(`no ${kind} called ${breed}`);
    if (kind === 'bird') { const l = B.looks[look] || B.looks[0], e = EYE.bird[B.eyes] || EYE.bird.dark, cols = Object.fromEntries([...MAKER.bird[3]].map((k, i) => [k, l[1][i]])); return {kind, name: B.name, coat: 'color', design: {breed, look: B.looks[look] ? look : 0, pattern: l[2] || B.mk || 'plain', beak: 'own', crest: 'own', tail: 'own', eyes: B.eyes || 'dark', ...cols}, colors: {...cols, red: cols.c, eye: e, eye2: e}, tall: .001, bare: false}; }
    const [, pattern, [a, b, c]] = B.looks[look] || B.looks[0], eyes = B.eyes || (kind === 'dog' ? 'brown' : 'green'), dog = kind === 'dog', strap = '#c23b34', odd = eyes === 'odd', eye = odd ? '#6db3e0' : EYE[kind][eyes] || EYE[kind][dog ? 'brown' : 'green'];
    return {kind, name: B.name, coat: 'color', design: {breed, pattern, a, b, c, ears: 'own', tail: 'own', eyes, collar: dog ? 'plain' : 'none', strap}, colors: {a, b, c, eye, eye2: odd ? dog ? '#8a5630' : '#e0b13c' : eye, collar: strap, metal: '#e3b94a'}, tall: .0008, bare: false};
  }
  // beast(o): o made whole and safe, whoever wrote it. What it can't make sense of becomes a plain dog.
  function beast(o) {
    const {Animal} = kit(), own = (l, k) => typeof k === 'string' && Object.hasOwn(l, k); if (!o || !own(MAKER, o.kind) && !own(Animal.ANIMALS, o.kind)) return plain('dog', 'lab'); const M = MAKER[o.kind], d = o.design || {}; let design = null;
    if (M) { const B = Animal[M[0]]; if (!own(B, d.breed)) return plain('dog', 'lab'); design = {breed: d.breed, look: B[d.breed].looks[d.look] ? d.look : 0, eyes: typeof d.eyes === 'string' ? d.eyes.slice(0, 12) : ''}; for (const k in M[2]) design[k] = own(Animal[M[2][k]], d[k]) ? d[k] : k === 'pattern' ? B[d.breed].looks[0][o.kind === 'bird' ? 2 : 1] || B[d.breed].mk || 'plain' : k === 'collar' ? 'none' : 'own'; for (const k of M[3]) design[k] = HEX.test(d[k]) ? d[k] : '#8f979f'; if (o.kind !== 'bird') design.strap = HEX.test(d.strap) ? d.strap : '#c23b34'; }
    let colors = null; if (o.colors && typeof o.colors === 'object') { colors = {}; for (const [k, v] of Object.entries(o.colors).slice(0, 40)) if (/^\w{1,12}$/.test(k) && HEX.test(v)) colors[k] = v; }
    return {kind: o.kind, name: String(o.name || (M ? Animal[M[0]][d.breed].name : Animal.ANIMALS[o.kind].name) || 'Animal').slice(0, 30), coat: typeof o.coat === 'string' ? o.coat.slice(0, 20) : '', design, colors, tall: Number.isFinite(o.tall) ? clamp(o.tall, .0001, .006) : .001, bare: !!o.bare};
  }
  // random(kind): any breed of dog or cat, in any of its coats.
  const random = (kind = 'dog') => { const l = Object.entries(breeds(kind)), [k, b] = l[Math.floor(Math.random() * l.length)]; return plain(kind, k, Math.floor(Math.random() * b.looks.length)); };
  // kindOf(s): an animal ready to draw: its key and moves, its colours, and u, how many world units one of its drawing's units is. s: {beast}, or {kind, breed, look}. The smallest are drawn bigger than life, to be seen at all.
  function kindOf(s) {
    const q = s.beast || plain(s.kind || 'dog', s.breed, s.look), id = 'pet ' + JSON.stringify([q, s.size]); if (kinds.has(id)) return kinds.get(id); const {Animal, Moves} = kit(), M = MAKER[q.kind], key = M ? id : q.kind; let tall = q.tall;
    if (M) { const A = Animal[M[1]](id, q.design), cm = (A.bird || A.dog).cm; tall = cm / 100 / (A.bird ? A.box[2] : A.high); Moves.LISTS[id] = A.bird ? Moves.flock(id) : Moves.pup(id); }
    const moves = Moves.LISTS[key], J = Animal.ANIMALS[key].joints, K = {id, key, sort: q.kind, name: q.name, colors: q.colors, bare: q.bare, moves}; if (!M) Animal.ANIMALS[key].bare = q.bare;
    const xs = [], ys = []; for (const st of Animal.side(moves.stand.at(0), key)) for (const [pts] of st.shapes) for (const [x, y] of pts) { xs.push(x); ys.push(y); } const x0 = Math.min(...xs), x1 = Math.max(...xs), high = -Math.min(...ys);
    const size = s.size || (tall * high < .32 ? 1.7 : tall * high < 1 ? 1.15 : 1); K.u = tall / .616 * size; K.high = high * K.u; const pet = J && /dog|cat/.test(q.kind); K.mid = pet ? (J.hip[0] + J.shoulder[0]) / 2 : (x0 + x1) / 2; K.long = pet ? (J.shoulder[0] - J.hip[0]) * K.u * .5 + .5 : (x1 - x0) * K.u * .45;
    K.sharp = Math.min(SHARP, 330 / Math.max(1, K.high)); K.quick = moves.run && moves.run.stride && !moves.run.tall ? 'run' : moves.trot && moves.trot.stride && !moves.trot.tall ? 'trot' : 'walk'; K.ends = !!Animal.ended(key); K.pet = pet; kinds.set(id, K); return K;
  }
  // picture(K, move, t, end): it at that moment of a move, drawn once and kept; end: from in front or behind. Only two new ones are drawn a step; until one is ready the nearest one there is stands in.
  function picture(K, move, t, end = '') {
    const M = K.moves[move], n = clamp(Math.round(M.secs * 30), 1, 40), i = Math.floor((t % 1 + 1) % 1 * n) % n, name = K.id + ' ' + move + end + ' ', old = pics.get(name + i); if (old) { pics.delete(name + i); pics.set(name + i, old); return old; }
    if (made >= 2) for (let d = 1; d < n; d++) for (const k of [i - d, i + d]) { const p = pics.get(name + (k + n) % n); if (p) return p; }
    made++; const {Animal} = kit(); Animal.ANIMALS[K.key].bare = K.bare; const steps = (end ? Animal.ends(K.key, {t: i / n, run: move === 'run', still: !M.stride, sit: move === 'sit', back: end === 'back'}) : Animal.side(M.at(i / n), K.key)).filter(s => s.part !== 'wood'), S = K.u * K.sharp, m = 14; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const see = (x, y, w = 0) => { x0 = Math.min(x0, x - w); x1 = Math.max(x1, x + w); y0 = Math.min(y0, y - w); y1 = Math.max(y1, y + w); }; for (const s of steps) { for (const [pts] of [...s.shapes, ...(s.over || [])]) for (const [x, y] of pts) see(x, y); for (const q of s.tubes || []) for (const [x, y, w] of q.pts) see(x, y, w); }
    const c = document.createElement('canvas'), ox = 4 + (m - x0) * S, oy = 4 + (m - y0) * S; c.width = Math.ceil((x1 - x0 + 2 * m) * S) + 8; c.height = Math.ceil((y1 - y0 + 2 * m) * S) + 8; const g = c.getContext('2d'); g.setTransform(S, 0, 0, S, ox, oy); Animal.ink(g, steps, {line: Math.max(5, 2.2 / S), colors: K.colors});
    const p = {c, ox: ox + (end ? 0 : K.mid * S), oy}; if (pics.size >= KEEP) pics.delete(pics.keys().next().value); pics.set(name + i, p); return p;
  }
  function add(s) { const a = {kind: null, pettable: true, name: '', id: '', box: [s.x - 6, s.x + 6, s.z - 2, s.z + 2], y: 0, face: Math.random() < .5 ? 1 : -1, sx: 1, move: 'stand', t: Math.random(), mode: 'idle', left: 1 + Math.random() * 3, calm: 0, ...s, set: s}; a.kind = kindOf(s); a.name = s.name || a.kind.name; a.id = s.id || `${a.name} ${all.length}`; a.sx = a.face; all.push(a); return a; }
  const remove = a => { const i = all.indexOf(a); if (i >= 0) all.splice(i, 1); };
  const rest = (a, move, secs) => { if (a.move !== move) { a.move = move; a.t = 0; } a.mode = 'idle'; a.left = secs; }, free = (a, x, z) => !world.pool(x, z) && world.floor(x, z, 0).h < .3 && !world.solids.some(s => (s.y0 || 0) < 1 && x > s.x0 - a.kind.long && x < s.x1 + a.kind.long && z > s.z0 - .4 && z < s.z1 + .4);
  // clear(a, x, z): nothing solid on the straight way there.
  const clear = (a, x, z) => { const n = Math.ceil(Math.hypot(x - a.x, z - a.z) / .5); for (let i = 1; i <= n; i++) if (!free(a, a.x + (x - a.x) * i / n, a.z + (z - a.z) * i / n)) return false; return true; };
  const go = (a, x, z, move) => { if (!clear(a, x, z)) return false; if (move === 'run') move = a.kind.quick; Object.assign(a, {mode: 'go', to: [x, z]}); if (a.move !== move) { a.move = move; a.t = 0; } return true; };
  const stroll = a => { const [x0, x1, z0, z1] = a.box; for (let i = 0; i < 6; i++) if (go(a, x0 + Math.random() * (x1 - x0), z0 + Math.random() * (z1 - z0), Math.random() < .25 ? 'run' : 'walk')) return; rest(a, 'stand', 2); };
  function tick(dt, you) {
    made = 0; for (const a of all) { if (Math.abs(a.x - you.x) > 70 || Math.abs(a.z - you.z) > 70) continue;
      if (a.held) { a.t += dt / a.kind.moves[a.move].secs; continue; } const K = a.kind, M = K.moves[a.move]; a.t += dt / M.secs; a.calm = Math.max(0, a.calm - dt); const dx = you.x - a.x, dz = you.z - a.z, d = Math.hypot(dx, dz);
      const car = world.solids.find(s => s.car && Math.abs(s.x0 + s.x1 - 2 * a.x) / 2 < 8 && Math.abs(s.z0 + s.z1 - 2 * a.z) / 2 < 3.2);
      if (car && you.car && !a.flee) { const side = a.z > (car.z0 + car.z1) / 2 ? 1 : -1, way = [side, -side].map(q => clamp((car.z0 + car.z1) / 2 + q * 4.6, world.bounds.z0 + .6, world.bounds.z1 - .6)).find(z => Math.abs(z - (car.z0 + car.z1) / 2) > 2.4); if (way != null) { a.flee = 1.2; go(a, a.x, way, 'run'); } } a.flee = Math.max(0, (a.flee || 0) - dt);
      if (a.mode === 'go') {
        const [x, z] = a.to, ex = x - a.x, ez = z - a.z, e = Math.hypot(ex, ez), sp = M.stride * K.u / M.secs * dt; if (Math.abs(ex) > .1) a.face = Math.sign(ex); if (e > .1) a.way = [ex / e, ez / e];
        if (e <= sp || !free(a, a.x + ex / e * sp, a.z + ez / e * sp)) { if (a.greet) { a.greet = false; a.face = Math.sign(you.x - a.x) || a.face; a.way = [you.x - a.x, you.z - a.z]; a.calm = 8; rest(a, a.pettable ? 'sit' : 'stand', 5); } else rest(a, Math.random() < .5 ? 'sit' : 'stand', 2 + Math.random() * 4); } else { a.x += ex / e * sp; a.z += ez / e * sp; }
      } else if ((a.left -= dt) <= 0) stroll(a);
      else if (a.pettable && a.kind.pet && !a.calm && you.state === 'ground' && d < 8 && d > 1.8 && /^(Stand|Crouch)$/.test(you.doing)) { a.calm = 6; const s = a.x < you.x ? -1 : 1; if (go(a, you.x + s * (K.long + .7), you.z - .1, d > 4 ? 'run' : 'walk')) a.greet = true; }
      else if (d < 2.5) { a.face = Math.sign(dx) || a.face; a.way = [dx, dz]; if (a.left < 1) a.left = 1; }
      view.face(a, dt);
    }
  }
  function draw(a) {
    const {g} = view, p = view.P(a.x, a.y, a.z); if (!p) return; const end = a.end && a.kind.ends ? a.end : '', s = picture(a.kind, a.move, a.t, end), k = p[2] / a.kind.sharp; g.fillStyle = '#23203433'; g.beginPath(); g.ellipse(p[0], p[1], p[2] * a.kind.long * (end ? .45 : .9), p[2] * .13, 0, 0, 7); g.fill();
    g.save(); g.translate(p[0], p[1]); g.scale(end ? 1 : a.sx || .01, 1); g.imageSmoothingQuality = 'medium'; g.drawImage(s.c, -s.ox * k, -s.oy * k, s.c.width * k, s.c.height * k); g.restore();
  }
  const items = skip => all.filter(a => a !== skip && !view.off(a.x, a.z)).map(a => ({who: true, ...view.flat(a.x, a.z, a.kind.long), y0: a.y, y1: a.y + Math.max(1.2, a.kind.high), draw: () => draw(a), ...(a.of ? {of: a.of, shut: a.shut} : {})}));
  // near(c): the closest one to pet from where c stands, or null.
  const near = c => { let best = null, bd = 2.1; for (const a of all) { const d = Math.hypot(a.x - c.x, (a.z - c.z) * 1.2); if (a.pettable && a.kind.pet && !a.held && !(a.shut && a.shut()) && d < bd && Math.abs(c.y - a.y) < .5) { bd = d; best = a; } } return best; };
  // sketch(s): that animal standing, without putting it in the place: {long: how far it reaches each way, high, draw(x, z, face)}.
  const sketch = s => { const K = kindOf(s); return {long: K.long, high: K.high, draw(x, z, face = 1) { made = 0; draw({kind: K, x, y: 0, z, sx: face, move: 'stand', t: 0}); }}; };
  return {all, add, remove, sketch, tick, items, near, breeds, plain, beast, random, rest, count: () => pics.size};
};
