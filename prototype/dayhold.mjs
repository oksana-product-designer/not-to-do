// Throwaway: does Full day hold against different inputs? Starts 300px above its resting point, then scrolls
// down with one kind of input and reports where the page ends (0 = on Full day, >0 = slid past into the fade).
import { chromium, webkit } from 'playwright';
const [URL, W = '1440', H = '900', SMOOTH = '1'] = process.argv.slice(2);
const ENGINE = process.env.ENGINE === 'webkit' ? webkit : chromium;
const b = await ENGINE.launch(ENGINE === webkit ? {} : { args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', ...(SMOOTH === '1' ? ['--enable-smooth-scrolling'] : [])] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
await p.goto(URL);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
await p.waitForTimeout(3000);
const stopY = () => p.evaluate(() => { const s = document.getElementById('full-day'); return Math.round(s.getBoundingClientRect().top + scrollY); });
const tests = {
  'warm-up': async () => {},
  'mouse wheel notches (100px, 80ms)': async () => { for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(80); } },
  'fast mouse wheel (100px, 20ms)': async () => { for (let i = 0; i < 20; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(20); } },
  'trackpad flick': async () => { for (let i = 0; i < 30; i++) { await p.mouse.wheel(0, Math.round(300 * Math.pow(0.9, i))); await p.waitForTimeout(16); } },
  'slow trackpad drag (8px)': async () => { for (let i = 0; i < 80; i++) { await p.mouse.wheel(0, 8); await p.waitForTimeout(16); } },
  'Page Down x3': async () => { for (let i = 0; i < 3; i++) { await p.keyboard.press('PageDown'); await p.waitForTimeout(150); } },
  'Arrow Down held': async () => { for (let i = 0; i < 25; i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(33); } },
};
await p.mouse.move(700, 450);
for (const [name, run] of Object.entries(tests)) {
  // go up past How to play (a real scroll up, so every section resets), then jump to 300px above Full day
  await p.evaluate(() => window.scrollTo({ top: document.getElementById('how-to-play').offsetTop, behavior: 'instant' }));
  await p.waitForTimeout(800);
  let stop = await stopY();
  await p.evaluate((y) => window.scrollTo({ top: y - 300, behavior: 'instant' }), stop);
  await p.waitForTimeout(1500);
  const before = await p.evaluate(() => Math.round(scrollY));
  stop = await stopY(); // before the pin takes hold, the section's own position is its resting point
  await run();
  await p.waitForTimeout(1200);
  const y = await p.evaluate(() => Math.round(scrollY));
  console.log(`${W}x${H} ${name} (start ${before - stop}): ${y - stop >= 0 ? '+' : ''}${y - stop}px from Full day`);
}
await b.close();
