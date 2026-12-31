// EXAMPLE MODULE, thirst: a system (engine/systems.js) in a section of its own in the Systems menu. Thirst falls slowly while you play; a bucket of water from the well (well.js) fills it again.
// PART needs: base systems example_well-well; is: Thirst (example module)

PE.SYS_SECTIONS.push(['example_water', 'Water (example module)']);
PE.SYS.example_thirst = {
  name: 'Thirst', says: 'You get thirsty; water fixes it.', section: 'example_water',
  example: 'Thirst falls slowly while you play, from full to empty in five minutes. Draw a bucket of water at a well and drink it from the Inventory: thirst is full again. When it runs out, it says you are thirsty, and nothing worse happens.',
  make(host, api) {
    const keep = host.keep && !host.making ? host.keep : null; let t = keep ? Math.min(1, Math.max(0, +keep.get('example_thirst', 1))) : 1, told = t <= 0, kept = 0;
    const W = PE.example_Water, drink = () => { W.add(host, -1); t = 1; told = false; api.note('You drank a bucket of water.'); };
    return {
      tick(dt) { t = Math.max(0, t - dt / 300); if (t <= 0 && !told) { told = true; api.note('You are thirsty. Find some water.'); } if (keep && (kept += dt) > 5) { kept = 0; keep.set('example_thirst', t); } },
      rows: () => [['Thirst', `${Math.round(t * 100)}%`, t, '#7fa8d8'], ['Buckets of water', String(W.count(host))]],
      acts: () => W.count(host) > 0 && t < 1 ? [['Drink a bucket of water', drink]] : [],
      tests: [['Get thirsty', () => { t = 0; told = false; }], ['Get a bucket of water', () => { W.add(host, 1); }]],
      remove() { if (keep) keep.set('example_thirst', t); }
    };
  }
};
