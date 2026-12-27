/**
 * Writes the whole A3.0 delivery into ./asset-library. From the project root:
 *   npx esbuild scripts/build-assets.ts --bundle --platform=node --outfile=.build/assets.cjs && node .build/assets.cjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { assemble, assetFiles, BASE, type Files } from '../src/eow/export/pack';

const walk = (dir: string, filter: (p: string) => boolean): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name), filter) : filter(e.name) ? [path.join(dir, e.name)] : []));

const sources: Record<string, string> = {};
const roots = [...walk('src', (n) => /\.(tsx?|css)$/.test(n)), ...walk('scripts', (n) => /\.(ts|mjs)$/.test(n)), 'package.json', 'tsconfig.json', 'vite.config.ts', 'index.html'];
for (const f of roots) sources[f.replace(/\\/g, '/')] = fs.readFileSync(f, 'utf8');
for (const n of fs.readdirSync(BASE).filter((n) => n.endsWith('.md'))) sources[`docs/${n}`] = fs.readFileSync(`${BASE}/${n}`, 'utf8');
if (fs.existsSync(`${BASE}/metadata/validation.json`)) sources['docs/metadata/validation.json'] = fs.readFileSync(`${BASE}/metadata/validation.json`, 'utf8');

const previews: Files = {};
for (const n of fs.readdirSync(`${BASE}/previews`)) previews[n] = fs.readFileSync(`${BASE}/previews/${n}`);

const files = assemble(assetFiles(), sources, previews);
for (const [p, data] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
}
const manifest = JSON.parse(fs.readFileSync(`${BASE}/metadata/manifest.json`, 'utf8'));
const missing = manifest.files.filter((f: { path: string; bytes: number }) => !fs.existsSync(`${BASE}/${f.path}`) || fs.statSync(`${BASE}/${f.path}`).size !== f.bytes);
if (missing.length) throw new Error(`manifest mismatch: ${missing.length}`);
console.log(`wrote ${Object.keys(files).length} files; manifest verified (${manifest.fileCount} entries)`);
