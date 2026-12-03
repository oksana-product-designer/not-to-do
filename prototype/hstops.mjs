// Throwaway: document positions of High score and Final (to compare before and after High score's pin).
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://127.0.0.1:5173/not-to-do/#high-score'); await p.waitForTimeout(3000);
  const m = await p.evaluate(() => { const t = (id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY); return { hs: t('high-score'), final: t('final'), ways: t('ways-out'), doc: document.documentElement.scrollHeight, hsMargin: getComputedStyle(document.getElementById('high-score')).marginTop }; });
  console.log(w, JSON.stringify(m));
  await p.close();
}
await b.close();
