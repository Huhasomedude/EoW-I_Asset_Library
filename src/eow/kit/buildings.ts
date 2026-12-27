/** Modular architecture. Origin at footprint centre, ground level. The street front faces -Z. */
import { Builder, rng, type V3 } from './geo';

export interface Win { w?: number; h?: number; arched?: boolean; frame?: string; lintel?: string; lit?: boolean }

/** Commercial / residential window on the front plane z (faces -Z). */
export function windowUnit(b: Builder, x: number, y: number, z: number, o: Win = {}) {
  const w = o.w ?? 1.1, h = o.h ?? 1.5, f = o.frame ?? '#d8d0c0';
  b.box(x, y, z - 0.03, w, h, 0.06, o.lit ? 'glowAmber' : 'glass');
  b.box(x, y - 0.12, z - 0.09, w + 0.24, 0.12, 0.2, 'concrete', { color: o.lintel ?? '#c9bda8' });
  for (const s of [-1, 1]) b.box(x + (s * (w + 0.08)) / 2, y, z - 0.06, 0.08, h, 0.12, 'paint', { color: f });
  b.box(x, y + h / 2, z - 0.07, w, 0.06, 0.04, 'paint', { color: f });
  b.box(x, y, z - 0.07, 0.05, h, 0.04, 'paint', { color: f });
  if (o.arched) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI, a1 = ((i + 1) / n) * Math.PI;
      const p = (a: number, r: number): V3 => [x - Math.cos(a) * r, y + h + Math.sin(a) * r * 0.8, z - 0.08];
      b.beam(p(a0, w / 2 + 0.1), p(a1, w / 2 + 0.1), 0.2, 'concrete', o.lintel ?? '#c9bda8');
      b.tri([x, y + h, z - 0.05], p(a0, w / 2), p(a1, w / 2), o.lit ? 'glowAmber' : 'glass');
    }
  } else b.box(x, y + h, z - 0.09, w + 0.3, 0.22, 0.18, 'concrete', { color: o.lintel ?? '#c9bda8' });
}

export function door(b: Builder, x: number, z: number, w = 1.1, h = 2.3, color = '#4a3326') {
  b.box(x, 0, z - 0.05, w + 0.2, h + 0.12, 0.08, 'paint', { color: '#d8d0c0' });
  b.box(x, 0, z - 0.08, w, h, 0.08, 'wood', { color });
  b.box(x, h * 0.55, z - 0.13, w * 0.6, h * 0.3, 0.02, 'glass');
  b.box(x + w * 0.33, h * 0.46, z - 0.14, 0.08, 0.08, 0.05, 'paint', { color: '#b8934e' });
  b.box(x, 0, z - 0.35, w + 0.5, 0.12, 0.6, 'concrete');
}

export function awning(b: Builder, x: number, y: number, z: number, w: number, color: string, out = 1.3) {
  const a: V3 = [x - w / 2, y + 0.55, z], c: V3 = [x + w / 2, y + 0.55, z];
  const d: V3 = [x + w / 2, y, z - out], e: V3 = [x - w / 2, y, z - out];
  const n = Math.max(2, Math.round(w / 0.55));
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n;
    const L = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1], p[2]];
    const col = i % 2 ? color : '#d9cfb8';
    const k = [parseInt(col.slice(1, 3), 16) / 255, parseInt(col.slice(3, 5), 16) / 255, parseInt(col.slice(5, 7), 16) / 255] as [number, number, number];
    b.quad(L(e, d, t0), L(a, c, t0), L(a, c, t1), L(e, d, t1), 'paint', k);
    b.quad(L(e, d, t0), L(e, d, t1), L(a, c, t1), L(a, c, t0), 'paint', k);
    b.box(x - w / 2 + w * (t0 + t1) / 2, y - 0.22, z - out, w / n, 0.22, 0.04, 'paint', { color: col });
  }
}

export interface StoreOpts {
  width?: number; depth?: number; floors?: number; brick?: string; trim?: string; accent?: string;
  style?: 'brick' | 'stucco' | 'stone'; seed?: number; parapet?: 'step' | 'flat' | 'arch'; sign?: boolean; awn?: boolean;
}

