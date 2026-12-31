// PAPER ENGINE, sys-story: switches and numbers (engine/story.js) as a system, under Story in the Systems menu. The maker lists them with Switches and numbers (craft); a game keeps where they stand.
// The list comes from the world (host.level.story) or, in the Test environment, from host.storyList; with none, the example (PE.Story.example). Its tests flip each switch and add one to each number, and say where it now stands.
// PART needs: systems story; is: Story state
PE.SYS.story = {example: 'The switch Found the key starts off. Opening a chest turns it on, and a gate opens only once it is on. Turn this on and you start with that example; try it at the Story sign in the Test environment, then make it your own.', section: 'story', name: 'Switches and numbers', says: 'What the game remembers has happened', craft: [['Switches and numbers', 'list']], make(host, {note}) {
  const S = PE.Story(host, host.level && host.level.story || host.storyList || PE.Story.example()), say = (k, v) => note(`${k}: ${typeof v === 'boolean' ? (v ? 'on' : 'off') : v}`);
  return {story: S,
    get tests() { return [...S.switches().map(([id, n]) => [`Flip ${n}`, () => { S.flip(id); say(n, S.is(id)); }]), ...S.numbers().map(([id, n]) => [`Add 1 to ${n}`, () => { S.add(id, 1); say(n, S.num(id)); }]), ['Start the story over', () => { S.reset(); note('The story starts over'); }]]; },
    remove() { if (host.story === S) host.story = null; }};
}};
