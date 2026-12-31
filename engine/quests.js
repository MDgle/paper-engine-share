// PAPER ENGINE, quests: what the player is out to do, written by the maker with no code (roadmap step 7), and shown in a journal (engine/sys-quests.js).
// A quest starts once its start check holds (an event's check: always, a switch, a number, an item), and is a list of steps, each done once its own check holds. A step done stays done, even if what
// made it so changes later (eating the apple doesn't undo picking it up); the quest is done when every step is. Nothing in a quest changes the story: switches, numbers and items, set by events and
// conversations, move it along, so a quest is only ever a way of looking at them.
// A world's list: level.quests (the Test environment's host.questList): [{id, name, note, start: a check, steps: [{text, done: a check}]}]. Kept by the game: {quest's id: [its done steps' indexes]}.
// PE.Quests.read(list), PE.Quests.example(): the ready-made list (the keeper's gate, a count of talks; Claude's placeholders). PE.Quests(host) gives host.quests: {list, look(): what changed since last
// looked: [[words]] and keeps it, started(q), done(q), stepDone(q, i), shown(): the started quests, those not done first, define(list), reset()}. PE.QuestEdit({list, story(), items(), storyEdit, itemEdit,
// done(list)}): the maker's list.
// PART needs: base events; is: Quests
PE.Quests = host => {
  if (host.quests) return host.quests;
  const E = PE.Events(host), keep = host.keep; let L = PE.Quests.read(host.level && host.level.quests || host.questList || PE.Quests.example()), got = {};
  const start = () => { const k = !host.making && keep && keep.get('quests', null) || {}; got = {}; for (const q of L) if (Array.isArray(k[q.id])) got[q.id] = k[q.id].filter(i => Number.isInteger(i) && i >= 0 && i < q.steps.length); };
  const save = () => { if (!host.making && keep) keep.set('quests', got); }, holds = c => E.ok({if: c});
  const api = {
    get list() { return L; },
    started: q => !!got[q.id] || holds(q.start), stepDone: (q, i) => !!(got[q.id] && got[q.id].includes(i)), done: q => q.steps.length > 0 && q.steps.every((s, i) => api.stepDone(q, i)),
    // look(): steps whose checks now hold are kept as done; what is new is said back, a started quest, a step, a finished quest.
    look() {
      const said = []; let changed = false;
      for (const q of L) { const was = got[q.id], before = !!was && api.done(q); if (!was && !holds(q.start)) continue; if (!was) { got[q.id] = []; changed = true; said.push('New quest: ' + q.name); }
        q.steps.forEach((s, i) => { if (!got[q.id].includes(i) && holds(s.done)) { got[q.id].push(i); changed = true; if (!api.done(q)) said.push(s.text ? 'Done: ' + s.text : 'A step is done'); } });
        if (!before && api.done(q)) said.push('Quest done: ' + q.name); }
      if (changed) save(); return said;
    },
    shown: () => L.filter(q => got[q.id]).sort((a, b) => api.done(a) - api.done(b)),
    define(o) { L = PE.Quests.read(o); const was = got; got = {}; for (const q of L) if (was[q.id]) got[q.id] = was[q.id].filter(i => i < q.steps.length); save(); },
    reset() { got = {}; if (keep && !host.making) keep.set('quests', null); }
  };
  start(); return host.quests = api;
};
PE.Quests.MAX = 30;
// read(list): a world's quests made whole: ids kept (q1, q2 ...), words cut to size, checks read as an event's are; a quest has at most 12 steps.
PE.Quests.read = o => {
  const cond = c => PE.Events.read({if: c}).if, words = (v, n) => String(typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim().slice(0, n), seen = new Set();
  return (Array.isArray(o) ? o : []).filter(q => q && typeof q === 'object').slice(0, PE.Quests.MAX).map((q, i) => ({id: typeof q.id === 'string' && /^\w{1,12}$/.test(q.id) ? q.id : 'q' + (i + 1), name: words(q.name, 40) || 'Quest ' + (i + 1),
    ...(words(q.note, 140) ? {note: words(q.note, 140)} : {}), start: cond(q.start), steps: (Array.isArray(q.steps) ? q.steps : []).filter(s => s && typeof s === 'object').slice(0, 12).map(s => ({text: words(s.text, 80), done: cond(s.done)}))}))
    .filter(q => !seen.has(q.id) && seen.add(q.id));
};
// example(): by the story's and the items' example ids (s1 Found the key, s2 Met the keeper, n1 Talks with the keeper, i2 Apple).
PE.Quests.example = () => PE.Quests.read([
  {id: 'q1', name: "The keeper's gate", note: 'Starts once you have met the keeper. Each step is done when a switch or number says so.', start: {is: 'on', key: 's2'}, steps: [{text: 'Find the key in the chest', done: {is: 'on', key: 's1'}}, {text: 'Talk to the keeper again', done: {is: 'atleast', key: 'n1', n: 2}}]},
  {id: 'q2', name: 'A snack', note: 'Starts at once. Picking the Apple up does it, and eating it later does not undo it.', start: {is: 'always'}, steps: [{text: 'Pick up the Apple', done: {is: 'has', key: 'i2'}}]}]);
// QuestEdit({list, story, items, storyEdit, itemEdit, done}): each quest its name, what it is for, when it starts, its steps (words, and the check that does each), Up and Delete.
PE.QuestEdit = ({list, story, items, storyEdit, itemEdit, done}) => {
  const L = PE.Quests.read(list), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'questP'; document.body.append(p); const St = () => PE.Story.read(story && story() || PE.Story.example()), It = () => PE.Items && PE.Items.read(items && items() || PE.Items.example()) || [];
  const pick = (l, v, f, label) => { const i = el('select'); i.setAttribute('aria-label', label); l.forEach(([k, w]) => { const o = el('option', '', w); o.value = k; o.selected = k === v; i.append(o); }); i.onchange = () => f(i.value); return i; };
  // check(c, words for always, label): a check's pick and which; again() draws the sheet anew when the kind changes.
  function check(c, always, label) {
    const w = el('div', 'two'), kindOf = d => /^(on|off)$/.test(d) ? St().switches : /^(atleast|below)$/.test(d) ? St().numbers : /^(has|hasnt)$/.test(d) ? It() : null;
    w.append(pick(PE.Events.IF.map(([k, t]) => [k, k === 'always' ? always : t.replace('Only if ', 'When ')]), c.is, v => { c.is = v; const l = kindOf(v); c.key = l ? (l.some(q => q.id === c.key) ? c.key : l[0]?.id || '') : ''; draw(); }, label));
    const l = kindOf(c.is); if (l) w.append(pick(l.length ? l.map(q => [q.id, q.name]) : [['', 'None yet']], c.key, v => { c.key = v; }, label + ': which'));
    if (/atleast|below/.test(c.is)) { const n = el('input'); n.type = 'number'; n.step = 1; n.value = c.n; n.setAttribute('aria-label', label + ': how much'); n.onchange = () => { c.n = Number.isFinite(+n.value) ? PE.Story.clampN(+n.value) : 0; }; w.append(n); }
    return w;
  }
  function draw() {
    const y = p.firstChild ? p.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', 'Quests'), button('Done', () => { p.remove(); done(PE.Quests.read(L)); }, 'pb go')); s.append(head);
    s.append(el('p', 'hint', "What the player is out to do, shown in the journal. For example, The keeper's gate starts once Met the keeper is on; its first step is done when Found the key turns on, its second when Talks with the keeper reaches 2. Steps are done by switches, numbers and items, which events and conversations change. Try it at the Story sign in the Test environment."));
    if (!L.length) s.append(el('p', 'hint', 'None yet.'));
    L.forEach((q, i) => {
      const r = el('div', 'setting story'), n = el('input'); n.type = 'text'; n.maxLength = 40; n.value = q.name; n.id = 'quest-' + q.id; n.setAttribute('aria-label', 'Quest name'); n.onchange = () => { q.name = n.value.replace(/\s+/g, ' ').trim().slice(0, 40) || q.name; n.value = q.name; };
      const d = el('input'); d.type = 'text'; d.maxLength = 140; d.value = q.note || ''; d.placeholder = 'What it is for'; d.className = 'note'; d.setAttribute('aria-label', `What ${q.name} is for`); d.onchange = () => { const v = d.value.replace(/\s+/g, ' ').trim().slice(0, 140); if (v) q.note = v; else delete q.note; };
      r.append(n, d, el('small', 'label', 'Starts'), check(q.start, 'At once', `${q.name}: starts`));
      q.steps.forEach((t, k) => { const a = el('div', 'answer'), x = el('input'); x.type = 'text'; x.maxLength = 80; x.value = t.text; x.placeholder = 'What to do'; x.setAttribute('aria-label', `${q.name}, step ${k + 1}`); x.onchange = () => { t.text = x.value.replace(/\s+/g, ' ').trim().slice(0, 80); };
        const w = el('div', 'two'); if (k) w.append(button('Up', () => { [q.steps[k - 1], q.steps[k]] = [q.steps[k], q.steps[k - 1]]; draw(); })); w.append(button('Delete', () => { q.steps.splice(k, 1); draw(); }));
        a.append(x, el('small', '', 'Done'), check(t.done, 'At once', `${q.name}, step ${k + 1}: done`), w); r.append(a); });
      if (q.steps.length < 12) { const a = button('Add a step', () => { q.steps.push({text: '', done: {is: 'on', key: St().switches[0]?.id || '', n: 0}}); draw(); }); a.dataset.add = 'step'; r.append(a); }
      const w = el('div', 'two'); if (i) w.append(button('Up', () => { [L[i - 1], L[i]] = [L[i], L[i - 1]]; draw(); }));
      const x = button('Delete quest', () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Sure?'; return; } L.splice(i, 1); draw(); }); x.setAttribute('aria-label', `Delete ${q.name}`); w.append(x); r.append(w); s.append(r);
    });
    if (L.length < PE.Quests.MAX) { const a = button('Add a quest', () => { let k = 1; while (L.some(q => q.id === 'q' + k)) k++; L.push({id: 'q' + k, name: 'Quest ' + k, start: {is: 'always', key: '', n: 0}, steps: []}); draw(); }); a.dataset.add = 'quest'; s.append(a); }
    if (storyEdit) s.append(button('Switches and numbers', () => storyEdit(() => draw()))); if (itemEdit) s.append(button('Items', () => itemEdit(() => draw())));
    p.replaceChildren(s); s.scrollTop = y;
  }
  draw(); return {el: p, close: () => p.remove()};
};
