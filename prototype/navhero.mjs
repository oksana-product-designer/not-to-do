import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
const state = () => p.evaluate(() => {
  const hero = document.getElementById('hero').getBoundingClientRect(); const htp = document.getElementById('how-to-play');
  return { y: scrollY, hero: [Math.round(hero.top), Math.round(hero.bottom)], htpTop: Math.round(htp.getBoundingClientRect().top), htpCls: htp.className,
    current: [...document.querySelectorAll('.nav__links [aria-current]')].map((a) => a.textContent) };
});
console.log('start', JSON.stringify(await state()));
await p.click('.nav__links a[href="#how-to-play"]'); await p.waitForTimeout(4000);
console.log('htp', JSON.stringify(await state()));
await p.evaluate(() => document.getElementById('hero').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(2500);
console.log('hero-jump', JSON.stringify(await state()));
await p.click('.nav__wordmark'); await p.waitForTimeout(4000);
console.log('wordmark', JSON.stringify(await state()));
await b.close();
