// Renders design/brand/export.html into the brand PNGs (logo, white logo, mark, app icon, pitch cover, share preview).
//   node tools/brand-export.mjs
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const page = resolve('design/brand/export.html');
const out = resolve('design/brand/export');
mkdirSync(out, { recursive: true });
// Reuse a Chromium already downloaded by Playwright (same lookup as shoot.mjs).
const store = join(homedir(), 'AppData', 'Local', 'ms-playwright');
const executablePath = existsSync(store)
  ? readdirSync(store).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse()
      .flatMap((d) => [join(store, d, 'chrome-win64', 'chrome.exe'), join(store, d, 'chrome-win', 'chrome.exe')])
      .find(existsSync)
  : undefined;
const browser = await chromium.launch({ executablePath });
const shots = [
  ['logo', 'pretia-logo.png', true, 2],
  ['logo-blanc', 'pretia-logo-blanc.png', true, 2],
  ['mark', 'pretia-mark-512.png', true, 1],
  ['icon', 'apple-icon.png', false, 1],
  ['cover', 'pretia-cover-1920x1080.png', false, 1],
  ['og', 'opengraph-image.png', false, 1],
];
for (const [id, file, transparent, scale] of shots) {
  const ctx2 = await browser.newContext({ deviceScaleFactor: scale });
  const q = await ctx2.newPage();
  await q.setViewportSize({ width: 2000, height: 1200 });
  await q.goto(pathToFileURL(page).href, { waitUntil: 'networkidle' });
  await q.evaluate(() => document.fonts.ready);
  await q.locator('#' + id).screenshot({ path: `${out}/${file}`, omitBackground: transparent });
  console.log('wrote', file);
  await ctx2.close();
}
await browser.close();
