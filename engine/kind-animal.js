// PAPER ENGINE, kind-animal: animals, for placing: anything Animal Figure can make. Dogs and cats may be petted, or not.
// PART needs: base placed pets; is: Animals
PE.Kinds.animal = {
  name: 'Animal', group: 'Animals', indoors: true, turns: 1,
  uses: s => s.pet && /^(dog|cat)$/.test(s.beast.kind) ? ['petting'] : [],
  fresh: host => ({beast: PE.Kinds.animal.pets(host).plain('dog', 'lab'), name: '', pet: true, roam: 'near'}),
  options(host) {
    const pets = PE.Kinds.animal.pets(host);
    return [{k: 'beast', t: 'Look', type: 'look', page: 'animalfigure', clean: v => pets.beast(v), random: v => pets.random(v.kind), any: v => /^(dog|cat)$/.test(v.kind), another: 'Another one'},
      {k: 'name', t: 'Name', type: 'text', most: 20, plain: ''}, {k: 'pet', t: 'Can be petted', type: 'yes', plain: true, when: s => /^(dog|cat)$/.test(s.beast.kind)}, {k: 'roam', t: 'Goes', type: 'pick', plain: 'near', list: () => [['stay', 'Stays put'], ['near', 'Explores the area'], ['far', 'Goes anywhere']]}];
  },
  // was(o): settings from before there were other animals than dogs.
  was: {dog: (o, host) => { const pets = PE.Kinds.animal.pets(host), {breed, coat, ...s} = o; return {...s, kind: 'animal', beast: pets.plain('dog', Object.hasOwn(pets.breeds('dog'), breed) ? breed : 'lab', coat)}; }},
  pets: host => host.pets || (host.pets = PE.Pets(host)),
  size(s, host) { const {long} = PE.Kinds.animal.pets(host).sketch({beast: s.beast}); return [long * 2, Math.max(1, long * .6)]; },
  high: (s, host) => Math.max(1.2, PE.Kinds.animal.pets(host).sketch({beast: s.beast}).high),
  sketch(host, s) { const k = PE.Kinds.animal.pets(host).sketch({beast: s.beast}); return (x, z) => k.draw(x, z); },
  // A game that already has pets of its own looks after them all itself; otherwise they are looked after here, and petted if petting is among the parts.
  setup(host) {
    if (host.pets && host.ownPets) return {}; const pets = PE.Kinds.animal.pets(host), {view, you} = host;
    return {tick: dt => pets.tick(dt, you), items: skip => pets.items(skip), near: c => { const a = PE.Petting && pets.near(c); return a && {x: a.x, y: 0, high: 2, z: a.z, label: () => 'Pet', run: () => pet(a)}; }};
    // pet(a): the close-up takes over the picture until it is done.
    function pet(a) {
      let snap = null;
      const back = (b, v) => { const {g} = view; if (!snap || snap.W !== view.W || snap.H !== view.H) snap = host.snap(b); g.fillStyle = PE.PAPER; g.fillRect(0, 0, view.W, view.H); g.drawImage(snap.c, 0, v.y - snap.y, view.W, view.H); };
      const P = host.petting || (host.petting = PE.Petting({view, people: host.people, good: dt => host.life && host.life.soothe('pet', dt / 60), scene: (b, v) => host.petBack(b, v), keep: {get: () => host.keep.get('trust', {}), set: t => host.keep.set('trust', t)}}));
      host.petBack = back; document.body.classList.add('petting'); a.held = true; a.move = 'stand'; you.face = Math.sign(a.x - you.x) || 1; host.scene = {tick: P.tick, draw: P.draw, end: P.end};
      P.open(a, you.look, view.across(a.x, a.z) <= view.across(you.x, you.z) ? 1 : -1, huffy => { document.body.classList.remove('petting'); a.held = false; a.calm = huffy ? 12 : 5; pets.rest(a, huffy ? 'stand' : 'sit', huffy ? 0 : 4); host.scene = null; });
    }
  },
  make(host, s, id) {
    const b = s.pen || host.world.bounds, box = s.roam === 'far' ? [b.x0 + 1, b.x1 - 1, b.z0 + .6, b.z1 - .6] : s.roam === 'near' ? [Math.max(b.x0 + 1, s.x - 7), Math.min(b.x1 - 1, s.x + 7), Math.max(b.z0 + .6, s.z - 3), Math.min(b.z1 - .6, s.z + 3)] : [s.x, s.x, s.z, s.z];
    const pets = PE.Kinds.animal.pets(host), a = pets.add({beast: s.beast, name: s.name.trim(), id: `placed ${id}`, x: s.x, z: s.z, box, pettable: s.pet, face: 1}); return {at: () => a, remove: () => pets.remove(a)};
  }
};
