// Throwaway: which header link is highlighted on Final, and where High score is then.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
const f = await p.evaluate(() => Math.round(document.getElementById('final').getBoundingClientRect().top + scrollY));
for (const y of [f - 900, f - 450, f, f + 89]) {
  await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(2500);
  console.log(y - f, JSON.stringify(await p.evaluate(() => { const hs = document.getElementById('high-score').getBoundingClientRect(); return { y: scrollY, current: [...document.querySelectorAll('.nav__links [aria-current]')].map((a) => a.textContent), hs: [Math.round(hs.top), Math.round(hs.bottom)], pos: getComputedStyle(document.getElementById('high-score')).position }; })));
}
await b.close();
