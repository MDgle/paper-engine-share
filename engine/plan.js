// PAPER ENGINE, plan: an area written in code as a list of things with coordinates, and what the engine works out from it that nobody can see from the numbers alone: where each
// door is, the step just outside it, the room inside, and what clashes. Made for whoever builds levels without seeing them, an AI above all. The guide an AI reads is docs/AI_LEVELS.md; tools/plan.js runs it without a browser.
// Coordinates: x runs east, z north, in units of two feet, from the area's south-west corner. Inside a building: x east of its middle, z in from its door.
// PE.Plan: make(list, host): {level: {v, name, wide, deep, start, things}, errors}: the settings the engine places; facts(level, host): every thing's ground and every building's door, step
//   out and room; check(level, host): [{x, z, says}], what clashes; describe(level, host): the same in words, a line each; map(level, host): a top-down picture (SVG) with grid numbers and
//   the clashes in red; EXAMPLE: a small area to build from.
// PART needs: base insides
PE.Plan = (() => {
  // A house: the engine's buildings, and any kind a module adds with a door of its own: faces(s) says which way its door faces ('south', 'north', 'east' or 'west'), and face(way)
  // the turn that faces it that way (null if it can't). Such a kind draws itself and keeps its own inside; the plan checks its door like any other.
  const HOUSES = ['building', 'medhouse'], T = .25, isHouse = k => HOUSES.includes(k) || !!(PE.Kinds[k] && PE.Kinds[k].faces && PE.Kinds[k].face);
  const FACES = {door: 0, south: 0, front: 0, east: 1, back: 2, north: 2, west: 3};
  const r2 = n => Math.round(n * 100) / 100, low = s => String(s || '').trim().toLowerCase();

  // animals(host): every animal there is to name in an entry's animal, by group: {dogs, cats, birds, others}. Each dog, cat and bird is a breed (any one: 'dog', 'cat' or 'bird').
  function animals(host) {
    const p = PE.Kinds.animal.pets(host || {}), A = PE.animalKit ? PE.animalKit().Animal.ANIMALS : {};
    return {dogs: Object.keys(p.breeds('dog')), cats: Object.keys(p.breeds('cat')), birds: Object.keys(p.breeds('bird')), others: Object.keys(A).filter(k => !/^(cat|husky)$/.test(k))};
  }
  // beastOf(v, host): an animal's look from a word: a breed of dog, cat or bird (by its key or its name), 'dog', 'cat' or 'bird' for any one, or one of the other animals. {beast} or {error}.
  function beastOf(v, host) {
    const p = PE.Kinds.animal.pets(host), w = low(v), A = PE.animalKit ? PE.animalKit().Animal.ANIMALS : {};
    for (const k of ['dog', 'cat', 'bird']) {
      if (w === k) return {beast: p.random(k)}; const B = p.breeds(k);
      if (Object.hasOwn(B, w)) return {beast: p.plain(k, w)}; const n = Object.entries(B).find(([, b]) => low(b.name) === w); if (n) return {beast: p.plain(k, n[0])};
    }
    if (Object.hasOwn(A, w)) return {beast: p.beast({kind: w})};
    const a = animals(host); return {error: `No animal is called "${v}". Say dog, cat or bird for any one, a breed (dogs: ${a.dogs.join(' ')}; cats: ${a.cats.join(' ')}; birds: ${a.birds.join(' ')}), or one of ${a.others.join(' ')}`};
  }
  // figureOf(f, old, host): a person's look from Paper Figure's parts by name; what f leaves out is picked at random. old: grey hair. {look} or {error}, the error naming what each part may be.
  function figureOf(f, old, host) {
    const F = window.FF && window.FF.Figure; if (!F || !host.people) return {error: 'looks need Paper Figure, which is not loaded here'};
    const PARTS = {person: {man: 1, woman: 1}, hair: F.HAIRS, hat: F.HATS, top: F.TOPS, bottom: F.BOTTOMS, dress: {none: 1, ...F.DRESSES}, shoes: F.SHOES, extra: F.EXTRAS};
    if (!f || typeof f !== 'object') return {error: 'figure is a list of parts, like {person: "woman", hair: "bun"}'};
    const o = host.people.someone(); if (f.person && f.person !== o.person) { o.person = f.person; o.dress = 'none'; }
    for (const [k, v] of Object.entries(f)) {
      if (k === 'colors' || k === 'body') { if (!v || typeof v !== 'object') return {error: `${k} is a list, like {hair: "#888888"}`}; for (const [c, x] of Object.entries(v)) { if (k === 'colors' && !/^#[0-9a-f]{6}$/i.test(String(x))) return {error: `colour ${c} must be like #a1b2c3`}; if (k === 'body' && !(c in F.SLIDERS)) return {error: `body has no "${c}" (it has ${Object.keys(F.SLIDERS).join(' ')})`}; } o[k] = {...o[k], ...v}; continue; }
      if (!PARTS[k]) return {error: `a figure has no "${k}" (it has ${[...Object.keys(PARTS), 'colors', 'body'].join(' ')})`};
      if (!Object.hasOwn(PARTS[k], v)) return {error: `${k} "${v}" isn't one there is (${Object.keys(PARTS[k]).join(' ')})`};
      o[k] = v;
    }
    if (old && !(f.colors && f.colors.hair)) o.colors = {...o.colors, hair: '#c9c7c0'};
    return {look: host.people.look(o)};
  }
  // make(list, host): the entries as settings the engine places, the things in buildings put in their lists. An entry: {kind: one of PE.Kinds, at: [x, z], name, size: [w, d] or a length,
  // door: 'north' or 'south' (a building), runs: 'east' or 'north' (something long), faces: 'door', 'back', 'east' or 'west' (furniture), in: a building's name (then at is inside it),
  // says: a person's line or what a sign says, ready: one of an event's ready-made ones, animal: what an animal is ('gull', 'horse', 'lab'), figure: how a person or a fighter looks, by Paper
  // Figure's parts ({person: 'woman', hair: 'bun', top: 'flannel', colors: {...}}; the rest at random), old: true for grey hair, ...any of the kind's own settings}; {kind: 'area', size: [w, d]} and {kind: 'start', at: [x, z]}.
  function make(list, host) {
    const errors = [], things = [], inside = [], level = {v: PE.Level && PE.Level.V || 1, name: 'Area', wide: 120, deep: 26, start: null, things}, by = {}, bad = (e, says) => errors.push({entry: list.indexOf(e), name: e.name, says});
    for (const e of Array.isArray(list) ? list : []) {
      if (!e || typeof e !== 'object') continue;
      if (e.kind === 'area') { if (Array.isArray(e.size)) [level.wide, level.deep] = e.size.map(Number); continue; }
      if (e.kind === 'start') { if (Array.isArray(e.at)) level.start = {x: +e.at[0], z: +e.at[1]}; continue; }
      const K = PE.Kinds[e.kind]; if (!K) { bad(e, `Nothing is called "${e.kind}"`); continue; }
      if (!Array.isArray(e.at) || e.at.length !== 2 || !e.at.every(Number.isFinite)) { bad(e, `${e.name || e.kind} has no place: give it at east,north`); continue; }
      if (e.ready != null && !PE.Kinds.event.READY[e.ready]) { bad(e, `No ready-made event is called ${e.ready}`); continue; }
      const {kind, name, at, size, door, runs, faces, ready, says, in: within, animal, figure, old, ...rest} = e, s = {...K.fresh(host), ...(ready ? PE.Kinds.event.READY[ready][1] : {}), ...rest, kind, x: r2(at[0]), z: r2(at[1])};
      if (name != null) { if (kind === 'event') s.label = String(name); else s.name = String(name); }
      if (size != null) { const [w, d] = Array.isArray(size) ? size : [size, size]; if ('wide' in s && 'deep' in s && kind !== 'furniture') { s.wide = w; s.deep = d; } else if ('long' in s) { s.long = w; if (Array.isArray(size) && 'deep' in s) s.deep = d; } else if ('tall' in s) s.tall = w; }
      if (door != null) { const d = low(door); if (!isHouse(kind)) bad(e, `Only a building has a door; turn ${kind} with runs or faces`); else if (K.face) { const q = /^(south|north|east|west)$/.test(d) ? K.face(d) : null; if (q == null) bad(e, `${name || K.name}: its door can't face ${d}`); else s.turn = q; } else if (d === 'south' || d === 'north') s.turn = d === 'north' ? 1 : 0; else bad(e, `${name || 'A building'}: doors can face only north or south for now`); }
      if (runs != null) { const d = low(runs); if (K.turns !== 2 || isHouse(kind)) bad(e, `${kind} doesn't run any way: it has ${isHouse(kind) ? 'a door' : 'no length'}`); else if (d === 'east' || d === 'west' || d === 'north' || d === 'south') s.turn = /north|south/.test(d) ? 1 : 0; else bad(e, 'runs takes east or north'); }
      if (faces != null) { const d = low(faces); if (!(d in FACES)) bad(e, 'faces takes door, back, east or west (or north and south)'); else if (K.turns === 4) s.turn = FACES[d]; else if (K.turns === 2 && !isHouse(kind)) s.turn = FACES[d] % 2; }
      if (says != null) { if (kind === 'person') { s.talk = 'line'; s.says = String(says); } else if (kind === 'event') { s.ev = {then: [{do: 'say', text: String(says)}]}; if (!s.label) s.label = s.look === 'sign' ? 'Read the sign' : 'Look'; } else s.says = String(says); }
      if (animal != null) { if (kind !== 'animal') bad(e, `animal says what an animal is; ${kind} isn't one`); else { const b = beastOf(animal, host); if (b.error) bad(e, b.error); else s.beast = b.beast; } }
      if (figure != null || old != null) { if (!K.dressed) bad(e, `figure and old are for a person or a fighter, not ${kind}`); else { const r = figureOf(figure || {}, old, host); if (r.error) bad(e, `${name || kind}: ${r.error}`); else s.look = r.look; } }
      if (s.turn == null) s.turn = 0;
      if (within != null) { if (!K.indoors) bad(e, `A ${K.name.toLowerCase()} can't stand inside a building`); else inside.push([e, s, String(within)]); continue; }
      things.push(s); if (isHouse(kind) && s.name) { const k = low(s.name); if (by[k]) bad(e, `Two buildings are called ${s.name}: "in" goes to the first`); else by[k] = s; }
    }
    for (const [e, s, w] of inside) {
      const b = by[low(w)]; if (!b) { bad(e, `No building is called ${w}`); continue; }
      const K = PE.Kinds[b.kind]; if (K.faces) { bad(e, `${b.name} keeps its own inside (its module says how): it takes nothing with in`); continue; }
      if (K.enters && !K.enters(b)) { bad(e, `Nobody can go into ${b.name}: it is shut, or a kind nobody goes in`); continue; }
      if (b.inside !== 'own') { b.within = PE.Insides.rel(b).map(q => ({...q})); b.inside = 'own'; }
      b.within.push(s);
    }
    if (!level.start) level.start = {x: r2(level.wide / 2), z: 3};
    return {level, errors};
  }

  // ----- What the engine works out. host: the game's, or any {world: {bounds}} (a street's length depends on how big the place is).
  const hostFor = (level, host) => host && host.world ? host : {...(host || {}), world: {bounds: {x0: 0, x1: level.wide, z0: 0, z1: level.deep}}, people: host && host.people || PE.People && PE.People({})};
  // box(s, h): the ground it takes, as the engine works it out (engine/placed.js, room).
  const box = (s, h) => { const K = PE.Kinds[s.kind]; let [w, d] = K.size(s, h); if (K.turns === 4 && s.turn % 2) [w, d] = [d, w]; return {x0: r2(s.x - w / 2), x1: r2(s.x + w / 2), z0: r2(s.z - d / 2), z1: r2(s.z + d / 2)}; };
  const meets = (a, b, e = .02) => a.x0 < b.x1 - e && a.x1 > b.x0 + e && a.z0 < b.z1 - e && a.z1 > b.z0 + e, holds = (a, b, e = .02) => b.x0 >= a.x0 - e && b.x1 <= a.x1 + e && b.z0 >= a.z0 - e && b.z1 <= a.z1 + e;
  const water = s => s.kind === 'patch' && s.look === 'water', flat = s => !!PE.Kinds[s.kind].ground, call = s => s.name || s.label || (s.kind === 'furniture' && PE.Furniture[s.what] ? PE.Furniture[s.what].name : s.kind === 'way' ? (s.to ? `Area Door to ${s.to}` : 'Area Door to nowhere') : s.kind === 'animal' && s.beast && typeof s.beast === 'object' ? `Animal (${s.beast.name || s.beast.breed || s.beast.kind || 'any'})` : PE.Kinds[s.kind].name);   // a door says where it leads, an animal what it is
  // A building: its door in the middle of its front (engine/building.js), the front south unless it is turned; out: two steps from the door, where you stand when you come out.
  function house(s, h) {
    const K = PE.Kinds[s.kind], b = box(s, h), side = K.faces ? K.faces(s) : s.turn === 1 ? 'north' : 'south', up = side === 'north' || side === 'south', north = side === 'north';
    const way = side === 'north' || side === 'east' ? 1 : -1, front = up ? (way > 0 ? b.z1 : b.z0) : (way > 0 ? b.x1 : b.x0), goes = K.faces ? !K.enters || K.enters(s) : !K.enters || K.enters(s);
    const span = (a, e) => [r2(Math.min(a, e)), r2(Math.max(a, e))], across = (m, w) => [r2(m - w), r2(m + w)];
    // along(a, e, w): the ground from a to e out of (or into) the door, w each side of it, for whichever way the door faces.
    const along = (a, e, w) => { const [p, q] = span(a, e), [c, d] = across(up ? s.x : s.z, w); return up ? {x0: c, x1: d, z0: p, z1: q} : {x0: p, x1: q, z0: c, z1: d}; };
    const room = {x0: r2(b.x0 + T), x1: r2(b.x1 - T), z0: r2(b.z0 + T), z1: r2(b.z1 - T)}, inner = goes && !K.faces ? PE.Insides.things(h, s) : [];
    return {set: s, name: s.name || '', kind: s.kind, look: s.look, box: b, faces: side, door: up ? {x: s.x, z: front} : {x: front, z: s.z}, out: up ? {x: s.x, z: r2(front + way * 2)} : {x: r2(front + way * 2), z: s.z}, goes, room: goes ? room : null,
      // doorway: the ground just in front of the door, outside, and just behind it, inside: both kept clear.
      porch: along(front, front + way * 2.5, 1.3), hall: along(front - way * 1.5, front, 1.15),
      inside: inner.map((q, i) => { const w = PE.Insides.rel(s)[i] || q, asked = {x: r2(s.x + w.x), z: r2(s.z + (north ? 1 : -1) * (s.deep / 2 - w.z))}; return {set: q, name: call(q), box: box(q, h), asked, moved: Math.abs(asked.x - q.x) > .05 || Math.abs(asked.z - q.z) > .05}; })};
  }
  // facts(level, host): {buildings: [house], things: [{set, name, box}]} for the things that aren't buildings.
  function facts(level, host) {
    const h = hostFor(level, host), l = level.things || [];
    return {wide: level.wide, deep: level.deep, start: level.start, buildings: l.filter(s => isHouse(s.kind)).map(s => house(s, h)), things: l.filter(s => !isHouse(s.kind) && PE.Kinds[s.kind]).map(s => ({set: s, name: call(s), box: box(s, h)}))};
  }
  // check(level, host): what clashes, each {x, z: where, says: in words}. Off the edge, in water (unless its kind is wet: a jetty), overlapping, a door blocked, or inside: through a wall
  // or in the doorway; then a setting a kind doesn't have or a value it doesn't take (settings), what the lists and events point at that isn't there (refs; these may have no x and z),
  // and who and what can't be walked to from the start (reach).
  function check(level, host) {
    const f = facts(level, host), out = [], put = (x, z, says) => out.push({x: r2(x), z: r2(z), says}), mid = b => [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2], edge = {x0: 0, x1: level.wide, z0: 0, z1: level.deep};
    const stand = [...f.buildings.map(b => ({name: b.name || 'A building', box: b.box, house: b})), ...f.things.filter(t => !flat(t.set)).map(t => ({...t, name: t.name}))], pools = f.things.filter(t => water(t.set));
    for (const t of [...stand, ...f.things.filter(t => flat(t.set))]) if (!holds(edge, t.box)) put(...mid(t.box), `${t.name} goes past the edge of the area`);
    for (const t of stand) if (!(t.set && PE.Kinds[t.set.kind].wet)) for (const p of pools) if (meets(t.box, p.box)) put(...mid(t.box), `${t.name} stands in water`);
    for (let i = 0; i < stand.length; i++) for (let j = i + 1; j < stand.length; j++) { const a = stand[i], b = stand[j]; if (meets(a.box, b.box)) { const x0 = Math.max(a.box.x0, b.box.x0), x1 = Math.min(a.box.x1, b.box.x1), z0 = Math.max(a.box.z0, b.box.z0), z1 = Math.min(a.box.z1, b.box.z1); put((x0 + x1) / 2, (z0 + z1) / 2, `${a.name} and ${b.name} overlap`); } }
    for (const b of f.buildings) {
      if (!b.goes) continue; const who = b.name || 'a building';
      for (const t of stand) if (t.house !== b && meets(t.box, b.porch)) put(b.out.x, b.out.z, `${t.name} blocks the door of ${who}`);
      for (const p of pools) if (meets(p.box, b.porch)) put(b.out.x, b.out.z, `The door of ${who} opens onto water`);
      if (!holds(edge, b.porch)) put(b.door.x, b.door.z, `The door of ${who} opens off the edge of the area`);
      for (const q of b.inside) { const flatq = PE.Kinds[q.set.kind].ground; if (q.moved) put(q.set.x, q.set.z, `${q.name} in ${who} was written at ${q.asked.x},${q.asked.z}, through a wall: it is moved in to ${q.set.x},${q.set.z}`); else if (!holds(b.room, q.box)) put(...mid(q.box), `${q.name} in ${who} goes through a wall`); if (!flatq && meets(q.box, b.hall)) put(...mid(q.box), `${q.name} in ${who} stands in the doorway`); }
      const solid = b.inside.filter(q => !PE.Kinds[q.set.kind].ground); for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) if (meets(solid[i].box, solid[j].box)) put(...mid(solid[i].box), `${solid[i].name} and ${solid[j].name} in ${who} overlap`);
    }
    const s = level.start; let free = !!s; if (s) { const me = {x0: s.x - .4, x1: s.x + .4, z0: s.z - .4, z1: s.z + .4}; if (!holds(edge, me)) { put(s.x, s.z, 'The start is off the area'); free = false; } for (const t of stand) if (meets(t.box, me)) { put(s.x, s.z, `The start is inside ${t.name}`); free = false; } for (const p of pools) if (meets(p.box, me)) { put(s.x, s.z, 'The start is in water'); free = false; } }
    const h = {...hostFor(level, host), level};
    for (const q of [...settings(level, h), ...refs(level), ...(free ? reach(level, f) : [])]) out.push(q);
    return out;
  }
  // settings(level, h): every thing, outside or in a building, with a setting its kind doesn't have, or a setting it has given a value the kind doesn't take; the engine would
  // otherwise drop or change it without a word. Each {x, z, says}. Settings the engine keeps for itself (META) are always fine.
  const META = new Set(['kind', 'x', 'z', 'turn', 'name', 'label', 'within', 'inside', 'ev', 'key']);
  function settings(level, h) {
    const out = [];
    const one = (s, at) => {
      const K = PE.Kinds[s.kind]; if (!K) return; let fresh = {}, opts = []; try { fresh = K.fresh ? K.fresh(h) : {}; opts = K.options ? K.options(h) : []; } catch (_) { return; }
      const known = new Set([...META, ...Object.keys(fresh || {}), ...opts.map(o => o.k)]), who = call(s), put = says => out.push({x: at.x, z: at.z, says});
      for (const k of Object.keys(s)) if (!known.has(k)) put(`${who} has no setting "${k}": a ${K.name.toLowerCase()} has ${[...known].filter(q => !META.has(q) || q === 'name').join(', ')}`);
      for (const o of opts) {
        if (!Object.hasOwn(s, o.k) || s[o.k] == null) continue; const v = s[o.k];
        // a pick it doesn't offer (a conversation that isn't there is said by refs instead)
        if (o.type === 'pick' && typeof o.list === 'function' && o.k !== 'talk') { let l; try { l = o.list(s); } catch (_) { continue; } if (Array.isArray(l) && l.length && !l.some(q => q[0] === v)) put(`${who}: ${o.k} "${v}" isn't one it takes (${l.slice(0, 60).map(q => q[0]).join(', ')})`); }
        else if (o.type === 'size' && Number.isFinite(o.min) && Number.isFinite(o.max) && !(typeof v === 'number' && v >= o.min - 1e-9 && v <= o.max + 1e-9)) put(`${who}: ${o.k} ${JSON.stringify(v)} must be a number from ${o.min} to ${o.max}`);
        else if (o.type === 'yes' && typeof v !== 'boolean') put(`${who}: ${o.k} must be true or false`);
        else if (o.type === 'colour' && !/^#[0-9a-f]{6}$/i.test(String(v))) put(`${who}: ${o.k} must be a colour like #c0453d`);
      }
    };
    for (const s of level.things || []) { one(s, s); if (Array.isArray(s.within)) for (const q of s.within) one(q, s); }
    return out;
  }
  // refs(level): what the world's lists and the things' events point at that isn't there: a switch, number, item, conversation, line or person that no list has, a step or a check the
  // engine doesn't know (it would drop it without a word). Each {says}, with no place when it is in a list. The lists are the level's own, or the examples the engine falls back on.
  function refs(level) {
    const out = [], put = (says, at) => out.push(at ? {x: at.x, z: at.z, says} : {says}), arr = (v, d) => Array.isArray(v) ? v : d;
    const St = PE.Story.read(level.story || PE.Story.example()), It = PE.Items ? PE.Items.read(level.items || PE.Items.example()) : [], Tk = arr(level.talks, PE.Dialogue ? PE.Dialogue.example() : []);
    const ids = l => new Set(l.flatMap(q => [q.id, low(q.name)])), SW = ids(St.switches), NU = ids(St.numbers), IT = ids(It), has = (set, k) => set.has(k) || set.has(low(k));
    const all = [...(level.things || []), ...(level.things || []).flatMap(s => Array.isArray(s.within) ? s.within : [])], who = new Set(all.filter(s => s.name).map(s => low(s.name))), foes = new Set(all.filter(s => s.kind === 'fighter' && s.name).map(s => low(s.name)));
    const DO = new Set(PE.Events.all().map(d => d[0])), IF = new Set(PE.Events.IF.map(d => d[0]));
    const kinds = {on: [SW, 'switch'], off: [SW, 'switch'], atleast: [NU, 'number'], below: [NU, 'number'], has: [IT, 'item'], hasnt: [IT, 'item'], add: [NU, 'number'], put: [NU, 'number'], gain: [IT, 'item'], lose: [IT, 'item']};
    const cond = (c, where, at) => { if (!c) return; if (typeof c !== 'object') return put(`${where}: a check is a list like {is: 'on', key: 's1'}`, at); const is = c.is || 'always'; if (!IF.has(is)) return put(`${where}: no check is called "${is}" (checks: ${[...IF].join(', ')})`, at); const q = kinds[is] || ({s: [SW, 'switch'], n: [NU, 'number'], i: [IT, 'item']})[PE.Events.keyOf(is)]; if (q && !has(q[0], String(c.key || ''))) put(`${where}: no ${q[1]} "${c.key || ''}" in the world's list`, at); };
    const steps = (l, where, at) => { for (const s of arr(l, [])) {
      if (!s || typeof s !== 'object' || !s.do) { put(`${where}: a step has no do`, at); continue; }
      if (!DO.has(s.do)) { put(`${where}: no step is called "${s.do}" (steps: ${[...DO].join(', ')})`, at); continue; }
      const q = kinds[s.do]; if (q && !has(q[0], String(s.key || ''))) put(`${where}: step ${s.do}: no ${q[1]} "${s.key || ''}" in the world's list`, at);
      const M = Object.hasOwn(PE.Events.STEPS, s.do) && PE.Events.STEPS[s.do]; if (M) for (const fl of M.fields || []) { const t = {switch: [SW, 'switch'], count: [NU, 'number'], item: [IT, 'item']}[fl.type]; if (t && !has(t[0], String(s[fl.k] || ''))) put(`${where}: step ${s.do}: no ${t[1]} "${s[fl.k] || ''}" in the world's list`, at); }
      if (s.do === 'fight' && !foes.has(low(s.who))) put(`${where}: step fight: no fighter is called "${s.who || ''}"`, at);
      if (/^(walk|look)$/.test(s.do) && s.who && low(s.who) !== 'you' && !who.has(low(s.who))) put(`${where}: step ${s.do}: nobody is called "${s.who}"`, at);
      if (s.do === 'say' && s.who && !who.has(low(s.who))) put(`${where}: step say: nobody is called "${s.who}"`, at);
    } };
    const ev = (e, where, at) => { if (!e) return; if (typeof e !== 'object') return put(`${where}: an event is a list like {then: [...]}`, at); cond(e.if, where, at); steps(e.then, where, at); steps(e.else, where, at); };
    for (const s of all) { const at = Number.isFinite(s.x) && (level.things || []).includes(s) ? s : null, name = call(s);
      if (s.kind === 'event' || s.kind === 'fighter') ev(s.ev, name, at);
      if ((s.kind === 'person' || s.kind === 'fighter') && s.talk && s.talk !== 'line' && !Tk.some(c => c && (c.id === s.talk || low(c.name) === low(s.talk)))) put(`${name}: no conversation "${s.talk}" in the world's list`, at);
      if (s.kind === 'event' && s.look === 'item' && s.item && !has(IT, s.item)) put(`${name}: no item "${s.item}" in the world's list`, at); }
    for (const c of Tk) { if (!c || typeof c !== 'object') continue; const lines = arr(c.lines, []), L = new Set(lines.map((l, i) => l && l.id || 'l' + (i + 1))), w = `Conversation ${c.name || c.id}`, to = (v, where) => { if (v && !L.has(v)) put(`${where}: no line "${v}"`); };
      for (const o of arr(c.open, [])) { cond(o.if, w); to(o.to, w + ', opening'); }
      for (const l of lines) { if (!l) continue; const lw = `${w}, line ${l.id}`; steps(l.steps, lw); to(l.next, lw); for (const a of arr(l.answers, [])) { if (!a) continue; cond(a.if, `${lw}, answer "${a.text || ''}"`); steps(a.steps, `${lw}, answer "${a.text || ''}"`); to(a.to, `${lw}, answer "${a.text || ''}"`); } } }
    for (const q of arr(level.items, [])) if (q && q.use) ev(q.use, `Item ${q.name || q.id}`);
    for (const q of arr(level.quests, [])) { if (!q) continue; cond(q.start, `Quest ${q.name || q.id}`); for (const s of arr(q.steps, [])) if (s) cond(s.done, `Quest ${q.name || q.id}, step "${s.text || ''}"`); }
    return out;
  }
  // reach(level, f): who and what can't be walked to from the start: the area as a grid of half units, walled by buildings, water and whatever stops you (a kind that is solid, but
  // not a medieval gate, which has a way through), filled from the start. A person, an event, a way to another area or the step out of a door with no free ground near it is said.
  function reach(level, f) {
    const g = .5, W = Math.max(1, Math.ceil(level.wide / g)), D = Math.max(1, Math.ceil(level.deep / g)), shut = new Uint8Array(W * D), got = new Uint8Array(W * D), pad = .35, out = [];
    const block = b => { for (let i = Math.max(0, Math.floor((b.x0 - pad) / g)); i < Math.min(W, Math.ceil((b.x1 + pad) / g)); i++) for (let j = Math.max(0, Math.floor((b.z0 - pad) / g)); j < Math.min(D, Math.ceil((b.z1 + pad) / g)); j++) shut[j * W + i] = 1; };
    for (const b of f.buildings) block(b.box);
    for (const t of f.things) { const s = t.set, K = PE.Kinds[s.kind]; if (water(s) || K.solid === true && !(s.kind === 'medtown' && s.look !== 'wall')) block(t.box); }
    const i0 = Math.min(W - 1, Math.floor(level.start.x / g)), j0 = Math.min(D - 1, Math.floor(level.start.z / g)); if (shut[j0 * W + i0]) return out;
    const q = [j0 * W + i0]; got[q[0]] = 1; while (q.length) { const c = q.pop(), i = c % W, j = (c - i) / W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= D) continue; const n = y * W + x; if (!got[n] && !shut[n]) { got[n] = 1; q.push(n); } } }
    const near = (x, z, r) => { for (let i = Math.max(0, Math.floor((x - r) / g)); i <= Math.min(W - 1, Math.floor((x + r) / g)); i++) for (let j = Math.max(0, Math.floor((z - r) / g)); j <= Math.min(D - 1, Math.floor((z + r) / g)); j++) if (got[j * W + i] && Math.hypot((i + .5) * g - x, (j + .5) * g - z) <= r) return true; return false; };
    for (const b of f.buildings) if (b.goes && !near(b.out.x, b.out.z, 1)) out.push({x: b.out.x, z: b.out.z, says: `The door of ${b.name || 'a building'} can't be reached from the start: something walls it off`});
    for (const t of f.things) { const s = t.set; if (!/^(person|fighter|event|way)$/.test(s.kind)) continue; if (!near(s.x, s.z, s.kind === 'way' ? 2 : 2.2)) out.push({x: s.x, z: s.z, says: `${t.name} can't be reached from the start: something walls it off`}); }
    return out;
  }
  // describe(level, host): the area in words, a line each: for whoever can't see the map.
  function describe(level, host) {
    const f = facts(level, host), at = b => `${r2((b.x0 + b.x1) / 2)},${r2((b.z0 + b.z1) / 2)}`, span = b => `${b.x0} to ${b.x1} east, ${b.z0} to ${b.z1} north`;
    const l = [`Area ${level.wide} east by ${level.deep} north (units of two feet). Start ${level.start ? level.start.x + ',' + level.start.z : 'not set'}.`];
    for (const b of f.buildings) { l.push(`${b.name || 'A building'} (${b.look || b.kind}): ${span(b.box)}. ${b.goes ? `Door faces ${b.faces} at ${b.door.x},${b.door.z}; step out at ${b.out.x},${b.out.z}. Room inside ${span(b.room)}.` : 'Nobody goes in.'}`); for (const q of b.inside) l.push(`  in it: ${q.name} at ${at(q.box)}`); }
    for (const t of f.things) l.push(`${t.name}: ${span(t.box)}`);
    const c = check(level, host); l.push(c.length ? `Clashes (${c.length}):` : 'No clashes.'); for (const q of c) l.push(q.x == null ? `  ${q.says}` : `  at ${q.x},${q.z}: ${q.says}`);
    return l.join('\n');
  }

  // map(level, host, {px: pixels a unit, grid: units between lines}): the area from above as an SVG picture: north up, grid numbers along the edges, each building with its name and an arrow out
  // of its door, the things inside it lighter, people as dots with their names, the start as a star and every clash as a red ring with a number, listed underneath.
  function map(level, host, {px = 0, grid = 10} = {}) {
    const f = facts(level, host), c = check(level, host), u = px || Math.max(4, Math.min(14, 1100 / level.wide)), m = 34, W = level.wide * u + m * 2, H = level.deep * u + m * 2, list = 18 * c.length + (c.length ? 24 : 0);
    const X = x => r2(m + x * u), Z = z => r2(m + (level.deep - z) * u), esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), o = [];
    const rect = (b, fill, stroke = '#232034', w = 1, more = '') => o.push(`<rect x="${X(b.x0)}" y="${Z(b.z1)}" width="${r2((b.x1 - b.x0) * u)}" height="${r2((b.z1 - b.z0) * u)}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"${more}/>`);
    const text = (x, z, t, size = 11, fill = '#232034', anchor = 'middle', more = '') => o.push(`<text x="${X(x)}" y="${Z(z)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-family="sans-serif"${more}>${esc(t)}</text>`);
    o.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + list}" viewBox="0 0 ${W} ${H + list}"><rect width="${W}" height="${H + list}" fill="#fbf7ef"/>`);
    rect({x0: 0, x1: level.wide, z0: 0, z1: level.deep}, '#e9e4c9', '#232034', 1.5);
    const COL = {patch: s => (PE.Kinds.patch.LOOKS[s.look] || [0, '#8fbf6a'])[1], street: s => s.look === 'path' ? '#c9b48c' : '#9d9ca6'};
    for (const t of f.things.filter(t => flat(t.set))) rect(t.box, (COL[t.set.kind] || (() => '#d8d0b8'))(t.set), 'none', 0, ' opacity=".9"');
    for (let x = 0; x <= level.wide; x += grid) { o.push(`<line x1="${X(x)}" y1="${Z(0)}" x2="${X(x)}" y2="${Z(level.deep)}" stroke="#232034" stroke-opacity=".12"/>`); text(x, -1.2 * 12 / u, String(x), 10, '#555', 'middle', ' dy="4"'); text(x, level.deep, String(x), 10, '#555', 'middle', ' dy="-6"'); }
    for (let z = 0; z <= level.deep; z += grid) { o.push(`<line x1="${X(0)}" y1="${Z(z)}" x2="${X(level.wide)}" y2="${Z(z)}" stroke="#232034" stroke-opacity=".12"/>`); text(0, z, String(z), 10, '#555', 'end', ' dx="-4" dy="3"'); text(level.wide, z, String(z), 10, '#555', 'start', ' dx="4" dy="3"'); }
    for (const b of f.buildings) {
      rect(b.box, b.set.colour || '#d9a86c', '#232034', 1.5);
      if (b.room) { rect(b.room, '#fffaf0', '#232034', .5, ' opacity=".85"'); for (const q of b.inside) { if (q.set.kind === 'person') { o.push(`<circle cx="${X(q.set.x)}" cy="${Z(q.set.z)}" r="${Math.max(2.5, u * .45)}" fill="#0077bb"/>`); if (q.set.name) text(q.set.x, q.set.z, q.set.name, 9, '#0077bb', 'middle', ' dy="-6"'); } else rect(q.box, '#cbbfa6', '#6c6e72', .6); } }
      o.push(`<line x1="${X(b.door.x)}" y1="${Z(b.door.z)}" x2="${X(b.out.x)}" y2="${Z(b.out.z)}" stroke="#c0453d" stroke-width="2.5"/><circle cx="${X(b.out.x)}" cy="${Z(b.out.z)}" r="2.5" fill="#c0453d"/>`); rect({x0: b.door.x - 1, x1: b.door.x + 1, z0: b.door.z - .25, z1: b.door.z + .25}, '#c0453d', 'none', 0);
      text((b.box.x0 + b.box.x1) / 2, b.faces === 'north' ? b.box.z0 : b.box.z1, b.name || b.look || 'Building', 11, '#232034', 'middle', b.faces === 'north' ? ' dy="12"' : ' dy="-3"');
    }
    for (const t of f.things.filter(t => !flat(t.set))) {
      const s = t.set; if (s.kind === 'person' || s.kind === 'fighter' || s.kind === 'animal') { o.push(`<circle cx="${X(s.x)}" cy="${Z(s.z)}" r="${Math.max(2.5, u * .45)}" fill="${s.kind === 'fighter' && s.side === 'foe' ? '#c0453d' : s.kind === 'animal' ? '#a6761d' : '#0077bb'}"/>`); if (s.name) text(s.x, s.z, s.name, 9, '#232034', 'middle', ' dy="-6"'); }
      else if (s.kind === 'tree') o.push(`<circle cx="${X(s.x)}" cy="${Z(s.z)}" r="${Math.max(3, u * .9)}" fill="${s.colour || '#7fa877'}" stroke="#3f6a3a"/>`);
      else { rect(t.box, s.kind === 'event' ? '#e6ab02' : s.colour || '#bdb7a6', '#232034', .8); if (s.kind === 'event' || s.kind === 'way') text(s.x, s.z, s.label || (s.kind === 'way' ? 'Exit' : t.name), 9, '#232034', 'middle', ' dy="-5"'); }
    }
    if (level.start) { const s = level.start; o.push(`<text x="${X(s.x)}" y="${Z(s.z)}" font-size="16" fill="#46327e" text-anchor="middle" dy="5">&#9733;</text>`); }
    c.forEach((q, i) => { if (q.x == null) { o.push(`<text x="${m}" y="${H + 20 + i * 18}" font-size="12" fill="#e0201b" font-family="sans-serif">${i + 1}. ${esc(q.says)}</text>`); return; } o.push(`<circle cx="${X(q.x)}" cy="${Z(q.z)}" r="9" fill="none" stroke="#e0201b" stroke-width="2.5"/>`); text(q.x, q.z, String(i + 1), 10, '#e0201b', 'middle', ' dy="-12" font-weight="bold"'); o.push(`<text x="${m}" y="${H + 20 + i * 18}" font-size="12" fill="#e0201b" font-family="sans-serif">${i + 1}. At ${q.x},${q.z}: ${esc(q.says)}</text>`); });
    o.push(`<text x="${W - m}" y="16" font-size="12" text-anchor="end" font-family="sans-serif" fill="#232034">N &#8593;  ${c.length ? c.length + ' clashes' : 'no clashes'}</text></svg>`);
    return o.join('');
  }

  // EXAMPLE: a small area to build from: a crossroads village.
  const EXAMPLE = [
    {kind: 'area', size: [100, 50]}, {kind: 'start', at: [50, 8]},
    {kind: 'street', at: [50, 25], size: 100, runs: 'east'}, {kind: 'street', at: [50, 12.5], size: 25, runs: 'north'},
    {kind: 'building', look: 'house', name: "Mara's house", at: [20, 36], size: [12, 8], door: 'south', colour: '#d9a86c'},
    {kind: 'person', name: 'Mara', in: "Mara's house", at: [-1, 2.5], says: 'Come in, sit down.'},
    {kind: 'furniture', what: 'bed', in: "Mara's house", at: [4, 6]}, {kind: 'furniture', what: 'table', in: "Mara's house", at: [-3, 4]},
    {kind: 'medhouse', look: 'tavern', name: 'Inn', at: [76, 36], size: [14, 10], door: 'south'},
    {kind: 'furniture', what: 'counter', in: 'Inn', at: [0, 6]}, {kind: 'person', name: 'Innkeeper', in: 'Inn', at: [0, 7.5], says: 'Rooms are ten a night.'},
    {kind: 'building', look: 'shop', name: 'Smithy', at: [22, 14], size: [10, 7], door: 'north'},
    {kind: 'tree', at: [40, 40]}, {kind: 'tree', at: [60, 42], look: 'pine'}, {kind: 'patch', look: 'water', at: [80, 10], size: [16, 8]},
    {kind: 'event', look: 'sign', name: 'Crossroads', at: [56, 20], says: 'North to the inn, west to the smithy.'},
    {kind: 'person', name: 'Pell', at: [46, 22], says: 'Nice day for it.', roam: 'near'}];
  return {make, facts, check, describe, map, box, animals, EXAMPLE};
})();
