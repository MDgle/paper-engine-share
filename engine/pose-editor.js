// PAPER ENGINE, pose-editor: the pose maker's editor, built into any box: the figure posed by dragging its joints, frame by frame, with the frames in between shown after Play ("When you hit play show the list of frames that fill between my created key frames. With the key frames
// highlighted.you can select any of them and edit them makingn them a new key frame"), the old animation's frames beside yours ("the option of seeing tje frames of the old one and adjusting what you want
// or maling everything new"), and toes that point. Used by the pose maker (posemaker/) and the weapon maker (weaponmaker/). The joints and what dragging does are engine/pose-rig.js.
// PE.PoseEditor(box, o) gives {load({frames, old, loops, spin, title, actions}), frames, weapon (set it to change what the figure holds), stop(), redraw()}. o: {weapon, weapons (true: offer what to hold),
// people, onChange(frames)}. frames: [{pose, secs}]; old: the frames of the animation being changed, to look at; loops: it goes round (or plays once and holds its last frame); spin: offer turning the whole
// body (a roll); actions: [[words, fn]], buttons beside the title. Every word, size, colour and default here is a placeholder of Claude's (docs/DESIGN_NOTES.md, the pose maker).
// PART needs: base figure poses people weapon pose-rig
PE.PoseEditor = (box, o = {}) => {
  const Rig = PE.PoseRig, {Figure} = window.FF, people = o.people || PE.People({}), INK = '#1c1a26', STEP = .05, base = PE.Poses.at('stand:0');
  const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, btn = (s, c) => { const b = el('button', c, s); b.type = 'button'; return b; };
  const standing = () => Rig.fromQ({...base, blade: 120, bl: 1}), copy = v => JSON.parse(JSON.stringify(v));
  // ---- The parts of the editor, made once.
  const E = {}, root = el('div', 'pe-ed'); box.append(root);
  E.title = el('div', 'pe-title'); E.name = el('b'); E.title.append(E.name);
  const stage = el('div', 'pe-stage'); E.cv = el('canvas'); E.cv.setAttribute('aria-label', 'The figure: drag its joints to pose it'); E.picked = el('p', 'pe-picked'); E.picked.setAttribute('role', 'status'); stage.append(E.cv, E.picked);
  const tools = el('div', 'pe-tools'); E.ik = btn('IK'); E.many = btn('Pick several'); E.undo = btn('Undo'); E.redo = btn('Redo'); tools.append(E.ik, E.many, E.undo, E.redo); tools.setAttribute('role', 'group'); tools.setAttribute('aria-label', 'How dragging works');
  E.frames = el('div', 'pe-strip'); E.frames.setAttribute('role', 'group'); E.frames.setAttribute('aria-label', 'Key frames');
  const fr = el('div', 'pe-row'); E.add = btn('Add a frame'); E.del = btn('Delete this frame'); E.play = btn('Play'); E.onion = btn('Last frame faintly'); fr.append(E.add, E.del, E.play, E.onion);
  E.twBox = el('div'); E.twBox.hidden = true; E.tw = el('div', 'pe-strip pe-tw'); E.tw.setAttribute('role', 'group'); E.tw.setAttribute('aria-label', 'Every frame, the key frames marked');
  E.twBox.append(el('h3', '', 'Every frame'), el('p', 'pe-note', `The frames in between yours, one every ${STEP} seconds, with your key frames marked. Tap one in between to make it a key frame.`), E.tw);
  const slider = (words, min, max, step) => { const l = el('label', 'pe-sl'), s = el('span'), out = el('output'), i = el('input'); s.append(words, out); i.type = 'range'; i.min = min; i.max = max; i.step = step; l.append(s, i); return {l, i, out}; };
  E.secs = slider('This frame lasts ', .02, 1.5, .01); E.turn = slider('Turn the whole body ', -360, 720, 5); E.bl = slider('How much of the weapon faces you ', -1, 1, .05);
  E.oldBox = el('div'); E.oldBox.hidden = true; E.old = el('div', 'pe-strip'); E.old.setAttribute('role', 'group'); E.old.setAttribute('aria-label', 'The old one\'s frames'); E.putOld = btn('Put it in after this frame');
  const or = el('div', 'pe-row'); or.append(E.putOld); E.oldBox.append(el('h3', '', 'The old one'), el('p', 'pe-note', 'Tap one of its frames to see it faintly behind yours.'), E.old, or);
  const who = el('div', 'pe-row'); E.hold = el('select'); E.hold.setAttribute('aria-label', 'Holding'); E.man = btn('Man'); E.woman = btn('Woman'); E.look = btn('New look'); E.reset = btn('Start from standing');
  const hr = el('div', 'pe-row'); hr.append(el('span', 'pe-lab', 'Holding'), E.hold); hr.hidden = !o.weapons; who.append(el('span', 'pe-lab', 'Who'), E.man, E.woman, E.look, E.reset);
  root.append(E.title, stage, tools, el('h3', '', 'Key frames'), E.frames, fr, E.secs.l, E.turn.l, E.twBox, E.oldBox, el('h3', '', 'The figure'), hr, who, E.bl.l);
  // ---- The state: frames [{pose, secs}], which one is shown, the figure, what it holds, IK and picking, undo; old: the frames being replaced, ghost: one of them shown faintly.
  let frames = [{pose: standing(), secs: .3}], at = 0, old = null, ghost = -1, loops = true, spinOn = false, W = o.weapon === undefined ? PE.Weapon('short') : o.weapon, person = 'man', look = people.random({person}), ik = false, many = false, onion = true, showTw = false;
  const picked = new Set(), undos = [], redos = [], snap = () => JSON.stringify({frames, at});
  const told = () => { if (o.onChange) o.onChange(frames); };
  const remember = () => { undos.push(snap()); if (undos.length > 80) undos.shift(); redos.length = 0; buttons(); };
  const back = (from, to) => { if (!from.length) return; to.push(snap()); const s = JSON.parse(from.pop()); frames = s.frames; at = Math.min(s.at, frames.length - 1); stop(); all(); told(); };
  const g = E.cv.getContext('2d'); let S = 1, CX = 0, GY = 0, DPR = 1;
  // size(): the canvas fills its box; S figure units to a pixel, the ground at GY, the figure a little left of the middle so a weapon held out still shows.
  function size() { DPR = Math.min(2, window.devicePixelRatio || 1); const w = E.cv.clientWidth || 360, h = E.cv.clientHeight || 480; E.cv.width = Math.round(w * DPR); E.cv.height = Math.round(h * DPR); S = Math.min(h / 1300, w / 1100); CX = w * .42; GY = h * .92; }
  // place(pose): how the pose is turned when it has spin (a roll), as the game draws it (PE.PoseRig.turnOf), as a map from the figure's units (x, height) to the stage and back.
  function place(p, s = S, cx = CX, gy = GY) { const r = Rig.turnOf(p), c = Math.cos(r.tip), n = Math.sin(r.tip);
    return {r, to: ([x, h]) => { const Y = -h + r.pivot; return [cx + (x * c - Y * n) * s, gy + (x * n + Y * c - r.pivot - r.lift) * s]; },
      from: (sx, sy) => { const X = (sx - cx) / s, Yp = (sy - gy) / s + r.pivot + r.lift; return [X * c + Yp * n, -(-X * n + Yp * c - r.pivot)]; }}; }
  // figure(c, pose, o): the figure drawn in a context, holding W, turned as place() says.
  function figure(c, pose, z) { const q = Rig.toQ(pose, base), d = people.dress(look), l = Figure.side(q, d.person, d.wear, d.body), steps = W ? W.steps(l, q).steps : l, r = Rig.turnOf(pose);
    c.save(); c.globalAlpha = z.alpha ?? 1; c.setTransform(z.s * z.dpr, 0, 0, z.s * z.dpr, z.cx * z.dpr, z.gy * z.dpr); if (r.tip) { c.translate(0, -r.pivot - r.lift); c.rotate(r.tip); c.translate(0, r.pivot); }
    Figure.ink(c, steps, {line: 11, ink: INK, colors: {...d.colors, ...(W ? W.colours : {})}}); c.restore(); }
  const jointsOf = p => { const j = Rig.joints(p, W ? W.blade[1] : 0); if (!W) delete j.tip; return j; };
  const MOVERS = {hip: 1, nFoot: 1, fFoot: 1, nHand: 1, fHand: 1};
  // draw(pose, handles): the ground, the frame before faintly (onion) or the old one's picked frame, the figure, and its joints: picked ones filled, the ones IK moves the body by square, toes small.
  function draw(pose = frames[at].pose, handles = true) {
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, E.cv.width, E.cv.height); g.fillStyle = '#eef0ec'; g.fillRect(0, GY, E.cv.width, E.cv.height); g.strokeStyle = '#c9cec6'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, GY); g.lineTo(E.cv.width, GY); g.stroke();
    const z = {s: S, dpr: DPR, cx: CX, gy: GY}; if (handles && old && old[ghost]) figure(g, old[ghost].pose, {...z, alpha: .25}); else if (handles && onion && at > 0) figure(g, frames[at - 1].pose, {...z, alpha: .22});
    figure(g, pose, z); if (!handles) return;
    const j = jointsOf(pose), P = place(pose); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (const [id] of Rig.HANDLES) { if (!j[id]) continue; const [x, y] = P.to(j[id]), on = picked.has(id), sq = ik && MOVERS[id], r = id.endsWith('Toe') ? 7 : 10;
      g.beginPath(); if (sq) g.rect(x - r, y - r, 2 * r, 2 * r); else g.arc(x, y, r, 0, 7); g.fillStyle = on ? '#e0712a' : '#ffffffcc'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = on ? '#7a3510' : id === grab ? '#2f4a35' : '#3a78c2'; g.stroke(); }
  }
  // Dragging: the nearest joint under the finger; with Pick several on, a tap picks or drops a joint and a drag turns every picked part; with IK on, the feet stand where they were when the drag began.
  let grab = null, pid = null, downAt = null, moved = false, plant = null, fresh = false, P0 = null;
  const nearest = (x, y) => { const p = frames[at].pose, j = jointsOf(p), P = place(p); let best = null, d0 = 30; for (const [id] of Rig.HANDLES) { if (!j[id]) continue; const [a, b] = P.to(j[id]), d = Math.hypot(a - x, b - y) + (id.endsWith('Toe') ? 4 : 0); if (d < d0) { d0 = d; best = id; } } return best; };
  const spot = e => { const r = E.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  E.cv.addEventListener('pointerdown', e => { const [x, y] = spot(e); stop(); grab = nearest(x, y); downAt = [x, y]; moved = false; if (!grab) { if (many && picked.size) { picked.clear(); said(); draw(); } return; }
    pid = e.pointerId; try { E.cv.setPointerCapture(pid); } catch (_) {} remember(); plant = Rig.planted(frames[at].pose); P0 = place(frames[at].pose); fresh = many && !picked.has(grab); if (fresh) picked.add(grab); said(); draw(); e.preventDefault(); });
  E.cv.addEventListener('pointermove', e => { if (e.pointerId !== pid || !grab) return; const [x, y] = spot(e); if (!moved && Math.hypot(x - downAt[0], y - downAt[1]) < 6) return; moved = true;
    frames[at].pose = Rig.drag(frames[at].pose, grab, P0.from(x, y), {ik, picked: many ? picked : null, planted: plant, bladeLen: W ? W.blade[1] : 0}); draw(); });
  // A tap without a drag: nothing to undo; with Pick several on, it drops a joint that was already picked (one just picked stays).
  const up = e => { if (e.pointerId !== pid) return; pid = null; if (grab && !moved) { undos.pop(); buttons(); if (many && !fresh) picked.delete(grab); } else if (grab) { thumb(at); tweens(); told(); } grab = null; said(); draw(); };
  for (const n of ['pointerup', 'pointercancel']) E.cv.addEventListener(n, up);
  const NAME = Object.fromEntries(Rig.HANDLES.map(([id, w]) => [id, w]));
  function said() { E.picked.textContent = many ? picked.size ? 'Picked: ' + [...picked].map(id => NAME[id]).join(', ') : 'Tap joints to pick them' : grab ? NAME[grab] : ''; }
  // thumbOf(c, pose): a small picture of a pose in a strip's canvas.
  function thumbOf(c, pose) { const d = Math.min(2, window.devicePixelRatio || 1), w = 56, h = 74, cg = c.getContext('2d'); c.width = w * d; c.height = h * d; cg.setTransform(d, 0, 0, d, 0, 0); cg.clearRect(0, 0, w, h); figure(cg, pose, {s: h / 1350, dpr: d, cx: w * .4, gy: h * .95}); }
  const thumb = i => { const c = E.frames.children[i] && E.frames.children[i].querySelector('canvas'); if (c) thumbOf(c, frames[i].pose); };
  // strip(): the key frames; tap one to pose it.
  function strip() { E.frames.textContent = ''; frames.forEach((f, i) => { const b = btn(), c = el('canvas'); b.append(c, el('span', '', String(i + 1))); b.setAttribute('aria-label', `Key frame ${i + 1}`); b.setAttribute('aria-current', i === at);
    b.onclick = () => { stop(); at = i; picked.clear(); ghost = -1; all(); }; E.frames.append(b); thumbOf(c, f.pose); }); }
  // starts(): when each key frame begins. tweens(): every frame STEP apart with the key frames among them (shown once Play has been pressed); tapping one in between makes it a key frame there,
  // the frame before it shortened to end where it begins.
  const starts = () => { let t = 0; return frames.map(f => { const s = t; t += f.secs; return s; }); };
  const total = () => loops ? Rig.length(frames) : Math.max(.001, Rig.length(frames) - frames[frames.length - 1].secs);
  function tweens() { if (!showTw) return; E.tw.textContent = ''; const st = starts(), T = total(), items = st.map((s, i) => ({t: s, key: i})).filter(q => q.t <= T + 1e-6);
    for (let t = 0; t < T - 1e-6; t += STEP) if (!st.some(s => Math.abs(s - t) < STEP * .4)) items.push({t, key: -1}); items.sort((a, b) => a.t - b.t);
    for (const q of items) { const b = btn(null, q.key >= 0 ? 'pe-key' : ''), c = el('canvas'); b.append(c, el('span', '', q.key >= 0 ? 'Key ' + (q.key + 1) : q.t.toFixed(2) + ' s')); b.dataset.t = q.t; if (q.key === at) b.classList.add('pe-now');
      b.setAttribute('aria-label', q.key >= 0 ? `Key frame ${q.key + 1}` : `In between at ${q.t.toFixed(2)} seconds: make it a key frame`);
      b.onclick = () => { stop(); if (q.key >= 0) { at = q.key; all(); return; } makeKey(q.t); }; E.tw.append(b); thumbOf(c, q.key >= 0 ? frames[q.key].pose : Rig.at(frames, q.t, loops)); } }
  function makeKey(t) { remember(); const st = starts(); let i = st.length - 1; while (i > 0 && st[i] > t) i--; const p = Rig.at(frames, t, loops), off = t - st[i], rest = frames[i].secs - off;
    frames[i].secs = Math.max(.02, off); frames.splice(i + 1, 0, {pose: copy(p), secs: Math.max(.02, rest)}); at = i + 1; picked.clear(); all(); told(); }
  E.add.onclick = () => { stop(); remember(); frames.splice(at + 1, 0, copy(frames[at])); at++; all(); told(); const b = E.frames.children[at]; if (b && b.scrollIntoView) b.scrollIntoView({inline: 'nearest', block: 'nearest'}); };
  E.del.onclick = () => { if (frames.length < 2) return; stop(); remember(); frames.splice(at, 1); at = Math.min(at, frames.length - 1); all(); told(); };
  E.secs.i.oninput = () => { frames[at].secs = +E.secs.i.value; E.secs.out.textContent = frames[at].secs.toFixed(2) + ' s'; }; E.secs.i.onchange = () => { remember(); tweens(); told(); };
  E.turn.i.oninput = () => { frames[at].pose.spin = +E.turn.i.value; E.turn.out.textContent = Math.round(frames[at].pose.spin) + '°'; draw(); }; E.turn.i.onchange = () => { remember(); thumb(at); tweens(); told(); };
  E.bl.i.oninput = () => { frames[at].pose.bl = +E.bl.i.value; E.bl.out.textContent = (+E.bl.i.value).toFixed(2); draw(); }; E.bl.i.onchange = () => { remember(); thumb(at); tweens(); told(); };
  E.onion.onclick = () => { onion = !onion; buttons(); draw(); };
  // Play: the frames one after another, each eased into the next (round and round, or to the last and back to the start), without the joints; the frame playing is marked among every frame.
  let playing = null; function stop() { if (playing) { cancelAnimationFrame(playing.raf); playing = null; buttons(); draw(); for (const b of E.tw.children) b.classList.toggle('pe-now', b.classList.contains('pe-key') && +b.dataset.t === starts()[at]); } }
  E.play.onclick = () => { if (playing) return stop(); if (frames.length < 2) return; if (!showTw) { showTw = true; E.twBox.hidden = false; tweens(); } let t = 0, last = performance.now(); const T = Rig.length(frames);
    const step = now => { t = (t + (now - last) / 1000) % T; last = now; draw(Rig.at(frames, Math.min(t, total()), loops), false); let n = null; for (const b of E.tw.children) { const k = +b.dataset.t <= t + 1e-6; if (k) n = b; b.classList.remove('pe-now'); } if (n) n.classList.add('pe-now'); playing.raf = requestAnimationFrame(step); };
    playing = {raf: requestAnimationFrame(step)}; buttons(); };
  // The old one: tap a frame to see it behind yours; Put it in copies it after this frame.
  function oldStrip() { E.oldBox.hidden = !old; E.old.textContent = ''; if (!old) return; old.forEach((f, i) => { const b = btn(), c = el('canvas'); b.append(c, el('span', '', String(i + 1))); b.setAttribute('aria-label', `The old one's frame ${i + 1}`); b.setAttribute('aria-pressed', i === ghost);
    b.onclick = () => { ghost = ghost === i ? -1 : i; for (const [n, x] of [...E.old.children].entries()) x.setAttribute('aria-pressed', n === ghost); E.putOld.disabled = ghost < 0; draw(); }; E.old.append(b); thumbOf(c, f.pose); }); E.putOld.disabled = ghost < 0; }
  E.putOld.onclick = () => { if (!old || !old[ghost]) return; stop(); remember(); frames.splice(at + 1, 0, copy(old[ghost])); at++; all(); told(); };
  // The tools.
  E.ik.onclick = () => { ik = !ik; buttons(); draw(); }; E.many.onclick = () => { many = !many; if (!many) picked.clear(); buttons(); said(); draw(); };
  E.undo.onclick = () => back(undos, redos); E.redo.onclick = () => back(redos, undos);
  function buttons() { const pr = (b, v) => b.setAttribute('aria-pressed', v); pr(E.ik, ik); pr(E.many, many); pr(E.onion, onion); pr(E.play, !!playing); E.play.textContent = playing ? 'Stop' : 'Play';
    pr(E.man, person === 'man'); pr(E.woman, person === 'woman'); E.undo.disabled = !undos.length; E.redo.disabled = !redos.length; E.del.disabled = frames.length < 2; E.play.disabled = frames.length < 2 && !playing; }
  // The figure: what it holds (or nothing), man or woman, a new look.
  const rehold = () => { E.hold.textContent = ''; E.hold.append(new Option('Nothing', '')); for (const [id, w] of Object.entries(PE.Weapons)) if (!/^pm/.test(id)) E.hold.append(new Option(w.name, id)); E.hold.value = W ? W.id : ''; };
  { rehold(); E.hold.onchange = () => { W = E.hold.value ? PE.Weapon(E.hold.value) : null; all(); if (o.onHold) o.onHold(W); }; }
  const who2 = p => { person = p; look = people.random({person}); all(); };
  E.man.onclick = () => who2('man'); E.woman.onclick = () => who2('woman'); E.look.onclick = () => who2(person);
  E.reset.onclick = () => { remember(); frames[at].pose = {...standing(), spin: frames[at].pose.spin || 0}; all(); told(); };
  // all(): everything shown again.
  function all() { size(); strip(); draw(); buttons(); said(); tweens(); const f = frames[at]; E.secs.i.value = f.secs; E.secs.out.textContent = f.secs.toFixed(2) + ' s'; E.turn.l.hidden = !spinOn; E.turn.i.value = f.pose.spin || 0; E.turn.out.textContent = Math.round(f.pose.spin || 0) + '°';
    E.bl.l.hidden = !W; E.bl.i.value = f.pose.bl ?? 1; E.bl.out.textContent = (+(f.pose.bl ?? 1)).toFixed(2); }
  // load(n): new frames to edit: {frames, old, loops, spin, title, actions}. Undo starts again.
  function load(n = {}) { stop(); frames = copy(n.frames && n.frames.length ? n.frames : [{pose: standing(), secs: .3}]); at = 0; old = n.old ? copy(n.old) : null; ghost = -1; loops = n.loops ?? true; spinOn = !!n.spin; picked.clear(); undos.length = redos.length = 0;
    E.name.textContent = n.title || ''; for (const b of [...E.title.querySelectorAll('button')]) b.remove(); for (const [w, fn] of n.actions || []) { const b = btn(w); b.onclick = () => fn(api); E.title.append(b); } E.title.hidden = !n.title && !(n.actions || []).length;
    showTw = false; E.twBox.hidden = true; oldStrip(); all(); }
  addEventListener('resize', () => { size(); draw(); });
  const api = {load, rehold, get frames() { return frames; }, set frames(f) { frames = copy(f); at = Math.min(at, frames.length - 1); all(); }, get at() { return at; }, get ik() { return ik; }, get many() { return many; }, picked, E,
    get weapon() { return W; }, set weapon(w) { W = w; E.hold.value = W ? W.id : ''; all(); }, get loops() { return loops; }, stop, redraw: all, drawn: () => jointsOf(frames[at].pose), toScreen: q => place(frames[at].pose).to(q)};
  load({frames}); return api;
};
