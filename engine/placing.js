// PAPER ENGINE, placing: the hands of an editor. A menu of every kind there is (PE.Kinds) and your presets. What you pick stands see-through in front of you: walk it to its place, green with a tick where it fits
// and red with a cross where it doesn't, and A puts it down. A tap on a placed thing changes it, moves it, copies it, keeps it as a preset or takes it away; and there is undo.
// PE.Placing({host, keep, mirror, word, changed(), can()}): host: what engine/placed.js was given, with placed and people in it; keep: where presets are kept; mirror: a PE.Mirror, for looks; word: what the menu is
// called; send: {words, go(settings)}: a button that sends a copy somewhere else; systems: {list(): [[id, name, words, on, its sorts, which it is, what it opens, its section, its example]], set(id, on)}: what can be switched on (engine/systems.js), for the Systems menu (sysMenu()); changed(): something was changed; can(): may you pick things now? It gives busy(): the world waits; carry(): what A does while you walk a thing to its place, or null; focus(): where the lens should be, or
// null; items(), tick(dt), menu(), undo(), undos(), stop().
// inside: may you go into a building and make its inside (engine/indoors.js)? A building isn't picked by a tap but by the A at its door (host.edit).
// PART needs: base view placed outfits insides indoors presets; css: placing; is: The editor
PE.Placing = ({host, keep, mirror, word = 'Spawn', send, systems, inside, changed = () => {}, can = () => true}) => {
  const {clamp} = PE, {view, placed, you} = host, {canvas} = view, el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const panel = el('div'); panel.id = 'placing'; panel.hidden = true; const list = el('div', 'panel'); list.id = 'spawn'; list.hidden = true; const slist = el('div', 'panel'); slist.id = 'systemsP'; slist.hidden = true; const llist = el('div', 'panel'); llist.id = 'libraryP'; llist.hidden = true; document.body.append(panel, list, slist, llist);
  // mode: null, 'place' (set: the settings of what is being placed; old: the settings it had, if it stood somewhere already) or 'set' (t: the thing being changed).
  let mode = null, set = null, old = null, t = null, why = null, sketch = null, way = [1, 0], went = null; const back = [];
  // was(): everything as it stands, and how big the place is, for the undo. fit(s): the place grows to hold it (engine/shape.js, if the editor has it); s with where it is then.
  const was = () => ({things: placed.raw(), size: host.shape && host.shape.now()}), fit = s => { if (!host.shape || PE.Kinds[s.kind].whole && PE.Kinds[s.kind].whole(s)) return s; const [x, z] = host.shape.hold(placed.room(s)); return {...s, x: s.x + x, z: s.z + z}; };
  const same = s => JSON.parse(JSON.stringify(s)), titled = s => s.name && s.name.trim() || PE.Kinds[s.kind].titled && PE.Kinds[s.kind].titled(s) || PE.Kinds[s.kind].name;
  const presets = PE.Presets({keep, host});
  // indoors: making a building's inside; its steps are one for the undo outside.
  let kept = []; const indoors = inside ? PE.Indoors({host, keep, done(o) { back.length = 0; back.push(...kept); if (o) back.push({things: o, size: host.shape && host.shape.now()}); if (mode) stop(); changed(); }}) : null;
  function enter() { const b = t; stop(); kept = back.splice(0); indoors.enter(b); changed(); }
  function show(m) { mode = m; panel.hidden = !m; document.body.classList.toggle('placing', m === 'set'); document.body.classList.toggle('carrying', m === 'place'); list.hidden = true; if (m && host.pad) host.pad.clear(); placed.hush(); }
  function stop() { if (mode === 'place' && old) placed.add(old); if (mode === 'set') changed(); old = set = t = sketch = null; went = null; show(null); }

  // ----- Placing.
  // begin(s, from): s goes in front of you to be placed; from: the thing it is, if it stands somewhere already.
  function begin(s, from) {
    if (you.car) host.move.free(you, ...you.car.leave(you)); went = was(); if (from) { old = same(from.set); placed.remove(from); } else old = null; set = placed.clean(s); placed.share(set.kind); sketch = PE.Kinds[set.kind].sketch(host, set); show('place'); way = facing();
    const K = PE.Kinds[set.kind], fit = el('p', 'fit'), h = el('h1', '', `${from ? 'Move' : 'Place'}: ${titled(set)}`), row = el('div', 'row'); fit.setAttribute('role', 'status'); if (K.turns > 1) row.append(button('Turn it', () => { set.turn = (set.turn + 1) % K.turns; sketch = K.sketch(host, set); ahead(); })); row.append(button('Cancel', stop)); panel.replaceChildren(h, fit, row); ahead();
  }
  // fresh(kind, from): a new one, with a preset's settings if it has any.
  const fresh = (kind, from) => begin({...PE.Kinds[kind].fresh(host), ...same(from || {}), kind, turn: PE.Kinds[kind].begins || 0, x: you.x, z: you.z}), settle = s => { const K = PE.Kinds[s.kind]; if (K.settle) K.settle(host, s); return s; };
  const facing = () => { const [x, z] = you.way || [you.face || 1, 0], m = Math.hypot(x, z) || 1; return [x / m, z / m]; };
  // ahead(): it stands a step in front of you, the way you face, and inside the edges, so you can push it right up against them; where the place can grow it goes on past them, but for what reaches from edge to edge.
  function ahead() {
    const r = placed.room({...set, x: 0, z: 0}), b = host.world.bounds, [x, z] = way, E = host.indoors ? 50 : 2, far = .9 + Math.min(Math.abs(x) > .01 ? r.x1 / Math.abs(x) : 1e9, Math.abs(z) > .01 ? r.z1 / Math.abs(z) : 1e9), on = (v, h, lo, hi) => { v = Math.round(v * 2) / 2; return host.shape && 2 * h < hi - lo - .05 ? v : v - h < lo ? Math.ceil((lo + h) * E - .001) / E : v + h > hi ? Math.floor((hi - h) * E + .001) / E : v; };
    set.x = on(you.x + x * far, r.x1, b.x0, b.x1); set.z = on(you.z + z * far, r.z1, b.z0, b.z1); if (PE.Kinds[set.kind].snap) PE.Kinds[set.kind].snap(host, set, way); why = placed.refuse(set);
    const f = panel.querySelector('.fit'), s = why ? `✗ ${why}` : host.shape && host.shape.past(placed.room(set)) ? '✓ Press A, and the place grows to fit it' : `✓ ${PE.Kinds[set.kind].tip && PE.Kinds[set.kind].tip(set) || 'Walk it to its place, then press A'}`; if (f.textContent !== s) f.textContent = s; f.className = 'fit ' + (why ? 'no' : 'yes');
  }
  function place() { if (mode !== 'place') return; ahead(); if (why) return; const s = set; back.push(went); if (back.length > 40) back.shift(); old = null; mode = null; placed.add(fit(settle(s))); stop(); changed(); }
  const carry = () => mode === 'place' && you.state === 'ground' ? {x: set.x, z: set.z, label: () => 'Place', quiet: true, keep: true, run: place} : null;

  // ----- Changing.
  // page: of a building, which half of its settings is open: '' (the choice), 'out' or 'in'.
  let page = ''; function pick(thing) { t = thing; page = ''; went = was(); show('set'); sheet(); }
  // The finger that pressed A is still on the glass where the panel comes up: until it is off, the panel takes no taps.
  host.edit = thing => { if (mode) stop(); pick(thing); panel.inert = true; setTimeout(() => { panel.inert = false; }, 350); };
  // change(k, v): one of its settings, or several, as k: {setting: value}; what no longer fits is put back.
  function change(k, v) {
    const had = same(t.set), at = t.at && !PE.Kinds[had.kind].solid ? {x: t.at().x, z: t.at().z} : null, s = placed.clean({...had, ...(typeof k === 'string' ? {[k]: v} : k)}); if (JSON.stringify(s) === JSON.stringify(had)) return true;
    placed.remove(t); const no = PE.Kinds[had.kind].solid && placed.refuse(s); if (!no && went) { back.push(went); if (back.length > 40) back.shift(); went = null; } t = placed.add(no ? had : !settle(s) ? s : PE.Kinds[s.kind].solid ? fit(s) : s); if (at) Object.assign(t.at(), at); if (!no) changed(); return !no;
  }
  function sheet(note) {
    const s = t.set, head = el('div', 'head'), h = el('h1', '', titled(s)); head.append(h, button('Done', () => stop())); const out = [head]; if (note) { const p = el('p', 'fit no', note); p.setAttribute('role', 'status'); out.push(p); }
    const K = PE.Kinds[s.kind], two = !!K.doorway, go = p => { page = p; panel.scrollTop = 0; sheet(); };
    if (two && !page) { const g = el('div', 'grid'); g.style.margin = '10px 0'; g.append(button('The outside', () => go('out'), 'pb go'), button('The inside', () => go('in'), 'pb go')); out.push(g); }
    if (two && page) { head.prepend(button('Back', () => go(''))); h.textContent = page === 'in' ? 'The inside' : 'The outside'; }
    for (const q of K.options(host)) { if (q.type === 'within' || q.when && !q.when(s) || two && page !== (q.in ? 'in' : 'out')) continue;
      if (q.type === 'inside') { out.push(...insides(s, q)); continue; }
      const row = el('div', 'setting'), name = el('span', '', q.t); row.append(name); const set = v => { const ok = change(q.k, v); sheet(ok ? '' : 'There is no room for that here.'); };
      if (q.type === 'pick') { const l = q.list(s), i = el('select'); i.setAttribute('aria-label', q.t); l.forEach(([v, w], n) => { const o = el('option', '', w); o.value = n; o.selected = v === s[q.k]; i.append(o); }); i.onchange = () => set(l[i.value][0]); row.append(i); }
      if (q.type === 'size') { const w = el('div', 'size'), v = s[q.k], b = (t, d, words) => { const e = button(t, () => set(clamp(Math.round((v + d) * 100) / 100, q.min, q.max))); e.setAttribute('aria-label', `${q.t}: ${words}`); e.disabled = d < 0 ? v <= q.min : v >= q.max; return e; }, step = q.max > 60 && v >= 40 ? 10 : q.step; w.append(b('\u2212', -step, 'less'), el('b', '', q.zero && !v ? q.zero : q.count ? v : `${Math.round(v * 2)} ft`), b('+', step, 'more')); row.append(w); }
      if (q.type === 'text') { const i = el('input'); i.type = 'text'; i.maxLength = q.most; i.value = s[q.k]; i.setAttribute('aria-label', q.t); i.onchange = () => { change(q.k, i.value); h.textContent = titled(t.set); }; row.append(i); }
      if (q.type === 'yes') { const w = el('div', 'two'); for (const [v, words] of [[true, 'Yes'], [false, 'No']]) { const b = button(words, () => set(v), 'pb' + (s[q.k] === v ? ' on' : '')); b.setAttribute('aria-pressed', s[q.k] === v); w.append(b); } row.append(w); }
      if (q.type === 'colour') { const w = el('div', 'colours'); for (const c of PE.COLOURS) { const b = button('', () => set(c), s[q.k] === c ? 'on' : ''); b.style.background = c; b.setAttribute('aria-label', 'Color ' + c); b.setAttribute('aria-pressed', s[q.k] === c); w.append(b); } row.append(w); }
      if (q.type === 'wear') { const O = PE.Outfits, w = el('div', 'wear'); w.append(el('b', '', O.says(s[q.k], 'As the whole area')), O.picker(O.read(s[q.k]), set), button('Dress everyone here again', () => all(l => O.redress(host, l, s)[0]))); row.classList.add('tall'); row.append(w); }
      if (q.type === 'sheet') { const w = el('div', 'two'); w.append(el('small', '', q.says(s[q.k], s)), button('Change', () => q.open(s[q.k], set, s))); row.classList.add('tall'); row.append(w); }
      if (q.type === 'look') { const w = el('div', 'two'); if (mirror) w.append(button('Change', () => mirror.open(s[q.k], set, q.page))); if (q.any(s[q.k])) w.append(button(q.another, () => set(q.random(s[q.k])))); row.append(w); }
      out.push(row);
    }
    if (two && page) { const y = panel.scrollTop; panel.replaceChildren(...out); panel.scrollTop = y; return; }
    const row = el('div', 'grid'); row.append(button('Move', () => { const c = t.at ? t.at() : t.set; begin({...t.set, x: c.x, z: c.z}, t); }), button('Copy', () => { const s = same(t.set); t = null; begin(s); }), ...(send && !host.indoors ? [button(send.words, () => { const s = same(t.set); stop(); send.go(s); })] : []), button('Save preset', naming), button('Remove', () => { back.push(was()); placed.remove(t); mode = null; stop(); changed(); }));
    out.push(row); const y = panel.scrollTop; panel.replaceChildren(...out); panel.scrollTop = y;
  }
  // insides(s, q): what stands in a building: going in to change it by hand, the ready-made ones, and those you kept.
  function insides(s, q) {
    const out = [], set = o => { const ok = change(o); sheet(ok ? '' : 'There is no room for that here.'); }, grid = (words, l) => { if (words) { const p = el('p', '', words); p.style.cssText = 'margin:12px 0 6px;font-weight:700'; out.push(p); } const g = el('div', 'grid'); g.append(...l); out.push(g); };
    const lit = (words, on, f) => { const b = button(words, f, 'pb' + (on ? ' on' : '')); b.setAttribute('aria-pressed', on); return b; }; if (indoors) grid('', [button('Edit the inside', enter, 'pb go')]);
    grid('', [lit('Empty', s.inside === 'empty', () => set({inside: 'empty', within: []}))]); const L = PE.Insides.LIST; for (const g of new Set(Object.values(L).map(l => l[0]))) grid(g, Object.entries(L).filter(([, l]) => l[0] === g).map(([k, l]) => lit(l[1], s.inside === k, () => set({inside: k, within: []}))));
    const l = keep.get('insides', []), mine = (Array.isArray(l) ? l : []).filter(p => p && Array.isArray(p.within)); if (mine.length) grid('Your presets', []); for (const p of mine) { const r = el('div', 'mine'), x = button('Delete', () => { if (x.dataset.sure) { keep.set('insides', mine.filter(o => o !== p)); return sheet(); } x.dataset.sure = 1; x.textContent = 'Sure?'; }); r.append(lit(p.name, s.inside === 'own' && JSON.stringify(s.within) === JSON.stringify(p.within), () => set({inside: 'own', within: same(p.within)})), x); out.push(r); }
    const gap = el('div'); gap.style.height = '14px'; out.push(gap); return out;
  }
  // naming(): what to call the preset.
  function naming() {
    const i = el('input'), row = el('div', 'setting'), b = el('div', 'grid'), l = keep.get('presets', []), h = el('h1', '', 'Name this preset'); h.style.margin = '0 0 10px'; i.type = 'text'; i.maxLength = 24; i.value = presets.next(presets.word(t.set)); i.setAttribute('aria-label', 'Name of the preset'); row.append(i);
    b.append(button('Save', () => { const {x, z, turn, ...s} = same(t.set), name = i.value.trim() || presets.next(presets.word(t.set)); const ok = keep.set('presets', [...(Array.isArray(l) ? l : []).filter(p => p.name !== name || p.set.kind !== s.kind), {name, set: s}]); sheet(ok ? '' : 'This browser won\'t keep it.'); }, 'pb go'), button('Cancel', () => sheet())); panel.replaceChildren(h, row, b); i.focus(); i.select();
  }

  // ----- The menu.
  // shelf(): everything there is to place, as [group, name, settings]: each kind (group: its own), and the ready-made things in PE.Catalog. A kind marked shelved is only there as those. Inside a building only what can stand in one.
  // A group is a way through the menu: 'Buildings/Modern/Main Street'.
  const shelf = () => { const l = [], may = k => PE.Kinds[k] && (!host.indoors || PE.Kinds[k].indoors); for (const k in PE.Kinds) if (!PE.Kinds[k].shelved && may(k) && !(PE.Modules && PE.Modules.of(k))) l.push([PE.Kinds[k].group || 'Things', PE.Kinds[k].name, {kind: k}]); for (const q of PE.Catalog) if (may(q[2].kind)) l.push(q); return l; };
  // shelves(g, groups): the buttons of the open group in g, and in groups a row to pick from for each step of the way there: the section, its part, and that one's. A step with one way on is no choice, so it isn't asked.
  const ORDER = ['Buildings', 'Furniture', 'People', 'Animals', 'Streets and ground', 'Things']; let open = []; const last = {};
  function shelves(g, groups) {
    const rank = n => (ORDER.indexOf(n) + 99) % 99; let l = shelf().map(q => [q[0].split('/'), q]); const way = [], rows = [];
    for (let i = 0; l.some(q => q[0].length > i); i++) {
      const names = [...new Set(l.map(q => q[0][i] || ''))]; if (!i) names.sort((a, b) => rank(a) - rank(b)); else names.sort((a, b) => (a === 'Everywhere') - (b === 'Everywhere')); const at = way.join('/'), n = names.includes(open[i]) ? open[i] : names.includes(last[at]) ? last[at] : names[0];
      if (names.length > 1) { const r = el('div', 'groups step'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', way[i - 1] || 'Sections'); r.append(...names.map(m => { const b = button(m || 'Other', () => { open = [...way.slice(0, i), m]; last[at] = m; shelves(g, groups); }, 'pb' + (m === n ? ' on' : '')); b.setAttribute('aria-pressed', m === n); return b; })); rows.push(r); } way.push(n); l = l.filter(q => (q[0][i] || '') === n);
    }
    open = way; groups.hidden = !rows.length; groups.replaceChildren(...rows); g.replaceChildren(...l.map(([, q]) => button(q[1], () => fresh(q[2].kind, q[2]))));
  }
  // find(name): the menu open where that thing is.
  function find(name) { const q = shelf().find(q => q[1] === name); if (q) open = q[0].split('/'); if (!list.hidden) menu(); return !!q; }
  // menu(): the Add menu: the engine's own things to place. What you kept, and the modules' things, are in the Library (library()).
  function menu() {
    if (host.room) host.room.out(); if (mode) stop(); slist.hidden = true; llist.hidden = true; const s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', word), button('Close', () => { list.hidden = true; })); const g = el('div', 'grid'); g.style.marginTop = '14px'; const groups = el('div'); shelves(g, groups); s.append(head); if (host.area && !host.indoors) { const a = el('div', 'grid'), b = button('Area Door', () => fresh('way'), 'pb go'); b.id = 'areaB'; a.style.marginTop = '14px'; a.append(b); const p = el('p', '', 'A way into a new, empty area of this world. Put it down, then walk through it.'); p.style.cssText = 'margin:8px 0 14px;font-weight:400;font-size:15px'; s.append(a, p); } s.append(groups, g);
    s.append(el('p', 'hint', 'Your presets, characters, animals and modules are in the Library.'));
    list.replaceChildren(s); list.hidden = false; if (host.pad) host.pad.clear();
  }
  // sysMenu(again): the Systems menu: every system a game can have, switched on or off for the whole world, in
  // sections by type (PE.SYS_SECTIONS in engine/systems.js; a system names its own with section). again: drawn anew after a change, keeping where you had scrolled to.
  function sysMenu(again) {
    if (!systems || host.indoors) return; if (host.room) host.room.out(); if (mode) stop(); list.hidden = true; llist.hidden = true; const y = again && slist.firstChild ? slist.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head');
    head.append(el('h1', '', 'Systems'), button('Close', () => { slist.hidden = true; })); s.append(head); const p = el('p', 'hint', 'What the whole game has. Things you put in the world are under ' + word + '.'); p.style.marginTop = '10px'; s.append(p);
    const have = systems.list(), secs = [...(PE.SYS_SECTIONS && PE.SYS_SECTIONS || []), ['other', 'Other']].filter(([k]) => have.some(q => (q[7] || 'other') === k));
    for (const [sec, title] of secs) { const h = el('p', 'syshead', title); h.dataset.section = sec; s.append(h); for (const [id, name, words, on, sorts, sort, craft, , example] of systems.list().filter(q => (q[7] || 'other') === sec)) { const r = el('div', 'setting sys'), n = el('span', '', name), w = el('div', 'two'); n.append(el('small', '', words)); for (const [v, t] of [[true, 'On'], [false, 'Off']]) { const b = button(t, () => { systems.set(id, v); sysMenu(true); }, 'pb' + (on === v ? ' on' : '')); b.setAttribute('aria-pressed', on === v); b.setAttribute('aria-label', `${name}: ${t.toLowerCase()}`); w.append(b); } r.append(n, w); s.append(r); if (example) { const d = el('details', 'example'), m = el('summary', '', 'Example'); d.append(m, el('p', '', example)); s.append(d); } if (on && sorts) { const r = el('div', 'setting sort'), w = el('div', 'two'); for (const [v, t] of sorts) { const b = button(t, () => { systems.set(id, v); sysMenu(true); }, 'pb' + (sort === v ? ' on' : '')); b.setAttribute('aria-pressed', sort === v); b.setAttribute('aria-label', `${name}: ${t}`); w.append(b); } r.append(w); s.append(r); } if (on && craft && systems.craft) { const r = el('div', 'setting sort'), w = el('div', 'two'); for (const [t, k] of craft) w.append(button(t, () => systems.craft(id, k), 'pb')); r.append(w); s.append(r); } } }
    slist.replaceChildren(s); slist.hidden = false; s.scrollTop = y; if (host.pad) host.pad.clear();
  }
  // library(said): the Library button: what you kept, to place: your presets (with Export and Import; said: what came of the ones brought in), the characters kept in Paper Figure and the animals kept in
  // Animal Figure (the Library's shelves pe-library-looks and pe-library-animals, engine/library.js), and the modules (mods()).
  function library(said) {
    if (host.room) host.room.out(); if (mode) stop(); list.hidden = true; slist.hidden = true; const y = said === true && llist.firstChild ? llist.firstChild.scrollTop : 0; if (said === true) said = ''; const s = el('div', 'pane'), head = el('div', 'head');
    head.append(el('h1', '', 'Library'), button('Close', () => { llist.hidden = true; })); s.append(head); const p = el('p', 'hint', 'What you kept, and the modules, to place in the world. The engine\'s own things are under ' + word + '.'); p.style.marginTop = '10px'; s.append(p);
    const l = keep.get('presets', []); s.append(el('p', 'syshead', 'Your presets')); const mine = (Array.isArray(l) ? l : []).filter(p => p && p.set).map(p => ({...p, set: placed.now(p.set)})).filter(p => Object.hasOwn(PE.Kinds, p.set.kind) && (!host.indoors || PE.Kinds[p.set.kind].indoors)); if (!mine.length) s.append(el('p', 'hint', 'None yet. Tap something you placed, then Save preset.'));
    for (const p of mine) { const row = el('div', 'mine'), x = button('Delete', () => { if (x.dataset.sure) { keep.set('presets', keep.get('presets', []).filter(o => JSON.stringify({...o, set: placed.now(o.set)}) !== JSON.stringify(p))); return library(); } x.dataset.sure = 1; x.textContent = 'Sure?'; }); row.append(button(`${p.name} (${PE.Kinds[p.set.kind].name.toLowerCase()})`, () => fresh(p.set.kind, p.set)), x); s.append(row); }
    const move = el('div', 'grid'), told = el('p', 'hint', said || 'A file with all of them, insides too, to bring into another copy of the editor. On this phone every world has them already.'); told.id = 'presetSaid'; told.setAttribute('role', 'status'); move.style.marginTop = '12px';
    if (presets.all().length) move.append(button('Export presets', async () => { const w = await presets.send(); if (w) told.textContent = w; })); move.append(button('Import presets', () => presets.ask(w => { library(w); llist.querySelector('#presetSaid').scrollIntoView({block: 'center'}); }))); s.append(move, told);
    // The characters and animals come from the Library's own shelves (PE.Library, engine/library.js, the same as the Library page shows), read straight from where they are kept where it isn't loaded.
    const kept = (shelf, k) => { if (PE.Library) return PE.Library.items(shelf).map(q => q.value); try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (_) { return []; } }, may = k => Object.hasOwn(PE.Kinds, k) && (!host.indoors || PE.Kinds[k].indoors);
    for (const [title, shelf, key, kind, ok, set, none] of [['Characters', 'looks', 'pe-library-looks', 'person', q => q && q.look, q => ({look: q.look, name: String(q.name || '').slice(0, 20)}), 'None yet. Keep one in Paper Figure.'],
      ['Animals', 'animals', 'pe-library-animals', 'animal', q => q && q.kind, q => ({beast: q, name: String(q.name || '').slice(0, 20)}), 'None yet. Keep one in Animal Figure.']]) {
      if (!may(kind)) continue; const l = kept(shelf, key).filter(ok); s.append(el('p', 'syshead', title)); if (!l.length) { s.append(el('p', 'hint', none)); continue; }
      const g = el('div', 'grid'); for (const q of l) g.append(button(String(q.name || title.slice(0, -1)), () => fresh(kind, set(q)))); s.append(g); }
    if (PE.Modules) mods(s);
    llist.replaceChildren(s); llist.hidden = false; s.scrollTop = y; if (host.pad) host.pad.clear();
  }
  // mods(s): the Modules in the Library (engine/modules.js, docs/MODULES.md): each one loaded, by whom, what it adds and its example, with its ready-made things to place and an On and Off
  // for each of its systems (which are in the Systems menu too, as systems); each one that wasn't loaded, and why.
  function mods(s) {
    const M = PE.Modules; if (!M.list.length && !M.refused.length) return; const h = el('p', 'syshead', 'Modules'); h.dataset.section = 'modules'; s.append(h);
    const named = (k, n) => k === 'kinds' ? PE.Kinds[n] && PE.Kinds[n].name : k === 'systems' ? PE.SYS[n] && `${PE.SYS[n].name} (Systems)` : k === 'steps' ? PE.Events && PE.Events.STEPS[n] && `${PE.Events.STEPS[n].words} (an event step)` : null;
    for (const m of M.list) { const r = el('div', 'setting sys mod'), n = el('span', '', m.name), adds = ['kinds', 'systems', 'steps'].flatMap(k => m.got[k].map(q => named(k, q)).filter(Boolean)); r.dataset.module = m.id;
      n.append(el('small', '', `${m.says} By ${m.author}, version ${m.version}.`)); r.append(n); s.append(r); if (adds.length) s.append(el('p', 'hint', 'Adds: ' + adds.join(', ') + '.'));
      const d = el('details', 'example'); d.append(el('summary', '', 'Example'), el('p', '', m.example)); s.append(d);
      if (systems && !host.indoors) for (const id of m.got.systems) { const q = systems.list().find(e => e[0] === id); if (!q) continue; const r = el('div', 'setting sort'), n = el('span', '', q[1]), w = el('div', 'two');
        for (const [v, t] of [[true, 'On'], [false, 'Off']]) { const b = button(t, () => { systems.set(id, v); library(true); }, 'pb' + (q[3] === v ? ' on' : '')); b.setAttribute('aria-pressed', q[3] === v); b.setAttribute('aria-label', `${q[1]}: ${t.toLowerCase()}`); w.append(b); } r.append(n, w); s.append(r); }
      const ready = (Array.isArray(m.try) ? m.try : m.try ? [m.try] : []).filter(t => Object.hasOwn(PE.Kinds, t.kind)); if (ready.length && !host.indoors) { const w = el('div', 'two'); for (const t of ready) w.append(button(`Place: ${PE.Kinds[t.kind].name}`, () => { llist.hidden = true; fresh(t.kind, t); }, 'pb')); s.append(w); } }
    for (const r of M.refused) { const e = el('div', 'setting sys mod no'), n = el('span', '', r.name || r.id); n.append(el('small', '', `Not loaded: ${r.why}.`)); e.dataset.module = r.id; e.append(n); s.append(e); }
  }
  // all(f): every thing's settings changed at once by f(list), as one step for the undo. What is open stays open.
  function all(f) { const o = was(), at = t && placed.list.indexOf(t); placed.load(f(o.things)); back.push(o); if (back.length > 40) back.shift(); if (mode === 'set') { t = placed.list[at]; if (t) sheet(); else stop(); } changed(); }
  function undo() { if (mode || !back.length) return; const o = back.pop(); if (host.shape) host.shape.back(o.size); placed.load(o.things); changed(); }

  // ----- A tap, not a drag, on a placed thing picks it.
  let tap = null;
  canvas.addEventListener('pointerdown', e => { if (!tap) tap = {id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), far: false}; });
  canvas.addEventListener('pointermove', e => { if (tap && tap.id === e.pointerId && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 9) tap.far = true; });
  canvas.addEventListener('pointercancel', e => { if (tap && tap.id === e.pointerId) tap = null; });
  canvas.addEventListener('pointerup', e => { const d = tap; if (!d || d.id !== e.pointerId) return; tap = null; if (d.far || performance.now() - d.at > 350 || mode === 'place' || you.car || host.scene || host.room || !mode && !can()) return; const h = placed.hit(e.clientX, e.clientY); if (h && h !== t && !(host.indoors && h === host.indoors.shell)) { if (mode) stop(); pick(h); } });
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!list.hidden) list.hidden = true; else if (!slist.hidden) slist.hidden = true; else if (!llist.hidden) llist.hidden = true; else if (mode && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) stop(); });

  // free(): the part of the screen the panel leaves: how much it takes off the right and off the bottom.
  const free = () => { const r = panel.getBoundingClientRect(); return view.W > view.H ? [view.W - r.left, 0] : [0, view.H - r.top]; };
  // focus(): the lens looks at what is being changed, in the middle of what the panel leaves; or a little ahead of you, while you walk a thing to its place.
  function focus() {
    if (!mode) return null; if (mode === 'place') { const l = host.lens(), r = placed.room(set), big = Math.max(r.x1 - r.x0, r.z1 - r.z0) > 5 ? 1.25 : 1; return {...l, d: l.d * big, x: (you.x + set.x) / 2, y: Math.max(you.y, -1.5) * .85, z: you.z + (set.z - you.z) / 3}; }
    const c = t.at ? t.at() : t.set, wide = view.W > view.H, seen = page === 'in' && t.building && t.has; if (seen) t.building.fade = 1; const o = {d: (wide ? 17 : 21) * view.k, pitch: seen || host.indoors ? 38 : 14}; if (seen) o.d *= 1.15; const [r, b] = free(), k = o.d / view.F, a = r / 2 * k; return {x: c.x + a * view.c, y: -Math.max(0, .7 * view.H - .74 * (view.H - b)) * k * (o.pitch > 20 ? 1.6 : 1), z: c.z - a * view.s, ...o};
  }
  // tick(dt): it swings round in front of you as you turn.
  function tick(dt) {
    if (mode !== 'place') return; const [x, z] = facing(), a = Math.atan2(way[1], way[0]); let d = Math.atan2(z, x) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = a + d * Math.min(1, dt * 12); way = Math.abs(d) < .02 ? [x, z] : [Math.cos(n), Math.sin(n)]; ahead();
  }
  function items() {
    if (!mode) return []; const s = mode === 'place' ? set : t.at ? {...t.set, x: t.at().x, z: t.at().z} : t.set, r = placed.room(s), top = placed.high(s), y = .02, pts = [[r.x0, y, r.z0], [r.x1, y, r.z0], [r.x1, y, r.z1], [r.x0, y, r.z1]];
    if (mode === 'set') return [{...r, y0: 0, y1: .03, stay: true, draw() { view.poly(pts, null, '#fffdf6', 6); view.poly(pts, null, '#386cb0', 3); }}];
    const c = why ? '#d8323c' : '#1f9a48', {g} = view; return [{...r, y0: 0, y1: top, stay: true, draw() {
      view.poly(pts, c + '77', c, 4); g.save(); g.globalAlpha *= .72; sketch(s.x, s.z); g.restore();
      const p = view.P(s.x, top + .7, s.z); if (!p) return; const R = 17; g.beginPath(); g.arc(p[0], p[1], R, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (const l of why ? [[[-6, -6], [6, 6]], [[6, -6], [-6, 6]]] : [[[-7, 0], [-2, 6], [8, -6]]]) l.forEach(([a, b], i) => i ? g.lineTo(p[0] + a, p[1] + b) : g.moveTo(p[0] + a, p[1] + b)); g.stroke();
    }}];
  }
  return {busy: () => mode === 'set' || !list.hidden || !slist.hidden || !llist.hidden || !!indoors && indoors.asking(), carry, shut: () => !list.hidden || !slist.hidden || !llist.hidden || !!indoors && indoors.asking(), focus, items, tick, menu, sysMenu, library, shelf, find, undo, all, undos: () => back.length, keep: () => { back.push(was()); }, drop: () => { back.pop(); }, forget: () => { back.length = 0; if (host.shape) host.shape.clear(); }, stop, pick, fresh, get mode() { return mode; }, get set() { return set; }, get why() { return why; }, get thing() { return t; }};
};
