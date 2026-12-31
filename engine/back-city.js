// PAPER ENGINE, back-city: a backdrop of a city's towers, far off, with a town's roofs in front of them.
// PART needs: backdrop back-roofs; is: Backdrop: city skyline
PE.Backs.city = {draw(B) {
  const {band, tint, odd} = B, T = [[-26, 6, 15], [-20, 5, 22], [-15, 6, 18, 'step'], [-9.5, 4.5, 31, 'spire'], [-5, 6, 25], [1, 5, 37, 'step'], [6, 6, 28], [12, 4.5, 33, 'slant'], [16.5, 6, 21], [22, 5, 25, 'spire'], [27, 7, 14]], K = .6, LINE = tint('#c3cfe2'), LIT = tint('#c6d6ea');
  // Tile 0 has the tall middle; the others are its lower outskirts, each its own.
  band({far: 75, follow: .2, tile: 39.2}, (put, i) => T.forEach(([o, w0, h0, top], j) => {
    const x0 = o * K, w = w0 * K, x1 = x0 + w, h = h0 * K * (i ? .3 + odd(i * 20 + j) * .45 : 1), m = (x0 + x1) / 2, c = tint(j % 2 ? '#93a6c6' : '#a4b4d0'), F = l => put(l, c, LINE);
    F(top === 'slant' ? [[x0, -2], [x1, -2], [x1, h - 3 * K], [x0, h]] : [[x0, -2], [x1, -2], [x1, h], [x0, h]]); if (top === 'step') F([[x0 + w * .2, h], [x1 - w * .2, h], [x1 - w * .2, h + 2.4 * K], [x0 + w * .2, h + 2.4 * K]]);
    if (top === 'spire') { F([[x0 + w * .25, h], [x1 - w * .25, h], [m, h + 3 * K]]); put([[m, h + 2 * K], [m, h + 6 * K]], null, c, 1.5, true); }
    for (let y = 2 * K, r = 0; y < h - 3.4 * K; y += 1.7 * K, r++) for (let q = 0; q < 3; q++) if ((j * 5 + r * 3 + q * 7 + r * q % 4) % 5 < 3) { const x = x0 + w * (.14 + q * .27); put([[x, y], [x + w * .17, y], [x + w * .17, y + .8 * K], [x, y + .8 * K]], LIT); }
  }));
  PE.Backs.roofs.draw(B);
}};
