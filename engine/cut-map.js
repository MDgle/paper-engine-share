// PAPER ENGINE, cut-map: the map and the mini map. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base look
PE.CutMap = ({AREAS, START, LIST, JOBS, player, CAR, S, heading, kept, stop, go}) => {
const nameOf = a => AREAS[a].name, spots = LIST;
const $ = id => document.getElementById(id), GAP = 10, MINI_K = 1.5;
const INK = '#232034', C1 = {paper: '#e9dfc6', grass: '#b9cf94', shut: '#94b478', road: '#77757f', walk: '#d8d0bd', path: '#d9c79f', water: '#7fb8d8', thing: '#a89f8c', job: '#ffc400', me: '#d81b60'};
const edges = a => { const A = AREAS[a]; return {x0: A.xmin, x1: A.xmax, z0: A.zmin, z1: A.zmax}; };
const wayOut = (a, e) => { const r = AREAS[e.to].exits.find(q => q.to === a); return r ? [r.at[0], r.at[1] == null ? 7.5 : r.at[1]] : [(AREAS[a].xmin + AREAS[a].xmax) / 2, 3]; };
const arrive = e => [e.at[0], e.at[1] == null ? 7.5 : e.at[1]];
const side = (a, [x, z]) => { const A = AREAS[a]; return [[x - A.xmin, [-1, 0]], [A.xmax - x, [1, 0]], [z - A.zmin, [0, -1]], [A.zmax - z, [0, 1]]].sort((p, q) => p[0] - q[0])[0][1]; };
const AT = (() => {
    const at = {...START}, box = (a, [x, z]) => { const e = edges(a); return [e.x0 + x, e.x1 + x, e.z0 + z, e.z1 + z]; };
    const free = b => Object.keys(at).every(o => { const q = box(o, at[o]); return b[0] >= q[1] + GAP || b[1] <= q[0] - GAP || b[2] >= q[3] + GAP || b[3] <= q[2] - GAP; });
    for (;;) {
      let best = null;
      for (const a of Object.keys(at)) for (const e of AREAS[a].exits) {
        if (at[e.to] || !AREAS[e.to]) continue;
        const p = wayOut(a, e), q = arrive(e), d = side(a, p), E = edges(a), F = edges(e.to), o = [at[a][0] + p[0] - q[0], at[a][1] + p[1] - q[1]];
        if (d[0]) o[0] = at[a][0] + (d[0] > 0 ? E.x1 + GAP - F.x0 : E.x0 - GAP - F.x1); else o[1] = at[a][1] + (d[1] > 0 ? E.z1 + GAP - F.z0 : E.z0 - GAP - F.z1);
        for (let far = 0; far < 900 && !(best && best.far <= far); far += 5) {
          const c = [0, far, -far].flatMap(s => far ? [[d[0] * (far - Math.abs(s)) + (d[1] ? s : 0), d[1] * (far - Math.abs(s)) + (d[0] ? s : 0)]] : [[0, 0]]).map(m => [o[0] + m[0], o[1] + m[1]]).find(m => free(box(e.to, m)));
          if (c) best = {to: e.to, at: c, far};
        }
      }
      if (!best) return at;
      at[best.to] = best.at;
    }
  })();
const ALL = Object.keys(AT), town = (() => { const b = ALL.map(a => { const e = edges(a), o = AT[a]; return [e.x0 + o[0], e.x1 + o[0], e.z0 + o[1], e.z1 + o[1]]; }); return {x0: Math.min(...b.map(q => q[0])), x1: Math.max(...b.map(q => q[1])), z0: Math.min(...b.map(q => q[2])), z1: Math.max(...b.map(q => q[3]))}; })();
const WAYS = ALL.flatMap(a => AREAS[a].exits.filter(e => AT[e.to] && (a < e.to || !AREAS[e.to].exits.some(r => r.to === a))).map(e => { const p = wayOut(a, e), q = arrive(e); return [[p[0] + AT[a][0], p[1] + AT[a][1]], [q[0] + AT[e.to][0], q[1] + AT[e.to][1]]]; }));
function path(from, to) {
    const seen = {[from]: []}, q = [from];
    while (q.length && !seen[to]) { const a = q.shift(); for (const e of AREAS[a] ? AREAS[a].exits : []) if (!seen[e.to]) { seen[e.to] = seen[a].concat([{a, e}]); q.push(e.to); } }
    return seen[to] || null;
  }
function route(to) {
    const w = path(player.area, to.area); if (!w) return null;
    let p = [player.x, player.z]; const line = [], names = [nameOf(player.area)], put = (a, l) => l.forEach(q => line.push([q[0] + AT[a][0], q[1] + AT[a][1]]));
    for (const {a, e} of w) { put(a, within(a, p, wayOut(a, e))); p = arrive(e); names.push(nameOf(e.to)); }
    put(to.area, within(to.area, p, [to.x, to.z]));
    return {line, names};
  }
const mapC = $('mapC'), miniC = $('mini').querySelector('canvas');
const tall = v => { const lo = Math.min(v.w / (town.x1 - town.x0 + 20), v.h / (town.z1 - town.z0 + 20)), most = Math.max(1, Math.min(2.6, v.h / (town.z1 - town.z0 + 60) / (lo || 1))); return v.k * (1 + (most - 1) * Math.max(0, Math.min(1, (1.2 - v.k) / (1.2 - Math.min(lo, 1))))); };
function paint(g2, v, big) {
    const X = x => (x - v.x) * v.k + v.w / 2, kz = tall(v), Y = z => v.h / 2 - (z - v.z) * kz, ui = big ? 1 : .8;
    g2.fillStyle = C1.paper; g2.fillRect(0, 0, v.w, v.h); g2.lineJoin = g2.lineCap = 'round';
    g2.strokeStyle = '#a99f86'; g2.lineWidth = Math.max(2, v.k * 3); g2.setLineDash([Math.max(4, v.k * 4), Math.max(5, v.k * 5)]);
    WAYS.forEach(([p, q]) => { g2.beginPath(); g2.moveTo(X(p[0]), Y(p[1])); g2.lineTo(X(q[0]), Y(q[1])); g2.stroke(); }); g2.setLineDash([]);
    for (const a of ALL) {
      const E = edges(a), A = AREAS[a], [ox, oz] = AT[a], l = X(E.x0 + ox), r = X(E.x1 + ox), t = Y(E.z1 + oz), b = Y(E.z0 + oz);
      if (r < 0 || l > v.w || b < 0 || t > v.h) continue;
      const seen = o => { const x0 = X((o.x0 != null ? o.x0 : o.x - o.r) + ox), x1 = X((o.x1 != null ? o.x1 : o.x + o.r) + ox), y0 = Y((o.z1 != null ? o.z1 : o.z + o.r) + oz), y1 = Y((o.z0 != null ? o.z0 : o.z - o.r) + oz); return x1 > 0 && x0 < v.w && y1 > 0 && y0 < v.h; };
      const D = {
        rect(x0, x1, z0, z1, c, line) { const p = X(x0 + ox), q = Y(z1 + oz), w = (x1 - x0) * v.k, h = (z1 - z0) * kz; g2.fillStyle = c; g2.fillRect(p, q, w, h); if (line) { g2.strokeStyle = INK; g2.lineWidth = v.k < 1 ? .5 : 1; g2.strokeRect(p, q, w, h); } },
        line(pts, w, c, shut) { g2.beginPath(); pts.forEach((p, i) => g2[i ? 'lineTo' : 'moveTo'](X(p[0] + ox), Y(p[1] + oz))); if (shut) g2.closePath(); g2.strokeStyle = c; g2.lineWidth = Math.max(1, w * v.k); g2.stroke(); },
        shape(pts, c) { g2.beginPath(); pts.forEach((p, i) => g2[i ? 'lineTo' : 'moveTo'](X(p[0] + ox), Y(p[1] + oz))); g2.closePath(); g2.fillStyle = c; g2.fill(); },
        dot(x, z, r, c, r2 = r) { g2.beginPath(); g2.ellipse(X(x + ox), Y(z + oz), r * v.k, r2 * kz, 0, 0, 7); g2.fillStyle = c; g2.fill(); }
      };
      g2.save(); g2.beginPath(); g2.roundRect(l, t, r - l, b - t, Math.max(2, 3 * v.k)); g2.fillStyle = A.land || C1.grass; g2.fill(); g2.save(); g2.clip();
      A.ground(D, v.k > .7, seen);
      for (const s of A.built) if (seen(s)) D.rect(s.x0, s.x1, s.z0, s.z1, s.wall, 1);
      g2.restore(); g2.strokeStyle = '#7d8a63'; g2.lineWidth = 1; g2.stroke(); g2.restore();
    }
    if (big && M.way) { g2.beginPath(); M.way.line.forEach((p, i) => g2[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g2.strokeStyle = '#fff'; g2.lineWidth = 7; g2.stroke(); g2.strokeStyle = C1.me; g2.lineWidth = 3.5; g2.stroke(); }
    const put = [], fits = (x, y, w, h) => x > -w && x < v.w && !put.some(p => x < p[0] + p[2] && x + w > p[0] && y < p[1] + p[3] && y + h > p[1]), hold = (x, y, w, h) => put.push([x, y, w, h]);
    const words = (s, x, y, size, plate) => { g2.font = `600 ${size}px "Exo 2",system-ui,sans-serif`; g2.textAlign = 'center'; g2.textBaseline = 'middle';
      if (plate) { const w = g2.measureText(s).width + plate; g2.beginPath(); g2.roundRect(x - w / 2, y - size * .8, w, size * 1.6, 7); g2.fillStyle = INK; g2.fill(); g2.fillStyle = '#fff'; } else { g2.strokeStyle = 'rgba(251,246,233,.92)'; g2.lineWidth = 3.5; g2.strokeText(s, x, y); g2.fillStyle = INK; } g2.fillText(s, x, y); };
    const at = p => [X(p.x + AT[p.area][0]), Y(p.z + AT[p.area][1])], list = spots(), close = v.k >= 1.7;
    const jobs = list.filter(p => p.job && AT[p.area]);
    if (big) {
      for (const a of ALL) { const E = edges(a), o = AT[a], l = X(E.x0 + o[0]), r = X(E.x1 + o[0]), t = Y(E.z1 + o[1]), b = Y(E.z0 + o[1]); if (r < 20 || l > v.w - 20 || b < 12 || t > v.h - 8) continue;
        const n = jobs.filter(p => p.area === a).length, tiny = v.k < .5, size = tiny ? 9.5 : 13; g2.font = `600 ${size}px "Exo 2",system-ui,sans-serif`; let s = nameOf(a) + (n && !close && !tiny ? ` · ${n} job${n > 1 ? 's' : ''}` : '');
        const w = g2.measureText(s).width + (tiny ? 6 : 14), h = size * 1.6, half = w / 2, x = Math.max(half + 2, Math.min(v.w - half - (close ? 56 : 2), (Math.max(l, 0) + Math.min(r, v.w)) / 2)); let y = close ? Math.max(t + 3, Math.min(b - 4, 14)) : Math.max(t + h / 2, b - h / 2 - 2);
        for (let i = 0; i < 6 && !fits(x - half, y - h / 2, w, h); i++) y += (i % 2 ? -1 : 1) * (i + 1) * h * .55;
        M.tags.push({area: a, x: x - half, y: y - h / 2, w, h}); hold(x - half, y - h / 2, w, h); words(s, x, y, size, tiny ? 6 : 14); }
    }
    for (const p of jobs) { const [x, y0] = at(p), y = p.box && close ? Y(p.box.z0 + AT[p.area][1]) + 2 : y0; if (x < -12 || x > v.w + 12 || y < -12 || y > v.h + 12) continue;
      if (big && !close) { g2.beginPath(); g2.arc(x, y, 3, 0, 7); g2.fillStyle = C1.job; g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 1; g2.stroke(); continue; }
      const q = big ? 9 : 5; g2.beginPath(); g2.arc(x, y, q, 0, 7); g2.fillStyle = C1.job; g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 1.5; g2.stroke();
      if (big) { g2.fillStyle = INK; g2.beginPath(); g2.roundRect(x - 5, y - 2.5, 10, 6.5, 1.5); g2.fill(); g2.strokeRect(x - 2, y - 4.5, 4, 2.5); hold(x - 9, y - 9, 18, 18); } }
    if (big && close) for (const p of list.slice().sort((a, b) => !!b.job - !!a.job)) {
      if (!AT[p.area]) continue; const [x, y] = at(p); if (x < -60 || x > v.w + 60 || y < -30 || y > v.h + 30) continue;
      g2.font = '600 11px "Exo 2",system-ui,sans-serif'; const room = p.box ? Math.max(46, (p.box.x1 - p.box.x0) * v.k) : 90, rows = [''];
      p.name.split(' ').forEach(s => { const n = rows[rows.length - 1], m = n ? n + ' ' + s : s; if (n && g2.measureText(m).width > room) rows.push(s); else rows[rows.length - 1] = m; });
      const w = Math.max(...rows.map(s => g2.measureText(s).width)), h = rows.length * 12, y1 = y;
      if (w > room + 26 || !fits(x - w / 2, y1 - h / 2, w, h)) continue;
      hold(x - w / 2, y1 - h / 2, w, h); rows.forEach((s, i) => words(s, x, y1 + (i - (rows.length - 1) / 2) * 12, 11));
    }
    if (AT[CAR.area]) { const [x, y] = at(CAR); carAt(g2, x, y, big && v.k < .5 ? .75 : ui); if (big && v.k >= .5) words('Your car', x, y + 22, 12, 14); }
    const [x, y] = at(player), h = heading() * Math.PI / 180;
    g2.save(); g2.translate(x, y); g2.rotate(h); g2.beginPath(); g2.moveTo(0, -14 * ui); g2.lineTo(6.1 * ui, -3.4 * ui); g2.arc(0, 0, 7 * ui, -.51, Math.PI + .51); g2.closePath(); g2.strokeStyle = '#fff'; g2.lineWidth = 5; g2.stroke(); g2.fillStyle = C1.me; g2.fill(); g2.restore(); if (big && v.k >= .5) words('You', x, y + (Math.cos(h) < 0 ? 19 : -24), 12, 14);
  }
function carAt(g2, x, y, s) {
    g2.save(); g2.translate(x, y); g2.scale(s, s); g2.beginPath(); g2.arc(0, 0, 13, 0, 7); g2.fillStyle = '#fff'; g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 2; g2.stroke();
    g2.beginPath(); g2.moveTo(-9.5, 3); g2.lineTo(-9, -1); g2.lineTo(-5, -1.5); g2.lineTo(-2.5, -5.5); g2.lineTo(3.5, -5.5); g2.lineTo(6, -1.5); g2.lineTo(9.5, -.5); g2.lineTo(9.5, 3); g2.closePath(); g2.fillStyle = CAR.col; g2.fill(); g2.lineWidth = 1.2; g2.stroke();
    g2.fillStyle = INK; for (const q of [-5, 5]) { g2.beginPath(); g2.arc(q, 3.5, 2.3, 0, 7); g2.fill(); } g2.restore();
  }
function fit(c) { const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const g2 = c.getContext('2d'); g2.setTransform(d, 0, 0, d, 0, 0); return [g2, w, h]; }
const M = {on: kept.get(), v: {x: 0, z: 0, k: 4, w: 0, h: 0}, way: null, pick: null, tags: [], dirty: true, tick: 0};
function edge() {
    if (!AT[CAR.area]) return null;
    let t = [CAR.x, CAR.z]; if (CAR.area !== player.area) { const w = path(player.area, CAR.area); if (!w || !w.length) return null; t = wayOut(player.area, w[0].e); }
    const d = [t[0] - player.x, t[1] - player.z]; return CAR.area === player.area && Math.max(Math.abs(d[0]), Math.abs(d[1])) * MINI_K < 48 ? null : d;
  }
function drawMini() {
    const [g2, w, h] = fit(miniC), o = AT[player.area]; if (!w || !o) return;
    paint(g2, {x: player.x + o[0], z: player.z + o[1], k: MINI_K, w, h}, false);
    const d = edge();
    if (d) { const n = Math.hypot(...d) || 1, u = [d[0] / n, -d[1] / n], r = Math.min(w / 2 - 14, h / 2 - 14) / Math.max(Math.abs(u[0]), Math.abs(u[1])), x = w / 2 + u[0] * r, y = h / 2 + u[1] * r;
      g2.save(); g2.translate(x, y); g2.rotate(Math.atan2(u[1], u[0])); g2.beginPath(); g2.moveTo(15, 0); g2.lineTo(6, -8); g2.lineTo(6, 8); g2.closePath(); g2.fillStyle = INK; g2.fill(); g2.restore(); carAt(g2, x, y, .7); }
    const s = $('mini').querySelector('span'), t = nameOf(player.area); if (s.textContent !== t) s.textContent = t;
  }
function setMini(on) { M.on = on; kept.set(on); $('mini').classList.toggle('off', !on); $('mapMini').textContent = 'Mini map: ' + (on ? 'On' : 'Off'); }
function draw() {
    const hide = !!S.talk; if ($('mini').hidden !== hide) $('mini').hidden = hide;
    if (S.menu === 'map') { const [g2, w, h] = fit(mapC); if (w !== M.v.w || h !== M.v.h) M.dirty = true; if (!M.dirty) return; M.v.w = w; M.v.h = h; M.dirty = false; M.tags = []; paint(g2, M.v, true); return; }
    if (!hide && M.on && M.tick++ % 5 === 0) {
      const now = [player.area, heading(), player.x.toFixed(2), player.z.toFixed(2), CAR.area, CAR.x, CAR.z, CAR.col, innerWidth, innerHeight].join();
      if (now !== M.was || M.tick % 60 === 1) { M.was = now; drawMini(); }
    }
  }
const kMin = () => Math.min(M.v.w / (town.x1 - town.x0 + 20), M.v.h / (town.z1 - town.z0 + 20)) || .3;
function view(x, z, k) { const v = M.v; v.k = Math.max(kMin(), Math.min(9, k)); v.x = Math.max(town.x0, Math.min(town.x1, x)); v.z = Math.max(town.z0, Math.min(town.z1, z)); M.dirty = true; }
const centre = (p, k) => { const o = AT[p.area]; if (o) view(p.x + o[0], p.z + o[1], k); };
const size = () => { M.v.w = mapC.clientWidth; M.v.h = mapC.clientHeight; };
function whole() { size(); view((town.x0 + town.x1) / 2, (town.z0 + town.z1) / 2, 0); }
function tell(name, lines, to) {
    const c = $('mapCard'), w = to && route(to); M.way = w; c.textContent = '';
    const b = document.createElement('b'); b.textContent = name; c.appendChild(b);
    lines.concat(w ? [w.names.length > 1 ? 'Way there: ' + w.names.join(', then ') : 'You are in the same place.'] : []).forEach(t => { const p = document.createElement('p'); p.textContent = t; c.appendChild(p); });
    c.hidden = false; M.dirty = true;
  }
function clear() { $('mapCard').hidden = true; M.way = null; M.dirty = true; }
function open() {
    if (S.menu || S.talk || !stop(close)) return;
    S.menu = 'map'; $('mapP').hidden = false; clear(); size(); centre(player, 4.2);
  }
function close() { $('mapP').hidden = true; if (S.menu === 'map') S.menu = null; go(); }
function show(p) { tell(p.name, p.job ? workLines(p.job) : [], p); }
function jobsList() {
    const c = $('mapCard'), all = spots().filter(p => p.job && AT[p.area]), far = a => (path(player.area, a) || {length: 99}).length; clear(); c.textContent = '';
    const b = document.createElement('b'); b.textContent = 'Jobs'; c.appendChild(b);
    [...new Set(all.map(p => p.area))].sort((p, q) => far(p) - far(q)).forEach(a => { const h = document.createElement('p'); h.className = 'mapH'; h.textContent = nameOf(a); c.appendChild(h);
      const d = document.createElement('div'); d.className = 'mapJ'; all.filter(p => p.area === a).sort((p, q) => p.x - q.x).forEach(p => { const e = document.createElement('button'); e.className = 'pb'; e.textContent = JOBS(p.job).name; e.onclick = () => { centre(p, 4.2); show(p); }; d.appendChild(e); }); c.appendChild(d); });
    c.hidden = false; c.scrollTop = 0;
  }
function tap(x, y) {
    const v = M.v, wx = v.x + (x - v.w / 2) / v.k, wz = v.z - (y - v.h / 2) / tall(v), o = AT[CAR.area];
    if (o && Math.hypot(CAR.x + o[0] - wx, CAR.z + o[1] - wz) * v.k < 20) return car();
    const tag = M.tags.find(t => x >= t.x && x <= t.x + t.w && y >= t.y - 4 && y <= t.y + t.h + 4);
    if (v.k < 1.7) { const a = tag ? tag.area : ALL.find(a => { const e = edges(a), q = AT[a]; return wx > e.x0 + q[0] && wx < e.x1 + q[0] && wz > e.z0 + q[1] && wz < e.z1 + q[1]; }); if (!a) return clear();
      const e = edges(a), q = AT[a]; clear(); return view(tag ? (e.x0 + e.x1) / 2 + q[0] : wx, (e.z0 + e.z1) / 2 + q[1], 3); }
    if (tag) return;
    let best = null, bd = 26;
    for (const p of spots()) { const q = AT[p.area]; if (!q) continue; const b = p.box, d = b ? Math.hypot(Math.max(b.x0 + q[0] - wx, 0, wx - b.x1 - q[0]), Math.max(b.z0 + q[1] - wz, 0, wz - b.z1 - q[1])) * v.k : Math.hypot(p.x + q[0] - wx, p.z + q[1] - wz) * v.k; if (d < bd) { bd = d; best = p; } }
    if (best) show(best); else clear();
  }
const F = new Map();
let moved = 0;
const zoomAt = (x, y, k) => { const v = M.v, wx = v.x + (x - v.w / 2) / v.k, wz = v.z - (y - v.h / 2) / tall(v); k = Math.max(kMin(), Math.min(9, k)); view(wx - (x - v.w / 2) / k, wz + (y - v.h / 2) / tall({...v, k}), k); };
const spot = e => { const r = mapC.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
mapC.addEventListener('pointerdown', e => { e.preventDefault(); if (!F.size) moved = 0; else moved = 99; F.set(e.pointerId, spot(e)); try { mapC.setPointerCapture(e.pointerId); } catch (_) {} });
mapC.addEventListener('pointermove', e => {
    const p = F.get(e.pointerId); if (!p) return; const q = spot(e), v = M.v;
    if (F.size === 1) { moved += Math.hypot(q[0] - p[0], q[1] - p[1]); if (moved > 6) view(v.x - (q[0] - p[0]) / v.k, v.z + (q[1] - p[1]) / tall(v), v.k); }
    else { const o = [...F].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1, d1 = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; view(v.x - (q[0] - p[0]) / 2 / v.k, v.z + (q[1] - p[1]) / 2 / tall(v), v.k); zoomAt((q[0] + o[0]) / 2, (q[1] + o[1]) / 2, v.k * d1 / d0); }
    F.set(e.pointerId, q);
  });
mapC.addEventListener('pointerup', e => { const p = F.get(e.pointerId); if (!p) return; F.delete(e.pointerId); if (!F.size && moved <= 6) tap(...p); });
mapC.addEventListener('pointercancel', e => F.delete(e.pointerId));
mapC.addEventListener('wheel', e => { e.preventDefault(); zoomAt(...spot(e), M.v.k * Math.exp(-e.deltaY * .0015)); }, {passive: false});
$('mapIn').onclick = () => zoomAt(M.v.w / 2, M.v.h / 2, M.v.k * 1.6);
$('mapOut').onclick = () => zoomAt(M.v.w / 2, M.v.h / 2, M.v.k / 1.6);
$('mapMe').onclick = () => { clear(); centre(player, 4.2); };
$('mapCar').onclick = car;
$('mapJobs').onclick = jobsList;
$('mapAll').onclick = () => { clear(); whole(); };
$('mapMini').onclick = () => setMini(!M.on);
$('mapX').onclick = close;
$('mini').onclick = open;
setMini(M.on);
function within(a, p, q) {
    return AREAS[a].side == null ? [p, q] : [p, [p[0], AREAS[a].side], [q[0], AREAS[a].side], q];
  }
function car() {
    if (!AT[CAR.area]) return tell('Your car', ['There is none here.']);
    centre(CAR, 4.2); tell('Your car', [nameOf(CAR.area)], CAR);
  }
const workLines = j => [`Work: ${JOBS(j).name}`, ...(JOBS(j).levels.length > 1 ? [JOBS(j).levels.map((L, i) => `${i + 1}. ${L.name}`).join('   ')] : [])];
return {AT, ALL, tall, WAYS, M, edges, path, route, draw, open, close, car, whole, tap, show, setMini, nameOf, view, centre};
};
