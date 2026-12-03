// Throwaway: renders the favicon SVGs to PNG (32px browser tab, 180px Apple home screen).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const [tabSvg, touchSvg] = process.argv.slice(2).map((f) => readFileSync(f, 'utf8'));
const b = await chromium.launch();
for (const [svg, size, out] of [[tabSvg, 32, 'public/favicon-32.png'], [touchSvg, 180, 'public/apple-touch-icon.png']]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  const sized = svg.replace('width="16" height="16"', `width="${size}" height="${size}"`);
  await p.setContent(`<html><body style="margin:0;background:transparent">${sized}</body></html>`);
  await p.locator('svg').screenshot({ path: out, omitBackground: true });
}
await b.close();
