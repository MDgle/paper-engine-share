// PAPER ENGINE, cut-day: the day: its length, when it is dark, its number, the times you can sleep until. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base
PE.DAY = (() => {
const DAY_LEN = 720, NIGHT_LEN = 720, DUSK = 30;
function nightAt(t) {
  t = ((t % (DAY_LEN + NIGHT_LEN)) + DAY_LEN + NIGHT_LEN) % (DAY_LEN + NIGHT_LEN);
  if (t < DAY_LEN - DUSK) return 0;
  if (t < DAY_LEN) return (t - (DAY_LEN - DUSK)) / DUSK;
  if (t < DAY_LEN + NIGHT_LEN - DUSK) return 1;
  return 1 - (t - (DAY_LEN + NIGHT_LEN - DUSK)) / DUSK;
}
const MARKS = [[DAY_LEN / 2, 'noon'], [DAY_LEN, 'night'], [DAY_LEN + NIGHT_LEN / 2, 'midnight'], [DAY_LEN + NIGHT_LEN, 'morning']];
function nextMark(t) {
  const L = DAY_LEN + NIGHT_LEN, c = ((t % L) + L) % L, m = MARKS.find(([m]) => m > c + 1) || [MARKS[0][0] + L, MARKS[0][1]];
  return {t: t + m[0] - c, name: m[1]};
}
const dayOf = t => Math.floor((t + NIGHT_LEN / 2) / (DAY_LEN + NIGHT_LEN)) + 1;
const NIGHT = 7;
return {DAY_LEN, NIGHT_LEN, DUSK, nightAt, nextMark, dayOf, NIGHT};
})();
