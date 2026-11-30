// Throwaway: for a map of old token -> new token, compares the value the old one had on :root in the baseline
// (rootvars-before.json from refactorshots.mjs) with the new one's value now, at four sizes.
// A new token may live on a section root instead of :root: give "name@selector". Usage: node prototype/valcheck.mjs DUMPDIR MAP.json
import { chromium } from 'playwright';
import fs from 'fs';
const [DUMP, MAP] = process.argv.slice(2);
const before = JSON.parse(fs.readFileSync(`${DUMP}/rootvars-before.json`));
const map = JSON.parse(fs.readFileSync(MAP));
const b = await chromium.launch();
let bad = 0, n = 0;
for (const size of Object.keys(before)) {
  const [w, h] = size.split('x').map(Number);
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto('http://localhost:5173/not-to-do/'); await p.waitForTimeout(800);
  const now = await p.evaluate((m) => Object.fromEntries(Object.values(m).map((spec) => {
    const [name, sel] = spec.split('@'); const el = sel ? document.querySelector(sel) : document.documentElement;
    return [spec, el ? getComputedStyle(el).getPropertyValue(name).trim() : 'NO ELEMENT ' + sel];
  })), map);
  const norm = (v) => (v || '').replace(/\s+/g, ' ').replace(/(\d)\.0+(?!\d)/g, '$1');
  for (const [o, spec] of Object.entries(map)) {
    n++;
    if (norm(before[size][o]) !== norm(now[spec])) { bad++; console.log(size, o, JSON.stringify(before[size][o]), '->', spec, JSON.stringify(now[spec])); }
  }
  await p.close();
}
await b.close();
console.log(`${n - bad}/${n} identical`);
