// PAPER ENGINE, sys-tired: exhaustion. Being awake, walking and working tire you; tired, you are slower and read things wrong (Double check puts that right), after two days without sleep nothing is where it was, and at the end you wake up in the hospital. A bed takes it off.
// PART needs: systems life; is: Exhaustion
PE.SYS.tired = {example: 'Hours wear you down. Very tired, you walk slowly and misread signs, and your eyes may fall shut. A bed puts it right.', section: 'wellbeing', name: 'Exhaustion', says: 'You get tired, slow down, and need a bed', make(host, {el}) {
  const F = PE.Life(host), {L} = F, level = () => F.level();
  // chip(): where how long you are awake is said: under the inventory's button, or in the corner by itself.
  let own = null; const chip = () => { const m = document.querySelector('#me #meUpT'); if (m) { if (own) own.remove(); own = null; return m; } if (!own) { own = el('span'); own.id = 'meUpT'; document.body.append(own); } return own; };
  return {...F.share('tired', {hud() { const b = chip(), l = level(), t = `${Math.floor(L.awake)}h awake`; if (b.textContent !== t) b.textContent = t; b.style.color = l ? F.SEEN[l] : ''; },
    rows: () => [['Exhaustion', F.NAMES[Math.min(5, F.deep())], Math.min(1, L.ex / F.LEVELS[4]), F.SEEN[level()]]],
    tests: [['Stay up 24 hours', () => { for (let i = 0; i < 24; i++) { host.time += 60; F.hours(1, false); } }], ['Sleep', () => sleep()]], remove() { chip().textContent = ''; if (own) own.remove(); }}), sleep: h => sleep(h), get level() { return level(); }};
  // sleep(hours): the night goes by at once.
  function sleep(h = Math.max(8, Math.min(20, Math.ceil(L.ex / 10)))) { host.time += h * 60; F.slept(h); host.fade = 1.6; host.systems.note(`You slept ${h} hours.`); }
}};