/** Historic two-part commercial block: recessed storefront, sign band, upper windows, cornice. */
export function storefront(b: Builder, o: StoreOpts = {}) {
  const r = rng(o.seed ?? 7);
  const W = o.width ?? 9, D = o.depth ?? 12, floors = o.floors ?? 2;
  const mat = o.style === 'stucco' ? 'stucco' : o.style === 'stone' ? 'sandstone' : 'brick';
  const wall = o.brick ?? '#ffffff', trim = o.trim ?? '#d6c9ae', accent = o.accent ?? '#2f4a44';
  const H = 4.2 + (floors - 1) * 3.4 + 0.9;
  const z = -D / 2;
  b.box(0, 0, 0.15, W, H, D - 0.3, mat, { color: wall, solid: 'storefront', skip: 'b' });
  b.box(0, H, 0.15, W - 0.5, 0.15, D - 0.8, 'roof', { color: '#575049' });
  // storefront bay
  for (const s of [-1, 1]) b.box((s * (W - 0.6)) / 2, 0, z, 0.6, 3.5, 0.5, mat, { color: wall });
  const gw = (W - 1.2 - 1.5) / 2;
  for (const s of [-1, 1]) {
    const x = s * (0.75 + gw / 2);
    b.box(x, 0, z + 0.05, gw, 0.65, 0.25, 'wood', { color: accent });
    b.box(x, 0.65, z + 0.08, gw, 2.25, 0.08, 'glass');
    for (let k = 0; k <= 2; k++) b.box(x - gw / 2 + (gw * k) / 2, 0.65, z + 0.02, 0.09, 2.25, 0.1, 'paint', { color: trim });
    b.box(x, 2.9, z + 0.02, gw, 0.5, 0.12, 'glass');
    b.box(x, 2.85, z, gw, 0.09, 0.1, 'paint', { color: trim });
  }
  door(b, 0, z + 0.14, 1.2, 2.5, accent);
  b.box(0, 3.45, z - 0.05, W, 0.75, 0.3, 'wood', { color: accent });
  if (o.sign !== false) {
    b.box(0, 3.58, z - 0.22, W * 0.62, 0.48, 0.05, 'paint', { color: '#e2d5b4' });
    for (let x = -W * 0.26; x < W * 0.26; x += 0.34) if (r() > 0.18) b.box(x, 3.68, z - 0.26, 0.22, 0.27, 0.02, 'paint', { color: accent });
  }
  if (o.awn !== false && r() > 0.35) awning(b, 0, 2.75, z - 0.1, W - 1, ['#7c2d27', '#2f4a44', '#35476a', '#8a6a2e'][Math.floor(r() * 4)]);
  const n = Math.max(2, Math.floor((W - 1) / 2.1));
  for (let f = 1; f < floors; f++)
    for (let i = 0; i < n; i++) windowUnit(b, -W / 2 + (W / n) * (i + 0.5), 4.2 + (f - 1) * 3.4 + 0.7, z, { w: 1.05, h: 1.7, arched: o.style === 'stone', lit: r() < 0.06 });
  // cornice and parapet
  b.box(0, H - 0.75, z - 0.05, W + 0.1, 0.18, 0.4, 'concrete', { color: trim });
  for (let x = -W / 2 + 0.3; x < W / 2; x += 0.55) b.box(x, H - 1.0, z - 0.04, 0.16, 0.25, 0.22, 'concrete', { color: trim });
  b.box(0, H - 0.05, z + 0.1, W + 0.16, 0.14, 0.6, 'concrete', { color: trim });
  const p = o.parapet ?? (['step', 'flat', 'arch'] as const)[Math.floor(r() * 3)];
  if (p === 'step') {
    b.box(0, H, z + 0.2, W * 0.55, 0.45, 0.35, mat, { color: wall });
    b.box(0, H + 0.45, z + 0.2, W * 0.28, 0.5, 0.35, mat, { color: wall });
    b.box(0, H + 0.95, z + 0.2, W * 0.3, 0.12, 0.45, 'concrete', { color: trim });
  } else if (p === 'arch') {
    for (let i = 0; i < 8; i++) {
      const x = -W * 0.24 + W * 0.06 * i + W * 0.03;
      b.box(x, H, z + 0.2, W * 0.06, 0.25 + Math.sin(((i + 0.5) / 8) * Math.PI) * 0.9, 0.35, mat, { color: wall });
    }
  }
  // side and rear details
  b.box(W * 0.2, H + 0.15, 2, 1.6, 0.8, 1.6, 'steel', { color: '#9a9a94' });
  b.box(-W * 0.3, 0, D / 2 + 0.02, 1.1, 2.3, 0.08, 'wood', { color: '#4a3c30' });
  // rear and side elevations: utilitarian, but never a blank box
  b.at(0, 0, D / 2, 180, () => {
    for (let f = 0; f < floors; f++)
      for (const x of [-W * 0.22, W * 0.18, W * 0.36]) if (f > 0 || x < 0 === false) windowUnit(b, x, 1.4 + f * 3.5, -0.02, { w: 0.85, h: 1.25 });
    b.box(-W * 0.4, 0, -0.14, 0.12, H, 0.12, 'steel', { color: '#5a5650' });
  });
  for (const sd of [-1, 1])
    b.at((sd * W) / 2, 0, 0, sd < 0 ? 90 : -90, () => {
      for (let f = 0; f < floors; f++)
        for (const x of [-D * 0.22, D * 0.2]) if (r() > 0.25) windowUnit(b, x, 1.5 + f * 3.45, -0.02, { w: 0.8, h: 1.4 });
      b.box(0, H - 0.3, -0.1, D, 0.18, 0.25, 'concrete', { color: trim });
    });
}

