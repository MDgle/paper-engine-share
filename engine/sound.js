// PAPER ENGINE, sound: the game's sounds, made on SheetBook's synthesizer (roadmap step 13). A sound is one or more layers played together, each a wave (or noise) through a brightness filter, with fade
// in, decay, fade out, wobble, detune, echo and room, as SheetBook's are; a game sound adds three things a note doesn't need: how long it holds (len), a sweep (its pitch and brightness slide up or down
// by so many semitones over it: a whoosh rises, an explosion sinks) and steps (it plays again a few semitones up or down, gap apart: a coin's two notes, a level up's four).
// One audio context, made at the first sound after a tap (browsers allow sound only after one): a master volume, a limiter, one shared room (reverb) and two seconds of noise.
// The rules: level.sound (the Test environment's host.soundRules): {volume 0-100, own: [sounds the maker made], edited: {ready-made id: that sound as changed}, game: {what happens: which sound}}. A sound: {id, name, len, sweep, steps, gap, layers}.
// PE.Sound.PRESETS: the ready-made ones (Claude's placeholders, tuned by ear); PE.Sound.read(o), example(): the presets and the game sounds below. PE.Sound(host): host.sound: {play(id or sound,
// {pitch}), on(what): plays what the game says for it (host.sfx, engine/sys-sound.js), all(): every sound, define(rules)}. PE.SoundEdit({rules, done}): the maker's sheet.
// PART needs: base; is: Sound
PE.Sound = host => {
  if (host.sound) return host.sound;
  let R = PE.Sound.read(host.level && host.level.sound || host.soundRules || PE.Sound.example());
  const api = host.sound = {
    get rules() { return R; },
    all: () => PE.Sound.all(R),
    play: (s, o) => PE.Sound.play(typeof s === 'string' ? PE.Sound.find(R, s) : s, {...o, volume: R.volume}),
    on(what) { const id = R.game[what]; if (id) api.play(id); },
    define(o) { R = PE.Sound.read(o); PE.Sound.current = R; }
  };
  PE.Sound.current = R; return api;
};
// PARAMS = [key, name, lowest, highest, step, unit, help]: a layer's sliders (SheetBook's, less the singing voice's).
PE.Sound.PARAMS = [
  ['f1', 'Pitch', 30, 4000, 1, 'Hz', 'The first layer\'s pitch; other layers keep their ratio to it (double = an octave up).'],
  ['vol', 'Volume', 0, 100, 1, '%', 'How loud this layer is.'],
  ['att', 'Fade in', 0, 3000, 1, 'ms', 'How long it takes to swell up.'],
  ['dec', 'Decay', 0, 8000, 10, 'ms', '0 = it holds for the sound\'s length. Otherwise it dies away like a struck thing.'],
  ['rel', 'Fade out', 0, 4000, 1, 'ms', 'How long it takes to die away at the end.'],
  ['noise', 'Noise', 0, 100, 1, '%', 'Hiss mixed in (a hit\'s crack, a blast\'s rumble).'],
  ['cut', 'Brightness', 60, 16000, 1, 'Hz', 'Higher = brighter; lower = duller.'],
  ['q', 'Resonance', 0, 20, .1, '', 'Rings at the brightness point (metal rings high).'],
  ['vib', 'Wobble speed', 0, 12, .1, 'Hz', 'Vibrato speed (0 = none).'],
  ['vibd', 'Wobble depth', 0, 2, .01, 'semitones', 'How far the pitch wobbles.'],
  ['det', 'Detune', -50, 50, 1, 'cents', 'Pulls this layer slightly off pitch.'],
  ['echo', 'Echo', 0, 100, 1, '%', 'Repeats that fade away.'],
  ['echot', 'Echo time', 20, 1000, 1, 'ms', 'Time between echoes.'],
  ['rev', 'Room', 0, 100, 1, '%', 'Room sound around it.']];
