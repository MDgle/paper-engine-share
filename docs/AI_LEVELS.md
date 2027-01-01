# Building a level in code: for an AI

This is the guide for an AI (or anyone) making a Paper Engine area without seeing it. You write the area as a list of things with coordinates; the engine places them, works out what can't be seen from the numbers (where each door is, the step outside it, the room inside), checks it for clashes and draws it from above. The code is `engine/plan.js` (`PE.Plan`).

## The way to work
1. Write the area as a list of entries in a `.js` file: `module.exports = PE => [ ... ]` (a function, so it can use loops and the engine's own lists), or `module.exports = [ ... ]`, or the same list as `.json`.
2. Run `node tools/plan.js AREA.js --text --svg AREA.svg` from the repo root. It prints every mistake and every clash with its coordinates, `--text` lists every building, door and thing in words, and `--svg` draws the area from above with grid numbers (`--png` gives the same picture as PNG if the Python package cairosvg is installed, and is skipped with a note if not). `--json OUT.json` writes the level as the engine reads it. Folders for what it writes are made if they aren't there. `node tools/plan.js --kinds` lists every kind, setting, animal, part of a look, event step and system, read from the engine.
3. Look at the clashes and the picture, fix the list, run it again. Stop when it says `No clashes.`
4. Make it a game: add `--game OUT.html` and the same run writes one HTML file to open in a browser and play (or open in the World editor, Menu, Open, to go on with it). The modules in `modules/` are loaded too, so an area may use their kinds. To name the game and switch systems on, the file returns a whole level instead of a list: `PE.Plan.make(list, {people: PE.People({})}).level`, then set `name`, `systems` and the world's lists as plain arrays: `story`, `items`, `talks`, `quests` (AGENTS.md shows how). The check reads them too.
5. A world of several areas joined by Area Doors: the file returns `{name, systems, story, items, talks, quests, areas: {id: list, ...}}` (AGENTS.md shows how). Each area is checked with the world's lists, each door's `to` must be another area's id, and each door needs one back. `{kind: 'area', size, name, backdrop}` names an area and sets what stands far behind it.
6. To look over an area someone made by hand, give `tools/plan.js` its level as JSON (a level has `wide`, `deep`, `start` and `things`). In the World editor, Menu, Check this area shows the same clashes and map.

## Coordinates
- x runs east, z runs north. One unit is two feet. 0,0 is the south-west corner of the area.
- An entry's `at` is its middle.
- Inside a building (`in: 'Inn'`), x is east of the building's middle and z is how far in from its door, whichever way the building faces. `{in: 'Inn', at: [0, 3]}` is always three units in from the door, in the middle.
- A building's door is in the middle of its front wall. The engine's buildings face `north` or `south`; a building a module adds may also face `east` or `west` (docs/MODULES.md).
- The step out of a door is two units out from it. Keep it clear; the check says when something blocks it.

## An entry
```js
{kind, at: [x, z], name, size: [w, d] or one length, door: 'north' | 'south', runs: 'east' | 'north', faces: 'door' | 'back' | 'east' | 'west', in: 'Building name', says: '...', ready: '...',
 animal: 'gull', figure: {person, hair, hat, top, bottom, dress, shoes, extra, colors, body}, old: true, ...any setting of the kind}
```
- `kind` is one of the engine's kinds (below). `{kind: 'area', size: [100, 50]}` sets the size of the area (40 to 400 east, 14 to 320 north); `{kind: 'start', at: [50, 8]}` where you begin.
- `name`: a building's or a person's name; for an event, the words on its button.
- `size: [12, 8]` is width (east) by depth (north): it sets the kind's `wide` and `deep`. One number is a length (`long`): a road, a fence, a bench, a counter; for a tree it is its height (`tall`).
- `animal`: what an animal is, a breed of dog, cat or bird (`'gull'`, `'lab'`, `'siamese'`) or one of the others (`'horse'`, `'cow'`, `'fox'`), or `'dog'`, `'cat'`, `'bird'` for any one. `figure`: how a person or a fighter looks, by Paper Figure's parts; what it leaves out is picked at random. `old: true` gives grey hair. `node tools/plan.js --kinds` lists them all.
- `runs` turns something long: a road, a fence, a bench, a door to another area. `faces` turns furniture: `door` (its front to the door, or south outside), `back`, `east`, `west`.
- `says`: a person's line, or what a sign says when read. Any other setting of the kind is given as it is, like `colour: '#c0453d'`, `roam: 'near'`, `look: 'pine'`, an event's whole `ev`.

## Example
`PE.Plan.EXAMPLE` is a small crossroads village written this way: a house with someone and furniture inside, a tavern with a counter and an innkeeper behind it, a shop facing north, trees, a pond, a sign and a person outside.
```js
module.exports = PE => [
  {kind: 'area', size: [100, 50]}, {kind: 'start', at: [50, 8]},
  {kind: 'street', at: [50, 25], size: 100, runs: 'east'},
  {kind: 'medhouse', look: 'tavern', name: 'Inn', at: [76, 36], size: [14, 10], door: 'south'},
  {kind: 'furniture', what: 'counter', in: 'Inn', at: [0, 6]},
  {kind: 'person', name: 'Innkeeper', in: 'Inn', at: [0, 7.5], says: 'Rooms are ten a night.'},
  // code is free to loop: a row of houses along the north side of the street
  ...[10, 26, 42].map((x, i) => ({kind: 'building', look: 'house', name: `House ${i + 1}`, at: [x, 36], size: [12, 8], door: 'south'}))
];
```

## Kinds and their settings
- building: name, look (shop, works, tower, factory, house, hall, barn, church, trailer), wide 4 to 60, deep 4 to 40, high 4 to 10, floors, open (yes/no), colour, trim, awning, roof, inside (a ready-made inside), rotate
- medhouse (medieval): name, look (timber, cottage, tavern, smithy, guild, chapel, stable, keep, watch, wizard, mushroom), wide, deep, high 4 to 16, open, colour, trim, roof, inside
- person: name, says, roam (stay, near, far: a person in a building keeps to its room), talk (a conversation's id), sells, wares, knows, and figure / old for the look
- fighter: name, weapon (short, dagger, axe, bow ...), side (spar, foe), sees (2 to 30), back (never, enter, soon), ev (its loot: an event), waits (true: it stands and talks, with says or talk, until an event step `{do: 'fight', who: its name}`), and figure / old. It fights while the system combat (or battle) is on.
- animal: animal (what it is), name, pet, roam
- furniture (inside or out): what (bed, double, wardrobe, drawers, sofa, armchair, tv, lamp, plant, fridge, stove, sink, cupboard, bath, toilet, basin, table, chair, stool, pew, office, counter, shelf, rack, cooler, books, workbench, machine, crates, fireplace, barrel, chest, forge, anvil, trough, hay, weapons, throne, altar, pillar), long, colour.
- patch (ground): look (grass, dry, crop, hay, lot, paved, dirt, gravel, sand, snow, water), wide, deep, round. Water stops people.
- street: look (street, country, cobble, path), long, a and b (pavement each side: 0, 1.5, 3)
- tree: look (leafy, pine, bare), tall 3 to 12, colour
- fence: look (rail, chain, hedge, wall, glass), long
- medtown: look (wall, gate, well, stall, fire, barrels, sign, banner), long, goods (a stall's: mixed, fruit, cheese, bread, cloth, pots, fish, veg)
- event: look (chest, sign, gate, item, none), when (a: press A; step: walk onto it), label, item. `ready: 'ending'` uses a ready-made one (chest, apple, door, gate, mat, cutscene, ending, tally).
- way: a door to another area: to (the other area's id), long, by
- bench, lamp, car, desk, dummy, rug: colour, and long where they have a length

## What the engine works out
- `PE.Plan.facts(level)`: every building's box, door, step out, room and what is inside it where it really stands; every other thing's box.
- `PE.Plan.check(level)`: each clash as `{x, z, says}`: off the edge, in water (unless its kind is `wet`), overlapping, a door blocked or opening off the edge or onto water, inside: something through a wall (the engine moves it in, and the check says where to), in the doorway or overlapping, and the start inside something. Then the mistakes the engine would otherwise drop or change without a word: a setting a kind doesn't have, a value it doesn't take (a tree that is `'oak'`), and a switch, number, item, conversation, line, step, check or person that an event, a conversation or a quest points at and isn't there (these may have no x and z). Last, everyone and everything that can't be walked to from the start: buildings, water, fences and walls wall things off.
- `PE.Plan.describe(level)`: all of that in words, a line each.
- `PE.Plan.map(level)`: the picture.

## What it doesn't do yet
- The engine's own buildings face north or south only; a module's may face any way.
- No bridges, rocks or cliffs. A module's kind may be `wet` to stand in water.
- Insides are not walked: the reach check stops at the step out of a door.
