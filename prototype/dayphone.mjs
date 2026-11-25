import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[390, 844], [375, 667], [430, 932], [1440, 900], [768, 1024]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(process.argv[2] + '#full-day'); await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, document.getElementById('full-day').getBoundingClientRect().top + scrollY));
  await p.waitForTimeout(500);
  console.log(w, h, JSON.stringify(await p.evaluate(() => {
    const nav = document.querySelector('.nav, header').getBoundingClientRect();
    const s = document.getElementById('full-day').getBoundingClientRect();
    const t = document.querySelector('.day__title').getBoundingClientRect();
    const m = document.querySelector('.day__moments').getBoundingClientRect();
    return { sectionH: Math.round(s.height), headerToTitle: Math.round(t.top - nav.bottom), columnsToBottom: Math.round(innerHeight - m.bottom), listH: Math.round(m.height), overflowX: document.documentElement.scrollWidth > innerWidth };
  })));
  await p.screenshot({ path: `design/screenshots/day-${w}x${h}-fill.png` });
  await p.close();
}
await b.close();
