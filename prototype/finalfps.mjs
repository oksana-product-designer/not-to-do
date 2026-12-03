// Throwaway: frame rate while scrolling from High score to Final (normal and CPU slowed 4x).
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
for (const rate of [1, 4]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:5173/not-to-do/');
  await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 });
  await p.waitForTimeout(1500); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
  const f = await p.evaluate(() => Math.round(document.getElementById('final').getBoundingClientRect().top + scrollY));
  await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), f - 900); await p.waitForTimeout(3500);
  const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await p.evaluate(() => { window.__f = []; let last = performance.now(); const tick = (t) => { window.__f.push(t - last); last = t; if (window.__f.length < 400) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  for (let i = 0; i < 90; i++) { await p.evaluate(() => scrollBy({ top: 10, behavior: 'instant' })); await p.waitForTimeout(16); }
  await p.waitForTimeout(800);
  const fr = await p.evaluate(() => window.__f.slice(2));
  const avg = fr.reduce((a, c) => a + c, 0) / fr.length;
  console.log(`cpu x${rate}: ${(1000 / avg).toFixed(1)} fps avg, ${fr.filter((x) => x > 33.4).length} frames over 33ms of ${fr.length}`);
  await p.close();
}
await b.close();
