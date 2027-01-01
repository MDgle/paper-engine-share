// modules.js: finds every module in modules/ and checks it against the contract (docs/MODULES.md), then writes modules/index.js, the list the pages load their modules from
// (engine/modules.js). Run it from the repo root after adding, changing or removing a module:   node tools/modules.js
//   --check   writes nothing; fails if modules/index.js is out of date or any module breaks a rule (the test suites run this)
//   --list    writes nothing; prints the list as JSON (tools/bundle.py reads it)
// What it checks without running a module: its module.json (the same rules the engine checks, PE.Modules.check), that its folder is called by its id, that every file is there and says what it needs
// (`// PART needs: ...`) naming only parts that exist, that the names its code hangs on the engine (PE.Kinds.x =, PE.SYS.x =, PE.Events.STEPS.x =, PE.JOBS.x =, PE.JobCode('x', PE.Events.CHECKS.x =, PE.Backs.x =, PE.Backdrop.SKIES.x =, PE.x =) and the keys it keeps (keep.get/set('x'),
// localStorage) start with its author's name and are in its module.json, that no two modules add the same name, and that the modules it needs are here. The engine checks again as each file runs.
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.resolve(__dirname, '..'), args = process.argv.slice(2);
global.window = global; global.localStorage = {getItem: () => null, setItem() {}, removeItem() {}};
for (const f of ['base.js', 'modules.js']) vm.runInThisContext(fs.readFileSync(path.join(root, 'engine', f), 'utf8'), {filename: f});
const M = PE.Modules, dir = path.join(root, 'modules');
// Every part there is: the engine's files and every module's.
const engineParts = new Set(fs.readdirSync(path.join(root, 'engine')).filter(f => /\.(js|css)$/.test(f)).map(f => f.endsWith('.css') ? f : f.slice(0, -3)));

