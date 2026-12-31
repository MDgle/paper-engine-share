// PAPER ENGINE, cut-ties: the people who live here: where each is all day, friends, plans, being a regular, and the phone. MADE by tools/engine_town.mjs: never edit it here.
// PART needs: base look cut-day
PE.CutTies = ({T, save, S, player, Game, Jobs, Bills, Life, Net, SHOPS, OUT, HOMES1, PLACES, AREAS, LANE, WHAT, SPOT, MEETAT, KNOWN, TRUE, COUNT, person, resolve, walkStep, paceOf, inside, placeOf, goTo}) => {
const on = true, {DAY_LEN, NIGHT_LEN, dayOf} = PE.DAY, rnd = Math.random, wild = () => false;
const NAMES = {m: ['James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles', 'Christopher', 'Daniel', 'Matthew', 'Anthony', 'Mark', 'Donald', 'Steven', 'Paul', 'Andrew', 'Joshua', 'Kenneth', 'Kevin', 'Brian', 'George', 'Timothy', 'Ronald', 'Edward', 'Jason', 'Jeffrey', 'Ryan', 'Jacob', 'Gary', 'Nicholas', 'Eric', 'Jonathan', 'Stephen', 'Larry', 'Justin', 'Scott', 'Brandon', 'Benjamin', 'Samuel', 'Gregory', 'Alexander', 'Frank', 'Patrick', 'Raymond', 'Jack', 'Dennis', 'Jerry', 'Tyler', 'Aaron', 'Jose', 'Adam', 'Nathan', 'Henry', 'Douglas', 'Zachary', 'Peter', 'Kyle', 'Ethan', 'Walter', 'Noah', 'Jeremy', 'Christian', 'Keith', 'Roger', 'Terry', 'Gerald', 'Harold', 'Sean', 'Austin', 'Carl', 'Arthur', 'Lawrence', 'Dylan', 'Jesse', 'Jordan', 'Bryan', 'Billy', 'Joe', 'Bruce', 'Gabriel', 'Logan', 'Albert', 'Willie', 'Alan', 'Juan', 'Wayne', 'Elijah', 'Randy', 'Roy', 'Vincent', 'Ralph', 'Eugene', 'Russell', 'Bobby', 'Mason', 'Philip', 'Louis', 'Harry', 'Howard', 'Liam', 'Oliver', 'Lucas', 'Levi', 'Isaac', 'Owen', 'Caleb', 'Luke', 'Hunter', 'Connor', 'Landon', 'Wyatt', 'Isaiah', 'Carter', 'Jayden', 'Grayson', 'Lincoln', 'Eli', 'Colton', 'Dominic', 'Evan', 'Jaxon', 'Cameron', 'Chase', 'Ian', 'Adrian', 'Nolan', 'Cooper', 'Easton', 'Brayden', 'Jace', 'Miles', 'Blake', 'Cole', 'Parker', 'Max', 'Garrett', 'Travis', 'Shane', 'Dustin', 'Derek', 'Marcus', 'Trevor', 'Cody', 'Seth', 'Clayton', 'Bradley', 'Craig', 'Todd', 'Dale', 'Glenn', 'Curtis', 'Allen', 'Earl', 'Leonard', 'Stanley', 'Fred', 'Martin', 'Victor', 'Lee', 'Edwin', 'Calvin', 'Herbert', 'Clarence', 'Gordon', 'Lloyd', 'Floyd', 'Leroy', 'Wesley', 'Darrell', 'Mitchell', 'Troy', 'Jared', 'Spencer', 'Colin', 'Grant', 'Wade', 'Brent', 'Reid', 'Dean'],
  f: ['Mary', 'Patricia', 'Jennifer', 'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen', 'Lisa', 'Nancy', 'Betty', 'Margaret', 'Sandra', 'Ashley', 'Kimberly', 'Emily', 'Donna', 'Michelle', 'Carol', 'Amanda', 'Dorothy', 'Melissa', 'Deborah', 'Stephanie', 'Rebecca', 'Sharon', 'Laura', 'Cynthia', 'Kathleen', 'Amy', 'Angela', 'Shirley', 'Anna', 'Brenda', 'Pamela', 'Emma', 'Nicole', 'Helen', 'Samantha', 'Katherine', 'Christine', 'Debra', 'Rachel', 'Carolyn', 'Janet', 'Catherine', 'Maria', 'Heather', 'Diane', 'Ruth', 'Julie', 'Olivia', 'Joyce', 'Virginia', 'Victoria', 'Kelly', 'Lauren', 'Christina', 'Joan', 'Evelyn', 'Judith', 'Megan', 'Andrea', 'Cheryl', 'Hannah', 'Jacqueline', 'Martha', 'Gloria', 'Teresa', 'Ann', 'Sara', 'Madison', 'Frances', 'Kathryn', 'Janice', 'Jean', 'Abigail', 'Alice', 'Judy', 'Sophia', 'Grace', 'Denise', 'Amber', 'Doris', 'Marilyn', 'Danielle', 'Beverly', 'Isabella', 'Theresa', 'Diana', 'Natalie', 'Brittany', 'Charlotte', 'Marie', 'Kayla', 'Alexis', 'Lori', 'Ava', 'Mia', 'Harper', 'Amelia', 'Ella', 'Avery', 'Scarlett', 'Chloe', 'Lily', 'Aubrey', 'Zoey', 'Nora', 'Hazel', 'Ellie', 'Stella', 'Paisley', 'Audrey', 'Claire', 'Lucy', 'Violet', 'Savannah', 'Brooklyn', 'Leah', 'Addison', 'Aria', 'Riley', 'Layla', 'Bella', 'Skylar', 'Caroline', 'Kennedy', 'Allison', 'Gabriella', 'Ruby', 'Autumn', 'Peyton', 'Taylor', 'Morgan', 'Jordan', 'Paige', 'Haley', 'Brooke', 'Kaitlyn', 'Jenna', 'Erin', 'Molly', 'Courtney', 'Lindsey', 'Kristen', 'Tiffany', 'Tracy', 'Wendy', 'Crystal', 'Holly', 'Dawn', 'Tina', 'Connie', 'Bonnie', 'Peggy', 'Rose', 'Edna', 'Mildred', 'Lois', 'Irene', 'Phyllis', 'Norma', 'Marjorie', 'Jane', 'Wanda', 'Rita', 'Lillian', 'Vera', 'Ethel', 'Ellen', 'Joy', 'Faith', 'Hope', 'June', 'Ivy', 'Iris']};
const CROWD = [
  {hair: 'messy', top: 'openshirt', bottom: 'pants', nose: 'hooked', colors: {skin: '#ffe3d3', hair: '#9a4a2c', top: '#8dbbdc', bottom: '#cdb087', accent: '#ffffff'}, body: {weight: 12, shoulders: 33, hips: -34, bust: 12, arms: -30, legs: 29, headwide: 20, headlong: 25, neck: -21, forehead: 45, cheeks: 21, jaw: 47, chin: -17}},
  {hair: 'long', hat: 'flowers', top: 'cardigan', shoes: 'flats', nose: 'flat', person: 'woman', colors: {skin: '#d9a47c', hair: '#cc6c3c', hat: '#e6a3b4', top: '#4f9a99', bottom: '#4a5a86', accent: '#a9adad'}, body: {height: 19, weight: -18, muscle: 18, belly: 30, bust: 56, arms: -38, head: -17, headlong: 25, neck: 13, cheeks: -29, chin: 15}},
  {top: 'flannel', extra: 'scarf', nose: 'pointed', colors: {skin: '#7a4b2e', hair: '#cc6c3c', top: '#c4713f', bottom: '#4a5a86', accent: '#ffffff', extra: '#c4713f'}, body: {muscle: 32, shoulders: -33, belly: -10, bust: -82, legs: -18, neck: -22, brow: 13, nose: -44, cheeks: -22, jaw: -30, chin: -24}},
  {hair: 'wavy', hat: 'cowboy', top: 'jeanjacket', shoes: 'boots', nose: 'pointed', person: 'woman', colors: {skin: '#f6dccb', top: '#5a5e62', bottom: '#cdb087', shoes: '#a9adad', accent: '#a9adad'}, body: {height: -21, weight: -25, muscle: 18, shoulders: -10, belly: 49, arms: -41, headlong: -26, forehead: 31, brow: -31, nose: -10, cheeks: 55, chin: 49}},
  {hair: 'waves', top: 'long', bottom: 'cords', moves: 'old', nose: 'roman', colors: {skin: '#c08560', hair: '#a5a5a2', top: '#4f9a99', bottom: '#4a5a86', shoes: '#a9adad', accent: '#ffffff'}, body: {height: 19, weight: 10, muscle: -19, shoulders: 10, bust: 30, legs: -12, head: 10, neck: 11, forehead: 11, brow: -29, cheeks: -49, jaw: -22, chin: -42}},
  {hair: 'wavy', top: 'long', bottom: 'cords', dress: 'sundress', shoes: 'flats', person: 'woman', colors: {skin: '#593826', hair: '#9a4a2c', accent: '#a9adad'}, body: {weight: -13, muscle: 38, belly: -34, bust: 55, headlong: 22, nose: 20, cheeks: 43}},
  {hair: 'curtains', top: 'bomber', bottom: 'cords', shoes: 'boots', extra: 'scarf', nose: 'pointed', colors: {top: '#5a5e62', bottom: '#a9adad', shoes: '#5a5e62', accent: '#c0453d', extra: '#8a6546'}, body: {height: -26, weight: -10, shoulders: 15, hips: 34, arms: -18, legs: -41, head: -28, headwide: -24, neck: -14, forehead: 32, brow: -21, nose: 26, cheeks: 19, jaw: -22, chin: -32}},
  {hair: 'boxbraids', top: 'hoodie', bottom: 'pleated', shoes: 'heelboots', moves: 'spry', nose: 'hooked', person: 'woman', colors: {skin: '#9c6644', top: '#5a5e62', bottom: '#7f8a50', shoes: '#5a5e62', accent: '#ffffff'}, body: {height: -32, weight: 28, muscle: 26, shoulders: -46, belly: -37, hips: -39, legs: 20, head: -18, neck: 14, forehead: -26, brow: 36, nose: -23, jaw: 51}},
  {hair: 'crew', hat: 'cap', top: 'jeanjacket', shoes: 'boots', nose: 'hooked', colors: {skin: '#f6dccb', hair: '#a5a5a2', hat: '#dcab43', top: '#5b7da8', bottom: '#5a5e62', shoes: '#5a5e62', accent: '#a9adad'}, body: {height: 24, weight: -51, muscle: 13, bust: 15, legs: 31, headwide: -27, neck: -22, brow: 32, cheeks: 23, jaw: -27}},
  {hair: 'pony', top: 'jeanjacket', bottom: 'cargo', shoes: 'boots', nose: 'flat', person: 'woman', colors: {skin: '#c08560', top: '#5a5e62', bottom: '#4a5a86', shoes: '#cdb087', accent: '#4a5a86'}, body: {muscle: 21, shoulders: -20, hips: 17, bust: -33, arms: -40, head: -12, headwide: 28, headlong: -30, neck: 12, forehead: -14, brow: -15, nose: -18, cheeks: 21, jaw: 21, chin: -21}},
  {hat: 'flatcap', top: 'cardigan', bottom: 'slacks', shoes: 'dressshoes', nose: 'flat', colors: {skin: '#593826', hair: '#e6c67f', hat: '#c4713f', top: '#a9adad', bottom: '#5a5e62', shoes: '#8a6546', accent: '#4f9a99'}, body: {height: -53, muscle: 34, hips: -34, arms: 10, legs: 19, headwide: -23, headlong: -28, neck: 15, forehead: -26, nose: 22, cheeks: 19, jaw: 23, chin: -13}},
  {hair: 'ponylow', top: 'sweater', bottom: 'slacks', shoes: 'dressshoes', extra: 'scarf', nose: 'upturned', person: 'woman', colors: {hair: '#403c3a', top: '#efe4cb', bottom: '#a9adad', shoes: '#8a6546', accent: '#c0453d', extra: '#8a6546'}, body: {height: 47, belly: 11, hips: -13, bust: -48, legs: 11, head: 13, headwide: -26, neck: -14, forehead: -25, brow: -11, nose: -25, jaw: -54, chin: -15}},
  {hair: 'crew', bottom: 'sweatpants', colors: {skin: '#9c6644', hair: '#b48f55', top: '#4f9a99', bottom: '#a9adad', shoes: '#a9adad', accent: '#dcab43'}, body: {weight: 19, muscle: -22, shoulders: -23, belly: -14, hips: -26, bust: 11, head: -11, headlong: 14, neck: 23, forehead: 42, nose: -10, cheeks: 44, jaw: 50}},
  {hair: 'pony', bottom: 'mesh', nose: 'flat', person: 'woman', colors: {skin: '#ffe3d3', hair: '#cc6c3c', top: '#dcab43', bottom: '#c0453d', shoes: '#a9adad', accent: '#ffffff'}, body: {height: 22, shoulders: 34, hips: 11, arms: -26, head: 21, headwide: -35, neck: -19, forehead: 29, brow: 46, nose: 14, cheeks: 15, jaw: -24, chin: 44}},
  {hat: 'beanie', top: 'openshirt', bottom: 'pants', shoes: 'boots', extra: 'scarf', moves: 'old', nose: 'roman', colors: {skin: '#d9a47c', hair: '#f3f1ea', hat: '#cdb087', top: '#7f8a50', bottom: '#4a5a86', accent: '#a9adad', extra: '#5a5e62'}, body: {height: 10, weight: 19, belly: -19, hips: 43, bust: -38, arms: 22, legs: -37, headlong: -39, forehead: 23, brow: 55, cheeks: 37, jaw: -23, chin: -34}},
  {hair: 'wavy', top: 'sweater', bottom: 'cords', shoes: 'boots', extra: 'scarf', nose: 'hooked', person: 'woman', colors: {skin: '#7a4b2e', hair: '#cc6c3c', top: '#c4713f', accent: '#a9adad', extra: '#cdb087'}, body: {weight: 30, muscle: -37, shoulders: -17, bust: -83, legs: -41, head: 19, headwide: -27, headlong: 38, neck: -29, brow: -13, chin: 16}},
  {hair: 'messy', top: 'torn', bottom: 'ripped', shoes: 'boots', nose: 'hooked', colors: {hair: '#b48f55', top: '#a9adad', shoes: '#a9adad', accent: '#c4713f'}, body: {muscle: 21, shoulders: 13, hips: -29, bust: -40, arms: 24, legs: 24, head: 18, headwide: 13, neck: 18, forehead: 10, brow: -37, nose: 34, chin: -21}},
  {hair: 'messybun', hat: 'flowers', top: 'patched', bottom: 'longskirt', shoes: 'flats', moves: 'spry', nose: 'upturned', person: 'woman', colors: {skin: '#9c6644', hair: '#f3f1ea', hat: '#dcab43', top: '#a9adad', bottom: '#7f8a50', shoes: '#8a6546', accent: '#dcab43'}, body: {height: 12, muscle: -35, bust: -20, arms: -18, legs: -16, head: -10, headwide: -39, forehead: 15, nose: 47, cheeks: -16, jaw: -16}},
  {hair: 'pomp', hat: 'flatcap', top: 'coat', bottom: 'cords', shoes: 'dressshoes', extra: 'scarf', nose: 'round', colors: {skin: '#ffe3d3', hair: '#b48f55', hat: '#5a5e62', top: '#8a6546', bottom: '#5a5e62', shoes: '#5a5e62', accent: '#ffffff', extra: '#cdb087'}, body: {height: 16, weight: 27, muscle: 32, shoulders: 11, belly: 47, hips: -14, bust: 21, legs: 28, head: -29, headlong: 34, neck: -20, forehead: 38, brow: -45, cheeks: -20, chin: 32}},
  {hair: 'longbangs', top: 'blazer', bottom: 'cords', shoes: 'dressshoes', nose: 'button', person: 'woman', colors: {skin: '#d9a47c', hair: '#b48f55', top: '#cdb087', bottom: '#8a6546', shoes: '#5a5e62', accent: '#8a6546'}, body: {height: -20, muscle: 10, shoulders: 13, belly: -29, bust: -14, arms: 13, legs: -39, headwide: -32, headlong: -13, forehead: -12, brow: -19, nose: 16, cheeks: -38, jaw: 17, chin: -27}},
  {hair: 'curtains', top: 'camp', bottom: 'pants', colors: {skin: '#7a4b2e', top: '#8dbbdc', bottom: '#cdb087', shoes: '#8a6546', accent: '#ffffff'}, body: {height: 55, weight: -27, shoulders: -26, belly: -19, hips: 32, bust: 86, headlong: 49, neck: -17, forehead: -28, brow: -17, cheeks: -16, jaw: -23}},
  {hair: 'wavy', top: 'cardigan', bottom: 'midi', shoes: 'flats', nose: 'upturned', person: 'woman', colors: {skin: '#f6dccb', hair: '#cc6c3c', top: '#e6a3b4', shoes: '#a9adad', accent: '#a9adad'}, body: {height: -11, weight: 19, belly: -15, hips: 42, bust: 43, arms: 44, head: 26, headlong: -30, neck: 25, forehead: -27, nose: 11, jaw: 33, chin: -14}},
  {hair: 'curtains', top: 'jeanjacket', shoes: 'boots', nose: 'pointed', colors: {skin: '#c08560', hair: '#e6c67f', top: '#4a5a86', bottom: '#7f8a50', shoes: '#8a6546', accent: '#a9adad'}, body: {shoulders: 17, belly: 42, hips: -23, bust: -41, arms: -24, legs: 15, head: -22, headwide: -12, headlong: -34, neck: 31, forehead: 11, brow: 28, nose: -37, jaw: -32, chin: -34}},
  {hair: 'messybun', top: 'sweater', shoes: 'boots', nose: 'upturned', person: 'woman', colors: {skin: '#593826', hair: '#9a4a2c', top: '#7f8a50', bottom: '#7f8a50', shoes: '#8a6546', accent: '#ffffff'}, body: {height: -36, weight: -45, hips: 10, bust: 44, legs: 32, head: -13, headlong: -20, neck: -16, forehead: -15, brow: 58, cheeks: 35, jaw: -48, chin: 33}},
  {hair: 'curtains', top: 'openshirt', bottom: 'shorts', moves: 'old', nose: 'pointed', colors: {skin: '#d9a47c', hair: '#a5a5a2', top: '#e6a3b4', bottom: '#4a5a86', shoes: '#a9adad', accent: '#a9adad'}, body: {weight: -13, muscle: -23, shoulders: 18, belly: -17, bust: -68, arms: 12, legs: 31, headwide: 32, neck: 18, forehead: -32, brow: 36, nose: 36, jaw: 18, chin: -51}},
  {hair: 'wavy', top: 'openshirt', bottom: 'pants', nose: 'upturned', person: 'woman', colors: {skin: '#7a4b2e', top: '#ffffff', bottom: '#cdb087', shoes: '#8a6546'}, body: {height: 40, hips: 19, legs: -27, headwide: -43, headlong: -29, forehead: 20, brow: -48, nose: 38, cheeks: 26, chin: 11}},
  {hair: 'undercut', hat: 'capback', top: 'flannel', bottom: 'baggy', shoes: 'boots', extra: 'scarf', nose: 'upturned', colors: {skin: '#f6dccb', hair: '#403c3a', hat: '#7f8a50', top: '#4c7a5a', bottom: '#5a5e62', shoes: '#5a5e62', accent: '#dcab43', extra: '#cdb087'}, body: {height: -15, weight: -19, muscle: -33, shoulders: 11, belly: -14, hips: 41, bust: 10, arms: 28, legs: 32, head: -17, headwide: 10, neck: 19, forehead: -29, nose: 18, cheeks: 10, jaw: 28}},
  {hair: 'boxbraids', hat: 'capback', top: 'flannel', bottom: 'cargo', shoes: 'hightops', moves: 'spry', nose: 'round', person: 'woman', colors: {skin: '#c08560', hair: '#a5a5a2', hat: '#efe4cb', top: '#5a5e62', shoes: '#c0453d', accent: '#ffffff'}, body: {weight: -49, muscle: -17, belly: 12, hips: 10, bust: 68, arms: 15, legs: -14, head: -24, headlong: -11, brow: -10, nose: -31, cheeks: 46, jaw: -12, chin: -36}},
  {hair: 'hightop', hat: 'cap', top: 'jeanjacket', bottom: 'cargo', shoes: 'boots', nose: 'button', colors: {skin: '#593826', hair: '#cc6c3c', hat: '#ffffff', top: '#5b7da8', bottom: '#cdb087', shoes: '#cdb087', accent: '#ffffff'}, body: {height: 15, weight: -32, muscle: -12, belly: -10, hips: 20, bust: 78, arms: -15, legs: -12, neck: -10, cheeks: 24, jaw: -29}},
  {hair: 'pony', top: 'long', shoes: 'boots', nose: 'button', person: 'woman', colors: {hair: '#b48f55', top: '#a9adad', bottom: '#5a5e62', shoes: '#5a5e62', accent: '#5a5e62'}, body: {weight: -10, muscle: 12, shoulders: -34, hips: 30, bust: -53, arms: -21, neck: 26, brow: -13, cheeks: -18, jaw: -28, chin: -19}},
  {hair: 'flat', top: 'waistcoat', bottom: 'slacks', shoes: 'dressshoes', extra: 'scarf', nose: 'pointed', colors: {skin: '#9c6644', hair: '#b48f55', top: '#efe4cb', bottom: '#4a5a86', shoes: '#5a5e62', accent: '#4a5a86', extra: '#dcab43'}, body: {height: -20, weight: -36, muscle: -11, shoulders: -17, belly: -26, arms: 12, legs: -17, head: 16, headwide: 31, headlong: -30, forehead: 27, nose: 18, cheeks: 43, chin: -36}},
  {hair: 'halfup', top: 'sweater', bottom: 'cords', shoes: 'dressshoes', person: 'woman', colors: {skin: '#ffe3d3', hair: '#9a4a2c', top: '#ffffff', bottom: '#5a5e62', shoes: '#5a5e62', accent: '#4f9a99'}, body: {height: -38, weight: 46, muscle: -38, shoulders: 38, belly: 27, hips: -12, legs: 26, headlong: -40, forehead: 24, nose: 25, cheeks: -35, jaw: 47, chin: 27}},
  {hair: 'buzz', hat: 'cap', top: 'track', bottom: 'trackpants', colors: {skin: '#c08560', hair: '#f3f1ea', hat: '#ffffff', top: '#4f9a99', bottom: '#4f9a99', accent: '#c0453d'}, body: {height: -22, weight: -39, shoulders: 11, belly: 16, hips: -10, arms: 34, legs: -13, headlong: -17, neck: 26, forehead: 42, brow: -13, cheeks: -34, chin: 16}},
  {hair: 'bubble', hat: 'band', bottom: 'yoga', person: 'woman', colors: {skin: '#593826', hair: '#e6c67f', hat: '#ffffff', top: '#4f9a99', bottom: '#5a5e62', shoes: '#c0453d', accent: '#c0453d'}, body: {height: -27, muscle: 48, hips: -12, arms: 21, head: -18, headwide: 31, neck: -19, forehead: 22, brow: 18, cheeks: 20, jaw: -41, chin: 24}},
  {hair: 'curls', hat: 'cowboy', top: 'flannel', shoes: 'boots', moves: 'old', colors: {hair: '#f3f1ea', hat: '#cdb087', top: '#c4713f', shoes: '#8a6546', accent: '#ffffff'}, body: {height: -43, weight: 17, shoulders: -20, belly: 14, hips: -15, bust: -70, arms: 26, legs: -13, head: 10, headwide: 22, headlong: -27, forehead: -43, brow: -10, jaw: -23, chin: 10}},
  {hair: 'messybun', hat: 'cowboy', top: 'flannel', shoes: 'boots', nose: 'hooked', person: 'woman', colors: {skin: '#9c6644', hair: '#f3f1ea', hat: '#c0453d', top: '#7f8a50', bottom: '#cdb087'}, body: {height: -42, weight: 44, belly: -15, hips: 43, bust: -27, arms: -22, legs: 14, head: -30, headwide: 35, headlong: -38, forehead: 11, brow: 27, cheeks: -22, jaw: 22, chin: 21}},
  {hair: 'overgrown', top: 'torn', bottom: 'ripped', shoes: 'boots', nose: 'button', colors: {skin: '#ffe3d3', hair: '#9a4a2c', top: '#a9adad', bottom: '#a9adad', shoes: '#a9adad', accent: '#c4713f'}, body: {height: -20, weight: -32, muscle: 13, shoulders: 22, hips: -22, legs: 18, head: 13, headwide: 11, headlong: -22, forehead: 23, brow: -10, nose: -27, cheeks: 45}},
  {hair: 'messybun', top: 'long', bottom: 'baggy', shoes: 'boots', moves: 'spry', person: 'woman', colors: {skin: '#d9a47c', hair: '#a5a5a2', top: '#a9adad', shoes: '#8a6546', accent: '#dcab43'}, body: {weight: -10, shoulders: -16, belly: -19, bust: -81, legs: 36, neck: -33, forehead: 51, brow: -11, cheeks: -22, jaw: -23, chin: 31}},
  {hair: 'slick', top: 'trench', bottom: 'slacks', shoes: 'dressshoes', nose: 'button', colors: {skin: '#7a4b2e', hair: '#a5a5a2', top: '#4a5a86', bottom: '#8a6546', shoes: '#8a6546', accent: '#ffffff'}, body: {height: 25, weight: -45, shoulders: 18, belly: 65, hips: -39, bust: -38, arms: -16, head: -12, neck: 27, forehead: -12, brow: 11, nose: 42, cheeks: -34, jaw: 13, chin: 24}},
  {hair: 'glamour', hat: 'beret', top: 'coat', bottom: 'slacks', shoes: 'heelboots', nose: 'upturned', person: 'woman', colors: {skin: '#f6dccb', hair: '#a5a5a2', hat: '#8a6546', top: '#8a6546', bottom: '#efe4cb', shoes: '#5a5e62', accent: '#dcab43'}, body: {muscle: -10, shoulders: 36, belly: 39, hips: -42, bust: -67, arms: -35, legs: -34, head: 25, neck: -41, nose: 21, cheeks: -43, jaw: -32}},
];
const shopOf = id => SHOPS.find(s => s.id === id);
const $ = id => document.getElementById(id), DAY = DAY_LEN + NIGHT_LEN;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], dow = d => (((d - 1) % 7) + 7) % 7;
const TIER = ['Stranger', 'Acquaintance', 'Friend', 'Close friend'];
const CLEAN = 3, MANY = 12, ALONE = 96, VANISH = 72, KNOW = 3, TALK = 3, KEPT = 4, OFFMISS = 3, QUIET = 14, SLIP = .1;
const rnd01 = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const some = (l, ...a) => l[Math.floor(rnd01(...a) * l.length)], mixed = (l, ...a) => l.map(v => [rnd01(...a, v), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const at = (d, h) => (d - 1) * DAY + (h - 6) * 60, today = () => dayOf(S.clock), hourOf = t => (((t / 60 + 6) % 24) + 24) % 24;
const clock = h => `${Math.floor(h) % 12 || 12}${h % 1 ? ':30' : ''} ${h % 24 < 12 ? 'AM' : 'PM'}`;
const nameOf = id => OUT[id] ? OUT[id][0] : (shopOf(id) || {name: 'Nowhere in particular'}).name, streetOf = a => PLACES[a] || '';
const BEDS = HOMES1.flatMap(h => Array.from({length: h[4]}, () => h));
const sort = id => (shopOf(id) || {}).sort, REGS = [...SHOPS.filter(s => !s.shut && ['diner', 'games', 'bar', 'library', 'bookstore', 'gym', 'icecream', 'museum', 'brewery', 'cigars'].includes(s.sort)).map(s => s.id), ...Object.keys(OUT)];
const LATE = ['diner', 'bar', 'hotel', 'corner', 'gas', 'theater', 'icecream', 'police', 'fire', 'ems'], NIGHTS = ['bread', 'hotel', 'ems', 'police', 'fire', 'warehouse'];
const RESIDENTS = !on ? [] : (() => {
    const jobs = mixed(SHOPS.filter(s => !s.none).map(s => s.id), 'jobs');
    const beds = mixed(BEDS.map((_, i) => i), 'beds'), names = new Set(), tops = ['#4f9a99', '#c4713f', '#8dbbdc', '#7d5a8c', '#6b8f71', '#b5545a', '#d9b45b', '#4a5a86'], hairs = ['#3b2a20', '#9a4a2c', '#5a4632', '#c9a06a', '#1f1b1a', '#a5a5a2'];
    return Array.from({length: COUNT}, (_, i) => {
      const c0 = CROWD[i % CROWD.length], c = i < CROWD.length ? c0 : {...c0, colors: {...c0.colors, top: some(tops, 'top', i), hair: some(hairs, 'hair', i)}}, sex = (c.person || 'man') === 'woman' ? 'f' : 'm';
      let name = ''; for (let k = 0; !name || names.has(name) && k < 40; k++) name = some(NAMES[sex], 'name', i, k); names.add(name);
      const home = BEDS[beds[i % beds.length]], old = c.moves === 'old', work = old ? null : jobs[i % jobs.length] || null;
      const k = rnd01('shift', i), from = NIGHTS.includes(sort(work)) && k < .35 ? 22 : LATE.includes(sort(work)) && k < .7 ? 14 : some([7, 8, 8, 9], 'from', i);
      const off = some([[5, 6], [5, 6], [6, 0], [1, 2], [2, 3]], 'off', i), days = [0, 1, 2, 3, 4, 5, 6].filter(d => !off.includes(d));
      const reg = some(REGS, 'reg', i), rdays = mixed([0, 1, 2, 3, 4, 5, 6], 'rdays', i).slice(0, 3);
      const b = person(c);
      const r = {id: i, name, b, home, work, from, days, reg, rdays, rh: some([10, 11, 13, 14, 16], 'rh', i), errand: Math.floor(rnd01('errand', i) * 7), church: rnd01('church', i) < .35, old, walks: rnd01('walks', i) < .5, start: 0, week: {}, path: [], stop: null, near: 0, nearDay: 0};
      b.r = r; return r;
    }).concat(KNOWN);
  })();
const P = r => T.people[r.id] || (T.people[r.id] = {tier: r.start, days: [], seen: [], kept: 0, miss: 0}), tier = r => (T.people[r.id] || {tier: r.start}).tier;
const known = () => RESIDENTS.filter(r => tier(r) > 0).sort((a, b) => tier(b) - tier(a) || a.id - b.id), friends = n => RESIDENTS.filter(r => tier(r) >= n && !((T.people[r.id] || {}).quiet > today()));
function sched(r, w) {
    if (r.week[w]) return r.week[w];
    const l = [], work = r.work && r.days.includes(w), late = r.from >= 12, free = h => !l.some(b => h < b[1] && h + 1 > b[0]);
    if (work) l.push([r.from, r.from + 8, 'work', r.work]);
    if (w === 6 && r.church && free(10)) SHOPS.some(s => s.sort === 'church') && l.push([10, 11.5, 'church', SHOPS.find(s => s.sort === 'church').id]);
    if (r.rdays.includes(w)) { let h = work ? late ? 10.5 : r.from + 8.5 : r.rh; if (!free(h)) h += 2; l.push([h, h + 2, 'reg', r.reg]); }
    if (w === r.errand) { const h = work ? late ? 9 : 19.5 : r.rh + 3; if (free(h)) SHOPS.some(s => s.sort === 'grocery') && l.push([h, h + 1, 'errand', SHOPS.find(s => s.sort === 'grocery').id]); }
    if (r.walks || !work) { const h = work && !late ? 19 : [8.5, 9.5, 15][(r.id + w) % 3]; if (free(h) && free(h + .5)) l.push([h, h + 1.5, 'walk', rnd01('where', r.id, w) < .5 && player.area !== 'room' ? player.area : r.home[1]]); }
    for (const h of work ? late ? [] : [18.5] : [12, 18]) if (rnd01('out', r.id, w, h) < (work ? .35 : .7) && free(h) && free(h + 1)) l.push([h, h + 2, 'out', some(REGS, 'go', r.id, w, h)]);
    return r.week[w] = l.sort((a, b) => a[0] - b[0]);
  }
const DO = {work: 'at work', reg: 'a regular there', out: 'out for a while', errand: 'shopping', church: 'at church', walk: 'out for a walk', home: 'at home', plan: 'waiting for you'};
function spot(r, kind, id) {
    const j = rnd01('spot', r.id, id) - .5, k = rnd01('deep', r.id, id);
    if (kind === 'home') { const h = r.home; return {area: h[1], x: h[2], z: h[3], gone: !h[5]}; }
    if (kind === 'walk') { const a = id, A = AREAS[a]; return {area: a, x: Math.max(A.xmin + 6, Math.min(A.xmax - 6, (a === r.home[1] ? r.home[2] : (A.xmin + A.xmax) / 2) + j * (a === r.home[1] ? 30 : 110))), z: LANE(a), roam: true}; }
    if (OUT[id]) { const [, area, x, z] = OUT[id]; return {area, x: x + j * 9, z: z + k * 2.4}; }
    const s = shopOf(id); if (!s) return spot(r, 'home', 'home'); if (s.shut) return {area: s.area, x: s.cx, z: s.front - .4 * s.f, gone: true}; return {area: s.area, x: s.cx + Math.sign(j || 1) * (1.3 + Math.abs(j) * 2 * Math.max(0, Math.min(9, (s.x1 - s.x0) / 2) - 2.4)), z: s.front + (1.2 + k * 1.5) * s.f, door: [s.cx, s.front, s.f]};
  }
const planFor = (r, t = S.clock) => T.plans.find(p => p.who === r.id && p.state === 'yes' && t >= at(p.day, p.h) - 30 && t < at(p.day, p.h) + 120);
function stopNow(r, t = S.clock) {
    const p = planFor(r, t); if (p) { return {kind: 'plan', id: p.place, key: 'plan' + p.id, ...MEETAT(p), plan: p}; }
    const h = hourOf(t), w = dow(dayOf(t)), b = sched(r, w).find(b => h >= b[0] && h < b[1]) || sched(r, (w + 6) % 7).find(b => h + 24 >= b[0] && h + 24 < b[1]), kind = b ? b[2] : 'home', id = b ? b[3] : 'home';
    return {kind, id, key: kind + id, ...spot(r, kind, id)};
  }
const placeName = s => s.kind === 'home' ? 'home' : s.kind === 'walk' ? streetOf(s.area) : s.kind === 'plan' ? s.id === 'home' ? 'your house' : nameOf(s.id) : nameOf(s.id);
const near = (l, x, z) => l.reduce((m, p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); return d < m[1] ? [i, d] : m; }, [0, 1e9])[0];
const doorway = (d, out) => out ? [[d[0], d[1] + d[2]], [d[0], d[1] - d[2]]] : [[d[0], d[1] - d[2]], [d[0], d[1] + d[2]]];
function route(r, to) {
    const b = r.b, d0 = r.stop && r.stop.door && b.area === r.stop.area && (b.z - r.stop.door[1]) * r.stop.door[2] > 0 ? r.stop.door : null, d1 = to.door, a = d0 || [b.x, b.z], e = d1 || [to.x, to.z];
    if (d0 && d1 && d0[0] === d1[0]) return [[to.x, to.z]];
    return [...(d0 ? doorway(d0, true) : []), ...along(b.area, a, e), ...(d1 ? doorway(d1) : []), [to.x, to.z]];
  }
const EYE = 22, seen = b => b.area === player.area && Math.abs(b.x - player.x) < EYE && Math.abs(b.z - player.z) < 34;
function there(r) { const s = r.stop, b = r.b; r.path = []; Object.assign(b, {area: s.gone ? 'none' : s.area, x: s.x, z: s.z, y: 0, vy: 0, moving: false, state: 'wait', timer: 1 + rnd() * 3, ghost: !!s.gone}); if (!s.gone) resolve(b); }
function set(r, s, now) {
    const b = r.b, was = r.stop, vis = b.area !== 'none' && seen(b), same = b.area === s.area;
    if (now || !was) { r.stop = s; return there(r); }
    if (b.area === 'none' && was.gone && was.area === player.area && Math.hypot(was.x - player.x, was.z - player.z) < EYE) { Object.assign(b, {area: was.area, x: was.x, z: was.z}); if (was.area === s.area) { r.path = route(r, s); r.stop = s; b.ghost = true; return; } return leaveTo(r, s); }
    if (same && b.area === player.area) { r.path = route(r, s); r.stop = s; b.ghost = true; return; }
    if (vis) return leaveTo(r, s);
    r.stop = s; if (s.area !== player.area || Math.abs(s.x - player.x) > EYE) return there(r);
    const A = AREAS[s.area], x = Math.max(A.xmin + 1, Math.min(A.xmax - 1, player.x + (s.x >= player.x ? 1 : -1) * (EYE + 3))), z = LANE(s.area);
    Object.assign(b, {area: s.area, x, z, y: 0, ghost: true}); r.path = route(r, s);
  }
function leaveTo(r, s) {
    const b = r.b, A = AREAS[b.area], x = Math.max(A.xmin + .5, Math.min(A.xmax - .5, player.x + (b.x >= player.x ? 1 : -1) * (EYE + 6))), was = r.stop, to = {area: b.area, x, z: LANE(b.area)};
    r.path = route(r, to).slice(0, -1); r.stop = {...s, via: was && was.area}; r.go = true; b.ghost = true;
  }
const idle = (r, b) => { b.moving = b.running = false; if (b.x !== r.lx || b.z !== r.lz) { resolve(b); r.lx = b.x; r.lz = b.z; } };
function move(r, dt) {
    const b = r.b; if (b.area === 'none') return; if (S.menu === 'ask' && S.anchor === b) return idle(r, b);
    if (r.go && (!seen(b) || !r.path.length)) { r.go = false; return there(r); }
    if (b.area !== player.area) return;
    if (!r.path.length) {
      idle(r, b); const s = r.stop; if (!s.roam) return; b.timer -= dt; if (b.timer > 0) return; b.timer = 3 + rnd() * 6;
      r.path = [[Math.max(AREAS[b.area].xmin + 4, Math.min(AREAS[b.area].xmax - 4, b.x + (rnd() - .5) * 30)), LANE(b.area) + rnd() * .8]]; b.ghost = true; return;
    }
    const [x, z] = r.path[0], dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz), v = paceOf(b);
    if (d < Math.max(.15, v * dt)) { b.x = x; b.z = z; r.path.shift(); if (!r.path.length && !r.go) { if (r.stop.gone) there(r); else { b.ghost = false; resolve(b); } } return; }
    walkStep(b, dx / d * v, dz / d * v, dt);
  }