export interface HouseOpts { seed?: number; color?: string; roof?: string; width?: number; depth?: number; porch?: boolean; kind?: 'gable' | 'hip' | 'mobile' | 'bungalow' }
const HOUSE_COLORS = ['#e6e0d2', '#c9b189', '#9fb3b0', '#b96f52', '#d9c074', '#8fa189', '#c7c3bb', '#a7543f', '#7f93a8'];
const ROOF_COLORS = ['#6b4a3c', '#4b4b4d', '#7a3a30', '#3f4d45', '#8a7560'];

/** Detached single-storey house with porch, chimney and yard-scale proportions. */
export function house(b: Builder, o: HouseOpts = {}) {
  const r = rng(o.seed ?? 3);
  const col = o.color ?? HOUSE_COLORS[Math.floor(r() * HOUSE_COLORS.length)];
  const roof = o.roof ?? ROOF_COLORS[Math.floor(r() * ROOF_COLORS.length)];
  const kind = o.kind ?? (['gable', 'hip', 'gable', 'bungalow', 'mobile'] as const)[Math.floor(r() * 5)];
  const W = o.width ?? (kind === 'mobile' ? 11 : 7 + r() * 3);
  const D = o.depth ?? (kind === 'mobile' ? 4.2 : 6.5 + r() * 2);
  const H = kind === 'mobile' ? 2.7 : 3.1;
  const mat = kind === 'bungalow' ? (r() > 0.5 ? 'brick' : 'stucco') : 'siding';
  const wc = mat === 'brick' ? '#ffffff' : col;
  b.box(0, 0, 0, W + 0.1, 0.35, D + 0.1, 'concrete', { color: '#9d978c' });
  b.box(0, 0.35, 0, W, H - 0.35, D, mat, { color: wc, solid: 'house', skip: 'b' });
  const z = -D / 2;
  if (kind === 'mobile') {
    b.box(0, H, 0, W + 0.3, 0.2, D + 0.3, 'steel', { color: '#a9aaa4' });
    for (const x of [-W * 0.32, W * 0.12, W * 0.34]) windowUnit(b, x, 1.2, z, { w: 1.1, h: 0.95 });
    door(b, -W * 0.08, z, 0.95, 2.15);
    return;
  }
  const rise = kind === 'hip' ? 1.7 : 2.0;
  if (kind === 'hip') {
    const hx = W / 2 + 0.45, hz = D / 2 + 0.45, rx = Math.max(0.6, W / 2 - D / 2);
    const c = [parseInt(roof.slice(1, 3), 16) / 255, parseInt(roof.slice(3, 5), 16) / 255, parseInt(roof.slice(5, 7), 16) / 255] as [number, number, number];
    const A: V3 = [-hx, H, -hz], B: V3 = [hx, H, -hz], C: V3 = [hx, H, hz], Dd: V3 = [-hx, H, hz], R: V3 = [-rx, H + rise, 0], S: V3 = [rx, H + rise, 0];
    b.quad(A, R, S, B, 'roof', c); b.quad(C, S, R, Dd, 'roof', c);
    b.tri(B, S, C, 'roof', c); b.tri(Dd, R, A, 'roof', c);
    b.quad(A, B, C, Dd, 'roof', c);
  } else b.gable(0, H, 0, W, D, rise, 'roof', roof, mat, wc);
  b.box(W * 0.25, H + 0.4, D * 0.12, 0.55, rise + 0.2, 0.55, 'brick', {});
  const dx = r() > 0.5 ? -W * 0.18 : W * 0.18;
  door(b, dx, z, 1, 2.2, r() > 0.5 ? '#6b2f27' : '#ded6c4');
  for (const x of [-W * 0.34, W * 0.34]) if (Math.abs(x - dx) > 1.3) windowUnit(b, x, 1.15, z, { w: 1.2, h: 1.25, lit: r() < 0.08 });
  for (const s of [-1, 1]) {
    b.at((s * W) / 2, 0, 0, s < 0 ? 90 : -90, () => { for (const x of [-D * 0.22, D * 0.22]) windowUnit(b, x, 1.2, 0, { w: 0.9, h: 1.1 }); });
  }
  if (o.porch ?? r() > 0.3) {
    const pw = W * 0.62;
    b.box(dx * 0.4, 0, z - 1.1, pw, 0.32, 2.0, 'wood', { color: '#8d7a62', solid: 'porch' });
    for (const s of [-1, 1]) b.box(dx * 0.4 + (s * (pw - 0.2)) / 2, 0.32, z - 1.95, 0.14, 2.25, 0.14, 'paint', { color: '#e6e0d2' });
    const y = 2.57, x0 = dx * 0.4 - pw / 2 - 0.2, x1 = dx * 0.4 + pw / 2 + 0.2;
    const c = [parseInt(roof.slice(1, 3), 16) / 255, parseInt(roof.slice(3, 5), 16) / 255, parseInt(roof.slice(5, 7), 16) / 255] as [number, number, number];
    b.quad([x0, y, z - 2.3], [x0, y + 0.55, z], [x1, y + 0.55, z], [x1, y, z - 2.3], 'roof', c);
  }
}

