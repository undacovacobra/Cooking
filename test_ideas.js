// Checks the "Cook with only what I have" rules. Run: node test_ideas.js
const fs = require('fs'), ideas = eval(fs.readFileSync(__dirname + '/ideas.js', 'utf8').replace(/^(\/\/.*\n)*const ideas = /, '').replace(/;\s*$/, ''));
const foods = fs.readFileSync(__dirname + '/pantry.txt', 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split(/(?<=\s)\|/).map(x => x.trim()));
const photos = JSON.parse(fs.readFileSync(__dirname + '/idea_photos.json')), book = JSON.parse(fs.readFileSync(__dirname + '/photos.json'));
const ids = foods.map(f => f[0]), known = new Set(ids), bad = new Set();
const MAINS = ids.filter(i => ideas(new Set([i])).length);
// Words in a step that must be backed by an item in the list
const WORDS = {eggs: /\beggs?\b/, bacon: /(?<!canadian )\bbacon\b/, sausage: /\bsausage\b/, turkey: /\bturkey\b/, ham: /\bham\b/, chicken: /\bchicken\b/, steak: /\bsteak\b/, salmon: /\bsalmon\b/, onion: /(?<!green )\bonions?\b/, pepper2: /\bbell peppers?\b/, pepper: /\bblack pepper\b/, salt: /\bsalt\b/, spinach: /\bspinach\b/, tomato: /\btomato(es)?\b/, avocado: /\bavocado\b/, banana: /\bbananas?\b/, berries: /\bberries\b/, apple: /\bapples?\b/, oats: /\boats\b/, rice: /\brice\b/, flour: /(?<!to a )\bflour\b/, bread: /\bbread\b/, tortilla: /\btortillas?\b/, butter: /(?<!peanut |almond )\bbutter\b/, oil: /\boil\b/, milk: /(?<!almond )\bmilk\b/, cinnamon: /\bcinnamon\b/, honey: /\bhoney\b/, sugar: /(?<!brown )\bsugar\b/, garlic: /\bgarlic\b/, salsa: /\bsalsa\b/, yogurt: /\byogurt\b/, cheddar: /(?<!cream |cottage )\bcheese\b/, lemon: /\blemon\b/, nuts: /\bnuts\b/};
const check = set => {
  const list = ideas(new Set(set));
  for (const d of list) {
    const have = new Set(d.items.map(i => i.id));
    for (const i of d.items) if (!set.includes(i.id) || !known.has(i.id) || !i.t) bad.add(`${d.title}: ${i.id} not selected or no amount`);
    const text = d.steps.join(' ').toLowerCase();
    for (const [k, r] of Object.entries(WORDS)) if (r.test(text) && !have.has(k)) bad.add(`${d.title}: step names ${k} but it is not in the list`);
    if (/undefined|null|false|NaN|  |\.\.|,\s*\./.test(d.title + text + d.items.map(i => i.t))) bad.add(`${d.title}: broken text: ${d.steps.join(' ')}`);
    for (const i of d.items) if (!['oil', 'butter', 'salt', 'pepper'].includes(i.id) && WORDS[i.id] && !WORDS[i.id].test(text)) bad.add(`${d.title}: lists ${i.id} but never uses it`);
    if (d.photo.startsWith('r:') ? !book[d.photo.slice(2)] : !photos[d.photo]) bad.add(`${d.title}: no photo ${d.photo}`);
  }
  return list.length;
};
let low = 99, n = 0;
const note = set => { const c = check(set); n++; if (c < low) low = c; if (c < 5) bad.add(`Only ${c} for ${set}`); };
for (const a of MAINS) for (const s of [[], ['salt', 'pepper', 'oil'], ['butter']]) { note([a, ...s]); for (const b of ids) note([...new Set([a, b, ...s])]); }
let seed = 7; const rnd = k => (seed = seed * 16807 % 2147483647) % k;
for (let t = 0; t < 20000; t++) { const s = new Set([MAINS[rnd(MAINS.length)]]); for (let k = rnd(14); k--;) s.add(ids[rnd(ids.length)]); note([...s]); }
console.log(`${n} ingredient sets, fewest suggestions: ${low}, main foods: ${MAINS.length}`);
console.log('not mains:', ids.filter(i => !MAINS.includes(i)).join(' '));
if (bad.size) { console.log(bad.size + ' problems'); console.log([...bad].slice(0, 40).join('\n')); process.exit(1); }
