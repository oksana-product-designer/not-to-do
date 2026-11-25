// Throwaway: open the page at deep links and check it can be scrolled freely (no hold at the hero).
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const hash of ['#how-to-play', '#full-day', '#hero']) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
    p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
    await p.goto(process.argv[2] + hash); await p.waitForTimeout(3500);
    const s = await p.evaluate((hash) => ({ y: Math.round(scrollY), targetTop: Math.round(document.querySelector(hash).getBoundingClientRect().top), held: document.documentElement.classList.contains('is-scroll-held'), lingering: document.documentElement.classList.contains('is-intro-lingering'), hero: document.getElementById('hero').className.replace('hero ', '') }), hash);
    const dayTop = await p.evaluate(() => document.getElementById('full-day').getBoundingClientRect().top + scrollY);
    await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), dayTop); await p.waitForTimeout(800);
    const after = await p.evaluate(() => Math.round(document.getElementById('full-day').getBoundingClientRect().top));
    console.log(w, hash, JSON.stringify(s), '| then scroll to Full day -> its top at', after, after === 0 ? '(free)' : '(HELD BACK)');
    await p.close();
  }
}
await b.close();
