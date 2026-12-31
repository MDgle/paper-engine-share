// PAPER ENGINE, back-farms: a backdrop of rolling hills with farmhouses, barns and silos here and there.
// PART needs: backdrop; is: Backdrop: farm hills
PE.Backs.farms = {draw({band, tint, odd}) { [[80, .15, 5.6, 3, '#9db8a4', false], [68, .4, 3, 2.2, '#7ba06c', true]].forEach(([far, follow, base, up, c, farm]) => band({far, follow, tile: 30}, (put, i) => {
  const y = u => base + up * (.6 * Math.sin(u * Math.PI / 15) + .4 * Math.sin(u * Math.PI / 7.5 + base)), l = [[-15.1, -4]]; for (let u = -15; u <= 15; u++) l.push([u, y(u)]); put([...l, [15.1, -4]], tint(c), tint('#b4c9ac'));
  if (!farm) return; const u = -9 + odd(i) * 14, h = y(u + 1) - .5; put([[u, h], [u + 2.4, h], [u + 2.4, h + 1.4], [u + 1.2, h + 2.3], [u, h + 1.4]], tint(i % 2 ? '#c2554c' : '#f4f4f0')); put([[u + 2.8, h], [u + 3.4, h], [u + 3.4, h + 2.8], [u + 2.8, h + 2.8]], tint('#c9ccc8')); })); }};
