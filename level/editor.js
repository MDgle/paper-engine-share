// THE WORLD EDITOR: an empty field to fill. You walk about in the world you are making, from area to area through its doors; Add puts things in it, a tap changes them, and Save as a game writes one HTML file with every area
// of the world and only the parts they use (engine/save.js). Worlds are kept on the phone as you go, each apart from the others. Every name and size here is a placeholder.
(() => {
const $ = id => document.getElementById(id), keep = PE.Keep('paperengine-'), row = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
// The worlds kept (level/sides.js), all their areas, which world is open (wid) and which area of it (id). level: the open area as it is played, with what counts for the whole world laid over it.
const {all, worlds} = Worlds(keep); let wid = keep.get('world', null), id = null, level = null, placing = null, kept = true;
const people = o => PE.People({}).look(o), me = () => people(keep.get('look', null) || PE.People({}).random());
const newId = () => 'l' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), numbered = (w, l) => { let n = 1; while (l.some(q => q.name === `${w} ${n}`)) n++; return `${w} ${n}`; }, world = () => worlds[wid], areas = () => world().areas.filter(k => all[k]);
const SHARED = ['look', 'fronts', 'eyes', 'systems', 'combat', 'weapons', 'weapon', 'anims', 'story', 'items', 'talks', 'quests', 'stats', 'battle', 'title', 'sound'], same = v => JSON.parse(JSON.stringify(v)), over = k => ({...all[k], ...Object.fromEntries(SHARED.map(q => [q, same(world()[q] ?? null)]))});
// fresh(): a new world of one empty area, opened.
function fresh() { const k = newId(), l = PE.Level.fresh('Area 1', me()); all[k] = l; worlds[k] = {name: numbered('World', Object.values(worlds)), areas: [k], start: k, open: k, ...Object.fromEntries(SHARED.map(q => [q, l[q]]))}; wid = id = k; }
// area(s): door s leads to a new area: empty, with the ground, sky and outfits of the one it is reached from, and a door back on the side you come in by. Gives its id. blank: nobody has been there yet.
function area(s) {
  const k = newId(), l = {...PE.Level.fresh(numbered('Area', areas().map(k => all[k]))), backdrop: same(level.backdrop), outfits: same(level.outfits), blank: true}, b = host.world.bounds, long = Math.min(s.long, s.turn ? l.deep : l.wide), out = s.turn ? s.x > b.x1 / 2 : s.z > b.z1 / 2;
  l.things = [{...PE.Kinds.way.fresh(), kind: 'way', turn: s.turn, to: id, long, by: s.by, x: s.turn ? out ? .6 : l.wide - .6 : l.wide / 2, z: s.turn ? l.deep / 2 : out ? .6 : l.deep - .6}]; l.start = {x: l.wide / 2, z: 7}; all[k] = l; world().areas.push(k); return k;
}
// openWorld(k): which world, and the area of it last worked on. What can't be read is left alone, and an empty world opened.
function openWorld(k) { wid = k; const w = world(); if (!w || !areas().length) return fresh(); id = all[w.open] ? w.open : areas()[0]; if (!all[w.start]) w.start = areas()[0]; }
openWorld(worlds[wid] ? wid : Object.keys(worlds)[0]); try { level = PE.Level.read(over(id), id); } catch (_) { fresh(); level = PE.Level.read(over(id), id); }
const mirror = PE.Mirror({el: $('mirror'), page: '../paperfigure/index.html'}), shut = () => ['menu', 'plan', 'back', 'form', 'wear', 'save', 'mirror', 'play'].some(k => !$(k).hidden);
const host = PE.Game({level, keep, tools(h) { h.shape = PE.Shape({host: h, levels: () => [level, h.level]}); placing = PE.Placing({host: h, keep, mirror, word: 'Add', inside: true, send: {words: 'Copy to tests', go: s => sides.go(s)}, systems: {craft(k, which) { if (k === 'combat') $(which === 'weapons' ? 'weaponsB' : 'rulesB').onclick(); if (k === 'story') storyList(); if (k === 'items') itemList(); if (k === 'dialogue') talkList(); if (k === 'quests') questList(); if (k === 'stats') statRules(); if (k === 'battle') battleRules(); if (k === 'title') titleRules(which); if (k === 'sound') soundRules(); }, list: () => Object.entries(PE.SYS).map(([k, s]) => [k, s.name, s.says, !!level.systems[k], s.styles, level.systems[k], s.craft, s.section, s.example]), set(k, on) { if (on) level.systems[k] = on === true && PE.SYS[k].styles ? PE.SYS[k].styles[0][0] : on; else delete level.systems[k]; if (on && k === 'story' && !level.story) level.story = PE.Story.example(); if (on && k === 'items') { if (!level.items) level.items = PE.Items.example(); level.systems.bag = level.systems.bag || true; } if (on && k === 'dialogue' && !level.talks) level.talks = PE.Dialogue.example(); if (on && k === 'quests' && !level.quests) level.quests = PE.Quests.example(); if (on && k === 'stats' && !level.stats) level.stats = PE.Stats.example(); if (on && k === 'battle' && !level.battle) level.battle = PE.Battle.example(); if (on && k === 'title' && !level.title) level.title = PE.Title.example(); if (on && k === 'sound' && !level.sound) level.sound = PE.Sound.example(); store(); }}, can: () => !shut(), changed}); h.area = area; h.editStory = after => storyList(after); h.editItems = after => itemList(after); h.editTalks = after => talkList(after); h.editQuests = after => questList(after); h.levels = () => areas().filter(k => k !== id).map(k => [k, all[k].name]); return {...placing, travel, busy: () => placing.busy() || shut(), shut: () => placing.shut() || shut()}; }});
const sides = Sides({me: 'level', other: 'test', keep, sleep: on => { host.asleep = on || !$('play').hidden; host.pad.clear(); }, shown() { level.fronts = host.view.fronts = sides.flag(wid, 'fronts'); level.eyes = sides.flag(wid, 'eyes'); host.eyes.set(level.eyes); store(); const s = sides.brought(); if (s) placing.fresh(s.kind, s); }});
function store() {
  level.things = host.placed.data(); all[id] = level; const w = world(); w.open = id; for (const q of SHARED) w[q] = same(level[q] ?? null);
  kept = keep.set('levels', all) && keep.set('worlds', worlds) && keep.set('world', wid) && keep.set('level', id); $('where').textContent = areas().length > 1 ? `${w.name}: ${level.name}` : w.name; $('undoB').hidden = !placing.undos();
}
// changed(): something was put down, changed or taken away. An area nobody has been in yet goes again with the last door to it.
function changed() { store(); const w = world(), gone = areas().filter(k => all[k].blank && k !== id && k !== w.start && !areas().some(q => all[q].things.some(t => t.kind === 'way' && t.to === k))); if (gone.length) { for (const k of gone) delete all[k]; w.areas = w.areas.filter(k => !gone.includes(k)); store(); } }
for (const [name, words, f] of [['testB', 'Test', () => { placing.stop(); store(); sides.go(); }], ['menuB', 'Menu', menu], ['sysB', 'Systems', () => placing.sysMenu()], ['addB', 'Add', () => placing.menu()], ['libB', 'Library', () => placing.library()], ['undoB', 'Undo', () => placing.undo()]]) { const b = row('button', 'pb'); b.id = name; if (name === 'testB') b.className += ' go'; b.textContent = words; b.onclick = f; $('top').append(b); } { const s = row('span'); s.id = 'where'; $('top').append(s); } store(); sides.tests(wid); { const s = sides.brought(); if (s) setTimeout(() => placing.fresh(s.kind, s), 90); }
// turnTo(k, x, z): area k of the open world, with you at x, z, or where it begins.
function turnTo(k, x, z) { placing.stop(); placing.forget(); id = k; level = PE.Level.read(over(k), k); host.go(level, x, z); store(); }
// travel(to, n): through the nth door to that area: you come out at its door back.
function travel(to, n) { store(); const w = PE.Places(() => all).back(id, to, n), l = PE.Level.read(all[to], to), [x, z] = host.out(l, w); turnTo(to, x, z); host.you.way = [x < l.wide / 2 ? 1 : -1, 0]; host.fade = 1.2; host.pad.clear(); }

// ----- The menu: this world and its areas, then the other worlds.
// line(name, small, on, go, drop): a row of a list: a button that goes there, and one that deletes it, asked twice.
function line(name, small, on, go, drop) {
  const e = row('div', 'mine'), a = row('button', 'pb' + (on ? ' on' : '')), w = row('span'), n = row('small'); w.textContent = name; n.textContent = small; w.append(n); a.append(w); a.onclick = () => { go(); $('menu').hidden = true; }; e.append(a);
  if (drop) { const x = row('button', 'pb'); x.textContent = 'Delete'; x.onclick = () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Sure?'; return; } drop(); menu(); }; e.append(x); } return e;
}
function dropArea(k) {
  const w = world(); placing.stop(); store(); w.areas = w.areas.filter(q => q !== k); delete all[k]; if (w.start === k) w.start = areas()[0]; for (const q of areas()) for (const t of all[q].things) if (t.kind === 'way' && t.to === k) t.to = ''; const at = host.you; if (k === id) turnTo(w.start); else turnTo(id, at.x, at.z);
}
function dropWorld(k) { store(); for (const q of worlds[k].areas) delete all[q]; delete worlds[k]; sides.drop(k); if (k === wid) { openWorld(Object.keys(worlds)[0]); turnTo(id); } else store(); }
function menu() {
  frontsB(); const w = world(), many = (n, one) => n === 1 ? `1 ${one}` : `${n} ${one}s`, l = areas();
  $('name').value = w.name; $('area').value = level.name; if (!$('said').textContent && !kept) $('said').textContent = 'This browser is not keeping worlds. Save as a game before you leave.';
  $('areas').replaceChildren(...l.map(k => line(all[k].name, many(all[k].things.length, 'thing') + (k === w.start ? ', the game starts here' : ''), k === id, () => { if (k !== id) { store(); turnTo(k); } }, l.length > 1 && (() => dropArea(k)))));
  $('levels').replaceChildren(...Object.keys(worlds).map(k => line(worlds[k].name, many(worlds[k].areas.length, 'area'), k === wid, () => { if (k !== wid) { store(); openWorld(k); turnTo(id); } }, () => dropWorld(k))));
  $('menu').hidden = false; host.pad.clear();
}
document.querySelectorAll('[data-shut]').forEach(b => { b.onclick = () => { b.closest('.panel').hidden = true; $('said').textContent = ''; }; });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('play').hidden && $('mirror').hidden) { $('menu').hidden = $('plan').hidden = $('save').hidden = $('back').hidden = $('form').hidden = $('wear').hidden = true; } });
$('name').onchange = () => { world().name = $('name').value.trim().slice(0, 40) || world().name; store(); menu(); };
$('area').onchange = () => { level.name = $('area').value.trim().slice(0, 40) || level.name; store(); menu(); };
$('new').onclick = () => { store(); fresh(); turnTo(id); $('menu').hidden = true; };
$('look').onclick = () => { $('menu').hidden = true; mirror.open(host.you.look, l => { host.you.look = level.look = host.people.look(l); store(); }); };
// Rules of fighting: the combat crafter opens on this world's rules (level.combat, shared by its areas) and Use keeps what it ends on; a fight already going here takes them at once.
// Weapons: the weapon maker opens on this world's weapons (level.weapons, and level.weapon, the one you start with); Use keeps them, and a fight already going here has them at once.
$('weaponsB').onclick = () => { $('menu').hidden = true; mirror.open({weapons: level.weapons || [], weapon: level.weapon || '', combat: level.combat || null}, r => { level.weapons = Array.isArray(r.weapons) ? r.weapons : []; level.weapon = typeof r.weapon === 'string' ? r.weapon : ''; for (const w of level.weapons) PE.WeaponAdd(w.id, w); if (host.combat && PE.Weapons[level.weapon]) host.combat.arm(level.weapon); store(); }, 'weaponmaker'); };
// Animations: the pose maker opens on this world's own (level.anims, shared by its areas; none: it plays your library's) with its weapons to hold; Use keeps them, and they play here at once.
$('animsB').onclick = () => { $('menu').hidden = true; mirror.open({anims: level.anims || null, weapons: level.weapons || [], weapon: level.weapon || ''}, r => { const a = PE.Anims.readAll(r.anims); if (a) level.anims = a; else delete level.anims; PE.Anims.world(level.anims || null); store(); }, 'posemaker'); };
// Switches and numbers (engine/story.js): the maker's list for this world, shared by its areas (level.story); a game already going here takes the new list at once.
function storyList(after) { if (!after) placing.stop(); PE.StoryEdit({list: level.story || PE.Story.example(), done(l) { level.story = l; if (host.story) host.story.define(l); store(); if (after) after(l); }}); }
// Items (engine/items.js): the maker's list of things to carry, shared the same way (level.items). Turning Items on turns the Inventory on too, where they show.
function itemList(after) { if (!after) placing.stop(); PE.ItemEdit({list: level.items || PE.Items.example(), story: () => level.story || PE.Story.example(), stats: () => level.stats || PE.Stats.example(), done(l) { level.items = l; if (host.items) host.items.define(l); store(); if (after) after(l); }}); }
// Conversations (engine/dialogue.js): the world's list (level.talks), shared the same way; the lines can open the switches and numbers, and the items, to change them.
function talkList(after) { if (!after) placing.stop(); PE.TalkEdit({list: level.talks || PE.Dialogue.example(), story: () => level.story || PE.Story.example(), items: () => level.items || PE.Items.example(), storyEdit: storyList, itemEdit: itemList, done(l) { level.talks = l; if (host.dialogue) host.dialogue.define(l); store(); if (after) after(l); }}); }
// Quests (engine/quests.js): the world's list (level.quests), shared the same way.
function questList(after) { if (!after) placing.stop(); PE.QuestEdit({list: level.quests || PE.Quests.example(), story: () => level.story || PE.Story.example(), items: () => level.items || PE.Items.example(), storyEdit: storyList, itemEdit: itemList, done(l) { level.quests = l; if (host.quests) host.quests.define(l); store(); if (after) after(l); }}); }
// Levels and stats (engine/stats.js): the world's rules (level.stats), shared the same way.
function statRules(after) { if (!after) placing.stop(); PE.StatsEdit({rules: level.stats || PE.Stats.example(), done(l) { level.stats = l; if (host.stats) host.stats.define(l); store(); if (after) after(l); }}); }
// Turn-based battles (engine/battle.js): the world's rules (level.battle), shared the same way.
// The title screen (engine/title.js): the world's settings (level.title), shared the same way.
// Sound (engine/sound.js): the world's sounds (level.sound), shared the same way.
function soundRules() { placing.stop(); PE.SoundEdit({rules: level.sound || PE.Sound.example(), done(l) { level.sound = l; if (host.sound) host.sound.define(l); store(); }}); }
function titleRules(which = 'title') { placing.stop(); PE.Title.craft(host, which, level.title || PE.Title.example(), l => { level.title = l; store(); }); }
function battleRules(after) { if (!after) placing.stop(); PE.BattleEdit({rules: level.battle || PE.Battle.example(), done(l) { level.battle = l; if (host.battle) host.battle.define(l); store(); if (after) after(l); }}); }
$('rulesB').onclick = () => { $('menu').hidden = true; mirror.open(level.combat || {}, r => { level.combat = PE.CombatRead ? PE.CombatRead(r) : r; if (host.combat && host.combat.rules) host.combat.rules(level.combat); store(); }, 'combatcrafter'); };
$('here').onclick = () => { if (host.you.car) host.use(); level.start = {x: Math.round(host.you.x * 10) / 10, z: Math.round(host.you.z * 10) / 10}; world().start = id; store(); menu(); $('said').textContent = 'The game now starts where you stand.'; };
const frontsB = () => { $('eyes').textContent = `Camera: ${level.eyes === 'pick' ? 'player picks' : PE.Eyes.says(level.eyes).toLowerCase()}`; $('eyes').setAttribute('aria-pressed', !!level.eyes); $('fronts').textContent = `Front views: ${level.fronts ? 'on' : 'off'}`; $('fronts').setAttribute('aria-pressed', level.fronts); };
$('fronts').onclick = () => { level.fronts = host.view.fronts = !level.fronts; store(); frontsB(); };
$('eyes').onclick = () => { { const l = [false, 'ahead', true, 'shoulder', 'pick']; level.eyes = l[(l.indexOf(level.eyes) + 1) % l.length]; } host.eyes.set(level.eyes); store(); frontsB(); };
// The backdrop: what is far behind the area, seen while you pick. It goes with the area, and the saved game holds only the one picked.
function backdrop() {
  const B = PE.Backdrop, c = level.backdrop, names = l => Object.entries(l).map(([k, q]) => [k, q.name || (Array.isArray(q) ? q[0] : q)]), set = (k, v) => { c[k] = v; host.level.backdrop = c; store(); backdrop(); };
  $('backL').replaceChildren(...[['look', 'Far away', names(B.LOOKS)], ['sky', 'Sky', names(B.SKIES)], ['land', 'Ground', names(B.LANDS)], ['trees', 'Trees around'], ['fence', 'Fence around']].map(([k, t, l]) => {
    const e = row('div', 'setting'), n = row('span'); n.textContent = t; e.append(n); if (l) { const s = row('select'); s.setAttribute('aria-label', t); for (const [v, w] of l) s.add(new Option(w, v, false, v === c[k])); s.onchange = () => set(k, s.value); e.append(s); return e; }
    const two = row('div', 'two'); for (const [v, w] of [[true, 'Yes'], [false, 'No']]) { const b = row('button', 'pb' + (c[k] === v ? ' on' : '')); b.textContent = w; b.setAttribute('aria-pressed', c[k] === v); b.onclick = () => set(k, v); two.append(b); } e.append(two); return e; }));
}
$('backB').onclick = () => { backdrop(); $('menu').hidden = true; $('back').hidden = false; }; $('backX').onclick = () => { $('back').hidden = true; };
// ----- Check this area (engine/plan.js): what clashes in it, each with where it is (east, north), and the area from above with grid numbers and the clashes ringed in red. It is the
// same check an AI runs on an area it writes in code (docs/AI_LEVELS.md).
$('planB').onclick = () => {
  $('menu').hidden = true; store(); const l = {...level, things: host.placed.data()}, c = PE.Plan.check(l, host), li = t => { const e = row('li'); e.textContent = t; return e; };
  $('planS').textContent = c.length ? `${c.length === 1 ? 'One thing' : c.length + ' things'} to look at, ringed in red on the map.` : 'Nothing clashes.';
  $('planL').replaceChildren(...c.map(q => li(`At ${q.x},${q.z}: ${q.says}`))); $('planM').innerHTML = PE.Plan.map(l, host); $('plan').hidden = false; host.pad.clear();
};
// Which kinds of outfit the people of this area wear. A street can have its own, in its options.
function wears(says) {
  const O = PE.Outfits; $('wearS').textContent = says || `New people wear: ${O.says(O.read(level.outfits), 'everyday clothes')}. A street can have its own: tap it.`;
  $('wearL').replaceChildren(O.picker(O.read(level.outfits), l => { level.outfits = host.level.outfits = l; store(); wears(); }));
}
host.people.someone = () => PE.Outfits.someone(host);
$('wearB').onclick = () => { wears(); $('menu').hidden = true; $('wear').hidden = false; }; $('wearX').onclick = () => { $('wear').hidden = true; };
$('wearA').onclick = () => { let n = 0; placing.all(l => { const r = PE.Outfits.redress(host, l); n = r[1]; return r[0]; }); store(); wears(n ? `${n === 1 ? 'One person has' : n + ' people have'} new clothes. Undo takes it back.` : 'Nobody lives here yet.'); };
// How big the place is, side by side. North is away from you as you begin.
// The map of it stands in the middle: everything in it from above, you, and, dashed, how big it was before the last tap.
let grew = null; function form(says = '') {
  const {wide, deep} = host.shape.now(), ft = n => `${Math.round(n * 2)} ft`; $('formS').textContent = says || `${ft(wide)} from west to east, ${ft(deep)} from south to north`; document.querySelectorAll('#formL .side').forEach(e => e.remove());
  ['West', 'East', 'South', 'North'].forEach((t, i) => { const e = row('div', 'side ' + t.toLowerCase()), n = row('span'); n.textContent = t; const b = [['\u2212', -10, 'less'], ['+', 10, 'more']].map(([words, d, say]) => { const b = row('button', 'pb'); b.textContent = words; b.setAttribute('aria-label', `${t}: 20 feet ${say}`); b.onclick = () => { const o = [0, 0, 0, 0], was = host.shape.now(); o[i] = d; placing.keep(); const no = host.shape.by(...o); if (no) placing.drop(); else { grew = [i === 0 ? d : 0, i === 2 ? d : 0, was.wide, was.deep]; store(); } form(no || ''); }; return b; }); e.append(b[0], n, b[1]); $('formL').append(e); });
  plan();
}
function plan() {
  const c = $('formM'), r = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, {wide, deep} = host.shape.now(), o = grew || [0, 0, wide, deep], g = c.getContext('2d'); if (!W) return; c.width = W * r; c.height = H * r; g.scale(r, r);
  const x0 = Math.min(0, o[0]), z0 = Math.min(0, o[1]), x1 = Math.max(wide, o[0] + o[2]), z1 = Math.max(deep, o[1] + o[3]), k = Math.min((W - 8) / (x1 - x0), (H - 8) / (z1 - z0)), X = x => W / 2 + (x - (x0 + x1) / 2) * k, Z = z => H / 2 - (z - (z0 + z1) / 2) * k;
  const rect = (q, fill, line, w = 1) => { const a = [X(q.x0), Z(q.z1), (q.x1 - q.x0) * k, (q.z1 - q.z0) * k]; g.beginPath(); if (q.round) g.ellipse(a[0] + a[2] / 2, a[1] + a[3] / 2, a[2] / 2, a[3] / 2, 0, 0, 7); else g.rect(...a); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } }, whole = {x0: 0, x1: wide, z0: 0, z1: deep};
  rect(whole, PE.Backdrop.LANDS[level.backdrop.land][2]); g.save(); g.beginPath(); g.rect(X(0), Z(deep), wide * k, deep * k); g.clip();
  const all = level.things.flatMap(s => { const K = PE.Kinds[s.kind]; if (K && K.onMap) return K.onMap(host, s); const q = host.placed.room(s); return [{...q, c: '#6b6480', small: true}]; }), low = all.filter(q => q.c && q.name == null).sort((a, b) => (a.up || 0) - (b.up || 0)), high = all.filter(q => q.c && q.name != null);
  for (const q of low) rect(q, q.c); for (const q of high) { rect(q, q.c, PE.INK, 1.2); const w = (q.x1 - q.x0) * k; g.font = '600 11px "Exo 2",system-ui,sans-serif'; if (q.name && w > g.measureText(q.name).width + 4 && (q.z1 - q.z0) * k > 13) { g.fillStyle = PE.INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.name, X((q.x0 + q.x1) / 2), Z((q.z0 + q.z1) / 2)); } } g.restore();
  rect(whole, null, PE.INK, 2.5); if (grew) { g.setLineDash([5, 4]); rect({x0: o[0], x1: o[0] + o[2], z0: o[1], z1: o[1] + o[3]}, null, '#c0453d', 1.8); g.setLineDash([]); }
  g.beginPath(); g.arc(X(host.you.x), Z(host.you.z), 5, 0, 7); g.fillStyle = '#d8323c'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); c.setAttribute('aria-label', `A map of the place, with ${level.things.length} things in it`);
}
addEventListener('resize', () => { if (!$('form').hidden) plan(); });
$('formB').onclick = () => { grew = null; $('menu').hidden = true; $('form').hidden = false; form(); }; $('formX').onclick = () => { $('form').hidden = true; };
$('full').onclick = () => { const d = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen ? d.requestFullscreen() : Promise.reject()).catch(() => {}); };
$('home').onclick = e => { if (PE.inside('level')) { e.preventDefault(); parent.postMessage({paper: 'home'}, '*'); } };
// A saved game, opened again as a world of its own, all its areas with it.
$('openB').onclick = () => $('file').click();
$('file').onchange = async () => {
  const f = $('file').files[0]; $('file').value = ''; if (!f) return;
  try { const l = PE.Save.read(await f.text()), k = newId(), ids = {}, more = l.places || {}; store(); if (l.id) ids[l.id] = k; Object.keys(more).forEach((q, i) => { ids[q] = `${k}p${i}`; }); delete l.places; const name = l.world || l.name; delete l.world; for (const q of [l, ...Object.values(more)]) for (const t of q.things) if (t.kind === 'way') t.to = ids[t.to] || '';
    for (const q in more) all[ids[q]] = more[q]; all[k] = l; worlds[k] = {name, areas: [k, ...Object.keys(more).map(q => ids[q])], start: k, open: k, ...Object.fromEntries(SHARED.map(q => [q, l[q]]))}; openWorld(k); turnTo(k); $('menu').hidden = true; } catch (e) { $('said').textContent = e.message; }
};

