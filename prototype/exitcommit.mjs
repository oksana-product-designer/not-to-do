// Throwaway: leaving Full day or Ways out takes a deliberate scroll. From each resting point (after its hold):
// slow nudges of a few sizes and one trackpad swipe, down and then up; reports where the page settles.
import { chromium } from 'playwright';
const [URL, W = '1440', H = '900'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(URL); await p.waitForTimeout(2500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(4000); // Skip intro
await p.mouse.move(700, 450);
const tops = () => p.evaluate(() => {
  const hs = Math.round(document.getElementById('high-score').getBoundingClientRect().top + scrollY);
  const ways = hs - document.getElementById('ways-out').offsetHeight;
  return { y: Math.round(scrollY), day: ways - document.getElementById('full-day').offsetHeight, ways, hs };
});
const name = (t) => Object.entries({ 'Full day': t.day, 'Ways out': t.ways, 'High score': t.hs }).find(([, v]) => Math.abs(v - t.y) <= 2)?.[0] || `HALF WAY (${t.y - t.day})`;
const nudge = async (px) => { const n = Math.abs(px) / 10; for (let i = 0; i < n; i++) { await p.mouse.wheel(0, Math.sign(px) * 10); await p.waitForTimeout(16); } };
const swipe = async (dir) => { for (let i = 0; i < 18; i++) { await p.mouse.wheel(0, dir * Math.round(220 * Math.pow(0.86, i))); await p.waitForTimeout(16); } };
const settle = async (label) => { await p.waitForTimeout(2200); console.log(`${W}x${H} ${label}: on ${name(await tops())}`); };
for (const [from, next] of [['day', 'Ways out'], ['ways', 'High score']]) {
  const rest = async () => { const t = await tops(); await p.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), t[from]); await p.waitForTimeout(400); await p.mouse.wheel(0, 10); await p.waitForTimeout(1600); }; // arrive and sit out the hold
  for (const px of [100, 250]) { await rest(); await nudge(px); await settle(`${px}px nudge down from ${from}`); }
  await rest(); await nudge(450); await settle(`450px slow scroll down from ${from}`);
  await rest(); await swipe(1); await settle(`swipe down from ${from} (expect ${next})`);
  for (const px of [100, 250]) { await p.waitForTimeout(300); await nudge(-px); await settle(`${px}px nudge up from ${next}`); }
  await swipe(-1); await settle(`swipe up from ${next}`);
}
await b.close();
