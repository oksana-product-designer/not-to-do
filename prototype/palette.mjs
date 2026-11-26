// Throwaway: page text, greys and pink on the Figma palette. Contrast of every visible text node
// against its nearest solid background, plus section screenshots (reduced motion = final state).
import { chromium } from 'playwright';
const URL = process.argv[2];
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(URL); await p.waitForTimeout(1500);
  const rows = await p.evaluate(() => {
    const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const out = {};
    for (const el of document.querySelectorAll('body *')) {
      if (!el.offsetParent || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const c = getComputedStyle(el);
      let bg = null, n = el;
      while (n && n !== document.documentElement) { const cb = getComputedStyle(n).backgroundColor; if (cb && parse(cb).a > 0.9) { bg = cb; break; } n = n.parentElement; }
      const fg = parse(c.color); const key = `${c.color} on ${bg ?? 'scene/sky (no solid bg)'}`;
      let ratio = null; if (bg) { const L1 = lum(fg), L2 = lum(parse(bg)); ratio = ((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2); }
      (out[key] ??= { ratio, n: 0, sample: [] }).n++;
      const s = el.className && typeof el.className === 'string' ? el.className.split(' ')[0] : el.tagName.toLowerCase();
      if (out[key].sample.length < 4 && !out[key].sample.includes(s)) out[key].sample.push(s);
    }
    return out;
  });
  console.log(`\n== ${w}x${h}`);
  for (const [k, v] of Object.entries(rows)) console.log(v.ratio ?? '  -  ', '|', k, '|', v.n, v.sample.join(' '));
  for (const id of ['hero', 'how-to-play', 'full-day']) {
    const el = p.locator('#' + id); if (!(await el.count())) continue;
    await el.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY)); await p.waitForTimeout(600);
    await p.screenshot({ path: `design/screenshots/palette-${w}x${h}-${id}.png` });
  }
  await p.close();
}
await b.close();