const PLACES1 = SHOPS.filter(s => s.job).map(s => s.id), theirDays = id => mixed([0, 1, 2, 3, 4, 5, 6], 'needs', id).slice(0, 3).sort((a, b) => a - b);
const cleanKey = (L, opt) => L.id + (opt && opt.grade != null ? '.' + opt.grade : ''), cleanOf = (L, opt) => T.clean[cleanKey(L, opt)] || {n: 0, pay: 0, h: 0};
function shift(L, job, opt, J, h) {
    if (!on || !J.steps || J.dead) return; const id = placeOf(job); T.worked[id] = (T.worked[id] || 0) + 1;
    if (!J.mistakes) { const k = cleanKey(L, opt), c = cleanOf(L, opt); T.clean[k] = {n: c.n + 1, pay: c.pay + J.paid, h: c.h + h}; if (c.n + 1 === CLEAN) Net.note('You know this job now. Next time you can let the shift go by.'); }
    for (const r of RESIDENTS) if (r.work === id && !tier(r)) { P(r).tier = 1; Net.note(`You worked with ${r.name}. You know each other now.`); } save();
  }
const slips = () => { const t = Life.level(), s = Life.strain(), lo = t > 1 || s > 2 ? 2 : t || s ? 1 : 0; return [lo, lo + 1]; };
function offer(L, opt, job, work) {
    const c = cleanOf(L, opt), h = c.h / c.n, p = Math.round(c.pay / c.n), [lo, hi] = slips();
    Game.ask(`You know this job. ${Math.round(h * 10) / 10} hours, about $${p}.\nLet it go by and you'd make ${lo} to ${hi} mistakes, the way you feel now.`, [['Work it myself', work], ['Let the shift go by', () => pass(L, opt, job, h, p)], ['Back', Game.close]]);
  }
