import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [1280, 720], [768, 1024]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(process.argv[2] + '#full-day'); await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, document.getElementById('full-day').getBoundingClientRect().top + scrollY));
  await p.waitForTimeout(500);
  console.log(w, h, JSON.stringify(await p.evaluate(() => {
    const nav = document.querySelector('.nav, header').getBoundingClientRect();
    const t = document.querySelector('.day__title').getBoundingClientRect();
    const m = document.querySelector('.day__moments').getBoundingClientRect();
    return { headerBottom: Math.round(nav.bottom), headerToTitle: Math.round(t.top - nav.bottom), columnsToBottom: Math.round(innerHeight - m.bottom), columnsH: Math.round(m.height) };
  })));
  await p.screenshot({ path: `design/screenshots/day-${w}x${h}-fill.png` });
  await p.close();
}
await b.close();
