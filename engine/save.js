// PAPER ENGINE, save: makes one HTML file out of a level, with only the parts the level uses. Every script and style of the engine in the page has data-part (its name). What a part needs is said in its own
// file, in the line that begins PART; a one-file build carries the same words in data-needs, data-css and data-is, since it is made without notes.
// PE.Save: parts() reads them all; uses(level, parts) says which go in; make(level, all, every) gives {html, name, inside, outside, size}; read(text) gets the level back out of a saved game.
// A backdrop a module adds (engine/backdrop.js) is taken from the module's file, its part.
// all: {id: level}, the other areas there are: those that doors lead to go along as the game's places, or every one of them (every: a world, whole).
// PART needs: base placed game
PE.Save = (() => {
  let all = null;
  async function parts() {
    if (all) return all; const got = {};
    for (const e of document.querySelectorAll('[data-part]')) {
      const url = e.src || e.href, text = url ? await fetch(url).then(r => { if (!r.ok) throw new Error(`${url} could not be read`); return r.text(); }) : e.textContent, d = e.dataset, [, needs, css, is] = d.needs != null ? [0, d.needs, d.css, d.is] : text.match(/^\/\/ PART needs: ([\w -]+?)(?:; css: (\w+))?(?:; is: (.+))?$/m) || [];
      got[d.part] = {name: d.part, css: d.part.endsWith('.css'), text, needs: needs && needs !== 'nothing' ? needs.split(' ').filter(Boolean) : [], style: css || '', is: is || ''};
    }
    return all = got;
  }
  // uses(level, parts): the names of the parts it takes, each after what it needs.
  function uses(level, got) {
    const out = [], on = new Set(), take = n => { if (out.includes(n) || on.has(n)) return; const p = got[n]; if (!p) throw new Error(`There is no part called ${n}`); on.add(n); p.needs.forEach(take); out.push(n); };
    take('game'); if (level.anims) take('anims'); if ([level, ...Object.values(level.places || {})].some(l => l.eyes)) take('eyes'); for (const k in level.systems) if (Object.hasOwn(PE.SYS, k)) take(PE.SYS[k].part || 'sys-' + k); const said = JSON.stringify(level); if (said.includes('"do":"end"')) take('title'); if (said.includes('"do":"sound"')) take('sound');   // an End the game step needs the ending screen, a Play a sound step the synthesizer
    if (PE.Events && PE.Events.STEPS) for (const k in PE.Events.STEPS) if (PE.Events.STEPS[k].part && said.includes(`"do":${JSON.stringify(k)}`)) take(PE.Events.STEPS[k].part);   // a module's event step takes its module's file (engine/modules.js)
    if (PE.Events && PE.Events.CHECKS) for (const k in PE.Events.CHECKS) if (PE.Events.CHECKS[k].part && said.includes(`"is":${JSON.stringify(k)}`)) take(PE.Events.CHECKS[k].part);   // and so does a module's check
    for (const l of [level, ...Object.values(level.places || {})]) { if (l.backdrop.look !== 'none') take(PE.Backs[l.backdrop.look] && PE.Backs[l.backdrop.look].part || 'back-' + l.backdrop.look); for (const s of l.things) { const K = PE.Kinds[s.kind]; take(K.part || 'kind-' + s.kind); if (K.uses) K.uses(s).forEach(take); } } return out;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]), kb = s => Math.round(new Blob([s]).size / 1024), shut = s => s.replace(/<\/script/gi, '<\\/script');
  // gather(l, all): level l with every place its ways lead to, and theirs.
  function gather(l, all, every) { const {places, ...q} = l, level = PE.Level.read(q), more = {}, next = [level]; while (next.length) for (const w of next.shift().things) if (w.kind === 'way' && w.to && w.to !== level.id && Object.hasOwn(all, w.to) && !more[w.to]) next.push(more[w.to] = PE.Level.read({...all[w.to], places: null}, w.to)); if (every) for (const k in all) if (k !== level.id && !more[k]) more[k] = PE.Level.read({...all[k], places: null}, k); if (Object.keys(more).length) level.places = more; return level; }
  async function make(l, all = {}, every) {
    // A world that has no animations of its own plays your library's: the game file takes them along, so it plays the same anywhere.
    const got = await parts(), level = gather(l, all, every); if (!level.anims && PE.Anims && PE.Anims.size(PE.Anims.library)) level.anims = JSON.parse(JSON.stringify(PE.Anims.library)); const title = level.world || level.name, names = uses(level, got), styles = ['ui.css', ...new Set(names.map(n => got[n].style).filter(Boolean).map(n => n + '.css'))];
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
${styles.map(n => `<style>\n${got[n].text}\n</style>`).join('\n')}
</head>
<body>
<script type="application/json" id="level">${JSON.stringify(level).replace(/</g, '\\u003c')}</script>
${names.map(n => `<script data-has="${n}">\n${shut(got[n].text)}\n</script>`).join('\n')}
<script>
(() => { const level = JSON.parse(document.getElementById('level').textContent), prefix = 'paper-game-' + document.title + '-', play = keep => { if (PE.Title) PE.Title.saved = true; window.Game = PE.Game({level, keep}); };
  if (PE.Title && level.systems && level.systems.title) PE.Title.boot({level, prefix, play}); else play(PE.Keep(prefix)); })();
</script>
</body>
</html>
`;
    const told = Object.values(got).filter(p => p.is), row = p => ({name: p.name, is: p.is, size: kb(p.text)});
    return {html, names, places: Object.keys(level.places || {}).length, name: (title.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'World') + '.html', inside: told.filter(p => names.includes(p.name)).map(row), outside: told.filter(p => !names.includes(p.name)).map(row), size: kb(html)};
  }
  // read(text): the level in a saved game. Nothing in the file is run.
  function read(text) { const e = new DOMParser().parseFromString(text, 'text/html').querySelector('script#level[type="application/json"]'); let o = null; try { o = JSON.parse(e.textContent); } catch (_) {} return PE.Level.read(o); }
  return {parts, uses, make, read};
})();
