// Throwaway: header with four section links. Layout per width, link landings, highlight, screenshots.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const URL = 'http://127.0.0.1:5173/not-to-do/';
const open = async (w, h) => {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
  return p;
};
// 1. Layout
for (const [w, h] of [[1440, 900], [1280, 800], [1279, 800], [1024, 768], [768, 1024], [390, 844]]) {
  const p = await open(w, h);
  const r = await p.evaluate(() => {
    const it = [...document.querySelectorAll('.nav__links .nav__link')].map((a) => a.getBoundingClientRect());
    const wm = document.querySelector('.nav__wordmark').getBoundingClientRect(); const ac = document.querySelector('.nav__actions').getBoundingClientRect();
    const room = it[0].width ? [Math.round(it[0].left - wm.right), Math.round(ac.left - it.at(-1).right)] : null;
    const pill = document.querySelector('.nav__pill').getBoundingClientRect();
    const links = document.querySelector('.nav__links'); const lr = links.getBoundingClientRect();
    const vis = (s) => getComputedStyle(document.querySelector(s)).display !== 'none';
    const els = [...document.querySelectorAll('.nav__pill > *:not(.nav__panel)')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.getBoundingClientRect());
    const overlap = els.some((a, i) => els.some((c, j) => j > i && a.right > c.left + 0.5 && c.right > a.left + 0.5));
    return { pill: Math.round(pill.width), links: vis('.nav__links'), menu: vis('.nav__menu-button'), login: vis('.nav__login'),
      linksCenterOff: vis('.nav__links') ? Math.round((lr.left + lr.width / 2) - (pill.left + pill.width / 2)) : null,
      room, overlap, pageOverflow: document.documentElement.scrollWidth > innerWidth };
  });
  console.log(`${w}x${h}`, JSON.stringify(r));
  if (w === 1440) await p.screenshot({ path: 'design/screenshots/header-1440x900.png', clip: { x: 0, y: 0, width: 1440, height: 120 } });
  if (w === 1280 || w === 1279 || w === 1024 || w === 768) await p.screenshot({ path: `design/screenshots/header-${w}x${h}.png`, clip: { x: 0, y: 0, width: w, height: 120 } });
  if (w === 390) {
    await p.click('.nav__menu-button'); await p.waitForTimeout(400);
    await p.screenshot({ path: `design/screenshots/header-menu-${w}x${h}.png`, clip: { x: 0, y: 0, width: w, height: 420 } });
  }
  await p.close();
}
// 2. Landings and highlight at 1440 and 390 (through the menu)
for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
  const p = await open(w, h);
  for (const id of ['how-to-play', 'full-day', 'ways-out', 'high-score']) {
    if (w < 768) { await p.click('.nav__menu-button'); await p.waitForTimeout(300); await p.click(`.nav__panel a[href="#${id}"]`); }
    else await p.click(`.nav__links a[href="#${id}"]`);
    await p.waitForTimeout(4000);
    const r = await p.evaluate((id) => {
      const s = document.getElementById(id);
      return { top: Math.round(s.getBoundingClientRect().top), current: [...document.querySelectorAll('.nav__links [aria-current], .nav__panel [aria-current]')].map((a) => a.textContent), cls: s.className };
    }, id);
    console.log(w, id, JSON.stringify(r));
    if (w === 1440) await p.screenshot({ path: `design/screenshots/header-link-${id}-1440x900.png` });
  }
  // Final and hero: no highlight
  for (const id of ['final']) {
    await p.evaluate((id) => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id); await p.waitForTimeout(2500);
    console.log(w, id, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.nav__links [aria-current], .nav__panel [aria-current]')].map((a) => a.textContent))));
  }
  await p.close();
}
await b.close();