PE.Sound.WAVES = [['sine', 'Sine'], ['triangle', 'Triangle'], ['square', 'Square'], ['sawtooth', 'Saw'], ['noise', 'Noise only']];
PE.Sound.LAYER = {wave: 'sine', f1: 220, vol: 30, att: 5, dec: 0, rel: 200, noise: 0, cut: 16000, q: .7, vib: 0, vibd: 0, det: 0, echo: 0, echot: 180, rev: 20};
// GAME: what happens in a game that can make a sound, with the example's pick for each.
PE.Sound.GAME = [['hit', 'You hit something', 'clang1'], ['hurt', 'You are hit', 'hurt'], ['block', 'A hit is blocked', 'block'], ['pickup', 'You get an item', 'coin'], ['levelup', 'You level up', 'levelup'],
  ['quest', 'A quest step is done', 'chime'], ['win', 'You win a battle', 'fanfare'], ['lose', 'You lose a battle', 'lose'], ['end', 'The game ends', 'fanfare']];
// PRESETS: [id, name, group, {len, sweep, steps, gap}, layers]. Every value is a placeholder to be tuned by ear.
PE.Sound.PRESETS = [
  ['clang1', 'Melee clang 1', 'Fighting', {len: 40}, [{wave: 'square', f1: 880, vol: 22, att: 1, dec: 520, rel: 260, noise: 18, cut: 7000, q: 4, rev: 25}, {wave: 'sine', f1: 2420, vol: 14, att: 1, dec: 380, rel: 220, rev: 25}, {wave: 'sine', f1: 3610, vol: 8, att: 1, dec: 260, rel: 160, rev: 25}]],
  ['clang2', 'Melee clang 2', 'Fighting', {len: 50}, [{wave: 'sawtooth', f1: 520, vol: 24, att: 1, dec: 900, rel: 400, noise: 25, cut: 5000, q: 6, rev: 30}, {wave: 'sine', f1: 1430, vol: 14, att: 1, dec: 640, rel: 300, rev: 30}, {wave: 'sine', f1: 2650, vol: 8, att: 1, dec: 420, rel: 220, rev: 30}]],
  ['whoosh', 'Swing whoosh', 'Fighting', {len: 140, sweep: 18}, [{wave: 'noise', vol: 45, att: 60, rel: 120, cut: 1500, q: 3, rev: 10}]],
  ['thud', 'Hit thud', 'Fighting', {len: 60, sweep: -12}, [{wave: 'sine', f1: 110, vol: 60, att: 2, dec: 240, rel: 120}, {wave: 'noise', vol: 30, att: 1, dec: 120, rel: 80, cut: 900}]],
  ['block', 'Shield block', 'Fighting', {len: 50, sweep: -5}, [{wave: 'triangle', f1: 240, vol: 40, att: 1, dec: 220, rel: 120, noise: 30, cut: 1400, q: 2, rev: 15}]],
  ['hurt', 'Hurt', 'Fighting', {len: 120, sweep: -12}, [{wave: 'square', f1: 300, vol: 18, att: 2, dec: 220, rel: 100, cut: 2000}]],
  ['boom1', 'Explosion 1', 'Blasts', {len: 200, sweep: -24}, [{wave: 'noise', vol: 70, att: 5, dec: 1400, rel: 600, cut: 1600, q: 1, rev: 40}, {wave: 'sine', f1: 60, vol: 50, att: 5, dec: 900, rel: 400, rev: 40}]],
  ['boom2', 'Explosion 2', 'Blasts', {len: 260, sweep: -30}, [{wave: 'noise', vol: 80, att: 8, dec: 2600, rel: 900, cut: 900, q: 1, echo: 30, echot: 140, rev: 60}, {wave: 'sine', f1: 45, vol: 60, att: 8, dec: 1600, rel: 600, rev: 60}]],
  ['coin', 'Coin', 'Pick-ups', {len: 60, steps: [0, 5], gap: 70}, [{wave: 'square', f1: 988, vol: 18, att: 2, dec: 280, rel: 120, cut: 6000}]],
  ['pickup', 'Pick up', 'Pick-ups', {len: 50, steps: [0, 4, 7], gap: 55}, [{wave: 'triangle', f1: 660, vol: 30, att: 2, dec: 200, rel: 100}]],
  ['levelup', 'Level up', 'Fanfares', {len: 80, steps: [0, 4, 7, 12], gap: 90}, [{wave: 'square', f1: 523, vol: 16, att: 2, dec: 420, rel: 200, cut: 5000, rev: 25}, {wave: 'triangle', f1: 1046, vol: 14, att: 2, dec: 420, rel: 200, rev: 25}]],
  ['chime', 'Quest chime', 'Fanfares', {len: 80, steps: [0, 7], gap: 140}, [{wave: 'sine', f1: 880, vol: 26, att: 2, dec: 1200, rel: 700, rev: 50}, {wave: 'sine', f1: 2420, vol: 7, att: 2, dec: 500, rel: 400, rev: 50}]],
  ['fanfare', 'Fanfare', 'Fanfares', {len: 110, steps: [0, 4, 7, 12, 7, 12], gap: 120}, [{wave: 'sawtooth', f1: 392, vol: 16, att: 20, rel: 120, cut: 2600, q: 1.8, vib: 5.2, vibd: .07, rev: 30}, {wave: 'sine', f1: 392, vol: 10, att: 20, rel: 120, rev: 30}]],
  ['lose', 'Defeat', 'Fanfares', {len: 150, steps: [0, -2, -5, -9], gap: 200}, [{wave: 'triangle', f1: 330, vol: 30, att: 5, dec: 600, rel: 300, rev: 30}]],
  ['step', 'Footstep', 'World', {len: 30}, [{wave: 'noise', vol: 30, att: 1, dec: 70, rel: 40, cut: 700}]],
  ['jump', 'Jump', 'World', {len: 120, sweep: 12}, [{wave: 'square', f1: 300, vol: 14, att: 2, rel: 60, cut: 3000}]],
  ['door', 'Creaky door', 'World', {len: 420, sweep: 3}, [{wave: 'sawtooth', f1: 90, vol: 20, att: 40, rel: 200, cut: 600, q: 6, vib: 7, vibd: .3}]],
  ['bell', 'Bell', 'World', {len: 40}, [{wave: 'sine', f1: 440, vol: 24, att: 2, dec: 2600, rel: 1500, rev: 60}, {wave: 'sine', f1: 1214, vol: 8, att: 2, dec: 1000, rel: 900, rev: 60}, {wave: 'sine', f1: 2376, vol: 3, att: 2, dec: 500, rel: 500, rev: 60}]]];
