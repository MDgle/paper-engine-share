// PAPER ENGINE, cut-rig: job sites, drawn in views, which many jobs are played on. MADE by tools/town_jobs.mjs: never edit it here.
// PART needs: jobs; is: Job sites, drawn in views
PE.JobCode('Rig', ({Desk, Jobs}) => {
const Rig = (() => {
  const {el} = Desk, R = {root: null, d: null, view: '', sel: null, job: null, note: ''};
  const btn = (t, go, c) => { const b = el('button', 'pb' + (c ? ' ' + c : ''), t); b.dataset.do = go; return b; };
  const spot = (id, x, y, w, h, art, label) => `<g data-do="s ${id}">${art}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" fill-opacity="0" ${R.sel === id ? 'stroke="#232034" stroke-width="2.5" stroke-dasharray="6 4"' : ''}/>${label ? `<text x="${x + w / 2}" y="${y + h + 11}" class="cap">${label}</text>` : ''}</g>`;
  function open(root, d) { Object.assign(R, {root, d, view: d.views()[0][0], sel: null, job: null, note: ''}); root.onclick = Desk.taps(root, tap); draw(); }
  function draw() {
    if (Jobs.J.ended || !R.d) return;
    const d = R.d, w = el('div', 'rg'), a = el('div', 'rga'), p = el('div', 'acts'), tabs = el('div', 'ctabs'), v = el('div', 'rgv');
    for (const [id, n] of d.views()) { const b = el('button', id === R.view ? 'sel' : '', n); b.dataset.do = 'view ' + id; tabs.appendChild(b); }
    if (d.html) { v.classList.add('rgh'); v.innerHTML = d.html(R.view); } else v.innerHTML = `<svg viewBox="0 0 400 300">${d.art(R.view)}</svg>`; if (d.drag && d.dragIn(R.view)) drags(v); if (R.job) { const i = el('i', 'rgj'); i.dataset.job = 1; v.append(el('b', 'rgn', R.job.name), i); }
    a.append(tabs, v); const inf = el('div', 'rgi'); inf.innerHTML = d.info ? d.info() : ''; p.appendChild(inf);
    if (R.note) p.appendChild(el('p', 'rgf', R.note));
    if (R.sel) { p.appendChild(el('h4', null, d.name(R.sel))); d.acts(R.sel).forEach(([t, sec, , off], i) => { const b = btn(t, 'do ' + i, off ? 'dim' : ''); b.disabled = !!off; b.appendChild(el('span', null, sec ? sec + ' s' : '')); p.appendChild(b); }); }
    if (d.steps) { const [S, D] = d.steps(); if (S && D) S.order.filter(k => D[k] && !S.did[k] && !(D[k].hide && D[k].hide(S))).forEach(k => p.appendChild(btn(D[k].t, 'st ' + k))); }
    (d.more ? d.more() : []).forEach(([t, go, c]) => p.appendChild(btn(t, go, c || '')));
    const at = ['.rgv', '.acts'].map(q => { const e = R.root.querySelector(q); return e ? e.scrollTop : 0; }), same = R.was === d && R.wasV === R.view; R.was = d; R.wasV = R.view;
    w.append(a, p); R.root.textContent = ''; R.root.appendChild(w); if (same) { v.scrollTop = at[0]; p.scrollTop = at[1]; } bar();
  }
  function drags(v) { v.classList.add('lev'); let on = false; const at = e => { const s = v.querySelector('svg'), m = s.getScreenCTM(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
    v.onpointerdown = e => { on = true; v.setPointerCapture(e.pointerId); R.d.drag('down', ...at(e)); }; v.onpointermove = e => { if (on) R.d.drag('move', ...at(e)); }; v.onpointerup = v.onpointercancel = e => { if (on) { on = false; R.d.drag('up', ...at(e)); } }; }
  const paint = () => { const s = R.root.querySelector('.rgv svg'); if (s) s.innerHTML = R.d.art(R.view); };
  const bar = () => { const b = R.job && R.root.querySelector('[data-job]'); if (b) b.style.width = 100 * (1 - R.job.left / R.job.sec) + '%'; };
  function tap(what, a, b) {
    if (R.d.tap && R.d.tap(what, a, b)) return;
    if (R.job) return Desk.say(R.job.name + ': not done yet.');
    if (what === 'view') { R.view = a; R.sel = null; draw(); }
    if (what === 'st') step(...R.d.steps(), a);
    if (what === 's') { R.sel = a; draw(); }
    if (what === 'do') { const c = R.d.acts(R.sel)[+a]; if (c && !c[3]) go(c[0], c[1], c[2]); }
  }
  function go(name, sec, fn) { if (!sec) { fn(); return R.root.querySelector('.rgc') || draw(); } R.job = {name, sec, left: sec, fn}; draw(); }
  function tick(dt) { if (!R.job) return; if ((R.job.left -= dt) <= 0) { const j = R.job; R.job = null; j.fn(); if (!Jobs.J.ended && !R.root.querySelector('.rgc')) draw(); } else bar(); }
  const note = t => { R.note = t; };
  const begun = D => ({did: {}, order: Desk.mix(Object.keys(D)), slips: 0});
  function slip(S, t) { Desk.miss(t); Jobs.J.missed = false; S.slips++; }
  function step(S, D, k) { const d = D[k]; if (!d || S.did[k] || d.hide && d.hide(S)) return; for (const [q, why] of d.after || []) if (typeof q === 'function' ? !q(S) : !S.did[q]) return slip(S, why); note(''); go(d.t, d.sec || 0, () => { S.did[k] = 1; if (d.say) note(typeof d.say === 'function' ? d.say(S) : d.say); if (d.fn) d.fn(S); }); }
  function swiped(o, kind, x, y, need) { if (kind !== 'move' || o.fx == null) { o.fx = kind === 'up' ? null : x; o.fy = y; return false; } const was = o.sw || 0; o.sw = Math.min(1, was + Math.hypot(x - o.fx, y - o.fy) / need); o.fx = x; o.fy = y; return was < 1 && o.sw >= 1; }
  const look = (view, sel = null) => { R.view = view; R.sel = sel; };
  function card(title, lines, button, fn) { const m = el('div', 'light rgc'), c = el('div', 'morn'); c.appendChild(el('h3', null, title)); lines.forEach(([t, k]) => c.appendChild(el('p', k, t))); const b = el('button', 'pb', button); b.dataset.do = 'card'; R.card = fn; c.appendChild(b); m.appendChild(c); R.root.appendChild(m); }
  return {R, open, draw, paint, tap, tick, go, note, begun, slip, step, swiped, look, spot, btn, card, nextCard(fn) { R.card = fn; }};
})();
Rig.done = ({bad, pay, good, sad, next, again = 'Next call'}) => { const m = Jobs.J.missed; bad.forEach(t => Jobs.fault('redo', t)); Jobs.J.missed = m; const p = Desk.earn(pay), over = Jobs.over(); Rig.card(bad.length ? sad : good, [...bad.map(t => [t, 'no']), [`Pay: $${p}`, bad.length ? '' : 'yes']], over || !next ? 'Clock out' : again, () => over || !next ? Jobs.end() : next()); return p; };
return Rig;
});
