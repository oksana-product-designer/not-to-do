import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [1280, 720], [768, 1024], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(process.argv[2] + '#full-day'); await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, document.getElementById('full-day').getBoundingClientRect().top + scrollY));
  await p.waitForTimeout(500);
  console.log(w, h, JSON.stringify(await p.evaluate(() => {
    const s = document.getElementById('full-day').getBoundingClientRect();
    const t = document.querySelector('.day__title').getBoundingClientRect();
    const m = document.querySelector('.day__moments').getBoundingClientRect();
    return { sectionTop: Math.round(s.top), sectionH: Math.round(s.height), aboveTitle: Math.round(t.top - s.top), belowColumns: Math.round(s.bottom - m.bottom), columnsH: Math.round(m.height) };
  })));
  await p.screenshot({ path: `design/screenshots/day-${w}x${h}-fill.png` });
  await p.close();
}
await b.close();
