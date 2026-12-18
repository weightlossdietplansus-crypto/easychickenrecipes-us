import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const banned=['delve','tapestry','elevate','game-changer','look no further','without further ado','mouthwatering','decadent','culinary journey','burst of flavor','testament','unlock','in today\'s fast-paced world'];
let files=0, failures=0;
function walk(dir){for(const f of readdirSync(dir)){const p=join(dir,f);if(statSync(p).isDirectory())walk(p);else if(p.endsWith('.html'))check(p);}}
function check(p){files++;const html=readFileSync(p,'utf8').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'');
const text=html.replace(/<[^>]+>/g,' ');
for(const b of banned){if(text.toLowerCase().includes(b)){console.log('BANNED',b,p);failures++;}}
if(/[—–]/.test(text)){console.log('DASH',p);failures++;}
if(/--/.test(text)){console.log('DOUBLE HYPHEN',p);failures++;}}
walk('dist');
console.log(`Checked ${files} HTML files. Guardrail failures: ${failures}`);
process.exit(failures?1:0);
