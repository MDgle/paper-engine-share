// PAPER ENGINE, the pose maker: every animation a body plays in a list, shown as a sheet frame by frame, and the editor (engine/pose-editor.js) to change one or make your own. The list and what the game plays are engine/anims.js:
// Use in the game keeps an animation in this browser, played instead of the default (a weapon's for every weapon of its kind; a made weapon's own come from the weapon maker). Animations of your own, apart
// from the game's, are saved and copied below. Every label, size, colour and default here is a placeholder of Claude's (docs/DESIGN_NOTES.md, the pose maker).
window.PoseMaker = (() => {
  const $ = id => document.getElementById(id), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  const A = PE.Anims, Rig = PE.PoseRig, {Figure} = window.FF, people = PE.People({}), KEEP = 'pe-pose-anims', INK = '#1c1a26', base = PE.Poses.at('stand:0'), copy = v => JSON.parse(JSON.stringify(v));
  // held: what the figure holds; editing: the animation from the list being changed (null: one of your own); oldOf: its frames as they were; asking: the one Edit was tapped on.
  let held = 'short', W = PE.Weapon(held), editing = null, oldOf = null, asking = null;
  const shown = new Set(['body.stand', 'body.walk']), look = people.random({person: 'man'});
  const ed = PE.PoseEditor($('ed'), {weapon: W, weapons: true, people, onHold: w => { held = w ? w.id : ''; W = w; editing = null; oldOf = null; listing(); titled(); }});
  const items = () => A.list(W);
  // titled(): the editor's title and its buttons, keeping the frames: the animation being changed, with Use in the game and Back to the default; or Your own animation.
  function titled() { const it = editing; if (!it) return ed.load({frames: ed.frames, loops: true, title: 'Your own animation'});
    const acts = [['Use in the game', () => { A.setOwn(it, ed.frames); refresh(`${it.name} is used in the game now.`); }]];
    if (it.changed) acts.push(['Back to the default', () => { A.clear(it); oldOf = A.frames(it, W); refresh(`${it.name} is back to the default.`); ed.frames = oldOf; }]);
    ed.load({frames: ed.frames, old: oldOf, loops: it.loops, spin: it.key === 'roll', title: (it.kind === 'body' ? '' : W.name + ': ') + it.name + (it.changed ? ' (changed)' : ''), actions: acts}); }
  // refresh(words): the weapon made again (its kind's animations may have changed), the list, the sheet and the title again, words said.
  function refresh(words) { W = held ? PE.Weapon(held) : null; ed.weapon = W; if (editing) editing = items().find(i => i.id === editing.id) || null; listing(); titled(); $('usesaid').textContent = words || ''; }
  // ---- The list: grouped (the body's, the weapon's), each with a tick for the sheet and Edit. Show all ticks every one, Hide all none; Collapse folds the list away.
  function listing() { const box = $('alist'); box.textContent = ''; let group = null;
    for (const it of items()) { if (it.group !== group) { group = it.group; box.append(el('h3', '', group === 'Body' ? 'The body' : `Holding: ${group}`)); }
      const row = el('div', 'it'), lab = el('label'), tick = el('input'), b = el('button', '', 'Edit'); tick.type = 'checkbox'; tick.checked = shown.has(it.id); tick.onchange = () => { if (tick.checked) shown.add(it.id); else shown.delete(it.id); sheet(); };
      lab.append(tick, it.name); if (it.changed) lab.append(el('span', 'ch', 'Changed')); b.setAttribute('aria-label', 'Edit ' + it.name); b.onclick = () => ask(it); row.append(lab, b); box.append(row); }
    sheet(); }
  // thumb(c, pose): a small picture of a pose, turned as a roll is.
  function thumb(c, pose, w = 48, h = 64) { const d = Math.min(2, window.devicePixelRatio || 1), g = c.getContext('2d'), r = Rig.turnOf(pose), q = Rig.toQ(pose, base), dr = people.dress(look), l = Figure.side(q, dr.person, dr.wear, dr.body), steps = W ? W.steps(l, q).steps : l, k = h / 1350;
    c.width = w * d; c.height = h * d; g.setTransform(d * k, 0, 0, d * k, w * .4 * d, h * .95 * d); if (r.tip) { g.translate(0, -r.pivot - r.lift); g.rotate(r.tip); g.translate(0, r.pivot); } Figure.ink(g, steps, {line: 11, ink: INK, colors: {...dr.colors, ...(W ? W.colours : {})}}); }
  // sheet(): every ticked animation as a row of its key frames, as the game plays it now; tap a row's name to edit it.
  function sheet() { const box = $('sheet'); box.textContent = ''; for (const it of items()) { if (!shown.has(it.id)) continue; const row = el('div', 'srow'), head = el('div', 'row'), name = el('button', '', (it.kind === 'body' ? '' : W.name + ': ') + it.name), f = el('div', 'frames');
      name.setAttribute('aria-label', 'Edit ' + it.name); name.onclick = () => ask(it); head.append(name); row.append(head, f); for (const x of A.frames(it, W)) { const c = el('canvas'); f.append(c); thumb(c, x.pose); } box.append(row); } }
  // ask(item): Edit asks: change its frames, or start new from its first frame with all of them beside yours to look at.
  function ask(it) { asking = it; $('choose').hidden = false; $('chooseq').textContent = `${it.name}: change its frames, or start new with them beside yours to look at?`; $('adjust').focus(); }
  const begin = fresh => { const it = asking; asking = null; $('choose').hidden = true; if (!it) return; editing = it; oldOf = A.frames(it, W); ed.load({frames: fresh ? [copy(oldOf[0])] : copy(oldOf)}); titled();
    $('usesaid').textContent = ''; if ($('sec-edit').scrollIntoView) $('sec-edit').scrollIntoView({behavior: 'smooth'}); };
  $('adjust').onclick = () => begin(false); $('anew').onclick = () => begin(true); $('cancel').onclick = () => { asking = null; $('choose').hidden = true; };
  $('showall').onclick = () => { for (const it of items()) shown.add(it.id); listing(); }; $('hideall').onclick = () => { shown.clear(); listing(); };
  $('fold').onclick = () => { const open = $('alist').hidden; $('alist').hidden = !open; $('fold').textContent = open ? 'Collapse the list' : 'Open the list'; $('fold').setAttribute('aria-expanded', open); };
  // ---- Your own animations, in this browser: {name, frames, held}. At most 60.
  const list = () => { try { const l = JSON.parse(localStorage.getItem(KEEP) || '[]'); return Array.isArray(l) ? l : []; } catch (_) { return []; } };
  const keep = l => { try { localStorage.setItem(KEEP, JSON.stringify(l.slice(0, 60))); } catch (_) {} };
  const tell = (id, w) => { $(id).textContent = w; };
  function savedList() { const box = $('saved'); box.textContent = ''; for (const a of list()) { const r = el('div'), n = el('span', '', `${a.name} (${a.frames.length} frames)`), l = el('button', '', 'Load'), d = el('button', '', 'Delete');
      l.setAttribute('aria-label', 'Load ' + a.name); d.setAttribute('aria-label', 'Delete ' + a.name); l.onclick = () => use(a); d.onclick = () => { keep(list().filter(b => b.name !== a.name)); savedList(); tell('said', `Deleted ${a.name}.`); }; r.append(n, l, d); box.append(r); } }
  // use(a): frames from saved or pasted text, as one of your own (anything that isn't a pose left out).
  function use(a) { const f = A.readFrames(a.frames); if (!f) return tell('said2', 'There are no frames in that.'); editing = null; oldOf = null;
    if (a.held !== undefined && (a.held === '' || PE.Weapons[a.held])) { held = a.held; W = held ? PE.Weapon(held) : null; ed.weapon = W; listing(); } ed.load({frames: f}); titled(); $('name').value = a.name || ''; tell('said', `Loaded ${a.name || 'the frames'}.`); }
  $('save').onclick = () => { const name = $('name').value.trim() || 'My animation'; $('name').value = name; keep([{name, frames: A.tidy(ed.frames), held}, ...list().filter(b => b.name !== name)]); savedList(); tell('said', `Saved ${name}.`); };
  $('new').onclick = () => { editing = null; oldOf = null; ed.load({}); titled(); $('name').value = ''; };
  $('copy').onclick = () => { const t = JSON.stringify({name: $('name').value.trim(), held, frames: A.tidy(ed.frames), keys: Rig.keys(ed.frames)}); $('code').value = t; try { navigator.clipboard.writeText(t).then(() => tell('said2', 'Copied.'), () => tell('said2', 'The text is in the box.')); } catch (_) { tell('said2', 'The text is in the box.'); } };
  $('load').onclick = () => { try { use(JSON.parse($('code').value)); } catch (_) { tell('said2', 'That text is not a copied animation.'); } };
  savedList(); listing(); titled();
  // In the World editor: the world's own come in, with its weapons to hold; a world with none starts from your library's. Changes go to the world,
  // not the library, until Put these in my library; Bring in my library's copies the library's in (the library's where both have one). Use sends the world's back.
  if (/^(town|game)-figure$/.test(window.name)) {
    $('h1').hidden = true; $('about').textContent = 'This world\'s own animations: what plays in it, and goes with it when it is saved as a game. Use, above, gives them to the world.'; $('townrow').hidden = false;
    $('libin').onclick = () => { const n = A.libraryIn(); refresh(n ? `Brought in ${n} from your library.` : 'Your library has none yet.'); };
    $('libout').onclick = () => { const n = A.toLibrary(); refresh(n ? `Put ${n} in your library.` : 'This world has none of its own yet.'); };
    addEventListener('message', e => { if (e.source !== parent || !e.data) return;
      if (e.data.town === 'load') { let o = {}; try { o = JSON.parse(String(e.data.text)) || {}; } catch (_) {} for (const w of Array.isArray(o.weapons) ? o.weapons : []) if (w && typeof w.id === 'string') PE.WeaponAdd(w.id, w);
        A.world(o.anims || A.library); ed.rehold(); held = PE.Weapons[o.weapon] ? o.weapon : held; editing = null; oldOf = null; refresh(''); }
      if (e.data.town === 'use') parent.postMessage({figure: 'use', text: JSON.stringify({anims: A.own})}, '*'); });
    parent.postMessage({figure: 'ready'}, '*');
  }
  return {ed, items, get editing() { return editing; }, get W() { return W; }, shown, get frames() { return ed.frames; }, drawn: () => ed.drawn(), toScreen: q => ed.toScreen(q), get picked() { return ed.picked; }, get at() { return ed.at; }};
})();
