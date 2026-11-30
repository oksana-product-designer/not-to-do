// Throwaway: while a resting point holds, the page's scrolling is switched off (as the intro does), it comes back
// after the hold, and scrolling up lets go at once. Full day and Ways out, wheel and keys.
import { chromium } from 'playwright';
const [URL, W = '1050', H = '987'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(URL); await p.waitForTimeout(2500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(4000);
await p.mouse.move(500, 450);
const st = () => p.evaluate(() => { const hs = Math.round(document.getElementById('high-score').getBoundingClientRect().top + scrollY); const ways = hs - document.getElementById('ways-out').offsetHeight;
  return { y: Math.round(scrollY), day: ways - document.getElementById('full-day').offsetHeight, ways, held: document.documentElement.classList.contains('is-landing-held'), overflow: getComputedStyle(document.documentElement).overflowY }; });
const swipe = async (dir = 1) => { for (let i = 0; i < 18; i++) { await p.mouse.wheel(0, dir * Math.round(220 * Math.pow(0.86, i))); await p.waitForTimeout(16); } };
const show = (label, s) => console.log(`${W}x${H} ${label}: ${s.y === s.day ? 'on Full day' : s.y === s.ways ? 'on Ways out' : `at ${s.y - s.day} from Full day`}, scrolling ${s.held ? 'OFF (held)' : 'on'} (overflow ${s.overflow})`);
for (const key of ['day', 'ways']) {
  let s = await st();
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), s[key] - 300); await p.waitForTimeout(1500);
  await swipe(); await p.waitForTimeout(200); show(`${key}: swipe arrives, 0.2 s later`, await st());
  await p.waitForTimeout(2000); show(`${key}: 2.2 s later`, await st());
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), s[key] - 300); await p.waitForTimeout(1500);
  await swipe(); await p.waitForTimeout(150); s = await st(); show(`${key}: arrives again`, s);
  await swipe(-1); await p.waitForTimeout(600); show(`${key}: swipe up during the hold`, await st());
  s = await st();
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), s[key] - 500); await p.waitForTimeout(1500);
  await p.keyboard.press('PageDown'); await p.waitForTimeout(700); show(`${key}: Page Down from above`, await st());
  await p.keyboard.press('PageDown'); await p.waitForTimeout(300); show(`${key}: Page Down again at once`, await st());
  await p.waitForTimeout(1500);
}
await b.close();
