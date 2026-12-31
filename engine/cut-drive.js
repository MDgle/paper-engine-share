// PAPER ENGINE, cut-drive: the way over by car, seen from the driver's seat. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base look cut-skip
PE.CutDrive = ({g, C, S, CAR, size, ends, route, world, look, fuel, clock, over}) => {
const PAPER = PE.PAPER, BACK = 9, shadeHex = PE.shade, dn = (n, d) => S.night > .5 ? n : d; let W = 0, H = 0;
const SkipBtn = PE.CutSkip();
const SPEED = 17, SLOW = 6, PULL = 7, BRAKE = 8, OUT = 20, STEP = .5, MELT = .55, LANES = [1.6, 4.4];
const SWAY = [0, .22, .55, .8, .8];
const melt = document.createElement('canvas'), body = document.createElement('canvas'), hash = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
let R = null;
function leg(area, i, o) {
    const [w, e] = ends(area), side = d => d.k === 'n' || d.k === 's', xOf = d => side(d) ? d.x : d.k === 'e' ? e : d.k === 'w' ? w : d.x;
    const east = side(i) && side(o) && Math.abs(i.x - o.x) < 6 ? null : i.k === 'w' || i.k !== 'e' && xOf(o) >= xOf(i), z = LANES[east ? 0 : 1], pts = [];
    if (side(i)) { const x = i.x + (i.k === 's' ? 1.4 : -1.4); pts.push([x, i.z + (i.k === 's' ? -OUT : OUT)]); if (east != null) pts.push([x, z]); }
    else if (i.k === 'at') pts.push([i.x, 3.6], [i.x + (east ? 5 : -5), z]); else pts.push([i.k === 'e' ? e + OUT : w - OUT, z]);
    if (side(o)) { const x = o.x + (o.k === 'n' ? 1.4 : -1.4); if (east != null) pts.push([x, z]); pts.push([x, o.z + (o.k === 'n' ? OUT : -OUT)]); }
    else if (o.k === 'at') pts.push([o.x - (east ? 5 : -5), z]); else pts.push([o.k === 'e' ? e + OUT : w - OUT, z]);
    if (i.k === 'at' && o.k === 'at' && Math.abs(o.x - i.x) < 14) pts.splice(0, 9, [i.x, 3.6], [o.x, 3.6]);
    const line = [pts[0]];
    for (let n = 1; n + 1 < pts.length; n++) {
      const [a, b, c] = [pts[n - 1], pts[n], pts[n + 1]], la = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, r = Math.min(3.8, la / 2, lc / 2);
      const p = [b[0] - (b[0] - a[0]) / la * r, b[1] - (b[1] - a[1]) / la * r], q = [b[0] + (c[0] - b[0]) / lc * r, b[1] + (c[1] - b[1]) / lc * r];
      for (let t = 0; t <= 1.001; t += .125) line.push([0, 1].map(k => p[k] * (1 - t) ** 2 + 2 * b[k] * t * (1 - t) + q[k] * t * t));
    }
    line.push(pts[pts.length - 1]);
    const P = []; let left = 0;
    for (let n = 0; n + 1 < line.length; n++) { const [a, b] = [line[n], line[n + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = left; for (; d < l; d += STEP) P.push([a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]); left = d - l; }
    let h = 0; P.forEach((p, n) => { const a = P[Math.max(0, n - 3)], b = P[Math.min(P.length - 1, n + 3)]; if (a !== b && (a[0] !== b[0] || a[1] !== b[1])) { let q = Math.atan2(b[0] - a[0], b[1] - a[1]); q += Math.round((h - q) / 6.2832) * 6.2832; h = n ? q : Math.atan2(b[0] - a[0], b[1] - a[1]); } p.push(h); });
    return {area, i, o, P, things: null};
  }
function plan(from, to) {
    const w = route(from, to) || [], legs = []; let a = from.area, i = {k: 'at', x: from.x};
    for (const q of w) { legs.push(leg(a, i, q.at)); a = q.to; i = q.back; }
    legs.push(leg(a, i, {k: 'at', x: to.x})); const hit = null;
    const all = legs.flatMap((l, n) => l.P.map((p, m) => ({n, m, p}))), V = all.map(({n, p, m}) => { const q = legs[n].P[m + 1] || p; return Math.abs(q[2] - p[2]) > .03 ? SLOW : SPEED; });
    V[0] = .6; if (!hit) V[V.length - 1] = .6;
    for (let k = 1; k < V.length; k++) V[k] = Math.min(V[k], Math.sqrt(V[k - 1] ** 2 + 2 * PULL * STEP));
    for (let k = V.length - 2; k >= 0; k--) V[k] = Math.min(V[k], Math.sqrt(V[k + 1] ** 2 + 2 * BRAKE * STEP));
    const T = [0]; for (let k = 1; k < V.length; k++) T.push(T[k - 1] + 2 * STEP / (V[k] + V[k - 1]));
    return {legs, all, V, T, hit, secs: T[T.length - 1]};
  }
function pose(t) {
    let lo = 0, hi = R.T.length - 1; while (lo + 1 < hi) { const m = lo + hi >> 1; if (R.T[m] <= t) lo = m; else hi = m; }
    const a = R.all[lo], b = R.all[Math.min(lo + 1, R.all.length - 1)], u = Math.min(1, (t - R.T[lo]) / (R.T[lo + 1] - R.T[lo] || 1)), mix = k => b.n === a.n ? a.p[k] + (b.p[k] - a.p[k]) * u : a.p[k];
    const c = R.legs[a.n].P, n0 = c[Math.max(0, a.m - 2)], n1 = c[Math.min(c.length - 1, a.m + 2)], left = R.secs - t, e = Math.max(0, Math.min(1, 1 - left / 1.3)), x = mix(0), z = mix(1), h = mix(2);
    let look = 0; if (e > 0) { const d = Math.atan2(R.to.x - x, BACK + 2 - z) - h; look = (d - Math.round(d / 6.2832) * 6.2832) * .75 * e * e * (3 - 2 * e); }
    const v = R.V[lo], d = stray(t, v), dh = Math.atan2((stray(t + .06, v) - stray(t - .06, v)) / .12, Math.max(v, 4));
    return {n: a.n, leg: R.legs[a.n], x: x + Math.cos(h) * d, z: z - Math.sin(h) * d, h: h + dh, v, turn: (n1[2] - n0[2]) * 1.1 + dh * 2.2 * (1 - lid(t)), look: R.hit ? 0 : look, lid: lid(t)};
  }
function stray(t, v) {
    const e = Math.min(1, Math.max(0, (v - SLOW) / (SPEED - SLOW))) * (R.hit ? Math.max(0, Math.min(1, (R.secs - t - 1.4) / 1.2)) : 1); if (!e) return 0;
    let d = SWAY[R.drunk] * (.62 * Math.sin(t * 1.05 + 1) + .38 * Math.sin(t * 2.3)); for (const n of R.nods) if (t > n.at && t < n.up + .7) d += n.side * .75 * (t < n.up ? ((t - n.at) / (n.up - n.at)) ** 2 : (1 - (t - n.up) / .7) * Math.cos((t - n.up) * 5));
    return d * e;
  }
function nods(secs, worn, asleep) {
    const l = [], gap = worn > 3 ? 3 : 6; if (worn > 2) for (let t = 2.2 + hash(secs) * 1.5, n = 0; t + 2.6 < secs - (asleep ? 4 : 1); n++) { const len = 1.3 + hash(secs + n) * (worn > 3 ? 1.2 : .6); l.push({at: t, up: t + len, side: n % 2 ? 1 : -1}); t += len + gap * (.8 + hash(n * 7 + secs) * .7); }
    if (asleep) l.push({at: Math.max(.6, secs - 3.1), up: secs - .22, side: 0}); return l;
  }
function lid(t) {
    let k = R.worn > 2 ? .1 + .06 * Math.sin(t * 1.7) : 0; for (const n of R.nods) if (t > n.at && t < n.up + .15) k = Math.max(k, t < n.up ? Math.min(1, (t - n.at) / .85) ** 1.6 * (t < n.at + .85 ? 1 : .97 + .03 * Math.sin(t * 9)) : 1 - (t - n.up) / .15); return k;
  }
function lids(k) {
    if (k <= .01) return; for (const [m, a] of [[1.14, .35], [1.07, .5], [1, 1]]) { const q = Math.min(1.02, k * m), t = H * .6 * q, b = H * .44 * q; g.fillStyle = `rgba(8,5,12,${a})`;
      g.beginPath(); g.moveTo(-9, -9); g.lineTo(W + 9, -9); g.lineTo(W + 9, t - H * .16); g.quadraticCurveTo(W / 2, t + H * .16, -9, t - H * .16); g.fill(); g.beginPath(); g.moveTo(-9, H + 9); g.lineTo(W + 9, H + 9); g.lineTo(W + 9, H - b + H * .1); g.quadraticCurveTo(W / 2, H - b - H * .1, -9, H - b + H * .1); g.fill(); }
  }
function draw() {
    [W, H] = size(); const tall = H > W, q = pose(R.t), nod = q.lid > .3 ? (q.lid - .3) / .7 : 0;
    if (R.leg !== q.n) { if (R.leg != null) { melt.width = C.width; melt.height = C.height; melt.getContext('2d').drawImage(C, 0, 0); R.melt = MELT; } R.leg = q.n; }
    g.save(); if (nod) { g.translate(W / 2, H / 2); g.rotate(.045 * nod); g.scale(1 + .16 * nod, 1 + .16 * nod); g.translate(-W / 2, -H / 2 - H * .06 * nod); }
    world(R, q);
    if (R.melt > 0) { g.globalAlpha = R.melt / MELT; g.drawImage(melt, 0, 0, W, H); g.globalAlpha = 1; }
    cabin(q, tall); g.restore(); lids(q.lid);
    const dark = Math.max(S.fade, R.t < .4 ? 1 - R.t / .4 : 0, !R.hit && R.secs - R.t < .35 ? 1 - (R.secs - R.t) / .35 : 0); if (dark > 0) { g.fillStyle = `rgba(5,4,15,${dark.toFixed(3)})`; g.fillRect(0, 0, W, H); }
  }
function cabin(q, tall, r0 = R) {
    const R = r0;
    const top = H * (tall ? .7 : .72), cx = W * (tall ? .46 : .44), r = tall ? W * .35 : H * .36, cy = tall ? H * .9 : H * 1.03, key = [W, H, C.width, CAR.col, Math.round(S.night * 20)].join();
    if (R.key !== key) { R.key = key; body.width = C.width; body.height = C.height; const b = body.getContext('2d'); b.setTransform(C.width / W, 0, 0, C.width / W, 0, 0); shell(b, top, cx, r, cy, tall); }
    g.drawImage(body, 0, 0, W, H);
    const dial = (x, y, s, v) => { const a = -2.25 + 4.5 * Math.max(0, Math.min(1, v)); g.strokeStyle = '#ff5a3c'; g.lineWidth = Math.max(2, s * .07); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * s * .74, y - Math.cos(a) * s * .74); g.stroke(); g.fillStyle = PAPER; g.beginPath(); g.arc(x, y, s * .1, 0, 7); g.fill(); g.lineCap = 'butt'; };
    const [d1, d2] = dials(cx, cy, r); dial(...d1, q.v * 1.364 / 60); dial(...d2, fuel());
    const c = clockAt(top, cx, r, tall); g.fillStyle = '#ffcf6b'; g.font = `600 ${c.s}px "Exo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(clock(), c.x, c.y); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    R.turn += (Math.max(-1.9, Math.min(1.9, q.turn * 2.6)) - R.turn) * .2; const a = R.turn, ink = '#14131c', rim = dn('#23222e', '#34323f');
    const ring2 = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
    g.save(); g.translate(cx, cy); g.rotate(a); ring2(r * .15 + 5, PAPER); ring2(r * .15, rim);
    for (const s of [-1.57, 1.57, 3.14]) { g.save(); g.rotate(s); g.fillStyle = PAPER; g.fillRect(-r * .1 - 2, -r * .95, r * .2 + 4, r * .75); g.fillStyle = rim; g.fillRect(-r * .1, -r * .95, r * .2, r * .75); g.restore(); }
    g.beginPath(); g.arc(0, 0, r * .3, 0, 7); g.fillStyle = dn('#2b2a37', '#45434f'); g.fill(); g.strokeStyle = PAPER; g.lineWidth = 2.5; g.stroke(); ring2(2, dn('#3a3948', '#5d5b68')); g.restore();
    const who = look(), skin = who.skin, sleeve = who.top, night = c => dn(shadeHex(c, .5), c);
    if (!q.limp) for (const s of [-1, 1]) {
      const t = s * 1.02 + Math.max(-.42, Math.min(.42, a)) - Math.PI / 2, hx = cx + Math.cos(t) * r, hy = cy + Math.sin(t) * r, ex = cx + s * r * (tall ? 1.05 : 1.5), ey = H + r * .3, n = Math.atan2(ey - hy, ex - hx), w = r * .17, P = (u, v) => [hx + Math.cos(n) * u - Math.sin(n) * v, hy + Math.sin(n) * u + Math.cos(n) * v];
      const shape = (l, f) => { g.beginPath(); l.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = PAPER; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); };
      shape([P(w * .5, -w * .55), P(w * 1.9, -w * .7), P(w * 1.9, w * .7), P(w * .5, w * .55)], night(skin)); shape([P(w * 1.5, -w * .95), P(r * 2, -w * 1.7), P(r * 2, w * 1.7), P(w * 1.5, w * .95)], night(sleeve)); shape([P(w * 1.4, -w * 1.02), P(w * 2, -w * 1.06), P(w * 2, w * 1.06), P(w * 1.4, w * 1.02)], night(shadeHex(sleeve, .82)));
      g.save(); g.translate(hx, hy); g.rotate(t + Math.PI / 2); g.beginPath(); g.roundRect(-w * .85, -w * .75, w * 1.7, w * 1.5, w * .55); g.fillStyle = night(skin); g.fill(); g.strokeStyle = PAPER; g.lineWidth = 2.5; g.stroke();
      g.strokeStyle = night(shadeHex(skin, .7)); g.lineWidth = 1.5; for (const u of [-.42, 0, .42]) { g.beginPath(); g.moveTo(w * u, -w * .7); g.lineTo(w * u, w * .05); g.stroke(); } g.restore();
    }
  }
const dials = (cx, cy, r) => [[cx - r * .36, cy - r * .56, r * .27], [cx + r * .36, cy - r * .56, r * .27]], clockAt = (top, cx, r, tall) => ({x: Math.min(W * .86, cx + r * (tall ? 1.12 : 1.95)), y: top + (H - top) * (tall ? .2 : .42), s: tall ? W * .042 : H * .055});
function shell(b, top, cx, r, cy, tall) {
    const P = (l, f, w = 2.5) => { b.beginPath(); l(); b.closePath(); b.fillStyle = f; b.fill(); if (w) { b.strokeStyle = PAPER; b.lineWidth = w; b.lineJoin = 'round'; b.stroke(); } }, col = dn(shadeHex(CAR.col, .4), CAR.col), lite = dn(shadeHex(CAR.col, .5), shadeHex(CAR.col, 1.14)), trim = dn('#1d1c28', '#3c3a48'), dash = dn('#1a1924', '#2f2d3a'), pad = dn('#24232f', '#403e4c');
    const hood = H * (tall ? .045 : .085);
    P(() => { b.moveTo(-9, H); b.lineTo(-9, top - hood * .35); b.quadraticCurveTo(W * .12, top - hood, W * .46, top - hood); b.quadraticCurveTo(W * .85, top - hood, W + 9, top - hood * .1); b.lineTo(W + 9, H); }, col);
    P(() => { b.moveTo(W * .2, H); b.quadraticCurveTo(W * .26, top - hood * .8, W * .36, top - hood * .98); b.lineTo(W * .58, top - hood * .98); b.quadraticCurveTo(W * .7, top - hood * .8, W * .78, H); }, lite, 0);
    P(() => { b.moveTo(-9, H + 9); b.lineTo(-9, top + H * .015); b.quadraticCurveTo(W * .5, top - H * .035, W + 9, top + H * .02); b.lineTo(W + 9, H + 9); }, pad);
    P(() => { b.moveTo(-9, H + 9); b.lineTo(-9, top + H * .06); b.quadraticCurveTo(W * .5, top + H * .015, W + 9, top + H * .07); b.lineTo(W + 9, H + 9); }, dash, 0);
    P(() => { b.moveTo(cx - r * .86, H + 9); b.lineTo(cx - r * .8, cy - r * .6); b.quadraticCurveTo(cx - r * .7, cy - r * .98, cx, cy - r * .98); b.quadraticCurveTo(cx + r * .7, cy - r * .98, cx + r * .8, cy - r * .6); b.lineTo(cx + r * .86, H + 9); }, pad);
    dials(cx, cy, r).forEach(([x, y, s], i) => { P(() => b.arc(x, y, s, 0, 7), dn('#0d0c14', '#1a1922'), 2); b.strokeStyle = dn('#ffcf6b', '#fbf6e9'); b.lineWidth = Math.max(1, s * .05); for (let n = 0; n <= 6; n++) { const a = -2.25 + 4.5 * n / 6; b.beginPath(); b.moveTo(x + Math.sin(a) * s * .8, y - Math.cos(a) * s * .8); b.lineTo(x + Math.sin(a) * s * .92, y - Math.cos(a) * s * .92); b.stroke(); }
      b.fillStyle = dn('#ffcf6b', '#fbf6e9'); b.font = `600 ${s * .3}px "Exo 2",system-ui,sans-serif`; b.textAlign = 'center'; if (i) { b.fillText('E', x - s * .55, y + s * .72); b.fillText('F', x + s * .55, y + s * .72); } else b.fillText('mph', x, y + s * .62); });
    const c = clockAt(top, cx, r, tall), s = c.s; P(() => b.roundRect(c.x - s * 2.6, c.y - s * .95, s * 5.2, s * 1.9, s * .35), '#11101a', 2);
    for (const k of [0, 1]) P(() => b.arc(c.x + (k ? 1 : -1) * s * 1.5, c.y + s * 2.4, s * .62, 0, 7), pad, 2);
    { const x = Math.max(W * .015, cx - r * (tall ? 1.27 : 1.95)), w = tall ? W * .075 : W * .09, y = c.y - s * .9; P(() => b.roundRect(x, y, w, s * 1.9, s * .3), '#14131c', 2); b.strokeStyle = pad; b.lineWidth = 2; for (let n = 1; n < 4; n++) { b.beginPath(); b.moveTo(x + 3, y + s * .475 * n); b.lineTo(x + w - 3, y + s * .475 * n); b.stroke(); } }
    const e = H * (tall ? .035 : .05), post = W * (tall ? .075 : .07);
    P(() => { b.moveTo(-9, -9); b.lineTo(post, -9); b.lineTo(post, e); b.quadraticCurveTo(post * .55, top * .5, post * .12, top + H * .02); b.lineTo(-9, top + H * .02); }, trim);
    P(() => { b.moveTo(W + 9, -9); b.lineTo(W - post * .7, -9); b.lineTo(W - post * .7, e); b.quadraticCurveTo(W - post * .3, top * .5, W + 2, top + H * .02); b.lineTo(W + 9, top + H * .02); }, trim);
    P(() => { b.moveTo(-9, -9); b.lineTo(W + 9, -9); b.lineTo(W + 9, e * .7); b.quadraticCurveTo(W / 2, e * 1.25, -9, e * .7); }, trim);
    const mx = W * (tall ? .6 : .62), mw = tall ? W * .3 : W * .17, mh = mw * .3, my = e + mh * .3; b.fillStyle = trim; b.fillRect(mx - 4, 0, 8, my + 3); P(() => b.roundRect(mx - mw / 2, my, mw, mh, mh * .4), trim);
    b.save(); b.beginPath(); b.roundRect(mx - mw / 2 + 4, my + 4, mw - 8, mh - 8, mh * .3); b.clip(); b.fillStyle = dn('#151338', '#9fcbea'); b.fillRect(mx - mw, my, mw * 2, mh); b.fillStyle = dn('#1d2b2c', '#7f9f86'); b.fillRect(mx - mw, my + mh * .5, mw * 2, mh); b.fillStyle = dn('#24253a', '#5a5b66'); b.beginPath(); b.moveTo(mx - 3, my + mh * .5); b.lineTo(mx + 3, my + mh * .5); b.lineTo(mx + mw * .3, my + mh); b.lineTo(mx - mw * .3, my + mh); b.fill(); b.restore();
  }
function play(from, to, o = {}) {
    if (!route(from, to)) return false;
    const drunk = o.drunk || 0, worn = o.worn || 0, way = plan(from, to);
    R = {...way, o, to, drunk, worn, nods: nods(way.secs, worn, way.hit && !drunk), t: 0, leg: null, melt: 0, turn: 0, key: null, n: 0};
        SkipBtn.hide(); S.fade = 0; return true;
  }
function stop() { if (!R) return; const r = R; R = null; SkipBtn.hide(); S.fade = 1; over(r); }
function tick(dt) {
    if (!R) return; SkipBtn.tick(dt);
    R.t += dt; R.melt -= dt;
    if (R.t >= R.secs) stop();
  }
function touch(yes) { if (!R) return; if (yes && SkipBtn.on) return skip(); SkipBtn.show(skip); }
function skip() { if (!R) return; const left = Math.max(0, R.secs - R.t); S.left = left; stop(); }
return {play, stop, tick, touch, skip, draw, leg, plan, SkipBtn, get now() { return R; }};
};
