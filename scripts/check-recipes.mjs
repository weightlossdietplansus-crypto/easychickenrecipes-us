import { readFileSync } from 'node:fs';
// Automated recipe guardrails (David, 2026-12-18 audit fixes).
// Fails the build on food-safety, time-sync and taxonomy regressions.
const recipes = JSON.parse(readFileSync(new URL('../src/data/recipes.json', import.meta.url), 'utf8'));
const site = readFileSync(new URL('../src/data/site.js', import.meta.url), 'utf8');
let failures = 0;
const fail = (slug, msg) => { console.log('FAIL', slug, msg); failures++; };
const total = r => r.prep + r.cook + (r.inactive || 0);

for (const r of recipes) {
  const all = JSON.stringify(r);
  // Storage: never more than 4 days in the fridge.
  if (/\b([5-9]|\d{2,})\s*(to\s*\d+\s*)?days?\b[^.]{0,40}(fridge|refrigerator)/i.test(r.storage) ||
      /(fridge|refrigerator)[^.]{0,40}\b([5-9]|\d{2,})\s*(to\s*\d+\s*)?days?\b/i.test(r.storage) ||
      /5 days in the refrigerator/i.test(all)) {
    fail(r.slug, 'storage exceeds 4 days in fridge: ' + r.storage);
  }
  // Never reheat leftovers in a slow cooker.
  if (/reheat[^.]{0,60}(slow cooker|crockpot)|(slow cooker|crockpot)[^.]{0,60}reheat/i.test(r.storage + ' ' + r.notes)) {
    fail(r.slug, 'slow-cooker leftover reheating guidance');
  }
  // Raw-chicken recipes must state 165°F.
  if (!all.includes('165°F')) fail(r.slug, 'missing 165°F guidance');
  // Mandatory chill/marinade in steps must be counted in total time,
  // unless prep already covers it.
  const steps = r.steps.map(s => s.text).join(' ');
  for (const m of steps.matchAll(/(chill|marinat\w*|refrigerat\w*)[^.]{0,60}?(at least\s*)?(\d+)\s*(minutes?|mins?)/gi)) {
    if (/if you have time/i.test(steps.slice(m.index, m.index + m[0].length + 30))) continue;
    const mins = Number(m[3]);
    if (mins >= 30 && (r.inactive || 0) < mins && r.prep < mins) {
      fail(r.slug, `mandatory ${mins}-min chill/marinade not in total time`);
    }
  }
  // 30 Minutes or Less tag must match total time.
  if (r.methods.includes('30 Minutes or Less') && total(r) > 30) {
    fail(r.slug, `tagged 30 Minutes or Less but total is ${total(r)}`);
  }
  // Title/meta minute claims must match total time.
  const claim = (r.seoTitle || '').match(/\((\d+)\s*Mins?\)/i);
  if (claim && Number(claim[1]) !== total(r)) {
    fail(r.slug, `seoTitle claims ${claim[1]} mins, total is ${total(r)}`);
  }
}
// No auto-generated duplicate category titles like "Chicken Chicken".
for (const m of site.matchAll(/label: '([^']+)'/g)) {
  const heading = m[1].includes('Chicken') ? `${m[1]} Recipes` : `${m[1]} Chicken Recipes`;
  if (/Chicken Chicken/.test(heading)) fail('site.js', `category label "${m[1]}" renders "${heading}"`);
}
console.log(`Checked ${recipes.length} recipes. Recipe guardrail failures: ${failures}`);
process.exit(failures ? 1 : 0);
