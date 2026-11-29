// Throwaway: High score screenshots and measurements. Usage: node prototype/hsshot.mjs URL [reduce|motion] [tag] [sizes JSON]
import { chromium } from 'playwright';
const [URL, mode = 'reduce', tag = 'static', sizes] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
for (const [w, h] of (sizes ? JSON.parse(sizes) : [[1440, 900], [768, 1024], [390, 844], [375, 667]])) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference' });
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(URL);
  if (w >= 768 && mode !== 'reduce') await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('scene did not load'));
  await p.waitForTimeout(1500);
  if (mode !== 'reduce') { await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000); }
  await p.evaluate(() => { const s = document.getElementById('high-score'); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
  await p.waitForTimeout(mode === 'reduce' ? 800 : 4500);
  const m = await p.evaluate(() => {
    const nav = document.querySelector('.nav__inner, .nav').getBoundingClientRect().bottom;
    const g = document.querySelector('.hs__group').getBoundingClientRect();
    const l = document.querySelector('.hs__label').getBoundingClientRect();
    return { headerToLabel: Math.round(l.top - nav), groupBottom: Math.round(g.bottom), freeBelow: Math.round(innerHeight - g.bottom), number: document.querySelector('.hs__number .hs__digits').textContent, stats: [...document.querySelectorAll('.hs__stat .hs__digits')].map((e) => e.textContent).join(' / '), overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  console.log(`${w}x${h}`, JSON.stringify(m));
  await p.screenshot({ path: `design/screenshots/hs-${w}x${h}-${tag}.png` });
  await p.close();
}
await b.close();