export function shed(b: Builder, seed = 9) {
  const r = rng(seed);
  b.box(0, 0, 0, 3.6, 2.4, 3, 'corrugated', { color: r() > 0.5 ? '#b8b6ae' : '#8f6b58', solid: 'shed' });
  b.gable(0, 2.4, 0, 3.6, 3, 0.7, 'corrugated', '#9a958a', 'corrugated', '#a5a298');
  b.box(0, 0, -1.53, 1.6, 2.1, 0.06, 'wood', { color: '#6a5644' });
}

/** Huerfano County Courthouse interpretation: coursed sandstone, arched windows, corner tower. */
export function courthouse(b: Builder) {
  const stone = '#f2e2c4';
  b.box(0, 0, 0, 22, 1.4, 16, 'sandstone', { color: '#b79c7c', solid: 'courthouse plinth' });
  b.box(0, 1.4, 0, 21, 8, 15, 'sandstone', { color: stone, solid: 'courthouse' });
  b.box(0, 9.4, 0, 21.8, 0.45, 15.8, 'concrete', { color: '#cbb896' });
  b.gable(0, 9.85, 0, 20, 14, 2.6, 'roof', '#6e4c3d', 'sandstone', stone);
  const face = (len: number, skipMid: boolean) => {
    for (let x = -len / 2 + 2; x <= len / 2 - 1.9; x += 2.85) {
      if (skipMid && Math.abs(x) < 3.6) continue;
      windowUnit(b, x, 2.4, 0, { w: 1.3, h: 2.1, frame: '#40372e' });
      windowUnit(b, x, 6.1, 0, { w: 1.3, h: 1.9, arched: true, frame: '#40372e' });
    }
  };
  b.at(0, 0, -7.5, 0, () => face(21, true));
  b.at(0, 0, 7.5, 180, () => face(21, false));
  b.at(-10.5, 0, 0, 90, () => face(15, false));
  b.at(10.5, 0, 0, -90, () => face(15, false));
  // tower
  b.at(0, 0, -8.2, 0, () => {
    b.box(0, 0, 0, 6.4, 15.5, 4, 'sandstone', { color: '#fff0d2', solid: 'courthouse tower' });
    for (const x of [-3.2, 3.2]) for (const zz of [-2, 2]) {
      b.box(x, 0, zz, 0.8, 16.4, 0.8, 'sandstone', { color: '#d9c29c' });
      b.prism(x, 16.4, zz, 0.55, 0.02, 1.5, 4, 'sandstone', { color: '#d9c29c' });
    }
    for (const y of [4.6, 9.4, 13.2, 15.5]) b.box(0, y, 0, 6.9, 0.3, 4.5, 'concrete', { color: '#cbb896' });
    door(b, 0, -2.0, 2.2, 3, '#3c2a20');
    windowUnit(b, 0, 6.2, -2.0, { w: 2.6, h: 1.8, arched: true, frame: '#40372e' });
    for (const x of [-1.3, 1.3]) windowUnit(b, x, 10.4, -2.0, { w: 1, h: 1.6, arched: true, frame: '#40372e' });
    // clock
    b.prism(0, 13.55, -2.05, 0.01, 0.01, 0.01, 4, 'paint');
    b.box(0, 13.6, -2.05, 1.5, 1.5, 0.12, 'paint', { color: '#e9e2cc' });
    b.box(0, 14.35, -2.13, 0.08, 0.55, 0.04, 'paint', { color: '#222222' });
    b.box(0.2, 14.3, -2.13, 0.45, 0.08, 0.04, 'paint', { color: '#222222' });
    b.prism(0, 15.8, 0, 4.0, 0.3, 4.6, 4, 'roof', { color: '#7a5848', phase: Math.PI / 4 });
    b.prism(0, 20.4, 0, 0.1, 0.02, 2.4, 6, 'steel');
    for (let i = 0; i < 5; i++) b.box(0, 0.2 * (4 - i), -2.6 - i * 0.45, 4.6, 0.2, 0.5, 'concrete', { solid: 'courthouse steps' });
  });
}

