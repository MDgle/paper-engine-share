// PAPER ENGINE, sell: what a counter sells, as a question over whoever stands there: food and drinks you have there and then, and things you take home or carry (engine/cut-sell.js). Which counter it is, is an option
// of whoever sells (sells, in engine/placed.js). Money and what is yours are engine/purse.js's.
// PE.Sell(host) gives {open(id, at, hello, wares): that counter; wares: a list of the maker's own, 'Lemonade 3, Cake 5'; fridge(at): the food you have at home}. Prices are placeholders near real ones.
// PART needs: base placed purse talk cut-sell; is: Food, drinks and groceries
PE.Sell = host => host.sell || (host.sell = (() => {
  const till = PE.till(host), {L, save} = PE.things(host), sys = k => host.systems && host.systems.on(k), Game = till.Game;
  // eat, rest, full, fed: what food and an hour do to you is for how you are doing (host.life, engine/life.js), if anything of that is on; without, it is only gone.
  const cut = PE.CutSell({S: till.S, Game, L, checkout: till.checkout, save, eat(f) { if (host.life) return host.life.eat(f); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {} }, rest(hours) { if (host.life) host.life.rest(hours); else host.time += hours * 60; }, full: () => !!sys('food') && host.life.full(), fed: () => sys('food') ? ` You're ${host.life.fed().toLowerCase()}.` : ''});
  // own(words): the maker's list as the counters have theirs: [name, price, how filling, stress and tiredness it takes off].
  const own = s => String(s).split(',').map(q => q.trim().match(/^(.*?)\s*\$?(\d+(?:\.\d{1,2})?)$/)).filter(m => m && m[1]).slice(0, 12).map(m => [m[1].trim(), +m[2], 15, 3, 1]);
  const games = (hello, back) => { const l = cut.GOODS2.filter(([n]) => !L.owns.includes(n)); Game.ask(l.length ? 'Which one?' : 'You have them all.', [...l.map(([n, p]) => [`${n} $${p}`, () => till.checkout(n, p, () => { L.owns.push(n); save(); games(hello, back); }, () => games(hello, back))]), ['Back', back]]); };
  const at = (a, f) => (...q) => { till.at = a; f(...q); };
  return {cut, fridge: a => at(a, cut.fridge)(), open(id, a, hello = 'Hello', wares = '') {
    till.at = a; hello = hello.trim() || 'Hello'; if (id === 'grocery') return cut.groceries(hello); if (id === 'own') { const l = own(wares); return l.length ? cut.sell(hello, l, null, id) : host.placed.say(a, hello); }
    if (id === 'games') { const again = () => Game.ask(hello, [['Something to eat or drink', () => cut.sell(hello, cut.FOOD.games, again, id)], ['A board game', () => games(hello, again)], ['Bye']]); return again(); } cut.sell(hello, cut.FOOD[id] || [], null, id); }};
})());
for (const [id, name] of Object.entries({own: 'Your own list', gas: 'Gas station', diner: 'Diner', corner: 'Corner store', grocery: 'Groceries', bulk: 'Bread and bulk foods', cheese: 'Cheese', icecream: 'Ice cream', bar: 'Bar', brewery: 'Brewery', cigars: 'Cigars and whiskey', pharmacy: 'Pharmacy', games: 'Board games and snacks'})) PE.Sells[id] = {name, part: 'sell', open: (host, at, hello, wares) => PE.Sell(host).open(id, at, hello, wares)};
