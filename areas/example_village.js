// An example area written in code (docs/AI_LEVELS.md): the engine's own example village, with the example module's well by the street, as a whole level with a name and systems on.
// Make it a game: node tools/plan.js areas/example_village.js --text --game games/example_village.html
module.exports = PE => {
  const {level, errors} = PE.Plan.make([...PE.Plan.EXAMPLE, {kind: 'example_well', at: [30, 18]}], {people: PE.People({})});
  if (errors.length) throw new Error(JSON.stringify(errors));
  level.name = 'Example village';
  level.systems = {pause: true, map: true, bag: true, example_thirst: true};
  return level;
};