PE.Sound.GROUPS = ['Fighting', 'Blasts', 'Pick-ups', 'Fanfares', 'World', 'Yours'];
// layer(p): one layer with every value in range. one(o, i): a whole sound.
PE.Sound.layer = p => { p = p && typeof p === 'object' ? p : {}; const L = PE.Sound.LAYER, q = {wave: PE.Sound.WAVES.some(w => w[0] === p.wave) ? p.wave : L.wave};
  for (const [k, , lo, hi] of PE.Sound.PARAMS) { let v = p[k] == null || p[k] === '' ? L[k] : +p[k]; if (!Number.isFinite(v)) v = L[k]; q[k] = Math.min(hi, Math.max(lo, v)); } return q; };
PE.Sound.one = (o, i = 0) => { o = o && typeof o === 'object' ? o : {}; const n = (v, a, b, d) => Number.isFinite(+v) && v !== '' && v != null ? Math.max(a, Math.min(b, +v)) : d;
  const layers = (Array.isArray(o.layers) ? o.layers : []).slice(0, 12).map(PE.Sound.layer);
  return {id: typeof o.id === 'string' && /^\w{1,12}$/.test(o.id) ? o.id : 'u' + (i + 1), name: String(typeof o.name === 'string' ? o.name : '').replace(/\s+/g, ' ').trim().slice(0, 24) || 'Sound ' + (i + 1),
    len: Math.round(n(o.len, 10, 4000, 100)), sweep: Math.round(n(o.sweep, -48, 48, 0)), gap: Math.round(n(o.gap, 20, 1000, 100)),
    steps: (Array.isArray(o.steps) ? o.steps : [0]).slice(0, 8).map(v => Math.round(n(v, -24, 24, 0))), layers: layers.length ? layers : [PE.Sound.layer({})]}; };
PE.Sound.preset = id => { const p = PE.Sound.PRESETS.find(q => q[0] === id); return p ? {...PE.Sound.one({id: p[0], name: p[1], ...p[3], layers: p[4]}), group: p[2], ready: true} : null; };
PE.Sound.read = o => { const r = o && typeof o === 'object' ? o : {}, seen = new Set(PE.Sound.PRESETS.map(p => p[0])), own = [], edited = {};
  for (const [k, v] of Object.entries(r.edited && typeof r.edited === 'object' ? r.edited : {})) if (seen.has(k)) edited[k] = {...PE.Sound.one({...v, id: k}), name: PE.Sound.preset(k).name};
  (Array.isArray(r.own) ? r.own : []).slice(0, 40).forEach((q, i) => { const s = PE.Sound.one(q, i); if (seen.has(s.id)) return; seen.add(s.id); own.push(s); });
  const game = {}, g = r.game && typeof r.game === 'object' ? r.game : {}; for (const [k, , d] of PE.Sound.GAME) game[k] = typeof g[k] === 'string' && (g[k] === '' || seen.has(g[k])) ? g[k] : r.game ? '' : d;
  return {volume: Number.isFinite(+r.volume) && r.volume !== '' && r.volume != null ? Math.max(0, Math.min(100, Math.round(+r.volume))) : 80, own, edited, game}; };
