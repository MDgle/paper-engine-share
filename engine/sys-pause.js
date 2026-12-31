// PAPER ENGINE, sys-pause: a Pause button: the world stops, and you can go on or start the game over.
// PART needs: systems look; is: Pause menu
PE.SYS.pause = {example: 'A Pause button sits in the corner. Tap it and the world stops and a menu opens, with Start over; close it and the game goes on.', section: 'screen', name: 'Pause menu', says: 'A Pause button', make(host, {panel}) {
  const p = panel('pauseP', 'Paused', (b, el, shut) => { if (!host.again) return; const r = el('div', 'row'), over = el('button', 'pb', 'Start over', () => { if (!over.dataset.sure) { over.dataset.sure = 1; over.textContent = 'Sure? Money and all'; return; } shut(); host.again(); }); if (host.camera) { const c = el('button', 'pb', '', () => { host.camera.flip(); say(); }), say = () => { c.textContent = `Camera: ${host.camera.says.toLowerCase()}`; }; say(); r.append(c); } r.append(over); b.append(r); });
  document.body.insertAdjacentHTML('beforeend', PE.LOOK.pauseW); const w = document.body.lastElementChild; w.querySelector('#pause').onclick = p.open;
  return {remove() { p.remove(); w.remove(); }};
}};
