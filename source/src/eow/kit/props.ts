/** Street, rail, fence and vegetation modules. All origins at base centre; front faces -Z. */
import { Builder, rgb, rng, type V3 } from './geo';

const DARK = '#3d3b39', POLE = '#6b4a33', STEEL = '#8f9294', WHITE = '#e8e4da';

export function utilityPole(b: Builder, height = 11) {
  b.prism(0, 0, 0, 0.2, 0.13, height, 7, 'wood', { color: POLE });
  b.solid('pole', 0, 0, 0, 0.4, height, 0.4);
  for (const [y, w] of [[height - 0.45, 2.6], [height - 1.25, 1.8]]) {
    b.box(0, y, 0, w, 0.12, 0.12, 'wood', { color: POLE });
    for (const x of [-w / 2 + 0.12, -w / 5, w / 5, w / 2 - 0.12]) b.prism(x, y + 0.12, 0, 0.05, 0.03, 0.16, 6, 'glass');
  }
  b.prism(0.36, height - 2.8, 0, 0.3, 0.3, 0.85, 9, 'steel', { color: STEEL });
}

/** Sagging conductors between two pole tops. */
export function cable(b: Builder, a: V3, c: V3, sag = 0.7) {
  const n = 5;
  let prev = a;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const p: V3 = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (c[2] - a[2]) * t];
    b.beam(prev, p, 0.045, 'paint', '#1f1d1c');
    prev = p;
  }
}

export function streetlight(b: Builder) {
  b.prism(0, 0, 0, 0.16, 0.09, 7.2, 8, 'steel', { color: DARK });
  b.solid('streetlight', 0, 0, 0, 0.32, 7, 0.32);
  b.beam([0, 6.9, 0], [0, 7.5, -0.9], 0.1, 'steel', DARK);
  b.beam([0, 7.5, -0.9], [0, 7.5, -1.9], 0.1, 'steel', DARK);
  b.box(0, 7.32, -2.05, 0.38, 0.18, 0.72, 'steel', { color: DARK });
  b.box(0, 7.27, -2.05, 0.28, 0.05, 0.5, 'glowAmber');
}

export function lampPost(b: Builder) {
  b.prism(0, 0, 0, 0.22, 0.14, 0.5, 8, 'steel', { color: DARK });
  b.prism(0, 0.5, 0, 0.09, 0.06, 3.2, 8, 'steel', { color: DARK });
  b.prism(0, 3.7, 0, 0.14, 0.24, 0.45, 6, 'glowAmber');
  b.prism(0, 4.15, 0, 0.34, 0.02, 0.3, 6, 'steel', { color: DARK });
}

/** Mast arm traffic signal reaching toward +X. */
export function trafficSignal(b: Builder, arm = 7.5) {
  b.prism(0, 0, 0, 0.22, 0.16, 6.6, 8, 'steel', { color: DARK });
  b.solid('signal', 0, 0, 0, 0.45, 6, 0.45);
  b.beam([0, 6.1, 0], [arm, 6.35, 0], 0.16, 'steel', DARK);
  b.beam([0, 5.1, 0], [arm * 0.45, 6.2, 0], 0.07, 'steel', DARK);
  for (const x of [arm * 0.55, arm - 0.2]) {
    b.box(x, 5.05, 0, 0.45, 1.2, 0.35, 'paint', { color: '#1c1b1a' });
    b.box(x, 5.95, -0.19, 0.22, 0.22, 0.05, 'glowRed');
    b.box(x, 5.54, -0.19, 0.22, 0.22, 0.05, 'paint', { color: '#4a3c14' });
    b.box(x, 5.13, -0.19, 0.22, 0.22, 0.05, 'paint', { color: '#12371f' });
  }
  b.box(1.4, 5.6, 0, 1.6, 0.42, 0.08, 'paint', { color: '#1f5c3a' });
}

