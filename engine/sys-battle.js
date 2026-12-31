// PAPER ENGINE, sys-battle: turn-based battles (engine/battle.js) as a system, under Combat and defeat in the Systems menu. While it is on, an enemy that notices you starts a battle on its own screen instead
// of a fight in the world (engine/fighter.js asks host.battle); a sparring fighter still fights in the world. Winning beats the enemy (its loot happens); losing is what When you are beaten says
// (engine/sys-defeat.js); running away leaves the enemy alone for a moment. The maker sets the moves with Turn-based battles (craft).
// The rules come from the world (host.level.battle) or, in the Test environment, from host.battleRules; with none, the example (PE.Battle.example).
// PART needs: systems battle; is: Turn-based battles
PE.SYS.battle = {example: 'Walk up to the enemy by the Combat sign and a battle starts: pick Fight, then Strike, Parry or Feint, while the enemy picks too. Strike beats Feint, Feint beats Parry, Parry beats Strike, and the winner\'s move lands. Items heal, and Run tries to get away. Turn this on and you start with those three moves; add your own.', section: 'combat', name: 'Turn-based battles', says: 'Rock paper scissors battles with a menu', craft: [['Turn-based battles', 'rules']], make(host) {
  const B = PE.Battle(host);
  return {tick(dt) { B.tick(dt); }, remove() { B.remove(); }};
}};
