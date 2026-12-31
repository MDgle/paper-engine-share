// PAPER ENGINE, cut-hosp: the hospital, and the days in it going by. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base look cut-skip cut-day
PE.CutHosp = ({S, g, size, Jobs, Scene, Life, Bills, Ties, Net, Game, player, stop, home, saveClock}) => {
const {dayOf, nightAt} = PE.DAY, PAPER = PE.PAPER, SkipBtn = PE.CutSkip(), {DAY_LEN, NIGHT_LEN} = PE.DAY; let W = 0, H = 0;
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const DN = new Map();
function dn(n, d) {
  const q = Math.round(S.night * 40); if (!q) return d; if (q === 40) return n;
  const k = n + d + q; let c = DN.get(k);
  if (!c) { const a = hexRGB(n), b = hexRGB(d), t = q / 40;
    c = '#' + a.map((v, i) => Math.round(b[i] + (v - b[i]) * t).toString(16).padStart(2, '0')).join(''); DN.set(k, c); }
  return c;
}
const STARS = Array.from({length: 90}, (_, i) => [(i * 97.13) % 1, ((i * 53.7) % 1) ** 1.6, .4 + ((i * 31.1) % 1) * 1.2]);
const Hosp = (() => {
  const DAY = 5, REST = 5, COST = {day: 600, most: 1000}, len = () => DAY_LEN + NIGHT_LEN; let from = 0, to = 0, t0 = 0, O = {};
  function stay() { let {ex, ill} = Life.L; let h = 0; while ((ex > 0 || ill > 0) && h < 24 * 14) { ex -= REST * (ill >= 30 ? .5 : 1); ill -= 2; h++; } return h; }
  function go1(o = {}) {
    O = o; if (Jobs.J.on) { if (!Jobs.J.ended) Jobs.end(); Jobs.leave(); }
    stop();
    from = S.clock; to = O.jail ? Math.round(S.clock / len() + O.jail.days) * len() : Math.ceil((S.clock + Math.max(18, stay(), (O.days || 0) * 24) * 60) / len()) * len();
    t0 = S.t; Life.save();
    S.menu = 'hospital'; S.fade = 1; ui(true); touch();
  }
  const ui = on => { document.body.classList.toggle('away', on); };
  const left = () => Math.max(1, Math.round((to - S.clock) / len()));
  function touch(yes) { if (yes && SkipBtn.on) return skip(); SkipBtn.show(skip, () => { const n = left(); return `Skip ${n} day${n > 1 ? 's' : ''}`; }); }
  function skip() { if (S.menu !== 'hospital') return; t0 = -1e9; SkipBtn.hide(); tick(); }
  function tick() {
    S.clock = Math.min(to, from + (S.t - t0) / Math.min(DAY, 20 / ((to - from) / len())) * len()); S.night = nightAt(S.clock);
    if (S.clock < to) return; SkipBtn.hide();
    Life.crave((to - from) / 60, true); Life.strained((to - from) / 60); Life.weigh(); Object.assign(Life.L, {ex: 0, awake: 0, tired: {}, short: 0}, {zz: 8, bad: 0}, O.jail ? {} : {ill: 0, pills: 0}, O.hurt ? {hurt: O.hurt} : {}, { food: Math.max(Life.L.food, 60), day: dayOf(S.clock)}); Life.save(); saveClock(); Net.sleep(S.clock);
    if (O.jail) return out();
    const cost = Math.min(COST.most, Math.ceil((to - from) / len() * COST.day / 50) * 50);
    Bills.treated(cost); Life.hit('hospital'); if (O.then) { const o = {jail: O.then, say: O.say, cost, first: O.first}; return O.first ? Scene.play(['custody', 'back', 'bars'], () => go1(o), {}) : go1(o); }
    back(); bill('', true); Ties.visit();
  }
  function back() { S.menu = null; ui(false); home(); }
  function out() {
    Bills.charge(Bills.COURT, O.jail.fine); Life.hit('jail'); back(); S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = player;
    Game.ask([`Day ${dayOf(S.clock)}. You did ${O.jail.days} days for drunk driving.`, `Court fine: $${O.jail.fine}`, ...(O.cost ? [`Hospital bill: $${O.cost}`] : []), ...(O.say ? O.say() : []), 'Pay at your desk.'].join('\n'), [['OK', Game.close]]);
  }
  function bill(msg, home) {
    const n = Bills.debt().left; S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = player;
    Game.ask((home ? `Day ${dayOf(S.clock)}. You're better.\n${O.say ? O.say().join('\n') + '\n' : ''}` : '') + `Hospital bill: $${n}` + (msg ? '\n' + msg : ''), [[`Pay cash $${n}`, () => { if (Bills.settle()) return Game.close(); Life.hit('broke'); bill('Not enough money.'); }], Bills.on ? [`$${Bills.MONTHLY} a month`, Game.close] : ['Pay what you have', () => { Bills.empty(); Game.close(); }]]);
  }
  function draw() {
    [W, H] = size(); if (O.first) return Scene.stay(O.jail, O.jail ? (S.clock - from) / len() : 0, O.hurt);
    const u = ((S.clock % len()) + len()) % len(), n = S.night, gy = H * .82, k = Math.min(W / 420, H / 400), X = x => W / 2 + x * k, Y = y => gy - y * k, R1 = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(X(x), Y(y + h), w * k, h * k); };
    const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, dn('#05040f', '#2f7fd1')); sky.addColorStop(1, dn('#2c2457', '#cfe8f7')); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff'; for (const [sx, sy, r] of STARS) { g.globalAlpha = .7 * n; g.fillRect(((sx * 1.3) % 1.05) * W, sy * gy * .7, r, r); } g.globalAlpha = 1;
    const arc = (f, c, r) => { if (f < 0 || f > 1) return; g.fillStyle = c; g.beginPath(); g.arc(W * (f * 1.1 - .05), gy - Math.sin(Math.PI * f) * gy * .82, r * k, 0, 7); g.fill(); };
    arc(u / DAY_LEN, '#ffe27a', 22); arc((u - DAY_LEN) / NIGHT_LEN, PAPER, 17);
    g.fillStyle = dn('#3a3a5c', '#ffffff'); g.globalAlpha = .75; for (let i = 0; i < 5; i++) { const x = ((i * .27 + S.t * (.09 + i * .012)) % 1.4 - .2) * W, y = gy * (.12 + .1 * (i * 2 % 5)); for (const [a, b, r] of [[-20, 4, 12], [0, 0, 17], [20, 4, 12]]) { g.beginPath(); g.arc(x + a * k, y + b * k, r * k, 0, 7); g.fill(); } } g.globalAlpha = 1;
    g.fillStyle = dn('#16382c', '#4f8f5b'); g.fillRect(0, gy, W, H - gy); g.fillStyle = dn('#23222e', '#6d6f78'); g.fillRect(0, gy + 22 * k, W, H);
    g.fillStyle = PAPER; for (let x = -200; x < 200; x += 44) g.fillRect(X(x), gy + 40 * k, 20 * k, 3 * k);
    const word = (t, y) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 ${15 * k}px "Exo 2",system-ui,sans-serif`; g.fillText(t, X(0), Y(y)); };
    if (O.jail) {
      const c = dn('#3d3f4c', '#a9adb2'), c2 = dn('#33343f', '#8d9299'), bars = (x, y, i) => { R1(x, y, 11, 17, n > .5 && i % 3 ? '#f5cf6b' : dn('#1c1d2a', '#5b6470')); for (let b = 2; b < 11; b += 3.4) R1(x + b, y, 1, 17, '#232034'); };
      R1(-163, 0, 326, 99, PAPER); R1(-160, 0, 320, 96, c); R1(-160, 88, 320, 8, c2); for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) if (i < 5 || i > 6) bars(-150 + i * 26, 22 + j * 32, i * 5 + j);
      R1(-43, 0, 86, 125, PAPER); R1(-40, 0, 80, 122, c2); R1(-14, 0, 28, 38, '#232034'); R1(-40, 98, 80, 20, dn('#2b2740', '#34323f')); word('JAIL', 103);
      R1(124, 0, 26, 150, c2); R1(116, 150, 42, 24, dn('#f5cf6b', '#8fc4dc')); R1(112, 174, 50, 7, '#34323f');
      g.strokeStyle = dn('#6d6f86', '#e2e1ea'); g.lineWidth = 1.2 * k; g.beginPath(); for (let x = -260; x < 260; x += 9) { g.moveTo(X(x), Y(-14)); g.lineTo(X(x + 34), Y(22)); g.moveTo(X(x + 34), Y(-14)); g.lineTo(X(x), Y(22)); } g.stroke(); g.beginPath(); for (let x = -260; x < 290; x += 8) { g.moveTo(X(x + 5), Y(26)); g.arc(X(x), Y(26), 5 * k, 0, 7); } g.stroke();
      return label();
    }
    const wall = dn('#4b4459', '#d9cdb8'), wing = dn('#3f394f', '#c4b69e'), lit = (i, j) => (i * 7 + j * 5 + Math.floor(S.clock / 180)) % 3 ? '#f5cf6b' : '#33406a', pane = (x, y, i, j) => { g.fillStyle = n > .5 ? lit(i, j) : '#a9cfee'; g.fillRect(X(x), Y(y + 15), 13 * k, 15 * k); };
    const slab = (x, w, h, c) => { R1(x - 3, 0, w + 6, h + 3, PAPER); R1(x, 0, w, h, c); };
    slab(-165, 110, 92, wing); slab(55, 110, 92, wing); slab(-62, 124, 178, wall);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { pane(-155 + i * 24, 14 + j * 26, i, j); pane(71 + i * 24, 14 + j * 26, i + 5, j); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) pane(-54 + i * 24, 58 + j * 25, i + 2, j + 3);
    R1(-34, 0, 68, 40, PAPER); R1(-31, 0, 62, 37, dn('#f5cf6b', '#8fc4dc')); R1(-1.5, 0, 3, 37, PAPER); R1(-44, 40, 88, 7, '#c62828');
    R1(-62, 158, 124, 20, dn('#2b2740', '#8c2f3a')); word('HOSPITAL', 163);
    for (const x of [-190, 182]) { R1(x - 2, 0, 5, 26, '#5d3c27'); g.fillStyle = dn('#123c30', '#2b7556'); g.beginPath(); g.arc(X(x), Y(38), 19 * k, 0, 7); g.fill(); }
    label();
    function label() {
      g.textAlign = 'center'; g.font = `700 ${Math.max(18, 20 * k)}px "Exo 2",system-ui,sans-serif`; g.lineWidth = 4; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(5,4,15,.7)'; const t = `Day ${dayOf(S.clock)}`; g.strokeText(t, W / 2, 40); g.fillText(t, W / 2, 40); g.textAlign = 'left';
      if (S.fade > 0) { g.fillStyle = `rgba(5,4,15,${S.fade})`; g.fillRect(0, 0, W, H); }
    }
  }
  return {go: go1, tick, draw, stay, bill, touch, skip, left, COST, DAY, get now() { return O; }};
})();
return {...Hosp, get now() { return Hosp.now; }};
};