function pass(L, opt, job, h, p, roll = Math.random()) {
    const [lo, hi] = slips(), n = roll < .5 ? lo : hi, pay = Math.round(p * (1 - SLIP * n)), id = placeOf(job); Game.close(); player.sit = null;
    for (let i = 0; i < n; i++) Life.hit('redo'); Life.rest(h, () => Life.tire(h * Life.work(L), 'work')); Game.wallet.add(pay); T.worked[id] = (T.worked[id] || 0) + 1; save();
    if (S.menu) return; S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = player; Game.ask(`The shift is over. It's ${Jobs.timeOfDay()}.\nMistakes: ${n}\nPay: $${pay}`, [['OK', Game.close]]);
  }
const ACTS = WHAT({diner: {say: 'get dinner at the Diner', did: 'Dinner', cost: 18, hrs: 1, at: [18, 19], eat: ['Dinner', 18, 45, 0, 4]}, games: {say: 'play a board game at the Game Store', did: 'A board game', cost: 8, hrs: 2, at: [14, 19]}, icecream: {say: 'get ice cream', did: 'Ice cream', cost: 6, hrs: 1, at: [14, 16], eat: ['Ice cream', 6, 15, 0, 1]},
    zoo: {say: 'walk around the zoo', did: 'The zoo', cost: 15, hrs: 2, at: [11, 14]}, museum: {say: 'see the museum', did: 'The museum', cost: 12, hrs: 2, at: [13, 15]}, park: {say: 'walk in the park', did: 'A walk in the park', cost: 0, hrs: 1, at: [11, 17]}, lake: {say: 'sit by the lake', did: 'The lake', cost: 0, hrs: 2, at: [12, 15]},
    home: {say: 'have me over? I\'ll cook', did: 'Dinner at your house', cost: 0, hrs: 1, at: [18], eat: ['Dinner', 0, 45, 0, 4]}, need: {did: 'Sitting together', cost: 0, hrs: 1, at: [19]}});
