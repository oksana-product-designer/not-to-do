import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 768, height: 1024 } })).newPage();
await p.goto(process.argv[2] + '#how-to-play'); await p.waitForTimeout(4000);
const info = await p.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight, listTop: document.querySelector('.day__moments').getBoundingClientRect().top + scrollY, dayTop: document.getElementById('full-day').getBoundingClientRect().top + scrollY }));
console.log(info);
await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), info.listTop - 1024 * 0.7); await p.waitForTimeout(400);
console.log(await p.evaluate(() => ({ y: scrollY, listRectTop: Math.round(document.querySelector('.day__moments').getBoundingClientRect().top), cls: document.getElementById('full-day').className })));
await b.close();
