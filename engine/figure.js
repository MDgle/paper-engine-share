// PAPER ENGINE, figure: how a person is drawn. MADE BY tools/engine_figure.py from paperfigure/index.html: do not edit here.
// PART needs: nothing
window.FF = (() => {
const Figure = (() => {
  const RAD = Math.PI / 180;
  const LEN = { thigh: 235, shin: 218, upper: 170, fore: 134 };

  function pieces(pts, closed) {
    const n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))], out = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const tan = (u, m, v) => {          // the tangent at m, held to this segment's length so long neighbours don't overshoot
        const k = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
        return [(v[0] - u[0]) / k * L / 3, (v[1] - u[1]) / k * L / 3];
      };
      const t1 = b[2] ? [(c[0] - b[0]) / 3, (c[1] - b[1]) / 3] : tan(a, b, c);
      const t2 = c[2] ? [(c[0] - b[0]) / 3, (c[1] - b[1]) / 3] : tan(b, c, d);
      out.push([b, [b[0] + t1[0], b[1] + t1[1]], [c[0] - t2[0], c[1] - t2[1]], c]);
    }
    return out;
  }
  function curve(pts, closed) {
    const p = new Path2D();
    p.moveTo(pts[0][0], pts[0][1]);
    for (const [, u, v, c] of pieces(pts, closed)) p.bezierCurveTo(u[0], u[1], v[0], v[1], c[0], c[1]);
    if (closed) p.closePath();
    return p;
  }
  function trace(pts) {
    const out = [];
    for (const [a, b, c, d] of pieces(pts, true)) for (let i = 0; i < 10; i++) { const t = i / 10, u = 1 - t; out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k])); }
    return out;
  }
  function inside(q, o) {
    let w = false;
    for (let i = 0, j = o.length - 1; i < o.length; j = i++) if ((o[i][1] > q[1]) !== (o[j][1] > q[1]) && q[0] < (o[j][0] - o[i][0]) * (q[1] - o[i][1]) / (o[j][1] - o[i][1]) + o[i][0]) w = !w;
    return w;
  }
  const near = (q, o) => { let m = 1e9; for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length], x = b[0] - a[0], y = b[1] - a[1], k = Math.max(0, Math.min(1, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / (x * x + y * y || 1))); m = Math.min(m, Math.hypot(a[0] + x * k - q[0], a[1] + y * k - q[1])); } return m; };
  function overlap(shapes, body, U, show, whole) {
    const out = [], all = shapes.map(([pts]) => trace(pts)), back = all[0].map(q => [U.inv(q), q]).filter(([l]) => l[0] < 0 && l[1] > 0).sort((a, b) => a[0][1] - b[0][1]);
    const part = back.find(([, q]) => near(q, body) > (inside(q, body) ? 9 : 3)), from = part ? part[0][1] : 1e9;
    for (const o of all) {
      const n = o.length, on = o.map(q => { if (!inside(q, body) || !show(q)) return false; if (whole) return true; const l = U.inv(q); return o !== all[0] || l[0] > 0 || l[1] > from; });
      let s = on.indexOf(false); if (s < 0) { out.push([...o, o[0]]); continue; }
      for (let i = 1, run = []; i <= n; i++) {
        const k = (s + i) % n;
        if (on[k]) { if (!run.length) run.push(o[(k + n - 1) % n]); run.push(o[k]); }
        else if (run.length) { run.push(o[k]); let L = 0; for (let m = 1; m < run.length; m++) L += Math.hypot(run[m][0] - run[m - 1][0], run[m][1] - run[m - 1][1]); if (L > 3) out.push(run); run = []; }
      }
    }
    return out;
  }
  const frame = (o, deg, thick, len = 1) => {
    const s = Math.sin(deg * RAD), c = Math.cos(deg * RAD);
    const j = thick ? thick.joint : 0, z = thick && thick(j) < 1 ? thick(j) ** 2 : 1, over = u => z < 1 && (u - j) * thick.past > 0;
    const f = (v, u) => { if (thick) { v = v * thick(u) - (thick.back && v < 0 ? thick.back(u) * ease(-v / 34) : 0); if (over(u)) u = j + (u - j) * z; } u *= len; return [o[0] + s * u + c * v, o[1] + c * u - s * v]; };
    f.all = pts => pts.map(q => { const r = f(q[0], q[1]); if (q[2]) r.push(1); return r; });
    f.inv = q => { const x = q[0] - o[0], y = q[1] - o[1]; let u = (s * x + c * y) / len; if (over(u)) u = j + (u - j) / z; const v = c * x - s * y, t = thick ? thick(u) : 1; return [(thick && thick.back && v < 0 ? Math.min(0, v + thick.back(u)) : v) / t, u]; };
    return f;
  };

  const THIGH = [[50, -20], [53, 40], [50, 100], [41, 160], [34, 205], [32, 238], [20, 260], [0, 266], [-19, 257], [-29, 232], [-31, 200], [-39, 150], [-46, 90], [-52, 30], [-50, -20]];
  const SHIN = [[8, -31], [25, -20], [31, 4], [28, 40], [25, 90], [21, 145], [19, 222], [-20, 222], [-21, 180], [-27, 140], [-37, 95], [-39, 62], [-33, 26], [-28, -4], [-14, -26]];
  const SHORTLEG = [[56, -30], [60, 30], [60, 104, 1], [2, 110], [-57, 103, 1], [-63, 55], [-66, 10], [-44, -45], [30, -50]];
  const UPPER = [[14, 26], [27, 56], [28, 110], [25, 150], [23, 172], [10, 190], [-8, 192], [-23, 180], [-27, 150], [-30, 100], [-27, 56], [-14, 26]];
  const FORE = [[4, -25], [20, -16], [27, 10], [27, 38], [22, 80], [16, 120], [15, 140], [-14, 140], [-16, 112], [-21, 70], [-25, 34], [-24, 4], [-14, -18]];
  const SLEEVE = [[8, -44], [32, -26], [40, 8], [41, 42], [40, 74, 1], [2, 82], [-38, 74, 1], [-42, 40], [-39, 4], [-26, -30]];
  const SHOE = [[-25, -8, 1], [-34, 12], [-35, 38], [-26, 55], [0, 56], [34, 55], [70, 56], [98, 55], [109, 42], [98, 27], [72, 16], [48, 4], [30, -10, 1], [3, 12, 1]];
  const HAND = {
    open: { shape: [[-14, -6], [-18, 12], [-19, 32], [-13, 50], [-3, 62], [8, 61], [13, 50], [20, 44], [25, 30], [22, 12], [15, -6]], lines: [[[12, 50], [15, 38], [13, 27]]] },
    fist: { shape: [[-14, -6], [-19, 10], [-21, 28], [-14, 43], [2, 48], [17, 44], [25, 31], [24, 14], [15, -6]], lines: [[[24, 24], [12, 27], [5, 21]]] },
  };
  const HEAD = [[-29, -30, 1], [-30, 24], [-35, 48], [-50, 70], [-56, 98], [-50, 128], [-28, 148], [4, 155], [34, 149], [51, 136, 1], [55, 118], [57, 100], [59, 94, 1], [72, 78, 1], [63, 72, 1], [64, 62], [61, 55], [63, 46], [58, 32], [44, 27], [24, 28, 1], [23, 10], [25, -30, 1]];
  const HEADLINES = [
    [[52, 136, 1], [34, 137], [18, 130], [12, 116], [12, 92]],                      // the hairline and sideburn
    [[6, 90], [-3, 100], [-15, 98], [-19, 84], [-13, 69], [-3, 62]],               // the ear
    [[-19, 66], [-26, 52], [-33, 42]],                                             // the hair at the nape
    [[24, 28], [10, 32], [3, 38]],                                                 // the jaw
  ];
  const HAIR = [[-33, 42, 1], [-50, 70], [-56, 98], [-50, 128], [-28, 148], [4, 155], [34, 149], [52, 136, 1], [34, 137], [18, 130], [12, 116], [12, 92, 1], [4, 96], [-8, 101], [-17, 92], [-17, 74, 1], [-26, 52]];

  const wide = (pts, f) => pts.map(([x, y, k]) => k ? [x * f(y), y, 1] : [x * f(y), y]);
  const MAN = {
    upper: LEN.upper, fore: LEN.fore, rise: 1, thigh: THIGH, shin: SHIN, shortleg: SHORTLEG, upperArm: UPPER, foreArm: FORE, sleeve: SLEEVE, shoe: SHOE, hand: 1,
    shoulder: [-41, 230], neck: [-3, 270], head: HEAD, lines: HEADLINES, hair: HAIR,
    pelvis: [[-54, 50], [-61, 28], [-67, -4], [-50, -46], [0, -62], [48, -44], [62, -10], [63, 24], [58, 50]],
    back: [[-31, 291, 1], [-52, 276], [-71, 246], [-77, 200], [-73, 145], [-66, 95]], hem: [[-63, 34, 1], [0, 27], [67, 34, 1]],
    chest: [[68, 95], [71, 145], [67, 195], [53, 236], [28, 264, 1]], collar: [[17, 253], [0, 256], [-18, 271]],
  };
  const WOMAN = {
    upper: 158, fore: 126, rise: .87, hand: .88,
    thigh: wide(THIGH, u => .97 - .11 * Math.max(0, u) / 235), shin: wide(SHIN, () => .86), shortleg: wide(SHORTLEG, u => u > 80 ? .97 : 1.02),
    upperArm: wide(UPPER, () => .82).map(q => [q[0], q[1] * .93]), foreArm: wide(FORE, () => .82).map(q => [q[0], q[1] * .94]),
    sleeve: wide(SLEEVE, () => .84), shoe: wide(SHOE, () => .92),
    shoulder: [-29, 212], neck: [-4, 268],
    head: [[-23, -30, 1], [-24, 18, 1], [-45, 30], [-60, 57], [-66, 100], [-46, 139], [-4, 159], [25, 157], [47, 142, 1], [54, 120], [57, 102], [59, 95, 1], [71, 75, 1], [62, 69, 1], [63, 60], [60, 53], [61, 45], [56, 32], [44, 26], [22, 28, 1], [18, 10], [19, -30, 1]],
    lines: [[[47, 142, 1], [28, 132], [6, 119], [0, 97], [2, 75], [-6, 46], [-24, 18]], [[22, 28], [11, 31], [4, 37]]],
    hair: [[-24, 18, 1], [-45, 30], [-60, 57], [-66, 100], [-46, 139], [-4, 159], [25, 157], [47, 142, 1], [28, 132], [6, 119], [0, 97], [2, 75], [-6, 46]],
    pelvis: [[-46, 50], [-57, 28], [-69, -4], [-52, -46], [0, -62], [47, -44], [59, -10], [57, 24], [50, 50]],
    back: [[-27, 291, 1], [-44, 278], [-59, 248], [-64, 200], [-57, 145], [-50, 95]], hem: [[-53, 34, 1], [0, 27], [56, 34, 1]],
    chest: [[56, 95], [60, 140], [65, 188], [50, 234], [23, 262, 1]], collar: [[14, 252], [0, 256], [-16, 272]],
  };
  const BODIES = { man: MAN, woman: WOMAN };

  const shoeAt = (L, A) => ([x, y, k]) => {
    const s = Math.sin(L.foot * RAD), c = Math.cos(L.foot * RAD), t = L.toe || 0, over = Math.max(0, x - 34);
    if (over && t) { const a = t * Math.min(1, over / 48) * RAD, dx = x - 46, dy = y - 52; x = 46 + dx * Math.cos(a) + dy * Math.sin(a); y = 52 - dx * Math.sin(a) + dy * Math.cos(a); }
    const r = [A[0] + x * c + y * s, A[1] - x * s + y * c]; if (k) r.push(1); return r;
  };
  const shoeDrop = L => Math.max(...SHOE.map(shoeAt(L, [0, 0])).map(q => q[1]));

  const TOPS = {
    tee: { name: 'Tee', g: 0, sleeve: 1, ease: 0, drop: 0 }, vneck: { name: 'V-neck', g: 0, sleeve: 1, ease: 0, drop: 0, v: 200, under: 'skin' },
    bigtee: { name: 'Baggy tee', g: 0, sleeve: 1.3, ease: 12, drop: 84, hang: 1, flat: 1 }, tank: { name: 'Tank top', g: 0, sleeve: 1, ease: 0, drop: 0, bare: 'tank' },
    tube: { name: 'Tube top', g: 0, sleeve: 1, ease: 0, drop: 0, bare: 'tube' }, jersey: { name: 'Jersey', g: 0, sleeve: 1.2, ease: 7, drop: 46, v: 214, under: 'accent', number: 1, accent: 1 },
    long: { name: 'Long sleeve', g: 0, long: 1, sleeve: 1, ease: 0, drop: 0 }, turtle: { name: 'Turtleneck', g: 0, long: 1, sleeve: 1.03, ease: 1, drop: 0, collar: 'turtle' },
    polo: { name: 'Polo', g: 1, sleeve: 1.04, ease: 2, drop: 16, collar: 'shirt' }, shirt: { name: 'Button-up', g: 1, long: 1, sleeve: 1.1, ease: 4, drop: 0, collar: 'shirt', placket: 1 },
    rolled: { name: 'Button-up, rolled', g: 1, roll: 1, sleeve: 1.12, ease: 4, drop: 0, collar: 'shirt', placket: 1 },
    openshirt: { name: 'Open button-up', g: 1, long: 1, sleeve: 1.16, ease: 9, drop: 104, hang: 1, open: 1, collar: 'shirt', accent: 1 },
    openrolled: { name: 'Open, rolled', g: 1, roll: 1, sleeve: 1.18, ease: 9, drop: 104, hang: 1, open: 1, collar: 'shirt', accent: 1 },
    flannel: { name: 'Flannel', g: 1, long: 1, sleeve: 1.27, ease: 12, drop: 116, hang: 1, collar: 'shirt', placket: 1, plaid: 1, pockets: 1 },
    workshirt: { name: 'Work shirt', g: 1, roll: 1, sleeve: 1.22, ease: 8, drop: 0, collar: 'shirt', placket: 1, pockets: 1 },
    suit: { name: 'Suit jacket', g: 2, long: 1, sleeve: 1.2, ease: 9, drop: 112, hang: 1, flat: 1, v: 138, under: 'linen', lapel: 1, tie: 1, collar: 'shirt', accent: 1 },
    tuxedo: { name: 'Tuxedo', g: 2, long: 1, sleeve: 1.18, ease: 8, drop: 112, hang: 1, flat: 1, v: 128, under: 'linen', lapel: 'satin', bow: 1, collar: 'shirt', accent: 1 },
    blazer: { name: 'Blazer and tee', g: 2, long: 1, sleeve: 1.18, ease: 8, drop: 104, hang: 1, flat: 1, v: 118, under: 'accent', lapel: 1, accent: 1 },
    waistcoat: { name: 'Vest and tie', g: 2, roll: 1, sleeve: 1.1, ease: 5, drop: 14, vest: 1, v: 150, under: 'linen', tie: 1, collar: 'shirt', accent: 1 },
    coat: { name: 'Fur collar coat', g: 2, long: 1, sleeve: 1.34, ease: 15, drop: 250, hang: 1, flat: 1, coat: 1, placket: 1, collar: 'fur', accent: 1 },
    hoodie: { name: 'Hoodie', g: 3, long: 1, sleeve: 1.24, ease: 11, drop: 36, rib: 1, collar: 'hood' }, sweater: { name: 'Sweater', g: 3, long: 1, sleeve: 1.18, ease: 8, drop: 30, rib: 1 },
    track: { name: 'Track jacket', g: 3, long: 1, sleeve: 1.16, ease: 8, drop: 30, rib: 1, collar: 'stand', zip: 1, stripe: 1, accent: 1 },
    bomber: { name: 'Bomber jacket', g: 3, long: 1, sleeve: 1.32, ease: 13, drop: 28, rib: 1, collar: 'stand', open: 1, accent: 1 },
    puffer: { name: 'Puffer jacket', g: 3, long: 1, sleeve: 1.5, ease: 20, drop: 36, collar: 'stand', zip: 1, quilt: 1 },
    hivis: { name: 'Safety vest', g: 4, long: 1, sleeve: 1.08, ease: 7, drop: 26, vest: 1, v: 178, under: 'accent', bands: 1, accent: 1 },
    patched: { name: 'Patched sweater', g: 4, long: 1, sleeve: 1.22, ease: 11, drop: 44, patches: 1, accent: 1 },
    torn: { name: 'Torn tee', g: 4, sleeve: 1.1, ease: 4, drop: 34, holes: 1 },
    camp: { name: 'Flowered shirt', g: 5, sleeve: 1.16, ease: 8, drop: 74, hang: 1, flat: 1, collar: 'shirt', placket: 1, floral: 1 },
    cardigan: { name: 'Cardigan', g: 5, long: 1, sleeve: 1.2, ease: 10, drop: 72, rib: 1, open: 1, buttons: 1, accent: 1 },
    jeanjacket: { name: 'Jean jacket', g: 5, long: 1, sleeve: 1.22, ease: 11, drop: 24, rib: 1, collar: 'shirt', open: 1, pockets: 1, accent: 1 },
    snowknit: { name: 'Winter sweater', g: 5, long: 1, sleeve: 1.24, ease: 11, drop: 34, rib: 1, collar: 'turtle', snowy: 1, accent: 1 },
    trench: { name: 'Trench coat', g: 5, long: 1, sleeve: 1.26, ease: 12, drop: 234, hang: 1, flat: 1, coat: 1, placket: 1, collar: 'shirt', sash: 1 },
    raincoat: { name: 'Raincoat', g: 5, long: 1, sleeve: 1.32, ease: 14, drop: 176, hang: 1, flat: 1, coat: 1, placket: 1, collar: 'hood' },
    parka: { name: 'Parka', g: 5, long: 1, sleeve: 1.5, ease: 20, drop: 122, hang: 1, flat: 1, placket: 1, collar: 'fur', accent: 1 },
    fatigue: { name: 'Fatigues', g: 'Uniforms', long: 1, sleeve: 1.2, ease: 9, drop: 78, hang: 1, flat: 1, collar: 'shirt', placket: 1, pockets: 1, camo: 1, rank: 1, accent: 1 },
    flight: { name: 'Flight suit top', g: 'Uniforms', long: 1, sleeve: 1.2, ease: 8, drop: 0, collar: 'shirt', zip: 1, flight: 1, rank: 1 },
    uniform: { name: 'Uniform shirt', g: 'Uniforms', long: 1, sleeve: 1.12, ease: 4, drop: 0, collar: 'shirt', placket: 1, pockets: 1, badge: 1, rank: 1, duty: 1 },
    uniformshort: { name: 'Uniform shirt, short', g: 'Uniforms', sleeve: 1.1, ease: 4, drop: 0, collar: 'shirt', placket: 1, pockets: 1, badge: 1, rank: 1, duty: 1 },
    service: { name: 'Service shirt', g: 'Uniforms', long: 1, sleeve: 1.12, ease: 4, drop: 0, collar: 'shirt', placket: 1, pockets: 1, rank: 1 }, serviceshort: { name: 'Service shirt, short', g: 'Uniforms', sleeve: 1.1, ease: 4, drop: 0, collar: 'shirt', placket: 1, pockets: 1, rank: 1 },
    labcoat: { name: 'Lab coat', g: 'Uniforms', long: 1, sleeve: 1.2, ease: 10, drop: 204, hang: 1, flat: 1, coat: 1, v: 150, under: 'accent', lapel: 1, accent: 1 },
    dressuni: { name: 'Dress uniform', g: 'Uniforms', long: 1, sleeve: 1.18, ease: 8, drop: 108, hang: 1, flat: 1, v: 146, under: 'linen', lapel: 1, tie: 1, collar: 'shirt', ribbons: 1, rank: 1, accent: 1 },
    patrol: { name: 'Patrol jacket', g: 'Uniforms', long: 1, sleeve: 1.24, ease: 11, drop: 26, rib: 1, collar: 'shirt', zip: 1, badge: 1, rank: 1 },
    tactical: { name: 'Tactical vest', g: 'Uniforms', long: 1, sleeve: 1.12, ease: 9, drop: 20, vest: 1, v: 226, under: 'accent', pouches: 1, accent: 1 },
    turnout: { name: 'Fire coat', g: 'Uniforms', long: 1, sleeve: 1.42, ease: 16, drop: 112, hang: 1, flat: 1, collar: 'stand', placket: 1, reflect: 1, accent: 1 },
    tunic: { name: 'Belted tunic', g: 'Medieval', long: 1, sleeve: 1.2, ease: 9, drop: 132, hang: 1, flat: 1, v: 212, under: 'linen', lace: 1, cinch: 1 },
    shorttunic: { name: 'Work tunic', g: 'Medieval', roll: 1, sleeve: 1.24, ease: 9, drop: 104, hang: 1, flat: 1, v: 212, under: 'linen', lace: 1, cinch: 1 },
    hoodtunic: { name: 'Hooded tunic', g: 'Medieval', long: 1, sleeve: 1.22, ease: 10, drop: 126, hang: 1, flat: 1, collar: 'hood', cinch: 1, plainhood: 1 },
    jerkin: { name: 'Leather jerkin', g: 'Medieval', long: 1, sleeve: 1.24, ease: 9, drop: 92, hang: 1, flat: 1, vest: 1, v: 216, under: 'accent', lace: 2, cinch: 1, accent: 1 },
    bodice: { name: 'Laced bodice', g: 'Medieval', long: 1, sleeve: 1.26, ease: 3, drop: 0, vest: 1, v: 222, under: 'linen', lace: 2 },
    doublet: { name: 'Doublet', g: 'Medieval', long: 1, sleeve: 1.34, ease: 9, drop: 72, hang: 1, flat: 1, collar: 'stand', placket: 1, cinch: 1 },
    gowntop: { name: 'Gown top', g: 'Medieval', long: 1, sleeve: 1.4, ease: 3, drop: 0, v: 226, under: 'accent', cinch: 'gold', accent: 1 },
    robe: { name: 'Robe top', g: 'Medieval', long: 1, sleeve: 1.62, ease: 11, drop: 0, v: 222, under: 'accent', cinch: 1, accent: 1 },
    gambeson: { name: 'Padded coat', g: 'Medieval', long: 1, sleeve: 1.34, ease: 13, drop: 118, hang: 1, flat: 1, collar: 'stand', quilt: 1, cinch: 1 },
    mail: { name: 'Mail shirt', g: 'Medieval', long: 1, sleeve: 1.22, ease: 9, drop: 122, hang: 1, flat: 1, mail: 1, cinch: 1 },
    tabard: { name: 'Tabard over mail', g: 'Medieval', long: 1, sleeve: 1.22, ease: 11, drop: 158, hang: 1, flat: 1, vest: 1, under: 'accent', mail: 1, crest: 1, cinch: 1, accent: 1 },
    plate: { name: 'Breastplate', g: 'Medieval', long: 1, sleeve: 1.22, ease: 11, drop: 70, hang: 1, flat: 1, vest: 1, under: 'accent', mail: 1, plate: 1, cinch: 1, accent: 1 },
  };
  const RANKS = { none: { name: 'No rank' }, corporal: { name: 'Corporal', chevrons: 2 }, sergeant: { name: 'Sergeant', chevrons: 3 }, lieutenant: { name: 'Lieutenant', bars: 1 }, captain: { name: 'Captain', bars: 2 }, colonel: { name: 'Colonel', stars: 1 }, general: { name: 'General', stars: 3 } };
  const DRESSES = {
    sundress: { name: 'Sundress', skirt: 262, flare: 58, cut: 'strap' }, longdress: { name: 'Long dress', skirt: 486, flare: 58, over: 1, whole: 1, cut: 'strap' },
    cocktail: { name: 'Cocktail dress', skirt: 226, flare: 12, whole: 1, cut: 'tube' }, gown: { name: 'Ball gown', skirt: 494, flare: 150, over: 1, cut: 'tube', sash: 1, accent: 1 },
  };
  const SKIRTS = {
    longskirt: { name: 'Long skirt', g: 3, skirt: 480, flare: 52, over: 1 }, pencil: { name: 'Pencil skirt', g: 3, skirt: 268, flare: 8 },
    pleated: { name: 'Pleated skirt', g: 3, skirt: 176, flare: 64, pleats: 1 }, midi: { name: 'Flowered skirt', g: 3, skirt: 330, flare: 56, floral: 1 },
    apron: { name: 'Long skirt, apron', g: 3, skirt: 462, flare: 40, over: 1, apron: 1, accent: 1 },
    robeskirt: { name: 'Robe skirt', g: 'Medieval', skirt: 482, flare: 44, over: 1 }, rough: { name: 'Homespun skirt', g: 'Medieval', skirt: 440, flare: 40, over: 1, apron: 1, accent: 1 },
  };
  const PLAIN = { top: 'tee', bottom: 'shorts', shoes: 'sneakers', dress: '' };
  const LONGUP = [[8, -44], [32, -26], [40, 8], [41, 42], [39, 80], [37, 110], [34, 150], [33, 176], [14, 196], [-10, 198], [-30, 182], [-35, 150], [-38, 110], [-41, 74], [-42, 40], [-39, 4], [-26, -30]];
  const LONGFORE = [[6, -34], [27, -24], [34, 8], [32, 45], [27, 85], [22, 110], [21, 126, 1], [0, 129], [-21, 126, 1], [-23, 108], [-28, 70], [-32, 34], [-32, 4], [-20, -26]];
  const CAP = [[6, -38], [26, -25], [31, 6], [31, 45], [29, 80], [28, 110], [25, 150], [23, 172], [10, 190], [-8, 192], [-23, 180], [-27, 150], [-30, 100], [-31, 50], [-31, 4], [-20, -29]];
  const LOOSE = { thigh: [[56, -30], [61, 30], [58, 100], [50, 160], [43, 205], [40, 238], [26, 262], [0, 270], [-22, 260], [-36, 232], [-41, 200], [-51, 150], [-60, 90], [-65, 45], [-66, 10], [-44, -45], [30, -50]],
    shin: [[10, -33], [32, -22], [40, 4], [39, 60], [37, 120], [37, 180], [40, 216, 1], [0, 224], [-40, 214, 1], [-40, 150], [-42, 95], [-42, 50], [-38, 10], [-32, -10], [-16, -30]],
    front: [[95, 560], [93, 620], [87, 700], [82, 760], [79, 830], [77, 908, 1], [42, 916], [6, 908, 1], [6, 830], [5, 760], [5, 690], [3, 610], [2, 560]] };
  const DENIM = { thigh: [[56, -30], [59, 30], [55, 100], [46, 160], [38, 205], [36, 238], [23, 261], [0, 268], [-20, 258], [-32, 232], [-36, 200], [-46, 150], [-55, 90], [-63, 45], [-66, 10], [-44, -45], [30, -50]],
    shin: [[9, -32], [29, -21], [36, 4], [34, 60], [31, 120], [30, 180], [31, 208, 1], [0, 214], [-34, 206, 1], [-34, 150], [-41, 95], [-42, 56], [-37, 14], [-31, -8], [-15, -28]],
    front: [[95, 560], [91, 620], [82, 700], [75, 760], [70, 830], [66, 898, 1], [38, 904], [9, 898, 1], [8, 830], [6, 760], [6, 690], [3, 610], [2, 560]] };
  const SWEAT = { thigh: wide(LOOSE.thigh, y => y > 80 ? 1.06 : 1.02),
    shin: [[10, -33], [35, -22], [43, 4], [42, 60], [39, 120], [36, 165], [31, 190], [22, 197, 1], [23, 218, 1], [0, 222], [-24, 218, 1], [-23, 197, 1], [-37, 186], [-44, 150], [-46, 95], [-45, 50], [-40, 10], [-33, -10], [-16, -30]],
    front: [[95, 560], [95, 620], [91, 700], [87, 760], [83, 830], [76, 872], [60, 890, 1], [61, 910, 1], [36, 915], [12, 910, 1], [12, 890, 1], [5, 868], [4, 760], [4, 690], [3, 610], [2, 560]] };
  const PANTS = {
    pants: { name: 'Pants', g: 1, ...LOOSE, crease: 1 }, slacks: { name: 'Dress slacks', g: 1, ...DENIM, crease: 1, belt: 1 }, jeans: { name: 'Jeans', g: 1, ...DENIM, denim: 1 },
    baggy: { name: 'Baggy jeans', g: 1, denim: 1, thigh: wide(LOOSE.thigh, y => y > 80 ? 1.16 : 1.03), shin: wide(LOOSE.shin, y => y < -8 ? 1.1 : 1.24), front: [[95, 560], [100, 620], [100, 700], [98, 760], [96, 830], [94, 912, 1], [48, 921], [3, 912, 1], [3, 830], [2, 760], [2, 690], [2, 610], [2, 560]] },
    ripped: { name: 'Ripped jeans', g: 1, ...DENIM, denim: 1, rips: 1 }, cargo: { name: 'Cargo pants', g: 1, ...LOOSE, cargo: 1, belt: 1 }, overalls: { name: 'Overalls', g: 1, ...LOOSE, bib: 1, denim: 1 },
    braces: { name: 'Pants, suspenders', g: 1, ...LOOSE, bib: 'straps', accent: 1 },
    sweatpants: { name: 'Sweatpants', g: 2, ...SWEAT, cuffs: 1, string: 1 }, trackpants: { name: 'Track pants', g: 2, ...SWEAT, cuffs: 1, stripe: 1, accent: 1 },
    cords: { name: 'Corduroys', g: 4, ...LOOSE, cords: 1, belt: 1 },
    snowpants: { name: 'Snow pants', g: 4, puffy: 1, thigh: wide(LOOSE.thigh, y => y > 80 ? 1.2 : 1.05), shin: wide(LOOSE.shin, y => y < -8 ? 1.15 : 1.26), front: [[95, 560], [101, 620], [102, 700], [99, 760], [96, 830], [92, 910, 1], [48, 918], [3, 910, 1], [3, 830], [2, 760], [2, 690], [2, 610], [2, 560]] },
    yoga: { name: 'Yoga pants', g: 2, waist: 1, snug: 1, thigh: wide(THIGH, y => y > 200 ? 1.06 : 1.03), shin: [...wide(SHIN.slice(0, 6), () => 1.06), [20, 204, 1], [0, 207], [-22, 204, 1], ...wide(SHIN.slice(8), () => 1.05)] },
    fatigues: { name: 'Fatigue pants', g: 'Uniforms', ...LOOSE, cargo: 1, belt: 1, camo: 1, accent: 1 }, flightpants: { name: 'Flight suit legs', g: 'Uniforms', ...LOOSE, cargo: 1 },
    uniformpants: { name: 'Uniform pants', g: 'Uniforms', ...DENIM, crease: 1, belt: 1, stripe: 1, accent: 1 },
    breeches: { name: 'Riding breeches', g: 'Uniforms', belt: 1, stripe: 1, accent: 1, thigh: wide(LOOSE.thigh, y => y > 170 ? .94 : y > 0 ? 1.14 : 1.03), shin: wide(DENIM.shin, () => .94), front: [[95, 560], [106, 620], [100, 680], [78, 745], [70, 780], [66, 830], [62, 898, 1], [38, 904], [11, 898, 1], [9, 830], [7, 760], [6, 690], [3, 610], [2, 560]] },
    turnoutpants: { name: 'Fire pants', g: 'Uniforms', reflect: 1, accent: 1, thigh: wide(LOOSE.thigh, y => y > 80 ? 1.17 : 1.04), shin: wide(LOOSE.shin, y => y < -8 ? 1.1 : 1.22), front: [[95, 560], [100, 620], [100, 700], [98, 760], [95, 830], [92, 910, 1], [48, 918], [3, 910, 1], [3, 830], [2, 760], [2, 690], [2, 610], [2, 560]] },
    hose: { name: 'Hose', g: 'Medieval', snug: 1, thigh: wide(THIGH, y => y > 200 ? 1.06 : 1.04), shin: [...wide(SHIN.slice(0, 6), () => 1.07), [20, 204, 1], [0, 207], [-22, 204, 1], ...wide(SHIN.slice(8), () => 1.06)] },
    rustic: { name: 'Rough trousers', g: 'Medieval', ...SWEAT, cuffs: 1, thigh: wide(LOOSE.thigh, y => y > 80 ? 1.12 : 1.03) }, mailhose: { name: 'Mail leggings', g: 'Medieval', ...DENIM, mail: 1 },
  };
  const SHORTS = {
    shorts: { name: 'Shorts', g: 0 },
    knee: { name: 'Knee shorts', g: 0, belt: 1, leg: [[56, -30], [61, 30], [58, 100], [53, 160], [50, 206, 1], [2, 212], [-46, 205, 1], [-55, 140], [-62, 60], [-66, 10], [-44, -45], [30, -50]], front: [[95, 576], [92, 640], [88, 694, 1], [46, 701], [7, 694, 1], [3, 620], [0, 590]] },
    trunks: { name: 'Swim trunks', g: 0, string: 1, floral: 1, leg: [[56, -30], [63, 30], [64, 90], [62, 142, 1], [2, 149], [-62, 141, 1], [-66, 90], [-66, 50], [-66, 10], [-44, -45], [30, -50]], front: [[97, 576], [99, 606], [99, 632, 1], [50, 640], [4, 632, 1], [2, 606], [0, 590]] },
    mesh: { name: 'Mesh shorts', g: 0, stripe: 1, string: 1, mesh: 1, accent: 1, leg: [[56, -30], [64, 30], [66, 100], [66, 192, 1], [2, 199], [-63, 191, 1], [-66, 110], [-66, 50], [-66, 10], [-44, -45], [30, -50]], front: [[97, 576], [102, 630], [104, 680, 1], [52, 688], [3, 680, 1], [2, 620], [0, 590]] },
  };
  const EXTRAS = { none: { name: 'None' }, scarf: { name: 'Scarf', scarf: 1 }, mittens: { name: 'Mittens', mitts: 1 }, warm: { name: 'Scarf and mittens', scarf: 1, mitts: 1 }, shades: { name: 'Sunglasses', shades: 1 }, beard: { name: 'Beard', beard: 1 }, cloak: { name: 'Cloak', cloak: 1 }, cloakbeard: { name: 'Cloak and beard', cloak: 1, beard: 1 } };
  const MITT = { open: [[-21, -20, 1], [-22, 12], [-23, 38], [-14, 60], [0, 69], [13, 64], [19, 52], [31, 46], [34, 30], [26, 10], [21, -20, 1]], fist: [[-21, -20, 1], [-24, 10], [-25, 32], [-14, 50], [2, 55], [20, 51], [32, 36], [31, 14], [21, -20, 1]] };
  const tuck = (pts, y0, cx = 0) => pts.map(([x, y, k]) => y > y0 ? [cx + (x - cx) * .78, y0 + (y - y0) * .3, k] : [x, y, k]);
  const WELLY = [[43, 98, 1], [0, 106], [-47, 94, 1], [-45, 150], [-39, 200], [-24, 226], [24, 226], [37, 200], [42, 150]], WELLYF = [[70, 792, 1], [38, 800], [3, 792, 1], [6, 850], [9, 905], [57, 905], [64, 850]];
  const BOTTOMS = { ...SHORTS, ...PANTS, ...SKIRTS };
  const SHOES = {
    sneakers: { name: 'Sneakers', g: 0 }, hightops: { name: 'High tops', g: 0 }, boots: { name: 'Boots', g: 0 }, dressshoes: { name: 'Dress shoes', g: 0 },
    heels: { name: 'Heels', g: 1 }, heelboots: { name: 'Heeled boots', g: 1 }, flats: { name: 'Flats', g: 1 }, sandals: { name: 'Sandals', g: 1 }, barefoot: { name: 'Barefoot', g: 1 },
    rainboots: { name: 'Rain boots', g: 2, over: 1 }, snowboots: { name: 'Snow boots', g: 2, over: 1, accent: 1 }, flipflops: { name: 'Flip-flops', g: 2 },
    combat: { name: 'Combat boots', g: 'Uniforms', over: 1 }, ridingboots: { name: 'Tall boots', g: 'Uniforms', over: 1, tuck: 40 },
  };
  const BOOT = [[-30, -24, 1], [-36, 14], [-38, 40], [-38, 56, 1], [-6, 56, 1], [0, 51], [34, 55], [70, 56], [102, 56], [113, 44], [105, 24], [80, 11], [52, -2], [33, -26, 1]];
  const BOOTLEG = [[34, 116, 1], [0, 122], [-40, 114, 1], [-36, 160], [-32, 205], [-20, 225], [20, 225], [32, 200], [33, 160]];
  const BARE = [[-20, -14], [-28, 10], [-31, 32], [-24, 47], [10, 45], [36, 43], [70, 48], [98, 48], [106, 41], [99, 32], [80, 22], [52, 6], [27, -14], [0, -24]];
  const SANDAL = [[-34, 45], [-36, 55], [0, 56], [40, 55], [70, 56], [104, 56], [112, 48], [98, 47], [60, 47], [20, 45]];

  const DRESSY = [[-24, -4, 1], [-33, 14], [-34, 44], [-34, 56, 1], [-6, 56, 1], [0, 51], [30, 54], [70, 56], [108, 56], [119, 49], [108, 34], [84, 24], [52, 10], [30, -6, 1], [3, 6, 1]];
  const FLAT = [[-32, 16, 1], [-36, 42], [-30, 55], [0, 56], [70, 56], [104, 56], [113, 48], [104, 34], [82, 25, 1], [58, 36], [18, 38], [-14, 30]];
  const ARCH = [[-18, -14], [-26, 4], [-28, 18], [-18, 28], [10, 34], [36, 46], [70, 52], [98, 52], [106, 46], [99, 36], [80, 24], [52, 4], [27, -16], [0, -24]];
  const PUMP = [[-29, 0, 1], [-34, 16], [-30, 32], [-27, 56, 1], [-19, 56, 1], [-13, 34], [10, 38], [36, 53], [66, 56], [114, 56, 1], [121, 52], [106, 38], [82, 28, 1], [58, 40], [24, 28], [-8, 18]];
  const HEELBOOT = [[-30, -24, 1], [-34, 6], [-34, 26], [-31, 56, 1], [-14, 56, 1], [-9, 35], [12, 40], [36, 53], [66, 56], [110, 56], [118, 49], [106, 33], [80, 16], [52, -4], [33, -26, 1]];
  const HIGHTOP = [[30, 170, 1], [0, 176], [-34, 166, 1], [-31, 198], [-24, 224], [24, 224], [28, 198]];
  const TOES = [[[80, 45], [90, 40], [101, 43]]];
  const ROLLUP = [[8, -44], [32, -26], [40, 8], [41, 42], [40, 80], [41, 112], [40, 146, 1], [0, 152], [-41, 146, 1], [-41, 110], [-41, 74], [-42, 40], [-39, 4], [-26, -30]];

  function drape(from, rows, len, flare) {
    const pts = rows.map(([h, x]) => [h, x + 12]); pts.push([len, Math.max(flare, pts.length ? pts[pts.length - 1][1] : 0)]);
    const hull = [[0, 0]];
    while (hull[hull.length - 1][0] < len) {
      const c = hull[hull.length - 1]; let best = null, bs = -1e9;
      for (const q of pts) if (q[0] > c[0]) { const g = (q[1] - c[1]) / (q[0] - c[0]); if (g >= bs) { bs = g; best = q; } }
      hull.push(best);
    }
    const out = [];
    for (let i = 0; i <= 12; i++) {
      let left = len * i / 12, k = 1;
      while (k < hull.length - 1 && Math.hypot(hull[k][0] - hull[k - 1][0], hull[k][1] - hull[k - 1][1]) < left) { left -= Math.hypot(hull[k][0] - hull[k - 1][0], hull[k][1] - hull[k - 1][1]); k++; }
      const a = hull[k - 1], b = hull[k], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      out.push([from[0] + a[1] + (b[1] - a[1]) * left / d, from[1] + a[0] + (b[0] - a[0]) * left / d]);
    }
    return out;
  }
  function reachOut(outlines, y0, x0, len, sign) {
    const rows = [];
    for (let h = 14; h <= len; h += 14) {
      let m = -1e9; const y = y0 + h;
      for (const o of outlines) for (let i = 0; i < o.length; i++) {
        const a = o[i], b = o[(i + 1) % o.length];
        if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) m = Math.max(m, sign * (a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) - x0));
      }
      if (m > -1e8) rows.push([h, m]);
    }
    return rows;
  }
  const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  function plaid(at, x0, x1, y0, y1, step) {
    const L = [];
    for (let x = x0; x <= x1; x += step) for (const d of [0, 6]) { const l = []; for (let k = 0; k <= 6; k++) l.push(at(x + d, y0 + (y1 - y0) * k / 6)); L.push(l); }
    for (let y = y0; y <= y1; y += step) for (const d of [0, 6]) L.push([at(x0 - step, y + d), at((x0 + x1) / 2, y + d), at(x1 + step, y + d)]);
    return L;
  }
  const dot = p => [p, [p[0] + .1, p[1]]];
  const camo = (f, x0, x1, y0, y1) => { const L = [], r = (a, b) => { const v = Math.sin(a * 12.9 + b * 78.2) * 43758.5; return v - Math.floor(v); }; for (let j = 0, y = y0; y < y1; y += 42, j++) for (let i = 0, x = x0 + j % 2 * 26 - 13; x < x1; x += 54, i++) { const w = 17 + 11 * r(i, j), h = 9 + 7 * r(j, i + 9), t = .7 * (r(i + 3, j) - .5); L.push([[-w, 0], [-w * .5, -h], [w * .1, -h * .35], [w * .7, -h * 1.1], [w, 0], [w * .45, h * .9], [-w * .1, h * .3], [-w * .6, h]].map(([a, b]) => f(x + a, y + b + a * t))); } return L; };
  const star = (x, y, r) => [...Array(10)].map((_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * .45 : r; return [x + Math.sin(a) * q, y - Math.cos(a) * q, 1]; });
  const badge = (x, y, hat) => ['campaign', 'cowboy'].includes(hat) ? star(x, y, 13) : [[x - 10, y - 10, 1], [x, y - 14], [x + 10, y - 10, 1], [x + 9, y + 4], [x, y + 13, 1], [x - 9, y + 4]];
  const chevrons = (n, x, y, w = 17) => [...Array(n)].map((_, i) => [[x - w, y + 10 + i * 13, 1], [x, y + i * 13, 1], [x + w, y + 10 + i * 13, 1], [x + w, y + 17 + i * 13, 1], [x, y + 7 + i * 13, 1], [x - w, y + 17 + i * 13, 1]]);
  const rings = (f, x0, x1, y0, y1) => { const L = []; for (let y = y0, r = 0; y < y1; y += 15, r++) { const l = []; for (let x = x0, i = r % 2; x < x1; x += 9, i++) l.push(f(x, y + (i % 2 ? 3.5 : -3.5))); L.push(l); } return L; };
  const flowered = (f, x0, x1, y0, y1) => { const L = []; for (let y = y0, r = 0; y < y1; y += 38, r++) for (let x = x0 + r % 2 * 23; x < x1; x += 46) L.push(bloom(x, y, 11).map(([a, b, k]) => { const q = f(a, b); return k ? [q[0], q[1], 1] : q; }), dot(f(x, y))); return L; };
  function ribbon(pts, w) {
    const e = k => pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + (b[1] - a[1]) / d * w * k, q[1] - (b[0] - a[0]) / d * w * k]; }), A = e(1), B = e(-1), c = l => l.map((q, i) => i && i < l.length - 1 ? q : [...q, 1]);
    return { shape: [...c(A), ...c(B).reverse()], edges: [A, B] };
  }

  const SKULL = [[-34, 40], [-47, 64], [-52, 94], [-47, 121], [-27, 141], [3, 148], [31, 143], [46, 129], [54, 113]];
  const EAR = { shape: [[2, 90], [-3, 99], [-14, 98], [-19, 84], [-13, 69], [-3, 63], [4, 74]], line: [[5, 89], [-3, 99], [-15, 98], [-19, 84], [-13, 69], [-3, 62]] };
  const SKULLF = [[0, 26], [26, 31], [42, 49], [47, 73], [56, 74], [59, 90], [54, 110], [46, 118]];
  const JAWF = { man: [[43, 134], [36, 146], [24, 155], [11, 160], [0, 161]], woman: [[42, 133], [33, 147], [21, 157], [9, 161], [0, 162]] };
  const FIT = { man: ([x, y, k]) => [x, y, k], woman: ([x, y, k]) => [x * .93, y + 30 - (y > 140 ? (y - 140) * .06 : 0), k] };
  const LINE = [[-33, 42, 1], [-26, 52], [-18, 66], [-4, 80], [11, 87, 1], [12, 116], [18, 130], [34, 137]], LINEF = [[46, 87, 1], [40, 82, 1], [38, 62], [31, 52, 1], [12, 50], [0, 51]];
  const over = (top, line = LINE) => [...top, ...line], sym = half => [...half, ...half.slice(1, -1).reverse().map(([x, y, k]) => [-x, y, k])];
  function puff(path, n, h) {
    h *= Math.sign(path.reduce((a, p, i) => { const q = path[(i + 1) % path.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) || 1; h = -h;
    const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const at = d => { let i = 1; while (i < path.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = path[i - 1], b = path[i], g = L[i] - L[i - 1] || 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[1] - a[1]) / g, -(b[0] - a[0]) / g]; };
    const out = [], T = L[L.length - 1];
    for (let i = 0; i < n; i++) { const c = at(T * i / n); out.push([c[0], c[1], 1]); for (const [k, r] of [[.22, .8], [.5, 1], [.78, .8]]) { const q = at(T * (i + k) / n); out.push([q[0] - q[2] * h * r, q[1] - q[3] * h * r]); } }
    out.push([...path[path.length - 1].slice(0, 2), 1]); return out;
  }
  const ring = (x, y, r) => [...Array(9)].map((_, i) => [x + r * Math.cos(i * Math.PI / 4), y + r * Math.sin(i * Math.PI / 4)]), bloom = (x, y, r) => puff(ring(x, y, r * .62), 5, r * .42);
  const TOP = [[52, 136, 1], [34, 150], [4, 156], [-28, 149], [-50, 128], [-57, 98], [-50, 68]], TOPF = [[0, 20], [28, 26], [46, 47], [50, 72]];
  const PULL = [[[40, 143], [10, 142], [-22, 128], [-46, 104]], [[24, 128], [4, 122], [-22, 112], [-44, 98]], [[-22, 62], [-34, 74], [-46, 90]]];
  const PULLF = [[[-24, 47], [-17, 35], [-6, 25]], [[24, 47], [17, 35], [6, 25]], [[0, 42], [0, 25]]];
  const back = { cap: over(TOP), lines: PULL }, backF = { cap: sym([...TOPF, [47, 80, 1], [42, 77, 1], [37, 61], [22, 49], [0, 45]]), lines: PULLF };
  const BANGS = [[57, 106, 1], [61, 124], [54, 143], [34, 154], [4, 158], [-28, 151], [-51, 129], [-58, 98], [-51, 68]], UNDER = [[-33, 42, 1], [-26, 52], [-18, 66], [-4, 80], [9, 78, 1], [14, 100], [22, 110, 1], [40, 106]];
  const BANGSF = [[0, 17], [30, 23], [49, 46], [52, 74], [50, 104, 1], [44, 104, 1], [41, 84], [38, 76, 1], [19, 80], [0, 79]], CUTS = [[[-16, 78], [-15, 62]], [[2, 79], [1, 60]], [[20, 79], [18, 63]]], CUTSS = [[[48, 107], [50, 122]], [[36, 107], [40, 124]]];
  const bangs = { cap: over(BANGS, UNDER), lines: [...PULL.slice(2), [[14, 100], [4, 116], [-22, 114], [-46, 100]], ...CUTSS] }, bangsF = { cap: sym(BANGSF), lines: CUTS };
  const LONGS = [[-51, 129], [-62, 98], [-67, 50], [-76, 8], [-84, -36], [-80, -84, 1], [-56, -92], [-30, -86], [-8, -90, 1], [-2, -40], [-4, 0], [-1, 40], [4, 76]];
  const LONGF = [[52, 48], [62, 88], [62, 140], [68, 190], [72, 262, 1], [56, 270], [38, 264, 1], [33, 210], [32, 168], [41, 128], [42, 96]];
  const FADE = [[-46, 104], [-50, 90], [-38, 98], [-44, 74], [-34, 84], [-26, 106], [-12, 108], [4, 108], [-37, 62], [-26, 74], [-24, 92], [8, 96]], FADEF = [[47, 58], [-47, 58], [43, 68], [-43, 68], [47, 76], [-47, 76]];
  const HAIRS = {
    bald: { g: 0, name: 'Bald' },
    buzz: { g: 0, name: 'Buzz cut', side: { cap: over([[51, 134, 1], [33, 146], [4, 152], [-27, 145], [-49, 125], [-55, 97], [-49, 67]], [[-33, 42, 1], [-26, 52], [-18, 66], [-4, 80], [9, 92, 1], [14, 116], [26, 126, 1], [38, 133]]), dots: [[30, 140], [8, 142], [-14, 136], [20, 131], [-4, 128], [-28, 126], [-40, 108], [-20, 112], [-40, 86], [2, 114], [-30, 74], [-30, 96]] },
      front: { cap: sym([[0, 23], [27, 28], [44, 48], [49, 72], [45, 84, 1], [41, 80, 1], [40, 62], [30, 54, 1], [0, 51]]), dots: [[0, 33], [14, 36], [-14, 36], [27, 42], [-27, 42], [7, 43], [-7, 43], [20, 47], [-20, 47]] } },
    short: { g: 0, name: 'Short', side: { cap: over(TOP) }, front: { cap: [[0, 20], [28, 26], [46, 47], [50, 72], [47, 87, 1], [40, 82, 1], [38, 62], [31, 54, 1], [10, 58], [-14, 54], [-31, 50, 1], [-38, 62], [-40, 82, 1], [-47, 87, 1], [-50, 72], [-46, 47], [-28, 26]] } },
    part: { g: 0, name: 'Side part', side: { cap: over([[54, 134, 1], [62, 146], [50, 161], [22, 165], [-10, 160], [-38, 146], [-55, 124], [-58, 97], [-50, 68]]), lines: [[[54, 134], [34, 148], [8, 151], [-20, 145]], [[20, 131], [4, 138], [-18, 134]]] },
      front: { cap: [[-26, 20, 1], [2, 11], [32, 17], [50, 42], [51, 72], [47, 88, 1], [40, 82, 1], [39, 64], [30, 56], [6, 50], [-16, 42], [-27, 36, 1], [-35, 52], [-39, 66], [-40, 82, 1], [-47, 88, 1], [-51, 72], [-46, 44]], lines: [[[-27, 36], [-26, 21]], [[-14, 32], [8, 28], [30, 38]], [[-4, 41], [16, 40], [34, 50]]] } },
    flat: { g: 0, name: 'Flat top', side: { cap: over([[53, 134, 1], [58, 168, 1], [20, 172], [-18, 168], [-44, 158, 1], [-55, 126], [-56, 98], [-50, 68]]), lines: [[[34, 137], [36, 152]], [[10, 146], [10, 160]], [[-16, 144], [-18, 158]]] },
      front: { cap: sym([[0, 4], [42, 7, 1], [50, 40], [50, 72], ...LINEF]), lines: [[[-24, 40], [-25, 22]], [[0, 38], [0, 18]], [[24, 40], [25, 22]]] } },
    spiky: { g: 0, name: 'Spiky', side: { cap: over([[52, 134, 1], [76, 156, 1], [48, 153, 1], [52, 180, 1], [26, 161, 1], [14, 188, 1], [-2, 162, 1], [-26, 182, 1], [-30, 154, 1], [-60, 164, 1], [-51, 134, 1], [-78, 132, 1], [-58, 108, 1], [-74, 90, 1], [-51, 72, 1]]) },
      front: { cap: [[0, 20, 1], [8, -14, 1], [20, 18, 1], [40, -2, 1], [38, 28, 1], [64, 24, 1], [49, 48, 1], [66, 58, 1], [50, 72], [47, 88, 1], [40, 82, 1], [39, 62, 1], [28, 48, 1], [18, 62, 1], [6, 47, 1], [-6, 64, 1], [-16, 47, 1], [-28, 60, 1], [-37, 50, 1], [-40, 82, 1], [-47, 88, 1], [-50, 72], [-66, 58, 1], [-49, 48, 1], [-64, 24, 1], [-38, 28, 1], [-34, -4, 1], [-18, 18, 1], [-12, -10, 1]] } },
    messy: { g: 0, name: 'Shaggy', side: { cap: [[60, 112, 1], [62, 134], [50, 154], [30, 158, 1], [18, 168], [-6, 160, 1], [-24, 164], [-42, 150, 1], [-58, 142], [-60, 118, 1], [-70, 100], [-60, 80, 1], [-62, 62], [-50, 36, 1], [-38, 46], [-26, 34, 1], [-20, 54], [-10, 58, 1], [-2, 74], [10, 68, 1], [15, 98], [22, 108], [28, 98, 1], [36, 116], [48, 104, 1], [52, 116]], lines: [[[28, 156], [36, 140], [36, 124]], [[-8, 158], [4, 140], [6, 118]], [[-42, 148], [-30, 128], [-28, 104]]] },
      front: { cap: [[4, 14], [26, 14], [42, 28, 1], [58, 44], [57, 68, 1], [66, 86], [54, 112, 1], [50, 98], [43, 102, 1], [42, 80], [34, 66], [30, 80, 1], [16, 64], [8, 78, 1], [-6, 62], [-18, 78, 1], [-28, 64], [-36, 82, 1], [-42, 78], [-45, 102, 1], [-50, 96], [-58, 110, 1], [-64, 84], [-56, 66, 1], [-60, 44], [-44, 28, 1], [-22, 12]], lines: [[[10, 30], [18, 44], [18, 58]], [[-12, 28], [-24, 42], [-26, 56]]] } },
    curls: { g: 0, name: 'Curly', side: { cap: [...puff([[56, 126], [50, 146], [26, 158], [-6, 160], [-38, 146], [-56, 118], [-56, 86], [-44, 58], [-32, 44]], 11, 11), [-26, 54], [-18, 66], [-4, 80], ...puff([[11, 90], [16, 114], [30, 126], [56, 126]], 4, -5).slice(0, -1)], lines: [[[20, 142], [12, 148], [6, 140], [14, 134]], [[-16, 144], [-24, 148], [-28, 139], [-20, 134]], [[-34, 116], [-42, 118], [-43, 108], [-35, 105]], [[0, 124], [-8, 126], [-10, 117], [-2, 114]], [[-32, 88], [-40, 90], [-41, 80]]] },
      front: { cap: [...puff([[-46, 84], [-52, 62], [-44, 36], [-22, 20], [0, 16], [22, 20], [44, 36], [52, 62], [46, 84]], 10, 10), [41, 78], ...puff([[38, 66], [22, 54], [0, 52], [-22, 54], [-38, 66]], 6, -4), [-41, 78]], lines: [[[-20, 38], [-28, 36], [-28, 28], [-20, 26]], [[6, 34], [-2, 38], [-6, 30], [0, 25]], [[30, 42], [23, 44], [20, 36], [27, 32]]] } },
    slick: { g: 0, name: 'Slicked back', side: { cap: over([[52, 136, 1], [38, 153], [6, 160], [-28, 152], [-52, 130], [-60, 100], [-58, 70], [-54, 44, 1]], [[-40, 42], ...LINE.slice(1)]), lines: [[[42, 144], [12, 148], [-20, 138], [-46, 112]], [[30, 137], [4, 134], [-22, 122], [-44, 94]], [[16, 122], [-2, 116], [-24, 104], [-42, 74]]] },
      front: { cap: sym([[0, 16], [30, 22], [48, 45], [50, 72], [46, 87, 1], [40, 82, 1], [39, 60], [32, 42, 1], [14, 45], [0, 49]]), lines: [[[-20, 42], [-16, 30], [-10, 22]], [[20, 42], [16, 30], [10, 22]], [[0, 46], [0, 22]]] } },
    afro: { g: 0, name: 'Afro', side: { cap: [...puff([[60, 122], [68, 150], [50, 182], [14, 198], [-30, 192], [-68, 166], [-86, 124], [-80, 82], [-56, 48], [-34, 42]], 14, 9), [-26, 54], [-18, 66], [-4, 80], [11, 88, 1], [13, 112], [24, 124], [42, 127]] },
      front: { cap: [...puff([[-50, 98], [-76, 84], [-84, 48], [-68, 8], [-34, -16], [0, -22], [34, -16], [68, 8], [84, 48], [76, 84], [50, 98]], 15, 8), [41, 84, 1], [38, 64], [22, 53], [0, 51], [-22, 53], [-38, 64], [-41, 84, 1]] } },
    mohawk: { g: 0, name: 'Mohawk', side: { cap: [[54, 130, 1], [76, 162, 1], [54, 162, 1], [54, 194, 1], [30, 178, 1], [14, 204, 1], [-4, 178, 1], [-32, 196, 1], [-34, 166, 1], [-66, 172, 1], [-55, 142, 1], [-84, 134, 1], [-64, 112, 1], [-82, 90, 1], [-58, 80, 1], [-60, 54, 1], [-45, 62], [-42, 90], [-36, 114], [-16, 132], [10, 136], [34, 133]], dots: [[16, 122], [-4, 118], [-22, 106], [26, 120], [-30, 86], [-26, 70], [6, 108]] },
      front: { cap: [[-15, 46, 1], [-14, 20], [-22, -18, 1], [-8, -8, 1], [0, -36, 1], [8, -8, 1], [22, -18, 1], [14, 20], [15, 46, 1], [0, 42]], dots: [[28, 44], [-28, 44], [36, 58], [-36, 58], [24, 36], [-24, 36], [40, 70], [-40, 70]] } },
    mullet: { g: 0, name: 'Mullet', last: 1, side: { cap: [[58, 114, 1], [62, 136], [46, 156], [10, 162], [-28, 154], [-54, 130], [-63, 96], [-66, 50], [-76, 14], [-88, -22, 1], [-66, -18], [-56, -34, 1], [-42, -18], [-28, -26, 1], [-22, 14], [-20, 50], [-17, 66], [-4, 80], [11, 84, 1], [14, 108], [24, 118, 1], [32, 108, 1], [42, 118]], lines: [[[-34, 92], [-38, 50], [-48, 10]], [[-46, 96], [-52, 52], [-62, 16]], [[30, 148], [2, 148], [-24, 134]]] },
      front: { back: [[-50, 80], [-60, 130], [-72, 190], [0, 210], [72, 190], [60, 130], [50, 80]], cap: [[0, 14], [32, 20], [50, 44], [52, 74], [47, 92, 1], [41, 86, 1], [39, 66], [30, 70, 1], [20, 58], [10, 72, 1], [-2, 58], [-14, 72, 1], [-24, 58], [-34, 72, 1], [-40, 66], [-41, 86, 1], [-47, 92, 1], [-52, 74], [-50, 44], [-32, 20]] } },
    mane: { g: 0, name: 'Shoulder length', last: 1, side: { cap: [[52, 136, 1], [36, 154], [4, 160], [-30, 152], [-54, 130], [-63, 98], [-68, 50], [-78, 10], [-84, -30, 1], [-58, -38], [-30, -32, 1], [-20, 10], [-20, 48], [-17, 66], [-4, 80], [11, 90, 1], [12, 116], [18, 130], [34, 137]], lines: [[[34, 146], [2, 144], [-26, 126], [-38, 90], [-42, 40], [-48, -4]], [[-30, 72], [-30, 30], [-34, -8]], [[-52, 88], [-58, 40], [-66, 0]]] },
      front: { cap: [[0, 16], [30, 21], [50, 44], [61, 84], [62, 136], [70, 196, 1], [52, 208], [34, 200, 1], [33, 164], [43, 126], [45, 92], [38, 60], [22, 46], [0, 38, 1], [-22, 46], [-38, 60], [-45, 92], [-43, 126], [-33, 164], [-34, 200, 1], [-52, 208], [-70, 196, 1], [-62, 136], [-61, 84], [-50, 44], [-30, 21]], lines: [[[0, 38], [0, 18]], [[54, 130], [58, 184]], [[-54, 130], [-58, 184]]] } },
    knot: { g: 0, name: 'Top knot', side: { ...back, bun: [[-30, 150], [-50, 152], [-58, 168], [-48, 184], [-28, 186], [-14, 172], [-16, 156]], bunLines: [[[-48, 164], [-38, 176], [-24, 172]], [[-14, 152], [-30, 146], [-44, 140]]], lines: [[[42, 143], [20, 148], [-4, 150]], [[20, 131], [2, 138], [-18, 146]], [[-22, 62], [-38, 92], [-38, 130]], [[-10, 104], [-20, 122], [-28, 140]]] },
      front: { ...backF, back: [[-17, 26], [-23, 8], [-15, -9], [0, -14], [15, -9], [23, 8], [17, 26]], backLines: [[[-13, 4], [0, -5], [13, 4]]] } },
    horseshoe: { g: 0, name: 'Balding', side: { cap: [[-46, 124, 1], [-57, 98], [-51, 68], ...LINE.slice(0, 5), [13, 106, 1], [-4, 110], [-26, 116]], lines: [[[-46, 90], [-34, 88]], [[-42, 72], [-30, 74]], [[-44, 106], [-30, 102]]] },
      front: { cap: [[43, 46, 1], [54, 58], [54, 76], [47, 90, 1], [40, 82, 1], [42, 64]], cap2: [[-43, 46, 1], [-54, 58], [-54, 76], [-47, 90, 1], [-40, 82, 1], [-42, 64]], lines: [[[-14, 25], [-8, 14], [4, 16]], [[-4, 24], [4, 12], [16, 18]]] } },
    crew: { g: 0, name: 'Crew cut', side: { cap: [[53, 132, 1], [55, 150], [36, 161], [4, 159], [-30, 149], [-50, 124, 1], [-28, 120], [0, 124], [14, 126], [34, 135]], lines: [[[36, 150], [38, 142]], [[14, 152], [15, 143]], [[-8, 149], [-8, 140]], [[-28, 141], [-26, 133]]], dots: FADE }, front: { cap: sym([[0, 11], [28, 15], [45, 34], [46, 52, 1], [28, 50], [0, 52]]), lines: [[[-24, 38], [-23, 28]], [[-8, 34], [-8, 23]], [[8, 34], [8, 23]], [[24, 38], [23, 28]]], dots: FADEF } },
    undercut: { g: 0, name: 'Undercut', side: { cap: [[52, 134, 1], [62, 149], [46, 166], [10, 170], [-30, 160], [-57, 135], [-64, 104, 1], [-34, 112], [0, 120], [16, 124], [34, 136]], lines: [[[46, 150], [10, 156], [-26, 146], [-52, 120]], [[30, 138], [4, 140], [-24, 130], [-46, 112]]], dots: FADE }, front: { cap: sym([[0, 4], [32, 10], [47, 30], [47, 50, 1], [30, 44], [0, 50]]), lines: [[[-26, 42], [-22, 26], [-10, 14]], [[-8, 46], [-4, 28], [4, 14]], [[14, 45], [18, 28], [16, 16]], [[32, 43], [34, 30]]], dots: FADEF } },
    pomp: { g: 0, name: 'Pompadour', side: { cap: over([[48, 132, 1], [72, 140], [80, 164], [62, 186], [28, 187], [-6, 173], [-36, 153], [-55, 127], [-59, 98], [-51, 68]]), lines: [[[52, 141], [64, 156], [54, 172], [30, 172]], [[34, 140], [38, 156], [20, 160], [-12, 146], [-40, 118]], [[14, 122], [-6, 120], [-28, 106], [-44, 80]]] },
      front: { cap: sym([[0, -16], [30, -12], [51, 10], [53, 44], [50, 72], ...LINEF]), lines: [[[-30, 46], [-36, 18], [-12, -2]], [[-8, 48], [-12, 22], [8, 2]], [[14, 48], [14, 24], [28, 8]], [[31, 48], [38, 28]]] } },
    hightop: { g: 0, name: 'High top fade', side: { cap: [[52, 130, 1], ...puff([[53, 134], [58, 170], [54, 202], [10, 210], [-34, 204], [-52, 176], [-52, 120]], 14, 5), [-28, 120], [0, 124], [14, 126], [34, 134]], dots: FADE }, front: { cap: [...puff([[-46, 52], [-50, 12], [-46, -28], [0, -36], [46, -28], [50, 12], [46, 52]], 14, 5), [24, 51], [0, 50], [-24, 51]], dots: FADEF } },
    waves: { g: 0, name: 'Waves', side: { cap: over([[51, 134, 1], [33, 146], [4, 152], [-27, 145], [-49, 125], [-55, 97], [-49, 67]], [[-33, 42, 1], [-26, 52], [-18, 66], [-4, 80], [9, 92, 1], [14, 116], [26, 126, 1], [38, 133]]), lines: [[[38, 138], [24, 136], [12, 143], [-4, 137], [-18, 140], [-28, 129], [-42, 124], [-43, 108], [-50, 96]], [[24, 128], [12, 127], [2, 132], [-10, 124], [-22, 122], [-28, 108], [-40, 100], [-38, 84], [-43, 70]], [[8, 114], [-2, 118], [-10, 109], [-20, 107], [-24, 92], [-32, 84], [-30, 70]]] },
      front: { cap: sym([[0, 23], [27, 28], [44, 48], [49, 72], [45, 84, 1], [41, 80, 1], [40, 62], [30, 54, 1], [0, 51]]), lines: [[[-38, 46], [-28, 37], [-18, 39], [-10, 31], [0, 35], [10, 31], [18, 39], [28, 37], [38, 46]], [[-26, 49], [-16, 44], [-8, 46], [0, 42], [8, 46], [16, 44], [26, 49]]] } },
    cornrows: { g: 0, name: 'Cornrows', side: { cap: over(TOP), cap2: [[-48, 78, 1], [-62, 52], [-66, 24], [-60, 12, 1], [-54, 26], [-48, 14, 1], [-44, 30], [-36, 22, 1], [-34, 42], [-30, 56, 1]], lines: [[[46, 141], [12, 150], [-24, 141], [-52, 108]], [[34, 137], [4, 141], [-26, 128], [-52, 92]], [[20, 130], [-4, 126], [-30, 108], [-50, 76]], [[12, 112], [-10, 110], [-32, 90], [-44, 62]], [[-14, 92], [-28, 74], [-34, 56]], [[-52, 60], [-56, 28]], [[-42, 58], [-46, 32]]] },
      front: { cap: sym([[0, 20], [28, 26], [46, 47], [50, 72], [46, 86, 1], [41, 82, 1], [39, 62], [30, 53], [0, 50]]), lines: [-34, -23, -11, 0, 11, 23, 34].map(x => [[x, 52 + Math.abs(x) * .05], [x * 1.02, 38], [x * .8, 25 + Math.abs(x) * .16]]) } },
    locs: { g: 0, name: 'Dreadlocks', last: 1, side: { cap: [[54, 122, 1], [60, 142], [42, 161], [6, 167], [-32, 159], [-60, 133], [-73, 96], [-81, 50], [-86, 6], [-78, -8], [-70, 4, 1], [-62, -14], [-53, -2, 1], [-46, -16], [-37, -2, 1], [-30, -12], [-22, 4, 1], [-16, 0], [-10, 14, 1], [-8, 50], [-2, 80], [10, 96, 1], [18, 116], [34, 130]], lines: [[[-18, 152], [-46, 112], [-64, 50], [-70, 4]], [[2, 150], [-28, 110], [-47, 50], [-53, -2]], [[14, 136], [-14, 104], [-31, 50], [-37, -2]], [[10, 112], [-8, 88], [-18, 50], [-22, 4]]] },
      front: { cap: sym([[0, 13], [30, 17], [53, 40], [65, 80], [72, 130], [75, 172], [68, 184], [61, 172, 1], [55, 186], [48, 172, 1], [42, 182], [35, 168, 1], [40, 130], [43, 96], [36, 64], [20, 48], [0, 40, 1]]), lines: [[[0, 40], [0, 15]], ...[1, -1].flatMap(k => [[[8 * k, 24], [38 * k, 44], [52 * k, 90], [61 * k, 172]], [[20 * k, 47], [42 * k, 74], [48 * k, 120], [48 * k, 172]]])] } },
    curtains: { g: 0, name: 'Curtains', side: { cap: [[54, 108, 1], [64, 130], [52, 153], [24, 165], [-10, 161], [-40, 147], [-57, 122], [-58, 96], [-50, 68], ...LINE.slice(0, 5), [16, 110], [28, 124], [40, 122]], lines: [[[14, 158], [34, 146], [48, 126]], [[2, 156], [14, 142], [18, 126]], [[-10, 152], [-32, 130], [-42, 98]]] }, front: { cap: sym([[0, 13], [30, 13], [53, 38], [57, 70], [51, 98, 1], [44, 84], [38, 64], [22, 46], [0, 33, 1]]), lines: [[[0, 33], [0, 14]], [[10, 24], [34, 38], [47, 72]], [[-10, 24], [-34, 38], [-47, 72]]] } },
    swept: { g: 0, name: 'Long, swept back', side: { cap: [[52, 136, 1], [42, 158], [6, 167], [-30, 157], [-57, 132], [-66, 96], [-64, 58], [-80, 28, 1], [-54, 24], [-36, 38], ...LINE.slice(1)], lines: [[[44, 146], [12, 154], [-22, 142], [-50, 110], [-56, 66], [-66, 36]], [[30, 137], [4, 138], [-24, 124], [-44, 92], [-46, 54]], [[14, 116], [-6, 114], [-26, 98], [-36, 66]]] }, front: { cap: sym([[0, 9], [32, 15], [53, 42], [59, 80], [66, 118, 1], [50, 112], [44, 88, 1], [40, 64], [31, 44], [12, 45], [0, 49]]), lines: [[[-26, 42], [-22, 26], [-10, 16]], [[0, 47], [2, 30], [6, 16]], [[24, 43], [26, 28], [20, 18]]] } },
    bedhead: { g: 0, name: 'Bed head', side: { cap: over([[52, 136, 1], [46, 154], [26, 158, 1], [26, 174, 1], [4, 163], [-14, 161, 1], [-26, 184, 1], [-36, 156], [-60, 156, 1], [-55, 128], [-74, 116, 1], [-57, 96], [-50, 68]]), lines: [[[22, 150], [14, 140]], [[-22, 158], [-18, 142]], [[-48, 138], [-36, 126]]] },
      front: { cap: [[0, 20], [10, 2, 1], [22, 22], [32, 26], [52, 18, 1], [49, 48], [50, 72], [47, 87, 1], [40, 82, 1], [38, 62], [31, 52, 1], [16, 61], [4, 50, 1], [-12, 62], [-30, 52, 1], [-38, 62], [-40, 82, 1], [-47, 87, 1], [-50, 72], [-49, 48], [-62, 28, 1], [-36, 30], [-30, 4, 1], [-14, 20]], lines: [[[10, 14], [6, 32]], [[-28, 18], [-22, 36]], [[42, 28], [30, 40]]] } },
    overgrown: { g: 0, name: 'Overgrown', last: 1, side: { cap: [[60, 104, 1], [66, 132], [50, 158], [32, 160, 1], [16, 172], [-10, 162, 1], [-30, 168], [-50, 150, 1], [-66, 136], [-66, 110, 1], [-79, 88], [-70, 60, 1], [-85, 34], [-74, 8, 1], [-62, 22], [-52, 0, 1], [-40, 20], [-28, 4, 1], [-20, 40], [-12, 28, 1], [-4, 70], [6, 60, 1], [14, 96], [26, 112], [36, 96, 1], [46, 114]], lines: [[[28, 156], [38, 138], [38, 118]], [[-6, 158], [2, 130], [-2, 96]], [[-42, 146], [-38, 104], [-46, 62]], [[-22, 108], [-26, 70], [-34, 36]]] },
      front: { cap: [[6, 10], [30, 12], [46, 28, 1], [62, 46], [60, 76, 1], [73, 100], [65, 128, 1], [71, 150], [58, 174, 1], [50, 152], [42, 166, 1], [44, 120], [42, 84], [32, 66], [26, 88, 1], [12, 66], [2, 86, 1], [-10, 66], [-22, 84, 1], [-30, 66], [-42, 86], [-44, 122], [-42, 160, 1], [-52, 148], [-62, 170, 1], [-71, 140], [-62, 118, 1], [-73, 92], [-60, 68, 1], [-62, 42], [-44, 26, 1], [-24, 10]], lines: [[[8, 26], [18, 44], [16, 62]], [[-10, 26], [-24, 42], [-24, 62]], [[52, 66], [54, 110]], [[-52, 64], [-54, 106]]] } },
    pony: { g: 1, name: 'High ponytail', side: { ...back, lines: [[[42, 143], [14, 147], [-16, 142], [-40, 130]], [[20, 131], [0, 132], [-22, 128], [-42, 122]], [[-22, 62], [-38, 84], [-47, 112]], [[2, 104], [-16, 116], [-42, 118]]] }, tails: [{ tie: [-50, 126], out: 118, len: 235, w: 30 }],
      front: { ...backF, back: [[-14, 24], [-14, 4], [4, -12], [32, -11], [55, 10], [68, 48], [74, 96], [78, 146], [71, 190], [56, 224, 1], [53, 190], [50, 150], [46, 100], [30, 40]], backLines: [[[8, 4], [32, 8], [50, 38], [60, 92], [63, 150], [60, 190]], [[34, 0], [58, 34], [67, 92], [70, 150]]], tie: [[-13, 21], [0, 14], [13, 21], [12, 27], [0, 22], [-12, 27]] } },
    ponybangs: { g: 1, name: 'Ponytail with bangs', side: { ...bangs, lines: [[[14, 100], [2, 118], [-22, 124], [-44, 118]], [[-22, 62], [-38, 84], [-47, 108]], [[20, 150], [-6, 148], [-34, 134]], ...CUTSS] }, tails: [{ tie: [-51, 120], out: 112, len: 215, w: 27 }],
      front: { ...bangsF, back: [[14, 24], [14, 4], [-4, -9], [-30, -8], [-52, 12], [-65, 48], [-72, 94], [-76, 140], [-70, 184], [-56, 214, 1], [-52, 180], [-49, 146], [-46, 100], [-30, 40]], backLines: [[[-8, 6], [-30, 10], [-48, 38], [-58, 92], [-62, 144], [-60, 180]]], tie: [[-13, 18], [0, 11], [13, 18], [12, 25], [0, 20], [-12, 25]] } },
    ponylow: { g: 1, name: 'Low ponytail', side: { ...back, lines: [[[42, 143], [12, 144], [-24, 124], [-48, 84]], [[20, 131], [-2, 124], [-26, 104], [-46, 74]], [[-22, 60], [-34, 64], [-44, 66]]] }, tails: [{ tie: [-49, 62], out: 52, len: 200, w: 25 }],
      front: { ...backF, over: [[30, 118, 1], [46, 134], [64, 166], [74, 206], [70, 256], [53, 294, 1], [46, 258], [47, 214], [42, 176], [34, 146]], overLines: [[[46, 150], [59, 190], [61, 236], [55, 270]]] } },
    ponycurly: { g: 1, name: 'Curly ponytail', side: { ...back, lines: [[[42, 143], [14, 147], [-16, 142], [-40, 130]], [[20, 131], [0, 132], [-22, 128], [-42, 122]], [[-22, 62], [-38, 84], [-47, 112]]] }, tails: [{ tie: [-49, 126], out: 112, len: 165, w: 46, kind: 'puff' }],
      front: { ...backF, back: puff([[-18, 26], [-42, 22], [-60, 2], [-58, -26], [-34, -48], [0, -56], [34, -48], [58, -26], [60, 2], [42, 22], [18, 26]], 13, 9), backLines: [[[-26, -10], [-35, -14], [-31, -25], [-21, -23]], [[6, -26], [-3, -30], [1, -41], [11, -38]], [[34, -4], [25, -8], [29, -19], [39, -16]]], tie: [[-13, 21], [0, 14], [13, 21], [12, 27], [0, 22], [-12, 27]] } },
    ponyside: { g: 1, name: 'Side ponytail', side: { ...back, lines: [[[42, 143], [22, 134], [2, 106], [-14, 78]], [[4, 154], [-10, 128], [-20, 84]], [[-46, 118], [-38, 94], [-26, 72]], [[-30, 52], [-26, 62]]] }, tails: [{ tie: [-24, 66], out: 30, len: 190, w: 26, near: 1 }],
      front: { ...backF, lines: [[[26, 50], [6, 34], [-24, 34], [-46, 56]], [[36, 34], [6, 24], [-28, 28]]], over: [[-44, 96, 1], [-54, 86], [-73, 84], [-90, 106], [-96, 156], [-89, 210], [-71, 250, 1], [-66, 208], [-65, 160], [-58, 126], [-44, 112, 1]], overLines: [[[-67, 100], [-79, 132], [-82, 180], [-75, 224]]] } },
    braid: { g: 1, name: 'Braid', side: { ...back, lines: [[[42, 143], [12, 144], [-24, 124], [-48, 88]], [[20, 131], [-2, 124], [-26, 104], [-46, 78]], [[-22, 60], [-34, 64], [-44, 68]]] }, tails: [{ tie: [-50, 68], out: 50, len: 245, w: 19, kind: 'braid' }],
      front: { ...backF, braid: [[38, 128], [52, 156], [61, 190], [62, 226], [58, 262], [51, 300]] } },
    pigtails: { g: 1, name: 'Pigtails', side: { cap: over(TOP), lines: [[[4, 154], [-10, 128], [-18, 84]], [[42, 143], [22, 134], [2, 106], [-12, 80]], [[-46, 118], [-38, 94], [-24, 74]]] }, tails: [{ tie: [-20, 68], out: 38, len: 165, w: 23, near: 1 }],
      front: { cap: sym([...TOPF, [47, 80, 1], [42, 77, 1], [37, 60], [20, 47], [0, 37, 1]]), lines: [[[0, 37], [0, 22]], [[14, 42], [34, 48], [46, 66]], [[-14, 42], [-34, 48], [-46, 66]]], over: [[44, 96, 1], [54, 86], [72, 84], [87, 104], [92, 146], [86, 190], [71, 226, 1], [66, 188], [64, 150], [58, 124], [44, 112, 1]], over2: [[-44, 96, 1], [-54, 86], [-72, 84], [-87, 104], [-92, 146], [-86, 190], [-71, 226, 1], [-66, 188], [-64, 150], [-58, 124], [-44, 112, 1]], overLines: [[[66, 100], [77, 130], [79, 170], [74, 204]], [[-66, 100], [-77, 130], [-79, 170], [-74, 204]]] } },
    bob: { g: 1, name: 'Bob', last: 1, side: { cap: [[52, 136, 1], [28, 156], [-2, 160], [-44, 140], [-65, 100], [-60, 57], [-46, 28], [-22, 16, 1], [-5, 46], [3, 76], [2, 98], [10, 120], [32, 131]] },
      front: { cap: [[4, 14], [32, 21], [52, 44], [60, 76], [65, 104], [60, 130], [47, 145], [34, 146, 1], [42, 122], [43, 95], [33, 78], [16, 66], [10, 46, 1], [4, 59], [-14, 67], [-35, 78], [-43, 95], [-42, 122], [-34, 146, 1], [-47, 145], [-60, 130], [-65, 104], [-60, 76], [-52, 44], [-28, 21]] } },
    bobbangs: { g: 1, name: 'Bob with bangs', last: 1, side: { cap: [[58, 106, 1], [62, 126], [52, 147], [26, 158], [-4, 160], [-44, 142], [-65, 102], [-64, 60], [-60, 24, 1], [-30, 22], [6, 26, 1], [9, 60], [13, 96], [22, 110, 1], [40, 106]], lines: [...CUTSS, [[-8, 32], [-4, 70], [2, 100]], [[-36, 30], [-38, 70], [-28, 112]]] },
      front: { cap: sym([[0, 14], [32, 20], [53, 44], [60, 76], [63, 110], [64, 146, 1], [50, 150], [39, 147, 1], [43, 116], [41, 88], [38, 76, 1], [19, 80], [0, 79]]), lines: [...CUTS, [[52, 86], [54, 134]], [[-52, 86], [-54, 134]]] } },
    pixie: { g: 1, name: 'Pixie', side: { cap: [[59, 108, 1], [64, 128], [50, 152], [20, 163], [-14, 158], [-44, 140], [-58, 110], [-56, 76], [-44, 48], [-36, 34, 1], [-26, 50], [-18, 66], [-4, 82], [8, 72, 1], [15, 98], [26, 116], [40, 118]], lines: [[[59, 108], [44, 130], [14, 144], [-14, 142]], [[-50, 98], [-34, 80], [-28, 60]]] },
      front: { cap: [[-24, 18], [6, 11], [34, 20], [51, 46], [52, 76], [49, 100, 1], [42, 88], [40, 72], [26, 74], [2, 64], [-20, 46], [-28, 38, 1], [-37, 56], [-41, 78], [-49, 100, 1], [-52, 76], [-48, 42]], lines: [[[-26, 36], [-10, 26], [14, 26]], [[-6, 46], [16, 50], [34, 60]]] } },
    long: { g: 1, name: 'Long', last: 1, side: { cap: [[52, 136, 1], [36, 154], [6, 160], [-28, 151], ...LONGS, [6, 104], [16, 124], [34, 133]], lines: [[[-22, 126], [-36, 80], [-42, 10], [-46, -58]], [[-10, 88], [-16, 40], [-22, -20], [-24, -60]], [[-48, 100], [-56, 40], [-64, -20]]] },
      front: { cap: sym([[0, 16], [30, 21], ...LONGF, [32, 62], [16, 48], [0, 37, 1]]), lines: [[[0, 37], [0, 18]], [[52, 120], [54, 180], [58, 240]], [[-52, 120], [-54, 180], [-58, 240]], [[14, 28], [36, 44], [47, 76]], [[-14, 28], [-36, 44], [-47, 76]]] } },
    longbangs: { g: 1, name: 'Long with bangs', last: 1, side: { cap: [[58, 106, 1], [62, 126], [52, 147], [30, 157], [4, 161], [-28, 152], ...LONGS, [10, 98], [22, 110, 1], [40, 106]], lines: [...CUTSS, [[-22, 126], [-36, 80], [-42, 10], [-46, -58]], [[-10, 88], [-16, 40], [-22, -20], [-24, -60]]] },
      front: { cap: sym([[0, 14], [31, 20], ...LONGF, [38, 76, 1], [19, 80], [0, 79]]), lines: [...CUTS, [[52, 110], [54, 180], [58, 240]], [[-52, 110], [-54, 180], [-58, 240]]] } },
    wavy: { g: 1, name: 'Long and wavy', last: 1, side: { cap: [[52, 136, 1], [38, 156], [6, 164], [-30, 155], [-56, 130], [-64, 100], [-76, 72], [-70, 40], [-86, 10], [-80, -24], [-92, -56], [-80, -92, 1], [-58, -84], [-44, -98, 1], [-24, -84], [-2, -94, 1], [8, -62], [-6, -32], [6, -2], [-6, 28], [6, 56], [0, 84], [10, 110], [22, 128], [36, 134]], lines: [[[-20, 124], [-40, 88], [-32, 50], [-48, 14], [-40, -26], [-50, -62]], [[-6, 96], [-18, 62], [-10, 30], [-24, -6], [-16, -44], [-24, -70]]] },
      front: { cap: sym([[0, 14], [32, 19], [54, 44], [58, 76], [70, 104], [64, 136], [79, 170], [72, 206], [84, 242], [70, 276, 1], [56, 266], [40, 276, 1], [34, 244], [42, 212], [30, 180], [36, 152], [41, 122], [44, 96], [34, 64], [18, 48], [0, 37, 1]]), lines: [[[0, 37], [0, 17]], [[50, 92], [58, 124], [52, 156], [64, 192], [56, 226], [62, 254]], [[-50, 92], [-58, 124], [-52, 156], [-64, 192], [-56, 226], [-62, 254]]] } },
    bun: { g: 1, name: 'Low bun', side: { ...back, lines: [[[42, 143], [12, 144], [-24, 124], [-48, 92]], [[20, 131], [-2, 124], [-26, 104], [-46, 80]], [[-22, 60], [-34, 62], [-44, 64]]], knob: [[-46, 92], [-62, 100], [-82, 92], [-90, 72], [-80, 52], [-60, 46], [-46, 54]], knobLines: [[[-54, 62], [-70, 60], [-78, 74], [-68, 86], [-58, 78]]] },
      front: { cap: sym([...TOPF, [47, 80, 1], [42, 77, 1], [37, 60], [20, 47], [0, 37, 1]]), lines: [[[0, 37], [0, 22]], [[14, 42], [34, 48], [46, 66]], [[-14, 42], [-34, 48], [-46, 66]]], back: [[-40, 110], [-58, 126], [-60, 148], [-44, 162], [0, 166], [44, 162], [60, 148], [58, 126], [40, 110]] } },
    bigcurls: { g: 1, name: 'Big curls', last: 1, side: { cap: [...puff([[56, 128], [54, 154], [22, 172], [-20, 170], [-56, 148], [-76, 108], [-84, 58], [-94, 8], [-84, -36], [-50, -48], [-16, -36], [2, 2], [4, 44], [6, 84]], 19, 11), [12, 112], [28, 126]], lines: [[[-20, 134], [-30, 136], [-34, 125], [-25, 120]], [[-46, 88], [-56, 88], [-57, 76], [-48, 74]], [[-24, 66], [-34, 66], [-35, 54], [-26, 52]], [[-52, 20], [-62, 20], [-62, 8]], [[-24, 6], [-34, 4], [-32, -8]], [[14, 150], [4, 154], [0, 144]]] },
      front: { cap: [...puff([[-34, 212], [-68, 210], [-88, 172], [-84, 118], [-72, 66], [-48, 22], [0, 6], [48, 22], [72, 66], [84, 118], [88, 172], [68, 210], [34, 212]], 20, 10), [31, 180], [34, 150], [44, 112], [40, 74], [22, 56], [2, 46, 1], [-20, 56], [-40, 74], [-44, 112], [-34, 150], [-31, 180]], lines: [[[62, 96], [54, 92], [56, 82]], [[-62, 96], [-54, 92], [-56, 82]], [[64, 156], [55, 152], [58, 141]], [[-64, 156], [-55, 152], [-58, 141]], [[30, 34], [22, 38], [16, 30]], [[-30, 34], [-22, 38], [-16, 30]]] } },
    halfup: { g: 1, name: 'Half up', last: 1, side: { cap: [[52, 136, 1], [36, 154], [6, 160], [-28, 151], ...LONGS, [11, 90, 1], [12, 116], [18, 130], [34, 137]], lines: [[[42, 143], [14, 145], [-16, 138], [-42, 124]], [[18, 128], [-4, 126], [-26, 120], [-48, 118]], [[-20, 108], [-36, 70], [-42, 10], [-46, -58]], [[-6, 84], [-16, 40], [-22, -20], [-24, -60]]] }, tails: [{ tie: [-52, 120], out: 104, len: 150, w: 22 }],
      front: { back: [[-22, 28], [-24, 8], [0, -4], [24, 8], [22, 28]], cap: sym([[0, 18], [30, 22], ...LONGF, [38, 64], [24, 50], [0, 45]]), lines: [...PULLF, [[52, 120], [54, 180], [58, 240]], [[-52, 120], [-54, 180], [-58, 240]]] } },
    bubble: { g: 1, name: 'Bubble ponytail', side: { ...back, lines: [[[42, 143], [14, 147], [-16, 142], [-40, 130]], [[20, 131], [0, 132], [-22, 128], [-42, 122]], [[-22, 62], [-38, 84], [-47, 112]]] }, tails: [{ tie: [-50, 126], out: 116, len: 235, w: 27, kind: 'bubble' }],
      front: { ...backF, back: [[-14, 24], [-14, 4], [4, -12], [32, -12], [54, 6], [62, 28], [57, 44, 1], [76, 60], [80, 84], [68, 104, 1], [84, 122], [84, 148], [71, 166, 1], [78, 188], [66, 214, 1], [54, 190], [59, 166, 1], [46, 148], [46, 122], [55, 104, 1], [44, 84], [42, 62], [44, 44, 1], [30, 36]], backLines: [[[44, 43], [57, 44]], [[55, 104], [68, 104]], [[59, 166], [71, 166]], [[10, 2], [34, 4], [48, 26]], [[60, 62], [66, 84]], [[66, 124], [70, 146]]], tie: [[-13, 21], [0, 14], [13, 21], [12, 27], [0, 22], [-12, 27]] } },
    twobraids: { g: 1, name: 'Two braids', side: { cap: over(TOP), lines: [[[4, 154], [-10, 128], [-18, 84]], [[42, 143], [22, 134], [2, 106], [-12, 78]], [[-46, 118], [-38, 94], [-24, 70]]] }, tails: [{ tie: [-22, 58], out: 30, len: 185, w: 16, kind: 'braid', near: 1 }],
      front: { cap: sym([...TOPF, [47, 80, 1], [42, 77, 1], [37, 60], [20, 47], [0, 37, 1]]), lines: [[[0, 37], [0, 22]], [[14, 42], [34, 48], [46, 66]], [[-14, 42], [-34, 48], [-46, 66]]], braid: [[42, 112], [56, 142], [64, 180], [66, 220], [62, 258]], braid2: [[-42, 112], [-56, 142], [-64, 180], [-66, 220], [-62, 258]] } },
    boxbraids: { g: 1, name: 'Box braids', last: 1, side: { cap: [[52, 136, 1], [36, 157], [4, 164], [-30, 155], [-57, 130], [-67, 98], [-71, 50], [-79, 8], [-87, -40], [-90, -80], [-85, -92], [-79, -80, 1], [-72, -95], [-65, -80, 1], [-58, -96], [-51, -82, 1], [-44, -97], [-37, -82, 1], [-30, -95], [-23, -80, 1], [-16, -91], [-9, -78, 1], [-4, -30], [-6, 10], [0, 50], [2, 80], [11, 90, 1], [12, 116], [18, 130], [34, 137]], lines: [[[38, 146], [4, 150], [-28, 138], [-52, 96], [-64, 10], [-79, -80]], [[26, 136], [0, 136], [-28, 116], [-48, 60], [-56, -10], [-65, -80]], [[14, 124], [-8, 116], [-28, 80], [-42, 10], [-51, -82]], [[8, 108], [-10, 96], [-22, 50], [-31, -20], [-37, -82]], [[-2, 84], [-12, 40], [-19, -20], [-23, -80]]] },
      front: { cap: sym([[0, 15], [30, 19], [53, 45], [63, 88], [65, 140], [71, 190], [77, 260], [72, 272], [66, 261, 1], [61, 274], [55, 262, 1], [49, 275], [43, 262, 1], [38, 271], [32, 258, 1], [34, 200], [33, 168], [42, 128], [43, 94], [36, 62], [18, 46], [0, 38, 1]]), lines: [[[0, 38], [0, 17]], ...[1, -1].flatMap(k => [[[10 * k, 25], [40 * k, 46], [54 * k, 100], [58 * k, 180], [66 * k, 261]], [[16 * k, 42], [41 * k, 70], [49 * k, 120], [48 * k, 190], [55 * k, 262]], [[41 * k, 140], [40 * k, 200], [43 * k, 262]]])] } },
    spacebuns: { g: 1, name: 'Space buns', side: { cap: over(TOP), lines: [[[4, 154], [-10, 128], [-18, 84]], [[42, 143], [26, 143], [8, 150]], [[14, 122], [6, 136], [0, 150]], [[-46, 110], [-34, 128], [-22, 146]]], bun: ring(-6, 170, 25), bunLines: [[[-22, 172], [-12, 186], [6, 184], [10, 170]], [[-12, 168], [-6, 176], [2, 170]]] },
      front: { cap: sym([...TOPF, [47, 80, 1], [42, 77, 1], [37, 60], [20, 47], [0, 37, 1]]), lines: [[[0, 37], [0, 22]], [[14, 42], [28, 38], [38, 28]], [[-14, 42], [-28, 38], [-38, 28]]], over: ring(42, 8, 24), over2: ring(-42, 8, 24), overLines: [[[28, 6], [38, -6], [54, -2]], [[-28, 6], [-38, -6], [-54, -2]]] } },
    crown: { g: 1, name: 'Crown braid', side: { cap: over(TOP), cap2: [...puff([[52, 130], [42, 156], [6, 170], [-32, 161], [-59, 134], [-65, 96]], 8, 5), [-51, 94], [-45, 121], [-25, 143], [6, 151], [34, 143], [42, 128]], lines: [[[40, 141], [36, 158]], [[24, 148], [16, 166]], [[4, 151], [-6, 168]], [[-16, 147], [-28, 162]], [[-32, 138], [-46, 148]], [[-44, 122], [-58, 130]], [[-50, 106], [-63, 112]], [[-22, 62], [-34, 74], [-46, 90]], [[20, 130], [0, 126], [-24, 112]]] },
      front: { cap: sym([...TOPF, [47, 80, 1], [42, 77, 1], [37, 60], [20, 47], [0, 45]]), cap2: [...puff([[-53, 66], [-49, 34], [-27, 11], [0, 5], [27, 11], [49, 34], [53, 66]], 9, 5), [44, 62], [38, 42], [20, 28], [0, 24], [-20, 28], [-38, 42], [-44, 62]], lines: [[[-46, 52], [-54, 46]], [[-38, 38], [-42, 24]], [[-24, 29], [-24, 13]], [[-6, 25], [-2, 7]], [[12, 25], [18, 9]], [[28, 32], [36, 18]], [[41, 46], [51, 38]]] } },
    messybun: { g: 1, name: 'Messy bun', side: { ...back, lines: [[[42, 143], [14, 147], [-16, 146]], [[20, 131], [0, 134], [-22, 138]], [[-22, 62], [-38, 92], [-36, 128]]], bun: [[-18, 142], [-46, 138], [-66, 152, 1], [-62, 166], [-76, 182, 1], [-56, 184], [-50, 202, 1], [-34, 190], [-14, 198, 1], [-10, 178], [4, 166, 1]], bunLines: [[[-54, 160], [-40, 176], [-20, 172]], [[-44, 150], [-30, 160], [-14, 156]]] },
      front: { ...backF, back: [[-20, 28], [-30, 12], [-46, 4, 1], [-29, -6], [-24, -28, 1], [-6, -17], [10, -34, 1], [16, -13], [38, -14, 1], [30, 8], [20, 28]], backLines: [[[-16, 4], [0, -6], [16, 4]], [[-8, 14], [4, 6]]], over: [[42, 78, 1], [54, 98], [50, 120], [58, 142, 1], [45, 126], [43, 104]], over2: [[-42, 78, 1], [-54, 98], [-49, 116], [-56, 134, 1], [-45, 122], [-43, 104]] } },
    lob: { g: 1, name: 'Side-parted lob', last: 1, side: { cap: [[53, 130, 1], [38, 157], [4, 164], [-40, 146], [-65, 104], [-63, 62], [-52, 30, 1], [-24, 16], [2, 0], [12, -6, 1], [13, 34], [8, 66], [7, 96], [14, 120], [32, 130]], lines: [[[24, 156], [2, 134], [-8, 90], [-10, 30]], [[-24, 144], [-36, 100], [-36, 40]]] },
      front: { cap: [[-20, 15, 1], [8, 10], [36, 20], [56, 48], [63, 90], [64, 140], [60, 180, 1], [46, 174], [37, 160, 1], [43, 124], [43, 90], [26, 66], [-4, 50], [-22, 33, 1], [-36, 54], [-43, 88], [-43, 124], [-37, 160, 1], [-46, 174], [-60, 180, 1], [-64, 140], [-63, 90], [-55, 48], [-40, 23]], lines: [[[-22, 33], [-20, 16]], [[-8, 32], [22, 42], [44, 74]], [[53, 90], [54, 150]], [[-53, 90], [-54, 150]]] } },
    twist: { g: 1, name: 'French twist', side: { ...back, lines: [[[42, 143], [12, 144], [-22, 128], [-46, 106]], [[20, 131], [-2, 124], [-26, 108], [-46, 92]], [[-22, 60], [-34, 72], [-46, 80]]], knob: [[-34, 152, 1], [-54, 146], [-74, 116], [-72, 76], [-54, 48, 1], [-40, 54], [-44, 90], [-40, 124]], knobLines: [[[-46, 140], [-63, 112], [-60, 72]]] }, front: { cap: [[-22, 22], [6, 14], [34, 24], [49, 48], [50, 72], [47, 82, 1], [42, 79, 1], [38, 64], [22, 54], [-6, 46], [-22, 36, 1], [-36, 54], [-42, 79, 1], [-47, 82, 1], [-50, 72], [-46, 46]], lines: [[[-22, 36], [-20, 22]], [[-6, 32], [18, 36], [38, 52]], [[-32, 46], [-38, 56]]], back: [[-10, 28], [-4, 8], [14, 0], [28, 10], [26, 30]] } },
    updo: { g: 1, name: 'Curled updo', side: { ...back, lines: [[[42, 143], [14, 147], [-16, 142]], [[20, 131], [0, 132], [-24, 128]], [[-22, 62], [-38, 84], [-44, 112]]], bun: puff([[4, 148], [-26, 142], [-54, 112], [-78, 128], [-82, 160], [-56, 188], [-20, 188], [4, 170], [4, 148]], 10, 8), bunLines: [[[-34, 172], [-44, 174], [-46, 162], [-36, 160]], [[-58, 146], [-68, 146], [-67, 134], [-58, 134]], [[-12, 168], [-20, 172], [-24, 162]]] },
      front: { ...backF, back: puff([[-32, 32], [-46, 12], [-38, -14], [0, -28], [38, -14], [46, 12], [32, 32]], 9, 8), backLines: [[[-20, 2], [-28, -2], [-24, -12], [-15, -10]], [[8, -6], [-1, -10], [3, -20], [12, -17]], [[30, 6], [22, 2], [26, -7]]], over: [[43, 80, 1], [53, 96], [47, 112], [55, 128], [50, 144, 1], [46, 128], [40, 112], [44, 96]], over2: [[-43, 80, 1], [-53, 96], [-47, 112], [-55, 128], [-50, 144, 1], [-46, 128], [-40, 112], [-44, 96]] } },
    glamour: { g: 1, name: 'Side-swept waves', last: 1, side: { cap: [[54, 116, 1], [65, 140], [44, 163], [6, 169], [-34, 157], [-61, 126], [-67, 92], [-81, 60], [-70, 26], [-85, -6], [-66, -30], [-40, -22], [-18, -34], [5, -14], [-3, 14], [8, 42], [-1, 68], [11, 92], [24, 112], [38, 110]], lines: [[[36, 152], [6, 144], [-10, 118], [-24, 88], [-14, 58], [-28, 24], [-18, -10]], [[-20, 148], [-46, 114], [-44, 80], [-58, 50], [-48, 18], [-58, -8]]] },
      front: { cap: [[-22, 19, 1], [6, 7], [36, 15], [57, 44], [61, 78], [77, 108], [68, 140], [83, 172], [75, 206], [50, 217], [32, 200], [42, 172], [32, 144], [44, 112], [39, 78], [14, 58], [-18, 41, 1], [-35, 58], [-44, 88], [-42, 116], [-50, 140], [-42, 176], [-52, 206], [-70, 196], [-66, 160], [-75, 130], [-60, 96], [-58, 60], [-46, 31]], lines: [[[-18, 41], [-20, 20]], [[-4, 30], [28, 42], [48, 80], [60, 110], [52, 142], [64, 174], [56, 204]], [[-52, 92], [-60, 126], [-54, 160], [-60, 188]]] } },
    tangled: { g: 1, name: 'Tangled', last: 1, side: { cap: [[58, 110, 1], [65, 134], [46, 159], [20, 164, 1], [0, 173], [-30, 158, 1], [-59, 145], [-62, 110, 1], [-83, 84], [-72, 50, 1], [-93, 20], [-78, -10, 1], [-97, -44], [-76, -62, 1], [-68, -90, 1], [-50, -66], [-40, -93, 1], [-24, -64], [-8, -80, 1], [-2, -40], [-12, -10, 1], [4, 30], [-6, 56, 1], [6, 84], [16, 104], [30, 92, 1], [42, 112]], lines: [[[24, 158], [34, 140], [32, 116]], [[-24, 150], [-42, 100], [-34, 50], [-54, 6], [-46, -40]], [[-6, 124], [-20, 80], [-12, 34], [-30, -10], [-22, -50]], [[-54, 100], [-56, 60], [-70, 24]]] },
      front: { cap: sym([[0, 12], [34, 16], [55, 40], [64, 70, 1], [75, 100], [66, 128, 1], [85, 164], [74, 196, 1], [85, 230], [68, 260, 1], [58, 238], [46, 264, 1], [36, 222], [43, 190, 1], [32, 160], [42, 124], [43, 92], [32, 66], [23, 86, 1], [11, 63], [0, 78, 1]]), lines: [[[6, 26], [16, 44], [16, 62]], [[-10, 28], [-22, 46], [-20, 64]], [[52, 74], [58, 124], [54, 170], [66, 214]], [[-52, 78], [-56, 130], [-62, 176], [-56, 224]]] } },
  };
  const DOME = [[60, 118, 1], [57, 142], [38, 162], [6, 170], [-30, 163], [-55, 141], [-64, 112], [-62, 95, 1]], DOMEF = [[0, 6], [33, 10], [52, 32], [58, 62, 1]];
  const HATS = {
    none: { name: 'No hat' },
    cap: { name: 'Ball cap', full: 1, side: { shapes: [[...DOME, [-20, 103], [20, 112]], [[50, 121, 1], [84, 122], [112, 112], [120, 102, 1], [92, 103], [54, 109, 1]]], lines: [[[4, 168], [12, 142], [10, 111]], [[2, 171], [10, 171]]] }, front: { shapes: [sym([...DOMEF, [0, 66]]), sym([[0, 44], [32, 48], [52, 62, 1], [38, 72], [0, 78]])], lines: [[[0, 8], [0, 43]], [[-4, 4], [4, 4]]] } },
    capback: { name: 'Backwards cap', full: 1, side: { shapes: [[[60, 122, 1], ...DOME.slice(1), [-20, 104], [20, 115]], [[-54, 114, 1], [-86, 108], [-108, 92], [-112, 82, 1], [-88, 86], [-58, 95, 1]]], lines: [[[4, 168], [-4, 142], [-6, 107]], [[2, 171], [10, 171]]] }, front: { shapes: [sym([...DOMEF, [30, 58], [0, 57]])], lines: [[[-26, 56], [-22, 36], [0, 28], [22, 36], [26, 56]], [[-26, 47], [0, 45], [26, 47]], [[0, 8], [0, 27]]] } },
    beanie: { name: 'Beanie', full: 1, side: { shapes: [[[62, 128, 1], [60, 154], [36, 176], [0, 184], [-40, 172], [-64, 142], [-66, 112, 1]], [[64, 110, 1], [64, 134, 1], [0, 128], [-66, 116, 1], [-66, 91, 1], [0, 102]]], ribs: [[46, 113, 47, 128], [26, 109, 26, 126], [6, 106, 5, 124], [-14, 102, -16, 121], [-34, 99, -36, 117], [-52, 96, -54, 114]] }, front: { shapes: [sym([[0, -6], [34, 0], [55, 24], [60, 50, 1], [0, 48]]), sym([[0, 40], [60, 45, 1], [60, 71, 1], [0, 69]])], ribs: [-45, -30, -15, 0, 15, 30, 45].map(x => [x, 47, x, 64]) } },
    pom: { name: 'Bobble hat', full: 1, side: { pre: [puff([[-14, 184], [-22, 200], [-8, 214], [10, 212], [18, 198], [8, 184], [-14, 184]], 8, 4)], shapes: [[[62, 128, 1], [60, 154], [36, 176], [0, 184], [-40, 172], [-64, 142], [-66, 112, 1]], [[64, 110, 1], [64, 134, 1], [0, 128], [-66, 116, 1], [-66, 91, 1], [0, 102]]], ribs: [[46, 113, 47, 128], [26, 109, 26, 126], [6, 106, 5, 124], [-14, 102, -16, 121], [-34, 99, -36, 117], [-52, 96, -54, 114]], lines: [[[60, 146], [40, 152], [20, 144], [0, 152], [-20, 142], [-40, 146], [-62, 132]]] }, front: { pre: [puff([[-15, -4], [-18, -20], [-8, -34], [8, -34], [18, -20], [15, -4], [-15, -4]], 8, 4)], shapes: [sym([[0, -6], [34, 0], [55, 24], [60, 50, 1], [0, 48]]), sym([[0, 40], [60, 45, 1], [60, 71, 1], [0, 69]])], ribs: [-45, -30, -15, 0, 15, 30, 45].map(x => [x, 47, x, 64]), lines: [[[-56, 34], [-42, 24], [-28, 34], [-14, 24], [0, 34], [14, 24], [28, 34], [42, 24], [56, 34]]] } },
    cowboy: { name: 'Cowboy hat', full: 1, side: { shapes: [[[56, 118, 1], [52, 150], [44, 186], [28, 198], [4, 184], [-20, 194], [-42, 190], [-52, 158], [-58, 104, 1]], [[122, 128, 1], [92, 110], [56, 106], [0, 100], [-56, 94], [-94, 100], [-122, 120, 1], [-92, 114], [-56, 108], [0, 114], [56, 121], [92, 124]]], lines: [[[55, 130], [0, 122], [-56, 116]], [[28, 196], [10, 176], [-14, 170]]] }, front: { shapes: [sym([[0, -12], [18, -24], [38, -14], [48, 24], [54, 60, 1], [0, 62]]), sym([[0, 58], [54, 52], [96, 34], [124, 8, 1], [112, 46], [72, 70], [0, 76]])], lines: [[[-50, 42], [0, 48], [50, 42]], [[0, -10], [-6, 10], [0, 26]]] } },
    bucket: { name: 'Bucket hat', full: 1, side: { shapes: [[[54, 118, 1], [44, 164], [30, 172, 1], [0, 174], [-38, 168, 1], [-48, 152], [-60, 104, 1]], [[56, 124, 1], [84, 94, 1], [40, 86], [-20, 78], [-82, 72, 1], [-60, 110, 1], [0, 118]]], fine: [[[65, 114], [0, 107], [-66, 100]], [[74, 104], [10, 96], [-74, 86]]] }, front: { shapes: [sym([[0, 2], [38, 5, 1], [54, 58, 1], [0, 62]]), sym([[0, 56], [55, 50, 1], [80, 84, 1], [40, 90], [0, 91]])], fine: [[[-64, 62], [0, 68], [64, 62]], [[-72, 73], [0, 80], [72, 73]]] } },
    sunhat: { name: 'Sun hat', full: 1, side: { shapes: [[[56, 118, 1], [54, 146], [36, 168], [2, 176], [-34, 168], [-56, 142], [-61, 102, 1]], [[138, 98, 1], [98, 116], [56, 124], [0, 118], [-60, 110], [-104, 94], [-138, 66, 1], [-90, 82], [-40, 94], [20, 102], [80, 106]]], lines: [[[56, 137], [0, 132], [-60, 123]]], fine: [[[112, 105], [60, 112], [0, 109], [-60, 100], [-112, 79]]] }, front: { shapes: [sym([[0, 0], [34, 6], [54, 30], [58, 60, 1], [0, 62]]), sym([[0, 54], [58, 50], [110, 56], [148, 78, 1], [100, 82], [50, 84], [0, 85]])], lines: [[[-57, 42], [0, 47], [57, 42]]], fine: [[[-122, 69], [-60, 66], [0, 70], [60, 66], [122, 69]]] } },
    flatcap: { name: 'Flat cap', full: 1, side: { shapes: [[[92, 112, 1], [80, 134], [44, 156], [6, 168], [-34, 162], [-60, 138], [-66, 98, 1], [-20, 105], [30, 115], [60, 118]], [[60, 126, 1], [92, 118], [106, 104, 1], [84, 104], [56, 110, 1]]], lines: [[[56, 124], [40, 142], [6, 156]]] }, front: { shapes: [sym([[0, 8], [38, 12], [64, 36], [62, 56, 1], [0, 60]]), sym([[0, 50], [44, 52], [58, 58, 1], [42, 74], [0, 77]])] } },
    beret: { name: 'Beret', full: 1, side: { shapes: [[[60, 126, 1], [62, 146], [36, 170], [-6, 178], [-56, 168], [-88, 138], [-84, 112], [-60, 98, 1], [0, 114]], [[61, 118, 1], [61, 129, 1], [0, 121], [-61, 106, 1], [-61, 95, 1], [0, 110]]], lines: [[[-4, 178], [-6, 188]]] }, front: { shapes: [[[-54, 62, 1], [-80, 56], [-84, 30], [-58, 6], [-10, -4], [34, 2], [55, 28], [54, 60, 1], [0, 53]], [[-54, 58, 1], [0, 49], [54, 54, 1], [55, 65, 1], [0, 60], [-55, 70, 1]]], lines: [[[-4, 0], [-6, -10]]] } },
    hardhat: { name: 'Hard hat', full: 1, side: { shapes: [[[62, 120, 1], [58, 152], [34, 178], [-2, 186], [-40, 174], [-64, 142], [-68, 102, 1], [0, 112]], [[98, 114, 1], [62, 126], [0, 116], [-72, 104, 1], [-72, 95, 1], [0, 105], [62, 112]]], lines: [[[48, 166], [24, 176], [-4, 178], [-34, 166]], [[36, 172], [24, 150], [18, 120]]] }, front: { shapes: [sym([[0, -10], [36, -4], [58, 26], [64, 60, 1], [0, 62]]), sym([[0, 52], [64, 56], [76, 66, 1], [42, 73], [0, 76]])], lines: [[[-12, 52], [-14, 10], [-10, -8]], [[12, 52], [14, 10], [10, -8]]] } },
    santa: { name: 'Santa hat', full: 1, side: { trim: [1, 2], shapes: [[[60, 122, 1], [48, 158], [14, 186], [-30, 188], [-70, 160], [-92, 118], [-98, 84, 1], [-82, 94], [-62, 104, 1]], puff([[-108, 88], [-116, 74], [-108, 60], [-92, 60], [-84, 74], [-92, 88], [-108, 88]], 8, 4), puff([[-66, 92], [-68, 114], [0, 126], [64, 136], [66, 112], [0, 101], [-66, 92]], 18, 4)], lines: [[[-28, 172], [-50, 150], [-62, 124]]] }, front: { trim: [1, 2], shapes: [[[-56, 52, 1], [-46, 14], [-14, -18], [24, -20], [56, 6], [74, 44], [82, 82, 1], [66, 70], [54, 54, 1]], puff([[72, 94], [68, 108], [76, 120], [90, 120], [98, 108], [92, 94], [72, 94]], 8, 4), puff([[-60, 66], [-60, 44], [0, 38], [60, 44], [60, 66], [0, 64], [-60, 66]], 17, 4)], lines: [[[26, 0], [46, 22], [56, 40]]] } },
    band: { name: 'Headband', side: { band: [[[58, 128, 1], [56, 113, 1], [10, 104], [-55, 88, 1], [-58, 104, 1], [6, 119]]] }, front: { band: [sym([[0, 38], [28, 38], [48, 44, 1], [50, 60, 1], [26, 54], [0, 54]])] } },
    bow: { name: 'Bow', side: { band: [[[8, 152], [-14, 168], [-30, 188], [-34, 160], [-28, 138], [-12, 146]], [[4, 154], [24, 172], [44, 184], [42, 160], [34, 142], [14, 148]], [[-4, 146], [4, 140], [14, 146], [14, 158], [4, 163], [-5, 157]]] }, front: { band: [[[30, 20], [14, 4], [0, -2], [2, 18], [10, 36], [26, 30]], [[36, 18], [52, 0], [68, -2], [68, 18], [58, 36], [40, 28]], [[26, 18], [34, 12], [42, 18], [42, 29], [34, 34], [26, 28]]] } },
    rain: { name: 'Rain hat', full: 1, side: { shapes: [[[58, 118, 1], [54, 150], [34, 170], [2, 176], [-34, 166], [-56, 140], [-62, 102, 1]], [[94, 106, 1], [58, 126], [0, 118], [-60, 106], [-104, 60, 1], [-70, 72], [-20, 92], [40, 104]]], lines: [[[4, 176], [10, 148], [10, 118]]], fine: [[[80, 106], [56, 116], [0, 108], [-58, 96], [-92, 64]]] }, front: { shapes: [sym([[0, 0], [34, 6], [54, 30], [58, 60, 1], [0, 62]]), sym([[0, 54], [56, 48], [88, 80, 1], [58, 80], [0, 79]])], lines: [[[-22, 54], [-20, 22], [0, 2]], [[22, 54], [20, 22], [0, 2]]], fine: [[[-74, 72], [-40, 68], [0, 70], [40, 68], [74, 72]]] } },
    trapper: { name: 'Trapper hat', full: 1, side: { trim: [1], shapes: [[[62, 126, 1], [60, 156], [34, 178], [-2, 184], [-40, 174], [-64, 144], [-66, 108, 1]], puff([[66, 108], [68, 136], [40, 142], [14, 128], [-30, 122], [-66, 124], [-68, 94], [-34, 92], [-30, 62], [-20, 42], [0, 40], [12, 58], [16, 100], [40, 110], [66, 108]], 19, 4)], lines: [[[-2, 184], [-6, 150], [-4, 128]]] }, front: { trim: [1, 2, 3], shapes: [sym([[0, -8], [34, -2], [56, 24], [60, 52, 1], [0, 50]]), puff([[45, 64], [66, 60], [74, 96], [68, 132], [54, 138], [46, 112], [45, 64]], 9, 4), puff([[-45, 64], [-66, 60], [-74, 96], [-68, 132], [-54, 138], [-46, 112], [-45, 64]], 9, 4), puff([[-62, 70], [-62, 38], [0, 32], [62, 38], [62, 70], [0, 68], [-62, 70]], 17, 4)] } },
    peaked: { name: 'Peaked cap', full: 1, side: { tags: { 1: 'accent', 2: 'dark', 3: 'gold' }, shapes: [[[62, 132, 1], [86, 158], [82, 176], [40, 190], [-14, 180], [-64, 158], [-86, 138], [-64, 112, 1], [0, 124]], [[62, 112, 1], [62, 134, 1], [0, 126], [-64, 114, 1], [-64, 92, 1], [0, 104]], [[58, 119, 1], [92, 107], [102, 92, 1], [78, 97], [54, 106, 1]], ring(66, 148, 7)] }, front: { tags: { 1: 'accent', 2: 'dark', 3: 'gold' }, shapes: [sym([[0, -28], [42, -24], [80, -4], [86, 12], [59, 38, 1], [0, 34]]), sym([[0, 32], [58, 37, 1], [59, 58, 1], [0, 55]]), sym([[0, 53], [44, 55], [57, 62, 1], [40, 79], [0, 85]]), sym([[0, -8], [11, -3, 1], [9, 12], [0, 21, 1]])] } },
    patrolcap: { name: 'Patrol cap', full: 1, side: { shapes: [[[58, 118, 1], [56, 160, 1], [0, 166], [-52, 154, 1], [-62, 98, 1], [0, 109]], [[54, 121, 1], [84, 116], [108, 102, 1], [80, 102], [52, 108, 1]]], lines: [[[57, 134], [0, 126], [-60, 114]]] }, front: { shapes: [sym([[0, 2], [48, 5, 1], [58, 57, 1], [0, 59]]), sym([[0, 51], [42, 53], [57, 62, 1], [38, 76], [0, 80]])], lines: [[[-55, 38], [0, 42], [55, 38]]] } },
    helmet: { name: 'Helmet', full: 1, side: { shapes: [[[72, 114, 1], [70, 152], [36, 184], [-8, 190], [-52, 176], [-78, 138], [-82, 92], [-76, 72, 1], [-46, 78], [-34, 103], [20, 110]]], lines: [[[14, 108], [8, 66], [20, 32]], [[-34, 100], [-14, 64], [12, 46]], [[70, 126], [30, 122], [-34, 114], [-80, 92]]] }, front: { shapes: [sym([[0, -16], [42, -10], [70, 24], [74, 62], [68, 80, 1], [57, 64], [0, 56]])], lines: [[[55, 70], [48, 116], [26, 146]], [[-55, 70], [-48, 116], [-26, 146]], [[-72, 48], [0, 40], [72, 48]]] } },
    campaign: { name: 'Campaign hat', full: 1, side: { tags: { 2: 'accent' }, shapes: [[[53, 116, 1], [46, 158], [18, 200], [4, 206], [-18, 194], [-48, 158], [-58, 100, 1]], [[120, 120, 1], [60, 127], [0, 119], [-60, 107], [-118, 96, 1], [-116, 88, 1], [-58, 96], [0, 107], [60, 115], [121, 111, 1]], [[54, 124, 1], [53, 136, 1], [0, 129], [-57, 118, 1], [-58, 106, 1], [0, 118]]], lines: [[[4, 204], [14, 178], [20, 156]], [[2, 202], [-10, 178], [-18, 152]]] }, front: { tags: { 2: 'accent' }, shapes: [sym([[0, -30], [16, -28], [40, 0], [54, 34], [57, 58, 1], [0, 60]]), sym([[0, 55], [60, 51], [124, 56, 1], [122, 66, 1], [60, 69], [0, 72]]), sym([[0, 42], [55, 39, 1], [57, 52, 1], [0, 56]])], lines: [[[-8, -22], [-14, 6], [-10, 30]], [[8, -22], [14, 6], [10, 30]]] } },
    sidecap: { name: 'Side cap', full: 1, side: { shapes: [[[66, 126, 1], [48, 160], [14, 180, 1], [-38, 164], [-68, 128, 1], [-64, 94, 1], [0, 108]]], lines: [[[65, 128], [6, 156], [-66, 112]]] }, front: { shapes: [sym([[0, -20], [16, -2], [42, 24], [55, 56, 1], [0, 51]])], lines: [[[0, -18], [0, 50]], [[-52, 46], [-18, 22], [0, 10], [18, 22], [52, 46]]] } },
    motohelmet: { name: 'Motorcycle helmet', full: 1, side: { tags: { 1: 'dark', 2: 'accent' }, shapes: [[[64, 126, 1], [64, 160], [32, 188], [-8, 193], [-54, 176], [-78, 136], [-76, 86], [-62, 58, 1], [-34, 48], [-16, 60], [-14, 96], [8, 112], [32, 120]], [[62, 132, 1], [88, 124], [100, 108, 1], [76, 110], [58, 117, 1]], [[64, 146, 1], [62, 158, 1], [-10, 152], [-76, 132, 1], [-78, 118, 1], [-10, 139]]], lines: [[[-16, 62], [0, 44], [20, 32]]] }, front: { tags: { 1: 'dark', 2: 'accent', 3: 'gold' }, shapes: [sym([[0, -18], [44, -12], [72, 24], [77, 76], [68, 122, 1], [55, 114], [54, 64], [0, 56]]), sym([[0, 46], [48, 48], [59, 60, 1], [0, 72]]), sym([[0, 24], [66, 30, 1], [70, 44, 1], [0, 38]]), sym([[0, 6], [11, 11, 1], [9, 26], [0, 35, 1]])], lines: [[[60, 116], [44, 142], [22, 156]], [[-60, 116], [-44, 142], [-22, 156]]] } },
    firehelmet: { name: 'Fire helmet', full: 1, side: { tags: { 2: 'accent' }, shapes: [[[56, 118, 1], [54, 156], [30, 184], [-4, 191], [-38, 178], [-58, 144], [-64, 100, 1]], [[94, 122, 1], [56, 128], [0, 116], [-60, 100], [-122, 58, 1], [-110, 52, 1], [-60, 80], [0, 98], [58, 112], [94, 111, 1]], [[52, 128, 1], [68, 132, 1], [70, 178], [56, 192, 1], [48, 162]]], lines: [[[30, 184], [10, 162], [2, 122]], [[-38, 178], [-34, 150], [-38, 110]]] }, front: { tags: { 2: 'accent' }, shapes: [sym([[0, -22], [34, -15], [55, 20], [60, 60, 1], [0, 62]]), sym([[0, 52], [60, 53], [98, 80, 1], [62, 78], [0, 77]]), sym([[0, -18], [17, -4, 1], [19, 34], [0, 52]])], lines: [[[30, -14], [38, 20], [36, 52]], [[-30, -14], [-38, 20], [-36, 52]], [[-8, 8], [8, 8]], [[-9, 22], [9, 22]]] } },
    muffs: { name: 'Earmuffs', side: { band: [[[-14, 160, 1], [4, 161, 1], [4, 104, 1], [-14, 104, 1]], puff(ring(-6, 84, 23), 9, 5)] }, front: { band: [[[-64, 88, 1], [-62, 44], [-34, 9], [0, 2], [34, 9], [62, 44], [64, 88, 1], [56, 88, 1], [53, 48], [29, 18], [0, 12], [-29, 18], [-53, 48], [-56, 88, 1]], puff(ring(62, 94, 17), 8, 4), puff(ring(-62, 94, 17), 8, 4)] } },
    flowers: { name: 'Flower crown', side: { trim: [1, 3, 5], band: [[-54, 104], [-36, 116], [-15, 124], [8, 129], [31, 131], [52, 130]].map(([x, y], i) => bloom(x, y, 14 + i % 2 * 2)), lines: [[-54, 104], [-36, 116], [-15, 124], [8, 129], [31, 131], [52, 130]].map(dot) }, front: { trim: [1, 3, 5], band: [[-48, 50], [-30, 41], [-10, 37], [10, 37], [30, 41], [48, 50]].map(([x, y], i) => bloom(x, y, 14 + i % 2 * 2)), lines: [[-48, 50], [-30, 41], [-10, 37], [10, 37], [30, 41], [48, 50]].map(dot) } },
  };
  HATS.hoodup = { name: 'Hood up', full: 1, hides: 1, side: { tags: { 0: 'shirt' }, shapes: [[[34, 152, 1], [22, 180], [-12, 191], [-50, 178], [-76, 142], [-88, 100], [-84, 58], [-74, 20], [-62, -14], [-34, -36], [4, -32], [26, -16], [31, 4, 1], [16, 28], [11, 66], [17, 112]]], lines: [[[24, 158], [6, 114], [0, 66], [6, 26], [18, 2]], [[-62, 128], [-70, 92], [-64, 58]]] },
    front: { tags: { 0: 'shirt' }, shapes: [[[-34, 172, 1], [-62, 150], [-74, 104], [-68, 46], [-44, 4], [0, -16], [44, 4], [68, 46], [74, 104], [62, 150], [34, 172, 1], [46, 134], [51, 92], [45, 50], [26, 26], [0, 19], [-26, 26], [-45, 50], [-51, 92], [-46, 134]]], lines: [[[-46, 150], [-61, 104], [-55, 50], [-32, 16], [0, 5], [32, 16], [55, 50], [61, 104], [46, 150]]] } };
  HATS.straw = { name: 'Broad brim hat', full: 1, side: { tags: { 1: 'accent' }, shapes: [[[57, 118, 1], [54, 166, 1], [0, 170], [-54, 158, 1], [-60, 102, 1]], [[58, 118, 1], [57, 134, 1], [0, 127], [-60, 118, 1], [-61, 102, 1], [0, 110]], [[118, 120, 1], [58, 124], [0, 116], [-60, 106], [-116, 92, 1], [-114, 84, 1], [-60, 97], [0, 107], [58, 115], [119, 111, 1]]] },
    front: { tags: { 1: 'accent' }, shapes: [sym([[0, 0], [46, 2, 1], [56, 58, 1], [0, 60]]), sym([[0, 42], [53, 40, 1], [56, 58, 1], [0, 60]]), sym([[0, 52], [56, 50], [112, 54, 1], [112, 62, 1], [56, 62], [0, 68]])] } };
  HATS.kapp = { name: 'Sheer cap', side: { band: [[[16, 158, 1], [0, 172], [-34, 170], [-66, 146], [-78, 106], [-66, 66], [-40, 48, 1], [-14, 62], [2, 92], [14, 126]]], lines: [[[16, 158], [6, 124], [-8, 92], [-40, 48]], [[-28, 152], [-46, 122], [-46, 86]], [[-52, 146], [-64, 116], [-60, 84]]] }, front: { band: [sym([[0, 0], [34, 4], [58, 28], [66, 66], [62, 112, 1], [54, 92], [48, 52], [30, 24], [0, 16]])] } };
  HATS.bonnet = { name: 'Bonnet', full: 1, hides: 1, side: { shapes: [[[62, 160, 1], [34, 184], [-12, 191], [-50, 178], [-76, 142], [-84, 100], [-78, 58], [-66, 20], [-40, -10, 1], [-6, 6], [22, 30, 1], [38, 60], [54, 110]]], lines: [[[14, 184], [-2, 120], [22, 30]], [[-50, 160], [-62, 104], [-46, 40]]] }, front: { shapes: [[[-34, 172, 1], [-62, 150], [-74, 104], [-68, 46], [-44, 4], [0, -16], [44, 4], [68, 46], [74, 104], [62, 150], [34, 172, 1], [46, 134], [51, 92], [45, 50], [26, 26], [0, 19], [-26, 26], [-45, 50], [-51, 92], [-46, 134]]], lines: [] } };
  HATS.coif = { name: 'Linen coif', full: 1, hides: 1, side: { shapes: [[[48, 148, 1], [30, 176], [-12, 187], [-50, 175], [-72, 140], [-77, 98], [-70, 58], [-52, 30, 1], [-20, 34], [4, -4, 1], [16, -6, 1], [10, 54], [24, 108]]], lines: [[[-12, 187], [-22, 120], [-20, 34]]] }, front: { ...HATS.bonnet.front, lines: [[[0, -16], [0, 19]]] } };
  HATS.mailcoif = { ...HATS.hoodup, name: 'Mail hood', side: { ...HATS.hoodup.side, tags: { 0: 'hat' }, lines: [], fine: [[12, 168, 6, 0], [-4, 152, 9, 0], [-14, 136, 10, 1], [-18, 120, 10, 0], [-22, 104, 10, 1], [-24, 88, 10, 0], [-24, 72, 9, 1], [-22, 56, 9, 0], [-16, 40, 9, 1], [-8, 24, 9, 0], [-2, 8, 8, 1], [2, -8, 8, 0]].map(([x, y, n, o]) => [...Array(n)].map((_, i) => [x - i * 6, y + ((i + o) % 2 ? 3 : -3)])) }, front: { ...HATS.hoodup.front, tags: { 0: 'hat' } } };
  HATS.cowl = { ...HATS.hoodup, name: 'Cloak hood', side: { ...HATS.hoodup.side, tags: { 0: 'extra' } }, front: { ...HATS.hoodup.front, tags: { 0: 'extra' } } };
  HATS.helm = { name: 'Nose guard helmet', full: 1, side: { shapes: [[[62, 122, 1], [56, 158], [28, 188], [-6, 198], [-42, 180], [-64, 144], [-68, 102, 1], [0, 112]], [[72, 126, 1], [80, 104], [74, 76, 1], [64, 80, 1], [62, 122, 1]], [[66, 118, 1], [65, 136, 1], [0, 127], [-68, 116, 1], [-70, 97, 1], [0, 107]]], lines: [[[-4, 198], [6, 160], [6, 128]]] }, front: { shapes: [sym([[0, -26], [30, -12], [54, 20], [62, 58, 1], [0, 60]]), sym([[0, 48], [7, 48, 1], [9, 96, 1], [0, 102]]), sym([[0, 40], [61, 44, 1], [63, 62, 1], [0, 59]])], lines: [[[0, -24], [0, 38]]] } };
  HATS.kettle = { name: 'Brimmed helmet', full: 1, side: { shapes: [[[56, 118, 1], [50, 158], [26, 182], [-4, 190], [-36, 176], [-56, 144], [-62, 102, 1]], [[104, 98, 1], [60, 130], [0, 122], [-62, 112], [-108, 72, 1], [-60, 92], [0, 102], [60, 108]]], lines: [[[-4, 190], [6, 156], [6, 126]]] }, front: { shapes: [sym([[0, -18], [30, -10], [50, 20], [57, 58, 1], [0, 60]]), sym([[0, 46], [58, 44], [100, 76, 1], [58, 70], [0, 70]])], lines: [[[0, -16], [0, 44]]] } };
  HATS.crown = { name: 'Crown', side: { tags: { 0: 'gold' }, band: [[[60, 118, 1], [66, 166, 1], [46, 142, 1], [30, 172, 1], [10, 140, 1], [-12, 170, 1], [-30, 134, 1], [-54, 158, 1], [-62, 104, 1], [0, 110]]], lines: [[[60, 128], [0, 120], [-61, 114]]] }, front: { tags: { 0: 'gold' }, band: [sym([[0, -8, 1], [15, 26, 1], [32, -4, 1], [43, 28, 1], [59, 6, 1], [56, 58, 1], [0, 56]])], lines: [[[-55, 48], [0, 46], [55, 48]]] } };
  HATS.pointed = { name: 'Pointed hat', full: 1, side: { tags: { 2: 'accent' }, shapes: [[[56, 118, 1], [44, 172], [18, 226], [-30, 262], [-66, 262, 1], [-44, 222], [-50, 160], [-61, 102, 1]], HATS.sunhat.side.shapes[1], [[57, 118, 1], [54, 138, 1], [0, 131], [-59, 122, 1], [-61, 104, 1], [0, 114]]], lines: [[[34, 196], [6, 204], [-20, 196]], [[-30, 262], [-26, 240], [-44, 222]]] }, front: { tags: { 2: 'accent' }, shapes: [[[-58, 60, 1], [-42, 6], [-18, -54], [8, -96], [42, -106, 1], [28, -66], [38, 0], [58, 60, 1], [0, 62]], HATS.sunhat.front.shapes[1], sym([[0, 36], [52, 34, 1], [58, 54, 1], [0, 58]])], lines: [[[-20, -46], [6, -40], [30, -52]]] } };
  HATS.feather = { name: 'Feathered cap', full: 1, side: { tags: { 2: 'accent' }, shapes: [[[70, 118, 1], [52, 152], [18, 174], [-30, 170], [-62, 140], [-68, 100, 1], [0, 112]], [[112, 106, 1], [64, 136], [0, 130], [-70, 124, 1], [-76, 94, 1], [0, 104], [60, 112]], [[2, 122, 1], [-40, 146], [-92, 206], [-108, 232, 1], [-104, 186], [-66, 136], [-14, 112, 1]]], lines: [[[-8, 118], [-58, 152], [-100, 214]]] }, front: { tags: { 2: 'accent' }, shapes: [sym([[0, 2], [32, 6], [54, 28], [60, 58, 1], [0, 60]]), sym([[0, 38], [60, 36, 1], [66, 62, 1], [0, 72]]), [[48, 58, 1], [60, 20], [84, -30], [104, -50, 1], [102, -10], [84, 34], [62, 60, 1]]], lines: [[[55, 56], [74, 8], [98, -38]]] } };
  HATS.veil = { name: 'Veil', full: 1, hides: 1, side: { shapes: [[[46, 150, 1], [28, 177], [-12, 189], [-52, 176], [-76, 138], [-88, 76], [-94, 0], [-98, -70, 1], [-56, -62], [-18, -72, 1], [-20, 0], [-14, 66], [12, 116]]], lines: [[[-40, 164], [-60, 100], [-64, 10], [-70, -50]], [[-10, 150], [-38, 80], [-42, -10]]] }, front: { shapes: [[[-52, 206, 1], [-78, 190], [-78, 110], [-68, 46], [-44, 4], [0, -16], [44, 4], [68, 46], [78, 110], [78, 190], [52, 206, 1], [50, 134], [51, 92], [45, 50], [26, 26], [0, 19], [-26, 26], [-45, 50], [-51, 92], [-50, 134]]], lines: [[[-64, 190], [-64, 120]], [[64, 190], [64, 120]]] } };
  const RIM = x => 104 + x * .16;   // how high every hat's rim sits on the head, x forward
  const press = ([x, y, k]) => { const r = RIM(x) + 3; return y > r ? [Math.max(-62, Math.min(58, x)), r + (y - r) * .1, k] : [x, y, k]; };
  const pressF = ([x, y, k]) => y < 60 ? [Math.max(-56, Math.min(56, x)), 60 - (60 - y) * .1, k] : [x, y, k];
  const HAIR0 = { man: 'short', woman: 'bob' };   // what each wears until something is picked

  function tail(t, start, p, clear, lean) {
    const fl = p.flow || 0, sa = p.sa === undefined ? 1 : p.sa, sb = p.sb || 0, c = sa * sa - sb * sb, s = 2 * sa * sb, N = t.kind === 'bubble' ? 24 : 14, mid = [start], out = t.out - lean;
    let q = start;
    const hang = 5 + 46 * Math.min(1.3, fl);
    for (let i = 1; i <= N; i++) {
      const u = i / N, a = (hang + (out - hang) * Math.exp(-u * 7) + fl * 26 * u * (s * Math.cos(u * 3) - c * Math.sin(u * 3))) * RAD;
      q = [q[0] - Math.sin(a) * t.len / N, q[1] + Math.cos(a) * t.len / N];
      mid.push(clear ? [Math.min(q[0], q[0] + (Math.min(q[0], clear(q[1]) - t.w * .62) - q[0]) * Math.min(1, u * 3)), q[1]] : q);
    }
    for (let k = 0; k < 6; k++) { const c = mid.map(v => v.slice()); for (let i = 1; i < N; i++) mid[i][0] = (c[i - 1][0] + 2 * c[i][0] + c[i + 1][0]) / 4; }
    return strand(mid, t.w, t.kind);
  }
  function strand(mid, w, kind) {
    const N = mid.length - 1, nor = mid.map((_, i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; });
    const wide = u => kind === 'scarf' ? w : kind === 'bubble' ? w * (.3 + .7 * Math.abs(Math.sin(u * 4 * Math.PI)) ** .7) * (1 - .35 * u) : kind === 'braid' ? w * (1 - .35 * u) : kind === 'puff' ? w * Math.min(1, .3 + u * 3.2) * (u > .75 ? Math.sqrt(Math.max(0, 1 - ((u - .75) / .25) ** 2)) * .8 + .2 : 1) : w * (.38 + .62 * Math.sin(Math.min(1, u * 2.4) * Math.PI / 2)) * (1 - Math.max(0, (u - .45) / .55) ** 1.7 * .96);
    const side = (k, i) => { const h = wide(i / N) * k; return [mid[i][0] + nor[i][0] * h, mid[i][1] + nor[i][1] * h]; };
    const ids = mid.map((_, i) => i), steps = [];
    if (kind === 'braid') {
      const M = 7, at = (u, k) => { const f = Math.min(.999, u) * N, i = Math.floor(f), a = side(k, i), b = side(k, i + 1); return [a[0] + (b[0] - a[0]) * (f - i), a[1] + (b[1] - a[1]) * (f - i)]; }, L = [], R = [], X = [], end = .86;
      for (let j = 0; j < M; j++) { const u = end * j / M, v = end * (j + .5) / M, z = end * (j + 1) / M; L.push([...at(u, .72), 1], at(v, 1.08)); R.push([...at(u, -.72), 1], at(v, -1.08)); X.push([at(u, j % 2 ? .72 : -.72), at((u + v) / 2, j % 2 ? .1 : -.1), at(z, j % 2 ? -.72 : .72)]); }
      steps.push({ part: 'hair', near: true, shapes: [[[[...at(end, .3), 1], at(.93, .95), [...at(1, .2), 1], at(.93, -.95), [...at(end, -.3), 1]], 'hair']] });
      steps.push({ part: 'hair', near: true, shapes: [[[...L, [...at(end, .4), 1], [...at(end, -.4), 1], ...R.reverse()], 'hair']], lines: X });
      return steps;
    }
    if (kind === 'scarf') {   // a flat band with a fringe
      const a = side(1, N), b = side(-1, N), v = [mid[N][0] - mid[N - 1][0], mid[N][1] - mid[N - 1][1]], n = 12 / (Math.hypot(...v) || 1), f = N - 2;
      return [{ part: 'scarf', near: true, shapes: [[[...ids.map(i => i % N ? side(1, i) : [...side(1, i), 1]), ...ids.slice().reverse().map(i => i % N ? side(-1, i) : [...side(-1, i), 1])], 'extra']], lines: [[side(1, f), side(-1, f)], ...[.12, .37, .63, .88].map(k => { const q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return [q, [q[0] + v[0] * n, q[1] + v[1] * n]]; })] }];
    }
    const edge = kind === 'puff' ? puff([...ids.map(i => side(1, i)), ...ids.slice().reverse().map(i => side(-1, i))], 15, w * .17) : [...ids.slice(0, N).map(i => side(1, i)), [...mid[N], 1], ...ids.slice(0, N).reverse().map(i => side(-1, i))];
    const inner = kind === 'bubble' ? [6, 12, 18].map(i => [side(1, i), side(-1, i)]) : kind === 'puff' ? [.32, .56, .78].map((u, j) => { const i = Math.round(u * N), c = side(j % 2 ? .35 : -.3, i), r = w * .2; return [[c[0] + r, c[1]], [c[0], c[1] - r], [c[0] - r, c[1]], [c[0] - r * .2, c[1] + r * .8]]; }) : [[.35, 1, 11], [-.3, 3, 9]].map(([k, a, b]) => ids.slice(a, b).map(i => side(k, i)));
    steps.push({ part: 'hair', near: true, shapes: [[edge, 'hair']], lines: inner });
    const a = side(1.25, 0), b = side(-1.25, 0), d = [nor[0][1] * -9, nor[0][0] * 9];   // the hair tie
    steps.push({ part: 'tie', near: true, shapes: [[[[...a, 1], [...b, 1], [b[0] + d[0], b[1] + d[1], 1], [a[0] + d[0], a[1] + d[1], 1]], 'tie']] });
    return steps;
  }
  function hairdo(view, wear, who, put, sway = q => q) {
    const hat = HATS[wear.hat] || HATS.none, H = hat.hides ? HAIRS.bald : HAIRS[wear.hair] || HAIRS[HAIR0[who]], h = H[view] || {}, r = { under: [], sides: [], on: [], last: [], hats: [], style: H, hat };
    const flat = !hat.full ? q => q : view === 'side' ? press : pressF, P = l => put(sway(l.map(flat)));
    const step = (shape, lines, part = 'hair', tag = part) => ({ part, near: true, shapes: (Array.isArray(shape[0][0]) ? shape : [shape]).map(q => [part === 'hair' ? P(q) : put(q), tag]), lines: (lines || []).map(part === 'hair' ? P : put) });
    if (h.back) r.under.push(step(h.back, h.backLines));
    if (h.tie && !hat.full) r.on.push(step([h.tie], [], 'tie'));
    if (h.bun && !hat.full) r.on.push(step([h.bun], h.bunLines));
    if (h.knob) r.on.push(step([h.knob], h.knobLines));
    const main = H.last ? r.last : r.on;
    const dots = (h.dots || []).filter(([x, y]) => !hat.full || (view === 'side' ? y < RIM(x) : y > 62)).map(([x, y]) => [[x, y], [x + 1.5, y + (view === 'side' ? 4 : -4)]]);
    if (h.cap) main.push(step(h.cap2 ? [h.cap, h.cap2] : [h.cap], hat.full ? (h.lines || []).filter(l => l.some(([x, y]) => view === 'side' ? y < RIM(x) - 6 : y > 74)) : h.lines));
    if (dots.length) main.push({ part: 'hair', near: true, shapes: [], fine: [{ lines: dots.map(put) }] });
    if (view === 'side' && (!H.last || H === HAIRS.mullet || H === HAIRS.mane)) main.push({ part: 'ear', near: true, shapes: [], fill: [put(EAR.shape), 'skin'], lines: [put(EAR.line)] });
    if (h.over) r.sides.push(step(h.over2 ? [h.over, h.over2] : [h.over], h.overLines));
    for (const b of [h.braid, h.braid2]) if (b) r.sides.push(...strand(put(b), 13, 'braid'));
    const g = hat[view], top = r.hats;
    if (g) {
      for (const q of g.pre || []) top.push(step([q], [], 'hat', 'trim'));
      (g.shapes || g.band).forEach((q, i, a) => top.push({ ...step([q], i === a.length - 1 ? g.lines : [], 'hat', (g.tags || {})[i] || ((g.trim || []).includes(i) ? 'trim' : 'hat')), fine: i === a.length - 1 ? [{ lines: [...(g.ribs || []).map(([a, b, c, d]) => put([[a, b], [c, d]])), ...(g.fine || []).map(put)] }] : [] }));
    }
    return r;
  }

  const SLIDERS = {
    height: { name: 'Height', g: 'body', real: [-60, 60], ends: ['Short', 'Tall'] }, weight: { name: 'Weight', g: 'body', real: [-60, 70], ends: ['Thin', 'Heavy'] },
    muscle: { name: 'Muscle', g: 'body', real: [-50, 60], ends: ['Slight', 'Strong'] }, shoulders: { name: 'Shoulders', g: 'body', real: [-50, 50], ends: ['Narrow', 'Broad'] },
    belly: { name: 'Belly', g: 'body', real: [-40, 70], ends: ['Flat', 'Round'] }, hips: { name: 'Hips', g: 'body', real: [-50, 60], ends: ['Narrow', 'Wide'] },
    bust: { name: 'Bust', g: 'body', real: [-100, 100], ends: ['Flat', 'Full'], see: 'side', who: 'woman' },
    chest: { name: 'Bust', g: 'body', real: [-100, 30], ends: ['Flat', 'Full'], see: 'side', who: 'man' },   // his own number, so switching person never carries hers over
    arms: { name: 'Arms', g: 'body', real: [-50, 50], ends: ['Thin', 'Thick'] }, legs: { name: 'Legs', g: 'body', real: [-50, 50], ends: ['Thin', 'Thick'] },
    head: { name: 'Head size', g: 'face', real: [-40, 40], ends: ['Small', 'Large'] }, headwide: { name: 'Head width', g: 'face', real: [-50, 50], ends: ['Narrow', 'Wide'], see: 'front' },
    headlong: { name: 'Head length', g: 'face', real: [-50, 50], ends: ['Short', 'Long'] }, neck: { name: 'Neck', g: 'face', real: [-50, 50], ends: ['Thin', 'Thick'] },
    forehead: { name: 'Forehead', g: 'face', real: [-60, 60], ends: ['Sloped', 'Full'] }, brow: { name: 'Brow', g: 'face', real: [-50, 60], ends: ['Flat', 'Heavy'], see: 'side' },
    nose: { name: 'Nose', g: 'face', real: [-60, 60], ends: ['Small', 'Long'], see: 'side' }, cheeks: { name: 'Cheeks', g: 'face', real: [-60, 60], ends: ['Hollow', 'Full'], see: 'front' },
    jaw: { name: 'Jaw', g: 'face', real: [-60, 60], ends: ['Narrow', 'Square'] }, chin: { name: 'Chin', g: 'face', real: [-60, 60], ends: ['Short', 'Long'] },
  };
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, hump = (y, at, w) => Math.exp(-(((y - at) / w) ** 2)), dome = (y, at, w) => Math.exp(-(Math.abs((y - at) / w) ** 2.6));
  const knots = (l, y) => { if (y <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (y <= l[i][0]) return l[i - 1][1] + (l[i][1] - l[i - 1][1]) * ease((y - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return l[l.length - 1][1]; };
  const denser = l => l.flatMap((q, i) => { if (i === l.length - 1) return [q]; const [a, b, c, d] = pieces(l)[i]; return [q, ...[.25, .5, .75].map(t => { const u = 1 - t, f = j => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j]; return [f(0), f(1)]; })]; });
  const edgeAt = (l, y) => { if (y <= l[0][1]) return l[0][0]; for (let i = 1; i < l.length; i++) if (y <= l[i][1]) return l[i - 1][0] + (l[i][0] - l[i - 1][0]) * (y - l[i - 1][1]) / (l[i][1] - l[i - 1][1] || 1); return l[l.length - 1][0]; };
  const moved = (v, f) => { if (Array.isArray(v)) { if (typeof v[0] === 'number') { const q = f(v[0], v[1]); if (v[2]) q.push(1); return q; } return v.map(q => moved(q, f)); } if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = moved(v[k], f); return o; } return v; };
  const NOSES = {
    straight: { name: 'Straight' }, button: { name: 'Button', at: [[60, 89], [64, 83], [71, 81], [72, 75], [63, 71, 1]] }, upturned: { name: 'Upturned', at: [[60, 90], [64, 85], [73, 84, 1], [72, 79], [63, 72, 1]] },
    round: { name: 'Round', at: [[63, 88], [68, 84], [76, 81], [76, 74], [70, 71], [63, 71, 1]] }, flat: { name: 'Flat', at: [[59, 88], [62, 82], [68, 78], [67, 73], [62, 71, 1]] }, pointed: { name: 'Pointed', at: [[80, 77, 1], [63, 72, 1]] },
    roman: { name: 'Roman', at: [[66, 92], [70, 87], [75, 77, 1], [63, 72, 1]] }, hooked: { name: 'Hooked', at: [[67, 91], [74, 83], [76, 74], [73, 69, 1], [63, 72, 1]] },
  };
  const nosed = (head, id) => { const N = NOSES[id]; if (!N || !N.at) return head; const i = head.findIndex(q => q[0] > 56 && q[1] < 98 && q[1] > 90 && q[2]), a = head[i], z = head[i + 2]; return [...head.slice(0, i + 1), ...N.at.map(([x, y, k]) => [x + a[0] - 59, z[1] + (y - 72) * (a[1] - z[1]) / 22, k]), ...head.slice(i + 3)]; };
  const profile = id => pieces(nosed(HEAD, id).filter((q, i, l) => q[1] > 24 && q[1] < 126 && i >= l.findIndex(p => p[0] > 50)), false).map(([a, b, c, d], i) => { const f = q => (q[0] - .5).toFixed(1) + ' ' + ((126 - q[1]) * .58 - 1).toFixed(1); return (i ? '' : 'M' + f(a)) + 'C' + f(b) + ' ' + f(c) + ' ' + f(d); }).join('');
  const HIS = -.45;
  function build(body, who, wear = PLAIN) {
    if (who === 'man') body = body || {}; else if (!body || !(NOSES[body.noseshape] || {}).at && !Object.keys(SLIDERS).some(k => body[k])) return null;
    const v = k => (body[k] || 0) / 100, w = v('weight'), fat = Math.max(0, w), thin = Math.min(0, w), mu = v('muscle'), sh = v('shoulders'), be = v('belly'), hi = v('hips'), ar = v('arms'), le = v('legs'), up = Math.max(0, mu), bust = who === 'woman' ? v('bust') : HIS + v('chest') * (v('chest') > 0 ? 1 - HIS : 1 + HIS);
    const tall = 1 + .22 * v('height'), head = (1 + .24 * v('head')) * (1 - .45 * (tall - 1)), wideHead = 1 + .2 * v('headwide'), jaw = .2 * v('jaw') + .1 * fat + .04 * thin;
    const neck = Math.min(1 + .22 * v('neck') + .14 * fat + .06 * thin + .14 * mu, head * wideHead * (1 + jaw) * 1.05);
    const arm = 1 + .3 * fat + .24 * thin + .16 * mu + .24 * ar, thigh = 1 + .3 * fat + .2 * thin + .06 * mu + .22 * le;
    const loose = PANTS[wear.bottom] && !wear.dress && !PANTS[wear.bottom].snug, long = !wear.dress && (TOPS[wear.top] || {}).long, swell = (y, a, m, w, leg) => m * ((leg ? loose : long) ? .4 : 1) * mu * hump(y, a, w);
    const at = (joint, past, f) => Object.assign(f, { joint, past });
    const o = { v, her: who === 'woman', fat, thin, mu, up, bust, swell, nose: body.noseshape, sh, be, hi, tall, head, wideHead, jaw, neck, long: 1 + .16 * v('headlong'), arm: Math.max(.6, arm), thigh: Math.max(.62, thigh),
      upper: at(170, 1, y => knots([[0, .5 + .5 * arm], [90, arm], [170, 1 + (arm - 1) * (arm < 1 ? 1 : .8)]], y) + swell(y, 92, .26, 48)), fore: at(0, -1, y => knots([[0, 1 + (arm - 1) * (arm < 1 ? 1 : .8)], [120, 1 + (arm - 1) * .35]], y) + swell(y, 40, .2, 38)),
      thighs: at(LEN.thigh, 1, y => knots([[0, thigh], [120, thigh], [235, 1 + (thigh - 1) * (thigh < 1 ? .95 : .7)]], y) + swell(y, 105, .16, 66, 1) + .07 * hi * (1 - ease((y - 20) / 190))), shins: at(0, -1, y => knots([[0, 1 + (thigh - 1) * (thigh < 1 ? .95 : .7)], [90, 1 + (thigh - 1) * .75], [205, 1 + (thigh - 1) * .12]], y) + swell(y, 72, .2, 46, 1)) };
    if (hi) o.thighs.back = u => SEAT * hi * ease((u + 24) / 36) * (1 - ease((u - 48) / 187));
    return o;
  }
  const SEAT = 17;
  const sag = (y, up = 76) => y > 64 ? Math.exp(-(((y - 64) / up) ** 2)) : Math.exp(-(((64 - y) / 38) ** 2.5));
  const torsoSide = b => (x, y) => {
    const waist = 1 + .22 * b.fat + .18 * b.thin - .05 * b.up, hip = 1 + .2 * b.fat + .14 * b.thin + .06 * b.hi, chest = 1 + .14 * b.fat + .1 * b.thin + (b.her && x > 0 ? 0 : .14) * b.mu + .03 * b.sh;
    const r = x * knots([[-40, hip], [10, hip], [62, waist], [170, chest], [228, chest], [286, b.neck]], y), own = (b.be > 0 ? 38 : 14) * b.be, big = 42 * b.fat + 7 * b.thin;
    const belly = (out, up) => out * (out > 0 ? sag(y, up) : dome(y, 86, y > 86 ? 64 : 68)), seat = SEAT * b.hi * (1 - ease((y + 16) / 72)) * ease((y + 74) / 60);
    return x > 0 ? r + (belly(big, 76) + belly(own, 62) + (b.her ? 3 * b.mu * hump(y, 218, 30) : 9 * b.mu * hump(y, 196, 38)) + (b.bust > 0 ? 16 : 12) * b.bust * dome(y, 172, y > 172 ? 50 : 42)) * ease(x / 55) : r - ((9 * b.fat + 4 * b.thin) * hump(y, -8, 42) + seat) * ease(-x / 45);
  };
  const headSide = b => (x, y) => {
    const v = b.v, f = ease((x - 18) / 30), n = 1 - ease((y - 18) / 36);
    x += f * (9 * v('forehead') * ease((y - 104) / 34) + 7 * v('brow') * hump(y, 105, 9) + (v('nose') > 0 ? 13 : 8) * v('nose') * hump(y, 79, 9) * ease((x - 46) / 14) + (9 * v('chin') + 3 * v('jaw')) * hump(y, 34, 13));
    y -= ease((x + 6) / 24) * hump(y, 27, 15) * (6 * v('jaw') + 6 * b.fat + 4 * v('chin') * f);
    const t = ease((y - 8) / 24), near = 1 - ease((Math.abs(x) - 34) / 26);
    return [x * (1 + (b.head - 1) * t) * (1 + (b.neck / (1 + (b.head - 1) * t) - 1) * n * near), y > 20 ? 20 + (y - 20) * b.head * b.long : y];
  };
  function frontMap(b, who) {
    const F = FRONTS[who], v = b.v, J = who === 'man' ? 161 : 191, ny = F.shirt[0][1], A = F.arm, mid = [], half = [], outer = A.slice(0, 9), inner = A.slice(10).reverse(), side = [F.pit[2], F.pit[1], F.pit[0], ...F.shirt.slice(8), ...F.shorts.slice(2, 5)];
    const y0 = inner[0][1]; for (let y = y0; y <= 590; y += 20) { const a = edgeAt(outer, y), c = edgeAt(inner, y); mid.push([(a + c) / 2, y]); half.push([(a - c) / 2, y]); }
    const chest = 1 + .18 * b.fat + .13 * b.thin + .07 * b.mu + .09 * b.up + .1 * b.sh, waist = 1 + .48 * b.fat + .2 * b.thin + .05 * Math.min(0, b.mu) - .07 * b.up + (b.be > 0 ? .24 : .12) * b.be, ribs = (chest + waist) / 2 + (b.be > 0 ? .05 : .02) * b.be, hip = 1 + .27 * b.fat + .13 * b.thin + .16 * b.hi;
    const wide = y => knots([[ny + 90, chest], [ny + 140, ribs], [ny + 190, waist], [445, waist], [525, hip], [600, hip]], y), push = edgeAt(mid, y0) * (.08 * b.fat + .09 * b.thin + .1 * b.mu + .06 * b.up + (b.sh > 0 ? .15 : .1) * b.sh) + edgeAt(half, y0) * (b.arm - 1) * .5;
    const thick = y => knots([[y0, b.arm], [400, 1 + (b.arm - 1) * .8], [500, 1 + (b.arm - 1) * .35], [560, 1]], y) + b.swell(y, y0 + 78, .24, 50) + b.swell(y, y0 + 160, .15, 36), hang = y => Math.max(0, Math.min(1, (y - y0) / 230));
    let lean = 0; for (let y = y0 + 50; y <= 580; y += 10) lean = Math.max(lean, (edgeAt(side, y) * wide(y) - 5 - (edgeAt(mid, y) + push - edgeAt(half, y) * thick(y))) / hang(y) - Math.max(0, edgeAt(side, y) - 5 - edgeAt(mid, y) + edgeAt(half, y)) / hang(y));
    const leg = y => knots([[560, b.thigh], [690, 1 + (b.thigh - 1) * .75], [770, 1 + (b.thigh - 1) * .75], [900, 1]], y) + b.swell(y, 610, .12, 60, 1) + b.swell(y, 780, .13, 48, 1), legs = (x, y) => { const e = edgeAt(F.leg.slice(0, 8), y); return x < 5 ? x : 5 + (Math.min(x, e) - 5) * leg(y) + Math.max(0, x - e); };
    const trunk = (x, y, arms) => {
      const k = Math.max(ease((y - ny) / 40), ease((x - 42) / 30)), w = b.neck + (wide(y) - b.neck) * k, e = edgeAt(side, y), a = edgeAt(mid, y), h = Math.max(1, edgeAt(half, y)), t = thick(y), c = a + push + Math.max(0, lean) * hang(y), i = Math.max(e + .5, a - h);
      if (y > 500) {
        const q = ease((y - 500) / 22), hips = x <= e ? x * w : e * w + x - e, own = arms ? x < a - h - 14 ? x * w : c + (x - a) * t : hips; if (q === 1) return own;
        return own * q + trunk(x, 500, arms) * (1 - q);
      }
      if (x <= e) return x * w;
      if (x < i) return e * w + (c - (a - i) * t - e * w) * (x - e) / (i - e);
      return x <= a + h ? c + (x - a) * t : c + h * t + x - a - h;
    };
    return arms => (X, Y) => {
      const s = X < 0 ? -1 : 1, x = Math.abs(X); let y = Y + 976, r;
      if (y < J + 24) {
        const up = J - y, face = 1 + (b.jaw + .03 * v('chin')) * hump(up, 16, 24) + ((v('cheeks') > 0 ? .13 : .09) * v('cheeks') + .09 * b.fat + .05 * b.thin) * hump(up, 44, 25) + .07 * v('forehead') * ease((up - 78) / 30), k = ease((y - J) / 24);
        r = x * b.head * b.wideHead * face * (1 - k) + trunk(x, y, arms) * k;
        y += (9 * v('chin') + 3 * b.fat) * ease((34 - up) / 34) * (1 - ease((y - J) / 20)) * (1 - ease((x - 14) / 36));
        if (y < J) y = J - (J - y) * b.head * b.long;
      } else { const k = arms ? 0 : ease((y - 600) / 50); r = k < 1 ? trunk(x, y, arms) * (1 - k) : 0; if (k) r += legs(x, y) * k; }
      return [s * r * b.tall, (y - 976) * b.tall];
    };
  }
  const STAND = { hip: -507, knee: -272, ankle: -54 }, DRAWN = { knee: -238, ankle: -60 }, soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  function armsOf(q, back) {
    const l = [q.nearArm, q.farArm].map(({ upper: a, elbow: e }) => {
      const f = (a + e) * RAD, up = soft((a - 40) / 80), out = 7 + 150 * up, inn = Math.sin(f) * (Math.sin(f) > 0 ? .22 + .36 * Math.max(0, Math.min(1, e / 90)) : .12), c = Math.cos(f);
      return { arm: [out, (out + Math.atan2(inn, c) / RAD) * (1 - up) - 12 * up, Math.max(.6, Math.hypot(inn, c)), Math.max(up > .2 ? .8 : .62, Math.abs(Math.cos(a * RAD)))], under: back ? Math.sin(f) > .45 : a < -26 };
    });
    if (back) l.reverse(); return { arms: l.map(k => k.arm), under: l.map(k => k.under) };
  }
  function inPose(q, back, who, tall) {
    const see = back ? -1 : 1, ny = FRONTS[who].shirt[0][1] - 976, chest = Math.max(.72, Math.cos((q.lean || 0) * RAD)), dy = q.y - STAND.hip, wide = Math.sin((q.splay || 0) * RAD), wc = Math.cos((q.splay || 0) * RAD);   // splay: degrees each leg is out to its side
    const legs = [q.nearLeg, q.farLeg].map(L => {
      const a = L.thigh * RAD, b = (L.thigh - L.knee) * RAD, k = q.y + Math.max(30, LEN.thigh * Math.cos(a) * wc), n = k + LEN.shin * Math.cos(b) * wc, zk = LEN.thigh * Math.sin(a), za = zk + LEN.shin * Math.sin(b), low = n + shoeDrop(L);
      const knee = k + DRAWN.knee - STAND.knee + zk * .1 * see, ankle = Math.max(knee + 36, n + DRAWN.ankle - STAND.ankle + za * .1 * see), sole = Math.max(ankle + 30, low + za * .1 * see);
      return { knee, ankle, sole, reach: low, zk: zk * see, za: za * see, bent: 1 - Math.cos(a) };
    });
    const sway = 8 * Math.tanh((legs[0].reach - legs[1].reach) / 50) * (back ? 1 : -1), side = s => legs[(s < 0) !== back ? 0 : 1], inset = 6 + 8 * soft(((q.nearArm || {}).elbow - 40) / 40) * (q.hand === 'fist' ? 1 : 0);
    const legY = (L, y) => { const P = [[STAND.hip, q.y], [DRAWN.knee, L.knee], [DRAWN.ankle, L.ankle], [0, L.sole]]; let i = 0; while (i < 2 && y > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); };
    const top = (x, y) => [x + sway * (y < ny ? .5 : 1 - .5 * (y - STAND.hip) / (ny - STAND.hip)), y < ny ? ny + (y - ny) + (q.y + (ny - STAND.hip) * chest - ny) : q.y + (y - STAND.hip) * chest];
    const limb = (s, x, y) => { const L = side(s), d = Math.min(1, (y - STAND.hip) / -STAND.hip), z = y < DRAWN.knee ? L.zk * (y - STAND.hip) / (DRAWN.knee - STAND.hip) : L.zk + (L.za - L.zk) * Math.min(1, (y - DRAWN.knee) / (DRAWN.ankle - DRAWN.knee)), c = 38 * s;
      return [c + (x - c) * (1 + z * .0005) + s * (-inset * soft(d) + 16 * L.bent * Math.sin(Math.PI * Math.min(1, d * .95))) + sway * (1 - d) + s * wide * (LEN.thigh + LEN.shin) * d, legY(L, y)]; };
    const between = (x, y, w) => { const a = limb(-1, x, y), b = limb(1, x, y), k = Math.max(0, Math.min(1, .5 + x / w / 2)), e = soft(k); return [(x + sway * Math.max(0, 1 + (y - STAND.hip) / STAND.hip)) * 1, a[1] + (b[1] - a[1]) * e]; };
    const at = (zone, s) => (X, Y) => {
      const x = X / tall, y = Y / tall; let r;
      if (y <= STAND.hip) r = top(x, y);
      else if (zone === 'leg') { const l = limb(s || (x < 0 ? -1 : 1), x, y), k = s ? 1 : Math.max(soft(Math.abs(x) / 34), soft((y + 412) / 40)); if (k < 1) { const m = between(x, y, 60); r = [m[0] + (l[0] - m[0]) * k, m[1] + (l[1] - m[1]) * k]; } else r = l; }
      else { r = between(x, y, 200); const d = (y - STAND.hip) / 400; r[0] += (q.sb || 0) * 9 * (q.flow || 0) * d * d * 2.5; }
      return [r[0] * tall, r[1] * tall];
    };
    return st => {
      if (st.posed) { const f = at(''), a = [st.root[0], st.root[1]], b = f(...a), o = moved({ ...st, within: null }, (x, y) => [x + b[0] - a[0], y + b[1] - a[1]]); if (st.within) o.within = moved(st.within, f); return o; }
      if (st.part === 'hair' && q.flow) { const f = at(''), h = (ny - 30) * tall; return moved(st, (x, y) => { const v = f(x, y); v[0] += (q.sb || 0) * 11 * Math.min(1, q.flow) * soft((y - h) / 90); return v; }); }
      return moved(st, at(st.zone, st.s));
    };
  }
  function front(p = {}, who = 'man', wear, body) {
    if (!p.pose) return frontIn(p, who, wear, body);
    const b = build(body, who, wear);
    return frontIn({ ...armsOf(p.pose, !!p.back), breath: p.pose.breath, ...p }, who, wear, body).map(inPose(p.pose, !!p.back, who, b ? b.tall : 1));
  }
  const frontIn = (p, who = 'man', wear, body) => { const b = build(body, who, wear); if (!b || !body || !Object.keys(SLIDERS).some(k => body[k])) return frontAs(p, who, wear); const map = frontMap(b, who), body_ = map(false), arms = map(true), out = frontAs(p, who, wear, { body: body_, arms }); return out.map(q => q.posed ? q : moved(q, ['arm', 'mitten', 'body'].includes(q.part) ? arms : body_)); };
  const side = (p, who, wear, body) => { const b = build(body, who, wear), out = sideAs(p, who, wear, b); return b && b.tall !== 1 ? moved(out, (x, y) => [x * b.tall, y * b.tall]) : out; };

  function sideAs(p, who = 'man', wear = PLAIN, S = null) {
    const B = BODIES[who], D = DRESSES[wear.dress], T = D ? TOPS.tee : TOPS[wear.top], topName = D ? wear.dress : wear.top, pantsOn = !D && PANTS[wear.bottom], K = D || SKIRTS[wear.bottom], short = !D && SHORTS[wear.bottom], X = EXTRAS[wear.extra] || EXTRAS.none, tall = pantsOn && (SHOES[wear.shoes] || {}).over, high = (SHOES[wear.shoes] || {}).tuck || 0, rank = T.rank && RANKS[wear.rank] || RANKS.none;
    const body_ = S, bare = !!D || !!T.bare, cut = D ? D.cut : T.bare, tag = D ? 'dress' : 'shirt', armTag = T.vest ? T.under : 'shirt', slim = who === 'man' ? 1 : .84, sw = slim * T.sleeve, bw = who === 'man' ? 1 : .86;
    const hip = [p.x || 0, p.y], out = [];
    const pelvis = frame(hip, 180 - (p.tilt || 0)), up = f => (x, y) => f(-x, y);
    const P0 = up(pelvis), wx = S ? torsoSide(S) : x => x, P = (x, y) => P0(wx(x, y), y), waist = P(0, 62), C0 = up(frame(waist, 180 - (p.lean || 0))), nf = S ? 1 + (S.neck - 1) * .8 : 1;
    const C = (x, y) => C0(wx(x, y), (y - 62) * B.rise);
    const W = (x, y) => mid(P(x, y), C(x, y), S ? ease((y - 40) / 44) : 1);   // the front round the waist, where the chest turns into the hips: a belly bends smoothly there
    const at = f => ([x, y, k]) => { const q = f(x, y); if (k) q.push(1); return q; };
    const Cs = l => l.map(([x, y, k]) => at(C)([x * bw, y, k])), Ps = l => l.map(([x, y, k]) => at(P)([x * bw, y, k]));
    const br = p.breath || 0;
    const shoulder = C(B.shoulder[0], B.shoulder[1] + br * 2);
    const leg = (L, near) => {
      const F = frame([hip[0], hip[1]], L.thigh, body_ && body_.thighs, L.tl), K = F(0, LEN.thigh), S = frame(K, L.thigh - L.knee, body_ && body_.shins, L.sl), A = S(0, LEN.shin);
      const foot = shoeAt(L, A), sx = who === 'man' ? 1 : .92, fit = q => q.map(([x, y, k]) => foot([x * sx, y, k])), lw = who === 'man' ? 1 : .88;
      const thigh = F.all(B.thigh), shin = S.all(B.shin), Sw = q => S.all(q.map(([x, y, k]) => [x * lw, y, k]));
      const skin = [[thigh, 'skin'], [shin, 'skin']];
      const kind = wear.shoes, hidden = pantsOn && !pantsOn.snug, shoe = (shapes, lines = []) => out.push({ part: 'shoe', near, shapes: shapes.map(q => [q, 'shoe']), lines });
      if (kind === 'sandals' || kind === 'flats' || kind === 'flipflops') skin.push([fit(BARE), 'skin']);
      if (kind === 'barefoot') skin.push([fit(BARE.map(([x, y]) => [x, y > 30 ? y + 8 : y])), 'skin']);
      if (kind === 'heels') skin.push([fit(ARCH), 'skin']);
      out.push({ part: 'leg', near, shapes: skin, lines: kind === 'barefoot' ? TOES.map(fit) : [] });
      const laces = n => [...Array(n)].map((_, i) => fit([[49 + i * 12, 1 + i * 6], [38 + i * 11, 11 + i * 6]]));
      if (kind === 'sneakers' || kind === 'dressshoes') out.push({ part: 'sock', near, clip: shin, shapes: [], area: [S.all([[60, 145, 1], [23, 152], [0, 158], [-27, 152], [-60, 145, 1], [-60, 260, 1], [60, 260, 1]]), 'sock'], lines: [S.all([[23, 152], [0, 158], [-27, 152]])] });
      if (kind === 'sneakers') shoe([B.shoe.map(foot)]);
      else if (kind === 'dressshoes') shoe([fit(DRESSY)], [fit([[-34, 45], [0, 45], [50, 48], [118, 48]]), fit([[82, 24], [87, 35], [84, 48]]), ...laces(2)]);
      else if (kind === 'hightops') shoe([...(hidden ? [] : [Sw(HIGHTOP)]), fit(SHOE)], [fit([[-34, 42], [0, 44], [60, 45], [108, 44]]), fit([[80, 20], [85, 32], [82, 44]]), ...laces(2), ...(hidden ? [] : [0, 1].map(i => Sw([[29, 186 + i * 15], [13, 190 + i * 15]])))]);
      else if (kind === 'boots') shoe([...(hidden ? [] : [Sw(BOOTLEG)]), fit(BOOT)], [fit([[-37, 43], [0, 43], [40, 46], [111, 47]]), ...(hidden ? [] : [Sw([[34, 128], [0, 134], [-39, 126]]), ...[0, 1, 2, 3].map(i => Sw([[33 - i, 146 + i * 17], [16, 150 + i * 17]]))]), fit([[49, 0], [38, 10]]), fit([[62, 6], [50, 16]])]);
      else if (kind === 'heelboots') shoe([...(hidden ? [] : [Sw(BOOTLEG)]), fit(HEELBOOT)], [fit([[-33, 32], [-8, 34], [12, 39]]), Sw([[4, 130], [2, 180], [0, 214]])]);
      else if (kind === 'heels') shoe([fit(PUMP)]);
      else if (kind === 'flats') shoe([fit(FLAT)]);
      else if (kind === 'sandals') shoe([fit(SANDAL)], [fit([[56, 47], [58, 24], [64, 14]]), fit([[72, 47], [74, 30], [80, 23]]), fit([[-29, 14], [2, 14], [36, -6]]), fit([[-30, 24], [4, 24], [42, 0]]), fit([[96, 40], [104, 40]])]);
      else if (kind === 'flipflops') shoe([fit(SANDAL)], [fit([[90, 42], [66, 20], [42, 34]]), fit([[90, 42], [74, 30], [58, 44]])]);
      const boots = [];   // tall boots go over loose trousers, so they are drawn after them
      if (kind === 'rainboots') boots.push({ part: 'shoe', near, shapes: [[Sw(WELLY), 'shoe'], [fit(BOOT.map(([x, y, k]) => [y < -20 ? x * .9 : x, y, k])), 'shoe']], lines: [Sw([[42, 114], [0, 121], [-46, 110]]), fit([[-37, 44], [0, 42], [40, 46], [111, 47]])] });
      if (kind === 'snowboots') boots.push({ part: 'shoe', near, shapes: [[Sw(WELLY.map(([x, y, k]) => [x, Math.max(y, 122), k])), 'shoe'], [fit([[-32, -24, 1], [-42, 10], [-44, 38], [-43, 56, 1], [0, 56], [70, 56], [110, 56, 1], [121, 42], [112, 18], [84, 4], [54, -8], [36, -28, 1]]), 'shoe']], lines: [fit([[-44, 38], [0, 38], [50, 40], [120, 40]]), ...[0, 1, 2].map(i => fit([[60 - i * 9, 0 - i * 14], [44 - i * 9, 8 - i * 13]]))] }, { part: 'shoe', near, shapes: [[puff(Sw([[48, 104], [50, 134], [0, 142], [-52, 132], [-52, 100], [0, 110], [48, 104]]), 15, 5), 'accent']] });
      if (kind === 'combat') boots.push({ part: 'shoe', near, shapes: [[Sw(WELLY), 'shoe'], [fit(BOOT), 'shoe']], lines: [fit([[-37, 43], [0, 43], [40, 46], [111, 47]]), ...[0, 1, 2, 3, 4, 5].map(i => Sw([[40 - i * 1.5, 116 + i * 17], [20, 121 + i * 17]])), fit([[49, 0], [36, 10]]), fit([[62, 7], [49, 17]])] });
      if (kind === 'ridingboots') boots.push({ part: 'shoe', near, shapes: [[Sw(WELLY.map(([x, y, k]) => [x, y < 130 ? y - high : y, k])), 'shoe'], [fit(BOOT), 'shoe']], lines: [fit([[-37, 45], [0, 45], [40, 48], [111, 48]]), Sw([[40, 78], [0, 85], [-46, 74]])] });
      if (!tall) out.push(...boots);
      if (L.knee > 62 && !pantsOn) out.push({ part: 'crease', near, shapes: [], lines: [S.all([[-24, 14], [-12, 0], [4, -10]])] });
      const o = { F, S, thigh, shin, boots: tall ? boots : [], shape: F.all(short && short.leg ? short.leg.map(([x, y, k]) => [x * (who === 'man' ? 1 : .97), y, k]) : B.shortleg), seam: F.all(short && short.leg ? [[-4, -30], [-10, 60], [-6, 198]] : [[-4, -30], [-10, 40], [-7, 108]]), extra: [] };
      const band = (outline, l, tagged, lines = [l]) => o.extra.push({ part: 'detail', near, shapes: [], clip: outline, area: [l, tagged], lines: lines.map(q => [...q, q[0]]) });
      if (short && short.stripe) band(o.shape, F.all([[-12, -60, 1], [6, -60, 1], [8, 230, 1], [-10, 230, 1]]), 'accent');
      if (short && short.floral) o.extra.push({ part: 'detail', near, shapes: [], fine: [{ clip: [o.shape], lines: flowered((x, y) => F(x, y), -52, 60, 10, 150) }] });
      if (short && short.mesh) o.extra.push({ part: 'detail', near, shapes: [], fine: [{ clip: [o.shape], lines: [...Array(6)].flatMap((_, r) => [-46, -28, 24, 42, 58].map(x => F.all([[x + r % 2 * 8, 22 + r * 30], [x + r % 2 * 8 + 1, 25 + r * 30]]))) }] });
      if (pantsOn) {
        o.legs = [[F.all(pantsOn.thigh.map(([x, y, k]) => [x * (y > 80 ? lw : 1), y, k])), 'pants'], [Sw(tall ? tuck(pantsOn.shin, 116 - high) : pantsOn.shin), 'pants']];
        const w = Math.min(1, L.knee / 60), fold = L.knee > 24 ? [Sw([[-37, 14], [-22, 6], [-22 + 26 * w, 4]]), Sw([[-40, 34], [-26, 26], [-24 + 16 * w, 25]])] : [];
        const Q = pantsOn, jean = Q.denim, end = Math.max(...Q.shin.map(q => q[1])), fr = Math.max(...Q.shin.filter(q => q[2]).map(q => q[0])), bk = Math.min(...Q.shin.filter(q => q[2]).map(q => q[0]));
        o.lines = Q.snug ? [] : jean ? [...fold, Sw([[fr + 2, end - 24], [0, end - 18], [bk, end - 26]])] : fold;
        if (tall && jean) o.lines.pop();
        if (Q.cuffs && !tall) o.lines.push(Sw([[22, 197], [0, 201], [-23, 197]]));
        if (Q.puffy) o.lines.push(F.all([[58, 96], [0, 106], [-62, 94]]), Sw([[60, 66], [0, 76], [-60, 64]]), ...(tall ? [] : [Sw([[60, 150], [0, 160], [-60, 148]])]));
        o.fine = [{ lines: Q.snug ? [] : jean ? [F.all([[-4, -30], [-9, 60], [-5, 150], [-3, 236]]), Sw([[-3, 0], [-5, 100], [-3, 192]]), F.all([[2, -30], [-3, 60], [1, 150], [3, 236]])] : Q.crease ? [F.all([[22, 20], [20, 120], [12, 236]].map(q => [q[0] * lw, q[1]])), Sw([[14, 0], [12, 100], [14, end - 10]])] : [] }];
        if (Q.puffy) { const cut = o.lines.splice(-(tall ? 2 : 3)); cut.forEach((l, i) => o.extra.push({ part: 'detail', near, shapes: [], clip: o.legs[i ? 1 : 0][0], lines: [l] })); }
        if (Q.camo) o.blobs = [{ clip: o.legs[0][0], shapes: camo((x, y) => F(x, y), -60, 70, -30, 262) }, { clip: o.legs[1][0], shapes: camo((x, y) => S(x, y), -50, 60, 24, 215) }];
        if (Q.reflect) for (const y of tall ? [70] : [150]) o.extra.push({ part: 'detail', near, shapes: [], clip: o.legs[1][0], area: [Sw([[-90, y, 1], [90, y + 2, 1], [90, y + 24, 1], [-90, y + 22, 1]]), 'accent'], lines: [Sw([[-90, y], [90, y + 2]]), Sw([[-90, y + 22], [90, y + 24]])] });
        if (Q.mail) o.fine = [{ clip: [o.legs[0][0]], lines: rings((x, y) => F(x, y), -72, 72, -30, 276) }, { clip: [o.legs[1][0]], lines: rings((x, y) => S(x, y), -52, 52, -30, 226) }];
        if (Q.cords) o.fine = [{ clip: [o.legs[0][0]], lines: [-48, -36, -24, -12, 0, 12, 24, 36, 48].map(x => F.all([[x, -20], [x * .95, 120], [x * .75, 235]])) }, { clip: [o.legs[1][0]], lines: [-33, -22, -11, 0, 11, 22, 33].map(x => S.all([[x, 3], [x, 110], [x, 215]])) }];
        if (Q.stripe) { const r = ribbon([...[-46, 40, 120, 190].map(y => F(-5 + y / 40, y)), ...[36, 100, 150, 197].map(y => S(0, y))], 8); o.extra.push({ part: 'detail', near, shapes: [], area: [r.shape, 'accent'], lines: r.edges }); }
        if (Q.cargo) { const p = F.all([[-34, 118, 1], [20, 116, 1], [22, 176, 1], [-31, 180, 1]]); band(o.legs[0][0], p, 'pants', [p, F.all([[-34, 118, 1], [20, 116, 1], [21, 134, 1], [-6, 142, 1], [-33, 136, 1]])]); }
        if (Q.rips) { const h = Sw([[50, -12], [30, -10], [18, 2], [22, 18], [34, 28], [50, 26]]); band(o.legs[1][0], h, 'skin'); o.extra.push({ part: 'detail', near, shapes: [], fine: [{ clip: [o.legs[1][0]], lines: [Sw([[20, 4], [40, 2]]), Sw([[20, 14], [40, 13]])] }] }); const g = F.all([[60, 96], [40, 98], [32, 106], [42, 114], [60, 114]]); band(o.legs[0][0], g, 'skin'); }
      }
      return o;
    };
    const arm = (a, near) => {
      const U = frame(shoulder, a.upper, S && S.upper, a.ul), E = U(0, B.upper), Fo = frame(E, a.upper + a.elbow, S && S.fore, a.fl), Wr = Fo(0, B.fore), H = HAND[p.hand || 'open'], hs = q => q.map(([x, y]) => [x * B.hand, y * B.hand]), Hf = frame(Wr, a.upper + a.elbow + (a.wrist || 0));
      const st = { part: 'arm', near, shapes: [[bare ? cap(U, CAP, slim, near) : U.all(B.upperArm), 'skin'], [Fo.all(B.foreArm), 'skin'], [Hf.all(hs(H.shape)), 'skin']], lines: H.lines.map(l => Hf.all(hs(l))) };
      if (near) { st.within = body; st.seams = overlap(st.shapes, torsoLine, U, bare ? q => inside(q, bodice) : () => true); }
      out.push(st);
      return { U, Fo, a, Hf };
    };
    const mitten = ({ Hf }, near) => { if (X.mitts) out.push({ part: 'mitten', near, shapes: [[Hf.all(MITT[p.hand || 'open'].map(([x, y, k]) => [x * B.hand, y * B.hand, k])), 'extra']], lines: [[[-22, -2], [0, 3], [22, -2]], p.hand === 'fist' ? [[29, 26], [14, 30], [6, 22]] : [[19, 52], [18, 40], [13, 28]]].map(l => Hf.all(l.map(([x, y]) => [x * B.hand, y * B.hand]))) }); };
    const wideU = (U, q) => U.all(q.map(([x, y, k]) => [x * sw, y, k])), us = B.upper / 170, fs = B.fore / 134;
    const cap = (U, q, w, near) => U.all(q.map(([x, y, k]) => { const v = y > 74 ? 74 + (y - 74) * (B.upper - 74) / 96 : y; return !near && y < 10 ? [x * w * .8, y < 0 ? y * .3 : y, k] : [x * w, v, k]; }));
    const sleeve = ({ U, Fo, a }, near) => {
      const st = { part: 'sleeve', near, shapes: [[cap(U, T.long ? LONGUP : T.roll ? ROLLUP : SLEEVE, sw, near), armTag]], lines: [], fine: [] }, more = [];
      const lay = (outline, l, tagged) => more.push({ part: 'detail', near, shapes: [], clip: outline, area: [l, tagged], lines: [[...l, l[0]]] });
      if (T.long) {
        const fo2 = Fo.all(LONGFORE.map(([x, y, k]) => [x * sw * (T.rib && y > 105 ? .86 : 1), y * fs, k])), Fw = q => Fo.all(q.map(([x, y]) => [x * sw, y * fs]));
        st.shapes.push([fo2, armTag]);
        if (topName === 'long' || topName === 'turtle') st.lines.push(Fw([[21, 118], [0, 121], [-21, 118]]));
        else st.lines.push(Fw([[23, 103], [0, 107], [-23, 103]]));
        if (a.elbow > 40) st.lines.push(Fw([[30, -6], [16, 0], [6, -8]]));
        if (T.plaid) st.fine.push({ clip: [st.shapes[0][0]], lines: plaid((x, y) => U(x, y), -48, 48, -40, B.upper + 14, 27) }, { clip: [fo2], lines: plaid((x, y) => Fo(x, y), -40, 40, 14, 98 * fs, 27) });
        if (T.mail) st.fine.push({ clip: [st.shapes[0][0]], lines: rings((x, y) => U(x, y), -54, 54, -34, B.upper + 14) }, { clip: [fo2], lines: rings((x, y) => Fo(x, y), -46, 46, 14, 112 * fs) });
        if (T.plate) lay(st.shapes[0][0], wideU(U, [[-70, -70, 1], [70, -70, 1], [70, 30, 1], [0, 54], [-70, 30, 1]]), 'shirt');
        if (T.stripe) { const r = ribbon([...[2, 50, 110].map(y => U(0, y)), ...[36, 70, 102 * fs].map(y => Fo(0, y))], 8); more.push({ part: 'detail', near, shapes: [], area: [r.shape, 'accent'], lines: [...r.edges, [r.edges[0][0], r.edges[1][0]]] }); }
        if (T.quilt) more.push({ part: 'detail', near, shapes: [], clip: st.shapes[0][0], lines: [24, 74, 124].map(y => wideU(U, [[60, y], [0, y + 8], [-60, y]])) }, { part: 'detail', near, shapes: [], clip: fo2, lines: [14, 60].map(y => Fw([[60, y], [0, y + 7], [-60, y]])) });
        if (T.patches) { const e = wideU(U, [[-22, 132, 1], [14, 138, 1], [10, 172, 1], [-26, 168, 1]]); lay(st.shapes[0][0], e, 'accent'); }
      }
      if (T.floral) st.fine.push({ clip: [st.shapes[0][0]], lines: flowered((x, y) => U(x, y), -34, 50, -6, 100) });
      if (T.snowy) lay(st.shapes[0][0], wideU(U, [[-70, 50, 1], [70, 50, 1], [70, 88, 1], [-70, 88, 1]]), 'accent');
      if (T.camo) st.blobs = [{ clip: st.shapes[0][0], shapes: camo((x, y) => U(x, y), -40, 50, -20, B.upper + 20) }, { clip: st.shapes[1][0], shapes: camo((x, y) => Fo(x, y), -34, 44, 26, 98 * fs) }];
      if (T.reflect) more.push({ part: 'detail', near, shapes: [], clip: st.shapes[1][0], area: [Fo.all([[-90, 52, 1], [90, 52, 1], [90, 74, 1], [-90, 74, 1]]), 'accent'], lines: [[[-90, 52], [90, 52]], [[-90, 74], [90, 74]]].map(l => Fo.all(l)) });
      if (near || !T.vest) {
        const gold = q => more.push({ part: 'rank', near, shapes: [[wideU(U, q), 'gold']] });
        if (rank.chevrons) chevrons(rank.chevrons, 1, T.long ? 62 : 36, 19).forEach(gold);
        else if (near && (rank.bars || rank.stars)) { const n = rank.bars || rank.stars; more.push({ part: 'rank', near, shapes: [[wideU(U, [[-17, 0, 1], [17, 0, 1], [17, 24 + n * 13, 1], [-17, 24 + n * 13, 1]]), 'dark']] }); for (let i = 0; i < n; i++) gold(rank.bars ? [[-10, 13 + i * 15, 1], [10, 13 + i * 15, 1], [10, 20 + i * 15, 1], [-10, 20 + i * 15, 1]] : star(0, 17 + i * 15, 9)); }
      }
      if (T.roll) st.lines.push(wideU(U, [[41, 122], [0, 129], [-42, 122]]), wideU(U, [[41, 134], [10, 139]]));
      if (topName === 'polo') st.lines.push(wideU(U, [[40, 62], [2, 69], [-39, 62]]));
      if (T.number) st.lines.push(wideU(U, [[40, 60], [2, 67], [-39, 60]]));
      if (near) { st.within = body; st.seams = overlap(st.shapes, torsoLine, U, q => { const [x, y] = U.inv(q); return T.vest ? y > -30 : y > (x > 0 ? 24 : 36); }, T.vest && Math.abs(a.upper) > 50); }
      out.push(st, ...more);
    };
    let body = null, torsoLine = null, bodice = null;   // the torso's outline, as points and traced; the dress's top, traced
    const Uf = arm(p.farArm, false);
    if (!bare) sleeve(Uf, false);
    mitten(Uf, false);
    const far = leg(p.farLeg, false);
    if (pantsOn) out.push({ part: 'pants', near: false, shapes: far.legs, lines: far.lines, fine: far.fine, blobs: far.blobs }, ...far.extra, ...far.boots);
    else if (!K) out.push({ part: 'shorts', near: false, shapes: [[far.shape, 'shorts']] }, ...far.extra);
    const near = leg(p.nearLeg, true), pel = B.pelvis.map(at(P));
    const belt = [Ps([[B.hem[0][0] / bw - 2, 15], [0, 8], [B.hem[2][0] / bw + 2, 15]])];
    if (pantsOn) {
      const Q = pantsOn, jean = Q.denim;
      out.push({ part: 'pants', near: true, shapes: [[pel, 'pants'], ...near.legs], blobs: near.blobs, lines: [...near.lines, ...(Q.snug ? [] : [Ps(jean ? [[44, 34], [38, 10], [66, 2]] : [[36, 34], [46, 8], [58, -14]])]), ...(Q.belt || Q.waist ? belt : [])],
        fine: [...near.fine, ...(jean ? [{ lines: [Ps([[-28, 14, 1], [-54, 14, 1], [-54, -20, 1], [-41, -28, 1], [-28, -20, 1], [-28, 14, 1]])] }] : [])] }, ...near.extra, ...near.boots);
    } else if (!K) out.push({ part: 'shorts', near: true, shapes: [[pel, 'shorts'], [near.shape, 'shorts']], lines: [...(short.stripe ? [] : [near.seam]), ...(short.belt ? belt : [])] }, ...near.extra);
    let skirt = null;
    if (K) {
      const a = P(B.hem[2][0] - 2, 50), z = P(B.hem[0][0] + 2, 50), legs = [near.thigh, far.thigh, pel, ...(K.over ? [near.shin, far.shin] : [])];
      const fl = K.over ? p.flow || 0 : 0, sa = p.sa || 0, sb = p.sb || 0, loose = Math.min(1, fl / .35);
      const f = drape(a, reachOut(legs, a[1], a[0], K.skirt, 1), K.skirt, K.flare), g = drape([0, z[1]], reachOut(legs, z[1], z[0], K.skirt, -1), K.skirt, K.flare).map(([x, y]) => [z[0] - x, y]);
      if (fl) for (let i = 1, q = z; i <= 12; i++) {
        const u = i / 12, bend = ((7 + 30 * fl) * (1.3 - .6 * u) + 11 * fl * u * (Math.sin(u * 6) * sa - Math.cos(u * 6) * sb)) * RAD;
        q = [q[0] - Math.sin(bend) * K.skirt / 12, q[1] + Math.cos(bend) * K.skirt / 12];
        g[i] = mid(g[i], q, loose);
      }
      for (const q of [...f, ...g]) q[1] = Math.min(q[1], -12);   // cloth that would reach the ground rests on it
      const e = f[12], h = g[12], m = mid(e, h, .5), folds = K.flare < 20 ? [] : K.pleats ? [.12, .27, .42, .57, .72, .87].map(k => [2, 6, 9, 12].map(n => mid(f[n], g[n], k))) : fl ? [.27, .5, .74].map((k, i) => [5 + i % 2 * 2, 8, 10, 12].map(n => mid(f[n], g[n], k))) : [.24, .5, .77].map((k, i) => { const b = mid(e, h, k); b[1] += 9; const t = mid(a, z, k); return [mid(b, t, .02), mid(b, t, .22 + .1 * (i % 2)), mid(b, t, .46 + .12 * (i % 2))]; });
      skirt = { part: 'skirt', near: true, shapes: [[[...f.slice(0, 12), [...e, 1], mid(e, m, .5).map((v, i) => v + i * 10), [m[0], m[1] + 8], mid(m, h, .5).map((v, i) => v + i * 10), [...h, 1], ...g.slice(0, 12).reverse()], D ? 'dress' : 'pants']], lines: D ? folds : [...folds, [[B.hem[0][0] - 4, 14], [0, 7], [B.hem[2][0] + 3, 14]].map(at(P))] };
      if (K.apron) { const q = [2, 5, 8, 11].map(n => mid(f[n], g[n], .42)); skirt.shapes.push([[...[0, 2, 4, 6, 8, 10, 11].map(n => f[n]), [...f[11], 1], [...q[3], 1], ...q.slice(0, 3).reverse(), [...mid(f[0], g[0], .42), 1]], 'accent']); skirt.lines = skirt.lines.slice(-1); }
      if (K.floral) skirt.fine = [{ clip: [skirt.shapes[0][0]], lines: flowered((x, y) => { const v = Math.max(0, Math.min(1, y / K.skirt)) * 12, n = Math.min(11, Math.floor(v)), a = mid(f[n], f[n + 1], v - n), b = mid(g[n], g[n + 1], v - n); return mid(b, a, x / 180); }, 14, 176, 34, K.skirt - 14) }];
      if (!K.whole) out.push(skirt);
    }
    const nb = C(...B.neck), N0 = up(frame(nb, 180 - (p.lean || 0) * .45 - (p.head || 0))), hw = S && headSide(S), N = hw ? (x, y) => N0(...hw(x, y)) : N0, hp = l => l.map(at(N));
    const E = T.ease, torso = B.back.map(([x, y, k], i) => at(C)([x - br - (i > 1 ? E : E * .4), y + br * 2, k])), chest = B.chest.map(([x, y, k], i) => [x + (i < 3 ? E : 0) + (i > 1 && i < 4 ? br : 0), y + br * 2, k]),
      front = (S ? denser([[B.hem[2][0] + E, 34, 1], ...chest]).slice(T.hang ? 2 : 1) : chest).map(at(S ? W : (x, y) => y < 62 ? P(x, y) : C(x, y)));
    const tails = () => {
      const a = P(B.hem[2][0] + E - (T.open ? 30 : 0), 50), z = P(B.hem[0][0] - E, 50), legs = [near.thigh, far.thigh, pel, ...(T.coat ? [near.shin, far.shin] : [])], len = 16 + T.drop, fl = T.coat ? p.flow || 0 : 0, hangs = T.coat ? 26 : 8;
      const f = drape(a, reachOut(legs, a[1], a[0], len, 1), len, hangs), g = drape([0, z[1]], reachOut(legs, z[1], z[0], len, -1), len, hangs).map(([x, y]) => [z[0] - x, y]);
      if (fl) for (let i = 1, q = z; i <= 12; i++) { const v = i / 12, bend = ((7 + 30 * fl) * (1.3 - .6 * v) + 11 * fl * v * (Math.sin(v * 6) * (p.sa || 0) - Math.cos(v * 6) * (p.sb || 0))) * RAD; q = [q[0] - Math.sin(bend) * len / 12, q[1] + Math.cos(bend) * len / 12]; g[i] = mid(g[i], q, Math.min(1, fl / .35)); }
      const e = f[12], h = g[12], u = (k, d) => { const q = mid(h, e, k), w = mid(z, a, k), n = Math.hypot(w[0] - q[0], w[1] - q[1]) || 1; return [q[0] + (w[0] - q[0]) * d / n, q[1] + (w[1] - q[1]) * d / n]; };
      const waist = T.open ? [[...P(B.hem[2][0] + E - 28, 30), 1], [...P(B.hem[2][0] + 3, 32), 1]] : [];
      if (T.flat) return [...[1, 4, 7, 10].map(i => g[i]), [...h, 1], u(.5, -6), [...e, 1], ...[10, 7, 4, 1].map(i => f[i])];
      return [...[1, 4, 7, 10].map(i => g[i]), h, u(.12, -7), u(.3, 2), u(.5, 30), u(.7, 2), u(.88, -7), e, ...[10, 7, 4, 1].map(i => f[i]), ...waist];
    };
    const low = 34 - T.drop, hem = T.hang ? tails() : T.holes ? [-68, -46, -34, -14, 4, 20, 38, 50, 66].map((x, i) => [...P(x * bw, low + [4, 12, -4, 8, -6, 6, -8, 10, 2][i]), 1]) : T.drop ? [...[[-64 - E, low, 1], [-20, low - 6]].map(at(P)), S && S.be + S.fat > 0 ? [...P0(Math.max(wx(64 + E, low), wx(B.hem[2][0] + E, 58) - 7), low), 1] : [...P(64 + E, low), 1]] : B.hem.map(at(P));
    const collar = B.collar.map(([x, y]) => C(x, y + br * 2));
    body = [...torso, ...hem, ...front, ...collar]; torsoLine = trace(body);
    const f0 = B.head.findIndex(q => q[0] > 56 && q[1] < 104 && q[1] > 96), face = nosed(B.head, S && S.nose).slice(f0), headStep = { part: 'head', near: true, shapes: [[hp([B.head[0], [B.head[0][0] - 1, 18], ...SKULL, ...face]), 'skin']], lines: [hp(B.lines[B.lines.length - 1])] };
    const blow = p.flow || 0, w2 = 2 * (p.sa === undefined ? 1 : p.sa) * (p.sb || 0), sway = l => l.map(([x, y, k]) => { const d = Math.max(0, 50 - y) / 100; return [x - blow * d * (30 + 14 * w2), y + blow * d * d * 14, k]; });
    const do_ = hairdo('side', wear, who, hp, sway), manes = (do_.style.tails || []).map(t => {
      let [x, y] = t.tie; if (do_.hat.full && y > RIM(x) - 12) { y = RIM(x) - 12; x = -52; }
      const lineB = trace([...hp(B.head)]), hoodB = T.collar === 'hood' || T.collar === 'fur' ? 26 : 0;
      const clear = v => { let m = 1e9; for (const o of [lineB, torsoLine]) for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; if ((a[1] - v) * (b[1] - v) <= 0) m = Math.min(m, a[0], b[0]); } return m - (hoodB && v > nb[1] - 24 && v < nb[1] + 60 ? hoodB : 0); };
      return { near: t.near, steps: tail({ ...t, out: do_.hat.full ? Math.min(t.out, 60) : t.out }, hp([[x, y]])[0], p, t.near ? null : clear, 0) };
    });
    const shades = X.shades ? [{ part: 'shades', near: true, shapes: [[hp([[62, 110, 1], [36, 112, 1], [37, 96], [48, 88], [60, 93]]), 'extra']], lines: [hp([[36, 109], [8, 104]])] }] : X.beard ? [{ part: 'hair', near: true, shapes: [[hp([[10, 84, 1], [16, 62], [28, 50], [42, 48], [54, 44, 1], [58, 24], [54, -8], [40, -30, 1], [24, -12], [10, 14], [0, 44], [2, 74]]), 'hair']], lines: [hp([[30, 34], [34, 8], [38, -14]]), hp([[44, 34], [46, 14], [46, -4]])] }] : [];
    const neckwear = [], bk = B.back, ch = B.chest, behind = out.length;   // behind: where a step goes that is hidden by the torso
    const lay = (shape, tagged, lines = [[...shape, shape[0]]]) => out.push({ part: 'detail', near: true, shapes: [], clip: body, area: [shape, tagged], lines });
    const c1 = l => l.map(([x, y]) => [...C(x, y), 1]);
    if (bare) {
      out.push({ ...headStep, shapes: [[body, 'skin'], ...headStep.shapes] }, ...do_.on, ...shades);
      const bod = (cut === 'tube' ? [[bk[4][0] - 1, 176, 1], [...bk[4], 0]].slice(0, 1).concat([bk[5]]) : cut === 'tank' ? [[bk[3][0], 196, 1], bk[4], bk[5]] : [[bk[4][0], 164, 1], bk[5]]).map(at(C)).concat(B.hem.map(at(P)), [...(S ? denser([[B.hem[2][0], 34, 1], ...ch.slice(0, 3)]).slice(1, cut === 'strap' ? 9 : 12) : [ch[0], ch[1]]), ...(cut === 'tube' ? [[ch[2][0], 204, 1], [0, 192]] : cut === 'tank' ? [ch[2], [ch[3][0] + 3, 228, 1], [0, 226]] : [ch[2], [ch[3][0] + 4, 226, 1], [0, 214]])].map(at(W)));
      bodice = trace(bod); out.push({ part: 'dress', near: true, shapes: [[bod, tag]] });
      if (D && D.whole) { const w = out.pop(); out.push({ ...skirt, shapes: [...skirt.shapes, ...w.shapes] }); }
      if (D && D.sash) lay([[-130, 84], [130, 84]].map(q => [...C(...q), 1]).concat([[130, 28], [-130, 28]].map(q => [...P(...q), 1])), 'accent');
    } else {
      out.push(headStep, ...do_.on, ...shades);
      const st = { part: 'shirt', near: true, shapes: [[body, armTag]], lines: [], fine: [] };
      const edge = d => (S ? denser([[B.hem[2][0] + E, 34, 1], ...chest]).slice(T.hang ? 3 : 1, 17) : chest.slice(0, 4)).map(([x, y]) => W(x - d, y - br * 2)).reverse(), n = hem.length;
      if (T.plaid) st.fine.push({ clip: [body], lines: plaid((x, y) => y > 62 ? C(x, y) : P(x, y), -96, 204, low - 60, 300, 27) });
      if (T.placket) { const d = T.coat ? 30 : 15; st.lines.push(T.hang ? [...edge(d), ...[n - 1, n - 3, n - 5].map(i => [hem[i][0] - d, hem[i][1]])] : [...edge(d), P(B.hem[2][0] - d, 32)]); }
      if (T.pockets && !T.plaid) st.lines.push([[ch[2][0] - 34, 196], [ch[2][0] - 14, 192], [ch[1][0] - 14, 160], [ch[1][0] - 36, 158]].map(q => [...C(...q), 1]));
      if (topName === 'polo') st.lines.push([C(B.chest[3][0] - 14, 232), C(B.chest[2][0] - 14, 190), C(B.chest[1][0] - 13, 166)], [C(B.chest[1][0] - 13, 166), C(B.chest[1][0], 164)]);
      if (T.rib) st.lines.push([[-64 - E, low + 21], [-10, low + 15], [64 + E, low + 21]].map(at(P)));
      if (T.mail && !T.vest) st.fine.push({ clip: [body], lines: rings((x, y) => y > 62 ? C(x, y) : P(x, y), -104, 112, low - 40, 292) });
      if (T.camo) st.blobs = [{ clip: body, shapes: camo((x, y) => y > 62 ? C(x, y) : P(x, y), -80, 110, low - 30, 270) }];
      if (T.flight) st.lines.push([C(ch[2][0] - 40, 196), C(ch[1][0] - 20, 160)]);
      if (T.floral) st.fine.push({ clip: [body], lines: flowered((x, y) => y > 62 ? C(x, y) : P(x, y), -70, 100, low - 20, 270) });
      if (T.collar === 'hood' && !T.coat && !T.plainhood) st.lines.push([[B.chest[1][0] + E, 122], [38 * bw, 116], [22 * bw, 88], [18 * bw, 48]].map(at(C)));
      if (T.lapel) st.lines.push([P(-8 * bw, low + 66), P(26 * bw, low + 62)]);
      if (T.coat) st.lines.push([C(40 * bw, 74), C(24 * bw, 40)]);
      out.push(st);
      if (T.open) {   // the tee under it shows down the front
        const l = [[...C(12, 268), 1], ...edge(26), [...P(B.hem[2][0] + E - 28, T.hang ? 30 : low - 10), 1]];
        lay([...l, [...P(200, T.hang ? 30 : low - 10), 1], [...C(200, 95), 1], [...C(200, 290), 1]], 'accent', [l]);
      }
      if (T.quilt) lay([[0, 0], [1, 0], [0, 1]], 'shirt', [...[226, 178, 130, 82].map(y => [C(-120, y + 4), C(0, y - 6), C(120, y + 4)]), [P(-120, 30), P(0, 22), P(120, 30)]]);
      if (T.vest) lay([[-12, 300, 1], [-28, 240], [-40, 196], [-150, 176, 1]].map(at(C)).concat([[-150, -300, 1], [200, -300, 1]].map(at(P)), [[200, 300, 1]].map(at(C))), 'shirt', [[[-12, 300], [-28, 240], [-40, 196], [-70, 180], [-150, 176]].map(at(C))]);
      if (T.v) {      // the opening at the neck and what shows in it
        const y = T.v, f = ch[1][0] + (ch[2][0] - ch[1][0]) * Math.max(0, (y - 145) / 50) + E, w = Math.min(19, (232 - y) * .3), l = y > 190 ? [C(6, 264), C(ch[3][0] - 14, 240), [...C(ch[2][0] + E + 4, y), 1]] : [C(8, 266), C(ch[3][0] - 18, 238), C(ch[2][0] + E - w, 192), [...C(f + 4, y), 1]];
        lay([...l, [...C(200, y), 1], [...C(200, 290), 1]], T.under, [l]);
        if (T.tie) { const t = [C(ch[3][0] - 7, 236), C(ch[2][0] + E - 7, 194), [...C(f + 2, y + 3), 1]]; lay([...t, [...C(200, y), 1], [...C(200, 236), 1]], 'accent', [t]); }
        if (T.lapel) {
          const b = [[...l[0], 1], l[1], l[2], l[3], C(ch[1][0] - 20, 172), [...C(ch[2][0] - 48, 212), 1], [...C(ch[2][0] - 38, 220), 1], C(ch[3][0] - 42, 244)];
          lay(b, T.lapel === 'satin' ? 'accent' : 'shirt'); out[out.length - 1].lines.push(dot(C(f - 8, y - 8)));
        }
      }
      if (T.plate) lay([[0, 0], [1, 0], [0, 1]], 'shirt', [[[-90, 96], [0, 84], [120, 100]].map(at(C)), [[-110, 20], [0, 8], [120, 20]].map(at(P))]);
      if (T.cinch) { lay([[-140, 64], [140, 64], [140, 42], [-140, 42]].map(q => [...P(...q), 1]), T.cinch === 'gold' ? 'gold' : 'dark'); if (T.cinch === 1) lay([[-26, 66], [-2, 66], [-6, 14], [-24, 14]].map(q => [...P(...q), 1]), 'dark'); }
      if (T.sash) lay([[-140, 66], [140, 66], [140, 42], [-140, 42]].map(q => [...P(...q), 1]), 'shirt');
      if (T.snowy) { const z = [...Array(15)].map((_, i) => [...C(-98 + i * 14, i % 2 ? 176 : 156), 1]); lay(c1([[-140, 188], [140, 188], [140, 144], [-140, 144]]), 'accent'); out[out.length - 1].lines.push(z); }
      if (T.bands) { for (const y of [122, 74]) lay(c1([[-140, y + 10], [140, y + 10], [140, y - 10], [-140, y - 10]]), 'linen'); }
      if (T.reflect) { lay(c1([[-140, 176], [140, 176], [140, 152], [-140, 152]]), 'accent', [[[-140, 176], [140, 176]], [[-140, 152], [140, 152]]].map(l => l.map(at(C)))); lay([[-160, -14], [160, -14], [160, -38], [-160, -38]].map(q => [...P(...q), 1]), 'accent', [[[-160, -14], [160, -14]], [[-160, -38], [160, -38]]].map(l => l.map(at(P)))); }
      if (T.pouches) for (const [x, y] of [[-6, 118], [34, 118]]) lay(c1([[x, y], [x + 32, y], [x + 32, y - 46], [x, y - 46]]), 'shirt', [c1([[x, y], [x + 32, y], [x + 32, y - 46], [x, y - 46], [x, y]]), c1([[x, y - 14], [x + 32, y - 14]])]);
      if (T.ribbons) { const x = ch[2][0] + E - 34, y = 176; lay(c1([[x, y], [x + 26, y], [x + 26, y - 18], [x, y - 18]]), 'accent', [c1([[x, y], [x + 26, y], [x + 26, y - 18], [x, y - 18], [x, y]]), c1([[x, y - 9], [x + 26, y - 9]]), c1([[x + 13, y], [x + 13, y - 18]])]); }
      if (T.badge) lay(badge(0, 0, wear.hat).map(([x, y, k]) => [...C(ch[2][0] + E - 22 + x * .8, (T.pockets ? 224 : 208) - y), k]), 'gold');
      if (T.duty && !K) { const a = B.hem[0][0] / bw - 4, z = B.hem[2][0] / bw + 4; out.push({ part: 'belt', near: true, shapes: [[Ps([[a, 30, 1], [0, 22], [z, 30, 1], [z, 10, 1], [0, 2], [a, 10, 1]]), 'dark'], [Ps([[14, 30, 1], [38, 31, 1], [38, -8, 1], [14, -9, 1]]), 'dark']], lines: [Ps([[14, 16], [38, 17]])] }); }
      if (T.patches) { lay(c1([[6, 176], [48, 180], [52, 138], [10, 134]]), 'accent'); lay([[-54, 40], [-14, 44], [-10, 8], [-50, 4]].map(q => [...P(...q), 1]), 'accent'); }
      if (T.holes) { lay([[30, 150], [46, 156], [52, 142], [40, 130], [28, 136]].map(q => C(...q)), 'skin'); lay([[-30, 60], [-14, 66], [-8, 50], [-24, 42]].map(q => P(...q)), 'skin'); }
      const Q = up(frame(nb, 180 - (p.lean || 0))), nk = l => l.map(([x, y, k]) => at(Q)([x * nf * (who === 'man' ? 1 : .84), y, k]));
      if (T.collar === 'shirt') neckwear.push({ part: 'collar', near: true, shapes: [[nk([[27, 4, 1], [6, 8], [-18, 18], [-32, 24, 1], [-48, 6, 1], [-22, -6], [10, -18], [40, -44, 1], [40, -18]]), T.under || 'shirt']] });
      if (T.bow) neckwear.push({ part: 'collar', near: true, shapes: [[nk([[26, -6, 1], [44, 4, 1], [46, -26, 1], [28, -18, 1]]), 'accent']] });
      if (T.collar === 'stand') neckwear.push({ part: 'collar', near: true, shapes: [[nk([[33, -20, 1], [35, 20, 1], [4, 26], [-34, 40, 1], [-54, 4, 1], [-24, -8], [8, -20]]), 'shirt']], lines: T.rib ? [nk([[34, 10], [4, 16], [-38, 30]])] : [] });
      if (T.collar === 'turtle') neckwear.push({ part: 'collar', near: true, shapes: [[nk([[31, -14, 1], [31, 26, 1], [0, 32], [-33, 42, 1], [-46, 6, 1], [-22, -6], [6, -16]]), 'shirt']], lines: [nk([[31, 4], [0, 8], [-40, 22]])] });
      if (T.collar === 'fur') neckwear.push({ part: 'collar', near: true, shapes: [[puff(nk([[42, -46], [44, -6], [20, 14], [-20, 28], [-58, 30], [-80, 8], [-78, -26], [-46, -42], [-10, -34], [14, -52]]), 20, 8), 'accent']] });
      if (T.collar === 'hood' && !(HATS[wear.hat] || {}).hides) neckwear.push({ part: 'hood', near: true, shapes: [[nk([[34, -20, 1], [32, 2], [12, 14], [-14, 22], [-38, 30], [-62, 28], [-84, 12], [-94, -14], [-86, -42], [-62, -52], [-30, -36], [6, -28]]), 'shirt']], lines: [nk([[30, -2], [6, 2], [-20, 8], [-46, 14]]), nk([[-60, 14], [-74, -6], [-70, -26]]), nk([[32, -20], [40, -54], [38, -84]])] });
    }
    if (pantsOn && pantsOn.bib && !T.hang && !T.open && !T.collar && !(T.ease > 10) || pantsOn && pantsOn.bib && T.collar === 'shirt' && !T.hang && !T.vest) {
      const w = [[...C(200, 194), 1], [...C(ch[2][0] - 34, 188), 1], C(12, 116), C(-26, 86), [...C(-130, 74), 1]], cloth = pantsOn.bib === 'straps' ? 'accent' : 'pants';
      if (cloth === 'pants') lay([...w, [...P(-130, 18), 1], [...P(200, 18), 1]], 'pants', [w]);
      else lay([[...C(ch[2][0] - 32, 188), 1], [...C(ch[2][0] - 16, 188), 1], [...P(B.hem[2][0] - 14, 20), 1], [...P(B.hem[2][0] - 30, 20), 1]], cloth);
      lay([[ch[2][0] - 16, 186], [ch[2][0] - 32, 186], [-14, 300], [4, 300]].map(q => [...C(...q), 1]), cloth);
    }
    const scarfEnd = [];
    if (X.scarf) {
      const Q = up(frame(nb, 180 - (p.lean || 0))), sk = l => l.map(([x, y, k]) => at(Q)([x * nf * (who === 'man' ? 1 : .86), y, k]));
      const edge = denser([[B.hem[2][0] + E, 34], ...chest]).map(([x, y]) => [wx(x, y), y]), rim = [], put = ([x, y, k]) => [...C0(x, (y - 62) * B.rise), ...(k ? [1] : [])];
      for (let y = 250, far = 0; y >= 90; y -= 16) { const i = Math.max(1, edge.findIndex(q => q[1] >= y)), a = edge[i - 1], b = edge[i]; far = Math.max(far, a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); rim.push([far + 5, y + br * 2]); }
      const n = rim.length - 1, [ex, ey] = rim[n], inn = rim.map(([x, y]) => [x - 38, y - 1]), slant = (rim[n][0] - rim[n - 2][0]) / 32;
      out.push({ part: 'scarf', near: true, shapes: [[[[...rim[0], 1], ...rim.slice(1, n), [ex, ey, 1], [...inn[n], 1], ...inn.slice(1, n).reverse(), [...inn[0], 1]].map(put), 'extra']], lines: [[[ex - 38 - slant * 17, ey + 16], [ex - slant * 17, ey + 17]].map(put), ...[-34, -23, -13, -4].map(d => [[ex + d, ey], [ex + d + slant * 8, ey - 12]].map(put))] });
      const hoodB = T.collar === 'hood' || T.collar === 'fur' ? 26 : 0, clear = v => { let m = 1e9; for (let i = 0; i < torsoLine.length; i++) { const a = torsoLine[i], b = torsoLine[(i + 1) % torsoLine.length]; if ((a[1] - v) * (b[1] - v) <= 0) m = Math.min(m, a[0], b[0]); } return m - (hoodB && v < nb[1] + 60 ? hoodB : 0); };
      scarfEnd.push(...tail({ out: 40, len: 190, w: 18, kind: 'scarf' }, sk([[-44, 2]])[0], p, clear, 0));
      neckwear.push({ part: 'scarf', near: true, shapes: [[sk([[40, -40], [46, -10], [26, 12], [-14, 28], [-50, 32], [-70, 12], [-68, -18], [-44, -36], [-8, -30], [16, -48]]), 'extra']], lines: [sk([[44, -20], [10, -8], [-34, 6], [-66, 4]]), sk([[40, 0], [14, 6], [-20, 18]])] });
    }
    if (X.cloak) {   // it hangs from the shoulders, behind everything, and streams back as a long skirt does; a part of it lies round the neck
      const z = P(B.hem[0][0] - E - 6, 50), len = 440, fl = p.flow || 0, g = drape([0, z[1]], reachOut([near.thigh, far.thigh, pel, near.shin, far.shin], z[1], z[0], len, -1), len, 44).map(([x, y]) => [z[0] - x, y]);
      if (fl) for (let i = 1, q = z; i <= 12; i++) { const u = i / 12, bend = ((9 + 34 * fl) * (1.3 - .6 * u) + 11 * fl * u * (Math.sin(u * 6) * (p.sa || 0) - Math.cos(u * 6) * (p.sb || 0))) * RAD; q = [q[0] - Math.sin(bend) * len / 12, q[1] + Math.cos(bend) * len / 12]; g[i] = mid(g[i], q, Math.min(1, fl / .35)); }
      for (const q of g) q[1] = Math.min(q[1], -16);
      const bs = bk.map(([x, y]) => C(x - br - E - 14, y + br * 2)), h = g[12], inn = [C(16, 250), C(4, 120), ...[3, 6, 9].map(i => [g[i][0] + 74 + i * 3, g[i][1]]), [h[0] + 112, h[1] - 6, 1]];
      out.unshift({ part: 'cloak', near: false, shapes: [[[[...C(10, 286), 1], ...bs, ...g.slice(1, 12), [...h, 1], [h[0] + 56, h[1] + 5], inn[5], ...inn.slice(0, 5).reverse()], 'extra']], lines: [.36, .7].map(k => [5, 8, 10, 12].map(i => [g[i][0] + (74 + i * 3) * k, g[i][1]])) });
      neckwear.push({ part: 'cloak', near: true, shapes: [[[[ch[3][0] + 4, 256, 1], [ch[2][0] + E + 6, 212], [ch[2][0] - 18, 186, 1], [-6, 172], [-44, 178], [bk[2][0] - E - 14, 208, 1], [bk[1][0] - E - 12, 268], [-28, 296], [4, 290], [22, 272]].map(([x, y, k]) => [...C(x, y + br * 2), k]), 'extra'], [ring(0, 0, 9).map(([x, y]) => C(ch[2][0] + E - 6 + x, 224 + br * 2 + y)), 'gold']], lines: [[[-30, 290], [-46, 240], [-40, 186]].map(at(C))] });
    }
    const raised = Math.abs(p.nearArm.upper) > 75;
    out.splice(behind, 0, ...scarfEnd);
    for (const t of manes) if (!t.near) out.push(...t.steps);
    if (!do_.style.last) out.push(...do_.hats);
    const locks = [...manes.filter(t => t.near).flatMap(t => t.steps), ...do_.last, ...(do_.style.last ? do_.hats : [])];
    if (raised) out.push(...neckwear);
    if (raised) out.push(...locks);
    const Un = arm(p.nearArm, true); if (!bare) sleeve(Un, true); mitten(Un, true);
    if (cut === 'tank' && !X.scarf) out.push({ part: 'strap', near: true, shapes: [], fill: [Cs([[48, 216], [38, 246], [20, 272], [4, 286], [-24, 284], [-6, 262], [10, 238], [18, 214]]), tag], lines: [Cs([[46, 226], [37, 247], [20, 272], [4, 286]]), Cs([[17, 218], [10, 238], [-6, 262], [-24, 284]])] });
    if (cut === 'strap' && !X.scarf) out.push({ part: 'strap', near: true, shapes: [], fill: [Cs([[45, 219], [34, 250], [15, 274], [0, 285], [-10, 281], [4, 266], [21, 244], [30, 218]]), 'dress'], lines: [Cs([[44, 226], [34, 250], [15, 274], [0, 285]]), Cs([[30, 225], [21, 244], [4, 266], [-10, 281]])] });
    if (!raised) out.push(...neckwear);
    if (!raised) out.push(...locks);
    return out;
  }

  const FRONTS = {
    man: {
      leg: [[88, 540], [84, 610], [75, 675], [67, 722], [70, 768], [62, 820], [53, 870], [52, 915], [15, 915], [14, 865], [10, 815], [7, 765], [15, 722], [8, 670], [4, 600], [4, 540]],
      sockLine: [[61, 826], [36, 833], [11, 826]],
      shoe: [[52, 896, 1], [60, 920], [70, 950], [67, 968], [46, 976], [24, 975], [10, 962], [9, 936], [15, 896, 1], [34, 902]],
      shorts: [[0, 415], [66, 415], [77, 460], [87, 515], [95, 576, 1], [50, 584], [2, 580, 1]],
      arm: [[134, 270], [143, 320], [143, 370], [140, 415], [133, 460], [128, 500], [134, 525], [136, 552], [128, 578], [112, 594], [102, 590], [104, 575], [96, 562], [96, 540], [101, 515], [101, 490], [97, 440], [96, 395], [90, 350], [86, 300], [86, 260]],
      thumb: [[104, 577], [111, 562], [113, 547]],
      shirt: [[40, 184, 1], [74, 194], [108, 210], [131, 236], [141, 270], [144, 306, 1], [116, 312], [87, 306, 1], [84, 350], [77, 390], [70, 424, 1]],
      collar: [[22, 198]], neck: [[34, 120], [34, 165], [36, 198], [37, 215, 1]],
      dip: 204,
      pit: [[87, 308], [86, 285], [82, 262]],
    },
    woman: {
      leg: [[90, 540], [84, 610], [72, 675], [62, 722], [64, 768], [56, 820], [47, 870], [46, 915], [15, 915], [15, 865], [11, 815], [8, 765], [16, 722], [9, 670], [4, 600], [4, 540]],
      sockLine: [[56, 826], [34, 833], [12, 826]],
      shoe: [[46, 896, 1], [54, 920], [63, 950], [61, 968], [42, 976], [23, 975], [10, 962], [9, 936], [15, 896, 1], [31, 902]],
      shorts: [[0, 415], [54, 415], [75, 460], [89, 515], [95, 576, 1], [50, 584], [2, 580, 1]],
      arm: [[113, 297], [121, 330], [122, 375], [121, 418], [118, 462], [115, 500], [121, 524], [123, 548], [117, 572], [103, 587], [94, 583], [96, 569], [89, 557], [88, 537], [92, 514], [92, 490], [87, 442], [84, 398], [78, 355], [75, 322], [75, 287]],
      thumb: [[96, 571], [102, 557], [103, 543]],
      shirt: [[31, 220, 1], [60, 230], [89, 242], [109, 264], [119, 296], [122, 328, 1], [98, 334], [75, 328, 1], [70, 352], [60, 390], [57, 426, 1]],
      collar: [[18, 232]], neck: [[27, 150], [27, 194], [29, 216], [30, 234, 1]], dip: 237, pit: [[75, 330], [74, 308], [71, 286]],
    },
  };
  const NAPE = [[0, 20], [30, 26], [47, 47], [51, 72], [47, 100], [37, 124], [18, 134], [0, 135]];
  function headBack(wear, put) {
    const hat = HATS[wear.hat] || HATS.none, H = hat.hides ? HAIRS.bald : HAIRS[wear.hair] || HAIRS.short, h = H.front || {}, out = [], flat = hat.full ? pressF : q => q;
    if (h.cap) {
      const polys = [sym(NAPE), h.cap, h.cap2, h.back, h.over, h.over2, hat.full ? null : h.bun].filter(Boolean).map(l => trace(l.map(flat))), ys = polys.flat().map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), L = [], R = [], n = Math.max(6, Math.round((y1 - y0) / 13));
      for (let i = 0; i <= n; i++) {
        const y = y0 + 1 + (y1 - y0 - 2) * i / n, x = []; for (const l of polys) for (let a = 0, b = l.length - 1; a < l.length; b = a++) if ((l[a][1] > y) !== (l[b][1] > y)) x.push(l[a][0] + (l[b][0] - l[a][0]) * (y - l[a][1]) / (l[b][1] - l[a][1]));
        if (x.length) { L.push([Math.min(...x), y]); R.push([Math.max(...x), y]); }
      }
      const at = (f, y) => { const i = Math.max(0, Math.min(L.length - 1, Math.round((y - y0) / (y1 - y0) * n))); return [(L[i][0] + R[i][0]) / 2 + (R[i][0] - L[i][0]) / 2 * f, y]; }, top = Math.max(y0 + 24, hat.full ? 70 : 0);
      out.push({ part: 'hair', near: true, shapes: [[put([...R, ...L.reverse()]), 'hair']], lines: [] }); L.reverse();
      out[0].lines = [-.55, -.15, .2, .6].map((f, i) => put([at(f, top + i % 2 * 9), at(f * 1.05, (top + y1) / 2), at(f * .9, y1 - 14 - i % 2 * 10)]));
    }
    const shut = hat.hides && hat.front.shapes[0], till = shut && shut.findIndex((q, i) => i && q[2]);
    if (shut) { out.push({ part: 'hat', near: true, shapes: [[put([...shut.slice(0, till + 1), [0, 184]]), (hat.front.tags || {})[0] || 'hat']], lines: [put([[0, -12], [2, 60], [0, 150]])] }); return out; }
    if (wear.hat === 'kapp') { out.push({ part: 'hat', near: true, shapes: [[put(sym([[0, 0], [34, 4], [58, 28], [66, 66], [60, 108], [34, 126, 1], [0, 122]])), 'hat']], lines: [put([[-48, 40], [-34, 84], [-30, 122]]), put([[48, 40], [34, 84], [30, 122]])] }); return out; }
    const BRIMS = { cowboy: 1, bucket: 1, sunhat: 1, rain: 1, campaign: 1, straw: 2, kettle: 1, pointed: 1, helm: 2, feather: 1 }, g = hat.front, tags = g && g.tags || {}; if (g) (g.shapes || g.band).forEach((q, i) => { if (g.shapes && i && BRIMS[wear.hat] !== i && (tags[i] !== 'accent' || ['firehelmet', 'pointed', 'feather'].includes(wear.hat))) return; out.push({ part: 'hat', near: true, shapes: [[put(q), tags[i] || ((g.trim || []).includes(i) ? 'trim' : 'hat')]], lines: [] }); });
    return out;
  }
  function frontAs(p = {}, who = 'man', wear = PLAIN, grow = null) {
    const F = FRONTS[who], D = DRESSES[wear.dress], T = D ? TOPS.tee : TOPS[wear.top], topName = D ? wear.dress : wear.top, bare = !!D || !!T.bare, cut = D ? D.cut : T.bare, tag = D ? 'dress' : 'shirt', armTag = T.vest ? T.under : 'shirt', E = T.ease;
    const b = p.breath || 0, d = b * 2, out = [], Y = y => y - 976;
    const m = (pts, s, dy = 0) => pts.map(([x, y, k]) => k ? [x * s, Y(y + dy), 1] : [x * s, Y(y + dy)]);
    const both = l => [m(l, 1, -d), m(l, -1, -d)], loop = l => [...m(l, 1), ...m(l, -1).reverse()];
    const nx = F.shirt[0][0], ny = F.shirt[0][1], gx = who === 'man' ? 1 : .86, G = l => l.map(([x, y, k]) => [x * gx, y < 424 ? ny + (y - 184) * (424 - ny) / 240 : y, k]);
    const pantsOn = !D && PANTS[wear.bottom], K = D || SKIRTS[wear.bottom], short = !D && SHORTS[wear.bottom], legs = [], X = EXTRAS[wear.extra] || EXTRAS.none, tall = pantsOn && (SHOES[wear.shoes] || {}).over, high = (SHOES[wear.shoes] || {}).tuck || 0, rank = T.rank && RANKS[wear.rank] || RANKS.none, boots = [];
    for (const s of [-1, 1]) {
      const from = out.length, fromB = boots.length, leg = [[m(F.leg, s), 'skin']], g = s < 0 ? 2 : 3, kind = wear.shoes, toes = [[22, 966], [31, 968], [40, 969], [49, 968]].map(([x, y]) => m([[x, y], [x, y - 8]], s));
      const shoe = (shapes, lines = []) => out.push({ part: 'shoe', near: true, g, shapes: shapes.map(q => [m(q, s), 'shoe']), lines: lines.map(q => m(q, s)) });
      if (kind === 'sandals' || kind === 'flipflops') out.push({ part: 'shoe', near: true, shapes: [[m([[56, 925], [70, 948], [68, 970], [46, 976], [24, 976], [9, 968], [8, 940], [14, 925]], s), 'shoe']] });
      if (kind === 'sandals' || kind === 'flats' || kind === 'flipflops') leg.push([m([[45, 890], [53, 922], [63, 948], [60, 964], [44, 969], [26, 969], [14, 960], [14, 936], [17, 890]], s), 'skin']);
      if (kind === 'barefoot') leg.push([m([[45, 890], [53, 924], [65, 952], [62, 970], [46, 976], [26, 976], [13, 968], [13, 940], [17, 890]], s), 'skin']);
      if (kind === 'heels') leg.push([m([[46, 890], [51, 920], [56, 946], [50, 962], [36, 966], [22, 960], [14, 944], [15, 920], [16, 890]], s), 'skin']);
      out.push({ part: 'leg', near: true, g, shapes: leg, lines: kind === 'barefoot' ? toes : [] });
      if (kind === 'sneakers' || kind === 'dressshoes') out.push({ part: 'sock', near: true, g, clip: m(F.leg, s), shapes: [], area: [m([[90, 824, 1], ...F.sockLine, [0, 824, 1], [0, 940, 1], [90, 940, 1]], s), 'sock'], lines: [m(F.sockLine, s)] });
      const bootleg = [[66, 800, 1], [38, 808], [8, 800, 1], [10, 850], [12, 900], [54, 900], [59, 850]];
      if (kind === 'sneakers') shoe([F.shoe]);
      else if (kind === 'dressshoes') shoe([[[52, 896, 1], [59, 920], [67, 948], [64, 968], [44, 976], [24, 976], [11, 964], [9, 938], [15, 896, 1], [34, 904]]], [[[65, 954], [38, 945], [11, 953]], [[26, 914], [44, 914]], [[25, 926], [46, 926]]]);
      else if (kind === 'hightops') shoe([[[57, 862, 1], [36, 869], [12, 862, 1], [12, 905], [54, 905]], F.shoe], [[[66, 954], [40, 946], [10, 952]], ...[0, 1, 2, 3].map(i => [[26, 880 + i * 15], [44, 880 + i * 15]])]);
      else if (kind === 'boots') shoe([bootleg, [[53, 885], [62, 922], [73, 948], [74, 976, 1], [8, 976, 1], [7, 948], [12, 922], [14, 885]]], [[[64, 812], [38, 820], [9, 812]], [[74, 966], [42, 962], [8, 966]], ...[0, 1, 2, 3, 4].map(i => [[26, 838 + i * 18], [45, 838 + i * 18]]), [[14, 938], [38, 928], [64, 938]]]);
      else if (kind === 'heelboots') shoe([bootleg, [[52, 885], [57, 920], [62, 946], [54, 970], [40, 977], [26, 971], [12, 948], [12, 920], [14, 885]]], [[[36, 822], [35, 870], [35, 910]]]);
      else if (kind === 'heels') shoe([[[55, 928, 1], [61, 948], [53, 970], [39, 977], [26, 971], [12, 948], [12, 928, 1], [22, 948], [36, 955], [47, 948]]]);
      else if (kind === 'flats') shoe([[[58, 928, 1], [68, 950], [64, 970], [44, 977], [24, 976], [10, 966], [11, 932, 1], [22, 950], [38, 956], [51, 948]]]);
      else if (kind === 'sandals') out.push({ part: 'strap', near: true, shapes: [], lines: [m([[59, 938], [40, 930], [14, 940]], s), m([[62, 948], [40, 941], [13, 950]], s), m([[48, 900], [34, 906], [17, 900]], s), m([[49, 909], [34, 915], [16, 909]], s), ...[24, 33, 42, 51].map(x => m([[x, 961], [x, 967]], s))] });
      else if (kind === 'flipflops') out.push({ part: 'strap', near: true, shapes: [], lines: [m([[60, 936], [48, 940], [30, 960]], s), m([[11, 938], [20, 942], [30, 960]], s), ...[24, 36, 45, 53].map(x => m([[x, 962], [x, 967]], s))] });
      if (kind === 'rainboots') boots.push({ part: 'shoe', near: true, shapes: [WELLYF, [[55, 885], [63, 922], [73, 948], [74, 976, 1], [6, 976, 1], [6, 948], [10, 922], [12, 885]]].map(q => [m(q, s), 'shoe']), lines: [m([[69, 808], [38, 816], [4, 808]], s), m([[74, 965], [42, 961], [7, 965]], s)] });
      if (kind === 'snowboots') boots.push({ part: 'shoe', near: true, shapes: [WELLYF.map(([x, y, k]) => [x, Math.max(y, 818), k]), [[58, 880], [68, 916], [80, 944], [81, 976, 1], [3, 976, 1], [3, 944], [7, 916], [9, 880]]].map(q => [m(q, s), 'shoe']), lines: [m([[81, 960], [42, 956], [3, 960]], s), ...[0, 1, 2, 3].map(i => m([[24, 862 + i * 19], [46, 862 + i * 19]], s))] }, { part: 'shoe', near: true, shapes: [[puff(m([[72, 800], [76, 830], [38, 838], [-2, 830], [0, 800], [38, 808], [72, 800]], s), 13, 5), 'accent']] });
      const booted = [[53, 885], [62, 922], [73, 948], [74, 976, 1], [8, 976, 1], [7, 948], [12, 922], [14, 885]];
      if (kind === 'combat') boots.push({ part: 'shoe', near: true, shapes: [WELLYF, booted].map(q => [m(q, s), 'shoe']), lines: [m([[74, 966], [42, 962], [8, 966]], s), ...[0, 1, 2, 3, 4, 5].map(i => m([[24, 818 + i * 18], [48, 818 + i * 18]], s)), m([[14, 940], [38, 930], [64, 940]], s)] });
      if (kind === 'ridingboots') boots.push({ part: 'shoe', near: true, shapes: [WELLYF.map(([x, y, k]) => [x, y < 830 ? y - high : y, k]), booted].map(q => [m(q, s), 'shoe']), lines: [m([[74, 966], [42, 962], [8, 966]], s), m([[69, 768], [38, 776], [4, 768]], s)] });
      if (p.pose && p.back && kind !== 'barefoot') { const L = s > 0 ? p.pose.nearLeg : p.pose.farLeg; if (L.foot < -20) boots.push({ part: 'shoe', near: true, shapes: [], area: [m([[20, 930], [34, 924], [48, 930], [57, 950], [50, 969], [34, 973], [20, 969], [14, 950]], s), 'dark'], lines: [] }); }
      for (const q of [...out.slice(from), ...boots.slice(fromB)]) q.s = s;
      if (pantsOn) {
        const A = F.leg, own = pantsOn.front || [[A[0][0] + 5, 560], [A[1][0] + 2, 620], ...A.slice(2, 6).map(([x, y]) => [x + 2, y]), [A[6][0] + 2, 896, 1], [34, 901], [12, 896, 1], ...A.slice(9).map(([x, y]) => [Math.max(2, x - 2), Math.max(560, y)])];
        legs.push([m(tall ? tuck(own, 822 - high, 37).map(([x, y, k]) => y > 822 - high ? [Math.max(9, Math.min(64, x)), y, k] : [x, y, k]) : own, s).map(([x, y, k]) => [x * (who === 'man' || !pantsOn.front ? 1 : .96), y, k]), 'pants']);
      }
    }
    if (!tall) out.push(...boots);
    const lay = (clip, shape, tagged, lines = [[...shape, shape[0]]]) => out.push({ part: 'detail', near: true, shapes: [], clip, area: [shape, tagged], lines });
    const wx = F.shorts[1][0], beltLines = [m([[wx + 6, 442], [0, 449], [-wx - 6, 442]], 1), m([[-11, 430, 1], [11, 430, 1], [11, 449, 1], [-11, 449, 1], [-11, 430, 1]], 1)], strings = both([[4, 432], [9, 456], [7, 478]]);
    if (pantsOn) {
      const Q = pantsOn, jean = Q.denim, seat = [[0, 415], ...F.shorts.slice(1, 4), [95, 576], [60, 600], [0, 596]];
      const st = { part: 'pants', near: true, shapes: [[loop(seat), 'pants'], ...legs], lines: [m([[0, 612], [0, 560], [-2, 470], [-2, Q.waist ? 470 : 430]], 1)], fine: [] }, end = Math.max(...(Q.front || [[0, 901]]).map(q => q[1]));
      if (Q.belt) st.lines.push(...beltLines); if (Q.string) st.lines.push(m([[wx + 5, 440], [0, 447], [-wx - 5, 440]], 1), ...strings); if (Q.waist) st.lines.push(m([[wx + 8, 452], [0, 462], [-wx - 8, 452]], 1));
      for (const s of [-1, 1]) {
        if (!Q.waist) st.lines.push(m(jean ? [[34, 428], [44, 452], [F.shorts[2][0], 456]] : [[F.shorts[1][0] - 14, 428], [F.shorts[2][0] - 5, 486]], s));
        if (jean && !tall) st.lines.push(m([[Q.front[4][0] - 5, end - 24], [38, end - 18], [Q.front[7][0], end - 24]], s)); else if (Q.crease) st.fine.push({ lines: [m([[46, 480], [46, 700], [42, end - 8]], s)] });
        if (Q.cuffs && !tall) st.lines.push(m([[60, 890], [36, 895], [12, 890]], s));
        if (!Q.snug && !Q.rips) st.lines.push(m([[18, 722], [30, 730], [44, 728]], s));
      }
      if (jean) st.fine.push({ lines: [m([[14, 432], [15, 490], [2, 520]], 1)] });
      if (Q.camo) st.blobs = [{ clip: st.shapes[0][0], shapes: camo((x, y) => [x, Y(y)], -100, 105, 425, 590) }, ...legs.map(l => ({ clip: l[0], shapes: camo((x, y) => [x, Y(y)], -100, 105, 572, 915) }))];
      if (Q.mail) for (const q of [st.shapes[0], ...legs]) st.fine.push({ clip: [q[0]], lines: rings((x, y) => [x, Y(y)], -112, 112, 430, 905) });
      if (Q.cords) st.fine.push({ clip: [st.shapes[0][0]], lines: [-68, -56, -44, -32, -20, -8, 8, 20, 32, 44, 56, 68, 80, -80].map(x => m([[x, 454], [x, 560]], 1)) });
      if (Q.cords) for (const l of legs) st.fine.push({ clip: [l[0]], lines: [8, 20, 32, 44, 56, 68, 80, 92].map(x => m([[x, 568], [x, 700], [x * .92 + 3, 912]], l === legs[0] ? -1 : 1)) });
      out.push(st);
      [-1, 1].forEach((s, i) => {
        const from = out.length, L = legs[i][0], w = who === 'man' ? 1 : .96;
        if (Q.puffy) out.push({ part: 'detail', near: true, shapes: [], clip: L, lines: [660, 760, ...(tall ? [] : [850])].map(y => m([[-6, y], [48, y + 9], [120, y]], s)) });
        if (Q.stripe) lay(L, m([[90, 500, 1], [87, 620], [80, 700], [75, 760], [71, 830], [66, 888, 1], [130, 888, 1], [130, 500, 1]], s).map(([x, y, k]) => [x * w, y, k]), 'accent', [m([[90, 500], [87, 620], [80, 700], [75, 760], [71, 830], [66, 888]], s).map(([x, y]) => [x * w, y])]);
        if (Q.reflect) { const y = tall ? 772 : 850; lay(L, m([[-10, y, 1], [130, y, 1], [130, y + 22, 1], [-10, y + 22, 1]], s), 'accent', [m([[-10, y], [130, y]], s), m([[-10, y + 22], [130, y + 22]], s)]); }
        if (Q.cargo) { const p = m([[58, 640, 1], [120, 636, 1], [120, 706, 1], [56, 708, 1]], s); lay(L, p, 'pants'); out[out.length - 1].lines.push(m([[58, 658], [92, 660]], s)); }
        if (Q.rips) { lay(L, m(s > 0 ? [[20, 716], [40, 708], [62, 714], [60, 732], [40, 742], [22, 736]] : [[24, 700], [44, 696], [60, 702], [56, 716], [34, 718]], s), 'skin'); const y = s > 0 ? 720 : 704; out.push({ part: 'detail', near: true, shapes: [], fine: [{ lines: [m([[22, y], [60, y + 2]], s), m([[23, y + 9], [58, y + 10]], s)] }] }); if (s > 0) lay(L, m([[50, 628], [70, 626], [76, 638], [56, 642]], s), 'skin'); }
        for (const q of out.slice(from)) q.s = s;
      });
      if (tall) out.push(...boots);
    } else if (!K) {
      const l = short.front, w = who === 'man' ? 1 : .97, half = l ? [...F.shorts.slice(0, 4), ...l.map(([x, y, k]) => [x * w, y, k])] : F.shorts, shape = l ? loop(half) : m(half, 1).concat([[0, Y(575), 1]], m(half, -1).reverse());
      out.push({ part: 'shorts', near: true, g: 3.5, shapes: [[shape, 'shorts']], lines: [m([[0, 582], [0, 550], [-3, 524]], 1), ...(short.belt ? beltLines : []), ...(short.string ? [m([[wx + 5, 440], [0, 447], [-wx - 5, 440]], 1), ...strings] : [])] });
      if (short.stripe) for (const s of [-1, 1]) lay(shape, m([[wx + 2, 440, 1], [80, 520], [86, 600], [88, 700, 1], [130, 700, 1], [130, 440, 1]], s), 'accent', [m([[wx + 2, 440], [80, 520], [86, 600], [88, 700]], s)]);
      if (short.floral) out.push({ part: 'detail', near: true, shapes: [], fine: [{ clip: [shape], lines: flowered((x, y) => [x, Y(y)], -84, 96, 474, 640) }] });
      if (short.mesh) out.push({ part: 'detail', near: true, shapes: [], fine: [{ clip: [shape], lines: [...Array(7)].flatMap((_, r) => [-74, -54, -34, 20, 40, 60].map(x => [[x + r % 2 * 10, Y(500 + r * 27)], [x + r % 2 * 10 + .1, Y(504 + r * 27)]])) }] });
    }
    for (const q of out) q.zone = 'leg';   // these go with the legs (inPose)
    let skirt = null;
    if (K) {
      const w = F.shorts[1][0] + 2, y = 415 + K.skirt * (K.over ? 1 : 1.02), x = w + K.flare + 8, half = [[0, 412], [w, 415], ...(K.flare > 100 ? [[w + 26, 480], [w + 62, 610], [w + 108, 760]] : [[w + 16, 468], [w + 32, 540], ...(K.over ? [[w + 46, 680]] : [])]), [x, y, 1], ...(K.flare < 20 ? [[x * .5, y + 7], [0, y + 9]] : [[x * .72, y + 11], [x * .46, y + 5], [x * .2, y + 13], [0, y + 9]])];
      skirt = { part: 'skirt', near: true, shapes: [[loop(half), D ? 'dress' : 'pants']], lines: [...(D ? [] : [m([[w + 9, 447], [0, 455], [-w - 9, 447]], 1)]), ...(K.flare < 20 ? [] : K.pleats ? [-.75, -.5, -.25, 0, .25, .5, .75].map(k => [k, .78]) : [[.6, .24], [.26, .55], [-.2, .38], [-.52, .5]]).map(([k, l]) => m([[x * k, y + 8], [x * k * .9, y - (y - 415) * l * .5], [x * k * .72, y - (y - 415) * l]], 1))] };
      if (K.apron) { skirt.shapes.push([loop([[0, 420], [w - 12, 422, 1], [w + 8, 540], [w + 22, y - 60, 1], [0, y - 50]]), 'accent']); skirt.lines = []; }
      if (K.floral) skirt.fine = [{ clip: [skirt.shapes[0][0]], lines: flowered((x, y) => [x, Y(y)], -130, 140, 480, y) }];
      if (!K.whole) out.push(skirt);
    }
    const arms = [-1, 1].map(s => [m(F.arm, s, -d), 'skin']);
    const thumbs = [1, -1].map(k => [m(F.thumb, k, -d)]);
    const face = [...SKULLF, ...JAWF[who]].map(FIT[who]), low = F.neck[F.neck.length - 1], fitted = l => m(l.map(FIT[who]), 1, -d), do_ = hairdo('front', wear, who, fitted);
    const neck = [[...m(F.neck, 1, -d), [0, Y(low[1] + 5 - d)], ...m(F.neck, -1, -d).reverse()], 'skin'];
    const top = [...do_.sides, { part: 'head', near: true, shapes: [[[...m(face, 1, -d), ...m(face.slice(1, -1), -1, -d).reverse()], 'skin']], lines: [] }, ...do_.on, ...(X.shades ? [{ part: 'shades', near: true, shapes: [1, -1].map(k => [fitted([[5, 82, 1], [40, 80, 1], [39, 98], [24, 107], [9, 100]].map(([x, y, c]) => [x * k, y, c])), 'extra']), lines: [fitted([[-6, 85], [0, 83], [6, 85]]), fitted([[39, 84], [47, 80]]), fitted([[-39, 84], [-47, 80]])] }] : []), ...(X.beard ? [{ part: 'hair', near: true, shapes: [[fitted(sym([[0, 150], [16, 143], [27, 128], [36, 104], [46, 94, 1], [47, 124], [42, 150], [32, 178], [14, 198], [0, 204]])), 'hair']], lines: [fitted([[0, 164], [0, 186]]), fitted([[18, 158], [13, 182]]), fitted([[-18, 158], [-13, 182]])] }] : []), ...do_.last, ...do_.hats];
    out.unshift(...do_.under);
    const cape = () => ({ part: 'cloak', near: true, shapes: [[loop([[0, ny - 4], [nx + 10, ny - 4], [S_[2][0] + 8, S_[2][1] - 6], [S_[4][0] + 12, S_[4][1]], [S_[4][0] + 20, 420], [S_[4][0] + 26, 640], [S_[4][0] + 30, 868, 1], [84, 884], [0, 876]]), 'extra']], lines: [[.3, .5], [.72, .42], [-.18, .4], [-.55, .5]].map(([k, l]) => m([[S_[4][0] * k * .8, 876 - 460 * l * 1.5], [S_[4][0] * k * 1.05, 740], [S_[4][0] * k * 1.18, 878]], 1)) }), S_ = F.shirt;
    const mantle = () => { if (!X.cloak) return; const y4 = S_[4][1];
      out.push({ part: 'cloak', near: true, shapes: both([[2, F.dip + 12, 1], [nx - 12, ny + 10], [nx - 2, ny - 14, 1], [nx + 18, ny - 6], [S_[2][0] + 6, S_[2][1] - 6], [S_[3][0] + 8, S_[3][1] - 4], [S_[4][0] + 9, y4 + 12, 1], [104, y4 + 24], [58, y4 + 8], [18, F.dip + 44, 1]]).map(q => [q, 'extra']), lines: both([[70, S_[2][1] + 4], [84, y4 - 20], [86, y4 + 14]]) }, { part: 'cloak', near: true, shapes: [[m(ring(0, F.dip + 25, 11), 1, -d), 'gold']], lines: [] }); };
    const extras = () => {
      mantle();
      const h = who === 'man' ? q => q : ([x, y, k]) => [x * .92 - 5, y - 6, k], t = F.dip, e = [[4, t + 4, 1], [36, t + 4, 1], [44, t + 80], [44, t + 148, 1], [10, t + 152, 1], [8, t + 80]];
      if (X.mitts && !p.arms) for (const k of [1, -1]) out.push({ part: 'mitten', near: true, shapes: [[m([[96, 500, 1], [92, 536], [86, 560], [93, 577], [103, 574], [106, 595], [120, 603], [135, 589], [142, 556], [139, 528], [136, 500, 1]].map(h), k, -d), 'extra']], lines: [m([[94, 520], [116, 525], [138, 520]].map(h), k, -d), m([[103, 574], [109, 562], [111, 548]].map(h), k, -d)] });
      if (X.scarf) out.push({ part: 'scarf', near: true, shapes: [[m(e, 1, -d), 'extra']], lines: [m([[9, t + 128], [44, t + 125]], 1, -d), ...[14, 23, 32, 40].map(x => m([[x, t + 151], [x + 1, t + 164]], 1, -d))] },
        { part: 'scarf', near: true, shapes: [[loop([[0, t + 26], [28, t + 18], [nx + 16, ny + 8], [nx + 18, ny - 18], [nx + 2, ny - 36], [18, ny - 26], [0, ny - 24]]), 'extra']], lines: [m([[-nx - 14, ny - 8], [-10, t + 4], [nx + 6, ny - 22]], 1, -d), m([[-24, t + 14], [6, t + 12], [nx + 8, ny]], 1, -d)] });
    };
    const hipX = y => { const q = F.shorts; for (let i = 1; i < 4; i++) if (y <= q[i + 1][1]) return q[i][0] + (q[i + 1][0] - q[i][0]) * (y - q[i][1]) / (q[i + 1][1] - q[i][1]); return q[4][0]; };
    const S = F.shirt, y1 = 424 + T.drop, hem = D || !T.drop ? S.slice(8) : [[Math.max(S[8][0] + E, E > 3 ? F.arm[18][0] + 2 : 0), 350], [Math.max(S[9][0] + 1 + E, E > 3 ? F.arm[17][0] : 0), 405],
      ...(T.hang ? T.flat ? [[hipX(Math.min(480, y1 - 20)) + 9, 480], ...(T.coat ? [[hipX(560) + 14, 580]] : []), [hipX(y1) + (T.coat ? 26 : 10), y1 - 4, 1]] : [[hipX(480) + 9, 480], [hipX(y1 - 30) + 9, y1 - 34, 1], [hipX(y1 - 30) - 6, y1 - 12], [hipX(y1 - 30) - 32, y1 + 6]] : [[hipX(y1 - 6) + E * (T.rib ? .5 : 1), y1 - 6, 1]])];
    const shoulders = S.slice(0, 5).map(([x, y, k], i) => [x + (i > 2 ? E * .7 : 0), y, k]), bottom = D || !T.drop ? 430 : y1 + (T.hang ? T.flat ? 5 : 10 : 2);
    const vee0 = G([[0, 184 + (264 - (T.v || 0)) * 1.13]])[0][1], skinny = T.under === 'skin', nip = skinny ? [[F.collar[0][0], F.collar[0][1], 1]] : F.collar, low2 = p.back ? [0, Y(ny + 6 - d)] : skinny ? [0, Y(vee0 - d), 1] : [0, Y(F.dip - d)], nap = p.back ? [[nx - 8, ny + 3]] : nip;
    const shape = half => [...m(half, 1, -d), [0, Y(bottom)], ...m(half, -1, -d).reverse(), ...m(nap, -1, -d), low2, ...m(nap, 1, -d)];
    const deco = { '1': [], '-1': [] };
    const posed = (torso, under) => {
      const A = F.arm, outer = A.slice(0, 9), inner = A.slice(10).reverse(), J = [(A[0][0] + A[20][0]) / 2 - 2, A[0][1] - 32], ey = 402, o = y => edgeAt(outer, y), n = y => edgeAt(inner, y), c = y => (o(y) + n(y)) / 2, g = grow ? q => { const [x, y] = grow.arms(q[0], Y(q[1] - d)); return [x, y, q[2]]; } : q => [q[0], Y(q[1] - d), q[2]];
      const upper = (w, to) => { const T0 = J[1], v = to ? [[o(to) + w + 2, to, 1], [c(to), to + 6], [n(to) - 2 - w * .3, to, 1]] : [[o(ey) + w, ey - 8], [c(ey) + 14, ey + 18], [c(ey) - 12, ey + 17], [n(ey) - w * .3, ey - 6]], ys = [T0 + 40, T0 + 72, T0 + 116].filter(y => y < (to || ey) - 14); return [[J[0] - 20, T0 + 2], [J[0] - 2, T0 - 26], [J[0] + 20, T0 - 14], [o(T0 + 30) - 3 + w, T0 + 12], ...ys.map(y => [o(y) + w, y]), ...v, ...[...ys].reverse().map(y => [n(y) - w * .3, y])]; };
      const fore = w => [[n(ey) - w * .3, ey - 2], [c(ey) - 10, ey - 18], [c(ey) + 12, ey - 18], [o(ey) + w, ey - 2], [o(446) + w, 446], ...(w === null ? [] : [[o(500) + w * .5 + 3, 508, 1], [c(500), 514], [n(500) - 4, 508, 1]]), [n(446) - w * .3, 446]];
      const bare_ = [...fore(0).slice(0, 5), ...A.slice(5, 16), [n(446), 446]], gy = 512, hand = [[n(500) - 3, gy - 8, 1], [o(500) + 3, gy - 8, 1], ...A.slice(6, 14)];
      const jo = g(J), el = g([c(ey), ey]), turn = (q, a, r) => { const x = q[0] - a[0], y = q[1] - a[1], s = Math.sin(r * RAD), k = Math.cos(r * RAD); return [a[0] + x * k + y * s, a[1] - x * s + y * k]; };
      return [-1, 1].map((s, i) => {
        if (under !== undefined && !!(p.under || [])[i] !== under) return [];
        const [out_ = 0, bend = 0, fl = 1, ul = 1] = p.arms[i] || [], keep = (q, k) => { const r = [q[0] * s, q[1]]; if (k) r.push(1); return r; }, U = q => { const r = g(q); r[1] = jo[1] + (r[1] - jo[1]) * ul; return turn(r, jo, out_); }, e = U([c(ey), ey]);
        const Fo = q => { const r = g(q), z = [e[0] + r[0] - el[0], e[1] + (r[1] - el[1]) * fl]; return turn(z, e, out_ - bend); }, u = l => l.map(q => keep(U(q), q[2])), f = l => l.map(q => keep(Fo(q), q[2]));
        const inv = q => turn([q[0] * s, q[1]], jo, -out_)[1] - jo[1], w = E * .7, steps = [], add = (up, fo, extra) => {
          const st = { part: 'arm', near: true, posed: true, root: [jo[0] * s, jo[1]], shapes: [...up, ...fo], ...extra };
          if (torso) { st.within = torso; const b = trace(torso), id = { inv: q => q }; st.seams = [...(up.length ? overlap(up, b, id, q => inv(q) > 44, true) : []), ...(fo.length ? overlap(fo, b, id, () => true, true) : [])]; }
          steps.push(st);
        };
        const at = Fo([c(500) + 4, 556]);
        const under_ = upper(0), tuckIn = under_.map(([x, y, k], j) => j < 4 || y < J[1] + 80 ? [c(J[1] + 60) + (x - c(J[1] + 60)) * .82, y + (j < 4 ? 12 : 0), k] : [x, y, k]);   // under a sleeve the skin stays clear of its edge
        add([[u(bare ? under_ : tuckIn), 'skin']], [[f(bare_), 'skin'], ...(p.gloves ? [[f(hand), 'glove']] : [])], { lines: [f(F.thumb)], hand: [at[0] * s, at[1], (out_ - bend) * s] });
        if (X.mitts) add([], [[f(hand), 'extra']], { lines: [f([[n(500), gy + 8], [c(500), gy + 13], [o(500), gy + 8]])] });
        if (bare) return steps;
        if (T.long) add([[u(upper(w)), armTag]], [[f(fore(w)), armTag]], { lines: [f([[o(490) + w * .6 + 2, 488], [c(490), 494], [n(490) - 3, 488]])] });
        else add([[u(upper(w, T.roll ? 0 : S[5][1])), armTag]], [], { lines: [] });
        const bent = (x, y) => { const q = [x * s, y + 976 + d], k = ease((q[1] - ey + 14) / 28), a = U(q), b = Fo(q); return [(a[0] + (b[0] - a[0]) * k) * s, a[1] + (b[1] - a[1]) * k]; };
        const plain = F_ => (x, y) => { const q = F_([x * s, y + 976 + d]); return [q[0] * s, q[1]]; }, step = o => steps.push({ part: 'arm', near: true, posed: true, root: [jo[0] * s, jo[1]], shapes: [], ...o });
        for (const [clip, how] of [[u(upper(w)), plain(U)], [f(fore(w)), plain(Fo)]]) deco[s].filter(q => q.cloth).forEach((q, i) => { if (!i) step({ fill: [clip, armTag] }); step({ ...(q.fine ? { fine: q.fine.map(k => ({ clip: [clip], lines: moved(k.lines, how) })) } : {}), ...(q.blobs ? { blobs: q.blobs.map(k => ({ clip, shapes: moved(k.shapes, how) })) } : {}) }); });
        for (const q of deco[s]) if (!q.cloth) steps.push({ part: 'arm', near: true, posed: true, root: [jo[0] * s, jo[1]], shapes: [], ...moved(q, bent) });
        return steps;
      }).flat();
    };
    const bib = () => {
      if (!pantsOn || !pantsOn.bib || T.hang || T.open || T.vest || T.collar && T.collar !== 'shirt' || T.ease > 11) return;
      const w = S[9][0] + 6 + E;
      if (pantsOn.bib === 'straps') { for (const k of [1, -1]) out.push({ part: 'detail', near: true, shapes: [[m(G([[34, 412, 1], [46, 412, 1], [58, 206, 1], [44, 200, 1]]), k, -d), 'accent']] }); return; }
      for (const k of [1, -1]) out.push({ part: 'detail', near: true, shapes: [[m(G([[30, 300, 1], [44, 300, 1], [58, 206, 1], [44, 200, 1]]), k, -d), 'pants']] });
      out.push({ part: 'detail', near: true, shapes: [[loop([[0, G([[0, 288]])[0][1]], ...G([[48, 288, 1], [50, 340]]), [w - 8, 396], [w, 440, 1], [0, 446]]), 'pants']], lines: [m(G([[-24, 316, 1], [24, 316, 1], [24, 352, 1], [0, 360, 1], [-24, 352, 1], [-24, 316, 1]]), 1), ...both(G([[37, 298], [37.1, 298]]))] });
    };
    if (bare) {
      const skin = [...F.neck.slice(0, 3), ...(p.arms ? [...S.slice(1, 4), [S[4][0] - 14, S[4][1] + 8], [S[7][0] + 2, S[7][1] - 4]] : [...S.slice(1, 5), [F.arm[1][0], F.arm[1][1], 1], [F.arm[19][0], F.arm[19][1] + 4, 1]]), ...S.slice(8)], torso = [...m(skin, 1, -d), [0, Y(bottom)], ...m(skin, -1, -d).reverse()].map(q => { if (!grow) return q; const r = grow.body(q[0], q[1]); if (q[2]) r.push(1); return r; });
      if (p.arms) out.push(...posed(null, true));
      out.push({ part: 'body', near: true, shapes: [[[...m(skin, 1, -d), [0, Y(bottom)], ...m(skin, -1, -d).reverse()], 'skin'], ...(p.arms ? [] : arms)], lines: [...(p.arms ? [] : thumbs.flat()), ...both(F.pit), ...both(G([[14, 206], [34, 200], [56, 200]]))] });
      const bod = G(cut === 'tube' ? [[0, 268], [40, 264], [84, 258, 1], [86, 300]] : cut === 'tank' ? [[0, 250], [18, 240], [31, 196, 1], [56, 202, 1], [60, 240], [70, 274], [86, 302, 1]] : [[0, 274], [24, 266], [44, 250, 1], [62, 272], [83, 300, 1]]);
      out.push({ part: 'dress', near: true, shapes: [[[...m([...bod, ...S.slice(8)], 1, -d), [0, Y(430)], ...m([...bod, ...S.slice(8)], -1, -d).reverse()], tag]] });
      if (D && D.whole) { const w = out.pop(); out.push({ ...skirt, shapes: [...skirt.shapes, ...w.shapes] }); }
      if (D && D.sash) { const w = S[9][0] + 3; out.push({ part: 'detail', near: true, shapes: [[loop([[0, 404], [w, 396, 1], [w + 2, 428, 1], [0, 438]]), 'accent']] }); }
      bib();
      const o = [[50, 262], [60, 226], [67, 200]], n = [[38, 262], [49, 222], [55, 196]];
      if (cut === 'strap') for (const k of [1, -1]) out.push({ part: 'strap', near: true, shapes: [], fill: [m(G([...o, ...[...n].reverse()]), k, -d), 'dress'], lines: [m(G([[49, 256], ...o.slice(1)]), k, -d), m(G([[39, 254], ...n.slice(1)]), k, -d)] });
      if (p.arms) out.push(...posed(torso, false));
      if (X.cloak) p.back ? out.push(cape()) : out.unshift(cape());
      if (p.back) out.push({ part: 'head', near: true, shapes: top.find(q => q.part === 'head').shapes, lines: [] }, ...headBack(wear, fitted)); else { extras(); out.push(...top); }
      return out;
    }
    if (!p.arms) arms.forEach((a, i) => out.push({ part: 'arm', near: true, shapes: [a], lines: thumbs[1 - i] }));
    else if (p.back && !p.under) out.push(...posed(null));
    const slot = out.length;   // arms behind the body go in here once their sleeves are known
    if (skinny && !p.back) out.push({ part: 'neck', near: true, shapes: [[[[-34, Y(ny + 8 - d), 1], [34, Y(ny + 8 - d), 1], [0, Y(vee0 + 14 - d), 1]], 'skin']] });
    out.push({ part: 'neck', near: true, shapes: [neck] });
    if (skinny && !p.back) out[out.length - 1].fill = [[[-17, Y(ny + 14 - d), 1], [17, Y(ny + 14 - d), 1], [0, Y(vee0 + 8 - d), 1]], 'skin'];
    const half = p.arms ? [...shoulders.slice(0, 4), [S[4][0] - 14 + E * .4, S[4][1] + 8], [S[7][0] + 2, S[7][1] - 4], ...hem] : [...shoulders, [S[5][0] + E * .7 - (T.long || T.roll ? 5 : 0), S[5][1], S[5][2]], S[6], S[7], ...hem], body = shape(half), op = 26;
    if (T.open && !p.back) out.push({ part: 'shirt', near: true, shapes: [[shape([...S.slice(0, 5), S[7], ...S.slice(8)]), 'accent']] });
    if (T.holes) { const z = (x, y) => [x, y, 1]; hem.splice(2, 1, ...[1, .8, .62, .4, .2].map((k, i) => z(hipX(y1) * k, y1 + [-4, 10, -8, 8, -2][i]))); half.splice(8, 99, ...hem); }
    const parts = T.open && !p.back ? both([...half, [op + 5, bottom, 1], [op, 340], [op - 2, 262], [nx - 14, ny + 4, 1]]) : [T.holes ? shape(half) : body];
    const st = { part: 'shirt', near: true, shapes: parts.map(q => [q, armTag]), lines: both(F.pit), fine: [] }, A = F.arm, w = E * .7;
    let sl = null;
    if (T.long) {
      sl = [...A.slice(0, 6).map(([x, y]) => [x + w, y]), [A[5][0] + w * (T.rib ? .4 : 1) + 3, 512, 1], [A[14][0] - 4 + w * .2, 516, 1], ...A.slice(15).map(([x, y]) => [x - 2, y]), [A[20][0], A[20][1] - 10]];
      const cuff = topName === 'long' || topName === 'turtle' ? 505 : 490;
      st.lines = [...both([[A[5][0] + w + 2, cuff], [(A[5][0] + A[14][0]) / 2, cuff + 5], [A[15][0] - 4, cuff + 3]])];
    } else if (T.roll) {
      sl = [...A.slice(0, 3).map(([x, y]) => [x + w, y]), [A[3][0] + w + 2, 408, 1], [A[3][0] - 20, 413], [A[18][0] - 4, 410, 1], ...A.slice(18).map(([x, y]) => [x - 2, y]), [A[20][0], A[20][1] - 10]];
      st.lines = both([[A[3][0] + w + 1, 386], [A[3][0] - 20, 391], [A[18][0] - 3, 388]]);
    }
    const sl0 = sl, sleeve = (k, shape, tag_, lines) => p.arms ? sl0 && deco[k].push({ clip: m(sl0, k, -d), area: [shape, tag_], lines: lines || [[...shape, shape[0]]] }) : lay(m(sl, k, -d), shape, tag_, ...(lines ? [lines] : []));
    if (p.arms) { st.lines = []; sl = [[9000, 9000], [9001, 9000], [9000, 9001]]; }   // posed arms wear plain sleeves of their own: what is drawn on the hanging ones lands off the picture
    else if (sl) {
      st.shapes.push(...both(sl).map(l => [l, armTag]));
      st.lines.push(...both([F.pit[2], F.pit[1], F.pit[0], ...A.slice(T.roll ? 18 : 15, 20).reverse().map(([x, y]) => [x - 2, y])]));
    }
    if (T.plaid) st.fine.push({ clip: [body, m(sl, 1, -d), m(sl, -1, -d).reverse()], lines: plaid((x, y) => [x, Y(y)], -162, 162, 163, 595, 27) });
    if (T.mail) { if (!T.vest) st.fine.push({ clip: [body], lines: rings((x, y) => [x, Y(y)], -150, 150, ny + 8, bottom + 8) }); if (!p.arms) for (const q of both(sl)) st.fine.push({ clip: [q], lines: rings((x, y) => [x, Y(y)], -176, 176, ny + 20, 520) }); }
    if (T.camo) st.blobs = [{ clip: body, shapes: camo((x, y) => [x, Y(y)], -140, 145, ny + 10, bottom) }, ...both(sl).map(l => ({ clip: l, shapes: camo((x, y) => [x + 14, Y(y)], -176, 170, ny + 40, 520) }))];
    if (p.arms && sl0) for (const k of [1, -1]) { const q = m(sl0, k, -d); if (T.mail) deco[k].push({ cloth: true, fine: [{ clip: [q], lines: rings((x, y) => [x, Y(y)], -176, 176, ny + 20, 520) }] }); if (T.plaid) deco[k].push({ cloth: true, fine: [{ clip: [q], lines: plaid((x, y) => [x, Y(y)], -162, 162, 163, 595, 27) }] }); if (T.camo) deco[k].push({ cloth: true, blobs: [{ clip: q, shapes: camo((x, y) => [x + 14, Y(y)], -176, 170, ny + 40, 520) }] }); }
    const cinch = () => { if (!T.cinch) return; const t = T.cinch === 'gold' ? 'gold' : 'dark', y = T.drop ? 408 : 402; lay(body, m([[-190, y, 1], [190, y, 1], [190, y + 23, 1], [-190, y + 23, 1]], 1), t); if (t === 'dark' && !p.back) { if (T.drop) lay(body, m([[14, y + 2, 1], [32, y + 2, 1], [30, y + 66, 1], [18, y + 66, 1]], 1), 'dark'); lay(body, m([[-13, y - 4, 1], [13, y - 4, 1], [13, y + 27, 1], [-13, y + 27, 1]], 1), 'gold'); } };
    if (p.back) {
      const band = (hi, lo) => loop([[0, ny - hi], [nx - 9, ny - hi - 3], [nx + 1, ny - hi + 2, 1], [nx + 8, ny + 6], [nx - 8, ny + lo - 3], [0, ny + lo]]);
      if (T.coat) st.lines.push(m([[0, bottom - 90], [0, bottom - 2]], 1)); out.push(st);
      if (T.vest) { const h = [...G([[24, 192, 1], [62, 200, 1], [70, 236], [74, 272], [88, 304, 1]]), ...hem, [0, bottom]], v = [...m(h, 1, -d), [0, Y(ny + 8 - d)], ...m(h, -1, -d).reverse()]; out.push({ part: 'shirt', near: true, shapes: [[v, 'shirt']] }); if (T.bands) { for (const k of [1, -1]) lay(v, m(G([[36, 180, 1], [54, 180, 1], [58, 330, 1], [40, 330, 1]]), k, -d), 'linen'); for (const y of [326, 384]) lay(v, m(G([[-140, y, 1], [140, y, 1], [140, y + 20, 1], [-140, y + 20, 1]]), 1, -d), 'linen'); } }
      if (T.duty && !K) out.push({ part: 'belt', near: true, shapes: [[loop([[0, 431], [wx + 8, 424, 1], [wx + 11, 444, 1], [0, 452]]), 'dark']] });
      cinch();
      if (T.collar || T.lapel) out.push({ part: 'collar', near: true, shapes: [[T.collar === 'fur' ? puff(band(18, 30), 17, 8) : T.collar === 'hood' ? loop([[0, ny - 20], [nx, ny - 20], [nx + 22, ny + 6], [nx + 14, ny + 60], [0, ny + 92]]) : band(T.collar === 'stand' || T.collar === 'turtle' ? 26 : 13, 20), T.collar === 'fur' ? 'accent' : T.vest ? T.under : 'shirt']] });
      if (p.under) { out.push(...posed(grow ? body.map(q => { const r = grow.body(q[0], q[1]); if (q[2]) r.push(1); return r; }) : body, false)); out.splice(slot, 0, ...posed(null, true)); }
      if (X.cloak) out.push(cape());
      out.push({ part: 'head', near: true, shapes: top.find(q => q.part === 'head').shapes, lines: [] }, ...headBack(wear, fitted)); return out;
    }
    if (T.placket) st.lines.push(m([[9, F.dip + 14], [9, 340], [9, bottom - 2]], 1, -d), ...[0, 1, 2, 3, 4].map(i => dot([0, Y(F.dip + 34 + i * (Math.min(bottom, 560) - F.dip - 60) / 4)])));
    if (T.floral) st.fine.push({ clip: [body], lines: flowered((x, y) => [x, Y(y)], -140, 150, ny + 20, bottom) });
    if (T.coat) st.lines.push(...both([[hipX(500) - 4, 470], [hipX(500) - 26, 530]]), ...[0, 1, 2].map(i => dot([-26, Y(330 + i * 70)])));
    if (topName === 'polo' || T.number) st.lines.push(...both(S.slice(5, 8).map(([x, y]) => [x + (T.number ? w : 0), y - 12])));
    if (topName === 'polo') st.lines.push(m([[-9, F.dip + 6, 1], [-9, F.dip + 66, 1], [9, F.dip + 66, 1], [9, F.dip + 6, 1]], 1, -d), dot([0, Y(F.dip + 30)]), dot([0, Y(F.dip + 50)]));
    if (T.rib) for (const l of T.open ? both([[op + 3, y1 - 22], [hipX(y1 - 26) + E * .6, y1 - 26]]) : [m([[-hipX(y1 - 26) - E * .6, y1 - 26], [0, y1 - 18], [hipX(y1 - 26) + E * .6, y1 - 26]], 1)]) st.lines.push(l);
    if (T.buttons) st.lines.push(...[0, 1, 2, 3].map(i => dot([op + 11, Y(330 + i * 44)])));
    if (T.flight) st.lines.push(...both(G([[26, 262], [52, 300]])));
    if (T.zip) st.lines.push(m([[0, F.dip], [0, bottom - 2]], 1, -d));
    out.push(st);
    if (T.quilt) {
      for (const k of [1, -1]) sleeve(k, [[0, 0], [1, 0], [0, 1]], 'shirt', [310, 360, 410, 460].map(y => m([[190, y], [A[2][0] - 20, y + 8], [A[18][0] - 6, y + 2]], k)));
      lay(body, [[0, 0], [1, 0], [0, 1]], 'shirt', [262, 310, 360, 410].map(y => { const x = y < 300 ? F.pit[2][0] - 3 : y < 320 ? F.pit[0][0] - 3 : 190; return m([[-x, y], [0, y + 8], [x, y]], 1); }));
    }
    if (T.pockets) {
      const pk = G([[26, 262, 1], [62, 262, 1], [62, 298, 1], [44, 308, 1], [26, 298, 1]]);
      out.push(...[-1, 1].map(k => ({ part: 'pocket', near: true, shapes: [[m(pk, k, -d), 'shirt']], fine: T.plaid ? [{ clip: [m(pk, k, -d)], lines: plaid((x, y) => [x, Y(y)], -81, 81, 217, 350, 27) }] : [], lines: [m(G([[26, 274], [44, 280], [62, 274]]), k, -d)] })));
    }
    if (T.stripe) for (const k of [1, -1]) sleeve(k, m([...A.slice(0, 6).map(([x, y], i) => [x + w - 13, y, i ? 0 : 1]), [A[5][0] + w - 12, 490, 1], [220, 490, 1], [220, A[0][1], 1]], k, -d), 'accent', [m([...A.slice(0, 6).map(([x, y]) => [x + w - 13, y]), [A[5][0] + w - 12, 490]], k, -d)]);
    if (T.sash) { lay(body, m([[-150, 412, 1], [150, 412, 1], [150, 436, 1], [-150, 436, 1]], 1), 'shirt'); lay(body, m([[-14, 407, 1], [14, 407, 1], [14, 441, 1], [-14, 441, 1]], 1), 'shirt'); }
    if (T.snowy) {
      const y = G([[0, 268]])[0][1]; lay(body, m([[-150, y, 1], [150, y, 1], [150, y + 44, 1], [-150, y + 44, 1]], 1, -d), 'accent'); out[out.length - 1].lines.push(m([...Array(21)].map((_, i) => [-140 + i * 14, y + (i % 2 ? 12 : 32), 1]), 1, -d));
      for (const k of [1, -1]) sleeve(k, m([[60, y, 1], [190, y, 1], [190, y + 44, 1], [60, y + 44, 1]], k, -d), 'accent');
    }
    let over = body;
    if (T.vest) {
      const h = [...G([[24, 192, 1], [62, 200, 1], [70, 236], [74, 272], [88, 304, 1]]), ...(T.tie ? [[S[8][0] + 4, 352], [S[9][0] + 5, 400], [F.shorts[1][0] + 5, 434, 1], [18, 456, 1], [0, 436, 1]] : [...hem, [0, bottom]])];
      over = [...m(h, 1, -d), ...m(h, -1, -d).reverse()]; out.push({ part: 'shirt', near: true, shapes: [[over, 'shirt']] });
    }
    if (T.v && !skinny) {
      const vy = vee0, c = F.collar[0], linen = T.under === 'linen', top = linen ? [[nx - 6, ny - 8, 1], [nx - 12, ny + 14]] : [[c[0], c[1], 1]];
      const vee = [...m(top, 1, -d), [0, Y(vy - d), 1], ...m([...top].reverse(), -1, -d), [0, Y((linen ? ny - 6 : F.dip) - d), linen ? 1 : 0]];
      out.push({ part: 'detail', near: true, shapes: [[vee, T.under]] });
      if (T.tie) out.push({ part: 'detail', near: true, shapes: [[m([[-6, F.dip + 24, 1], [6, F.dip + 24, 1], [11, vy - 22], [0, vy - 3, 1], [-11, vy - 22]], 1, -d), 'accent'], [m([[-10, F.dip + 6, 1], [10, F.dip + 6, 1], [6, F.dip + 26, 1], [-6, F.dip + 26, 1]], 1, -d), 'accent']], lines: [m([[-6, F.dip + 25], [6, F.dip + 25]], 1, -d)] });
      if (T.lapel) {
        const q = [[nx - 4, ny - 10, 1], [nx + 10, ny + 4], ...G([[62, 252, 1], [50, 260, 1], [64, 274, 1]]), [2, vy + 6, 1], [nx - 14, (ny + vy) / 2 - 10], [nx - 16, ny + 18]];
        out.push({ part: 'detail', near: true, shapes: both(q).map(l => [l, T.lapel === 'satin' ? 'accent' : 'shirt']), lines: [m([[0, vy + 4], [4, vy + 60], [12, bottom - 18], [26, bottom + 1]], 1, -d), dot([-7, Y(vy + 14)]), ...(T.under === 'linen' ? [dot([-7, Y(vy + 50)])] : []), ...both([[hipX(470) - 34, 474], [hipX(470) - 4, 470]])] });
      } else if (T.vest) out.push({ part: 'detail', near: true, shapes: [], lines: [m([[0, vy], [0, T.tie ? 436 : bottom]], 1, -d), ...(T.tie ? [0, 1, 2, 3].map(i => dot([-8, Y(vy + 14 + i * (412 - vy) / 3)])) : [])] });
    }
    if (T.plate) { for (const k of [1, -1]) sleeve(k, m([[40, 150, 1], [200, 150, 1], [200, S[4][1] + 34, 1], [122, S[4][1] + 54], [60, S[4][1] + 34, 1]], k, -d), 'shirt'); lay(over, [[0, 0], [1, 0], [0, 1]], 'shirt', [m([[0, F.dip + 10], [0, 396]], 1, -d), m(G([[-74, 330], [0, 352], [74, 330]]), 1, -d), m([[-110, 452], [0, 462], [110, 452]], 1, -d)]); }
    if (T.crest) lay(over, m(G([[0, 268, 1], [30, 308, 1], [0, 356, 1], [-30, 308, 1]]), 1, -d), 'gold', [m(G([[0, 268, 1], [30, 308, 1], [0, 356, 1], [-30, 308, 1], [0, 268, 1]]), 1, -d), m(G([[0, 268], [0, 356]]), 1, -d), m(G([[-30, 308], [30, 308]]), 1, -d)]);
    if (T.lace) { const a = T.lace === 2 ? vee0 + 12 : F.dip + 24, z = T.lace === 2 ? 392 : vee0 - 6, n = T.lace === 2 ? 4 : 2, w = T.lace === 2 ? 11 : 8, L = [...Array(n)].flatMap((_, i) => { const y = a + (z - a) * i / n, q = a + (z - a) * (i + .8) / n; return [m([[-w, y], [w, q]], 1, -d), m([[w, y], [-w, q]], 1, -d)]; }); out.push({ part: 'detail', near: true, shapes: [], lines: L }); }
    cinch();
    if (T.bands) {
      for (const k of [1, -1]) lay(over, m(G([[36, 180, 1], [54, 180, 1], [58, 330, 1], [40, 330, 1]]), k, -d), 'linen');
      for (const y of [326, 384]) lay(over, m(G([[-140, y, 1], [140, y, 1], [140, y + 20, 1], [-140, y + 20, 1]]), 1, -d), 'linen');
    }
    if (T.reflect) {
      const c = G([[0, 306]])[0][1], in1 = sl.slice(-6).map(q => q[0]).reduce((a, b) => Math.min(a, b)) + 1;
      for (const [y, x] of [[c, in1], [y1 - 46, 170]]) lay(body, m([[-x, y, 1], [x, y, 1], [x, y + 24, 1], [-x, y + 24, 1]], 1, -d), 'accent', [m([[-x, y], [x, y]], 1, -d), m([[-x, y + 24], [x, y + 24]], 1, -d)]);
      for (const k of [1, -1]) sleeve(k, m([[60, 442, 1], [190, 442, 1], [190, 464, 1], [60, 464, 1]], k, -d), 'accent', [m([[60, 442], [190, 442]], k, -d), m([[60, 464], [190, 464]], k, -d)]);
    }
    if (T.pouches) for (const x of [-52, -16, 20]) lay(over, m(G([[x, 352, 1], [x + 32, 352, 1], [x + 32, 398, 1], [x, 398, 1]]), 1, -d), 'shirt', [m(G([[x, 352, 1], [x + 32, 352, 1], [x + 32, 398, 1], [x, 398, 1], [x, 352, 1]]), 1, -d), m(G([[x, 366], [x + 32, 366]]), 1, -d)]);
    if (T.pouches) lay(over, m(G([[-30, 272, 1], [30, 272, 1], [30, 296, 1], [-30, 296, 1]]), 1, -d), 'shirt');
    if (T.ribbons) { const q = (l) => m(G(l), 1, -d); lay(body, q([[49, 284, 1], [79, 284, 1], [79, 304, 1], [49, 304, 1]]), 'accent', [q([[49, 284, 1], [79, 284, 1], [79, 304, 1], [49, 304, 1], [49, 284, 1]]), q([[49, 294], [79, 294]]), q([[59, 284], [59, 304]]), q([[69, 284], [69, 304]])]); }
    if (T.badge) { const [x, y] = G([T.pockets ? [56, 230] : [44, 262]])[0]; out.push({ part: 'badge', near: true, shapes: [[m(badge(x, y, wear.hat), 1, -d), 'gold']] }); }
    if (T.duty && !K) out.push({ part: 'belt', near: true, shapes: [[loop([[0, 431], [wx + 8, 424, 1], [wx + 11, 444, 1], [0, 452]]), 'dark'], ...both([[34, 426, 1], [56, 424, 1], [58, 464, 1], [36, 466, 1]]).map(q => [q, 'dark']), [m([[-12, 429, 1], [12, 429, 1], [12, 453, 1], [-12, 453, 1]], 1), 'gold']] });
    if (rank.chevrons) { const n = rank.chevrons, x = (A[1][0] + A[18][0]) / 2 + w + 2, y = T.long ? A[2][1] - 44 : S[4][1] - (n > 2 ? 22 : 12); for (const k of [1, -1]) for (const q of chevrons(n, x, y, who === 'man' ? 15 : 12)) if (p.arms) deco[k].push({ part: 'rank', shapes: [[m(q, k, -d), 'gold']] }); else out.push({ part: 'rank', near: true, shapes: [[m(q, k, -d), 'gold']] }); }
    else if (rank.bars || rank.stars) {
      const n = rank.bars || rank.stars, a = S[1], b = S[2], u = (t, h) => [a[0] - 6 + (b[0] - a[0] + 10) * t, a[1] + 4 + (b[1] - a[1] + 5) * t + h];
      for (const k of [1, -1]) { out.push({ part: 'rank', near: true, shapes: [[m([[...u(0, 0), 1], [...u(1, 0), 1], [...u(1, 17), 1], [...u(0, 17), 1]], k, -d), 'dark']] });
        for (let i = 0; i < n; i++) { const t = (i + 1) / (n + 1), c = u(t, 8.5); out.push({ part: 'rank', near: true, shapes: [[m(rank.bars ? [[...u(t - .06, 3), 1], [...u(t + .06, 3), 1], [...u(t + .06, 14), 1], [...u(t - .06, 14), 1]] : star(c[0], c[1], n > 1 ? 6 : 8), k, -d), 'gold']] }); } }
    }
    if (T.number) out.push({ part: 'detail', near: true, shapes: [[m(G([[-24, 282, 1], [26, 282, 1], [26, 298, 1], [6, 368, 1], [-14, 368, 1], [6, 300, 1], [-24, 300, 1]]), 1, -d), 'accent']] });
    if (T.patches) { lay(body, m(G([[18, 268, 1], [60, 262, 1], [64, 304, 1], [22, 310, 1]]), 1, -d), 'accent'); lay(body, m([[-62, 396, 1], [-20, 402, 1], [-24, 440, 1], [-66, 434, 1]], 1, -d), 'accent'); for (const k of [1, -1]) sleeve(k, m([[A[3][0] - 26, 392, 1], [A[3][0] + 2, 390, 1], [A[3][0], 424, 1], [A[3][0] - 28, 422, 1]], k, -d), 'accent'); }
    if (T.holes) { lay(body, m(G([[30, 292], [48, 286], [56, 300], [44, 314], [30, 308]]), 1, -d), 'skin'); lay(body, m([[-40, 396], [-24, 392], [-20, 408], [-36, 412]], 1, -d), 'skin'); }
    bib();
    if (T.collar === 'shirt' && T.open) out.push({ part: 'collar', near: true, shapes: both([[op - 4, F.dip + 44, 1], [nx - 13, ny + 6], [nx - 2, ny - 12, 1], [nx + 14, ny + 6], [nx + 16, ny + 46, 1]]).map(q => [q, 'shirt']) });
    else if (T.collar === 'shirt') out.push({ part: 'collar', near: true, shapes: both([[4, F.dip + 14, 1], [nx - 14, ny + 8], [nx - 2, ny - 12, 1], [nx + (T.v ? 6 : 12), ny + 6], [nx + (T.v ? -4 : 2), ny + (T.v ? 38 : 44), 1]]).map(q => [q, T.under || 'shirt']) });
    if (T.bow) out.push({ part: 'detail', near: true, shapes: both([[4, F.dip + 9, 1], [27, F.dip - 1, 1], [27, F.dip + 27, 1], [4, F.dip + 17, 1]]).map(q => [q, 'accent']).concat([[m([[-6, F.dip + 7], [6, F.dip + 7], [6, F.dip + 19], [-6, F.dip + 19]], 1, -d), 'accent']]) });
    if (T.collar === 'stand') out.push({ part: 'collar', near: true, shapes: T.open ? both([[op - 4, F.dip + 34, 1], [nx + 8, ny + 8], [nx + 5, ny - 22, 1], [nx - 6, ny - 24, 1], [nx - 12, ny + 8]]).map(q => [q, 'shirt']) : [[loop([[0, F.dip + 14], [22, F.dip + 8], [nx + 8, ny + 6, 1], [nx + 5, ny - 26, 1], [16, ny - 12], [0, ny - 8]]), 'shirt']], lines: T.open ? [] : [m([[0, ny - 8], [0, F.dip + 14]], 1, -d)] });
    if (T.collar === 'turtle') out.push({ part: 'collar', near: true, shapes: [[loop([[0, F.dip + 8], [22, F.dip + 2], [nx + 1, ny + 3, 1], [nx - 1, ny - 34, 1], [16, ny - 24], [0, ny - 22]]), 'shirt']], lines: [m([[-nx, ny - 10], [0, ny + 4], [nx, ny - 10]], 1, -d)] });
    if (T.collar === 'fur') out.push({ part: 'collar', near: true, shapes: both([[2, F.dip + 60], [30, F.dip + 40], [nx + 30, ny + 26], [nx + 32, ny - 4], [nx + 10, ny - 24], [nx - 8, ny - 14], [16, F.dip + 4], [2, F.dip + 16]]).map(q => [puff(q, 17, 8), 'accent']) });
    if (T.collar === 'hood') {
      const h = y1, pw = 50 * gx;
      if (!T.coat && !T.plainhood) st.lines.push(m([[-pw, h - 104, 1], [pw, h - 104, 1]], 1), ...both([[pw, h - 104, 1], [pw + 6, h - 82], [pw + 20, h - 60, 1], [pw + 20, h - 23, 1]]));
      out.push({ part: 'hood', near: true, shapes: [[[...m([[0, F.dip + 34, 1], [24, F.dip + 22], [nx + 14, ny + 14], [nx + 26, ny - 6], [nx + 14, ny - 24], [nx - 3, ny - 24, 1], [nx - 7, ny - 4], [17, F.dip - 10], [0, F.dip - 3, 1]], 1, -d), ...m([[17, F.dip - 10], [nx - 7, ny - 4], [nx - 3, ny - 24, 1], [nx + 14, ny - 24], [nx + 26, ny - 6], [nx + 14, ny + 14], [24, F.dip + 22]], -1, -d)], 'shirt']], lines: [...both([[nx + 6, ny - 14], [nx + 4, ny + 4], [18, F.dip + 14]]), ...both([[13, F.dip + 28], [15, F.dip + 60], [14, F.dip + 92]])] });
    }
    if (p.arms) { out.push(...posed(grow ? body.map(q => { const r = grow.body(q[0], q[1]); if (q[2]) r.push(1); return r; }) : body, p.under ? false : undefined)); if (p.under) out.splice(slot, 0, ...posed(null, true)); }
    if (p.nod) for (const q of top) { const k = p.nod, f = (x, y) => [x, -792 + (y + 792) * (1 - .1 * k) + k * (16 + (q.part === 'head' ? 0 : 20 * Math.min(1, Math.max(0, (y + (who === 'man' ? 958 : 930)) / 30)))) * Math.min(1, Math.max(0, (-776 - y) / 60))]; for (const n of ['shapes', 'lines', 'fine', 'fill']) if (q[n]) q[n] = moved(q[n], f); }
    if (X.cloak) out.unshift(cape());
    extras(); out.push(...top);
    return out;
  }

  function ink(ctx, steps, o = {}) {
    const W = o.line || 6, INK = o.ink || '#111', PAPER = o.paper || '#fff', hue = part => o.colors && o.colors[part] || PAPER;
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const s of steps) {
      const shapes = s.shapes.map(([pts]) => curve(pts, true));
      ctx.strokeStyle = INK; ctx.lineWidth = W * 2;
      if (s.within) {
        for (const l of s.seams) { ctx.beginPath(); l.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); }
        const c = new Path2D(); c.rect(-5000, -5000, 10000, 10000); c.addPath(curve(s.within, true));
        ctx.save(); ctx.clip(c, 'evenodd'); shapes.forEach(q => ctx.stroke(q)); ctx.restore();
      } else shapes.forEach(q => ctx.stroke(q));
      shapes.forEach((q, i) => { ctx.fillStyle = hue(s.shapes[i][1]); ctx.fill(q); });
      for (const f of s.blobs || []) { ctx.save(); ctx.clip(curve(f.clip, true)); ctx.fillStyle = hue(f.tag || 'accent'); ctx.lineWidth = W * .42; f.shapes.forEach(q => { const c = curve(q, true); if (o.colors) ctx.fill(c); else ctx.stroke(c); }); ctx.restore(); }
      if (s.fill) { ctx.fillStyle = hue(s.fill[1]); ctx.fill(curve(s.fill[0], true)); }
      ctx.lineWidth = W;
      if (s.clip) { ctx.save(); ctx.clip(curve(s.clip, true)); }
      if (s.area) { ctx.fillStyle = hue(s.area[1]); ctx.fill(curve(s.area[0], true)); }
      (s.lines || []).forEach(l => ctx.stroke(curve(l)));
      if (s.edge) ctx.stroke(curve(s.edge));
      if (s.clip) ctx.restore();
      for (const f of s.fine || []) {
        ctx.save(); ctx.lineWidth = W * .42;
        if (f.clip) { const c = new Path2D(); f.clip.forEach(q => c.addPath(curve(q, true))); ctx.clip(c); }
        f.lines.forEach(l => ctx.stroke(curve(l))); ctx.restore();
      }
    }
  }
  return { side, front, ink, curve, frame, shoeDrop, LEN, TOPS, BOTTOMS, PANTS, SKIRTS, DRESSES, SHOES, HAIRS, HATS, HAIR0, EXTRAS, RANKS, SLIDERS, NOSES, profile, build };
})();

const Styles = (() => {
  const { LEN, shoeDrop } = Figure, RAD = Math.PI / 180;
  function track(keys, loop = true) {
    const n = keys.length, span = 1;
    const get = i => loop ? [keys[(i % n + n) % n][0] + Math.floor(i / n) * span, keys[(i % n + n) % n][1]] : keys[Math.max(0, Math.min(n - 1, i))];
    const slope = i => { const a = get(i - 1), b = get(i + 1); return b[0] === a[0] ? 0 : (b[1] - a[1]) / (b[0] - a[0]); };
    return t => {
      if (loop) t = ((t % 1) + 1) % 1;
      let i = loop ? -1 : 0; while (i < (loop ? n : n - 2) && get(i + 1)[0] <= t) i++;
      const a = get(i), b = get(i + 1), h = b[0] - a[0] || 1, u = Math.max(0, Math.min(1, (t - a[0]) / h));
      const u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * slope(i) + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * h * slope(i + 1);
    };
  }
  function reachFor(x, y, foot, toe) {
    const a = LEN.thigh, b = LEN.shin, d = Math.min(Math.hypot(x, y), a + b - .5), acos = v => Math.acos(Math.max(-1, Math.min(1, v)));
    const knee = Math.PI - acos((a * a + b * b - d * d) / (2 * a * b)), thigh = Math.atan2(x, y) + acos((a * a + d * d - b * b) / (2 * a * d));
    return { thigh: thigh / RAD, knee: knee / RAD, foot, toe };
  }
  function gait(pitch, stance, stride, hip, x0, air) {
    const shoe = t => { const foot = pitch(t), out = Math.max(0, Math.min(1, (t - stance + .01) / .14)), hold = t > .9 ? 0 : 1 - out * out * (3 - 2 * out); return { foot, toe: Math.max(0, Math.min(26, -foot)) * hold }; };
    const roll = foot => { const f = foot * RAD, e = Math.max(0, Math.min(1, (foot + 6) / 12)), k = e * e * (3 - 2 * e), px = 46 - 73 * k, py = 52 + 3 * k; return px - (px * Math.cos(f) + py * Math.sin(f)); };
    const X = [], Y = [], r0 = roll(pitch(0));
    for (let i = 0; i <= 24; i++) { const t = stance * i / 24, L = shoe(t); X.push([t, x0 + roll(L.foot) - r0 - stride * t]); Y.push([t, shoeDrop(L)]); }
    for (const [t, x, y] of air) { X.push([t, x]); Y.push([t, y]); }
    const x = track(X), y = track(Y);
    return t => { t = ((t % 1) + 1) % 1; const L = shoe(t); return reachFor(x(t), hip(t) - y(t), L.foot, L.toe); };
  }
  function reach(L) {
    return LEN.thigh * Math.cos(L.thigh * RAD) + LEN.shin * Math.cos((L.thigh - L.knee) * RAD) + shoeDrop(L);
  }
  const WALKFOOT = track([[0, 17], [.06, 10], [.12, 3], [.18, 0], [.32, 0], [.42, -7], [.52, -25], [.62, -54], [.7, -60], [.8, -30], [.9, 8], [.96, 17]]);
  const RUNFOOT = track([[0, 9], [.06, 3], [.12, 0], [.2, -2], [.28, -17], [.36, -50], [.46, -76], [.56, -90], [.66, -86], [.76, -58], [.84, -22], [.92, 6]]);
  const STYLES = {
    normal: { name: 'Normal', walk: { far: 1, secs: 1.08, hip: 497, bob: 8, foot: 1, lean: 4, tilt: 2, head: -1, swing: 22, arm: 1, elbow: 18, bend: 11, flow: .42 }, run: { far: 1, secs: .7, hip: 480, bob: 15, foot: 1, lean: 21, tilt: 9, head: -2, swing: 34, arm: -20, elbow: 92, flow: 1 },
      stand: { lean: 1, head: 0, knee: 0, arm: 0, elbow: 0, secs: 2.6 }, jump: { high: 1, deep: 1, secs: 1.25 } },
    old: { name: 'Old', walk: { far: .56, secs: 1.3, hip: 489, bob: 3.5, foot: .5, lean: 21, tilt: 7, head: 3, swing: 9, arm: -8, elbow: 36, bend: 4, flow: .2 }, run: { far: .5, secs: .74, hip: 474, bob: 6, foot: .55, lean: 23, tilt: 9, head: 0, swing: 16, arm: -14, elbow: 74, flow: .45 },
      stand: { lean: 19, head: 3, knee: 8, arm: -8, elbow: 26, secs: 3.4 }, jump: { high: .3, deep: .62, secs: 1.45 } },
    tired: { name: 'Tired', walk: { far: .78, secs: 1.42, hip: 491, bob: 6, foot: .72, lean: 11, tilt: 2, head: 17, swing: 13, arm: -7, elbow: 9, bend: 4, flow: .26 }, run: { far: .68, secs: .8, hip: 476, bob: 10, foot: .74, lean: 24, tilt: 8, head: 9, swing: 20, arm: -10, elbow: 52, flow: .6 },
      stand: { lean: 9, head: 17, knee: 3, arm: -7, elbow: -3, secs: 3.2 }, jump: { high: .55, deep: .85, secs: 1.45 } },
    spry: { name: 'Spry', walk: { far: .97, secs: .86, hip: 499, bob: 13, foot: 1.12, lean: 2, tilt: 1, head: -4, swing: 30, arm: 0, elbow: 32, bend: 14, flow: .5 }, run: { far: .9, secs: .58, hip: 484, bob: 20, foot: 1.04, lean: 15, tilt: 6, head: -3, swing: 38, arm: -18, elbow: 98, flow: 1 },
      stand: { lean: -1, head: -3, knee: 0, arm: 2, elbow: 8, secs: 1.9 }, jump: { high: 1.25, deep: .9, secs: 1.1 } },
    athletic: { name: 'Athletic', walk: { far: 1.1, secs: 1.02, hip: 490, bob: 8, foot: 1.05, lean: 5, tilt: 3, head: -2, swing: 27, arm: -3, elbow: 38, bend: 16, flow: .5 }, run: { far: 1.14, secs: .64, hip: 467, bob: 17, foot: 1.06, lean: 23, tilt: 11, head: -5, swing: 46, arm: -20, elbow: 96, flow: 1.1 },
      stand: { lean: 0, head: -1, knee: 2, arm: 3, elbow: 10, secs: 2.4 }, jump: { high: 1.4, deep: 1.08, secs: 1.25 } },
  };
  const WALKSTRIDE = 610, RUNSTRIDE = 1010;
  const WALKAIR = [[.68, -146, 138], [.75, -58, 124], [.82, 42, 95], [.88, 112, 77], [.94, 147, 70], [.975, 147, 64]], RUNAIR = [[.44, -214, 190], [.52, -190, 246], [.6, -120, 254], [.68, -12, 220], [.76, 92, 160], [.84, 160, 112], [.91, 168, 84], [.96, 146, 67]];
  const legsOf = (q, running) => {
    const hip = t => q.hip - q.bob * Math.cos(4 * Math.PI * (t - (running ? .18 : .05))), foot = t => (running ? RUNFOOT : WALKFOOT)(t) * q.foot, air = (running ? RUNAIR : WALKAIR).map(([t, x, y]) => [t, x * q.far, 55 + (y - 55) * q.foot]);
    return { hip, leg: running ? gait(foot, .37, RUNSTRIDE * q.far, hip, 116 * q.far, air) : gait(foot, .61, WALKSTRIDE * q.far, hip, 134 * q.far, air) };
  };

  const ripple = t => ({ sa: Math.cos(2 * Math.PI * t), sb: Math.sin(2 * Math.PI * t) });
  function walking(q) {
    const { hip, leg } = legsOf(q, false), arm = k => ({ upper: q.arm - q.swing * k, elbow: q.elbow - q.bend * k });
    return t => { const c = Math.cos(2 * Math.PI * (t - .02)); return { y: -hip(t), lean: q.lean, tilt: q.tilt, head: q.head, nearLeg: leg(t), farLeg: leg(t + .5), nearArm: arm(c), farArm: arm(-c), hand: 'open', flow: q.flow, ...ripple(t) }; };
  }
  function running(q) {
    const { hip, leg } = legsOf(q, true), arm = k => ({ upper: q.arm - q.swing * k, elbow: q.elbow - 10 * k });
    return t => { const c = Math.cos(2 * Math.PI * (t - .03)); return { y: -hip(t), lean: q.lean - 1.5 * Math.cos(4 * Math.PI * (t - .2)), tilt: q.tilt, head: q.head, nearLeg: leg(t), farLeg: leg(t + .5), nearArm: arm(c), farArm: arm(-c), hand: 'fist', flow: q.flow, ...ripple(t) }; };
  }
  const J = [
    [0.00, 2, 1, 0, 0, 10, 0, 2, 0, 0],
    [0.14, 30, 18, -8, -48, 14, 40, 66, 0, 0],
    [0.24, 42, 26, -14, -72, 12, 54, 88, 0, 0],
    [0.34, 16, 6, 4, 60, 22, 4, 14, -38, 0],
    [0.42, 10, 0, 8, 128, 18, -14, 16, -44, 70],
    [0.54, 12, 4, 4, 112, 20, 18, 62, -30, 150],
    [0.66, 20, 12, -2, 78, 22, 48, 58, 2, 88],
    [0.74, 26, 16, -4, 48, 24, 44, 42, 8, 0],
    [0.83, 38, 24, -12, -14, 26, 56, 90, 0, 0],
    [1.00, 2, 1, 0, 0, 10, 0, 2, 0, 0],
  ];
  const JT = J[0].slice(1).map((_, i) => track(J.map(k => [k[0], k[i + 1]]), false));
  const jumping = (q, st) => (t, split = 5) => {
    const [l0, tilt, h0, u0, e0, th0, kn0, foot, hh] = JT.map(f => f(t)), rest = Math.max(0, 1 - t / .24, (t - .8) / .2), r = rest * rest * (3 - 2 * rest), up = Math.max(0, Math.min(1, hh / 70)), down = q.deep + (1 - q.deep) * up * up * (3 - 2 * up);
    const h = hh * q.high, lean = l0 * down + (st.lean - 1) * r, head = h0 + st.head * r, upper = u0 * (q.high < 1 ? .5 + .5 * q.high : 1) + st.arm * r, elbow = e0 + st.elbow * r, thigh = th0 * down + st.knee * r, k = Math.max(0, kn0 * down + 2 * st.knee * r);
    const mk = (d, e) => { const L = { thigh: thigh + d, knee: k + e, foot, toe: h < 25 ? Math.max(0, Math.min(26, -foot)) : 0 }; return L; };
    const air = Math.max(0, h), sp = Math.min(1, air / 60), n = mk(-split * sp, split * sp), f = mk(split * sp, -split * .6 * sp);
    return { y: -Math.max(reach(n), reach(f)) - air, lean, tilt, head, nearLeg: n, farLeg: f, nearArm: { upper, elbow }, farArm: { upper: upper + 7, elbow: elbow + 4 }, hand: 'open', flow: (split > 5 ? 1 : 0) + .65 * sp * sp * (3 - 2 * sp), ...ripple(t) };
  };
  const standing = q => t => {
    const b = (1 - Math.cos(2 * Math.PI * t)) / 2, L = (a, k) => ({ thigh: a, knee: k, foot: 0, toe: 0 });
    const n = L(-1 + q.knee, 1 + 2 * q.knee), f = L(4 + q.knee, 3 + 2 * q.knee);
    return { y: -Math.max(reach(n), reach(f)), lean: q.lean, tilt: 0, head: q.head, nearLeg: n, farLeg: f, nearArm: { upper: -2 + q.arm, elbow: 9 + q.elbow }, farArm: { upper: 5 + q.arm, elbow: 12 + q.elbow }, hand: 'open', breath: b * 1.6, flow: 0, sa: 1, sb: 0 };
  };
  const LISTS = {};
  for (const [id, q] of Object.entries(STYLES)) LISTS[id] = {
    stand: { name: 'Stand', at: standing(q.stand), secs: q.stand.secs, loop: true, stride: 0, frames: 4 },
    walk: { name: 'Walk', at: walking(q.walk), secs: q.walk.secs, loop: true, stride: WALKSTRIDE * q.walk.far, frames: 8 },
    run: { name: 'Run', at: running(q.run), secs: q.run.secs, loop: true, stride: RUNSTRIDE * q.run.far, frames: 8 },
    jump: { name: 'Jump', at: jumping(q.jump, q.stand), secs: q.jump.secs, loop: false, stride: 0, frames: 10 },
  };
  return { STYLES, LISTS };
})();
const Looks = (() => {
const SKINS = [['Porcelain', '#ffe3d3'], ['Fair', '#f6dccb'], ['Light', '#eac0a0'], ['Tan', '#d9a47c'], ['Bronze', '#c08560'], ['Brown', '#9c6644'], ['Deep brown', '#7a4b2e'], ['Dark brown', '#593826']];
const DYES = [['Black', '#403c3a'], ['Dark brown', '#5c3f30'], ['Brown', '#805434'], ['Auburn', '#9a4a2c'], ['Ginger', '#cc6c3c'], ['Dark blond', '#b48f55'], ['Blond', '#e6c67f'], ['Gray', '#a5a5a2'], ['White', '#f3f1ea'], ['Pink', '#e58fb0'], ['Blue', '#5b8fc7'], ['Green', '#6faa78'], ['Purple', '#9579bd']];
const CLOTHS = [['White', '#ffffff'], ['Cream', '#efe4cb'], ['Gray', '#a9adad'], ['Charcoal', '#5a5e62'], ['Red', '#c0453d'], ['Rust', '#c4713f'], ['Mustard', '#dcab43'], ['Olive', '#7f8a50'], ['Forest green', '#4c7a5a'], ['Teal', '#4f9a99'], ['Sky blue', '#8dbbdc'], ['Denim blue', '#5b7da8'], ['Navy', '#4a5a86'], ['Purple', '#8670a8'], ['Pink', '#e6a3b4'], ['Brown', '#8a6546'], ['Tan', '#cdb087']];
const PALETTE = { skin: SKINS, hair: DYES, hat: CLOTHS, top: CLOTHS, bottom: CLOTHS, dress: CLOTHS, shoes: CLOTHS, accent: CLOTHS, extra: CLOTHS };
const TINT = { skin: '#eac0a0', hair: '#805434', hat: '#4a5a86', top: '#c0453d', bottom: '#5b7da8', dress: '#dcab43', shoes: '#ffffff', accent: '#efe4cb', extra: '#c0453d' };
const MALE_OFF = Object.fromEntries(['top:tube', ...Object.keys(Figure.SKIRTS).filter(k => k !== 'robeskirt').map(k => 'bottom:' + k), ...Object.keys(Figure.DRESSES).map(k => 'dress:' + k), 'shoes:heels', 'shoes:heelboots', 'shoes:flats', 'hat:bow', 'hat:flowers', 'hat:kapp', 'hat:bonnet', 'hat:veil', 'top:bodice', 'top:gowntop'].map(k => [k, true]));
let who = 'man';
const S = { locks: {}, hairToo: false }, skips = () => who === 'man' ? MALE_OFF : {}, LISTS = { top: Figure.TOPS, bottom: Figure.BOTTOMS, dress: Figure.DRESSES, shoes: Figure.SHOES, hat: Figure.HATS, extra: Figure.EXTRAS, rank: Figure.RANKS, hair: Figure.HAIRS };
const allowed = sec => Object.keys(LISTS[sec]).filter(v => !skips()[sec + ':' + v]);
const cloth = names => names.split(', ').map(n => CLOTHS.find(q => q[0] === n)[1]);
const OUTFITS = {
  suit: { name: 'Suit', match: 1, top: cloth('Charcoal, Navy, Gray, Brown, Tan'), accent: cloth('Red, Navy, Mustard, Forest green, Purple, Teal'), shoes: cloth('Brown, Charcoal'),
    sets: [{ top: 'suit', bottom: 'slacks', shoes: 'dressshoes' }, { top: 'suit', bottom: 'slacks pencil', shoes: 'heels flats', who: 'woman' }] },
  white: { name: 'White collar', top: cloth('White, Sky blue, Cream, Pink, Gray'), bottom: cloth('Charcoal, Navy, Tan, Gray'), accent: cloth('Red, Navy, Teal, Forest green, White'), shoes: cloth('Brown, Charcoal'),
    sets: [{ top: 'shirt rolled waistcoat polo blazer', bottom: 'slacks', shoes: 'dressshoes' }, { top: 'shirt blazer turtle waistcoat', bottom: 'pencil slacks', shoes: 'heels flats', who: 'woman' }] },
  blue: { name: 'Blue collar', top: cloth('Denim blue, Navy, Gray, Olive, Tan, Red'), bottom: cloth('Denim blue, Navy, Brown, Tan, Charcoal'), accent: cloth('Navy, Gray, White, Charcoal'), shoes: cloth('Brown, Tan, Charcoal'), hat: cloth('Mustard, White, Rust, Navy'),
    sets: [{ top: 'workshirt', bottom: 'jeans cargo overalls', shoes: 'boots', hat: 'none cap hardhat' }, { top: 'hivis', bottom: 'jeans cargo', shoes: 'boots', hat: 'hardhat', topc: cloth('Rust, Mustard') }, { top: 'tee long', bottom: 'overalls', shoes: 'boots', hat: 'none cap beanie' }, { top: 'flannel', bottom: 'jeans cargo', shoes: 'boots', hat: 'none cap beanie hardhat' }] },
  street: { name: 'Streetwear', top: cloth('Charcoal, White, Cream, Olive, Red, Purple, Forest green'), bottom: cloth('Charcoal, Denim blue, Olive, Tan, Gray'), accent: cloth('White, Charcoal, Mustard, Red'), shoes: cloth('White, Red, Charcoal, Sky blue'), hat: cloth('Charcoal, Cream, Olive, Red'),
    sets: [{ top: 'bigtee hoodie bomber puffer', bottom: 'baggy cargo sweatpants', shoes: 'hightops sneakers', hat: 'none beanie bucket cap capback' }, { top: 'bigtee openrolled', bottom: 'mesh knee', shoes: 'hightops', hat: 'none bucket capback' }, { top: 'tube tank', bottom: 'baggy cargo', shoes: 'hightops', hat: 'none bucket', who: 'woman' }] },
  sport: { name: 'Sportswear', top: cloth('Red, Navy, White, Teal, Mustard, Charcoal'), bottom: cloth('Charcoal, Navy, Red, Gray'), accent: cloth('White, Mustard, Red'), shoes: cloth('White, Gray, Red'), hat: cloth('White, Red, Navy'),
    sets: [{ top: 'jersey tank', bottom: 'mesh', shoes: 'sneakers hightops', hat: 'none none band' }, { top: 'track', bottom: 'trackpants', shoes: 'sneakers', match: 1 }, { top: 'tee tank', bottom: 'yoga sweatpants', shoes: 'sneakers', hat: 'none band', who: 'woman' }, { top: 'tee hoodie', bottom: 'sweatpants', shoes: 'sneakers', hat: 'none cap' }] },
  casual: { name: 'Casual', top: cloth('White, Gray, Sky blue, Olive, Rust, Teal, Pink'), bottom: cloth('Denim blue, Tan, Navy, Olive'), dress: cloth('Mustard, Sky blue, Pink, White'), accent: cloth('White, Gray, Cream'), shoes: cloth('White, Brown, Gray'), hat: cloth('Navy, Tan, Red'),
    sets: [{ top: 'tee vneck openshirt openrolled long sweater', bottom: 'jeans pants', shoes: 'sneakers', hat: 'none none cap' }, { top: 'tee vneck polo openrolled', bottom: 'shorts knee', shoes: 'sneakers sandals', hat: 'none cap' }, { top: 'vneck tank sweater', bottom: 'jeans pleated longskirt', shoes: 'flats sandals', who: 'woman' }, { dress: 'sundress', shoes: 'sandals flats', hat: 'none sunhat', who: 'woman' }] },
  fancy: { name: 'Fancy', top: cloth('Charcoal, Navy, White'), bottom: cloth('Charcoal, Navy'), dress: cloth('Red, Navy, Forest green, Purple, Teal, Pink'), accent: cloth('Charcoal, Red, Mustard, White'), shoes: cloth('Charcoal, Red, Mustard'),
    sets: [{ top: 'tuxedo', bottom: 'slacks', shoes: 'dressshoes', shoec: cloth('Charcoal, Brown'), topc: cloth('White, Charcoal, Navy, Purple'), bottomc: cloth('Charcoal'), accentc: cloth('Charcoal, Red') }, { dress: 'gown longdress cocktail', shoes: 'heels', who: 'woman' }, { dress: 'gown cocktail', shoes: 'heels', who: 'woman' }] },
  rich: { name: 'Rich', top: cloth('Tan, Cream, Charcoal, Purple, Brown'), bottom: cloth('Charcoal, Cream, Brown, White'), dress: cloth('Red, Purple, Mustard'), accent: cloth('White, Brown, Mustard'), shoes: cloth('Brown, Charcoal'), hat: cloth('Charcoal, Tan, Brown'),
    sets: [{ top: 'coat', bottom: 'slacks', shoes: 'dressshoes', hat: 'none flatcap' }, { top: 'blazer turtle waistcoat', bottom: 'slacks', shoes: 'dressshoes', hat: 'none flatcap' }, { top: 'coat', bottom: 'slacks pencil', shoes: 'heels heelboots', hat: 'none sunhat beret', who: 'woman' }, { top: 'turtle blazer', bottom: 'slacks pencil', shoes: 'heels heelboots', hat: 'none beret', who: 'woman' }] },
  poor: { name: 'Ragged', top: cloth('Gray, Brown, Olive, Tan'), bottom: cloth('Brown, Gray, Olive, Denim blue'), accent: cloth('Rust, Gray, Mustard, Denim blue'), shoes: cloth('Brown, Gray'), hat: cloth('Gray, Brown, Olive'),
    sets: [{ top: 'patched torn', bottom: 'ripped baggy', shoes: 'barefoot boots sandals', hat: 'none beanie flatcap' }, { top: 'torn', bottom: 'knee ripped', shoes: 'barefoot', hat: 'none' }, { top: 'patched', bottom: 'longskirt', shoes: 'barefoot boots', hat: 'none beanie', who: 'woman' }] },
  fatigues: { name: 'Fatigues', group: 'Military', pairs: ['Olive Brown', 'Tan Brown', 'Gray Charcoal', 'Forest green|Olive', 'Cream Tan'], shoes: cloth('Tan, Charcoal, Brown'), extra: cloth('Charcoal, Olive, Tan'), ranks: 'none corporal corporal sergeant sergeant lieutenant captain colonel general',
    lines: ['spring fall rain: fatigue|fatigues|combat|patrolcap helmet none', 'summer: fatigue|fatigues|combat|patrolcap helmet none|none shades', 'summer: tee|fatigues|combat|patrolcap none|none shades', 'winter snow: fatigue|fatigues|combat|beanie helmet trapper|warm mittens', 'winter snow: parka|fatigues|combat|beanie trapper|mittens warm'] },
  flight: { name: 'Flight suit', group: 'Military', pairs: ['Olive Charcoal', 'Forest green|Charcoal', 'Tan Brown', 'Navy Charcoal', 'Gray Charcoal'], shoes: cloth('Charcoal, Brown, Tan'), extra: cloth('Charcoal, Brown'), ranks: 'none sergeant lieutenant lieutenant captain captain colonel',
    lines: ['spring summer: flight|flightpants|combat|none sidecap patrolcap|none shades', 'fall rain: flight|flightpants|combat|none sidecap patrolcap', 'fall winter: bomber|flightpants|combat|none sidecap|shades none', 'winter snow: flight|flightpants|combat|beanie patrolcap|scarf mittens warm', 'snow: puffer|flightpants|combat|beanie trapper|mittens warm'] },
  dressuni: { name: 'Dress uniform', group: 'Military', pairs: ['Navy Mustard', 'Forest green|Tan|Tan|Forest green', 'Charcoal Red', 'White Navy White White', 'Olive|Mustard|Olive|Olive', 'Denim blue|Navy'], shoes: cloth('Charcoal, Brown'), extra: cloth('Charcoal, White'), ranks: 'corporal sergeant sergeant lieutenant captain colonel general',
    lines: ['spring summer fall rain: dressuni|uniformpants|dressshoes|peaked none', 'w:spring summer fall rain: dressuni|pencil uniformpants|heels flats|sidecap peaked none', 'winter: dressuni|uniformpants|dressshoes|peaked|mittens none', 'snow: dressuni|uniformpants|combat|peaked|mittens scarf'] },
  service: { name: 'Service uniform', group: 'Military', pairs: ['Tan Brown Olive Olive', 'Sky blue|Navy|Navy|Navy', 'White Navy Navy White', 'Tan Red Navy White', 'Cream Tan Forest_green Forest_green'], shoes: cloth('Charcoal, Brown'), extra: cloth('Charcoal, Navy'), ranks: 'none corporal sergeant sergeant lieutenant captain colonel',
    lines: ['spring fall rain: service|uniformpants|dressshoes|sidecap peaked none', 'summer: serviceshort|uniformpants|dressshoes|sidecap peaked none|none shades', 'w:spring summer fall: serviceshort service|pencil|flats heels|sidecap none', 'winter snow: service|uniformpants|combat|peaked sidecap|scarf mittens warm', 'winter snow: trench|uniformpants|combat|peaked|mittens scarf'] },
  officer: { name: 'Officer', group: 'Police', pairs: ['Navy Mustard', 'Navy Sky_blue', 'Sky blue|Navy|Navy|Navy', 'Charcoal Gray', 'Gray Navy Navy Navy'], shoes: cloth('Charcoal'), extra: cloth('Charcoal, Navy'), ranks: 'none none corporal sergeant lieutenant captain',
    lines: ['spring fall: uniform|uniformpants|dressshoes combat|peaked none patrolcap', 'summer: uniformshort|uniformpants|dressshoes combat|peaked none patrolcap|shades none', 'spring fall winter: patrol|uniformpants|combat|peaked patrolcap none', 'winter snow: patrol|uniformpants|combat|beanie peaked trapper|mittens warm', 'rain: raincoat patrol|uniformpants|combat|peaked'] },
  sheriff: { name: 'Sheriff', group: 'Police', pairs: ['Tan Brown Brown Tan', 'Tan Brown Olive Brown', 'Brown Tan Tan Tan', 'Charcoal Tan Tan Charcoal', 'White Brown Brown Cream'], shoes: cloth('Brown, Charcoal'), extra: cloth('Charcoal, Brown'), ranks: 'none none sergeant lieutenant captain general',
    lines: ['spring fall rain: uniform|uniformpants|boots|campaign cowboy', 'summer: uniformshort|uniformpants|boots|cowboy campaign none|shades none', 'fall winter rain: patrol|uniformpants|boots|campaign cowboy', 'winter snow: patrol|uniformpants|boots combat|cowboy trapper campaign|mittens warm'] },
  motorcop: { name: 'Motorcycle', group: 'Police', pairs: ['Navy Mustard Navy White', 'Charcoal Sky_blue Charcoal White', 'Tan Brown Tan Tan', 'Navy Sky_blue Gray Navy'], shoes: cloth('Charcoal, Brown'), extra: cloth('Charcoal'), ranks: 'none none corporal sergeant',
    lines: ['spring fall rain: patrol uniform|breeches|ridingboots|motohelmet|none shades', 'summer: uniformshort|breeches|ridingboots|motohelmet|shades', 'winter snow: patrol|breeches|ridingboots|motohelmet|mittens warm'] },
  detective: { name: 'Detective', group: 'Police', pairs: ['Brown Mustard Brown Brown', 'Charcoal Red', 'Tan Navy Charcoal Brown', 'Gray Navy', 'Navy Red', 'Olive Brown Brown Olive'], shoes: cloth('Brown, Charcoal'), extra: cloth('Charcoal, Brown, Gray'),
    lines: ['spring fall: suit blazer trench|slacks|dressshoes|none flatcap', 'summer: suit rolled blazer|slacks|dressshoes||none shades', 'w:spring summer fall: blazer suit|pencil slacks|flats heels', 'rain: trench|slacks|dressshoes|none flatcap', 'winter: trench coat|slacks|dressshoes|flatcap none|scarf', 'snow: coat parka|slacks|snowboots|flatcap trapper|scarf warm'] },
  tactical: { name: 'Tactical', group: 'Police', pairs: ['Charcoal Navy Navy Charcoal', 'Navy Charcoal Charcoal Navy', 'Olive Tan Olive Olive', 'Charcoal Gray Charcoal Charcoal', 'Tan Olive Olive Tan'], shoes: cloth('Charcoal, Tan'), extra: cloth('Charcoal, Olive'),
    lines: ['spring fall rain: tactical|cargo|combat|helmet patrolcap none', 'summer: tactical|cargo|combat|helmet patrolcap capback|shades none', 'winter snow: tactical|cargo|combat|helmet beanie|mittens warm'] },
  firefighter: { name: 'Firefighter', group: 'Fire and rescue', pairs: ['Tan Mustard Tan Mustard', 'Tan Mustard Tan Red', 'Charcoal Mustard Charcoal Charcoal', 'Charcoal Mustard Charcoal Red', 'Brown Mustard Brown Mustard', 'Mustard Cream Mustard Red'], shoes: cloth('Charcoal, Brown'), extra: cloth('Charcoal'),
    lines: ['spring fall rain: turnout|turnoutpants|boots|firehelmet', 'summer: turnout|turnoutpants|boots|firehelmet none', ['summer: tee|turnoutpants|boots|none firehelmet', ['Navy Mustard Tan Red', 'Navy Mustard Charcoal Mustard', 'Gray Mustard Tan Mustard']], 'winter snow: turnout|turnoutpants|boots|firehelmet|mittens warm'] },
  station: { name: 'Fire station', group: 'Fire and rescue', pairs: ['Navy White Navy Navy', 'Navy Red Navy Red', 'Gray Navy Navy Navy', 'Red White Navy Navy', 'Charcoal Red'], shoes: cloth('Charcoal, Brown'), extra: cloth('Charcoal, Navy, Red'), ranks: 'none none lieutenant captain',
    lines: ['spring fall rain: service long|uniformpants cargo|boots combat|cap none', 'summer: tee polo serviceshort|cargo uniformpants|boots combat|cap none|none shades', 'fall winter rain: bomber|cargo uniformpants|boots combat|cap none beanie', 'winter snow: bomber parka|cargo|boots combat|beanie|warm mittens'] },
  hospital: { name: 'Hospital', group: 'Fire and rescue', pairs: ['White Sky_blue Navy White', 'White Teal Teal White', 'White Navy Gray White', 'White Pink Charcoal White'], shoes: cloth('Charcoal, White'), extra: cloth('Charcoal, Navy'),
    lines: ['spring summer fall winter rain: labcoat|slacks|flats sneakers dressshoes|none', 'snow: coat parka|slacks|boots snowboots|beanie none|scarf warm'] },
  wildland: { name: 'Wildland fire', group: 'Fire and rescue', pairs: ['Mustard Cream Olive Mustard', 'Mustard Cream Forest_green Red', 'Mustard Cream Olive White', 'Rust Cream Olive Mustard'], shoes: cloth('Brown, Charcoal'), extra: cloth('Charcoal, Brown, Olive'),
    lines: ['spring summer fall: workshirt|cargo|boots combat|hardhat|none shades', 'fall rain: workshirt hivis|cargo|boots combat|hardhat', 'winter snow: parka hivis|cargo|boots combat|hardhat beanie|warm mittens'] },
  paramedic: { name: 'Paramedic', group: 'Fire and rescue', pairs: ['White Navy Navy Navy', 'Navy White Navy Navy', 'Sky_blue Navy Navy Navy', 'Forest_green White Forest_green Forest_green', 'Navy Mustard Charcoal Navy'], shoes: cloth('Charcoal'), extra: cloth('Charcoal, Navy'),
    lines: ['spring fall rain: service|cargo|boots combat|none cap', 'summer: serviceshort polo|cargo|boots combat|none cap|none shades', ['spring fall rain winter: hivis|cargo|boots combat|none cap', ['Mustard Navy Navy Navy', 'Rust Navy Navy Navy', 'Red White Charcoal Navy']], 'winter snow: parka bomber|cargo|combat boots|beanie|warm mittens'] },
  chief: { name: 'Fire chief', group: 'Fire and rescue', pairs: ['White Mustard Navy White', 'White Mustard Charcoal White'], shoes: cloth('Charcoal'), extra: cloth('Charcoal, White'), ranks: 'captain colonel colonel general',
    lines: ['spring fall rain: service|uniformpants|dressshoes|peaked', 'summer: serviceshort|uniformpants|dressshoes|peaked none|none shades', ['spring fall winter rain: dressuni|uniformpants|dressshoes|peaked', ['Navy Mustard Navy White', 'Charcoal Mustard Charcoal White', 'Navy Red Navy Navy']], ['spring fall summer: turnout|turnoutpants|boots|firehelmet', ['Tan Mustard Tan White', 'Charcoal Mustard Charcoal White']], ['winter snow: trench dressuni|uniformpants|combat|peaked|mittens scarf', ['Navy Mustard Navy White', 'Charcoal Mustard Charcoal White']]] },
  rescue: { name: 'Rescue crew', group: 'Fire and rescue', pairs: ['Rust Charcoal', 'Red Charcoal Red White', 'Navy Mustard Navy Rust', 'Rust Navy Rust White', 'Olive Rust Olive Olive'], shoes: cloth('Charcoal, Brown'), extra: cloth('Charcoal, Rust'), ranks: 'none none sergeant lieutenant',
    lines: ['spring summer: flight|flightpants|combat|helmet hardhat none|none shades', 'fall rain: flight|flightpants|combat|helmet hardhat', 'rain: raincoat|flightpants|rainboots|helmet hardhat', 'winter snow: flight parka|flightpants|combat|helmet beanie|warm mittens'] },
  plain: { name: 'Plain farm', group: 'Country', pairs: ['Navy Charcoal Navy Charcoal', 'Teal Charcoal Teal Charcoal', 'Purple Charcoal Purple Charcoal', 'Forest_green White Forest_green Charcoal'], shoes: cloth('Charcoal, Brown'), extra: cloth('Charcoal, Navy'),
    lines: [['m:spring summer fall rain: shirt long|braces|boots|straw none|beard none', ['Navy Charcoal Charcoal Tan', 'Teal Charcoal Charcoal Tan', 'Purple Charcoal Charcoal Charcoal', 'White Charcoal Charcoal Charcoal', 'Forest_green Charcoal Charcoal Tan']], ['m:winter snow: coat shirt|braces|boots snowboots|straw|warm mittens', ['Charcoal Charcoal Charcoal Charcoal', 'Navy Charcoal Charcoal Charcoal']], 'w:spring summer fall rain: long|apron|boots|kapp bonnet none', 'w:winter snow: long coat|apron|boots snowboots|bonnet|warm scarf'] },
  villager: { name: 'Villager', group: 'Medieval', pairs: ['Brown Cream Tan Cream', 'Olive Cream Brown Tan', 'Tan Cream Brown Brown', 'Rust Cream Olive Cream', 'Forest_green Cream Brown Tan', 'Gray Cream Brown Cream'], shoes: cloth('Brown, Charcoal'), extra: cloth('Brown, Gray, Olive, Forest green'),
    lines: ['m:spring summer fall rain: tunic shorttunic|hose rustic|boots|none coif straw feather|none beard', 'w:spring summer fall rain: bodice|rough longskirt|boots|coif veil none straw|none', 'm:winter snow: tunic hoodtunic|hose rustic|boots ridingboots|coif cowl|cloak cloakbeard', 'w:winter snow: bodice tunic|rough longskirt|boots ridingboots|coif cowl veil|cloak'] },
  farmhand: { name: 'Farmhand', group: 'Medieval', pairs: ['Tan Cream Brown Tan', 'Cream Cream Olive Tan', 'Olive Cream Brown Tan', 'Gray Cream Charcoal Tan', 'Rust Cream Brown Tan'], shoes: cloth('Brown, Charcoal'), extra: cloth('Brown, Gray, Olive'),
    lines: ['spring summer fall rain: shorttunic hoodtunic|rustic hose|boots ridingboots|straw coif none|none', 'winter snow: hoodtunic tunic|rustic|boots ridingboots|coif cowl|cloak mittens'] },
  merchant: { name: 'Merchant', group: 'Medieval', pairs: ['Forest_green Mustard Charcoal Forest_green', 'Purple Mustard Charcoal Purple', 'Navy Mustard Charcoal Navy', 'Rust Cream Brown Rust', 'Teal Mustard Brown Teal'], shoes: cloth('Brown, Charcoal'), extra: cloth('Charcoal, Brown, Navy, Purple'),
    lines: ['m:spring summer fall rain: doublet jerkin tunic|hose|ridingboots boots|feather beret none|none beard', 'w:spring summer fall rain: bodice doublet|longskirt|boots|veil beret feather none|none', 'm:winter snow: doublet jerkin|hose|ridingboots|feather beret|cloak cloakbeard', 'w:winter snow: bodice doublet|longskirt|boots ridingboots|veil feather cowl|cloak'] },
  guard: { name: 'Town guard', group: 'Medieval', pairs: ['Red Gray Charcoal Gray', 'Navy Gray Charcoal Gray', 'Forest_green Gray Brown Gray', 'Mustard Gray Charcoal Gray', 'Brown Gray Charcoal Gray'], shoes: cloth('Brown, Charcoal'), extra: cloth('Charcoal, Red, Navy'),
    lines: ['spring summer fall rain: tabard gambeson|hose rustic|ridingboots boots|helm kettle mailcoif|none beard', 'winter snow: tabard gambeson|hose rustic|ridingboots boots|helm kettle mailcoif|cloak cloakbeard'] },
  knight: { name: 'Knight', group: 'Medieval', pairs: ['Gray Gray Gray Gray', 'Gray Charcoal Charcoal Gray', 'White Gray Gray Gray', 'Gray Gray Charcoal Charcoal'], shoes: cloth('Gray, Charcoal, Brown'), extra: cloth('Red, Navy, Forest green, Purple, Charcoal, White'),
    lines: ['spring summer fall rain: plate mail|mailhose hose|ridingboots|helm mailcoif none|cloak none cloakbeard', 'winter snow: plate mail|mailhose|ridingboots|helm mailcoif|cloak cloakbeard'] },
  ranger: { name: 'Ranger', group: 'Medieval', pairs: ['Forest_green Olive Brown Forest_green', 'Olive Tan Brown Olive', 'Brown Olive Charcoal Brown', 'Charcoal Gray Charcoal Charcoal', 'Brown Cream Olive Brown'], shoes: cloth('Brown, Charcoal'), extra: cloth('Forest green, Olive, Brown, Charcoal'),
    lines: ['spring summer fall rain: hoodtunic jerkin|hose rustic|ridingboots|cowl feather none|cloak', 'winter snow: hoodtunic jerkin gambeson|hose rustic|ridingboots|cowl|cloak cloakbeard'] },
  wizard: { name: 'Wizard', group: 'Medieval', pairs: ['Navy Mustard Navy Navy', 'Purple Mustard Purple Purple', 'Charcoal Red Charcoal Charcoal', 'Gray White Gray Gray', 'Forest_green Tan Forest_green Forest_green', 'Teal White Teal Teal'], shoes: cloth('Brown, Charcoal'), extra: cloth('Charcoal, Purple, Navy, Gray'),
    lines: ['spring summer fall rain: robe|robeskirt|boots|pointed none cowl|none beard cloak', 'winter snow: robe|robeskirt|boots|pointed cowl|cloak cloakbeard'] },
  monk: { name: 'Robed order', group: 'Medieval', pairs: ['Brown Cream Brown Brown', 'Gray White Gray Gray', 'Charcoal White Charcoal Charcoal', 'Tan Cream Tan Tan'], shoes: cloth('Brown, Charcoal'), extra: cloth('Brown, Gray, Charcoal'),
    lines: ['spring summer fall rain: robe|robeskirt|boots|none cowl|none cloak beard', 'winter snow: robe|robeskirt|boots ridingboots|cowl|cloak cloakbeard'] },
  noble: { name: 'Noble', group: 'Medieval', pairs: ['Red Mustard Charcoal Red', 'Purple White Charcoal Purple', 'Navy Mustard Navy Navy', 'Forest_green Cream Brown Forest_green', 'Teal White Teal Teal'], shoes: cloth('Brown, Charcoal'), extra: cloth('Red, Purple, Navy, Charcoal'),
    lines: ['m:spring summer fall rain: doublet|hose|ridingboots|crown feather none|cloak none cloakbeard', ['w:spring summer fall rain: gowntop|robeskirt|boots|crown veil none|none cloak', ['Red Mustard Red White', 'Purple White Purple White', 'Navy Mustard Navy Cream', 'Forest_green Cream Forest_green White', 'Teal White Teal White']], 'm:winter snow: doublet|hose|ridingboots|crown feather|cloak cloakbeard', ['w:winter snow: gowntop|robeskirt|boots|crown veil cowl|cloak', ['Red Mustard Red White', 'Purple White Purple White', 'Navy Mustard Navy Cream', 'Forest_green Cream Forest_green White']]] },
};
const SEASONS = {
  any: { name: 'Any' },
  spring: { name: 'Spring', tone: 'White, Cream, Sky blue, Pink, Teal, Mustard, Gray, Tan', sets: {
    suit: ['suit|slacks|dressshoes|none flatcap', 'w:suit|midi slacks|flats heels'],
    white: ['shirt rolled cardigan waistcoat|slacks cords|dressshoes', 'w:cardigan shirt|midi pencil|flats'],
    blue: ['workshirt long|jeans overalls|boots rainboots|none cap', 'jeanjacket|cargo jeans|boots|none cap'],
    street: ['jeanjacket hoodie|baggy cargo|hightops|none capback bucket', 'bigtee openrolled|baggy knee|hightops sneakers|none bucket', 'w:cardigan jeanjacket|pleated midi|hightops|none beret'],
    sport: ['track|trackpants|sneakers|none cap', 'tee hoodie|mesh sweatpants|sneakers|none band', 'w:tank tee|yoga|sneakers|band'],
    casual: ['cardigan jeanjacket long openshirt|jeans pants cords|sneakers|none cap', 'polo camp openshirt|pants shorts|sneakers', 'w:cardigan vneck|midi jeans|flats|none flowers bow', 'd:sundress|flats|flowers sunhat none'],
    fancy: ['blazer waistcoat|slacks|dressshoes', 'd:longdress cocktail|heels flats|flowers none'],
    rich: ['blazer cardigan trench|slacks|dressshoes|none flatcap|none scarf', 'w:trench blazer cardigan|midi pencil slacks|heels|none sunhat beret|none shades scarf'],
    poor: ['patched long|ripped baggy|boots|none flatcap', 'torn|ripped|barefoot boots', 'w:patched torn|longskirt midi|barefoot flats|none flowers'] } },
  summer: { name: 'Summer', tone: 'White, Cream, Sky blue, Teal, Mustard, Red, Pink, Tan', sets: {
    suit: ['suit waistcoat|slacks|dressshoes||none shades', 'w:waistcoat suit|pencil slacks|heels sandals||none shades'],
    white: ['polo rolled|slacks knee|dressshoes sneakers||none shades', 'w:rolled polo tank|pencil midi|sandals flats||none shades'],
    blue: ['tee tank workshirt|jeans cargo knee|boots|cap hardhat sunhat cowboy none|none shades', 'tee|overalls|boots|cap none|none shades'],
    street: ['tank jersey bigtee|mesh knee|hightops sneakers|bucket capback none|none shades', 'camp openrolled|knee shorts|sneakers|bucket none|shades none', 'w:tube tank|baggy shorts mesh|hightops|none bucket|none shades'],
    sport: ['tank jersey|mesh shorts|sneakers|band none cap', 'tank|trunks|flipflops barefoot|none cap|shades', 'w:tank tube|yoga shorts|sneakers|band cap'],
    casual: ['camp tee tank openshirt|shorts trunks knee|sandals flipflops sneakers|none cap sunhat|none shades', 'w:tube tank vneck|shorts pleated midi|sandals flipflops|none sunhat bow|none shades', 'd:sundress longdress|sandals flipflops|sunhat none|none shades'],
    fancy: ['tuxedo|slacks|dressshoes', 'd:cocktail longdress|heels sandals|none flowers'],
    rich: ['camp polo blazer|slacks shorts|dressshoes sandals|none sunhat|shades', 'w:vneck tube|slacks longskirt|heels sandals|sunhat|shades', 'd:longdress cocktail|heels sandals|sunhat none|shades none'],
    poor: ['torn tank|knee ripped shorts|barefoot flipflops|none sunhat', 'w:torn tank|midi ripped|barefoot flipflops|none sunhat'] } },
  fall: { name: 'Fall', tone: 'Rust, Mustard, Olive, Brown, Tan, Forest green, Cream, Charcoal, Denim blue', sets: {
    suit: ['suit trench|slacks|dressshoes|none flatcap|none scarf', 'w:suit trench|pencil slacks|heelboots heels|none beret|none scarf'],
    white: ['cardigan turtle waistcoat sweater|slacks cords|dressshoes|none flatcap|none scarf', 'w:turtle cardigan blazer|pencil midi cords|heelboots flats|none beret|none scarf'],
    blue: ['flannel jeanjacket|jeans cargo|boots|beanie cap none', 'long|overalls|boots|cap none'],
    street: ['flannel hoodie bomber jeanjacket|baggy cargo cords|hightops boots|beanie capback none|none scarf', 'w:bomber hoodie flannel|pleated baggy|hightops heelboots|beanie none'],
    sport: ['track|trackpants|sneakers|none band beanie', 'hoodie long|sweatpants mesh|sneakers|none beanie', 'hoodie|sweatpants jeans|sneakers|hoodup', 'w:long hoodie|yoga|sneakers|band none'],
    casual: ['flannel cardigan sweater openshirt|jeans cords pants|boots sneakers|none beanie|none scarf', 'flannel jeanjacket|jeans|boots|cowboy none', 'w:sweater cardigan turtle|cords jeans longskirt|heelboots flats boots|beret beanie none|scarf none'],
    fancy: ['tuxedo blazer|slacks|dressshoes||none scarf', 'w:turtle blazer|longskirt|heels heelboots|beret none', 'd:gown longdress|heels'],
    rich: ['trench coat blazer|slacks cords|dressshoes|flatcap none|scarf none', 'w:trench coat turtle|pencil longskirt slacks|heelboots|beret none|scarf none'],
    poor: ['patched flannel|ripped baggy cords|boots|beanie flatcap none|none scarf', 'w:patched|longskirt|boots|beanie none|none scarf'] } },
  winter: { name: 'Winter', tone: 'Red, Forest green, Navy, Charcoal, Cream, White, Gray, Purple, Brown', sets: {
    suit: ['coat trench suit|slacks|dressshoes|flatcap none|scarf warm', 'w:coat trench|slacks pencil|heelboots|beret none|scarf warm'],
    white: ['turtle cardigan snowknit|slacks cords|dressshoes boots|none flatcap|scarf none', 'coat|slacks|dressshoes boots|flatcap none|scarf mittens', 'w:turtle snowknit|slacks longskirt cords|heelboots|beret none|scarf none'],
    blue: ['flannel parka puffer|jeans cargo|boots|beanie trapper|warm mittens none', 'hivis|cargo jeans|boots|hardhat beanie|mittens none'],
    street: ['puffer bomber|baggy cargo sweatpants|hightops boots|beanie pom|none scarf', 'w:puffer bomber|baggy yoga|boots hightops|beanie pom muffs|none scarf'],
    sport: ['hoodie track|sweatpants trackpants|sneakers|beanie band|mittens none', 'w:track hoodie|yoga trackpants|sneakers|muffs band|mittens none'],
    casual: ['snowknit puffer sweater|jeans cords pants|boots|pom beanie none none santa|scarf warm none', 'w:snowknit puffer turtle|jeans longskirt cords|heelboots boots|pom muffs beret|scarf warm'],
    fancy: ['tuxedo|slacks|dressshoes||scarf none', 'w:coat|longskirt|heels heelboots|none|none scarf', 'd:gown|heels'],
    rich: ['coat|slacks|dressshoes|trapper flatcap|scarf none', 'w:coat|slacks longskirt pencil|heelboots|muffs beret trapper|mittens none'],
    poor: ['patched|baggy ripped|boots|beanie|scarf warm', 'w:patched|longskirt|boots|beanie|scarf warm'] } },
  rain: { name: 'Rain', tone: '', sets: {
    suit: ['trench|slacks|dressshoes rainboots|none rain', 'w:trench|pencil slacks|rainboots heelboots|none rain'],
    white: ['trench raincoat|slacks|dressshoes rainboots|none rain', 'w:trench raincoat|pencil slacks|rainboots|none rain'],
    blue: ['raincoat|jeans cargo|rainboots boots|hardhat rain cap', 'workshirt|overalls|rainboots|rain'],
    street: ['raincoat hoodie|baggy cargo|rainboots hightops|bucket none'],
    sport: ['raincoat track|trackpants sweatpants|sneakers rainboots|cap none', 'w:raincoat|yoga|sneakers rainboots|cap none'],
    casual: ['raincoat|jeans shorts|rainboots|none rain bucket', 'w:raincoat trench|jeans pleated yoga|rainboots|none rain bucket'],
    fancy: ['trench|slacks|dressshoes', 'w:trench|longskirt pencil|heelboots'],
    rich: ['trench|slacks cords|dressshoes rainboots|flatcap none|none scarf', 'w:trench|pencil slacks midi|heelboots rainboots|beret none|scarf none'],
    poor: ['raincoat patched|ripped baggy|rainboots boots|rain', 'w:raincoat patched|longskirt ripped|rainboots boots|rain'] } },
  snow: { name: 'Snow', tone: 'Red, Forest green, Navy, Charcoal, Cream, White, Gray, Purple, Brown', sets: {
    suit: ['coat parka|slacks|snowboots|trapper none|scarf warm', 'w:coat parka|slacks longskirt|snowboots|muffs none|scarf warm'],
    white: ['parka coat puffer|slacks cords|snowboots|beanie trapper|scarf warm', 'w:parka coat puffer|slacks longskirt|snowboots|muffs beanie|scarf warm'],
    blue: ['parka|snowpants cargo overalls|snowboots|trapper beanie hardhat|warm mittens'],
    street: ['puffer parka|baggy snowpants|snowboots|beanie pom|warm scarf'],
    sport: ['puffer track|snowpants|snowboots|beanie band muffs|warm mittens'],
    casual: ['parka puffer snowknit|jeans snowpants|snowboots|pom beanie muffs trapper pom beanie santa|warm'],
    fancy: ['coat|slacks|snowboots|none trapper|scarf mittens', 'w:coat|longskirt|snowboots|muffs none|mittens'],
    rich: ['coat|slacks cords|snowboots|trapper|mittens none', 'w:coat|longskirt slacks|snowboots|muffs trapper|mittens'],
    poor: ['patched|baggy ripped|snowboots boots|beanie trapper|warm scarf', 'w:patched|longskirt|snowboots boots|beanie|warm scarf'] } },
};
const SUITED = { raincoat: ['top', 'Mustard, Red, Navy, Forest green, Teal'], trench: ['top', 'Tan, Charcoal, Navy, Olive'], jeanjacket: ['top', 'Denim blue, Navy, Charcoal'], rain: ['hat', 'Mustard, Navy, Forest green'], rainboots: ['shoes', 'Mustard, Red, Navy, Forest green, Charcoal'],
  snowboots: ['shoes', 'Brown, Charcoal, Gray, Tan'], trapper: ['hat', 'Brown, Charcoal, Red, Olive'], shades: ['extra', 'Charcoal, Brown, Navy'], parka: ['accent', 'White, Cream, Brown'], flowers: ['hat', 'Pink, Mustard, Purple, Red'] };
const HAIRDOS = { suit: ['short part crew pomp swept', 'bun twist lob bob halfup'], white: ['short part flat curtains', 'lob bob halfup ponylow twist'], blue: ['buzz crew mullet horseshoe hightop', 'ponylow braid pony messybun'],
  street: ['cornrows locs hightop undercut curtains', 'boxbraids spacebuns bubble bigcurls'], sport: ['buzz waves crew knot cornrows', 'pony twobraids bubble braid ponyside'], casual: ['messy curls curtains short waves', 'long messybun halfup wavy bobbangs'],
  fancy: ['slick part pomp', 'updo crown bun glamour'], rich: ['swept slick pomp', 'glamour twist longbangs'], poor: ['bedhead overgrown bald messy', 'tangled messybun pixie'] };
for (const k in OUTFITS) if (OUTFITS[k].lines) HAIRDOS[k] = HAIRDOS[k] || ['buzz crew short flat hightop waves', 'bun twist braid pixie ponylow bob'];
function setsFor(id, season) {
  const read = (l, pairs) => { const p = l.startsWith('d:') ? { who: 'woman', dress: 1 } : l.startsWith('w:') ? { who: 'woman' } : l.startsWith('m:') ? { who: 'man' } : {}, v = l.replace(/^[dwm]:/, '').split('|').map(q => q.trim()); if (p.dress) { p.dress = v.shift(); } else { p.top = v.shift(); p.bottom = v.shift(); } [p.shoes, p.hat, p.extra] = v; if (pairs) p.pairs = pairs; if (p.top === 'track') p.match = 1; if (p.top === 'tuxedo') Object.assign(p, OUTFITS.fancy.sets[0], { hat: p.hat, extra: p.extra }); return p; };
  if (OUTFITS[id].lines) return OUTFITS[id].lines.map(l => typeof l === 'string' ? [l] : l).filter(([l]) => !SEASONS[season] || !SEASONS[season].sets || l.replace(/^[wm]:/, '').split(':')[0].split(' ').includes(season)).map(([l, pairs]) => read((/^[wm]:/.test(l) ? l.slice(0, 2) : '') + l.replace(/^[wm]:/, '').split(':')[1].trim(), pairs || OUTFITS[id].pairs));
  const own = (SEASONS[season] || SEASONS.any).sets; return own ? own[id].map(l => read(l)) : OUTFITS[id].sets;
}
const REAL = Object.keys(SEASONS).filter(s => SEASONS[s].sets), WORN = ['top', 'bottom', 'dress', 'shoes', 'hat', 'extra'];
const SUITS = Object.fromEntries(REAL.map(s => [s, new Set(Object.keys(OUTFITS).flatMap(k => setsFor(k, s)).flatMap(q => WORN.flatMap(g => (q[g] || (g === 'hat' || g === 'extra' ? 'none' : '')).split(' ').filter(Boolean).map(v => g + ':' + v))))]));
const four = p => { const v = (p.includes('|') ? p.split('|') : p.split(' ')).map(n => cloth(n.replace('_', ' '))[0]); return { top: v[0], accent: v[1], bottom: v[2] || v[0], hat: v[3] || v[0] }; };
const lets = (w, dress) => { const L = S.locks, held = L.top || L.bottom; return dress ? L.dress ? !!w.dress : !held || !!w.dress : L.dress ? !w.dress : !held || !w.dress; };
function misfit(q, w) {
  const L = S.locks; let n = lets(w, !!q.dress) ? 0 : 50;
  for (const g of WORN) { const list = (q[g] || (g === 'hat' || g === 'extra' ? 'none' : '')).split(' ').filter(Boolean); if (!list.length) continue; const big = g === 'hat' || g === 'extra' ? 1 : g === 'shoes' ? 3 : 10; if (L[g] ? !list.includes(w[g] || 'none') : !list.some(v => !skips()[g + ':' + v])) n += big; }
  return n;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function drawOutfit(who, w, seasons, kinds) {
  const all = seasons.flatMap(season => kinds.flatMap(kind => setsFor(kind, season).filter(q => !q.who || q.who === who).map(q => ({ season, kind, q, n: misfit(q, w) })))), least = Math.min(...all.map(o => o.n)), good = all.filter(o => o.n === least);
  const season = pick([...new Set(good.map(o => o.season))]), there = good.filter(o => o.season === season), names = [...new Set(there.map(o => o.kind))], plain = names.filter(k => !OUTFITS[k].group), rest = names.filter(k => OUTFITS[k].group);
  const kind = pick(!rest.length || plain.length && Math.random() < .5 ? plain : rest);
  return pick(there.filter(o => o.kind === kind));
}
function fill(who, w, tint, { season, kind, q }) {
  const K = OUTFITS[kind], L = S.locks, o = { ...w }, t = { ...tint }, tone = (SEASONS[season] || {}).tone, tones = tone && !q.pairs ? cloth(tone) : [], off = skips();
  const from = (sec, list, now) => { const a = list.filter(v => !off[sec + ':' + v]); if (a.length) return pick(a); const b = allowed(sec), c = b.filter(v => !SUITS[season] || SUITS[season].has(sec + ':' + v)); return c.length ? pick(c) : b.length ? pick(b) : now; };
  const dye = (sec, list) => { const a = list.filter(v => !off[sec + v]), b = PALETTE[sec].map(c => c[1]).filter(v => !off[sec + v]); return a.length ? pick(a) : b.length ? pick(b) : t[sec]; };
  const put = (sec, none) => { if (!L[sec] && (q[sec] || none)) o[sec] = from(sec, (q[sec] || none).split(' '), o[sec] || none); };
  if (lets(w, !!q.dress)) { if (q.dress) { if (!L.dress && allowed('dress').length) o.dress = from('dress', q.dress.split(' '), ''); } else { if (!L.dress) o.dress = ''; put('top'); put('bottom'); } }
  put('shoes'); put('hat', 'none'); put('extra', 'none');
  if (!L.rank && allowed('rank').length) o.rank = !o.dress && Figure.TOPS[o.top].rank && K.ranks ? from('rank', K.ranks.split(' '), 'none') : 'none';
  if (S.hairToo && !L.hair) o.hair = from('hair', HAIRDOS[kind][who === 'man' ? 0 : 1].split(' '), o.hair);
  const whole = (q.pairs || []).map(four).filter(p => ['top', 'accent', 'bottom', 'hat'].every(k => !off[k + p[k]])), pair = q.pairs && (whole.length ? pick(whole) : four(pick(q.pairs)));
  for (const sec of ['top', 'bottom', 'dress', 'accent', 'shoes', 'hat', 'extra']) {
    const set = pair && pair[sec] ? [pair[sec]] : q[(sec === 'shoes' ? 'shoe' : sec) + 'c'], own = set || K[sec] || CLOTHS.map(c => c[1]), warm = own.filter(c => tones.includes(c)); if (L[sec] || !K[sec] && !pair && (o[sec] || 'none') === 'none' || pair && sec === 'dress') continue;
    t[sec] = dye(sec, !set && ['top', 'dress', 'hat', 'extra'].includes(sec) && warm.length > 1 ? warm : own);
  }
  if ((K.match || q.match) && !L.bottom && !off['bottom' + t.top]) t.bottom = t.top;
  for (const v of [!o.dress && o.top, o.shoes, o.hat, o.extra]) if (SUITED[v] && !L[SUITED[v][0]] && !(pair && ['trench', 'parka', 'shades', 'rainboots', 'raincoat'].includes(v))) t[SUITED[v][0]] = dye(SUITED[v][0], cloth(SUITED[v][1]));
  if ((o.shoes === 'snowboots' || pair && o.top === 'parka') && !L.accent) t.accent = dye('accent', cloth('White, Cream, Brown, Gray'));   // their fur
  if (t.accent === t.top && !L.accent && !pair && K.accent.length > 1) t.accent = dye('accent', K.accent.filter(c => c !== t.top));
  return { wear: o, tint: t };
}
const BEACH = ['trunks', 'swimsuit', 'barefoot'];   // not for walking round a town
const EVERYDAY = Object.keys(OUTFITS).filter(k => !OUTFITS[k].group && k !== 'poor');
function random({ person, season, kinds = EVERYDAY } = {}) {
  who = person || pick(['man', 'woman']);
  const w = { hair: 'short', hat: 'none', top: 'tee', bottom: 'jeans', dress: '', shoes: 'sneakers', extra: 'none', rank: 'none' };
  let got, o, t; do { got = drawOutfit(who, w, season ? [season] : REAL, kinds); ({ wear: o, tint: t } = fill(who, w, TINT, got)); } while (BEACH.includes(o.bottom) || BEACH.includes(o.dress) || BEACH.includes(o.shoes));
  o.hair = pick(allowed('hair')); t.skin = pick(SKINS)[1]; t.hair = pick(Math.random() < .85 ? DYES.slice(0, -4) : DYES)[1];
  if (o.hat === 'hoodup') o.hat = 'none';
  const body = {}; for (const [k, q] of Object.entries(Figure.SLIDERS)) { const u = Math.random() + Math.random() - 1; body[k] = Math.round(u < 0 ? -u * q.real[0] : u * q.real[1]); }
  return { person: who, ...o, colors: t, body, nose: pick(Object.keys(Figure.NOSES)), kind: got.kind };
}
return { OUTFITS, EVERYDAY, random };
})();
return {Figure, Styles, Looks};
})();
