// PAPER ENGINE, the library page: every shelf of engine/library.js, each opened to show what is on it (characters drawn small), anything taken away after Sure?, and the whole library backed up as
// text or a file and loaded back. Words and sizes are placeholders of Claude's.
window.LibraryPage = (() => {
  const $ = id => document.getElementById(id), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  const L = PE.Library, people = PE.People({}), open = new Set(['looks']);
  // face(c, look): a character drawn small, standing.
  function face(c, look) { try { const p = people.picture(people.look(look), 'stand:0'), d = Math.min(2, window.devicePixelRatio || 1), w = 40, h = 56, k = Math.min(w * d / p.c.width, h * d / p.c.height) * .95, g = c.getContext('2d');
    c.width = w * d; c.height = h * d; g.drawImage(p.c, (w * d - p.c.width * k) / 2, h * d - p.c.height * k, p.c.width * k, p.c.height * k); } catch (_) {} }
  // shelves(): every shelf, with what is on it, open where it was.
  function shelves() { const box = $('shelves'); box.textContent = ''; let n = 0;
    for (const s of L.SHELVES) { const l = L.items(s.id), d = el('details'), sm = el('summary'); n += l.length; d.open = open.has(s.id); d.dataset.shelf = s.id; d.ontoggle = () => { if (d.open) open.add(s.id); else open.delete(s.id); };
      sm.append(s.name, el('small', '', `(${l.length})`)); d.append(sm, el('p', 'note', s.words)); if (!l.length) d.append(el('p', 'empty', 'Nothing here yet.'));
      for (const it of l) { const r = el('div', 'it'), t = el('span'), x = el('button', '', 'Delete'); t.append(it.name || 'Kept', el('small', '', it.words || ''));
        if (s.id === 'looks' && it.value && it.value.look) { const c = el('canvas'); r.append(c); face(c, it.value.look); }
        x.setAttribute('aria-label', `Delete ${it.name}`); x.onclick = () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Sure?'; return; } L.remove(s.id, it); shelves(); $('said').textContent = `Deleted ${it.name}.`; };
        r.append(t, x); d.append(r); }
      box.append(d); }
    $('total').textContent = n ? `${n} kept in all.` : 'Nothing kept yet. Save something in any of the makers and it shows here.'; }
  $('openall').onclick = () => { for (const s of L.SHELVES) open.add(s.id); shelves(); }; $('shutall').onclick = () => { open.clear(); shelves(); };
  // Backing up: the text in the box and on the clipboard, or a file; a backup pasted or opened is added in.
  const said = w => { $('said').textContent = w; };
  $('copyall').onclick = () => { const t = L.backup(); $('code').value = t; try { navigator.clipboard.writeText(t).then(() => said('Copied. Keep it somewhere safe.'), () => said('The text is in the box: copy it from there.')); } catch (_) { said('The text is in the box: copy it from there.'); } };
  $('fileall').onclick = () => { try { const a = el('a'), u = URL.createObjectURL(new Blob([L.backup()], {type: 'application/json'})); a.href = u; a.download = `Paper Engine library ${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); said('Saved as a file, where this browser puts downloads.'); }
    catch (_) { $('code').value = L.backup(); said('This page can\'t save a file here. The text is in the box instead.'); } };
  const take = t => { const r = L.restore(t); if (r.error) return said(r.error); shelves(); said(r.came ? `Added ${r.came} from the backup.` : 'Everything in that backup is here already.'); };
  $('loadall').onclick = () => take($('code').value); $('openfile').onclick = () => $('pick').click();
  $('pick').onchange = () => { const f = $('pick').files[0]; if (!f) return; f.text().then(take, () => said('That file couldn\'t be read.')); $('pick').value = ''; };
  shelves();
  return {shelves};
})();
