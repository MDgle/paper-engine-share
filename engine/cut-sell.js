// PAPER ENGINE, cut-sell: what counters sell: food, drinks, groceries, things to take home. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base
PE.CutSell = ({S, Game, L, checkout, eat, rest, save, full, fed}) => {
const SMOKE = {packs: [['Pack', 20, 10], ['Mini carton', 100, 48], ['Carton', 200, 95]], hours: 2, calm: 20, steps: [10, 40, 100, 200], every: [12, 6, 3, 1], stress: [1, 2, 3, 4], most: [20, 35, 50, 70], fade: 8, quit: 72, top: 240, keys: {buzz: 'buzz', hook: 'hook', since: 'since', asked: 'asked'}, why: 'smoke', need: 'You need a cigarette.', free: 'You\'re not hooked any more.'}, SELLS = ['gas', 'corner'];
const CAN = {price: 4, hours: 5, hide: 24, crash: 2, worst: 8, sleep: .7, many: 2, top: 60, day: 2};
const DOZE = {price: 9, many: 32, last: 10, heavy: 3, bad: [.8, .6], hours: 0, steps: [5, 14], every: [30, 30], stress: [.5, 1], most: [5, 15], fade: 2.5, quit: 36, top: 30, keys: {buzz: 'doze', hook: 'nods', since: 'undosed', asked: 'wired'}, why: 'doze', need: 'You won\'t sleep well without a pill.', free: 'You can sleep without pills again.',
    got: was => was ? 'You can hardly sleep without a pill now.' : 'You\'re used to the pills. You\'ll sleep badly without one.'};
const TIPSY = [.03, .08, .15, .25], DRUNK = ['Sober', 'Buzzed', 'Drunk', 'Very drunk', 'Passed out'], DRINK = .022, OFF = .015, CUT = .15;
const STRONG = {'Light beer': .8, Beer: 1, 'Craft beer': 1.4, 'Strong beer': 1.9, 'Pale ale': 1.2, Stout: 1, Lager: 1, Whiskey: 1, Vodka: 1, Rum: 1, Gin: 1, Tequila: 1, Bourbon: 1.1, Rye: 1.1, Scotch: 1, 'Old Scotch': 1.1, Cocktail: 1.5};
const FOOD = {gas: [['Hot dog', 4, 20, 3, 2], ['Chips', 3, 10, 3, 1], ['Coffee', 2, 2, 0, 0]], diner: [['Burger and fries', 14, 45, 8, 4], ['Soup', 6, 25, 5, 3], ['Pie', 5, 20, 7, 1], ['Coffee', 4, 2, 0, 0]],
    bulk: [['Loaf of bread', 5, 25, 4, 1], ['Whoopie pie', 3, 18, 6, 1], ['Trail mix', 4, 15, 3, 1]], cheese: [['Cheese and crackers', 6, 22, 5, 1], ['Fresh cheese curds', 5, 18, 5, 1]],
    icecream: [['Cone', 4, 15, 7, 1], ['Sundae', 7, 25, 10, 1]],
    bar: [['Cocktail', 11, 2, 0, 0], ['Soda', 3, 4, 1, 0], ['Wings', 14, 35, 6, 2]],
    games: [['Fresh cookies', 4, 12, 6, 1], ['Coffee', 4, 2, 0, 0], ['Tea', 3, 2, 4, 2]]};
const POURS = {bar: {Beer: [['Light beer', 5, 3, 0, 0], ['Beer', 6, 4, 0, 0], ['Craft beer', 8, 4, 0, 0], ['Strong beer', 10, 4, 0, 0]], 'A shot': [['Vodka', 7, 0, 0, 0], ['Rum', 7, 0, 0, 0], ['Gin', 7, 0, 0, 0], ['Whiskey', 8, 0, 0, 0], ['Tequila', 8, 0, 0, 0]]},
    brewery: {Beer: [['Lager', 6, 4, 0, 0], ['Pale ale', 7, 4, 0, 0], ['Stout', 8, 4, 0, 0]]}, diner: {Beer: [['Light beer', 5, 3, 0, 0], ['Beer', 6, 4, 0, 0]]}};
const PACKS = [['6 pack of beer', 9, 'Beer', 6], ['12 pack of beer', 14, 'Beer', 12]], LIQUOR = [['Vodka, a bottle', 18, 'Vodka', 17], ['Rum, a bottle', 18, 'Rum', 17], ['Gin, a bottle', 20, 'Gin', 17], ['Whiskey, a bottle', 24, 'Whiskey', 17], ['Tequila, a bottle', 25, 'Tequila', 17]];
const CELLAR = {gas: {Beer: PACKS}, corner: {Beer: PACKS, Spirits: LIQUOR}, store: {Beer: PACKS, Spirits: LIQUOR}, cigars: {Whiskey: [['Bourbon, a bottle', 45, 'Bourbon', 17], ['Rye, a bottle', 50, 'Rye', 17], ['12 year Scotch, a bottle', 65, 'Scotch', 17], ['25 year Scotch, a bottle', 380, 'Old Scotch', 17]]}};
const HUMIDOR = {cigars: [['Mild cigar', 9, 1], ['Dark cigar', 14, 1], ['Box of 20 cigars', 160, 20]]};
const GROCERIES = {meals: 6, price: 40}, HOME_MEAL = ['Meal', 0, 45, 5, 4];
const SHELF = {can: ['Energy drink', CAN.price, 'cans', 1], pills: [`Sleeping pills, ${DOZE.many}`, DOZE.price, 'naps', DOZE.many]}, STOCK = {gas: ['can'], corner: ['can', 'pills'], pharmacy: ['pills']};
const ENOUGH = 'You\'ve had enough. Have some water.';
function drinks(id, again) {
    const take = (l, fn, no) => { const show = () => { S.menu = 'ask'; S.jx = S.jy = 0; Game.ask('Which one?', l.map(f => [`${f[0]} $${f[1]}`, () => no && L.bac >= CUT ? again(ENOUGH) : checkout(f[0], f[1], () => { fn(f); save(); again('Thanks. It\'s in your Inventory.'); }, show)]).concat([['Back', () => again()]])); }; return show; };
    return [...Object.entries(POURS[id] || {}).map(([k, l]) => [k, () => sell('What\'ll it be?', l, () => again())]), ...Object.entries(CELLAR[id] || {}).map(([k, l]) => [`${k} to take home`, take(l, ([, , what, n]) => { L.bar[what] = (L.bar[what] || 0) + n; }, true)]), ...(HUMIDOR[id] ? [['Cigars', take(HUMIDOR[id], ([, , n]) => { L.cigars += n; })]] : [])];
  }
function sell(hello, list, back, id) {
    S.menu = 'ask'; S.jx = S.jy = 0; const again = t => sell(t || hello, list, back, id), smokes = SELLS.includes(id);
    Game.ask(hello, list.map(f => [`${f[0]} $${f[1]}`, () => STRONG[f[0]] && L.bac >= CUT ? again(ENOUGH) : checkout(f[0], f[1], () => { eat(f); rest(1 / 3); again(full() ? 'You\'re full.' : 'Thanks.'); }, () => again())]).concat(drinks(id, again))
      .concat(smokes ? SMOKE.packs.map(([name, many, price]) => { const what = `${name}, ${many} cigarettes`; return [`${what} $${price}`, () => checkout(what, price, () => { L.cigs += many; save(); again('Thanks. They\'re in your Inventory.'); }, () => again())]; }) : [], (STOCK[id] || []).map(k => { const [what, price, at, many] = SHELF[k]; return [`${what} $${price}`, () => checkout(what, price, () => { L[at] += many; save(); again(k === 'can' ? 'Thanks. It\'s in your Inventory.' : 'Thanks. Take one at your bed.'); }, () => again())]; }), [[back ? 'Back' : 'Bye', back || Game.close]]));
  }
function groceries(hello) {
    S.menu = 'ask'; S.jx = S.jy = 0; const what = `Groceries, ${GROCERIES.meals} meals`;
    Game.ask(hello, [[`${what} $${GROCERIES.price}`, () => checkout(what, GROCERIES.price, () => { L.fridge = (L.fridge || 0) + GROCERIES.meals; save(); groceries('Thanks.'); }, () => groceries(hello))], ...drinks('store', t => groceries(t || hello)), ['Bye', Game.close]]);
  }
function fridge() {
    S.menu = 'ask'; S.jx = S.jy = 0; const n = L.fridge || 0;
    Game.ask(n ? `${n} meal${n > 1 ? 's' : ''} in the fridge.${fed()}` : 'The fridge is empty. A grocery sells food for it.',
      n ? [['Eat', () => { L.fridge--; eat(HOME_MEAL); rest(1 / 3); Game.close(); }], ['No', Game.close]] : [['OK', Game.close]]);
  }
const GOODS2 = [['Chess', 30], ['Checkers', 15], ['Constellate', 40]], ATE = {'Fresh cookies': 'They were fresh.'}, CALM = 20, CHAT = {1: 5, 2: 10};
return {sell, groceries, fridge, FOOD, POURS, CELLAR, STOCK, HUMIDOR, GOODS2};
};
