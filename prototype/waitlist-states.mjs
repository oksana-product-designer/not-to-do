// Throwaway: the waitlist field's states (Default, Typing, Filled, Error, Error while typing), cropped to the card.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const URL = 'http://127.0.0.1:5173/not-to-do/';
for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  await p.goto(URL); await p.waitForTimeout(1200);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(5000);
  await p.click('.nav__cta'); await p.waitForTimeout(600);
  const card = p.locator('#waitlist');
  const info = () => p.evaluate(() => {
    const f = document.querySelector('.waitlist__input'), i = f.querySelector('input'), cs = getComputedStyle(f), ci = getComputedStyle(i), ce = getComputedStyle(document.querySelector('.waitlist__error'));
    return { edge: cs.borderTopColor, shadow: cs.boxShadow, outline: `${cs.outlineStyle} ${cs.outlineColor}`, h: f.offsetHeight, text: `${ci.fontSize}/${ci.lineHeight} ${ci.fontWeight}`, err: `${ce.fontSize}/${ce.lineHeight} ${ce.fontWeight} ${ce.color}` };
  });
  const tag = `${w}x${h}`;
  const shot = async (name) => { await p.waitForTimeout(250); console.log(tag, name, JSON.stringify(await info())); await card.screenshot({ path: `design/screenshots/waitlist-field-${name}-${tag}.png` }); };
  await shot('typing-empty'); // opens with focus in the field
  await p.keyboard.type('reader@example.com'); await shot('typing');
  await p.locator('.waitlist__label').click(); await p.evaluate(() => document.activeElement.blur()); await shot('filled');
  await p.fill('#waitlist-email', ''); await p.evaluate(() => document.activeElement.blur()); await shot('default');
  await p.fill('#waitlist-email', 'not-an-email'); await p.click('.waitlist__submit'); await shot('error-typing');
  await p.evaluate(() => document.activeElement.blur()); await shot('error');
}
await b.close();
