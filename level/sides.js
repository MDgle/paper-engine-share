// THE WORLDS kept on this phone. A world is what one saved game holds: areas joined by doors, and what counts for all of them. Areas are kept as {id: level} (engine/game.js calls one area a level); worlds as
// {id: {name, areas: [ids], start: the area a game begins in, open: the one last worked on, look, fronts, eyes, systems}}. Worlds(keep) gives {all, worlds}. Areas that belong to no world, as they were kept before there were
// worlds, are sorted into them: those joined by doors are one world, any other is a world of its own; its id is its first area's, so its tests come along.
window.Worlds = keep => {
  const get = k => { const l = keep.get(k, {}); return l && typeof l === 'object' && !Array.isArray(l) ? l : {}; }, all = get('levels'), worlds = get('worlds'), had = new Set(); for (const w of Object.values(worlds)) { w.areas = (w.areas || []).filter(k => all[k]); w.areas.forEach(k => had.add(k)); }
  for (const k in worlds) if (!worlds[k].areas.length) delete worlds[k]; const lost = Object.keys(all).filter(k => !had.has(k)), doors = k => (all[k].things || []).filter(t => t.kind === 'way' && all[t.to]).map(t => t.to), plain = (n, w) => String(n || w + ' 1').replace(/^Level (?=\d+$)/, w + ' ');
  for (const k of lost) { if (had.has(k)) continue; const l = [k]; had.add(k); for (let grew = true; grew;) { grew = false; for (const q of lost) if (!had.has(q) && (doors(q).some(t => l.includes(t)) || l.some(t => doors(t).includes(q)))) { l.push(q); had.add(q); grew = true; } }
    const a = all[k], open = keep.get('level', ''); worlds[k] = {name: plain(a.name, 'World'), areas: l, start: k, open: l.includes(open) ? open : k, look: a.look || null, fronts: a.fronts === true, eyes: a.eyes || false, systems: a.systems || {}}; l.forEach((q, i) => { if (/^Level \d+$/.test(all[q].name)) all[q].name = `Area ${i + 1}`; }); if (l.includes(open)) keep.set('world', k); }
  if (lost.length) { keep.set('levels', all); keep.set('worlds', worlds); } return {all, worlds};
};
// THE TWO SIDES of the work: a world, and the Test environment that belongs to it. Both pages load this. One button goes across at once and each side stays as you left it; every world has tests of its own.
// Sides({me, other, keep, shown(), sleep(on)}): me, other: 'level' or 'test'; shown(): this side has come into view, so look again at what is kept; sleep(on): stop while the other side is in view.
// It gives go(set): across, with a thing's settings to bring along if you like; brought(): the settings sent here, once; tests(id), keepTests(id, things), drop(id): the tests of a world; flag(id, k), setFlag(id, k, on): one of its choices about how it is seen: fronts (people and animals from in front and behind), eyes (the camera; 'pick': the player's choice).
window.Sides = ({me, other, keep, shown, sleep}) => {
  const all = () => { const t = keep.get('tests', {}); return t && typeof t === 'object' && !Array.isArray(t) ? t : {}; };
  function go(set) { if (set) keep.set('bring', {to: other, set}); if (PE.inside(me)) parent.postMessage({paper: other}, '*'); else location.href = `../${other}/index.html`; }
  function brought() { const b = keep.get('bring', null); if (!b || b.to !== me) return null; keep.set('bring', null); return b.set; }
  // Things tried out before there was any world ('hub') go to the first one that asks.
  function tests(id) { if (!id) return keep.get('hub', []); const t = all(); if (!t[id]) { t[id] = keep.get('hub', []); keep.set('tests', t); keep.set('hub', []); } return t[id]; }
  function keepTests(id, things) { if (!id) return keep.set('hub', things); const t = all(); t[id] = things; return keep.set('tests', t); }
  function drop(id) { const t = all(); delete t[id]; keep.set('tests', t); }
  const levels = () => window.Worlds(keep).worlds, flag = (id, k) => id && levels()[id] ? [true, 'pick', 'ahead', 'shoulder'].find(v => v === levels()[id][k]) || false : (v => [true, 'ahead', 'shoulder'].includes(v) && v)(keep.get(k, false));
  function setFlag(id, k, on) { const l = levels(); if (id && l[id]) { l[id][k] = on; keep.set('worlds', l); } else keep.set(k, on); }
  addEventListener('message', e => { if (e.source !== parent || !e.data) return; if (e.data.paper === 'show') { sleep(false); shown(); } if (e.data.paper === 'hide') sleep(true); });
  addEventListener('pageshow', e => { if (e.persisted) shown(); });
  return {go, brought, tests, keepTests, drop, flag, setFlag};
};
