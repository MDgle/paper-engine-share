// PAPER ENGINE, kind-fighter: somebody who fights you, for placing (engine/fighter.js): anyone Paper Figure can make, with a weapon from PE.Weapons, who comes at you once combat is on. While a world is being made they only stand there.
// A sparring fighter always knows where you are and lies where it was beaten. An enemy (roadmap step 8) walks about near its spot until you come near (sees), and when beaten leaves
// the picture and its loot happens: an event (engine/events.js; the ready-made one gives $5 and 10 experience, and says so), so it can give money or items or turn a switch on. It stays beaten for good, comes back the next time
// the area is entered, or comes back soon (back). The ready-made enemy is under People in the Add menu.
// Settings: look, weapon, side ('spar' or 'foe'), and for an enemy sees (how near, in units), back ('never', 'enter', 'soon'), ev: its loot (an event), key: its own name, for staying beaten.
// PART needs: base placed people move combat fighter; is: Fighters and enemies
PE.Kinds.fighter = {
  name: 'Sparring fighter', group: 'People', indoors: true, dressed: 'look', turns: 1, high: 3,
  // The ready-made enemy's loot, and how many seconds "back soon" is (Claude's placeholders).
  LOOT: {then: [{do: 'give', n: 5}, {do: 'xp', n: 10}, {do: 'say', text: 'Beaten! It dropped $5, and you got 10 experience.'}]}, SOON: 20,
  fresh: host => ({look: host.people.someone(), weapon: 'short', side: 'spar', sees: 6, back: 'never', ev: null, key: 'f' + Math.random().toString(36).slice(2, 8)}),
  renew: s => ({...s, key: typeof s.key === 'string' && /^\w{1,12}$/.test(s.key) ? s.key : 'f' + Math.random().toString(36).slice(2, 8)}),
  options: host => [{k: 'look', t: 'Look', type: 'look', page: 'paperfigure', clean: v => host.people.look(v), random: () => host.people.someone(), any: () => true, another: 'Someone new'},
    {k: 'weapon', t: 'Weapon', type: 'pick', plain: 'short', list: () => Object.entries(PE.Weapons).map(([k, w]) => [k, w.name])},
    {k: 'side', t: 'Is', type: 'pick', plain: 'spar', list: () => [['spar', 'A sparring fighter'], ['foe', 'An enemy']]},
    {k: 'sees', t: 'Notices you within', type: 'size', min: 2, max: 30, step: 1, plain: 6, when: s => s.side === 'foe'},
    {k: 'back', t: 'Once beaten', type: 'pick', plain: 'never', when: s => s.side === 'foe', list: () => [['never', 'Stays beaten'], ['enter', 'Back when you come again'], ['soon', 'Back soon']]},
    {k: 'ev', t: 'Loot', type: 'sheet', plain: null, when: s => s.side === 'foe', clean: v => PE.Events && v ? PE.Events.read(v) : null, says: v => PE.Events && PE.Events(host).says(v || PE.Kinds.fighter.LOOT) || '',
      open: (v, set) => PE.Kinds.event && PE.EventEdit && PE.EventEdit({event: v || PE.Kinds.fighter.LOOT, list: PE.Kinds.event.list(host), story: host.editStory || null, items: () => PE.Kinds.event.items(host), itemEdit: host.editItems || null, done: set})},
    {k: 'key', t: '', type: 'text', most: 12, plain: '', when: () => false}],
  // uses(s): an enemy's loot is an event, and may give money or items.
  uses: s => { if (s.side !== 'foe') return []; const l = [...((s.ev || PE.Kinds.fighter.LOOT).then || []), ...((s.ev || {}).else || [])].filter(q => q && q.do); return ['events', ...(l.some(q => /^(give|take)$/.test(q.do)) ? ['purse'] : []), ...(l.some(q => /^(gain|lose)$/.test(q.do)) ? ['items'] : []), ...(l.some(q => q.do === 'xp') ? ['stats'] : [])]; },
  size: () => [.9, .9],
  sketch: (host, s) => (x, z) => host.people.draw({x, y: 0, z, sx: 1, look: s.look, frame: 'stand:0', weapon: PE.Weapon(s.weapon)}),
  make(host, s) {
    const foe = s.side === 'foe', keep = host.keep, beat = () => { const k = !host.making && keep && keep.get('foes', null); return k && typeof k === 'object' ? k : {}; };
    if (foe && s.back === 'never' && !host.making && beat()[s.key]) return {items: () => []};   // beaten for good
    let f = null, gone = 0;
    // down(): the enemy is beaten: kept as beaten if it stays so, then its loot, over where it fell.
    const down = () => { if (s.back === 'never' && keep && !host.making) keep.set('foes', {...beat(), [s.key]: true}); gone = 0; if (PE.Events) PE.Events(host).run(PE.Events.read(s.ev || PE.Kinds.fighter.LOOT), {x: f.c.x, y: 0, z: f.c.z, high: 3}, 'Loot'); };
    const make = () => { f = PE.Fighter(host, foe ? {x: s.x, z: s.z, look: s.look, weapon: s.weapon, sees: s.sees || 6, vanish: true, down, name: 'Enemy'} : {x: s.x, z: s.z, look: s.look, weapon: s.weapon}); };
    make();
    return {at: () => f.c, get target() { return f.target; },
      tick(dt) { if (host.making) return; f.tick(dt); if (foe && host.events) host.events.tick(); if (foe && s.back === 'soon' && f.target.down && (gone += dt) > PE.Kinds.fighter.SOON) { f.remove(); make(); } },
      items: () => [f.item()].filter(Boolean), remove: () => f.remove()};
  }
};
PE.Catalog.push(['People', 'Enemy', {kind: 'fighter', side: 'foe', sees: 6, back: 'never'}]);
