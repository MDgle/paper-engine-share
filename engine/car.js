// PAPER ENGINE, car: a car you get into and drive about, side on, turning round like a sheet of paper. PE.Car(view, world, {x, z, colour}) gives a car: put .solid in the world's solids and .action in
// its actions, call drive(c, input, dt) while c.car is it, and paint item(people).
// PART needs: base view world people; is: Cars to drive
PE.Car = (view, world, {x, z, colour = '#c0453d', enter}) => {
  const {clamp, shade, INK} = PE, LONG = 3.75, WIDE = 1.5, FAST = 17;
  const car = {x, z, face: 1, sx: 1, v: 0, vz: 0, roll: 0, driver: null};
  car.solid = {y0: 0, y1: 2.35, noclimb: true, car: true}; const place = () => Object.assign(car.solid, {x0: car.x - LONG, x1: car.x + LONG, z0: car.z - WIDE, z1: car.z + WIDE}); place();
  car.action = {r: 1.3, box: car.solid, high: 3.2, label: () => 'Get in', run: c => { car.driver = c; c.car = car; enter && enter(c); }}; const near = () => Object.assign(car.action, {x: car.x, z: car.z - WIDE - .3}); near();
  // leave(c): out on the near side, or wherever there is room.
  car.leave = c => { car.driver = null; c.car = null; car.v = car.vz = 0; place(); const spots = [[0, -WIDE - .6], [0, WIDE + .6], [-LONG - .6, 0], [LONG + .6, 0]].map(([a, b]) => [car.x + a, car.z + b]); return spots.find(([a, b]) => { const q = {x: a, y: 0, z: b}; world.push(q, 2.9); return Math.hypot(q.x - a, q.z - b) < .05; }) || spots[0]; };
  // drive(c, input, dt): the stick is where to go: it speeds up, and brakes by itself when you let go or turn back. run: faster.
  car.drive = (c, i, dt) => {
    const want = i.x * FAST * (i.run ? 1 : .6), slow = Math.sign(want) !== Math.sign(car.v) || Math.abs(want) < Math.abs(car.v); car.v += clamp(want - car.v, -(slow ? 26 : 9) * dt, (slow ? 26 : 9) * dt);
    if (Math.abs(i.x) > .2 && Math.sign(i.x) !== car.face && Math.abs(car.v) < 3) car.face = Math.sign(i.x); car.vz += (i.y * Math.min(5, 1.5 + Math.abs(car.v) * .5) - car.vz) * Math.min(1, dt * 6);
    const x0 = car.x; car.x += car.v * dt; car.z += car.vz * dt;
    // The car is a row of three round bumpers, each pushed out of what it meets.
    for (const o of [-2.3, 0, 2.3]) { const q = {x: car.x + o, y: 0, z: car.z}; const hit = world.push(q, 2.3, .12, 1.45, car.solid), dx = q.x - o - car.x; for (const p of world.pools) if (q.x > p.x0 - 1.5 && q.x < p.x1 + 1.5 && q.z > p.z0 - 1.5 && q.z < p.z1 + 1.5) q.z = q.z < p.z0 ? p.z0 - 1.5 : q.z;
      car.x += dx; car.z = q.z; if (hit && Math.abs(dx) > .001 && Math.sign(dx) !== Math.sign(car.v)) car.v *= -.15; }
    const b = world.bounds; car.x = clamp(car.x, b.x0 + LONG, b.x1 - LONG); car.z = clamp(car.z, b.z0 + 1, b.z1 - 1);
    car.roll += (car.x - x0) * car.face / .62; place(); near(); c.x = car.x; c.z = car.z; c.y = 0; c.doing = Math.abs(car.v) > .5 ? 'Drive' : 'In the car';
  };
  // park(x, z): it stands there now, facing east.
  car.park = (x, z) => { Object.assign(car, {x, z, face: 1, sx: 1, v: 0, vz: 0}); place(); near(); };
  car.tick = dt => { car.sx += clamp(car.face - car.sx, -dt * 6, dt * 6); };
  // The side of the car, facing right: x along it, y up.
  const BODY = [[-3.7, .55], [-3.72, 1.35], [-3.3, 1.5], [-2.5, 1.55], [-1.7, 2.3], [.6, 2.35], [1.65, 1.55], [3.3, 1.35], [3.72, 1.05], [3.7, .55]], GLASS = [[[-2.15, 1.55], [-1.55, 2.15], [-.6, 2.18], [-.6, 1.55]], [[-.4, 1.55], [-.4, 2.18], [.52, 2.2], [1.38, 1.55]]];
  function draw(people) {
    const {g} = view, s = car.sx || .02, at = (q, zz) => [car.x + q[0] * s, q[1], car.z + zz], n = view.z < car.z ? -1 : 1, near = q => at(q, n * WIDE), far = q => at(q, -n * WIDE), beside = Math.abs(view.z - car.z) > WIDE, away = i => { const q = car.x + (BODY[i][0] + BODY[i - 1][0]) / 2 * s; return Math.hypot(q - view.x, car.z - view.z); }, path = pts => { g.beginPath(); for (const q of pts) { const p = view.P(...q); if (p) g.lineTo(p[0], p[1]); } g.closePath(); };
    view.poly(BODY.map(far), shade(colour, .6)); for (const i of BODY.map((q, i) => i).slice(1).sort((a, b) => away(b) - away(a))) { const a = BODY[i - 1], b = BODY[i]; view.poly([near(a), far(a), far(b), near(b)], i === 4 || i === 6 ? '#cfe3ea' : shade(colour, i === 5 ? 1.15 : 1.05)); }
    if (!beside) return;
    view.poly(BODY.map(near), colour); for (const w of GLASS) { view.poly(w.map(near), '#cfe3ea'); }
    if (car.driver) { g.save(); path(GLASS[1].map(near)); g.clip(); people.draw({x: car.x - .15 * s, y: .1, z: car.z + n * WIDE, sx: s * -n, look: car.driver.look, frame: 'sit:0'}); g.restore(); view.poly(GLASS[1].map(near), null); }
    view.poly([[-.5, .7], [-.5, 1.5], [1.3, 1.5], [1.3, .7]].map(near), null, shade(colour, .6)); view.poly([[-.3, 1.3], [.1, 1.3]].map(near), null, INK, 2, true); view.poly([[3.4, 1.05], [3.7, 1], [3.7, 1.2], [3.4, 1.28]].map(near), '#ffe9a0'); view.poly([[-3.71, 1.1], [-3.45, 1.1], [-3.45, 1.35], [-3.71, 1.33]].map(near), '#d8424a');
    for (const w of [-2.35, 2.35]) { const p = view.P(...near([w, .62])); if (!p) continue; const r = .62 * p[2], s = (car.sx || .02) * Math.max(.2, Math.abs(view.c)) * -n; g.lineWidth = 1.5; g.strokeStyle = INK; for (const [k, c] of [[1, '#2b2a33'], [.58, '#c9c4bc']]) { g.beginPath(); g.ellipse(p[0], p[1], r * k * Math.max(.05, Math.abs(s)), r * k, 0, 0, 7); g.fillStyle = c; g.fill(); g.stroke(); }
      for (let n = 0; n < 5; n++) { const a = car.roll * Math.sign(s) + n * Math.PI * .4; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + Math.cos(a) * r * .55 * Math.abs(s), p[1] + Math.sin(a) * r * .55); g.stroke(); } }
  }
  car.item = people => ({...car.solid, y1: 2.35, draw: () => draw(people)});
  return car;
};
