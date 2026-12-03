// Throwaway: the High score to Final move mid-way (wheel scrolling, screenshot while it moves).
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:5173/not-to-do/');
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 });
await p.waitForTimeout(1500); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
const f = await p.evaluate(() => Math.round(document.getElementById('final').getBoundingClientRect().top + scrollY));
await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), f - 900); await p.waitForTimeout(3500);
await p.mouse.move(720, 450);
for (let i = 0; i < 40; i++) { await p.evaluate(() => scrollBy({ top: 11, behavior: 'instant' })); await p.waitForTimeout(16); }
await p.waitForTimeout(60);
console.log(await p.evaluate(() => ({ y: scrollY, hsOp: getComputedStyle(document.getElementById('high-score')).opacity })));
await p.screenshot({ path: 'design/screenshots/hs-to-final-50-1440x900.png' });
await b.close();
