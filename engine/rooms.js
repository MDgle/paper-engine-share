// PAPER ENGINE, rooms: a room apart. You go in, and only the room is there: the place outside waits, undrawn and unworked, and you come out of it where you went in. A room can lead to more rooms.
// PE.Room(host, o) takes you in. o: {name, wide, deep, tall, at: [x, z] where you come in, way: [east, north] you look, solids, actions (as engine/world.js has them, from the room's own corner), folk: [{x, z, look, name, says}],
//   lens(): {d, pitch}, paint(): the floor, walls and doorways, items(): what stands, over(): what is painted last, walk(you, way, dt): called as you walk; tick(dt); left(): you have gone}. It gives the room; room.out() takes you out again.
// host.room is where you are, or null. Anything with tick(dt, input), draw() and near() can be one: a place of quite another kind (its own eyes, its own way of walking) too, by PE.Room.apart(host, it).
// A game's loop asks: with host.room set, room.tick(dt, input) in place of its own step, room.draw() in place of its picture, room.near() for what A is for.
// PART needs: base view world move people; is: Rooms you go into
PE.Room = (host, o) => {
  const {view, people, you} = host, {clamp} = PE, bounds = {x0: .6, x1: o.wide - .6, z0: .5, z1: o.deep - .6}, folk = (o.folk || []).map(f => ({state: 'ground', frame: 'stand:0', sx: 1, face: 1, y: 0, way: [0, -1], ...f, look: people.look(f.look)}));
  const talks = folk.map(f => ({x: f.x, z: f.z, r: f.reach || 1.8, at: {x: f.x, y: 0, z: f.z, high: 3}, label: () => 'Talk', run() { f.way = [Math.sign(you.x - f.x) || 1, 0]; host.placed.say(f, f.says || 'Hello.', f.name || ''); }}));
  const world = PE.World({bounds, solids: o.solids || [], actions: [...(o.actions || []), ...talks]}), move = PE.Mover(world, {view});
  // Nobody stands in anybody else.
  const apart = () => { for (const f of folk) { const dx = you.x - f.x, dz = you.z - f.z, d = Math.hypot(dx, dz); if (d < .65 && d > 1e-6) { you.x = f.x + dx / d * .65; you.z = f.z + dz / d * .65; } } };
  const who = c => ({who: true, ...view.flat(c.x, c.z, .3), y0: c.y, y1: c.y + 2.9, draw() { host.shadow(c); people.draw({...c, ...move.spot(c)}); }});
  // aim(dt): the lens looks in from the front, and stays between the side walls.
  const aim = dt => { const l = o.lens ? o.lens() : {d: 17 * view.k, pitch: 24}, half = view.W / 2 / view.F * (l.d + 2), m = o.wide / 2; view.aim(half > m ? m : clamp(you.x, half - 1, o.wide - half + 1), 0, you.z, dt, l); };
  const room = {name: o.name, world, move, near: () => you.state === 'ground' && you.stance === 'stand' ? world.action(you) : null,
    tick(dt, i) { move.step(you, i, dt); apart(); if (o.tick) o.tick(dt); for (const f of folk) view.face(f, dt); if (o.walk && you.state === 'ground') { const m = Math.hypot(i.x, i.y); if (m > .05) o.walk(you, [i.x / m, i.y / m], dt); } },
    draw() { aim(view.dt); o.paint(); view.paint([...(o.items ? o.items() : []), ...folk.map(who), who(you)], null); if (o.over) o.over(); }, aim, left: o.left};
  PE.Room.apart(host, room); move.free(you, ...o.at); you.way = o.way || [0, 1]; aim(0); return room;
};
// apart(host, it): it is where you are now, in place of the room before it, if you were in one; from: where you stood outside. it.out(): back to there.
PE.Room.apart = (host, it) => {
  const {you, view} = host, was = host.room; if (host.pad) host.pad.clear(); if (host.talk) host.talk.end(); it.from = was ? was.from : {x: you.x, z: you.z, way: you.way, turn: view.turn}; if (was && was.left) was.left(); if (host.eyes) host.eyes.drop();
  it.out = () => { if (host.room !== it) return; host.room = null; if (it.left) it.left(); if (host.talk) host.talk.end(); host.move.free(you, it.from.x, it.from.z); const w = it.from.way || [0, 1]; you.way = [-w[0], -w[1]]; view.look(it.from.turn, true); host.fade = 1; if (host.face) host.face(); if (host.pad) host.pad.clear(); };
  host.room = it; view.look(0, true); host.fade = 1; return it;
};
