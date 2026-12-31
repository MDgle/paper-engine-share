// PAPER ENGINE, talk: the green A over what A is for, and the bubbles people talk and ask in (engine/cut-talk.js). While a bubble is up you stand still and the joystick is a D-pad: A goes on, or picks the
// answer that is marked; B stops, or is No, the last answer.
// PE.Talk({view, stick, rest}) gives {on, now: who is talking, say(who, name, words): a page for each line of words, ask(who, question, [[words, fn]]), end(), A(), B(), mark(at): the A over it, press(dx, dy), step(n), tick(dt), hud()}.
// who, at: {x, y, z, high: how far over the ground the bubble floats}: over a person's head if high is left out.
// PART needs: base look cut-talk
PE.Talk = ({view, stick, rest}) => {
  const d = document.createElement('div'); d.innerHTML = PE.LOOK.talk + PE.LOOK.ask; const [talk, ask] = d.children; document.body.append(talk, ask); talk.setAttribute('role', 'status');
  const HEAD = 3.4, S = {t: 0, talk: null, line: 0, shown: 0, menu: null, sel: 0, anchor: null}, high = c => (c.high == null ? HEAD : c.high) + (c.y || 0);
  const cut = PE.CutTalk({S, P3: (...p) => view.P(...p), topOf: high, g: view.g, stick, stickRest: rest, size: () => [view.W, view.H]}); let then = 0;
  const end = () => { S.talk = null; S.line = S.shown = 0; S.menu = null; ask.hidden = true; cut.showTalk(); cut.dpadMode(); };
  return {
    get on() { return !!S.talk || S.menu === 'ask'; }, get now() { return S.talk ? S.talk.who : S.menu ? S.anchor : null; }, get marked() { return S.sel; }, get buttons() { return cut.askBtns(); }, end,
    say(who, name, words) { end(); S.talk = {who, name: name || '', lines: String(words).split('\n').map(s => s.trim()).filter(Boolean)}; if (!S.talk.lines.length) return end(); S.anchor = who; try { navigator.vibrate && navigator.vibrate(12); } catch (_) {} cut.showTalk(); cut.dpadMode(); },
    // An answer shuts the question before it does what it does, so that it can ask the next one.
    ask(who, words, list) { end(); S.anchor = who; S.menu = 'ask'; cut.ask(words, list.map(([w, f]) => [w, () => { end(); if (f) f(); }])); cut.dpadMode(); },
    A() { if (S.menu === 'ask') { const b = cut.askBtns()[S.sel]; if (b) b.click(); return; } if (!S.talk) return; const l = S.talk.lines[S.line]; if (S.shown < l.length) S.shown = l.length; else if (S.line + 1 < S.talk.lines.length) { S.line++; S.shown = 0; } else return end(); cut.showTalk(); },
    B() { if (S.menu === 'ask') { const l = cut.askBtns(); if (l.length) l[l.length - 1].click(); } else end(); },
    mark(at) { cut.drawBubble(at); view.g.textAlign = 'left'; view.g.textBaseline = 'alphabetic'; }, press(dx, dy) { cut.dpadPress(cut.dpadDir(dx, dy)); }, step(n) { if (S.menu === 'ask') cut.askSel(S.sel + n); },
    tick(dt) { S.t += dt; cut.dpadTick(dt); if (S.talk) { S.shown = Math.min(S.talk.lines[S.line].length, S.shown + dt * 45); cut.showTalk(); } },
    hud() { cut.place(talk, S.talk && S.talk.who); if (S.menu === 'ask') cut.place(ask); }
  };
};
