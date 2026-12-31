// PAPER ENGINE, sys-bills: bills: rent and a car each month, a credit card, what a hospital or a doctor is owed. You pay them at a desk (engine/kind-desk.js) or in a home that has one, and from the inventory where there is neither.
// PART needs: systems life bills placed; is: Bills
PE.SYS.bills = {example: 'Rent and a car payment come due each month, paid at a desk. Pay late and fees pile up; after three strikes you can lose the car, the card or the home.', section: 'work', name: 'Bills', says: 'Rent, a car, a credit card, and what happens unpaid', make(host) {
  const F = PE.Life(host), kinds = s => { const K = PE.Kinds[s.kind]; return !!(K && K.desk && K.desk(s)); }, desk = () => host.placed.list.some(t => kinds(t.set)) || !!host.ownDesk || !!host.places && Object.values(host.places.all).some(l => l.things.some(kinds)); let B = null;
  const share = F.share('bills', {
    tick() { B.tick(); },
    rows: () => B.list().filter(b => B.owed(b) || b.debt || b === B.TAKEN).map(b => [b.name, b === B.TAKEN ? `$${b.price} to get it back` : B.owed(b) ? `$${B.due(b)} ${B.late(b) ? 'late' : 'due now'}` : `$${b.left} left`]),
    acts: () => desk() ? [] : [['Bills', () => B.look()]],
    tests: [['Skip 30 days', () => F.skipDays(30)], ['Bills', () => B.look()], ['Card up to its limit', () => B.swipe(B.room())], ['Owe the hospital', () => B.treated(600)]], remove() { B.on(false); }});
  B = PE.Bills(host); B.on(true); return share;
}};
