// PAPER ENGINE, outfits: which kinds of outfit the people of a place wear. A level has a list of them (level.outfits), and a street may have its own (its setting dress), which counts for whoever stands along it.
// An empty list says nothing: a street goes by its level, and a level without one has everyday clothes. The kinds are Paper Figure's own (OUTFITS). It only dresses people while a level is made: each one's look is kept with them.
// PART needs: figure base people placed; is: Outfit types for a level and its streets
PE.Outfits = (() => {
  const {OUTFITS, EVERYDAY} = window.FF.Looks, ids = Object.keys(OUTFITS), NEAR = 14, WORN = ['top', 'bottom', 'dress', 'shoes', 'hat', 'extra', 'rank'], el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  // read(list): such a list made safe.
  const read = l => Array.isArray(l) ? ids.filter(k => l.includes(k)) : [];
  // groups: [name, kinds] for the buttons.
  const groups = [...new Set(ids.map(k => OUTFITS[k].group || 'Civilian'))].map(g => [g, ids.filter(k => (OUTFITS[k].group || 'Civilian') === g)]);
  // street(host, at): the street whose own outfits count at a spot: the nearest one, from its sidewalks out to the buildings along it.
  function street(host, at) {
    let best = null, d = NEAR; for (const t of host.placed ? host.placed.list : []) if (t.set.kind === 'street') { const r = host.placed.room(t.set), e = Math.hypot(Math.max(r.x0 - at.x, 0, at.x - r.x1), Math.max(r.z0 - at.z, 0, at.z - r.z1)); if (e < d) { d = e; best = t.set; } }
    return best;
  }
  // kinds(host, at): the kinds of outfit worn at that spot.
  const kinds = (host, at) => { const h = host.indoors && host.indoors.set, w = h && PE.Kinds[h.kind].wears; if (w) return w(h); const s = street(host, at), a = s ? read(s.dress) : [], b = read(host.level && host.level.outfits); return a.length ? a : b.length ? b : EVERYDAY; };
  // someone(host, at, look): somebody new for that spot; or, with a look, the same person in other clothes.
  function someone(host, at = host.you || {x: 0, z: 0}, look) {
    const n = host.people.random({kinds: kinds(host, at), ...(look ? {person: look.person} : {})}); if (!look) return n;
    const o = {...look, colors: {...n.colors, skin: look.colors.skin, hair: look.colors.hair}}; for (const k of WORN) o[k] = n[k]; return host.people.look(o);
  }
  // redress(host, things, only): everybody in a list of settings, in clothes that go with where they stand; only: a street, for the people along it alone. Gives [the list, how many].
  function redress(host, things, only) {
    let n = 0; const same = s => !only || !!s && s.x === only.x && s.z === only.z && s.turn === only.turn;
    return [things.map(q => { if (q.within && q.within.length && same(street(host, q))) { const [l, m] = redress({...host, level: {outfits: PE.Kinds[q.kind].wears ? PE.Kinds[q.kind].wears(q) : kinds(host, q)}, placed: null}, q.within); n += m; return {...q, within: l}; } const k = PE.Kinds[q.kind].dressed; if (!k || !q[k] || !same(street(host, q))) return q; n++; return {...q, [k]: someone(host, q, q[k])}; }), n];
  }
  // says(list, none): it in a few words.
  const says = (l, none) => !l.length ? none : l.length === 1 ? OUTFITS[l[0]].name : (g => g ? g[0] : `${l.length} types`)(groups.find(([, q]) => q.length === l.length && q.every(k => l.includes(k))));
  // picker(list, set): the buttons for a list: each group folds open, with All and None in it. set(list): what to do with a new one.
  const shown = new Set(); function picker(list, set) {
    const w = el('div', 'outfits'); for (const [g, all] of groups) {
      const on = all.filter(k => list.includes(k)), d = el('details'), s = el('summary', '', g + (on.length ? ` (${on.length} of ${all.length})` : '')), b = el('div', 'groups'); d.open = shown.has(g); d.ontoggle = () => shown[d.open ? 'add' : 'delete'](g);
      const chip = (t, lit, go) => { const c = el('button', 'pb' + (lit ? ' on' : ''), t); c.type = 'button'; c.onclick = go; if (lit != null) c.setAttribute('aria-pressed', lit); b.append(c); }, rest = list.filter(k => !all.includes(k));
      chip('All', null, () => set(read([...rest, ...all]))); chip('None', null, () => set(read(rest))); for (const k of all) chip(OUTFITS[k].name, list.includes(k), () => set(read(list.includes(k) ? list.filter(q => q !== k) : [...list, k])));
      d.append(s, b); w.append(d);
    } return w;
  }
  return {read, groups, street, kinds, someone, redress, says, picker};
})();
