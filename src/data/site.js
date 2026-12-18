import recipes from './recipes.json';
export { recipes };
export const slugify = s => s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Pantry staples (salt, pepper, oil, water) and optional extras are listed in
// recipes but do not count toward the ingredient-count badge. Most recipes
// use 10 ingredients or fewer, excluding pantry staples.
export const isStaple = name => /^(kosher salt|sea salt|table salt|salt|black pepper|ground black pepper|olive oil|vegetable oil|canola oil|avocado oil|cooking spray|water)\b/i.test(name.trim()) || /, optional$/i.test(name.trim());
export const ingCount = r => r.ingredientGroups.reduce((n,g)=>n+g.items.filter(i=>!isStaple(i.name)).length,0);
// Mandatory inactive time (chill, marinade, rest) counts in the total.
export const totalTime = r => r.prep + r.cook + (r.inactive || 0);
export const fmtTime = m => { if (m < 60) return `${m} mins`; const h = Math.floor(m/60), rem = m % 60; const hr = `${h} ${h===1?'hr':'hrs'}`; return rem ? `${hr} ${rem} ${rem===1?'min':'mins'}` : hr; };
// Rational fractions everywhere, including print (1/3, never 0.33).
export const fmtQty = q => {
  if (q === null || q === undefined) return '';
  const whole = Math.floor(q), rem = Math.round((q - whole) * 100) / 100;
  const frac = {0.25:'1/4',0.33:'1/3',0.5:'1/2',0.67:'2/3',0.75:'3/4'}[rem];
  if (frac) return whole ? `${whole} ${frac}` : frac;
  return String(Math.round(q * 100) / 100);
};
export const img = (r,kind) => `/images/recipes/${r.slug}-${kind}.webp`;
// Cut archives keep their existing URLs but get clean titles (no
// "Chicken Chicken"). Wings cut folds into the Wings type hub.
export const cutCategory = cut => ({
  'Breast': { label: 'Easy Chicken Breast', slug: 'breast-chicken' },
  'Drumsticks': { label: 'Chicken Drumstick', slug: 'drumsticks-chicken' },
  'Ground': { label: 'Ground Chicken', slug: 'ground-chicken' },
  'Thighs': { label: 'Chicken Thigh', slug: 'thighs-chicken' },
  'Whole': { label: 'Whole Chicken', slug: 'whole-chicken' },
  'Wings': { label: 'Wings', slug: 'wings' },
}[cut] || { label: cut + ' Chicken', slug: slugify(cut + ' Chicken') });
const catSlugs = {
  'Easy Chicken Breast': 'breast-chicken',
  'Chicken Drumstick': 'drumsticks-chicken',
  'Ground Chicken': 'ground-chicken',
  'Chicken Thigh': 'thighs-chicken',
  'Whole Chicken': 'whole-chicken',
  'Breast Chicken': 'breast-chicken',
  'Thighs Chicken': 'thighs-chicken',
  'Wings Chicken': 'wings',
};
export const categories = () => {
  const map = new Map();
  const add = (label, r) => { if(!map.has(label)) map.set(label, []); if(!map.get(label).includes(r)) map.get(label).push(r); };
  for (const r of recipes) {
    add(r.course, r); add(r.type, r); add(cutCategory(r.cut).label, r); add(r.cuisine, r);
    for (const m of r.methods) add(m, r);
    if (ingCount(r) <= 5) add('5 Ingredients or Less', r);
    if (ingCount(r) <= 7) add('7 Ingredients or Less', r);
    if (ingCount(r) <= 10) add('10 Ingredients or Less', r);
    if (r.tags?.includes('game-day')) add('Game Day', r);
    if (totalTime(r) <= 30 && !r.methods.includes('30 Minutes or Less')) add('30 Minutes or Less', r);
  }
  return [...map.entries()].map(([label,items])=>({label, slug:catSlugs[label] || slugify(label), items})).sort((a,b)=>a.label.localeCompare(b.label));
};
export const catUrl = label => `/recipe-category/${catSlugs[label] || slugify(label)}/`;
