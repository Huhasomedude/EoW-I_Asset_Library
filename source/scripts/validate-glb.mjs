/**
 * Loads every exported GLB with Babylon 9.40.0 + @babylonjs/loaders 9.40.0 (NullEngine)
 * and checks mesh counts, triangle counts and world bounds against the metadata.
 *   node scripts/validate-glb.mjs
 */
import fs from 'node:fs';
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader.js';
import '@babylonjs/loaders/glTF/index.js';

const base = 'asset-library/environments/earth/walsenburg';
const meta = [...JSON.parse(fs.readFileSync(`${base}/metadata/kit.json`)), ...JSON.parse(fs.readFileSync(`${base}/metadata/zones.json`)).zones];
const engine = new NullEngine();
let bad = 0;
const report = [];
for (const m of meta) {
  const scene = new Scene(engine);
  try {
    const data = new Uint8Array(fs.readFileSync(`${base}/${m.file}`));
    const c = await LoadAssetContainerAsync(data, scene, { pluginExtension: '.glb', pluginOptions: { gltf: { skipMaterials: true } } });
    c.addAllToScene();
    let tris = 0;
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const mesh of c.meshes) {
      if (!mesh.getTotalVertices()) continue;
      tris += mesh.getTotalIndices() / 3;
      mesh.computeWorldMatrix(true);
      const bb = mesh.getBoundingInfo().boundingBox;
      bb.minimumWorld.asArray().forEach((v, i) => (min[i] = Math.min(min[i], v)));
      bb.maximumWorld.asArray().forEach((v, i) => (max[i] = Math.max(max[i], v)));
    }
    const size = [0, 1, 2].map((i) => max[i] - min[i]);
    const want = m.dimensions_m ? [m.dimensions_m.x, m.dimensions_m.y, m.dimensions_m.z] : [0, 1, 2].map((i) => m.boundsMax[i] - m.boundsMin[i]);
    const boundsOk = size.every((v, i) => Math.abs(v - want[i]) < 0.05) && (!m.boundsMin || min.every((v, i) => Math.abs(v - m.boundsMin[i]) < 0.05));
    const ok = Math.abs(tris - m.triangles) <= 1 && boundsOk;
    if (!ok) { bad++; console.log('MISMATCH', m.file, tris, m.triangles, size, want); }
    report.push({ file: m.file, triangles: tris, ok });
  } catch (e) { bad++; console.log('FAIL', m.file, e.message); }
  scene.dispose();
}
fs.writeFileSync(`${base}/metadata/validation.json`, JSON.stringify({ babylon: NullEngine.name && '9.40.0', checked: meta.length, failed: bad, report }, null, 1));
console.log(`validated ${meta.length} GLBs, ${bad} failed`);
process.exit(bad ? 1 : 0);
