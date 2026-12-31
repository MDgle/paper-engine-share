// PAPER ENGINE, sys-ill: falling ill. Worn out, underfed or burned out for long, you get sick; sick, you tire faster and sleep worse. Sleep on a full stomach and a doctor's pills make you better; let it go too far and you wake up in the hospital.
// PART needs: systems life; is: Illness
PE.SYS.ill = {example: 'You can catch something. Sick, you slow down, and left alone it can end in the hospital, with its bill. A doctor at a counter helps.', section: 'wellbeing', name: 'Illness', says: 'You can get sick, and end up in the hospital', make: host => { const F = PE.Life(host), {L} = F; return F.share('ill', {
  rows: () => L.ill >= 5 ? [['Illness', F.sick() ? 'Sick' : 'Coming down with something', L.ill / 100, F.sick() ? '#c62828' : '#e69f00']] : [], acts: () => F.toWash() ? [['Wash the bite', () => F.washBite(), true]] : [],
  tests: [['Get sick', () => { L.ill = 50; }], ['Go to the hospital', () => F.Hosp.go()], ['Get well', () => { L.ill = 0; L.nip = L.hurt = null; }]]}); }};
