// PAPER ENGINE, controls: a joystick wherever a finger lands on the left of the screen, round buttons on the right, and a keyboard.
// PE.Controls({canvas, A, B, C, stick, onA(), blocked(), talk()}): read() gives the input a Mover takes. A: jump and use. B: held, run; tap: it was just pressed. C: tap crouch, hold to lie flat (in water: go under).
// talk(): the bubbles (engine/talk.js), if there are any: while one is up the joystick at rest is a D-pad, and A and B are for it.
// Keys: arrows or WASD, space or Z (A), shift or X (B), C (C).
// PART needs: base
PE.Controls = ({canvas, A, B, C, stick, onA = () => false, blocked = () => false, talk = () => null}) => {
  const knob = stick.firstElementChild, SIZE = 50, HOLD = .32, HOME = 92, keys = new Set(), one = {}; let id = null, base = [0, 0], j = [0, 0], run = false, down = 0, flat = false, t = 0, aDown = false; // aDown: A is held now (combat tells a tap from a hold)
  const put = (e, x, y) => { e.style.transform = `translate(${x}px,${y}px)`; }, home = () => [HOME, innerHeight - HOME], rest = () => { id = null; j = [0, 0]; put(stick, ...home()); put(knob, 0, 0); stick.classList.remove('on'); }, asks = () => { const l = talk(); return l && l.on ? l : null; };
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); const l = asks(); if (id !== null || e.clientX > innerWidth * .6 || blocked() && !l) return; id = e.pointerId; base = [e.clientX, e.clientY]; stick.classList.add('on'); try { canvas.setPointerCapture(id); } catch (_) {}
    if (!l) return put(stick, ...base); const h = home(); if (Math.hypot(base[0] - h[0], base[1] - h[1]) < 62) { l.press(base[0] - h[0], base[1] - h[1]); base = h; }
  });
  canvas.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const l = asks(), x = e.clientX - base[0], y = e.clientY - base[1]; if (l) { if (Math.hypot(x, y) >= 14) l.press(x, y); return; } const d = Math.hypot(x, y), k = d > SIZE ? SIZE / d : 1, m = Math.min(1, d / SIZE); put(knob, x * k, y * k); j = m < .15 ? [0, 0] : [x / d * (m - .15) / .85, -y / d * (m - .15) / .85]; });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (e.pointerId === id) { const l = asks(); if (l) l.press(0, 0); rest(); } });
  const pressA = () => { const l = asks(); if (l) l.A(); else if (!blocked() && !onA()) one.jump = true; }, pressB = () => { const l = asks(); if (l) l.B(); else { if (!run && !blocked()) one.tap = true; run = true; } }, pressC = on => { if (on) { if (!down && !asks()) { down = t || 1e-6; flat = false; } } else if (down) { if (!flat) one.down = true; down = 0; } };
  const wire = (b, on, off) => { b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('down'); on(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { b.classList.remove('down'); if (off) off(); }); b.addEventListener('contextmenu', e => e.preventDefault()); };
  wire(A, () => { aDown = true; pressA(); }, () => { aDown = false; }); wire(B, pressB, () => { run = false; }); wire(C, () => pressC(true), () => pressC(false));
  const key = e => e.key.length === 1 ? e.key.toLowerCase() : e.key, STEP = {ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1};
  addEventListener('keydown', e => { const k = key(e), l = asks(); if (e.repeat || blocked() && !l || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (/^(Arrow| )/.test(k)) e.preventDefault(); if (l) { if (STEP[k]) l.step(STEP[k]); else if (k === ' ' || k === 'z' || k === 'Enter') { e.preventDefault(); l.A(); } else if (k === 'x' || k === 'Escape') l.B(); return; } if (k === ' ' || k === 'z') { aDown = true; pressA(); } else if (k === 'c') pressC(true); else if (k === 'x' || k === 'Shift') pressB(); else keys.add(k); });
  addEventListener('keyup', e => { const k = key(e); if (k === ' ' || k === 'z') aDown = false; if (k === 'c') pressC(false); if (k === 'x' || k === 'Shift') run = false; keys.delete(k); });
  const clear = () => { keys.clear(); run = false; down = 0; aDown = false; delete one.jump; delete one.down; delete one.tap; rest(); }; addEventListener('blur', clear); addEventListener('resize', rest); rest();
  // read(dt): what is pressed now. jump, down and flat are true once for each press.
  function read(dt) {
    t += dt; const has = (...k) => k.some(q => keys.has(q)) ? 1 : 0; let x = j[0] + has('ArrowRight', 'd') - has('ArrowLeft', 'a'), y = j[1] + has('ArrowUp', 'w') - has('ArrowDown', 's'); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    const i = {x, y, run, jump: !!one.jump, down: !!one.down, tap: !!one.tap, flat: false, hold: !!down, a: aDown}; if (down && !flat && t - down > HOLD) i.flat = flat = true; one.jump = one.down = one.tap = false; return i;
  }
  return {read, clear, rest};
};
