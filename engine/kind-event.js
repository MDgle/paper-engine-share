// PAPER ENGINE, kind-event: an event to place (engine/events.js): a chest, a sign, a gate, an item lying on the ground (engine/items.js), or nothing to see. It happens when the player presses A by it (its label is what A says) or steps onto it.
// A gate stands shut while the event's "only if" doesn't hold and opens once it does; pressing A at it runs the event as anything else does. An unseen event shows only while a world is being made.
// A new one is a ready-made example to build from: the chest with a key. The Add menu has the others under Events.
// An item on the ground shows until its event has happened once (its ready-made one picks it up).
// Settings: look ('chest', 'sign', 'gate', 'item', 'none'), item: which one lies there, when ('a' or 'step'), label: what A says, long: a gate's width, ev: the event (PE.Events.read), key: its own name, for Only once.
// PART needs: base placed events items; is: Events
PE.Kinds.event = {
  name: 'Event', group: 'Events', indoors: true, turns: 2, high: s => s.look === 'gate' ? 2.4 : s.look === 'sign' ? 2.6 : 1,
  // The ready-made ones (Claude's placeholders, by the story example's ids, engine/story.js).
  READY: {
    chest: ['Chest with a key', {look: 'chest', when: 'a', label: 'Open the chest', ev: {if: {is: 'off', key: 's1'}, then: [{do: 'on', key: 's1'}, {do: 'gain', key: 'i1', n: 1}, {do: 'say', text: 'A key!'}], else: [{do: 'say', text: 'Empty.'}]}}],
    apple: ['Apple on the ground', {look: 'item', item: 'i2', when: 'a', label: 'Pick up', ev: {then: [{do: 'gain', key: 'i2', n: 1}, {do: 'say', text: 'You picked up the Apple.'}], once: true}}],
    door: ['Door that needs the key', {look: 'gate', when: 'a', label: 'Door', long: 3, ev: {if: {is: 'has', key: 'i1'}, then: [{do: 'say', text: 'The Brass key fits.'}], else: [{do: 'say', text: 'It needs a key.'}]}}],
    gate: ['Locked gate', {look: 'gate', when: 'a', label: 'Gate', long: 4, ev: {if: {is: 'on', key: 's1'}, then: [{do: 'say', text: 'The gate stands open.'}], else: [{do: 'say', text: 'Locked. The key is somewhere around here.'}]}}],
    mat: ['Welcome mat', {look: 'none', when: 'step', label: 'Welcome', ev: {then: [{do: 'say', text: 'Welcome, traveller.'}], once: true}}],
    // A cutscene to build from (roadmap step 11): step on it once, the picture fades, you walk a few steps, the camera stays on you, and a line is said. Type a person's name in a step to move them instead.
    cutscene: ['Cutscene', {look: 'none', when: 'step', label: 'Cutscene', ev: {then: [{do: 'fade'}, {do: 'say', text: 'Later that day...'}, {do: 'walk', who: '', way: 'east', n: 3}, {do: 'look', who: '', n: 2}, {do: 'say', text: 'Something has changed around here.'}], once: true}}],
    // An ending to build from (roadmap step 12): read the sign and the game ends: The End, its words, then Play again or Back to the title (engine/title.js).
    ending: ['The end sign', {look: 'sign', when: 'a', label: 'The end', ev: {then: [{do: 'end', text: 'You reached the end of the road.\nThanks for playing.'}]}}],
    tally: ['Tally sign', {look: 'sign', when: 'a', label: 'Read the sign', ev: {then: [{do: 'add', key: 'n1', n: 1}, {do: 'say', text: 'This sign has been read {Talks with the keeper} times.'}]}}]
  },
  fresh: () => ({...PE.Kinds.event.READY.chest[1], key: 'e' + Math.random().toString(36).slice(2, 8)}),
  renew: s => ({...s, ev: PE.Events.read(s.ev), key: typeof s.key === 'string' && /^\w{1,12}$/.test(s.key) ? s.key : 'e' + Math.random().toString(36).slice(2, 8)}),
  options: host => [
    {k: 'look', t: 'Looks like', type: 'pick', plain: 'chest', list: () => [['chest', 'A chest'], ['sign', 'A sign'], ['gate', 'A gate'], ['item', 'An item on the ground'], ['none', 'Nothing (unseen)']]},
    {k: 'item', t: 'Which item', type: 'pick', plain: 'i2', when: s => s.look === 'item', list: () => PE.Kinds.event.items(host).map(q => [q.id, q.name])},
    {k: 'when', t: 'Happens', type: 'pick', plain: 'a', list: () => [['a', 'When A is pressed here'], ['step', 'When stepped on']]},
    {k: 'label', t: 'A says', type: 'text', most: 24, plain: 'Look', when: s => s.when === 'a'},
    {k: 'long', t: 'Width', type: 'size', min: 2, max: 30, step: 1, plain: 4, when: s => s.look === 'gate'},
    {k: 'ev', t: 'What happens', type: 'sheet', plain: null, clean: v => PE.Events.read(v), says: v => PE.Events(host).says(v),
      open: (v, set) => PE.EventEdit({event: v, list: PE.Kinds.event.list(host), story: host.editStory || null, items: () => PE.Kinds.event.items(host), itemEdit: host.editItems || null, done: set})},
    {k: 'key', t: '', type: 'text', most: 12, plain: '', when: () => false}],
  list: host => host.story && host.story.list || host.level && host.level.story || host.storyList || PE.Story.example(),
  items: host => host.items && host.items.list || host.level && host.level.items || host.itemList || PE.Items.example(),
  size: s => { const w = s.look === 'gate' ? s.long || 4 : s.look === 'chest' ? 1.4 : s.look === 'sign' ? 1.2 : s.look === 'item' ? .8 : 1.6, d = s.look === 'chest' ? .9 : s.look === 'none' ? 1.6 : s.look === 'item' ? .8 : .3; return s.turn % 2 ? [d, w] : [w, d]; },
  uses: s => { const l = s.ev ? [...(s.ev.then || []), ...(s.ev.else || [])].filter(Boolean) : []; return [...(l.some(q => /^(give|take)$/.test(q.do)) ? ['purse'] : []), ...(l.some(q => q.do === 'xp') ? ['stats'] : [])]; },
  // look(host, s): an item's picture, for one lying on the ground.
  look: (host, s) => (PE.Kinds.event.items(host).find(q => q.id === s.item) || {look: 'box'}).look,
  // paint(host, s, x, z, open): its look. A gate open shows only its posts; an unseen event a dashed purple ring, only while a world is made.
  paint(host, s, x, z, open) {
    const {view} = host, up = s.turn % 2, [w, d] = this.size(s), box = (a, b, y0, y1, c) => view.box({x0: x - a, x1: x + a, z0: z - b, z1: z + b, y0, y1}, c);
    if (s.look === 'item') { PE.Items.draw(view, this.look(host, s), x, z, 1.4); return; }
    if (s.look === 'chest') { box(w / 2, d / 2, 0, .75, '#8a5a32'); box(w / 2 + .03, d / 2 + .03, .75, .9, '#6b4426'); return; }
    if (s.look === 'sign') { view.board(x, z, .08, 0, 1.6, '#8a6a48'); view.board(x, z, 1.1, 1.5, 2.5, PE.PAPER); view.text(s.label || '', x, 2, z, .4); return; }
    if (s.look === 'gate') { const L = up ? d : w, post = (o) => up ? view.box({x0: x - .15, x1: x + .15, z0: z + o - .15, z1: z + o + .15, y0: 0, y1: 2.4}, '#8a6a48') : view.box({x0: x + o - .15, x1: x + o + .15, z0: z - .15, z1: z + .15, y0: 0, y1: 2.4}, '#8a6a48');
      post(-L / 2); post(L / 2); if (open) return; for (let o = -L / 2 + .2; o < L / 2 - .2; o += .8) up ? view.box({x0: x - .07, x1: x + .07, z0: z + o, z1: z + Math.min(o + .6, L / 2 - .2), y0: .1, y1: 2}, '#b58a5a') : view.box({x0: x + o, x1: x + Math.min(o + .6, L / 2 - .2), z0: z - .07, z1: z + .07, y0: .1, y1: 2}, '#b58a5a'); return; }
    if (host.making) { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, b = a + Math.PI / 8; view.box({x0: x + Math.cos(a) * .7 - .08, x1: x + Math.cos(a) * .7 + .08, z0: z + Math.sin(a) * .7 - .08, z1: z + Math.sin(a) * .7 + .08, y0: 0, y1: .06}, '#9b6bd1'); } view.text('Event', x, .5, z, .35); }
  },
  sketch(host, s) { return (x, z) => this.paint(host, s, x, z, false); },
  setup: host => { const E = PE.Events(host); return {tick: () => E.tick()}; },
  make(host, s) {
    const K = this, E = PE.Events(host), [w, d] = K.size(s), at = {x: s.x, y: 0, z: s.z, high: s.look === 'gate' ? 2.8 : s.look === 'sign' ? 2.9 : 1.4}, ev = PE.Events.read(s.ev), name = s.look === 'sign' ? 'Sign' : s.look === 'chest' ? 'Chest' : s.look === 'gate' ? 'Gate' : '';
    PE.Items(host);   // so what you carry is there before the first A
    const open = () => s.look === 'gate' && E.ok(ev), seen = () => !(ev.once && E.done(s.key));
    const body = {x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - d / 2, z1: s.z + d / 2, y0: 0, y1: s.look === 'gate' ? 2.4 : s.look === 'chest' ? .9 : s.look === 'sign' ? 2.5 : 0, draw() { if (s.look !== 'item' || seen() || host.making && !host.trying) K.paint(host, s, s.x, s.z, open()); }};
    if (s.look === 'sign') Object.assign(body, {x0: s.x - .12, x1: s.x + .12, z0: s.z - .12, z1: s.z + .12});
    const solids = s.look === 'none' || s.look === 'item' ? [] : [body], items = s.look === 'none' || s.look === 'item' ? [{...body, y1: .1}] : [];
    const actions = s.when === 'a' ? [{x: s.x, z: s.z, r: Math.max(1.6, Math.min(w, d) / 2 + 1.2), box: s.look === 'gate' ? {x0: body.x0, x1: body.x1, z0: body.z0, z1: body.z1} : null, at, when: seen, label: () => s.label || 'Look', run: () => E.run(ev, at, name, s.key)}] : [];
    let on = false;
    return {solids, actions, items: () => items,
      tick() { if (s.look === 'gate') body.y1 = open() ? 0 : 2.4;   // open, nothing in the way: the gate lies flat as far as walking goes
        if (s.when !== 'step' || host.making && !host.trying) return; const y = host.you, inside = Math.abs(y.x - s.x) < w / 2 && Math.abs(y.z - s.z) < d / 2; if (inside && !on && seen()) E.run(ev, {...at, x: y.x, z: y.z, high: 3}, name, s.key); on = inside; }};
  }
};
for (const [k, [name, set]] of Object.entries(PE.Kinds.event.READY)) PE.Catalog.push(['Events', name, {kind: 'event', ...set}]);
