import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage();
const fonts = [];
p.on('request', (r) => { if (/fonts\.gstatic|woff2?/.test(r.url())) fonts.push(r.url().split('/').slice(-3).join('/')); });
await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(3000);
console.log(await p.evaluate(async () => {
  await document.fonts.ready;
  return { bodyFont: getComputedStyle(document.body).fontFamily, splineSans: document.fonts.check('16px "Spline Sans"'), inter: document.fonts.check('16px Inter'),
    faces: [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`).filter((s) => /Inter|Spline/.test(s)).slice(0, 8) };
}));
const cdp = await p.context().newCDPSession(p); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
const { root } = await cdp.send('DOM.getDocument'); const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.nav__link' });
console.log('rendered font of a header link:', JSON.stringify((await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts));
console.log('font files requested:', fonts.length ? fonts.join(', ') : 'none');
await b.close();