// ----- Save as a game.
let made = null, url = null;
async function save() {
  store(); $('menu').hidden = true; for (const k of ['inside', 'outside']) $(k).replaceChildren(); $('size').textContent = 'Making the file...'; $('download').removeAttribute('href'); $('save').hidden = false;
  try { const w = world(); made = await PE.Save.make({...PE.Level.read(over(w.start), w.start), world: w.name}, Object.fromEntries(areas().map(k => [k, all[k]])), true); } catch (e) { $('size').textContent = `It could not be made: ${e.message}`; return; }
  $('size').textContent = `${made.name}, ${made.size} KB`; const say = (k, l, first) => $(k).append(...[...first, ...l.map(p => `${p.is} (${p.size} KB)`)].map(w => { const e = row('li'); e.textContent = w; return e; }));
  say('inside', made.inside, ['You, moving about, and the field', ...(made.places ? [`All ${made.places + 1} areas of this world`] : [])]); say('outside', made.outside, []); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([made.html], {type: 'text/html'})); $('download').href = url; $('download').download = made.name;
}
$('saveB').onclick = save;
// Where a page may not start a download itself, the page round it can offer to keep the file: PE_SAVE(name, text), in the window this one stands in.
$('download').onclick = e => { let keepIt = null; try { keepIt = parent !== window && parent.PE_SAVE; } catch (_) {} if (keepIt && made) { e.preventDefault(); keepIt(made.name, made.html).catch(() => { $('size').textContent = 'The file was not saved.'; }); } };
$('try').onclick = () => { if (!made) return; const f = row('iframe'); f.title = 'Your saved game'; f.allow = 'fullscreen'; f.srcdoc = made.html; f.onload = () => f.contentWindow.focus(); $('play').append(f); $('play').hidden = false; host.asleep = true; };
$('playX').onclick = () => { $('play').querySelector('iframe').remove(); $('play').hidden = true; host.asleep = false; };
// For the tests.
window.Editor = {host, placing, get level() { return level; }, get made() { return made; }, save, all, worlds, get world() { return wid; }};
})();
