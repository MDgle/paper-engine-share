// PAPER ENGINE, kind-building: buildings, for placing: walls and a door, and empty to begin with. What stands inside is a list of things (engine/insides.js): furniture, people, animals, made ready to pick or put there by hand (engine/indoors.js).
// A counter among them may have a job, which is a part of its own (engine/job-*.js); all jobs share one system (engine/jobs.js), which comes along with the first of them.
// PART needs: base placed building insides; is: Buildings
{
const things = (s, k) => PE.Insides.rel(s).filter(q => q.kind === k), counters = s => things(s, 'furniture').filter(q => q.what === 'counter'), job = s => s.open ? (counters(s).find(q => q.job !== 'none') || {job: 'none'}).job : 'none', sells = s => (things(s, 'person').find(q => q.sells && q.sells !== 'none') || {sells: 'none'}).sells, beds = s => things(s, 'furniture').filter(q => /^(bed|double)$/.test(q.what)).length, goIn = s => s.open && s.look !== 'trailer';
PE.Kinds.building = {
  // doorway: the A at its door opens its settings while a place is made, and it has an inside to edit. holds(s): the things in it, where they stand. renew: settings from before.
  name: 'Building', group: 'Buildings/Modern/Plain', doorway: true, holds: (host, s) => goIn(s) ? PE.Insides.things(host, s) : [], renew: o => PE.Insides.renew(o), enters: goIn,
  turns: 2, solid: true, high: s => s.look === 'tower' ? 5.8 + (s.floors - 1) * 2.7 : s.high + (/house|hall|barn/.test(s.look) ? 3 : s.look === 'church' ? 4.5 : 1.4),
  uses: s => !goIn(s) ? [] : PE.Insides.rel(s).flatMap(q => { const K = PE.Kinds[q.kind]; return [K.part || 'kind-' + q.kind, ...(K.uses ? K.uses(q) : [])]; }),
  fresh: () => ({name: '', look: 'shop', wide: 10, deep: 6, high: 6, colour: '#d9a86c', trim: '#46327e', awning: '#c0453d', roof: '#6c6e72', inside: 'empty', within: [], floors: 4, open: true, rotate: false}),
  // calls(s): its name, for whoever drives there.
  calls: s => s.name && s.look !== 'house' ? s.name : '',
  options: host => [{k: 'name', t: 'Name on the sign', type: 'text', most: 24, plain: ''}, {k: 'look', t: 'Kind', type: 'pick', plain: 'shop', list: () => [['shop', 'Shop, with an awning'], ['works', 'Workshop'], ['tower', 'Tall building'], ['factory', 'Factory'], ['house', 'House'], ['hall', 'Hall'], ['barn', 'Barn'], ['church', 'Church'], ['trailer', 'Camper']]},
    {k: 'wide', t: 'Width', type: 'size', plain: 10, min: 4, max: 60, step: 1}, {k: 'deep', t: 'Depth', type: 'size', plain: 6, min: 4, max: 40, step: 1}, {k: 'high', t: 'Height', type: 'size', plain: 6, min: 4, max: 10, step: .5}, {k: 'floors', t: 'Floors', type: 'size', plain: 4, min: 2, max: 14, step: 1, count: true, when: s => s.look === 'tower'}, {k: 'open', t: 'You can go in', type: 'yes', plain: true, in: true, when: s => s.look !== 'trailer'},
    {k: 'colour', t: 'Walls', type: 'colour', plain: '#d9a86c'}, {k: 'trim', t: 'Sign and frames', type: 'colour', plain: '#46327e'}, {k: 'awning', t: 'Awning', type: 'colour', plain: '#c0453d', when: s => s.look === 'shop'}, {k: 'roof', t: 'Roof', type: 'colour', plain: '#6c6e72'},
    {k: 'inside', t: 'What is inside', type: 'inside', plain: 'empty', in: true, list: PE.Insides.list, when: goIn}, {k: 'within', type: 'within', when: () => false},
    {k: 'rotate', t: 'Turn the view inside', type: 'yes', plain: false, in: true, when: goIn}],
  size: s => [s.wide, s.deep],
  plan: (host, s, x, z) => PE.Building(host.view, {x0: x - s.wide / 2, x1: x + s.wide / 2, z0: z - s.deep / 2, z1: z + s.deep / 2, high: s.high, name: s.name.trim(), flip: s.turn === 1, look: s.look, floors: s.floors, shut: !s.open || s.look === 'trailer', colour: s.colour, trim: s.trim, awning: s.look === 'shop' ? s.awning : '', roof: s.roof}),
  folk(host, s) { const f = s.turn === 1 ? -1 : 1, shut = !goIn(s), n = beds(s), home = n > 0 && !shut || /house|trailer/.test(s.look) && shut, w = job(s), t = sells(s); return [{name: s.name.trim(), sort: t !== 'none' ? t : w !== 'none' ? w : s.look, x0: s.x - s.wide / 2, x1: s.x + s.wide / 2, front: s.z - f * s.deep / 2, f, shut, beds: home ? 2 : s.look === 'tower' && shut ? 2 * s.floors : 0, home: home && s.open, job: !shut && w !== 'none' ? w : null}]; },
  onMap(host, s) { return [{x0: s.x - s.wide / 2, x1: s.x + s.wide / 2, z0: s.z - s.deep / 2, z1: s.z + s.deep / 2, c: s.open ? s.colour : PE.shade(s.colour, .85), name: s.name.trim(), job: job(s) !== 'none' ? job(s) : null}]; },
  sketch(host, s) { const {view} = host; return (x, z) => { const b = this.plan(host, s, x, z), mid = i => view.ahead((i.x0 + i.x1) / 2, (i.z0 + i.z1) / 2); for (const i of [...b.solids].sort((p, q) => mid(q) - mid(p)).concat(b.items)) i.draw(); }; },
  // make: the walls, and everything in it, each made by its own kind; all of it is of the building, so it goes when the building goes from the picture, and is not worked out while the door is shut and nobody looks in.
  make(host, s, id) {
    const {view, you, placed} = host, b = this.plan(host, s, s.x, s.z), base = {guise: b.guise, building: b, ground: b.ground, solids: b.solids, items: () => b.items}; if (!goIn(s)) return base; if (host.indoors) b.fade = 1;
    const kids = this.holds(host, s).map(q => placed.clean(q)).filter(Boolean).map((q, i) => { placed.share(q.kind); return PE.Kinds[q.kind].make(host, {...q, pen: {x0: b.x0 + .6, x1: b.x1 - .6, z0: b.z0 + .6, z1: b.z1 - .6}}, `${id}-${i}`); });
    const shut = () => !b.open(), inner = kids.flatMap(k => k.solids || []); for (const i of inner) { i.of = b; i.shut = shut; } for (const k of kids) { const a = k.at && k.at(); if (a) { a.of = b; a.shut = shut; } }
    return {...base, solids: [...b.solids, ...inner], actions: kids.flatMap(k => k.actions || []), has: b.has, still: s.rotate ? null : b.flip ? 2 : 0, ground() { b.ground(); if (b.open() && !(view.you && view.passed({of: b}, view.you) > .1)) for (const k of kids) if (k.ground) k.ground(); },
      tick(dt) { b.tick(you, dt); for (const k of kids) if (k.tick) k.tick(dt); }, remove() { for (const k of kids) if (k.remove) k.remove(); }, items: () => b.open() ? [...b.items, ...kids.flatMap(k => k.items ? k.items().map(i => ({...i, of: b})) : [])] : b.items};
  }
};
}
