import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1200);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(6000);
  console.log(w, JSON.stringify(await p.evaluate(() => {
    const f = (s) => { const e = document.querySelector(s), c = getComputedStyle(e), r = e.getBoundingClientRect(); return [c.fontSize, c.lineHeight, c.fontWeight, Math.round(r.height), Math.round(r.top + r.height / 2)]; };
    return { button: f('#hero .hero__actions .button'), link: f('#hero .text-link'), cue: getComputedStyle(document.querySelector('#hero .scroll-cue')).color };
  })));
  await p.screenshot({ path: `design/screenshots/hero-${w}x${h}.png` });
  await p.close();
}
await b.close();
