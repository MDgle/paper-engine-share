// PAPER ENGINE, the weapon maker: a weapon's look, built
// from parts as in Paper Figure (2026-12-30: "three parts to each weapon ... the handle ... the body ... and the blade"), its numbers (PE.Weapons stats, engine/weapon.js) on sliders, and where its light and power
// attacks can hit (engine/hitshape.js): a template to start from, its own numbers, then sized, stretched, turned and moved, or its points dragged one by one, or an outline drawn by finger ("you get to pick the
// shot. Size and shape and stuff ... You should be able to get pretty weird with it"). A real fight above, made by PE.Save as in the combat crafter, has the weapon in your hand and follows each change
// ({crafter: 'weapons'}, engine/sys-combat.js).
// On its own, saved weapons are kept in the browser (SAVED), and the fight goes by the rules last left in the combat crafter. Opened from the World editor (the mirror, an iframe named game-figure) it gets
// {town: 'load', text: {weapons, weapon, combat}} and Use gives back {weapons, weapon}: the world's weapons, and the one in hand as the one you start with.
// Every label, part, colour, limit and default here is a placeholder of Claude's (docs/DESIGN_NOTES.md).
(() => {
  const $ = id => document.getElementById(id), H = PE.HitShape, TOWN = /^(town|game)-figure$/.test(window.name), SAVED = 'pe-weapon-maker', VIEW = 'pe-weapon-maker-view';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  const keepGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } }, keepSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), copyOf = w => JSON.parse(JSON.stringify(w));

  // ---- The look: parts. KINDS: kind: [words, which part it is, its first numbers {len, wide, at}, its outline]. Numbers are in the figure's units (a standing person is about 960), along the weapon from the
  // middle of the hand (at), len along it, wide each side across it. A guard, a pommel or a knob sits with its middle at at; a grip is centred on it; a shaft and every blade start at it and go len further.
  const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
  const oval = (cy, rx, ry, n = 14, wob = 0) => Array.from({length: n}, (_, k) => { const a = k / n * 2 * Math.PI, r = wob && k % 2 ? 1 - wob : 1; return [rx * r * Math.cos(a), cy + ry * r * Math.sin(a)]; });
  const KINDS = {
    grip: ['Grip', 'handle', {len: 84, wide: 9, at: 0}, p => box(-p.wide, p.at - p.len / 2, p.wide, p.at + p.len / 2)],
    bound: ['Bound grip', 'handle', {len: 84, wide: 10, at: 0}, p => { const n = 7, a = p.at - p.len / 2, s = p.len / n, r = [], l = []; for (let k = 0; k <= n; k++) { const w = k % 2 ? p.wide * .78 : p.wide; r.push([w, a + k * s]); l.unshift([-w, a + k * s]); } return [...r, ...l]; }],
    guard: ['Cross guard', 'body', {len: 18, wide: 46, at: 45}, p => box(-p.wide, p.at - p.len / 2, p.wide, p.at + p.len / 2)],
    round: ['Round guard', 'body', {len: 22, wide: 34, at: 46}, p => oval(p.at, p.wide, p.len / 2)],
    pommel: ['Pommel', 'body', {len: 26, wide: 15, at: -56}, p => [[0, p.at - p.len / 2], [p.wide, p.at], [0, p.at + p.len / 2], [-p.wide, p.at]]],
    knob: ['Knob', 'body', {len: 30, wide: 15, at: -60}, p => oval(p.at, p.wide, p.len / 2, 10)],
    shaft: ['Shaft', 'body', {len: 900, wide: 7, at: -200}, p => box(-p.wide, p.at, p.wide, p.at + p.len)],
    straight: ['Straight blade', 'blade', {len: 276, wide: 17, at: 54}, p => [[-p.wide, p.at, 1], [p.wide, p.at, 1], [p.wide * .88, p.at + p.len * .82], [0, p.at + p.len, 1], [-p.wide * .88, p.at + p.len * .82]]],
    curved: ['Curved blade', 'blade', {len: 290, wide: 15, at: 54}, p => { const n = 8, bend = t => p.len * .16 * t * t, r = [], l = []; for (let k = 1; k < n; k++) { const t = k / n, y = p.at + t * p.len; r.push([p.wide + bend(t), y]); l.unshift([-p.wide * .7 + bend(t), y]); } return [[-p.wide * .7, p.at, 1], [p.wide, p.at, 1], ...r, [bend(1) + p.wide * .2, p.at + p.len, 1], ...l]; }],
    tip: ['Spear tip', 'blade', {len: 200, wide: 26, at: 700}, p => [[-p.wide * .35, p.at, 1], [p.wide * .35, p.at, 1], [p.wide, p.at + p.len * .32], [0, p.at + p.len, 1], [-p.wide, p.at + p.len * .32]]],
    axe: ['Axe head', 'blade', {len: 190, wide: 26, at: 330}, p => [[-p.wide * .4, p.at + p.len * .3, 1], [p.wide * .4, p.at + p.len * .2, 1], [p.wide * 2.4, p.at, 1], [p.wide * 2.9, p.at + p.len * .5], [p.wide * 2.4, p.at + p.len, 1], [p.wide * .4, p.at + p.len * .8, 1], [-p.wide * .4, p.at + p.len * .7, 1]]],
    hammer: ['Hammer head', 'blade', {len: 80, wide: 34, at: 440}, p => box(-p.wide * 1.6, p.at, p.wide * 1.6, p.at + p.len)],
    mace: ['Mace head', 'blade', {len: 120, wide: 50, at: 280}, p => oval(p.at + p.len / 2, p.wide, p.len / 2, 16, .22)],
    orb: ['Orb', 'blade', {len: 110, wide: 48, at: 650}, p => oval(p.at + p.len / 2, p.wide, p.len / 2, 16)],
    cleaver: ['Cleaver', 'blade', {len: 220, wide: 34, at: 54}, p => [[-p.wide * .5, p.at, 1], [p.wide, p.at, 1], [p.wide, p.at + p.len, 1], [-p.wide * .2, p.at + p.len, 1], [-p.wide * .5, p.at + p.len * .8, 1]]],
    star: ['Star tip', 'blade', {len: 36, wide: 10, at: 222}, p => [[0, p.at], [p.wide, p.at + p.len / 2], [0, p.at + p.len], [-p.wide, p.at + p.len / 2]]],
    // A bow, drawn standing up: its x is backward. The string's middle and the arrow go back with the draw (pulls), the arrow only while one is on the string (nock).
    upper: ['Upper limb', 'blade', {len: 334, wide: 28, at: 50}, p => { const a = p.at, L = p.len, w = p.wide; return [[-12, a], [-w - 12, a + L * .39], [-w, a + L * .75], [2, a + L, 1], [10, a + L - 6], [-w + 14, a + L * .75], [-w + 4, a + L * .39], [8, a]]; }],
    lower: ['Lower limb', 'blade', {len: 334, wide: 28, at: 50}, p => { const a = p.at, L = p.len, w = p.wide; return [[-12, -a], [-w - 12, -a - L * .39], [-w, -a - L * .75], [2, -a - L, 1], [10, -a - L + 6], [-w + 14, -a - L * .75], [-w + 4, -a - L * .39], [8, -a]]; }],
    string: ['String', 'body', {len: 380, wide: 5, at: 0}, p => [[2, p.at + p.len], [2 + p.wide, p.at + p.len], [2 + p.wide, p.at], [2 + p.wide, p.at - p.len], [2, p.at - p.len], [2, p.at]], {pulls: [2, 5]}],
    arrow: ['Arrow', 'body', {len: 527, wide: 14, at: 0}, p => [[7, p.at - 4, 1], [7 - p.len, p.at - 4, 1], [7 - p.len, p.at - p.wide, 1], [7 - p.len - p.wide * 3, p.at, 1], [7 - p.len, p.at + p.wide, 1], [7 - p.len, p.at + 4, 1], [7, p.at + 4, 1]], {pulls: 'all', nock: true}],
    // A gun, drawn held level: its x is up, so a grip hangs below the hand and a barrel lies above it.
    gungrip: ['Gun grip', 'handle', {len: 112, wide: 24, at: 0}, p => [[-p.len, p.at - p.wide - 10, 1], [-p.len, p.at + p.wide - 10, 1], [12, p.at + p.wide, 1], [12, p.at - p.wide, 1]]],
    frame: ['Gun body', 'body', {len: 210, wide: 40, at: -10}, p => box(0, p.at, p.wide, p.at + p.len)],
    raybody: ['Pistol body', 'body', {len: 196, wide: 50, at: -46}, p => [[10, p.at], [10 + p.wide * .84, p.at - 10], [10 + p.wide * 1.2, p.at + p.len * .2], [10 + p.wide * 1.08, p.at + p.len * .85], [10 + p.wide * .6, p.at + p.len], [10, p.at + p.len]]],
    stock: ['Stock', 'body', {len: 200, wide: 44, at: 0}, p => [[-p.wide * 1.6, p.at - p.len, 1], [p.wide * .64, p.at - p.len, 1], [p.wide * .64, p.at, 1], [-p.wide * .3, p.at + 14, 1]]],
    forestock: ['Forestock', 'body', {len: 370, wide: 26, at: 60}, p => [[-p.wide, p.at, 1], [p.wide * .46, p.at, 1], [p.wide * .46, p.at + p.len, 1], [-p.wide * .6, p.at + p.len, 1]]],
    sight: ['Sight', 'body', {len: 20, wide: 16, at: 610}, p => box(28, p.at, 28 + p.wide, p.at + p.len)],
    barrel: ['Barrel', 'blade', {len: 440, wide: 16, at: 200}, p => box(12, p.at, 12 + p.wide, p.at + p.len)],
    // Crossbow, flamethrower, shotgun parts (held level like a gun, x up); a bolt shows only while one is loaded.
    prod: ['Crossbow prod', 'blade', {len: 180, wide: 14, at: 300}, p => [[-p.len / 2, p.at + 18], [0, p.at], [p.len / 2, p.at + 18], [p.len / 2, p.at + 18 + p.wide], [0, p.at + p.wide], [-p.len / 2, p.at + 18 + p.wide]]],
    bolt: ['Bolt', 'body', {len: 220, wide: 8, at: 110}, p => [[30, p.at, 1], [30 + p.wide, p.at, 1], [30 + p.wide, p.at + p.len, 1], [30 + p.wide * 2, p.at + p.len, 1], [30 + p.wide * .5, p.at + p.len + 24, 1], [30 - p.wide, p.at + p.len, 1], [30, p.at + p.len, 1]], {nock: true}],
    tank: ['Fuel tank', 'body', {len: 150, wide: 30, at: 30}, p => oval(p.at + p.len / 2, p.wide, p.len / 2, 14).map(([x, y]) => [x - p.wide - 12, y])],
    nozzle: ['Nozzle', 'blade', {len: 50, wide: 22, at: 280}, p => [[0, p.at, 1], [p.wide, p.at, 1], [p.wide * 1.35, p.at + p.len, 1], [-p.wide * .35, p.at + p.len, 1]]],
    foregrip: ['Front grip', 'body', {len: 80, wide: 20, at: 150}, p => box(-p.len, p.at, 0, p.at + p.wide)],
    // A bo staff's far end, and fists: what is worn on the hand.
    cap: ['End cap', 'blade', {len: 50, wide: 11, at: 560}, p => box(-p.wide, p.at, p.wide, p.at + p.len)],
    endcap: ['Back cap', 'body', {len: 50, wide: 11, at: -750}, p => box(-p.wide, p.at, p.wide, p.at + p.len)],
    wrap: ['Hand wrap', 'handle', {len: 70, wide: 20, at: 0}, p => box(-p.wide, p.at - p.len / 2, p.wide, p.at + p.len / 2)],
    knuckle: ['Knuckles', 'blade', {len: 16, wide: 20, at: 34}, p => box(-p.wide, p.at, p.wide, p.at + p.len)],
    claws: ['Claws', 'blade', {len: 120, wide: 18, at: 34}, p => [[-p.wide, p.at, 1], [-p.wide * .6, p.at + p.len, 1], [-p.wide * .3, p.at, 1], [0, p.at + p.len * 1.1, 1], [p.wide * .3, p.at, 1], [p.wide * .6, p.at + p.len, 1], [p.wide, p.at, 1]]],
    // Automatic, launcher (held level, x up), thrown things (shown only while in the hand: nock), shields.
    mag: ['Magazine', 'body', {len: 110, wide: 22, at: 70}, p => [[0, p.at, 1], [0, p.at + p.wide * 2, 1], [-p.len, p.at + p.wide * 2 + 24, 1], [-p.len, p.at + 24, 1]]],
    tube: ['Launch tube', 'body', {len: 560, wide: 30, at: -260}, p => box(-p.wide + 10, p.at, p.wide + 10, p.at + p.len)],
    warhead: ['Warhead', 'blade', {len: 100, wide: 34, at: 300}, p => [[10 - p.wide, p.at, 1], [10 + p.wide, p.at, 1], [10 + p.wide * .5, p.at + p.len * .6], [10, p.at + p.len, 1], [10 - p.wide * .5, p.at + p.len * .6]], {nock: true}],
    tgrip: ['Throwing grip', 'handle', {len: 70, wide: 7, at: 0}, p => box(-p.wide, p.at - p.len / 2, p.wide, p.at + p.len / 2), {nock: true}],
    tblade: ['Throwing blade', 'blade', {len: 120, wide: 12, at: 36}, p => [[-p.wide, p.at, 1], [p.wide, p.at, 1], [0, p.at + p.len, 1]], {nock: true}],
    ball: ['Throwing ball', 'blade', {len: 70, wide: 34, at: 10}, p => oval(p.at + p.len / 2, p.wide, p.len / 2, 14), {nock: true}],
    strap: ['Arm strap', 'handle', {len: 50, wide: 10, at: 0}, p => box(-p.wide, p.at - p.len / 2, p.wide, p.at + p.len / 2)],
    roundshield: ['Round shield', 'blade', {len: 300, wide: 46, at: -150}, p => oval(p.at + p.len / 2, p.wide, p.len / 2, 20)],
    kite: ['Kite shield', 'blade', {len: 360, wide: 50, at: -190}, p => [[-p.wide, p.at + p.len, 1], [p.wide, p.at + p.len, 1], [p.wide, p.at + p.len * .45], [0, p.at, 1], [-p.wide, p.at + p.len * .45]]],
    tower: ['Tower shield', 'blade', {len: 460, wide: 50, at: -260}, p => box(-p.wide, p.at, p.wide, p.at + p.len)],
    boss: ['Shield boss', 'body', {len: 50, wide: 20, at: -25}, p => oval(p.at + p.len / 2, p.wide, p.len / 2, 12)],
    emitter: ['Pistol tip', 'blade', {len: 46, wide: 28, at: 150}, p => [[20, p.at, 1], [20 + p.wide, p.at, 1], [20 + p.wide * 1.3, p.at + p.len, 1], [20 - p.wide * .3, p.at + p.len, 1]]]
  };
  const LIMITS = {len: [6, 1600, 2], wide: [2, 160, 1], at: [-600, 1800, 2]}, LABELS = {handle: 'Handle', body: 'Body', blade: 'Blade'};
  const COLOURS = [['#dfe6ea', 'Steel'], ['#8a8f96', 'Iron'], ['#2b2b30', 'Black'], ['#c9a227', 'Brass'], ['#dcab43', 'Gold'], ['#b87333', 'Copper'], ['#7a4a2c', 'Wood'], ['#a0703f', 'Light wood'], ['#5a3a26', 'Dark wood'],
    ['#6b3b2a', 'Leather'], ['#3d3a48', 'Dark leather'], ['#b3261e', 'Red'], ['#2f5aa8', 'Blue'], ['#3f7d4a', 'Green'], ['#7b4fd0', 'Purple'], ['#43c6c0', 'Teal'], ['#ffd27a', 'Glow'], ['#f4f1ea', 'Bone']];
  // STARTS: weapons to start from, each [words, its parts [kind, len, wide, at, colour], how it is used (USES; one-handed sword when left out)].
  const STARTS = {
    short: ['Short sword', [['grip', 84, 9, 0, '#7a4a2c'], ['pommel', 26, 15, -56, '#dcab43'], ['guard', 18, 46, 45, '#dcab43'], ['straight', 276, 17, 54, '#dfe6ea']]],
    quick: ['Quick blade', [['grip', 78, 8, 0, '#3d3a48'], ['guard', 12, 30, 42, '#9aa3ad'], ['straight', 188, 12, 48, '#e8edf0']]],
    great: ['Great blade', [['grip', 110, 10, -15, '#5a3a26'], ['pommel', 28, 17, -82, '#8a8f96'], ['guard', 22, 62, 47, '#8a8f96'], ['straight', 392, 24, 58, '#d3dade']]],
    twohand: ['Two-handed sword', [['grip', 164, 10, -30, '#5a3a26'], ['pommel', 36, 18, -132, '#8a8f96'], ['guard', 22, 72, 63, '#8a8f96'], ['straight', 506, 26, 74, '#d3dade']], 'twohand'],
    dagger: ['Dagger', [['bound', 70, 8, 0, '#6b3b2a'], ['guard', 12, 28, 40, '#c9a227'], ['straight', 150, 13, 46, '#dfe6ea']], 'dagger'],
    sabre: ['Sabre', [['grip', 84, 9, 0, '#2b2b30'], ['round', 18, 26, 46, '#c9a227'], ['curved', 300, 14, 55, '#dfe6ea']], 'sabre'],
    spear: ['Spear', [['grip', 120, 8, 0, '#7a4a2c'], ['shaft', 1000, 7, -320, '#a0703f'], ['tip', 200, 24, 680, '#c9ccd0']], 'spear'],
    axe: ['Axe', [['grip', 110, 9, 0, '#5a3a26'], ['shaft', 560, 8, -60, '#7a4a2c'], ['axe', 190, 26, 300, '#8a8f96']], 'axe'],
    mace: ['Mace', [['bound', 100, 9, 0, '#3d3a48'], ['shaft', 330, 8, -50, '#8a8f96'], ['mace', 120, 50, 280, '#8a8f96']], 'mace'],
    hammer: ['Hammer', [['grip', 110, 9, 0, '#5a3a26'], ['shaft', 620, 8, -60, '#7a4a2c'], ['hammer', 90, 40, 520, '#6b6f76']], 'hammer'],
    staff: ['Staff', [['grip', 130, 8, 0, '#7a4a2c'], ['shaft', 900, 7, -500, '#5a3a26'], ['orb', 96, 42, 400, '#7b4fd0']], 'staff'],
    wand: ['Wand', [['grip', 88, 9, 0, '#3d3a48'], ['shaft', 186, 5, 44, '#a0703f'], ['star', 36, 10, 222, '#ffd27a']], 'wand'],
    bow: ['Bow', [['grip', 104, 13, 0, '#6b3b2a'], ['upper', 334, 28, 50, '#a0703f'], ['lower', 334, 28, 50, '#a0703f'], ['string', 380, 5, 0, '#efe4cb'], ['arrow', 527, 14, 0, '#c9a227']], 'bow'],
    bo: ['Bo staff', [['grip', 120, 9, 0, '#a0703f'], ['shaft', 1260, 9, -700, '#c49a62'], ['cap', 50, 11, 560, '#5a3a26'], ['endcap', 50, 11, -750, '#5a3a26']], 'bo'],
    fists: ['Fists', [['wrap', 70, 20, 0, '#efe4cb'], ['knuckle', 16, 20, 34, '#efe4cb']], 'fists'],
    crossbow: ['Crossbow', [['gungrip', 70, 18, 0, '#5a3a26'], ['stock', 140, 36, 0, '#7a4a2c'], ['frame', 330, 26, -10, '#7a4a2c'], ['prod', 180, 14, 300, '#4a4d52'], ['bolt', 220, 8, 110, '#c9a227']], 'crossbow'],
    flamer: ['Flamethrower', [['gungrip', 100, 22, 0, '#3d3a48'], ['tank', 150, 30, 30, '#b53a2a'], ['frame', 300, 24, -20, '#4a4d52'], ['foregrip', 80, 20, 150, '#3d3a48'], ['nozzle', 50, 22, 280, '#2b2b30']], 'flamer'],
    shotgun: ['Shotgun', [['gungrip', 44, 20, 6, '#5a3a26'], ['stock', 150, 40, 0, '#7a4a2c'], ['frame', 150, 36, -10, '#4a4d52'], ['forestock', 110, 26, 200, '#7a4a2c'], ['barrel', 330, 16, 140, '#2b2b30']], 'shotgun'],
    auto: ['Automatic', [['gungrip', 44, 20, 6, '#3d3a48'], ['stock', 130, 36, 0, '#3d3a48'], ['frame', 170, 34, -10, '#4a4d52'], ['mag', 110, 22, 70, '#2b2b30'], ['barrel', 240, 14, 160, '#2b2b30'], ['sight', 16, 12, 300, '#2b2b30']], 'auto'],
    launcher: ['Launcher', [['gungrip', 90, 20, 0, '#3d3a48'], ['tube', 560, 30, -260, '#5a6b4a'], ['foregrip', 70, 18, 120, '#3d3a48'], ['warhead', 100, 34, 300, '#8a8f96']], 'launcher'],
    thrown: ['Throwing knife', [['tgrip', 70, 7, 0, '#3d3a48'], ['tblade', 120, 12, 36, '#dfe6ea']], 'thrown'],
    shield: ['Shield', [['strap', 50, 10, 0, '#5a3a26'], ['roundshield', 400, 70, -200, '#8a5a2a'], ['boss', 60, 26, -30, '#c9a227']], 'shield'],
    pistol: ['Pistol', [['gungrip', 112, 24, 0, '#3d3a48'], ['raybody', 196, 50, -46, '#43c6c0'], ['emitter', 46, 28, 150, '#dfe6ea']], 'pistol'],
    rifle: ['Rifle', [['gungrip', 44, 20, 6, '#5a3a26'], ['stock', 150, 40, 0, '#7a4a2c'], ['frame', 170, 36, -10, '#4a4d52'], ['forestock', 250, 24, 50, '#7a4a2c'], ['barrel', 280, 14, 160, '#2b2b30'], ['sight', 18, 14, 420, '#2b2b30']], 'rifle']
  };
  // USES: how a weapon is used, its moves (engine/poses-sword.js, engine/poses-weapons.js).
  const USES = [['sword', 'One-handed sword'], ['twohand', 'Two-handed sword'], ['dagger', 'Dagger'], ['sabre', 'Sabre'], ['spear', 'Spear'], ['axe', 'Axe'], ['mace', 'Mace'], ['hammer', 'Hammer'], ['bo', 'Bo staff'], ['fists', 'Fists'], ['staff', 'Staff'], ['wand', 'Wand'], ['bow', 'Bow'], ['pistol', 'Pistol'], ['rifle', 'Rifle'], ['shotgun', 'Shotgun'], ['crossbow', 'Crossbow'], ['flamer', 'Flamethrower'], ['auto', 'Automatic'], ['launcher', 'Launcher'], ['thrown', 'Thrown'], ['shield', 'Shield']];
  const startDesign = k => STARTS[k][1].map(([kind, len, wide, at, colour]) => ({kind, len, wide, at, colour}));
  // cleanDesign(l): the parts made whole; partsOf(design): their outlines as the engine draws them; whole(w): a weapon with its design and parts made whole (no handle or no blade: its look's own parts).
  const cleanDesign = l => (Array.isArray(l) ? l : []).filter(p => p && Object.hasOwn(KINDS, p.kind)).slice(0, 16).map(p => ({kind: p.kind, colour: /^#[0-9a-f]{6}$/i.test(p.colour) ? p.colour : '#8a8f96',
    ...Object.fromEntries(Object.entries(LIMITS).map(([k, [a, b]]) => [k, clamp(Number.isFinite(p[k]) ? p[k] : KINDS[p.kind][2][k], a, b)]))}));
  const partsOf = design => design.map(p => ({label: KINDS[p.kind][1], colour: p.colour, ...(KINDS[p.kind][4] || {}), shape: KINDS[p.kind][3](p).map(([x, y, k]) => k ? [Math.round(x), Math.round(y), 1] : [Math.round(x), Math.round(y)])}));
  const whole = w => { const d = cleanDesign(w.design); w.design = d.some(p => KINDS[p.kind][1] === 'handle') && d.some(p => KINDS[p.kind][1] === 'blade') ? d : startDesign(STARTS[w.look] ? w.look : 'short'); w.parts = partsOf(w.design); if (!w.moves) w.moves = PE.Weapons[w.look] ? PE.Weapons[w.look].moves : 'sword'; return w; };

  // ---- The weapon. lib: the saved weapons; cur: the one on the screen; which: the attack whose shape is on the pad; part: the part being changed; rules: the rules of fighting the fight goes by.
  const newId = () => 'w' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), fresh = () => whole({id: newId(), ...PE.WeaponRead({name: 'My weapon', moves: 'sword'})});
  const clean = l => (Array.isArray(l) ? l : []).filter(w => w && typeof w.id === 'string' && /^\w{1,24}$/.test(w.id)).slice(0, 40).map(w => whole({id: w.id, ...PE.WeaponRead(w)}));
  let lib = TOWN ? [] : clean(keepGet(SAVED, [])), cur = fresh(), which = 'light', part = 0, rules = TOWN ? null : keepGet('pe-combat-crafter', null), fighters = keepGet(VIEW, {n: 1}).n, pin = !!keepGet(VIEW, {}).pin, gone = null;
  // SECTIONS: sliders on the weapon's stats, times a plain swing's own numbers.
  const SECTIONS = [
    ['speed', 'Speed', 'How long each part of a swing takes, times a plain swing. Lower is faster.', [['stats.wind', 'Lifting the weapon', .1, 4, .05], ['stats.hit', 'The swing itself', .1, 4, .05], ['stats.rest', 'Recovering', .1, 4, .05]]],
    ['damage', 'Damage', 'How hard it hits, times a plain swing.', [['stats.dmg', 'Damage', 0, 6, .05], ['stats.stance', 'Wears a stance down', 0, 6, .05]]],
    ['stamina', 'Stamina', 'What each swing costs, times a plain swing.', [['stats.stam', 'Stamina for each swing', 0, 4, .05]]],
    ['reach', 'Reach', 'How far its hit shapes go, times as far as its blade reaches. A longer blade reaches further already.', [['stats.reach', 'Reach', .2, 5, .05]]]
  ];
  const get = path => path.split('.').reduce((o, k) => o[k], cur), put = (path, v) => { const ks = path.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], cur)[last] = v; }, rows = [];
  // slider(box, words, min, max, step, value, say, set): one labelled slider; gives a function that puts a new value in it.
  function slider(into, words, min, max, step, value, say, set) { const l = el('label', 'sl'); l.innerHTML = '<span><b style="font-weight:inherit"></b> <output></output></span><input type="range">'; l.querySelector('b').textContent = words;
    const i = l.querySelector('input'), o = l.querySelector('output'); Object.assign(i, {min, max, step}); i.value = value; o.textContent = say(+value); i.oninput = () => { o.textContent = say(+i.value); set(+i.value); }; into.append(l); return v => { i.value = v; o.textContent = say(v); }; }
  for (const [id, name, about, list] of SECTIONS) { const sec = el('section'); sec.id = 'sec-' + id; sec.append(el('h2', '', name), el('p', 'note', about)); for (const [path, words, min, max, step] of list) { const s = slider(sec, words, min, max, step, get(path), v => v.toFixed(2) + '×', v => { put(path, v); changed(); }); rows.push(() => s(get(path))); } $('sections').append(sec); }
  $('wname').oninput = () => { cur.name = $('wname').value.slice(0, 30) || 'My weapon'; changed(); listSaved(); };

  // ---- The look editor: start from, the parts, the part being changed.
  for (const [k, [words]] of Object.entries(STARTS)) { const b = el('button', '', words); b.dataset.start = k; b.onclick = () => { cur.design = startDesign(k); cur.look = PE.WEAPON_LOOKS.includes(k) ? k : 'short'; cur.moves = STARTS[k][2] || 'sword'; cur.start = k; part = cur.design.findIndex(p => KINDS[p.kind][1] === 'blade'); lookChanged(); }; $('starts').append(b); }
  for (const b of document.querySelectorAll('[data-add]')) b.onclick = () => { const label = b.dataset.add, kind = Object.keys(KINDS).find(k => KINDS[k][1] === label); if (cur.design.length >= 16) return; cur.design.push({kind, ...KINDS[kind][2], colour: label === 'blade' ? '#dfe6ea' : label === 'handle' ? '#7a4a2c' : '#8a8f96'}); part = cur.design.length - 1; cur.start = null; lookChanged(); };
  for (const [k, words] of USES) { const b = el('button', '', words); b.dataset.use = k; b.onclick = () => { cur.moves = k; drawLook(); changed(); }; $('uses').append(b); }
  const lookChanged = () => { cur.parts = partsOf(cur.design); drawLook(); changed(); };
  function drawLook() {
    part = clamp(part, 0, cur.design.length - 1); const list = $('parts'); list.textContent = '';
    cur.design.forEach((p, n) => { const b = el('button'), i = el('i'); i.style.setProperty('--c', p.colour); b.append(i, `${LABELS[KINDS[p.kind][1]]}: ${KINDS[p.kind][0]}`); b.setAttribute('aria-pressed', n === part); b.onclick = () => { part = n; drawLook(); }; list.append(b); });
    for (const b of document.querySelectorAll('[data-start]')) b.setAttribute('aria-pressed', cur.start === b.dataset.start); for (const b of document.querySelectorAll('[data-use]')) b.setAttribute('aria-pressed', cur.moves === b.dataset.use);
    const ed = $('partedit'); ed.textContent = ''; const p = cur.design[part]; if (!p) return; const label = KINDS[p.kind][1];
    ed.append(el('p', 'sub', `Changing: the ${LABELS[label].toLowerCase()} (${KINDS[p.kind][0].toLowerCase()})`));
    const kinds_ = el('div', 'choice wrap'); kinds_.setAttribute('role', 'group'); kinds_.setAttribute('aria-label', 'What it is'); kinds_.style.marginTop = '8px';
    for (const [k, [words, lab]] of Object.entries(KINDS)) if (lab === label) { const b = el('button', '', words); b.setAttribute('aria-pressed', p.kind === k); b.onclick = () => { p.kind = k; cur.start = null; lookChanged(); }; kinds_.append(b); }
    ed.append(kinds_);
    const words = {len: ['guard', 'round', 'pommel', 'knob'].includes(p.kind) ? 'How thick' : 'How long', wide: 'How wide', at: 'Where along the weapon'};
    for (const k of ['len', 'wide', 'at']) slider(ed, words[k], LIMITS[k][0], LIMITS[k][1], LIMITS[k][2], p[k], v => String(Math.round(v)), v => { p[k] = v; cur.start = null; cur.parts = partsOf(cur.design); paintLook(); changed(); });
    const sw = el('div', 'swatches'); sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Colour');
    for (const [c, name] of COLOURS) { const b = el('button'); b.style.setProperty('--c', c); b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', p.colour === c); b.onclick = () => { p.colour = c; cur.start = null; lookChanged(); }; sw.append(b); }
    const own = el('label'), ci = el('input'); ci.type = 'color'; ci.value = p.colour; ci.oninput = () => { p.colour = ci.value; cur.start = null; cur.parts = partsOf(cur.design); paintLook(); changed(); }; ci.onchange = () => drawLook(); own.append(ci, 'Any colour'); sw.append(own); ed.append(sw);
    const only = cur.design.filter(q => KINDS[q.kind][1] === label).length <= 1 && label !== 'body', kill = el('button', 'reset', `Take out this ${LABELS[label].toLowerCase()}`);
    kill.disabled = only; if (only) kill.title = `A weapon needs a ${LABELS[label].toLowerCase()}.`; kill.onclick = () => { cur.design.splice(part, 1); part = Math.max(0, part - 1); cur.start = null; lookChanged(); }; ed.append(kill);
    paintLook();
  }
  // The weapon drawn large, lying with its point to the right; the part being changed has an orange line round it, and the hand an orange dot. A tap picks the part under it.
  const wpad = $('wpad'), wg = wpad.getContext('2d'); let WS = 1, WX = 0, WY = 0;
  function paintLook() {
    const r = Math.min(2, devicePixelRatio || 1), w = wpad.clientWidth, h = wpad.clientHeight; if (!w || !h) return; if (wpad.width !== Math.round(w * r)) { wpad.width = Math.round(w * r); wpad.height = Math.round(h * r); } wg.setTransform(r, 0, 0, r, 0, 0); wg.clearRect(0, 0, w, h);
    const all = cur.parts.flatMap(p => p.shape), x0 = Math.min(...all.map(q => q[1])), x1 = Math.max(...all.map(q => q[1])), y0 = Math.min(...all.map(q => q[0])), y1 = Math.max(...all.map(q => q[0]));
    WS = Math.min((w - 40) / Math.max(1, x1 - x0), (h - 30) / Math.max(1, y1 - y0)); WX = w / 2 - (x0 + x1) / 2 * WS; WY = h / 2 + (y0 + y1) / 2 * WS;
    const P = ([x, y]) => [WX + y * WS, WY - x * WS], outline = p => { wg.beginPath(); p.shape.forEach((q, k) => { const [a, b] = P(q); k ? wg.lineTo(a, b) : wg.moveTo(a, b); }); wg.closePath(); };
    for (const p of cur.parts) { outline(p); wg.fillStyle = p.colour; wg.fill(); wg.strokeStyle = PE.INK || '#151815'; wg.lineWidth = 2; wg.lineJoin = 'round'; wg.stroke(); }
    const p = cur.parts[part]; if (p) { outline(p); wg.setLineDash([6, 4]); wg.strokeStyle = '#e07b16'; wg.lineWidth = 3; wg.stroke(); wg.setLineDash([]); }
    const [hx, hy] = P([0, 0]); wg.fillStyle = '#e07b1699'; wg.beginPath(); wg.arc(hx, hy, 5, 0, 7); wg.fill();
  }
  wpad.addEventListener('click', e => { const b = wpad.getBoundingClientRect(), y = (e.clientX - b.left - WX) / WS, x = -(e.clientY - b.top - WY) / WS; for (let n = cur.parts.length - 1; n >= 0; n--) if (H.inside(cur.parts[n].shape.map(([a, c]) => [a, c]), x, y, 6 / WS)) { part = n; drawLook(); return; } });

  // ---- Hit shapes. which: light or power, each in its own colour; the kinds to start from; the pad; the shape's own numbers and its moves.
  const COL = {light: '#3a78c2', power: '#b8631b'};
  const whichB = [['light', 'Light attacks'], ['power', 'Power attacks']].map(([k, t]) => { const b = el('button', k, t); b.onclick = () => { which = k; picked = -1; drawing = false; draw(); }; $('which').append(b); return [k, b]; });
  const kinds = [['none', 'As the rules say'], ...Object.entries(H.TEMPLATES).filter(([k]) => k !== 'drawn').map(([k, [t]]) => [k, t]), ['drawn', 'Your own outline']].map(([k, t]) => { const b = el('button', '', t); b.onclick = () => setKind(k); $('kinds').append(b); return [k, b]; });
  let drawing = false, picked = -1, live = [], drag = null;
  const shape = () => cur.shapes[which];
  function setKind(k) { picked = -1; drawing = k === 'drawn'; cur.shapes[which] = k === 'none' ? null : k === 'drawn' ? shape() && shape().kind === 'drawn' ? shape() : null : H.read({kind: k}); if (drawing && shape()) drawing = false; draw(); changed(); }
  // bake(): a template, or a drawn shape with moves, becomes plain points with no moves, so that each point can be moved by hand.
  const bake = () => { const sh = shape(); if (!sh || sh.kind === 'drawn' && Object.entries(H.MOVES).every(([k, [d]]) => sh[k] === d)) return; cur.shapes[which] = H.read({kind: 'drawn', points: H.poly(sh).slice(0, 80)}); };
  $('topoints').onclick = () => { bake(); picked = -1; draw(); changed(); };
  $('redraw').onclick = () => { drawing = true; picked = -1; draw(); };
  $('delpoint').onclick = () => { const sh = shape(); if (!sh || sh.kind !== 'drawn' || picked < 0 || sh.points.length <= 3) return; bake(); const s = shape(); s.points.splice(picked, 1); cur.shapes[which] = H.read(s); picked = -1; draw(); changed(); };
  // The pad: you at a dot, your aim to the right, a ring as far as the blade reaches, the shape in its attack's colour, and a drawn shape's points as dots to drag.
  const pad = $('pad'), pg = pad.getContext('2d'); let S = 40, OX = 0, OY = 0;
  const X = u => OX + u * S, Y = v => OY - v * S, U = x => (x - OX) / S, V = y => (OY - y) / S;
  function paint() {
    const r = Math.min(2, devicePixelRatio || 1), w = pad.clientWidth, h = pad.clientHeight; if (!w || !h) return; if (pad.width !== Math.round(w * r)) { pad.width = Math.round(w * r); pad.height = Math.round(h * r); } pg.setTransform(r, 0, 0, r, 0, 0);
    S = Math.min(w / 9, h / 7); OX = w / 2 - 1.5 * S; OY = h / 2; pg.clearRect(0, 0, w, h);
    pg.strokeStyle = '#e4e7e2'; pg.lineWidth = 1; for (let u = -3; u <= 7; u++) { pg.beginPath(); pg.moveTo(X(u), 0); pg.lineTo(X(u), h); pg.stroke(); } for (let v = -4; v <= 4; v++) { pg.beginPath(); pg.moveTo(0, Y(v)); pg.lineTo(w, Y(v)); pg.stroke(); }
    pg.setLineDash([6, 5]); pg.strokeStyle = '#8a948a'; pg.beginPath(); pg.arc(X(0), Y(0), S, 0, 7); pg.stroke(); pg.setLineDash([]);
    const sh = shape(), col = COL[which], poly = sh ? H.poly(sh) : H.poly(H.read({kind: 'sweep', spread: rules && rules.shapes && Number.isFinite(rules.shapes.spread) ? rules.shapes.spread : PE.CombatRules.shapes.spread}));
    pg.beginPath(); poly.forEach(([u, v], n) => n ? pg.lineTo(X(u), Y(v)) : pg.moveTo(X(u), Y(v))); pg.closePath(); pg.fillStyle = sh ? col + '44' : '#8a948a22'; pg.fill(); pg.strokeStyle = sh ? col : '#8a948a'; pg.lineWidth = 2.5; if (!sh) pg.setLineDash([4, 4]); pg.stroke(); pg.setLineDash([]);
    if (sh && sh.kind === 'drawn' && !drawing) poly.forEach(([u, v], n) => { pg.beginPath(); pg.arc(X(u), Y(v), n === picked ? 8 : 5.5, 0, 7); pg.fillStyle = n === picked ? '#e07b16' : '#fff'; pg.fill(); pg.strokeStyle = col; pg.lineWidth = 2; pg.stroke(); });
    if (live.length) { pg.beginPath(); live.forEach(([u, v], n) => n ? pg.lineTo(X(u), Y(v)) : pg.moveTo(X(u), Y(v))); pg.strokeStyle = '#e07b16'; pg.lineWidth = 3; pg.stroke(); }
    pg.fillStyle = '#151815'; pg.beginPath(); pg.arc(X(0), Y(0), 6, 0, 7); pg.fill(); pg.strokeStyle = '#151815'; pg.lineWidth = 2.5; pg.beginPath(); pg.moveTo(X(0) + 10, Y(0)); pg.lineTo(X(.75), Y(0)); pg.lineTo(X(.62), Y(.1)); pg.moveTo(X(.75), Y(0)); pg.lineTo(X(.62), Y(-.1)); pg.stroke();
  }
  // A finger on the pad: drawing a new outline (a point every .08 reaches, closed when the finger lifts, at most 80 points), or on a drawn shape: a point dragged, or a new point put in an edge and dragged.
  const at = e => { const b = pad.getBoundingClientRect(); return [U(e.clientX - b.left), V(e.clientY - b.top)]; };
  pad.addEventListener('pointerdown', e => {
    const p = at(e); if (drawing) { if (pad.setPointerCapture) pad.setPointerCapture(e.pointerId); live = [p]; paint(); return; }
    const sh = shape(); if (!sh || sh.kind !== 'drawn') return; bake(); const pts = shape().points, near = (q, r) => Math.hypot((q[0] - p[0]) * S, (q[1] - p[1]) * S) <= r;
    let k = pts.findIndex(q => near(q, 22)); if (k < 0) { let best = -1, bd = 16 / S; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length], ex = c - a, ey = d - b, L = ex * ex + ey * ey, t = L ? clamp(((p[0] - a) * ex + (p[1] - b) * ey) / L, 0, 1) : 0, dd = Math.hypot(a + t * ex - p[0], b + t * ey - p[1]); if (dd < bd) { bd = dd; best = i; } }
      if (best < 0 || pts.length >= 80) return; pts.splice(best + 1, 0, p); k = best + 1; }
    picked = k; drag = k; if (pad.setPointerCapture) pad.setPointerCapture(e.pointerId); draw(); });
  pad.addEventListener('pointermove', e => { const p = at(e); if (live.length) { const q = live[live.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= .08) { live.push(p); paint(); } return; } if (drag == null) return; shape().points[drag] = [clamp(p[0], -8, 8), clamp(p[1], -8, 8)]; paint(); });
  const lift = () => { if (drag != null) { drag = null; cur.shapes[which] = H.read(shape()); draw(); changed(); return; } if (!live.length) return; let p = live; live = []; if (p.length > 80) { const k = p.length / 80; p = Array.from({length: 80}, (_, n) => p[Math.floor(n * k)]); }
    const sh = H.read({kind: 'drawn', points: p}); if (sh) { cur.shapes[which] = sh; drawing = false; picked = -1; changed(); } draw(); };
  pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);
  // The shape's own numbers and its moves, as sliders under the pad.
  const WORDS = {far: {burst: 'How big', star: 'How big', around: 'How far round you', cone: 'How far it goes', band: 'How far it goes'}, spread: 'How far round each side', thick: 'How thick each side', at: 'How far away its middle is', near: 'Where it starts', tips: 'Points',
    size: 'Size', long: 'Longer or shorter', wide: 'Wider or narrower', turn: 'Turn', ahead: 'Move ahead or back', side: 'Move to the side'};
  function knobs() {
    const a = $('shapeknobs'), b = $('moveknobs'), sh = shape(); a.textContent = b.textContent = ''; if (!sh) return; const say = k => v => k === 'spread' || k === 'turn' ? Math.round(v) + '°' : k === 'tips' ? String(Math.round(v)) : ['size', 'long', 'wide'].includes(k) ? v.toFixed(2) + '×' : v.toFixed(2);
    const set = k => v => { cur.shapes[which] = H.read({...shape(), [k]: v}); paint(); now(); changed(); }, words = k => typeof WORDS[k] === 'object' ? WORDS[k][sh.kind] || 'How far' : WORDS[k];
    if (sh.kind !== 'drawn') { a.append(el('p', 'sub', 'Its own numbers')); for (const [k, [, min, max]] of Object.entries(H.TEMPLATES[sh.kind][1])) slider(a, words(k), min, max, k === 'spread' || k === 'tips' ? 1 : .05, sh[k], say(k), set(k)); }
    b.append(el('p', 'sub', 'Change it')); for (const [k, [, min, max]] of Object.entries(H.MOVES)) slider(b, words(k), min, max, k === 'turn' ? 1 : .05, sh[k], say(k), set(k));
  }
  // now(): the line that says which attack's shape is on the pad, and what it is.
  function now() { const sh = shape(), kind = drawing ? 'drawn' : sh ? sh.kind : 'none', moved = sh && Object.entries(H.MOVES).some(([k, [d]]) => sh[k] !== d), title = kind === 'none' ? 'as the rules say' : kind === 'drawn' ? 'your own outline' : H.TEMPLATES[kind][0].toLowerCase();
    $('nowshape').textContent = `${which === 'light' ? 'Light' : 'Power'} attacks: ${title}${moved ? ', changed' : ''}.`; $('nowshape').style.color = COL[which]; }
  function draw() {
    for (const r of rows) r(); $('wname').value = cur.name; for (const [k, b] of whichB) b.setAttribute('aria-pressed', which === k);
    const sh = shape(), kind = drawing ? 'drawn' : sh ? sh.kind : 'none'; for (const [k, b] of kinds) b.setAttribute('aria-pressed', kind === k);
    now();
    $('padnote').textContent = drawing ? 'Draw the outline on the pad with your finger, all in one go.' : kind === 'drawn' ? 'Drag a dot to move it, or touch an edge to put a new dot there.' : kind === 'none' ? 'Shown faintly: the rules of fighting decide, as for any weapon (the combat crafter).' : 'Change its numbers below, or tap Move its points to shape it by hand.';
    $('topoints').hidden = !sh || kind === 'drawn'; $('redraw').hidden = kind === 'none' && !drawing; $('delpoint').hidden = !(kind === 'drawn' && picked >= 0 && sh && sh.points && sh.points.length > 3);
    knobs(); paint(); $('code').value = JSON.stringify(cur); $('view').classList.toggle('pinned', pin); $('pin').setAttribute('aria-pressed', pin); listSaved();
  }
  addEventListener('resize', () => { paint(); paintLook(); });

  // ---- The fight, as in the combat crafter, with this weapon in your hand.
  const f = $('game'), send = m => { if (f.contentWindow) f.contentWindow.postMessage(m, '*'); };
  let made = 0, slow = 0; const wait = t => { $('wait').hidden = !t; $('wait').textContent = t || ''; };
  async function restart() {
    const n = ++made; clearTimeout(slow); wait('Setting up the fight…'); slow = setTimeout(() => { if (n === made && !$('wait').hidden) wait('The fight hasn\'t started. Tap Restart to try again.'); }, 10000);
    try { const level = {...PE.Level.fresh('Weapon maker'), wide: 44, deep: 18, start: {x: 22, z: 9}, systems: {combat: 'mix'}, weapons: [cur], weapon: cur.id, ...(rules ? {combat: rules} : {})}, {html} = await PE.Save.make(level); if (n === made) f.srcdoc = html; }
    catch (e) { clearTimeout(slow); wait(`The fight could not be made: ${e && e.message || e}`); }
  }
  addEventListener('message', e => { if (e.source !== f.contentWindow || !e.data || e.data.crafter !== 'ready') return; clearTimeout(slow); wait(''); send({crafter: 'weapons', list: [cur]}); send({crafter: 'weapon', name: cur.id}); for (let k = 0; k < fighters; k++) send({crafter: 'spawn'}); });
  function changed() { $('code').value = JSON.stringify(cur); animsList(); send({crafter: 'weapons', list: [cur]}); send({crafter: 'weapon', name: cur.id}); }
  const view = () => keepSet(VIEW, {n: fighters, pin});
  $('restart').onclick = restart; $('pin').onclick = () => { pin = !pin; view(); draw(); };
  $('spawn').onclick = () => { if (fighters >= 8) { $('said').textContent = 'Eight fighters at most.'; return; } fighters++; view(); send({crafter: 'spawn'}); };
  $('clear').onclick = () => { fighters = 0; view(); send({crafter: 'clear'}); };

  // ---- Its animations: cur.anims {id: {frames}} (engine/anims.js); one left out plays its kind's. Edit opens the pose editor (engine/pose-editor.js) over the page, with the old frames to look at.
  const A = PE.Anims; let aed = null, aitem = null, aold = null;
  // plain(): this weapon as it is without its own animations, for the list and the frames it would play otherwise. withOwn(): as it is.
  const plain = () => PE.Weapon(PE.WeaponAdd('pmplain', {...cur, anims: null})), withOwn = () => PE.Weapon(PE.WeaponAdd('pmown', cur));
  function animsList() { const box = $('alist'); if (!box) return; box.textContent = ''; const W = plain(), own = cur.anims || {};
    for (const it of A.list(W).filter(i => A.WEAPON.includes(i.key))) { const row = el('div', 'it'), t = el('span'), e = el('button', '', 'Edit'), d = el('button', '', 'Back to its kind\'s');
      t.append(it.name, el('small', '', own[it.key] ? `Its own, ${own[it.key].frames.length} frames` : 'Its kind\'s')); e.setAttribute('aria-label', 'Edit ' + it.name); d.setAttribute('aria-label', it.name + ' back to its kind\'s'); d.hidden = !own[it.key];
      e.onclick = () => animOpen(it); d.onclick = () => { delete own[it.key]; cur.anims = Object.keys(own).length ? own : null; changed(); }; row.append(t, e, d); box.append(row); } }
  // animOpen(item): the editor over the page, asking first whether to change the frames it plays now or start new beside them.
  function animOpen(it) { aitem = it; const own = (cur.anims || {})[it.key]; aold = own ? JSON.parse(JSON.stringify(own.frames)) : A.frames(it, plain());
    $('animbox').hidden = false; $('animtitle').textContent = `${cur.name}: ${it.name}`; $('animask').hidden = false; $('animq').textContent = 'Change the frames it plays now, or start new with them beside yours to look at?'; $('animed').hidden = true; document.body.style.overflow = 'hidden'; $('animadjust').focus(); }
  const animStart = fresh => { if (!aed) aed = PE.PoseEditor($('animed'), {weapon: null}); aed.weapon = withOwn(); $('animask').hidden = true; $('animed').hidden = false;
    aed.load({frames: fresh ? [JSON.parse(JSON.stringify(aold[0]))] : aold, old: aold, loops: false, spin: aitem.key === 'roll'}); };
  const animClose = () => { if (aed) aed.stop(); $('animbox').hidden = true; document.body.style.overflow = ''; aitem = null; };
  $('animadjust').onclick = () => animStart(false); $('animnew').onclick = () => animStart(true); $('animcancel').onclick = animClose;
  $('animdone').onclick = () => { if (aitem && aed && !$('animed').hidden) { cur.anims = {...(cur.anims || {}), [aitem.key]: {frames: A.tidy(aed.frames)}}; changed(); } animClose(); };

  // ---- Saved weapons: save (one with the same name or the same weapon is replaced), load, delete (undone until the next change), a new one.
  const psaid = t => { $('psaid').textContent = t; }, keepLib = () => { if (!TOWN) keepSet(SAVED, lib); };
  function listSaved() {
    const list = $('plist'); list.textContent = ''; if (!lib.length) list.append(el('p', 'note', 'No saved weapons yet.'));
    for (const w of lib) { const row = el('div', 'preset'), load = el('button', 'pn', w.name), del = el('button', 'del', 'Delete'); load.setAttribute('aria-pressed', w.id === cur.id); load.setAttribute('aria-label', `Load ${w.name}`); del.setAttribute('aria-label', `Delete ${w.name}`);
      load.onclick = () => { cur = whole(copyOf(w)); which = 'light'; part = 0; drawing = false; picked = -1; drawLook(); draw(); changed(); psaid(`Loaded ${w.name}.`); };
      del.onclick = () => { const k = lib.indexOf(w); gone = [k, w]; lib.splice(k, 1); keepLib(); listSaved(); psaid(`Deleted ${w.name}.`); const u = el('button', '', 'Undo'); u.style.marginLeft = '8px'; u.onclick = () => { if (!gone) return; lib.splice(gone[0], 0, gone[1]); gone = null; keepLib(); listSaved(); psaid('Brought back.'); }; $('psaid').append(u); };
      row.append(load, del); list.append(row); }
  }
  function save() { const k = lib.findIndex(w => w.id === cur.id || w.name === cur.name); if (k >= 0) { cur.id = lib[k].id; lib[k] = copyOf(cur); } else lib.unshift(copyOf(cur)); if (lib.length > 40) lib.length = 40; gone = null; keepLib(); listSaved(); return k >= 0; }
  $('wsave').onclick = () => { psaid(save() ? `Replaced ${cur.name}.` : `Saved ${cur.name}.`); };
  $('wnew').onclick = () => { cur = fresh(); which = 'light'; part = 0; drawing = false; picked = -1; drawLook(); draw(); changed(); psaid('A new weapon. Save it to keep it.'); };
  $('copy').onclick = () => { const t = JSON.stringify(cur); $('code').value = t; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('said').textContent = 'Copied.'; }, () => { $('code').select(); $('said').textContent = 'Select and copy the text above.'; }); };
  $('load').onclick = () => { let o; try { o = JSON.parse($('code').value); } catch (_) { o = null; } if (!o || typeof o !== 'object') { $('said').textContent = 'That isn\'t a weapon.'; return; } cur = whole({id: typeof o.id === 'string' && /^\w{1,24}$/.test(o.id) ? o.id : newId(), ...PE.WeaponRead(o)}); drawing = false; picked = -1; drawLook(); draw(); changed(); $('said').textContent = 'Loaded.'; };

  // ---- The bar, as in the combat crafter.
  const JUMPS = [['weapon', 'Weapon'], ['look', 'Look'], ...SECTIONS.map(([id, name]) => [id, name]), ['shape', 'Hit shapes'], ['anims', 'Animations'], ...(TOWN ? [['library', 'Your library']] : []), ['saved', 'Saved'], ['copy', 'Copy and load']], under = () => pin ? $('view').offsetHeight : 0;
  for (const [id, name] of JUMPS) { const b = el('button', '', name); b.id = 'to-' + id; b.onclick = () => scrollTo({top: $('sec-' + id).getBoundingClientRect().top + scrollY - under() - 8, behavior: 'smooth'}); $('bar').append(b); }
  let lookT = 0; const whereabouts = () => { lookT = 0; const line = under() + innerHeight * .25; let here = JUMPS[0][0]; for (const [id] of JUMPS) if ($('sec-' + id).getBoundingClientRect().top <= line) here = id;
    for (const [id] of JUMPS) { const b = $('to-' + id), on = id === here; if (on === (b.getAttribute('aria-current') === 'true')) continue; b.setAttribute('aria-current', on); if (on) $('bar').scrollLeft = b.offsetLeft - ($('bar').clientWidth - b.offsetWidth) / 2; } };
  addEventListener('scroll', () => { if (!lookT) lookT = requestAnimationFrame(whereabouts); }, {passive: true});
  if (lib.length) cur = whole(copyOf(lib[0]));
  drawLook(); draw(); whereabouts(); animsList(); restart();
  // In the World editor: its weapons and rules come in; Use sends the weapons back (this one saved among them) and this one as the one you start with.
  if (TOWN) {
    document.querySelector('h1').hidden = true; $('about').textContent = 'This world\'s weapons. Use, above, gives them to the world, and you start holding the one on the screen.'; $('savednote').textContent = 'The weapons of this world.';
    addEventListener('message', e => { if (e.source !== parent || !e.data) return;
      if (e.data.town === 'load') { let o = {}; try { o = JSON.parse(String(e.data.text)) || {}; } catch (_) {} lib = clean(o.weapons); rules = o.combat || null; const w = lib.find(q => q.id === o.weapon) || lib[0]; cur = w ? whole(copyOf(w)) : fresh(); part = 0; drawLook(); draw(); restart(); }
      if (e.data.town === 'use') { save(); parent.postMessage({figure: 'use', text: JSON.stringify({weapons: lib, weapon: cur.id})}, '*'); } });
    // The library: the weapons saved here on its own page (SAVED), to add to this world; and this one put there.
    const libsaid = t => { $('libsaid').textContent = t; }, library = () => clean(keepGet(SAVED, []));
    function libList() { const box = $('liblist'); box.textContent = ''; const l = library(); if (!l.length) box.append(el('p', 'note', 'Your library has no weapons yet.'));
      for (const w of l) { const row = el('div', 'preset'), n = el('span', 'pn', w.name), add = el('button', '', 'Add to this world'); add.setAttribute('aria-label', `Add ${w.name} to this world`); n.style.flex = '1';
        add.onclick = () => { const c = copyOf(w); if (lib.some(q => q.id === c.id)) c.id = newId(); lib.unshift(c); listSaved(); cur = whole(copyOf(c)); part = 0; drawLook(); draw(); changed(); libsaid(`${w.name} is in this world now.`); }; row.append(n, add); box.append(row); } }
    $('sec-library').hidden = false; libList();
    $('tolib').onclick = () => { const l = keepGet(SAVED, []), L = Array.isArray(l) ? l : [], k = L.findIndex(w => w && (w.id === cur.id || w.name === cur.name)); if (k >= 0) L[k] = copyOf(cur); else L.unshift(copyOf(cur)); keepSet(SAVED, L.slice(0, 40)); libList(); libsaid(k >= 0 ? `Replaced ${cur.name} in your library.` : `Put ${cur.name} in your library.`); };
    parent.postMessage({figure: 'ready'}, '*');
  }
  window.Maker = {get weapon() { return cur; }, get saved() { return lib; }, setKind, get which() { return which; }, set which(k) { which = k; draw(); }, get part() { return part; }, set part(n) { part = n; drawLook(); }, restart};
})();
