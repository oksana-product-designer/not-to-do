// Throwaway: trace the swipe from Full day to Ways out (where does it stop, and why).
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(process.argv[2]);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
await p.waitForTimeout(2000);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
const day = await p.evaluate(() => Math.round(document.getElementById('full-day').getBoundingClientRect().top + scrollY));
await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), day); await p.waitForTimeout(2500);
const ways = await p.evaluate(() => Math.round(document.getElementById('ways-out').getBoundingClientRect().top + scrollY));
console.log('full day', day, 'ways', ways);
await p.evaluate(() => { window.__t = []; const t0 = performance.now(); addEventListener('scroll', () => __t.push([Math.round(performance.now() - t0), Math.round(scrollY), Math.round(document.getElementById('ways-out').getBoundingClientRect().top + scrollY), document.getElementById('ways-out').classList.contains('is-ways-pinned') ? 'P' : '-']), { capture: true, passive: true }); });
await p.mouse.move(700, 450);
for (let i = 0; i < 18; i++) { await p.mouse.wheel(0, Math.round(220 * Math.pow(0.86, i))); await p.waitForTimeout(16); }
await p.waitForTimeout(1500);
await p.evaluate(() => { __t.length = 0; window.__landDebug = []; });
for (let i = 0; i < 18; i++) { await p.mouse.wheel(0, Math.round(220 * Math.pow(0.86, i))); await p.waitForTimeout(16); }
await p.waitForTimeout(1500);
const t = await p.evaluate(() => __t);
console.log(JSON.stringify(await p.evaluate(() => window.__landDebug)));
console.log(t.map((e) => e.join(':')).join('  '));
await b.close();