const when = p => { const n = p.day - today(); return `${n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'on ' + DAYS[dow(p.day)]}, ${clock(p.h)}`; };
const msg = (who, text, plan) => { T.msgs.push({day: today(), t: S.clock, who, text, plan: plan ? plan.id : 0, new: true}); T.msgs = T.msgs.slice(-40); save(); badge(); };
const busy = d => T.plans.some(p => p.day === d && ['asked', 'yes'].includes(p.state)), nameId = i => (byId(i) || {name: 'Somebody'}).name;
function plan(r, act, day, h, state, more = {}) { const p = {id: T.next++, who: r.id, act, place: SPOT(act), day, h, state, ...more}; T.plans.push(p); T.plans = T.plans.filter(q => q.day > today() - 35); save(); return p; }
function invite(r, day, act) {
    act = act || some(Object.keys(ACTS).filter(k => k !== 'need' && (k !== 'home' || tier(r) > 2)), Math.random()); const A = ACTS[act], h = A.at.find(h => at(day, h) > S.clock + 60); if (h == null) return null;
    const p = plan(r, act, day, h, 'asked'); msg(r.id, `Want to ${act === 'home' ? `${A.say}. ${cap(when(p))}.` : `${A.say} ${when(p)}?`}`, p); Net.note(`A message from ${r.name}.`); return p;
  }
