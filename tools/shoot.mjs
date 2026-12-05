// Claude's eyes on the app: desktop + mobile screenshots, and console errors.
//
//   node tools/shoot.mjs [url-or-path] [out-dir]
//     node tools/shoot.mjs /                       -> http://localhost:3000/
//     node tools/shoot.mjs https://x.vercel.app/ design/review/home
//
// Env: BASE (default http://localhost:3000), VIEWS ("1440x900,393x852"), FULL=1 for full page,
//      WAIT ms to let animations settle (default 1500), CLICK="css selector" to click (then wait again) before the shot.
// Writes <out-dir>/<w>x<h>.png and prints errors seen in the console.
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [target = '/', out = 'design/review/latest'] = process.argv.slice(2);
const url = /^(https?|file):/.test(target) ? target : (process.env.BASE ?? 'http://localhost:3000') + target;
const views = (process.env.VIEWS ?? '1440x900,393x852').split(',').map((v) => v.split('x').map(Number));
const wait = Number(process.env.WAIT ?? 1500);

// Reuse a Chromium already downloaded by Playwright (newest first).
const store = join(homedir(), 'AppData', 'Local', 'ms-playwright');
const executablePath = existsSync(store)
  ? readdirSync(store).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse()
      .flatMap((d) => [join(store, d, 'chrome-win64', 'chrome.exe'), join(store, d, 'chrome-win', 'chrome.exe')])
      .find(existsSync)
  : undefined;

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath });
const errors = [];
for (const [width, height] of views) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, locale: 'fr-FR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`[${width}] ${e}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`[${width}] ${m.text()}`));
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(wait);
  if (process.env.CLICK) { await page.click(process.env.CLICK); await page.waitForTimeout(wait); }
  const file = join(out, `${width}x${height}.png`);
  await page.screenshot({ path: file, fullPage: process.env.FULL === '1' });
  console.log('wrote', file);
  await ctx.close();
}
await browser.close();
console.log(errors.length ? `console errors:\n${errors.join('\n')}` : 'no console errors');
