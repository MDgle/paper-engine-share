// PAPER ENGINE, cut-dress: what a look becomes with other clothes or other hair, and the colours there are. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base
PE.CutDress = ({charOf}) => {
const TONES = ['#ffe3d3', '#f6dccb', '#eac0a0', '#d9a47c', '#c08560', '#9c6644', '#7a4b2e', '#4f3020'];
const JEANS = '#386cb0';
const LOOK_HAIR = {man: {short: 'short', long: 'long', pony: 'pony'}, woman: {short: 'pixie', long: 'long', pony: 'pony'}};
function changed(look, ch) {
  const L = {...look, ...ch};
  if (!look.craft && !ch.shirt || ch.craft) return L;
  const c = L.craft = charOf(look.craft), hoodie = () => { if (c.top !== 'hoodie' || c.dress !== 'none') { if (c.dress !== 'none') { c.bottom = 'jeans'; c.colors.bottom = JEANS; } c.top = 'hoodie'; c.dress = 'none'; c.colors.top = L.col; } };
  if (ch.col) { hoodie(); c.colors.top = ch.col; }
  if (ch.shirt) { hoodie(); c.top = 'tee'; c.hat = c.hat === 'hoodup' ? 'none' : c.hat; c.colors.top = ch.shirt; L.hood = 'off'; }
  if (ch.hood === 'up') { hoodie(); c.hat = 'hoodup'; }
  if (ch.hood === 'off' && c.hat === 'hoodup') c.hat = 'none';
  if (ch.legs || ch.shorts && L.legs === 'shorts') { if (c.dress !== 'none') hoodie(); c.bottom = L.legs === 'shorts' ? 'shorts' : 'jeans'; c.colors.bottom = L.legs === 'shorts' ? L.shorts : JEANS; }
  if (ch.shoes) { if (c.shoes === 'barefoot') c.shoes = 'sneakers'; c.colors.shoes = ch.shoes; }
  if (ch.hair) c.hair = LOOK_HAIR[c.person][ch.hair];
  if (ch.hairCol) c.colors.hair = ch.hairCol;
  if (ch.skin) c.colors.skin = ch.skin;
  return L;
}
const TIED = /pony|tail|braid|bun|bubble|updo|crown|twist|knot/, LONG = /long|lob|wav|curls|halfup|glamour|mane|locs|tangled/;
const hairKind = c => TIED.test(c.hair) ? 'pony' : LONG.test(c.hair) ? 'long' : 'short';
function worn(look) {
  const c = look.craft; if (!c) return look;
  const bare = c.dress === 'none', legs = bare && ['jeans', 'shorts'].includes(c.bottom) ? c.bottom : null;
  return {hood: look.hood, hair: look.hair, skin: c.colors.skin, legs, shorts: legs === 'shorts' ? c.colors.bottom : null, col: bare && c.top === 'hoodie' ? c.colors.top : null, shirt: bare && c.top === 'tee' ? c.colors.top : null, shoes: c.colors.shoes};
}
const PALETTE = [
  '#000000', '#00224e', '#002d9c', '#003c86', '#003d30', '#0041ff', '#004488', '#005745', '#006644', '#0072b2', '#00735c', '#007702', '#0077bb', '#0079fa',
  '#007d79', '#008169', '#008607', '#008df9', '#009175', '#009503', '#009988', '#009d9a', '#009e73', '#009f81', '#009ffa', '#00af8e', '#00c2f9', '#00cba7',
  '#00dcb5', '#00ebc1', '#00fccf', '#012749', '#08bdba', '#117733', '#117788', '#1b9e77', '#1f78b4', '#1fa187', '#213b6e', '#2255aa', '#2271b2', '#228833',
  '#277f8e', '#332288', '#33a02c', '#33b1ff', '#33bbee', '#359b73', '#35a16b', '#365c8d', '#386cb0', '#3db7e9', '#440154', '#4477aa', '#4477bb', '#44aa99',
  '#44bb99', '#4589ff', '#46327e', '#4ac16d', '#4c556c', '#520408', '#56b4e9', '#648fff', '#663300', '#666666', '#6699cc', '#66a61e', '#66c2a5', '#66ccee',
  '#66ccff', '#68023f', '#6929c4', '#6a3d9a', '#6c6e72', '#6fdc8c', '#7570b3', '#775500', '#77aadd', '#785ef0', '#7cfffa', '#7f878f', '#7fc97f', '#8400cd',
  '#86ffde', '#87e7b0', '#882255', '#882288', '#88ccee', '#8a3ffc', '#8da0cb', '#8e8978', '#9400e6', '#993366', '#994455', '#997700', '#999933', '#99ddff',
  '#9a0079', '#9f0162', '#9f1853', '#a0da39', '#a40122', '#a56eff', '#a6761d', '#a6cee3', '#a6d854', '#aa3377', '#aa4499', '#aaaa00', '#aaccee', '#afff2a',
  '#b15928', '#b1a570', '#b2df8a', '#b3b3b3', '#b4ebfa', '#bae6ff', '#bb4488', '#bbbbbb', '#bbcc33', '#bbddbb', '#beaed4', '#bf5b17', '#c7b2de', '#cab2d6',
  '#cbf266', '#cc3311', '#cc4466', '#cc6677', '#cc79a7', '#ccbb44', '#cceeff', '#d4bbff', '#d55e00', '#d95f02', '#d9c55c', '#dc267f', '#ddcc77', '#dddddd',
  '#e20134', '#e31a1c', '#e5c494', '#e69f00', '#e6ab02', '#e7298a', '#e78ac3', '#edc58f', '#ee3377', '#ee5396', '#ee6677', '#ee7733', '#ee8866', '#ee99aa',
  '#eebbdd', '#eecc66', '#eedd88', '#eeeebb', '#ef0096', '#f0027f', '#f0e442', '#f60239', '#f748a5', '#fa4d56', '#faf500', '#fb9a99', '#fc8d62', '#fdbf6f',
  '#fdc086', '#fde725', '#fe6100', '#fee838', '#ff2800', '#ff5aaf', '#ff71fd', '#ff7f00', '#ff9900', '#ff99a0', '#ffaabb', '#ffb000', '#ffb2fd', '#ffbbcc',
  '#ffc33b', '#ffcfe2', '#ffd1d1', '#ffd92f', '#ffdc3d', '#fff1f1', '#ffff99', '#ffffff'];
const RACKS = [
  {id: 'hoodie', name: 'Hoodies', price: 20, k: 'col', show: '#33a02c'},
  {id: 'shorts', name: 'Shorts', price: 20, k: 'shorts', show: '#cc3311'},
  {id: 'jeans', name: 'Jeans', price: 20, k: null, show: '#386cb0'},
  {id: 'shoes', name: 'Shoes', price: 100, k: 'shoes', show: '#ffffff'}
];
function swatches(id, cols, k, label, pick) {
  const box = document.getElementById(id); box.textContent = '';
  cols.forEach(c => { const b = document.createElement('b'); b.style.background = c; b.dataset.col = c; b.dataset.k = k;
    b.setAttribute('aria-label', label + c); b.onclick = () => pick(c); box.appendChild(b); });
}
return {RACKS, changed, hairKind, worn, swatches, TONES, PALETTE};
};
