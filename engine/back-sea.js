// PAPER ENGINE, back-sea: a backdrop of open water to the horizon, with a sail here and there.
// PART needs: backdrop; is: Backdrop: the sea
PE.Backs.sea = {draw({band, tint, odd}) { band({far: 95, follow: 0, tile: 25}, (put, i) => { put([[-12.6, -4], [12.6, -4], [12.6, 5], [-12.6, 5]], tint('#6fa3c0')); for (let j = 0; j < 7; j++) { const u = -11 + odd(i * 9 + j) * 20, y = .6 + j * .6; put([[u, y], [u + 1.6, y]], null, tint('#a9cbdc'), 1.5, true); }
  if (i % 2) { const u = odd(i) * 12 - 6; put([[u - 1, 4.4], [u + 1, 4.4], [u + .7, 3.9], [u - .7, 3.9]], tint('#8a5a44')); put([[u - .1, 4.6], [u - .1, 7.4], [u - 1.1, 4.7]], tint('#fbf6e9')); put([[u + .1, 4.6], [u + .1, 7], [u + 1, 4.7]], tint('#f0e6d2')); } }); }};