const cap = s => s[0].toUpperCase() + s.slice(1);
function answer(p, a) {
    if (p.state !== 'asked') return; if (at(p.day, p.h) < S.clock) { p.state = 'gone'; return save(); }
    if (a === 'no') { p.state = 'no'; msg(p.who, p.act === 'need' ? 'Okay. I understand.' : 'No problem. Another time.'); }
    else { if (a === 'short') { p.act = p.place = 'home'; } p.state = 'yes'; msg(p.who, a === 'short' ? `Then I'll come to you and cook. ${cap(when(p))}.` : p.act === 'need' ? 'Thank you.' : p.act === 'home' ? 'I\'ll bring everything.' : 'Great. See you there.'); }
    save();
  }
function newDay(d) {
    const w = dow(d), roll = k => Math.random() < k, fr = mixed(friends(2).map(r => r.id), d, T.next).map(byId), close = fr.filter(r => tier(r) > 2), just = fr.filter(r => tier(r) === 2);
    if (w >= 2 && w <= 4 && fr.length) for (const e of [5, 6]) { const day = d + e - w; if (!busy(day) && (roll(.35) || (w === 4 && e === 5))) invite(some(just.length && roll(.7) ? just : fr, d, e), day); }
    if (w < 5) { if (close.length && !busy(d) && roll(.4)) invite(close[0], d); else if (just.length && !busy(d + 1) && w < 4 && roll(.12)) invite(just[0], d + 1); }
    if (close.length && !busy(d) && roll(.06)) { const r = close[close.length - 1], p = plan(r, 'need', d, 19, 'asked'); msg(r.id, 'Rough day. Could you come sit with me for a while? ' + OUT.park[0] + ', 7 PM.', p); Net.note(`A message from ${r.name}.`); }
    const now = T.plans.filter(p => p.day === d && p.state === 'yes'); if (now.length) Net.note(`Today, ${clock(now[0].h)}: ${ACTS[now[0].act].did.toLowerCase()} with ${nameId(now[0].who)}.`);
    save();
  }
