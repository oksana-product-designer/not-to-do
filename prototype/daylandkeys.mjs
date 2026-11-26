// Throwaway: Full day landing by keyboard (Page Down) at phone and desktop sizes; scrolling up is never held.
import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(process.argv[2]); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
  const day = await p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY), process.argv[3] || 'full-day');
  await p.evaluate((y) => scrollTo({ top: y - 300, behavior: 'instant' }), day); await p.waitForTimeout(800);
  await p.mouse.click(w / 2, h - 5).catch(() => {}); await p.evaluate(() => document.activeElement?.blur());
  const at = () => p.evaluate((d) => Math.round(scrollY - d), day);
  await p.keyboard.press('PageDown'); await p.waitForTimeout(700); const a = await at();
  await p.keyboard.press('PageDown'); await p.waitForTimeout(500); const b2 = await at();
  await p.waitForTimeout(1200); await p.keyboard.press('PageDown'); await p.waitForTimeout(900); const c = await at();
  await p.keyboard.press('PageUp'); await p.waitForTimeout(900); const d = await at();
  console.log(`${w}x${h} | Page Down from 300px above: ${a}px from target | again at once: ${b2} | again after 1.2s: ${c} | Page Up: ${d}`);
  await p.close();
}
await b.close();
