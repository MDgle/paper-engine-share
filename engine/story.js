// PAPER ENGINE, story: the story's state, what a game remembers has happened. Switches are yes or no ("has the key", "met the mayor"), numbers count ("coins given", "wolves left"). The maker lists them
// for a world (level.story, shared by its areas), each with how it starts; while the game is played they change, and a saved game keeps where they stand. Events (the next part of the roadmap) read and change them;
// until then the Test environment can flip and count them by hand. Step 3 of the Paper Engine roadmap.
// A world's list: {switches: [{id, name, on, note}], numbers: [{id, name, value, note}]}; note: what it is for, in the maker's words. An id never changes once made (s1, s2, n1 ...), so a rename doesn't break what reads it; a name is what the maker sees.
// PE.Story.read(o): a list from outside made whole. PE.Story(host, list) gives host.story: {list, switches(), numbers(), is(key), set(key, on), flip(key), num(key), put(key, n), add(key, n), define(list),
// reset(), heard(fn)}: key is an id or a name (any case); heard(fn) calls fn(id, value) after each change. It keeps where things stand on the phone unless the world is being made (host.making).
// PE.StoryEdit({list, done(list)}): the maker's sheet for the list: add, rename, set how each starts, take away.
// PE.Story.example(): the list a world starts with when Story is turned on: each item says what it is for, and the
// Test environment's Story spot (test/yard.js) plays it: a chest, a keeper and a gate.
// PART needs: base; is: Switches and numbers
PE.Story = (host, list) => {
  const keep = host.keep, read = PE.Story.read; let L = read(list), now = {s: {}, n: {}}; const ears = [];
  // start(): every switch and number as the list says it starts, then what was kept, for those still on the list.
  function start() { const k = !host.making && keep && keep.get('story', null) || {}; now = {s: {}, n: {}}; for (const s of L.switches) now.s[s.id] = typeof (k.s || {})[s.id] === 'boolean' ? k.s[s.id] : s.on; for (const n of L.numbers) now.n[n.id] = Number.isFinite((k.n || {})[n.id]) ? k.n[n.id] : n.value; }
  const save = () => { if (!host.making && keep) keep.set('story', now); }, tell = (id, v) => { save(); for (const f of ears) f(id, v); };
  // find(key, kind): the id for a key, by id first, then by name without regard to case.
  const find = (key, kind) => { const l = kind === 's' ? L.switches : L.numbers, k = String(key); const q = l.find(x => x.id === k) || l.find(x => x.name.toLowerCase() === k.trim().toLowerCase()); return q ? q.id : null; };
  const api = {
    get list() { return L; },
    switches: () => L.switches.map(s => [s.id, s.name, now.s[s.id]]), numbers: () => L.numbers.map(n => [n.id, n.name, now.n[n.id]]),
    is: key => { const id = find(key, 's'); return id ? now.s[id] : false; },
    set(key, on) { const id = find(key, 's'); if (!id || now.s[id] === !!on) return; now.s[id] = !!on; tell(id, now.s[id]); },
    flip(key) { api.set(key, !api.is(key)); },
    num: key => { const id = find(key, 'n'); return id ? now.n[id] : 0; },
    put(key, v) { const id = find(key, 'n'); if (!id || !Number.isFinite(+v)) return; const x = PE.Story.clampN(+v); if (x === now.n[id]) return; now.n[id] = x; tell(id, x); },
    add(key, by) { api.put(key, api.num(key) + (+by || 0)); },
    // define(list): a new list from the maker; what still stands on it keeps its place, what is new starts as the list says.
    define(o) { const was = now; L = read(o); start(); for (const s of L.switches) if (s.id in was.s) now.s[s.id] = was.s[s.id]; for (const n of L.numbers) if (n.id in was.n) now.n[n.id] = was.n[n.id]; save(); },
    reset() { if (keep && !host.making) keep.set('story', null); start(); save(); },
    heard(f) { ears.push(f); }
  };
  start(); return host.story = api;
};
PE.Story.MAX = 40; PE.Story.clampN = v => Math.max(-99999, Math.min(99999, Math.round(v)));
PE.Story.read = o => {
  const name = (v, d) => String(typeof v === 'string' ? v : d).replace(/\s+/g, ' ').trim().slice(0, 30) || d, id = (v, p, i) => typeof v === 'string' && /^\w{1,12}$/.test(v) ? v : p + (i + 1), seen = new Set(), one = q => !seen.has(q.id) && seen.add(q.id);
  const l = o && typeof o === 'object' ? o : {}, sw = Array.isArray(l.switches) ? l.switches : [], nu = Array.isArray(l.numbers) ? l.numbers : [];
  const note = q => typeof q.note === 'string' && q.note.trim() ? {note: q.note.replace(/\s+/g, ' ').trim().slice(0, 140)} : {};
  return {switches: sw.filter(q => q && typeof q === 'object').slice(0, PE.Story.MAX).map((q, i) => ({id: id(q.id, 's', i), name: name(q.name, 'Switch ' + (i + 1)), on: q.on === true, ...note(q)})).filter(one),
    numbers: nu.filter(q => q && typeof q === 'object').slice(0, PE.Story.MAX).map((q, i) => ({id: id(q.id, 'n', i), name: name(q.name, 'Number ' + (i + 1)), value: Number.isFinite(q.value) ? PE.Story.clampN(q.value) : 0, ...note(q)})).filter(one)};
};
// The example: what the Test environment's Story spot plays, by these ids. Its names and words are Claude's placeholders.
PE.Story.example = () => PE.Story.read({switches: [{id: 's1', name: 'Found the key', on: false, note: 'Turns on when you open the chest. The gate stays shut while it is off and opens once it is on.'},
  {id: 's2', name: 'Met the keeper', on: false, note: 'Turns on the first time you talk to the keeper, who greets you another way after that.'}],
  numbers: [{id: 'n1', name: 'Talks with the keeper', value: 0, note: 'Goes up by 1 each time you talk to the keeper.'}]});
