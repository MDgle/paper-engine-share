// PAPER ENGINE, shop: buying clothes, and a cut or another colour at the salon: a panel shows you in it, in any colour, with its price and your money (engine/cut-clothes.js). What you buy you wear at once, and it is yours in that colour.
// PE.Shop(host) gives {open(item): a rack's panel, salon(), ask(who, items): the question over whoever sells, what would you like to see, again after each, shut(), on}.
// PART needs: base look placed purse people talk wear cut-clothes; is: Clothes stores and hair salons
PE.Shop = host => host.shop || (host.shop = (() => {
  document.body.insertAdjacentHTML('beforeend', PE.LOOK.shopP); const el = document.body.lastElementChild, W = PE.Wear(host), till = PE.till(host), {people} = host; let menu = null, back = null;
  const scene = {tick() {}, draw() {}, end: () => shop.close()}, S = {get menu() { return menu; }, set menu(m) { menu = m; if (m) { host.talk.end(); if (host.pad) host.pad.clear(); host.scene = scene; } else { if (host.scene === scene) host.scene = null; const b = back; back = null; if (b) b(); } }};
  const show = (c, L) => { const p = people.picture(people.look(L.craft), 'stand:0'), k = Math.min(c.width * .94 / p.c.width, c.height * .96 / p.c.height), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(p.c, (c.width - p.c.width * k) / 2, (c.height - p.c.height * k) / 2, p.c.width * k, p.c.height * k); };
  const shop = PE.CutClothes({S, PLAYER_LOOK: W.look, OWN: W.OWN, saveOwn: W.save, setLook: W.setLook, dressed: W.dressed, changed: W.changed, swatches: W.swatches, PALETTE: W.PALETTE, show, Game: till.Game, Life: till, bills: () => host.bills || null});
  const open = (item, then) => { back = null; W.OWN[item.id] = W.OWN[item.id] || []; shop.open('clothes', item); back = then || null; }, salon = then => { back = null; shop.open('salon', null); back = then || null; };
  const ask = (who, items, hello = 'What would you like to see?') => host.talk.ask(who, hello, [...items.map(q => [q.name, () => open(q, () => ask(who, items, hello))]), ['Bye']]);
  return {open, salon, ask, shut() { back = null; if (menu) shop.close(); }, get on() { return !!menu; }};
})());
PE.Sells.clothes = {name: 'Clothes', part: 'shop', open: (host, at) => PE.Shop(host).ask(at, PE.Wear(host).RACKS)};
PE.Sells.hats = {name: 'Hats and boots', part: 'shop', open: (host, at) => PE.Shop(host).ask(at, PE.GOODS)};
PE.Sells.salon = {name: 'Haircuts and hair colour', part: 'shop', open: host => PE.Shop(host).salon()};
