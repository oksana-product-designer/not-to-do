// Throwaway: one screenshot per section plus a dump of every computed color, for the color token migration.
// Usage: node prototype/tokenshots.mjs URL TAG DUMPDIR   (TAG: before | after)
import { chromium } from 'playwright';
import fs from 'fs';
const [URL, TAG = 'before', DUMP = '.'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const dump = {};

const colors = (id) => {
  const root = id ? document.getElementById(id) : document.getElementById('nav');
  const out = {};
  const path = (e) => { const parts = []; while (e && e !== document.body) { const i = [...e.parentNode.children].indexOf(e); parts.unshift(`${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}:${i}`); e = e.parentNode; } return parts.join('>'); };
  for (const e of [root, ...root.querySelectorAll('*')]) {
    const s = getComputedStyle(e);
    const v = { color: s.color, bg: s.backgroundColor, bgi: s.backgroundImage, shadow: s.boxShadow, mask: s.maskImage, fill: s.fill };
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(s[`border${side}Width`]) > 0) v[`b${side}`] = s[`border${side}Color`];
    out[path(e)] = v;
  }
  return out;
};

for (const [w, h, phone] of [[1440, 900, false], [390, 844, true]]) {
  const size = `${w}x${h}`;
  const p = await (await b.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })).newPage();
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(URL);
  if (!phone) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('scene did not load'));
  await p.waitForTimeout(1500);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); // skip intro
  await p.waitForTimeout(6500);
  await p.evaluate(() => document.activeElement?.blur()); await p.mouse.move(w / 2, h - 2);
  const shoot = async (name, id) => {
    await p.screenshot({ path: `design/screenshots/tokens-${TAG}-${name}-${size}.png` });
    dump[`${size} ${name}`] = await p.evaluate(colors, id);
  };
  await shoot('hero', 'hero');
  dump[`${size} nav`] = await p.evaluate(colors, null);
  const act = await p.evaluate(() => document.getElementById('act').offsetTop);
  await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), act + h * 0.6 + h * 2 * 0.8); await p.waitForTimeout(1500);
  await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), act + h * 0.6 + h * 2 * 0.95); await p.waitForTimeout(3500);
  await shoot('problem', 'problem');
  for (const [name, id, wait] of [['htp', 'how-to-play', 4000], ['day', 'full-day', 4000], ['ways', 'ways-out', 4500], ['hs', 'high-score', 5000]]) {
    await p.evaluate((sid) => { const s = document.getElementById(sid); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }, id);
    await p.waitForTimeout(wait);
    if (name === 'ways') await p.evaluate(() => document.querySelector('.ways__pause')?.click()); // stop the drift so before and after line up better
    await p.waitForTimeout(300);
    await shoot(name, id);
  }
  await p.close();
}
fs.writeFileSync(`${DUMP}/tokens-${TAG}.json`, JSON.stringify(dump, null, 1));
await b.close();
console.log('done', TAG);
