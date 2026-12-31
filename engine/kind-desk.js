// PAPER ENGINE, kind-desk: a desk with your mail on it, for placing: where you pay your bills, if the game has any (engine/sys-bills.js). A red sheet lies on top while something is owed.
// PART needs: base placed; is: Desks
PE.Kinds.desk = {
  name: 'Desk', group: 'Things/Plain', indoors: true, turns: 2, high: 1.8, solid: true, desk: () => true,
  fresh: () => ({colour: '#c9b49a'}),
  options: () => [{k: 'colour', t: 'Color', type: 'colour', plain: '#c9b49a'}],
  size: s => s.turn % 2 ? [1, 2.2] : [2.2, 1],
  // paint: the desk, the papers, and the red one.
  paint(host, s, x, z) { const {view} = host, [w, d] = this.size(s), up = s.turn % 2, box = (a, b, y0, y1, c) => view.box({x0: x - a, x1: x + a, z0: z - b, z1: z + b, y0, y1}, c), [a, b] = up ? [.3, .5] : [.5, .3]; box(w / 2, d / 2, 0, 1.6, s.colour); box(a, b, 1.6, 1.78, '#fbf6e9'); if (host.bills && host.bills.owedAny()) box(a - .12, b - .08, 1.78, 1.81, '#e53935'); },
  sketch(host, s) { return (x, z) => this.paint(host, s, x, z); },
  make(host, s) {
    const [w, d] = this.size(s), K = this, solid = {x0: s.x - w / 2, x1: s.x + w / 2, z0: s.z - d / 2, z1: s.z + d / 2, y0: 0, y1: 1.6, draw() { K.paint(host, s, s.x, s.z); }}, at = {x: s.x, y: 0, z: s.z, high: 2.5};
    return {solids: [solid], actions: [{x: s.x, z: s.z, r: 2.1, at, when: () => !!host.bills, label: () => 'Bills', run: () => host.bills.look(at)}]};
  }
};
