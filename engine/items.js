// PAPER ENGINE, items: things the player carries, which the maker lists for a world (roadmap step 5). Each item has a name, a picture, a note on what it is for, and maybe something that
// happens when it is used (an event, engine/events.js), and is used up or not. Events give and take them and ask whether you have one; one lying on the ground is an event that gives it (engine/kind-event.js).
// A world's list: [{id, name, look, note, used: used up when used, use: an event or null, slot: where it is worn as gear ('' if not), boost: the stat it adds to (engine/stats.js), by: how much}]. An id never changes once made (i1, i2 ...). What you carry: {id: how many}, kept on the phone unless the world is made.
// PE.Items.read(list), PE.Items.example(): the list a world starts with (a brass key, an apple, an old letter; Claude's placeholders). PE.Items(host) gives host.items: {list, count(key), has(key), give(key, n),
// take(key, n): false if there aren't enough, use(key, at), carried(): [[item, count]], define(list), reset()}; key is an id or a name. PE.Items.draw(view, look, x, z, k): an item's picture on the ground.
// PE.ItemEdit({list, story, done(list)}): the maker's sheet for the list.
// PART needs: base events; is: Items
PE.Items = host => {
  if (host.items) return host.items;
  const keep = host.keep, read = PE.Items.read; let L = read(host.level && host.level.items || host.itemList || PE.Items.example()), have = {};
  const start = () => { const k = !host.making && keep && keep.get('items', null) || {}; have = {}; for (const q of L) if (Number.isFinite(k[q.id]) && k[q.id] > 0) have[q.id] = Math.min(999, Math.round(k[q.id])); };
  const save = () => { if (!host.making && keep) keep.set('items', have); }, find = key => { const k = String(key), q = L.find(x => x.id === k) || L.find(x => x.name.toLowerCase() === k.trim().toLowerCase()); return q || null; };
  const api = {
    get list() { return L; }, find,
    count: key => { const q = find(key); return q ? have[q.id] || 0 : 0; }, has: key => api.count(key) > 0,
    give(key, n = 1) { const q = find(key); if (!q || n <= 0) return; have[q.id] = Math.min(999, (have[q.id] || 0) + Math.round(n)); save(); if (host.sfx) host.sfx('pickup'); },
    take(key, n = 1) { const q = find(key); if (!q || api.count(q.id) < n) return false; have[q.id] -= Math.round(n); if (have[q.id] <= 0) delete have[q.id]; save(); return true; },
    // use(key, at): its event happens, over at; used up, one goes first.
    use(key, at) { const q = find(key); if (!q || !api.has(q.id)) return; if (q.used) api.take(q.id, 1); if (q.use) PE.Events(host).run(q.use, at || {...host.you, high: 3}, q.name); },
    carried: () => L.filter(q => have[q.id]).map(q => [q, have[q.id]]),
    define(o) { L = read(o); const was = have; have = {}; for (const q of L) if (was[q.id]) have[q.id] = was[q.id]; save(); },
    reset() { have = {}; if (keep && !host.making) keep.set('items', null); }
  };
  start(); return host.items = api;
};
PE.Items.MAX = 40;
PE.Items.SLOTS = [['', 'Not worn'], ['hand', 'In the hand'], ['body', 'On the body'], ['head', 'On the head'], ['charm', 'A charm']];
PE.Items.LOOKS = [['key', 'A key'], ['coin', 'A coin'], ['apple', 'An apple'], ['bread', 'A loaf'], ['potion', 'A bottle'], ['gem', 'A gem'], ['letter', 'A letter'], ['box', 'A box'], ['sword', 'A sword'], ['armour', 'Armour'], ['helmet', 'A helmet'], ['charm', 'A charm']];
// GEAR: a ready-made item for each place gear is worn, by the stats example's ids (t1 Health, t2 Power, t3 Guard; engine/stats.js). Claude's placeholders.
PE.Items.GEAR = [
  {id: 'gsword', name: 'Iron sword', look: 'sword', slot: 'hand', boost: 't2', by: 2, note: 'Worn in the hand, it adds 2 to Power.'},
  {id: 'garmour', name: 'Leather armour', look: 'armour', slot: 'body', boost: 't1', by: 4, note: 'Worn on the body, it adds 4 to Health.'},
  {id: 'ghelmet', name: 'Helmet', look: 'helmet', slot: 'head', boost: 't3', by: 1, note: 'Worn on the head, it adds 1 to Guard.'},
  {id: 'gcharm', name: 'Lucky charm', look: 'charm', slot: 'charm', boost: 't3', by: 1, note: 'Worn as a charm, it adds 1 to Guard.'}];
