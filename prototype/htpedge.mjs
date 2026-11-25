// Throwaway: How to play edge gaps (header to title, steps to the bottom of the screen) per size.
import { chromium } from 'playwright';
const [URL, TAG = 'dev'] = process.argv.slice(2);
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [1280, 800], [768, 1024], [390, 844], [375, 667]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL + '#how-to-play'); await p.waitForTimeout(2500);
  const top = await p.evaluate(() => document.getElementById('how-to-play').getBoundingClientRect().top + scrollY);
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + h * 1.6); await p.waitForTimeout(2600);
  console.log(w, h, JSON.stringify(await p.evaluate(() => {
    const nav = document.querySelector('.nav__pill').getBoundingClientRect();
    const t = document.querySelector('.htp__title').getBoundingClientRect();
    const lv = [...document.querySelectorAll('.htp__level')].map((l) => l.getBoundingClientRect().bottom);
    const card = document.querySelector('.htp-card--live').getBoundingClientRect();
    const levels = document.querySelector('.htp__levels').getBoundingClientRect();
    return { pinned: document.getElementById('how-to-play').classList.contains('is-pinned'), headerToTitle: Math.round(t.top - nav.bottom), stepsToBottom: Math.round(innerHeight - Math.max(...lv, levels.bottom)), titleToCard: Math.round(card.top - document.querySelector('.htp__sub').getBoundingClientRect().bottom), cardToSteps: Math.round(levels.top - card.bottom), cardH: Math.round(card.height) };
  })));
  await p.screenshot({ path: `design/screenshots/htp-${w}x${h}-edge-${TAG}.png` });
  await p.close();
}
await b.close();
