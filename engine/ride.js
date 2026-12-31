// PAPER ENGINE, ride: skateboard, longboard, scooter and bike: bought, picked in the inventory, and ridden wherever you would walk out of doors (engine/cut-ride.js). In a building, in water and on a ladder you are on foot.
// PE.Ride(host) gives {open(ride, at): buy it, or get on or off it, ask(who): which one, RIDES, rows(box): the row of the inventory}. While you ride, you.ride is {speed, push: how much harder B is, hop: how high it jumps, as a share of a jump, pose(), draw()}: engine/move.js and people.js know no more than that.
// PART needs: base placed purse talk poses people cut-ride; is: Things to ride
PE.Ride = host => host.ride || (host.ride = (() => {
  const {view, you, people} = host, {OWN, save} = PE.things(host), till = PE.till(host), bag = () => host.systems && host.systems.on('bag'), at = {x: 0, y: 0, z: 0, k: 1, a: [1, 0], b: [0, 1]};
  // What it is drawn with: a ride is drawn once, going right at 0, 0, and at() lays that along the way you go: a is ahead, b to its far side.
  const T = ([x, y, z]) => [at.x + at.k * (x * at.a[0] + z * at.b[0]), at.y + at.k * y, at.z + at.k * (x * at.a[1] + z * at.b[1])];
  const line3 = (p, q, c, w = 2) => view.poly([T(p), T(q)], null, c, w, true), poly = (l, fill, edge, w) => view.poly(l.map(T), fill, edge || null, w || 1);
  const box = (b, y0, y1, c) => { const side = (l, n, fill) => { const q = l.map(T), m = [0, 1, 2].map(i => (q[0][i] + q[2][i]) / 2), d = [n[0] * at.a[0] + n[2] * at.b[0], n[1], n[0] * at.a[1] + n[2] * at.b[1]]; if ((view.x - m[0]) * d[0] + (view.h - m[1]) * d[1] + (view.z - m[2]) * d[2] > 0) view.poly(q, fill, c.edge || null, 1); }, {x0, x1, z0, z1} = b;
    for (const [x, n] of [[x0, -1], [x1, 1]]) side([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [n, 0, 0], c.side); for (const [z, n] of [[z1, 1], [z0, -1]]) side([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, n], c.front); side([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], c.top); };
  const cut = PE.CutRide({Figure: window.FF.Figure, FU: PE.Poses.UNIT, line3, poly, box, S: till.S, Game: {...till.Game, ask: (q, l) => till.Game.ask(bag() ? q : q.replace(' Ride it from the Inventory.', ''), l)}, OWN, saveOwn: save, Life: till}), {RIDES, Rides} = cut, RE = /^(bike|skate|carve|scoot)/;
  // Its poses join the others: 48 to one turn, one stopped, one in the air.
  for (const [id, key] of Object.entries(cut.RIDE_BASE)) { PE.Poses.LIST[key] = {n: cut.TURNS, at: t => Rides.at(id, t)}; for (const how of ['still', 'hop']) PE.Poses.LIST[key + how] = {n: 1, at: () => Rides.at(id, 0, how)}; }
  const RIDE = Object.fromEntries(RIDES.map(r => [r.id, {...r,
    // pose(c, going, dt, air): the picture of whoever rides it now.
    pose(c, going, dt, air) { if (going) c.rideT = ((c.rideT || 0) + dt / Rides.SECS[r.id] * (c.pushing ? r.push : 1)) % 1; c.frame = Rides.frame({y: air ? 1 : 0, moving: going, rideT: c.rideT}, r).replace(/\d+$/, ':$&').replace(/(still|hop)$/, '$1:0'); c.key = 'ride'; c.doing = 'Ride'; },
    // draw(c, body): the ride under them, and them on it; coming towards you, its bars are nearer than they are.
    draw(c, body) {
      if (!RE.test(c.frame)) return body(c); const k = 1 + .22 * ((c.look.body || {}).height || 0) / 100, e = c.end, f = Math.sign(c.sx) || 1, ahead = [view.s, view.c], right = [view.c, -view.s];
      Object.assign(at, {x: c.x, y: c.y, z: c.z, k: k * 5 / 3, a: e ? ahead.map(n => n * (e === 'back' ? 1 : -1)) : right.map(n => n * f), b: e ? right : ahead}); const it = () => cut.drawRide(r, 0, 0, 0, 1, c.rideT || 0), over = e === 'front' && (r.id === 'bike' || r.id === 'scooter');
      if (!over) it(); body({...c, y: c.y + cut.rideLift(r) * k}); if (over) it(); }}]));
  // The one you ride now, or none: a car, a room, a building, water and lying low put you on foot.
  Object.defineProperty(you, 'ride', {configurable: true, enumerable: true, get() { return OWN.ride && RIDE[OWN.ride] && !you.car && !host.room && you.want !== 'prone' && !host.placed.inside(you) && !(host.within && host.within(you)) && !host.world.pool(you.x, you.z) ? RIDE[OWN.ride] : null; }});
  const get = id => { OWN.ride = id; save(); };
  // open(r, who): without an inventory to pick it in, you get on and off where it stands.
  function open(r, who) { till.at = who; if (!OWN.rides.includes(r.id) || bag()) return cut.Skate.open(r); const on = OWN.ride === r.id; till.Game.ask(`You own the ${r.name.toLowerCase()}.`, [[on ? 'Walk again' : 'Ride it', () => get(on ? null : r.id)], ['Close']]); }
  return {RIDES, open, ask: who => host.talk.ask(who, 'Which one?', [...RIDES.map(r => [`${r.name} $${r.price}`, () => open(r, who)]), ['Bye']]), get, rows(box) { if (!OWN.rides.length) return; box.insertAdjacentHTML('beforeend', '<h3>Rides</h3><div class="invRow" id="invRides" style="flex-wrap:wrap"></div>'); cut.invRides(); }};
})());
PE.Sells.rides = {name: 'Things to ride', part: 'ride', open: (host, at) => PE.Ride(host).ask(at)};
