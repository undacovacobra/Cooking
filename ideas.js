// Turns a set of food ids (see pantry.txt) into simple dishes that use nothing outside that set, except water.
// Every food a step names must also be in the dish's ingredient list. test_ideas.js checks this.
const ideas = have => {
  const out = [];
  const h = (...ids) => ids.every(i => have.has(i));
  const from = (ids, n = 9) => ids.filter(i => have.has(i)).slice(0, n);
  const NAME = {eggs: 'eggs', bacon: 'bacon', canadianbacon: 'Canadian bacon', sausage: 'sausage', turkey: 'ground turkey', ham: 'ham', chicken: 'chicken', steak: 'steak', salmon: 'smoked salmon', blackbeans: 'black beans', chickpeas: 'chickpeas', tofu: 'tofu', potato: 'potatoes', sweetpotato: 'sweet potatoes', onion: 'onion', greenonion: 'green onions', pepper2: 'bell pepper', spinach: 'spinach', kale: 'kale', arugula: 'arugula', mushroom: 'mushrooms', tomato: 'tomatoes', broccoli: 'broccoli', cabbage: 'cabbage', zucchini: 'zucchini', carrot: 'carrots', avocado: 'avocado', banana: 'banana', berries: 'berries', apple: 'apple', cheddar: 'cheese', gruyere: 'Gruyère', gouda: 'Gouda', brie: 'Brie', creamcheese: 'cream cheese', cottage: 'cottage cheese', ricotta: 'ricotta', yogurt: 'yogurt', milk: 'milk', almondmilk: 'almond milk', buttermilk: 'buttermilk', cream: 'cream', peanutbutter: 'peanut butter', almondbutter: 'almond butter', nuts: 'nuts', honey: 'honey', hothoney: 'hot honey', jam: 'jam', sugar: 'sugar', brownsugar: 'brown sugar', cinnamon: 'cinnamon', granola: 'granola', salsa: 'salsa', hotsauce: 'hot sauce', soysauce: 'soy sauce', butter: 'butter', oil: 'oil', oats: 'oats', lemon: 'lemon', herbs: 'herbs'};
  const AMT = {eggs: '2 eggs', bacon: '4 slices bacon', canadianbacon: '2 slices Canadian bacon', sausage: '4 oz breakfast sausage', turkey: '6 oz ground turkey', ham: '3 oz ham', chicken: '6 oz chicken breast', steak: '8 oz steak', salmon: '2 oz smoked salmon', blackbeans: '½ cup cooked or canned black beans, drained', chickpeas: '½ cup cooked or canned chickpeas, drained', tofu: '6 oz firm tofu', potato: '2 medium potatoes', sweetpotato: '1 large sweet potato', onion: '½ onion', greenonion: '2 green onions', pepper2: '½ bell pepper', spinach: '2 cups spinach', kale: '2 cups kale, stems removed', arugula: '2 cups arugula', mushroom: '1 cup mushrooms', tomato: '1 tomato', broccoli: '1 cup broccoli', cabbage: '2 cups shredded cabbage', zucchini: '1 small zucchini', carrot: '1 carrot', avocado: '1 avocado', banana: '1 banana', berries: '½ cup berries', apple: '1 apple', cheddar: '½ cup shredded cheese', gruyere: '½ cup shredded Gruyère', gouda: '2 oz Gouda', brie: '2 oz Brie', creamcheese: '2 tbsp cream cheese', cottage: '½ cup cottage cheese', ricotta: '¼ cup ricotta', yogurt: '1 cup yogurt', milk: '1 cup milk', almondmilk: '1 cup almond milk', buttermilk: '1 cup buttermilk', cream: '½ cup cream', peanutbutter: '2 tbsp peanut butter', almondbutter: '2 tbsp almond butter', nuts: '2 tbsp nuts', honey: '1 tbsp honey or maple syrup', hothoney: '1 tbsp hot honey', jam: '1 tbsp jam', sugar: '1 tbsp sugar', brownsugar: '1 tbsp brown sugar', cinnamon: '½ tsp cinnamon', granola: '¼ cup granola', salsa: '¼ cup salsa', hotsauce: 'Hot sauce, to taste', soysauce: '1 tbsp soy sauce', butter: '1 tbsp butter', oil: '1 tbsp cooking oil', salt: '¼ tsp salt', pepper: 'Pinch of black pepper', bread: '2 slices bread', tortilla: '2 tortillas', oats: '1 cup rolled oats', rice: '½ cup rice', flour: '1 cup all-purpose flour', bakingpowder: '2 tsp baking powder', vanilla: '½ tsp vanilla', chia: '¼ cup chia seeds', lemon: 'Juice of ½ lemon or lime', herbs: '1 tbsp chopped fresh herbs', garlic: '1 garlic clove', cumin: '½ tsp cumin', chili: '½ tsp chili powder', paprika: '½ tsp paprika', cocoa: '1 tbsp cocoa powder', buns: '1 bun or English muffin'};
  const and = a => a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
  const say = ids => and(ids.map(i => NAME[i]));
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const ONE = {potatoes: 'potato', tomatoes: 'tomato', mushrooms: 'mushroom', carrots: 'carrot', onions: 'onion', berries: 'berry', beans: 'bean', chickpeas: 'chickpea'};
  const title = t => t.replace(/\b(potatoes|tomatoes|mushrooms|carrots|onions|berries|beans|chickpeas)(?= (?!and |with |on |over |in )\w)/g, w => ONE[w]).split(' ').map(w => /^(and|with|on|over|in|a)$/.test(w) ? w : cap(w)).join(' ');

  const FAT = h('butter') ? 'butter' : h('oil') ? 'oil' : '';
  const SEASON = from(['salt', 'pepper']);
  const SPICE = from(['garlic', 'cumin', 'chili', 'paprika'], 1);
  const season = SEASON.length ? `Season with ${and(SEASON.map(i => i === 'salt' ? 'salt' : 'black pepper'))}.` : '';
  const pan = (heat = 'medium') => FAT ? `Heat the ${FAT} in a skillet over ${heat} heat.` : 'Set a nonstick skillet over medium-low heat.';
  const coat = FAT ? ` with the ${FAT}${FAT === 'butter' ? ', melted' : ''}` : '';

  // uses: food ids, or [id, amount] to override the amount. flags: f adds the fat, s adds salt and pepper.
  const add = (name, photo, minutes, uses, steps, flags = '', solo = '') => {
    const list = [...uses, ...(flags.includes('f') && FAT ? [FAT] : []), ...(flags.includes('s') ? SEASON : [])];
    const seen = new Set(), items = [];
    for (const u of list) { const [id, t] = Array.isArray(u) ? u : [u, AMT[u]]; if (!seen.has(id)) { seen.add(id); items.push({id, t}); } }
    out.push({title: title(name), photo, minutes, items, steps: steps.filter(Boolean), solo});
  };

  // Foods by role
  const RAW = {bacon: 'Chop the bacon and cook it until crisp, about 7 minutes.', canadianbacon: 'Brown the Canadian bacon, 2 minutes per side, then chop it.', sausage: 'Crumble in the sausage and cook until it is 160°F with no pink, about 7 minutes. Poultry sausage needs 165°F.', turkey: 'Crumble in the ground turkey and cook until it is 165°F with no pink, about 7 minutes.', chicken: 'Dice the chicken and cook until it is 165°F inside, about 8 minutes.', steak: 'Slice the steak into thin strips and sear 1 to 2 minutes per side.', ham: 'Chop the ham and brown it, about 3 minutes.', tofu: 'Dice the tofu, pat it dry and brown it, about 8 minutes.'};
  const meats = from(Object.keys(RAW)), beans = from(['blackbeans', 'chickpeas']);
  const hard = from(['onion', 'pepper2', 'mushroom', 'broccoli', 'zucchini', 'cabbage', 'carrot']), soft = from(['spinach', 'kale', 'tomato', 'arugula', 'greenonion']);
  const veg = [...hard, ...soft], cheese = from(['cheddar', 'gruyere', 'gouda', 'brie'], 1), taters = from(['potato', 'sweetpotato'], 1);
  const fruit = from(['berries', 'banana', 'apple']), sweet = from(['honey', 'brownsugar', 'sugar', 'jam'], 1), nut = from(['peanutbutter', 'almondbutter', 'nuts'], 1);
  const wet = from(['milk', 'buttermilk', 'almondmilk'], 1);
  const top = from(['salsa', 'hotsauce', 'herbs'], 1), warm = from(['cinnamon'], 1);
  const pour = {honey: 'Drizzle with the honey or maple syrup', brownsugar: 'Sprinkle with the brown sugar', sugar: 'Sprinkle with the sugar', jam: 'Spoon on the jam'};
  const sweeten = sweet.length ? pour[sweet[0]] + '.' : '';
  const finish = top.length ? `Finish with the ${NAME[top[0]]}.` : '';
  const cook = ids => ids.map(i => RAW[i]).concat(
    (l => l.length ? [`Add the ${say(l)}, chopped small, and cook until tender, about 6 minutes.`] : [])(ids.filter(i => hard.includes(i))),
    (l => l.length ? [`Stir in the ${say(l)}, chopped, for 1 to 2 minutes.`] : [])(ids.filter(i => soft.includes(i)))).filter(Boolean);
  const melt = cheese.length ? `the ${NAME[cheese[0]]}` : '';
  const E = n => ['eggs', n > 1 ? `${n} eggs` : '1 egg'];

  // Combinations
  if (h('eggs')) {
    const fill = [...meats.slice(0, 1), ...veg.slice(0, 2)];
    if (fill.length || cheese.length) {
      const all = [...fill, ...cheese];
      add(`${say(all)} omelet`, 'r:Denver Omelet', 15, [E(3), ...all, ...top], [pan(), ...cook(fill), 'Beat the eggs, pour them into the pan and lift the edges so the runny egg flows under, 2 to 3 minutes.', cheese.length && `Add ${melt} and fold in half.`, !cheese.length && 'Fold in half once just set.', season, finish], 'fs');
      add(`${say(all)} frittata`, 'r:Mushroom, Spinach and Gruyère Frittata', 30, [E(6), ...all], ['Heat the oven to 375°F.', pan() + ' Use one that can go in the oven.', ...cook(fill), 'Beat the eggs and pour them over.', cheese.length && `Scatter over ${melt}.`, season, 'Bake until puffed and set in the middle (160°F), 12 to 15 minutes.'], 'fs');
      add(`${say(all)} scramble`, 'r:Cottage Cheese Scramble with Turkey Sausage', 12, [E(4), ...all, ...top], [pan('medium'), ...cook(fill), 'Turn the heat to low. Beat the eggs, pour them in and stir slowly until softly set, about 3 minutes.', cheese.length && `Stir in ${melt}.`, season, finish], 'fs');
    }
    if (meats.length || veg.length) add(`egg muffins with ${say([...meats.slice(-1), ...veg.slice(-2)])}`, 'r:Bacon and Gruyère Egg Bites', 35, [E(6), ...meats.slice(-1), ...veg.slice(-2), ...cheese], ['Heat the oven to 350°F. Grease 6 muffin cups' + coat + (FAT ? '.' : ' if you can, or use paper liners.'), FAT ? 'Set a skillet over medium heat.' : pan(), ...cook([...meats.slice(-1), ...veg.slice(-2)]), 'Divide between the cups.' + (melt ? ` Top with ${melt}.` : ''), 'Beat the eggs, pour them in and bake until set (160°F), about 20 minutes.', season], 'fs');
    if (h('cottage')) add('creamy cottage cheese eggs', 'r:Cottage Cheese Scramble with Turkey Sausage', 8, [E(3), 'cottage'], ['Beat the eggs with the cottage cheese.', pan('medium-low'), 'Stir slowly until softly set, about 3 minutes.', season], 'fs');
    if (taters.length) add(`${say(taters)} hash with fried eggs`, 'r:Potato, Onion and Egg Skillet', 30, [taters[0], ...meats.slice(0, 1), ...veg.slice(0, 2), E(2), ...SPICE], [`Cut the ${say(taters)} into ½-inch cubes. Simmer in water for 5 minutes, then drain well.`, pan('medium-high'), ...cook(meats.slice(0, 1)), `Add the ${say(taters)}${SPICE.length ? ' and ' + ({garlic: 'minced garlic', cumin: 'cumin', chili: 'chili powder', paprika: 'paprika'})[SPICE[0]] : ''} and brown for 10 minutes.`, ...cook(veg.slice(0, 2)), 'Make 2 wells, crack in the eggs, cover and cook until the whites set, about 4 minutes.', season], 'fs');
    if (beans.length) add(`${say(beans.slice(0, 1))} and eggs skillet`, h('tomato') || h('cannedtomato') ? 'r:Chickpea Shakshuka' : 'r:Huevos Rancheros', 15, [[beans[0], `1 can (15 oz) ${NAME[beans[0]]}, drained`], ...veg.slice(0, 2), E(4), ...top], [pan(), ...cook(veg.slice(0, 2)), `Add the ${say(beans.slice(0, 1))} with ¼ cup water and lightly mash.`, 'Crack in the eggs, cover and cook until the whites set, about 5 minutes.', season, finish], 'fs');
    if (h('bread')) {
      add('fried eggs on toast', 'eggtoast', 8, ['bread', E(2), ...top], ['Toast the bread.', pan('medium-low'), 'Crack in the eggs, cover and cook until the whites set, about 3 minutes. Slide onto the toast.', season, finish], 'fs');
      if (wet.length || h('cream')) { const w = wet[0] || 'cream'; add(`${h('cinnamon') ? 'cinnamon ' : ''}French toast${fruit.length ? ' with ' + say(fruit.slice(0, 1)) : ''}`, 'r:Stale-Bread French Toast', 15, [['bread', '4 slices bread'], E(2), [w, `½ cup ${NAME[w]}`], ...warm, ...fruit.slice(0, 1), ...sweet], [`Whisk the eggs and ${NAME[w]}${warm.length ? ' with the cinnamon' : ''} in a shallow dish. Soak the bread 20 seconds per side.`, pan(), 'Cook until golden, 3 minutes per side.', fruit.length && `Top with the ${say(fruit.slice(0, 1))}.`, sweeten], 'f'); }
      add('egg in a hole', 'grilled', 10, ['bread', E(2)], ['Cut a 2-inch hole in each slice of bread.', pan(), 'Lay in the bread, crack an egg into each hole and cook 2 minutes per side.', season], 'fs');
      if (meats.length || cheese.length) { const m = [...meats.slice(0, 1), ...cheese]; add(`${and([...m.map(i => NAME[i]), 'egg'])} sandwich`, 'r:Hot Honey Breakfast Sandwich', 15, ['bread', E(1), ...m], ['Toast the bread.', pan(), ...cook(meats.slice(0, 1)), 'Fry the egg, 2 to 3 minutes per side.', `Stack everything between the slices of toast${cheese.length ? `, with ${melt} against the hot egg` : ''}.`, season], 'fs'); }
    }
    if (h('tortilla')) { const m = [...meats.slice(0, 1), ...veg.slice(0, 1), ...cheese, ...from(['avocado'])]; add(`${m.length ? say(m) + ' ' : 'simple '}egg tacos`, 'r:Black Bean Breakfast Tacos', 15, ['tortilla', E(3), ...m, ...top], ['Warm the tortillas in a dry pan. Set aside.', pan(), ...cook(m.filter(i => RAW[i] || veg.includes(i))), 'Beat the eggs, pour them in and stir until softly set.', `Fill the tortillas${cheese.length ? ` and add ${melt}` : ''}${h('avocado') ? (cheese.length ? ' and sliced avocado' : ' and add sliced avocado') : ''}.`, season, finish], 'fs'); }
    if (h('banana')) add('two-ingredient banana pancakes', 'r:Cream Cheese Pancakes', 12, ['banana', E(2), ...warm, ...nut.slice(0, 1)], [`Mash the banana until smooth, then beat in the eggs${warm.length ? ' and cinnamon' : ''}.`, pan('medium-low'), 'Cook 2-tablespoon pancakes until set, 2 minutes per side. Keep them small so they flip.', nut.length && `Top with the ${say(nut)}.`], 'f');
    if (h('oats')) add(`oat pancakes${fruit.length ? ' with ' + say(fruit.slice(0, 1)) : ''}`, 'r:Lemon Ricotta Pancakes', 15, ['oats', E(2), ...(wet.length ? [[wet[0], `½ cup ${NAME[wet[0]]}`]] : []), ...fruit.slice(0, 1), ...sweet], [`Blend the oats, eggs and ${wet.length ? NAME[wet[0]] : '½ cup water'} until smooth. Rest 5 minutes.`, pan(), 'Cook small pancakes, 2 minutes per side.', fruit.length && `Top with the ${say(fruit.slice(0, 1))}.`, sweeten], 'f');
    if (h('flour') && wet.length) {
      const w = wet[0];
      if (h('bakingpowder')) add('basic pancakes', 'r:Fluffy Buttermilk Pancakes', 20, ['flour', 'bakingpowder', E(1), w, ...sweet, ...from(['salt'])], [`Whisk the flour and baking powder${h('salt') ? ' with the salt' : ''}.`, `Stir in the egg and ${NAME[w]} until just combined. Leave the lumps.`, pan(), 'Cook ¼-cup pancakes until bubbles pop, then flip. About 2 minutes per side.', sweeten], 'f');
      add(`crepes${fruit.length ? ' with ' + say(fruit.slice(0, 1)) : ''}`, 'crepe', 25, ['flour', E(2), [w, `1¼ cups ${NAME[w]}`], ...fruit.slice(0, 1), ...sweet], [`Whisk the eggs and ${NAME[w]} into the flour until smooth. Rest 10 minutes.`, pan(), 'Pour in ¼ cup of batter and swirl thin. Cook 1 minute, flip, and cook 30 seconds more.', fruit.length && `Fill with the ${say(fruit.slice(0, 1))}.`, sweeten], 'f');
      if (FAT) add('puffy oven pancake', 'dutch', 30, [['flour', '½ cup all-purpose flour'], E(3), [w, `½ cup ${NAME[w]}`], ...sweet], [`Heat the oven to 425°F with an ovenproof skillet inside.`, `Blend the eggs, ${NAME[w]} and flour until smooth.`, `Swirl the ${FAT} in the hot pan and pour in the batter.`, 'Bake until puffed and brown, 15 to 18 minutes. It will sink as it cools.', sweeten], 'f');
    }
    if (h('rice')) { const v = [...meats.slice(0, 1), ...veg.slice(0, 2)]; add(`${v.length ? say(v) + ' ' : 'egg '}fried rice`, 'friedrice', 30, ['rice', E(2), ...v, ...from(['soysauce'])], ['Cook the rice in 1 cup water, covered, on low for 15 minutes. Spread it out to cool. Leftover rice is even better.', pan('medium-high'), ...cook(v), 'Push everything aside, scramble the eggs in the gap, then stir in the rice and fry 3 minutes.', h('soysauce') ? 'Stir in the soy sauce.' : season], h('soysauce') ? 'f' : 'fs'); }
    if (h('avocado')) add('eggs baked in avocado', 'r:Salmon and Egg Stuffed Avocados', 22, ['avocado', E(2), ...top], ['Heat the oven to 400°F.', 'Halve the avocado, remove the pit and scoop out a little extra flesh to make room.', 'Crack an egg into each half and bake until the whites set, about 15 minutes.', season, finish], 's');
    if (h('salmon')) add('smoked salmon scramble', 'r:Cottage Cheese Scramble with Turkey Sausage', 8, [E(3), 'salmon', ...from(['creamcheese', 'herbs'])], [pan('medium-low'), 'Beat the eggs and stir slowly until softly set, about 3 minutes.', `Off the heat, fold in the smoked salmon, torn up${h('creamcheese') ? ', and the cream cheese in small bits' : ''}.`, h('herbs') && 'Top with the herbs.'], 'f');
  }
  if (h('bread')) {
    const base = from(['avocado', 'peanutbutter', 'almondbutter', 'creamcheese', 'ricotta', 'cottage', 'chickpeas', 'blackbeans', 'butter', 'jam']);
    const savory = {avocado: 1, creamcheese: 1, ricotta: 1, cottage: 1, chickpeas: 1, blackbeans: 1};
    for (const b of base.slice(0, 3)) {
      const sv = savory[b] && (h('tomato') || h('salmon') || h('bacon') || !fruit.length), x = sv ? from(['salmon', 'bacon', 'tomato', 'arugula'], 2) : ['avocado', 'chickpeas', 'blackbeans'].includes(b) ? [] : [...fruit.slice(0, 1), ...sweet.filter(s => s !== b)];
      add(`${say([b, ...x.filter(i => !sweet.includes(i) || i === 'jam')])} toast`, b === 'avocado' ? 'toast' : fruit.length && !sv ? 'fruit' : 'toast', x.includes('bacon') ? 12 : 5, ['bread', b, ...x], ['Toast the bread.', x.includes('bacon') && 'Cook the bacon in a skillet until crisp, about 7 minutes.', `${['avocado', 'chickpeas', 'blackbeans'].includes(b) ? 'Mash' : 'Spread'} the ${NAME[b]} ${['avocado', 'chickpeas', 'blackbeans'].includes(b) ? 'and spread it ' : ''}on top.`, x.filter(i => !sweet.includes(i) || i === 'jam').length && `Add the ${say(x.filter(i => !sweet.includes(i) || i === 'jam'))}, sliced if needed.`, x.some(i => sweet.includes(i) && i !== 'jam') && sweeten, savory[b] && season], savory[b] ? 's' : '');
    }
    if (cheese.length) { const m = from(['ham', 'bacon', 'tomato', 'apple', 'spinach'], 2); add(`grilled ${say(cheese)}${m.length ? ' with ' + say(m) : ''}`, 'grilled', 15, ['bread', ...cheese, ...m], [m.includes('bacon') && 'Cook the bacon in a skillet until crisp, about 7 minutes.', `Layer ${melt}${m.length ? ' and ' + say(m) + ', sliced thin,' : ''} between the slices of bread.`, FAT ? `Coat the outside with the ${FAT}.` : '', 'Cook in a skillet over medium-low heat until golden and melted, 3 to 4 minutes per side.'], 'f'); }
  }
  if (h('tortilla')) {
    if (cheese.length) { const m = [...meats.slice(0, 1), ...beans.slice(0, 1), ...veg.slice(0, 1)]; add(`${say([...m, ...cheese])} quesadilla`, 'quesadilla', 15, ['tortilla', ...cheese, ...m, ...from(['salsa'])], [(m.some(i => RAW[i] || veg.includes(i))) && pan(), ...cook(m), `Cover half of each tortilla with ${melt}${m.length ? ' and the ' + say(m) : ''}. Fold over.`, 'Cook in a skillet over medium heat until crisp and melted, 2 to 3 minutes per side.', h('salsa') && 'Serve with the salsa.'], 'f'); }
    if (beans.length) { const m = [...from(['avocado', 'tomato', 'cabbage'], 2)]; add(`${say([beans[0], ...m])} tacos`, 'r:Black Bean Breakfast Tacos', 10, ['tortilla', beans[0], ...m, ...top, ...SPICE.filter(s => s !== 'garlic')], [`Warm the ${NAME[beans[0]]} in a skillet with a splash of water${SPICE.length && SPICE[0] !== 'garlic' ? ` and the ${SPICE[0] === 'chili' ? 'chili powder' : SPICE[0]}` : ''}, 3 minutes.`, 'Warm the tortillas in a dry pan.', `Fill with the ${NAME[beans[0]]}${m.length ? ' and ' + say(m) + ', chopped' : ''}.`, season, finish], 's'); }
    if (nut.length && nut[0] !== 'nuts') add(`${say([nut[0], ...fruit.slice(0, 1)])} roll-up`, 'r:Freezer Breakfast Burritos', 5, ['tortilla', nut[0], ...fruit.slice(0, 1), ...sweet], [`Spread the ${NAME[nut[0]]} over the tortillas.`, fruit.length && `Add the ${say(fruit.slice(0, 1))}, sliced.`, sweeten, 'Roll up tight and slice.']);
  }
  if (h('oats')) {
    const x = [...fruit.slice(0, 2), ...nut, ...warm, ...sweet];
    if (x.length) add(`${say([...fruit.slice(0, 2), ...nut]) || say(warm) || 'sweet'} oatmeal`, 'r:Peanut Butter Banana Oatmeal', 8, ['oats', ...x, ...from(['milk'])], [`Simmer the oats in ${h('milk') ? '1 cup water and the milk' : '2 cups water'} for 5 minutes, stirring.`, [...fruit.slice(0, 2), ...nut, ...warm].length && `Stir in the ${say([...fruit.slice(0, 2), ...nut, ...warm])}, chopped if needed.`, sweeten]);
    const w = [...from(['milk', 'almondmilk', 'yogurt'], 2)];
    if (w.length) add(`overnight oats${x.length ? ' with ' + (say([...fruit.slice(0, 2), ...nut]) || say([...warm, ...sweet])) : ''}`, 'r:Overnight Oats, Four Ways', 5, ['oats', ...w, ...x, ...from(['chia'])], [`Stir the oats${h('chia') ? ', chia seeds' : ''} and ${say(w)} together in a jar.`, 'Chill at least 4 hours or overnight.', [...fruit.slice(0, 2), ...nut, ...warm].length && `Top with the ${say([...fruit.slice(0, 2), ...nut, ...warm])}.`, sweeten]);
    if (h('banana')) add('baked banana oat bars', 'granola', 30, [['oats', '2 cups rolled oats'], ['banana', '2 ripe bananas'], ...from(['peanutbutter', 'berries', 'nuts'], 1), ...warm], ['Heat the oven to 350°F.', `Mash the bananas and mix in the oats${from(['peanutbutter', 'berries', 'nuts'], 1).concat(warm).length ? ', ' + say([...from(['peanutbutter', 'berries', 'nuts'], 1), ...warm]) : ''}.`, 'Press 1 inch thick on a sheet pan lined with parchment and bake until firm, 20 minutes. Cool and cut.']);
    if (FAT && sweet.length) add('skillet granola', 'granola', 15, [['oats', '1½ cups rolled oats'], [sweet[0], '2 tbsp ' + NAME[sweet[0]] + (sweet[0] === 'honey' ? ' or maple syrup' : '')], ...from(['nuts']), ...warm], [`Heat the ${FAT} in a skillet over medium-low heat. Add the oats${h('nuts') ? ' and nuts' : ''} and toast, stirring, for 6 minutes.`, `Stir in the ${say([sweet[0], ...warm])} for 2 minutes. Cool to crisp.`], 'f');
    if (cheese.length || veg.length) add(`savory oats with ${say([...veg.slice(0, 1), ...cheese])}`, 'congee', 15, ['oats', ...veg.slice(0, 1), ...cheese], [veg.length && pan(), ...cook(veg.slice(0, 1)), 'Simmer the oats in 2 cups water for 5 minutes, stirring.', cheese.length && `Stir in ${melt}.`, veg.length && `Top with the ${say(veg.slice(0, 1))}.`, season], veg.length ? 'fs' : 's');
  }
  for (const y of from(['yogurt', 'cottage', 'ricotta'])) {
    const x = [...fruit.slice(0, 2), ...from(['granola']), ...nut];
    if (x.length || sweet.length) add(`${NAME[y]} bowl${x.length ? ' with ' + say(x) : ''}`, 'r:Loaded Greek Yogurt Bowl', 5, [[y, `1 cup ${NAME[y]}`], ...x, ...sweet], [`Spoon the ${NAME[y]} into a bowl.`, x.length && `Top with the ${say(x)}.`, sweeten]);
    if (y !== 'yogurt' && h('tomato')) add(`${NAME[y]} and tomato plate`, 'salad', 5, [[y, `1 cup ${NAME[y]}`], 'tomato', ...from(['avocado', 'herbs'])], [`Spoon the ${NAME[y]} onto a plate.`, `Top with the ${say(from(['tomato', 'avocado', 'herbs']))}, chopped.`, season], 's');
  }
  if (fruit.length) {
    const w = from(['yogurt', 'milk', 'almondmilk', 'buttermilk'], 1), x = [...fruit.slice(0, 2), ...from(['spinach']), ...from(['peanutbutter', 'oats'], 1)];
    if (w.length) add(`${say(x)} smoothie`, 'smoothie', 5, [...x.map(i => i === 'oats' ? ['oats', '¼ cup rolled oats'] : i === 'spinach' ? ['spinach', '1 cup spinach'] : i), ...w, ...sweet], [`Blend the ${say([...x, ...w, ...sweet])} until smooth. Add ice or a splash of water to get the thickness you like.`]);
    if (fruit.length > 1) add(`${say(fruit)} fruit bowl`, 'fruit', 5, [...fruit, ...from(['lemon']), ...sweet], [`Chop the ${say(fruit)} and toss together.`, h('lemon') && 'Squeeze over the lemon or lime.', sweeten]);
  }
  if (h('chia') && wet.length) add('chia pudding', 'r:Raspberry Chia Pudding', 5, ['chia', ...wet, ...fruit.slice(0, 1), ...sweet], [`Stir the chia seeds into the ${NAME[wet[0]]}. Wait 5 minutes and stir again.`, 'Chill at least 4 hours.', fruit.length && `Top with the ${say(fruit.slice(0, 1))}.`, sweeten]);
  if (meats.length && (veg.length || taters.length)) {
    const m = meats[0], v = veg.slice(0, 3);
    if (v.length) add(`${say([m, ...v])} skillet`, m === 'chicken' ? 'chicken' : 'veg', 20, [m, ...v, ...SPICE.filter(s => s !== 'garlic'), ...from(['soysauce'])], [pan('medium-high'), ...cook([m, ...v]), SPICE.length && SPICE[0] !== 'garlic' && `Stir in the ${SPICE[0] === 'chili' ? 'chili powder' : SPICE[0]}.`, h('soysauce') && 'Stir in the soy sauce.', season], 'fs');
    if (taters.length) add(`${say([m, ...taters])} sheet-pan roast`, 'roastveg', 40, [m, ...taters, ...hard.slice(0, 1)], ['Heat the oven to 425°F.', `Cut the ${say([...taters, ...hard.slice(0, 1)])} into ¾-inch pieces and toss${coat}. Roast 15 minutes.`, `Add the ${NAME[m]}, cut in bite-size pieces, and roast until cooked through, about 15 minutes more. Chicken and turkey need 165°F.`.replace(/ Chicken and turkey need 165°F\./, ['chicken', 'turkey', 'sausage'].includes(m) ? ' It should reach 165°F.' : ''), season], 'fs');
  }
  if (beans.length && veg.length) { const b = beans[0], v = veg.slice(0, 2); add(`warm ${NAME[b]} with ${say(v)}`, 'beans', 15, [[b, `1 can (15 oz) ${NAME[b]}, drained`], ...v, ...SPICE.filter(s => s !== 'garlic'), ...from(['lemon'])], [pan(), ...cook(v), `Add the ${NAME[b]}${SPICE.length && SPICE[0] !== 'garlic' ? ` and ${SPICE[0] === 'chili' ? 'chili powder' : SPICE[0]}` : ''} and heat through, 4 minutes.`, season, h('lemon') && 'Squeeze over the lemon or lime.'], 'fs'); }
  const leaves = from(['spinach', 'arugula', 'kale', 'cabbage'], 1), crunch = from(['tomato', 'avocado', 'pepper2', 'carrot', 'chickpeas', 'blackbeans', 'apple', 'berries', 'nuts'], 3);
  if (leaves.length && crunch.length) add(`${say([...leaves, ...crunch])} salad`, 'salad', 10, [...leaves, ...crunch, ...from(['lemon', 'oil'])], [`Chop the ${say([...leaves, ...crunch])} and toss in a bowl.`, from(['lemon', 'oil']).length && `Dress with the ${and(from(['lemon', 'oil']).map(i => i === 'lemon' ? 'lemon or lime juice' : 'oil'))}.`, season], 's');
  if (veg.length + taters.length > 1) {
    const v = [...taters, ...veg].slice(0, 3);
    add(`${say(v)} soup`, 'soup', 30, [...v, ...from(['cream'])], [`Chop the ${say(v)} and cover with water by 1 inch.`, 'Simmer until completely soft, about 20 minutes.', `Blend until smooth${h('cream') ? ' and stir in the cream' : ''}.`, season], 's');
    const r = v.filter(i => !['spinach', 'arugula', 'greenonion'].includes(i));
    if (r.length > 1) add(`roasted ${say(r)}`, 'roastveg', 35, r, ['Heat the oven to 425°F.', `Cut the ${say(r)} into even pieces and toss${coat}.`, 'Spread on a sheet pan and roast until browned, 25 to 30 minutes, turning once.', season], 'fs');
    const p = veg.slice(0, 4); if (p.length > 1) add(`${say(p)} sauté`, 'veg', 12, [...p, ...from(['soysauce'])], [pan('medium-high'), ...cook(p), h('soysauce') && 'Stir in the soy sauce.', season], 'fs');
  }
  if (h('rice') && beans.length) add(`${NAME[beans[0]]} and rice bowl`, 'r:Turkey and Black Bean Breakfast Bowls', 20, ['rice', beans[0], ...from(['avocado', 'tomato', 'cheddar'], 2), ...top], ['Simmer the rice in 1 cup water, covered, on low for 15 minutes.', `Warm the ${NAME[beans[0]]} with a splash of water.`, `Serve over the rice${from(['avocado', 'tomato', 'cheddar'], 2).length ? ' with the ' + say(from(['avocado', 'tomato', 'cheddar'], 2)) : ''}.`, season, finish], 's');

  // One main food on its own. These fill in when there is little to combine.
  const solo = (id, name, photo, minutes, steps, flags = '', amount) => add(name, photo, minutes, [amount ? [id, amount] : id], steps, flags, id);
  if (h('eggs')) {
    solo('eggs', 'soft scrambled eggs', 'r:Cottage Cheese Scramble with Turkey Sausage', 6, ['Beat the eggs.', pan('medium-low'), 'Stir slowly until softly set, about 3 minutes.', season], 'fs', '3 eggs');
    solo('eggs', 'fried eggs', 'fried', 5, [pan('medium-low'), 'Crack in the eggs, cover and cook until the whites set, about 3 minutes.', season], 'fs');
    solo('eggs', 'hard-boiled eggs', 'boiled', 15, ['Lower the eggs into boiling water and cook 11 minutes.', 'Cool in cold water, then peel.', season], 's');
    solo('eggs', 'jammy eggs', 'boiled', 12, ['Lower the eggs into boiling water and cook 7 minutes.', 'Cool in cold water, then peel and halve.', season], 's');
    solo('eggs', 'poached eggs', 'poached', 8, ['Bring 3 inches of water to a bare simmer.', 'Crack each egg into a cup, slip it in and cook 3 to 4 minutes. Lift out and drain.', season], 's');
  }
  const MEAT = {bacon: ['r:Sweet and Spicy Glazed Bacon', ''], canadianbacon: ['r:Sweet and Spicy Glazed Bacon', ''], sausage: ['r:Sweet and Spicy Glazed Bacon', '160°F, or 165°F for poultry sausage'], turkey: ['chicken', '165°F'], chicken: ['chicken', '165°F'], steak: ['r:Steak and Eggs with Herb Butter', '145°F, then rest it 3 minutes'], ham: ['r:Sweet and Spicy Glazed Bacon', ''], tofu: ['veg', '']};
  for (const m of meats) {
    const [ph, t] = MEAT[m], n = NAME[m], until = t ? ` It is done at ${t}.` : '', patty = ['turkey', 'sausage'].includes(m), strip = ['bacon', 'canadianbacon', 'ham'].includes(m);
    const shape = patty ? `Shape the ${n} into ½-inch patties. ` : strip ? '' : `Cut the ${n} into ½-inch slices. `;
    solo(m, patty ? `${n} patties` : strip ? `crispy pan-fried ${n}` : `pan-seared ${n}`, ph, 15, [shape.trim(), m === 'bacon' ? 'Lay the bacon in a cold skillet and set it over medium heat.' : pan('medium-high'), `Cook the ${n} until browned on both sides, 4 to 5 minutes per side.${until}`, !strip && season], m === 'bacon' ? '' : strip ? 'f' : 'fs');
    solo(m, `oven-baked ${n}`, ph, 25, ['Heat the oven to 400°F.', shape + `Lay the ${n} on a lined sheet pan.`, `Bake until browned, 12 to 20 minutes, turning once.${until}`, !strip && season], strip ? '' : 's');
    solo(m, `broiled ${n}`, ph, 12, ['Set a rack 6 inches below the broiler.', shape + `Lay the ${n} on a sheet pan.`, `Broil 3 to 5 minutes per side, watching closely.${until}`, !strip && season], strip ? '' : 's');
    solo(m, patty ? `${n} crumbles` : `chopped ${n} bites`, ph, 12, [pan(), (RAW[m] || '').replace('Slice the steak into thin strips', 'Cut the steak into 1-inch cubes').replace('sear 1 to 2 minutes per side', 'brown on all sides, about 5 minutes. It is done at 145°F, then rest it 3 minutes'), !strip && season], strip ? 'f' : 'fs');
    solo(m, m === 'turkey' || m === 'sausage' ? `baked ${n} meatballs` : `${n} skewers`, ph, 25, ['Heat the oven to 425°F.', patty ? `Roll the ${n} into 1-inch balls.` : `Cut the ${n} into 1-inch pieces${m === 'bacon' ? ', fold each one' : ''} and thread onto skewers.`, `Bake on a lined sheet pan until browned, about 15 minutes.${until}`, !strip && season], strip ? '' : 's');
  }
  if (h('salmon')) {
    solo('salmon', 'smoked salmon plate', 'salmon', 2, ['Fan the smoked salmon on a plate and let it sit 5 minutes to lose its chill.']);
    solo('salmon', 'crispy smoked salmon', 'salmon', 8, [pan(), 'Cook the smoked salmon in one layer until crisp at the edges, 2 minutes per side.'], 'f');
    solo('salmon', 'oven-warmed smoked salmon', 'salmon', 12, ['Heat the oven to 300°F.', 'Wrap the smoked salmon in foil and warm for 8 minutes.']);
    solo('salmon', 'smoked salmon crisps', 'salmon', 20, ['Heat the oven to 375°F.', 'Lay the smoked salmon flat on parchment and bake until dry and crisp, about 15 minutes.']);
    solo('salmon', 'smoked salmon roll-ups', 'salmon', 3, ['Roll each slice of smoked salmon into a tight spiral and stand them on a plate.']);
  }
  for (const b of beans) {
    const n = NAME[b], can = `1 can (15 oz) ${n}, drained`;
    solo(b, `crispy roasted ${n}`, 'beans', 30, ['Heat the oven to 425°F.', `Pat the ${n} very dry and toss${coat}.`, 'Roast until crisp, about 25 minutes, shaking once.', season], 'fs', can);
    solo(b, `creamy mashed ${n}`, 'mash', 10, [`Simmer the ${n} with ½ cup water for 5 minutes.`, 'Mash until creamy.', season], 's', can);
    solo(b, `${n} soup`, 'soup', 15, [`Simmer the ${n} with 2 cups water for 10 minutes.`, 'Blend half, then stir it back in.', season], 's', can);
    solo(b, `${n} patties`, 'hashcake', 20, [`Mash the ${n} until they hold together and shape into 4 small patties. Chill 5 minutes.`, pan(), 'Cook until crusty, 4 minutes per side. Turn gently.', season], 'fs', can);
    solo(b, `skillet ${n}`, 'beans', 8, [pan('medium-high'), `Fry the ${n} until some burst and brown, about 6 minutes.`, season], 'fs', can);
  }
  for (const p of from(['potato', 'sweetpotato'])) {
    const n = NAME[p];
    solo(p, `crispy skillet ${n}`, 'potatoes', 25, [`Cut the ${n} into ½-inch cubes. Simmer in water for 5 minutes and drain well.`, pan('medium-high'), `Brown the ${n}, turning now and then, about 12 minutes.`, season], 'fs');
    solo(p, `shredded ${n} cake`, 'hashcake', 20, [`Grate the ${n} and squeeze out as much water as you can.`, pan(), 'Press into a thin cake and cook until deep golden, 6 minutes per side.', season], 'fs');
    solo(p, `oven-roasted ${n}`, 'roastveg', 40, ['Heat the oven to 425°F.', `Cut the ${n} into wedges and toss${coat}.`, 'Roast until browned, 30 to 35 minutes.', season], 'fs');
    solo(p, `mashed ${n}`, 'mash', 25, [`Peel and chunk the ${n}. Boil until soft, about 15 minutes.`, `Save ½ cup of the water, drain, and mash${FAT ? ` with the ${FAT}` : ''} and enough of the water to make it smooth.`, season], 'fs');
    solo(p, `whole baked ${n}`, 'potatoes', 60, ['Heat the oven to 425°F.', `Prick the ${n} and bake until tender, 45 to 60 minutes.`, 'Split open and fluff.', season], 's');
  }
  for (const v of veg.filter(i => i !== 'greenonion')) {
    const n = NAME[v], leafy = ['spinach', 'kale', 'arugula', 'cabbage'].includes(v), big = {spinach: '5 oz spinach', kale: '1 bunch kale, stems removed', arugula: '5 oz arugula', cabbage: '½ head cabbage', onion: '2 onions', mushroom: '8 oz mushrooms', tomato: '3 tomatoes', broccoli: '1 head broccoli', zucchini: '2 zucchini', carrot: '4 carrots', pepper2: '2 bell peppers'}[v];
    solo(v, v === 'onion' ? 'caramelized onions' : v === 'tomato' ? 'blistered skillet tomatoes' : leafy ? `wilted ${n}` : `pan-fried ${n}`, 'veg', v === 'onion' ? 40 : 10, [pan(v === 'onion' ? 'medium-low' : 'medium-high'), v === 'onion' ? 'Slice the onion thin and cook until deep brown and sweet, about 35 minutes. Add a splash of water if it sticks.' : leafy ? `Add the ${n}, chopped, and toss until wilted, 2 to 6 minutes.` : `Slice the ${n} and cook until browned and tender, 6 to 8 minutes.`, season], 'fs', big);
    solo(v, leafy && v !== 'cabbage' ? `crispy baked ${n}` : `roasted ${n}`, 'roastveg', 25, [`Heat the oven to ${leafy && v !== 'cabbage' ? '300' : '425'}°F.`, `${leafy ? 'Dry' : 'Cut'} the ${n}${leafy ? ' well' : ' into even pieces'} and toss${coat}.`, leafy && v !== 'cabbage' ? 'Bake in one layer until crisp, 12 to 20 minutes.' : 'Roast until browned, about 20 minutes.', season], 'fs', big);
    solo(v, `${n} soup`, 'soup', 25, [`Chop the ${n} and cover with water by ½ inch.`, 'Simmer until very soft, about 15 minutes. Blend until smooth.', season], 's', big);
    solo(v, v === 'tomato' ? 'fresh sliced tomatoes' : leafy || ['carrot', 'pepper2', 'mushroom'].includes(v) ? `raw ${n} salad` : `steamed ${n}`, leafy || v === 'tomato' ? 'salad' : 'steamed', 8, [v === 'tomato' ? 'Slice the tomatoes and lay them on a plate.' : leafy ? `Shred the ${n} and rub it with your hands until tender.` : ['carrot', 'pepper2', 'mushroom'].includes(v) ? `Slice the ${n} paper-thin.` : `Steam the ${n}, cut up, over simmering water until tender, 5 to 7 minutes.`, season], 's', big);
    solo(v, leafy ? `${n} stirred into broth` : `broiled ${n}`, leafy ? 'soup' : 'roastveg', 12, leafy ? ['Bring 2 cups water to a simmer.', `Add the ${n}, shredded, and cook until tender, 3 to 8 minutes. Serve it in its cooking broth.`, season] : ['Set a rack 6 inches below the broiler.', `Halve or thickly slice the ${n} and toss${coat}.`, 'Broil until charred at the edges, 4 to 6 minutes.', season], leafy ? 's' : 'fs', big);
  }
  if (h('avocado')) {
    solo('avocado', 'mashed avocado', 'mash', 3, ['Mash the avocado with a fork, leaving it a little chunky.', season], 's');
    solo('avocado', 'sliced avocado plate', 'mash', 2, ['Slice the avocado and fan it on a plate.', season], 's');
    solo('avocado', 'seared avocado', 'mash', 6, [pan('medium-high'), 'Lay in the avocado halves, cut side down, and sear until browned, about 3 minutes.', season], 'fs');
    solo('avocado', 'baked avocado halves', 'mash', 15, ['Heat the oven to 425°F.', 'Halve the avocado and bake cut side up until warm and golden at the edges, 10 minutes.', season], 's');
    solo('avocado', 'chilled avocado soup', 'mash', 5, ['Blend the avocado with 1 cup cold water until silky.', season], 's');
  }
  if (h('bread')) {
    solo('bread', 'plain golden toast', 'toast', 3, ['Toast the bread until golden.', FAT && `Spread or brush with the ${FAT}.`], 'f');
    solo('bread', 'pan-fried bread', 'grilled', 6, [pan(), 'Fry the bread until crisp and golden, 2 minutes per side.', season], 'fs');
    solo('bread', 'crunchy croutons', 'potatoes', 15, ['Heat the oven to 375°F.', `Cube the bread and toss${coat}.`, 'Bake until crisp, 10 to 12 minutes.', season], 'fs');
    solo('bread', 'thin bread crisps', 'flatbread', 20, ['Heat the oven to 325°F.', 'Roll the bread flat, cut into triangles and bake until dry and crisp, about 15 minutes.', season], 's');
    solo('bread', 'breakfast bread crumble', 'granola', 10, [`Tear the bread into small crumbs.`, pan(), 'Toast the crumbs, stirring, until deep golden, about 6 minutes.', season], 'fs');
  }
  if (h('tortilla')) {
    solo('tortilla', 'charred warm tortillas', 'flatbread', 4, ['Heat a dry skillet over high heat and char the tortillas, 30 seconds per side.']);
    solo('tortilla', 'baked tortilla chips', 'quesadilla', 15, ['Heat the oven to 375°F.', `Cut the tortillas into wedges and toss${coat}.`, 'Bake until crisp, about 10 minutes.', season], 'fs');
    solo('tortilla', 'crisp tortilla shells', 'quesadilla', 12, ['Heat the oven to 375°F.', 'Press the tortillas into an ovenproof bowl or muffin tin and bake until crisp, about 10 minutes.']);
    solo('tortilla', 'skillet tortilla strips', 'quesadilla', 8, ['Slice the tortillas into thin strips.', pan('medium-high'), 'Fry until golden, about 5 minutes.', season], 'fs');
    solo('tortilla', 'rolled crispy tortillas', 'flatbread', 15, ['Heat the oven to 400°F.', `Roll the tortillas up tight, seam down${FAT ? `, and brush with the ${FAT}` : ''}. Bake until crisp, about 12 minutes.`], 'f');
  }
  if (h('oats')) {
    solo('oats', 'simple oatmeal', 'r:Peanut Butter Banana Oatmeal', 7, ['Simmer the oats in 2 cups water for 5 minutes, stirring.', h('salt') && 'Stir in the salt.'], h('salt') ? 's' : '');
    solo('oats', 'toasted-oat oatmeal', 'r:Peanut Butter Banana Oatmeal', 12, ['Toast the oats in a dry pan until they smell nutty, 4 minutes.', 'Add 2 cups water and simmer 5 minutes.']);
    solo('oats', 'chilled water-soaked oats', 'r:Overnight Oats, Four Ways', 5, ['Stir the oats with 1 cup cold water in a jar.', 'Chill overnight.']);
    solo('oats', 'griddled oat cakes', 'flatbread', 20, ['Blend the oats to a flour. Stir in ½ cup hot water and rest 5 minutes.', 'Pat into thin rounds.', pan(), 'Cook until firm and toasty, 3 minutes per side.'], 'f');
    solo('oats', 'crunchy toasted oats', 'granola', 15, ['Heat the oven to 350°F.', `Toss the oats${coat} and bake until golden, about 12 minutes.`], 'f');
  }
  if (h('rice')) {
    const c = 'Simmer the rice in 1 cup water, covered, on low for 15 minutes. Rest 5 minutes.';
    solo('rice', 'steamed rice', 'rice', 22, [c, 'Fluff with a fork.', season], 's');
    solo('rice', 'creamy rice porridge', 'congee', 50, ['Simmer the rice in 5 cups water, stirring now and then, until thick, about 45 minutes.', season], 's');
    solo('rice', 'crispy rice cake', 'hashcake', 35, [c, pan(), 'Press the rice in firmly and cook until the bottom is crisp, about 8 minutes. Flip onto a plate.', season], 'fs');
    solo('rice', 'toasted rice pilaf', 'rice', 25, [pan(), 'Stir the dry rice until it smells nutty, 3 minutes.', 'Add 1 cup water, cover and cook on low for 15 minutes.', season], 'fs');
    solo('rice', 'rice balls', 'rice', 30, [c, 'With wet hands, press the warm rice into balls. Short-grain rice holds best.', season], 's');
  }
  if (h('flour')) {
    solo('flour', 'skillet flatbread', 'flatbread', 20, ['Mix the flour with ⅓ cup warm water to a soft dough, adding more by the spoonful. Knead 3 minutes and rest 10.', 'Roll into 4 thin rounds.', 'Cook in a hot dry skillet until blistered, 1 to 2 minutes per side.', h('salt') && 'Sprinkle with the salt.'], h('salt') ? 's' : '');
    solo('flour', 'thin crackers', 'flatbread', 30, ['Heat the oven to 400°F.', `Mix the flour with ¼ cup water${FAT ? ` and the ${FAT}` : ''}. Roll paper-thin and cut up.`, 'Bake until crisp, 10 to 12 minutes.', season], 'fs');
    solo('flour', 'water crepes', 'crepe', 20, ['Whisk the flour with 1¼ cups water until smooth. Rest 10 minutes.', pan(), 'Swirl in a thin layer and cook 1 minute per side.'], 'f');
    solo('flour', 'drop dumplings', 'soup', 15, ['Stir the flour with ½ cup water to a sticky dough.', 'Drop teaspoonfuls into simmering water and cook until they float, about 6 minutes.', season], 's');
    solo('flour', 'hand-rolled noodles', 'friedrice', 40, ['Mix the flour with ⅓ cup warm water, knead 8 minutes and rest 15.', 'Roll thin, slice into ribbons and boil 3 minutes.', FAT && `Toss with the ${FAT}.`, season], 'fs');
  }
  if (h('banana')) {
    solo('banana', 'banana ice cream', 'frozen', 5, ['Slice the banana and freeze at least 2 hours.', 'Blend until it turns smooth and creamy, scraping down often.'], '', '2 ripe bananas');
    solo('banana', 'seared banana', 'fruit', 6, [pan(), 'Halve the banana lengthwise and cook until browned, 2 minutes per side.'], 'f');
    solo('banana', 'baked banana', 'fruit', 18, ['Heat the oven to 400°F.', 'Bake the banana in its slit-open peel until soft and bubbling, about 15 minutes.']);
    solo('banana', 'frozen banana coins', 'frozen', 3, ['Slice the banana, lay flat on a lined tray and freeze 2 hours.']);
    solo('banana', 'whipped banana pudding', 'frozen', 5, ['Blend the banana with 2 tablespoons cold water until airy. Chill 20 minutes.'], '', '2 ripe bananas');
  }
  for (const f of from(['berries', 'apple'])) {
    const n = NAME[f], a = f === 'berries' ? '2 cups berries' : '2 apples', b = f === 'berries';
    solo(f, b ? 'fresh berry bowl' : 'thin-sliced apple plate', 'fruit', 3, [b ? 'Rinse the berries, pat dry and pile into a bowl.' : 'Core the apple, slice it thin and fan on a plate.'], '', a);
    solo(f, b ? 'warm berry compote' : 'stovetop applesauce', 'compote', b ? 12 : 25, [b ? 'Simmer the berries with 2 tablespoons water until saucy, about 8 minutes.' : 'Peel and chop the apple. Simmer with ¼ cup water, covered, until soft, about 15 minutes. Mash.'], '', a);
    solo(f, `roasted ${n}`, 'compote', 25, [`Heat the oven to ${b ? 400 : 375}°F.`, b ? 'Roast the berries in a small dish until juicy, about 15 minutes.' : 'Core and halve the apple and bake until tender, about 20 minutes.'], '', a);
    solo(f, b ? 'berry sorbet' : 'baked apple chips', b ? 'frozen' : 'flatbread', b ? 5 : 90, b ? ['Freeze the berries solid.', 'Blend with 2 to 4 tablespoons cold water until smooth.'] : ['Heat the oven to 225°F.', 'Slice the apple paper-thin and bake on parchment until dry, about 1½ hours, turning once. They crisp as they cool.'], '', a);
    solo(f, b ? 'frozen berry bites' : 'pan-browned apples', b ? 'frozen' : 'compote', b ? 3 : 10, b ? ['Spread the berries on a lined tray and freeze 2 hours.'] : ['Core and slice the apple.', pan(), 'Cook until browned and tender, about 7 minutes.'], b ? '' : 'f', a);
  }
  for (const y of from(['yogurt', 'cottage', 'ricotta'])) {
    const n = NAME[y], a = `1 cup ${n}`;
    solo(y, `plain ${n} bowl`, 'r:Loaded Greek Yogurt Bowl', 1, [`Stir the ${n} until smooth and spoon into a bowl.`], '', a);
    solo(y, `whipped ${n}`, 'frozen', 4, [`Beat or blend the ${n} until light and fluffy, about 2 minutes.`], '', a);
    solo(y, `frozen ${n} bites`, 'frozen', 5, [`Drop spoonfuls of the ${n} on a lined tray and freeze until firm, about 2 hours.`], '', a);
    solo(y, `thick strained ${n}`, 'mash', 5, [`Set the ${n} in a paper towel-lined strainer over a bowl.`, 'Chill at least 2 hours to make a thick spread.', season], 's', a);
    solo(y, y === 'yogurt' ? 'cold yogurt drink' : `baked ${n}`, y === 'yogurt' ? 'smoothie' : 'r:Broccoli Cheddar Cottage Egg Bake', y === 'yogurt' ? 3 : 35, y === 'yogurt' ? ['Whisk the yogurt with ½ cup cold water until frothy.', h('salt') && 'Add the salt.'] : ['Heat the oven to 375°F.', `Spread the ${n} in a small dish and bake until golden on top, about 30 minutes.`], y === 'yogurt' && h('salt') ? 's' : '', a);
  }

  // Most of your food used first, then one-food dishes, taking turns between foods.
  const STAPLE = new Set(['salt', 'pepper', 'oil', 'butter', 'sugar', 'honey', 'brownsugar']);
  const turn = {};
  for (const d of out) { d.uses = d.items.filter(i => !STAPLE.has(i.id)).length; d.turn = d.solo ? turn[d.solo] = (turn[d.solo] || 0) + 1 : 0; }
  const names = new Set();
  return out.sort((a, b) => !!a.solo - !!b.solo || (a.solo ? a.turn - b.turn : b.uses - a.uses)).filter(d => !names.has(d.title) && names.add(d.title));
};
