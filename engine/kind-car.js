// PAPER ENGINE, kind-car: cars, for placing, in any colour, facing either way. A at one: it takes you to any place (engine/drive.js); with drive on you can choose to drive it about yourself instead. rides: what is of this kind goes along to another place with you in it.
// PART needs: base placed car move drive
PE.Kinds.car = {
  name: 'Car', group: 'Things/Plain', rides: true, turns: 2, high: 2.4, solid: true,
  long: 3.75, deep: 1.5,
  fresh: () => ({colour: '#c0453d', drive: false}),
  options: () => [{k: 'colour', t: 'Color', type: 'colour', plain: '#c0453d'}, {k: 'drive', t: 'You can drive it yourself', type: 'yes', plain: false}],
  size: () => [7.5, 3],
  one(host, s, x, z) { const car = PE.Car(host.view, host.world, {x, z, colour: s.colour, enter: c => host.move.hold(c)}); if (s.turn) car.face = car.sx = -1; return car; },
  // roadside(host, x, z, n): a tree along the road out of a place, as the trees of this game are.
  roadside(host, x, z, n) { const K = PE.Kinds.tree; if (!K) return null; const s = {...K.fresh(host), kind: 'tree', x, z}, t = K.make(host, s, {}); return t.items ? t.items()[0] : null; },
  sketch(host, s) { return (x, z) => this.one(host, s, x, z).item(host.people).draw(); },
  make(host, s) { const car = this.one(host, s, s.x, s.z); const D = host.drive || (host.drive = PE.Drive(host)), get = car.action.run, t = () => host.placed.list.find(t => t.at && t.at() === car);
    Object.assign(car.action, {at: {get x() { return car.x; }, get z() { return car.z; }, y: 0, high: 3.2}, label: () => s.drive ? 'Your car' : 'Drive to', run: c => D.offer(t(), s.drive, () => get(c))});
    return {solids: [car.solid], actions: [car.action], ride: get, at: () => car, tick: dt => car.tick(dt), items: () => [Object.assign(car.item(host.people), {car})], remove() { if (host.you.car === car) { const [x, z] = car.leave(host.you); host.move.free(host.you, x, z); } }}; }
};