function find() {
  const found = [], refused = []; if (!fs.existsSync(dir)) return {ok: [], refused: []};
  for (const id of fs.readdirSync(dir).sort()) {
    const d = path.join(dir, id); if (!fs.statSync(d).isDirectory()) continue; const no = why => refused.push({id, name: m && m.name || id, why}); let m = null;
    try { m = JSON.parse(fs.readFileSync(path.join(d, 'module.json'), 'utf8')); } catch (e) { no(fs.existsSync(path.join(d, 'module.json')) ? `module.json can't be read: ${e.message}` : 'it has no module.json'); continue; }
    const bad = M.check(m); if (bad.length) { no(bad[0]); continue; } if (m.id !== id) { no(`its folder must be called by its id, ${m.id}`); continue; }
    const pre = m.author + '_', a = m.adds, why = [];
    for (const [part, f] of M.parts(m)) { const p = path.join(d, f); if (!fs.existsSync(p)) { why.push(`its file ${f} isn't in its folder`); continue; }
      const t = fs.readFileSync(p, 'utf8'), need = t.match(/^\/\/ PART needs: ([\w -]+?)(?:; css: (\w+))?(?:; is: (.+))?$/m); if (!need) why.push(`${f} has no line "// PART needs: ..." saying what it needs`); else m.needsOf = {...m.needsOf, [part]: need[1] === 'nothing' ? [] : need[1].split(' ').filter(Boolean)};
      const name = (re, k) => { for (const x of t.matchAll(re)) if (!x[1].startsWith(pre)) why.push(`${f} adds ${x[0].replace(/\s*=$/, '')}, which doesn't start with ${pre}`); else if (!(a[k] || []).includes(x[1])) why.push(`${f} adds ${x[1]}, and module.json doesn't name it in adds.${k}`); };
      name(/PE\.Kinds\.(\w+)\s*=(?!=)/g, 'kinds'); name(/PE\.SYS\.(\w+)\s*=(?!=)/g, 'systems'); name(/PE\.Events\.STEPS\.(\w+)\s*=(?!=)/g, 'steps'); name(/^PE\.(\w+)\s*=(?!=)/gm, 'names');
      name(/PE\.JOBS\.(\w+)\s*=(?!=)/g, 'jobs'); name(/PE\.JobCode\(\s*['"`](\w+)['"`]/g, 'jobs'); name(/PE\.Events\.CHECKS\.(\w+)\s*=(?!=)/g, 'checks'); name(/PE\.Backs\.(\w+)\s*=(?!=)/g, 'backdrops'); name(/PE\.Backdrop\.SKIES\.(\w+)\s*=(?!=)/g, 'skies');
      for (const x of t.matchAll(/\b[kK]eep\.(?:get|set)\(\s*['"`]([^'"`]+)['"`]/g)) if (!x[1].startsWith(pre)) why.push(`${f} keeps ${x[1]}, which doesn't start with ${pre}`); else if (!(a.keys || []).includes(x[1])) why.push(`${f} keeps ${x[1]}, and module.json doesn't name it in adds.keys`);
      for (const x of t.matchAll(/localStorage\.(?:get|set|remove)Item\(\s*['"`]([^'"`]+)['"`]/g)) if (!x[1].startsWith(pre) && !x[1].startsWith('pe-library-' + pre)) why.push(`${f} keeps ${x[1]} in the browser, which doesn't start with ${pre}`);
      for (const x of t.matchAll(/PE\.(Kinds|SYS|Events|SYS_SECTIONS|Modules)\s*=(?!=)/g)) why.push(`${f} replaces PE.${x[1]}, which belongs to the engine`); }
    if (why.length) { no(why[0]); continue; } found.push(m);
  }
  // No two modules add the same name.
  const seen = {}; for (const m of found) for (const k of [...M.LISTS, 'shelves']) for (const n of (m.adds[k] || []).map(q => typeof q === 'string' ? q : q.id)) { const w = `${k}:${n}`; if (seen[w]) { m.clash = `${n} is added by ${seen[w]} too`; } else seen[w] = m.name; }
  // In order: a module after those it needs; one that needs a module that isn't here, or is refused, is refused too.
  const ok = [], left = found.filter(m => { if (m.clash) { refused.push({id: m.id, name: m.name, why: m.clash}); return false; } return true; });
  for (let more = true; more;) { more = false; for (const m of [...left]) if ((m.needs || []).every(n => ok.some(q => q.id === n))) { ok.push(m); left.splice(left.indexOf(m), 1); more = true; } }
  for (const m of left) refused.push({id: m.id, name: m.name, why: `it needs ${(m.needs || []).find(n => !ok.some(q => q.id === n))}, which isn't here or wasn't loaded`});
  // Every part a file needs must be the engine's or a module's that loads before it.
  const parts = new Set(engineParts); for (const m of [...ok]) { const mine = M.parts(m).map(p => p[0]), bad = Object.entries(m.needsOf || {}).flatMap(([p, l]) => l.filter(n => !parts.has(n) && !mine.includes(n)).map(n => `${p} needs ${n}, and there is no part called that`));
    if (bad.length) { ok.splice(ok.indexOf(m), 1); refused.push({id: m.id, name: m.name, why: bad[0]}); } else mine.forEach(p => parts.add(p)); }
  return {ok: ok.map(({needsOf, clash, ...m}) => m), refused};
}

const got = find(), text = `// MADE by \`node tools/modules.js\` from the folders in modules/: never edit it. The modules the pages load (engine/modules.js), in order, and those that broke a rule.\nwindow.PE_MODULES = ${JSON.stringify(got, null, 1)};\n`, file = path.join(dir, 'index.js');
if (args.includes('--list')) { process.stdout.write(JSON.stringify(got)); process.exit(0); }
const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
for (const m of got.ok) console.log(`ok       ${m.id}: ${m.name} ${m.version}`); for (const r of got.refused) console.log(`REFUSED  ${r.id}: ${r.why}`);
if (args.includes('--check')) { if (now !== text) { console.log('modules/index.js is out of date: run node tools/modules.js'); process.exit(1); } process.exit(got.refused.length ? 1 : 0); }
if (now !== text) { fs.mkdirSync(dir, {recursive: true}); fs.writeFileSync(file, text); console.log('wrote modules/index.js'); } else console.log('modules/index.js is up to date');
process.exit(got.refused.length ? 1 : 0);
