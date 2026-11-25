// Throwaway: Full day appears in place (frames), spacing, replay, pause.
import { chromium } from 'playwright';
const [URL, TAG = 'dev', SIZES = '1440x900,768x1024,390x844'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
for (const size of SIZES.split(',')) {
  const [w, h] = size.split('x').map(Number); const phone = w < 768;
  const p = await (await b.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })).newPage();
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(URL);
  if (!phone) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2500); await p.evaluate(() => document.querySelector('.skip-intro').click()); await p.waitForTimeout(3500);
  const top = await p.evaluate(() => document.getElementById('full-day').getBoundingClientRect().top + scrollY);
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top - h * 0.5); await p.waitForTimeout(1500);
  console.log(size, 'rising (half way): content hidden?', await p.evaluate(() => [getComputedStyle(document.querySelector('.day__sub')).opacity, getComputedStyle(document.querySelector('.day__moment')).opacity].join(' ')));
  await p.screenshot({ path: `design/screenshots/day2-${size}-0-rising-${TAG}.png` });
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top); const t0 = Date.now();
  for (const ms of [150, 500, 1000, 2600]) { const wt = ms - (Date.now() - t0); if (wt > 0) await p.waitForTimeout(wt); await p.screenshot({ path: `design/screenshots/day2-${size}-${ms}ms-${TAG}.png` }); }
  console.log(size, 'layout', JSON.stringify(await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const head = r('.day__head'), list = r('.day__moments'), nav = r('.nav__pill'); return { navBottom: Math.round(nav.bottom), headTop: Math.round(head.top), gapHeadToList: Math.round(list.top - head.bottom), listBottom: Math.round(list.bottom), screen: innerHeight, times: [...document.querySelectorAll('.day__time')].map((t) => t.textContent).join(' ') }; })));
  if (!phone) console.log(size, 'scene stopped in place:', await p.evaluate(() => window.__splineApp && window.__splineApp.isStopped));
  // replay: back up, then down again
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top - h); await p.waitForTimeout(800);
  console.log(size, 'after scrolling back up: is-day-in =', await p.evaluate(() => document.getElementById('full-day').classList.contains('is-day-in')));
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top); await p.waitForTimeout(2600);
  console.log(size, 'down again: plays, times', await p.evaluate(() => [...document.querySelectorAll('.day__time')].map((t) => t.textContent).join(' ')));
  await p.close();
}
await b.close();