function passed() {
    for (const p of T.plans) { const t = at(p.day, p.h);
      if (p.state === 'asked' && S.clock > t) p.state = 'gone';
      if (p.state === 'yes' && S.clock > t + 120) {
        p.state = 'missed'; const r = byId(p.who), q = P(r); if (p.soft) { msg(p.who, 'I came by. You weren\'t home. Call me.'); continue; } q.miss++; q.due = p.day;
        if (q.miss >= OFFMISS) { q.miss = 0; q.quiet = today() + QUIET; msg(p.who, 'I\'ll stop asking for a while. Call me when you\'re up for it.'); } else msg(p.who, p.act === 'need' ? 'I waited. I could have used you there.' : 'I waited a while. Is everything okay?');
      }
    }
    if (S.clock - T.last > VANISH * 60 && !(T.came > today() - 3)) { const r = friends(3)[0], d = hourOf(S.clock) < 17 ? today() : today() + 1; if (r && !busy(d)) { T.came = today(); plan(r, 'home', d, 18, 'yes', {soft: true}); msg(r.id, `I haven't heard from you. I'm coming by ${d === today() ? 'today' : 'tomorrow'} at 6 PM. I'll bring food.`); Net.note(`A message from ${r.name}.`); } }
  }
function time() { T.last = S.clock; Life.drop(Life.WHY.alone); save(); }
const lonely = () => on && S.clock - T.last >= ALONE * 60;
const say = (r, q, btns) => { S.menu = 'ask'; S.jx = S.jy = 0; S.anchor = r.b; Game.ask(`${tier(r) ? r.name : 'Somebody you don\'t know'}\n${q}`, btns); };
const SMALL = ['Nice to see you.', 'Have you been out to the lake yet?', 'It\'s quiet today.', 'They were hiring at three places this morning.', 'I walk the trail when I can.'].filter(TRUE);
const REPLY = [[/bill|money|pay/i, 'Money\'s hard. If you\'re ever short, I\'ll come over and cook. That costs nothing.'], [/alone/i, 'I\'m glad you\'re here, then.'], [/work|job|mistake/i, 'Everybody has that day. Get some sleep before you go back.'], [/sleep|caffeine/i, 'Go home early tonight. It can wait.'], [/hurt|hospital|weight|sick/i, 'Take it slow. Call me if you need a ride.'], [/car/i, 'I can drive you, if you need to get somewhere.']];
function meet(b) {
    const r = b.r, n = tier(r), s = r.stop, q = planFor(r); b.face = player.x > b.x ? 1 : -1; player.face = -b.face; try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
    if (q) return hang(r, q);
    if (n && P(r).due) { const d = P(r).due; delete P(r).due; save(); return say(r, `I waited for you ${DAYS[dow(d)]}.`, [['I\'m sorry', () => hello(r, 'It\'s all right. Next time.')], ['Something came up', () => hello(r, 'Okay. Tell me next time.')]]); }
    if (!n) return say(r, s && s.kind === 'work' ? 'Hello. I\'m working.' : s && s.kind === 'reg' ? 'Hello. I\'m here all the time.' : 'Hello.', [['Bye', Game.close]]);
    hello(r);
  }
