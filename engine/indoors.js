// PAPER ENGINE, indoors: making the inside of a building. Only the building's inside is there, empty walls and what stands between them, each thing put down, moved and changed like any other (engine/placing.js); the rest of the place waits.
// At the door A leaves, which asks whether to keep the inside as a preset; it has to be answered. What you made stays in the building whatever you answer. Yes keeps two presets under the one name:
// the inside alone ('insides', for any building's Inside) and the whole building with it ('presets', in Spawn's Your presets), since a Yes that only did the first looked as if nothing was saved
//.
// PE.Indoors({host, keep, done(was)}): enter(thing), ask(), asking(): is the question open. While it goes on, host.indoors is {set: the building's settings, shell: the building, fold(): the settings of the whole place with this inside in it}. done(was): out again; was: everything as it was before, for the undo.
// Kept insides are in keep 'insides': [{name, within}].
// PART needs: base placed insides presets; is: The editor, inside a building
PE.Indoors = ({host, keep, done}) => {
  const {placed, you, world} = host, same = v => JSON.parse(JSON.stringify(v)), box = document.createElement('div'); box.className = 'panel'; box.id = 'leave'; box.hidden = true; document.body.append(box);
  const b = document.createElement('button'); b.className = 'pb go'; b.id = 'leaveB'; b.type = 'button'; b.textContent = 'Leave'; b.hidden = true; const top = document.getElementById('top'); if (top) top.prepend(b);
  let now = null;
  // enter(t): in through its door, with everything else put away. A ready-made inside becomes a list you can change.
  function enter(t) {
    const all = placed.data(), i = placed.list.indexOf(t), set = all[i], inside = PE.Insides.things(host, set), first = {shape: host.shape, bounds: {...world.bounds}}, w = t.building; let start = '';
    const list = () => placed.raw().slice(1).map(q => PE.Insides.back(set, q)), leave = {x: w.door, z: w.at(1.1), r: 1.6, at: {x: w.door, y: 0, z: w.at(.3), high: 3.4}, label: () => 'Leave', run: ask};
    now = {...first, all, leave, list, i}; host.shape = null;
    host.indoors = {set, get shell() { return placed.list[0]; }, fold: () => { const l = same(all), q = list(); if (JSON.stringify(q) !== start) l[i] = {...l[i], inside: 'own', within: q}; return l; }};
    Object.assign(world.bounds, {x0: w.x0 + .3, x1: w.x1 - .3, z0: w.z0 + .3, z1: w.z1 - .3}); placed.load([{...set, inside: 'empty', within: []}, ...inside]); start = JSON.stringify(list()); world.actions.push(leave);
    host.move.free(you, w.door, w.at(1.4)); you.way = [0, w.flip ? -1 : 1]; document.body.classList.add('indoors'); b.hidden = false; if (host.pad) host.pad.clear();
  }
  // ask(): keep it as a preset? Yes or No, and nothing else, before you are out.
  function ask() {
    if (!now || !box.hidden) return; const e = (t, c, s) => { const q = document.createElement(t); if (c) q.className = c; if (s) q.textContent = s; return q; }, pane = e('div', 'pane'), row = e('div', 'setting'), name = e('input'), two = e('div', 'grid'), kept = keep.get('insides', []), l = Array.isArray(kept) ? kept : [];
    const presets = PE.Presets({keep, host}), plain = presets.next(presets.word(host.indoors.set)); name.type = 'text'; name.maxLength = 24; name.value = plain; name.setAttribute('aria-label', 'Name of the preset'); row.append(e('span', '', 'Its name'), name);
    const said = e('p', 'said'); said.setAttribute('role', 'status'); for (const [words, yes] of [['Yes', true], ['No', false]]) { const q = e('button', 'pb' + (yes ? ' go' : ''), words); q.type = 'button'; q.onclick = () => { if (yes) { const called = name.value.trim() || plain, {x, z, turn, ...whole} = same(host.indoors.fold()[now.i]), had = keep.get('presets', []), ps = Array.isArray(had) ? had : [];
      if (!keep.set('insides', [...l.filter(p => p.name !== called), {name: called, within: now.list()}]) || !keep.set('presets', [...ps.filter(p => p.name !== called || p.set.kind !== whole.kind), {name: called, set: whole}])) { said.textContent = 'This browser won\'t keep it. No leaves without a preset.'; return; } } out(); }; two.append(q); }
    pane.append(e('h1', '', 'Save it as a preset?'), e('p', '', 'Yes keeps this building with its inside in Spawn, under Your presets, and the inside on its own, for any other building\'s Inside. This building keeps its inside either way.'), row, two, said); box.replaceChildren(pane); box.hidden = false; box.inert = true; setTimeout(() => { box.inert = false; }, 350);   // the finger on A is not an answer
    if (host.pad) host.pad.clear();
  }
  // out(): everything back, and you before the door.
  function out() {
    const {shape, bounds, all, leave} = now, w = host.indoors.shell.building, l = host.indoors.fold(), k = world.actions.indexOf(leave); if (k >= 0) world.actions.splice(k, 1); now = null; host.indoors = null; host.shape = shape; Object.assign(world.bounds, bounds); placed.load(l);
    box.hidden = b.hidden = true; document.body.classList.remove('indoors'); host.move.free(you, w.door, w.at(-1.3)); you.way = [0, w.flip ? 1 : -1]; if (host.pad) host.pad.clear(); done(JSON.stringify(l) === JSON.stringify(all) ? null : all);
  }
  b.onclick = ask;
  return {enter, ask, asking: () => !box.hidden};
};
