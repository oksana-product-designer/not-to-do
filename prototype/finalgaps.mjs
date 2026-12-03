// Throwaway: Final's spacing at rest (header to title, part gaps, footer to the bottom) and footer vs the Spline badge
// (the badge is drawn by the scene: 274x72, 12px from the right and bottom edges, measured from screenshots).
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
for (const [w, h] of [[1440, 900], [1110, 987], [768, 1024], [390, 844], [375, 667]]) {
  const phone = w < 768;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}) });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1500);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
  await p.evaluate(() => scrollTo({ top: document.getElementById('final').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  await p.waitForTimeout(3000);
  const m = await p.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const range = document.createRange(); const ps = [...document.querySelectorAll('.footer p')];
    const lines = ps.map((e) => { range.selectNodeContents(e); const x = range.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top), Math.round(x.right), Math.round(x.bottom)]; });
    const badge = [innerWidth - 286, innerHeight - 84, innerWidth - 12, innerHeight - 12];
    const hit = lines.some((l) => l[2] > badge[0] && l[0] < badge[2] && l[3] > badge[1] && l[1] < badge[3]);
    return {
      headerToTitle: Math.round(r('.final__title').top - r('.nav__pill').bottom),
      titleToSub: Math.round(r('.final__sub').top - r('.final__title').bottom),
      subToButton: Math.round(r('.final__button').top - r('.final__sub').bottom),
      buttonToNote: Math.round(r('.final__note').top - r('.final__button').bottom),
      noteBottom: Math.round(r('.final__note').bottom),
      footerTop: lines[0][1], footerToBottom: Math.round(innerHeight - r('.footer').bottom + parseFloat(getComputedStyle(document.querySelector('.footer')).paddingBottom)),
      textToBottom: innerHeight - lines[1][3], badgeHit: hit, pageEnd: document.documentElement.scrollHeight - scrollY - innerHeight,
    };
  });
  console.log(`${w}x${h}`, JSON.stringify(m));
  if (w === 1110 || w === 1440 || w === 390) await p.screenshot({ path: `design/screenshots/final-${w}x${h}.png` });
  await ctx.close();
}
await b.close();
