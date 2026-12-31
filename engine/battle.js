// PAPER ENGINE, battle: turn-based battles, built on rock paper scissors only, with a menu like the old handheld monster games' (roadmap step 10). With Turn-based battles on (engine/sys-battle.js), an enemy that notices you
// (engine/kind-fighter.js) starts a battle instead of a fight in the world.
// A turn: you pick a move (Fight), use an item (Items) or try to run (Run); the enemy picks a move at the same moment. Every move is one of three kinds, and the kinds beat each other in a ring: rock beats
// scissors, scissors beats paper, paper beats rock. The winner's move lands (its power, plus Power, less the other's Guard, never below 1, engine/stats.js); the same kind on both sides, and nothing lands.
// Using an item or running gives the enemy a free move. An item's Heal step (engine/events.js) heals you here.
// The rules: level.battle (the Test environment's host.battleRules): {hp: your health (plus Health), foeHp, foePower, run: 'always' | 'half' | 'never', moves: [{id, name, kind, power}]}; the enemy uses the same
// moves. PE.Battle.read(o), PE.Battle.example(): Strike (rock), Parry (paper), Feint (scissors), each 3 (FightBook's ring: Strike beats Feint, Feint beats Parry, Parry beats Strike); Claude's placeholders.
// The world stays in view behind it, as it was:
// the screen's buttons hide while body has the class battling, and the battle's boxes sit over the picture.
// Both sides play their move as it is picked: each move has an animation, its weapon's
// own (engine/poses-sword.js): a swing, a power swing, the guard up, a feint (the swing lifted and stopped) or a roll; by default a rock is a swing, paper the guard up, scissors a feint.
// PE.Battle(host) gives host.battle: {on, beaten, rules, start(foe, name, done(won)), heal(n), pick(move id), use(item id), run(), define(rules)}. PE.BattleEdit({rules, done}): the maker's sheet.
// PART needs: base; is: Turn-based battles
PE.Battle = host => {
  if (host.battle) return host.battle;
  let R = PE.Battle.read(host.level && host.level.battle || host.battleRules || PE.Battle.example()), now = null, lost = 0;
  const el = (t, c, s, f) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; if (f) e.onclick = f; return e; };
  const boost = k => host.stats && host.systems && host.systems.on('stats') ? host.stats.boost(k) : 0, KIND = {rock: 'Rock', paper: 'Paper', scissors: 'Scissors'};
  // act(c, W, how): c starts playing a move's animation; animate(dt): every frame of the battle, each plays on, then stands on guard. The weapon's moves give the frames.
  const PLAY = {swing: 'l1', power: 'h1', feint: 'l2', roll: 'roll'};
  const act = (c, W, how) => { if (!c || !(PE.Poses && PE.Poses.frame)) return; const M = W && W.moves; if (how === 'block' || !M) { c.battleAct = {how: 'block', t: 0, end: .9}; return; } const name = PLAY[how] || 'l1', mv = M.MOVES[name]; if (!mv) return; c.battleAct = {how, t: 0, end: how === 'feint' ? (mv.hit ? mv.hit[0] : .3) * 2 : mv.end, key: M.play(name, null, 0), mv}; };
  const animate = dt => { if (!now || !PE.Poses) return; for (const c of [host.you, now.c]) { if (!c) continue; const a = c.battleAct; if (!a) { c.frame = PE.Poses.frame('stand', 0); continue; } a.t += dt;
    if (a.t >= a.end) { c.battleAct = null; c.frame = PE.Poses.frame('stand', 0); continue; } const u = a.how === 'feint' ? Math.min(a.t, a.end - a.t) : a.t; c.frame = a.how === 'block' ? PE.Poses.frame('block', 0) : PE.Poses.frame(a.key, Math.min(.999, u / a.mv.end)); } };
  const p = el('div', 'battle'); p.id = 'battleP'; p.hidden = true; document.body.append(p);
  // draw(): the two sides, what happened, and the menu at the bottom: Fight, Items, Run, or the moves, or the items, or Next.
  function draw() {
    if (!now) return; const N = now, side = (who, name, hp, max) => { const s = el('div', 'side ' + who), b = el('i'), k = el('b'); k.style.width = Math.max(0, hp / max) * 100 + '%'; b.append(k); s.append(el('span', '', name), b, el('small', '', `${Math.max(0, hp)} of ${max}`)); return s; };
    const m = el('div', 'menu'), add = (s, f, label) => { const b = el('button', 'pb', s, f); if (label) b.setAttribute('aria-label', label); m.append(b); return b; };
    if (N.next) add('Next', () => { const f = N.next; N.next = null; f(); }, 'Next');
    else if (N.menu === 'fight') { for (const q of R.moves) add(`${q.name}`, () => turn({move: q}), `${q.name}, ${KIND[q.kind]}, ${q.power}`).append(el('small', '', ` ${KIND[q.kind]} · ${q.power}`)); add('Back', () => { N.menu = 'main'; draw(); }); }
    else if (N.menu === 'items') { const l = host.items ? host.items.carried().filter(([q]) => q.use) : []; if (!l.length) m.append(el('p', 'hint', 'Nothing to use.')); for (const [q, n] of l) add(n > 1 ? `${q.name} ×${n}` : q.name, () => turn({item: q}), 'Use ' + q.name); add('Back', () => { N.menu = 'main'; draw(); }); }
    else { add('Fight', () => { N.menu = 'fight'; draw(); }); add('Items', () => { N.menu = 'items'; draw(); }); add('Run', () => turn({run: true})); }
    p.replaceChildren(side('foe', N.name, N.foe, R.foeHp), side('you', 'You', N.hp, N.max), el('p', 'say', N.say), m);
  }
  // hit(move, from): what a landing move does: its power and the giver's Power, less the taker's Guard.
  // sfx(what): the game's sound for it, with Sound on (engine/sys-sound.js gives host.sfx).
  const sfx = what => { if (host.sfx) host.sfx(what); };
  const hit = (q, mine) => Math.max(1, q.power + (mine ? boost('power') : R.foePower) - (mine ? 0 : boost('guard')));
  const beats = (a, b) => a === 'rock' && b === 'scissors' || a === 'scissors' && b === 'paper' || a === 'paper' && b === 'rock';
  // turn({move | item | run}): your choice and the enemy's at once, said, then the end of the battle or the menu again.
  function turn(c) {
    const N = now, them = R.moves[Math.floor(Math.random() * R.moves.length)]; let say = '';
    if (c.run) { const away = R.run === 'always' || R.run === 'half' && Math.random() < .5; if (away) return end(null, 'You got away.'); say = R.run === 'never' ? 'There is no running from this one.' : 'You could not get away.'; }
    if (c.item) { const q = c.item; host.items.take(q.id, q.used ? 1 : 0); if (q.use && host.events) host.events.steps(q.use.then, {x: host.you.x, y: 0, z: host.you.z, high: 3}, ''); say = `You used ${q.name}.`; }
    act(host.you, host.you.weapon, c.move ? c.move.anim : null); if (!c.move) host.you.battleAct = null; act(N.c, N.c && N.c.weapon, them.anim);
    if (c.move) { const a = c.move.kind, b = them.kind;
      if (a === b) { say = `${c.move.name} meets ${them.name}. Nothing lands.`; sfx('block'); }
      else if (beats(a, b)) { const n = hit(c.move, true); N.foe -= n; say = `${c.move.name} beats ${them.name}! ${N.name} takes ${n}.`; sfx('hit'); }
      else { const n = hit(them, false); N.hp -= n; say = `${them.name} beats ${c.move.name}. You take ${n}.`; sfx('hurt'); } }
    else { const n = hit(them, false); N.hp -= n; say += ` ${N.name} uses ${them.name}. You take ${n}.`; sfx('hurt'); }
    N.say = say.trim(); N.menu = 'main';
    if (N.foe <= 0) N.next = () => end(true, `${N.name} is beaten!`); else if (N.hp <= 0) N.next = () => end(false, 'You are beaten.');
    draw();
  }
  // end(won, words): said, then shut; done(won) tells whoever started it (true: won, false: lost, null: ran).
  function end(won, words) { const N = now; N.say = words; if (won != null) sfx(won ? 'win' : 'lose'); N.next = () => { p.hidden = true; document.body.classList.remove('battling'); for (const c of [host.you, N.c]) if (c) { c.battleAct = null; } host.you.weapon = N.held; now = null; if (host.scene === scene) host.scene = null; if (won === false) lost = 2; if (N.done) N.done(won); }; draw(); }
  // scene: the world waits while a battle is on, but stays in view (world: engine/game.js draws it as usual), and the two sides move as they fight.
  const scene = {world: true, tick: dt => animate(dt), draw() {}, end() {}};
  return host.battle = {
    get on() { return !!now; }, get beaten() { return lost > 0; }, get rules() { return R; },
    tick(dt) { if (lost > 0) lost = Math.max(0, lost - dt); },
    start(foe, name = 'Enemy', done) { if (now || host.scene) return false; const max = R.hp + boost('health'), you = host.you, c = foe && foe.c; now = {name, c, held: you.weapon, foe: R.foeHp, hp: max, max, say: `${name} wants to fight!`, menu: 'main', next: null, done};
      // you draw a weapon for it (the world's, or a short sword), and the two face each other.
      if (!you.weapon) you.weapon = PE.Weapon && PE.Weapon(host.level && host.level.weapon || host.weaponHeld || 'short') || null; if (c) { const s = Math.sign(c.x - you.x) || 1; you.face = you.sx = s; you.way = [s, 0]; c.face = c.sx = -s; c.way = [-s, 0]; } host.scene = scene; if (host.pad) host.pad.clear(); p.hidden = false; document.body.classList.add('battling'); draw(); return true; },
    heal(n) { if (now) { now.hp = Math.min(now.max, now.hp + Math.max(0, n)); draw(); } },
    pick: id => { const q = R.moves.find(m => m.id === id); if (now && q && !now.next) turn({move: q}); }, use: id => { const q = host.items && host.items.find(id); if (now && q && !now.next) turn({item: q}); }, run: () => { if (now && !now.next) turn({run: true}); },
    next: () => { if (now && now.next) { const f = now.next; now.next = null; f(); } },
    define(o) { R = PE.Battle.read(o); },
    remove() { p.remove(); document.body.classList.remove('battling'); host.battle = null; }
  };
};
PE.Battle.KINDS = [['rock', 'Rock'], ['paper', 'Paper'], ['scissors', 'Scissors']];
PE.Battle.ANIMS = [['swing', 'A swing'], ['power', 'A power swing'], ['block', 'Guard up'], ['feint', 'A feint'], ['roll', 'A roll']]; PE.Battle.PLAIN = {rock: 'swing', paper: 'block', scissors: 'feint'};
PE.Battle.read = o => {
  const r = o && typeof o === 'object' ? o : {}, n = (v, a, b, d) => Number.isFinite(+v) && v !== '' && v != null ? Math.max(a, Math.min(b, Math.round(+v))) : d, seen = new Set();
  const kind = q => PE.Battle.KINDS.some(k => k[0] === q.kind) ? q.kind : 'rock', moves = (Array.isArray(r.moves) ? r.moves : []).filter(q => q && typeof q === 'object').slice(0, 8).map((q, i) => ({id: typeof q.id === 'string' && /^\w{1,12}$/.test(q.id) ? q.id : 'm' + (i + 1), name: String(typeof q.name === 'string' ? q.name : '').replace(/\s+/g, ' ').trim().slice(0, 20) || 'Move ' + (i + 1),
    kind: kind(q), power: n(q.power, 0, 999, 3), anim: PE.Battle.ANIMS.some(a => a[0] === q.anim) ? q.anim : PE.Battle.PLAIN[kind(q)]})).filter(q => !seen.has(q.id) && seen.add(q.id));
  return {hp: n(r.hp, 1, 9999, 10), foeHp: n(r.foeHp, 1, 9999, 10), foePower: n(r.foePower, 0, 999, 0), run: ['always', 'half', 'never'].includes(r.run) ? r.run : 'half', moves: moves.length ? moves : PE.Battle.read(PE.Battle.example()).moves};
};
PE.Battle.example = () => ({hp: 10, foeHp: 10, foePower: 0, run: 'half', moves: [{id: 'm1', name: 'Strike', kind: 'rock', power: 3}, {id: 'm2', name: 'Parry', kind: 'paper', power: 3}, {id: 'm3', name: 'Feint', kind: 'scissors', power: 3}]});
// BattleEdit({rules, done}): your health, the enemy's health and power, whether you can run, and the moves: each its name, its kind and its power.
PE.BattleEdit = ({rules, done}) => {
  const R = PE.Battle.read(rules), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'battleE'; document.body.append(p);
  const num = (v, f, label) => { const i = el('input'); i.type = 'number'; i.inputMode = 'numeric'; i.step = 1; i.value = v; i.setAttribute('aria-label', label); i.onchange = () => f(+i.value); return i; };
  const pick = (l, v, f, label) => { const i = el('select'); i.setAttribute('aria-label', label); l.forEach(([k, w]) => { const o = el('option', '', w); o.value = k; o.selected = k === v; i.append(o); }); i.onchange = () => f(i.value); return i; };
  const row = (words, input) => { const r = el('div', 'setting'); r.append(el('span', '', words), input); return r; };
  function draw() {
    const y = p.firstChild ? p.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', 'Turn-based battles'), button('Done', () => { p.remove(); done(PE.Battle.read(R)); }, 'pb go')); s.append(head);
    s.append(el('p', 'hint', 'Each move is Rock, Paper or Scissors, and both sides pick at once: rock beats scissors, scissors beats paper, paper beats rock, and the winner\'s move lands. For example, Strike (Rock) beats Feint (Scissors), Feint beats Parry (Paper), and Parry beats Strike. Add moves of your own, of any kind and power. Try it on the enemy by the Combat sign in the Test environment.'));
    s.append(row('Your health', num(R.hp, v => { R.hp = v; }, 'Your health')), row("The enemy's health", num(R.foeHp, v => { R.foeHp = v; }, "The enemy's health")), row("The enemy's power", num(R.foePower, v => { R.foePower = v; }, "The enemy's power")),
      row('Running away', pick([['always', 'Always works'], ['half', 'Works half the time'], ['never', 'Never works']], R.run, v => { R.run = v; }, 'Running away')));
    s.append(el('p', 'syshead', 'Moves'));
    R.moves.forEach((q, i) => { const r = el('div', 'setting story'), n = el('input'); n.type = 'text'; n.maxLength = 20; n.value = q.name; n.id = 'move-' + q.id; n.setAttribute('aria-label', 'Move name'); n.onchange = () => { q.name = n.value.replace(/\s+/g, ' ').trim().slice(0, 20) || q.name; n.value = q.name; };
      const w = el('div', 'two'); w.append(pick(PE.Battle.KINDS, q.kind, v => { if (q.anim === PE.Battle.PLAIN[q.kind]) q.anim = PE.Battle.PLAIN[v]; q.kind = v; draw(); }, `${q.name}: kind`), pick(PE.Battle.ANIMS, q.anim, v => { q.anim = v; }, `${q.name}: animation`), el('small', '', 'power'), num(q.power, v => { q.power = v; }, `${q.name}: power`)); if (R.moves.length > 1) { const x = button('Delete', () => { R.moves.splice(i, 1); draw(); }); x.setAttribute('aria-label', `Delete ${q.name}`); w.append(x); }
      r.append(n, w); s.append(r); });
    if (R.moves.length < 8) { const a = button('Add a move', () => { let k = 1; while (R.moves.some(q => q.id === 'm' + k)) k++; R.moves.push({id: 'm' + k, name: 'Move ' + k, kind: 'rock', power: 3}); draw(); }); a.dataset.add = 'move'; s.append(a); }
    p.replaceChildren(s); s.scrollTop = y;
  }
  draw(); return {el: p, close: () => p.remove()};
};