PE.Sound.example = () => ({volume: 80, own: [], edited: {}, game: Object.fromEntries(PE.Sound.GAME.map(([k, , d]) => [k, d]))});
PE.Sound.all = R => [...PE.Sound.PRESETS.map(p => PE.Sound.mine(R, p[0])), ...(R ? R.own : []).map(s => ({...s, group: 'Yours'}))];
// mine(R, id): a ready-made sound as this world has it: changed (edited) or as it came.
PE.Sound.mine = (R, id) => { const p = PE.Sound.preset(id); return p && R && R.edited && R.edited[id] ? {...R.edited[id], group: p.group, ready: true, edited: true} : p; };
PE.Sound.find = (R, id) => (R ? R.own : []).find(s => s.id === id) || PE.Sound.mine(R, id);
// The library (engine/library.js, its Sounds shelf): every sound saved in the maker is kept in this browser too,
// so any world can use it. lib(): what is kept; keep(s): s kept (one with its id is replaced).
PE.Sound.LIB = 'pe-library-sounds';
PE.Sound.lib = () => { try { const l = JSON.parse(localStorage.getItem(PE.Sound.LIB) || '[]'); return Array.isArray(l) ? l.filter(Boolean).map((s, i) => PE.Sound.one(s, i)) : []; } catch (_) { return []; } };
PE.Sound.keep = s => { try { const l = PE.Sound.lib().filter(q => q.id !== s.id); l.push(PE.Sound.one(s)); localStorage.setItem(PE.Sound.LIB, JSON.stringify(l)); return true; } catch (_) { return false; } };
// ctx(): the one audio context, made the first time; null where the browser has no sound.
PE.Sound.ctx = () => {
  let c = PE.Sound.ac;
  if (!c) { const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); if (!C) return null; try { c = PE.Sound.ac = new C(); } catch (_) { return null; }
    c.M = c.createGain(); c.M.gain.value = .9; const L = c.createDynamicsCompressor(); L.threshold.value = -12; L.knee.value = 10; L.ratio.value = 12; L.attack.value = .003; L.release.value = .25; c.M.connect(L); L.connect(c.destination);
    const n = Math.round(c.sampleRate * 2.4), b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
    c.RV = c.createConvolver(); c.RV.buffer = b; c.RV.connect(c.M); const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; c.NB = nb; }
  if (c.state === 'suspended') c.resume().catch(() => {}); return c;
};
// play(s, {pitch, volume}): plays sound s once, now: each step, each layer a wave or noise into its brightness filter, swelling, holding for len or dying away, sweeping, then fading out. Says how long it lasts.
PE.Sound.play = (s, o = {}) => {
  const c = s && PE.Sound.ctx(); if (!c) return 0; s = PE.Sound.one(s); const vol = (o.volume == null ? 80 : o.volume) / 100, pitch = o.pitch || 1, base = s.layers[0].f1 || 220, now = c.currentTime + .01, len = s.len / 1000, k = Math.pow(2, s.sweep / 12);
  let last = 0;
  s.steps.forEach((st, i) => { const t = now + i * s.gap / 1000, up = Math.pow(2, st / 12) * pitch;
    for (const q of s.layers) {
      const f = q.f1 * up, end = t + len + q.rel / 1000 + (q.dec > 0 ? q.dec / 1000 : 0), out = c.createGain(); out.gain.value = vol; out.connect(c.M); last = Math.max(last, end - now);
      if (q.rev > 0) { const w = c.createGain(); w.gain.value = q.rev / 100; out.connect(w); w.connect(c.RV); }
      if (q.echo > 0) { const dn = c.createDelay(2), fb = c.createGain(), w = c.createGain(); dn.delayTime.value = q.echot / 1000; fb.gain.value = Math.min(.85, q.echo / 100 * .8); w.gain.value = q.echo / 100; out.connect(dn); dn.connect(fb); fb.connect(dn); dn.connect(w); w.connect(c.M); }
      const mix = c.createGain(), lp = c.createBiquadFilter(), env = c.createGain(); lp.type = 'lowpass'; lp.Q.value = q.q; const cut = Math.min(q.cut, c.sampleRate / 2 - 100); lp.frequency.setValueAtTime(cut, t);
      if (s.sweep) lp.frequency.exponentialRampToValueAtTime(Math.max(40, Math.min(c.sampleRate / 2 - 100, cut * k)), t + len + q.rel / 1000);
      mix.connect(lp); lp.connect(env); env.connect(out);
      if (q.wave !== 'noise') { const w = c.createOscillator(), g = c.createGain(); w.type = q.wave; w.frequency.setValueAtTime(f, t); w.detune.value = q.det; if (s.sweep) w.frequency.exponentialRampToValueAtTime(Math.max(20, f * k), t + len + q.rel / 1000);
        g.gain.value = 1 - q.noise / 100; w.connect(g); g.connect(mix); w.start(t); w.stop(end + .05);
        if (q.vib > 0 && q.vibd > 0) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = q.vib; lg.gain.value = f * (Math.pow(2, q.vibd / 12) - 1); l.connect(lg); lg.connect(w.frequency); l.start(t); l.stop(end + .05); } }
      if (q.wave === 'noise' || q.noise > 0) { const n = c.createBufferSource(), g = c.createGain(); n.buffer = c.NB; n.loop = true; n.playbackRate.value = q.wave === 'noise' ? Math.min(4, Math.max(.25, up)) : 1; g.gain.value = q.wave === 'noise' ? 1 : q.noise / 100 * .5; n.connect(g); g.connect(mix); n.start(t, Math.random()); n.stop(end + .05); }
      const v = q.vol / 100, a = Math.max(.002, q.att / 1000), gn = env.gain; gn.setValueAtTime(0, t); gn.linearRampToValueAtTime(v, t + a);
      if (q.dec > 0) gn.setTargetAtTime(0, t + a, q.dec / 3500); else { gn.setValueAtTime(v, Math.max(t + a, t + len)); gn.linearRampToValueAtTime(0, t + len + q.rel / 1000 + .002); }
    } });
  return last;
};
// SoundEdit({rules, done}): the maker's sheet: the game's volume; what each thing in a game sounds like (a pick, with a play button); every sound, the ready-made ones by group and yours, each with
// Play and Shape. Shape opens the sound on the synthesizer as SheetBook's editor does: a working copy with a tab for each layer, + Layer (a copy of the one open, quieter) and − Layer, the wave as buttons, every slider with its value and what it
// does, the sound played again a moment after a slider moves, and Save, Save as new and Cancel. A ready-made sound can be changed and saved too (Back to the original undoes it); a game sound also has
// its length, sweep and steps.
PE.SoundEdit = ({rules, done}) => {
  const R = PE.Sound.read(rules), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }, button = (s, f, c = 'pb') => { const b = el('button', c, s); b.type = 'button'; b.onclick = f; return b; };
  const p = el('div', 'panel'); p.id = 'soundE'; document.body.append(p);
  const hear = s => PE.Sound.play(s, {volume: R.volume}), all = () => PE.Sound.all(R);
  const pick = (l, v, f, label) => { const i = el('select'); i.setAttribute('aria-label', label); l.forEach(([k, w]) => { const o = el('option', '', w); o.value = k; o.selected = k === v; i.append(o); }); i.onchange = () => f(i.value); return i; };
  // slide(v, lo, hi, st, f, label, unit, help): a slider with its name and value above it and what it does under it. Room is left to its right to scroll the sheet (touch-action: pan-y; systems.css).
  const fmt = (v, u) => (Math.round(v * 100) / 100) + (u ? ' ' + u : '');
  const slide = (v, lo, hi, st, f, label, unit, help) => { const w = el('div', 'sl'), top = el('div', 'row'), o = el('output', '', fmt(v, unit)), i = el('input'); i.type = 'range'; i.min = lo; i.max = hi; i.step = st; i.value = v; i.setAttribute('aria-label', label);
    i.oninput = () => { o.textContent = fmt(+i.value, unit); f(+i.value, true); }; i.onchange = () => f(+i.value); top.append(el('label', '', label), o); w.append(top, i); if (help) w.append(el('small', '', help)); return w; };
  const row = (words, input) => { const r = el('div', 'setting'); r.append(el('span', '', words), input); return r; };
  function draw() {
    const y = p.firstChild ? p.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'); head.append(el('h1', '', 'Sounds'), button('Done', () => { p.remove(); done(PE.Sound.read(R)); }, 'pb go')); s.append(head);
    s.append(el('p', 'hint', 'Every sound is made on the synthesizer: layers of waves and noise played together, each with its own sliders. Pick what each part of the game sounds like, hear any sound with Play, and Shape any sound to change its layers.'));
    s.append(slide(R.volume, 0, 100, 1, v => { R.volume = v; }, 'Volume', '%'));
    s.append(el('p', 'syshead', 'What the game sounds like')); const ids = [['', 'None'], ...all().map(q => [q.id, q.name])];
    for (const [k, words] of PE.Sound.GAME) { const w = el('div', 'two'); w.append(pick(ids, R.game[k], v => { R.game[k] = v; }, words), button('Play', () => { const q = PE.Sound.find(R, R.game[k]); if (q) hear(q); })); s.append(row(words, w)); }
    for (const g of PE.Sound.GROUPS) { const l = all().filter(q => q.group === g); if (!l.length && g !== 'Yours') continue; s.append(el('p', 'syshead', g === 'Yours' ? 'Your sounds' : g));
      if (g === 'Yours') s.append(el('p', 'hint', l.length ? 'Sounds you made for this world. Everything you save goes into your library too.' : 'None yet: start a blank one, or Save as new from any sound. Everything you save goes into your library too.'), button('Start a blank sound', () => editor({id: '', name: 'New sound', len: 100, sweep: 0, steps: [0], gap: 100, layers: [PE.Sound.layer({})]}, true)));
      for (const q of l) { const r = el('div', 'setting story'), w = el('div', 'two'); w.append(button('Play', () => hear(q)), button('✎ Shape', () => editor(q))); r.append(el('span', '', q.name + (q.edited ? ' (changed)' : '')), w); s.append(r); } }
    // From your library: sounds saved anywhere in this browser that this world hasn't got yet, to hear and to use here.
    const here = new Set([...R.own.map(o => o.id), ...Object.values(R.edited).map(o => 'x' + o.id)]), lib = PE.Sound.lib().filter(q => !here.has(q.id));
    if (lib.length) { s.append(el('p', 'syshead', 'From your library'), el('p', 'hint', 'Sounds you saved in other worlds. Use here puts one in this world.'));
      for (const q of lib) { const r = el('div', 'setting story'), w = el('div', 'two'); w.append(button('Play', () => hear(q)), button('Use here', () => { R.own.push(PE.Sound.one(q)); draw(); })); r.append(el('span', '', q.name), w); s.append(r); } }
    p.replaceChildren(s); s.scrollTop = y;
  }
  // editor(q, fresh): sound q on the synthesizer, as a working copy (fresh: a new sound of yours, kept only on Save).
  function editor(q, fresh) {
    const E = PE.Sound.one(JSON.parse(JSON.stringify(q))), own = fresh || !q.ready, ed = el('div', 'panel'); ed.id = 'soundS'; document.body.append(ed); let at = 0, wait = 0;
    const tryIt = () => { clearTimeout(wait); wait = setTimeout(() => hear(E), 350); }, close = () => { clearTimeout(wait); ed.remove(); draw(); };
    function show() {
      const y = ed.firstChild ? ed.firstChild.scrollTop : 0, s = el('div', 'pane'), head = el('div', 'head'), L = E.layers[at]; head.append(el('h1', '', '✎ ' + E.name), button('▶ Try', () => hear(E), 'pb go')); s.append(head);
      if (own) { const n = el('input'); n.type = 'text'; n.maxLength = 24; n.value = E.name; n.setAttribute('aria-label', 'Name'); n.onchange = () => { E.name = n.value.replace(/\s+/g, ' ').trim().slice(0, 24) || E.name; }; s.append(row('Name', n)); }
      // The whole sound: how long it holds, its sweep and its steps (what a game sound has that a note doesn't).
      const st = el('input'); st.type = 'text'; st.value = E.steps.join(' '); st.setAttribute('aria-label', 'Steps'); st.placeholder = '0'; st.onchange = () => { const l = st.value.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite); E.steps = l.length ? l.slice(0, 8).map(v => Math.max(-24, Math.min(24, Math.round(v)))) : [0]; tryIt(); };
      const d = el('details', 'whole'), sm = el('summary', '', 'The whole sound: length, sweep and steps'); d.open = !!ed.whole; d.ontoggle = () => { ed.whole = d.open; };
      d.append(sm, slide(E.len, 10, 4000, 10, (v, moving) => { E.len = v; if (!moving) tryIt(); }, 'Length', 'ms', 'How long it holds before it fades out (a layer with Decay dies away sooner).'),
        slide(E.sweep, -48, 48, 1, (v, moving) => { E.sweep = v; if (!moving) tryIt(); }, 'Sweep', 'semitones', 'Its pitch and brightness slide up (a whoosh) or down (a blast) over its length.'),
        row('Steps', st), el('small', 'hint', 'It plays again this many semitones up or down: 0 5 is a coin, 0 4 7 12 a level up.'),
        slide(E.gap, 20, 1000, 5, (v, moving) => { E.gap = v; if (!moving) tryIt(); }, 'Time between steps', 'ms'));
      s.append(d);
      // the layers: a tab for each, + Layer and − Layer, as SheetBook's.
      const tabs = el('div', 'tabs'); E.layers.forEach((_, j) => { const b = button(`Layer ${j + 1}`, () => { at = j; show(); }, 'pb' + (j === at ? ' on' : '')); b.setAttribute('aria-pressed', j === at); tabs.append(b); });
      const add = button('+ Layer', () => { E.layers.push(PE.Sound.layer({...E.layers[at], vol: 10})); at = E.layers.length - 1; show(); tryIt(); }), sub = button('− Layer', () => { E.layers.splice(at, 1); at = 0; show(); tryIt(); });
      add.disabled = E.layers.length >= 12; sub.disabled = E.layers.length < 2; tabs.append(add, sub); s.append(tabs);
      const waves = el('div', 'seg'); for (const [k, w] of PE.Sound.WAVES) { const b = button(w, () => { L.wave = k; show(); tryIt(); }, 'pb' + (L.wave === k ? ' on' : '')); b.setAttribute('aria-pressed', L.wave === k); waves.append(b); } s.append(row('Wave', waves));
      for (const [k, words, lo, hi, step, unit, help] of PE.Sound.PARAMS) s.append(slide(L[k], lo, hi, step, (v, moving) => { L[k] = v; if (!moving) tryIt(); }, words, unit, help));
      const keep = el('div', 'two'); keep.append(button('Save', () => { save(false); }, 'pb go'), button('Save as new', () => { save(true); }), button('Cancel', close)); s.append(keep);
      const more = el('div', 'two'); if (q.ready && q.edited) more.append(button('Back to the original', () => { delete R.edited[q.id]; close(); })); if (!fresh && !q.ready) more.append(button('Delete this sound', () => { R.own = R.own.filter(o => o.id !== q.id); for (const k in R.game) if (R.game[k] === q.id) R.game[k] = ''; close(); }));
      if (more.children.length) s.append(more); ed.replaceChildren(s); s.scrollTop = y;
    }
    // save(asNew): Save keeps the changes on this sound (a ready-made one is kept as changed); Save as new makes a sound of yours, named apart from the rest.
    function save(asNew) { const c = PE.Sound.one(E); delete c.ready; delete c.group; delete c.edited;
      if (asNew || fresh) { let n = asNew && !fresh && c.name === q.name ? c.name + ' (mine)' : c.name, i = 2; const b0 = n; while (all().some(o => o.name === n)) n = b0 + ' ' + i++; const o = {...c, id: 'u' + Date.now().toString(36).slice(-6) + R.own.length, name: n.slice(0, 24)}; R.own.push(o); PE.Sound.keep(o); }
      else if (q.ready) { R.edited[q.id] = {...c, id: q.id, name: q.name}; PE.Sound.keep({...c, id: 'x' + q.id, name: (q.name + ' (changed)').slice(0, 24)}); } else { const k = R.own.findIndex(o => o.id === q.id); if (k >= 0) { R.own[k] = {...c, id: q.id}; PE.Sound.keep(R.own[k]); } }
      close(); }
    show(); tryIt();
  }
  draw(); return {el: p, close: () => p.remove()};
};
