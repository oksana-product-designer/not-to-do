// Throwaway: Ways out on the clouded sky. With the 3D scene (GPU flags) at desktop sizes, and without it (phone).
// Shots: Full day half way through its exit, Ways out arrived. Reports whether the scene loaded and runs.
import { chromium } from 'playwright';
const URL = process.argv[2];
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
for (const [w, h] of JSON.parse(process.argv[3] || '[[1131,987],[1440,900],[390,844]]')) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(URL);
  if (w >= 768) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('scene did not load'));
  await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4500);
  const day = await p.evaluate(() => Math.round(document.getElementById('full-day').getBoundingClientRect().top + scrollY));
  const go = async (y, wait) => { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(wait); };
  const st = () => p.evaluate(() => ({ scene: document.getElementById('scene').classList.contains('is-loaded'), stopped: window.__splineApp?.isStopped ?? null, dayBg: getComputedStyle(document.getElementById('full-day')).backgroundColor }));
  await go(day, 2500); console.log(w, 'on Full day', JSON.stringify(await st()));
  await go(day + Math.round(h * 0.6), 2500); console.log(w, '60% into exit', JSON.stringify(await st()));
  await p.screenshot({ path: `design/screenshots/waysky-${w}x${h}-exit.png` });
  await go(day + h, 4500); console.log(w, 'at Ways out', JSON.stringify(await st()));
  await p.screenshot({ path: `design/screenshots/waysky-${w}x${h}-arrived.png` });
  if (w >= 768) {
    const c0 = await p.evaluate(() => { const r = document.querySelector('.ways__spot').getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
    await p.mouse.move(40, 140, { steps: 8 }); await p.waitForTimeout(900);
    const c1 = await p.evaluate(() => { const r = document.querySelector('.ways__spot').getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
    await p.screenshot({ path: `design/screenshots/waysky-${w}x${h}-cursor.png` });
    console.log(w, 'spot center at rest', c0, 'with the cursor in the top left', c1);
  }
  await p.close();
}
await b.close();
