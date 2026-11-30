// Throwaway: Full day's fade is never left half done. Short scrolls into the fade, down and up, then stop.
import { chromium } from 'playwright';
const [URL, W = '1440', H = '900'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(URL);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
await p.waitForTimeout(4000); await p.mouse.move(700, 450);
for (let i = 0; i < 64; i++) { await p.mouse.wheel(0, 70); await p.waitForTimeout(90); } // through the intro
await p.waitForTimeout(3000);
const pos = () => p.evaluate(() => {
  const ways = Math.round(document.getElementById('ways-out').getBoundingClientRect().top + scrollY);
  const day = ways - document.getElementById('full-day').offsetHeight;
  return { y: Math.round(scrollY), day, ways, op: getComputedStyle(document.querySelector('.day__inner')).opacity };
});
const at = async (label) => { const s = await pos(); const where = Math.abs(s.y - s.day) <= 2 ? 'ON FULL DAY' : Math.abs(s.y - s.ways) <= 2 ? 'ON WAYS OUT' : `MID FADE (${s.y - s.day}px past Full day)`; console.log(`${W}x${H} ${label}: ${where}, Full day opacity ${s.op}`); return s; };
let s = await pos();
await p.evaluate((y) => window.scrollTo({ top: y - 200, behavior: 'instant' }), s.day);
await p.waitForTimeout(800);
for (let i = 0; i < 18; i++) { await p.mouse.wheel(0, Math.round(220 * Math.pow(0.86, i))); await p.waitForTimeout(16); }
await p.waitForTimeout(1500); await at('swipe onto Full day');
for (const px of [60, 200, 500]) {
  for (let i = 0; i < px / 10; i++) { await p.mouse.wheel(0, 10); await p.waitForTimeout(16); }
  await p.waitForTimeout(200); const mid = await pos(); console.log(`   just after a ${px}px scroll down: ${mid.y - mid.day}px past`);
  await p.waitForTimeout(1500); await at(`stopped after ${px}px down`);
  for (let i = 0; i < px / 10; i++) { await p.mouse.wheel(0, -10); await p.waitForTimeout(16); }
  await p.waitForTimeout(1700); await at(`stopped after ${px}px back up`);
  await p.waitForTimeout(1200); // the next downward scroll is not held by Full day's resting point for long
}
await b.close();
