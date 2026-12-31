// PAPER ENGINE, cut-proc: procedure sheets, which many jobs are played on. MADE by tools/town_jobs.mjs: never edit it here.
// PART needs: jobs cut-rig; is: Procedure sheets
PE.JobCode('Proc', ({Desk, Rig, Jobs}) => {
const Proc = (() => {
  const {pick, rand, mix, hint, say} = Desk, INK = '#232034', PAP = '#fffdf6', V = {root: null, L: null, S: null};
  const T = (x, y, t, s = 14, c = INK, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" fill="${c}" text-anchor="${a}">${t}</text>`;
  const B = (x, y, w, h, f, r = 0, s = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s ? ` stroke="${INK}" stroke-width="${s}"` : ''}/>`;
  const O = (x, y, r, f, s = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s ? ` stroke="${INK}" stroke-width="${s}"` : ''}/>`;
  const P = (d, c = INK, w = 3, f = 'none') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const wrap = (t, n) => { const a = []; let l = ''; String(t).split(' ').forEach(k => { if (l && (l + ' ' + k).length > n) { a.push(l); l = k; } else l = l ? l + ' ' + k : k; }); a.push(l); return a; };
  const words = (x, y, t, n, s = 13, c = INK, a = 'middle') => wrap(t, n).map((q, i) => T(x, y + i * (s + 2), q, s, c, a)).join('');
  function paper(title, rows, bg = PAP) { const g = Math.min(36, 236 / rows.length), s = Math.min(17, g * .62); return B(0, 0, 400, 300, bg, 0, 0) + T(200, 32, title, 19, '#0f5c8c') + P('M14 44H386', '#d9cfae', 2) + rows.map((r, i) => { const y = 50 + g * (i + .68), q = Array.isArray(r) ? r : [r]; return T(18, y, q[0], s, q[2] ? '#8f9198' : INK, 'start') + (q[2] ? P(`M368 ${y - 6}l5 6 10-13`, '#117733', 4) : q[1] != null ? T(382, y, q[1], s, INK, 'end') : ''); }).join(''); }
  const dial = (x, y, r, f, t = '') => { const a = Math.PI * (.75 + 1.5 * Math.max(0, Math.min(1, f))); return O(x, y, r, PAP, 3) + [0, 1, 2, 3, 4, 5, 6].map(i => { const q = Math.PI * (.75 + .25 * i); return P(`M${x + Math.cos(q) * r * .8} ${y + Math.sin(q) * r * .8}L${x + Math.cos(q) * r * .93} ${y + Math.sin(q) * r * .93}`, INK, 2); }).join('') + P(`M${x} ${y}L${x + Math.cos(a) * r * .72} ${y + Math.sin(a) * r * .72}`, '#cc3311', 4) + O(x, y, r * .09, INK) + (t ? T(x, y + r * .72, t, Math.max(12, r * .3)) : ''); };
  const label = k => { const t = V.L.D[k].t; return typeof t === 'function' ? t(V.S) : t; };
  const grid = (list, v, cols, o = {}) => { const y = o.y ?? 40, h = o.h ?? 78, gap = 8, w = (400 - gap * (cols + 1)) / cols; return list.map((q, i) => ({v, w, h, x: gap + (i % cols) * (w + gap), y: y + Math.floor(i / cols) * (h + gap), ...q})); };
  const INKS = ['#006644', '#a40122', '#0f5c8c', '#8a5a00', '#6b2c7a', '#34323f'], gOf = q => q.g || '', marks = g => (V.S.marks || V.L.marks || {})[g] || [['on', 'Got it']];
  const ready = (S, g = '') => { const l = S.items.filter(q => gOf(q) === g); return l[0] && l[0].rank != null ? l.every(q => q.got) : marks(g).length > 1 ? l.every(q => q.got) : l.some(q => q.got); };
  const has = g => S => ready(S, g), set = (...ks) => S => ks.every(k => S.set[k] != null);
  const val = (o, v) => o.names ? o.names(v) : v + (o.unit ? ' ' + o.unit : '');
  const steps = () => Object.keys(V.L.D).filter(k => !V.S.did[k] && !(V.L.D[k].when && !V.L.D[k].when(V.S))), left = () => steps().filter(k => !V.L.D[k].opt);
  const blanks = () => V.S.opts.filter(o => !(o.when && !o.when(V.S))), whyOf = (o, v) => typeof o.bad === 'function' ? o.bad(v, V.S) : o.bad;
  const blank = q => q.seen || q.rank != null || !q.t || q.bare || !q.when || marks(gOf(q)).length < 2 ? '' : `<g transform="translate(${q.x} ${q.y})" opacity=".8">${B(0, 0, q.w, q.h, PAP, 7)}${words(q.w / 2, q.h / 2 - (wrap(q.t, q.w > 110 ? 22 : 12).length - 1) * 7, q.t, q.w > 110 ? 22 : 12, 13)}${P(`M14 ${q.h - 16}H${q.w - 14}`, '#8d8a93', 2)}</g>`;
  function drawItem(q, i) {
    const S = V.S, m = q.got && q.rank == null ? marks(gOf(q)).find(k => k[0] === q.got) : null, at = m && marks(gOf(q)).indexOf(m), a = q.a ? q.a(q, S) : '', big = q.w > 110;
    return `<g data-do="it ${i}" transform="translate(${q.x} ${q.y})">${q.bare ? `<rect width="${q.w}" height="${q.h}" fill="#fff" fill-opacity="0"/>` : B(0, 0, q.w, q.h, q.got ? '#fff1c9' : q.c || PAP, 7)}${a}${q.t ? words(q.w / 2, q.a ? q.h - (m ? 26 : 8) - (wrap(q.t, big ? 22 : 12).length - 1) * 14 : q.h / 2 + 5 - (wrap(q.t, big ? 22 : 12).length - 1) * 7 - (m ? 9 : 0), q.t, big ? 22 : 12, 13) : ''}${m && !q.bare ? `<rect x="3" y="${q.h - 21}" width="${q.w - 6}" height="18" rx="5" fill="${INKS[at % 6]}"/>${T(q.w / 2, q.h - 8, m[2] || m[1], 12, '#fff')}` : q.got && q.rank != null ? P(`M${q.w - 22} 13l5 6 10-13`, '#117733', 4) : ''}</g>`;
  }
  const site = {
    views: () => [...V.L.views(V.S), ...(V.L.card ? [['steps', 'The steps']] : [])], name: () => '', acts: () => [],
    art: v => v === 'steps' ? paper('The steps', Object.keys(V.L.D).filter(k => !V.L.D[k].aside).map((k, i) => [`${i + 1}. ${label(k)}`, '', V.S.did[k]])) : V.L.art(V.S, v) + (V.S.items.map((q, i) => q.v === v && !(q.when && !q.when(V.S)) ? (q.seen = 1, drawItem(q, i)) : '').join('') || V.S.items.map(q => q.v === v ? blank(q) : '').join('')),
    info() {
      const S = V.S, v = Rig.R.view, w = V.L.who && V.L.who(S, v); if (S.over) return ''; let s = w ? `<div class="who">${w[0] ? `<img src="${w[0]}">` : ''}<div class="csay">${w[2] ? `<b class="nm">${w[2]}</b>` : ''}${w[1]}</div></div>` : '';
      const t = V.L.info && V.L.info(S, v); if (t) s += `<p class="rgf">${t}</p>`;
      for (const g of new Set(S.items.filter(q => q.v === v && q.rank == null && !(q.when && !q.when(S))).map(gOf))) { const ms = marks(g); if (ms.length > 1) s += `<div class="pq"><span>Tap, then mark it</span>${ms.map(([k, n]) => `<button class="${brush(g) === k ? 'on' : ''}" data-do="br ${g || '.'} ${k}">${n}</button>`).join('')}</div>`; }
      blanks().forEach(o => { if (o.v && o.v !== v) return; const c = S.set[o.k], i = S.opts.indexOf(o); s += `<div class="pq"><span>${o.t}</span>${o.list ? o.list.map((q, j) => `<button class="${c === q ? 'on' : ''}" data-do="op ${i} ${j}">${val(o, q)}</button>`).join('') : `<button data-do="nu ${i} -1">−</button><b>${c == null ? '?' : val(o, c)}</b><button data-do="nu ${i} 1">+</button>`}</div>`; });
      return s;
    },
    steps: () => [], more: () => V.S.over ? [] : [...V.S.order.filter(k => steps().includes(k)).map(k => [label(k), 'st ' + k]), ...(!left().length && V.S.opts.every(o => o.right === undefined || o.off && o.off(V.S) || V.S.set[o.k] != null) ? [[V.L.fin || 'All done', 'finish', 'go']] : [])],
    dragIn: () => !!V.S.wipe, drag(kind, x, y) { const S = V.S; if (!S.wipe) return; const k = S.wipe; if (Rig.swiped(S, kind, x, y, typeof V.L.D[k].swipe === 'number' ? V.L.D[k].swipe : 320)) { Object.assign(S, {wipe: null, sw: 0, fx: null}); finishStep(k); hint(V.L.next || ''); Rig.draw(); } else Rig.paint(); },
    tap
  };
  const brush = g => V.S.brush[g] || marks(g)[0][0];
  function finishStep(k) { const S = V.S, d = V.L.D[k]; S.did[k] = 1; if (d.say) Rig.note(typeof d.say === 'function' ? d.say(S) : d.say); if (d.fn) d.fn(S); }
  function step(k) {
    const S = V.S, d = V.L.D[k]; if (!d || S.did[k] || !steps().includes(k)) return; if (d.dead && !d.dead[0](S)) return Jobs.fault('dead', typeof d.dead[1] === 'function' ? d.dead[1](S) : d.dead[1]);
    for (const [q, why] of d.after || []) if (typeof q === 'function' ? !q(S) : !S.did[q]) return Rig.slip(S, why);
    Rig.note(''); if (d.swipe) { S.wipe = k; S.sw = 0; Rig.look(V.L.views(S)[0][0]); hint(typeof d.swipe === 'string' ? d.swipe : 'Now swipe on the picture.'); return Rig.draw(); }
    Rig.go(label(k), d.sec ?? 1, () => finishStep(k));
  }
  function tap(what, a, b) {
    const S = V.S, L = V.L; if (what === 'card') { Rig.R.card(); return true; } if (S.over) return true; if (what === 'view') { if (Rig.R.job) return false; Rig.look(a); Rig.draw(); return true; } if (Rig.R.job) return false;
    if (S.wipe) return say('Swipe on the picture first.'), true;
    if (what === 'st') { step(a); return true; }
    if (what === 'br') { S.brush[a === '.' ? '' : a] = b; Rig.draw(); return true; }
    if (what === 'op' || what === 'nu') {
      const o = S.opts[+a]; let v; if (what === 'op') v = o.list[+b]; else { const c = S.set[o.k]; v = c == null ? o.start ?? o.min : Math.max(o.min, Math.min(o.max, +(c + b * o.step).toFixed(2))); }
      if (what === 'op' && L.tell && o.right !== undefined && v !== o.right) { Rig.slip(S, whyOf(o, v)); return true; } S.set[o.k] = v; Rig.draw(); return true;
    }
    if (what === 'it') {
      const q = S.items[+a], g = gOf(q); if (!q || q.when && !q.when(S)) return true; if (L.lock && L.lock(S, g)) return say('That part is done.'), true;
      if (q.rank != null) { if (q.got) return true; const nx = S.items.filter(z => gOf(z) === g && !z.got && z.rank < q.rank && !(z.when && !z.when(S)))[0]; if (nx) { Rig.slip(S, q.no || L.no || 'That isn\'t next.'); return true; } q.got = 1; Rig.note(q.say || ''); Rig.draw(); return true; }
      const k = brush(g); if (q.got === k) q.got = null; else if (L.tell && k !== q.want) { Rig.slip(S, q.why || 'Look again.'); return true; } else q.got = k; Rig.draw(); return true;
    }
    if (what === 'finish') {
      const bad = new Set(L.bad ? L.bad(S) : []); S.items.forEach(q => { if (q.skip && q.skip(S)) return; if (q.rank != null ? !q.got : (q.got || null) !== (q.want ?? null)) bad.add(q.why || `${q.t}: wrong.`); }); S.opts.forEach(o => { if (o.right !== undefined && !(o.off && o.off(S)) && S.set[o.k] !== o.right) bad.add(whyOf(o, S.set[o.k])); }); Object.keys(L.D).forEach(k => { if (!S.did[k] && (steps().includes(k) || (typeof L.D[k].lost === 'function' ? L.D[k].lost(S) : L.D[k].lost))) bad.add(L.D[k].opt); });
      const l = [...bad].filter(Boolean), cut = Math.max(2, Math.round(L.pay * .18)); S.over = true; Rig.draw(); Rig.done({bad: l, pay: Math.max(0, L.pay - l.length * cut - S.slips * Math.max(1, Math.round(L.pay * .05))), good: typeof L.good === 'function' ? L.good(S) : L.good, sad: L.sad, next: start, again: L.again || 'Next one'}); return true;
    }
    return false;
  }
  function start() { const L = V.L; V.S = {items: [], opts: [], set: {}, brush: {}, sw: 0, wipe: null, over: false, ...L.make(), did: {}, order: mix(Object.keys(L.D)), slips: 0}; Rig.open(V.root, site); hint(L.first || ''); }
  const level = L => Desk.level({id: L.id, name: L.name, hours: L.hours, orders: L.orders, spec: L, book: `<p>${L.book[0]}</p><ol>${L.book.slice(1).map(t => `<li>${t}</li>`).join('')}</ol>`, begin(root) { V.root = root; V.L = L; start(); }, tick: dt => Rig.tick(dt), timeUp: () => hint('Finish this one, then clock out.')});
  const near = (n, ...g) => mix([n, ...g.map(k => n + k)]), FIRST = ['Rosa', 'Earl', 'Denise', 'Walt', 'Joan', 'Luis', 'Carol', 'Ray', 'Gloria', 'Hank', 'Mei', 'Otis', 'Pam', 'Vern'], LAST = ['Baker', 'Nolan', 'Ortiz', 'Fisk', 'Grady', 'Hahn', 'Lopez', 'Meyer', 'Pruitt', 'Reed', 'Stokes', 'Vance'], name = () => `${pick(FIRST)} ${pick(LAST)}`;
  return {T, B, O, P, G: (x, y, s, a) => `<g transform="translate(${x} ${y}) scale(${s})">${a}</g>`, wrap, words, paper, dial, grid, has, set, near, name, level, start, steps, left, V, FIRST, LAST, INK, PAP};
})();
return Proc;
});