/** Railroad crossing: flasher mast, crossbuck, raised gate arm and (optional) cantilever. */
export function rrCrossing(b: Builder, cantilever = true, armDown = false) {
  b.box(0, 0, 0, 0.9, 0.3, 0.9, 'concrete', { solid: 'rr base' });
  b.prism(0, 0.3, 0, 0.11, 0.11, 4.2, 8, 'steel', { color: STEEL });
  b.solid('rr mast', 0, 0, 0, 0.35, 4, 0.35);
  for (const s of [1, -1]) b.beam([-0.75, 3.9 - 0.42 * s, -0.14], [0.75, 3.9 + 0.42 * s, -0.14], 0.04, 'paint', WHITE, 0.24);
  for (const x of [-0.5, 0.5]) {
    b.box(x, 2.6, -0.1, 0.52, 0.52, 0.08, 'paint', { color: '#181716' });
    b.box(x, 2.72, -0.16, 0.28, 0.28, 0.05, 'glowRed');
  }
  b.box(0.3, 0.3, 0.45, 0.6, 1.1, 0.7, 'steel', { color: STEEL });
  const end: V3 = armDown ? [-7, 1.2, 0] : [-1.0, 8.2, 0];
  const from: V3 = [-0.2, 1.2, 0];
  for (let i = 0; i < 10; i++) {
    const p = (t: number): V3 => [from[0] + (end[0] - from[0]) * t, from[1] + (end[1] - from[1]) * t, 0];
    b.beam(p(i / 10), p((i + 1) / 10), 0.09, 'paint', i % 2 ? '#b32d22' : WHITE, 0.16);
  }
  if (cantilever) {
    b.prism(0.9, 0, 0, 0.2, 0.17, 7.6, 8, 'steel', { color: STEEL });
    for (const y of [6.7, 7.5]) b.beam([0.9, y, 0], [-7.2, y, 0], 0.11, 'steel', STEEL);
    for (let i = 0; i < 9; i++) b.beam([0.9 - i * 0.9, 6.7, 0], [0.9 - (i + 1) * 0.9, 7.5, 0], 0.06, 'steel', STEEL);
    for (const x of [-4, -6.6]) {
      b.box(x, 6.0, 0, 0.55, 0.55, 0.1, 'paint', { color: '#181716' });
      b.box(x, 6.14, -0.08, 0.3, 0.3, 0.05, 'glowRed');
    }
  }
}

/** Standard-gauge track from the origin toward +Z. */
export function railTrack(b: Builder, len = 12) {
  b.quad([-2.1, 0.02, 0], [-1.3, 0.2, 0], [-1.3, 0.2, len], [-2.1, 0.02, len], 'gravel', rgb('#8a7a6a'));
  b.quad([-1.3, 0.2, 0], [1.3, 0.2, 0], [1.3, 0.2, len], [-1.3, 0.2, len], 'gravel', rgb('#8a7a6a'));
  b.quad([1.3, 0.2, 0], [2.1, 0.02, 0], [2.1, 0.02, len], [1.3, 0.2, len], 'gravel', rgb('#8a7a6a'));
  // Fix winding: ballast is built from the left edge, so flip by drawing the top faces explicitly.
  b.box(0, 0.16, len / 2, 2.7, 0.05, len, 'gravel', { color: '#8a7a6a', skip: 'b' });
  for (let z = 0.3; z < len; z += 0.65) b.box(0, 0.2, z, 2.5, 0.07, 0.24, 'wood', { color: '#54402f', skip: 'b' });
  for (const x of [-0.72, 0.72]) {
    b.box(x, 0.27, len / 2, 0.07, 0.13, len, 'rust', { color: '#a08878', skip: 'b' });
    b.box(x, 0.4, len / 2, 0.1, 0.035, len, 'steel', { color: '#c4c2be', skip: 'b' });
  }
}

export function hopperCar(b: Builder, color = '#8a3226') {
  for (const z of [-4.6, 4.6]) {
    b.box(0, 0.62, z, 2.2, 0.28, 2.2, 'steel', { color: DARK });
    for (const x of [-0.75, 0.75])
      for (const dz of [-0.65, 0.65]) b.beam([x - 0.08, 0.86, z + dz], [x + 0.08, 0.86, z + dz], 0.8, 'steel', '#4a4440');
  }
  b.box(0, 0.9, 0, 0.6, 0.3, 13, 'steel', { color: DARK });
  const c = rgb(color);
  for (const z of [-3, 0, 3]) {
    // discharge bays
    b.quad([-1.5, 2.2, z - 1.45], [-0.55, 1.15, z - 0.7], [-0.55, 1.15, z + 0.7], [-1.5, 2.2, z + 1.45], 'rust', c);
    b.quad([1.5, 2.2, z + 1.45], [0.55, 1.15, z + 0.7], [0.55, 1.15, z - 0.7], [1.5, 2.2, z - 1.45], 'rust', c);
    b.quad([-0.55, 1.15, z - 0.7], [-1.5, 2.2, z - 1.45], [1.5, 2.2, z - 1.45], [0.55, 1.15, z - 0.7], 'rust', c);
    b.quad([0.55, 1.15, z + 0.7], [1.5, 2.2, z + 1.45], [-1.5, 2.2, z + 1.45], [-0.55, 1.15, z + 0.7], 'rust', c);
  }
  b.box(0, 2.2, 0, 3.05, 1.8, 12.2, 'rust', { color, solid: 'hopper' });
  b.solid('hopper base', 0, 0, 0, 2.4, 2.2, 12.6);
  for (let z = -6.1; z <= 6.11; z += 1.525) for (const x of [-1.56, 1.56]) b.box(x, 2.2, z, 0.09, 1.85, 0.14, 'rust', { color });
  for (let z = -4.5; z <= 4.5; z += 1.5) b.box(0, 3.95, z, 2.4, 0.3 + Math.cos(z / 3) * 0.2, 1.6, 'coal');
}