PE.Items.read = o => {
  const seen = new Set(), l = Array.isArray(o) ? o : [];
  return l.filter(q => q && typeof q === 'object').slice(0, PE.Items.MAX).map((q, i) => ({id: typeof q.id === 'string' && /^\w{1,12}$/.test(q.id) ? q.id : 'i' + (i + 1), name: String(typeof q.name === 'string' ? q.name : 'Item ' + (i + 1)).replace(/\s+/g, ' ').trim().slice(0, 30) || 'Item ' + (i + 1),
    look: PE.Items.LOOKS.some(k => k[0] === q.look) ? q.look : 'box', used: q.used === true, ...(typeof q.note === 'string' && q.note.trim() ? {note: q.note.replace(/\s+/g, ' ').trim().slice(0, 140)} : {}), use: q.use && typeof q.use === 'object' ? PE.Events.read(q.use) : null, ...(PE.Items.SLOTS.some(s => s[0] && s[0] === q.slot) ? {slot: q.slot, boost: typeof q.boost === 'string' && /^\w{1,12}$/.test(q.boost) ? q.boost : '', by: Number.isFinite(+q.by) ? PE.clamp(Math.round(+q.by), -999, 999) : 1} : {})}))
    .filter(q => !seen.has(q.id) && seen.add(q.id));
};
PE.Items.example = () => PE.Items.read([
  {id: 'i1', name: 'Brass key', look: 'key', note: 'The chest gives it. Something to keep, not used up.'},
  {id: 'i2', name: 'Apple', look: 'apple', used: true, note: 'Lies on the ground; used, it is eaten and heals 3.', use: {then: [{do: 'heal', n: 3}, {do: 'say', text: 'Crunchy. That hit the spot.'}]}},
  {id: 'i3', name: 'Old letter', look: 'letter', note: 'Read it as often as you like.', use: {then: [{do: 'say', text: 'Dear traveller,\nthe key is in the chest by the gate.'}]}}]);
// ICONS, icon(look): the same pictures flat, for the Inventory and the Items list. Drawn on a 24 by 24 grid.
PE.Items.ICONS = {
  key: '<circle cx="7" cy="12" r="4" fill="none" stroke="#c49a26" stroke-width="2.5"/><path d="M11 12h10M17 12v4M20 12v3" stroke="#d9b23a" stroke-width="2.5"/>',
  coin: '<circle cx="12" cy="12" r="8" fill="#e0b83c" stroke="#a8862a" stroke-width="1.5"/><path d="M12 8v8" stroke="#a8862a" stroke-width="1.5"/>',
  apple: '<circle cx="12" cy="14" r="7" fill="#c8342c"/><path d="M12 7V4" stroke="#5a3a20" stroke-width="2"/><path d="M13 6c2-2 4-2 5-1-1 2-3 2-5 1z" fill="#4f8f3a"/>',
  bread: '<rect x="3" y="9" width="18" height="9" rx="4" fill="#c98c4a"/><path d="M8 11l-1 4M12 11l-1 4M16 11l-1 4" stroke="#a86d34" stroke-width="1.5"/>',
  potion: '<rect x="10" y="3" width="4" height="5" fill="#8a6a48"/><circle cx="12" cy="15" r="6" fill="#4a7ad0"/>',
  gem: '<path d="M6 9l3-4h6l3 4-6 11z" fill="#8e5ad6"/><path d="M6 9h12" stroke="#b48af0" stroke-width="1.5"/>',
  letter: '<rect x="3" y="6" width="18" height="13" rx="1" fill="#f4efe2" stroke="#8a8072"/><path d="M3 7l9 6 9-6" fill="none" stroke="#8a8072"/><circle cx="12" cy="13" r="1.8" fill="#c8342c"/>',
  box: '<rect x="4" y="6" width="16" height="14" rx="1" fill="#a87a4a"/><path d="M4 10h16" stroke="#7a5432" stroke-width="1.5"/>',
  sword: '<path d="M18 3l3 0 0 3-10 10-3-3z" fill="#c9ccd2" stroke="#7d828a"/><path d="M6 13l5 5M5 17l2 2" stroke="#5a3a20" stroke-width="2.5"/>',
  armour: '<path d="M6 4l3 2h6l3-2 3 4-3 3v9H6v-9L3 8z" fill="#8a5a32" stroke="#6b4426"/>',
  helmet: '<path d="M4 16a8 8 0 0 1 16 0z" fill="#b8bec6" stroke="#7d828a"/><rect x="3" y="15" width="18" height="3" fill="#9aa0a8"/>',
  charm: '<path d="M12 3v5" stroke="#8a6a48" stroke-width="1.5"/><circle cx="12" cy="14" r="6" fill="#e0b83c" stroke="#a8862a"/><circle cx="12" cy="14" r="2.5" fill="#c8342c"/>'};
