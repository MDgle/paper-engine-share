// PAPER ENGINE, title: a made game's title screen, its save slots and its endings (roadmap step 12).
// With Title screen on (engine/sys-title.js), a saved game opens on its title (the world's name, a line under it) with Continue, New game and Load game, before the game itself starts; each save slot
// is its own game, kept apart on the phone (prefix + 's' + n + '-'); the slots' list (prefix + 'slots-') says when each was last played and whether it was finished. An event's End the game step
// (engine/events.js) shows an ending: The End, the event's words, and Play again or Back to the title. The slots work like a profile list (a list, a name for each, delete with a check).
// The settings: level.title (the Test environment's host.titleRules): {name: '' (the world's name), under, slots: 1 to 5}. PE.Title.read(o), PE.Title.example(): Claude's placeholders.
// PE.Title.boot({level, prefix, play(keep)}): shows the title, then plays the slot picked. PE.Title.show({rules, name, slots, pick(n, fresh), preview}): the screen itself; preview: nothing is kept
// (the editor and the Test environment). PE.Title.end(host, words): the ending screen. PE.Title.saved: true in a saved game (engine/save.js); slot: the slot being played, with Title screen on. PE.TitleEdit({rules, done}): the maker's sheet.
// PART needs: base systems; is: Title screen and endings
PE.Title = {
  read(o) { const r = o && typeof o === 'object' ? o : {}, line = (v, n) => String(typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim().slice(0, n);
    return {name: line(r.name, 40), under: line(r.under, 80), slots: Number.isFinite(+r.slots) && r.slots !== '' && r.slots != null ? Math.max(1, Math.min(5, Math.round(+r.slots))) : 3}; },
  example: () => ({name: '', under: 'A small adventure', slots: 3}),
  // when(t): a time a slot was last played, in words.
  when: t => { try { return new Date(t).toLocaleString(undefined, {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}); } catch (_) { return ''; } },
  // show(...): the title screen over everything. slots: [{n, at, ended}] (at: when last played; none: empty). pick(n, fresh): play slot n, fresh = start it over.
  show({rules, name, slots, pick, preview}) {
    const R = PE.Title.read(rules), el = (t, c, s, f) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; if (f) { e.type = 'button'; e.onclick = f; } return e; };
    const p = el('div', 'title'); p.id = 'titleP'; document.body.append(p); const close = () => p.remove(), go = (n, fresh) => { close(); pick(n, fresh); };
    const all = () => Array.from({length: R.slots}, (_, i) => slots.find(s => s.n === i + 1) || {n: i + 1}), last = () => all().filter(s => s.at && !s.ended).sort((a, b) => b.at - a.at)[0];
    const head = () => { p.replaceChildren(el('h1', '', R.name || name || 'A Paper Engine game')); if (R.under) p.append(el('p', 'under', R.under)); const m = el('div', 'menu'); p.append(m); return m; };
    const row = s => s.at ? `Slot ${s.n} · ${s.ended ? 'Finished' : PE.Title.when(s.at)}` : `Slot ${s.n} · Empty`;
    function main() { const m = head(), c = last(); if (c) m.append(el('button', 'pb go', 'Continue', () => go(c.n, false)));
      m.append(el('button', 'pb' + (c ? '' : ' go'), 'New game', () => { const e = all().find(s => !s.at); if (e) go(e.n, true); else load(true); }));
      if (all().some(s => s.at)) m.append(el('button', 'pb', 'Load game', () => load(false))); if (preview) p.append(el('p', 'note', 'A look at the title screen: in a saved game, each slot keeps its own game.'), el('button', 'pb', 'Close', close)); }
    // load(over): the slots; over: every slot is full, so New game asks which to start over.
    function load(over) { const m = head(); m.append(el('p', 'note', over ? 'Every slot is in use. Pick one to start over.' : 'Pick a game to carry on.'));
      for (const s of all()) { const r = el('div', 'slot'); r.append(el('button', 'pb', row(s), () => over || !s.at ? go(s.n, true) : s.ended ? sure(s, 'Play this slot again from the start?') : go(s.n, false)));
        if (s.at && !over) r.append(el('button', 'pb', 'Delete', () => sure(s, `Delete slot ${s.n}? Its game is gone for good.`, true))); m.append(r); }
      m.append(el('button', 'pb', 'Back', main)); }
    // sure(s, words, gone): a check before a slot is started over or deleted.
    function sure(s, words, gone) { const m = head(); m.append(el('p', 'note', words), el('button', 'pb go', gone ? 'Delete' : 'Start over', () => { if (gone) { pick(s.n, 'delete'); s.at = 0; s.ended = false; load(false); } else go(s.n, true); }), el('button', 'pb', 'Back', () => load(false))); }
    main(); return {el: p, close};
  },
  // boot({level, prefix, play}): a saved game's start (engine/save.js).
  boot({level, prefix, play}) {
    const list = PE.Keep(prefix + 'slots-'), slots = () => list.get('list', []), keep = n => PE.Keep(prefix + 's' + n + '-'), note = (n, o) => list.set('list', [...slots().filter(s => s.n !== n), ...o ? [{n, ...o}] : []]);
    PE.Title.ends = n => note(n, {at: Date.now(), ended: true}); PE.Title.again = n => list.set('again', n);
    // Play again on an ending: the page loads afresh and goes straight into that slot, started over.
    const a = list.get('again', 0); if (a) { list.set('again', 0); const k = keep(a); k.clear(); note(a, {at: Date.now(), ended: false}); PE.Title.slot = a; return play(k); }
    PE.Title.show({rules: level.title, name: level.world || level.name, slots: slots(), pick(n, fresh) { const k = keep(n); if (fresh) k.clear(); if (fresh === 'delete') return note(n, null);
      note(n, {at: Date.now(), ended: false}); PE.Title.slot = n; list.set('last', n); play(k); }});
  },
  // end(host, words): the ending. In a saved game Play again starts the slot over and Back to the title opens the title again (each by loading the page afresh); anywhere else they only close it.
  end(host, words) {
    if (document.getElementById('endP')) return; const el = (t, c, s, f) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; if (f) { e.type = 'button'; e.onclick = f; } return e; };
    const saved = !!PE.Title.saved && !host.making, p = el('div', 'title end'); p.id = 'endP'; if (host.sfx) host.sfx('end'); if (saved && PE.Title.slot != null && PE.Title.ends) PE.Title.ends(PE.Title.slot); if (host.freeze) host.freeze(true);
    const done = again => { p.remove(); if (host.freeze) host.freeze(false); if (saved) { if (again) { if (PE.Title.slot != null && PE.Title.again) PE.Title.again(PE.Title.slot); else if (host.keep && host.keep.clear) host.keep.clear(); } location.reload(); } };
    p.append(el('h1', '', 'The End')); for (const l of String(words || '').split('\n').map(s => s.trim()).filter(Boolean)) p.append(el('p', 'under', l));
    const m = el('div', 'menu'); m.append(el('button', 'pb go', 'Play again', () => done(true)), el('button', 'pb', 'Back to the title', () => done(false))); p.append(m);
    if (!saved) p.append(el('p', 'note', 'In a saved game, Play again starts this slot over and Back to the title opens the title screen.')); document.body.append(p);
  }
};
// craft(host, which, rules, done(rules)): what the Systems menu's three buttons do (engine/sys-title.js): 'title' the maker's sheet, 'look' the title screen as a look (nothing is kept; a slot under way
// and a finished one to show the list), 'ending' an ending as an End the game step shows it.
PE.Title.craft = (host, which, rules, done) => {
  if (which === 'ending') return PE.Title.end(host, 'The gate is open, and the keeper waves you through.\nThanks for playing.');
  if (which === 'look') return PE.Title.show({rules, name: host.level && (host.level.world || host.level.name) || 'Paper Engine test', slots: [{n: 1, at: Date.now() - 3600e3}, {n: 2, at: Date.now() - 86400e3, ended: true}], preview: true,
    pick: (n, fresh) => host.systems && host.systems.note && host.systems.note(fresh === 'delete' ? `In a saved game, slot ${n} is deleted` : `In a saved game, slot ${n} ${fresh ? 'starts over' : 'carries on'}`)});
  return PE.TitleEdit({rules, done});
};
// TitleEdit({rules, done}): the maker's sheet: the name on the title, the line under it, and how many save slots.
PE.TitleEdit = ({rules, done}) => {
  const R = PE.Title.read(rules), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'titleE'; document.body.append(p); const s = el('div', 'pane'), head = el('div', 'head');
  const text = (v, n, f, label, hint) => { const i = el('input'); i.type = 'text'; i.maxLength = n; i.value = v; i.placeholder = hint; i.setAttribute('aria-label', label); i.onchange = () => f(i.value); return i; };
  const row = (words, input) => { const r = el('div', 'setting'); r.append(el('span', '', words), input); return r; };
  const slots = el('select'); slots.setAttribute('aria-label', 'Save slots'); for (let n = 1; n <= 5; n++) { const o = el('option', '', String(n)); o.value = n; o.selected = n === R.slots; slots.append(o); } slots.onchange = () => { R.slots = +slots.value; };
  head.append(el('h1', '', 'Title screen'), button('Done', () => { p.remove(); done(PE.Title.read(R)); }, 'pb go')); s.append(head);
  s.append(el('p', 'hint', 'A saved game opens on this screen: Continue, New game and Load game. Each save slot keeps its own game. An event\'s End the game step shows The End with its words, then Play again or Back to the title.'),
    row('Name on the title', text(R.name, 40, v => { R.name = v; }, 'Name on the title', 'The world\'s name')), row('The line under it', text(R.under, 80, v => { R.under = v; }, 'The line under it', 'Nothing')), row('Save slots', slots),
    button('See the title screen', () => PE.Title.show({rules: R, name: '', slots: [{n: 1, at: Date.now() - 3600e3}], preview: true, pick() {}})));
  p.append(s); return {el: p, close: () => p.remove()};
};
