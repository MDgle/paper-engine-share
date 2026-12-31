// PAPER ENGINE, stats: levels and stats (roadmap step 9). Experience comes from events (the step Give experience; an enemy's ready-made loot gives 10), and
// enough of it is a level up. Each stat starts at an amount and grows by an amount every level, and does one thing: adds to your health, adds to every blow you land (power), takes off every blow you take
// (guard), or nothing yet (for events to check later). Gear adds to stats: an item can be worn in a slot and add to one stat (engine/items.js); one item per slot.
// A world's rules: level.stats (the Test environment's host.statRules): {first: experience for level 2, more: how much more each level after, top: the highest level, list: [{id, name, start, grow, does}]}.
// Kept by the game: {xp, level, worn: {slot: item id}}. PE.Stats.read(o), PE.Stats.example(): Health (10, +2, health), Power (1, +1, power), Guard (0, +1, guard); 20 for level 2, 10 more each level, top 20
// (Claude's placeholders). PE.Stats(host) gives host.stats: {rules, level, xp, need(): experience to the next level, value(id or name), boost(does): what the stats add to it, gain(n): experience, said when a
// level comes, wear(item id), off(slot), worn(), define(rules), reset()}. PE.StatsEdit({rules, done(rules)}): the maker's sheet.
// PART needs: base; is: Levels and stats
PE.Stats = host => {
  if (host.stats) return host.stats;
  const keep = host.keep; let R = PE.Stats.read(host.level && host.level.stats || host.statRules || PE.Stats.example()), xp = 0, level = 1, worn = {};
  const start = () => { const k = !host.making && keep && keep.get('stats', null) || {}; xp = Math.max(0, Math.round(+k.xp || 0)); level = PE.clamp(Math.round(+k.level || 1), 1, R.top); worn = k.worn && typeof k.worn === 'object' ? {...k.worn} : {}; };
  const save = () => { if (!host.making && keep) keep.set('stats', {xp, level, worn}); }, find = key => { const k = String(key || ''); return R.list.find(q => q.id === k) || R.list.find(q => q.name.toLowerCase() === k.trim().toLowerCase()) || null; };
  // gear(id): what the worn items add to a stat.
  const gear = id => { const I = host.items; let n = 0; for (const s in worn) { const q = I && I.find(worn[s]); if (q && q.boost === id && I.has(q.id)) n += q.by || 0; } return n; };
  const api = {
    get rules() { return R; }, get level() { return level; }, get xp() { return xp; },
    need: () => level >= R.top ? 0 : R.first + R.more * (level - 1),
    value: key => { const q = find(key); return q ? q.start + q.grow * (level - 1) + gear(q.id) : 0; },
    boost: does => R.list.filter(q => q.does === does).reduce((n, q) => n + api.value(q.id), 0),
    gain(n) { n = Math.round(+n || 0); if (n <= 0) return; xp += n; let up = 0; while (level < R.top && xp >= api.need()) { xp -= api.need(); level++; up++; } if (level >= R.top) xp = 0; save(); if (up && host.systems) host.systems.note(`Level up! Level ${level}`); if (up && host.sfx) host.sfx('levelup'); return up; },
    wear(id) { const I = host.items, q = I && I.find(id); if (!q || !q.slot || !I.has(q.id)) return false; worn[q.slot] = q.id; save(); return true; },
    off(slot) { delete worn[slot]; save(); }, worn: () => ({...worn}),
    define(o) { R = PE.Stats.read(o); level = Math.min(level, R.top); save(); },
    reset() { xp = 0; level = 1; worn = {}; if (keep && !host.making) keep.set('stats', null); }
  };
  start(); return host.stats = api;
};
PE.Stats.DOES = [['health', 'Adds to health'], ['power', 'Adds to every blow'], ['guard', 'Takes off every blow you take'], ['none', 'Nothing yet']];
PE.Stats.read = o => {
  const r = o && typeof o === 'object' ? o : {}, n = (v, a, b, d) => Number.isFinite(+v) && v !== '' && v != null ? PE.clamp(Math.round(+v), a, b) : d, seen = new Set();
  return {first: n(r.first, 1, 99999, 20), more: n(r.more, 0, 99999, 10), top: n(r.top, 2, 99, 20),
    list: (Array.isArray(r.list) ? r.list : []).filter(q => q && typeof q === 'object').slice(0, 8).map((q, i) => ({id: typeof q.id === 'string' && /^\w{1,12}$/.test(q.id) ? q.id : 't' + (i + 1), name: String(typeof q.name === 'string' ? q.name : '').replace(/\s+/g, ' ').trim().slice(0, 20) || 'Stat ' + (i + 1),
      start: n(q.start, -999, 9999, 0), grow: n(q.grow, -99, 999, 0), does: PE.Stats.DOES.some(d => d[0] === q.does) ? q.does : 'none'})).filter(q => !seen.has(q.id) && seen.add(q.id))};
};
PE.Stats.example = () => PE.Stats.read({first: 20, more: 10, top: 20, list: [{id: 't1', name: 'Health', start: 10, grow: 2, does: 'health'}, {id: 't2', name: 'Power', start: 1, grow: 1, does: 'power'}, {id: 't3', name: 'Guard', start: 0, grow: 1, does: 'guard'}]});
// StatsEdit({rules, done}): how much experience a level takes, the highest level, and each stat: its name, where it starts, how much it grows a level, and what it does.
PE.StatsEdit = ({rules, done}) => {
  const R = PE.Stats.read(rules), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'statsP'; document.body.append(p);
  const num = (v, f, label, id) => { const i = el('input'); i.type = 'number'; i.inputMode = 'numeric'; i.step = 1; i.value = v; if (id) i.id = id; i.setAttribute('aria-label', label); i.onchange = () => f(+i.value); return i; };
  const row = (words, input) => { const r = el('div', 'setting'); r.append(el('span', '', words), input); return r; };
  function draw() {
    const y = p.firstChild ? p.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', 'Levels and stats'), button('Done', () => { p.remove(); done(PE.Stats.read(R)); }, 'pb go')); s.append(head);
    s.append(el('p', 'hint', 'Experience comes from events, like the 10 an enemy drops, and enough of it is a level up. For example, Health starts at 10 and grows 2 a level, and adds to your health in a fight; Power adds to every blow you land; Guard takes off every blow you take. Items worn as gear add to a stat too. Try it on the enemy by the Combat sign in the Test environment.'));
    s.append(row('Experience for level 2', num(R.first, v => { R.first = v; }, 'Experience for level 2', 'stats-first')), row('More for each level after', num(R.more, v => { R.more = v; }, 'More experience each level')), row('Highest level', num(R.top, v => { R.top = v; }, 'Highest level')));
    R.list.forEach((q, i) => {
      const r = el('div', 'setting story'), n = el('input'); n.type = 'text'; n.maxLength = 20; n.value = q.name; n.id = 'stat-' + q.id; n.setAttribute('aria-label', 'Stat name'); n.onchange = () => { q.name = n.value.replace(/\s+/g, ' ').trim().slice(0, 20) || q.name; n.value = q.name; };
      const w = el('div', 'two'); w.append(el('small', '', 'Starts'), num(q.start, v => { q.start = v; }, `${q.name}: starts at`), el('small', '', 'grows'), num(q.grow, v => { q.grow = v; }, `${q.name}: grows each level`));
      const d = el('select'); d.setAttribute('aria-label', `${q.name}: does`); for (const [k, t] of PE.Stats.DOES) { const o = el('option', '', t); o.value = k; o.selected = k === q.does; d.append(o); } d.onchange = () => { q.does = d.value; };
      const x = button('Delete', () => { R.list.splice(i, 1); draw(); }); x.setAttribute('aria-label', `Delete ${q.name}`);
      r.append(n, w, d, x); s.append(r);
    });
    if (R.list.length < 8) { const a = button('Add a stat', () => { let k = 1; while (R.list.some(q => q.id === 't' + k)) k++; R.list.push({id: 't' + k, name: 'Stat ' + k, start: 0, grow: 1, does: 'none'}); draw(); }); a.dataset.add = 'stat'; s.append(a); }
    p.replaceChildren(s); s.scrollTop = y;
  }
  draw(); return {el: p, close: () => p.remove()};
};
