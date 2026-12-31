// PAPER ENGINE, kind-person: people, for placing: anyone Paper Figure can make, who stand or stroll about and say their line when you talk to them, or hold a conversation (engine/dialogue.js; Talks).
// PART needs: base placed people move; is: Other people
PE.Kinds.person = {
  name: 'Person', group: 'People', indoors: true, dressed: 'look', turns: 1, high: 3,
  fresh: host => ({look: host.people.someone(), name: '', talk: 'line', says: 'Hello', roam: 'stay', sells: 'none', wares: 'Lemonade 3, Cake 5', knows: 'no'}),
  options: host => [{k: 'look', t: 'Look', type: 'look', page: 'paperfigure', clean: v => host.people.look(v), random: () => host.people.someone(), any: () => true, another: 'Someone new'}, {k: 'name', t: 'Name', type: 'text', most: 20, plain: ''}, {k: 'talk', t: 'Talks', type: 'pick', plain: 'line', list: () => [['line', 'Says one line'], ...PE.Kinds.person.talks(host).map(c => [c.id, 'Conversation: ' + c.name])]},
    {k: 'says', t: 'Says', type: 'text', most: 120, plain: 'Hello', when: s => !s.talk || s.talk === 'line'},
    {k: 'roam', t: 'Goes', type: 'pick', plain: 'stay', list: () => [['stay', 'Stays put'], ['near', 'Explores the area'], ['far', 'Goes anywhere']]}, ...PE.selling(),
    {k: 'knows', t: 'Knows you, if Friends is on', type: 'pick', plain: 'no', list: () => [['no', 'No'], ['known', 'An acquaintance'], ['friend', 'A friend'], ['close', 'A close friend']], when: s => s.sells === 'none'}],
  uses: s => [...PE.sellPart(s), ...(s.talk && s.talk !== 'line' ? ['dialogue'] : [])],
  // talks(host): the world's conversations, for Talks.
  talks: host => host.dialogue && host.dialogue.list || host.level && host.level.talks || host.talkList || PE.Dialogue && PE.Dialogue.example() || [],
  size: () => [.9, .9],
  sketch: (host, s) => (x, z) => host.people.draw({x, y: 0, z, sx: 1, look: s.look, frame: 'stand:0'}),
  make(host, s) {
    // Somebody who knows you is one of the people of engine/friends.js, who live where you put them; while a level is made they only stand there.
    const away = () => s.knows !== 'no' && !!host.ties && !host.making, {view, world, people, move, you} = host, c = move.start({x: s.x, z: s.z, look: people.look(s.look)}), still = {x: 0, y: 0, run: false, jump: false, down: false, flat: false, hold: false}; let to = null, left = 1 + Math.random() * 3, talk = 0;
    // chat(): they hold a conversation, the world has it, and the engine has conversations in it.
    const chat = () => !!(s.talk && s.talk !== 'line' && PE.Dialogue && PE.Dialogue(host).find(s.talk));
    const act = {x: s.x, z: s.z, r: 1.9, at: c, when: () => !away() && (!!s.says.trim() || s.sells !== 'none' || chat()), label: () => s.name.trim() ? `Talk to ${s.name.trim()}` : 'Talk', run() { talk = 4; to = null; c.way = [you.x - c.x, you.z - c.z]; if (PE.sold(host, s, c)) return; if (chat()) PE.Dialogue(host).run(s.talk, c, s.name.trim()); else host.placed.hello(c, s.says.trim(), s.name.trim()); }};
    return {at: () => c, actions: [act],
      // They pick a spot, walk there, and give up on it if something holds them back.
      tick(dt) {
        if (away()) return; if (host.dialogue) host.dialogue.tick();
        talk = host.talk && host.talk.now === c ? 1 : Math.max(0, talk - dt); const i = {...still}; left -= dt;
        if (s.roam !== 'stay' && !talk && !to && left <= 0) { const b = s.pen || world.bounds, far = s.roam === 'far', x0 = far ? b.x0 : s.x - 7, x1 = far ? b.x1 : s.x + 7, z0 = far ? b.z0 : s.z - 3, z1 = far ? b.z1 : s.z + 3; to = [PE.clamp(x0 + Math.random() * (x1 - x0), b.x0 + 1, b.x1 - 1), PE.clamp(z0 + Math.random() * (z1 - z0), b.z0 + .6, b.z1 - .6)]; left = 16; }
        if (to) { const dx = to[0] - c.x, dz = to[1] - c.z, d = Math.hypot(dx, dz); if (d < .3 || left <= 0 || c.hit) { to = null; c.hit = null; left = 2 + Math.random() * 4; } else { i.x = dx / d * .31; i.y = dz / d * .31; } }
        move.step(c, i, dt); Object.assign(act, {x: c.x, z: c.z, y: c.y});
      },
      items() { if (away()) return []; if (view.c < .9999 && host.placed.inside(c) !== host.placed.inside(host.you) && host.placed.inside(c)) return []; const p = move.spot(c); return [{who: true, ...view.flat(c.x, c.z, .3), y0: c.y, y1: c.y + 2.9, draw() { host.shadow(c); people.draw({...c, ...p}); }}]; }};
  }
};
