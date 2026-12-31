// PAPER ENGINE, cut-jobs: shifts, pay, mistakes, the Book and the work screen every job is played on. MADE by tools/town_jobs.mjs: never edit it here.
// PART needs: base; css: work
PE.CutJobs = ({Game, S, DAY_LEN, NIGHT_LEN, Ties, Life, askBtns, Profiles, sprite, lookId, kept0}) => {
const Jobs = (() => {
  const $ = id => document.getElementById(id), LIST = {}, HALF = .5;
  const J = {on: false, ended: false, level: null, opt: null, left: 0, total: 0, pay: 0, steps: 0, orders: 0, mistakes: 0, onOrder: 0, missed: false, off: [], dead: null, sec: -1, hold: false};
  const kept = kept0.get();
  if (!kept.orders) kept.orders = {}; if (!kept.shifts) kept.shifts = {};
  const keep = () => { kept0.set(kept); };
  if (kept.due) { Game.wallet.add(kept.due); kept.due = 0; keep(); }
  const usd = n => (n < 0 ? '-$' : '$') + Math.abs(n);
  const add = (job, name, levels) => { LIST[job] = {name, levels}; };
  const also = (at, job, name, levels) => { LIST[job] = {name, levels, at}; (LIST[at].also = LIST[at].also || []).push(job); };
  const slotKey = (L, opt) => L.id + (opt && opt.grade != null ? '.' + opt.grade : '');
  const waiting = (L, opt) => kept.orders[slotKey(L, opt)] || null;
  function timeOfDay(later = 0) {
    const m = Math.floor(6 * 60 + (S.clock + later) / (DAY_LEN + NIGHT_LEN) * 1440) % 1440, h = Math.floor(m / 60);
    return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  }
  function open(job, one) {
    S.menu = 'ask'; S.jx = S.jy = 0; const two = LIST[job].also;
    if (two && !one) return Game.ask('Which job?', [[LIST[job].name, () => open(job, 1)], ...two.map(j => [LIST[j].name, () => open(j, 1)]), ['No', Game.close]]);
    if (sentHome(job)) return Game.ask('You were sent home. Come back in the morning.', [['OK', Game.close]]);
    if (!Ties.needs(job)) return Game.ask(Ties.notToday(job), [['OK', Game.close]]);
    if (Life.barred(job)) return Game.ask(Life.barred(job), [['OK', Game.close]]);
    const levels = () => {
      Game.ask('Work?', LIST[job].levels.map(L => [L.soon ? L.name + ' (soon)' : L.name, () => { if (!L.soon) (L.choose || (() => work(L)))(); }]).concat([['No', Game.close]]));
      LIST[job].levels.forEach((L, i) => { if (L.soon) askBtns()[i].disabled = true; });
    };
    Game.ask('Work?', [['Yes', levels], ['No', Game.close]]);
  }
  const today = () => Math.floor(S.clock / (DAY_LEN + NIGHT_LEN)), jobOf = L => L.job || Object.keys(LIST).find(k => LIST[k].levels.includes(L));
  const sentHome = job => (kept.out || {})[job] === today();
  const work = (L, opt = {}) => Ties.on && Ties.cleanOf(L, opt).n >= Ties.CLEAN ? Ties.offer(L, opt, jobOf(L), () => run(L, opt)) : run(L, opt);
  function run(L, opt = {}) {
    if (J.on && !J.ended) { end(); if (J.on) leave(); }
    const hours = opt.single ? 0 : L.hours;
    Object.assign(J, {on: true, ended: false, level: L, opt, left: hours * 60, total: hours * 60, pay: 0, steps: 0, orders: 0, mistakes: 0, onOrder: 0, missed: false, off: [], dead: null, hold: false, from: S.clock});
    S.menu = L.menu; S.jx = S.jy = 0; S.keys.clear(); $('ask').hidden = true; $('jend').hidden = true;
    const el = $(L.el); el.insertBefore($('jbar'), el.firstChild); el.appendChild($('jend')); el.hidden = false;
    $('jslot').appendChild($(L.slot));
    $('jout').textContent = hours ? 'Clock out' : 'Back';
    const saved = L.carry ? waiting(L, opt) : null;
    if (saved) J.onOrder = saved.paid || 0;
    L.begin(opt, saved); bar();
  }
  function bar() {
    $('jtime').textContent = timeOfDay(); $('jpay').textContent = 'Pay ' + usd(J.pay); $('jmis').textContent = 'Mistakes ' + J.mistakes;
    $('jleft').hidden = !J.total; $('jover').hidden = !(J.total && J.left <= 0 && !J.ended);
    if (J.total) { $('jleft').firstElementChild.style.width = Math.max(0, J.left / J.total * 100) + '%'; $('jleft').classList.toggle('low', J.left < 30); }
  }
  function tick(dt) {
    if (!J.on || J.ended || J.hold || S.menu !== J.level.menu) return;
    if (J.total && J.left > 0 && (J.left -= dt) <= 0) { J.left = 0; if (J.level.carry) return end(); if (J.level.timeUp) J.level.timeUp(); if (J.ended) return; bar(); }
    if (J.level.tick) { J.level.tick(dt); if (J.ended || !J.on) return; }
    const s = Math.floor(S.clock); if (s !== J.sec) { J.sec = s; bar(); }
  }
  const save = () => { kept.due = Math.max(0, J.pay); if (J.level.carry && J.level.save) { const o = J.dead ? null : J.level.save(), k = slotKey(J.level, J.opt); if (o) kept.orders[k] = {...o, paid: J.onOrder}; else delete kept.orders[k]; } keep(); };
  function step(pay) { const p = J.missed ? pay * HALF : pay; J.pay += p; J.onOrder += p; J.steps++; J.missed = false; bar(); return p; }
  function orderDone() { J.orders++; const p = J.onOrder; J.onOrder = 0; bar(); return p; }
  function fault(kind, text) {
    if (!J.on || J.ended) return;
    if (kind !== 'blocked') { J.mistakes++; J.missed = true; }
    if (kind !== 'blocked') Life.hit(kind);
    if (kind === 'over') { J.pay -= J.onOrder; J.off.push([text, J.onOrder]); J.onOrder = 0; J.missed = false; }
    if (kind === 'dead') { J.dead = text; kept.out = {...kept.out, [jobOf(J.level)]: today()}; return end(); }
    bar();
  }
  const over = () => !!J.total && J.left <= 0;
  function end() {
    if (!J.on || J.ended) return;
    const lines = !J.dead && J.level.settle ? J.level.settle() : []; lines.forEach(l => { J.pay += l[1] || 0; if (l[1] < 0) Life.hit('lost'); });
    if (J.steps) kept.shifts[J.level.id] = (kept.shifts[J.level.id] || 0) + 1;
    save(); J.ended = true; if (J.level.stop) J.level.stop();
    const L = J.level, pay = J.dead ? 0 : Math.max(0, J.pay), w = L.carry && !J.dead ? waiting(L, J.opt) : null;
    kept.due = 0; J.paid = pay; Game.wallet.add(pay); keep();
    if (!J.total) return leave();
    Ties.shift(L, jobOf(L), J.opt, J, (S.clock - J.from) / 60);
    $('jendT').textContent = J.dead ? 'Kicked off the job' : 'Clocked out'; $('jendW').textContent = J.dead || ''; $('jagain').hidden = !!J.dead; const ul = $('jendL'); ul.textContent = '';
    const row = (a, b, c) => { const li = document.createElement('li'); if (c) li.className = c; for (const t of [a, b]) { const s = document.createElement('span'); s.textContent = t; li.appendChild(s); } ul.appendChild(li); };
    row(L.orders || 'Orders finished', J.orders); if (L.unit) row(L.unit, J.steps); row('Mistakes', J.mistakes);
    J.off.forEach(([t, n]) => row(t, n ? usd(-n) : '', 'bad'));
    lines.forEach(([t, n, bad]) => row(t, n ? (n > 0 ? '+' : '') + usd(n) : '', bad ? 'bad' : ''));
    if (w && L.waits) row('Waiting for next shift', L.waits(w));
    row('Pay', usd(pay), 'sum'); row('Wallet', usd(Game.wallet.get()));
    bar(); $('jend').hidden = false;
  }
  function leave() { J.on = false; $(J.level.el).hidden = true; $('jend').hidden = true; $('jparts').appendChild($(J.level.slot)); J.level.leave(); S.menu = null; S.jx = S.jy = 0; }
  $('jout').onclick = () => J.ended ? leave() : end(); $('jdone').onclick = leave; $('jagain').onclick = () => { const {level, opt} = J; leave(); run(level, opt); };
  return {J, LIST, kept, keep, add, also, open, run, work, sentHome, tick, bar, step, orderDone, fault, over, end, leave, save, waiting, timeOfDay};
})();
const Desk = (() => {
  const $ = id => document.getElementById(id), W = {waits: [], said: 0, next: '', def: null};
  const money = c => (c < 0 ? '-' : '') + '$' + (Math.abs(c) / 100).toFixed(2);
  function el(tag, cls, txt, fn) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (fn) e.addEventListener('click', fn); return e; }
  const pick = a => a[Math.floor(Math.random() * a.length)], rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const line = (t, bad) => { $('jline').textContent = t; $('jline').classList.toggle('bad', !!bad); };
  function hint(t) { W.next = t; if (W.said <= 0) line(t); }
  function say(t) { W.said = 3.5; line(t, true); }
  function miss(t) { Jobs.fault('redo', t); say(t); try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (_) {} }
  function earn(n) { const p = Jobs.step(n); Jobs.orderDone(); Jobs.save(); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {} return p; }
  const face = () => { const l = Profiles.randomLook(); return sprite(lookId(l), l.col, 'stand').c.toDataURL(); };
  const after = (s, fn) => W.waits.push({t: s, fn});
  function book(first) { $('jbookT').textContent = W.def.name; $('jbookBody').innerHTML = W.def.book; $('jbookX').textContent = first ? 'Start' : 'Close'; $('jbook').hidden = false; $('jbookBody').scrollTop = 0; }
  function level(d) {
    return {id: d.id, name: d.name, menu: 'job', el: 'job', slot: 'dbar', hours: d.hours, carry: !!d.carry, unit: null, orders: d.orders, def: d, waits: d.waits, save: d.save,
      begin(opt, saved) {
        Object.assign(W, {waits: [], said: 0, next: '', def: d}); $('jbody').textContent = ''; $('jbody').onclick = null; $('jbook').hidden = true; $('jcount').hidden = true; line('');
        W.start = () => { W.start = null; Jobs.J.hold = false; d.begin($('jbody'), saved); };
        if (Jobs.kept.shifts[d.id]) W.start(); else { Jobs.J.hold = true; book(true); }
      },
      tick(dt) {
        if (W.said > 0 && (W.said -= dt) <= 0) line(W.next);
        for (const w of W.waits.slice()) if ((w.t -= dt) <= 0) { W.waits.splice(W.waits.indexOf(w), 1); w.fn(); if (Jobs.J.ended) return; }
        if (d.tick) d.tick(dt);
      },
      timeUp() { if (d.timeUp) d.timeUp(); }, settle: () => W.start || !d.settle ? [] : d.settle(),
      leave() { $('jbody').textContent = ''; W.waits = []; }};
  }
  $('jbookB').onclick = () => book(!!W.start); $('jbookX').onclick = () => { $('jbook').hidden = true; if (W.start) W.start(); };
  const taps = (root, fn, off) => e => { const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest('[data-do]'); if (b && root.contains(b)) fn(...b.dataset.do.split(' ')); else if (off) off(); };
  return {W, level, taps, el, face, money, pick, rand, mix, hint, say, miss, earn, after, book};
})();
return {Jobs, Desk};
};
PE.JobHTML = "<div id=\"jparts\" hidden><div id=\"jbar\"><span id=\"jtime\"></span><div id=\"jleft\"><i></i></div><b id=\"jover\">Overtime</b><span id=\"jpay\"></span><span id=\"jmis\"></span><div id=\"jslot\"></div><button class=\"pb\" id=\"jout\">Clock out</button></div><div id=\"jend\" hidden><div><h2 id=\"jendT\"></h2><p id=\"jendW\"></p><ul id=\"jendL\"></ul><div class=\"row\"><button class=\"pb\" id=\"jagain\">Another shift</button><button class=\"pb\" id=\"jdone\">Done</button></div></div></div><div id=\"dbar\"><button class=\"pb\" id=\"jcount\" hidden></button><button class=\"pb\" id=\"jbookB\">Book</button></div></div><div id=\"job\" hidden><div id=\"jline\"></div><div id=\"jbody\"></div><div id=\"jbook\" hidden><div id=\"jbookTop\"><span id=\"jbookT\"></span><button class=\"pb\" id=\"jbookX\">Close</button></div><div id=\"jbookBody\"></div></div></div>";
