// PAPER ENGINE, cut-wear: the rows of the inventory that dress you in what you own. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base look
PE.CutWear = ({PLAYER_LOOK, OWN, setLook, adopt, swatches, worn, TONES, same}) => {
function fill() {
  const wear = ch => { setLook(ch); invMarks(); };
  swatches('invSkin', TONES, 'skin', 'Skin colour ', c => wear({skin: c}));
  swatches('invTops', OWN.shirt, 'shirt', 'Shirt ', c => wear({shirt: c}));
  swatches('invCols', OWN.hoodie, 'col', 'Hoodie ', c => wear({col: c}));
  swatches('invShorts', OWN.shorts, 'shorts', 'Shorts ', c => wear({legs: 'shorts', shorts: c}));
  swatches('invShoes', OWN.shoes, 'shoes', 'Shoes ', c => wear({shoes: c}));
  document.getElementById('invJeans').hidden = !OWN.jeans;
  invMarks(); }
function invMarks() {
  document.getElementById('invTie').hidden = PLAYER_LOOK.hair === 'short';
  const w = worn(PLAYER_LOOK), craft = PLAYER_LOOK.asCrafted;
  document.getElementById('invCraft').hidden = !craft || same(craft, PLAYER_LOOK.craft);
  document.querySelectorAll('#invP [data-look]').forEach(b => { const [k, v] = b.dataset.look.split(':'); b.classList.toggle('sel', w[k] === v); });
  document.querySelectorAll('#invP .sw b').forEach(b => b.classList.toggle('sel', b.dataset.col === w[b.dataset.k] && (b.dataset.k !== 'shorts' || w.legs === 'shorts')));
}
return {fill, invMarks};
};
