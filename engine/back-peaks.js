// PAPER ENGINE, back-peaks: a backdrop of mountains with snow on top, and foothills before them.
// PART needs: backdrop; is: Backdrop: mountains
PE.Backs.peaks = {draw({band, tint, odd}) {
  band({far: 90, follow: .06, tile: 17}, (put, i) => { const h = 15 + odd(i) * 11, m = (odd(i + 9) - .5) * 5, L = u => [m + (-13 - m) * u, h + (-4 - h) * u], R = u => [m + (13 - m) * u, h + (-4 - h) * u]; put([L(1), [m, h], R(1)], tint('#98a9bf'), tint('#b9c6d6')); put([[m, h], R(1), [m + 2, -4], [m + 1.2, h * .45]], tint('#8496af')); put([L(.26), [m, h], R(.26), [m + 1.5, h * .8], [m + .3, h * .7], [m - 1.4, h * .81]], tint('#f4f7fa')); });
  band({far: 72, follow: .25, tile: 20}, put => { const l = [[-10.1, -4]]; for (let u = -10; u <= 10; u++) l.push([u, 3 + 1.6 * Math.sin(u * Math.PI / 10) + .7 * Math.sin(u * Math.PI / 5 + 1)]); put([...l, [10.1, -4]], tint('#7f9c86')); }); }};
