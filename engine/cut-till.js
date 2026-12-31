// PAPER ENGINE, cut-till: paying at a counter. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base
PE.CutTill = ({S, Game, Life, bills, hit}) => {
const Bills = {get on() { return !!bills(); }, swipe: n => bills().swipe(n), shut: () => bills().shut(), room: () => bills().room()};
function pay(n, card) { if (card ? !Bills.swipe(n) : n > Game.wallet.get()) { hit('broke'); return false; } if (!card) Game.wallet.add(-n); return true; }
const no = card => card ? Bills.shut() ? 'Your card is canceled.' : 'Card declined.' : 'Not enough money.', ways = () => [`Cash, $${Game.wallet.get()}`, !Bills.on ? '' : Bills.shut() ? 'Card, canceled' : `Card, $${Bills.room()} left`];
function checkout(what, n, got, back, msg) {
    S.menu = 'ask'; S.jx = S.jy = 0; const w = ways(), by = card => () => pay(n, card) ? got() : checkout(what, n, got, back, no(card));
    Game.ask((msg ? msg + '\n' : '') + `${what}, $${n}.${Bills.on ? ' Cash or card?' : ''}`, [[w[0], by(false)], ...(Bills.on ? [[w[1], by(true)]] : []), ['Back', back]]);
  }
return {pay, no, ways, checkout};
};
