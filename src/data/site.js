import recipes from './recipes.json';
export { recipes };
export const slugify = s => s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Pantry staples (salt, pepper, oil, water) and optional extras are listed in
// recipes but do not count toward the "10 ingredients or less" badge.
export const isStaple = name => /^(kosher salt|sea salt|table salt|salt|black pepper|ground black pepper|olive oil|vegetable oil|canola oil|avocado oil|cooking spray|water)\b/i.test(name.trim()) || /, optional$/i.test(name.trim());
export const ingCount = r => r.ingredientGroups.reduce((n,g)=>n+g.items.filter(i=>!isStaple(i.name)).length,0);
export const totalTime = r => r.prep + r.cook;
export const fmtTime = m => { if (m < 60) return `${m} mins`; const h = Math.floor(m/60), rem = m % 60; const hr = `${h} ${h===1?'hr':'hrs'}`; return rem ? `${hr} ${rem} ${rem===1?'min':'mins'}` : hr; };
export const img = (r,kind) => `/images/recipes/${r.slug}-${kind}.webp`;
export const categories = () => {
  const map = new Map();
  const add = (label, r) => { if(!map.has(label)) map.set(label, []); map.get(label).push(r); };
  for (const r of recipes) {
    add(r.course, r); add(r.type, r); add(r.cut+' Chicken', r); add(r.cuisine, r);
    for (const m of r.methods) add(m, r);
    if (ingCount(r) <= 5) add('5 Ingredients or Less', r);
    if (ingCount(r) <= 7) add('7 Ingredients or Less', r);
    if (ingCount(r) <= 10) add('10 Ingredients or Less', r);
    if (r.tags?.includes('game-day')) add('Game Day', r);
    if (totalTime(r) <= 30 && !r.methods.includes('30 Minutes or Less')) add('30 Minutes or Less', r);
  }
  return [...map.entries()].map(([label,items])=>({label, slug:slugify(label), items})).sort((a,b)=>a.label.localeCompare(b.label));
};
export const catUrl = label => `/recipe-category/${slugify(label)}/`;