// StoryEdit({list, done}): a sheet over the screen. Each switch is its name, how it starts (On or Off) and Delete; each number its name, the number it starts at and Delete. Done hands back the list.
// A new one gets the next free id and a name the maker can change (Switch 3, Number 2: Claude's placeholders).
PE.StoryEdit = ({list, done}) => {
  const L = PE.Story.read(list), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'storyP'; document.body.append(p); const next = (l, pre) => { let i = 1; while (l.some(q => q.id === pre + i)) i++; return pre + i; };
  function draw() {
    const s = el('div', 'pane'), head = el('div', 'head'), y = p.firstChild ? p.firstChild.scrollTop : 0; head.append(el('h1', '', 'Switches and numbers'), button('Done', () => { p.remove(); done(PE.Story.read(L)); }, 'pb go')); s.append(head);
    s.append(el('p', 'hint', 'What the game remembers has happened. A switch is on or off; a number counts.'));
    s.append(el('p', 'hint', 'For example: the switch Found the key starts off. Opening a chest turns it on, and a gate opens only once it is on. The number Talks with the keeper goes up each time you talk to them. Try that example at the Story sign in the Test environment. In your own world, events (coming next) will turn switches on and off and count the numbers.'));
    for (const [title, l, pre, kind] of [['Switches', L.switches, 's', 'Switch'], ['Numbers', L.numbers, 'n', 'Number']]) {
      s.append(el('p', 'syshead', title)); if (!l.length) s.append(el('p', 'hint', 'None yet.'));
      for (const q of l) {
        const r = el('div', 'setting story'), n = el('input'); n.type = 'text'; n.maxLength = 30; n.value = q.name; n.id = 'story-' + q.id; n.setAttribute('aria-label', `${kind} name`); n.onchange = () => { q.name = n.value.replace(/\s+/g, ' ').trim().slice(0, 30) || q.name; n.value = q.name; };
        const w = el('div', 'two');
        if (pre === 's') for (const [v, t] of [[true, 'Starts on'], [false, 'Starts off']]) { const b = button(t, () => { q.on = v; draw(); }, 'pb' + (q.on === v ? ' on' : '')); b.setAttribute('aria-pressed', q.on === v); b.setAttribute('aria-label', `${q.name}: ${t.toLowerCase()}`); w.append(b); }
        else { const v = el('input'); v.type = 'number'; v.inputMode = 'numeric'; v.step = 1; v.value = q.value; v.setAttribute('aria-label', `${q.name}: starts at`); v.onchange = () => { q.value = Number.isFinite(+v.value) && v.value !== '' ? PE.Story.clampN(+v.value) : 0; v.value = q.value; }; w.append(v); }
        const x = button('Delete', () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Sure?'; return; } l.splice(l.indexOf(q), 1); draw(); }); x.setAttribute('aria-label', `Delete ${q.name}`); w.append(x);
        const d = el('input'); d.type = 'text'; d.maxLength = 140; d.value = q.note || ''; d.placeholder = 'What it is for'; d.className = 'note'; d.setAttribute('aria-label', `What ${q.name} is for`); d.onchange = () => { const v = d.value.replace(/\s+/g, ' ').trim().slice(0, 140); if (v) q.note = v; else delete q.note; };
        r.append(n, w, d); s.append(r);
      }
      if (l.length < PE.Story.MAX) { const a = button(`Add a ${kind.toLowerCase()}`, () => { const i = next(l, pre); l.push(pre === 's' ? {id: i, name: 'Switch ' + i.slice(1), on: false} : {id: i, name: 'Number ' + i.slice(1), value: 0}); draw(); const f = p.querySelector('#story-' + i); if (f) f.focus(); }); a.dataset.add = pre; s.append(a); }
    }
    p.replaceChildren(s); s.scrollTop = y;
  }
  draw(); return {el: p, close: () => p.remove()};
};
