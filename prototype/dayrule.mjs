import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const reduced of ['no-preference', 'reduce']) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: reduced });
    await p.goto(process.argv[2] + '#how-to-play'); await p.waitForTimeout(1200);
    const r = await p.evaluate(async () => {
      const sec = document.getElementById('full-day'); const list = document.querySelector('.day__moments');
      window.scrollTo(0, sec.getBoundingClientRect().top + scrollY - innerHeight * 0.5); // rising, content hidden
      await new Promise((r) => setTimeout(r, 400));
      const visibleRules = () => [...document.querySelectorAll('.day__moment')].filter((li) => getComputedStyle(li).opacity !== '0').length;
      const listBorders = ['Left', 'Top'].map((s) => getComputedStyle(list)['border' + s + 'Width']).join('/');
      const rising = visibleRules();
      window.scrollTo(0, sec.getBoundingClientRect().top + scrollY);
      await new Promise((r) => setTimeout(r, 2500));
      const first = getComputedStyle(document.querySelector('.day__moment'));
      return { listBorders, visibleWhileRising: rising, shownAfter: visibleRules(), firstLeft: first.borderLeftWidth, firstTop: first.borderTopWidth };
    });
    console.log(w, reduced, JSON.stringify(r));
    if (reduced === 'no-preference') await p.screenshot({ path: `design/screenshots/day-${w}x${h}-rules.png` });
    await p.close();
  }
}
await b.close();
