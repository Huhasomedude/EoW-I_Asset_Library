/**
 * Renders preview images with headless Chromium (SwiftShader).
 *   npm i -D playwright   (not a runtime dependency)
 *   npx vite --port 5199 &   then   node scripts/render.mjs <outDir> [shot...]
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(process.env.PLAYWRIGHT_ROOT ? process.env.PLAYWRIGHT_ROOT + '/x.js' : import.meta.url);
const { chromium } = require('playwright');
const [out = 'previews', ...only] = process.argv.slice(2);
const all = ['plant_hero', 'plant_dusk', 'lizard_vista', 'climb_roofs', 'widow_crown', 'secret_cage', 'mine', 'courthouse', 'downtown_aerial', 'main_crossing', 'residential', 'approach', 'route_aerial'];
const shots = only.length ? only : all;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 400)));
await page.goto(`http://localhost:5199/#shot=${shots[0]}`);
for (const [i, s] of shots.entries()) {
  const t = Date.now();
  if (i) await page.evaluate((n) => window.__shot(n), s);
  await page.waitForFunction(() => window.__ready, null, { timeout: 150000, polling: 300 });
  await page.screenshot({ path: `${out}/${s}.jpg`, type: 'jpeg', quality: 86 });
  console.log(s, Date.now() - t, 'ms');
}
await browser.close();