function hello(r, t) {
    const n = tier(r);
    say(r, t || r.says || 'Hey.', [['Talk', () => talk(r)], ...(n > 1 ? [['Do something together', () => together(r)]] : []), ['Bye', Game.close]]);
  }
function talk(r) {
    const n = tier(r), q = P(r), d = today(), fresh = !q.days.includes(d), small = SMALL[(r.id + d) % SMALL.length]; if (fresh) q.days = q.days.concat(d).slice(-6); q.quiet = 0; save();
    if (n < 2) { if (q.days.length >= TALK) { q.tier = 2; save(); time(); return say(r, `${small}\nYou should come out with us sometime.`, [['Sure', () => { Game.close(); Net.note(`${r.name} is a friend now.`); }]]); } return say(r, small, [['Bye', Game.close]]); }
    if (!fresh) return say(r, small, [['Bye', Game.close]]);
    const probs = Life.problems().slice(0, 3).map(p => p[0]), tell = t => [t, () => { time(); Life.healthy(n > 2 ? 15 : 10); say(r, (REPLY.find(([k]) => k.test(t)) || [0, 'That\'s a lot. Thanks for telling me.'])[1], [['Thanks', Game.close]]); }];
    const fine = () => { time(); Life.healthy(5); if (n > 2 && probs.length && Life.L.stress >= 30) return say(r, 'You don\'t look fine. You can tell me.', [...probs.map(tell), ['I\'d rather not', () => say(r, 'Okay. I\'m around.', [['Bye', Game.close]])]]); say(r, small, [['Bye', Game.close]]); };
    say(r, 'How are you doing?', [...probs.map(tell), ['Fine', fine], ['Not now', () => say(r, 'Okay.', [['Bye', Game.close]])]]);
  }
function together(r) {
    const n = tier(r), d0 = today(), d = Array.from({length: 7}, (_, i) => d0 + i).find(d => (n > 2 || dow(d) > 4) && !busy(d) && Object.values(ACTS).some(a => a.at.some(h => at(d, h) > S.clock + 60)));
    if (!d) return say(r, 'This week is full. Ask me again in a few days.', [['OK', Game.close]]);
    const l = mixed(Object.keys(ACTS).filter(k => k !== 'need' && ACTS[k].at.some(h => at(d, h) > S.clock + 60)), d, r.id).slice(0, 4);
    say(r, `Sure. What about ${d === d0 ? 'today' : d === d0 + 1 ? 'tomorrow' : DAYS[dow(d)]}?`, [...l.map(k => [`${ACTS[k].did}${ACTS[k].cost ? `, $${ACTS[k].cost}` : ', free'}`, () => { const p = plan(r, k, d, ACTS[k].at.find(h => at(d, h) > S.clock + 60), 'yes'); say(r, `Okay. ${cap(when(p))}.`, [['See you then', Game.close]]); }]), ['Never mind', Game.close]]);
  }
function hang(r, p) {
    const A = ACTS[p.act], went = free => {
      p.state = 'done'; const q = P(r); q.miss = 0; q.kept++; q.quiet = 0; delete q.due; Life.rest(free ? 1 : A.hrs, () => { if (A.eat && !free) Life.eat(A.eat); }); time(); Life.healthy(p.act === 'need' ? 8 : free ? 12 : 18); const up = q.tier === 2 && q.kept >= KEPT; if (up) q.tier = 3; save();
      if (S.menu) return; say(r, p.act === 'need' ? 'Thanks for coming. I mean it.' : up ? 'I had a good time. You can always call me, you know.' : 'I had a good time. Let\'s do it again.', [['Bye', () => { Game.close(); if (up) Net.note(`${r.name} is a close friend now.`); }]]);
    }, late = S.clock > at(p.day, p.h) + 45, hi = late ? 'I was about to go. Come on.' : 'There you are.';
    if (!A.cost) return say(r, p.act === 'need' ? 'You came.' : hi, [[p.act === 'need' ? 'Sit down with them' : `${A.did}, ${A.hrs} hour${A.hrs > 1 ? 's' : ''}`, () => went()], ['In a minute', Game.close]]);
    say(r, hi, [[`${A.did}, $${A.cost}`, () => Game.checkout(A.did, A.cost, () => went(), () => hang(r, p))], ['I\'m short this week', () => say(r, 'Then we\'ll walk. That\'s free.', [['Walk, 1 hour', () => went(true)]])], ['In a minute', Game.close]]);
  }
function visit() { if (!on) return; for (const p of T.plans) if (['yes', 'asked'].includes(p.state) && S.clock > at(p.day, p.h)) p.state = 'gone'; const r = friends(3)[0]; if (r) { time(); Life.healthy(8); msg(r.id, 'I sat with you at the hospital. You were asleep most of it. Rest up.'); } T.day = today(); save(); }
const MINS = 20;
function regular(min) {
    if (S.menu === 'phone' || Jobs.J.on || S.menu === 'hospital') return; const d = today();
    for (const r of RESIDENTS) {
      const s = r.stop, b = r.b; if (r.nearDay !== d) { r.near = 0; r.nearDay = d; } if (!s || s.kind !== 'reg' || tier(r) || r.near < 0 || r.path.length || b.area !== player.area) continue;
      const h = shopOf(s.id); if (!(OUT[s.id] ? Math.hypot(b.x - player.x, b.z - player.z) < 14 : h && inside(h))) continue;
      if ((r.near += min) < MINS) continue; r.near = -1; const q = P(r); if (q.seen.includes(d)) continue; q.seen.push(d);
      if (q.seen.length >= KNOW) { q.tier = 1; Net.note(`You see ${r.name} here all the time. You know each other now.`); } else Net.note(`Somebody is a regular here too. Day ${q.seen.length} of ${KNOW}.`); save();
    }
  }
let lastT = null, lastA = null, turnI = 0, minute = 0;
function tick(dt) {
    if (S.menu === 'hospital' || S.menu === 'over') return;
    const d = today(); if (T.day == null) T.day = d; if (d < T.day) T.day = d; let n = 0; while (T.day < d && n++ < 400) { T.day++; newDay(T.day); }
    const jump = lastT == null || Math.abs(S.clock - lastT) > 5, gone = jump ? Math.max(0, S.clock - (lastT ?? S.clock)) : 0, moved = lastA !== player.area; if (gone) { minute += Math.min(60, gone / 1); } else minute += dt; lastT = S.clock; lastA = player.area;
    if (jump || moved) for (const r of RESIDENTS) { r.go = false; set(r, stopNow(r), true); }
    else for (let i = 0; i < 3; i++) { const r = RESIDENTS[turnI = (turnI + 1) % RESIDENTS.length], s = stopNow(r); if (!r.go && (!r.stop || s.key !== r.stop.key)) set(r, s); }
    for (const r of RESIDENTS) move(r, dt);
    if (minute >= 1) { regular(minute); passed(); minute = 0; }
  }
