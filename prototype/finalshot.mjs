// Throwaway: Final and footer screenshots and measurements. Usage: node prototype/finalshot.mjs [reduce] [url]
import { chromium } from 'playwright';
const reduce = process.argv[2] === 'reduce';
const url = process.argv[3] || 'http://127.0.0.1:5173/not-to-do/';
const sizes = [[1440, 900], [768, 1024], [390, 844], [375, 667]];
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
for (const [w, h] of sizes) {
  const phone = w < 768;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? 'reduce' : 'no-preference', ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) });
  const p = await ctx.newPage();
  await p.goto(url + '#final'); await p.waitForTimeout(phone || reduce ? 2500 : 6000);
  await p.evaluate(() => { const f = document.getElementById('final'); scrollTo({ top: f.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
  await p.waitForTimeout(2500);
  const m = await p.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom), Math.round(b.left), Math.round(b.right)]; };
    return { final: r('#final'), title: r('.final__title'), group: r('.final__group'), button: r('.final__button'), note: r('.final__note'), header: r('.nav__pill'), footer: r('.footer'), scene: document.getElementById('scene').classList.contains('is-loaded') };
  });
  console.log(w + 'x' + h, JSON.stringify(m));
  const tag = `${w}x${h}${reduce ? '-reduced' : ''}`;
  await p.screenshot({ path: `design/screenshots/final-${tag}.png` });
  await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await p.waitForTimeout(800);
  const end = await p.evaluate(() => { const f = document.querySelector('.footer').getBoundingClientRect(); return { footerBottom: Math.round(f.bottom), vh: innerHeight, docEnd: document.documentElement.scrollHeight - scrollY }; });
  console.log('  bottom', JSON.stringify(end));
  await p.screenshot({ path: `design/screenshots/footer-${tag}.png` });
  await ctx.close();
}
await b.close();
