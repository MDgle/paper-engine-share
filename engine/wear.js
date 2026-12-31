// PAPER ENGINE, wear: the clothes you own and how you look in them (engine/cut-dress.js, cut-wear.js). What you had on when the game began is always there to go back to.
// PE.Wear(host) gives {look: you, as the shops see you, OWN, setLook(change), dressed(item, colour): you in something, RACKS, GOODS: what there is to buy, rows(box): the rows of the inventory, open(): them alone, as a closet, came(look): that is what you came in}.
// PART needs: base look placed purse people systems cut-dress cut-wear; is: Clothes
PE.GOODS = [{id: 'cap', name: 'Ball cap', price: 15, part: 'hat', is: 'cap', colour: 'hat'}, {id: 'beanie', name: 'Beanie', price: 12, part: 'hat', is: 'beanie', colour: 'hat'}, {id: 'cowboy', name: 'Cowboy hat', price: 45, part: 'hat', is: 'cowboy', colour: 'hat'}, {id: 'boots', name: 'Rain boots', price: 25, part: 'shoes', is: 'rainboots', colour: 'shoes'}];
PE.Wear = host => host.wear || (host.wear = (() => {
  const {people, you} = host, {OWN, save} = PE.things(host), C = PE.CutDress({charOf: l => people.look(l)}), same = (a, b) => JSON.stringify(people.look(a)) === JSON.stringify(people.look(b)), first = l => l.dress === 'none' ? l : {top: '', bottom: ''};
  // look: you as the shops see you: a whole look (craft), and what of it they deal in.
  const look = {get craft() { return you.look; }, get asCrafted() { return OWN.came; }, get hair() { return C.hairKind(you.look); }, get hairCol() { return you.look.colors.hair; }, get skin() { return you.look.colors.skin; }, get shoes() { return you.look.colors.shoes; }, get hood() { return you.look.hat === 'hoodup' ? 'up' : 'off'; }, get legs() { return first(you.look).bottom; },
    get shorts() { return first(you.look).bottom === 'shorts' ? you.look.colors.bottom : OWN.shorts[0] || '#386cb0'; }, get col() { return first(you.look).top === 'hoodie' ? you.look.colors.top : OWN.hoodie[0] || you.look.colors.top; }, get shirt() { return first(you.look).top === 'tee' ? you.look.colors.top : null; }};
  const put = l => { you.look = people.look(l); host.keep.set('look', you.look); }, setLook = ch => put(C.changed(look, ch).craft), dressed = (item, c) => { const l = people.look(you.look); l[item.part] = item.is; if (item.part === 'top' || item.part === 'bottom') l.dress = 'none'; l.colors[item.colour] = c; return {...look, craft: l}; };
  // came(l): what you have on is yours.
  function came(l) { OWN.came = l = people.look(l); const add = (k, c) => { OWN[k] = OWN[k] || []; if (!OWN[k].includes(c)) OWN[k].push(c); }, f = first(l); if (f.top === 'hoodie') add('hoodie', l.colors.top); if (f.top === 'tee') add('shirt', l.colors.top); if (f.bottom === 'shorts') add('shorts', l.colors.bottom); if (f.bottom === 'jeans') OWN.jeans = true; if (l.shoes === 'sneakers') add('shoes', l.colors.shoes); for (const q of PE.GOODS) if (l[q.part] === q.is) add(q.id, l.colors[q.colour]); save(); }
  if (!OWN.came) came(you.look);
  const W = PE.CutWear({PLAYER_LOOK: look, OWN, setLook, adopt: (l, c) => ({...l, craft: c}), swatches: C.swatches, worn: C.worn, TONES: C.TONES, same}), $ = id => document.getElementById(id), el = (t, c, s) => { const e = document.createElement(t); e.className = c; if (s) e.textContent = s; return e; };
  function rows(box) {
    box.insertAdjacentHTML('beforeend', PE.LOOK.invP); const p = box.lastElementChild; p.hidden = false; p.style.cssText = 'position:static;transform:none;width:auto;padding:0;box-shadow:none;max-height:none;overflow:visible';
    p.querySelectorAll('[data-look]').forEach(b => { b.onclick = () => { const [k, v] = b.dataset.look.split(':'); setLook({[k]: v}); W.invMarks(); extra(); }; }); $('invCraft').onclick = () => { setLook({craft: OWN.came}); W.invMarks(); extra(); };
    const more = el('div', ''); p.append(more); W.fill();
    // Only what you have some of has a row.
    const row = (id, yes) => { const e = $(id); e.hidden = !yes; (id === 'invShorts' ? $('invJeans').parentElement : e.previousElementSibling).hidden = !yes; }; row('invTops', OWN.shirt.length); row('invCols', OWN.hoodie.length); row('invShorts', OWN.shorts.length || OWN.jeans); row('invShoes', OWN.shoes.length); p.querySelector('[data-look="hood:up"]').parentElement.hidden = !OWN.hoodie.length;
    // The other things to wear: hats come off again.
    function extra() { more.replaceChildren(); for (const q of PE.GOODS) { const l = OWN[q.id]; if (!l || !l.length) continue; const r = el('div', 'invRow'), w = el('div', 'sw'); r.append(el('span', '', q.name)); if (q.part === 'hat' && you.look.hat === q.is) { const b = el('button', 'pb', 'Take off'); b.onclick = () => { put({...you.look, hat: 'none'}); W.invMarks(); extra(); }; r.append(b); } for (const c of l) { const b = el('b', you.look[q.part] === q.is && you.look.colors[q.colour] === c ? 'sel' : ''); b.style.background = c; b.setAttribute('role', 'button'); b.setAttribute('aria-label', `${q.name} ${c}`); b.onclick = () => { put(dressed(q, c).craft); W.invMarks(); extra(); }; w.append(b); } more.append(r, w); } } extra();
  }
  // open(): the closet: the rows by themselves.
  let closet = null; const open = () => { closet = closet || host.systems.panel('closetP', 'Your clothes', rows); closet.open(); };
  return {open, look, OWN, setLook, dressed, save, rows, came, swatches: C.swatches, PALETTE: C.PALETTE, changed: C.changed, RACKS: C.RACKS, GOODS: PE.GOODS};
})());
