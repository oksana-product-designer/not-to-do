import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [1280, 800], [390, 844], [375, 667]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(800);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
  console.log(w, JSON.stringify(await p.evaluate(() => {
    const pill = document.querySelector('.nav__pill').getBoundingClientRect();
    const els = [...document.querySelectorAll('.nav__pill > *:not(.nav__panel)')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.getBoundingClientRect());
    const it = [...document.querySelectorAll('.nav__links .nav__link')].map((a) => a.getBoundingClientRect());
    return { pill: Math.round(pill.width), overlap: els.some((a, i) => els.some((c, j) => j > i && a.right > c.left + 0.5 && c.right > a.left + 0.5)),
      linksCenterOff: it[0].width ? Math.round((it[0].left + it.at(-1).right) / 2 - (pill.left + pill.width / 2)) : null, overflow: document.documentElement.scrollWidth > innerWidth, cta: document.querySelector('.nav__cta').textContent };
  })));
  if (w === 1440 || w === 390) await p.screenshot({ path: `design/screenshots/waitlist-header-${w}x${h}.png`, clip: { x: 0, y: 0, width: w, height: 110 } });
  if (w === 390) { await p.click('.nav__menu-button'); await p.waitForTimeout(300); await p.screenshot({ path: `design/screenshots/waitlist-menu-${w}x${h}.png`, clip: { x: 0, y: 0, width: w, height: 360 } }); }
  await p.close();
}
await b.close();
