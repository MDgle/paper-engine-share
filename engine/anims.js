// PAPER ENGINE, anims: every animation a body plays, as a list you can look through and change.
// An animation here is a list of key frames [{pose, secs}] in the pose maker's own poses (engine/pose-rig.js), played eased from one into the next.
// The body's own (standing, walking ... diving) changed in the pose maker are kept in this browser (KEEP) and used instead of the default wherever PE.Poses.at draws them; the game still decides how fast
// they play (walking goes by the ground covered), so a frame's secs are its share of the whole. A kind of weapon's (all swords, all bows) are kept the same way; a made weapon carries its own (anims, read by
// read()) and they come before its kind's. PE.Anims gives: list(W) (the animations: the body's and those of the weapon W), frames(item, W) (an animation's frames as it plays now, or the default's with
// def true), own / setOwn / clear (what this browser keeps), read(o) (a weapon's anims from outside, made whole), moves(M, kind, anims, tag) (a weapon's moves with its own animations put in), parry(M)
// (the parry's picture key and how long it lasts), v (goes up whenever something kept changes, for pictures kept by it).
// PART needs: base figure poses poses-sword poses-weapons pose-rig
PE.Anims = (() => {
  const {Poses} = PE, Rig = PE.PoseRig, {LIST} = Poses, KEEP = 'pe-anim-own', clamp = PE.clamp;
  // BODY: [id, words, loops, how long once round (a placeholder of Claude's where the game doesn't time it), pictures to take as key frames from the default].
  const BODY = [['stand', 'Standing still', true, 1, 1], ['walk', 'Walking', true, Poses.secs('walk'), 8], ['run', 'Running', true, Poses.secs('run'), 8], ['jump', 'Jumping', false, .7, 6],
    ['crouch', 'Crouching', true, 1, 1], ['sneak', 'Sneaking', true, 1.6, 8], ['crawl', 'Crawling', true, 1.6, 8], ['prone', 'Crawling flat', true, 2, 8], ['climb', 'Climbing a ladder', true, 1.2, 8],
    ['pull', 'Climbing up a ledge', false, 1.1, 8], ['fall', 'Falling', true, .6, 6], ['land', 'Landing', false, .3, 4], ['sit', 'Sitting', true, 1, 1], ['swim', 'Swimming', true, 1.4, 8],
    ['tread', 'Treading water', true, 1.4, 8], ['dive', 'Swimming under water', true, 1.4, 8]];
  // MOVES: a weapon's animations [id, words]; light 2, light 3 and power 2 only where the weapon has its own.
  const MOVES = [['guard', 'Holding it'], ['l1', 'Light attack'], ['l2', 'Light attack 2'], ['l3', 'Light attack 3'], ['h1', 'Power attack'], ['h2', 'Power attack 2'], ['block', 'Block'], ['parry', 'Parry'], ['roll', 'Roll']];
  const WEAPON = ['l1', 'l2', 'l3', 'h1', 'h2', 'block', 'parry', 'roll'];   // what the weapon maker offers ("only for the attacks defend pary and roll")
  // A set: {body: {id: {frames, hand}}, kinds: {kind: {id: {frames}}}}. lib: your library, kept in this browser (KEEP), read once. own: the set that plays and that setOwn and clear change: the library,
  // or a world's own (world(set)).
  let lib = {body: {}, kinds: {}}, v = 1;
  try { lib = readAll(JSON.parse(localStorage.getItem(KEEP) || 'null')) || lib; } catch (_) {}
  let own = lib;
  const keep = () => { v++; if (own !== lib) return; try { localStorage.setItem(KEEP, JSON.stringify(lib)); } catch (_) {} };
  // readAll(o): a whole set from outside (a world's, a library's), null when there is nothing in it. size(set): how many animations it has.
  function readAll(o) { if (!o || typeof o !== 'object') return null; const k = o.kinds && typeof o.kinds === 'object' ? o.kinds : {}, s = {body: readSet(o.body, BODY.map(b => b[0])), kinds: {}};
    for (const n of Object.keys(k).slice(0, 60)) if (/^\w{1,24}$/.test(n)) { const q = readSet(k[n], MOVES.map(m => m[0])); if (Object.keys(q).length) s.kinds[n] = q; } return size(s) ? s : null; }
  const size = s => !s ? 0 : Object.keys(s.body || {}).length + Object.values(s.kinds || {}).reduce((t, q) => t + Object.keys(q).length, 0);
  // merge(a, b): b with every animation of a put in, a's where both have one.
  const merge = (a, b) => { const o = JSON.parse(JSON.stringify(b || {body: {}, kinds: {}})); o.body = {...o.body, ...JSON.parse(JSON.stringify((a || {}).body || {}))}; o.kinds = o.kinds || {};
    for (const [k, q] of Object.entries((a || {}).kinds || {})) o.kinds[k] = {...(o.kinds[k] || {}), ...JSON.parse(JSON.stringify(q))}; return o; };
  // world(set): a world's own animations play (and setOwn changes them, not the library); null: the library plays. libraryIn(): the library's put into the world's (the library's where both have one).
  // toLibrary(): the world's put into the library. Both say how many animations moved.
  const world = s => { own = s ? (readAll(s) || {body: {}, kinds: {}}) : lib; v++; };
  const libraryIn = () => { if (own === lib) return 0; own = merge(lib, own); v++; return size(lib); };
  const toLibrary = () => { if (own === lib) return 0; lib = merge(own, lib); v++; try { localStorage.setItem(KEEP, JSON.stringify(lib)); } catch (_) {} return size(own); };
  // readPose(p) / readFrames(l): a pose or a list of frames from outside, with anything that isn't one left out (null when nothing is left).
  function readPose(p) { const n = x => Number.isFinite(x), limb = (o, ks) => o && typeof o === 'object' && ks.every(k => n(o[k])) ? Object.fromEntries(Object.entries(o).filter(([, x]) => n(x)).map(([k, x]) => [k, clamp(x, -720, 720)])) : null;
    if (!p || !Array.isArray(p.hip) || !p.hip.every(n) || !n(p.lean)) return null; const nl = limb(p.nl, ['thigh', 'knee']), fl = limb(p.fl, ['thigh', 'knee']), na = limb(p.na, ['upper', 'elbow']), fa = limb(p.fa, ['upper', 'elbow']); if (!nl || !fl || !na || !fa) return null;
    const m = p.more && typeof p.more === 'object' ? p.more : {};
    return {hip: [clamp(p.hip[0], -3000, 3000), clamp(p.hip[1], -2000, 3000)], lean: clamp(p.lean, -360, 360), tilt: n(p.tilt) ? clamp(p.tilt, -90, 90) : 0, head: n(p.head) ? clamp(p.head, -90, 90) : 0, nl, fl, na, fa,
      blade: n(p.blade) ? p.blade : 120, bl: n(p.bl) ? clamp(p.bl, -1, 1) : 1, spin: n(p.spin) ? clamp(p.spin, -1440, 1440) : 0, more: {pull: n(m.pull) ? clamp(m.pull, 0, 1) : 0, nock: !!m.nock, glow: n(m.glow) ? clamp(m.glow, 0, 1) : 0, bare: !!m.bare}}; }
  function readFrames(l) { const f = (Array.isArray(l) ? l : []).slice(0, 120).map(x => x && readPose(x.pose) ? {pose: readPose(x.pose), secs: clamp(Number.isFinite(x.secs) ? x.secs : .3, .02, 3)} : null).filter(Boolean); return f.length ? f : null; }
  function readSet(s, ids) { const o = {}; if (s && typeof s === 'object') for (const id of ids) { const f = s[id] && readFrames(s[id].frames); if (f) o[id] = {frames: f, ...(typeof s[id].hand === 'string' ? {hand: s[id].hand.slice(0, 12)} : {})}; } return o; }
  const read = o => { const s = readSet(o, WEAPON); return Object.keys(s).length ? s : null; };
  // tidy(frames): rounded, to keep what is saved small.
  const tidy = frames => frames.map(f => ({pose: Rig.tidy(f.pose), secs: Math.round(f.secs * 1000) / 1000}));
  // ----- The body's own, used instead of the default (PE.Poses.at): the same picture names, so nothing else needs to know. ----
  const BY = Object.fromEntries(BODY.map(b => [b[0], b])), at0 = Poses.at;
  // span(frames, loops): how long one time through plays: a loop goes back round to the first, one that doesn't stops on its last.
  const span = (f, loops) => loops ? Rig.length(f) : Math.max(.001, Rig.length(f) - f[f.length - 1].secs);
  // tOf(key, i): how far through (0 to 1) the picture of that number is, as PE.Poses.at counts them.
  const tOf = (key, i) => { if (key === 'stand') return 0; if (key === 'walk' || key === 'run') return i / 60; if (key === 'jump') return i / 23; const n = LIST[key] ? LIST[key].n : 1; return i / Math.max(1, n - (/^pull|land/.test(key) ? 1 : 0)); };
  const bodyAt = (id, t) => { const o = own.body[id], b = BY[id]; return Rig.toQ(Rig.at(o.frames, t * span(o.frames, b[2]), b[2]), {hand: o.hand || 'open'}); };
  Poses.at = (f, style) => { if (f.includes('>')) return at0(f, style); const [key, i] = f.split(':'); return own.body[key] && BY[key] ? bodyAt(key, tOf(key, +i || 0)) : at0(f, style); };
  // ----- A weapon's ----
  const distinct = (M, id) => { const m = M.MOVES; if (id === 'l2') return m.l2.keys !== m.l1.keys; if (id === 'l3') return m.l3.keys !== m.l1.keys && m.l3.keys !== m.l2.keys; if (id === 'h2') return m.h2.keys !== m.h1.keys; return true; };
  const STEP = {l1: 0, l2: 1, l3: 2, h1: 0, h2: 1};
  // parryDefault(M): the block pushed out at the blow and drawn back: [block, pushed, block], about a third of a second. A placeholder of Claude's.
  function parryDefault(M) { const b = Rig.fromQ(M.pose('block:0')), p = JSON.parse(JSON.stringify(b)); p.hip[0] += 34; p.lean += 9; p.blade += 18; p.na.upper += 14; p.fa.upper += 14;
    return [{pose: b, secs: .06}, {pose: p, secs: .14}, {pose: b, secs: .14}]; }
  // keyTimes(M, id): the times of the default's own key frames, from the move's start: the start, the gather and each key.
  const keyTimes = (M, id) => { const m = M.MOVES[id]; return [...new Set([0, ...(id === 'roll' ? [] : [M.GATHER]), ...m.keys.map(k => k[0])])].filter(t => t <= m.end).sort((a, b) => a - b); };
  // movesFrames(M, id): a default weapon animation as key frames: a move sampled at its own keys; the roll keeps its turn (spin).
  function movesFrames(M, id) {
    if (id === 'guard' || id === 'block') return [{pose: Rig.fromQ(M.pose(id + ':0')), secs: 1}]; if (id === 'parry') return parryDefault(M);
    const key = M.play(id, null, id === 'roll' ? null : STEP[id]), m = M.MOVES[id], L = LIST[key], ts = keyTimes(M, id);
    return ts.map((t, n) => { const p = Rig.fromQ(L.at(Math.min(.999, t / m.end))); if (id === 'roll') p.spin = M.along(m.spin, t)[0] * 180 / Math.PI; return {pose: p, secs: Math.max(.02, (ts[n + 1] ?? m.end + .1) - t)}; });
  }
  // bodyFrames(id): a default body animation as key frames, taken at even steps through it.
  function bodyFrames(id) { const [, , loops, secs, k] = BY[id], at = t => Rig.fromQ(at0(id + ':' + pick(id, t))); if (k < 2) return [{pose: Rig.fromQ(at0(id + ':0')), secs}];
    return Array.from({length: k}, (_, n) => ({pose: at(loops ? n / k : n / (k - 1) * .999), secs: loops ? secs / k : n === k - 1 ? .2 : secs / (k - 1)})); }
  // pick(id, t): the picture number nearest t, as PE.Poses.at counts them.
  const pick = (id, t) => { const n = id === 'walk' || id === 'run' ? 60 : id === 'jump' ? 23 : Math.max(1, LIST[id].n - (/^pull|land/.test(id) ? 1 : 0)); return Math.min(Math.round(t * n), id === 'jump' ? 23 : n - (/^pull|land/.test(id) ? 0 : 1)); };
  // list(W): [{id: 'body.walk' or 'kind.l1', key, group, name, loops, kind ('body' or the weapon's kind), changed}].
  function list(W) { const out = BODY.map(([id, name, loops]) => ({id: 'body.' + id, key: id, group: 'Body', name, loops, kind: 'body', changed: !!own.body[id]}));
    if (W) { const M = W.moves.base || W.moves; for (const [id, name] of MOVES) if (!M.MOVES[id] || distinct(M, id)) if (['guard', 'block', 'parry'].includes(id) || M.MOVES[id]) out.push({id: 'kind.' + id, key: id, group: W.name, name, loops: id === 'guard' || id === 'block', kind: W.kind, changed: !!(own.kinds[W.kind] || {})[id]}); }
    return out; }
  // frames(item, W, def): the frames it plays now (this browser's own, or the default's), or with def the default's.
  function frames(item, W, def) { if (item.kind === 'body') return JSON.parse(JSON.stringify(!def && own.body[item.key] ? own.body[item.key].frames : bodyFrames(item.key)));
    const mine = !def && (own.kinds[item.kind] || {})[item.key]; return JSON.parse(JSON.stringify(mine ? mine.frames : movesFrames(W.moves, item.key))); }
  const handOf = id => { try { return at0(id + ':0').hand || 'open'; } catch (_) { return 'open'; } };
  function setOwn(item, f) { if (item.kind === 'body') own.body[item.key] = {frames: tidy(f), hand: handOf(item.key)}; else (own.kinds[item.kind] = own.kinds[item.kind] || {})[item.key] = {frames: tidy(f)}; keep(); }
  function clear(item) { if (item.kind === 'body') delete own.body[item.key]; else if (own.kinds[item.kind]) delete own.kinds[item.kind][item.key]; keep(); }
  // moves(M, kind, anims, tag): the weapon's moves (engine/poses-weapons.js) with its own animations (anims, then this browser's for its kind) played instead of the defaults. A move keeps its own
  // timing's shape: when it hits, when a press may chain and when the body steps go the same share of the way through, however long the new one is. Moves that share one in the kind
  // (light 2 that is light 1) share the new one too. tag names its pictures. Without any, M as it is (with a parry).
  function moves(M, kind, anims, tag) {
    const mine = {...(own.kinds[kind] || {}), ...(anims || {})}; if (!Object.keys(mine).length) return M;
    const O = Object.create(M), mv = {...M.MOVES}, made = {}; O.MOVES = mv; O.base = M;
    const use = (id, f) => { const b = M.MOVES[id], T = span(f, false), k = T / b.end, key = tag + '.' + id;
      mv[id] = {...b, end: T, hit: b.hit && b.hit.map(x => x * k), hits: b.hits && b.hits.map(h => h.map(x => x * k)), chain: b.chain * k, step: b.step && [b.step[0], b.step[1] * k, b.step[2] * k]};
      if (id === 'roll') { const n = Math.ceil(T / .02); mv[id].spin = Array.from({length: n + 1}, (_, i) => { const s = Math.min(T, i * .02), r = Rig.turnOf(Rig.at(f, s)); return [s, r.tip, r.pivot, r.lift]; }); mv[id].at = b.at.map(([t, a]) => [t * k, a]); mv[id].turn = b.turn && b.turn.map(([t, a]) => [t * k, a]); }
      LIST[key] = {n: Math.max(2, Math.round(T * 40)), at: t => Rig.toQ(Rig.at(f, t * T), {hand: 'fist'})}; made[id] = key; };
    for (const id of ['l1', 'l2', 'l3', 'h1', 'h2', 'roll']) { const f = mine[id] && mine[id].frames; if (f && M.MOVES[id]) { use(id, f); for (const o of ['l2', 'l3', 'h2']) if (o !== id && !mine[o] && M.MOVES[o] && M.MOVES[o].keys === M.MOVES[id].keys && !made[o]) { mv[o] = mv[id]; made[o] = made[id]; } } }
    O.play = (nm, from, step) => made[nm] || M.play(nm, from, step);
    const still = id => mine[id] && (LIST[tag + '.' + id] = {n: 1, at: () => Rig.toQ(mine[id].frames[0].pose, {hand: 'fist'})}, tag + '.' + id);
    const g = still('guard'), bk = still('block');
    O.pose = (frame, style) => { const k = frame.split(':')[0]; if (bk && k === 'block') return Poses.at(bk + ':0'); if (g && (k === 'guard' || k === 'stand')) return Poses.at(g + ':0'); return M.pose(frame, style); };
    if (mine.parry) O.parryFrames = mine.parry.frames; O.tag = tag; return O;
  }
  // parry(M): the picture key of the parry and how long it plays (the weapon's own or the default).
  function parry(M) { const f = M.parryFrames || parryDefault(M), key = (M.tag || 'kit-' + (M.name || 'sword')) + '.parry', T = Rig.length(f);
    if (!LIST[key] || LIST[key].v !== v) LIST[key] = {n: Math.max(2, Math.round(T * 40)), v, at: t => Rig.toQ(Rig.at(f, t * T), {hand: 'fist'})}; return {key, secs: T}; }
  return {BODY, MOVES, WEAPON, list, frames, setOwn, clear, read, readAll, readFrames, tidy, moves, parry, world, libraryIn, toLibrary, size, get own() { return own; }, get library() { return lib; }, get worlds() { return own !== lib; }, get v() { return v; }};
})();
