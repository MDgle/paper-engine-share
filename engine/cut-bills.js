// PAPER ENGINE, cut-bills: the bills: what is due, late fees and strikes, the credit card, asking for time. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base cut-day
PE.CutBills = ({S, player, Game, Life, Jobs, Net, Car, Over, cars, kept}) => {
const {dayOf} = PE.DAY;
const Bills = (() => {
  const LIST = [{id: 'rent', name: 'Rent', price: 1000, every: 30}, {id: 'car', name: 'Car', price: 250, every: 30}];
  const PAID = {rent: 1, car: 1, fee: {}, strikes: {}, taken: null, canceled: false};
  Object.assign(PAID, kept.get());
  for (const b of LIST) PAID[b.id] = Math.max(1, PAID[b.id]);
  const GOOD = 2, OUT = 3, FEE = .1, BACK = 300, LIMIT = 1000, INTEREST = .02;
  const debtOf = id => PAID[id] || {left: 0, next: 0}, today = () => dayOf(S.clock);
  const DEBTS = [['hospital', 'Hospital', 100], ['pills', 'Pills', 20], ['card', 'Credit card', 50], ['repair', 'Car repair', 100], ['court', 'Court', 100], ['plan', 'Back rent', 0]].map(([id, name, least]) => ({id, name, get least() { return debtOf(id).part || least || 200; }, every: 30, debt: true, get left() { return debtOf(id).left; }, get price() { return Math.min(this.least, debtOf(id).left); }}));
  const [HOSPITAL, PILLS, CARD, REPAIR, COURT, PLAN] = DEBTS, MONTHLY = HOSPITAL.least, debt = () => debtOf('hospital');
  const TAKEN = {id: 'taken', name: 'Car, taken', every: 30, get price() { return PAID.taken ? PAID.taken.due : 0; }};
  const now = b => Math.floor((today() - 1) / b.every) + 1;
  const owed = b => b === TAKEN ? 0 : b.debt ? (!b.left || today() < debtOf(b.id).next ? 0 : Math.min(Math.ceil(b.left / b.least), Math.floor((today() - debtOf(b.id).next) / 30) + 1)) : Math.max(0, now(b) - PAID[b.id]);
  const oldest = b => b.debt ? debtOf(b.id).next : PAID[b.id] * b.every + 1, fee = b => PAID.fee[b.id] || 0;
  const due = b => { const n = owed(b); return !n ? 0 : b.debt ? Math.min(b.left, n * b.least) : n * b.price + fee(b); };
  const late = (b, d = today()) => owed(b) ? Math.max(0, d - oldest(b)) : 0;
  const strikes = b => (PAID.strikes[b.id] || {n: 0}).n;
  const list = () => (PAID.taken ? [LIST[0], TAKEN] : cars() ? LIST : [LIST[0]]).concat(DEBTS.filter(b => b.left)), since = (b, d) => b.debt ? d - debtOf(b.id).next : (d - 1) % b.every;
  const keep = () => { kept.set(PAID); };
  function charge(b, n) { const d = debtOf(b.id); PAID[b.id] = {...d, left: d.left + n, next: d.left ? d.next : today() + 30, int: d.left ? d.int : today() + 30}; keep(); }
  const treated = n => charge(HOSPITAL, n), shut = () => !!PAID.canceled, room = () => shut() ? 0 : Math.max(0, LIMIT - CARD.left);
  function swipe(n) { if (n > room()) return false; charge(CARD, n); return true; }
  function clear(b) { if (b.debt && !b.left) PAID[b.id] = null; if (!owed(b)) delete PAID.fee[b.id]; keep(); Life.paid(b); }
  function good(b, ok) {
    const s = PAID.strikes[b.id]; if (!s || !s.n) return ''; if (!ok) { s.good = 0; return `Paid late. Still ${s.n} strike${s.n > 1 ? 's' : ''}.`; }
    if ((s.good = (s.good || 0) + 1) < GOOD) return 'Paid on time. One more and a strike comes off.';
    s.good = 0; s.n--; return 'Paid on time twice. One strike is gone.';
  }
  function settle(b = HOSPITAL) { const n = b.left; if (Game.wallet.get() < n) return false; Game.wallet.add(-n); good(b, !late(b)); PAID[b.id] = null; clear(b); return true; }
  const owedAny = () => list().some(b => owed(b) > 0);
  const ahead = b => PAID[b.id] - now(b) + 1;
  function row(b) {
    const n = owed(b), s = strikes(b), x = s ? `, strike ${s} of ${OUT}` : '';
    if (b === TAKEN) return `Car: taken. $${b.price} to get it back`;
    if (b.debt) return `${b.name}: $${b.left} left, $${n ? due(b) : b.price} ${n ? late(b) ? 'late' : 'due now' : 'due day ' + debtOf(b.id).next}${x}`;
    return b.id === 'rent' && today() <= (PAID.cover || 0) ? `Rent: your insurance pays it through day ${PAID.cover}` : `${b.name}: ${n ? `$${due(b)} ${late(b) ? 'late' : 'due now'}` : ahead(b) > 1 ? `paid, next due day ${PAID[b.id] * b.every + 1}` : `$${b.price} due day ${PAID[b.id] * b.every + 1}`}${x}`;
  }
  const DEAL = {parts: 2, year: 360, fee: 50, ahead: 7};
  const recent = k => PAID[k] != null && today() - PAID[k] < DEAL.year;
  const asks = () => [...(owed(LIST[0]) ? [['Ask for time on the rent', deal]] : []), ...(!PAID.taken && cars() && ahead(LIST[1]) < 2 && today() >= PAID.car * 30 + 1 - DEAL.ahead ? [['Ask to skip a car payment', skip]] : [])];
  function deal() {
    const b = LIST[0], n = due(b), half = Math.ceil(n / 2), rest = n - half;
    if (PLAN.left) return show('The landlord said no. You already have a deal.');
    if (strikes(b) > 1 || recent('dealt')) return show(recent('dealt') ? 'The landlord said no. You had a deal this year.' : 'The landlord said no. You\'re too far behind.');
    Game.ask(`Half now, $${half}. The other $${rest} over ${DEAL.parts} months, on top of the rent.\nMiss one of those and you're out.`, [[`Pay $${half}`, () => {
      if (Game.wallet.get() < half) { Life.hit('broke'); return show('Not enough money.'); }
      Game.wallet.add(-half); PAID.dealt = today(); PAID.rent = now(b); PAID.fee.rent = 0; charge(PLAN, rest); PAID.plan.part = Math.ceil(rest / DEAL.parts); keep(); Life.half(b.name + ' bill', PLAN.name + ' bill'); clear(b); show('The landlord said yes.');
    }], ['Back', () => show()]]);
  }
  function skip() {
    const b = LIST[1];
    if (late(b) || strikes(b)) return show('The lender said no. You have to ask before you\'re late.');
    if (recent('skipped')) return show('The lender said no. They\'ve moved one for you this year.');
    Game.ask(`They can move this payment to the end of the loan. It costs $${DEAL.fee}.`, [[`Pay $${DEAL.fee}`, () => {
      if (Game.wallet.get() < DEAL.fee) { Life.hit('broke'); return show('Not enough money.'); }
      Game.wallet.add(-DEAL.fee); PAID.skipped = today(); PAID.car++; clear(b); show(`Your next car payment is due day ${PAID.car * b.every + 1}.`);
    }], ['Back', () => show()]]);
  }
  const soon = b => b !== TAKEN && !b.debt && !owed(b) ? 1 : 0;
  function show(msg) {
    const lines = [`Day ${today()}`].concat(list().map(row), PAID.wreck ? [`Car: at the Car Shop until day ${PAID.wreck}`] : [], [`Wallet: $${Game.wallet.get()}`]).concat(msg ? [msg] : []);
    Game.ask(lines.join('\n'), list().filter(b => b.debt || b === TAKEN || ahead(b) < 2).sort((a, b) => soon(a) - soon(b)).map(b => b === TAKEN ? [`Get the car back $${b.price}`, () => pay(b)] : b.debt ? [`${b.name} $${b.left}`, () => one(b)] : [`Pay ${b.name.toLowerCase()}${owed(b) ? '' : ' early'} $${b.price + fee(b)}`, () => pay(b)]).concat(asks(), [['Close', Game.close]]));
  }
  function one(b, msg) {
    const all = [`Pay it off $${b.left}`, () => settle(b) ? show() : (Life.hit('broke'), one(b, 'Not enough money.'))];
    Game.ask([row(b), `Wallet: $${Game.wallet.get()}`].concat(msg ? [msg] : []).join('\n'), (b.left > b.price ? [[`Pay $${b.price}`, () => pay(b, true)], all] : [all]).concat([['Back', () => show()]]));
  }
  function open() { S.menu = 'ask'; S.jx = S.jy = 0; show(); }
  function pay(b, debtUp) {
    const ok = !late(b);
    const n = b.price + (b.debt || b === TAKEN ? 0 : fee(b));
    if (Game.wallet.get() < n) { Life.hit('broke'); return debtUp ? one(b, 'Not enough money.') : show('Not enough money.'); }
    Game.wallet.add(-n);
    if (b === TAKEN) { PAID.taken = null; const c = LIST[1]; PAID.car = Math.max(PAID.car, now(c)); clear(c); Life.paid(b); Car.back(); return show('It\'s back.'); }
    if (b.debt) { const d = debtOf(b.id); PAID[b.id] = {...d, left: d.left - n, next: d.next + 30}; } else { PAID[b.id]++; PAID.fee[b.id] = 0; }
    const w = good(b, ok); clear(b); show(w);
  }
  function morning(d) {
    const c = PAID.card; if (c && c.left && d >= (c.int || 0)) { c.left += Math.ceil(c.left * INTEREST); c.int = d + 30; }
    for (const b of list()) {
      if (b === TAKEN || !late(b, d)) continue;
      if (b === PLAN) { PAID.out = true; continue; }
      const at = b.debt ? b.every * Math.floor((d - 1 - debtOf(b.id).next) / b.every) + debtOf(b.id).next : Math.floor((d - 2) / b.every) * b.every + 1, s = PAID.strikes[b.id] || {n: 0};
      if (s.due != null && at <= s.due) continue;
      const f = Math.ceil(due(b) * FEE); if (b.debt) PAID[b.id].left += f; else PAID.fee[b.id] = fee(b) + f;
      PAID.strikes[b.id] = {n: Math.min(OUT, s.n + 1), due: at, fee: (s.fee || 0) + f, good: 0}; Life.hit('strike', 1, b.name + ' bill');
    }
    keep();
  }
  function mail() {
    if (S.menu || S.talk || Jobs.J.on || S.night > .5) return;
    if (PAID.out) return Over.go();
    const l = list().filter(b => (PAID.strikes[b.id] || {}).fee); if (!l.length) return;
    const lines = [], rent = LIST[0], gone = strikes(LIST[1]) >= OUT && !PAID.taken;
    for (const b of l) { const s = PAID.strikes[b.id]; lines.push(`${b.name}: strike ${s.n} of ${OUT}, $${s.fee} late fee`); s.fee = 0; }
    if (gone) { const c = LIST[1]; PAID.taken = {due: due(c) + BACK}; delete PAID.strikes.car; delete PAID.fee.car; PAID.wreck = null; Car.gone(); Life.hit('taken'); lines.push('The car is gone. They took it in the night.'); }
    if (strikes(CARD) >= OUT && !shut()) { PAID.canceled = true; lines.push('Your credit card is canceled. Pay it off before you can get a new one.'); }
    keep(); Life.save();
    if (strikes(rent) >= OUT) return Over.go();
    S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = player; Game.ask('Late bills\n' + lines.join('\n'), [['OK', Game.close]]);
  }
  function bank(k) {
    S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = k;
    if (CARD.left) return Game.ask(`Your card is canceled. You still owe $${CARD.left} on it. Pay that off, then we can talk.`, [['OK', Game.close]]);
    Game.ask('It\'s paid off. Do you want a new credit card?', [['Yes', () => { PAID.canceled = false; delete PAID.strikes.card; keep(); Game.ask(`Here you go. The limit is $${LIMIT}.`, [['OK', Game.close]]); }], ['No', Game.close]]);
  }
  const WRECK = 1900;
  function wrecked(days) { PAID.wreck = today() + days; charge(REPAIR, WRECK); Car.gone(); keep(); }
  function fixed() { if (!PAID.wreck || today() < PAID.wreck) return; PAID.wreck = null; keep(); Car.back('garage'); Net.note('Your car is fixed. It\'s outside the Car Shop.'); }
  function forgive() { PAID.rent = now(LIST[0]); PAID.plan = null; delete PAID.out; delete PAID.strikes.rent; clear(LIST[0]); }
  return {keep, LIST, DEBTS, PAID, HOSPITAL, PILLS, CARD, REPAIR, COURT, PLAN, DEAL, deal, skip, WRECK, wrecked, fixed, TAKEN, MONTHLY, LIMIT, OUT, list, since, debt, treated, charge, swipe, room, shut, settle, owed, due, late, fee, strikes, owedAny, open, pay, morning, mail, bank, forgive};
})();
return {...Bills};
};
