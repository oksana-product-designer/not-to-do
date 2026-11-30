// Throwaway: High score card checks. Usage: node prototype/hscard.mjs URL width height [reduce]
import { chromium } from 'playwright';
const [URL, W, H, REDUCE] = process.argv.slice(2);
const w = +W, h = +H;
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: REDUCE ? 'reduce' : 'no-preference' });
const p = await ctx.newPage();
const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
await p.goto(URL);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 30000 }).catch(() => {});
await p.waitForTimeout(2500);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
const top = await p.evaluate(() => Math.round(document.getElementById('high-score').getBoundingClientRect().top + scrollY));
const go = async (y, wait) => { await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await p.waitForTimeout(wait); };
const st = () => p.evaluate(() => { const s = document.getElementById('high-score'); const op = (sel) => Math.max(...[...s.querySelectorAll(sel)].map((e) => +getComputedStyle(e).opacity));
  return { card: op('.hs__card'), inner: Math.max(op('.hs__label'), op('.hs__number'), op('.hs__sub'), op('.hs__stat')), number: s.querySelector('.hs__number .hs__digits').textContent, stats: [...s.querySelectorAll('.hs__stat .hs__digits')].map((e) => e.textContent).join(' / ') }; });
const tag = `${w}x${h}${REDUCE ? ' reduced motion' : ''}`;
if (!REDUCE) {
  const rising = [];
  for (const d of [h - 1, Math.round(h / 2), 120, 10]) { await go(top - d, 250); const s = await st(); rising.push(`${d}px below: card ${s.card}, inside ${s.inner}`); }
  console.log(`${tag} while rising: ${rising.join(' | ')}`);
  await go(top, 250); const early = await st(); console.log(`${tag} 0.25s after arrival: card ${early.card.toFixed(2)}, inside ${early.inner.toFixed(2)}, number ${early.number}`);
  await p.waitForTimeout(3300);
} else await go(top, 1500);
const s = await st(); console.log(`${tag} final: card ${s.card}, number ${s.number}, stats ${s.stats}`);
const geo = await p.evaluate(() => { const c = document.querySelector('.hs__card').getBoundingClientRect(); const nav = document.querySelector('.nav__pill, .nav').getBoundingClientRect(); return { headerBottom: Math.round(nav.bottom), cardTop: Math.round(c.top), cardBottom: Math.round(c.bottom), cardLeft: Math.round(c.left), cardRight: Math.round(innerWidth - c.right) }; });
console.log(`${tag} header bottom ${geo.headerBottom}, card top ${geo.cardTop} (gap ${geo.cardTop - geo.headerBottom}), card bottom ${geo.cardBottom}, sides ${geo.cardLeft}/${geo.cardRight}`);
const file = `design/screenshots/hs-card-${w}x${h}${REDUCE ? '-reduced' : ''}.png`;
await p.screenshot({ path: file }); console.log(`FILE ${file} ${geo.cardBottom}`);
if (!REDUCE) {
  await go(top - Math.round(h * 0.7), 600); const up = await st();
  await go(top, 3600); const again = await st();
  console.log(`${tag} replay: after scrolling up card ${up.card} number ${up.number}; back down number ${again.number}, stats ${again.stats}`);
}
console.log(`${tag} errors: ${errors.length ? errors.join(' ; ') : 'none'}`);
await b.close();
