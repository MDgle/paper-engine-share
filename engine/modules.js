// PAPER ENGINE, modules: add-ons anyone (or any AI) writes, each one folder in modules/ that the pages find without being edited (roadmap stage 2; the rules are docs/MODULES.md, the contract).
// A module is modules/<id>/module.json (its manifest, below) and its .js files. Its id is its author's name, an underscore and its own name ("example_well"), and everything it adds is named
// with its author's name and an underscore first, so two modules never take the same name. What modules there are comes from modules/index.js, made by `node tools/modules.js` (in a one-file build,
// tools/bundle.py writes the same in): window.PE_MODULES = {ok: [manifests, in the order to load], refused: [{id, name, why}]}.
// A manifest: {id, name, author, version: "1.0.0", engine: the least engine version it needs (PE.VERSION, engine/base.js), says: what it is in a few words, example: what it does for a player, told as an
//   example (every system, and so every module, has one), files: ["a.js", ...] in the order they load, needs: [other modules' ids], adds: {kinds, systems, steps, sections, names, keys,
//   shelves: what it adds, each a list of names: kinds (PE.Kinds), systems (PE.SYS), steps (event steps, PE.Events.STEPS), sections (of the Systems menu, PE.SYS_SECTIONS), names (anything else it hangs
//   on PE), keys (what it keeps in a game, host.keep), jobs (PE.JOBS, engine/jobs.js, and the job code that plays them, PE.JobCodes), checks (PE.Events.CHECKS: what an event, a quest or a
//   conversation can ask about, engine/events.js), backdrops (PE.Backs: what stands far behind a place) and skies (PE.Backdrop.SKIES), engine/backdrop.js, shelves: [{id, name, words}] (Library shelves, kept as pe-library-<id>)}, try: [settings]: its ready-made things, placed from the Test environment}.
// Each file of a module is a part like any engine file: its line `// PART needs: ...` names what it needs, and its part name is the module's id, a dash and the file's name without .js.
// PE.Modules gives: list (the modules loaded: their manifests, each with got: what its files really added), refused ([{id, name, why}]), write(base): the module files' script tags written into the page
// while it is read, begin(id, part) and end(id): written around each file by write (and by tools/bundle.py): what a file adds is checked, and a module that breaks the rules is taken out again, whole;
// of(name): which module added a kind, system, step, section or name; check(manifest): what is wrong with a manifest, in words; parts(manifest): [[part name, file]]; shelves(): the shelves modules add;
// shelf(id): one of them, to keep things on ({all(), add(v), remove(v)}).
// PART needs: base
PE.Modules = (() => {
  const list = [], refused = [], by = {}, J = JSON.stringify, word = /^[a-z][a-z0-9]*$/, idOk = /^[a-z][a-z0-9]*_[a-z0-9_]+$/, ver = /^\d+\.\d+(\.\d+)?$/;
  const LISTS = ['kinds', 'systems', 'steps', 'sections', 'names', 'keys', 'jobs', 'checks', 'backdrops', 'skies'];
  // blank(): what a module has added so far, list by list (codes: the code that plays its jobs, PE.JobCodes, named under adds.jobs too). WORD: each list's thing in words.
  const blank = () => ({kinds: [], systems: [], steps: [], sections: [], names: [], jobs: [], codes: [], checks: [], backdrops: [], skies: []}), listOf = k => k === 'codes' ? 'jobs' : k;
  const WORD = {kinds: 'kind', systems: 'system', steps: 'step', jobs: 'job', codes: 'job code', checks: 'check', backdrops: 'backdrop', skies: 'sky', sections: 'section', names: 'name'};
  // newer(a, b): is version a newer than b ("0.2" is newer than "0.1.5").
  const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  const parts = m => (m.files || []).map(f => [m.id + '-' + String(f).replace(/\.js$/, ''), f]);
  // check(m): every rule a manifest breaks, in words, before any of its code runs. An empty list: it may load.
  function check(m) {
    const bad = [], s = (v, n) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
    if (!m || typeof m !== 'object') return ['module.json is not an object'];
    if (!s(m.author, 20) || !word.test(m.author)) bad.push('author must be a short name in small letters and numbers, like "example"');
    if (!s(m.id, 40) || !idOk.test(m.id)) bad.push('id must be the author, an underscore and a name, in small letters, like "example_well"');
    else if (typeof m.author === 'string' && !m.id.startsWith(m.author + '_')) bad.push(`id must start with its author and an underscore (${m.author}_)`);
    if (!s(m.name, 40)) bad.push('name must say what it is called, in 40 letters or fewer');
    if (!s(m.version, 20) || !ver.test(m.version)) bad.push('version must look like "1.0.0"');
    if (!s(m.engine, 20) || !ver.test(m.engine)) bad.push('engine must be the least engine version it needs, like "' + PE.VERSION + '"');
    else if (newer(m.engine, PE.VERSION)) bad.push(`it needs engine ${m.engine}, and this engine is ${PE.VERSION}`);
    if (!s(m.says, 120)) bad.push('says must tell what it is in a few words');
    if (!s(m.example, 600)) bad.push('example must tell what it does for a player, as an example');
    if (!Array.isArray(m.files) || !m.files.length || m.files.some(f => typeof f !== 'string' || !/^[a-z0-9][\w-]*\.js$/i.test(f)) || new Set(m.files).size !== m.files.length) bad.push('files must list its .js files, each once, in the order they load');
    if (m.needs != null && (!Array.isArray(m.needs) || m.needs.some(n => typeof n !== 'string' || !idOk.test(n)))) bad.push('needs must list the ids of other modules');
    const a = m.adds; if (!a || typeof a !== 'object') bad.push('adds must say what it adds'); else {
      for (const k of Object.keys(a)) if (![...LISTS, 'shelves'].includes(k)) bad.push(`adds has ${k}, which isn't one of ${[...LISTS, 'shelves'].join(', ')}`);
      const pre = (m.author || '') + '_';
      for (const k of LISTS) if (a[k] != null) { if (!Array.isArray(a[k]) || a[k].some(n => typeof n !== 'string' || !/^\w{1,60}$/.test(n))) bad.push(`adds.${k} must be a list of names`); else for (const n of a[k]) if (!n.startsWith(pre)) bad.push(`${n} (in adds.${k}) must start with ${pre}`); }
      if (a.shelves != null) { if (!Array.isArray(a.shelves) || a.shelves.some(q => !q || typeof q !== 'object' || typeof q.id !== 'string' || !s(q.name, 40))) bad.push('adds.shelves must be a list of {id, name, words}'); else for (const q of a.shelves) if (!q.id.startsWith(pre) || !/^\w{1,60}$/.test(q.id)) bad.push(`the shelf ${q.id} must start with ${pre}`); }
      if (!LISTS.some(k => Array.isArray(a[k]) && a[k].length) && !(Array.isArray(a.shelves) && a.shelves.length)) bad.push('adds names nothing: a module adds at least one thing');
    }
    if (m.try != null) { const l = Array.isArray(m.try) ? m.try : [m.try]; if (l.some(t => !t || typeof t !== 'object' || !(a && Array.isArray(a.kinds) && a.kinds.includes(t.kind)))) bad.push('try must be ready-made things of the kinds it adds: [{kind, ...settings}]'); }
    return bad;
  }
  // ----- Loading: what each file adds is seen by comparing the engine's lists before and after it runs.
  // The engine's lists a module may add to: kinds, systems, event steps, jobs and the code that plays them (engine/jobs.js), checks (engine/events.js), backdrops and skies (engine/backdrop.js).
  const homes = () => ({kinds: PE.Kinds || {}, systems: PE.SYS || {}, steps: PE.Events && PE.Events.STEPS || {}, jobs: PE.JOBS || {}, codes: PE.JobCodes || {}, checks: PE.Events && PE.Events.CHECKS || {}, backdrops: PE.Backs || {}, skies: PE.Backdrop && PE.Backdrop.SKIES || {}}), FIXED = ['Kinds', 'SYS', 'SYS_SECTIONS', 'Events', 'Modules', 'JOBS', 'JobCodes', 'Backs'];
  const snap = () => { const h = homes(), o = {}; for (const k in h) o[k] = {...h[k]}; o.sections = (PE.SYS_SECTIONS || []).map(q => q[0]); o.names = new Set(Object.keys(PE)); o.fixed = FIXED.map(k => PE[k]); return o; };
  let at = null;   // {id, part, was}: the file running now
  const owner = (kind, n) => { for (const m of list) if (m.got[kind].includes(n)) return `the module ${m.name}`; return 'the engine'; };
  // out(m, why): m is refused: everything it added is taken back out, and what it changed is put back.
  function out(m, why) { if (!m.no) { m.no = why; refused.push({id: m.id, name: m.name, why}); } const h = homes(); for (const k in h) for (const n of m.got[k]) delete h[k][n];
    if (PE.SYS_SECTIONS) for (let i = PE.SYS_SECTIONS.length; i--;) if (m.got.sections.includes(PE.SYS_SECTIONS[i][0])) PE.SYS_SECTIONS.splice(i, 1); for (const n of m.got.names) delete PE[n]; const i = list.indexOf(m); if (i >= 0) list.splice(i, 1); }
  // seen(): what the file that just ran added, given to its module; a name without the author first, a thing the manifest doesn't name, or a change to what is already there, refuses the module.
  function seen() {
    if (!at) return; const {was, part} = at, m = by[at.id]; at = null; if (!m) return; const h = homes(), pre = m.author + '_', why = [];
    FIXED.forEach((k, i) => { if (PE[k] !== was.fixed[i]) { PE[k] = was.fixed[i]; why.push(`it replaced PE.${k}, which belongs to the engine`); } });
    for (const k in h) { for (const n in was[k]) if (h[k][n] !== was[k][n]) { why.push(`it changed the ${WORD[k]} ${n}, which belongs to ${owner(k, n)}`); h[k][n] = was[k][n]; }
      for (const n in h[k]) if (!(n in was[k])) { m.got[k].push(n); if (h[k][n] && typeof h[k][n] === 'object' && !h[k][n].part) h[k][n].part = part; if (!n.startsWith(pre)) why.push(`its ${WORD[k]} ${n} doesn't start with ${pre}`); else if (!(m.adds[listOf(k)] || []).includes(n)) why.push(`it adds the ${WORD[k]} ${n}, and its module.json doesn't name it${k === 'codes' ? ' (the code that plays its jobs goes under adds.jobs too)' : ''}`); } }
    for (const [n] of PE.SYS_SECTIONS || []) if (!was.sections.includes(n)) { m.got.sections.push(n); if (!n.startsWith(pre)) why.push(`its section ${n} doesn't start with ${pre}`); else if (!(m.adds.sections || []).includes(n)) why.push(`it adds the section ${n}, and its module.json doesn't name it`); }
    if (was.sections.some(n => !(PE.SYS_SECTIONS || []).some(q => q[0] === n))) why.push('it took a section out of the Systems menu');
    for (const n of Object.keys(PE)) if (!was.names.has(n)) { m.got.names.push(n); if (!n.startsWith(pre)) why.push(`it hangs PE.${n} on the engine; names it adds start with ${pre}`); else if (!(m.adds.names || []).includes(n)) why.push(`it adds PE.${n}, and its module.json doesn't name it`); }
    if (m.no || why.length) out(m, m.no || why[0]);   // a module refused before this file is taken out again, with what this file added
  }
  // begin(id, part): the part's file runs next. end(id): the module's last file has run: what its manifest says it adds must all be there.
  function begin(id, part) { seen(); const m = by[id]; if (!m) return; if (!m.started) { m.started = true; list.push(m); const miss = (m.needs || []).find(n => !list.some(q => q.id === n && !q.no)); if (miss) out(m, `it needs the module ${miss}, which isn't here`); } at = {id, part, was: snap()}; }
  function end(id) { seen(); const m = by[id]; if (!m || m.no) return; for (const k of ['kinds', 'systems', 'steps', 'sections', 'names', 'jobs', 'checks', 'backdrops', 'skies']) for (const n of m.adds[k] || []) if (!(k === 'jobs' ? [...m.got.jobs, ...m.got.codes] : m.got[k]).includes(n)) return out(m, `its module.json says it adds the ${WORD[k]} ${n}, and none of its files did`); }
  // write(base): the module files' tags, written while the page is read, so they run in order before what comes after them (the editor or the Test environment), as if the page named them itself.
  function write(base = '../modules/') {
    const d = window.PE_MODULES || {ok: [], refused: []}; for (const r of d.refused || []) refused.push(r); let h = '';
    for (const m of d.ok || []) { if (by[m.id]) continue; const why = check(m); if (why.length) { refused.push({id: m.id, name: m.name, why: why[0]}); continue; } by[m.id] = {...m, got: blank()};
      for (const [part, file] of parts(m)) h += `<script>PE.Modules.begin(${J(m.id)},${J(part)})<\/script>\n<script src="${base}${m.id}/${file}" data-part="${part}"><\/script>\n`; h += `<script>PE.Modules.end(${J(m.id)})<\/script>\n`; }
    if (h) document.write(h);
  }
  // known(d): the modules a one-file build carries, made known before their files run (tools/bundle.py writes the files in itself, around a call to this).
  function known(d) { for (const r of d.refused || []) refused.push(r); for (const m of d.ok || []) if (!by[m.id] && !check(m).length) by[m.id] = {...m, got: blank()}; }
  const of = n => list.find(m => !m.no && LISTS.some(k => m.got[k] && m.got[k].includes(n))) || null;
  // shelves(): every shelf the modules here add, for the Library (engine/library.js), read from the manifests alone, so the Library runs none of their code.
  const shelves = () => ((window.PE_MODULES || {}).ok || []).filter(m => !check(m).length && !refused.some(r => r.id === m.id)).flatMap(m => (m.adds.shelves || []).map(s => ({id: s.id, name: s.name, words: String(s.words || ''), module: m.name, key: 'pe-library-' + s.id})));
  // shelf(id): a module's shelf, kept in this browser as a list.
  const shelf = id => { const key = 'pe-library-' + id, get = () => { try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch (_) { return []; } }, put = l => { try { localStorage.setItem(key, JSON.stringify(l)); return true; } catch (_) { return false; } };
    return {all: get, add: v => put([...get(), v]), remove: v => put(get().filter(q => JSON.stringify(q) !== JSON.stringify(v)))}; };
  return {list, refused, check, parts, newer, write, known, begin, end, of, shelves, shelf, LISTS};
})();
