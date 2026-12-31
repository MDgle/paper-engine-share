// PAPER ENGINE, presets: what they are called when you keep one, and taking them all along in a file, to another phone or another copy of the editor.
// PE.Presets({keep, host}): word(settings): its sort, 'Tavern'; next(word): the first of 'Tavern 1', 'Tavern 2'... that no preset has; list(k): those kept, k: 'presets' (whole things: {name, set}) or 'insides' (a building's
// inside: {name, within}); text(): all of them as a file; take(text): those of a file added to yours, giving words for what came of it; send(): the file handed over; ask(done): pick a file, then done(words).
// PART needs: base placed insides; is: The editor, presets
PE.Presets = ({keep, host}) => {
  const {placed} = host, MOST = 24, fine = {presets: p => p && typeof p.name === 'string' && p.set && typeof p.set === 'object' && typeof p.set.kind === 'string', insides: p => p && typeof p.name === 'string' && Array.isArray(p.within) && p.within.every(q => q && typeof q === 'object')};
  const list = k => { const l = keep.get(k, []); return (Array.isArray(l) ? l : []).filter(fine[k]); }, all = () => [...list('presets'), ...list('insides')];
  // word(s): a building goes by what it is, whatever the sign on it says; anything else by its own name, if it has one.
  const word = s => { const K = PE.Kinds[s.kind], look = K.doorway && !K.titled && K.options(host).find(q => q.k === 'look'), said = look && look.list && look.list(s).find(q => q[0] === s.look); return K.titled ? K.titled(s) : said ? said[1].split(',')[0] : !K.doorway && s.name && s.name.trim() || K.name; };
  const next = (w, had = all()) => { let n = 1; const as = () => `${w.slice(0, MOST - 1 - String(n).length).trim()} ${n}`; while (had.some(p => p.name === as())) n++; return as(); };
  const text = () => JSON.stringify({paperengine: 'presets', v: 1, presets: list('presets'), insides: list('insides')});
  // take(t): one you have already is left out; one that has the name of another of yours gets a number.
  function take(t) {
    let f = null; try { f = JSON.parse(t); } catch (_) {} if (!f || f.paperengine !== 'presets') return 'That is not a file of presets.'; let came = 0, had = 0, odd = 0; const kept = {presets: list('presets'), insides: list('insides')};
    for (const k of ['presets', 'insides']) for (const p of Array.isArray(f[k]) ? f[k].filter(fine[k]) : []) {
      const what = k === 'presets' ? 'set' : 'within', q = {name: p.name.trim().slice(0, MOST) || 'Preset', [what]: p[what]}, same = JSON.stringify(q[what]), names = [...kept.presets, ...kept.insides]; if (kept[k].some(o => JSON.stringify(o[what]) === same)) { had++; continue; }
      if (names.some(o => o.name === q.name)) q.name = next(q.name.replace(/ \d+$/, ''), names); kept[k].push(q); came++; if (k === 'presets' && !Object.hasOwn(PE.Kinds, placed.now(q.set).kind)) odd++;
    }
    const was = keep.get('presets', []); if (came && !(keep.set('presets', kept.presets) && keep.set('insides', kept.insides))) { keep.set('presets', was); return 'This browser won\'t keep them.'; }
    const n = (q, w = 'preset') => `${q} ${w}${q === 1 ? '' : 's'}`; return [came ? `${n(came)} added.` : had ? '' : 'There are no presets in that file.', had ? `You already had ${came ? had : had === 1 ? 'it' : 'them all'}.` : '', odd ? `${n(odd)} can't be used in this copy of the editor, which doesn't have the pieces.` : ''].filter(Boolean).join(' ');
  }
  // send(): a page that may not start a download itself has PE_SAVE in the window round it.
  async function send() {
    const name = 'my-presets.json', t = text(); let by = null; try { by = parent !== window && parent.PE_SAVE; } catch (_) {} if (by) { try { await by(name, t); return ''; } catch (_) { return 'The file was not saved.'; } }
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([t], {type: 'application/json'})); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); return '';
  }
  function ask(done) { const i = document.createElement('input'); i.type = 'file'; i.id = 'presetFile'; i.hidden = true; i.onchange = async () => { const f = i.files[0]; i.remove(); if (f) done(take(await f.text())); }; for (const o of document.querySelectorAll('#presetFile')) o.remove(); document.body.append(i); i.click(); }
  return {word, next, list, all, text, take, send, ask};
};
