// PAPER ENGINE, sys-stats: levels and stats (engine/stats.js) as a system, under Levels and progress in the Systems menu. The Inventory shows your level, the experience to the next and each stat; a level up
// is said at the top. In a fight, the stats that do something add to your health, your blows and your guard (engine/combat.js). The maker sets them with Levels and stats (craft).
// The rules come from the world (host.level.stats) or, in the Test environment, from host.statRules; with none, the example (PE.Stats.example). Its tests give experience and start over at level 1.
// PART needs: systems stats; is: Levels and stats
PE.SYS.stats = {example: 'Beat the enemy by the Combat sign and it gives 10 experience; 20 is level 2, where Health, Power and Guard each grow and make you stronger in a fight. Turn this on and you start with those three stats; the Inventory shows your level. Items can be worn as gear to add to a stat.', section: 'progress', name: 'Levels and stats', says: 'Experience, levels, and stats that grow', craft: [['Levels and stats', 'rules']], make(host, {note}) {
  const S = PE.Stats(host);
  return {rows: () => [[`Level ${S.level}`, S.need() ? `${S.xp} of ${S.need()} experience` : 'Top level'], ...S.rules.list.map(q => [q.name, String(S.value(q.id))])],
    get tests() { return [['Give 10 experience', () => { S.gain(10); note(`Level ${S.level}, ${S.xp} experience`); }], ['Back to level 1', () => { S.reset(); note('Level 1'); }]]; }, remove() {}};
}};
