// PAPER ENGINE, mirror: opens the whole of Paper Figure on someone, or of Animal Figure on an animal, and gives back what they became; the World editor opens the combat crafter (combatcrafter/) and the weapon maker (weaponmaker/) in it too, on a world's rules of fighting and its weapons. PE.Mirror({el, page}): el holds an iframe named game-figure (how Paper Figure knows it is inside a game), a .use and a .shut button; page: where Paper Figure is; the other one is beside it.
// open(look, use, which = 'paperfigure', 'animalfigure', 'combatcrafter' or 'weaponmaker'): use(look) is called with the new look (or rules) when Use is tapped.
// PART needs: base; css: mirror; is: The mirror
PE.Mirror = ({el, page}) => {
  const f = el.querySelector('iframe'), use = el.querySelector('.use'); let now = null;
  const send = m => f.contentWindow.postMessage(m, '*'), close = () => { now = null; el.hidden = true; f.removeAttribute('srcdoc'); f.src = 'about:blank'; el.dispatchEvent(new Event('shut')); };
  addEventListener('message', e => { if (!now || e.source !== f.contentWindow || !e.data) return; if (e.data.figure === 'ready') { send({town: 'load', text: JSON.stringify(now.look)}); use.disabled = false; } if (e.data.figure === 'use') { let c; try { c = JSON.parse(e.data.text); } catch (_) { return; } const done = now.done; close(); done(c); } });
  use.onclick = () => send({town: 'use'}); el.querySelector('.shut').onclick = close;
  return {close, open(look, done, which = 'paperfigure') { const h = el.querySelector('h1'), at = {animalfigure: 'Animal Figure', combatcrafter: 'Combat crafter', weaponmaker: 'Weapon maker', posemaker: 'Pose maker'}[which] || 'Paper Figure'; if (h) h.textContent = at; f.title = at; now = {look, done}; use.disabled = true; el.hidden = false; const inl = PE.inside(which); if (inl) { f.removeAttribute('src'); f.srcdoc = inl; } else f.src = page.replace('paperfigure', which); }};
};
