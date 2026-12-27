/** Minimal, dependency-free glTF 2.0 binary writer for Builder output. */
import type { Builder } from '../kit/geo';
import { MATERIALS, texturePNG } from '../kit/textures';

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

export function exportGLB(parts: { name: string; builder: Builder }[], opts: { textures?: boolean } = {}): Uint8Array {
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const json: any = {
    asset: { version: '2.0', generator: 'Ethics of War environment kit A3.0' },
    scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [],
    textures: [], images: [], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }],
    extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'],
  };
  const view = (data: Uint8Array, target?: number, byteStride?: number) => {
    json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.length, ...(target ? { target } : {}), ...(byteStride ? { byteStride } : {}) });
    chunks.push(data);
    offset += data.length;
    const pad = (4 - (offset % 4)) % 4;
    if (pad) { chunks.push(new Uint8Array(pad)); offset += pad; }
    return json.bufferViews.length - 1;
  };
  const accessor = (a: any) => (json.accessors.push(a), json.accessors.length - 1);
  const texIndex: Record<string, number> = {}, matIndex: Record<string, number> = {};
  const texture = (name: string) => {
    if (texIndex[name] === undefined) {
      json.images.push({ bufferView: view(texturePNG(name)), mimeType: 'image/png', name: `T_Env_${name}` });
      json.textures.push({ source: json.images.length - 1, sampler: 0 });
      texIndex[name] = json.textures.length - 1;
    }
    return texIndex[name];
  };
  const material = (key: string) => {
    if (matIndex[key] === undefined) {
      const m = MATERIALS[key] ?? MATERIALS.paint;
      const out: any = {
        name: `M_Env_${key}`,
        pbrMetallicRoughness: { baseColorFactor: [...m.color.map(lin), 1], metallicFactor: m.metallic, roughnessFactor: m.roughness },
      };
      if (m.texture && opts.textures !== false) out.pbrMetallicRoughness.baseColorTexture = { index: texture(m.texture) };
      if (m.emissive) out.emissiveFactor = m.emissive;
      if (m.cutout) { out.alphaMode = 'MASK'; out.alphaCutoff = 0.5; }
      if (m.doubleSided) out.doubleSided = true;
      json.materials.push(out);
      matIndex[key] = json.materials.length - 1;
    }
    return matIndex[key];
  };

  for (const { name, builder } of parts) {
    const primitives: any[] = [];
    for (const [key, bk] of builder.buckets) {
      const count = bk.p.length / 3;
      const map = new Map<string, number>(), idx = new Uint32Array(count), keep: number[] = [];
      for (let i = 0; i < count; i++) {
        const k = `${bk.p[i * 3].toFixed(3)},${bk.p[i * 3 + 1].toFixed(3)},${bk.p[i * 3 + 2].toFixed(3)},${bk.n[i * 3].toFixed(2)},${bk.n[i * 3 + 1].toFixed(2)},${bk.n[i * 3 + 2].toFixed(2)},${bk.uv[i * 2].toFixed(3)},${bk.uv[i * 2 + 1].toFixed(3)},${bk.c[i * 4].toFixed(2)},${bk.c[i * 4 + 1].toFixed(2)}`;
        let j = map.get(k);
        if (j === undefined) { j = keep.length; keep.push(i); map.set(k, j); }
        idx[i] = j;
      }
      // glTF is right-handed: mirror X and reverse winding (Babylon's __root__ mirrors it back)
      for (let t = 0; t < count; t += 3) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; }
      const n = keep.length, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), uv = new Float32Array(n * 2), col = new Uint8Array(n * 4);
      const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
      keep.forEach((i, j) => {
        for (let a = 0; a < 3; a++) {
          const v = bk.p[i * 3 + a] * (a === 0 ? -1 : 1);
          pos[j * 3 + a] = v;
          min[a] = Math.min(min[a], pos[j * 3 + a]); max[a] = Math.max(max[a], pos[j * 3 + a]);
          nor[j * 4 + a] = Math.round(bk.n[i * 3 + a] * (a === 0 ? -127 : 127));
          col[j * 4 + a] = Math.min(255, Math.round(lin(Math.min(1, bk.c[i * 4 + a])) * 255));
        }
        col[j * 4 + 3] = 255;
        uv[j * 2] = bk.uv[i * 2]; uv[j * 2 + 1] = bk.uv[i * 2 + 1];
      });
      const u8 = (a: ArrayBufferView) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
      primitives.push({
        attributes: {
          POSITION: accessor({ bufferView: view(u8(pos), 34962), componentType: 5126, count: n, type: 'VEC3', min, max }),
          NORMAL: accessor({ bufferView: view(u8(nor), 34962, 4), componentType: 5120, normalized: true, count: n, type: 'VEC3' }),
          TEXCOORD_0: accessor({ bufferView: view(u8(uv), 34962), componentType: 5126, count: n, type: 'VEC2' }),
          COLOR_0: accessor({ bufferView: view(u8(col), 34962), componentType: 5121, normalized: true, count: n, type: 'VEC4' }),
        },
        indices: accessor({ bufferView: view(u8(idx), 34963), componentType: 5125, count, type: 'SCALAR' }),
        material: material(key),
      });
    }
    if (!primitives.length) continue;
    json.meshes.push({ name, primitives });
    json.nodes.push({ name, mesh: json.meshes.length - 1 });
    json.scenes[0].nodes.push(json.nodes.length - 1);
  }
  if (!json.textures.length) { delete json.textures; delete json.images; delete json.samplers; }
  json.buffers = [{ byteLength: offset }];
  let text = new TextEncoder().encode(JSON.stringify(json));
  const jpad = (4 - (text.length % 4)) % 4;
  if (jpad) { const t = new Uint8Array(text.length + jpad).fill(32); t.set(text); text = t; }
  const total = 12 + 8 + text.length + 8 + offset;
  const out = new Uint8Array(total), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, text.length, true); dv.setUint32(16, 0x4e4f534a, true); out.set(text, 20);
  let o = 20 + text.length;
  dv.setUint32(o, offset, true); dv.setUint32(o + 4, 0x004e4942, true); o += 8;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}
