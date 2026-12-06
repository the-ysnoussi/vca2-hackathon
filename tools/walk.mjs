// Walk a clickable mockup step by step and screenshot each state.
//   node tools/walk.mjs <url-or-path> <out-dir> "<steps>"
// Steps, separated by ";": goto:<path> | url | click:<css> | type:<css>=<text> | key:<Key> | wait:<ms> | shot:<name>
// Env: VIEWS ("1440x900,393x852"), FULL=1 for full-page shots, STATE=<file.json> keeps cookies between runs.
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const [target, out = 'design/review/walk', steps = ''] = process.argv.slice(2);
const url = /^(https?|file):/.test(target) ? target : existsSync(target) ? pathToFileURL(resolve(target)).href : target;
const views = (process.env.VIEWS ?? '1440x900,393x852').split(',').map((v) => v.split('x').map(Number));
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
  const state = process.env.STATE;
  const context = await browser.newContext({ viewport: { width, height }, locale: 'fr-FR', storageState: state && existsSync(state) ? state : undefined });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`[${width}] ${e}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`[${width}] ${m.text()}`));
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  for (const step of steps.split(';').map((s) => s.trim()).filter(Boolean)) {
    const [op, ...rest] = step.split(':'); const arg = rest.join(':');
    if (op === 'click') await page.click(arg);
    else if (op === 'goto') await page.goto(new URL(arg, page.url()).href, { waitUntil: 'networkidle' });
    else if (op === 'url') console.log('url', page.url());
    else if (op === 'type') { const [sel, text] = arg.split('='); await page.fill(sel, text); }
    else if (op === 'key') await page.keyboard.press(arg);
    else if (op === 'wait') await page.waitForTimeout(Number(arg));
    else if (op === 'shot') {
      const file = join(out, `${arg}-${width}.png`);
      await page.screenshot({ path: file, fullPage: process.env.FULL === '1' }); console.log('wrote', file);
    }
    if (process.env.STATE) await context.storageState({ path: process.env.STATE });
  }
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no console errors');
