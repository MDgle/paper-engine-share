// PAPER ENGINE, eyes: the other cameras: forward facing, the usual picture with everybody seen from in front and behind as they go; first person, from your own eyes; and over the shoulder, close behind you. In the last two the stick up and down walks, left and right turns; the turn button looks behind you, a tap on the compass a quarter round.
// PE.Eyes({view, you, turn, able()}): able(): is this a spot to look from (not in a car, or a building that is only made to be seen from its front)? It gives on: is one of them switched on; mode: which, or ''; set(which): 'ahead', 'first' (or true), 'shoulder', or false for the usual one; next(): the next in PE.Eyes.ALL; first: is it your own eyes now, so you aren't seen; active(): is the picture from
// your eyes now; steer(stick, dt): the stick as a Mover takes it (east and north); see(): call it before drawing, so the view looks out of your eyes; drop(): and back to the usual lens; sees(at): is that in front of you?
// PART needs: base view turn; is: Other cameras
PE.Eyes = ({view, you, turn, able = () => true}) => {
  // a: the way you look, in radians round from north. left: how much of a turn by a button is still to come. h: how high your eyes are.
  const HIGH = {stand: 2.55, crouch: 1.6, prone: .6}; // far, side, high: how far behind you the lens is, how far to your right and how high. mid: where the horizon is, down the screen. F: how much it enlarges, by the width and by the height.
  const LENS = {shoulder: {far: 3.5, side: .8, high: 3.35, mid: [.42, .42], F: [.95, 1.1]}};
  let mode = '', now = false, a = 0, left = 0, h = null, bob = 0; const {clamp} = PE;
  const own = {by(n) { if (Math.abs(left) < .01) left = n; }, at: () => a};
  function active() {
    const own_ = mode && mode !== 'ahead', is = !!own_ && able(); view.behind = mode === 'ahead' || is && mode !== 'first'; view.from = is ? () => a : null; if (is === now) return now; now = is; h = null; left = 0; if (is) { const w = you.way; a = w ? Math.atan2(w[0], w[1]) : view.turn; } else drop(); turn.own(is ? own : null); return now;
  }
  function steer(i, dt) {
    const go = Math.sign(left) * Math.min(Math.abs(left), dt * 7); a += go; left -= go; const held = /climb|ladder|pull/.test(you.state), w = Math.abs(i.y) < .12 ? 0 : i.y * (i.y < 0 ? .6 : 1);
    if (!held && mode !== 'first' && !w) you.way = [Math.sin(a), Math.cos(a)]; if (!held) a += Math.sign(i.x) * Math.abs(i.x) ** 1.6 * 2.3 * dt; const up = you.y + (HIGH[you.stance] || HIGH.stand); h = h == null || Math.abs(up - h) > 6 ? up : you.state === 'air' ? h + (up - h) * Math.min(1, dt * 30) : h + (up - h) * Math.min(1, dt * 12);
    if (w && you.state === 'ground') bob += dt * (i.run ? 11 : 7) * Math.abs(w); return {...i, x: Math.sin(a) * w, y: Math.cos(a) * w, side: i.x, up: i.y};
  }
  function see() { const {W, H} = view, tall = H > W, L = LENS[mode]; if (L) return view.see({x: you.x - Math.sin(a) * L.far + Math.cos(a) * L.side, z: you.z - Math.cos(a) * L.far - Math.sin(a) * L.side, y: (h == null ? you.y : h - HIGH.stand) + L.high, turn: a, F: Math.min(W * L.F[0], H * L.F[1]), mid: H * L.mid[tall ? 0 : 1], near: .3}); view.see({x: you.x, y: (h == null ? you.y + HIGH.stand : h) + Math.sin(bob) * .035, z: you.z, turn: a, F: tall ? Math.min(W * .9, H * .55) : Math.min(W * .56, H * 1.1), mid: H * (tall ? .44 : .46), near: .15}); }
  const drop = () => view.see(null), sees = p => { if (mode !== 'first') return true; const x = p.x - you.x, z = p.z - you.z, d = Math.hypot(x, z); return d < .9 || (x * Math.sin(a) + z * Math.cos(a)) / d > .45; };
  return {active, steer, see, drop, sees, set(to) { const was = mode; mode = to === true ? 'first' : PE.Eyes.ALL.some(q => q[0] === to) ? to || '' : ''; if (was !== mode) h = null; active(); }, next() { const l = PE.Eyes.ALL.map(q => q[0]); this.set(l[(l.indexOf(mode) + 1) % l.length]); }, get on() { return !!mode; }, get mode() { return mode; }, get first() { return now && mode === 'first'; }, get says() { return PE.Eyes.says(mode); }, get now() { return now; }, get a() { return a; }, face(n) { a = n; }};
};
// Every camera, in the order the button goes through them. says(m): its name, for what a level keeps (false, true for first person, or its id).
PE.Eyes.ALL = [['', 'Standard'], ['ahead', 'Forward facing'], ['first', 'First person'], ['shoulder', 'Over the shoulder']]; PE.Eyes.says = m => PE.Eyes.ALL.find(q => q[0] === (m === true ? 'first' : m || ''))[1];
