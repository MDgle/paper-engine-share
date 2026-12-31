// EXAMPLE MODULE, well: a stone well you draw water from, and two event steps about buckets of water. It is the example of a module (docs/MODULES.md): everything it adds starts with its
// author's name and an underscore (example_), and its module.json names each one: the kind example_well, the steps example_draw and example_pour, and PE.example_Water, which thirst.js uses too.
// PART needs: base view placed events; is: Well (example module)

// PE.example_Water: the buckets of water you carry. count(host), add(host, n): more, or fewer with n below 0. A game keeps them (host.keep, as example_water); while a world is being made, only for now.
PE.example_Water = {
  count: host => host.keep && !host.making ? Math.max(0, +host.keep.get('example_water', 0) || 0) : host.example_water || 0,
  add(host, n) { const v = Math.max(0, PE.example_Water.count(host) + n); if (host.keep && !host.making) host.keep.set('example_water', v); else host.example_water = v; return v; }
};

// The well: a thing to place (engine/placed.js says what a kind has). Its stone ring is a box, so it looks right from all four sides.
PE.Kinds.example_well = {
  name: 'Well', group: 'Things/Example module', calm: 'look', turns: 1, solid: true, high: 2.6,
  fresh: () => ({colour: '#b9b2a4', roof: true}),
  options: () => [{k: 'colour', t: 'Stone', type: 'colour', plain: '#b9b2a4'}, {k: 'roof', t: 'Roof', type: 'yes', plain: true}],
  size: () => [2.2, 2.2],
  sketch: (host, s) => (x, z) => { const {view} = host, wood = '#8a6a48';
    view.box({x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1, y0: 0, y1: 1}, s.colour);
    view.poly([[x - .7, 1.01, z - .7], [x + .7, 1.01, z - .7], [x + .7, 1.01, z + .7], [x - .7, 1.01, z + .7]], '#3f6a8f');   // the water, seen from above
    if (!s.roof) return; for (const e of [-.85, .85]) view.box({x0: x + e - .08, x1: x + e + .08, z0: z - .08, z1: z + .08, y0: 1, y1: 2.4}, wood);
    view.box({x0: x - 1.2, x1: x + 1.2, z0: z - .7, z1: z + .7, y0: 2.4, y1: 2.6}, '#a0553f'); },
  onMap: (host, s) => [{x0: s.x - 1, x1: s.x + 1, z0: s.z - 1, z1: s.z + 1, c: PE.shade(s.colour, .85), round: true, small: true}],
  make(host, s) {
    const draw = this.sketch(host, s), at = {x: s.x, y: 0, z: s.z, high: 2.6};
    return {solids: [{x0: s.x - 1, x1: s.x + 1, z0: s.z - 1, z1: s.z + 1, y0: 0, y1: 1, noclimb: true}],
      items: () => [{x0: s.x - 1.2, x1: s.x + 1.2, z0: s.z - 1, z1: s.z + 1, y0: 0, y1: 2.6, draw: () => draw(s.x, s.z)}],
      actions: [{x: s.x, z: s.z, r: 2.2, at, label: () => 'Draw water', run() { const n = PE.example_Water.add(host, 1); host.talk.say(at, 'Well', `You drew a bucket of water.\nBuckets of water: ${n}`); }}]};
  }
};

// The two event steps (engine/events.js, PE.Events.STEPS): each has its words, its fields (here one number) and what it does. Take stops the steps after it when you have too few, and says why.
PE.Events.STEPS.example_draw = {words: 'Give buckets of water', fields: [{k: 'n', t: 'How many buckets', type: 'number', min: 1, max: 20, plain: 1}],
  act(host, s) { PE.example_Water.add(host, s.n); return true; }};
PE.Events.STEPS.example_pour = {words: 'Take buckets of water', fields: [{k: 'n', t: 'How many buckets', type: 'number', min: 1, max: 20, plain: 1}],
  act(host, s, at, name) { const have = PE.example_Water.count(host); if (have < s.n) { host.talk.say(at, name, `That takes ${s.n} bucket${s.n === 1 ? '' : 's'} of water, and you have ${have}.`); return false; } PE.example_Water.add(host, -s.n); return true; }};
