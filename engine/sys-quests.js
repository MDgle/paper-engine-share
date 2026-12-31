// PAPER ENGINE, sys-quests: quests (engine/quests.js) as a system, under Story in the Systems menu, with a journal: a book button beside the backpack (or the compass), which opens what you are out
// to do, each step ticked once done. A new quest, a step done and a quest done are said at the top of the screen. The maker lists them with Quests (craft).
// The list comes from the world (host.level.quests) or, in the Test environment, from host.questList; with none, the example (PE.Quests.example). Its tests start the journal over.
// PART needs: systems quests; is: Quests and journal
PE.SYS.quests = {BOOK: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z" fill="currentColor"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5A2.5 2.5 0 0 1 4 21.5z" fill="currentColor" opacity=".55"/><path d="M8.5 7h8M8.5 10.5h6" stroke="rgba(8,8,22,.7)" stroke-width="1.5" stroke-linecap="round"/></svg>',
  example: "The keeper's gate starts once you have met the keeper: find the key in the chest, then talk to the keeper again, and the journal ticks each step off. Turn this on and you start with that quest and a small one; try them at the Story sign in the Test environment, then make your own.", section: 'story', name: 'Quests and journal', says: 'What the player is out to do, in a journal', craft: [['Quests', 'list']], make(host, {panel, el, note}) {
  const Q = PE.Quests(host), b = document.createElement('button'); b.id = 'journalB'; b.setAttribute('aria-label', 'Journal'); b.innerHTML = PE.SYS.quests.BOOK; document.body.append(b);
  const p = panel('journalP', 'Journal', body => {
    const l = Q.shown(); if (!l.length) { body.append(el('p', 'hint', 'Nothing yet.')); return; }
    for (const q of l) { const d = Q.done(q); body.append(el('h3', d ? 'done' : '', d ? `${q.name} (done)` : q.name)); const u = el('ul'); q.steps.forEach((s, i) => { const r = el('li', Q.stepDone(q, i) ? 'done' : ''); r.append(el('span', '', (Q.stepDone(q, i) ? '✓ ' : '○ ') + (s.text || 'A step'))); u.append(r); }); body.append(u); }
  }); b.onclick = p.open;
  // beside(): the book stands left of the backpack, or of the compass when there is no backpack, level with it.
  let was = '', t = 0; const beside = () => { const m = document.getElementById('me'), c = document.getElementById('comp'), r = [m, c].map(e => e && !e.hidden ? e.getBoundingClientRect() : null).find(q => q && q.width), at = r ? `${r.top + (r.height - 48) / 2}px|${innerWidth - r.left + 8}px` : '';
    if (at === was) return; was = at; const [top, right] = at.split('|'); Object.assign(b.style, r ? {top, right, left: 'auto'} : {top: '', right: '', left: ''}); };
  return {hud(dt) { beside(); if ((t -= dt || 0) > 0) return; t = .25; const said = Q.look(); if (said.length) { note(said.join('. ')); if (host.sfx) host.sfx('quest'); } },
    get tests() { return [['Start the journal over', () => { Q.reset(); note('The journal starts over'); }]]; }, remove() { p.remove(); b.remove(); }};
}};
