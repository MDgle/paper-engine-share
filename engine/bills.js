// PAPER ENGINE, bills: who knows what you owe (engine/cut-bills.js): rent, a car, debts, a credit card. Unpaid, a bill costs a late fee and a strike a month; the third strike takes the car, the card, or your home (engine/cut-over.js).
// PE.Bills(host) gives what engine/cut-bills.js gives, and on(yes): only while it is on is it host.bills, where counters look for the card and engine/life.js for what is owed. look(at): the bills, over a thing (engine/kind-desk.js).
// The car bill is there only where a car is: one placed that you can get about in, in any place of the game; or host.ownCar = {gone(), back()}. Every price and day is a placeholder.
// PART needs: base purse placed systems talk look cut-day cut-bills cut-over; is: Bills
PE.Bills = host => host.allBills || (host.allBills = (() => {
  document.body.insertAdjacentHTML('beforeend', PE.LOOK.overP); let at = null, first = true; const {you, keep, systems} = host, over = {tick() {}, draw() {}}, NONE = () => {};
  const S = {jx: 0, jy: 0, night: 0, get clock() { return host.time; }, get talk() { return host.talk.on; }, get menu() { return host.talk.on || host.scene ? 'ask' : null; }, set menu(m) { if (m === 'over') { host.talk.end(); host.scene = over; if (host.pad) host.pad.clear(); } else if (host.scene === over) host.scene = null; }, get anchor() { return at; }, set anchor(a) { at = a === you ? null : a; }};
  const Game = {ask: (q, l) => host.talk.ask(at || you, q, l), close: () => host.talk.end(), wallet: PE.purse(host)}, Life = new Proxy({}, {get: (_, k) => host.life && host.life[k] || NONE}), Jobs = {get J() { return host.jobs ? host.jobs.J : {on: false}; }}, Net = {note: w => systems.note(w)};
  // Your car: the first in the game you can get about in. gone(): out of the game, remembered by its place; back(): where it stood. While a level is being made it only says so, for the level is the maker's.
  const rides = s => PE.Kinds[s.kind] && PE.Kinds[s.kind].rides, all = () => host.places ? host.places.all : {}, here = () => host.places && host.places.id, listed = () => Object.entries(all()).filter(([id]) => id !== here()).flatMap(([id, l]) => l.things.filter(rides).map(s => [id, s]));
  const cars = () => !!(host.ownCar || kept.car || host.placed.list.some(t => rides(t.set)) || listed().length), kept = {car: keep.get('car-taken', null), get() { return keep.get('bills', null) || {rent: month(), car: month()}; }, set(v) { keep.set('bills', v); }}, month = () => Math.floor((PE.DAY.dayOf(host.time) - 1) / 30) + 1;
  const Car = {
    gone() {
      if (host.ownCar) return host.ownCar.gone(); if (host.making) return; const t = host.placed.list.find(t => rides(t.set));
      if (t) { const c = t.at ? t.at() : t.set; kept.car = {place: here(), set: {...t.set, x: c.x, z: c.z}}; host.placed.remove(t); } else { const q = listed()[0]; if (!q) return; const l = all()[q[0]].things; l.splice(l.indexOf(q[1]), 1); kept.car = {place: q[0], set: q[1]}; } keep.set('car-taken', kept.car);
    },
    back() { if (host.ownCar) return host.ownCar.back(); const q = kept.car; if (!q) return; kept.car = null; keep.set('car-taken', null); if (q.place === here()) host.placed.add(q.set); else if (all()[q.place]) all()[q.place].things.push(q.set); }
  };
  const home = () => { host.talk.end(); const s = host.level ? host.level.start : {x: 7, z: 5}; host.move.free(you, s.x, s.z); };
  let Over = null; const cut = PE.CutBills({S, player: you, Game, Life, Jobs, Net, Car, Over: {go: () => Over.go()}, cars, kept}); Over = PE.CutOver({S, Bills: cut, home, fresh: host.restart || null});
  return Object.assign(cut, {
    on(yes) { host.bills = yes ? cut : null; if (!yes) document.getElementById('overP').hidden = true; },
    look(a) { at = a || null; cut.open(); },
    // tick(): a car taken before the game was opened is still gone.
    tick() { if (!first) return; first = false; if (cut.PAID.taken) { const q = kept.car; Car.gone(); if (q) { kept.car = q; keep.set('car-taken', q); } } }
  });
})());
// A bank's counter: a new card, once the old one is canceled and paid off.
PE.Sells.bank = {name: 'Bank: a new credit card', kind: true, part: 'bills', open(host, at, says) { const b = host.bills; if (b && b.shut()) b.bank(at); else host.placed.hello(at, (says || '').trim() || (b ? `Your card is fine. You have $${b.room()} left on it.` : 'Hello')); }};
