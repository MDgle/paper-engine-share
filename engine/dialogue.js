// PAPER ENGINE, dialogue: conversations the maker writes, with no code (roadmap step 6). A conversation is a few lines; each line is said, may first change the story (its steps,
// engine/events.js), and then offers the player answers, each shown only if its own check holds, or goes on to a next line, or ends. Where it starts is the first opening whose check holds, else its first line.
// A conversation: {id, name, note, open: [{if, to}], lines: [{id, say, steps: [step], answers: [{text, if, steps: [step], to}], next}]}. if is an event's check ({is, key, n}); to and next are a line's id, or '' to end.
// A world's list is level.talks (the Test environment's host.talkList); a placed person can hold one (engine/kind-person.js, Talks: a conversation). The words of a line can show a switch, a number or an
// item in braces, as an event's can. PE.Dialogue.read(list), PE.Dialogue.example(): the ready-made list (the keeper; Claude's placeholders). PE.Dialogue(host) gives host.dialogue: {list, find(key),
// run(talk or its id or name, at, name): it starts, over at (who says it), name: who talks; tick(): goes on once a bubble is read}. PE.TalkEdit({list, story(), items(), storyEdit(after), itemEdit(after),
// done(list)}): the maker's list, each conversation opening its own sheet of lines; story and items give the lists to pick from, storyEdit and itemEdit open them to change.
// PART needs: base talk events; is: Conversations
PE.Dialogue = host => {
  if (host.dialogue) return host.dialogue;
  const E = PE.Events(host); let L = PE.Dialogue.read(host.level && host.level.talks || host.talkList || PE.Dialogue.example());
  const find = key => { const k = String(key || ''); return L.find(q => q.id === k) || L.find(q => q.name.toLowerCase() === k.trim().toLowerCase()) || null; };
  // line(c, id, at, name): one line: its steps, its words (all but the last page said first), then its answers, its next line, or the end.
  function line(c, id, at, name) {
    const l = c.lines.find(q => q.id === id); if (!l) { host.talk.end && host.talk.end(); return; }
    if (!E.steps(l.steps, at, name)) return;
    const pages = E.fill(l.say).split('\n').map(s => s.trim()).filter(Boolean), last = pages.pop() || '…', ans = l.answers.filter(a => E.ok({if: a.if}));
    const after = () => { if (ans.length) host.talk.ask(at, last, ans.map(a => [E.fill(a.text) || '…', () => { if (E.steps(a.steps, at, name) && a.to) line(c, a.to, at, name); }])); else { host.talk.say(at, name, last); if (l.next) E.later(() => line(c, l.next, at, name)); } };
    if (pages.length) { host.talk.say(at, name, pages.join('\n')); E.later(after); } else after();
  }
  return host.dialogue = {
    get list() { return L; }, find,
    run(key, at, name = '') { const c = typeof key === 'object' && key ? PE.Dialogue.read([key])[0] : find(key); if (!c || !c.lines.length) return false; const o = c.open.find(q => E.ok({if: q.if}) && c.lines.some(l => l.id === q.to)); line(c, o ? o.to : c.lines[0].id, at, name); return true; },
    tick: () => E.tick(),
    define(o) { L = PE.Dialogue.read(o); }
  };
};
PE.Dialogue.MAX = 30;
// read(list): a world's conversations made whole: ids kept (c1, c2 ...; a line's l1, l2 ...), words cut to size, checks and steps read as an event's are.
PE.Dialogue.read = o => {
  const id = (v, p, i) => typeof v === 'string' && /^\w{1,12}$/.test(v) ? v : p + (i + 1), ref = v => typeof v === 'string' && /^\w{1,12}$/.test(v) ? v : '', words = (v, n) => String(typeof v === 'string' ? v : '').slice(0, n);
  const cond = c => PE.Events.read({if: c}).if, steps = l => PE.Events.read({then: l}).then.filter(s => !/^(say|ask)$/.test(s.do)), seen = new Set();
  return (Array.isArray(o) ? o : []).filter(c => c && typeof c === 'object').slice(0, PE.Dialogue.MAX).map((c, i) => {
    const ls = new Set(), lines = (Array.isArray(c.lines) ? c.lines : []).filter(l => l && typeof l === 'object').slice(0, 40).map((l, j) => ({id: id(l.id, 'l', j), say: words(l.say, 400),
      steps: steps(l.steps), answers: (Array.isArray(l.answers) ? l.answers : []).filter(a => a && typeof a === 'object').slice(0, 6).map(a => ({text: words(a.text, 80), if: cond(a.if), steps: steps(a.steps), to: ref(a.to)})), next: ref(l.next)}))
      .filter(l => !ls.has(l.id) && ls.add(l.id));
    const fix = v => ls.has(v) ? v : ''; for (const l of lines) { l.next = fix(l.next); for (const a of l.answers) a.to = fix(a.to); }
    const name = words(c.name, 30).replace(/\s+/g, ' ').trim() || 'Conversation ' + (i + 1);
    return {id: id(c.id, 'c', i), name, ...(typeof c.note === 'string' && c.note.trim() ? {note: c.note.replace(/\s+/g, ' ').trim().slice(0, 140)} : {}),
      open: (Array.isArray(c.open) ? c.open : []).filter(q => q && typeof q === 'object').slice(0, 6).map(q => ({if: cond(q.if), to: fix(ref(q.to))})).filter(q => q.to), lines};
  }).filter(c => !seen.has(c.id) && seen.add(c.id));
};
// example(): the keeper's conversation, by the story's and the items' example ids (s2 Met the keeper, n1 Talks with the keeper, i1 Brass key), and a blank one to start from.
PE.Dialogue.example = () => PE.Dialogue.read([
  {id: 'c1', name: 'The keeper', note: 'Meeting the keeper for the first time is different from coming back. An answer shows only if you have the Brass key.', open: [{if: {is: 'on', key: 's2'}, to: 'l2'}], lines: [
    {id: 'l1', say: 'Hello, stranger.\nI keep the gate.', steps: [{do: 'on', key: 's2'}, {do: 'add', key: 'n1', n: 1}], answers: [{text: 'Where is the key?', to: 'l3'}, {text: 'I have the key.', if: {is: 'has', key: 'i1'}, to: 'l4'}, {text: 'Goodbye.'}]},
    {id: 'l2', say: 'Back again, friend. That makes {Talks with the keeper} talks.', steps: [{do: 'add', key: 'n1', n: 1}], answers: [{text: 'Where is the key?', to: 'l3'}, {text: 'I have the key.', if: {is: 'has', key: 'i1'}, to: 'l4'}, {text: 'Goodbye.'}]},
    {id: 'l3', say: 'In the chest by the Story sign.'},
    {id: 'l4', say: 'Then the gate is yours. Off you go.'}]},
  {id: 'c2', name: 'Blank', note: 'One line and nothing else, to fill in.', lines: [{id: 'l1', say: 'Hello.'}]}]);
