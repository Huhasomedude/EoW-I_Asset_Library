/**
 * Procedural, tileable material textures. Deterministic, so the Node build script and the
 * browser archive produce identical PNGs. Most maps are near-neutral and tinted by vertex colour.
 */
import { zlibSync } from 'fflate';

export interface MaterialDef {
  texture?: string;
  color: [number, number, number];
  metallic: number;
  roughness: number;
  emissive?: [number, number, number];
  cutout?: boolean;
  doubleSided?: boolean;
}

const M = (texture: string | undefined, color: [number, number, number], metallic = 0, roughness = 0.9, extra: Partial<MaterialDef> = {}): MaterialDef =>
  ({ texture, color, metallic, roughness, ...extra });

export const MATERIALS: Record<string, MaterialDef> = {
  brick: M('brick', [1, 1, 1]),
  siding: M('siding', [1, 1, 1]),
  stucco: M('noise', [1, 1, 1]),
  sandstone: M('ashlar', [1, 1, 1]),
  roof: M('shingle', [1, 1, 1], 0, 0.95, { doubleSided: true }),
  asphalt: M('asphalt', [1, 1, 1], 0, 0.95),
  concrete: M('concrete', [1, 1, 1]),
  gravel: M('gravel', [1, 1, 1]),
  ground: M('gravel', [1, 1, 1], 0, 1),
  corrugated: M('corrugated', [1, 1, 1], 0.35, 0.65),
  rust: M('rust', [1, 1, 1], 0.45, 0.7),
  steel: M('brushed', [1, 1, 1], 0.55, 0.55),
  paint: M(undefined, [1, 1, 1], 0.1, 0.6),
  glass: M('glass', [1, 1, 1], 0.6, 0.18),
  wood: M('planks', [1, 1, 1]),
  chainlink: M('chainlink', [1, 1, 1], 0.6, 0.5, { cutout: true, doubleSided: true }),
  foliage: M('leaves', [1, 1, 1], 0, 1),
  rock: M('rock', [1, 1, 1], 0, 1),
  stripe: M('stripe', [1, 1, 1], 0, 0.7),
  haze: M(undefined, [1, 1, 1], 0, 1),
  coal: M('rock', [0.16, 0.15, 0.16], 0.2, 0.55),
  glowAmber: M(undefined, [1, 0.66, 0.2], 0, 0.5, { emissive: [1, 0.58, 0.12] }),
  glowCyan: M(undefined, [0.3, 0.95, 1], 0, 0.5, { emissive: [0.15, 0.85, 0.95] }),
  glowRed: M(undefined, [1, 0.15, 0.1], 0, 0.5, { emissive: [0.9, 0.06, 0.03] }),
  crystal: M(undefined, [0.55, 0.4, 1], 0.2, 0.2, { emissive: [0.28, 0.18, 0.75] }),
};

export const TEXTURE_SIZE = 256;

