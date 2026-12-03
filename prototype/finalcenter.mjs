// Throwaway: Final's group centered on the screen (room above and below), and the gap to the footer.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
for (const [w, h] of [[1440, 900], [1110, 987], [768, 1024], [390, 844], [375, 667]]) {
  const phone = w < 768;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}) });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:5173/not-to-do/');
  if (!phone) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 });
  await p.waitForTimeout(1500); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
  await p.evaluate(() => scrollTo({ top: document.getElementById('final').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  await p.waitForTimeout(3500);
  const m = await p.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const g = r('.final__group'); const range = document.createRange(); range.selectNodeContents(document.querySelector('.footer p')); const f = range.getBoundingClientRect();
    return { group: [Math.round(g.top), Math.round(g.bottom)], roomAbove: Math.round(g.top), roomBelow: Math.round(innerHeight - g.bottom), centerOff: Math.round((g.top + g.bottom) / 2 - innerHeight / 2), subToButton: Math.round(r('.final__button').top - r('.final__sub').bottom), buttonToFooter: Math.round(f.top - r('.final__button').bottom), headerToTitle: Math.round(r('.final__title').top - r('.nav__pill').bottom) };
  });
  console.log(`${w}x${h}`, JSON.stringify(m));
  if ([1440, 390, 375].includes(w)) await p.screenshot({ path: `design/screenshots/final-${w}x${h}.png` });
  await ctx.close();
}
await b.close();
