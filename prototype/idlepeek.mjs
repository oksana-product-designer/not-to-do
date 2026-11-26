// Throwaway: the idle dip at the top must not leave the hero "already played".
// Wait idle at the top (the dip plays), then scroll quickly ahead through the intro and log when the hero
// headline appears versus when the intro's last line is done. Screenshot the moment the lines finish.
import { chromium } from 'playwright';
const [URL, tag = 'now'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1131, height: 987 } });
await p.goto(URL);
await p.evaluate(() => {
  window.__ev = []; const t0 = performance.now(); const log = (m) => __ev.push(`${Math.round(performance.now() - t0)}ms y${Math.round(scrollY)} ${m}`);
  new MutationObserver(() => log('hero: ' + document.getElementById('hero').className)).observe(document.getElementById('hero'), { attributes: true, attributeFilter: ['class'] });
  addEventListener('intro:lines', (e) => log('intro lines done=' + e.detail.done));
});
await p.waitForTimeout(+(process.argv[4] || 9000)); // idle: the dip plays at 6 s and is over by about 7.7 s
await p.mouse.move(560, 500);
for (let i = 0; i < 40; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(40); } // scroll ahead fast
let shot = false;
for (let i = 0; i < 110; i++) {
  await p.waitForTimeout(100);
  const done = await p.evaluate(() => __ev.some((e) => e.includes('done=true')));
  if (done && !shot) { await p.waitForTimeout(300); await p.screenshot({ path: `design/screenshots/idlepeek-${tag}.png` }); shot = true; }
}
console.log((await p.evaluate(() => __ev)).join('\n'));
await b.close();
