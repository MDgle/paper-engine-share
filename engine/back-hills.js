// PAPER ENGINE, back-hills: a backdrop of two rows of soft hills.
// PART needs: backdrop; is: Backdrop: hills
PE.Backs.hills = {draw({band, tint}) { for (const [far, follow, base, up, c] of [[90, .1, 6.5, 3.4, '#c3d8c6'], [75, .25, 3.2, 2.2, '#b3cfb0']]) band({far, follow, tile: 24}, put => { const l = [[-12.1, -4]]; for (let u = -12; u <= 12; u++) l.push([u, base + up * (.6 * Math.sin(u * Math.PI / 12) + .4 * Math.sin(u * Math.PI / 6 + base))]); put([...l, [12.1, -4]], tint(c)); }); }};