let tab = 'msgs', month = null, open1 = null;
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }, btn = (t, fn) => { const b = el('button', t, 'pb'); b.onclick = fn; return b; };
const row = (a, b, cls) => { const e = el('div', null, 'phR' + (cls ? ' ' + cls : '')); e.appendChild(el('span', a)); e.appendChild(el('span', b)); return e; };
function badge() { const n = T.msgs.filter(m => m.new).length; $('phoneN').textContent = n || ''; $('phoneN').hidden = !n; }
function openPhone() { if (S.menu || S.talk) return; S.menu = 'phone'; S.jx = S.jy = 0; month = null; open1 = null; $('phoneP').hidden = false; show('msgs'); }
function closePhone() { $('phoneP').hidden = true; S.menu = null; }
function show(t = tab) {
    tab = t; const box = $('phoneB'); box.textContent = ''; $('phoneT').textContent = `${DAYS[dow(today())]}, day ${today()}, ${Jobs.timeOfDay()}`; document.querySelectorAll('#phoneTabs .pb').forEach(b => b.classList.toggle('sel', b.dataset.tab === tab));
    ({msgs, cal, work, people, town})[tab](box); box.scrollTop = 0;
  }
function msgs(box) {
    const l = T.msgs.slice().reverse(); if (!l.length) box.appendChild(el('p', 'No messages.'));
    for (const m of l) {
      const e = el('div', null, 'phM' + (m.new ? ' new' : '')), p = m.plan && T.plans.find(p => p.id === m.plan); e.appendChild(el('b', `${nameId(m.who)}, day ${m.day}`)); e.appendChild(el('div', m.text));
      if (p) { if (p.state === 'asked' && at(p.day, p.h) > S.clock) { const A = ACTS[p.act], r = el('div', null, 'invRow'); r.appendChild(btn(A.cost ? `Yes, about $${A.cost}` : 'Yes', () => { answer(p, 'yes'); show(); })); if (A.cost) r.appendChild(btn('I\'m short on money', () => { answer(p, 'short'); show(); })); r.appendChild(btn('I can\'t', () => { answer(p, 'no'); show(); })); e.appendChild(r); }
        else e.appendChild(el('i', {asked: 'You didn\'t answer.', yes: 'You said yes. ' + cap(when(p)) + '.', no: 'You said you couldn\'t.', done: 'You went.', missed: 'You missed it.', gone: 'It passed.'}[p.state])); }
      box.appendChild(e);
    }
    T.msgs.forEach(m => { m.new = false; }); badge(); save();
  }
function events(d) {
    const l = []; for (const b of Bills.list()) { if (b === Bills.TAKEN) continue; if (b.debt ? Bills.PAID[b.id] && d >= Bills.PAID[b.id].next && (d - Bills.PAID[b.id].next) % 30 === 0 : (d - 1) % b.every === 0 && d > 1 && (d - 1) / b.every >= Bills.PAID[b.id]) l.push(['bill', `${b.name} due, $${b.price}`]); }
    for (const p of T.plans) if (p.day === d && (p.state === 'yes' || p.state === 'done')) l.push(['plan', `${clock(p.h)}: ${ACTS[p.act].did.toLowerCase()} with ${nameId(p.who)}`]); return l;
  }
function cal(box) {
    const d0 = today(), m = month == null ? month = Math.floor((d0 - 1) / 30) : month, top = el('div', null, 'invRow'), grid = el('div', null, 'phC'); top.appendChild(btn('‹', () => { month = Math.max(0, m - 1); show(); })); top.appendChild(el('b', `Month ${m + 1}`)); top.appendChild(btn('›', () => { month = m + 1; show(); })); box.appendChild(top);
    DAYS.forEach(d => grid.appendChild(el('u', d.slice(0, 2)))); for (let i = 0; i < dow(m * 30 + 1); i++) grid.appendChild(el('s'));
    for (let d = m * 30 + 1; d <= m * 30 + 30; d++) { const c = el('div', d, (d === d0 ? 'now' : d < d0 ? 'past' : '')); for (const [k] of events(d)) c.appendChild(el('i', null, k)); grid.appendChild(c); } box.appendChild(grid);
    const l = []; for (let d = Math.max(d0, m * 30 + 1); d <= m * 30 + 30; d++) for (const [, t] of events(d)) l.push([d === d0 ? 'Today' : `${DAYS[dow(d)].slice(0, 3)}, day ${d}`, t]); if (!l.length) box.appendChild(el('p', 'Nothing coming up this month.')); l.forEach(([a, b]) => box.appendChild(row(a, b)));
  }
function work(box) {
    box.appendChild(el('p', PLACES1.length ? 'You can work at any of these.' : 'There is no work here.'));
    for (const id of helpList()) { const s = shopOf(id) || {}, n = T.worked[id]; box.appendChild(row(nameOf(id), `${streetOf(s.area)}${n ? `, worked ${n}×` : ''}`)); }
    const n = Object.keys(T.worked).length; box.appendChild(el('h3', `Places you've worked: ${n} of ${PLACES1.length}`)); Object.keys(T.worked).forEach(id => box.appendChild(row(nameOf(id), `${T.worked[id]}×`)));
    const c = Object.entries(T.clean).filter(([, v]) => v.n); if (c.length) { box.appendChild(el('h3', 'Shifts without a mistake')); for (const [k, v] of c) { const L = Object.values(Jobs.LIST).flatMap(j => j.levels.map(l => [j, l])).find(([, l]) => l.id === k.split('.')[0]); box.appendChild(row(L ? `${L[0].name}, ${L[1].name}` : k, v.n >= CLEAN ? 'You know this one' : `${v.n} of ${CLEAN}`)); } }
  }
const nowAt = r => { const s = stopNow(r); return `${cap(DO[s.kind])}${s.kind === 'home' ? '' : ', ' + placeName(s)}`; };
function about(r, box, all) {
    const e = el('div', null, 'phM'); e.appendChild(el('b', `${r.name}${all || tier(r) ? ', ' + TIER[tier(r)].toLowerCase() : ''}`)); e.appendChild(el('div', `Now: ${nowAt(r)}`));
    if (open1 === r.id) {
      e.appendChild(el('div', `Lives: ${r.home[0]}`)); e.appendChild(el('div', `Works: ${r.work ? `${nameOf(r.work)}, ${clock(r.from)} to ${clock(r.from + 8)}` : r.old ? 'Retired' : 'Nowhere here'}`)); e.appendChild(el('div', `A regular at: ${nameOf(r.reg)}`));
      if (all) for (let w = 0; w < 7; w++) e.appendChild(row(DAYS[w].slice(0, 3), sched(r, w).map(b => `${clock(b[0])} ${b[2] === 'work' ? 'work' : b[2] === 'walk' ? 'a walk' : nameOf(b[3])}`).join(', ') || 'Home'));
      if (all) { const q = el('div', null, 'invRow'); q.appendChild(btn('Go to them', () => { closePhone(); goTo(r); })); e.appendChild(q); }
    }
    e.onclick = ev => { if (ev.target.tagName === 'BUTTON') return; const y = box.scrollTop; open1 = open1 === r.id ? null : r.id; show(); box.scrollTop = y; }; box.appendChild(e);
  }
function people(box) { const l = known(); box.appendChild(el('p', l.length ? 'Tap somebody for more.' : 'You don\'t know anybody yet. Work somewhere, or be a regular somewhere.')); l.forEach(r => about(r, box)); }
function town(box) { box.appendChild(el('p', `Only in this test: all ${RESIDENTS.length} people, where they are and their week.`)); RESIDENTS.forEach(r => about(r, box, true)); }
document.querySelectorAll('#phoneTabs .pb').forEach(b => { b.onclick = () => show(b.dataset.tab); });
$('phone').onclick = openPhone;
$('phoneX').onclick = closePhone;
function helpList() { return PLACES1; }
const along = (area, a, b) => [[a[0], LANE(area)], [b[0], LANE(area)]], byId = i => RESIDENTS.find(r => r.id === i);
T.plans = T.plans.filter(p => byId(p.who) && ACTS[p.act]); T.msgs = T.msgs.filter(m => byId(m.who)); if (T.last == null) T.last = S.clock;
return {T, RESIDENTS, ACTS, CLEAN, ALONE, sched, stopNow, set, tick, meet, talk, hang, invite, answer, plan, newDay, passed, time, lonely, cleanOf, offer, pass, slips, shift, visit, open: openPhone, close: closePhone, show, badge, friends, tier, P, known, regular, seen, today, dow, at, hourOf, some, get tab() { return tab; }};
};
