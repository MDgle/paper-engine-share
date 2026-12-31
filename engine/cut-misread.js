// PAPER ENGINE, cut-misread: words and numbers read wrong when you are worn out, and Double check. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base cut-day
PE.CutMisread = ({S, Jobs, Life}) => {
const {dayOf} = PE.DAY;
const Misread = (() => {
  const ROOTS = ['game', 'job', 'vmc'], PANELS = ['ask', 'shopP'], TALKS = '#jline,#ops,#shout,#fshout,#jbook,#fbook,.csay', OFF = '#jbar,#jend,#fdone,#ftext,.jchk';
  const ALIKE = {0: '8', 1: '7', 2: '7', 3: '8', 4: '9', 5: '6', 6: '5', 7: '1', 8: '3', 9: '4'}, TURN = [['left', 'right'], ['tighter', 'looser'], ['before', 'after'], ['first', 'last'], ['top', 'bottom']];
  const CHANCE = [0, 0, .25, .45, .55, .55], WAIT = 1200, each = fn => document.querySelectorAll('.jchk').forEach(fn);
  let on = null, panels = false, plain = null, seed = 1, obs = null, busy = false; const was = new Map(), sure = new Set(), last = new WeakMap();
  const roll = (t, k = 0) => { let h = 2166136261 ^ (seed * 7919 + k * 104729); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  function wrong(t, talk) {
    const ds = [...t.matchAll(/\d/g)].map(m => m.index);
    if (ds.length) {
      const i = ds[Math.floor(roll(t, 2) * ds.length)], j = i + 1;
      if (/\d/.test(t[j] || '') && t[i] !== t[j] && !(t[j] === '0' && !/\d/.test(t[i - 1] || '')) && roll(t, 3) < .5) return t.slice(0, i) + t[j] + t[i] + t.slice(j + 1);
      return t.slice(0, i) + ALIKE[t[i]] + t.slice(j);
    }
    if (talk) for (const [a, b] of TURN) { const m = t.match(new RegExp(`\\b(${a}|${b})\\b`, 'i')); if (m) { const w = m[0].toLowerCase() === a ? b : a; return t.slice(0, m.index) + (m[0][0] < 'a' ? w[0].toUpperCase() + w.slice(1) : w) + t.slice(m.index + m[0].length); } }
    return t;
  }
  function read(n) {
    const p = n.parentElement, t = n.data; if (!p || !t.trim() || /^(STYLE|SCRIPT)$/.test(p.tagName) || p.closest(OFF)) return;
    if (panels) {
      if (sure.has(t) || (plain && plain())) return; const w = t.split('\n').map(l => /\d/.test(l) && roll(l, 1) < CHANCE[Life.fog()] * 1.5 ? wrong(l, false) : l).join('\n');
      if (w !== t) { was.set(n, {real: t, shown: w}); n.data = w; } return;
    }
    const now = performance.now(), l = last.get(p); last.set(p, now); if (l && now - l < 1500 && t.length < 12) return;
    if (sure.has(t)) return;
    const talk = !!p.closest(TALKS); if (roll(t, 1) > CHANCE[Life.fog()] * (talk ? 1.5 : 1)) return;
    const w = wrong(t, talk); if (w === t) return;
    was.set(n, {real: t, shown: w}); n.data = w;
  }
  function all(root, fn) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), ns = []; while (w.nextNode()) ns.push(w.currentNode); ns.forEach(fn); }
  function start(els, off) {
    on = els; panels = off; if (!obs) obs = new MutationObserver(ms => {
      for (const m of ms) { if (m.type === 'characterData') { const e = was.get(m.target); if (e && m.target.data === e.shown) continue; was.delete(m.target); read(m.target); } else m.addedNodes.forEach(n => { if (n.nodeType === 3) { if (!was.has(n)) read(n); } else if (n.nodeType === 1) all(n, x => { if (!was.has(x)) read(x); }); }); }
      for (const n of was.keys()) if (!n.isConnected) was.delete(n);
      obs.takeRecords();
    });
    for (const el of on) { all(el, read); obs.observe(el, {subtree: true, childList: true, characterData: true}); }
    each(b => { b.hidden = false; b.onclick = check; });
  }
  function stop() { if (obs) obs.disconnect(); for (const [n, e] of was) if (n.data === e.shown) n.data = e.real; was.clear(); on = null; each(b => { b.hidden = true; }); }
  function check() {
    if (!on || busy) return; busy = true; each(b => { b.disabled = true; b.textContent = 'Looking...'; }); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
    setTimeout(() => {
      busy = false; each(b => { b.disabled = false; b.textContent = 'Double check'; }); if (!on) return;
      for (const el of on) all(el, n => { const p = n.parentElement, r = p && p.getBoundingClientRect(); if (!r || !r.width || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return;
        const e = was.get(n), t = e ? e.real : n.data; if (t.trim()) sure.add(t); if (e) { was.delete(n); n.data = e.real; } });
      obs.takeRecords();
    }, WAIT);
  }
  let shift = false, today = null, key = '';
  function watch() {
    const J = Jobs.J, going = J.on && !J.ended, d = dayOf(S.clock); if (going ? !shift : shift || d !== today) { sure.clear(); seed = Math.floor(Math.random() * 1e9); today = d; } shift = going;
    const ids = Life.fog() < 2 ? [] : !J.on ? PANELS : going && ROOTS.includes(J.level.el) ? [J.level.el] : [], k = ids.join();
    if (k !== key) { key = k; if (on) stop(); if (ids.length) start(ids.map(i => document.getElementById(i)).filter(Boolean), ids === PANELS); }
    if (panels && on) document.getElementById('askChk').hidden = !!(plain && plain());
  }
  return {watch, check, wrong, was, sure, CHANCE, set seed(n) { seed = n; }, set plain(f) { plain = f; }};
})();
return {...Misread};
};
