// PAPER ENGINE, sys-night: day and night: a day is twelve minutes and so is a night, with half a minute of dusk and dawn. What is drawn darkens, windows light up, the stars and the moon come out, lamps shine. The clock goes on where you left it.
// While a level is being made it stays day. In a room apart (engine/rooms.js) there is no night.
// PART needs: systems view cut-night cut-day; is: Day and night
PE.SYS.night = {example: 'Twelve minutes of day, then twelve of night: things darken, windows and lamps light up, and the stars come out.', section: 'world', name: 'Day and night', says: 'Twelve minutes of day, twelve of night', make(host) {
  const {view, keep} = host, S = {get night() { return view.night; }, get t() { return performance.now() / 1000; }}, cut = PE.CutNight({S, g: view.g, view}), GLASS = {'#a9cfee': 1, '#cfe3ea': 1}, night = new Map(); let left = 0;
  // A colour at night: under half as light, and glass is lit from inside. White edges stay white, as the ink stays ink.
  const of = c => { let n = night.get(c); if (n == null) night.set(c, n = c === PE.PAPER || c === PE.INK || !/^#[0-9a-f]{6}$/i.test(c) ? '' : GLASS[c] ? '#f5cf6b' : PE.shade(c, .45)); return n; };
  Object.assign(view, {dark(c) { if (!view.night) return c; const n = of(c); return n ? cut.dn(n, c) : c; }, sky(y, x) { if (view.night) cut.drawSky(y, x); }, light(t, r) { if (view.night) cut.light(t, r); }});
  // Indoors the lights are on: the building you are in, and what stands in it, look as they do by day.
  view.lit = i => { const b = host.placed.inside(host.you), h = b && b.building; return !!h && PE.Building && !i.stay && (i.of === h || h.has({x: (i.x0 + i.x1) / 2, z: (i.z0 + i.z1) / 2, y: i.y0})); };
  { const k = +keep.get('clock', 0) || 0; if (!host.making && !host.time && k) host.time = k; }
  // to(night): on to the next evening, or the next morning.
  const to = yes => () => { const L = PE.DAY.DAY_LEN + PE.DAY.NIGHT_LEN, now = (host.time % L + L) % L; host.time += ((yes ? PE.DAY.DAY_LEN : L) - now + L) % L || L; tick(0); };
  function tick(dt) { view.night = host.room || host.making ? 0 : PE.DAY.nightAt(host.time); if ((left += dt) > 5) { left = 0; if (!host.making && !host.life) keep.set('clock', host.time); } }
  return {tick, rows: () => [['Time', host.clock()]], tests: [['Night falls', to(true)], ['Morning comes', to(false)]], remove() { Object.assign(view, {night: 0, dark: c => c, sky: null, light: null, lit: null}); }};
}};
