// PAPER ENGINE, clinic: a doctor, for whoever is behind a counter: what each of your numbers comes from and what would help, pills when you are sick, an hour with a counselor (engine/cut-clinic.js). Looking costs nothing.
// Without any of that switched on (engine/life.js) there is nothing to look at. Every word and price is a placeholder.
// PART needs: base placed purse talk cut-clinic; is: A doctor
PE.Clinic = host => host.clinic || (host.clinic = (() => {
  const till = PE.till(host), {L} = PE.things(host), OF = {Energy: 'tired', Stress: 'stress', Food: 'food', Weight: 'food', Health: 'ill'}, S = {set anchor(a) { till.at = a; }}; let cut = null;
  const Life = new Proxy({}, {get: (_, k) => k === 'L' ? L : k === 'checkout' ? till.checkout : k === 'save' ? PE.things(host).save : host.life[k]}), Bills = new Proxy({}, {get: (_, k) => k === 'on' ? !!host.bills : host.bills[k]});
  return {open(at) { if (!host.life) return host.placed.say(at, 'You look fine to me.'); at.plain = true; cut = cut || PE.CutClinic({S, Life, Bills, Game: till.Game, asks: k => host.life.has(OF[k])}); cut.open(at); }};
})());
PE.Sells.clinic = {name: 'Doctor', kind: true, part: 'clinic', open: (host, at) => PE.Clinic(host).open(at)};