/** Brick parish church with steep gable and buttresses (Kansas Ave at W 2nd). */
export function church(b: Builder) {
  b.box(0, 0, 0, 11, 7.2, 18, 'brick', { solid: 'church' });
  b.gable(0, 7.2, 0, 18, 11, 5.4, 'roof', '#585552', 'brick', '#ffffff', 90);
  for (let z = -6; z <= 6; z += 4) for (const s of [-1, 1]) {
    b.box(s * 5.75, 0, z + 2, 0.6, 5.4, 0.8, 'brick', { solid: 'buttress' });
    b.box(s * 5.75, 5.4, z + 2, 0.75, 0.25, 0.95, 'concrete');
    b.at(s * 5.5, 0, z, s < 0 ? 90 : -90, () => windowUnit(b, 0, 2, 0, { w: 1.1, h: 3, arched: true }));
  }
  b.at(0, 0, -9, 0, () => {
    b.box(0, 0, -0.9, 6, 8, 1.8, 'brick', { solid: 'church porch' });
    b.gable(0, 8, -0.9, 1.8, 6, 3.3, 'roof', '#585552', 'brick', '#ffffff', 90);
    door(b, 0, -1.8, 2, 3);
    windowUnit(b, 0, 4.3, -1.8, { w: 2.2, h: 2.2, arched: true });
    for (const x of [-4.3, 4.3]) windowUnit(b, x, 1.8, 0, { w: 1, h: 2.6, arched: true });
    b.box(0, 11.3, -0.9, 0.12, 1.6, 0.12, 'paint', { color: '#e8e4da' });
    b.box(0, 12.2, -0.9, 0.8, 0.12, 0.12, 'paint', { color: '#e8e4da' });
  });
}

/** Low brick / block warehouse with roller doors (101 W 2nd St). */
export function warehouse(b: Builder, len = 22, seed = 5) {
  const r = rng(seed);
  b.box(0, 0, 0, len, 5.2, 9, 'brick', { color: r() > 0.5 ? '#ffffff' : '#d8c8b8', solid: 'warehouse' });
  b.box(0, 5.2, 0, len + 0.2, 0.2, 9.2, 'concrete', { color: '#b5a995' });
  for (let x = -len / 2 + 3; x < len / 2 - 2; x += 6) {
    if (r() > 0.4) {
      b.box(x, 0, -4.54, 3.4, 3.4, 0.08, 'corrugated', { color: r() > 0.5 ? '#c8c6bd' : '#8a4a3a' });
      b.box(x, 3.4, -4.6, 3.8, 0.3, 0.2, 'steel', { color: '#44403c' });
    } else windowUnit(b, x, 1.6, -4.5, { w: 2.4, h: 1.6 });
  }
  b.box(-len / 2 + 0.4, 5.4, -4.3, 0.8, 1.1, 0.8, 'brick');
}

/** Single-storey civic/clinic block with a raised sign parapet (210 Main St). */
export function clinic(b: Builder) {
  b.box(0, 0, 0, 20, 3.9, 10, 'stucco', { color: '#b9b2a2', solid: 'clinic' });
  b.box(0, 3.9, -4.7, 20.3, 1.6, 0.7, 'stucco', { color: '#ece8dc' });
  b.box(0, 4.2, -5.1, 11, 0.9, 0.06, 'paint', { color: '#d5dbe0' });
  for (let x = -4.6; x < 4.8; x += 0.75) b.box(x, 4.45, -5.16, 0.45, 0.42, 0.02, 'paint', { color: '#2b4a6e' });
  b.box(0, 3.75, -5.1, 20.4, 0.18, 0.3, 'wood', { color: '#6a3d30' });
  for (const x of [-8, -5.5, -3, 3, 5.5, 8]) windowUnit(b, x, 1.2, -5, { w: 1.3, h: 1.5 });
  door(b, 0, -5, 1.8, 2.5, '#3d4a52');
  b.gable(0, 2.7, -5.9, 4, 1.8, 1, 'roof', '#6b4a3c', 'stucco', '#ece8dc', 90);
}
