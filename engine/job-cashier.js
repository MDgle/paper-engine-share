// PAPER ENGINE, job-cashier: the shop's work, at the register, on the shelves and closing the till. MADE by tools/town_jobs.mjs: never edit it here.
// PART needs: jobs; is: Job: Shop
PE.JobCode('Retail', ({Desk, shadeHex, Profiles, Jobs, sprite, lookId}) => {
const GOODS = (() => {
  const kinds = {
    'Dairy': [['milk', 'Milk', 389, 'jug', '#ffffff', '#1f78b4', 12], ['eggs', 'Eggs', 329, 'eggs', '#b3b3b3', '#eeeebb', 24], ['butter', 'Butter', 479, 'brick', '#ffdc3d', '#1f78b4', 60],
      ['cheese', 'Cheese', 299, 'pouch', '#ff9900', '#cc3311', 40], ['yogurt', 'Yogurt', 119, 'tub', '#ffffff', '#cc79a7', 18], ['juice', 'Orange juice', 419, 'carton', '#ff7f00', '#ffffff', 20]],
    'Breakfast': [['bread', 'Bread', 279, 'loaf', '#c98352', '#cc3311', 7], ['cereal', 'Cereal', 449, 'box', '#e6ab02', '#a40122', 200], ['oatmeal', 'Oatmeal', 399, 'tube', '#004488', '#eedd88', 300],
      ['peanut', 'Peanut butter', 289, 'jar', '#a6761d', '#cc3311', 300], ['jelly', 'Grape jelly', 259, 'jar', '#6a3d9a', '#ffffff', 300], ['coffee', 'Coffee', 899, 'can', '#520408', '#edc58f', 200]],
    'Canned and dry': [['soup', 'Tomato soup', 149, 'can', '#cc3311', '#ffffff', 500], ['corn', 'Corn', 89, 'can', '#117733', '#ffdc3d', 500], ['beans', 'Black beans', 99, 'can', '#4c556c', '#ddcc77', 500],
      ['tuna', 'Tuna', 129, 'flat', '#0072b2', '#ffffff', 500], ['rice', 'Rice', 219, 'pouch', '#ffffff', '#cc3311', 400], ['pasta', 'Spaghetti', 149, 'box', '#003c86', '#ddcc77', 400]],
    'Snacks and drinks': [['chips', 'Potato chips', 429, 'pouch', '#fee838', '#cc3311', 50], ['cookies', 'Cookies', 379, 'brick', '#663300', '#edc58f', 90], ['pretzels', 'Pretzels', 349, 'pouch', '#a6761d', '#0041ff', 80],
      ['cola', 'Cola', 229, 'bottle', '#520408', '#e31a1c', 120], ['water', 'Water, 24 pack', 499, 'pack', '#a6cee3', '#0077bb', 400], ['nuts', 'Peanuts', 319, 'tube', '#ffc33b', '#663300', 150]],
    'Household': [['towels', 'Paper towels', 899, 'roll', '#ffffff', '#4477aa', 0], ['tissue', 'Toilet paper', 799, 'pack', '#ffffff', '#cc79a7', 0], ['dish', 'Dish soap', 349, 'bottle', '#0077bb', '#ffffff', 0],
      ['laundry', 'Laundry soap', 1199, 'jug', '#ff7f00', '#003c86', 0], ['bags', 'Trash bags', 849, 'box', '#1b1b22', '#ffc33b', 0], ['sponge', 'Sponges', 299, 'brick', '#a0da39', '#ffdc3d', 0]]};
  const L = [];
  for (const k in kinds) for (const [id, name, price, shape, c1, c2, days] of kinds[k]) L.push({id, name, price, shape, c1, c2, days, kind: k});
  return L;
})();
const PRODUCE = [
  ['bananas', 'Bananas', 59, '4011', 'banana', '#fee838'], ['oranges', 'Navel oranges', 149, '4012', 'round', '#ff7f00'], ['lemons', 'Lemons', 69, '4053', 'lemon', '#fde725', 1],
  ['limes', 'Limes', 39, '4048', 'lemon', '#33a02c', 1], ['tomatoes', 'Roma tomatoes', 129, '4087', 'round', '#cc3311'], ['peppers', 'Green peppers', 99, '4065', 'pepper', '#228833', 1],
  ['cucumbers', 'Cucumbers', 89, '4062', 'long', '#117733', 1], ['potatoes', 'Russet potatoes', 99, '4072', 'potato', '#a6761d'], ['avocados', 'Small avocados', 99, '4046', 'pear', '#005745', 1]
].map(([id, name, price, plu, shape, c1, each]) => ({id, name, price, plu, shape, c1, c2: '#ffffff', each: !!each, produce: true}));
function goodArt(p) {
  const a = p.c1, b = p.c2, d = shadeHex(a, .8), k = '#232034';
  const R2 = (x, y, w, h, f, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`, El = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`, Pa = (s, f) => `<path d="${s}" fill="${f}"/>`;
  const three = (f, xs) => xs.map(f).join('');
  const art = {
    box: () => R2(12, 12, 40, 62, a) + R2(12, 12, 40, 9, d) + R2(17, 30, 30, 22, b, 4) + R2(21, 58, 22, 5, b),
    can: () => R2(14, 24, 36, 50, '#b3b3b3', 4) + R2(14, 31, 36, 36, a, 0) + R2(14, 40, 36, 15, b, 0) + El(32, 25, 18, 5, '#dddddd'),
    flat: () => R2(8, 50, 48, 24, '#b3b3b3', 4) + R2(8, 56, 48, 13, a, 0) + El(32, 51, 24, 6, '#dddddd') + El(32, 62, 11, 4, b),
    tube: () => R2(15, 14, 34, 60, a, 4) + El(32, 15, 17, 5, shadeHex(b, .9)) + El(32, 45, 13, 13, b),
    jar: () => R2(18, 18, 28, 10, b === '#ffffff' ? '#cc79a7' : b, 3) + R2(13, 27, 38, 47, a, 7) + R2(13, 40, 38, 20, '#fbf6e9', 0) + El(32, 50, 8, 6, a),
    bottle: () => R2(26, 6, 12, 8, b, 2) + Pa('M26 14h12v8q10 6 10 16v32q0 4-4 4h-24q-4 0-4-4V38q0-10 10-16z', a) + R2(16, 42, 32, 17, b === '#ffffff' ? '#ffffff' : b, 0) + R2(21, 47, 22, 6, a === '#520408' ? '#ffffff' : a),
    jug: () => R2(20, 6, 13, 8, b, 2) + Pa('M20 14h13l15 14q4 4 4 10v32q0 4-4 4H16q-4 0-4-4V30q0-10 8-16z', a) + Pa('M37 28q8 3 8 12v6h-6v-7q0-6-5-8z', shadeHex(a, .72)) + R2(17, 48, 24, 18, b, 3),
    carton: () => Pa('M14 26l7-12h22l7 12v48H14z', a) + R2(21, 8, 22, 7, d) + El(32, 47, 12, 12, b) + El(32, 47, 8, 8, a),
    tub: () => R2(12, 34, 40, 6, b, 3) + Pa('M15 40h34l-4 34H19z', a) + El(32, 56, 9, 9, b),
    pouch: () => Pa('M12 14l4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3-2 30 2 30H12l2-30z', a) + El(32, 42, 14, 12, b) + R2(20, 60, 24, 5, d),
    brick: () => R2(6, 42, 52, 32, a, 3) + R2(6, 42, 52, 8, d, 3) + R2(14, 55, 36, 11, b, 3),
    loaf: () => Pa('M8 46q-3-16 12-16h24q15 0 12 16v28H8z', a) + Pa('M8 52h48v14H8z', b) + Pa('M20 56h24v6H20z', '#ffffff') + Pa('M50 32l9-7v12z', b),
    eggs: () => three(x => El(x, 46, 8, 11, b), [16, 32, 48]) + Pa('M4 48q7 8 14 0 7 8 14 0 7 8 14 0 7 8 14 0l-3 26H7z', a),
    roll: () => R2(14, 14, 36, 60, a, 4) + El(32, 15, 18, 6, '#e8e2d0') + El(32, 15, 6, 2.5, '#a6761d') + R2(14, 38, 36, 5, b, 0) + R2(14, 50, 36, 5, b, 0),
    pack: () => three(x => R2(x, 24, 15, 50, a, 5) + R2(x + 4, 18, 7, 8, b, 2), [7, 24, 41]) + R2(5, 44, 54, 17, b, 3) + R2(17, 49, 30, 7, '#ffffff', 2),
    banana: () => Pa('M12 34q4 30 40 26 6-1 5-5-24 1-37-24-1-4-4-3-4 1-4 6z', a) + Pa('M10 42q4 32 38 32 6-1 5-5-24 0-35-28z', d) + R2(12, 24, 6, 9, '#663300', 2),
    round: () => El(22, 58, 16, 15, a) + El(43, 60, 15, 14, d) + El(33, 42, 15, 14, a) + El(33, 31, 5, 2.5, '#228833'),
    lemon: () => El(24, 60, 18, 12, d) + El(40, 46, 18, 12, a) + El(58, 46, 3, 3, a) + El(22, 46, 3, 3, a),
    long: () => `<g transform="rotate(-24 32 50)">${R2(4, 40, 56, 17, a, 9) + R2(10, 45, 44, 3, shadeHex(a, 1.35), 2)}</g>`,
    pepper: () => R2(29, 14, 6, 14, '#663300', 2) + Pa('M32 28q-22-9-22 14 2 32 14 32 5 0 8-4 3 4 8 4 12 0 14-32 0-23-22-14z', a) + Pa('M24 36q-6 14 0 32', shadeHex(a, 1.25)),
    potato: () => El(24, 56, 20, 16, d) + El(40, 48, 19, 14, a) + El(35, 45, 2, 1.5, k) + El(47, 51, 2, 1.5, k),
    pear: () => Pa('M32 18q8 0 10 14 10 8 10 22 0 20-20 20T12 54q0-14 10-22 2-14 10-14z', a) + El(32, 56, 9, 9, d)
  }[p.shape]();
  return `<svg class="good" viewBox="0 0 64 80" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#fffdf6" stroke-width="5" stroke-linejoin="round">${art}</g>${art}</svg>`;
}
const Retail = (() => {
  const {el, money, earn, miss, say, hint, after, pick, rand, mix} = Desk;
  const PAY = {customer: 10, inHead: 2, item: 6, drawer: 10, till: 80};
  const BILLS = [2000, 1000, 500, 100], COINS = [25, 10, 5, 1];
  const coinOrBill = (c, fn) => { const b = el('button', c >= 100 ? 'bill d' + c : 'coin c' + c, null, fn); b.appendChild(el('span', null, c >= 100 ? '$' + c / 100 : c + '¢')); b.dataset.c = c; return b; };
  const art = p => { const s = el('span'); s.innerHTML = goodArt(p); return s; };
  const make = (n, big) => { const out = []; for (const d of [...(big ? [10000, 5000] : []), ...BILLS, ...COINS]) while (n >= d) { out.push(d); n -= d; } return out; };
  const T = {on: false};
  function customer(n) {
    const under = Math.random() < .3 ? pick(GOODS.filter(p => p.shape === 'pack' || p.shape === 'roll' || p.id === 'laundry')) : null;
    const items = mix([...mix(PRODUCE).slice(0, Math.random() < .7 ? Math.max(1, Math.round(n / 4)) : 0), ...mix(GOODS.filter(p => p !== under)).slice(0, n)].slice(0, n)).map(p => {
      if (!p.produce) return {p, cents: p.price};
      if (p.each) { const q = 1 + Math.floor(Math.random() * 5); return {p, q, cents: q * p.price}; }
      const lb = Math.round((.5 + Math.random() * 2.7) * 100) / 100; return {p, lb, cents: Math.round(lb * p.price)};
    });
    return {items, under: under ? {p: under, cents: under.price} : null, look: Profiles.randomLook()};
  }
  function tender(t) {
    const r = Math.random(); if (r < .08) return make(t, true);
    const over = [100, 500, 1000, 2000, 5000, 10000].filter(b => b >= t && (b < 5000 || t >= b * .3));
    if (over.length && r < .68) return [Math.random() < .5 ? over[0] : pick(over)];
    const out = []; let left = t; while (left > 0) { const fits = [2000, 1000, 500, 100].filter(b => b <= left); const b = fits.length ? fits[0] : pick([100, 100, 500]); out.push(b); left -= b; }
    for (const b of out.slice().sort((x, y) => x - y)) if (sum(out) - b >= t) out.splice(out.indexOf(b), 1);
    return out.length > 7 && over.length ? [over[0]] : out;
  }
  function till(root, opts) {
    Object.assign(T, {on: true, root, opts, drawer: 0, missed: [], fakes: 0, count: opts.count});
    next();
  }
  function next() {
    const c = customer(T.opts.size());
    Object.assign(T, {c, stage: 'scan', rung: [], sc: null, buf: '', total: 0, given: [], hand: [], keyed: 0, slip: false, putAway: false, shut: false, looked: null, line: 'Hi.', codes: false});
    draw();
  }
  const sum = a => a.reduce((x, y) => x + (y.c || y), 0);
  const slip = t => { T.slip = true; miss(t); };
  function scan(it) {
    if (T.stage !== 'scan' || T.sc) return;
    if (it.p.produce) { T.sc = it; T.buf = ''; } else ring(it);
    draw();
  }
  function ring(it) { it.rung = true; T.rung.push(it); T.total += it.cents; T.sc = null; T.buf = ''; T.codes = false; }
  function plu() {
    if (T.buf === T.sc.p.plu) { ring(T.sc); return draw(); }
    const w = PRODUCE.find(p => p.plu === T.buf); T.buf = '';
    slip(w ? `That's the number for ${w.name.toLowerCase()}. These are ${T.sc.p.name.toLowerCase()}.` : 'No such number. Check the sticker, or Codes.'); draw();
  }
  function total() {
    if (T.stage !== 'scan' || T.sc) return;
    if (T.c.items.some(i => !i.rung)) { slip('"What about these?" There is still something on the belt.'); return draw(); }
    if (T.c.under && !T.c.under.rung) { T.missed.push(T.c.under); T.slip = true; }
    T.stage = 'cash'; T.given = tender(T.total).map(c => ({c})); T.buf = ''; T.line = pick(['Here you go.', 'Here.', 'Out of this.']);
    T.given.forEach(g => { if (g.c >= 5000 && Math.random() < .35) g.fake = pick(['raised', 'plain']); });
    draw();
  }
  function cash() {
    const n = +T.buf || 0, g = sum(T.given); T.buf = '';
    if (n !== g) { slip(`Count it again: that's not ${money(n)}.`); return draw(); }
    T.keyed = n; T.given.forEach(x => { if (x.fake) { T.fakes += x.c; T.drawer -= x.c; } });
    T.stage = 'change'; T.line = ''; if (n === T.total) T.line = 'That should be exact.'; draw();
  }
  function look(g) { if (g.c < 5000 || T.stage !== 'cash') return; T.looked = g; draw(); }
  function judge(ok) {
    const g = T.looked; T.looked = null;
    if (ok) { g.checked = true; if (g.fake) slip('Look again: the thread and the watermark have to match the bill.'), g.checked = false; }
    else if (g.fake) { T.given = make(g.c === 5000 ? Math.ceil(T.total / 2000) * 2000 : Math.ceil(T.total / 1000) * 1000).map(c => ({c})); T.line = "Oh. Let me find something else."; T.buf = ''; }
    else slip('That one is real: its thread and watermark match.');
    draw();
  }
  function put(c) { if (T.stage !== 'change') return; T.hand.push(c); draw(); }
  function give() {
    const due = T.keyed - T.total, n = sum(T.hand);
    if (n < due) { slip(`"This is ${money(due - n)} short."`); return draw(); }
    T.drawer -= n - due;
    if (n > due) T.slip = true;
    if (T.given.some(g => g.in) || T.putAway) if (Math.random() < .4) {
      T.stage = 'argue'; slip(`"I gave you a ${T.keyed <= 2000 ? 'fifty' : 'hundred'}!" Their money is already in the drawer, so you have to count it.`); draw();
      return after(9, () => { T.stage = 'done'; T.line = 'Oh. My mistake.'; shutUp(); });
    }
    T.stage = 'done'; T.line = 'Thanks.'; shutUp();
  }
  function stow(g) { if (T.stage === 'cash') return look(g); if (T.stage !== 'change' && T.stage !== 'done') return; g.in = true; if (T.given.every(x => x.in)) return away(); draw(); }
  function away() { T.putAway = true; if (T.stage === 'done') return shutUp(); draw(); }
  function shutUp() { draw(); }
  function shut() {
    if (T.stage !== 'done') return say('Give them their change first.');
    if (!T.putAway) return say('Their money is still on the counter.');
    T.shut = true; draw(); T.opts.served();
    if (Jobs.J.ended) return;
    after(.6, () => { if (T.opts.more()) next(); });
  }
  const HINT = {scan: () => T.sc ? `${T.sc.p.name}: key the number on the sticker, then Enter. Codes has the list.` : T.c.items.some(i => !i.rung) ? 'Tap everything on the belt to scan it.' : 'Anything under the cart? Then Total.',
    cash: () => `Count what they gave you and key it in, then Cash.${T.given.some(g => g.c >= 5000) ? ' Tap a big bill to hold it up to the light.' : ''}`,
    change: () => T.keyed === T.total ? 'No change to give. Give, then put their money away.' : `Count up from ${money(T.total)} to ${money(T.keyed)}: coins first, then bills. Then Give.${T.hand.length ? ' Wrong one? Tap it to take it back.' : ''}`,
    argue: () => 'Counting the drawer...', done: () => T.putAway ? 'Shut the drawer.' : 'Tap their money into the drawer, then shut it.'};
  function draw() {
    const w = el('div', 'till'), L = el('div', 'tl'), Rr = el('div', 'tr'), st = T.stage; T.root.textContent = ''; T.root.appendChild(w); w.append(L, Rr);
    hint(HINT[st]());
    const cu = el('div', 'cust'), cv = el('canvas'), sh = sprite(lookId(T.c.look), T.c.look.col, 'stand'); cv.width = sh.c.width; cv.height = Math.round(sh.c.height * .62);
    cv.getContext('2d').drawImage(sh.c, 0, 0); cu.append(cv, el('div', 'csay', T.line));
    if (st === 'scan') {
      const ca = el('button', 'ccart', null, () => { const u = T.c.under; if (u && !u.rung && !T.sc && T.stage === 'scan') { ring(u); draw(); } }); ca.setAttribute('aria-label', 'Cart');
      ca.innerHTML = '<svg class="cartp" viewBox="0 0 92 74"><g fill="none" stroke="#4c556c" stroke-width="3.5" stroke-linejoin="round"><path d="M4 8h12l10 32h52l8-26H19"/><path d="M26 40l-6 24h60"/><path d="M34 15l4 24M50 15v24M66 15l-4 24M22 26h61" stroke-width="1.5"/></g><circle cx="28" cy="69" r="4" fill="#232034"/><circle cx="74" cy="69" r="4" fill="#232034"/></svg>';
      if (T.c.under && !T.c.under.rung) ca.appendChild(art(T.c.under.p));
      cu.appendChild(ca);
    }
    L.appendChild(cu);
    if (st === 'scan') {
      const b = el('div', 'belt');
      T.c.items.forEach(it => { if (it.rung) return; const e = el('button', 'itm' + (T.sc === it ? ' onsc' : ''), null, () => scan(it)); e.append(art(it.p), el('span', null, it.p.name)); b.appendChild(e); });
      L.appendChild(b);
    } else {
      const ct = el('div', 'counter'), pile = (h, sub, id) => { const p = el('div', 'pile'), t = el('h4', null, h); if (sub) t.appendChild(el('span', null, sub)); const d = el('div'); d.id = id; p.append(t, d); ct.appendChild(p); return d; };
      const a = pile(T.putAway ? '' : 'Their money', '', 'tGiven');
      if (!T.putAway) T.given.forEach(g => g.in || a.appendChild(coinOrBill(g.c, () => stow(g))));
      if (st !== 'cash') { const b = pile('Change', st === 'change' && T.hand.length ? 'Tap to take back' : '', 'tHand'); T.hand.forEach((c, i) => b.appendChild(coinOrBill(c, () => { if (T.stage === 'change') { T.hand.splice(i, 1); draw(); } }))); }
      L.appendChild(ct);
    }
    const reg = el('div', 'reg'), ln = (a, b, c) => { const d = el('div', c); d.append(el('span', null, a), el('span', null, b)); reg.appendChild(d); };
    if (st === 'scan') {
      const i = T.sc || T.rung[T.rung.length - 1], how = i && (i.lb ? `${i.p.name}, ${i.lb.toFixed(2)} lb at ${money(i.p.price)}` : i.q ? `${i.p.name}, ${i.q} at ${money(i.p.price)}` : i.p.name);
      ln(T.sc ? `On the scale: ${i.lb ? i.lb.toFixed(2) + ' lb' : i.q}` : i ? how : 'Next customer', i && !T.sc ? money(i.cents) : '', 'ln2'); ln(T.sc ? 'Number' : 'So far', T.sc ? (T.buf || '____') : money(T.total), 'big');
    } else if (st === 'cash') { ln('Total', money(T.total), 'ln2'); ln('Cash', T.buf ? money(+T.buf) : '', 'big'); }
    else { ln(`Total ${money(T.total)}`, `Cash ${money(T.keyed)}`, T.count ? 'ln2' : 'big'); if (T.count) ln('Count', money(T.total + sum(T.hand)), 'big'); }
    Rr.appendChild(reg);
    if (st === 'scan' || st === 'cash') {
      const k = el('div', 'keys'), key = (t, fn, c) => k.appendChild(el('button', c, t, fn)), num = d => () => { if (st === 'scan' && !T.sc) return; if ((T.buf + d).length <= (st === 'cash' ? 6 : 4)) { T.buf = (T.buf + d).replace(/^0+(?=\d)/, ''); draw(); } };
      const act = [['Codes', () => { T.codes = true; draw(); }, st === 'scan' ? '' : 'dim'], ['Clear', () => { T.buf = ''; draw(); }, ''], st === 'cash' ? ['Cash', cash, 'act'] : ['Enter', () => T.sc && plu(), T.sc ? 'act' : 'dim'], ['Total', total, st === 'scan' && !T.sc ? 'act' : 'dim']];
      ['789', '456', '123'].forEach((r, i) => { [...r].forEach(d => key(d, num(d))); key(...act[i]); });
      key('0', num('0')); key('00', num('00')); key('⌫', () => { T.buf = T.buf.slice(0, -1); draw(); }); key(...act[3]);
      Rr.appendChild(k);
    } else {
      const d = el('div', 'drawer');
      for (const row of [BILLS, COINS]) { const s = el('div', 'slots'); row.forEach(c => { const b = el('button', 'slot', null, () => put(c)), f = coinOrBill(c), sp = el('span', f.className); sp.innerHTML = f.innerHTML; sp.style.display = 'flex'; sp.style.alignItems = sp.style.justifyContent = 'center'; b.appendChild(sp); b.dataset.c = c; b.setAttribute('aria-label', f.textContent); s.appendChild(b); }); d.appendChild(s); }
      const r = el('div', 'row'), gv = st === 'change';
      r.append(el('button', 'pb' + (gv ? ' act' : ''), 'Give', () => T.stage === 'change' && give()), el('button', 'pb' + (st === 'done' && !T.putAway ? ' act' : ''), 'Put theirs away', () => T.putAway || T.stage === 'argue' || away()),
        el('button', 'pb' + (st === 'done' && T.putAway ? ' act' : ''), 'Shut', () => T.shut || T.stage === 'argue' || shut()));
      d.appendChild(r); Rr.appendChild(d);
    }
    if (T.codes) codes(w); if (T.looked) light(w, T.looked);
  }
  function codes(w) {
    const o = el('div', 'light'), t = el('div'); t.style.cssText = 'display:grid;grid-template-columns:repeat(3,auto);gap:5px 26px;font-size:17px;font-weight:600';
    PRODUCE.forEach(p => t.appendChild(el('span', null, `${p.plu}  ${p.name}`))); o.append(t, el('button', 'pb', 'Close', () => { T.codes = false; draw(); })); w.style.position = 'relative'; w.appendChild(o);
  }
  function light(w, g) {
    const v = g.c / 100, f = g.fake, o = el('div', 'light'), tx = v === 50 ? 205 : 88, col = v === 50 ? '#e3c6cd' : '#b9dadd', say5 = f === 'raised', n = say5 ? 5 : v;
    const thread = f === 'plain' ? '' : `<rect x="${say5 ? 100 : tx}" y="2" width="9" height="126" fill="#5b6b62" opacity=".55"/><g fill="#16241c" font-size="8" font-weight="700">${[24, 62, 100].map(y => `<text transform="translate(${(say5 ? 100 : tx) + 7},${y + 14}) rotate(-90)">USA ${n}</text>`).join('')}</g>`;
    const mark = f === 'plain' ? '' : say5 ? '<text x="243" y="80" font-size="50" font-weight="700" fill="#5b6b62" opacity=".5">5</text>' : '<g fill="#5b6b62" opacity=".45"><ellipse cx="258" cy="58" rx="15" ry="20"/><path d="M232 104q4-26 26-26t26 26z"/></g>';
    o.innerHTML = `<svg viewBox="0 0 300 130" font-family="Exo 2,system-ui,sans-serif"><rect width="300" height="130" rx="4" fill="${col}"/><rect x="6" y="6" width="288" height="118" fill="none" stroke="#1c3326" stroke-width="1.5"/><ellipse cx="150" cy="62" rx="38" ry="46" fill="#fbf6e9" stroke="#1c3326"/><circle cx="150" cy="50" r="15" fill="#8fa59a"/><path d="M122 98q4-30 28-30t28 30z" fill="#8fa59a"/><g font-size="24" font-weight="700" fill="#1c3326"><text x="14" y="32">${v}</text><text x="14" y="117">${v}</text></g>${thread}${mark}</svg>`;
    const r = el('div', 'row'); r.append(el('button', 'pb', "It's good", () => judge(true)), el('button', 'pb', "Can't take it", () => judge(false))); o.appendChild(r); w.style.position = 'relative'; w.appendChild(o);
  }
  function settle() {
    const out = [], m = sum(T.missed.map(i => i.cents)), short = -T.drawer - T.fakes;
    if (T.missed.length) out.push([`Left under carts: ${[...new Set(T.missed.map(i => i.p.name.toLowerCase()))].join(', ')}`, -Math.ceil(m / 100), true]);
    if (T.fakes) out.push(['Fake bills in the drawer', -T.fakes / 100, true]);
    if (short > 0) out.push([`Drawer short ${money(short)}`, -Math.ceil(short / 100), true]);
    if (!T.fakes && short <= 0 && Jobs.J.orders) out.push(['Drawer exact', PAY.drawer]);
    return out;
  }
  const cashier = {id: 'cashier', name: 'Cashier', hours: 4, orders: 'Customers',
    book: `<ol><li>Scan everything on the belt. Fruit and vegetables have no barcode: key the four numbers on the sticker.</li><li>Look under the cart.</li><li>Total.</li>
      <li>Count the money they hand you, and key it in. Hold a $50 or a $100 up to the light: the thread and the watermark have to match the bill.</li>
      <li>Leave their money out on the counter until they have their change. Then nobody can argue about what it was.</li>
      <li>Count the change up from the price. $7.36 out of $20: four pennies is $7.40, a dime is $7.50, two quarters is $8, two ones is $10, and a ten is $20.</li>
      <li>Give it to them, put their money away, shut the drawer.</li></ol><p>The drawer is counted at the end of the shift. If it is short, it comes out of your pay. Hide count pays $2 more a customer.</p>`,
    begin(root) {
      till(root, {count: true, size: () => Math.min(7, 2 + Math.floor(Jobs.J.orders / 2)),
        served: () => { earn(PAY.customer + (T.count ? 0 : PAY.inHead)); if (Jobs.over()) Jobs.end(); }, more: () => true});
      countSwitch();
    },
    timeUp() { if (T.stage === 'scan' && !T.rung.length && !T.sc) Jobs.end(); else hint('Last customer: finish up, then clock out.'); },
    settle};
  function countSwitch() {
    const b = document.getElementById('jcount'); b.hidden = false; b.textContent = 'Hide count';
    b.onclick = () => { if (T.stage === 'change') return say('Finish this one first.'); T.count = !T.count; b.textContent = T.count ? 'Hide count' : 'Show count'; };
  }
  const K = {}, SWAP = 2, REG = {every: [42, 58], wait: 25};
  function plan() {
    const n = Math.floor((Jobs.kept.shifts.stock || 0) / SWAP), P = Jobs.kept.shelves;
    if (P && P.n === n && P.aisles.flat().every(id => GOODS.some(g => g.id === id))) return P.aisles;
    const kinds = mix([...new Set(GOODS.map(g => g.kind))]);
    Jobs.kept.shelves = {n, aisles: kinds.map(k => mix(GOODS.filter(g => g.kind === k)).map(g => g.id))}; Jobs.keep(); K.fresh = !!P;
    return Jobs.kept.shelves.aisles;
  }
  const good = id => GOODS.find(g => g.id === id), aisleOf = id => K.aisles.findIndex(a => a.includes(id));
  const date = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}) + (n > 300 ? " '" + String(d.getFullYear()).slice(2) : ''); };
  function cart() { K.cases = mix(GOODS).slice(0, 6).map(p => ({p, slip: false})); }
  function pickUp(c) { if (K.rot || K.walk || c.gone) return; K.sel = K.sel === c ? null : c; stockDraw(); }
  function walkTo(i) {
    if (K.rot || K.walk || i === K.at) return;
    K.walk = true; const sh = K.root.querySelector('.shelf'); if (sh) sh.classList.add('walk');
    after(.2 + .22 * Math.abs(i - K.at), () => { K.at = i; K.walk = false; stockDraw(); });
  }
  function spot(id, e) {
    if (K.rot || K.walk) return;
    const c = K.sel; if (!c) return say(`${good(id).name}. Pick up a case first.`);
    if (c.p.id !== id) { c.slip = true; e.classList.add('bad'); after(.4, () => e.classList.remove('bad')); return miss(`The tag says ${good(id).name.toLowerCase()}. You have ${c.p.name.toLowerCase()}.`); }
    if (!c.p.days) return stocked(c);
    const life = c.p.days, n = 2 + Math.floor(Math.random() * 2), old = [];
    for (let i = 0; i < n; i++) { let d; do d = 1 + Math.floor(Math.random() * Math.min(life - 3, 60)); while (old.some(o => o.d === d)); old.push({d}); }
    if (Math.random() < .35) old[0].d = -1 - Math.floor(Math.random() * 6);
    K.rot = {c, hand: mix([{d: life, box: true}, ...old]), lane: [], n: n + 1}; stockDraw();
  }
  function stocked(c) { c.gone = true; K.sel = null; K.put++; earn(PAY.item); K.full.add(c.p.id); if (K.cases.every(x => x.gone)) after(.5, () => { cart(); K.full.clear(); stockDraw(); }); stockDraw(); }
  function rotDone() {
    const r = K.rot, L = r.lane, p = r.c.p;
    if (r.hand.some(u => u.box)) return say('The new ones are still in your hands.');
    const wrong = L.some(u => u.d < 0) ? 'out of date on the shelf' : L.some((u, i) => i && u.d > L[i - 1].d) ? 'newer ones in front of older' : r.hand.some(u => u.d >= 0) ? 'good ones in the bin' : null;
    if (wrong) K.wrong.push([p.name, wrong]);
    K.rot = null; stocked(r.c);
  }
  function ringIn() { K.call = REG.wait; stockDraw(); }
  function toRegister() {
    K.call = 0; K.atTill = true;
    till(K.root, {count: true, size: () => 1 + Math.floor(Math.random() * 3), served: () => { K.sales++; earn(PAY.customer); K.short += -T.drawer; K.missed.push(...T.missed); T.missed = []; T.drawer = 0; K.fakes += T.fakes; T.fakes = 0; T.on = false; K.atTill = false; nextCall(); if (Jobs.over()) return Jobs.end(); stockDraw(); }, more: () => false});
  }
  const nextCall = () => after(REG.every[0] + Math.random() * (REG.every[1] - REG.every[0]), ringIn);
  function stockDraw() {
    if (K.atTill || Jobs.J.ended) return;
    const w = el('div', 'stk'), cs = el('div', 'cases'), a = el('div', 'aisle'); K.root.textContent = ''; K.root.appendChild(w);
    K.cases.forEach(c => { const b = el('button', 'case' + (c === K.sel ? ' sel' : '') + (c.gone ? ' gone' : ''), null, () => pickUp(c)); b.append(art(c.p), el('span', null, c.p.name)); cs.appendChild(b); });
    const tabs = el('div', 'atabs'); K.aisles.forEach((_, i) => tabs.appendChild(el('button', i === K.at ? 'sel' : '', String(i + 1), () => walkTo(i)))); tabs.appendChild(el('button', 'map', 'Map', () => { if (!K.rot) { K.map = true; stockDraw(); } }));
    const ids = K.aisles[K.at], sh = el('div', 'shelf');
    ids.forEach(id => { const p = good(id), s = el('button', 'spot' + (K.full.has(id) ? ' ok' : ''), null, () => spot(id, s)), f = el('span', 'fac'); s.dataset.id = id;
      for (let i = 0; i < (K.full.has(id) ? 4 : 2); i++) f.appendChild(art(p)); s.append(f, el('span', 'tag', `${p.name} ${money(p.price)}`)); sh.appendChild(s); });
    a.append(tabs, el('div', 'asign', `Aisle ${K.at + 1}: ${good(ids[0]).kind}`), sh); w.append(cs, a);
    if (K.rot) rotDraw(w); else hint(K.sel ? `${K.sel.p.name}: take it to its spot.` : 'Pick up a case from the cart.');
    if (K.map) {
      const o = el('div', 'light'), t = el('div'); t.style.cssText = 'display:grid;grid-template-columns:repeat(5,auto);gap:3px 20px;font-size:14px;font-weight:500';
      K.aisles.forEach((x, i) => { const c = el('b', null, `${i + 1} ${good(x[0]).kind}`); c.style.color = '#ffe08a'; t.appendChild(c); });
      for (let r = 0; r < 6; r++) K.aisles.forEach(x => t.appendChild(el('span', null, good(x[r]).name)));
      o.append(t, el('button', 'pb', 'Close', () => { K.map = false; stockDraw(); })); w.style.position = 'relative'; w.appendChild(o);
    }
    if (K.call > 0) { const b = el('button', 'call', 'Register!', toRegister); b.appendChild(el('i')); K.root.appendChild(b); callBar(); }
  }
  const callBar = () => { const i = K.root.querySelector('.call i'); if (i) i.style.width = K.call / REG.wait * 100 + '%'; };
  function rotDraw(w) {
    const r = K.rot, o = el('div', 'rot'), h = el('h3', null, r.c.p.name); h.appendChild(el('span', null, 'Today is ' + date(0))); w.style.position = 'relative';
    const unit = (u, fn) => { const b = el('button', 'unit' + (u.box ? ' box' : ''), null, fn); b.append(art(r.c.p), el('b', null, date(u.d))); b.dataset.d = u.d; return b; };
    const L = el('div', 'lane'), H2 = el('div', 'lane hand'); L.appendChild(el('em', null, 'Back of shelf'));
    r.lane.forEach(u => L.appendChild(unit(u, () => { r.lane.splice(r.lane.indexOf(u), 1); r.hand.push(u); stockDraw(); })));
    for (let i = r.lane.length; i < r.n; i++) L.appendChild(el('div', 'hole')); L.appendChild(el('em', null, 'Front of shelf'));
    H2.appendChild(el('em', null, 'In your hands')); r.hand.forEach(u => H2.appendChild(unit(u, () => { r.hand.splice(r.hand.indexOf(u), 1); r.lane.push(u); stockDraw(); })));
    const row = el('div', 'row'); row.appendChild(el('button', 'pb', r.hand.length && !r.hand.some(u => u.box) ? 'Done, rest in the bin' : 'Done', rotDone));
    o.append(h, L, H2, row); w.appendChild(o); hint('Fill it from the back: new ones first, the oldest last. Out of date goes in the bin.');
  }
  const stock = {id: 'stock', name: 'Stocking', hours: 4, orders: 'Cases and customers',
    book: `<ol><li>Pick up a case from the cart and find its spot. The tag on the shelf says what goes there. Map shows the whole store, but learning it is faster.</li>
      <li>Rotate. New ones go to the back, old ones to the front, so the oldest sells first. Check every date: anything out of date goes in the bin.</li>
      <li>When the register calls, go. They wait about half a minute.</li></ol><p>The shelves get moved around every couple of shifts. The keeper walks the aisles at the end of yours: a spot that isn't rotated right doesn't pay.</p>`,
    begin(root) {
      Object.assign(K, {root, aisles: null, fresh: false, at: 0, sel: null, rot: null, walk: false, map: false, call: 0, atTill: false, wrong: [], full: new Set(), sales: 0, put: 0, short: 0, missed: [], fakes: 0, left: 0});
      K.aisles = plan(); cart(); nextCall(); stockDraw(); if (K.fresh) say('The shelves got moved around. Everything is somewhere new.');
    },
    timeUp() { if (!K.atTill && !K.rot) Jobs.end(); else hint('Last one: finish up, then clock out.'); },
    tick(dt) { if (K.call > 0 && !K.atTill) { K.call -= dt; callBar(); if (K.call <= 0) { K.call = 0; K.left++; Jobs.J.mistakes++; Jobs.bar(); say('Nobody came to the register. They left.'); nextCall(); stockDraw(); } }
      if (Jobs.over() && !K.atTill && !K.rot) Jobs.end(); },
    settle() {
      const out = K.wrong.map(([n, w]) => [`${n}: ${w}`, -PAY.item, true]);
      if (K.atTill) { K.missed.push(...T.missed); K.short += -T.drawer; K.fakes += T.fakes; }
      if (K.left) out.push([`Customers who left: ${K.left}`, null, true]);
      if (K.sales || K.fakes) { Object.assign(T, {missed: K.missed, drawer: -K.short, fakes: K.fakes}); out.push(...settle()); }
      return out;
    }};
  const C = {}, BANK = 15000, DENOM = [10000, 5000, 2000, 1000, 500, 100, 25, 10, 5, 1], ROLL = {25: 40, 10: 50, 5: 40, 1: 50};
  const inCash = x => x.kind === 'Cash' ? x.amt : x.kind === 'Card' ? 0 : -x.amt;
  const clock12 = m => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
  const swapped = a => { const d = Math.floor(a / 100); return (d % 10 * 10 + Math.floor(d / 10)) * 100 + a % 100; };
  function dealTill(k) {
    for (;;) {
      let no = rand(1100, 9800), t = 60 * 14 + rand(0, 40);
      const n = 9 + Math.min(k, 4), tape = Array.from({length: n}, (_, i) => {
        const kind = i === 3 ? 'Paid out' : i === 6 ? 'Refund' : Math.random() < .6 ? 'Cash' : 'Card'; no++; t += rand(9, 47);
        return {no, time: t, kind, amt: kind === 'Paid out' ? rand(12, 48) * 100 : kind === 'Refund' ? rand(300, 2900) : rand(480, 6900)};
      });
      const slips = tape.map(x => ({...x})), bad = [];
      const wrongs = Math.random() < .26 && k ? [] : mix(['card', 'cash', 'swap', 'missing']).slice(0, k > 1 ? 2 : 1);
      for (const w of wrongs) {
        const free = i => !bad.includes(tape[i] && tape[i].no);
        if (w === 'card' || w === 'cash') { const i = mix([...tape.keys()]).find(i => free(i) && tape[i].kind === (w === 'card' ? 'Cash' : 'Card')); if (i == null) continue; slips[i].kind = w === 'card' ? 'Card' : 'Cash'; bad.push(tape[i].no); }
        if (w === 'swap') { const i = pick([3, 6]); let a; do a = rand(12, 79) * 100 + (i === 6 ? rand(0, 99) : 0); while (swapped(a) === a || swapped(a) < 1000 || swapped(a) > 7999); tape[i].amt = a; slips[i].amt = swapped(a); bad.push(tape[i].no); }
        if (w === 'missing') { no++; t += rand(5, 20); slips.push({no, time: t, kind: 'Paid out', amt: rand(8, 35) * 100, lost: true}); bad.push(no); }
      }
      const change = wrongs.length ? 0 : pick([-2000, -1000, -500, -100, 100, 500]);
      const should = BANK + tape.reduce((a, x) => a + inCash(x), 0), real = BANK + slips.reduce((a, x) => a + inCash(x), 0) + change;
      if (real < 22000 || real > 62000 || should === real || bad.length < wrongs.length) continue;
      const slots = {}; DENOM.forEach(c => { slots[c] = 0; });
      for (const [c, a, b] of [[100, 8, 19], [500, 4, 9], [1000, 3, 7]]) slots[c] = rand(a, b);
      for (const [c, a, b] of [[25, 3, 11], [10, 2, 9], [5, 2, 8], [1, 3, 12]]) slots[c] = rand(a, b) + (Math.random() < .45 ? ROLL[c] : 0);
      const has = () => DENOM.reduce((a, c) => a + c * slots[c], 0); if (has() > real) continue;
      make(real - has(), true).forEach(c => { slots[c]++; });
      let left = real - BANK; const best = {}; for (const c of DENOM) { best[c] = Math.min(slots[c], Math.floor(left / c)); left -= best[c] * c; } if (left) continue;
      const from = k && Math.random() < .6 ? pick([[1000, 2000], [500, 1000], [100, 500], [2000, 1000]].filter(([is]) => slots[is] > 1)) : null;
      return {k, tape, slips: mix(slips), bad, change, should, real, slots, best, astray: from ? {is: from[0], at: from[1]} : null};
    }
  }
  const wrote = () => DENOM.reduce((a, c) => a + c * (C.count[c] || 0), 0), counted = () => DENOM.every(c => C.count[c] != null);
  const explained = () => C.slips.reduce((a, s) => a + (C.seen[s.no] === 'bad' ? inCash(s) - (s.lost ? 0 : inCash(C.tape.find(x => x.no === s.no))) : 0), 0);
  const bagged = () => DENOM.reduce((a, c) => a + c * (C.bag[c] || 0), 0);
  const inSlot = c => C.slots[c] - (C.astray && C.astray.is === c ? 1 : 0);
  const plusMinus = n => n === 0 ? 'Even' : `${n < 0 ? 'Short' : 'Over'} ${money(Math.abs(n))}`;
  function nextTill() { Object.assign(C, dealTill(C.k = (C.k == null ? 0 : C.k + 1)), {tab: 'count', slot: null, buf: '', count: {}, seen: {}, at: 0, flag: false, bag: {}, note: null}); closeDraw(); }
  function slotDone() {
    if (C.buf === '') return say('Key how many you counted.');
    C.count[C.slot] = +C.buf; C.buf = ''; const n = DENOM.find(c => C.count[c] == null); C.slot = n == null ? null : n; closeDraw();
  }
  function tapeTap(x) {
    const s = C.slips[C.at]; if (!s) return;
    if (x.no !== s.no) return miss(`That line is number ${x.no}. The slip is ${s.no}.`);
    C.seen[s.no] = C.flag ? 'bad' : 'ok'; nextSlip();
  }
  function lostTap() {
    const s = C.slips[C.at]; if (!s) return;
    if (!s.lost) return miss(`Number ${s.no} is on the tape. Look again.`);
    C.seen[s.no] = 'bad'; nextSlip();
  }
  function nextSlip() { C.flag = false; const n = C.slips.length; let i = C.at; for (let k = 1; k <= n; k++) { const j = (C.at + k) % n; if (!C.seen[C.slips[j].no]) { i = j; break; } } C.at = C.slips.every(s => C.seen[s.no]) ? -1 : i; closeDraw(); }
  function bag(c, d) { const n = (C.bag[c] || 0) + d; if (n < 0 || n > C.slots[c]) return; C.bag[c] = n; closeDraw(); }
  function sign() {
    if (C.note) return;
    const want = wrote() - BANK;
    if (!counted()) return say('Count every slot first.');
    if (C.slips.some(s => !C.seen[s.no])) return say('There are still receipts on the spike.');
    if (bagged() !== want) return say(`The deposit should be ${money(want)}: what you counted, less the $150 bank. The bag has ${money(bagged())}.`);
    const out = [], off = wrote() - C.real;
    if (off) out.push(`The bank counted it again: you were ${money(Math.abs(off))} ${off > 0 ? 'high' : 'low'}.`);
    if (DENOM.some(c => c >= 2000 && (C.bag[c] || 0) < C.best[c])) out.push('Big bills were left in the drawer. The bank needs small ones, for change.');
    C.slips.forEach(s => {
      const wrong = C.bad.includes(s.no), x = C.tape.find(x => x.no === s.no);
      if (wrong && C.seen[s.no] !== 'bad') out.push(`${s.no} was passed over: the slip says ${s.kind.toLowerCase()} ${money(s.amt)}, the tape ${x.kind.toLowerCase()} ${money(x.amt)}.`);
      if (!wrong && C.seen[s.no] === 'bad') out.push(`${s.no} was fine: the slip and the tape agree.`);
    });
    out.forEach(t => Jobs.fault('redo', t));
    const p = earn(PAY.till), rest = C.change ? `${plusMinus(C.change)} was somebody's wrong change. You wrote it down, and that's all you can do.` : 'The paper explains all of it.';
    C.note = {out: out.length ? out : [rest], p, clean: !out.length}; closeDraw();
  }
  function closeDraw() {
    const w = el('div', 'clo'), tabs = el('div', 'ctabs'), body = el('div', 'cbody'); K.at; C.root.textContent = ''; C.root.appendChild(w); w.append(tabs, body);
    const tab = (id, t, done) => tabs.appendChild(el('button', (C.tab === id ? 'sel' : '') + (done ? ' done' : ''), t, () => { if (C.note) return; C.tab = id; C.buf = ''; closeDraw(); }));
    const left = C.slips.filter(s => !C.seen[s.no]).length;
    tab('count', 'Count', counted()); tab('tape', `Receipts${left ? ' ' + left : ''}`, !left); tab('bag', 'Deposit', counted() && bagged() === wrote() - BANK && bagged() > 0);
    tabs.appendChild(el('button', 'sign', 'Sign', sign));
    ({count: countDraw, tape: tapeDraw, bag: bagDraw})[C.tab](body);
    if (C.note) { const o = el('div', 'light'), d = el('div', 'morn'); d.append(el('h3', null, C.note.clean ? 'The till is right.' : 'In the morning')); C.note.out.forEach(t => d.appendChild(el('p', null, t)));
      d.append(el('b', null, `Pay $${C.note.p}`), el('button', 'pb', Jobs.over() ? 'Clock out' : 'Next till', () => Jobs.over() ? Jobs.end() : nextTill())); o.appendChild(d); w.appendChild(o); }
  }
  function report(o) {
    const s = k => C.tape.filter(x => x.kind === k).reduce((a, x) => a + x.amt, 0), r = el('div', 'rep'), ln = (a, b, c) => { const d = el('div', c); d.append(el('span', null, a), el('span', null, b)); r.appendChild(d); };
    ln('Bank it started with', money(BANK)); ln('Cash sales', '+' + money(s('Cash'))); ln('Refunds', '-' + money(s('Refund'))); ln('Paid out', '-' + money(s('Paid out')));
    ln('Should be in the drawer', counted() ? money(C.should) : 'Count first', 'big'); if (counted()) ln('You counted', money(wrote()));
    if (counted()) { const d = wrote() - C.should; ln('', plusMinus(d), 'big ' + (d ? 'off' : '')); if (o) { const e = explained(); ln('Explained by the receipts', e ? plusMinus(e) : '$0.00'); if (d !== e) ln('Not explained', plusMinus(d - e), 'off'); } }
    return r;
  }
  function countDraw(b) {
    const L = el('div', 'cl'), sheet = el('div', 'sheet'); b.append(L, sheet);
    DENOM.forEach(c => { const r = el('button', C.slot === c ? 'sel' : '', null, () => { if (C.note) return; C.slot = c; C.buf = ''; closeDraw(); }); r.dataset.c = c;
      const n = C.slot === c && C.buf !== '' ? C.buf : C.count[c]; r.append(el('b', null, c >= 100 ? '$' + c / 100 : c + '¢'), el('span', null, n == null ? '' : '\u00d7 ' + n), el('span', null, C.count[c] == null ? '' : money(c * C.count[c]))); sheet.appendChild(r); });
    const tot = el('div', 'tot'); tot.append(el('span', null, 'Total'), el('span', null, money(wrote()))); sheet.appendChild(tot);
    if (C.slot == null) { L.appendChild(report()); hint(counted() ? 'Tap a line to count that slot again. The receipts come next.' : 'Tap a slot on the sheet to count it.'); return; }
    const c = C.slot, p = el('div', 'lay'), n = inSlot(c), rolls = ROLL[c] && n >= ROLL[c] ? 1 : 0, a = C.astray;
    for (let i = 0; i < rolls; i++) p.appendChild(el('span', 'roll', `Roll of ${ROLL[c]}`));
    const all = Array.from({length: n - rolls * (ROLL[c] || 0)}, () => c); if (a && a.at === c) all.splice(Math.floor(all.length * .6), 0, -a.is);
    all.forEach(x => p.appendChild(coinOrBill(Math.abs(x), () => { if (x < 0) { C.astray = null; delete C.count[Math.abs(x)]; say(`Back with the ${Math.abs(x) / 100}s.`); closeDraw(); } })));
    if (!all.length && !rolls) p.appendChild(el('span', 'none', 'Empty'));
    const k = el('div', 'keys num'); [...'1234567890'].forEach(d => k.appendChild(el('button', null, d, () => { if (C.buf.length < 3) { C.buf = String(+(C.buf + d)); closeDraw(); } })));
    k.append(el('button', null, '⌫', () => { C.buf = C.buf.slice(0, -1); closeDraw(); }), el('button', 'act', 'Next', slotDone)); L.append(p, k);
    hint(`Count the ${c >= 100 ? '$' + c / 100 + 's' : {25: 'quarters', 10: 'dimes', 5: 'nickels', 1: 'pennies'}[c]}, key how many, then Next.${c >= 100 ? ' One in the wrong slot? Tap it.' : ''}`);
  }
  function tapeDraw(b) {
    const T1 = el('div', 'tape'), Rr = el('div', 'spike'); b.append(T1, Rr); T1.appendChild(el('h4', null, 'Register tape'));
    C.tape.forEach(x => { const s = C.seen[x.no], r = el('button', s || '', null, () => tapeTap(x)); r.dataset.no = x.no; r.append(el('span', null, x.no), el('span', null, clock12(x.time)), el('span', null, x.kind), el('b', null, money(x.amt))); T1.appendChild(r); });
    const s = C.slips[C.at];
    if (s) {
      const p = el('div', 'slip'); p.append(el('span', null, `No. ${s.no}`), el('span', null, clock12(s.time)), el('b', null, s.kind), el('b', 'amt', money(s.amt))); Rr.appendChild(p);
      const r = el('div', 'row'), f = el('button', 'pb' + (C.flag ? ' act' : ''), "Doesn't match", () => { C.flag = !C.flag; closeDraw(); }); f.id = 'cflag'; const l = el('button', 'pb', 'Not on the tape', lostTap); l.id = 'clost'; r.append(f, l); Rr.appendChild(r);
      hint(C.flag ? `Tap the line that doesn't match slip ${s.no}.` : `Find ${s.no} on the tape. If it all agrees, tap the line.`);
    } else { Rr.append(report(true)); const g = el('button', 'pb', 'Go through them again', () => { C.seen = {}; C.at = 0; closeDraw(); }); g.id = 'cagain'; Rr.appendChild(g); hint('That is every receipt. What is left over is just written down.'); }
  }
  function bagDraw(b) {
    const D = el('div', 'dep'), R2 = el('div', 'spike'); b.append(D, R2);
    DENOM.forEach(c => { const r = el('div', 'dl'), t = n => el('button', 'pb', n > 0 ? '+' : '\u2212', () => bag(c, n)); r.dataset.c = c; r.append(coinOrBill(c), t(-1), el('b', null, String(C.bag[c] || 0)), t(1)); D.appendChild(r); });
    const r = el('div', 'rep'), ln = (a, x, c) => { const d = el('div', c); d.append(el('span', null, a), el('span', null, x)); r.appendChild(d); };
    ln('You counted', counted() ? money(wrote()) : ''); ln('Leave in the drawer', '-' + money(BANK)); if (counted()) ln('Deposit', money(wrote() - BANK), 'big'); ln('In the bag', money(bagged()), 'big' + (counted() && bagged() === wrote() - BANK ? '' : ' off')); R2.appendChild(r);
    hint(counted() ? 'Fill the bag, biggest bills first. The small ones stay for tomorrow\'s change.' : 'Count the drawer first.');
  }
  const closing = {id: 'closing', name: 'Close out the till', hours: 4, orders: 'Tills closed',
    book: `<ol><li>Count every slot and write down how many. Bills land in the wrong slot sometimes; put them back where they belong. A roll holds 40 quarters, 50 dimes, 40 nickels or 50 pennies.</li>
      <li>The register's report says what should be there: the bank it started with, plus cash sales, less refunds and money paid out.</li>
      <li>If you're off, find out why. Take each receipt off the spike and check it against the tape: the number, how they paid, the amount. A card sale rung up as cash leaves you short. If the difference divides by 9, look for two digits swapped.</li>
      <li>What the paper can't explain was wrong change. You write that down. You never fix it out of your pocket.</li>
      <li>Everything over the $150 bank goes in the deposit bag, big bills first.</li><li>Sign it.</li></ol><p>Nobody checks your work until morning.</p>`,
    begin(root) { C.root = root; C.k = null; nextTill(); }, timeUp() { if (C.note) closeDraw(); }};
  const LEVELS = [cashier, stock, closing].map(Desk.level);
  return {LEVELS, T, K, C, PAY, tender, customer, scan, total, plan, date, make, ringIn, dealTill, inSlot, closeDraw, DENOM, BANK};
})();
return Retail;
}, ".d100{background:#c9d2c0}\n.d500{background:#cfc3d6}\n.d1000{background:#e6c89c}\n.d2000{background:#b9d3a8}\n.d5000{background:#d9bcc4}\n.d10000{background:#a9cdd0}\n.c1{width:32px;height:32px;background:#c98352}\n.c5{width:35px;height:35px}\n.c10{width:30px;height:30px}\n.c25{width:39px;height:39px}\n#job #jleft.low i{background:#cc3311}\n.till{flex:1 1 auto;min-width:0;min-height:0;display:flex;gap:8px}\n.tl{flex:1.25 1 0;min-width:0;display:flex;flex-direction:column;gap:6px}\n.tr{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:6px}\n.cust{flex:1 1 0;min-height:70px;display:flex;align-items:flex-end;gap:8px;position:relative;background:#cfe3df;border-radius:10px;overflow:hidden;padding:0 8px}\n.cust canvas{height:100%;max-height:150px;flex:0 0 auto}\n.ccart{margin-left:auto;align-self:flex-end;width:92px;height:74px;border:0;background:none;padding:0;position:relative;flex:0 0 auto;cursor:pointer}\n.ccart svg.cartp{position:absolute;inset:0;width:100%;height:100%}\n.ccart span{position:absolute;left:34px;bottom:7px;width:30px;height:34px}\n.belt{flex:1.2 1 0;min-height:88px;background:#34323f;border-radius:10px;display:flex;align-items:flex-end;gap:4px;padding:6px 8px;box-shadow:inset 0 -9px 0 #232034;overflow-x:auto;touch-action:pan-x}\n.itm{flex:0 1 84px;min-width:58px;height:100%;max-height:112px;border:0;background:none;padding:0;color:#fff;font:600 12px/1.1 \"Exo 2\",system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;cursor:pointer}\n.itm>span:first-child{flex:1 1 auto;min-height:0;width:100%}\n.itm>span:last-child{padding:2px 0 8px;text-align:center}\n.itm:active{transform:translateY(2px)}\n.itm.onsc{outline:3px solid #ffc33b;border-radius:8px}\n.counter{flex:1.6 1 0;min-height:100px;background:#c48a5c;border-radius:10px;display:flex;gap:8px;padding:6px 8px;box-shadow:inset 0 -6px 0 #a8714a}\n.pile{flex:1 1 0;min-width:0;display:flex;flex-direction:column}\n.pile h4{margin:0 0 3px;font-size:13px;font-weight:700;color:#232034;display:flex;justify-content:space-between;gap:6px}\n.pile h4 span{font-weight:600;opacity:.85}\n.pile>div{flex:1 1 auto;min-height:0;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start;overflow-y:auto;touch-action:pan-y}\n.bill{position:relative;flex:0 0 auto;width:78px;height:34px;border-radius:3px;border:2px solid #fbf6e9;color:#1c3326;font:700 14px/30px \"Exo 2\",system-ui,sans-serif;text-align:center;padding:0;cursor:pointer;box-shadow:0 1px 2px rgba(35,32,52,.5)}\n.bill::before{content:\"\";position:absolute;left:50%;top:4px;bottom:4px;width:20px;margin-left:-10px;border-radius:50%;background:rgba(255,255,255,.45)}\n.bill span{position:relative}\n.coin{flex:0 0 auto;border-radius:50%;border:2px solid #fbf6e9;background:#c3c7cc;color:#232034;font:700 12px/1 \"Exo 2\",system-ui,sans-serif;padding:0;cursor:pointer;box-shadow:0 1px 2px rgba(35,32,52,.5)}\n.reg{flex:0 0 auto;background:#1c2b2a;color:#bff3df;border-radius:8px;padding:5px 10px;font-variant-numeric:tabular-nums;font-size:14px;line-height:1.3}\n.reg div{display:flex;justify-content:space-between;gap:8px;white-space:nowrap;overflow:hidden}\n.reg .big{font-size:21px;font-weight:700;color:#eafff7}\n.keys button.act{background:#006644;color:#fff;font-size:17px;box-shadow:0 2px 0 #003d30}\n.drawer{flex:1 1 auto;min-height:0;background:#4c556c;border-radius:10px;padding:7px;display:flex;flex-direction:column;gap:6px;box-shadow:inset 0 0 0 3px #34323f}\n.drawer .slots{flex:1 1 0;min-height:44px;display:grid;grid-template-columns:repeat(4,1fr);gap:6px}\n.drawer .slot{border:0;border-radius:6px;background:#34323f;display:flex;align-items:center;justify-content:center;padding:0;min-width:0;overflow:hidden;cursor:pointer}\n.drawer .slot:active{background:#666f88}\n.drawer .slot .bill{width:calc(100% - 8px);max-width:78px;pointer-events:none}\n.drawer .slot .coin{pointer-events:none;line-height:1}\n.drawer .row{flex:0 0 auto;flex-wrap:nowrap}\n.drawer .pb{flex:1 1 0;min-width:0;padding:11px 6px}\n.drawer .pb.act{background:#006644;color:#fff}\n.stk{flex:1 1 auto;min-width:0;min-height:0;display:flex;gap:8px}\n.cases{flex:0 0 172px;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:5px;background:#cfd5df;border-radius:10px;padding:6px;min-height:0}\n.case{border:2px solid #a8714a;border-radius:7px;background:#dcb98a;padding:2px;display:flex;flex-direction:column;align-items:center;min-height:0;min-width:0;font:600 11px/1.05 \"Exo 2\",system-ui,sans-serif;color:#232034;cursor:pointer}\n.case>span:first-child{flex:1 1 auto;min-height:0;width:100%}\n.case.sel{border-color:#232034;background:#ffe08a;box-shadow:0 0 0 2px #232034}\n.case.gone{visibility:hidden}\n.aisle{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:5px}\n.atabs{flex:0 0 auto;display:flex;gap:5px;align-items:stretch}\n.atabs button{flex:1 1 0;border:0;border-radius:8px;background:#fbf6e9;font:700 17px/1 \"Exo 2\",system-ui,sans-serif;color:#232034;min-height:38px;cursor:pointer;box-shadow:0 2px 0 #b8a988}\n.atabs button.sel{background:#232034;color:#fbf6e9}\n.atabs button.map{flex:0 0 auto;padding:0 13px;font-size:14px}\n.asign{flex:0 0 auto;text-align:center;font-weight:700;font-size:16px;background:#003c86;color:#fff;border-radius:7px;padding:4px}\n.shelf{flex:1 1 0;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;gap:5px;transition:transform .18s,opacity .18s}\n.shelf.walk{opacity:.25;transform:translateX(26px)}\n.spot .fac{flex:1 1 auto;min-height:0;display:flex;justify-content:center;gap:1px}\n.spot .fac span{flex:0 1 38px;min-width:0;height:100%}\n.spot.ok{background:#a9dcb8}\n.rot{position:absolute;inset:0;z-index:2;background:#fbf6e9;border-radius:10px;display:flex;flex-direction:column;gap:6px;padding:8px 12px}\n.rot h3{margin:0;font-size:16px;display:flex;justify-content:space-between;gap:10px}\n.lane{flex:1 1 0;min-height:0;display:flex;gap:6px;align-items:stretch;background:#d8cdb4;border-radius:8px;padding:6px;box-shadow:inset 0 -5px 0 #a8714a}\n.lane.hand{background:#cfd5df;box-shadow:none}\n.lane em{flex:0 0 52px;align-self:center;font-style:normal;font-size:13px;font-weight:700;text-align:center;line-height:1.15}\n.unit.box>span:first-child{background:#dcb98a;border:2px solid #a8714a;border-radius:6px}\n.hole{flex:0 1 96px;border:2px dashed #a8987a;border-radius:7px}\n.clo{flex:1 1 auto;min-width:0;min-height:0;display:flex;flex-direction:column;gap:6px;position:relative}\n.ctabs button.sign{background:#006644;color:#fff}\n.cbody{flex:1 1 auto;min-height:0;display:flex;gap:8px}\n.cl{flex:1.5 1 0;min-width:0;display:flex;flex-direction:column;gap:6px}\n.lay{flex:1 1 auto;min-height:0;overflow-y:auto;touch-action:pan-y;background:#4c556c;border-radius:10px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;align-items:center}\n.lay .none{color:#fff;font-weight:600}\n.roll{background:#fbf6e9;border-radius:6px;padding:8px 12px;font-weight:700;font-size:14px}\n.keys.num{flex:0 0 auto;grid-template-columns:repeat(6,1fr)}\n.sheet .tot{flex:1 0 21px;min-height:0;display:grid;grid-template-columns:3em 1fr auto;align-items:center;gap:6px;border:0;border-radius:5px;background:#fbf6e9;color:#232034;font:500 14px/1 \"Exo 2\",system-ui,sans-serif;text-align:left;padding:0 9px;font-variant-numeric:tabular-nums;cursor:pointer}\n.sheet .tot{grid-template-columns:1fr auto;font-weight:700;background:#1c2b2a;color:#eafff7}\n.rep{background:#fffdf6;border-radius:4px;padding:8px 12px;font-size:15px;line-height:1.45;font-variant-numeric:tabular-nums;box-shadow:0 1px 3px rgba(35,32,52,.4)}\n.rep div{display:flex;justify-content:space-between;gap:12px}\n.rep .big{font-weight:700;font-size:17px}\n.rep .off{color:#a40122}\n.tape{flex:1.25 1 0;min-width:0;background:#fffdf6;border-radius:4px;padding:4px 6px;overflow-y:auto;touch-action:pan-y;display:flex;flex-direction:column;gap:2px}\n.tape h4{margin:0;font-size:13px;text-align:center}\n.tape button{flex:0 0 auto;display:grid;grid-template-columns:3.2em 3.4em 1fr auto;gap:6px;align-items:center;border:0;border-bottom:1px solid #ddd3bb;background:none;color:#232034;font:500 15px/1.1 \"Exo 2\",system-ui,sans-serif;font-variant-numeric:tabular-nums;text-align:left;padding:8px 6px;cursor:pointer}\n.tape button.ok{color:#8a8698;background:#e3f1e2}\n.tape button.bad{background:#f6c9c9}\n.spike{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:9px;overflow-y:auto;touch-action:pan-y}\n.spike .row{flex-wrap:nowrap}\n.spike>.pb{flex:0 0 auto}\n.spike .pb{padding:12px 6px;font-size:15px}\n.spike .row .pb{flex:1 1 0;min-width:0}\n.spike .pb.act{background:#a40122;color:#fff}\n.slip .amt{font-size:22px;text-align:right}\n.dep{flex:1.4 1 0;min-width:0;display:grid;grid-template-columns:1fr 1fr;gap:4px 12px;align-content:start;overflow-y:auto;touch-action:pan-y}\n.dl{display:grid;grid-template-columns:1fr 42px 26px 42px;align-items:center;gap:4px}\n.dl b{text-align:center;font-size:17px}\n.dl .pb{min-width:0;padding:9px 0;font-size:18px}\n.dl .bill{justify-self:center;pointer-events:none}\n.dl .coin{justify-self:center;pointer-events:none}\n@media (orientation:portrait){.cbody{flex-direction:column}}\n@media (orientation:portrait){.tape{flex:1.3 1 0}}\n@media (orientation:portrait){.dep{grid-template-columns:1fr}}\n@media (orientation:portrait){.till{flex-direction:column}}\n@media (orientation:portrait){.stk{flex-direction:column}}\n@media (orientation:portrait){.tl{flex:1 1 0}}\n@media (orientation:portrait){.tr{flex:1 1 0}}\n@media (orientation:portrait){.cases{flex:0 0 132px;grid-template-columns:repeat(6,1fr);grid-auto-rows:auto}}\n@media (max-height:370px){.reg{padding:3px 10px}}\n@media (max-height:370px){.reg .ln2{display:none}}\n@media (max-height:370px){.cust{min-height:56px}}\n.sc{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.ring{position:absolute;inset:0;background:rgba(35,32,52,.28);pointer-events:none}\n.low{flex:1 1 auto;min-height:0;display:flex;gap:8px}\n.hands{flex:0 0 auto;background:#fbf6e9;border-radius:9px;padding:6px 8px;display:grid;grid-template-columns:auto 1fr;gap:5px 8px;align-items:center;min-height:108px}\n.hands h4{grid-column:1/3}\n.hands .row{display:grid;grid-template-columns:1fr 1fr;gap:5px}\n.hands .pb{padding:8px 4px;font-size:13.5px;min-width:0}\n.hands .row .pb:first-child{grid-column:1/3}\n.hands .pb:disabled{opacity:.45}\n.hands .none{min-width:88px;text-align:center}\n@media (orientation:portrait){.low{flex-direction:column}}\n.ten{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:4px 0 6px}\n.acts .ten .pb{justify-content:center;padding:8px 0}");
PE.JOBS.cashier = {name: "Shop", from: [["Retail","LEVELS"]], part: 'job-cashier'};
