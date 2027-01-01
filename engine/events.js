// PAPER ENGINE, events: what happens when the player does something, written by the maker with no code (roadmap step 4). An event says when it happens (A pressed by it, or a step onto
// it), only if what (always, a switch on or off, a number at least or below some amount), then what (its steps), and otherwise what. It reads and changes the story's switches and numbers (engine/story.js).
// An event: {if: {is: 'always' | 'on' | 'off' | 'atleast' | 'below', key: a switch's or number's id, n}, then: [step], else: [step], once: it happens only the first time}.
// A step: {do: 'say', text} | {do: 'ask', text}: yes goes on, no stops | {do: 'on' | 'off', key} | {do: 'add' | 'put', key, n} | {do: 'give' | 'take', n}: money; take stops if there isn't enough |
// {do: 'gain' | 'lose', key: an item's id, n}: items (engine/items.js); lose stops if there aren't enough | {do: 'xp', n}: experience (engine/stats.js) | {do: 'heal', n}: health back, in a battle (engine/battle.js) or a fight (engine/combat.js).
// Cutscene steps (roadmap step 11): {do: 'wait', n}: seconds | {do: 'fade'}: the picture goes dark and comes back | {do: 'walk', who, way, n}: someone walks n units east, west, north or south |
// {do: 'sound', key}: plays a sound (engine/sound.js), a ready-made one or the maker's, whether Sound is on or not.
// {do: 'fight', who}: the enemy (engine/kind-fighter.js) of that name stops waiting and comes at you, so a conversation can end in a fight; it fights only while Combat or Turn-based battles is on.
// {do: 'end', text}: the game ends: The End and the words (engine/title.js), then Play again or Back to the title; nothing after it runs.
// {do: 'look', who, n}: the camera on someone for n seconds. who is '' or 'you' for the player, else a placed person's name (or one the page names in host.cast). While they play, the player has no say. 'has' and 'hasnt' ask about an item.
// In words a step says, a name in braces shows where it stands now: "Talks: {Talks with the keeper}".
// PE.Events.read(o): an event from outside made whole. PE.Events(host) gives host.events: {ok(e): would it go the then way now, run(e, at, name, key): it happens, over at (who or what says it), name: who
// talks; key: its own name, for once; done(key): has a once-only event happened, tick(): goes on after a bubble is read, says(e): the event in a line, for the maker}.
// It needs the story: if no Story system made one, it makes the world's (or the example's) itself.
// PE.EventEdit({event, list, story(after), done(event), quiet}): the maker's sheet for one event; quiet: only steps that say nothing, with no when or only if (a conversation's line, engine/dialogue.js). list: the story's list, for picking switches and numbers; story: opens the list to change it.
// Steps from modules (docs/MODULES.md): PE.Events.STEPS[id] = {words: how the step is called in the list, fields: [{k, t: words, type: 'number' (min, max) | 'text' (max letters) | 'pick' (list(): [[value, words]])
// | 'switch' | 'count' | 'item' (one of the story's switches, numbers or the world's items), plain: what it is if left out}], act(host, step, at, name): does it; false stops the steps after it (say why over at, with
// host.talk.say)}. Its id starts with the module's author and an underscore. PE.Events.all() is every step there is, the engine's (DO) and the modules'.
// PART needs: base talk story; is: Events
PE.Events = host => {
  if (host.events) return host.events;
  const items = () => PE.Items && PE.Items(host), keep = host.keep, story = () => host.story || PE.Story(host, host.level && host.level.story || host.storyList || PE.Story.example()); let wait = null;
  const done = () => { const d = !host.making && keep && keep.get('events', null); return d && typeof d === 'object' ? d : {}; };
  // fill(text): names in braces replaced by where they stand.
  const fill = t => String(t || '').replace(/\{([^{}]{1,30})\}/g, (m, k) => { const S = story(), l = S.list; if (l.switches.some(q => q.id === k || q.name.toLowerCase() === k.trim().toLowerCase())) return S.is(k) ? 'on' : 'off'; if (l.numbers.some(q => q.id === k || q.name.toLowerCase() === k.trim().toLowerCase())) return String(S.num(k)); const I = items(); if (I && I.find(k)) return String(I.count(k)); return m; });
  const ok = e => { const c = e.if, S = story(); switch (c.is) { case 'on': return S.is(c.key); case 'off': return !S.is(c.key); case 'atleast': return S.num(c.key) >= c.n; case 'below': return S.num(c.key) < c.n; case 'has': return !!items() && items().has(c.key); case 'hasnt': return !items() || !items().has(c.key); case 'cash': return cash() >= c.n; case 'cashbelow': return cash() < c.n; default: { const X = Object.hasOwn(PE.Events.CHECKS, c.is) && PE.Events.CHECKS[c.is]; return X ? !!X.test(host, c) : true; } } };
  const cash = () => PE.purse ? PE.purse(host).get() : keep ? +keep.get('cash', 0) || 0 : 0;   // the money you have (engine/purse.js), for the checks cash and cashbelow
  // go(steps, i, at, name): the steps from i on. A bubble waits for the player to read it (tick goes on); a question goes on only on yes.
  function go(l, i, at, name) {
    for (; i < l.length; i++) { const s = l[i];
      if (s.do === 'say') { if (!fill(s.text).trim()) continue; const sp = s.who ? {c: who(s.who), name: called(s.who)} : by; if (sp && sp.c) host.talk.say(sp.c, sp.name, fill(s.text)); else host.talk.say(at, name, fill(s.text)); const n = i + 1; if (n < l.length) wait = () => go(l, n, at, name); return; }
      if (s.do === 'ask') { const n = i + 1; host.talk.ask(at, fill(s.text) || 'Go on?', [['Yes', () => go(l, n, at, name)], ['No', null]]); return; }
      if (/^(wait|fade|walk|look)$/.test(s.do)) { const n = i + 1; cut(s, () => go(l, n, at, name)); return; }
      if (s.do === 'end') { if (PE.Title && PE.Title.end) PE.Title.end(host, fill(s.text)); else host.talk.say(at, name, `${fill(s.text)}\nThe End`); return; }
      if (!act(s, at, name)) return;
    }
  }
  // by: who says the lines: the last person a Walk or Look step was about, until a Say names someone; a new run starts with the event itself.
  // called(name): how the bubble names them: as the page or the placed person has it, or nothing for the player.
  let by = null; const called = w => { const k = String(w || '').trim().toLowerCase(); if (!k || k === 'you') return ''; const c = host.cast && Object.keys(host.cast).find(n => n.toLowerCase() === k); if (c) return c;
    const t = host.placed && host.placed.list.find(q => q.set && q.set.kind === 'person' && String(q.set.name || '').trim().toLowerCase() === k); return t ? t.set.name.trim() : String(w).trim(); };
  // who(name): the player, a placed person of that name, or one the page names (host.cast).
  const who = w => { const k = String(w || '').trim().toLowerCase(); if (!k || k === 'you') return host.you; const c = host.cast && Object.entries(host.cast).find(([n]) => n.toLowerCase() === k); if (c) return c[1];
    const t = host.placed && host.placed.list.find(q => q.set && q.set.kind === 'person' && String(q.set.name || '').trim().toLowerCase() === k); return t && t.at ? t.at() : null; };
  // cut(step, done): a cutscene step: the world holds still (a scene that still shows it) while it plays, then done().
  function cut(s, done) {
    if (host.scene) return done(); const c = who(s.who); if (c && c !== host.you) by = {c, name: called(s.who)};
    const WAY = {east: [1, 0], west: [-1, 0], north: [0, -1], south: [0, 1]}, w = WAY[s.way] || WAY.east, to = c && [c.x + w[0] * s.n, c.z + w[1] * s.n];
    const long = s.do === 'fade' ? 1.4 : s.do === 'walk' ? 2 + s.n * 1.5 : s.n; if (s.do === 'look' && c) host.lookAt = {x: c.x, z: c.z};
    let t = 0, walkT = 0; const scene = host.scene = {world: true, draw() {}, end() {}, tick(dt) { t += dt; let over = t >= long;
      if (s.do === 'fade') host.fade = over ? 0 : t < .5 ? t / .5 : t < .9 ? 1.05 : 1 - (t - .9) / .5;   // half a second down to dark, a moment there, half a second back
      if (s.do === 'walk' && c) { const dx = to[0] - c.x, dz = to[1] - c.z, d = Math.hypot(dx, dz); if (d < .2) over = true;
        // someone the mover runs walks with the stick's own walk; a plain figure (host.cast) glides at a walk and plays the walk pose.
        else if (c.state && host.move) host.move.step(c, {x: dx / d * .6, y: dz / d * .6, run: false, jump: false, down: false, flat: false, hold: false}, dt);
        else { const k = Math.min(d, 2.4 * dt); c.x += dx / d * k; c.z += dz / d * k; c.way = [dx / d, dz / d]; if (Math.abs(dx) > .1) c.sx = Math.sign(dx); walkT = (walkT + dt * 1.3) % 1; if (PE.Poses && PE.Poses.frame) c.frame = PE.Poses.frame('walk', walkT); }
        if (over && !c.state) c.frame = 'stand:0'; }
      if (s.do === 'look' && c) host.lookAt = {x: c.x, z: c.z};
      if (over) { if (host.scene === scene) host.scene = null; if (s.do === 'look') host.lookAt = null; done(); } }};
  }
  // act(step, at, name): one step that says nothing of its own; false when it stops what follows (not enough money or items, said so over at).
  function act(s, at, name) {
    const S = story(), purse = () => PE.purse && PE.purse(host), M = Object.hasOwn(PE.Events.STEPS, s.do) && PE.Events.STEPS[s.do];
    if (M) { try { return !M.act || M.act(host, s, at, name) !== false; } catch (e) { console.error(e); return true; } }   // a module's step: one that breaks doesn't stop the game
    {
      if (s.do === 'on' || s.do === 'off') S.set(s.key, s.do === 'on');
      if (s.do === 'add') S.add(s.key, s.n); if (s.do === 'put') S.put(s.key, s.n);
      if (s.do === 'give' && purse()) purse().add(s.n);
      if (s.do === 'take' && purse()) { if (purse().get() < s.n) { host.talk.say(at, name, `That takes $${s.n}, and you have $${purse().get()}.`); return false; } purse().add(-s.n); }
      if (s.do === 'gain' && items()) items().give(s.key, s.n);
      if (s.do === 'xp') PE.Stats && PE.Stats(host).gain(s.n);
      if (s.do === 'sound' && PE.Sound && PE.Sound.play) PE.Sound(host).play(s.key);
      if (s.do === 'fight') { const w = String(s.who || '').trim().toLowerCase(); for (const q of host.fighters || []) if (q.name && q.name.trim().toLowerCase() === w && q.provoke) q.provoke(); if (host.talk && host.talk.end) host.talk.end(); }
      if (s.do === 'heal') { if (host.battle && host.battle.on) host.battle.heal(s.n); else if (host.combat && host.combat.heal) host.combat.heal(s.n); }
      if (s.do === 'lose' && items()) { const I = items(), q = I.find(s.key); if (!I.take(s.key, s.n)) { host.talk.say(at, name, `That takes ${s.n > 1 ? s.n + ' of ' : ''}${q ? q.name : 'something you don\'t have'}.`); return false; } }
    }
    return true;
  }
  return host.events = {
    ok, fill,
    // steps(l, at, name): the steps that say nothing, one after another, for a conversation (engine/dialogue.js); false if one stopped them.
    steps: (l, at, name) => (l || []).every(s => /^(say|ask|end|wait|fade|walk|look)$/.test(s.do) || act(s, at, name)),
    // later(f): f once the bubble showing now has been read.
    later: f => { wait = f; },
    run(e, at, name = '', key = '') { if (e.once && key && done()[key]) return; const way = ok(e); if (way && e.once && key && !host.making && keep) keep.set('events', {...done(), [key]: true}); wait = null; by = null; go(way ? e.then : e.else, 0, at, name); },
    done: key => !!done()[key],
    tick() { if (wait && host.talk && !host.talk.on) { const f = wait; wait = null; f(); } },
    says: e => PE.Events.says(e, story().list, items() && items().list)
  };
};
PE.Events.DO = [['say', 'Say'], ['ask', 'Ask yes or no'], ['on', 'Turn a switch on'], ['off', 'Turn a switch off'], ['add', 'Add to a number'], ['put', 'Set a number to'], ['give', 'Give money'], ['take', 'Take money'], ['gain', 'Give an item'], ['lose', 'Take an item'], ['xp', 'Give experience'], ['heal', 'Heal'], ['wait', 'Wait'], ['fade', 'Fade out and in'], ['walk', 'Walk someone'], ['look', 'Look at someone'], ['sound', 'Play a sound'], ['fight', 'Start a fight with'], ['end', 'End the game']];
PE.Events.STEPS = {};
PE.Events.all = () => [...PE.Events.DO, ...Object.entries(PE.Events.STEPS).map(([k, q]) => [k, String(q.words || k)])];
// clean(M, s): a module step's settings made whole from its fields.
PE.Events.clean = (M, s) => { const q = {do: s.do}; for (const f of M.fields || []) { const v = s[f.k];
  if (f.type === 'number') { const lo = Number.isFinite(f.min) ? f.min : -1e6, hi = Number.isFinite(f.max) ? f.max : 1e6; q[f.k] = Number.isFinite(+v) && v !== '' && v != null ? Math.max(lo, Math.min(hi, Math.round(+v))) : Number.isFinite(f.plain) ? f.plain : lo > 0 ? lo : 0; }
  else if (f.type === 'pick') { const l = f.list ? f.list() : []; q[f.k] = l.some(e => e[0] === v) ? v : l.some(e => e[0] === f.plain) ? f.plain : l[0] ? l[0][0] : ''; }
  else if (/^(switch|count|item)$/.test(f.type)) q[f.k] = typeof v === 'string' && /^\w{1,12}$/.test(v) ? v : '';
  else q[f.k] = String(typeof v === 'string' ? v : f.plain || '').slice(0, f.max || 60); } return q; };
