// PAPER ENGINE, cut-night: the night: dark colours, stars, the moon, the light of a lamp. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base cut-day
PE.CutNight = ({S, g, view}) => {
const PAPER = PE.PAPER;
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
function drawSky(HY, x) {
const {W, H} = view, cam = {x};
  const sky = g.createLinearGradient(0, Math.min(0, HY - 300), 0, Math.max(1, HY + 40));
  sky.addColorStop(0, '#05040f'); sky.addColorStop(.7, '#151338'); sky.addColorStop(1, '#2c2457');
  g.globalAlpha = S.night; g.fillStyle = sky; g.fillRect(0, 0, W, Math.min(H, HY + 1));
  g.fillStyle = '#fff';
  if (S.night > 0) for (const [sx, sy, r] of STARS) { const x = ((sx * W * 1.4 - cam.x * 3) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, y = sy * Math.max(60, HY);
    g.globalAlpha = (.35 + .3 * Math.sin(S.t * 1.3 + sx * 40)) * S.night; g.fillRect(x, y, r, r); }
  const mx = W * .78 - cam.x * 2, my = Math.max(40, HY * .35);
  g.globalAlpha = S.night;
  g.fillStyle = PAPER; g.beginPath(); g.arc(mx, my, 22, 0, 7); g.fill();
  g.fillStyle = '#151338'; g.beginPath(); g.arc(mx + 9, my - 6, 19, 0, 7); g.fill();
  g.globalAlpha = 1;
}
function light(t, r) {
  const glow = g.createRadialGradient(t[0], t[1] - r, 0, t[0], t[1] - r, r * 4);
  glow.addColorStop(0, `rgba(255,220,130,${(.55 * S.night).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,220,130,0)');
  if (S.night > 0) { g.fillStyle = glow; g.fillRect(t[0] - r * 4, t[1] - r * 5, r * 8, r * 8); }
}
return {dn, drawSky, light};
};
