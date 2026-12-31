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
   x runs east and z runs north; one unit is two feet; 0,0 is the south-west corner. Every kind and its settings, how insides work and what the engine works out for you: **`docs/AI_LEVELS.md`**. Read it before you write.
2. Run `node tools/plan.js areas/fishing_village.js --text --game games/fishing_village.html`. It prints every mistake and every clash with its coordinates, lists every building, door and thing in words, and writes the game. Add `--png games/fishing_village.png` for a picture from above (needs `pip install cairosvg`).
3. Fix what it says and run it again until it says `No clashes.`
4. Tell the person what you made and to open `games/fishing_village.html` in a browser to play it. To keep changing it by hand, they open the World editor, Menu, Open, and pick that file.

**More than a list of things**: return a whole level instead, to give the game a name and switch systems on, or to add the world's lists (switches and numbers, items, conversations, quests):
```js
module.exports = PE => {
  const {level, errors} = PE.Plan.make([/* entries as above */], {people: PE.People({})});
  if (errors.length) throw new Error(JSON.stringify(errors));
  level.name = 'Fishing village';                       // the game's title
  level.systems = {pause: true, map: true, bag: true, story: true, items: true, dialogue: true, quests: true};
  level.story = PE.Story.example();  level.items = PE.Items.example();
  level.talks = PE.Dialogue.example();  level.quests = PE.Quests.example();
  return level;
};
```
Each list's shape is described at the top of its file (`engine/story.js`, `engine/items.js`, `engine/dialogue.js`, `engine/quests.js`, `engine/events.js`), and its `example()` is a working one to copy and change. A person talks through a conversation with `talk: '<its id>'`. Every system's id is in `PE.SYS` (`engine/sys-*.js`, one file each).

## When the engine can't do it yet: a module
A new kind of thing, a new system or a new event step is a **module**: one folder in `modules/`, which the World editor, the Test environment, the Library button and saved games find on their own. The rules are **`docs/MODULES.md`**; copy `modules/example_well/` (a well, two event steps and a Thirst system). In short:
1. Pick an author name (small letters). Everything your module adds starts with it and an underscore: `yourname_boat`.
2. Write `modules/yourname_boat/module.json` and its `.js` files. Each file's second line says what it needs: `// PART needs: base view placed`.
3. Run `node tools/modules.js` until it says `ok` for yours; then `node tools/engine_modules_check.js`.
4. Use its things in an area like any other kind (`{kind: 'yourname_boat', at: [20, 10]}`), and make the game with `tools/plan.js` as above.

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
