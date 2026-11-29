// Throwaway: keyboard landings on every resting point. From above each stop: one key press should land exactly on it,
// an immediate second press is held, a press after the rest moves on. Page Up is never held.
import { chromium } from 'playwright';
const URL = process.argv[2];
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4500);
  const stops = await p.evaluate(() => { const a = document.getElementById('act'); const top = (id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY); return { problem: Math.round(a.offsetTop + innerHeight * 2.2), htp: top('how-to-play'), fullDay: top('full-day'), waysOut: top('ways-out') }; });
  for (const [name, stop] of Object.entries(stops)) {
    for (const [key, from, presses] of [['PageDown', 300, 1], ['Space', 300, 1], ['ArrowDown', 150, 6]]) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), stop - from); await p.waitForTimeout(1500);
      await p.evaluate(() => document.activeElement?.blur());
      for (let i = 0; i < presses; i++) { await p.keyboard.press(key); await p.waitForTimeout(120); }
      await p.waitForTimeout(800); const landed = await p.evaluate((s) => Math.round(scrollY - s), stop);
      await p.keyboard.press(key); await p.waitForTimeout(500); const held = await p.evaluate((s) => Math.round(scrollY - s), stop);
      await p.waitForTimeout(1200); await p.keyboard.press(key); await p.waitForTimeout(900); const moved = await p.evaluate((s) => Math.round(scrollY - s), stop);
      console.log(`${w} ${name.padEnd(8)} ${key.padEnd(9)} landed ${String(landed).padStart(4)} | again at once ${String(held).padStart(4)} | after the rest ${String(moved).padStart(5)}`);
    }
  }
  const before = await p.evaluate(() => scrollY); await p.keyboard.press('PageUp'); await p.waitForTimeout(800);
  console.log(`${w} Page Up moved ${Math.round(before - await p.evaluate(() => scrollY))}px up`);
  await p.close();
}
await b.close();
