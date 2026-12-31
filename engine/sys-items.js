// PAPER ENGINE, sys-items: items (engine/items.js) as a system, under Story in the Systems menu. The maker lists them with Items (craft); a game keeps what you carry, and the Inventory shows it, each with Use.
// The list comes from the world (host.level.items) or, in the Test environment, from host.itemList; with none, the example (PE.Items.example). Its tests give one of each, and empty your pockets.
// PART needs: systems items; is: Items
PE.SYS.items = {example: 'The Apple lies on the ground: pick it up, then use it in the Inventory and it is eaten. The chest gives the Brass key, and a door opens only for someone who has it. Turn this on and you start with that example; try it at the Story sign in the Test environment, then make it your own.', section: 'story', name: 'Items', says: 'Things to carry, pick up and use', craft: [['Items', 'list']], make(host, {note}) {
  const I = PE.Items(host);
  return {
    get tests() { return [...I.list.map(q => [`Give a ${q.name}`, () => { I.give(q.id, 1); note(`${q.name}: ${I.count(q.id)}`); }]), ['Empty the pockets', () => { I.reset(); note('You carry nothing now'); }]]; },
    remove() {}};
}};
