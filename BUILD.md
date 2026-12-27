# Rebuild

`source/` mirrors the review project. Copy this folder's `previews/` and `*.md` to
`source/asset-library/environments/earth/walsenburg/`, then from `source/`:

```bash
npm install
npm run build                      # review site -> dist/index.html
npx esbuild scripts/build-assets.ts --bundle --platform=node --outfile=.build/assets.cjs && node .build/assets.cjs
node scripts/validate-glb.mjs
npx esbuild scripts/climb-test.ts --bundle --platform=node --outfile=.build/climb.cjs && node .build/climb.cjs
# previews (needs: npm i -D playwright && npx playwright install chromium)
npx vite --port 5199 &  node scripts/render.mjs previews
```
