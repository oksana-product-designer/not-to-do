// Throwaway: High score leaving for Final, frames at 0, 25, 50 and 100% of one screen of scroll (scrolled in small steps).
import { chromium } from 'playwright';
const [W, H] = [Number(process.argv[2] || 1440), Number(process.argv[3] || 900)];
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const p = await b.newPage({ viewport: { width: W, height: H } });
await p.goto('http://127.0.0.1:5173/not-to-do/');
if (W >= 768) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 });
await p.waitForTimeout(1500); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
const f = await p.evaluate(() => Math.round(document.getElementById('final').getBoundingClientRect().top + scrollY));
await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), f - H); await p.waitForTimeout(3500);
await p.mouse.move(W / 2, H / 2);
const shots = [];
for (const share of [0, 0.25, 0.5, 1]) {
  const goal = Math.round(f - H + share * H);
  while (await p.evaluate(() => scrollY) < goal) { await p.evaluate((g) => scrollTo({ top: Math.min(g, scrollY + 12), behavior: 'instant' }), goal); await p.waitForTimeout(16); }
  await p.waitForTimeout(share === 1 ? 2500 : 700);
  const path = `design/screenshots/hs-exit-${share * 100}-${W}x${H}.png`;
  await p.screenshot({ path }); shots.push(path);
  console.log(share, await p.evaluate(() => getComputedStyle(document.getElementById('high-score')).opacity));
}
await b.close();