// TalkEdit({list, story, items, done}): the maker's list of conversations, each with its name, what it is for, Change (its lines), Up and Delete, and Add a conversation (a blank one).
PE.TalkEdit = ({list, story, items, storyEdit, itemEdit, done}) => {
  const L = PE.Dialogue.read(list), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'talkP'; document.body.append(p); const next = (l, pre) => { let i = 1; while (l.some(q => q.id === pre + i)) i++; return pre + i; }, St = () => PE.Story.read(story && story() || PE.Story.example()), It = () => PE.Items && PE.Items.read(items && items() || PE.Items.example()) || [];
  const pick = (l, v, f, label) => { const i = el('select'); i.setAttribute('aria-label', label); l.forEach(([k, w]) => { const o = el('option', '', w); o.value = k; o.selected = k === v; i.append(o); }); i.onchange = () => f(i.value); return i; };
  // check(c, f, label): a check's pick (always, a switch, a number, an item) and which; changes go to f.
  function check(c, label, again) {
    const w = el('div', 'two'), kindOf = d => /^(on|off)$/.test(d) ? St().switches : /^(atleast|below)$/.test(d) ? St().numbers : /^(has|hasnt)$/.test(d) ? It() : null;
    w.append(pick(PE.Events.IF.map(([k, t]) => [k, k === 'always' ? 'Always' : t.replace('Only if ', 'If ')]), c.is, v => { c.is = v; const l = kindOf(v); c.key = l ? (l.some(q => q.id === c.key) ? c.key : l[0]?.id || '') : ''; again(); }, label));
    const l = kindOf(c.is); if (l) w.append(pick(l.length ? l.map(q => [q.id, q.name]) : [['', 'None yet']], c.key, v => { c.key = v; }, label + ': which'));
    if (/atleast|below/.test(c.is)) { const n = el('input'); n.type = 'number'; n.step = 1; n.value = c.n; n.setAttribute('aria-label', label + ': how much'); n.onchange = () => { c.n = Number.isFinite(+n.value) ? PE.Story.clampN(+n.value) : 0; }; w.append(n); }
    return w;
  }
  const stepsSay = l => l.length ? PE.Events.says({then: l}, St(), It()) : 'Nothing first';
  const editSteps = (l, set) => PE.EventEdit({event: {then: l}, list: St(), story: null, items: It, quiet: true, done: e => set(e.then)});
  // lines(c): one conversation's sheet, over the list: where it starts, and each line.
  function lines(c, back) {
    const q = el('div', 'panel'); q.id = 'linesP'; document.body.append(q);
    const to = (v, f, label) => pick([['', 'End'], ...c.lines.map(l => [l.id, 'Line ' + l.id.slice(1) + ': ' + (l.say.split('\n')[0].slice(0, 24) || '…')])], v, f, label);
    function draw() {
      const y = q.firstChild ? q.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', c.name), button('Done', () => { q.remove(); back(); }, 'pb go')); s.append(head);
      s.append(el('p', 'hint', 'Each line is said, then offers answers or goes on. For example, the keeper\'s first line turns Met the keeper on, says hello, and offers "Where is the key?" (to line 3), "I have the key." (only if you have the Brass key, to line 4) and "Goodbye." (the end). Words can show a switch, number or item in braces, like {Talks with the keeper}.'));
      s.append(el('p', 'syshead', 'Starts at'));
      c.open.forEach((o, i) => { const r = el('div', 'setting step'); r.append(check(o.if, `Start ${i + 1}`, draw)); const w = el('div', 'two'); w.append(el('small', '', 'then start at'), pick(c.lines.map(l => [l.id, 'Line ' + l.id.slice(1)]), o.to, v => { o.to = v; }, `Start ${i + 1}: line`), button('Delete', () => { c.open.splice(i, 1); draw(); })); r.append(w); s.append(r); });
      s.append(el('p', 'hint', c.open.length ? 'Otherwise it starts at the first line.' : 'It starts at the first line.'));
      if (c.lines.length && c.open.length < 6) { const a = button('Add a start', () => { c.open.push({if: {is: 'on', key: St().switches[0]?.id || '', n: 0}, to: c.lines[0].id}); draw(); }); a.dataset.add = 'open'; s.append(a); }
      c.lines.forEach((l, i) => {
        s.append(el('p', 'syshead', 'Line ' + l.id.slice(1))); const r = el('div', 'setting story'), t = el('textarea'); t.rows = 2; t.maxLength = 400; t.value = l.say; t.id = 'line-' + l.id; t.setAttribute('aria-label', `Line ${l.id.slice(1)}: words`); t.placeholder = 'What is said (a new line is a new page)'; t.onchange = () => { l.say = t.value.slice(0, 400); };
        const st = el('div', 'two'); st.append(el('small', '', stepsSay(l.steps)), button('First', () => editSteps(l.steps, v => { l.steps = v; draw(); })));
        r.append(t, st);
        l.answers.forEach((a, k) => { const ar = el('div', 'answer'), at = el('input'); at.type = 'text'; at.maxLength = 80; at.value = a.text; at.placeholder = 'Answer'; at.setAttribute('aria-label', `Line ${l.id.slice(1)}, answer ${k + 1}`); at.onchange = () => { a.text = at.value.slice(0, 80); };
          const w = el('div', 'two'); w.append(el('small', '', 'goes to'), to(a.to, v => { a.to = v; }, `Line ${l.id.slice(1)}, answer ${k + 1}: goes to`), button('First', () => editSteps(a.steps, v => { a.steps = v; draw(); })), button('Delete', () => { l.answers.splice(k, 1); draw(); }));
          ar.append(at, check(a.if, `Line ${l.id.slice(1)}, answer ${k + 1}: shown`, draw), w); if (a.steps.length) ar.append(el('small', '', stepsSay(a.steps))); r.append(ar); });
        if (l.answers.length < 6) { const a = button('Add an answer', () => { l.answers.push({text: '', if: {is: 'always', key: '', n: 0}, steps: [], to: ''}); draw(); }); a.dataset.add = 'answer'; r.append(a); }
        if (!l.answers.length) { const w = el('div', 'two'); w.append(el('small', '', 'then'), to(l.next, v => { l.next = v; }, `Line ${l.id.slice(1)}: then`)); r.append(w); }
        const w = el('div', 'two'); if (i) w.append(button('Up', () => { [c.lines[i - 1], c.lines[i]] = [c.lines[i], c.lines[i - 1]]; draw(); }));
        const x = button('Delete line', () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Sure?'; return; } c.lines.splice(i, 1); const L2 = PE.Dialogue.read([c])[0]; Object.assign(c, L2); draw(); }); w.append(x); r.append(w); s.append(r);
      });
      if (c.lines.length < 40) { const a = button('Add a line', () => { const id = next(c.lines, 'l'); c.lines.push({id, say: '', steps: [], answers: [], next: ''}); draw(); const f = q.querySelector('#line-' + id); if (f) f.focus(); }); a.dataset.add = 'line'; s.append(a); }
      if (storyEdit) s.append(button('Switches and numbers', () => storyEdit(() => draw()))); if (itemEdit) s.append(button('Items', () => itemEdit(() => draw())));
      q.replaceChildren(s); s.scrollTop = y;
    }
    draw();
  }
  function draw() {
    const y = p.firstChild ? p.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', 'Conversations'), button('Done', () => { p.remove(); done(PE.Dialogue.read(L)); }, 'pb go')); s.append(head);
    s.append(el('p', 'hint', 'What people say when you talk to them. For example, The keeper greets you differently the second time, counts your talks, and has an answer that shows only if you carry the Brass key. Give a person a conversation in their settings (Talks). Try the keeper at the Story sign in the Test environment.'));
    if (!L.length) s.append(el('p', 'hint', 'None yet.'));
    L.forEach((c, i) => {
      const r = el('div', 'setting story'), n = el('input'); n.type = 'text'; n.maxLength = 30; n.value = c.name; n.id = 'talk-' + c.id; n.setAttribute('aria-label', 'Conversation name'); n.onchange = () => { c.name = n.value.replace(/\s+/g, ' ').trim().slice(0, 30) || c.name; n.value = c.name; };
      const d = el('input'); d.type = 'text'; d.maxLength = 140; d.value = c.note || ''; d.placeholder = 'What it is for'; d.className = 'note'; d.setAttribute('aria-label', `What ${c.name} is for`); d.onchange = () => { const v = d.value.replace(/\s+/g, ' ').trim().slice(0, 140); if (v) c.note = v; else delete c.note; };
      const w = el('div', 'two'); w.append(el('small', '', `${c.lines.length} line${c.lines.length === 1 ? '' : 's'}`), button('Lines', () => lines(c, draw)));
      if (i) w.append(button('Up', () => { [L[i - 1], L[i]] = [L[i], L[i - 1]]; draw(); }));
      const x = button('Delete', () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Sure?'; return; } L.splice(i, 1); draw(); }); x.setAttribute('aria-label', `Delete ${c.name}`); w.append(x);
      r.append(n, d, w); s.append(r);
    });
    if (L.length < PE.Dialogue.MAX) { const a = button('Add a conversation', () => { const id = next(L, 'c'); L.push({id, name: 'Conversation ' + id.slice(1), open: [], lines: [{id: 'l1', say: 'Hello.', steps: [], answers: [], next: ''}]}); draw(); }); a.dataset.add = 'talk'; s.append(a); }
    p.replaceChildren(s); s.scrollTop = y;
  }
  draw(); return {el: p, close: () => p.remove()};
};
