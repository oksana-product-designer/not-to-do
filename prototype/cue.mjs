// Throwaway: the scroll cue in Main Black, on the hero (1440, 390) and the intro; contrast against what is behind it.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(2500);
  await p.screenshot({ path: `design/screenshots/cue-intro-${w}x${h}.png` });
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(6000);
  const c = await p.evaluate(() => { const e = document.querySelector('#hero .scroll-cue__inner'); const r = e.getBoundingClientRect(); return { color: getComputedStyle(e).color, x: r.left, y: r.top, w: r.width, h: r.height }; });
  console.log(w, 'hero cue color', c.color);
  await p.screenshot({ path: `design/screenshots/cue-hero-${w}x${h}.png` });
  await p.addStyleTag({ content: '#hero .scroll-cue { visibility: hidden !important; }' }); await p.waitForTimeout(300);
  await p.screenshot({ path: `prototype/cue-bg-${w}.png`, clip: { x: c.x, y: c.y, width: c.w, height: c.h } });
  await p.close();
}
await b.close();
