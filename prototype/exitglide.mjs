// Throwaway: the pinned fades (Full day → Ways out, Ways out → High score) never stop half way. For each, from the
// first section's resting point: a short scroll down then stop (expect: on the next section), then from there a
// short scroll up then stop (expect: back on the first). Scrolls are set directly, after "Skip intro".
import { chromium } from 'playwright';
const [URL, W = '1440', H = '900'] = process.argv.slice(2);
const phone = +W < 768;
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: +W, height: +H }, hasTouch: phone, isMobile: phone });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(URL); await p.waitForTimeout(2500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(4000); // Skip intro
const tops = () => p.evaluate(() => {
  const hs = Math.round(document.getElementById('high-score').getBoundingClientRect().top + scrollY);
  const ways = hs - document.getElementById('ways-out').offsetHeight;
  const day = ways - document.getElementById('full-day').offsetHeight;
  return { y: Math.round(scrollY), day, ways, hs, max: document.documentElement.scrollHeight - innerHeight };
});
const name = (t) => Object.entries({ 'Full day': t.day, 'Ways out': t.ways, 'High score': t.hs }).find(([, v]) => Math.abs(v - t.y) <= 2)?.[0] || `HALF WAY (${t.y})`;
const go = async (y) => { await p.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y); };
for (const [from, to] of [['day', 'ways'], ['ways', 'hs']]) {
  let t = await tops();
  await go(t[from]); await p.waitForTimeout(1500);
  await go(t[from] + 30); await p.waitForTimeout(60); await go(t[from] + 120); // a short scroll down, then still
  await p.waitForTimeout(1800); t = await tops(); console.log(`${W}x${H} 120px down from ${from}: on ${name(t)}`, to === "hs" ? await p.evaluate(() => `High score played: ${document.getElementById("high-score").classList.contains("is-hs-in")}, number ${document.querySelector(".hs__number .hs__digits").textContent}`) : "");
  await go(t[to] - 30); await p.waitForTimeout(60); await go(t[to] - 120); // a short scroll up, then still
  await p.waitForTimeout(1800); t = await tops(); console.log(`${W}x${H} 120px up from ${to}: on ${name(t)}`);
}
const t = await tops(); console.log(`page end ${t.max}, High score top ${t.hs}`);
await b.close();
