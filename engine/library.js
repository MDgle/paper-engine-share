// PAPER ENGINE, library: everything you keep to make games with, in one place.
// Each maker keeps its own in this browser, where it always has; the library reads them all from there (SHELVES), so nothing already kept moves or is lost. PE.Library gives: SHELVES, items(shelf) (what is
// on a shelf: [{name, words, value}]), remove(shelf, item), count(), backup() (everything as one text, to keep somewhere else) and restore(text) (a backup's added to what is here, nothing here replaced;
// says how many came in). A world takes what it uses with it when saved as a game (engine/save.js), so the library is for making, not playing.
// PART needs: base
PE.Library = (() => {
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };
  const list = k => { const l = get(k, []); return Array.isArray(l) ? l : []; }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // KINDS: what a placed thing kept as a preset is, for its shelf: buildings, animals, people and the rest.
  const KINDS = {building: ['buildings', 'Building'], medhouse: ['buildings', 'House'], medtown: ['buildings', 'Town building'], animal: ['animals', 'Animal'], person: ['people', 'Person'], fighter: ['people', 'Fighter'],
    car: ['things', 'Car'], tree: ['things', 'Tree'], bench: ['things', 'Bench'], desk: ['things', 'Desk'], fence: ['things', 'Fence'], furniture: ['things', 'Furniture'], lamp: ['things', 'Lamp'], dummy: ['things', 'Dummy'], patch: ['things', 'Patch'], street: ['things', 'Street'], way: ['things', 'Area Door']};
  const kindOf = p => KINDS[p && p.set && p.set.kind] || ['things', p && p.set && p.set.kind || 'Thing'];
  const ANIM = 'pe-anim-own', NAMES = Object.fromEntries([...(PE.Anims && PE.Anims.BODY.map(b => [b[0], b[1]]) || []), ...(PE.Anims && PE.Anims.MOVES || [])]);
  // SHELVES: [id, words, what it holds, where it is kept, how to read it]. Each read gives [{name, words, value}], and remove takes one away where it is kept.
  const lister = (key, name, words) => ({key, items: () => list(key).filter(Boolean).map(v => ({name: name(v), words: words ? words(v) : '', value: v})), remove: it => put(key, list(key).filter(v => !same(v, it.value)))});
  const things = sort => ({key: 'paperengine-presets', items: () => list('paperengine-presets').filter(p => p && p.set && kindOf(p)[0] === sort).map(p => ({name: p.name, words: kindOf(p)[1], value: p})), remove: it => put('paperengine-presets', list('paperengine-presets').filter(v => !same(v, it.value)))});
  const SHELVES = [
    ['looks', 'Characters', 'Looks kept from Paper Figure.', lister('pe-library-looks', v => v.name, v => v.look && v.look.person === 'woman' ? 'Woman' : 'Man')],
    ['pals', 'Palettes', 'Paper Figure\'s palettes: what Random may use.', {key: 'pe-library-pals', items: () => Object.entries(get('pe-library-pals', {}) || {}).filter(([id, p]) => p && !['all', 'male', 'female'].includes(id)).map(([id, p]) => ({name: p.name, words: `${Object.keys(p.off || {}).length} crossed out`, value: id})),
      remove: it => { const o = get('pe-library-pals', {}) || {}; delete o[it.value]; return put('pe-library-pals', o); }}],
    ['animals', 'Animals', 'Animals kept from Animal Figure.', lister('pe-library-animals', v => v.name, v => String(v.kind || ''))],
    ['weapons', 'Weapons', 'Weapons saved in the weapon maker.', lister('pe-weapon-maker', v => v.name || 'Weapon', v => v.anims ? 'with its own animations' : '')],
    ['rules', 'Rules of fighting', 'Presets saved in the combat crafter.', lister('pe-combat-crafter-presets', v => v[0], () => '')],
    ['anims', 'Animations in the game', 'Animations from the pose maker, played instead of the defaults.', {key: ANIM, items: () => { const o = get(ANIM, {}) || {}, out = [];
      for (const [id, a] of Object.entries(o.body || {})) out.push({name: NAMES[id] || id, words: `The body, ${(a.frames || []).length} frames`, value: ['body', id]});
      for (const [k, s] of Object.entries(o.kinds || {})) for (const [id, a] of Object.entries(s || {})) out.push({name: NAMES[id] || id, words: `${(PE.Weapons && PE.Weapons[k] ? PE.Weapons[k].name : k)}, ${(a.frames || []).length} frames`, value: ['kinds', k, id]}); return out; },
      remove: it => { const o = get(ANIM, {}) || {}; if (it.value[0] === 'body') delete (o.body || {})[it.value[1]]; else delete ((o.kinds || {})[it.value[1]] || {})[it.value[2]]; return put(ANIM, o); }}],
    ['sounds', 'Sounds', 'Sounds saved in the sound maker (Sound in the Systems menu).', lister('pe-library-sounds', v => v.name || 'Sound', v => `${(v.layers || []).length} layer${(v.layers || []).length === 1 ? '' : 's'}`)],
    ['poses', 'Animations of your own', 'Saved in the pose maker apart from the game\'s.', lister('pe-pose-anims', v => v.name, v => `${(v.frames || []).length} frames`)],
    ['buildings', 'Buildings', 'Presets kept in the World editor.', things('buildings')],
    ['insides', 'Building insides', 'Insides kept in the World editor.', lister('paperengine-insides', v => v.name, v => `${(v.within || []).length} things`)],
    ['people', 'People', 'Presets kept in the World editor: townspeople and fighters.', things('people')],
    ['placedanimals', 'Placed animals', 'Presets kept in the World editor.', things('animals')],
    ['things', 'Other things', 'Presets kept in the World editor: cars, trees, furniture and the rest.', things('things')]
  ].map(([id, name, words, s]) => ({id, name, words, ...s})).concat(
    // A module's shelves (engine/modules.js): read from its module.json alone, each a list kept as pe-library-<its id>, so the Library runs none of a module's code.
    (PE.Modules ? PE.Modules.shelves() : []).map(q => ({id: q.id, name: q.name, words: `${q.words}${q.words ? ' ' : ''}From the module ${q.module}.`, ...lister(q.key, v => v && v.name || 'Kept', v => v && typeof v.words === 'string' ? v.words : '')})));
  const BY = Object.fromEntries(SHELVES.map(s => [s.id, s]));
  const items = id => { try { return BY[id].items(); } catch (_) { return []; } }, remove = (id, it) => BY[id].remove(it);
  const count = () => SHELVES.reduce((t, s) => t + items(s.id).length, 0);
  // backup(): every place the library reads, as it is kept, in one text.
  const KEYS = [...new Set(SHELVES.map(s => s.key))];
  const backup = () => JSON.stringify({paperengine: 'library', v: 1, keep: Object.fromEntries(KEYS.map(k => [k, get(k, null)]).filter(([, v]) => v != null))});
  // restore(text): a backup's put in beside what is here. A list keeps all of its own and takes each of the backup's it hasn't got; one with the name of one of its own but different gets a number
  // (a weapon a new id too). Palettes and the game's animations take only those it hasn't got. Says {came, error}.
  function restore(text) {
    let o; try { o = JSON.parse(String(text).slice(String(text).indexOf('{'), String(text).lastIndexOf('}') + 1)); } catch (_) { return {came: 0, error: 'That isn\'t a library backup.'}; }
    if (!o || o.paperengine !== 'library' || !o.keep || typeof o.keep !== 'object') return {came: 0, error: 'That isn\'t a library backup.'}; let came = 0;
    const nameOf = (k, v) => k === 'pe-combat-crafter-presets' ? v[0] : v && v.name, rename = (k, v, n) => k === 'pe-combat-crafter-presets' ? [n, v[1]] : {...v, name: n, ...(k === 'pe-weapon-maker' ? {id: 'w' + Date.now().toString(36) + came} : {})};
    for (const k of KEYS) { const b = o.keep[k]; if (b == null) continue;
      if (k === 'pe-library-pals') { const h = get(k, {}) || {}; for (const [id, p] of Object.entries(b || {})) if (p && typeof p.name === 'string' && !h[id]) { h[id] = p; if (!['all', 'male', 'female'].includes(id)) came++; } put(k, h); continue; }
      if (k === ANIM) { const h = get(k, {}) || {}; h.body = h.body || {}; h.kinds = h.kinds || {}; for (const [id, a] of Object.entries(b.body || {})) if (!h.body[id]) { h.body[id] = a; came++; }
        for (const [kn, s] of Object.entries(b.kinds || {})) for (const [id, a] of Object.entries(s || {})) { h.kinds[kn] = h.kinds[kn] || {}; if (!h.kinds[kn][id]) { h.kinds[kn][id] = a; came++; } } put(k, h); continue; }
      if (!Array.isArray(b)) continue; const h = list(k);
      for (const v of b) { if (!v || h.some(q => same(q, v))) continue; let w = v, n = 2; const base = nameOf(k, v) || 'Kept'; while (h.some(q => nameOf(k, q) === nameOf(k, w) || k === 'pe-weapon-maker' && q.id === w.id)) w = rename(k, v, `${String(base).slice(0, 26)} ${n++}`); h.push(w); came++; }
      put(k, h); }
    return {came};
  }
  return {SHELVES, items, remove, count, backup, restore, KEYS};
})();
