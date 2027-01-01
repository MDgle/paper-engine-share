# AGENTS.md: start here

You are an AI working in Paper Engine, a game maker for paper cut-out games that run in a browser. Read this page first; it is enough to make something on your own. The two guides it points to give the details.

## What it is
- A world is made of **areas**. An area is a flat field with **things** placed on it by coordinates: buildings (with insides you walk into), people who talk, animals, trees, streets, furniture, events (chests, signs, gates).
- **Systems** are switched on for a whole world: pause menu, map, inventory, story switches and numbers, items, conversations, quests, combat, turn-based battles, levels and stats, sound, a title screen.
- Everything is plain HTML and JavaScript with no build step. The engine is `engine/`: one tool per file, each hanging on `PE`.
- A finished game is one HTML file that plays in any browser, on a phone too.

## What you need
- Node 18 or newer, for the tools and checks. No packages need installing.
- Python 3, only to look at the pages: `python3 -m http.server 8000` in this folder, then http://localhost:8000/ (start screen), `/level/` (the World editor), `/test/` (the Test environment, with one thing to try for every tool).
- You can't see the screen, and you don't need to: the tools below check your work and draw it from above.

## When someone asks you to make something
Most asks ("make me a fishing village", "a castle with a quest") are an **area written in code**:

1. Write it as a file in `areas/`, for example `areas/fishing_village.js`:
   ```js
   module.exports = PE => [
     {kind: 'area', size: [100, 50]}, {kind: 'start', at: [50, 8]},
     {kind: 'street', at: [50, 25], size: 100, runs: 'east'},
     {kind: 'medhouse', look: 'tavern', name: 'Inn', at: [76, 36], size: [14, 10], door: 'south'},
     {kind: 'person', name: 'Innkeeper', in: 'Inn', at: [0, 7.5], says: 'Rooms are ten a night.'},
     {kind: 'patch', look: 'water', at: [20, 10], size: [16, 10]},
     ...[10, 26, 42].map((x, i) => ({kind: 'building', look: 'house', name: `House ${i + 1}`, at: [x, 36], size: [12, 8], door: 'south'}))
   ];
   ```
   x runs east and z runs north; one unit is two feet; 0,0 is the south-west corner. How insides work and what the engine works out for you: **`docs/AI_LEVELS.md`**. Read it before you write. Every kind of thing, each setting and the words it takes, every animal, every part of a person's look, every event step and every system: **`node tools/plan.js --kinds`**, read from the engine itself.
   Say what an animal is with `animal: 'gull'` (any breed of dog, cat or bird, or a horse, cow, fox...), and how a person or a fighter looks with `figure: {person: 'man', hair: 'horseshoe', top: 'flannel'}` and `old: true`; anything left out is picked at random.