const hash = (x: number, y: number, s: number) => {
  let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

/** Tileable value noise with `cells` lattice cells across the texture. */
const noise = (u: number, v: number, cells: number, seed: number) => {
  const x = u * cells, y = v * cells, xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const g = (i: number, j: number) => hash(((i % cells) + cells) % cells, ((j % cells) + cells) % cells, seed);
  return (g(xi, yi) * (1 - sx) + g(xi + 1, yi) * sx) * (1 - sy) + (g(xi, yi + 1) * (1 - sx) + g(xi + 1, yi + 1) * sx) * sy;
};
const fbm = (u: number, v: number, c: number, s: number) =>
  noise(u, v, c, s) * 0.55 + noise(u, v, c * 3, s + 1) * 0.3 + noise(u, v, c * 9, s + 2) * 0.15;

type Px = [number, number, number, number?];
const g = (v: number): Px => [v, v, v];

const painters: Record<string, (u: number, v: number) => Px> = {
  noise: (u, v) => g(212 + fbm(u, v, 6, 3) * 56 - hash((u * 256) | 0, (v * 256) | 0, 4) * 14),
  brick: (u, v) => {
    const rows = 24, cols = 9, r = Math.floor(v * rows), off = (r % 2) * 0.5;
    const cx = u * cols + off, fx = cx % 1, fy = (v * rows) % 1;
    const n = fbm(u, v, 24, 9) * 30;
    if (fy < 0.14 || fx < 0.05) return [178 + n * 0.6, 164 + n * 0.6, 148 + n * 0.6];
    const k = hash(Math.floor(cx) % cols, r, 11);
    return [138 + k * 62 + n - 15, 70 + k * 30 + n * 0.6 - 9, 54 + k * 20 + n * 0.5 - 8];
  },
  siding: (u, v) => {
    const f = (v * 12) % 1;
    return g((f < 0.1 ? 150 : 232 - f * 22) + fbm(u, v, 12, 21) * 24 - 10);
  },
  ashlar: (u, v) => {
    const rows = 9, r = Math.floor(v * rows), cols = 4, cx = u * cols + (r % 3) * 0.37;
    const fx = cx % 1, fy = (v * rows) % 1, k = hash(Math.floor(cx) % cols, r, 31);
    const n = fbm(u, v, 20, 33) * 46;
    if (fy < 0.07 || fx < 0.03) return [130, 112, 90];
    return [178 + k * 40 + n - 20, 150 + k * 34 + n - 20, 112 + k * 28 + n * 0.8 - 18];
  },
  shingle: (u, v) => {
    const rows = 16, r = Math.floor(v * rows), cx = u * 14 + (r % 2) * 0.5;
    const f = (v * rows) % 1, k = hash(Math.floor(cx) % 14, r, 41);
    return g((f < 0.12 || cx % 1 < 0.06 ? 135 : 190 + k * 45) + fbm(u, v, 30, 42) * 30 - 10);
  },
  asphalt: (u, v) => {
    const speck = hash((u * 256) | 0, (v * 256) | 0, 51);
    let c = 104 + fbm(u, v, 5, 52) * 34 + (speck - 0.5) * 36;
    const crack = Math.abs(noise(u, v, 5, 53) - 0.5 + (noise(u, v, 23, 54) - 0.5) * 0.25);
    if (crack < 0.009) c -= 30;
    return [c + 4, c + 1, c - 3];
  },
  concrete: (u, v) => {
    const c = 186 + fbm(u, v, 7, 61) * 44 - 16 + (hash((u * 256) | 0, (v * 256) | 0, 62) - 0.5) * 20;
    const joint = (u * 2) % 1 < 0.012 || (v * 2) % 1 < 0.012;
    return joint ? g(c - 55) : [c + 2, c, c - 5];
  },
  gravel: (u, v) => {
    const peb = noise(u, v, 72, 71), big = fbm(u, v, 5, 72);
    const c = 178 + (peb - 0.5) * 92 + (big - 0.5) * 66 + (hash((u * 256) | 0, (v * 256) | 0, 73) - 0.5) * 28;
    return g(c);
  },
  corrugated: (u, v) => {
    const w = Math.sin(u * Math.PI * 2 * 18);
    const streak = noise(u, 0.31, 40, 81) * noise(u, v, 4, 82);
    const seam = (v * 2) % 1 < 0.02 ? -40 : 0;
    const c = 188 + w * 34 + fbm(u, v, 8, 83) * 26 - 12 + seam;
    return [c - streak * 20, c - streak * 66, c - streak * 90];
  },
  rust: (u, v) => {
    const n = fbm(u, v, 6, 91), m = fbm(u, v, 13, 92), rivet = (u * 4) % 1 < 0.05 && (v * 16) % 1 < 0.3;
    const seam = (v * 4) % 1 < 0.025 || (u * 4) % 1 < 0.012;
    const k = Math.max(0, Math.min(1, (n - 0.4) * 3.2));
    let r = 156 * (1 - k) + 172 * k, gg = 150 * (1 - k) + 100 * k, b = 146 * (1 - k) + 62 * k;
    const d = (m - 0.5) * 60 + (rivet ? 45 : 0) - (seam ? 45 : 0);
    r += d; gg += d; b += d;
    return [r, gg, b];
  },
  brushed: (u, v) => g(190 + (noise(u, v, 4, 101) - 0.5) * 40 + (hash((v * 256) | 0, 3, 102) - 0.5) * 26 + (fbm(u, v, 16, 103) - 0.5) * 36),
  glass: (u, v) => {
    const sheen = Math.max(0, Math.sin((u + v) * Math.PI * 2)) * 34;
    return [42 + sheen, 58 + sheen, 72 + sheen + (1 - v) * 20];
  },
  planks: (u, v) => {
    const i = Math.floor(u * 10), k = hash(i, 1, 111), gap = (u * 10) % 1 < 0.07;
    const c = gap ? 96 : 196 + k * 46 + (noise(u * 1, v, 48, 112 + i) - 0.5) * 30 + (fbm(u, v, 8, 113) - 0.5) * 30;
    return g(c);
  },
  chainlink: (u, v) => {
    const a = (u + v) * 8 % 1, b = ((u - v) * 8 + 16) % 1;
    const on = a < 0.11 || b < 0.11;
    return [170, 174, 176, on ? 255 : 0];
  },
  leaves: (u, v) => g(132 + noise(u, v, 36, 121) * 150 - noise(u, v, 12, 122) * 50),
  rock: (u, v) => {
    const s = fbm(u, v, 5, 131), band = Math.sin((v * 7 + s * 1.4) * Math.PI * 2) * 18;
    const c = 172 + (s - 0.5) * 95 + band + (noise(u, v, 48, 132) - 0.5) * 34;
    return g(c);
  },
  stripe: (u, v) => (((u + v) * 4) % 1 < 0.5 ? [222, 176, 40] : [34, 31, 28]),
};

const cache = new Map<string, Uint8Array>();
export function texturePixels(name: string): Uint8Array {
  let d = cache.get(name);
  if (d) return d;
  const S = TEXTURE_SIZE;
  d = new Uint8Array(S * S * 4);
  const paint = painters[name];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const p = paint(x / S, y / S), i = (y * S + x) * 4;
      for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, p[k]!));
      d[i + 3] = p[3] ?? 255;
    }
  cache.set(name, d);
  return d;
}

export const TEXTURE_NAMES = Object.keys(painters);

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (d: Uint8Array) => {
  let c = 0xffffffff;
  for (let i = 0; i < d.length; i++) c = crcTable[(c ^ d[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Uint8Array) => {
  const out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc(out.subarray(4, 8 + data.length)));
  return out;
};

export function encodePNG(w: number, h: number, rgba: Uint8Array): Uint8Array {
  const raw = new Uint8Array(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const ihdr = new Uint8Array(13), dv = new DataView(ihdr.buffer);
  dv.setUint32(0, w); dv.setUint32(4, h); ihdr[8] = 8; ihdr[9] = 6;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlibSync(raw, { level: 7 })), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

const pngCache = new Map<string, Uint8Array>();
export const texturePNG = (name: string) => {
  let p = pngCache.get(name);
  if (!p) pngCache.set(name, (p = encodePNG(TEXTURE_SIZE, TEXTURE_SIZE, texturePixels(name))));
  return p;
};
