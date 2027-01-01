// PAPER ENGINE, jobs: what every job shares, once, however many jobs there are: the question before a shift, the work screen, the shift's clock, pay and mistakes, the Book, and the card at the end (engine/cut-jobs.js).
// A job is its own file (job-*.js) and only its own steps. It says PE.JobCode(name, kit => code, styles, [its own screen, its own buttons], ticks), run the first time one of its jobs is asked for, and
//   PE.JOBS.<id> = {name, from: [[code, which of its lists of levels, 1 if that is one level]], also: more jobs at the same place, at: the place's job it is one more of}.
// kit: {Jobs, Desk, Rig, Proc (engine/cut-rig.js, cut-proc.js), S: {menu, clock, night}, Game: {ask, close, wallet}, player, sprite, lookId, Profiles, shadeHex, dayOf, ...}: the names the jobs know the game by.
// PE.Jobs(host) gives the game's one job system: {open(job, at): asks to work it, the bubble over at, run(job, n), levels(job), J: the shift, end(), leave(), code(name)}.
// PART needs: base purse cut-jobs; is: The job system
PE.JOBS = {}; PE.JobCodes = {}; PE.JobCode = (name, make, css = '', html = [], ticks = false) => { PE.JobCodes[name] = {make, css, html, ticks}; };
// PE.JobsShifts(host): how many shifts you have worked, at every job; read from what the game keeps, so no job needs to have been opened. For a check a module adds (engine/events.js).
PE.JobsShifts = host => { const k = host.keep && host.keep.get('jobs', null), s = k && k.shifts && typeof k.shifts === 'object' ? k.shifts : {}; return Object.values(s).reduce((a, n) => a + (+n || 0), 0); };
PE.Jobs = host => host.jobs || (host.jobs = (() => {
  const DAY = 720, NONE = () => {}, made = {}, body = document.body, put = (html, to) => to.insertAdjacentHTML('beforeend', html); put(PE.JobHTML, body);
  const {people, talk} = host, $ = id => document.getElementById(id); let menu = null, at = null, Jobs = null;
  // While a shift is on it is the scene: the game round it stands still. Escape is the button at the end of the bar, or shuts the Book.
  const scene = {tick(dt) { for (const k in made) if (PE.JobCodes[k].ticks) made[k].tick(dt); Jobs.tick(dt); }, draw: NONE, end() { const j = Jobs.J; if (!$('jbook').hidden && !$('job').hidden) return $('jbookX').click(); (j.ended && j.total ? $('jdone') : $('jout')).click(); }};
  const S = {jx: 0, jy: 0, keys: {clear: NONE}, get clock() { return host.time; }, get night() { return 0; }, get menu() { return menu; }, set menu(m) { menu = m; if (m && m !== 'ask') { talk.end(); if (host.pad) host.pad.clear(); host.scene = scene; } else if (host.scene === scene) host.scene = null; }};
  const purse = PE.purse(host), kept0 = {get() { const k = host.keep.get('jobs', null); return k && typeof k === 'object' ? k : {}; }, set: k => host.keep.set('jobs', k)};
  const kit = {S, DAY_LEN: DAY, NIGHT_LEN: DAY, dayOf: c => Math.floor(c / (2 * DAY)), shadeHex: PE.shade, askBtns: () => talk.buttons, Game: {ask: (q, list) => talk.ask(at || host.you, q, list), close() { S.menu = null; }, wallet: {get: purse.get, add: purse.add}},
    // What other systems would have a say in: troubles (what a mistake does to you, what an injury keeps you from), friends (who needs help today).
    Life: {hit: (...a) => host.life && host.life.hit(...a), barred: k => host.life ? host.life.barred(k) : ''}, Ties: {get on() { return !!host.ties; }, get CLEAN() { return host.ties.CLEAN; }, needs: () => true, notToday: () => '', cleanOf: (...a) => host.ties.cleanOf(...a), offer: (...a) => host.ties.offer(...a), shift: (...a) => host.ties && host.ties.shift(...a)}, Profiles: {randomLook: () => people.random()}, lookId: l => l, sprite: l => ({c: people.picture(people.look(l), 'stand:0').c}), player: {get skin() { return host.you.look; }}};
  Object.assign(kit, PE.CutJobs({...kit, kept0}), {code}); Jobs = kit.Jobs;
  // code(name): a file's own code, made the first time it is asked for, with its styles and its own screen.
  function code(k) { if (made[k]) return made[k]; const c = PE.JobCodes[k]; if (c.css) { const s = document.createElement('style'); s.textContent = c.css; document.head.append(s); } if (c.html[0]) put(c.html[0], body); if (c.html[1]) put(c.html[1], $('jparts')); return made[k] = c.make(kit); }
  for (const k in PE.JobCodes) if (!(k in kit)) Object.defineProperty(kit, k, {get: () => code(k)});
  function job(id) { const d = PE.JOBS[id]; if (!d || Jobs.LIST[id]) return Jobs.LIST[id]; const also = (d.also || []).filter(k => PE.JOBS[k]); Jobs.LIST[id] = {name: d.name, levels: d.from.flatMap(([c, k, one]) => one ? [code(c)[k]] : code(c)[k]), ...(d.at ? {at: d.at} : {}), ...(also.length ? {also} : {})}; also.forEach(job); return Jobs.LIST[id]; }
  return {open(id, where) { at = where || null; if (job(id)) Jobs.open(id); }, run(id, n = 0) { Jobs.run(job(id).levels[n]); }, levels: id => job(id) ? job(id).levels : [], J: Jobs.J, end: Jobs.end, leave: Jobs.leave, code: (k, where) => { at = where || at; return code(k); }, kit};
})());
