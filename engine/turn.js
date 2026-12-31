// PAPER ENGINE, turn: turning the view round, and the compass. The button flips the picture over like a card, and you see everything from the other side; a tap on the compass swings a
// quarter turn, to look along the street. PE.Turn({view, button, compass, can}): call tick(dt, stick) every frame and put what the controls read through steer().
// hold(n): look that way (0 north to 3 west) and stay so, with no button, until hold(null), which looks the old way again: for a room only made to be seen from one side.
// can(): may it turn now? Keys: T turns round, R a quarter.
// PART needs: base view look
PE.Turn = ({view, button, compass, can = () => true}) => {
  const LEN = .34, SWING = .5, SIN = [0, 1, 0, -1], COS = [1, 0, -1, 0], NAMES = ['north', 'east', 'south', 'west'], calm = matchMedia('(prefers-reduced-motion: reduce)');
  // q: the way you look, in quarter turns: 0 north, 1 east, 2 south, 3 west. flip, swing: how much of a flip or a quarter turn is left. held: the way the stick goes by.
  let q = 0, flip = 0, half = false, swing = 0, held = 0, dial = 0, shown = null, kept = null, shut = false, mine = null;
  const card = compass.querySelector('#compD'), words = [...compass.querySelectorAll('text')], busy = () => flip > 0 || swing > 0;
  // hud(): the compass turns its card so that the way you look is at the top, always the short way round.
  function hud() { const at = mine ? mine.at() * 180 / Math.PI : q * 90; if (shown === at) return; shown = at; const d = ((-at - dial) % 360 + 540) % 360 - 180; dial += d === -180 ? 180 : d; card.style.transform = `rotate(${dial}deg)`; for (const w of words) w.style.transform = `rotate(${-dial}deg)`; compass.setAttribute('aria-label', `Compass: facing ${NAMES[mine ? (Math.round(mine.at() / Math.PI * 2) % 4 + 4) % 4 : q]}. Tap to look a quarter turn round`); }
  // face(n): look that way at once.
  function face(n) { q = (n % 4 + 4) % 4; flip = swing = 0; view.canvas.style.transform = ''; view.look(q * Math.PI / 2, true); hud(); }
  function hold(n) { if (n != null) { if (kept == null) kept = q; if (busy() || q !== n) face(n); button.hidden = true; shut = true; } else if (n == null && kept != null) { const was = kept; kept = null; button.hidden = false; shut = false; if (was !== q) face(was); } }
  function round() { if (mine) return can() ? mine.by(Math.PI) : undefined; if (kept != null || busy() || !can()) return; if (calm.matches) return face(q + 2); flip = LEN; half = false; }
  function quarter() { if (mine) return can() ? mine.by(Math.PI / 2) : undefined; if (kept != null || busy() || !can()) return; if (calm.matches) return face(q + 1); q = (q + 1) % 4; swing = SWING; hud(); }
  // tick(dt, still): still: nobody is touching the stick, so from now on it goes by the way you look now.
  function tick(dt, still) {
    if (mine) return hud();
    if (flip > 0) { flip = Math.max(0, flip - dt); if (!half && flip <= LEN / 2) { half = true; const f = flip; face(q + 2); flip = f; } view.canvas.style.transform = flip > 0 ? `scaleX(${Math.max(.02, Math.abs(Math.cos((1 - flip / LEN) * Math.PI))).toFixed(3)})` : ''; }
    if (swing > 0) { swing = Math.max(0, swing - dt); const u = 1 - swing / SWING; view.look((q - 1 + u * u * (3 - 2 * u)) * Math.PI / 2); if (!swing) view.look(q * Math.PI / 2); }
    if (still) held = q;
  }
  // steer(i): the stick goes by the screen, a world goes by east and north. A stick held while you turn keeps its way until it is let go. up: how far up the screen it is pushed, for ladders.
  const steer = i => ({...i, x: i.x * COS[held] + i.y * SIN[held], y: i.y * COS[held] - i.x * SIN[held], side: i.x, up: i.y});
  // own(o): somebody's own eyes do the turning (engine/eyes.js): o.by(angle) turns them, o.at() is where they look; null: the view again.
  const own = o => { if (o && flip) face(q); mine = o; card.style.transition = o ? 'none' : ''; hud(); };
  button.addEventListener('click', round); compass.addEventListener('click', () => { if (!shut) quarter(); });
  addEventListener('keydown', e => { if (e.repeat || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 't') round(); else if (k === 'r') quarter(); }); hud();
  return {round, quarter, own, hold, face, tick, steer, get q() { return q; }, get busy() { return busy(); }};
};
