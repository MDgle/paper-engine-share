// PAPER ENGINE, cut-ride: things to ride: how you ride them and how they look. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base figure
PE.CutRide = ({Figure, FU, line3, poly, box, S, Game, OWN, saveOwn, Life}) => {
const shadeHex = PE.shade;
const BIG = 5 / 3;
const RIDES = [
  {id: 'skateboard', name: 'Skateboard', price: 120, speed: 2, push: 1.25, hop: 1, col: '#cc3311'},
  {id: 'longboard', name: 'Longboard', price: 180, speed: 2.5, push: 1, hop: 0, col: '#33a02c'},
  {id: 'scooter', name: 'Scooter', price: 130, speed: 2, push: 1.25, hop: .6, col: '#1f78b4'},
  {id: 'bike', name: 'Bike', price: 500, speed: 3, push: 1.25, hop: .6, col: '#ff9900'}
];
const TURNS = 48, RIDE_BASE = {bike: 'bike', skateboard: 'skate', longboard: 'carve', scooter: 'scoot'};
const PEDAL = .17 * 5 / 3 / FU, SOLE = 56;
const Rides = (() => {
  const deg = 180 / Math.PI, clamp1 = v => Math.max(-1, Math.min(1, v));
  const bend = (dx, down, a, b) => { const d = Math.max(Math.abs(a - b) + 1, Math.min(a + b - .5, Math.hypot(dx, down)));
    return {line: Math.atan2(dx, down) * deg, off: Math.acos(clamp1((a * a + d * d - b * b) / (2 * a * d))) * deg, fold: 180 - Math.acos(clamp1((a * a + b * b - d * d) / (2 * a * b))) * deg}; };
  const leg = (hip, [x, h, foot = 0]) => { const q = bend(x - hip[0], hip[1] - h, Figure.LEN.thigh, Figure.LEN.shin); return {thigh: q.line + q.off, knee: q.fold, foot, toe: foot > 0 ? foot : 0}; };
  const arm = (hip, lean, [x, h]) => { const r = lean / deg, sx = hip[0] - 38 * Math.cos(r) + 165 * Math.sin(r), sh = hip[1] + 62 + 165 * Math.cos(r) + 38 * Math.sin(r);
    const q = bend(x - sx, sh - h, Figure.LEN.upper, Figure.LEN.fore); return {upper: q.line - q.off, elbow: q.fold}; };
  const loop = (keys, t) => { const n = keys.length; let i = n - 1; while (i > 0 && keys[i][0] > t) i--;
    const K = j => { const w = Math.floor(j / n), k = keys[(j % n + n) % n]; return [k[0] + w, ...k.slice(1)]; }, [a, b, c, d] = [K(i - 1), K(i), K(i + 1), K(i + 2)], w = c[0] - b[0], u = (t - b[0]) / w;
    return b.slice(1).map((v, j) => { const m0 = (c[j + 1] - a[j + 1]) / (c[0] - a[0]) * w, m1 = (d[j + 1] - b[j + 1]) / (d[0] - b[0]) * w, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[j + 1] + (u3 - u2) * m1; }); };
  const pose = (hip, lean, near, far, na, fa, more) => ({x: hip[0], y: -hip[1], lean, tilt: 0, head: -lean * .55, nearLeg: leg(hip, near), farLeg: leg(hip, far), nearArm: na, farArm: fa, hand: 'fist', flow: .3, sa: 1, sb: 0, ...more});
  const GROUND = .13 * 5 / 3 / FU;
  const PUSH = [[0, 95, SOLE - GROUND + 4, 0], [.2, -40, SOLE - GROUND, 0], [.4, -185, SOLE - GROUND + 22, 28], [.55, -205, 95, 30], [.7, -120, SOLE + 14, 6], [.78, -110, SOLE, 0], [.9, -100, SOLE + 6, 0]];
  const HOP = {bike: 24, scooter: 40, skateboard: 60, longboard: 0};
  function at(id, t, how) {
    const hop = how === 'hop', still = how === 'still';
    if (id === 'bike') {
      const a = (still || hop ? .25 : t) * 2 * Math.PI, hip = [-62, 562 + (hop ? HOP.bike : 0)], lean = hop ? 34 : 27, hands = arm(hip, lean, [212, 600]), crank = .33 * 5 / 3 / FU;
      const foot = s => [s * Math.sin(a) * PEDAL - 42, crank + s * Math.cos(a) * PEDAL + SOLE, 10 - 8 * s * Math.cos(a)];
      return pose(hip, lean, foot(1), foot(-1), hands, {upper: hands.upper + 3, elbow: hands.elbow}, {});
    }
    if (id === 'longboard') {
      const w = still ? 0 : Math.sin(t * 2 * Math.PI), hip = [-8 + 8 * w, still ? 478 : 418 + 10 * Math.cos(t * 4 * Math.PI)], lean = still ? 4 : 15 + 5 * w;
      return pose(hip, lean, [105, SOLE], [-165, SOLE], {upper: -42 - 10 * w, elbow: 34}, {upper: 58 - 12 * w, elbow: 24}, {hand: 'open'});
    }
    const scoot = id === 'scooter', bars = [205, 575 - GROUND - 5], f = loop(PUSH, t), front = scoot ? 25 : 60;
    if (still || hop) {
      const hip = [scoot ? -10 : -20, (scoot ? 492 : 485) - (hop ? HOP[id] : 0)], lean = hop ? 18 : scoot ? 7 : 4, far = [scoot ? -125 : -125, SOLE, 0], h = arm(hip, lean, bars);
      return pose(hip, lean, [front, SOLE], far, scoot ? h : {upper: hop ? -45 : -12, elbow: hop ? 40 : 16}, scoot ? {upper: h.upper + 3, elbow: h.elbow} : {upper: hop ? 70 : 16, elbow: hop ? 30 : 18}, {hand: scoot ? 'fist' : 'open'});
    }
    const down = Math.max(0, Math.min(1, (SOLE + 30 - f[1]) / 70)), hip = [front - 45 + 12 * Math.cos(t * 2 * Math.PI), 462 - 48 * down], lean = (scoot ? 14 : 13) + 9 * down, h = arm(hip, lean, bars), sw = Math.cos((t - .05) * 2 * Math.PI);
    return pose(hip, lean, [front, SOLE], f, scoot ? h : {upper: -8 + 34 * sw, elbow: 30}, scoot ? {upper: h.upper + 3, elbow: h.elbow} : {upper: 6 - 36 * sw, elbow: 30}, {hand: scoot ? 'fist' : 'open'});
  }
  const frame = (c, r) => RIDE_BASE[r.id] + (c.y > .05 ? 'hop' : c.moving || r.id === 'bike' ? Math.floor((c.rideT || 0) * TURNS) % TURNS : 'still');
  return {at, frame, arm, leg, SECS: {bike: .95, skateboard: 1.35, longboard: 3.2, scooter: 1.25}};
})();
const rideLift = r => r.id === 'bike' ? 0 : .13 * BIG;
function drawRide(r, x, y, z, f, t = .25) {
  const dark = {front: '#232034', top: '#3a3550', side: '#15131f'}, col = {front: shadeHex(r.col, .85), top: r.col, side: shadeHex(r.col, .7), edge: '#232034'};
  if (r.id !== 'bike') {
    const L = r.id === 'longboard' ? .62 : r.id === 'scooter' ? .4 : .42, wz = .16;
    for (const dx of [-L + .12, L - .2]) for (const dz of [-wz, wz - .06]) box({x0: x + dx, x1: x + dx + .08, z0: z + dz, z1: z + dz + .06}, y, y + .08, dark);
    box({x0: x - L, x1: x + L, z0: z - .14, z1: z + .14}, y + .08, y + .13, col);
    if (r.id === 'scooter') {
      const fx = x + f * (L - .05);
      line3([fx, y + .12, z], [fx + f * .06, y + 1.05, z], '#8a8fb4', 4);
      line3([fx + f * .06, y + 1.05, z - .25], [fx + f * .06, y + 1.05, z + .25], '#232034', 4);
    }
    return;
  }
  const R2 = .33, wheel = cx => { const pts = Array.from({length: 16}, (_, i) => [cx + Math.cos(i / 16 * 6.283) * R2, y + R2 + Math.sin(i / 16 * 6.283) * R2, z]);
    poly(pts, null, '#232034', 3); line3([cx - R2, y + R2, z], [cx + R2, y + R2, z], '#8a8fb4', 1); line3([cx, y, z], [cx, y + 2 * R2, z], '#8a8fb4', 1); };
  const bx = x - f * .55, fx = x + f * .55, hub = y + R2, seat = [x - f * .12, y + .95, z], bars = [x + f * .42, y + 1.05, z], crank = [x, y + R2, z];
  wheel(bx); wheel(fx);
  for (const [a, b] of [[[bx, hub, z], seat], [[bx, hub, z], crank], [crank, seat], [crank, bars], [seat, bars], [bars, [fx, hub, z]]]) line3(a, b, r.col, 3.5);
  line3([seat[0] - .14, seat[1], z], [seat[0] + .14, seat[1], z], '#232034', 4);
  line3([bars[0], bars[1], z - .25], [bars[0], bars[1], z + .25], '#232034', 3);
  for (const s of [1, -1]) { const px = x + f * s * Math.sin(t * 6.283) * .17, py = crank[1] + s * Math.cos(t * 6.283) * .17; line3(crank, [px, py, z], '#232034', 3); line3([px - .07, py, z], [px + .07, py, z], '#232034', 4); }
}
function invRides() {
  const row = document.getElementById('invRides'); row.textContent = '';
  [{id: null, name: 'Walk'}, ...RIDES.filter(r => OWN.rides.includes(r.id))].forEach(r => {
    const b = document.createElement('button'); b.className = 'pb' + (OWN.ride === r.id ? ' sel' : ''); b.textContent = r.name; b.dataset.ride = r.id || '';
    b.onclick = () => { OWN.ride = r.id; saveOwn(); invRides(); }; row.appendChild(b);
  });
}
const Skate = (() => {
  function open(r) {
    S.menu = 'ask'; S.jx = S.jy = 0;
    if (OWN.rides.includes(r.id)) return Game.ask(`You own the ${r.name.toLowerCase()}. Ride it from the Inventory.`, [['OK', Game.close]]);
    Life.checkout(r.name, r.price, () => buy(r), Game.close);
  }
  function buy(r) {
    OWN.rides.push(r.id); saveOwn();
    try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
    Game.ask(`The ${r.name.toLowerCase()} is yours. Ride it from the Inventory.`, [['OK', Game.close]]);
    return true;
  }
  return {open, buy};
})();
return {RIDES, Rides, TURNS, RIDE_BASE, drawRide, rideLift, invRides, Skate};
};
