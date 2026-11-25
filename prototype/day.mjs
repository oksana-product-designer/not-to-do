// Throwaway: Full day screenshots (entering, mid-ticking, fully shown, reduced motion) and scene pause state.
import { chromium } from 'playwright';
const [URL, TAG = 'dev', SIZES = '1440x900,768x1024,390x844'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
for (const size of SIZES.split(',')) {
  const [w, h] = size.split('x').map(Number); const phone = w < 768;
  const p = await (await b.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })).newPage();
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(URL);
  if (!phone) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('no scene'));
  await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('.skip-intro').click()); // enter like a reader: Skip intro
  await p.waitForTimeout(4000);
  const top = await p.evaluate(() => document.getElementById('full-day').getBoundingClientRect().top + scrollY);
  const listTop = await p.evaluate(() => document.querySelector('.day__moments').getBoundingClientRect().top + scrollY);
  // bring the moments into view
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), listTop - h * 0.7);
  await p.waitForTimeout(220); await p.screenshot({ path: `design/screenshots/day-${size}-1-entering-${TAG}.png` });
  await p.waitForTimeout(500); await p.screenshot({ path: `design/screenshots/day-${size}-2-ticking-${TAG}.png` });
  console.log(size, 'mid ticking times:', await p.evaluate(() => [...document.querySelectorAll('.day__time')].map((t) => t.textContent).join(' ')));
  await p.waitForTimeout(2500);
  // fully shown: section top at the top of the screen
  await p.waitForTimeout(1000); await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top); await p.waitForTimeout(600);
  await p.screenshot({ path: `design/screenshots/day-${size}-3-shown-${TAG}.png` });
  console.log(size, 'final times:', await p.evaluate(() => [...document.querySelectorAll('.day__time')].map((t) => t.textContent).join(' ')),
    '| scene stopped:', await p.evaluate(() => window.__splineApp ? window.__splineApp.isStopped : 'no scene'));
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top - h * 0.3); await p.waitForTimeout(600);
  console.log(size, 'section partly in view -> scene stopped:', await p.evaluate(() => window.__splineApp ? window.__splineApp.isStopped : 'no scene'));
  await p.close();
  const r = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', ...(phone ? { isMobile: true } : {}) })).newPage();
  await r.goto(URL + '#full-day'); await r.waitForTimeout(1200);
  await r.screenshot({ path: `design/screenshots/day-${size}-4-reduced-${TAG}.png` });
  console.log(size, 'reduced times:', await r.evaluate(() => [...document.querySelectorAll('.day__time')].map((t) => t.textContent).join(' ')));
  await r.close();
}
await b.close();
