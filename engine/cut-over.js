// PAPER ENGINE, cut-over: the end: the rent was not paid. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base look cut-day
PE.CutOver = ({S, Bills, home, fresh}) => {
const {dayOf} = PE.DAY;
const Over = (() => {
  const $ = id => document.getElementById(id);
  function go1() {
    $('overT').textContent = `${Bills.PAID.out ? 'You missed a payment on your deal with the landlord. ' : ''}The locks were changed overnight. You owed $${Bills.due(Bills.LIST[0]) + Bills.PLAN.left} in rent, so you had to move out of town.\nYou lasted ${dayOf(S.clock)} days.`;
    home(); S.menu = 'over'; S.jx = S.jy = 0; $('overNew').hidden = !fresh; $('overP').hidden = false;
  }
  $('overNew').onclick = () => { $('overNew').disabled = true; fresh(); };
  $('overGo').onclick = () => { Bills.forgive(); $('overP').hidden = true; S.menu = null; };
  return {go: go1};
})();
return {...Over};
};
