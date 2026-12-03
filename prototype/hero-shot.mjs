// Throwaway: the hero once its entrance has played, at 1440x900 and 390x844.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1200);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(6000);
  const r = await p.evaluate(() => { const a = document.querySelector('.hero__actions'), b = a.querySelector('.button').getBoundingClientRect(), s = document.querySelector('.hero__sub').getBoundingClientRect();
    return { links: a.children.length, buttonCenter: Math.round(b.left + b.width / 2), screenCenter: innerWidth / 2, gapUnderSub: Math.round(b.top - s.bottom) }; });
  console.log(`${w}x${h}`, JSON.stringify(r), 'errors:', errors.length);
  await p.screenshot({ path: `design/screenshots/hero-${w}x${h}.png` });
}
await b.close();
