// PAPER ENGINE, cut-clothes: the panel you buy clothes and a haircut on. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base look
PE.CutClothes = ({S, PLAYER_LOOK, OWN, saveOwn, setLook, dressed, changed, swatches, PALETTE, show: picture, Game, Life, bills}) => {
const HAIR = ['#000000', '#663300', '#775500', '#a6761d', '#b15928', '#bf5b17', '#e5c494', '#ddcc77', '#666666', '#b3b3b3', '#8e8978'];
const CUT = 30, DYE = 100;
const Shop = (() => {
  const $ = id => document.getElementById(id);
  const P = {kind: null, item: null, pick: null, cut: null, ask: false};
  function tryOn() {
    const ch = {};
    if (P.kind === 'salon') { if (P.cut && P.cut !== fam()) ch.hair = P.cut; if (P.pick && P.pick !== PLAYER_LOOK.hairCol) ch.hairCol = P.pick; }
    else if (P.item.id === 'jeans') ch.legs = 'jeans';
    else if (P.item.id === 'shorts') { ch.legs = 'shorts'; ch.shorts = P.pick; }
    else if (P.item.part) return dressed(P.item, P.pick);
    else ch[P.item.k] = P.pick;
    return changed(PLAYER_LOOK, ch);
  }
  const fam = () => PLAYER_LOOK.hair === 'short' ? 'short' : 'long';
  const owned = () => P.item.id === 'jeans' ? OWN.jeans : OWN[P.item.id].includes(P.pick);
  function cost() {
    if (P.kind === 'salon') return (P.cut && P.cut !== fam() ? CUT : 0) + (P.pick && P.pick !== PLAYER_LOOK.hairCol ? DYE : 0);
    return owned() ? 0 : P.item.price;
  }
  function show() {
    const L = P.kind === 'salon' ? changed(tryOn(), {hood: 'off'}) : tryOn(); picture($('shopC'), L);
    $('shopCash').textContent = 'Wallet: $' + Game.wallet.get(); const w = Life.ways(); $('shopPay').textContent = w[1]; $('shopPay').hidden = !P.ask;
    const n = cost();
    if (P.kind === 'salon') { $('shopPrice').textContent = 'Cut $' + CUT + ', colour $' + DYE; $('shopBuy').textContent = n ? 'Pay $' + n : 'Pay'; $('shopBuy').disabled = !n; }
    else { $('shopPrice').textContent = '$' + P.item.price; $('shopBuy').textContent = n ? 'Buy $' + n : 'Owned'; $('shopBuy').disabled = !n; }
    if (P.ask) { $('shopBuy').textContent = w[0]; $('shopMsg').textContent = $('shopMsg').textContent || 'Cash or card?'; }
    $('shopX').textContent = P.ask ? 'Back' : 'Close';
    document.querySelectorAll('#shopP [data-cut]').forEach(b => b.classList.toggle('sel', b.dataset.cut === (P.cut || fam())));
    document.querySelectorAll('#shopP .sw b').forEach(b => { b.classList.toggle('sel', b.dataset.col === P.pick);
      b.classList.toggle('own', P.kind === 'clothes' && P.item.id !== 'jeans' && OWN[P.item.id].includes(b.dataset.col)); });
  }
  const pick = c => { P.pick = c; P.ask = false; $('shopMsg').textContent = ''; show(); };
  function open(kind, item) {
    if (S.menu) return;
    Object.assign(P, {kind, item, cut: null, ask: false});
    S.menu = 'shop'; S.jx = S.jy = 0; $('shopMsg').textContent = '';
    $('shopT').textContent = kind === 'salon' ? 'Hair Salon' : item.name;
    $('shopCut').hidden = kind !== 'salon';
    $('shopColH').hidden = kind === 'clothes' && item.id === 'jeans';
    $('shopNat').hidden = kind !== 'salon';
    if (kind === 'salon') { P.pick = PLAYER_LOOK.hairCol; swatches('shopNat', HAIR, 'hairCol', 'Hair colour ', pick); swatches('shopCols', PALETTE, 'hairCol', 'Hair colour ', pick); }
    else if (item.id === 'jeans') { P.pick = null; $('shopCols').textContent = ''; }
    else { P.pick = item.id === 'shorts' ? PLAYER_LOOK.shorts : item.part ? PLAYER_LOOK.craft.colors[item.colour] : PLAYER_LOOK[item.k]; swatches('shopCols', PALETTE, item.k, item.name + ' ', pick); }
    $('shopP').hidden = false; show();
  }
  function close() { $('shopP').hidden = true; S.menu = null; S.jx = S.jy = 0; }
  function buy(card) {
    const n = cost();
    if (n && !P.ask && bills()) { P.ask = true; $('shopMsg').textContent = ''; show(); return false; }
    if (n && !Life.pay(n, card)) { $('shopMsg').textContent = Life.no(card); show(); return false; }
    P.ask = false; $('shopMsg').textContent = '';
    if (P.kind === 'clothes' && !owned()) { if (P.item.id === 'jeans') OWN.jeans = true; else OWN[P.item.id].push(P.pick); saveOwn(); }
    const L = tryOn(); setLook(L); P.cut = null; show();
    try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
    return true;
  }
  document.querySelectorAll('#shopP [data-cut]').forEach(b => b.addEventListener('click', () => { P.cut = b.dataset.cut; P.ask = false; $('shopMsg').textContent = ''; show(); }));
  $('shopBuy').addEventListener('click', () => buy(false));
  $('shopPay').addEventListener('click', () => buy(true));
  $('shopX').addEventListener('click', () => { if (!P.ask) return close(); P.ask = false; $('shopMsg').textContent = ''; show(); });
  return {open, close, buy, cost, get P() { return P; }};
})();
return {...Shop};
};
