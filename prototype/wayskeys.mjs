import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1200);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
await p.click('.nav__links a[href="#ways-out"]'); await p.waitForTimeout(4500);
console.log('focusable in Ways out:', await p.evaluate(() => [...document.querySelectorAll('#ways-out :is(a[href], button, input, select, textarea, [tabindex])')].filter((e) => !e.hidden).map((e) => e.className)));
// Tab from the Ways out link onward until focus leaves the header
const seen = [];
for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => { const a = document.activeElement; return (a.closest('section')?.id || a.closest('header,footer')?.tagName || '?') + ':' + (a.textContent.trim().slice(0, 20)); })); }
console.log('tab order:', seen.join(' | '));
await p.evaluate(() => document.querySelector('#ways-out .ways__pause').focus());
const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth);
await p.keyboard.press('Enter'); await p.waitForTimeout(300);
const paused = await p.evaluate(() => document.getElementById('ways-out').classList.contains('is-ways-paused') + ' / ' + document.querySelector('.ways__pause').textContent.trim());
await p.keyboard.press('Space'); await p.waitForTimeout(300);
const played = await p.evaluate(() => document.getElementById('ways-out').classList.contains('is-ways-paused') + ' / ' + document.querySelector('.ways__pause').textContent.trim());
console.log('focus ring:', ring, '| Enter ->', paused, '| Space ->', played);
await b.close();