export function chainlinkPanel(b: Builder, len = 4, h = 2.4, barbed = true) {
  b.quad([-len / 2, 0.08, 0], [-len / 2, h, 0], [len / 2, h, 0], [len / 2, 0.08, 0], 'chainlink');
  for (const x of [-len / 2, len / 2]) b.prism(x, 0, 0, 0.045, 0.045, h + 0.08, 6, 'steel', { color: STEEL });
  b.beam([-len / 2, h, 0], [len / 2, h, 0], 0.05, 'steel', STEEL);
  if (barbed) {
    b.beam([len / 2, h, 0], [len / 2, h + 0.4, -0.3], 0.04, 'steel', STEEL);
    for (const k of [0.33, 0.66, 1]) b.beam([-len / 2, h + 0.4 * k, -0.3 * k], [len / 2, h + 0.4 * k, -0.3 * k], 0.02, 'steel', DARK);
  }
  b.solid('fence', 0, 0, 0, len, h, 0.12);
}

export function industrialGate(b: Builder, w = 9, open = 0.7) {
  for (const s of [-1, 1]) {
    b.box((s * w) / 2, 0, 0, 0.5, 4, 0.5, 'concrete', { solid: 'gate post' });
    b.box((s * w) / 2, 4, 0, 0.3, 0.3, 0.3, 'glowAmber');
    b.at((s * w) / 2, 0, 0, s * open * 80, () => {
      b.at((-s * w) / 4, 0, 0, 0, () => {
        chainlinkPanel(b, w / 2 - 0.2, 3, false);
        b.beam([-w / 4, 0.2, 0], [w / 4, 2.9, 0], 0.07, 'steel', DARK);
        b.box(0, 1.4, -0.03, 1.4, 0.4, 0.04, 'stripe');
      });
    });
  }
}

export function woodFence(b: Builder, len = 5) {
  for (let x = -len / 2 + 0.1; x < len / 2; x += 0.24) b.box(x, 0.08, 0, 0.17, 1.55 + Math.sin(x * 7.3) * 0.08, 0.04, 'wood', { color: '#8d6344' });
  for (const y of [0.45, 1.25]) b.box(0, y, 0.05, len, 0.09, 0.06, 'wood', { color: '#6d4c35' });
  b.solid('wood fence', 0, 0, 0, len, 1.6, 0.14);
}

export function guardrail(b: Builder, len = 8) {
  for (let x = -len / 2 + 0.3; x < len / 2; x += 2) b.box(x, 0, 0.08, 0.14, 0.75, 0.14, 'steel', { color: '#77736b' });
  b.box(0, 0.45, 0, len, 0.32, 0.08, 'steel', { color: '#b9bab6' });
  b.solid('guardrail', 0, 0, 0, len, 0.8, 0.2);
}

export function propaneTank(b: Builder, len = 6, r = 1.1) {
  for (const x of [-len * 0.3, len * 0.3]) b.box(x, 0, 0, 0.4, 0.8, r * 1.6, 'concrete');
  b.pipe([[-len / 2, 0.7 + r, 0], [len / 2, 0.7 + r, 0]], r, 'paint', '#d9d5c6', 14);
  for (const s of [-1, 1]) b.pipe([[(s * len) / 2, 0.7 + r, 0], [(s * (len + r * 0.6)) / 2, 0.7 + r, 0]], r * 0.7, 'paint', '#cfcab9', 14);
  b.solid('tank', 0, 0, 0, len + r, 0.7 + 2 * r, 2 * r);
}

