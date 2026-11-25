import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(process.argv[2] + '#full-day'); await p.waitForTimeout(1000);
  console.log(w, JSON.stringify(await p.evaluate(() => ({
    timeTops: [...document.querySelectorAll('.day__time')].map((t) => Math.round(t.getBoundingClientRect().top)),
    eventTops: [...document.querySelectorAll('.day__event')].map((t) => Math.round(t.getBoundingClientRect().top)),
    listHeight: Math.round(document.querySelector('.day__moments').getBoundingClientRect().height),
  }))));
  await p.close();
}
await b.close();
