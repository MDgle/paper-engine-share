// PAPER ENGINE, sys-friends: friends and the phone: people with homes, work and a week of their own, friends who ask you out, and a phone with messages, a calendar, work and the people you know.
// PART needs: systems life friends placed; is: Friends, switched on
PE.SYS.friends = {example: "The people who live in your places get to know you as you work beside them or keep coming back. Then they text you plans on your phone, and notice if you don't show up.", section: 'people', name: 'Friends and the phone', says: 'People who live here, friends, plans, a phone', make(host) {
  const f = PE.Friends(host); return Object.assign(PE.Life(host).share('friends', {tick: f.tick, tests: f.tests, remove: f.remove}), {items: f.items, get friends() { return f; }});
}};
