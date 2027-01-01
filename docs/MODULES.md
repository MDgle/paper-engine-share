# Modules: the contract

A module adds something to Paper Engine without changing the engine: a thing to place, a system, an event step, a Library shelf. It is one folder in `modules/`. The World editor, the Test environment, the Systems menu, the Library, saved games and builds all find it on their own. These are the rules every module follows. Many are checked by `node tools/modules.js`, and the engine checks again as each file loads. The example to copy is `modules/example_well/`.

## The way to work
1. Pick your author name: short, small letters and numbers (`example`). Your module's id is the author, an underscore and its own name (`example_well`).
2. Make the folder `modules/<id>/` with a `module.json` and your `.js` files.
3. Run `node tools/modules.js` from the repo root. It checks every module and writes `modules/index.js`, the list the pages load. Fix what it says and run it again until it says `ok` for yours. Run it again after every change to a module.json, a file's name or the files' list.
4. Run `node tools/engine_modules_check.js` (the engine's own module checks) and try your module in the Test environment: the Modules sign places your ready-made things, and the Library button lists your module with what it adds, its example, Place for its things and On and Off for its systems. Its systems are in the Systems menu too; its things are not in Add (Spawn), which holds only the engine's own.

## module.json
```json
{
  "id": "example_well",
  "name": "Well (example module)",
  "author": "example",
  "version": "1.0.0",
  "engine": "0.1",
  "says": "A well you draw water from, and thirst that water fixes.",
  "example": "Place a well and press A at it: you draw a bucket of water. ...",
  "files": ["well.js", "thirst.js"],
  "needs": [],
  "adds": {
    "kinds": ["example_well"],
    "systems": ["example_thirst"],
    "steps": ["example_draw", "example_pour"],
    "sections": ["example_water"],
    "names": ["example_Water"],
    "keys": ["example_water", "example_thirst"]
  },
  "try": [{"kind": "example_well"}]
}
```
- `engine`: the least engine version it needs (`PE.VERSION` in `engine/base.js`). `adds` may also name `jobs`, `checks`, `backdrops` and `skies` (below). A module that needs a newer engine is not loaded, and none of its code runs.
- `says`: what it is in a few words, 120 letters at most. `example`: what it does for a player, told as an example, 600 letters at most. Every module has one; the Systems menu shows it.
- `files`: in the order they load. `needs`: other modules' ids, which load first; a module whose needs aren't here is not loaded.
- `adds`: everything the module adds, by name. Adding something it doesn't name, or naming something no file adds, gets it refused.
- `try`: ready-made things of the kinds it adds, as their settings. The Library and the Test environment's Modules sign place them, so every module has a ready-made one to try.

## Names: everything starts with your author name
Every kind, system, event step, Systems menu section, Library shelf, kept key and name on `PE` that a module adds starts with its author name and an underscore (`example_`). Two modules never take the same name, and a module never changes or replaces what the engine or another module already has: no `PE.Kinds.tree = ...`, no `PE.Events = ...`. A module that does is refused and everything it added is taken out again.

## Each file is a part
A module's file is a plain script, like the engine's. Its second line says what it needs, so a saved game takes only what it uses:
```js
// EXAMPLE MODULE, well: what this file is and why.
// PART needs: base view placed events; is: Well (example module)
```
Its part name is the module's id, a dash and the file's name without `.js` (`example_well-well`). Other files and modules name it that way in their own `needs`. Use only the parts you name. The engine's parts are its files in `engine/`, each saying what it is on its first line.

## What a module can add
- **A kind of thing to place**: `PE.Kinds.<author>_<name> = {name, group, fresh, options, size, sketch, make, ...}`. What a kind has is described at the top of `engine/placed.js`; `engine/kind-tree.js` is a short one. `wet: true` lets it stand in water (a jetty, a boat) without the area check calling it a clash. The area check reads its `options`: a setting an area gives that isn't among them, or a pick it doesn't offer, is said, so list every setting there. Its things are placed from the Library, under its module (not from Add). Draw what stands with `view.box` where you can, so it looks right from all four sides.
- **A system**: `PE.SYS.<author>_<name> = {name, says, section, example, make(host, api)}`, as described at the top of `engine/systems.js`. It is switched on and off in the Systems menu like any other, and a saved game holds it only while it is on. A section of its own: `PE.SYS_SECTIONS.push(['<author>_<name>', 'Words'])`.
- **An event step**: `PE.Events.STEPS.<author>_<name> = {words, fields, act(host, step, at, name)}`, as described at the top of `engine/events.js`. Each field is a box in the maker's event sheet (`number`, `text`, `pick`, or `switch`, `count`, `item` for the story's switches, numbers and the world's items). `act` returns false to stop the steps after it; say why first with `host.talk.say(at, name, words)`. An item's use is an event, so a step works there too.
- **Something shared between your files**: one name on `PE`, in `adds.names` (`PE.example_Water`).
- **What a game keeps**: `host.keep.get('<author>_<name>')` and `host.keep.set(...)`, each key in `adds.keys`. The Test environment's Reset clears them. While a world is being made (`host.making`), keep only for now.
- **A job**, in the engine's one job system (`engine/jobs.js`), with its question before a shift, work screen, Book, pay and Clock out: `PE.JobCode('<author>_<Name>', ({Desk, Proc}) => ({one: Proc.level({...})}))` plays it, and `PE.JOBS.<author>_<name> = {name, from: [['<author>_<Name>', 'one', 1]]}` names it. Both go in `adds.jobs`. Procedure sheets (`Proc.level`, `engine/cut-proc.js`) are the usual way: a picture of the work (`art`), the Book (`book`), and steps (`D`), each with the steps that must come before it (`after`). The job is worked at any counter (its Job here) or at a kind of your own that calls `PE.Jobs(host).open('<id>', at)`; your file then needs `jobs cut-proc`.
- **A check**, which events, conversations and quests can ask: `PE.Events.CHECKS.<author>_<name> = {words: 'Only if ...', n: true if it asks how much, key: 'switch', 'count' or 'item' if it asks which, test(host, check)}`, in `adds.checks`. The engine's own include `cash` and `cashbelow` (the money you have), and `PE.JobsShifts(host)` is how many shifts you have worked, for a check of your own.
- **A backdrop or a sky**: `PE.Backs.<author>_<name> = {name, draw(B, host), whole}` (`whole`: it paints the sky and the land itself, as space would) in `adds.backdrops`; `PE.Backdrop.SKIES.<author>_<name> = {name, fade: [colours, top down], sun, tint}` in `adds.skies`. Both can then be picked for an area (`backdrop: {look, sky}`) like the engine's own.
- **A building with a door on any side**: a kind with `faces(s)` (which way its door faces: `'south'`, `'north'`, `'east'` or `'west'`) and `face(way)` (the turn that faces it that way, or null) is a building to the area tools: an area writes its door as `door: 'east'`, and the check keeps the ground before it clear. Your kind draws itself and keeps its own inside.
- **A Library shelf**: in `adds.shelves`, as `[{"id": "example_wells", "name": "Wells", "words": "Wells you kept."}]` (the example well has none). The Library reads it from module.json alone, kept in the browser as `pe-library-<id>`, a list of `{name, words, ...}`. Put things on it with `PE.Modules.shelf('<id>').add(v)` (your file then needs `modules`).

## What the engine guarantees
- A world that uses a module's thing keeps it even when the module is missing or refused: the thing is held as it is and saved with the world, and comes back when the module does (`held` in `engine/placed.js`). Things placed inside a building are not yet held this way.
- A saved game carries its own copy of every module file it uses, so a module changing later never breaks a game already saved.
- A module that is refused says why in the Library, under Modules, and `node tools/modules.js` says the same.

## Not yet
- The module checker that also runs a module's own tests and looks for notes about sources (the next roadmap step).
- Module packages in the Library: a module as one file to share (later in the roadmap).
