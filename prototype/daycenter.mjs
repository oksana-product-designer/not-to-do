import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(process.argv[2] + '#full-day'); await p.waitForTimeout(1500);
  console.log(w, JSON.stringify(await p.evaluate(() => { const c = (s) => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s)); const b = r.getBoundingClientRect(); return Math.round((b.left + b.right) / 2); }; return { titleCenter: c('.day__title'), subCenter: c('.day__sub'), screenCenter: Math.round(innerWidth / 2) }; })));
  await p.screenshot({ path: `design/screenshots/day-${w}x${h}-centered.png` });
  await p.close();
}
await b.close();
