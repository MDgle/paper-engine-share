// PAPER ENGINE, cut-woozy: how a place looks when you are drunk, or have not slept for days. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base
PE.CutWoozy = ({S, g, C, size, Life, LIST, near}) => {
function cigar(g, u, end, t) { if (end) g.translate(-1.6 * u, 0); const x = 1.8 * u, y = -23 * u; g.fillStyle = '#5a3420'; g.fillRect(x, y, 3.2 * u, .9 * u); g.fillStyle = Math.sin(S.t * 2) > .3 ? '#ff7a2a' : '#c9c4bc'; g.fillRect(x + 3.2 * u, y, .6 * u, .9 * u);
    for (let i = 0; i < 5; i++) { const f = (S.t * .35 + i / 5) % 1; g.globalAlpha = .45 * (1 - f); g.fillStyle = '#e8e6e2'; g.beginPath(); g.arc(x + 4 * u + Math.sin(f * 6 + i) * 1.2 * u, y - f * 11 * u, (.7 + f * 1.9) * u, 0, 7); g.fill(); }
}
const player = {area: 0}; let W = 0, H = 0;
let tilted = '';
function woozy(late) {
  [W, H] = size(); const n = Life.tipsy(), {blur, tilt} = Life.TOLL;
  if (late) { if (!blur[n]) return; const k = Math.sin(S.t * 1.1) * blur[n]; g.save(); g.globalAlpha = n > 2 ? .42 : .28; g.drawImage(C, 0, 0, C.width, C.height, k, k * .25, W, H); g.restore(); return; }
  const t = (tilt[n] ? `rotate(${(Math.sin(S.t * .8) * tilt[n]).toFixed(2)}deg) scale(1.07)` : ''); if (t !== tilted) C.style.transform = tilted = t;
}
const Dream = (() => {
  const EVERY = 5, FIRST = 6;
  let on = false, t = 0, as = new Map(), homes = new Map(); const any = l => l[Math.floor(Math.random() * l.length)];
  const swap = (m, a, b) => { const x = m.get(a) || a, y = m.get(b) || b; m.set(a, y); m.set(b, x); };
  function turn() {
    const here = near(); if (here.length) { const a = any(Math.random() < .6 ? here.slice(0, 3) : here), l = LIST().filter(s => s !== a && s.set.kind === a.set.kind); if (l.length) swap(as, a, any(l)); }
  }
  let area = null;
  function watch(dt) {
    if (Life.level() < 4) { if (on) { on = false; as = new Map(); homes = new Map(); } return; }
    if (!on || area !== player.area) { on = true; area = player.area; t = EVERY; for (let i = 0; i < FIRST; i++) turn(); }
    if ((t -= dt) <= 0) { t = EVERY; turn(); }
  }
  return {watch, turn, get now() { return as; }, get homes() { return homes; }, get on() { return on; }};
})();
return {woozy, Dream, cigar};
};
