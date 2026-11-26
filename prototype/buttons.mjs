// Throwaway: button component vs the Figma UI Kit (sizes, colors, type, states).
import { chromium } from 'playwright';
const URL = process.argv[2];
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(URL + '#hero'); await p.waitForTimeout(1500);
  const info = async (sel) => p.evaluate((sel) => { const el = [...document.querySelectorAll(sel)].find((e) => e.offsetParent); if (!el) return null; const c = getComputedStyle(el); const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), bg: c.backgroundColor, color: c.color, font: `${c.fontWeight} ${c.fontSize}/${c.lineHeight}`, pad: c.padding, radius: c.borderRadius, shadow: c.boxShadow, border: c.borderTopWidth + ' ' + c.borderTopColor }; }, sel);
  const hero = '.hero .button', nav = '.nav__cta';
  console.log(w, 'hero', JSON.stringify(await info(hero)));
  console.log(w, 'nav ', JSON.stringify(await info(nav)));
  const el = p.locator(hero);
  await el.screenshot({ path: `design/screenshots/button-${w}-default.png` });
  await el.hover(); await p.waitForTimeout(300);
  console.log(w, 'hover', (await info(hero)).shadow);
  await el.screenshot({ path: `design/screenshots/button-${w}-hover.png` });
  const box = await el.boundingBox(); await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.waitForTimeout(300);
  console.log(w, 'press', (await info(hero)).shadow);
  await el.screenshot({ path: `design/screenshots/button-${w}-pressed.png` });
  await p.mouse.up();
  await p.mouse.move(0, h - 1);
  await p.screenshot({ path: `design/screenshots/button-${w}x${h}-hero.png` });
  // card button: default and level 3
  console.log(w, 'card', JSON.stringify(await info('.htp-card__button')));
  await p.close();
}
await b.close();
