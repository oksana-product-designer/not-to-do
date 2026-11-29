// Throwaway: Ways out after the window changes size (wide to phone and back): are the pills on screen?
import { chromium } from 'playwright';
const URL = process.argv[2];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(URL); await p.waitForTimeout(1500);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
const go = async () => { await p.evaluate(() => scrollTo({ top: document.getElementById('ways-out').getBoundingClientRect().top + scrollY, behavior: 'instant' })); await p.waitForTimeout(3500); };
const report = (label) => p.evaluate((label) => {
  const pills = [...document.querySelectorAll('#ways-out .ways__pill')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; });
  const t = document.querySelector('#ways-out .ways__track');
  return `${label} ${innerWidth}x${innerHeight}: pills on screen ${pills.length}, first track transform ${getComputedStyle(t).transform}`;
}, label);
await go(); console.log(await report('wide'));
await p.setViewportSize({ width: 445, height: 890 }); await p.waitForTimeout(1500); await go(); console.log(await report('narrowed'));
await p.screenshot({ path: 'design/screenshots/ways-445x890-resized.png' });
await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(1500); await go(); console.log(await report('wide again'));
await b.close();