2. Run `node tools/plan.js areas/fishing_village.js --text --game games/fishing_village.html`. It prints every mistake and every clash with its coordinates, lists every building, door and thing in words, and writes the game (making the `games/` folder if it isn't there). For a picture from above add `--svg games/fishing_village.svg`; `--png` gives the same as a PNG if Python's cairosvg is installed, and is skipped with a note if it isn't.
3. Fix what it says and run it again until it says `No clashes.` Besides things on top of each other, it says when a thing has a setting its kind doesn't have or a value it doesn't take, when an event, conversation or quest points at a switch, item, line or person that isn't there, and when someone or something can't be walked to from the start.
4. Tell the person what you made and to open `games/fishing_village.html` in a browser to play it. To keep changing it by hand, they open the World editor, Menu, Open, and pick that file.

**More than a list of things**: return a whole level instead, to give the game a name and switch systems on, or to add the world's lists (switches and numbers, items, conversations, quests). Write the lists as plain arrays, so the check can tell you about a mistake in them:
```js
module.exports = PE => {
  const {level, errors} = PE.Plan.make([/* entries as above */
    {kind: 'person', name: 'Old Tam', at: [74, 23], talk: 'c1', figure: {person: 'man', hair: 'horseshoe'}, old: true}], {people: PE.People({})});
  if (errors.length) throw new Error(JSON.stringify(errors));
  level.name = 'Fishing village';                       // the game's title
  level.systems = {pause: true, map: true, bag: true, story: true, items: true, dialogue: true, quests: true};
  level.story = {switches: [{id: 's1', name: 'Asked about the net'}], numbers: []};
  level.items = [{id: 'i1', name: 'Fishing net', look: 'box'}];
  level.talks = [{id: 'c1', name: 'Old Tam', lines: [{id: 'l1', say: 'Lost my net.', steps: [{do: 'on', key: 's1'}]}]}];
  level.quests = [{id: 'q1', name: "Tam's net", start: {is: 'on', key: 's1'}, steps: [{text: 'Find the net', done: {is: 'has', key: 'i1'}}]}];
  return level;
};
```
Each list's shape is described at the top of its file (`engine/story.js`, `engine/items.js`, `engine/dialogue.js`, `engine/quests.js`, `engine/events.js`), and its `example()` (`PE.Story.example()` and the rest) is a working one to copy and change. A person talks through a conversation with `talk: '<its id>'`. Money is given and taken by the event steps `give` and `take`, and checked with `{is: 'cash', n: 20}` (at least $20) or `cashbelow`. Every system's id, and the sorts some have (`defeat: 'over'`), is in `node tools/plan.js --kinds`.

**A world of several areas** (a town and the road out of it, a village and its fields, the decks of a ship): return `{name, systems, story, items, talks, quests, areas: {id: an area's list, ...}}` instead. The first area is where the game starts. An Area Door leads to another area by its id: `{kind: 'way', to: 'fields', at: [60, 0.6], size: 8}` on an edge (`runs: 'north'` on an east or west edge), and the area it leads to needs a door back (`to: 'village'`), where you come out. Name an area and set what stands far behind it in its area entry: `{kind: 'area', size: [120, 90], name: 'Market square', backdrop: {look: 'farms', sky: 'blue', land: 'grass', trees: true, fence: true}}` (looks: hills, farms, city, roofs, woods, peaks, sea, none; skies: pale, blue, grey, dusk; lands: light, grass, dry, sand, snow, paved). The world's name, systems and lists are shared by every area. The same command checks every area, says when a door leads nowhere or has no door back, and writes one game with all the areas in it (`--svg` writes a picture for each area).

**A fight**: switch `combat: true` on (or `battle: true` for turn-based battles), and place `{kind: 'fighter', side: 'foe', name: 'Bandit', weapon: 'axe', ev: {then: [...]}}`: `ev` is what beating it does (its loot). An enemy with `waits: true` stands and talks (`says`, or `talk: 'c2'`) until an event step `{do: 'fight', who: 'Bandit'}` sets it on you, so a conversation can end in a fight.

## When the engine can't do it yet: a module
A new kind of thing, a new system, a new event step, a job, a check for quests and events, a backdrop or sky, or a building whose door faces east or west is a **module**: one folder in `modules/`, which the World editor, the Test environment, the Library button and saved games find on their own. The rules are **`docs/MODULES.md`**; copy `modules/example_well/` (a well, two event steps and a Thirst system). In short:
1. Pick an author name (small letters). Everything your module adds starts with it and an underscore: `yourname_boat`.
2. Write `modules/yourname_boat/module.json` and its `.js` files. Each file's second line says what it needs: `// PART needs: base view placed`.
3. Run `node tools/modules.js` until it says `ok` for yours; then `node tools/engine_modules_check.js`.
4. Use its things in an area like any other kind (`{kind: 'yourname_boat', at: [20, 10]}`), and make the game with `tools/plan.js` as above. A kind with `wet: true` may stand in water (a jetty, a boat).

## Rules
- Make areas and modules; don't change `engine/` unless the person asks for a change to the engine itself. If the engine has a bug or can't do something, say so and suggest the change.
- Never edit these, they are made by tools elsewhere: `engine/figure.js`, `engine/animal.js`, `engine/cut-*.js`, `engine/look.js`, `engine/look.css`, `modules/index.js` (made by `node tools/modules.js`).
- Every engine and module file names what it needs on its `// PART needs:` line and uses nothing else, so a game takes only what it uses.
- Losing someone's saved work is never acceptable: a module never changes or removes what the engine or another module has, and a world keeps the things of a module that is missing.
- Characters are never sexualized. Everything must work on a phone, upright and sideways.
- Write comments as plain words for someone who comes after you: one block per function, what it does and why.

## Checks
- `node tools/plan.js AREA` for an area (exit 1 while there are mistakes or clashes).
- `node tools/modules.js --check` and `node tools/engine_modules_check.js` for modules.
- `node tools/engine_plan_check.js`, `node tools/engine_combat_check.js`, `node tools/engine_souls_check.js`, `node tools/engine_posemaker_check.js`: the engine's own checks; run them after any change to `engine/`.

## Where things are
- `engine/`: the engine. `engine/placed.js` (what a kind of thing has), `engine/systems.js` (what a system has), `engine/events.js` (events and their steps), `engine/plan.js` (areas in code), `engine/modules.js` (modules), `engine/save.js` (game files).
- `level/`: the World editor. `test/`: the Test environment. `library/`: the Library (what makers keep).
- `paperfigure/`, `animalfigure/`: the character and animal makers. `combatcrafter/`, `weaponmaker/`, `posemaker/`: the rules of fighting, weapons, animations.
- `modules/`: add-ons. `areas/`: areas written in code. `games/`: game files you make (not kept in git).
- `docs/AI_LEVELS.md`: areas in code. `docs/MODULES.md`: the module contract.
