// PAPER ENGINE, sys-defeat: what being beaten does, under Combat and defeat in the Systems menu (roadmap step 8).
// Losing a turn-based battle (engine/battle.js) counts the same. Combat on its own lays you down for a moment and stands you up with your health back (engine/combat.js); this system picks what else happens: nothing more, a tenth of your money lost, back to where
// you came into the area, or a game over sheet with Start over. Which one is its sort (styles). The amounts are Claude's placeholders.
// The Test environment has no start over of its own: there host.startOver() puts you back at the start, and host.startAt is where you came in.
// PART needs: systems purse; is: When you are beaten
PE.SYS.defeat = {example: 'Lose a fight and something happens: you stand up again, lose a tenth of your money, go back to where you came into the area, or see Game over with Start over. Pick which here, then lose to the enemy at the Combat sign in the Test environment.', section: 'combat', name: 'When you are beaten', says: 'What losing a fight does',
  styles: [['up', 'Stand up again'], ['money', 'Lose some money'], ['start', 'Back to where you came in'], ['over', 'Game over']],
  make(host, {panel, el, note}, style) {
    const purse = PE.purse(host); let was = false, back = false;
    // home(): where you came in: the area's start, or the Test environment's.
    const home = () => host.startAt || host.level && host.level.start || {x: host.you.x, z: host.you.z};
    const over = panel('overP', 'Game over', (b, e, shut) => { b.append(el('p', '', 'You were beaten.'), el('button', 'pb go', 'Start over', () => { shut(); if (host.startOver) host.startOver(); else if (host.restart) host.restart(); })); });
    return {hud() {
      const now = !!(host.combat && host.combat.beaten || host.battle && host.battle.beaten);
      if (now && !was) { if (style === 'money') { const n = Math.ceil(purse.get() * .1); if (n > 0) { purse.add(-n); note(`Beaten. You lost $${n}.`); } } if (style === 'start') back = true; if (style === 'over') over.open(); }
      if (!now && was && back) { back = false; const h = home(); host.move.free(host.you, h.x, h.z); note('Back where you came in.'); }
      was = now; },
      remove() { over.remove(); }};
  }};
