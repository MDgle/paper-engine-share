// PAPER ENGINE, cut-clinic: the doctor and the counselor. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base
PE.CutClinic = ({S, Life, Bills, Game, asks}) => {
const Clinic = (() => {
  const PILLS = {price: 60, hours: 72, shot: 80}, R1 = n => Math.round(n);
  const FROM = {awake: 'being awake', late: 'staying up more than 24 hours', hang: 'your hangover', hungry: 'not eating enough', work: 'work', run: 'running', walk: 'walking', train: 'exercise', test: 'testing'};
  const ALONE = 'Spend some time with somebody. Money and the TV won\'t fix this one.', BILL = 'Pay it at your desk. A late bill grows, and three strikes is trouble. Two payments on time take a strike off. If you can\'t pay, ask for time before you\'re far behind. They can say no.', FIX = {'Being alone': ALONE, 'Not enough money': 'Work a shift before you go shopping.', 'Mistakes at work': 'Sleep first. Tired people make mistakes. Use Double check.', 'Scrapped work': 'Sleep first, and take your time.',
    'Kicked off a job': 'It passes. Watch TV, eat something, see a friend.', 'Lost pay': 'It passes. Watch TV, eat something, see a friend.', 'Overweight': 'Run, and stop eating when you\'re full.', 'Dangerously overweight': 'Run every day, and stop eating when you\'re full.',
    'Underweight': 'Eat two meals or more every day.', 'Dangerously underweight': 'Eat three meals a day, starting now.',
    'The car was taken': 'Pay what they ask at your desk, and it comes back.', 'Needing a cigarette': 'One stops it for a while, and makes the next one come sooner and hit harder. Quit, and the first three days are the worst. Then it fades, over a few weeks.', 'Needing caffeine': 'A coffee or an energy drink stops it. Or go without: it\'s mild, and gone in a week or two.', 'Too much caffeine': 'Two energy drinks a day, no more. It passes.', 'Needing a sleeping pill': 'Go without. You\'ll sleep badly for a week or two, and then you\'ll sleep. Those pills aren\'t for every night.', 'Needing a drink': 'A drink stops it and makes the next one worse. Quitting is hard for about three days, then it fades in a week or two. If you drink a lot it can make you sick, so come see me.', 'Being hurt': 'It heals by itself. Give it time.', 'Not enough sleep': 'Five hours a night at the very least. Two good nights and it\'s gone.', 'Hungover': 'Water, food and sleep. It\'s gone in a day.', 'Been in jail': 'It passes. Don\'t drive drunk.'}, REST = 'Take a walk somewhere green, see a friend, breathe.';
  let who = null;
  const say = (q, btns) => { S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = who; Game.ask(q, btns); }, back = () => ['Back', () => ask()];
  const an = n => `${n} hour${n === 1 ? '' : 's'}`;
  function energy() {
    const L = Life.L, n = Life.deep(), top = Object.entries(L.tired).sort((a, b) => b[1] - a[1]).filter(([, v]) => v >= 1).slice(0, 2), all = Object.values(L.tired).reduce((a, b) => a + b, 0), h = Math.ceil(L.ex / (Life.RATE.sleep * Life.restX()));
    const why = top.length ? ` It's mostly from ${top.map(([k, v]) => `${FROM[k]} (${R1(v / all * 100)}%)`).join(' and ')}.` : '';
    const slow = [L.food < 40 && 'you\'re hungry', Life.sick() && 'you\'re sick', Life.strain() > 1 && 'you\'re stressed', L.volt > 0 && 'you had an energy drink', Life.hooked(Life.DOZE) && 'you\'re used to sleeping pills', Life.tipsy() > 1 && 'you\'re drunk', (Life.hurt() || {}).rest && 'you\'re hurt'].filter(Boolean);
    return `You're ${Life.NAMES[Math.min(4, n)].toLowerCase()}. You've been up ${an(Math.floor(L.awake))}.${why}` + (h ? `\nAbout ${an(h)} of sleep fixes it. ` + (slow.length ? `You'd sleep badly now because ${slow.join(' and ')}.` : L.food >= Life.FULL ? 'You\'re well fed, so you\'ll sleep well.' : 'Eat well first and it goes faster.') : '\nKeep it that way. Seven hours a night does it.');
  }
  function stress() {
    const L = Life.L, P = Life.problems().filter(p => p[1] >= .5).slice(0, 2);
    const f = R1(Life.floor()), g = Life.strain(), DOES = ['', '', ' It\'s been days, so it\'s hurting your sleep.', ' It\'s been days, so it\'s wearing you down and spoiling your appetite.', ' You\'re burned out. It will make you sick.'];
    return `Your stress is ${R1(L.stress)} out of 100.${DOES[g]}` + (f ? ` Walks and rest can bring it down to ${f}. The rest is problems, and they need fixing.` : '') + (P.length ? P.map(([k]) => { const b = /(.+) bill/.exec(k); return `\n${k}: ${b ? BILL : FIX[k] || REST}`; }).join('') : ' Nothing much is on your mind. Good.');
  }
  function food() {
    const L = Life.L, f = Life.fed();
    if (Life.mal()) return `You're ${Life.mal() === 2 ? 'badly ' : ''}malnourished. That isn't one skipped meal. Your body is about ${R1(L.short)} days of food behind.\nIt tires you, makes you sick and slows your healing. Eat two or three real meals a day. Every day of that makes up for one of those.`;
    return `You're ${f.toLowerCase()}. ` + (L.short >= 2 ? `You're about ${R1(L.short)} days of food behind. At five you're malnourished, and that makes you sick. ` : '') + (f === 'Well fed' ? 'You\'ll sleep better and heal faster. Don\'t eat more until you\'re hungry again, or it turns into weight.' : f === 'Fed' ? 'That\'s fine. A good meal before bed makes the sleep count for more.' : `You ${L.meals ? `ate ${L.meals === 1 ? 'once' : L.meals + ' times'}` : 'haven\'t eaten'} today. You need two or three meals a day. ` + (f === 'Unfed' ? 'You\'re tiring half again as fast.' : 'You tire faster hungry, and you sleep badly.'));
  }
  function weight() {
    const L = Life.L, n = Life.heavy(), t = Life.today();
    return `You weigh ${R1(L.lb)} pounds.` + (Life.thin() ? Life.thin() === 2 ? ' That\'s dangerously thin. Your body has nothing left to fight with.' : ' That\'s too thin.' : n === 2 ? ' That\'s dangerous. You\'ll get sick more easily.' : n ? ' That\'s too much, and it wears on you.' : ' That\'s healthy.') +
      (L.over ? `\nYou overate ${+L.over.toFixed(1)}× today and ran ${R1(L.ran * 60)} minutes. ` + (Life.thin() ? 'You need the food.' : t > 0 ? `Run ${R1(t * 60)} more minutes before midnight and it won't show.`   : 'That evens out.') : Life.thin() ? '\nEat two meals or more every day and you\'ll gain about a pound a day.' : L.food < 15 ? '\nA day without a meal takes off about two pounds, but days of it make you sick. That isn\'t the way to lose weight.' : '\nAn hour of running makes up for overeating once. The nature trail is good for that.');
  }
  function health() {
    const L = Life.L, n = Life.deep(), h = Life.hurt(), sore = h ? `${h.name}: ${Math.ceil(L.hurt.left / 24)} more days. ${h.says}\n` : '';
    const nip = L.nip; if (nip && nip.bad) return sore + `That bite from the ${nip.by} is infected. Pills will clear it up. Without them you'll get sicker for days.`; if (nip) return sore + `You were bitten by a ${nip.by}. ${nip.washed ? 'You washed it, and that helps a lot. ' : ''}I can clean it properly and give you a shot, so it can't get infected.`;
    if (L.ill < 5) return sore + (h ? 'Otherwise you\'re healthy.' : 'You\'re healthy.') + (n >= 2 ? ' You won\'t be for long if you don\'t sleep.' : '');
    const why = [n >= 3 && 'you\'re worn out', Life.mal() && 'you\'re malnourished', Life.hooked(Life.BOOZE) === 3 && Life.craves(Life.BOOZE) && 'your body is used to drinking', (Life.heavy() === 2 || Life.thin() === 2) && 'of your weight'].filter(Boolean);
    return sore + (Life.sick() ? `You're sick, ${R1(L.ill)} out of 100. At 100 you go to the hospital.` : 'You\'re coming down with something.') + (why.length ? `\nIt's because ${why.join(' and ')}.` : '\nThe worst is over.') + (L.pills > 0 ? `\nYour pills last ${an(Math.ceil(L.pills))} more.` : '') + '\nEat well, then sleep. You heal in your sleep, twice as fast well fed.';
  }
  function pills() {
    const got = () => { Life.L.pills = PILLS.hours; Life.save(); ask('Take them until they\'re gone, about three days. And sleep.'); };
    say(`These will help. $${PILLS.price}.`, [[`Pay $${PILLS.price}`, () => Life.checkout('Pills', PILLS.price, got, pills)], ...(Bills.on ? [[`$${Bills.PILLS.least} a month`, () => { Bills.charge(Bills.PILLS, PILLS.price); got(); }]] : []), back()]);
  }
  function counselor() {
    const C = Life.CALM.counsel, L = Life.L, got = () => {
      const P = Life.problems()[0], b = P && /(.+) bill/.exec(P[0]); L.counsel = C.hours; Life.rest(1); Life.healthy(C.calm);
      say(P ? `What weighs on you most is this: ${P[0].charAt(0).toLowerCase() + P[0].slice(1)}. Start there. ${b ? BILL : FIX[P[0]] || REST}\nWhat you can't fix yet will weigh half as much for a week.` : 'You\'re doing well. Come back when something is on your mind.', [['Thanks', () => ask()]]);
    };
    say(`An hour with the counselor is $${C.price}. You talk about what's wrong and what to do first.`, [[`Yes, $${C.price}`, () => Life.checkout('Counselor', C.price, got, counselor)], back()]);
  }
  function shot() { const got = () => { Life.L.nip = null; Life.save(); ask('All clean. Keep it dry today.'); }; say(`I'll clean it and give you a shot. $${PILLS.shot}.`, [[`Pay $${PILLS.shot}`, () => Life.checkout('Bite care', PILLS.shot, got, shot)], back()]); }
  function ask(q) {
    say(q || 'What else?', [['Energy', energy], ['Stress', stress], ['Food', food], ['Weight', weight], ['Health', health]].filter(q => asks(q[0])).map(([n, f]) => [n, () => say(f(), [back(), ['Bye', Game.close]])])
      .concat(Life.L.counsel > 0 || !asks('Stress') ? [] : [['Counselor', counselor]], (Life.sick() || (Life.L.nip || {}).bad) && !(Life.L.pills > 0) ? [['Pills', () => pills()]] : [], Life.L.nip && !Life.L.nip.bad ? [['Treat the bite', shot]] : [], [['Bye', Game.close]]));
  }
  function open(k) { who = k; ask(Life.L.nip ? Life.L.nip.bad ? 'That bite is infected. I can give you pills for it.' : 'Let me see that bite.' : Life.sick() ? Life.L.pills > 0 ? 'You\'re still sick. Keep taking your pills.' : 'You\'re sick. I can give you pills for it.' : 'Hello. What should I look at?'); }
  return {open, energy, stress, food, weight, health, pills, counselor, PILLS, get who() { return who; }};
})();
return {...Clinic, get who() { return Clinic.who; }};
};