export function pickup(b: Builder, color = '#d9d7d0') {
  b.box(0, 0.45, 0, 1.95, 0.65, 4.9, 'paint', { color, solid: 'pickup' });
  b.box(0, 1.1, -0.35, 1.85, 0.72, 1.85, 'glass');
  b.box(0, 1.82, -0.35, 1.9, 0.1, 1.75, 'paint', { color });
  for (const x of [-0.9, 0.9]) b.box(x, 1.1, 1.55, 0.12, 0.35, 1.7, 'paint', { color });
  b.box(0, 0.62, -2.47, 1.6, 0.28, 0.06, 'steel', { color: DARK });
  for (const x of [-0.65, 0.65]) {
    b.box(x, 0.82, -2.47, 0.3, 0.16, 0.05, 'paint', { color: '#f4ecd0' });
    b.box(x, 0.82, 2.47, 0.18, 0.3, 0.05, 'glowRed');
  }
  for (const x of [-0.95, 0.95])
    for (const z of [-1.6, 1.55]) b.beam([x - 0.16, 0.42, z], [x + 0.16, 0.42, z], 0.82, 'paint', '#141312');
}

/** Red two-sided roadside sign on a timber post (300 Main St). */
export function roadSign(b: Builder) {
  b.box(0, 0, 0, 0.35, 6.2, 0.35, 'wood', { color: POLE, solid: 'sign post' });
  b.box(0, 5.4, 0, 4.2, 2, 0.5, 'steel', { color: DARK });
  b.box(0, 5.55, 0, 3.9, 1.7, 0.56, 'paint', { color: '#b8332b' });
}

export function billboard(b: Builder) {
  for (const x of [-2, 2]) b.box(x, 0, 0.1, 0.25, 3.2, 0.25, 'wood', { color: POLE, solid: 'billboard' });
  b.box(0, 1.7, 0, 5.2, 2.4, 0.16, 'paint', { color: '#d8d2c0' });
  b.box(0, 2.0, -0.02, 4.8, 1.0, 0.16, 'paint', { color: '#59636b' });
  b.box(-1, 3.2, -0.04, 2.4, 0.5, 0.16, 'paint', { color: '#8a3b1f' });
}

export function radioTower(b: Builder, h = 34) {
  const half = (y: number) => 2.2 - (1.7 * y) / h;
  const seg = 10;
  const corner = (k: number, y: number): V3 => {
    const s = [[1, 1], [1, -1], [-1, -1], [-1, 1]][k % 4];
    return [s[0] * half(y), y, s[1] * half(y)];
  };
  for (let i = 0; i < seg; i++) {
    const y0 = (i * h) / seg, y1 = ((i + 1) * h) / seg, col = i % 2 ? '#b9402e' : '#d9d6cc';
    for (let k = 0; k < 4; k++) {
      b.beam(corner(k, y0), corner(k, y1), 0.16, 'steel', col);
      b.beam(corner(k, y0), corner(k + 1, y1), 0.06, 'steel', col);
      b.beam(corner(k, y1), corner(k + 1, y1), 0.06, 'steel', col);
    }
  }
  b.prism(0, h, 0, 0.1, 0.03, 5, 6, 'steel');
  b.box(0, h + 5, 0, 0.3, 0.3, 0.3, 'glowRed');
  for (const x of [-1.2, 1.2]) b.box(x, h - 4, 0, 0.3, 1.6, 0.18, 'paint', { color: WHITE });
  b.solid('tower', 0, 0, 0, 4.4, 8, 4.4);
}

export function gravelPile(b: Builder, r = 7, h = 3.6, mat = 'gravel', color = '#8d8376') {
  b.prism(0, 0, 0, r, r * 0.55, h * 0.55, 11, mat, { color });
  b.prism(0, h * 0.55, 0, r * 0.55, 0.3, h * 0.45, 11, mat, { color });
  b.solid('pile', 0, 0, 0, r, h * 0.6, r);
}

/* ---------- vegetation ---------- */

function clump(b: Builder, x: number, y: number, z: number, rx: number, ry: number, color: string, seed: number) {
  const r = rng(seed);
  const top: V3 = [x, y + ry, z], bot: V3 = [x, y - ry * 0.75, z];
  const ring: V3[] = [], n = 7;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, k = 0.75 + r() * 0.5;
    ring.push([x + Math.cos(t) * rx * k, y + (r() - 0.5) * ry * 0.5, z + Math.sin(t) * rx * k]);
  }
  const c = rgb(color);
  const dim: [number, number, number] = [c[0] * 0.7, c[1] * 0.7, c[2] * 0.7];
  for (let i = 0; i < n; i++) {
    const p = ring[i], q = ring[(i + 1) % n];
    b.tri(top, q, p, 'foliage', c);
    b.tri(bot, p, q, 'foliage', dim);
  }
}

