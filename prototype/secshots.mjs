// Throwaway: each section at its resting point after its entrance, for a contact sheet.
import { chromium } from 'playwright';
const [URL, W, H] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
await p.goto(URL);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 30000 }).catch(() => {});
await p.waitForTimeout(2500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(4500);
const spots = {
  hero: () => document.getElementById('act').offsetTop,
  htp: () => document.getElementById('how-to-play').getBoundingClientRect().top + scrollY,
  day: () => { const h = document.getElementById('high-score'); return h.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(h).marginTop) || 0) - document.getElementById('ways-out').offsetHeight - document.getElementById('full-day').offsetHeight; },
  ways: () => { const h = document.getElementById('high-score'); return h.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(h).marginTop) || 0) - document.getElementById('ways-out').offsetHeight; },
  hs: () => document.getElementById('high-score').getBoundingClientRect().top + scrollY,
};
for (const [name, at] of Object.entries(spots)) {
  const y = await p.evaluate(`(${at.toString()})()`);
  await p.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), Math.round(y));
  await p.waitForTimeout(4000);
  await p.screenshot({ path: `design/screenshots/secondary-${W}x${H}-${name}.png` });
}
await b.close();
