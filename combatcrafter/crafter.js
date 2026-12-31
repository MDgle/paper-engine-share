// PAPER ENGINE, the combat crafter: every rule of fighting in PE.CombatRules (engine/combat.js) on a slider, a switch or
// a choice, with a real fight above them that follows each change at once. The fight is a small game made by PE.Save (engine/save.js) and played in an iframe; this page talks to it with messages that sys-combat
// hears (engine/sys-combat.js): {crafter: 'rules'}, 'spawn', 'clear', 'weapon'. Restart makes the game again from nothing.
// On its own the rules it ends on are kept in the browser. Opened from the World editor (in the mirror, engine/mirror.js, an iframe named game-figure) it speaks Paper Figure's words: {town: 'load', text} brings a
// world's rules, {town: 'use'} sends the ones on the screen back as {figure: 'use', text}; then the rules on the screen aren't kept here, but presets are.
// Presets: named sets of rules kept in the browser (PRESETS), saved, loaded and deleted from their own section. Where the browser keeps nothing (some
// test links), they last until the page is closed.
// Every label and every limit of a slider is a placeholder of Claude's, to be changed by hand (docs/DESIGN_NOTES.md).
(() => {
  const $ = id => document.getElementById(id), TOWN = /^(town|game)-figure$/.test(window.name), STORE = 'pe-combat-crafter', VIEW = 'pe-combat-crafter-view', PRESETS = 'pe-combat-crafter-presets';
  const keepGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } }, keepSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  // SECTIONS: [id, name on the bar, what it is about, rows]. A row is ['n', path, label, min, max, step, unit] (a slider; unit: 's' seconds, 'x' times, 'deg' degrees, 'pc' a share shown as a percent, '' a plain
  // number), ['t', path, label] (a switch) or ['c', path, label, [[value, words]...]] (a choice). path: where it is in the rules, as 'stamina.costs.light'.
  const SECTIONS = [
    ['sword', 'Sword', 'When the sword is out. A attacks (hold it for a power attack); crouch\'s button becomes the dodge button (roll, hop back, guard, parry); the sword button becomes Lock (tap to lock on or move to the next enemy, hold to let go and put the sword away); B still sprints and the turn button still turns.', [
      ['t', 'draw.start', 'Start with the sword out'], ['t', 'lock.cycle', 'A tap of the sword button moves the lock to the next enemy']]],
    ['stamina', 'Stamina', 'The bar that every move spends and that fills again when you stop.', [
      ['t', 'stamina.on', 'Stamina is on'], ['n', 'stamina.max', 'Most stamina', 10, 300, 5, ''], ['n', 'stamina.refill', 'Fills by, each second', 0, 200, 1, ''],
      ['n', 'stamina.wait', 'Waits before filling', 0, 3, .05, 's'], ['t', 'stamina.onEmpty', 'You may act on the last drop and go below empty'],
      ['g', 'What each move costs'], ['n', 'stamina.costs.light', 'Light attack', 0, 100, 1, ''], ['n', 'stamina.costs.power', 'Power attack', 0, 100, 1, ''], ['n', 'stamina.costs.roll', 'Roll', 0, 100, 1, ''],
      ['n', 'stamina.costs.hop', 'Hop back', 0, 100, 1, ''], ['n', 'stamina.costs.block', 'A blow blocked', 0, 100, 1, '']]],
    ['guard', 'Guard', 'The dodge button (crouch\'s, with the sword out) held raises the guard; raised just before a blow lands, it parries.', [
      ['t', 'guard.on', 'Guard is on'], ['n', 'guard.parry', 'Parry window', 0, .6, .01, 's']]],
    ['stance', 'Stance', 'The bar under an enemy\'s health. Hits wear it down; at nothing they reel, and the next hit is a critical one.', [
      ['t', 'stance.on', 'Stances are on'], ['n', 'stance.max', 'Most stance', 10, 300, 5, ''], ['n', 'stance.refill', 'Comes back by, each second', 0, 200, 1, ''], ['n', 'stance.wait', 'Waits before coming back', 0, 6, .1, 's'],
      ['g', 'How much each wears it down'], ['n', 'stance.light', 'Light attack', 0, 150, 1, ''], ['n', 'stance.power', 'Power attack', 0, 150, 1, ''], ['n', 'stance.parry', 'A parry', 0, 150, 1, ''],
      ['g', 'When it breaks'], ['n', 'stance.broken', 'Reels for', 0, 5, .1, 's'], ['n', 'stance.crit', 'Critical hit does', 1, 6, .1, 'x']]],
    ['dodge', 'Dodge', 'The dodge button tapped rolls the way the stick points, or with the stick still hops back.', [
      ['t', 'dodge.roll', 'Roll is on'], ['t', 'dodge.hop', 'Hop back is on'], ['n', 'dodge.tap', 'Longest press that counts as a tap', .05, .5, .01, 's'],
      ['n', 'dodge.iframes', 'Roll: can\'t be hit for', 0, 1.2, .01, 's'], ['n', 'timing.roll', 'Roll takes', .3, 3, .05, 'x'],
      ['n', 'dodge.hopIframes', 'Hop: can\'t be hit for', 0, 1, .01, 's'], ['n', 'dodge.hopFar', 'Hop goes', 0, 5, .1, ''], ['n', 'dodge.hopTime', 'Hop takes', .1, 1, .01, 's']]],
    ['shapes', 'Hit shapes', 'Where a swing can hit: a shape on the ground from your feet toward who you are locked on to, or the way you last went.', [
      ['n', 'shapes.spread', 'Sweep: how far round each side', 5, 180, 1, 'deg'], ['n', 'shapes.thrust', 'Thrust: how wide each side', .1, 2, .05, ''], ['t', 'shapes.show', 'Show the shapes while they can hit'],
      ['n', 'stop', 'Hit pause', 0, .4, .01, 's']]],
    ['you', 'You', 'Your own health, and what a blow does to you.', [
      ['n', 'you.health', 'Health', 10, 500, 5, ''], ['n', 'you.knock', 'Knocked back by', 0, 3, .05, ''], ['n', 'you.safe', 'Can\'t be hit again for', 0, 2, .05, 's']]],
    ['enemy', 'Enemies', 'The sparring fighters.', [
      ['n', 'enemy.health', 'Health', 10, 600, 5, ''], ['n', 'enemy.n', 'Damage of a swing', 0, 100, 1, ''], ['n', 'enemy.wind', 'Wind-up (the warning)', .1, 2.5, .05, 's'],
      ['n', 'enemy.rest', 'Rest after a swing', .1, 3, .05, 's'], ['n', 'enemy.spread', 'Swing: how far round each side', 5, 180, 1, 'deg'], ['n', 'enemy.speed', 'Walking speed', .1, 2, .05, 'x']]],
    ['pack', 'Pack', 'How the enemies fight you together.', [
      ['c', 'pack.who', 'Who may swing', [['free', 'Anyone in reach'], ['one', 'One at a time']]], ['t', 'pack.circle', 'The waiting ones circle you'],
      ['n', 'pack.feint', 'Wind-ups that are fakes', 0, 1, .05, 'pc'], ['t', 'pack.friendlyFire', 'Their swings hit each other too']]],
    ['timing', 'Timing', 'How long each part of your own attacks takes, times what the weapon\'s own numbers say. 1 is as it is.', [
      ['n', 'timing.wind', 'Lifting the weapon', .3, 3, .05, 'x'], ['n', 'timing.hit', 'The swing itself', .3, 3, .05, 'x'], ['n', 'timing.rest', 'Recovering', .3, 3, .05, 'x'],
      ['n', 'timing.buffer', 'A press is remembered for the next move', 0, 1, .05, 's']]]
  ];
  let R = PE.CombatRead(TOWN ? null : keepGet(STORE, null)), fighters = keepGet(VIEW, {n: 1}).n, pin = !!keepGet(VIEW, {}).pin, weapon = keepGet(VIEW, {}).weapon || 'short';
  if (!Object.hasOwn(PE.Weapons, weapon)) weapon = 'short';
  const get = path => path.split('.').reduce((o, k) => o[k], R), put = (path, v) => { const ks = path.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], R)[last] = v; };
  const shown = (v, unit, step) => unit === 'pc' ? Math.round(v * 100) + '%' : (step < 1 ? (+v).toFixed(step < .1 ? 2 : 1) : String(Math.round(v))) + ({s: ' s', x: '×', deg: '°'}[unit] || '');
  // The rows, made once; draw() puts the rules into them.
  const rows = [];
  for (const [id, name, about, list] of SECTIONS) {
    const sec = document.createElement('section'); sec.id = 'sec-' + id; sec.innerHTML = `<h2>${name}</h2><p class="note">${about}</p>`; const box = document.createElement('div'); sec.append(box);
    for (const r of list) {
      if (r[0] === 'g') { const g = document.createElement('div'); g.className = 'row'; g.innerHTML = '<span class="grp"></span>'; g.firstChild.textContent = r[1]; box.append(g); continue; }
      if (r[0] === 'n') { const [, path, label, min, max, step, unit] = r, l = document.createElement('label'); l.className = 'sl'; l.innerHTML = '<span><b style="font-weight:inherit"></b> <output></output></span><input type="range">';
        l.querySelector('b').textContent = label; const i = l.querySelector('input'), o = l.querySelector('output'); Object.assign(i, {min, max, step}); i.oninput = () => { put(path, +i.value); o.textContent = shown(+i.value, unit, step); changed(); };
        rows.push(() => { const v = get(path); i.value = v; o.textContent = shown(v, unit, step); }); box.append(l); continue; }
      if (r[0] === 't') { const [, path, label] = r, l = document.createElement('label'); l.className = 'tick'; l.innerHTML = '<input type="checkbox"><span></span>'; l.lastChild.textContent = label; const i = l.firstChild;
        i.onchange = () => { put(path, i.checked); changed(); }; rows.push(() => { i.checked = get(path); }); box.append(l); continue; }
      if (r[0] === 'c') { const [, path, label, opts] = r, w = document.createElement('div'); w.className = 'row'; w.innerHTML = '<span class="lab"></span><div class="choice" role="group"></div>'; w.firstChild.textContent = label; w.lastChild.setAttribute('aria-label', label);
        const bs = opts.map(([v, words]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = words; b.onclick = () => { put(path, v); draw(); changed(); }; w.lastChild.append(b); return [v, b]; });
        rows.push(() => { for (const [v, b] of bs) b.setAttribute('aria-pressed', get(path) === v); }); box.append(w); }
    }
    const back = document.createElement('button'); back.type = 'button'; back.className = 'reset'; back.textContent = `${name} back to the defaults`;
    back.onclick = () => { const d = PE.CombatRead(null); for (const r of list) if (r[1] && r[0] !== 'g') put(r[1], r[1].split('.').reduce((o, k) => o[k], d)); draw(); changed(); }; box.append(back);
    $('sections').append(sec);
  }
  function draw() { for (const r of rows) r(); $('code').value = JSON.stringify(R); $('weapon').textContent = `Weapon: ${PE.Weapons[weapon].name}`; $('view').classList.toggle('pinned', pin); $('pin').setAttribute('aria-pressed', pin); }
  // The fight: made by PE.Save from a small level with only combat in it, and told every change after.
  const f = $('game'), send = m => { if (f.contentWindow) f.contentWindow.postMessage(m, '*'); };
  // wait: the words over the fight until it says it is ready, or why it isn't; after ten seconds with no word, an offer to try again.
  let made = 0, slow = 0; const wait = t => { $('wait').hidden = !t; $('wait').textContent = t || ''; };
  async function restart() {
    const n = ++made; clearTimeout(slow); wait('Setting up the fight…'); slow = setTimeout(() => { if (n === made && !$('wait').hidden) wait('The fight hasn\'t started. Tap Restart to try again.'); }, 10000);
    try { const level = {...PE.Level.fresh('Combat crafter'), wide: 44, deep: 18, start: {x: 22, z: 9}, systems: {combat: 'mix'}, combat: R}, {html} = await PE.Save.make(level); if (n === made) f.srcdoc = html; }
    catch (e) { clearTimeout(slow); wait(`The fight could not be made: ${e && e.message || e}`); }
  }
  addEventListener('message', e => { if (e.source !== f.contentWindow || !e.data || e.data.crafter !== 'ready') return; clearTimeout(slow); wait(''); send({crafter: 'rules', rules: R}); send({crafter: 'weapon', name: weapon}); for (let k = 0; k < fighters; k++) send({crafter: 'spawn'}); });
  const view = () => keepSet(VIEW, {n: fighters, pin, weapon});
  function changed() { $('code').value = JSON.stringify(R); send({crafter: 'rules', rules: R}); if (!TOWN) keepSet(STORE, R); }
  $('restart').onclick = restart;
  $('spawn').onclick = () => { if (fighters >= 8) { $('said').textContent = 'Eight fighters at most.'; return; } fighters++; view(); send({crafter: 'spawn'}); };
  $('clear').onclick = () => { fighters = 0; view(); send({crafter: 'clear'}); };
  $('weapon').onclick = () => { const names = Object.keys(PE.Weapons); weapon = names[(names.indexOf(weapon) + 1) % names.length]; view(); draw(); send({crafter: 'weapon', name: weapon}); };
  $('pin').onclick = () => { pin = !pin; view(); draw(); };
  $('copy').onclick = () => { const t = JSON.stringify(R); $('code').value = t; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('said').textContent = 'Copied.'; }, () => { $('code').select(); $('said').textContent = 'Select and copy the text below.'; }); };
  const take = text => { let o; try { o = JSON.parse(text); } catch (_) { return false; } if (!o || typeof o !== 'object') return false; R = PE.CombatRead(o); draw(); changed(); return true; };
  $('load').onclick = () => { $('said').textContent = take($('code').value) ? 'Loaded.' : 'That isn\'t a set of rules.'; };
  $('defaults').onclick = () => { R = PE.CombatRead(null); draw(); changed(); $('said').textContent = 'Every rule is back to its default.'; };
  // Presets: [[name, rules]...], newest first. Saving under a name already there replaces it; a delete can be undone until the next change.
  let presets = keepGet(PRESETS, []), current = null, gone = null;
  if (!Array.isArray(presets)) presets = []; presets = presets.filter(p => Array.isArray(p) && typeof p[0] === 'string').map(([n, r]) => [n.slice(0, 40), PE.CombatRead(r)]).slice(0, 60);
  const keepPresets = () => keepSet(PRESETS, presets), psaid = t => { $('psaid').textContent = t; };
  function listPresets() {
    const box = $('plist'); box.textContent = ''; if (!presets.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = 'No presets yet.'; box.append(p); }
    for (const [name, rules] of presets) { const row = document.createElement('div'), load = document.createElement('button'), del = document.createElement('button'); row.className = 'preset';
      load.type = del.type = 'button'; load.className = 'pn'; load.textContent = name; load.setAttribute('aria-pressed', name === current); load.setAttribute('aria-label', `Load ${name}`); del.className = 'del'; del.textContent = 'Delete'; del.setAttribute('aria-label', `Delete ${name}`);
      load.onclick = () => { R = PE.CombatRead(rules); current = name; $('pname').value = name; draw(); changed(); listPresets(); psaid(`Loaded ${name}.`); };
      del.onclick = () => { const k = presets.findIndex(p => p[0] === name); gone = [k, presets[k]]; presets.splice(k, 1); if (current === name) current = null; keepPresets(); listPresets(); psaid(`Deleted ${name}.`); const u = document.createElement('button'); u.type = 'button'; u.textContent = 'Undo'; u.style.marginLeft = '8px'; u.onclick = () => { if (!gone) return; presets.splice(gone[0], 0, gone[1]); gone = null; keepPresets(); listPresets(); psaid('Brought back.'); }; $('psaid').append(u); };
      row.append(load, del); box.append(row); }
  }
  $('psave').onclick = () => { const name = $('pname').value.trim().slice(0, 40); if (!name) { psaid('Give the preset a name first.'); $('pname').focus(); return; } const k = presets.findIndex(p => p[0] === name), copy = PE.CombatRead(R);
    if (k >= 0) presets[k][1] = copy; else presets.unshift([name, copy]); if (presets.length > 60) presets.length = 60; current = name; gone = null; keepPresets(); listPresets(); psaid(k >= 0 ? `Replaced ${name}.` : `Saved ${name}.`); };
  $('pname').addEventListener('keydown', e => { if (e.key === 'Enter') $('psave').click(); });
  listPresets();
  // The bar: one button per section, the one in sight lit (as in Paper Figure).
  const JUMPS = [...SECTIONS.map(([id, name]) => [id, name]), ['presets', 'Presets'], ['copy', 'Copy and load']], under = () => pin ? $('view').offsetHeight : 0;
  for (const [id, name] of JUMPS) { const b = document.createElement('button'); b.type = 'button'; b.id = 'to-' + id; b.textContent = name; b.onclick = () => scrollTo({top: $('sec-' + id).getBoundingClientRect().top + scrollY - under() - 8, behavior: 'smooth'}); $('bar').append(b); }
  let lookT = 0; const whereabouts = () => { lookT = 0; const line = under() + innerHeight * .25; let at = JUMPS[0][0]; for (const [id] of JUMPS) if ($('sec-' + id).getBoundingClientRect().top <= line) at = id;
    for (const [id] of JUMPS) { const b = $('to-' + id), on = id === at; if (on === (b.getAttribute('aria-current') === 'true')) continue; b.setAttribute('aria-current', on); if (on) $('bar').scrollLeft = b.offsetLeft - ($('bar').clientWidth - b.offsetWidth) / 2; } };
  addEventListener('scroll', () => { if (!lookT) lookT = requestAnimationFrame(whereabouts); }, {passive: true});
  draw(); whereabouts(); restart();
  // In the World editor: its rules come in, and Use sends these back.
  if (TOWN) {
    document.querySelector('h1').hidden = true; $('about').textContent = 'Every rule of fighting in this world. Move a slider and the fight follows it; Use, above, gives them to the world.';
    addEventListener('message', e => { if (e.source !== parent || !e.data) return; if (e.data.town === 'load') { take(String(e.data.text)); restart(); } if (e.data.town === 'use') parent.postMessage({figure: 'use', text: JSON.stringify(R)}, '*'); });
    parent.postMessage({figure: 'ready'}, '*');
  }
  window.Crafter = {get rules() { return R; }, get presets() { return presets; }, sections: SECTIONS, restart};
})();