export function cottonwood(b: Builder, seed = 1, s = 1) {
  const r = rng(seed);
  b.prism(0, 0, 0, 0.36 * s, 0.2 * s, 3.4 * s, 7, 'wood', { color: '#6e5a48' });
  b.solid('tree', 0, 0, 0, 0.6 * s, 3, 0.6 * s);
  const greens = ['#5f7a3a', '#718c42', '#4f6a35', '#7f9248'];
  for (let i = 0; i < 8; i++) {
    const t = r() * Math.PI * 2, d = r() * 2.6 * s, y = (3.6 + r() * 3.6) * s;
    b.beam([0, 2.6 * s, 0], [Math.cos(t) * d, y, Math.sin(t) * d], 0.13 * s, 'wood', '#6e5a48');
    clump(b, Math.cos(t) * d, y, Math.sin(t) * d, (1.5 + r()) * s, (1.1 + r() * 0.8) * s, greens[i % 4], seed + i);
  }
  clump(b, 0, 7 * s, 0, 1.9 * s, 1.5 * s, greens[1], seed + 30);
}

export function spruce(b: Builder, s = 1) {
  b.prism(0, 0, 0, 0.22 * s, 0.16 * s, 1.4 * s, 6, 'wood', { color: '#5a4636' });
  for (let i = 0; i < 5; i++) b.prism(0, (1 + i * 1.5) * s, 0, (2.2 - i * 0.36) * s, 0.15, 2.2 * s, 9, 'foliage', { color: i % 2 ? '#3f5a3e' : '#486446', phase: i });
  b.solid('spruce', 0, 0, 0, 0.6, 4, 0.6);
}

export function juniper(b: Builder, seed = 2, s = 1) {
  const r = rng(seed);
  b.prism(0, 0, 0, 0.15 * s, 0.1 * s, 0.8 * s, 5, 'wood', { color: '#6b5241' });
  for (let i = 0; i < 4; i++) clump(b, (r() - 0.5) * 1.3 * s, (0.9 + r() * 0.9) * s, (r() - 0.5) * 1.3 * s, (0.7 + r() * 0.4) * s, (0.7 + r() * 0.5) * s, r() > 0.5 ? '#4e6040' : '#5d6b45', seed * 7 + i);
}

export function scrub(b: Builder, seed = 3, s = 1) {
  const r = rng(seed);
  const col = ['#8c8a5c', '#a2955f', '#77805a', '#b4a070'][Math.floor(r() * 4)];
  clump(b, 0, 0.25 * s, 0, 0.65 * s, 0.42 * s, col, seed);
  clump(b, 0.4 * s, 0.18 * s, 0.2 * s, 0.4 * s, 0.28 * s, col, seed + 1);
}

export function grassTuft(b: Builder, seed = 4, s = 1) {
  const r = rng(seed);
  const col = rgb(r() > 0.4 ? '#c4ad72' : '#9a9558');
  for (let i = 0; i < 6; i++) {
    const t = r() * Math.PI * 2, d = 0.25 * s * r(), x = Math.cos(t) * d, z = Math.sin(t) * d, w = 0.05 * s;
    const tip: V3 = [x * 2.6, (0.25 + r() * 0.3) * s, z * 2.6];
    b.tri([x - w, 0, z], [x + w, 0, z], tip, 'foliage', col);
    b.tri([x + w, 0, z], [x - w, 0, z], tip, 'foliage', col);
  }
}

export function boulder(b: Builder, seed = 5, s = 1, color = '#a5866a') {
  const r = rng(seed);
  const n = 7, ring = (y: number, rad: number): V3[] =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2, k = 0.7 + r() * 0.55;
      return [Math.cos(t) * rad * k * s, y * s * (0.85 + r() * 0.3), Math.sin(t) * rad * k * s];
    });
  const a = ring(-0.2, 1), m = ring(0.55, 1.05), t = ring(1.0, 0.55), top: V3 = [0, 1.15 * s, 0];
  const c = rgb(color);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    b.quad(a[i], m[i], m[j], a[j], 'rock', c);
    // ring order is clockwise-increasing in x/z, so these face outward
    b.quad(m[i], t[i], t[j], m[j], 'rock', c);
    b.tri(t[i], top, t[j], 'rock', c);
  }
  if (s > 0.8) b.solid('boulder', 0, 0, 0, 1.5 * s, 0.9 * s, 1.5 * s);
}
