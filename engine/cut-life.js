// PAPER ENGINE, cut-life: how you are doing: tired, hungry, stressed, sick, drunk, and what each does to the others. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base cut-day
PE.CutLife = ({L, S, player, Game, Jobs, Bills, Ties, Net, Hosp, HEFT, reshape, meter, save, saveClock, go, green, sight, rideOf, stand, WAKE}) => {
const SPEED = 4.2, RUN = 2.5, {DAY_LEN, NIGHT_LEN, nightAt, dayOf, nextMark, NIGHT} = PE.DAY;
const LEVELS = [48, 84, 102, 120, 200], NAMES = ['Rested', 'Tired', 'Exhausted', 'Spent', 'Delirious', 'Collapsed'], SLOW = [1, .85, .7, .55, .55, .55];
const SURE = 48, CAP = 180, SEEN = ['#2fb85a', '#c9b400', '#e69f00', '#e0662a', '#c62828', '#c62828'];
const SMOKE = {packs: [['Pack', 20, 10], ['Mini carton', 100, 48], ['Carton', 200, 95]], hours: 2, calm: 20, steps: [10, 40, 100, 200], every: [12, 6, 3, 1], stress: [1, 2, 3, 4], most: [20, 35, 50, 70], fade: 8, quit: 72, top: 240, keys: {buzz: 'buzz', hook: 'hook', since: 'since', asked: 'asked'}, why: 'smoke', need: 'You need a cigarette.', free: 'You\'re not hooked any more.'}, SELLS = ['gas', 'corner'];
const BREW = {hours: 4, hide: 12, steps: [7, 21, 45], every: [24, 12, 8], stress: [.5, 1, 2], most: [5, 10, 20], fade: 6, quit: 48, top: 30, keys: {buzz: 'perk', hook: 'brew', since: 'dry', asked: 'dull'}, why: 'brew', need: 'You need some caffeine.', free: 'You don\'t need caffeine any more.'};
const CAN = {price: 4, hours: 5, hide: 24, crash: 2, worst: 8, sleep: .7, many: 2, top: 60, day: 2};
const DOZE = {price: 9, many: 32, last: 10, heavy: 3, bad: [.8, .6], hours: 0, steps: [5, 14], every: [30, 30], stress: [.5, 1], most: [5, 15], fade: 2.5, quit: 36, top: 30, keys: {buzz: 'doze', hook: 'nods', since: 'undosed', asked: 'wired'}, why: 'doze', need: 'You won\'t sleep well without a pill.', free: 'You can sleep without pills again.',
    got: was => was ? 'You can hardly sleep without a pill now.' : 'You\'re used to the pills. You\'ll sleep badly without one.'};
const BOOZE = {hours: 2, calm: 30, steps: [15, 50, 120], every: [24, 12, 6], stress: [1, 2, 4], most: [25, 45, 80], fade: 12, quit: 72, top: 150, keys: {buzz: 'warm', hook: 'booze', since: 'sober', asked: 'thirst'}, why: 'booze', need: 'You need a drink.', free: 'You don\'t need a drink any more.'};
const TIPSY = [.03, .08, .15, .25], DRUNK = ['Sober', 'Buzzed', 'Drunk', 'Very drunk', 'Passed out'], DRINK = .022, OFF = .015, CUT = .15;
const STRONG = {'Light beer': .8, Beer: 1, 'Craft beer': 1.4, 'Strong beer': 1.9, 'Pale ale': 1.2, Stout: 1, Lager: 1, Whiskey: 1, Vodka: 1, Rum: 1, Gin: 1, Tequila: 1, Bourbon: 1.1, Rye: 1.1, Scotch: 1, 'Old Scotch': 1.1, Cocktail: 1.5};
const TOLL = {sway: [0, .12, .4, .7, .7], food: [1, 1.3, 1.6, 1.6, 1.6], rest: [1, .9, .75, .6, .6], fall: [0, 0, .008, .05, .05], heave: [0, 0, 0, .012, .012], blur: [0, 0, 7, 16, 16], tilt: [0, 0, 1, 2.4, 2.4], down: 1.8, lost: 80, poison: .25};
const HURTS = {
    leg: {name: 'Broken leg', days: [42, 56], still: true, slow: .5, not: 'On a broken leg? This job is all standing and walking. Come back when it\'s healed.', says: 'Stay off it. You can\'t run or ride, and only jobs you can do sitting down will have you.',
      only: ['dispatch', 'office', 'hotel', 'trailers', 'police', 'evidence', 'hq', 'visit', 'motor', 'toolroom', 'cargo', 'atc', 'radio', 'bank', 'search', 'pawn', 'bagdesk', 'terminal', 'clothes', 'skate', 'school', 'insurance']},
    arm: {name: 'Broken arm', days: [42, 56], tire: 1.15, not: 'With a broken arm? This takes two good hands. Come back when it\'s healed.', says: 'Keep the cast dry. Desk work is fine. Anything that takes two hands isn\'t.',
      only: ['dispatch', 'office', 'hotel', 'trailers', 'police', 'evidence', 'hq', 'visit', 'motor', 'cargo', 'atc', 'radio', 'search', 'bagdesk', 'terminal', 'school', 'inspector', 'insurance']},
    head: {name: 'Concussion', days: [10, 28], fog: 2, tire: 1.2, not: 'With a concussion? Somebody could get hurt here. Come back when your head is clear.', says: 'You\'ll read things wrong, even rested, until it heals. Double check everything. No machines and no heights.',
      only: ['store', 'clothes', 'games', 'icecream', 'laundry', 'hotel', 'office', 'trailers', 'visit', 'bagdesk', 'commis', 'camp', 'school', 'pawn', 'postoffice', 'police', 'evidence', 'museum', 'bookstore', 'library', 'insurance', 'quilts']},
    body: {name: 'Hurt abdomen', days: [21, 42], still: true, tire: 1.25, rest: .75, not: 'Hurt like that? There\'s too much lifting here. Come back when it\'s healed.', says: 'Bruised inside, and a couple of ribs. You\'ll sleep badly and tire faster. No running and no lifting.',
      no: ['clean', 'hvac', 'plumb', 'lift', 'septic', 'plant', 'barn', 'fire', 'ems', 'foundry', 'paper', 'glass', 'bread', 'recycle', 'stamping', 'bottling', 'warehouse', 'trail', 'ramp', 'windows', 'site', 'theater', 'museum', 'park', 'cemetery', 'brewery', 'rail', 'gym', 'buses', 'deice', 'commis', 'laundry', 'garage', 'grocery', 'janitor', 'buggy', 'chairs', 'cheese', 'auction']}};
const SHORT = [5, 10], NEED = 90;
const RATE = {awake: 2, walk: .004, run: 1.5, work: 2, level: .75, sleep: 10}, LONG = 24;
const HARD = ['clean', 'diner', 'plumb', 'park', 'cemetery', 'septic', 'plant', 'barn'];
const ILL = 30, FEDS = [[80, 'Well fed'], [40, 'Fed'], [15, 'Underfed'], [0, 'Unfed']], FULL = 80, LB = {over: 200, danger: 260, thin: 130, bony: 115, least: 95}, LEAN = 170;
const HIT = {due: 5, overdue: 3, broke: 3, redo: 1, over: 5, dead: 30, lost: 2, heavy: 5, danger: 15, thin: 5, bony: 15, hospital: 15, strike: 5, taken: 20, hang: 5, wreck: 15, jail: 20, blackout: 10, jitter: 5, hurt: 2, nosleep: 4, alone: 4, bite: 3};
const TV = {hours: 1, calm: 10};
const STRAIN = {names: ['Calm', 'Tense', 'Stressed', 'Worn down', 'Burned out'], at: [50, 60, 70, 85], days: [0, 2, 2, 3], down: 24, rest: [1, 1, .9, .8, .7], tire: [1, 1, 1, 1.15, 1.25], lie: .12, less: .6, more: .35, sick: 48, ill: 2.5, panic: .02,
    says: ['', 'You\'re tense.', 'You\'re stressed. You won\'t sleep as well.', 'The stress is wearing you down.', 'You\'re burned out.']};
const HOLD = {late: 12, due: 5, owe: 4, shop: 10, taken: 15, heavy: 5, thin: 5, danger: 10, bony: 10, crave: 10, hurt: 8, nosleep: 10, alone: 10}, MOST = {alone: 25, overdue: 40, heavy: 20, thin: 20, danger: 40, bony: 40, hurt: 12, nosleep: 20};
const CALM = {walk: {rate: 20, most: 12, say: 'The walk helped.'}, look: {rate: 12, most: 10, say: 'Looking around helped.'}, sit: {rate: 15, most: 8, say: 'Sitting here helped.'}, breath: {each: 3, most: 6}, pet: {rate: 45, most: 12, say: 'That helped. Animals are good for you.'}, play: {rate: 45, most: 10, say: 'That was fun.'}, fish: {rate: 20, most: 12, say: 'Fishing helped.'}, golf: {rate: 40, most: 10, say: 'That was fun.'}, swim: {rate: 45, most: 12, say: 'The swim helped.'}, train: {rate: 30, most: 12, say: 'Working out helped.'}, stretch: {rate: 20, most: 5, say: 'Stretching helped.'}, peace: 10, counsel: {price: 50, hours: 168, calm: 10, share: .5}};
const FIT = {tire: 4, food: 4, work: 1, gain: 6, fade: 1.5, less: .15, after: 18, rest: 1.12, names: [[75, 'Very fit'], [45, 'Fit'], [15, 'Getting fitter'], [0, 'Not fit yet']]};
const SLEPT = 5;
const PLAIN = {ex: 0, stress: 0, strain: 0, high: 0, low: 0, burn: 0, did: {}, good: 0, peace: 0, counsel: 0, zz: 8, bad: 0, gut: '', panicked: 0, food: 60, lb: 170, ill: 0, awake: 0, day: null, cups: 0, meals: 0, ate: 0, short: 0, gas: 10, over: 0, ran: 0, fit: 0, trained: 0, worked: 0, gym: 0, pills: 0, cigs: 0, buzz: 0, hook: 0, since: 0, asked: false, perk: 0, brew: 0, dry: 0, dull: false, cans: 0, volt: 0, jag: 0, slump: 0, fizz: 0, naps: 0, doze: 0, nods: 0, undosed: 0, wired: false, groggy: 0, warm: 0, booze: 0, sober: 0, thirst: false, bac: 0, peak: 0, hang: 0, bar: {}, cigars: 0, hurt: null, nip: null, why: {}, tired: {}, owns: []}; for (const k in PLAIN) if (!(k in L)) L[k] = PLAIN[k];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const deep = () => LEVELS.filter(n => L.ex >= n).length, worn = () => { let n = deep(); if (n === 5) return n; const hide = L.volt > 0 ? CAN.hide : L.perk > 0 ? BREW.hide : 0; if (hide) n = LEVELS.filter(v => L.ex - hide >= v).length; if (L.slump > 0 && !(L.volt > 0)) n = Math.max(n, Math.min(3, n + 1)); return L.buzz > 0 && n ? n - 1 : n; };
const tipsy = () => TIPSY.filter(n => L.bac >= n).length, level = () => Math.max(worn(), [0, 0, 2, 3, 3][tipsy()], L.hang > 0 ? 1 : 0, L.groggy > DOZE.heavy ? 2 : L.groggy > 0 ? 1 : 0);
const hurt = () => L.hurt ? HURTS[L.hurt.id] : null, lame = () => !!(hurt() || {}).still, SOFT = () => SLOW[level()] * ((hurt() || {}).slow || 1);
const fog = () => Math.max(level(), (hurt() || {}).fog || 0);
const barred = job => { if (tipsy() > 1) return 'You\'re drunk. Come back sober.'; const h = hurt(); return h && (h.only ? !h.only.includes(job) : h.no.includes(job)) ? h.not : ''; };
const feel = () => Math.max(0, L.stress - (L.buzz > 0 ? SMOKE.calm : 0) - (L.warm > 0 ? BOOZE.calm : 0)), sick = () => L.ill >= ILL;
const line = n => STRAIN.at.filter(v => n >= v).length, strain = () => L.peace > 0 ? 0 : Math.max(L.strain, line(L.stress) ? 1 : 0), tense = () => Math.min(strain(), line(feel())), stressed = () => tense() > 0;
const fed = () => FEDS.find(([n]) => L.food >= n)[1], heavy = () => L.lb >= LB.danger ? 2 : L.lb >= LB.over ? 1 : 0;
const thin = () => L.lb <= LB.bony ? 2 : L.lb <= LB.thin ? 1 : 0;
function shape() { const d = Math.round((L.lb - LEAN) / 5) * 5; HEFT.weight = Math.round(Math.min(100, d * (d > 0 ? .9 : 1.2))); HEFT.belly = Math.round(Math.max(-40, d * (d > 0 ? .7 : .6))); reshape(); }
const awakeX = () => 1 + .5 * Math.floor(L.awake / LONG);
const hungerX = () => L.food < 15 || mal() ? 1.5 : L.food < 40 ? 1.25 : 1;
const mal = () => SHORT.filter(n => L.short >= n).length;
const restX = pill => (L.food >= FULL ? 1.25 : L.food >= 40 ? 1 : L.food >= 15 ? .8 : .6) * (L.worked > 0 ? FIT.rest : 1) * (sick() ? .75 : 1) * TOLL.rest[tipsy()] * (pill ? 1 : STRAIN.rest[strain()] * (L.volt > 0 ? CAN.sleep : 1) * ((hurt() || {}).rest || 1) * (hooked(DOZE) ? DOZE.bad[hooked(DOZE) - 1] : 1));
function tire(n, why = 'awake') { n *= ((hurt() || {}).tire || 1) * STRAIN.tire[strain()] * (1 - FIT.less * L.fit / 100); const was = L.ex, h = hungerX(), x = awakeX(), to = was + n * x * h; L.ex = L.awake < SURE ? Math.max(was, Math.min(CAP, to)) : to; const d = L.ex - was, m = L.tired; m[why] = (m[why] || 0) + d / x / h; if (x > 1) m.late = (m.late || 0) + (d - d / x) / h; if (h > 1) m.hungry = (m.hungry || 0) + d - d / h; }
function ease(n) { const was = L.ex; L.ex = Math.max(0, was - n); for (const k in L.tired) { L.tired[k] *= was ? L.ex / was : 0; if (L.tired[k] < .05) delete L.tired[k]; } }
const WHY = {bite: 'Being bitten', alone: 'Being alone', broke: 'Not enough money', redo: 'Mistakes at work', over: 'Scrapped work', dead: 'Kicked off a job', lost: 'Lost pay', heavy: 'Overweight', danger: 'Dangerously overweight', thin: 'Underweight', bony: 'Dangerously underweight', hospital: 'Hospital bill', taken: 'The car was taken', test: 'Testing', smoke: 'Needing a cigarette', brew: 'Needing caffeine', hurt: 'Being hurt', nosleep: 'Not enough sleep', booze: 'Needing a drink', doze: 'Needing a sleeping pill', jitter: 'Too much caffeine', hang: 'Hungover', blackout: 'Blacking out', wreck: 'Car repair bill', jail: 'Been in jail'};
function add(why, n) { const was = L.stress; L.stress = clamp(was + n); L.why[why] = (L.why[why] || 0) + n; share(L.stress); meter(); save(); }
function share(to) { const all = Object.values(L.why).reduce((a, b) => a + b, 0); for (const k in L.why) { L.why[k] *= all ? to / all : 0; if (L.why[k] < .05) delete L.why[k]; } }
function hit(kind, k = 1, why = WHY[kind]) { add(why, HIT[kind] * k); }
function drop(k) { if (!L.why[k]) return; L.stress = clamp(L.stress - L.why[k]); delete L.why[k]; meter(); save(); }
function nag(kind, why = WHY[kind]) { const n = Math.min(HIT[kind], MOST[kind] - (L.why[why] || 0)); if (n > 0) add(why, n); }
function half(from, to) { const n = (L.why[from] || 0) / 2; drop(from); if (n) add(to, n); }
function holds() {
    const m = {}, put = (k, n) => { if (L.why[k]) m[k] = Math.min(L.why[k], Math.max(m[k] || 0, n)); };
    for (const b of Bills.list()) { if (b === Bills.TAKEN) { put(WHY.taken, HOLD.taken); continue; } const o = Bills.owed(b); if (o || b.debt) put(b.name + ' bill', Bills.late(b) ? HOLD.late : o ? HOLD.due : HOLD.owe); }
    if (Bills.PAID.wreck) put(WHY.wreck, HOLD.shop); if (off()) put(WHY[off()], HOLD[off()]); if (L.hurt) put(WHY.hurt, HOLD.hurt); if (L.bad > 1) put(WHY.nosleep, HOLD.nosleep); if (Ties.lonely()) put(WHY.alone, HOLD.alone);
    for (const H of [SMOKE, BREW, BOOZE, DOZE]) if (craves(H)) put(WHY[H.why], HOLD.crave);
    const all = Object.values(m).reduce((a, b) => a + b, 0), x = Math.min(1, 100 / (all || 1)) * (L.counsel > 0 ? CALM.counsel.share : 1); for (const k in m) m[k] *= x;
    return m;
  }
const floor = () => Object.values(holds()).reduce((a, b) => a + b, 0);
function calm(n, all) {
    if (all) { L.stress = clamp(L.stress - n); share(L.stress); meter(); return save(); }
    const h = holds(), sum = Object.values(L.why).reduce((a, b) => a + b, 0), loose = Math.max(0, L.stress - sum), room = loose + sum - Object.values(h).reduce((a, b) => a + b, 0), k = Math.min(1, n / (room || 1));
    if (room > 0) { for (const w in L.why) { L.why[w] -= (L.why[w] - (h[w] || 0)) * k; if (L.why[w] < .05) delete L.why[w]; } L.stress = clamp(L.stress - Math.min(n, room)); }
    meter(); save();
  }
function healthy(n) { calm(n); const was = L.good; L.good += n; if (was < CALM.peace && L.good >= CALM.peace) { L.peace = 30; if (line(L.stress)) Net.note('You feel better for now.'); meter(); save(); } }
let bit = 0, bitOf = '';
function soothe(kind, h) {
    const C = CALM[kind], did = L.did[kind] || 0; if (bitOf !== kind) { bit = 0; bitOf = kind; } if (did >= C.most) return;
    if ((bit += h * C.rate) < 1) return; const n = Math.min(bit, C.most - did); bit = 0; L.did[kind] = did + n; const high = L.stress >= 5; healthy(n); if (L.did[kind] >= C.most && high) Net.note(C.say);
  }
function train(h, hard, run, stretch) {
    tire(h * FIT.tire * hard, 'train'); L.food = clamp(L.food - h * FIT.food * hard); L.ran += h * run; soothe(stretch ? 'stretch' : 'train', h); if (stretch) return;
    L.trained += h * Math.min(1, hard); if (L.trained >= FIT.work / 2) L.worked = FIT.after;
  }
const fitness = () => FIT.names.find(([n]) => L.fit >= n)[1];
function around(dt) {
    if (S.menu || S.talk || Jobs.J.on || !dt) return; const h = dt / 60;
    if (player.moving && !rideOf(player) && (green() || S.run && !lame())) soothe('walk', h); else if (player.sit && player.sit.seat) soothe('sit', h); else if (sight()) soothe('look', h);
  }
function breathe(times, say, done) {
    S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = player; const out = () => { S.anchor = player; Game.ask('And out, slowly.', [['Breathe out', () => times > 1 ? breathe(times - 1, 'Again.', done) : done()]]); };
    Game.ask((say ? say + '\n' : '') + 'Breathe in and hold it.', [['Breathe in', out]]);
  }
function breath() { breathe(2, '', () => { const d = L.did.breath || 0, n = Math.min(CALM.breath.each, CALM.breath.most - d); if (n > 0) { L.did.breath = d + n; healthy(n); } Game.ask(n > 0 ? 'That\'s a little better.' : 'You\'re as calm as breathing will get you today.', [['OK', Game.close]]); }); }
function panic() { L.panicked = dayOf(S.clock); save(); breathe(3, 'Your heart is pounding. You can\'t get enough air. It\'s a panic attack, and it will pass.', () => { calm(CALM.breath.each); Game.ask('It\'s passing. You\'re all right.', [['OK', Game.close]]); }); }
function strained(h) {
    const to = line(L.stress);
    if (to > L.strain) { L.low = 0; L.high += h; while (L.strain < to && L.high >= STRAIN.days[L.strain] * 24) { L.high -= STRAIN.days[L.strain] * 24; L.strain++; if (L.strain === 3) L.gut = Math.random() < .5 ? 'less' : 'more'; if (!(L.peace > 0)) Net.note(STRAIN.says[L.strain]); } if (L.strain >= to) L.high = 0; }
    else { L.high = 0; if (to < L.strain) { L.low += h; while (L.low >= STRAIN.down && L.strain > to) { L.low -= STRAIN.down; L.strain--; } } else L.low = 0; }
    L.burn = L.strain === 4 ? L.burn + h : 0; L.peace = Math.max(0, L.peace - h); L.counsel = Math.max(0, L.counsel - h);
  }
function paid(b) { const k = b === Bills.TAKEN ? WHY.taken : b.name + ' bill'; if (b !== Bills.TAKEN && (b === Bills.HOSPITAL ? b.left : Bills.owed(b))) return; drop(k); }
function problems() {
    const m = {...L.why}, l = [];
    for (const b of Bills.list()) { if (b === Bills.TAKEN) { m[WHY.taken] = m[WHY.taken] || 0; continue; } const k = b.name + ' bill', n = m[k] || 0, o = Bills.owed(b); if (!o && !b.debt) continue; delete m[k]; l.push([o ? `${k}, $${Bills.due(b)} ${Bills.late(b) ? 'overdue' : 'due'}` : `${k}, $${b.left} left`, n]); }
    if (off()) { const k = WHY[off()]; m[k] = m[k] || 0; }
    if (L.hurt) m[WHY.hurt] = m[WHY.hurt] || 0; if (L.bad > 1) m[WHY.nosleep] = m[WHY.nosleep] || 0; if (Ties.lonely()) m[WHY.alone] = m[WHY.alone] || 0;
    for (const H of [SMOKE, BREW, BOOZE, DOZE]) if (craves(H)) m[WHY[H.why]] = m[WHY[H.why]] || 0;
    return l.concat(Object.entries(m)).sort((a, b) => b[1] - a[1]);
  }
const off = () => heavy() ? heavy() === 2 ? 'danger' : 'heavy' : thin() ? thin() === 2 ? 'bony' : 'thin' : '';
function work(L0) {
    const J = Jobs.J, lv = L0 || J.level; if (!L0 && (!J.on || J.ended || J.hold)) return 0;
    const job = Object.keys(Jobs.LIST).find(k => Jobs.LIST[k].levels.includes(lv)), i = job ? Jobs.LIST[job].levels.indexOf(lv) : 0;
    return (RATE.work + RATE.level * i) * (HARD.includes(job) ? 1.5 : 1);
  }
const hooked = (H = SMOKE) => H.steps.filter(n => L[H.keys.hook] >= n).length, craves = (H = SMOKE) => hooked(H) > 0 && L[H.keys.since] >= H.every[hooked(H) - 1];
const every = H => { const n = H.every[hooked(H) - 1]; return n === 1 ? 'hour' : n + ' hours'; };
function crave(h, asleep) { wane(SMOKE, h, asleep); wane(BREW, h, asleep); wane(BOOZE, h, asleep); wane(DOZE, h, asleep); wear(h); }
function wear(h) {
    let rest = h, after = h;
    if (L.volt > 0) { after = Math.max(0, h - L.volt); L.volt = Math.max(0, L.volt - h); if (!L.volt) { L.slump = Math.min(CAN.worst, L.slump + CAN.crash * L.jag); L.jag = 0; if (after < L.slump) Net.note('The energy drink wore off.'); } }
    if (!(L.volt > 0)) L.slump = Math.max(0, L.slump - after);
    L.groggy = Math.max(0, L.groggy - h);
    if (L.bac > 0) {
      const off = L.bac / OFF; L.bac = Math.max(0, L.bac - OFF * h); rest = Math.max(0, h - off);
      if (!L.bac) { if (L.peak >= TIPSY[1]) { L.hang = Math.min(24, Math.round(L.peak * 100)); if (rest < L.hang) { hit('hang'); Net.note('You\'re hungover.'); } } L.peak = 0; }
    }
    if (rest) L.hang = Math.max(0, L.hang - rest);
    if (L.hurt && (L.hurt.left -= h) <= 0) { const n = hurt().name.toLowerCase(); L.hurt = null; drop(WHY.hurt); Net.note(`Your ${n} has healed.`); }
  }
function sip(name) { L.bac += DRINK * STRONG[name] * 170 / L.lb; L.peak = Math.max(L.peak, L.bac); had(BOOZE); }
let heaved = 0;
const busy = () => S.menu || S.talk || S.playing || Jobs.J.on, down = () => S.t < (player.down || 0);
function fall(why, flat) { player.down = S.t + TOLL.down; player.flat = flat; player.moving = false; Net.note(why); try { navigator.vibrate && navigator.vibrate(60); } catch (_) {} }
function reel(dt) {
    const n = tipsy(); if (!n || busy() || !dt) return; if (n === 4) return blackout(); if (down()) return;
    if (player.moving && Math.random() < TOLL.fall[n] * (S.run ? 3 : 1) * dt) return fall('You fell over.', true);
    if (S.clock > heaved && Math.random() < TOLL.heave[n] * dt) { heaved = S.clock + 60; L.food = Math.max(0, L.food - 35); L.ate = Math.max(0, L.ate - 35); meter(); save(); fall('You threw up.', false); }
  }
function blackout(o = {}) {
    const n = Math.max(1, Math.ceil((L.bac - TIPSY[1]) / OFF)); hit('blackout'); if (S.menu === 'ask') Game.close();
    if ((o.roll ?? Math.random()) < TOLL.poison) return Hosp.go({days: 1, say: () => ['It was alcohol poisoning. Somebody called an ambulance.']});
    const [area, x, z, where] = (l => l[o.at ?? Math.floor(Math.random() * l.length)])(WAKE()), lost = Math.round(Math.min(Game.wallet.get(), TOLL.lost) * (.3 + .7 * Math.random())); if (lost) Game.wallet.add(-lost);
    S.clock += n * 60; S.night = nightAt(S.clock); saveClock(); Net.sleep(S.clock); hours(n, true); days(); go(area, x(), z()); save(); S.fade = 1; S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = player;
    Game.ask(`You wake up ${where}. The last ${n} hours are gone.` + (lost ? `\nSo is $${lost}.` : ''), [['OK', Game.close]]);
  }
function have(say) {
    S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = player; const l = bottles();
    Game.ask(say || (l.length ? 'Have a drink?' : 'That was the last of it.'), l.map(k => [left(k), () => { L.bar[k]--; if (!L.bar[k]) delete L.bar[k]; sip(k); rest(1 / 3); if (tipsy() === 4) return blackout(); have(bottles().length ? `${DRUNK[tipsy()]}. Another?` : ''); }]).concat([[l.length ? 'No' : 'OK', Game.close]]));
  }
function cigar() { if (!(L.cigars > 0)) return; L.cigars--; player.cigar = S.t + 60; save(); }
function wane(H, h, asleep) {
    const K = H.keys, was = hooked(H); L[K.buzz] = Math.max(0, L[K.buzz] - h); L[K.since] += h;
    if (H.fade && L[K.since] > H.quit) L[K.hook] = Math.max(0, L[K.hook] - H.fade * Math.min(h, L[K.since] - H.quit) / 24);
    const n = hooked(H), k = WHY[H.why], cap = n ? H.most[n - 1] : 0; if (L.why[k] > cap) { L.stress = clamp(L.stress - L.why[k] + cap); if (cap) L.why[k] = cap; else delete L.why[k]; }
    if (!n && was) Net.note(H.free);
    if (asleep || !craves(H)) return;
    const up = Math.min(Math.min(h, L[K.since] - H.every[n - 1]) * H.stress[n - 1], H.most[n - 1] - (L.why[k] || 0));
    if (up > 0) { L.stress = clamp(L.stress + up); L.why[k] = (L.why[k] || 0) + up; share(L.stress); }
    if (!L[K.asked]) { L[K.asked] = true; Net.note(H.need); }
  }
function had(H, n = 1, top = H.top) {
    const K = H.keys, was = hooked(H), k = WHY[H.why];
    L[K.hook] = Math.max(L[K.hook], Math.min(top, L[K.hook] + n)); L[K.buzz] = H.hours; L[K.since] = 0; L[K.asked] = false;
    if (L.why[k]) { L.stress = clamp(L.stress - L.why[k]); delete L.why[k]; }
    if (hooked(H) > was) Net.note(H.got ? H.got(was) : H === BOOZE ? `You\'re ${was ? 'drinking more and more' : 'hooked on drinking'}. You need one every ${every(H)} now.` : H === BREW ? `You\'re ${was ? 'more ' : ''}used to caffeine. You need some every ${every(H)} now.` : `${was ? 'You\'re more hooked.' : 'You\'re hooked.'} You need one every ${every(H)} now.`);
    meter(); save();
  }
function smoke() {
    if (!(L.cigs > 0)) return; L.cigs--; had(SMOKE); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
  }
function can() {
    if (!(L.cans > 0)) return; const perk = L.perk; L.cans--; had(BREW, CAN.many, CAN.top); L.perk = perk; L.volt = CAN.hours; L.jag++;
    if (++L.fizz > CAN.day) { hit('jitter'); Net.note('Your heart is racing. That\'s too much caffeine.'); } save(); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
  }
let felt = 0;
const FEEL = ['', 'You\'re tired.', 'You\'re exhausted. Things are hard to read.', 'You\'re spent.', 'Nothing is where it was.'];
const NAP = 4;
const NIP = {hours: 8, ill: 3, last: 60, wash: .4};
function bitten(by, risk) { by = by.toLowerCase(); if (!L.nip || !L.nip.bad) L.nip = {by, risk: Math.max(risk, L.nip ? L.nip.risk : 0), left: NIP.hours, bad: false, washed: false}; hit('bite'); Net.note(`The ${by} bit you! Wash it, or see a doctor.`); save(); }
function nipped(h) {
    const n = L.nip; if (!n) return; if (n.bad && L.pills > 0) { L.nip = null; return save(); } if ((n.left -= h) > 0) return;
    if (n.bad) { L.nip = null; return save(); } if (Math.random() < n.risk) { Object.assign(n, {bad: true, left: NIP.last}); Net.note('The bite looks infected. You need pills from the doctor.'); } else { L.nip = null; Net.note('The bite healed.'); } save();
  }
function hours(h, asleep, pill) {
    const was = sick(), good = restX(pill); crave(h, asleep); strained(h);
    if (asleep) {
      L.zz += h;
      ease(h * RATE.sleep * good); L.awake *= Math.max(0, 1 - h / NAP); L.ill = clamp(L.ill - h * (L.food >= FULL ? 4 : L.food >= 40 ? 2 : L.food > 0 ? 1 : 0) * (mal() ? .5 : 1)); L.food = clamp(L.food - 2 * h);
    } else {
      L.awake += h; tire(h * RATE.awake); const w = work(); if (w) tire(h * w, 'work'); if (L.hang > 0) tire(h * 1.5, 'hang'); L.food = clamp(L.food - 3 * h * TOLL.food[tipsy()]);
      const worse = (deep() >= 3 ? 3 : 0) + (deep() >= 2 && heavy() === 2 ? 1 : 0) + 1.5 * mal() + (thin() === 2 ? 1 : 0) + (hooked(BOOZE) === 3 && craves(BOOZE) ? 1 : 0) + (strain() === 4 && L.burn > STRAIN.sick ? STRAIN.ill : 0) + (L.nip && L.nip.bad ? NIP.ill : 0);
      L.ill = clamp(L.ill + h * (worse ? worse * (heavy() === 2 ? 1.5 : 1) : deep() < 2 ? -.5 : 0));
    }
    nipped(h); L.worked = Math.max(0, L.worked - h);
    if (L.pills > 0) { L.ill = clamp(L.ill - 2 * Math.min(h, L.pills)); L.pills = Math.max(0, L.pills - h); }
    if (sick() && !was) Net.note('You feel sick.');
    const n = worn(); if (n > felt && n < 5 && !asleep) Net.note(FEEL[n]); felt = n; meter();
  }
const today = () => L.over - L.ran;
function weigh() {
    let g = today(); if (!L.meals) g -= 2; else if (!L.over && L.lb > LEAN) g -= Math.min(L.lb - LEAN, .5); else if (L.meals > 1 && L.lb < LEAN) g += Math.min(LEAN - L.lb, 1);
    L.lb = Math.max(LB.least, L.lb + g);
    const was = mal(), part = L.ate / NEED; L.short = clamp(part >= .9 ? L.short - 1 : L.short + 1 - part, 0, 14);
    if (mal() > was) Net.note(mal() === 2 ? 'You\'re badly malnourished.' : 'You\'re malnourished. Days of too little food are making you sick.');
    L.fit = clamp(L.fit + FIT.gain * Math.min(1, L.trained / FIT.work) - FIT.fade); L.trained = 0;
    L.over = L.ran = L.cups = L.fizz = L.meals = L.ate = L.good = 0; L.did = {}; shape();
  }
function newDay(d) {
    for (const b of Bills.list()) { if (b === Bills.TAKEN || !Bills.owed(b)) continue; const since = Bills.since(b, d), why = b.name + ' bill'; if (!since) hit('due', 1, why); else if (Bills.late(b, d)) nag('overdue', why); }
    Bills.morning(d);
    for (const k of ['heavy', 'danger', 'thin', 'bony']) if (k !== off()) drop(WHY[k]);
    if (off()) nag(off()); if (L.hurt) nag('hurt'); if (Ties.lonely()) nag('alone');
    L.bad = L.zz < SLEPT ? Math.min(3, L.bad + 1) : Math.max(0, L.bad - 1); L.zz = 0; if (L.bad > 1) nag('nosleep'); else drop(WHY.nosleep);
    weigh();
  }
function days() { const d = dayOf(S.clock); if (L.day == null || d < L.day) L.day = d; while (L.day < d) newDay(++L.day); }
function slept(h, pill) { pill = pill && L.naps > 0; if (pill) { L.naps--; had(DOZE); } const lie = strain() > 1 && !pill ? h * STRAIN.lie : 0; if (lie) hours(lie, false); hours(h - lie, true, pill); if (h >= NAP) L.peace = 0; if (lie * 60 > 20) Net.note(`You lay awake for ${Math.round(lie * 60 / 10) * 10} minutes.`); if (pill) L.groggy = clamp(DOZE.last - h, 1, 6); days(); save(); }
function rest(h, fn) {
    S.clock += h * 60; S.night = nightAt(S.clock); saveClock(); Net.sleep(S.clock); hours(h, false); if (fn) fn(); days(); save(); S.fade = 1;
  }
function eat([name, , fill, soothe, wake]) {
    const full = L.food >= FULL, drink = fill < 5;
    if (!drink && strain() > 2) { if (L.gut === 'less') fill *= STRAIN.less; else if (!full) L.over += STRAIN.more; }
    if (full && !drink) L.over += fill / 45;
    if (name === 'Coffee') had(BREW); if (STRONG[name]) sip(name);
    L.food = clamp(L.food + fill); ease(drink ? wake / 2 ** L.cups++ : full ? 0 : wake); L.ate += fill; if (!drink) L.meals++;
    calm(full && !drink ? soothe / 2 : soothe); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
  }
function couch() {
    S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = player;
    Game.ask('Watch TV?', [['An hour', () => { rest(TV.hours, () => calm(TV.calm)); couch(); }], ['Get up', () => { Game.close(); stand(); }]]);
  }
function scale() { S.menu = 'ask'; S.jx = S.jy = 0; Game.ask(`${Math.round(L.lb)} lb` + (off() ? '\n' + WHY[off()] : ''), [['OK', Game.close]]); }
const REEK = ['You smell like a bar.', 'How many have you had?', 'Go home. Drink some water.'];
const MEAN = ['*Shoots you a look*', 'What do you want?', 'What?'];
const mean = () => MEAN[Math.floor(Math.random() * MEAN.length)], greet = who => tipsy() > 1 ? REEK[Math.floor(Math.random() * REEK.length)] : stressed() ? mean() : who.lines[0], cold = () => stressed() || tipsy() > 1;
const bottles = () => Object.keys(L.bar).filter(k => L.bar[k] > 0), left = k => /beer/i.test(k) ? `${k}, ${L.bar[k]} left` : `${k}, ${L.bar[k]} shot${L.bar[k] > 1 ? 's' : ''} left`;
const toWash = () => !!L.nip && !L.nip.bad && !L.nip.washed;
function washBite() { const n = L.nip; if (!toWash()) return; n.washed = true; n.risk *= NIP.wash; Net.note('You washed the bite with soap and water.'); save(); }
function tick(dt) {
    if (S.menu === 'hospital') return Hosp.tick();
    if (S.menu === 'over') return;
    if (dt) hours(dt / 60, false);
    if (player.moving && !S.talk && !S.menu) { const on = S.run && !lame(), run = on ? RATE.run : 1, far = SPEED * (on ? RUN : 1) * SOFT() * dt; tire(far * RATE.walk * run * (rideOf(player) ? .5 : 1), on ? 'run' : 'walk'); if (on && !rideOf(player)) L.ran += dt / 60; }
    reel(dt); if (S.menu === 'hospital') return;
    around(dt); if (tense() === 4 && L.panicked !== dayOf(S.clock) && !S.menu && !S.talk && !Jobs.J.on && !S.playing && Math.random() < STRAIN.panic * dt) panic();
    days();
    Bills.fixed();
    if (level() >= 5 || L.ill >= 100) return Hosp.go();
    Bills.mail();
  }
function skipDays(n) { days(); for (let i = 0; i < n; i++) { S.clock += DAY_LEN + NIGHT_LEN; L.meals = 2; L.ate = NEED; L.zz = 8; crave(24, true); strained(24); days(); } S.night = nightAt(S.clock); saveClock(); Net.sleep(S.clock); save(); }
function rows(row) {
row('Food', fed() + (hungerX() > 1 ? `, you tire ${hungerX()}× as fast` : '')); if (mal()) row('Nutrition', mal() === 2 ? 'Badly malnourished' : 'Malnourished'); row('Energy', NAMES[Math.min(5, deep())]); row('Since you slept', `${Math.floor(L.awake)} hours`); if (Bills.CARD.left) row('Credit card', `$${Bills.CARD.left} of $${Bills.LIMIT}`); if (L.over) row('Overate today', `${+L.over.toFixed(1)}×`); if (L.ran > .02) row('Ran today', `${Math.round(L.ran * 60)} min`); if (L.trained > .02) row('Worked out today', `${Math.round(L.trained * 60)} min`); if (L.fit) row('Fitness', fitness()); if (L.can) row('Carrying', `Gas can, ${+L.can.toFixed(1)} gallons`); if (L.cigs || L.buzz > 0) row('Cigarettes', L.cigs + (L.buzz > 0 ? `, eased for ${L.buzz < 1 ? Math.ceil(L.buzz * 60) + ' min' : +L.buzz.toFixed(1) + ' hours'}` : '')); if (hooked()) row('Hooked', `One every ${every(SMOKE)}, last ${Math.floor(L.since)}h ago${SMOKE.fade && L.since > SMOKE.quit ? ', fading' : ''}`); if (L.perk > 0) row('Coffee', `Working for ${L.perk < 1 ? Math.ceil(L.perk * 60) + ' min' : +L.perk.toFixed(1) + ' hours'}`); if (L.cans || L.volt > 0) row('Energy drinks', L.cans + (L.volt > 0 ? `, working for ${L.volt < 1 ? Math.ceil(L.volt * 60) + ' min' : +L.volt.toFixed(1) + ' hours'}` : '')); if (L.slump > 0 && !(L.volt > 0)) row('Energy drink crash', `${Math.ceil(L.slump)} more hours`); if (L.naps) row('Sleeping pills', L.naps); if (L.groggy > 0) row('Groggy', `${Math.ceil(L.groggy)} more hours`); if (hooked(DOZE)) row('Used to sleeping pills', `Last ${Math.floor(L.undosed)}h ago${L.undosed > DOZE.quit ? ', fading' : ''}`); if (hooked(BREW)) row('Used to caffeine', `Some every ${every(BREW)}, last ${Math.floor(L.dry)}h ago${L.dry > BREW.quit ? ', fading' : ''}`); if (L.bac > .001) row('Drinking', `${DRUNK[tipsy()]}, sober in ${Math.ceil(L.bac / OFF)}h`); if (bottles().length) row('To drink', bottles().map(k => `${k} ${L.bar[k]}`).join(', ')); if (L.cigars) row('Cigars', L.cigars); if (L.warm > 0) row('Stress eased by a drink', L.warm < 1 ? Math.ceil(L.warm * 60) + ' min' : +L.warm.toFixed(1) + ' hours'); if (L.hang > 0 && !L.bac) row('Hungover', `${Math.ceil(L.hang)} more hours`); if (hooked(BOOZE)) row('Needs a drink', `Every ${every(BOOZE)}, last ${Math.floor(L.sober)}h ago${L.sober > BOOZE.quit ? ', fading' : ''}`); if (L.hurt) row(hurt().name, `${Math.ceil(L.hurt.left / 24)} days to heal`); row('Stress', `${STRAIN.names[Math.max(L.strain, line(L.stress) ? 1 : 0)]}${L.peace > 0 && line(L.stress) ? ', eased until you sleep' : ''}`); if (floor() >= 1) row('Problems hold it at', `${Math.round(floor())} of 100`); if (L.counsel > 0) row('Counselor\'s help', `${Math.ceil(L.counsel / 24)} more days`); if (strain() > 2) row('Appetite', L.gut === 'less' ? 'None' : 'Can\'t stop eating'); if (L.nip) row('Bite', L.nip.bad ? 'Infected, see the doctor' : `From the ${L.nip.by}${L.nip.washed ? ', washed' : ', wash it'}`); if (sick()) row('Health', L.pills > 0 ? 'Sick, on pills' : 'Sick');
}
function askSleep(pill, say = '') {
  const m = nextMark(S.clock), to = t => () => { const h = (t - S.clock) / 60; Game.close(); S.clock = t; S.night = nightAt(S.clock); saveClock(); Net.sleep(t); slept(h, pill); S.fade = 1.6; };
  S.menu = 'ask'; S.jx = S.jy = 0;
  Game.ask(`${say}Sleep until ${m.name}${pill ? ', on a sleeping pill' : ''}?`, [['Yes', to(m.t)], [`${NIGHT} hours`, to(S.clock + NIGHT * 60)]]
    .concat(L.naps > 0 && !pill ? [[`Take a sleeping pill, ${L.naps} left`, () => L.bac > 0 ? askSleep(false, 'Not on top of alcohol. That\'s dangerous.\n') : askSleep(true)]] : [], [['No', Game.close]]));
}
return {LEVELS, NAMES, SLOW, SEEN, SMOKE, BREW, CAN, DOZE, BOOZE, TIPSY, DRUNK, TOLL, HURTS, RATE, FULL, LEAN, NEED, HIT, STRAIN, HOLD, CALM, FIT, NIP, NAP, WHY, REEK, MEAN, deep, worn, tipsy, level, hurt, lame, SOFT, fog, barred, feel, sick, line, strain, tense, stressed, fed, heavy, thin, shape, awakeX, hungerX, mal, restX, tire, ease, add, share, hit, drop, nag, half, holds, floor, calm, healthy, soothe, train, fitness, around, breath, panic, strained, paid, problems, off, work, hooked, craves, crave, sip, reel, fall, down, blackout, have, bottles, cigar, had, smoke, can, bitten, toWash, washBite, hours, weigh, newDay, days, tick, slept, rest, eat, couch, scale, greet, cold, rows, skipDays, askSleep};
};
