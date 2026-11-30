// Throwaway: screenshots and a computed style dump of every section, for the token refactor (no visual change allowed).
// Usage: node prototype/refactorshots.mjs URL TAG DUMPDIR [reduce]
// Writes design/screenshots/refactor-TAG-<section>-<size>[-reduced].png, DUMPDIR/refactor-TAG[-reduced].json
// and DUMPDIR/rootvars-TAG.json (every custom property on :root, per size: what JS reads through tokens.js today).
import { chromium } from 'playwright';
import fs from 'fs';
const [URL, TAG = 'before', DUMP = '.', MODE = ''] = process.argv.slice(2);
const reduce = MODE === 'reduce';
const suffix = reduce ? '-reduced' : '';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const dump = {}; const rootVars = {};

const styles = (id) => {
  const root = document.getElementById(id);
  const out = {};
  const path = (e) => { const parts = []; while (e && e !== document.body) { const i = [...e.parentNode.children].indexOf(e); parts.unshift(`${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}:${i}`); e = e.parentNode; } return parts.join('>'); };
  const keys = ['color', 'backgroundColor', 'backgroundImage', 'boxShadow', 'maskImage', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'gap', 'zIndex', 'borderRadius', 'borderTopWidth', 'borderBottomWidth', 'borderTopColor', 'width', 'height', 'transitionDuration', 'transitionDelay', 'animationDuration', 'perspective', 'zoom'];
  for (const e of [root, ...root.querySelectorAll('*')]) {
    const s = getComputedStyle(e); const r = e.getBoundingClientRect();
    const v = { box: [r.left, r.top, r.width, r.height].map((n) => Math.round(n)) };
    for (const k of keys) v[k] = s[k];
    for (const pseudo of ['::before', '::after']) { const p = getComputedStyle(e, pseudo); if (p.content !== 'none' && p.content !== 'normal') v[pseudo] = [p.width, p.height, p.backgroundColor, p.backgroundImage, p.borderTopWidth, p.borderTopColor, p.transform, p.animationDuration].join(' | '); }
    out[path(e)] = v;
  }
  return out;
};

for (const [w, h, phone] of [[1440, 900, false], [768, 1024, false], [390, 844, true], [375, 667, true]]) {
  const size = `${w}x${h}`;
  const p = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? 'reduce' : 'no-preference', ...(phone ? { isMobile: true, hasTouch: true } : {}) })).newPage();
  p.on('pageerror', (e) => console.log('PAGE ERROR', size, e.message));
  p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console.log('CONSOLE', size, m.type(), m.text().slice(0, 160)); });
  await p.goto(URL);
  if (!phone && !reduce) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('scene did not load', size));
  await p.waitForTimeout(1500);
  if (!reduce) { await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(6500); }
  await p.evaluate(() => document.activeElement?.blur()); await p.mouse.move(w / 2, h - 2);
  if (!reduce) rootVars[size] = await p.evaluate(() => { const cs = getComputedStyle(document.documentElement); const o = {}; for (const n of cs) if (n.startsWith('--')) o[n] = cs.getPropertyValue(n).trim(); return o; });
  const shoot = async (name, id) => {
    await p.screenshot({ path: `design/screenshots/refactor-${TAG}-${name}-${size}${suffix}.png` });
    dump[`${size} ${name}`] = await p.evaluate(styles, id);
  };
  await shoot('hero', 'hero');
  dump[`${size} nav`] = await p.evaluate(styles, 'nav');
  if (reduce) {
    for (const [name, id] of [['problem', 'problem'], ['htp', 'how-to-play'], ['day', 'full-day'], ['ways', 'ways-out'], ['hs', 'high-score']]) {
      await p.evaluate((sid) => { const s = document.getElementById(sid); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }, id);
      await p.waitForTimeout(1200);
      await shoot(name, id);
    }
  } else {
    const act = await p.evaluate(() => document.getElementById('act').offsetTop);
    await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), act + h * 0.6 + h * 2 * 0.8); await p.waitForTimeout(1500);
    await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), act + h * 0.6 + h * 2 * 0.95); await p.waitForTimeout(3500);
    await shoot('problem', 'problem');
    for (const [name, id, wait] of [['htp', 'how-to-play', 4000], ['day', 'full-day', 4000], ['ways', 'ways-out', 4500], ['hs', 'high-score', 5000]]) {
      await p.evaluate((sid) => { const s = document.getElementById(sid); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }, id);
      await p.waitForTimeout(wait);
      if (name === 'ways') await p.evaluate(() => document.querySelector('.ways__pause')?.click());
      await p.waitForTimeout(300);
      await shoot(name, id);
    }
  }
  await p.close();
}
fs.writeFileSync(`${DUMP}/refactor-${TAG}${suffix}.json`, JSON.stringify(dump));
if (!reduce) fs.writeFileSync(`${DUMP}/rootvars-${TAG}.json`, JSON.stringify(rootVars, null, 1));
await b.close();
console.log('done', TAG, MODE);
