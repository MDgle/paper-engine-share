// PAPER ENGINE, back-roofs: a backdrop of the gabled roofs of a small town.
// PART needs: backdrop; is: Backdrop: rooftops
PE.Backs.roofs = {draw({band, tint, odd}) { band({far: 47, follow: 1, tile: 6.3}, (put, i) => { const w = 4.6 + odd(i) * 2, h = 5 + odd(i + 40) * 3.6, a = -w / 2, e = w / 2; put([[a, -1], [e, -1], [e, h], [0, h + 2.2], [a, h]], tint('#8b97b5'), tint('#a9b4cc')); const x = a + .9 + (i % 2) * (w - 2.7); if (i % 3) put([[x, h - 2.4], [x + .9, h - 2.4], [x + .9, h - 1.3], [x, h - 1.3]], tint('#c9dcef')); }); }};
