// Throwaway: Ways out to High score through the cloud stretch. Screenshots along the way (contact sheet), with the
// scroll position given as a share of the whole hand-over (Ways out at the top = 0, High score at the top = 1).
import { chromium } from 'playwright';
const [URL, W = '1440', H = '900', OUT = 'design/screenshots/hs-bridge'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(URL);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
await p.waitForTimeout(2500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(4000);
const g = await p.evaluate(() => { const hs = document.getElementById('high-score'); const top = Math.round(hs.getBoundingClientRect().top + scrollY); const m = parseFloat(getComputedStyle(hs).marginTop) || 0; const ways = top - m - document.getElementById('ways-out').offsetHeight; return { ways, hs: top, bridge: m }; });
console.log(`${W}x${H} Ways out rests at ${g.ways}, High score at ${g.hs}, stretch ${g.bridge}px, hand-over ${g.hs - g.ways}px = ${((g.hs - g.ways) / +H).toFixed(2)} screens`);
for (const share of (process.env.SHARES || "0,0.15,0.3,0.45,0.6,0.75,0.9,1").split(",").map(Number)) {
  const y = Math.round(g.ways + share * (g.hs - g.ways));
  await p.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y);
  await p.waitForTimeout(share === 1 ? 3500 : 1800);
  const o = await p.evaluate(() => getComputedStyle(document.querySelector('.ways__stage')).opacity);
  await p.screenshot({ path: `${OUT}-${W}x${H}-${String(Math.round(share * 100)).padStart(3, '0')}.png` });
  console.log(`  ${Math.round(share * 100)}%: Ways out content opacity ${(+o).toFixed(2)}`);
}
await b.close();
