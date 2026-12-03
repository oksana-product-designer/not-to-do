// Throwaway: header after removing Stealth (desktop, phone menu open), and keyboard focus on Final and the footer.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const url = 'http://127.0.0.1:5173/not-to-do/';
let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(url + '#high-score'); await p.waitForTimeout(5000);
const c = await p.evaluate(() => { const pill = document.querySelector('.nav__pill').getBoundingClientRect(); const l = document.querySelector('.nav__links').getBoundingClientRect(); return { pillCenter: (pill.left + pill.right) / 2, linksCenter: (l.left + l.right) / 2, links: [...document.querySelectorAll('.nav__links a')].map((a) => a.textContent + (a.getAttribute('aria-current') ? ' (current)' : '')) }; });
console.log('desktop header', JSON.stringify(c));
await p.screenshot({ path: 'design/screenshots/header-1440x900.png', clip: { x: 0, y: 0, width: 1440, height: 100 } });
// keyboard: from Final, Tab through the button and the footer links
await p.evaluate(() => scrollTo({ top: document.getElementById('final').getBoundingClientRect().top + scrollY, behavior: 'instant' })); await p.waitForTimeout(2500);
await p.focus('.final__button');
console.log('focus', await p.evaluate(() => document.activeElement.textContent), await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle));
await p.screenshot({ path: 'design/screenshots/final-focus-1440x900.png' });
for (const k of [1, 2]) { await p.keyboard.press('Tab'); console.log('tab', await p.evaluate(() => document.activeElement.textContent + ' ' + Math.round(document.activeElement.getBoundingClientRect().height) + 'px ' + getComputedStyle(document.activeElement).textDecorationLine)); }
await p.waitForTimeout(500);
await p.screenshot({ path: 'design/screenshots/footer-focus-1440x900.png' });
await p.close();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
p = await ctx.newPage();
await p.goto(url + '#high-score'); await p.waitForTimeout(4000);
await p.click('.nav__menu-button'); await p.waitForTimeout(500);
console.log('phone menu', await p.evaluate(() => [...document.querySelectorAll('.nav__panel-links a')].map((a) => a.textContent + (a.getAttribute('aria-current') ? ' (current)' : ''))));
await p.screenshot({ path: 'design/screenshots/header-menu-390x844.png' });
await b.close();
