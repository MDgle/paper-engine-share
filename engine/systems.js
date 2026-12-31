// PAPER ENGINE, systems: what a game can have besides things that stand in it: buttons on the screen, a map, getting tired. Each is a part of its own (engine/sys-*.js), switched on or off in the Systems menu, and a saved
// game holds only those that are on. PE.SYS.<id> = {name, says: what it is in a few words, section: where it stands in the Systems menu (PE.SYS_SECTIONS), example: what it does for a player, told as an example, make(host): what it is while it is on: {tick(dt), hud(dt), rows(): lines for the inventory: [[words, value, how full 0 to 1, colour]], acts(): what you can do there: [[words, fn, true if the inventory stays open]],
// tests: [[words, fn]] for trying it out, items(): what of it stands in the picture (as engine/placed.js has it), remove()}, each if wanted}. styles: [[id, words]]: the sorts of it there are, if whoever makes the game picks one; make(host, api, sort) is told which.
// PE.Systems(host) gives {on(id): what make gave, or null; set(id, yes, or which sort), is(id): which sort is on, or true or false, load({id: true or its sort}), tick(dt), hud(dt), rows(), acts(): buttons for the inventory, tests(), note(words): said at the top of the screen for a moment, tell(what, ...): the same said to each that listens for it (eat), panel(id, title, fill): a sheet that stops the world while it is open}. It is host.systems too.
// PART needs: base look; css: systems
PE.SYS = {};
// The Systems menu's sections, in order.
// A system says which it is in with section; one that says none is under Other. The names are Claude's placeholders.
PE.SYS_SECTIONS = [['screen', 'On the screen'], ['story', 'Story'], ['progress', 'Levels and progress'], ['combat', 'Combat and defeat'], ['work', 'Jobs and money'], ['wellbeing', 'Wellbeing'], ['people', 'People'], ['world', 'The world'], ['sound', 'Sound']];
PE.Systems = host => {
  const live = {}, sort = {}, each = f => { for (const k in live) f(live[k]); }, el = (t, c, s, f) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; if (f) e.onclick = f; return e; };
  function set(id, yes) { if (!Object.hasOwn(PE.SYS, id)) return; const l = PE.SYS[id].styles, to = !!yes && (l ? l.some(q => q[0] === yes) ? yes : l[0][0] : true); if (to === (sort[id] || false)) return; if (to && live[id]) set(id, false); if (to) { sort[id] = to; live[id] = PE.SYS[id].make(host, api, to); document.body.classList.add('has-' + id); } else { if (live[id].remove) live[id].remove(); delete live[id]; delete sort[id]; document.body.classList.remove('has-' + id); } }
  // panel(id, title, fill): open() shows it, with fill(body) making what is in it; the world waits until it is shut.
  function panel(id, title, fill) {
    const p = el('div', 'sysp'), b = el('div'), x = el('button', 'pb', 'Close', () => shut()), scene = {tick() {}, draw() {}, end: () => shut()}; p.id = id; p.hidden = true; p.append(el('h2', '', title), b, x); document.body.append(p);
    function shut() { p.hidden = true; if (host.scene === scene) host.scene = null; } const show = () => { b.replaceChildren(); fill(b, el, shut); };
    return {el: p, body: b, shut, show, open() { if (host.scene) return; host.scene = scene; if (host.pad) host.pad.clear(); p.hidden = false; show(); p.scrollTop = 0; }, remove() { shut(); p.remove(); }};
  }
  // note(words): the last thing said takes the place of the one before.
  const says = el('div'); let left = 0; says.id = 'note'; says.setAttribute('role', 'status'); says.hidden = true; document.body.append(says);
  const api = host.systems = {note(t) { says.textContent = t; says.hidden = false; left = 4; }, acts: () => Object.values(live).flatMap(s => s.acts ? s.acts() : []), on: id => live[id] || null, is: id => sort[id] || false, set, load(o) { for (const id in PE.SYS) set(id, o && o[id]); }, tick(dt) { each(s => s.tick && s.tick(dt)); }, hud(dt) { if (left > 0 && (left -= dt) <= 0) says.hidden = true; each(s => s.hud && s.hud(dt)); }, tell(what, ...a) { each(s => s[what] && s[what](...a)); }, rows: () => Object.values(live).flatMap(s => s.rows ? s.rows() : []), items: () => Object.values(live).flatMap(s => s.items ? s.items() : []), tests: () => Object.values(live).flatMap(s => s.tests || []), panel, el};
  return api;
};
