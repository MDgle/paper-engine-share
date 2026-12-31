// PAPER ENGINE, view: the camera and the painter. It draws flat, coloured shapes standing in a real space, and knows nothing about any game.
// Space: x runs east, y up, z north. One unit is two feet. To begin with you look north, so east is to the right; look(angle) turns the way you look (engine/turn.js has the buttons for it).
// PE.View(canvas, {tall, wide}) (how strongly the lens enlarges, by the height and by the width of the screen) gives: size(), aim(x, y, z, dt, o), look(angle), P(x, y, z), poly(), box(), board(), text(), paint(items, you), face(c, dt).
// night: 0 by day, 1 at night; dark(colour): what it is then; sky(horizon, x), light([x, y], r): the night sky over the day's, and the light round a lamp; lit(item): it stands where the lights are on, if the game has nights (engine/sys-night.js).
// PART needs: base
PE.View = (canvas, {tall = 1.75, wide = 2.05} = {}) => {
  const {INK, shade, clamp} = PE, g = canvas.getContext('2d', {alpha: false});
  // x, h, z: where the lens is. fx, y, fz: the spot it looks at, d away. turn: the way it looks, in radians round from north; s, c: that way as a direction (east, north). flips: how often it has jumped to another side. fronts: are people and animals who go towards you or away seen from in front and from behind (true), or side on whichever way they go (false)?
  const v = {g, canvas, W: 0, H: 0, F: 1, x: 0, y: 0, z: 0, h: 8, d: 26, pitch: .2, fx: 0, fz: 0, turn: 0, s: 0, c: 1, flips: 0, fronts: false, mid: 0, eye: false, near: 1, behind: false, from: null, night: 0, dark: c => c, sky: null, light: null, lit: null};
  let cp = 1, sp = 0, ready = false;
  const lens = () => { v.x = v.fx - v.s * v.d; v.z = v.fz - v.c * v.d; };
  // behind: the camera there is now (engine/eyes.js) shows everybody from in front and behind, whatever fronts says. from: with another camera, the way it looks: from() (engine/eyes.js).
  // look(angle, flip): the way you look, round the spot you look at. flip: it is a jump, so everybody is seen the right way round at once.
  v.look = (a, flip) => { const tidy = n => Math.abs(n) < 1e-9 ? 0 : Math.abs(n) > 1 - 1e-9 ? Math.sign(n) : n; v.turn = a; v.s = tidy(Math.sin(a)); v.c = tidy(Math.cos(a)); if (flip) v.flips++; lens(); };
  // across(x, z), ahead(x, z): how far to the right of the spot you look at that is on the screen, and how far beyond it.
  v.across = (x, z) => (x - v.fx) * v.c - (z - v.fz) * v.s; v.ahead = (x, z) => (x - v.fx) * v.s + (z - v.fz) * v.c;
  // off(x, z, w): something there that reaches w to every side is too far away, or too far to a side, to be on the picture: don't draw it or work it out.
  v.off = (x, z, w = 2) => { const a = v.ahead(x, z); return a - w > 100 || a + w < -40 || Math.abs(v.across(x, z)) - w > (Math.max(0, a + w) + v.d) * v.W / v.F * .5 + 6; };
  // size(): fits the canvas to the screen; F is how strongly the lens enlarges, k how much more than the plain lens: stand k times as far back for the same size.
  v.size = () => {
    const r = Math.min(2, window.devicePixelRatio || 1); v.W = innerWidth; v.H = innerHeight; v.mid = v.H / 2;
    canvas.width = Math.round(v.W * r); canvas.height = Math.round(v.H * r); g.setTransform(r, 0, 0, r, 0, 0); v.F = Math.min(tall * v.H, v.W * wide); v.k = v.F / Math.min(1.75 * v.H, v.W * 2.05);
  };
  // aim(x, y, z, dt, {d, pitch, rise}): follows a spot from distance d, tipped down by pitch (degrees); rise: how far below the middle of the screen the spot stands, a share of its height (.2 unless said). far: whoever is followed stands that much farther off than the spot, and is to stay as high on the screen. dt 0 jumps straight there.
  v.aim = (x, y, z, dt, {d = 26, pitch = 13, far = 0, rise = .2} = {}) => {
    const k = ready && dt ? 1 - Math.pow(.004, dt) : 1, kd = ready && dt ? 1 - Math.pow(.1, dt) : 1; ready = true;
    v.d += (d - v.d) * kd; v.pitch += (pitch * Math.PI / 180 - v.pitch) * kd;
    v.fx += (x - v.fx) * k; v.y += (y - v.y) * k; v.fz += (z - v.fz) * k; lens(); v.far = (v.far || 0) + (far - (v.far || 0)) * k; v.rise = (v.rise ?? rise) + (rise - (v.rise ?? rise)) * kd; v.h = v.y + (v.d + v.far) * Math.tan(v.pitch + Math.atan(v.rise * v.H / v.F)); cp = Math.cos(v.pitch); sp = Math.sin(v.pitch);
  };
  let NEAR = 1; const deep = (x, y, z) => (v.ahead(x, z) + v.d) * cp - (y - v.h) * sp;
  // see({x, y, z, turn, F, mid}): the picture from somebody's own eyes, there, looking level that way, with their own lens (F) and the horizon at mid down the screen (near: how close by it still sees, 1 if left out); see(null) goes back to following whoever it followed.
  // Its c is never quite 1: looking just north is what opens a building's front to look in, and from the street nobody does.
  let was = null; v.see = e => { if (!was && e) was = [{x: v.x, z: v.z, h: v.h, d: v.d, y: v.y, fx: v.fx, fz: v.fz, turn: v.turn, s: v.s, c: v.c, F: v.F, mid: v.mid, pitch: v.pitch}, cp, sp]; if (!e) { if (was) { Object.assign(v, was[0]); [, cp, sp] = was; } was = null; v.eye = false; v.near = NEAR = 1; return; } v.near = NEAR = e.near || 1; Object.assign(v, {x: e.x, z: e.z, h: e.y, d: 0, y: e.y, fx: e.x, fz: e.z, turn: e.turn, s: Math.sin(e.turn), c: Math.min(.9998, Math.cos(e.turn)), F: e.F, mid: e.mid, pitch: 0, eye: true}); cp = 1; sp = 0; };
  // P(x, y, z): [screen x, screen y, pixels per unit there], or null behind the lens.
  const P = v.P = (x, y, z) => { const d = deep(x, y, z); if (d < NEAR) return null; const s = v.F / d; return [v.W / 2 + v.across(x, z) * s, v.mid - ((y - v.h) * cp + (v.ahead(x, z) + v.d) * sp) * s, s]; };
  v.horizon = () => v.mid - v.F * Math.tan(v.pitch);
  // poly(points, fill, stroke, width, open): a flat shape through points in space, cut off where it passes behind the lens.
  v.poly = (pts, fill, stroke = INK, w = 1.5, open) => {
    const out = [];
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], da = deep(...a), db = deep(...b); if (da >= NEAR) out.push(a);
      if ((da < NEAR) !== (db < NEAR) && !(open && i === pts.length - 1)) { const k = (NEAR + 1e-4 - da) / (db - da); out.push(a.map((q, j) => q + (b[j] - q) * k)); } });
    if (out.length < 2) return; g.beginPath(); for (const q of out) { const s = P(...q); if (s) g.lineTo(s[0], s[1]); } if (!open) g.closePath();
    if (fill) { g.fillStyle = v.dark(fill); g.fill(); } if (stroke) { g.strokeStyle = v.dark(stroke); g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }
  };
  // box(b, colour, stroke): a box {x0, x1, y0, y1, z0, z1}, only the sides you can see. With ramp [a, b] its top runs from height a at x0 to height b at x1.
  v.box = (b, c, stroke = INK) => {
    const {x0, x1, z0, z1} = b, y0 = b.y0 || 0, [a, e] = b.ramp || [b.y1, b.y1];
    if (v.x < x0) v.poly([[x0, y0, z1], [x0, y0, z0], [x0, a, z0], [x0, a, z1]], shade(c, .8), stroke);
    if (v.x > x1) v.poly([[x1, y0, z0], [x1, y0, z1], [x1, e, z1], [x1, e, z0]], shade(c, .8), stroke);
    if (b.ramp || v.h > b.y1) v.poly([[x0, a, z0], [x1, e, z0], [x1, e, z1], [x0, a, z1]], shade(c, 1.1), stroke);
    else if (v.h < y0) v.poly([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], shade(c, .65), stroke);
    if (v.z < z0) v.poly([[x0, y0, z0], [x1, y0, z0], [x1, e, z0], [x0, a, z0]], c, stroke); if (v.z > z1) v.poly([[x0, y0, z1], [x1, y0, z1], [x1, e, z1], [x0, a, z1]], c, stroke);
  };
  // board(x, z, half, y0, y1, colour): a flat board that always faces you, half as wide each way.
  v.board = (x, z, w, y0, y1, c, stroke = INK) => { const a = w * v.c, b = -w * v.s; v.poly([[x - a, y0, z - b], [x + a, y0, z + b], [x + a, y1, z + b], [x - a, y1, z - b]], c, stroke); };
  // flat(x, z, half, thin): the ground under something flat that faces you, for paint: {x0, x1, z0, z1}.
  v.flat = (x, z, w, t = .05) => Math.abs(v.c) > .7 ? {x0: x - w, x1: x + w, z0: z - t, z1: z + t} : {x0: x - t, x1: x + t, z0: z - w, z1: z + w};
  // face(c, dt): turns c (somebody, or an animal) like a sheet of paper towards the way they go, as seen from here. c.way: that way, [east, north]; c.sx: how far they are turned, -1 to 1. c.end: 'front', 'back' or '' (side on): what is seen of them, with fronts on.
  v.face = (c, dt) => { const w = c.way || [c.face || 1, 0], t = v.from ? v.from() : null, S = t == null ? v.s : Math.sin(t), C = t == null ? v.c : Math.cos(t), a = w[0] * C - w[1] * S; if (Math.abs(a) > .12) c.side = Math.sign(a); c.side = c.side || c.face || 1; if ((c.flips || 0) !== v.flips) { c.flips = v.flips; c.sx = c.side; } c.sx += clamp(c.side - c.sx, -dt * 9, dt * 9);
    const m = Math.hypot(w[0], w[1]) || 1, f = (w[0] * S + w[1] * C) / m, edge = c.end ? .66 : .76; c.end = !(v.fronts || v.behind) || Math.abs(f) < edge ? '' : f > 0 ? 'back' : 'front'; };
  // text(words, x, y, z, high, colour, along): words standing up in space, high units tall, centred. They face you, or with along ([east, north]: the way they read) lie on a wall, and
  // can't be seen from behind it.
  v.text = (s, x, y, z, high = .5, c = INK, along) => { const p = P(x, y, z); if (!p || p[2] * high < 4) return; g.fillStyle = c;
    if (along) { const e = .1, q = P(x + along[0] * e, y, z + along[1] * e), r = P(x, y + e, z), k = .1 * p[2]; if (!q || !r || (q[0] - p[0]) / k < .08) return; g.save(); g.transform((q[0] - p[0]) / k, (q[1] - p[1]) / k, (p[0] - r[0]) / k, (p[1] - r[1]) / k, p[0], p[1]); g.font = `700 ${p[2] * high}px "Exo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore(); return; } g.font = `700 ${p[2] * high}px "Exo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, p[0], p[1]); };
  // first(a, b): does a have to be painted before b, being behind it? 1 yes, -1 the other way round, 0 no matter, .5 or -.5 only a guess, for two that stand in each other. Each has a box round it; a flat plane between two boxes tells
  // which one you see in front. Someone (who) standing in a thing, on a ramp or a stair, is painted over it, unless it is a roof over their head.
  const E = .04;
  const mid = i => v.ahead((i.x0 + i.x1) / 2, (i.z0 + i.z1) / 2);
  const first = v.first = (a, b) => {
    if (a.stay && b.stay) return Math.sign(mid(a) - mid(b));
    // side: which is behind the plane between them, seen from where the lens is along that way; 0: no plane there. Two planes that tell opposite things: neither hides the other.
    const side = (a0, a1, b0, b1, l) => a0 >= b1 - E && !(b0 >= a1 - E && b0 + b1 > a0 + a1) ? l < a0 ? 1 : -1 : b0 >= a1 - E ? l < b0 ? -1 : 1 : 0, z = side(a.z0, a.z1, b.z0, b.z1, v.z), x = side(a.x0, a.x1, b.x0, b.x1, v.x); if (z || x) return z * x < 0 ? 0 : z || x;
    const y = side(a.y0, a.y1, b.y0, b.y1, v.h); if (y) return y;
    if (!a.who !== !b.who) { const [p, s] = a.who ? [a, b] : [b, a], roof = s.y0 > p.y0 + .5; return (a.who ? -1 : 1) * (roof ? -1 : 1); }
    return mid(a) > mid(b) ? .5 : -.5;
  };
  // paint(items): each item {x0, x1, y0, y1, z0, z1, draw()} is painted, what is hidden before what hides it. Those off the screen are left out; two that don't meet on the screen
  // are never compared, or three of them far apart could each ask to come before the next. you: the one of the items that must stay in sight: what hides you turns see-through, and
  // what is tall and nearer to the lens than you fades away as you pass it, so nothing stands between you and the lens. What you have passed is left out before anything is worked out for it: a building
  // (of) on the lens's side of you costs nothing, with all that is in it and everybody too. passed(i, you): how far you are past it.
  // The first look goes by the upright box round each on the screen, which is quick. Where that asks for a ring (a before b before c before a: a house behind a castle came out over its wall), it is done again by their true outlines.
  // shut(): it can't be seen now, being inside something closed.
  // day(fn): fn done as by day, for what a lamp indoors shines on.
  v.day = fn => { const n = v.night; v.night = 0; fn(); v.night = n; };
  v.passed = (i, you) => { const q = i.of || i; return mid(you) - mid(q) - (Math.abs(v.s) * (q.x1 - q.x0) + Math.abs(v.c) * (q.z1 - q.z0)) / 2; };
  // Something thin, such as a lamp post, stays until it is right before the lens.
  // Turned right round, whatever is nearer to the lens than you goes at once. Looking along a street, though, what stands between you and the lens's side of you goes at once: a whole row of posts lines up there.
  const inWay = (i, you) => { const q = i.of || i, a = v.across((you.x0 + you.x1) / 2, (you.z0 + you.z1) / 2), b = v.across((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2), half = i.of ? (Math.abs(v.c) * (q.x1 - q.x0) + Math.abs(v.s) * (q.z1 - q.z0)) / 2 : 0; return b + half > Math.min(0, a) - 1 && b - half < Math.max(0, a) + 1; };
  // room: [from, till]: how far past it you are when it starts to fade, and when it is gone. A building goes at once, but one beside a street you look along fades, as it slides out of sight.
  const thin = i => !i.of && i.x1 - i.x0 < 1.2 && i.z1 - i.z0 < 1.2, room = (i, you) => { const along = Math.abs(v.s) > .7; return i.of && !(along && !inWay(i, you)) ? [.1, .1] : v.c < -.7 || along && inWay(i, you) ? [.3, .31] : thin(i) ? [v.d * .5, v.d * .6] : [.3, 2.5]; };
  const gone = (i, you) => !(i.who && !i.of || i.stay || i === you) && (i.of || i.y1 > 1.2) && v.passed(i, you) > room(i, you)[1];
  const faint = (i, box, you, own) => { if (i.who && !i.of || i.stay || i === you) return 1; const past = v.passed(i, you), [r0, r1] = room(i, you);
    const by = past > r0 && (i.of || i.y1 > 1.2) ? clamp(thin(i) ? (r1 - past) / (r1 - r0) : 1 - past / r1, 0, 1) : 1; if (i.who) return by; const hides = i.y1 - (i.y0 || 0) > 1.2 && box[0] < own[0] && box[1] > own[1] && box[2] < own[3] - (own[3] - own[2]) * .3 && box[3] > own[2] + (own[3] - own[2]) * .3 && first(you, i) > 0; return Math.min(by, hides ? .25 : 1); };
  // edges(points): the outline round points on the screen, each side as [x, y, c]: what lies outside has x * px + y * py > c.
  const edges = l => { const p = [...l].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const h = []; for (const k of q) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], k) <= 0) h.pop(); h.push(k); } h.pop(); return h; }, o = [...half(p), ...half(p.reverse())];
    return o.map((a, i) => { const b = o[(i + 1) % o.length], x = b[1] - a[1], y = a[0] - b[0], m = Math.hypot(x, y) || 1; return [x / m, y / m, (a[0] * x + a[1] * y) / m]; }); };
  // cut(i): of a box that is partly behind the lens, where its edges come out in front of it.
  const cut = i => { const l = [], X = [i.x0, i.x1], Y = [i.y0, i.y1], Z = [i.z0, i.z1], at = k => [X[k & 1], Y[k >> 1 & 1], Z[k >> 2]]; for (let k = 0; k < 8; k++) for (const bit of [1, 2, 4]) { if (k & bit) continue; let a = at(k), b = at(k | bit), p = P(...a); const q = P(...b); if (!p === !q) continue; if (!p) { [a, b] = [b, a]; p = q; } for (let n = 0; n < 9; n++) { const m = a.map((c, d) => (c + b[d]) / 2), h = P(...m); if (h) { a = m; p = h; } else b = m; } l.push(p); } return l; };
  v.paint = (items, you) => {
    const see = [], at = [], pts = []; v.you = you || null;
    for (const i of items) { if (i.shut && i.shut() || you && gone(i, you)) continue; let l = 1e9, r = -1e9, t = 1e9, b = -1e9, behind = 0; const o = []; for (const x of [i.x0, i.x1]) for (const y of [i.y0, i.y1]) for (const z of [i.z0, i.z1]) { const p = P(x, y, z); if (!p) { behind++; continue; } o.push(p); l = Math.min(l, p[0]); r = Math.max(r, p[0]); t = Math.min(t, p[1]); b = Math.max(b, p[1]); }
      if (behind === 8) continue; if (behind) for (const p of cut(i)) { o.push(p); l = Math.min(l, p[0]); r = Math.max(r, p[0]); t = Math.min(t, p[1]); b = Math.max(b, p[1]); } const m = i.who ? 60 : 4; if (r < -80 || l > v.W + 80) continue; see.push(i); pts.push(o); at.push([l - m, r + m, t - m, b + m]); }
    const n = see.length, before = see.map(() => []), done = new Uint8Array(n), guess = [];
    // meet(i, j): do their outlines meet? Not if a line along an edge of one has all of the other beyond it.
    const lines = [], line = i => lines[i] || (lines[i] = edges(pts[i])), beyond = (i, j) => line(i).some(([x, y, c]) => pts[j].every(p => p[0] * x + p[1] * y > c + (see[i].who || see[j].who ? 60 : 1))), meet = (i, j) => !beyond(i, j) && !beyond(j, i);
    const link = exact => { for (const l of before) l.length = 0; guess.length = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = at[i], b = at[j]; if (a[0] > b[1] || b[0] > a[1] || a[2] > b[3] || b[2] > a[3] || exact && !meet(i, j)) continue; const f = first(see[i], see[j]); const [a1, b1] = f > 0 ? [i, j] : [j, i]; if (Math.abs(f) === 1) before[b1].push(a1); else if (f) guess.push(a1, b1); } };
    // ring(): some that each ask to come before the next, all the way round, or null. What still does (a roof's edge in the wall next door) gives up its least part: the two that meet least on the screen, and two of one building last.
    const ring = () => { const c = new Uint8Array(n), way = [], inRing = i => { c[i] = 1; way.push(i); for (const q of before[i]) { if (c[q] === 1) return way.slice(way.indexOf(q)); const r = !c[q] && inRing(q); if (r) return r; } way.pop(); c[i] = 2; return null; }; for (let i = 0; i < n; i++) { const r = !c[i] && inRing(i); if (r) return r; } return null; };
    const share = (i, j) => { const a = at[i], b = at[j]; return (see[i].of && see[i].of === see[j].of ? 50 : 1) * (Math.min(a[1], b[1], v.W) - Math.max(a[0], b[0], 0)) * (Math.min(a[3], b[3], v.H) - Math.max(a[2], b[2], 0)); };
    link(false); let r = ring(); if (r) { link(true); for (let k = 0; k < 60 && (r = ring()); k++) { let least = 1e12, cut = 0; r.forEach((i, q) => { const m = share(i, r[(q + 1) % r.length]); if (m < least) { least = m; cut = q; } }); const i = r[cut], j = r[(cut + 1) % r.length]; before[i] = before[i].filter(q => q !== j); } }
    // A guess counts only where it doesn't go against what is sure: once round in a ring, and something far off would be painted over what is near.
    const asked = new Int32Array(n).fill(-1), comes = (a, b, k) => { if (a === b) return true; if (asked[b] === k) return false; asked[b] = k; return before[b].some(q => comes(a, q, k)); };
    for (let k = 0; k < guess.length; k += 2) if (!comes(guess[k + 1], guess[k], k)) before[guess[k + 1]].push(guess[k]);
    const mine = you ? see.indexOf(you) : -1, own = mine < 0 ? null : [at[mine][0] + 60, at[mine][1] - 60, at[mine][2] + 60, at[mine][3] - 60];
    const go = i => { if (done[i]) return; done[i] = 1; before[i].forEach(go); const f = own ? faint(see[i], at[i], you, own) : 1; if (f < .02) return; if (v.night && v.lit && v.lit(see[i])) return v.day(() => { g.save(); g.globalAlpha *= f; see[i].draw(); g.restore(); }); if (f === 1) return see[i].draw(); g.save(); g.globalAlpha *= f; see[i].draw(); g.restore(); };
    see.map((q, i) => i).sort((a, b) => mid(see[b]) - mid(see[a])).forEach(go);
    return n;
  };
  return v;
};
