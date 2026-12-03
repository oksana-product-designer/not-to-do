// Throwaway: the waitlist modal. Opens from each CTA, keyboard, closing, errors, sending (request intercepted).
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const URL = 'http://127.0.0.1:5173/not-to-do/';
const state = (p) => p.evaluate(() => {
  const d = document.getElementById('waitlist'), a = document.activeElement, r = d.getBoundingClientRect();
  return { open: d.open, locked: document.documentElement.classList.contains('is-modal-open'), focus: (a.id || a.className || a.tagName).toString().slice(0, 40),
    error: d.querySelector('.waitlist__error').textContent, invalid: d.querySelector('#waitlist-email').getAttribute('aria-invalid'),
    done: !d.querySelector('.waitlist__step--done').hidden, label: d.getAttribute('aria-labelledby'), card: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
});
const log = (...a) => console.log(...a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)));
for (const [w, h] of [[1440, 900], [768, 1024], [390, 844], [375, 667]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  let reply = 200; const bodies = [];
  await p.route(URL, (route) => { if (route.request().method() !== 'POST') return route.continue(); bodies.push(route.request().postData()); route.fulfill({ status: reply, body: 'ok' }); });
  await p.goto(URL); await p.waitForTimeout(1200);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(6000); // skip intro, hero shown
  const tag = `${w}x${h}`;
  // 1. Hero CTA
  await p.click('#hero .hero__actions .button'); await p.waitForTimeout(600);
  log(tag, 'hero open', await state(p));
  await p.screenshot({ path: `design/screenshots/waitlist-form-${tag}.png` });
  // Tab order inside
  const seen = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => { const a = document.activeElement; return (document.getElementById('waitlist').contains(a) ? 'in:' : 'OUT:') + (a.id || a.className || a.tagName).toString().slice(0, 24); })); }
  log(tag, 'tab', seen.join(' > '));
  // scroll lock
  const y0 = await p.evaluate(() => scrollY); await p.mouse.wheel(0, 600); await p.waitForTimeout(500);
  log(tag, 'scroll while open moved', (await p.evaluate(() => scrollY)) - y0);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  log(tag, 'esc', await state(p));
  // 2. Header CTA (or phone header, same button) and errors
  await p.click('.nav__cta'); await p.waitForTimeout(500);
  await p.click('.waitlist__submit'); await p.waitForTimeout(200);
  log(tag, 'empty submit', await state(p));
  await p.fill('#waitlist-email', 'not-an-email'); await p.click('.waitlist__submit'); await p.waitForTimeout(200);
  log(tag, 'invalid submit', await state(p));
  await p.screenshot({ path: `design/screenshots/waitlist-error-${tag}.png` });
  reply = 500; await p.fill('#waitlist-email', 'reader@example.com'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  log(tag, 'server 500', await state(p), 'email kept:', await p.inputValue('#waitlist-email'));
  reply = 200; await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  log(tag, 'server 200', await state(p), 'body:', bodies.at(-1));
  await p.screenshot({ path: `design/screenshots/waitlist-done-${tag}.png` });
  await p.click('.waitlist__done'); await p.waitForTimeout(300);
  log(tag, 'close button', await state(p));
  // 3. Final CTA, backdrop click and the ✕
  await p.evaluate(() => document.getElementById('final').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(3500);
  await p.click('.final__button'); await p.waitForTimeout(500);
  log(tag, 'final open, form reset', await state(p), 'value:', JSON.stringify(await p.inputValue('#waitlist-email')));
  await p.mouse.click(4, h - 4); await p.waitForTimeout(300);
  log(tag, 'backdrop click', await state(p));
  await p.click('.final__button'); await p.waitForTimeout(400); await p.click('.waitlist__close'); await p.waitForTimeout(300);
  log(tag, 'close x', await state(p), 'hash:', await p.evaluate(() => location.hash));
  log(tag, 'errors', errors);
  await p.close();
}
// reduced motion
const r = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await r.goto(URL); await r.waitForTimeout(1500);
await r.evaluate(() => document.querySelector('#hero .hero__actions .button').click()); await r.waitForTimeout(300);
log('reduced', await r.evaluate(() => ({ open: document.getElementById('waitlist').open, anim: getComputedStyle(document.getElementById('waitlist')).animationName })));
await r.screenshot({ path: 'design/screenshots/waitlist-form-1440x900-reduced.png' });
await b.close();
