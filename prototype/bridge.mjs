// Throwaway: frames from the end of How to play into Full day.
import { chromium } from 'playwright';
const [URL, TAG = 'dev', SIZES = '1440x900,390x844'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
for (const size of SIZES.split(',')) {
  const [w, h] = size.split('x').map(Number); const phone = w < 768;
  const p = await (await b.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })).newPage();
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(URL);
  if (!phone) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('no scene'));
  await p.waitForTimeout(2500); await p.evaluate(() => document.querySelector('.skip-intro').click()); await p.waitForTimeout(3500);
  const { htpEnd, dayTop, gap } = await p.evaluate(() => { const s = document.getElementById('how-to-play'); const d = document.getElementById('full-day'); return { htpEnd: s.getBoundingClientRect().bottom + scrollY - innerHeight, dayTop: d.getBoundingClientRect().top + scrollY, gap: parseFloat(getComputedStyle(d).marginTop) }; });
  console.log(size, 'gap', gap);
  const span = dayTop - htpEnd;
  for (const [name, f] of [['a-leaving', 0.15], ['b-clouds', 0.45], ['c-emerging', 0.7], ['d-arrived', 1]]) {
    await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), htpEnd + span * f); await p.waitForTimeout(2600);
    await p.screenshot({ path: `design/screenshots/bridge-${size}-${name}-${TAG}.png` });
  }
  await p.close();
}
await b.close();
