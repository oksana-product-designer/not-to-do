// Throwaway: the waitlist modal with a phone keyboard up, faked through visualViewport (Playwright cannot open a
// real on-screen keyboard). The visible part of the screen shrinks to the top `visible` px.
import { chromium } from 'playwright';
const b = await chromium.launch();
const URL = 'http://127.0.0.1:5173/not-to-do/';
for (const [w, h, visible, error] of [[390, 844, 430, false], [390, 844, 430, true], [375, 667, 300, false], [375, 667, 300, true]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(URL); await p.waitForTimeout(1200);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(5000);
  const y0 = await p.evaluate(() => scrollY);
  await p.click('.nav__cta'); await p.waitForTimeout(600);
  if (error) { await p.fill('#waitlist-email', 'not-an-email'); await p.click('.waitlist__submit'); await p.focus('#waitlist-email'); }
  await p.evaluate((visible) => {
    const v = window.visualViewport;
    Object.defineProperty(v, 'height', { configurable: true, get: () => visible });
    Object.defineProperty(v, 'offsetTop', { configurable: true, get: () => 0 });
    v.dispatchEvent(new Event('resize'));
  }, visible);
  await p.waitForTimeout(300);
  const r = await p.evaluate((visible) => {
    const d = document.getElementById('waitlist').getBoundingClientRect(), f = document.querySelector('.waitlist__input').getBoundingClientRect(), e = document.querySelector('.waitlist__error').getBoundingClientRect();
    return { card: [Math.round(d.top), Math.round(d.bottom)], field: [Math.round(f.top), Math.round(f.bottom)], errorBottom: Math.round(e.bottom), fieldVisible: f.top >= d.top && f.bottom <= Math.min(d.bottom, visible), cardInside: d.top >= 0 && d.bottom <= visible };
  }, visible);
  const tag = `${w}x${h}-kb${visible}${error ? '-error' : ''}`;
  console.log(tag, JSON.stringify(r), 'page moved:', (await p.evaluate(() => scrollY)) - y0, 'errors:', errors.length);
  await p.screenshot({ path: `design/screenshots/waitlist-keyboard-${tag}.png` });
  // keyboard down again: back to the middle of the screen
  await p.evaluate((h) => { const v = window.visualViewport; Object.defineProperty(v, 'height', { configurable: true, get: () => h }); v.dispatchEvent(new Event('resize')); }, h);
  await p.waitForTimeout(200);
  console.log(tag, 'keyboard down, card top/bottom', await p.evaluate(() => { const d = document.getElementById('waitlist').getBoundingClientRect(); return [Math.round(d.top), Math.round(innerHeight - d.bottom)]; }));
}
await b.close();
