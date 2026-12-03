import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.getElementById('ways-out').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { const t = document.querySelectorAll('#ways-out .ways__task'); const a = t[0].getBoundingClientRect(), c = t[1].getBoundingClientRect(); return { x: a.left, y: a.top, h: c.bottom - a.top }; });
  await p.screenshot({ path: `prototype/waystick-${w}.png`, clip: { x: r.x - 4, y: r.y, width: 200, height: r.h } });
  await p.close();
}
await b.close();
