// PAPER ENGINE, purse: the money you have, paying with it, and what is yours. PE.purse(host) gives the game's one purse, {get(), add(n)}, kept on the phone; a game may bring its own as host.purse.
// PE.till(host): {checkout(what, price, got, back, msg): the last question of every sale, over host.till.at; got() once it is paid, back() if not; pay(n, card), ways(), no(card)}. A card is a choice once something knows about bills (host.bills).
// PE.things(host): what you own, kept: {OWN: clothes by kind and colour, rides, the one you ride; L: food at home, drinks, games and the rest, by number; save()}.
// PART needs: base cut-till; is: Money
PE.purse = host => host.purse || (host.purse = {get: () => +host.keep.get('cash', 0) || 0, add(n) { host.keep.set('cash', Math.round((host.purse.get() + n) * 100) / 100); }});
PE.till = host => host.till || (() => { const t = host.till = {at: null, S: {}, Game: {ask: (q, l) => host.talk.ask(t.at || host.you, q, l), close: () => host.talk.end(), wallet: PE.purse(host)}}; return Object.assign(t, PE.CutTill({S: t.S, Game: t.Game, Life: null, bills: () => host.bills || null, hit: why => host.life && host.life.hit(why)})); })();
PE.things = host => host.things || (() => {
  const kept = (k, plain) => { const v = host.keep.get(k, null); return Object.assign(plain, v && typeof v === 'object' ? v : {}); }, t = host.things = {OWN: kept('own', {shirt: [], hoodie: [], shorts: [], jeans: false, shoes: [], rides: [], ride: null}), L: kept('things', {bar: {}, owns: [], cigs: 0, cans: 0, naps: 0, cigars: 0, fridge: 0}), save() { host.keep.set('own', t.OWN); host.keep.set('things', t.L); }}; return t;
})();
