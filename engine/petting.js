// PAPER ENGINE, petting: a dog or a cat up close, and your hands on it. PE.Petting({view, people, scene(animal, stage), good(dt): it likes that, and so do you}) gives open(animal, look, side, done), tick(dt), draw(), and now (or null).
// The animal stands still while you kneel beside it; its drawing is bent where a hand presses, and every kind of petting (ACTS) is its own movement and its own answer. Or you rub it with your
// finger. joy is the bar; fuss is what it has had too much of: its ears go back, and then it walks off. How well it knows you (trust) is kept by the animal's name.
// Every word, number and liking is a placeholder.
// PART needs: base look view figure poses people pets animal; css: petting; is: Petting
PE.Petting = ({view, people, el, scene, keep = {get: () => ({}), set() {}}, good = () => {}}) => {
  if (!el) { el = document.createElement('div'); el.id = 'petting'; el.hidden = true; document.body.append(el); } el.innerHTML = PE.LOOK.petP; el.firstElementChild.hidden = false;
  const {Figure} = window.FF, {g} = view, $ = c => el.querySelector(c), FU = PE.Poses.UNIT, RAD = Math.PI / 180, TAU = Math.PI * 2, sin = Math.sin, clamp = (v, a = 0, b = 1) => PE.clamp(v, a, b), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = PE.mix;
  // LIKES: how each kind takes each kind of petting at first: 2 loves it, 1 likes it, 0 puts up with it, below 0 doesn't. Trust adds to it, and each animal has a favorite of its own.
  const LIKES = {
    dog: {pet: 1, scruff: 1.4, ears: 1.5, chin: 1, moosh: .6, boop: .4, nuzzle: .8, smooch: .7, belly: 1.6, rump: 1.7, hug: .5, paw: 1},
    cat: {pet: 1.2, scruff: .2, ears: 1.4, chin: 1.7, moosh: -.3, boop: .2, nuzzle: .3, smooch: .4, belly: -1.6, rump: 1, hug: -.6, blink: 1.3}
  };
  const T = keep.get() || {}, trust = a => T[a.id] || 0, seedOf = a => [...a.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7); let R = null;   // R: the petting going on

  // ----- The animal, drawn close. each(o, f): every point of a drawing moved by f. bend(steps, f): a whole drawing moved so.
  const isPt = q => typeof q[0] === 'number' && typeof q[1] === 'number' && q.length < 4;
  const each = (o, f) => !Array.isArray(o) ? o : isPt(o) ? f(o) : o.map(q => each(q, f)), KEYS = ['shapes', 'over', 'lines', 'solid', 'within', 'seams'];
  function bend(steps, f) {
    const out = steps.map(s => { const n = {...s}; for (const k of KEYS) if (s[k]) n[k] = each(s[k], f); if (s.marks) n.marks = s.marks.map(([i, l, ...r]) => [i, each(l, f), ...r]); if (s.mask) n.mask = [s.mask[0], each(s.mask[1], f)]; if (s.tubes) n.tubes = s.tubes.map(u => ({...u, pts: u.pts.map(q => { const p = f([q[0], q[1]]); return [p[0], p[1], q[2]]; })})); return n; });
    out.bones = steps.bones; return out;
  }
  const mean = l => { let x = 0, y = 0; for (const q of l) { x += q[0]; y += q[1]; } return [x / l.length, y / l.length]; };
  const box = l => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of l) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return [a, b, c, d]; };
  const lerpPose = (a, b, k) => { if (typeof a !== 'object' || !a) { const x = +a || 0, y = +b || 0; return x + (y - x) * k; } const o = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b || {})])) o[n] = lerpPose(a[n], (b || {})[n], k); return o; };
  // cross(l, x): the heights at which the outline l passes x, the highest up and the lowest down.
  function cross(l, x) { let a = 1e9, b = -1e9; for (let i = 0; i < l.length; i++) { const p = l[i], q = l[(i + 1) % l.length]; if ((p[0] - x) * (q[0] - x) > 0 || p[0] === q[0]) continue; const y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); a = Math.min(a, y); b = Math.max(b, y); } return a > b ? null : [a, b]; }
  // beast(P, t): the animal posed as P says, in its drawing's own units, its feet (or its back) on 0. Its marks: where its eye, nose, ears, back and the rest are, for hands to find.
  function beast(P, t) {
    const K = R.K, {Animal} = PE.animalKit(), stand = K.moves.stand.at((t / K.moves.stand.secs) % 1), sit = K.moves.sit.at((t / K.moves.sit.secs) % 1);
    const J = Animal.ANIMALS[K.key].joints, up = J.hip[1] - J.ball[1], L = -up;   // L: how long its legs are
    let p = lerpPose(stand, sit, P.sit * (1 - P.roll));
    if (P.roll > 0) {   // on its back: drawn with its legs folded up under it, then turned over
      const k = P.kick, r = {...stand, x: 0, y: 0, pitch: -3, bend: -3, neck: -34, head: 10, tail: {up: -34, curl: 20, wave: 4 * sin(t * 5)}};
      const f = (x, w, m, a) => ({x: x + 14 * sin(t * 2.2 + a), y: -L * w, m, p: 0, tuck: 0});
      r.nh = f(J.ball[0] + 150 + 60 * k, .52 + .1 * k, 34, 0); r.fh = f(J.ball[0] + 100, .6, 24, 1.4); r.nf = f(J.paw[0] + 30, .62, -78, 2); r.ff = f(J.paw[0] + 84, .55, -70, 3.1); p = lerpPose(p, r, P.roll);
    }
    p = {...p, pitch: (p.pitch || 0) + P.rump, neck: (p.neck || 0) + P.neck, head: (p.head || 0) + P.head, jaw: P.jaw, breath: (p.breath || 0) + 3 * sin(t * 3), tail: {up: (p.tail.up || 0) + P.tail, curl: p.tail.curl || 0, wave: (p.tail.wave || 0) + P.wag * sin(t * P.beat)}};
    if (P.rump) p.y = (p.y || 0) - Math.abs(P.rump) * 1.2;
    if (P.paw > 0) { const w = P.paw; p.nf = {...p.nf, x: mix(p.nf.x, J.paw[0] + 210, w), y: mix(p.nf.y, -L * .62 + 26 * sin(t * 9) * P.shake, w), m: mix(p.nf.m || 0, -58, w)}; }
    if (P.kick && !P.roll) p.nh = {...p.nh, y: p.nh.y - 60 * Math.abs(P.kick), m: (p.nh.m || 0) + 20 * P.kick};
    const drawn = Animal.side(p, K.key); let s = drawn.filter(q => q.part !== 'wood'); s.bones = drawn.bones;
    if (P.roll > 0) {   // turned over like a page, its head drooping back onto the ground
      const v = 1 - 2 * ease(P.roll), all = s.filter(q => q.part === 'body').flatMap(q => q.shapes.flatMap(z => z[0])), low = Math.min(...all.map(q => q[1])); s = bend(s, q => [q[0], q[1] * v + (v < 0 ? low * -v : 0), ...q.slice(2)]); s.over = v;
    }
    return faceOf(dressUp(s, P));
  }
  // dressUp(s, P): its eyes shut as far as P.shut, its tongue out (P.lick).
  function dressUp(s, P) {
    const b = s.find(q => (q.solid || []).length); if (!b) return s; const n = {...b, solid: b.solid.slice(), over: (b.over || []).slice(), lines: (b.lines || []).slice(), marks: (b.marks || []).slice()}, eye = n.solid[n.solid.length - 1], c = mean(eye), nose = n.solid.length < 2 ? null : mean(n.solid[0]);
    const iris = n.over.find(q => q[1] === 'eye'), e = box(iris ? iris[0] : eye), w = Math.max(12, (e[1] - e[0]) * .62), d = nose ? Math.atan2(nose[1] - c[1], nose[0] - c[0]) - .5 * (s.over < 0 ? -1 : 1) : 0, v = s.over < 0 ? -1 : 1;
    n.eyeAt = c; n.noseAt = nose || [c[0] + 3 * w, c[1] + w * .5];
    if (P.shut > .5) { n.solid.pop(); n.over = n.over.filter(q => q[1] !== 'eye' && q[1] !== 'eye2'); n.lines.push([[-1, .1], [-.5, -.42], [0, -.6], [.5, -.42], [1, .1]].map(([x, y]) => { const px = x * w, py = y * w * v; return [c[0] + px * Math.cos(d) - py * sin(d), c[1] + px * sin(d) + py * Math.cos(d)]; })); }
    const o = s.map(q => q === b ? n : q); o.over = s.over; o.bones = s.bones;
    if (P.lick > .05 && nose) { const x = [nose[0] - c[0], nose[1] - c[1]], m = [-x[1] * v, x[0] * v], at = (a, h) => [c[0] + x[0] * a + m[0] * h, c[1] + x[1] * a + m[1] * h], h = .55 + .55 * P.lick; o.splice(o.indexOf(n), 0, {part: 'tongue', shapes: [[[at(.62, .3), at(.56, h * .8), at(.68, h), at(.8, h * .85), at(.84, .3)], 'tongue']]}); }
    return o;
  }
  // faceOf(s): its marks. dir: 1 the way up it was drawn, -1 on its back.
  function faceOf(s) {
    const b = s.find(q => q.eyeAt) || s.find(q => q.part === 'body'), dir = s.over < 0 ? -1 : 1, big = s.filter(q => q.part === 'body').flatMap(q => q.shapes), E = b.eyeAt || [900, -700], N = b.noseAt || [1000, -650];
    const torso = big[0][0], neck = big[1][0], head = big[2][0], ear = mean(big[3][0]), tb = box(torso), hb = box(head), L = Math.hypot(N[0] - E[0], N[1] - E[1]) || 80;
    s.M = {E, N, torso, neck, head, ear, tb, hb, dir, L, legs: s.bones || {}};
    return s;
  }
  // spot(M, [name, u, dx, dy]): where on the animal a hand goes. u: how far along (the back: 0 the tail, 1 the shoulders).
  function spot(M, [name, u = .5, dx = 0, dy = 0]) {
    const {E, N, tb, hb, dir, L} = M, m = (a, h) => [E[0] + (N[0] - E[0]) * a - (N[1] - E[1]) * h * dir, E[1] + (N[1] - E[1]) * a + (N[0] - E[0]) * h * dir]; let p;
    const top = (x, l) => { const c = l.map(q => cross(q, x)).filter(Boolean); return c.length ? [Math.min(...c.map(q => q[0])), Math.max(...c.map(q => q[1]))] : [tb[2], tb[3]]; };
    if (name === 'back') { const x = mix(tb[0] + (tb[1] - tb[0]) * .1, tb[1] - (tb[1] - tb[0]) * .12, u); p = [x, top(x, [M.torso, M.neck])[0] + 6]; }
    else if (name === 'belly') { const x = mix(tb[0] + (tb[1] - tb[0]) * .3, tb[1] - (tb[1] - tb[0]) * .22, u), c = top(x, [M.torso]); p = [x, dir < 0 ? c[0] + 14 : c[1] - 14]; }
    else if (name === 'neck') { const c = mean(M.neck); p = [mix(c[0] - L * .6, c[0] + L * .6, u), mix(c[1] - L * .4, c[1] + L * .5, 1 - u)]; }
    else if (name === 'crown') p = [mix(E[0], M.ear[0], .5), hb[2] + L * .12];
    else if (name === 'ear') p = [M.ear[0] - L * .1, M.ear[1] + L * .25]; else if (name === 'chin') p = m(.45, .62); else if (name === 'cheek') p = m(-.1, .42);
    else if (name === 'nose') p = m(1.12, .02); else if (name === 'chest') { const x = tb[1] - (tb[1] - tb[0]) * .1; p = [x, mix(...top(x, [M.torso]), .55)]; }
    else if (name === 'paw') p = (M.legs.nf || {foot: [tb[1], 0]}).foot.slice(); else if (name === 'under') { const x = mix(tb[0], tb[1], u); p = [x, top(x, [M.torso])[1]]; }
    else p = [E[0], E[1]];
    return [p[0] + dx * L, p[1] + dy * L];
  }

  // ----- The kinds of petting. D: how the two of you are with nothing going on. ACTS: name: its button; for: who gets it; at(t, c): t seconds in: only what differs from D. n, f: the spots (spot)
  // your near and far hands are on; face: the spot your face goes to. sit, roll: how far it sits, lies on its back; neck, head, rump, tail: turned up so many degrees; wag, beat: how far
  // and how fast the tail goes; shut: its eyes; lick: its tongue; kick: a hind leg going; paw: a front paw up; sq: its cheeks squashed; ruff: its fur shaken about; press: how hard your hand
  // sinks in; gap: how far off you are.
  const D = {sit: 1, roll: 0, neck: 0, head: 0, rump: 0, tail: 0, wag: 5, beat: 5, shut: 0, lick: 0, jaw: 0, kick: 0, paw: 0, shake: 0, sq: 0, ruff: 0, press: .3, gap: .3};
  const ACTS = {
    pet: {name: 'Pet', for: 'dog cat', at(t, c) { const q = (t / (1.8)) % 1, on = q < .72, k = ease(q / .72), b = ease((q - .72) / .28), u = on ? mix(1, .04, k) : mix(.04, 1, b); return {sit: c.cat ? 0 : 1, n: ['back', u, 0, on ? 0 : -1.3 * sin(b * Math.PI)], press: on ? .9 : 0, shut: on && q > .12 ? 1 : 0, rump: c.cat && on ? -9 * ease((q - .4) / .3) : 0, tail: c.cat ? 26 : 0, neck: c.cat ? 0 : 5, wag: c.dog ? 16 : 4, beat: c.dog ? 9 : 3, gap: -.16}; }},
    scruff: {name: 'Scruffles', for: 'dog cat', at: (t, c) => ({n: ['neck', .72, .3 * sin(t * 19), .26 * Math.cos(t * 19)], f: ['cheek', 0, .3 * sin(t * 19 + 2), .22 * Math.cos(t * 19 + 2)], ruff: 1, head: 7 * sin(t * 9.5), neck: 3 * sin(t * 7), shut: 1, lick: c.dog ? 1 : 0, wag: c.dog ? 30 : 8, beat: 15, press: .8, gap: .22})},
    ears: {name: 'Ear scratch', for: 'dog cat', at: (t, c) => ({n: ['ear', 0, .2 * sin(t * 18), .16 * Math.cos(t * 18)], head: 9 + 2 * sin(t * 3), neck: -5, shut: 1, kick: c.dog ? .5 + .5 * sin(t * 26) : 0, ruff: .16, press: .5, wag: 10, beat: 8})},
    chin: {name: 'Chin scratch', for: 'dog cat', at: (t, c) => ({n: ['chin', 0, .18 * sin(t * 13), .06 * Math.cos(t * 13)], head: 17 + 2 * sin(t * 2), neck: 8, shut: 1, wag: c.dog ? 14 : 3, beat: 7, press: .3, gap: .36})},
    moosh: {name: 'Moosh', for: 'dog cat', at(t) { const q = (t / 2.6) % 1, k = q < .7 ? .62 + .38 * sin(t * 7) * (q > .15 ? 1 : 0) : 1 - ease((q - .7) / .2) * .85; return {n: ['cheek', 0, .02 + .34 * (1 - k), .08], f: ['cheek', 0, .5 - .1 * k, -.1], sq: k, head: 6 * sin(t * 2.4), neck: 4, shut: k > .8 ? 1 : 0, wag: 12, beat: 8, gap: .46, press: .1}; }},
    boop: {name: 'Boop', for: 'dog cat', at(t) { const q = (t / 1.9) % 1, k = q < .28 ? ease(q / .28) : 1 - ease((q - .5) / .25), hit = q > .26 && q < .6; return {n: ['nose', 0, 1.5 * (1 - k), -.25 * (1 - k)], head: hit ? 9 * sin((q - .26) / .34 * Math.PI) : 0, shut: q > .29 && q < .5 ? 1 : 0, sq: hit ? .22 : 0, lick: q > .62 && q < .92 ? 1 : 0, gap: .5, wag: 14, beat: 9, press: 0}; }},
    nuzzle: {name: 'Shnoogles', for: 'dog cat', at: (t, c) => ({face: ['neck', .8, .2 * sin(t * 4.6), -.1 + .16 * sin(t * 3.1)], n: ['back', .72 + .06 * sin(t * 2.3)], f: ['chest'], head: 7 + 6 * sin(t * 4.6 + 1), neck: 8 + 5 * sin(t * 4.6), shut: 1, ruff: .3, wag: c.dog ? 24 : 5, beat: 11, press: .6})},
    smooch: {name: 'Smooch', for: 'dog cat', at(t) { const q = (t / 1.7) % 1, k = q < .35 ? ease(q / .35) : q < .55 ? 1 : 1 - ease((q - .55) / .3); return {face: ['crown', 0, .7 * (1 - k), -.8 * (1 - k)], n: ['cheek', 0, .25, .2], f: ['cheek', 0, .3, -.1], head: -3 * k, shut: k > .7 ? 1 : 0, sq: .2 * k, wag: 14, beat: 9, press: .2}; }},
    belly: {name: 'Belly rub', for: 'dog cat', at: (t, c) => ({roll: 1, n: ['belly', .5 + .36 * sin(t * 4.2), 0, -.1 * Math.abs(sin(t * 4.2))], f: ['belly', .5 - .36 * sin(t * 4.2 + .6)], press: 1.1, kick: c.dog ? .5 + .5 * sin(t * 23) : 0, shut: 1, lick: c.dog ? 1 : 0, head: 5 * sin(t * 3), gap: -.35})},
    rump: {name: 'Butt scratch', for: 'dog cat', at: (t, c) => ({sit: 0, n: ['back', .07 + .05 * sin(t * 15), 0, .06 * Math.cos(t * 15)], f: ['back', .8], rump: -10 - 2 * sin(t * 5), tail: 36, wag: 18, beat: 12, neck: 12, head: 9, shut: 1, kick: c.dog ? .5 + .5 * sin(t * 25) : 0, press: .6, gap: -.3})},
    hug: {name: 'Hug', for: 'dog cat', at: t => ({face: ['neck', .35, .05 * sin(t * 1.6), -.55], n: ['back', .62 + .03 * sin(t * 1.6)], f: ['chest'], neck: 4 + 3 * sin(t * 1.6), head: 6, shut: 1, wag: 9, beat: 6, press: .9})},
    paw: {name: 'Shake paw', for: 'dog', at: t => ({paw: ease(t / .5), shake: t % 2.4 < 1.5 ? 1 : 0, n: ['paw', 0, .25, .25], head: 5, neck: 4, wag: 20, beat: 11, lick: 1, gap: .5, press: 0})},
    blink: {name: 'Slow blink', for: 'cat', at(t) { const q = (t / 3.4) % 1; return {shut: q > .3 && q < .72 ? 1 : 0, head: 3 * sin(t), wag: 3, beat: 2, gap: .7}; }},
    rub: {at: (t, c) => ({n: ['finger'], roll: R.pal.roll > .5 ? 1 : 0, sit: R.pal.sit > .5 ? 1 : 0, press: .9, ruff: .12 * R.busy, shut: R.busy > .3 ? 1 : 0, wag: c.dog ? 18 : 5, beat: 9, gap: .25})},
    none: {at: (t, c) => ({wag: c.dog ? 12 : 3, beat: c.dog ? 7 : 2, head: 4 + 2 * sin(t * .9), lick: c.dog ? 1 : 0, shut: t % 3.7 > 3.5 ? 1 : 0})}
  };
  const acts = a => Object.keys(ACTS).filter(k => ACTS[k].name && ACTS[k].for.split(' ').includes(a.kind.sort));
  // now(): how the two of you are this moment: the kind of petting going on, eased over from the one before.
  function now() {
    const P = {...D, ...ACTS[R.act].at(R.t, {[R.K.sort]: true})}, k = ease(R.t / .45), o = {...P, k}; if (R.fuss > .42) Object.assign(P, {wag: 26, beat: 7, shut: 0, lick: 0, neck: (P.neck || 0) - 6, head: (P.head || 0) - 5});
    for (const n in D) o[n] = k < 1 ? mix(R.was[n], P[n], n === 'shut' ? k > .5 ? 1 : 0 : k) : P[n]; return o;
  }
  function set(act) { R.was = R.pal; R.wasN = R.hands; R.act = act; R.t = 0; R.hits = -1; if (act !== 'rub') R.finger = null; el.querySelectorAll('#petB .pb').forEach(b => b.classList.toggle('sel', b.dataset.act === act)); }

  // ----- You, kneeling. HAND: from the wrist to the middle of the palm. Lengths are the figure's own units (FU world units each); hh your hips' height, facing left, px your place.
  const HAND = 62, FORE = 134 + HAND, REACH = (170 + FORE) * .95;
  // FACE: where your face is from your hips, leaning so far: [lean, ahead, above].
  const FACE = [[0, 50, 327], [20, 130, 314], [35, 182, 288], [50, 224, 251], [65, 256, 205], [75, 270, 170], [90, 286, 108], [105, 284, 50]];
  const faceAt = l => { let i = 0; while (i < FACE.length - 2 && FACE[i + 1][0] < l) i++; const [a, b] = [FACE[i], FACE[i + 1]], k = clamp((l - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
  const deg = 180 / Math.PI, shoulder = (hh, lean) => { const r = lean * RAD; return [-38 * Math.cos(r) + 165 * sin(r), hh + 62 + 165 * Math.cos(r) + 38 * sin(r)]; };
  function armTo(hh, lean, X, h) {
    const [sx, sh] = shoulder(hh, lean), dx = X - sx, dy = sh - h, d = Math.max(42, Math.min(170 + FORE - 1, Math.hypot(dx, dy))), line = Math.atan2(dx, dy) * deg, c = v => Math.acos(clamp(v, -1, 1)) * deg;
    return {upper: line - c((170 * 170 + d * d - FORE * FORE) / (2 * 170 * d)), elbow: 180 - c((170 * 170 + FORE * FORE - d * d) / (2 * 170 * FORE)), wrist: 0};
  }
  // settle(P, spots, dt): where you kneel and how far you lean, so that your hands or your face get there; eased, so your body follows your hands a moment behind.
  function settle(P, M, on, dt) {
    let hh = R.hh, px, lean; const front = Math.max(M.N[0], M.tb[1]);
    if (on.face) { const h = -on.face[1] / FU; hh = clamp(h - 190, 108, R.hh); lean = 20; while (lean < 105 && hh + faceAt(lean)[1] > h) lean += 1; px = on.face[0] + faceAt(lean)[0] * FU; }
    else {
      px = R.ux(front) + P.gap; const H = [on.n, on.f].filter(Boolean); lean = 6;
      let best = 1e9; const x0 = px, l0 = lean;
      for (let l = l0; l <= 66; l += 4) for (let s = 0; s <= 1.2; s += .1) { const [sx, sh] = shoulder(hh, l), far = Math.max(0, ...H.map(q => Math.hypot((x0 - s - q[0]) / FU - sx, sh + q[1] / FU))), cost = Math.max(0, far - REACH) * 10 + l + s * 60; if (cost < best) { best = cost; px = x0 - s; lean = l; } }
    }
    const k = R.px == null ? 1 : 1 - Math.pow(.002, dt); R.px = mix(R.px == null ? px : R.px, px, k); R.lean = mix(R.lean == null ? lean : R.lean, lean, k); R.hip = mix(R.hip == null ? hh : R.hip, hh, k);
  }
  function person(P, on) {
    const {hip: hh, px, lean} = R, X = q => (px - q[0]) / FU, h = q => -q[1] / FU, rest = {upper: 14 + lean * .9, elbow: 58, wrist: 0};
    const a = clamp(Math.acos(clamp((hh - 44) / 235, 0, 1)) * deg, 0, 85), leg = {thigh: a, knee: a + 88, foot: 70, toe: 0}, B = {x: 0, y: -hh, lean, tilt: 0, head: on.face ? 0 : 20 - lean * .5, nearLeg: leg, farLeg: {...leg, thigh: a - 5, knee: a + 84},
      nearArm: on.n ? armTo(hh, lean, X(on.n), h(on.n)) : rest, farArm: on.f ? armTo(hh, lean, X(on.f), h(on.f)) : rest, hand: 'open', flow: .2, sa: 1, sb: 0};
    const o = people.dress(R.look), steps = Figure.side(B, o.person, o.wear, o.body), over = steps.filter(s => s.near && (s.part === 'arm' || s.part === 'sleeve'));
    return {back: steps.filter(s => !over.includes(s)), over, colors: o.colors};
  }

  // ----- The picture. stage(): the part of the screen the panel leaves free, and how many pixels a world unit is in it.
  function stage() { const p = $('#petP'), side = view.W > view.H, w = side ? view.W - p.offsetWidth - 8 : view.W, h = side ? view.H : view.H - p.offsetHeight - 8, Z = Math.min(w / R.wide, h * .9 / R.high, 330); return {w, h, Z, x: w / 2 - R.flip * R.mid * Z, y: h * .5 + R.high * Z * .46}; }
  function draw() {
    if (!R) return; const v = R.v = stage(), P = now(), {K} = R, dt = R.dt, u = K.u, m = K.mid; R.dt = 0; scene(R.a, v);
    const near = (q, c, r) => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]) / r; return d < 1 ? (1 - d * d) ** 2 : 0; }, squash = (st, f) => { const n = bend(st, f), i = n.findIndex(q => q.eyeAt); if (i >= 0) { n[i].eyeAt = f(n[i].eyeAt); n[i].noseAt = f(n[i].noseAt); } n.over = st.over; return faceOf(n); };
    let s = beast(P, R.age), M = s.M; const L = M.L;
    if (P.sq > .02) { const c = [mix(M.E[0], M.N[0], .25), mix(M.E[1], M.N[1], .25)], k = P.sq; s = squash(s, q => { const w = near(q, c, L * 2.4); return [q[0] + (c[0] - q[0]) * .46 * k * w, q[1] + (q[1] - c[1]) * .4 * k * w, ...q.slice(2)]; }); }
    if (P.ruff > .02) { const c = mean(M.neck), k = P.ruff * L * .2, w0 = R.age * 19; s = squash(s, q => { const w = near(q, c, L * 3); return [q[0] + k * w * sin(w0 + q[1] * .02), q[1] + k * .7 * w * Math.cos(w0 + q[0] * .02), ...q.slice(2)]; }); }
    M = s.M; R.ux = x => (x - m) * u; const S = q => [(q[0] - m) * u, q[1] * u], back = q => [q[0] / u + m, q[1] / u];
    const on = {n: P.n ? P.n[0] === 'finger' ? R.finger : S(spot(M, P.n)) : null, f: P.f ? S(spot(M, P.f)) : null, face: P.face ? S(spot(M, P.face)) : null}; settle(P, M, on, dt);
    // Your hands glide from where they were to where they are wanted, or rest in your lap.
    const lap = [R.px - 120 * FU, -(R.hh + 40) * FU], glide = (q, w) => q ? P.k < 1 && R.wasN ? [mix((w || lap)[0], q[0], P.k), mix((w || lap)[1], q[1], P.k)] : q : P.k < 1 && w ? [mix(w[0], lap[0], P.k), mix(w[1], lap[1], P.k)] : lap; on.n = glide(on.n, R.wasN && R.wasN.n); on.f = glide(on.f, R.wasN && R.wasN.f);
    const mid = ((M.tb[0] - m) * u * .8 + R.px + .3) / 2; R.mid = R.mid == null || !dt ? mid : mix(R.mid, mid, 1 - Math.pow(.05, dt)); R.pal = P; R.hands = {n: on.n, f: on.f};
    if (P.press > .05 && P.n) { const c = back(on.n), r = L * 1.5, w0 = M.dir * P.press * L * .17; s = squash(s, q => { const w = near(q, c, r); return [q[0], q[1] + (P.n[0] === 'chin' ? -w0 : c[1] < (M.tb[2] + M.tb[3]) / 2 ? Math.abs(w0) : w0) * w, ...q.slice(2)]; }); }
    const you = person(P, on), Z = v.Z, line = 2.6 / Z, flip = R.flip, under = (x, r) => { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, .01, r, r * .13, 0, 0, 7); g.fill(); };
    const fig = st => { g.save(); g.translate(R.px, 0); g.scale(-FU, FU); Figure.ink(g, st, {line: line / FU, ink: '#1c1a26', colors: you.colors}); g.restore(); };
    g.save(); g.translate(v.x, v.y); g.scale(flip * Z, Z); under(0, (M.tb[1] - M.tb[0]) * u * .62); under(R.px + .2, .75);
    fig(you.back); g.save(); g.translate(-m * u, 0); g.scale(u, u); PE.animalKit().Animal.ink(g, s, {line: line / u, colors: {...K.colors, tongue: '#e8808c'}}); g.restore(); fig(you.over); g.restore();
    R.M = {head: S([mix(M.E[0], M.ear[0], .5), M.hb[2]]), n: on.n}; R.S = {M, S}; sparks(v, flip, dt);
  }
  // ----- Hearts and words that float up. puff(kind, n): n of them, where they belong.
  let fx = []; const WORD = {purr: 'prrr', boop: 'boop', thump: 'thump', smooch: 'mwah', huff: '!'};
  function puff(kind, n = 1) { if (!R || !R.M) return; const at = /heart|purr|huff/.test(kind) ? R.M.head : R.M.n || R.M.head; for (let i = 0; i < n; i++) fx.push([kind, at[0] + (kind === 'purr' ? -.42 : kind === 'heart' ? .12 : 0) + (Math.random() - .5) * .3, at[1] - .06, 0, (Math.random() - .5) * .5]); if (fx.length > 40) fx.splice(0, fx.length - 40); }
  function sparks(v, flip, dt) {
    fx = fx.filter(q => (q[3] += dt) < 1.5);
    for (const [kind, x0, y0, t, d] of fx) {
      const k = t / 1.5, x = v.x + flip * (x0 + d * k) * v.Z, y = v.y + (y0 - .55 * k) * v.Z, z = v.Z * .1 * ease(t / .15); g.globalAlpha = 1 - ease((k - .6) / .4);
      if (kind === 'heart') { g.fillStyle = '#e8506a'; g.strokeStyle = PE.PAPER; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y + z); g.bezierCurveTo(x - 1.7 * z, y - .1 * z, x - .9 * z, y - 1.3 * z, x, y - .4 * z); g.bezierCurveTo(x + .9 * z, y - 1.3 * z, x + 1.7 * z, y - .1 * z, x, y + z); g.closePath(); g.stroke(); g.fill(); }
      else if (kind === 'fur') { g.strokeStyle = R.K.colors.a; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, z * .5, d * 9, d * 9 + 2); g.stroke(); }
      else { g.font = `700 ${Math.max(13, z * 1.35)}px "Exo 2",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = PE.PAPER; g.fillStyle = kind === 'huff' ? '#c62828' : PE.INK; g.strokeText(WORD[kind], x, y); g.fillText(WORD[kind], x, y); }
    }
    g.globalAlpha = 1;
  }

  // ----- How it goes. like(act): how much it likes that now, less of too much of the same.
  const faveOf = a => { const l = acts(a).filter(k => LIKES[a.kind.sort][k] > .5); return l[seedOf(a) % l.length]; };
  const like = act => { const n = LIKES[R.K.sort][act] || 0; return n + trust(R.a) * (n < 0 ? .016 : .006) + (act === faveOf(R.a) ? .8 : 0) - Math.max(0, R.same - (R.K.sort === 'dog' ? 25 : 14)) * .06; };
  // zone(): what kind of petting your finger is doing, by the nearest part.
  function zone() { const {M, S} = R.S; let best = 'pet', d = 1e9; for (const [k, s] of [['ears', ['ear']], ['chin', ['chin']], ['moosh', ['cheek']], ['scruff', ['neck']], ['pet', ['back', .5]], ['pet', ['back', .8]], ['rump', ['back', .08]], ['belly', ['belly', .5]]]) { const q = S(spot(M, s)), n = Math.hypot(q[0] - R.finger[0], q[1] - R.finger[1]); if (n < d) { d = n; best = k; } } return best; }
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} }, save = () => keep.set(T), WORDS = [[.8, 'Loves this!'], [.35, 'Likes this.'], [-.05, 'Doesn\'t mind.'], [-9, 'Doesn\'t like that.']];
  function tick(dt) {
    if (!R) return; R.dt += dt; R.t += dt; R.age += dt; R.same += dt; R.busy *= Math.pow(.05, dt); const idle = R.act === 'none' || R.act === 'rub' && R.busy < .15, act = R.act === 'rub' ? R.zone : R.act, l = idle ? 0 : like(act), cat = R.K.sort === 'cat';
    if (!idle) {
      R.joy = clamp(R.joy + l * 8 * dt, 0, 100); if (l > 0) { T[R.a.id] = Math.min(100, trust(R.a) + l * .55 * dt); good(dt); if ((R.kept += dt) > 5) { R.kept = 0; save(); } } R.fuss = clamp(R.fuss + (l < 0 ? -l * .17 : -.14) * dt, 0, 1.01);
      if ((R.beat -= dt) <= 0 && l > .2) { R.beat = l > 1.2 ? .6 : 1.1; puff('heart'); if (cat) { puff('purr'); buzz([18, 40, 18]); } }
      if (['scruff', 'belly', 'rump', 'ears'].includes(act) && (R.tuft -= dt) <= 0) { R.tuft = .22; puff('fur'); if (!cat && act !== 'scruff' && Math.random() < .3) puff('thump'); }
      const n = act === 'boop' ? Math.floor(R.t / 1.9 + .7) : act === 'smooch' ? Math.floor(R.t / 1.7 + .6) : 0; if (n > R.hits && R.act === act) { if (n > 0) { puff(act); buzz(15); } R.hits = n; }
    }
    if (R.fuss > .42 && !R.warned) { R.warned = true; puff('huff'); buzz(30); } if (R.fuss < .3) R.warned = false; if (R.fuss >= 1) return end(true);
    const mood = R.fuss > .42 ? cat ? 'Its tail is flicking. Ease off.' : 'Its ears went back. Ease off.' : idle ? R.act === 'rub' ? 'Rub it with your finger.' : 'Pick one, or rub it with your finger.' : act === faveOf(R.a) ? 'Its favorite!' : WORDS.find(q => l >= q[0])[1];
    if (mood !== R.mood) { R.mood = mood; $('#petS').textContent = mood; } $('#petJ').style.width = R.joy + '%';
  }
  // open(a, look, side, done): petting starts; side: 1 if you are to the right of it. done(huffy): called when it is over.
  function open(a, look, side, done) {
    const K = a.kind; fx = []; R = {a, K, look, done, act: 'none', t: 0, age: 0, dt: 0, same: 0, was: {...D}, pal: {...D}, hands: null, joy: 20 + trust(a) * .3, fuss: 0, beat: .5, tuft: 0, hits: -1, kept: 0, busy: 0, finger: null, flip: side, mid: .3, ux: x => (x - K.mid) * K.u};
    const b = box(beast({...D, sit: 0}, 0).flatMap(q => q.shapes.flatMap(z => z[0]))), tall = -box(beast(D, 0).flatMap(q => q.shapes.flatMap(z => z[0])))[2] * K.u; R.hh = clamp(tall / FU * .6, 140, 285); R.high = (R.hh + 500) * FU; R.wide = Math.max(2.5, (b[1] - b[0]) * K.u + 1.5);
    $('#petN').textContent = a.name; const B = $('#petB'); B.textContent = ''; for (const k of acts(a)) { const e = document.createElement('button'); e.className = 'pb'; e.textContent = ACTS[k].name; e.dataset.act = k; e.onclick = () => { if (!R) return; if (R.act !== k) R.same = 0; set(R.act === k ? 'none' : k); }; B.append(e); }
    el.hidden = false; $('#petJ').style.width = R.joy + '%';
  }
  function end(huffy) { if (!R) return; const {done} = R; R = null; save(); el.hidden = true; if (done) done(!!huffy); }
  $('#petX').onclick = () => end();
  // ----- Your finger on it: it is petted where you rub.
  let id = null; const point = e => { const v = R.v, x = (e.clientX - v.x) / v.Z * R.flip, y = (e.clientY - v.y) / v.Z; if (R.finger) R.busy = Math.min(1, R.busy + Math.hypot(x - R.finger[0], y - R.finger[1]) * 1.6); R.finger = [x, Math.min(-.02, y)]; const z = zone(); if (z !== R.zone) { R.zone = z; R.same = 0; } };
  view.canvas.addEventListener('pointerdown', e => { if (!R || !R.S || e.clientX > R.v.w || e.clientY > R.v.h) return; id = e.pointerId; if (R.act !== 'rub') { set('rub'); R.was = {...R.pal}; } point(e); R.busy = Math.max(R.busy, .3); try { view.canvas.setPointerCapture(id); } catch (_) {} });
  view.canvas.addEventListener('pointermove', e => { if (R && e.pointerId === id && R.act === 'rub') point(e); }); for (const n of ['pointerup', 'pointercancel']) view.canvas.addEventListener(n, e => { if (e.pointerId === id) id = null; });
  return {ACTS, acts, open, end, tick, draw, set, trust, faveOf, get now() { return R; }};
};