// The checks: the engine's own, and those modules add (PE.Events.CHECKS.<author>_<name> = {words: 'Only if ...', n: true if it asks how much, key: 'switch', 'count' or 'item' if it asks which,
// test(host, check): true or false}; check is {is, key, n}). IF is all of them, as [id, words]; counts(is): does it ask how much; keyOf(is): 's', 'n', 'i' or '': what it asks which of.
PE.Events.CHECKS = {};
PE.Events.BASE_IF = [['always', 'Always'], ['on', 'Only if a switch is on'], ['off', 'Only if a switch is off'], ['atleast', 'Only if a number is at least'], ['below', 'Only if a number is below'], ['has', 'Only if the player has an item'], ['hasnt', 'Only if the player has no such item'], ['cash', 'Only if the player has at least this much money'], ['cashbelow', 'Only if the player has less than this much money']];
Object.defineProperty(PE.Events, 'IF', {get: () => [...PE.Events.BASE_IF, ...Object.entries(PE.Events.CHECKS).map(([k, c]) => [k, String(c.words || k)])]});
PE.Events.counts = is => /^(atleast|below|cash|cashbelow)$/.test(is) || !!(Object.hasOwn(PE.Events.CHECKS, is) && PE.Events.CHECKS[is].n);
PE.Events.keyOf = is => /^(on|off)$/.test(is) ? 's' : /^(atleast|below)$/.test(is) ? 'n' : /^(has|hasnt)$/.test(is) ? 'i' : Object.hasOwn(PE.Events.CHECKS, is) ? ({switch: 's', count: 'n', item: 'i'})[PE.Events.CHECKS[is].key] || '' : '';
PE.Events.read = o => {
  const e = o && typeof o === 'object' ? o : {}, c = e.if && typeof e.if === 'object' ? e.if : {}, key = v => typeof v === 'string' && /^\w{1,12}$/.test(v) ? v : '', n = v => Number.isFinite(+v) ? PE.Story.clampN(+v) : 0, text = v => String(typeof v === 'string' ? v : '').slice(0, 300);
  const step = s => { if (s && typeof s === 'object' && Object.hasOwn(PE.Events.STEPS, s.do)) return PE.Events.clean(PE.Events.STEPS[s.do], s); if (!s || typeof s !== 'object' || !PE.Events.DO.some(d => d[0] === s.do)) return null; const q = {do: s.do}; if (/^(say|ask|end)$/.test(s.do)) q.text = text(s.text); if (s.do === 'sound') q.key = key(s.key) || 'clang1'; if (/on|off|add|put|gain|lose/.test(s.do)) q.key = key(s.key); if (s.do === 'say' && typeof s.who === 'string' && s.who.trim()) q.who = s.who.replace(/\s+/g, ' ').trim().slice(0, 20); if (/^(wait|look|walk)$/.test(s.do)) { q.n = Math.max(1, Math.min(30, Math.round(+s.n) || 1)); q.who = String(typeof s.who === 'string' ? s.who : '').replace(/\s+/g, ' ').trim().slice(0, 20); } if (s.do === 'fight') q.who = String(typeof s.who === 'string' ? s.who : '').replace(/\s+/g, ' ').trim().slice(0, 20); if (s.do === 'walk') q.way = ['east', 'west', 'north', 'south'].includes(s.way) ? s.way : 'east';
    if (s.do === 'wait') delete q.who; if (/add|put|give|take|gain|lose|xp|heal/.test(s.do)) q.n = /give|take|gain|lose|xp|heal/.test(s.do) ? Math.max(/gain|lose|xp|heal/.test(s.do) ? 1 : 0, n(s.n)) : n(s.n); return q; };
  const steps = l => Array.isArray(l) ? l.slice(0, 30).map(step).filter(Boolean) : [];
  return {if: {is: PE.Events.IF.some(d => d[0] === c.is) ? c.is : 'always', key: key(c.key), n: n(c.n)}, then: steps(e.then), else: steps(e.else), once: e.once === true};
};
// says(e, list): the event in a line, as the maker's sheet shows it: "If Found the key is off: 2 steps, otherwise 1".
PE.Events.says = (o, list, items) => {
  const e = PE.Events.read(o), l = list || {switches: [], numbers: []}, nm = k => ([...l.switches, ...l.numbers, ...(items || [])].find(q => q.id === k) || {name: 'a missing one'}).name, c = e.if, n = k => `${k} step${k === 1 ? '' : 's'}`;
  const w = c.is === 'always' ? '' : c.is === 'cash' || c.is === 'cashbelow' ? `If you have ${c.is === 'cash' ? 'at least' : 'less than'} $${c.n}: ` : Object.hasOwn(PE.Events.CHECKS, c.is) ? `${String(PE.Events.CHECKS[c.is].words || c.is).replace('Only if', 'If')}${PE.Events.counts(c.is) ? ' ' + c.n : ''}: ` : c.is === 'has' || c.is === 'hasnt' ? `If you ${c.is === 'has' ? 'have' : "don't have"} ${nm(c.key)}: ` : c.is === 'on' || c.is === 'off' ? `If ${nm(c.key)} is ${c.is}: ` : `If ${nm(c.key)} is ${c.is === 'atleast' ? 'at least' : 'below'} ${c.n}: `;
  return w + (e.then.length ? n(e.then.length) : 'nothing') + (c.is !== 'always' ? `, otherwise ${e.else.length ? n(e.else.length) : 'nothing'}` : '') + (e.once ? ', once' : '');
};
// EventEdit: a sheet over the screen, drawn again after each change. Every step is a row: what it does, its words or the switch or number it is about, the amount, Up and Delete.
PE.EventEdit = ({event, list, story, items, itemEdit, done, quiet}) => {
  let E = PE.Events.read(event), L = PE.Story.read(list); const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'eventP'; document.body.append(p);
  const pick = (l, v, f, label) => { const i = el('select'); i.setAttribute('aria-label', label); l.forEach(([k, w]) => { const o = el('option', '', w); o.value = k; o.selected = k === v; i.append(o); }); i.onchange = () => f(i.value); return i; };
  const num = (v, f, label) => { const i = el('input'); i.type = 'number'; i.inputMode = 'numeric'; i.step = 1; i.value = v; i.setAttribute('aria-label', label); i.onchange = () => f(Number.isFinite(+i.value) && i.value !== '' ? PE.Story.clampN(+i.value) : 0); return i; };
  const I = () => PE.Items && PE.Items.read(typeof items === 'function' ? items() : items || PE.Items.example()) || [], of = kind => kind === 's' ? L.switches : kind === 'n' ? L.numbers : kind === 'snd' ? (PE.Sound && PE.Sound.all ? PE.Sound.all(PE.Sound.current) : []) : I();
  const keys = kind => { const l = of(kind); return l.length ? l.map(q => [q.id, q.name]) : [['', kind === 's' ? 'No switches yet' : kind === 'n' ? 'No numbers yet' : 'No items yet']]; };
  const first = kind => of(kind)[0]?.id || '', kindOf = d => /^(add|put)$/.test(d) ? 'n' : /^(gain|lose)$/.test(d) ? 'i' : d === 'sound' ? 'snd' : PE.Events.keyOf(d);
  function steps(title, l, s) {
    s.append(el('p', 'syshead', title)); if (!l.length) s.append(el('p', 'hint', 'Nothing.'));
    l.forEach((q, i) => {
      const r = el('div', 'setting step'), w = el('div', 'two'), kind = kindOf(q.do);
      r.append(pick(quiet ? PE.Events.all().filter(d => !/^(say|ask|wait|fade|walk|look|end)$/.test(d[0])) : PE.Events.all(), q.do, v => { l[i] = PE.Events.read({then: [{do: v, text: q.text || '', key: first(kindOf(v)), n: q.n || 1}]}).then[0]; draw(); }, `${title}, step ${i + 1}`));
      const M = Object.hasOwn(PE.Events.STEPS, q.do) && PE.Events.STEPS[q.do];   // a module's step: a box for each of its fields
      if (M) for (const f of M.fields || []) { const label = `${title}, step ${i + 1}: ${f.t || f.k}`; if (f.type === 'number') w.append(num(q[f.k], v => { q[f.k] = PE.Events.clean(M, {...q, [f.k]: v})[f.k]; }, label));
        else if (f.type === 'pick') w.append(pick(f.list ? f.list() : [], q[f.k], v => { q[f.k] = v; }, label)); else if (/^(switch|count|item)$/.test(f.type)) { const k = {switch: 's', count: 'n', item: 'i'}[f.type]; if (!q[f.k]) q[f.k] = first(k); w.append(pick(keys(k), q[f.k], v => { q[f.k] = v; }, label)); }
        else { const t = el('input'); t.type = 'text'; t.maxLength = f.max || 60; t.value = q[f.k] || ''; t.placeholder = f.t || ''; t.setAttribute('aria-label', label); t.onchange = () => { q[f.k] = t.value.slice(0, f.max || 60); }; w.append(t); } }
      if (/^(say|ask|end)$/.test(q.do)) { const t = el('input'); t.type = 'text'; t.maxLength = 300; t.value = q.text; t.placeholder = q.do === 'say' ? 'What is said' : q.do === 'end' ? 'The ending\'s words' : 'The question'; t.setAttribute('aria-label', `${title}, step ${i + 1}: words`); t.onchange = () => { q.text = t.value.slice(0, 300); }; w.append(t); }
      if (kind) w.append(pick(keys(kind), q.key, v => { q.key = v; }, `${title}, step ${i + 1}: which`));
      if (q.do === 'sound' && PE.Sound && PE.Sound.play) w.append(button('Play', () => PE.Sound.play(PE.Sound.find(PE.Sound.current, q.key), {volume: PE.Sound.current ? PE.Sound.current.volume : 80})));
      if (/^(walk|look|fight)$/.test(q.do) || q.do === 'say' && !quiet) { const t = el('input'); t.type = 'text'; t.maxLength = 20; t.value = q.who || ''; t.placeholder = q.do === 'say' ? 'Who says it (blank: the last one who moved)' : q.do === 'fight' ? 'The enemy\'s name' : 'You, or a person\'s name'; t.setAttribute('aria-label', `${title}, step ${i + 1}: who`); t.onchange = () => { q.who = t.value.trim().slice(0, 20); if (q.do === 'say' && !q.who) delete q.who; }; w.append(t); }
      if (q.do === 'walk') w.append(pick([['east', 'East'], ['west', 'West'], ['north', 'North'], ['south', 'South']], q.way, v => { q.way = v; }, `${title}, step ${i + 1}: which way`));
      if (/^(wait|walk|look)$/.test(q.do)) w.append(num(q.n, v => { q.n = Math.max(1, Math.min(30, v)); }, `${title}, step ${i + 1}: ${q.do === 'walk' ? 'how far' : 'seconds'}`));
      if (!M && /add|put|give|take|gain|lose|xp|heal/.test(q.do)) w.append(num(q.n, v => { q.n = /give|take/.test(q.do) ? Math.max(0, v) : /gain|lose|xp|heal/.test(q.do) ? Math.max(1, v) : v; }, `${title}, step ${i + 1}: how many`));
      if (i) w.append(button('Up', () => { [l[i - 1], l[i]] = [l[i], l[i - 1]]; draw(); }));
      w.append(button('Delete', () => { l.splice(i, 1); draw(); })); r.append(w); s.append(r);
    });
    if (l.length < 30) { const a = button('Add a step', () => { l.push(quiet ? {do: 'on', key: first('s')} : {do: 'say', text: ''}); draw(); }); a.dataset.add = title === 'Then' ? 'then' : 'else'; s.append(a); }
  }
  function draw() {
    const y = p.firstChild ? p.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', quiet ? 'Before the line' : 'What happens'), button('Done', () => { p.remove(); done(PE.Events.read(E)); }, 'pb go')); s.append(head);
    if (quiet) { s.append(el('p', 'hint', 'These happen just before the line is said, in order: for example, the keeper turns Met the keeper on and adds 1 to Talks with the keeper, so the line can say {Talks with the keeper}.')); steps('Then', E.then, s);
      if (story) s.append(button('Switches and numbers', () => story(l => { L = PE.Story.read(l); draw(); }))); if (itemEdit) s.append(button('Items', () => itemEdit(l => { items = l; draw(); }))); p.replaceChildren(s); s.scrollTop = y; return; }
    s.append(el('p', 'hint', 'An event checks the story, then does its steps in order. For example, a chest: only if the switch Found the key is off, it turns Found the key on and says "A key!"; otherwise it says "Empty." Steps after something is said wait until the player has read it. Words can show where a switch or number stands, or how many of an item you carry: write its name in braces, like {Talks with the keeper}. Steps can also give or take an item, and Only if can ask whether you have one.'));
    const c = el('div', 'setting'), cw = el('div', 'two'); c.append(el('span', '', 'When')); cw.append(pick(PE.Events.IF, E.if.is, v => { E.if.is = v; const k = kindOf(v); E.if.key = !k ? '' : of(k).some(q => q.id === E.if.key) ? E.if.key : first(k); draw(); }, 'Only if'));
    if (E.if.is !== 'always') cw.append(pick(keys(kindOf(E.if.is)), E.if.key, v => { E.if.key = v; }, 'Only if: which'));
    if (PE.Events.counts(E.if.is)) cw.append(num(E.if.n, v => { E.if.n = v; }, 'Only if: how much'));
    c.append(cw); s.append(c);
    steps('Then', E.then, s); if (E.if.is !== 'always') steps('Otherwise', E.else, s);
    const o = el('div', 'setting'), ow = el('div', 'two'); o.append(el('span', '', 'Only once')); for (const [v, t] of [[true, 'Yes'], [false, 'No']]) { const b = button(t, () => { E.once = v; draw(); }, 'pb' + (E.once === v ? ' on' : '')); b.setAttribute('aria-pressed', E.once === v); b.setAttribute('aria-label', `Only once: ${t.toLowerCase()}`); ow.append(b); } o.append(ow); s.append(o);
    if (story) s.append(button('Switches and numbers', () => story(l => { L = PE.Story.read(l); draw(); })));
    if (itemEdit) s.append(button('Items', () => itemEdit(l => { items = l; draw(); })));
    p.replaceChildren(s); s.scrollTop = y;
  }
  draw(); return {el: p, close: () => p.remove()};
};