PE.Items.icon = (look, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" class="itemIcon">${PE.Items.ICONS[look] || PE.Items.ICONS.box}</svg>`;
// draw(view, look, x, z, k): a small picture lying on the ground, k as big (1 = about a foot).
PE.Items.draw = (view, look, x, z, k = 1) => {
  const b = (a, c, y0, y1, col, dx = 0) => view.box({x0: x + dx - a * k, x1: x + dx + a * k, z0: z - c * k, z1: z + c * k, y0: y0 * k, y1: y1 * k}, col);
  if (look === 'key') { b(.28, .05, 0, .08, '#d9b23a'); b(.1, .1, 0, .1, '#c49a26', -.3); b(.04, .08, 0, .08, '#d9b23a', .24); }
  else if (look === 'coin') b(.14, .14, 0, .05, '#e0b83c');
  else if (look === 'apple') { b(.16, .16, 0, .3, '#c8342c'); b(.03, .03, .3, .4, '#5a3a20'); b(.06, .02, .34, .38, '#4f8f3a', .06); }
  else if (look === 'bread') { b(.3, .14, 0, .22, '#c98c4a'); b(.26, .1, .22, .26, '#a86d34'); }
  else if (look === 'potion') { b(.1, .1, 0, .34, '#4a7ad0'); b(.04, .04, .34, .46, '#8a6a48'); }
  else if (look === 'gem') { b(.12, .12, 0, .14, '#8e5ad6'); b(.07, .07, .14, .22, '#b48af0'); }
  else if (look === 'letter') { b(.22, .16, 0, .02, '#f4efe2'); b(.05, .05, .02, .03, '#c8342c'); }
  else if (look === 'sword') { b(.5, .05, .02, .08, '#c9ccd2', .2); b(.05, .18, .02, .1, '#8a6a48', -.32); b(.12, .04, .02, .08, '#5a3a20', -.44); }
  else if (look === 'armour') { b(.26, .16, 0, .5, '#8a5a32'); b(.32, .14, .36, .5, '#6b4426'); }
  else if (look === 'helmet') { b(.22, .22, 0, .2, '#9aa0a8'); b(.16, .16, .2, .32, '#b8bec6'); }
  else if (look === 'charm') { b(.1, .1, 0, .08, '#e0b83c'); b(.04, .04, .08, .12, '#c8342c'); }
  else b(.2, .2, 0, .4, '#a87a4a');
};
// ItemEdit({list, story, done}): a sheet over the screen: each item its name, picture, whether using it uses it up, what it is for, what happens when it is used (the events sheet), Up and Delete.
PE.ItemEdit = ({list, story, items, stats, done}) => {
  const L = PE.Items.read(list), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'itemP'; document.body.append(p); const St = () => PE.Stats && PE.Stats.read(stats && stats() || PE.Stats.example()).list || []; const next = () => { let i = 1; while (L.some(q => q.id === 'i' + i)) i++; return 'i' + i; };
  function draw() {
    const y = p.firstChild ? p.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', 'Items'), button('Done', () => { p.remove(); done(PE.Items.read(L)); }, 'pb go')); s.append(head);
    s.append(el('p', 'hint', 'What the player can carry. For example, the Apple lies on the ground; picking it up puts it in the inventory, and using it there eats it and says "Crunchy." The Brass key comes from a chest and is kept. Events can give, take and ask for any item. An item can also be worn as gear, adding to a stat (Levels and stats). Try the example at the Story sign in the Test environment.'));
    if (!L.length) s.append(el('p', 'hint', 'None yet.'));
    L.forEach((q, i) => {
      const r = el('div', 'setting story'), n = el('input'); n.type = 'text'; n.maxLength = 30; n.value = q.name; n.id = 'item-' + q.id; n.setAttribute('aria-label', 'Item name'); n.onchange = () => { q.name = n.value.replace(/\s+/g, ' ').trim().slice(0, 30) || q.name; n.value = q.name; };
      const w = el('div', 'two'), lk = el('select'), pic = el('span', 'itemPic'); pic.innerHTML = PE.Items.icon(q.look); w.append(pic); lk.setAttribute('aria-label', `${q.name}: picture`); for (const [k, t] of PE.Items.LOOKS) { const o = el('option', '', t); o.value = k; o.selected = k === q.look; lk.append(o); } lk.onchange = () => { q.look = lk.value; pic.innerHTML = PE.Items.icon(q.look); }; w.append(lk);
      for (const [v, t] of [[true, 'Used up'], [false, 'Kept']]) { const b = button(t, () => { q.used = v; draw(); }, 'pb' + (q.used === v ? ' on' : '')); b.setAttribute('aria-pressed', q.used === v); b.setAttribute('aria-label', `${q.name}: ${t.toLowerCase()} when used`); w.append(b); }
      const d = el('input'); d.type = 'text'; d.maxLength = 140; d.value = q.note || ''; d.placeholder = 'What it is for'; d.className = 'note'; d.setAttribute('aria-label', `What ${q.name} is for`); d.onchange = () => { const v = d.value.replace(/\s+/g, ' ').trim().slice(0, 140); if (v) q.note = v; else delete q.note; };
      const u = el('div', 'two'); u.append(el('small', '', q.use ? 'When used: ' + PE.Events.says(q.use, story && story() || null) : 'Nothing happens when used'), button('When used', () => PE.EventEdit({event: q.use || {}, list: story && story() || null, items: () => L, done(e) { q.use = e.then.length || e.else.length ? e : null; draw(); }})));
      if (i) u.append(button('Up', () => { [L[i - 1], L[i]] = [L[i], L[i - 1]]; draw(); }));
      const x = button('Delete', () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Sure?'; return; } L.splice(i, 1); draw(); }); x.setAttribute('aria-label', `Delete ${q.name}`); u.append(x);
      const g = el('div', 'two'), sl = el('select'); sl.setAttribute('aria-label', `${q.name}: worn`); for (const [k, t] of PE.Items.SLOTS) { const o = el('option', '', t); o.value = k; o.selected = k === (q.slot || ''); sl.append(o); } sl.onchange = () => { if (sl.value) { q.slot = sl.value; q.boost = q.boost || (St()[0] || {}).id || ''; q.by = q.by ?? 1; } else { delete q.slot; delete q.boost; delete q.by; } draw(); }; g.append(sl);
      if (q.slot) { const b = el('select'); b.setAttribute('aria-label', `${q.name}: adds to`); for (const t of St()) { const o = el('option', '', 'Adds to ' + t.name); o.value = t.id; o.selected = t.id === q.boost; b.append(o); } b.onchange = () => { q.boost = b.value; }; const by = el('input'); by.type = 'number'; by.step = 1; by.value = q.by; by.setAttribute('aria-label', `${q.name}: adds how much`); by.onchange = () => { q.by = Math.round(+by.value) || 0; }; g.append(b, by); }
      r.append(n, w, d, u, g); s.append(r);
    });
    const ready = PE.Items.GEAR.filter(g => !L.some(q => q.id === g.id)); if (ready.length && L.length < PE.Items.MAX) { s.append(el('p', 'syshead', 'Ready-made gear')); const w = el('div', 'grid'); for (const g of ready) { const b = button('Add ' + g.name, () => { L.push(PE.Items.read([g])[0]); draw(); }); b.dataset.gear = g.id; w.append(b); } s.append(w); }
    if (L.length < PE.Items.MAX) { const a = button('Add an item', () => { const id = next(); L.push({id, name: 'Item ' + id.slice(1), look: 'box', used: false, use: null}); draw(); const f = p.querySelector('#item-' + id); if (f) f.focus(); }); a.dataset.add = 'item'; s.append(a); }
    p.replaceChildren(s); s.scrollTop = y;
  }
  draw(); return {el: p, close: () => p.remove()};
};
