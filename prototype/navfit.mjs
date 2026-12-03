// Throwaway: try the tablet layout with injected CSS and measure the fit.
import { chromium } from 'playwright';
const b = await chromium.launch();
const css = process.argv[2] || '';
for (const w of [768, 800, 1024, 1279]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(800);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
  if (css) await p.addStyleTag({ content: css }); await p.waitForTimeout(200);
  const r = await p.evaluate(() => {
    const W = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().width) : 0; };
    const pill = document.querySelector('.nav__pill').getBoundingClientRect();
    const lr = document.querySelector('.nav__links').getBoundingClientRect();
    const wm = document.querySelector('.nav__wordmark').getBoundingClientRect(); const ac = document.querySelector('.nav__actions').getBoundingClientRect();
    const items = [...document.querySelectorAll('.nav__links .nav__link')].map((a) => a.getBoundingClientRect());
    return { pill: Math.round(pill.width), wordmark: W('.nav__wordmark'), links: Math.round(lr.width), actions: W('.nav__actions'), login: W('.nav__login'), cta: W('.nav__cta'),
      linkTexts: items.map((i) => Math.round(i.width)), roomLeft: Math.round(items[0].left - wm.right), roomRight: Math.round(ac.left - items.at(-1).right),
      centerOffPill: Math.round((items[0].left + items.at(-1).right) / 2 - (pill.left + pill.width / 2)), overflow: document.documentElement.scrollWidth > innerWidth };
  });
  console.log(w, JSON.stringify(r));
  if (css && w === 768) await p.screenshot({ path: 'prototype/navfit-768.png', clip: { x: 0, y: 0, width: 768, height: 100 } });
  await p.close();
}
await b.close();
