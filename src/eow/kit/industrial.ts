/** Industrial kit: walkways, stairs, frames, conveyors, stacks, machinery. */
import { Builder, rgb, type V3 } from './geo';

const STEEL = '#77716a', DARK = '#403c39', HAND = '#c8942f', BRONZE = '#8a6a42';

const lerp = (a: V3, c: V3, t: number): V3 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t];

/** Safety-yellow handrail between two points; `solid` adds a thin collision wall on flat runs. */
export function railing(b: Builder, a: V3, c: V3, solid = true) {
  const len = Math.hypot(c[0] - a[0], c[2] - a[2]);
  if (len < 0.05) return;
  const n = Math.max(1, Math.round(len / 2));
  for (let i = 0; i <= n; i++) { const p = lerp(a, c, i / n); b.beam(p, [p[0], p[1] + 1.05, p[2]], 0.07, 'paint', HAND); }
  for (const h of [0.55, 1.05]) b.beam([a[0], a[1] + h, a[2]], [c[0], c[1] + h, c[2]], 0.06, 'paint', HAND);
  if (solid && Math.abs(a[1] - c[1]) < 0.01) {
    const yaw = (Math.atan2(c[0] - a[0], c[2] - a[2]) * 180) / Math.PI;
    b.solid('rail', (a[0] + c[0]) / 2, a[1], (a[2] + c[2]) / 2, 0.1, 1.1, len, yaw);
  }
}

/** Grated walkway from a to c (same height). Deck top is at a[1]. */
export function catwalk(b: Builder, a: V3, c: V3, width = 2, rails = true) {
  const dx = c[0] - a[0], dz = c[2] - a[2], len = Math.hypot(dx, dz), yaw = (Math.atan2(dx, dz) * 180) / Math.PI;
  b.at(a[0], a[1], a[2], yaw, () => {
    b.box(0, -0.18, len / 2, width, 0.18, len, 'steel', { color: '#6a645c', solid: 'catwalk' });
    for (const x of [-width / 2, width / 2]) b.box(x, -0.42, len / 2, 0.14, 0.42, len, 'rust', { color: '#b59a86' });
    for (let z = 0.4; z < len; z += 1.6) b.box(0, -0.34, z, width, 0.14, 0.14, 'steel', { color: DARK });
    if (rails) for (const x of [-width / 2 + 0.06, width / 2 - 0.06]) railing(b, [x, 0, 0], [x, 0, len]);
  });
}

export function platform(b: Builder, x: number, y: number, z: number, w: number, d: number, sides = 'nsew') {
  b.box(x, y - 0.22, z, w, 0.22, d, 'steel', { color: '#6a645c', solid: 'platform' });
  b.box(x, y - 0.5, z, w - 0.3, 0.28, d - 0.3, 'rust', { color: '#8c786a', skip: 't' });
  const x0 = x - w / 2 + 0.07, x1 = x + w / 2 - 0.07, z0 = z - d / 2 + 0.07, z1 = z + d / 2 - 0.07;
  if (sides.includes('n')) railing(b, [x0, y, z1], [x1, y, z1]);
  if (sides.includes('s')) railing(b, [x0, y, z0], [x1, y, z0]);
  if (sides.includes('e')) railing(b, [x1, y, z0], [x1, y, z1]);
  if (sides.includes('w')) railing(b, [x0, y, z0], [x0, y, z1]);
}

/** Open-riser steel flight from a to c. Each tread is a thin engine box, so floors can stack. */
export function stairFlight(b: Builder, a: V3, c: V3, width = 1.6, rails = true) {
  const rise = c[1] - a[1], dx = c[0] - a[0], dz = c[2] - a[2], run = Math.hypot(dx, dz);
  const n = Math.max(1, Math.ceil(Math.abs(rise) / 0.3)), yaw = (Math.atan2(dx, dz) * 180) / Math.PI;
  b.at(a[0], a[1], a[2], yaw, () => {
    for (let i = 0; i < n; i++) {
      const y = (rise * (i + 1)) / n, z = (run * (i + 0.5)) / n;
      b.box(0, y - 0.1, z, width, 0.1, run / n + 0.08, 'steel', { color: '#8a837a', solid: 'stair tread' });
    }
    for (const x of [-width / 2, width / 2]) {
      b.beam([x, -0.25, 0], [x, rise - 0.25, run], 0.12, 'rust', '#c4a690', 0.3);
      if (rails) {
        railing(b, [x, 0.15, 0], [x, rise + 0.15, run], false);
        // invisible side guard so the player cannot slip off a flight
        const k = Math.max(1, Math.ceil(run / 1.4));
        for (let i = 0; i < k; i++) b.solid('stair guard', x * 1.08, (rise * i) / k + 0.4, (run * (i + 0.5)) / k, 0.08, 1 + rise / k, run / k);
      }
    }
  });
}

/** Switchback stair tower; climbs `levels` flights of `rise` metres, entering at -Z. */
export function stairTower(b: Builder, x: number, z: number, y0: number, levels: number, rise = 4, topSides?: string) {
  b.at(x, y0, z, 0, () => {
    const H = levels * rise;
    for (const px of [-2.4, 2.4]) for (const pz of [-4.3, 4.3]) b.box(px, -y0, pz, 0.3, H + y0 + 1.1, 0.3, 'steel', { color: DARK, solid: 'tower column' });
    for (let i = 0; i < levels; i++) {
      const up = i % 2 === 0, sx = up ? -1.15 : 1.15, za = up ? -2.8 : 2.8, y = i * rise;
      stairFlight(b, [sx, y, za], [sx, y + rise, -za], 2);
      platform(b, 0, y + rise, up ? 3.6 : -3.6, 4.6, 1.6, i === levels - 1 && topSides !== undefined ? topSides : up ? 'new' : 'sew');
      for (const px of [-2.4, 2.4]) {
        b.beam([px, y, -4.3], [px, y + rise, 4.3], 0.1, 'steel', STEEL);
        b.beam([px, y + rise, -4.3], [px, y + rise, 4.3], 0.16, 'steel', DARK);
      }
    }
  });
}

/** Braced structural bay frame. */
export function frame(b: Builder, x: number, z: number, w: number, d: number, h: number, bay = 8, color = STEEL, solid = true) {
  const t = Math.max(0.35, h / 90);
  const cs: [number, number][] = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
  for (const [cx, cz] of cs) b.box(cx, 0, cz, t, h, t, 'steel', { color, solid: solid ? 'column' : false });
  const n = Math.max(1, Math.round(h / bay));
  for (let i = 0; i < n; i++) {
    const y0 = (i * h) / n, y1 = ((i + 1) * h) / n;
    for (let k = 0; k < 4; k++) {
      const p = cs[k], q = cs[(k + 1) % 4];
      b.beam([p[0], y1, p[1]], [q[0], y1, q[1]], t * 0.7, 'steel', color);
      b.beam([p[0], y0, p[1]], [q[0], y1, q[1]], t * 0.35, 'steel', color);
      b.beam([q[0], y0, q[1]], [p[0], y1, p[1]], t * 0.35, 'steel', color);
    }
  }
}

/** Enclosed inclined coal conveyor gallery with trestle bents down to ground. */
export function conveyor(b: Builder, a: V3, c: V3, width = 3.6, bent = 22) {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  const hx = c[0] - a[0], hz = c[2] - a[2], h = Math.hypot(hx, hz) || 1;
  const s: V3 = [(-hz / h) * width / 2, 0, (hx / h) * width / 2];
  const off = (p: V3, k: number, y: number): V3 => [p[0] + s[0] * k, p[1] + y, p[2] + s[2] * k];
  b.beam(off(a, 0, 1.4), off(c, 0, 1.4), width, 'corrugated', '#a9775c', 2.6);
  b.beam(off(a, 0, 2.9), off(c, 0, 2.9), width + 0.6, 'corrugated', '#6f6a63', 0.3);
  for (const k of [-1.06, 1.06]) {
    b.beam(off(a, k, -0.1), off(c, k, -0.1), 0.3, 'steel', DARK);
    const n = Math.round(L / 4);
    for (let i = 0; i < n; i++) b.beam(off(lerp(a, c, i / n), k, -0.1), off(lerp(a, c, (i + 1) / n), k, 2.7), 0.14, 'steel', DARK);
  }
  for (let i = 1; i < L / bent; i++) {
    const p = lerp(a, c, (i * bent) / L);
    if (p[1] < 3) continue;
    for (const k of [-1, 1]) {
      const top = off(p, k, -0.2), foot: V3 = [p[0] + s[0] * k * 2.2, 0, p[2] + s[2] * k * 2.2];
      b.beam(foot, top, 0.45, 'steel', STEEL);
    }
    for (let y = 8; y < p[1]; y += 10) b.beam(off(p, -1.6, y - p[1]), off(p, 1.6, y - p[1]), 0.22, 'steel', STEEL);
  }
}

export interface StackOpts { r0: number; r1: number; h: number; bands?: boolean; color?: string; platforms?: number[] }
export function smokestack(b: Builder, x: number, z: number, o: StackOpts) {
  const { r0, r1, h } = o;
  const R = (y: number) => r0 + (r1 - r0) * (y / h);
  b.prism(x, 0, z, r0 * 1.3, r0 * 1.15, 7, 12, 'concrete', { color: '#a89e8e' });
  const seg = 12;
  for (let i = 0; i < seg; i++) {
    const y0 = 7 + (i * (h - 7)) / seg, y1 = 7 + ((i + 1) * (h - 7)) / seg;
    const banded = o.bands && i >= seg - 4;
    const col = banded ? (i % 2 ? '#e4ddcf' : '#a8402c') : o.color ?? '#c58a6c';
    b.prism(x, y0, z, R(y0), R(y1), y1 - y0, 20, banded ? 'stucco' : 'brick', { color: col, caps: false });
    b.prism(x, y1 - 0.25, z, R(y1) + 0.22, R(y1) + 0.22, 0.5, 20, 'steel', { color: DARK, caps: false });
  }
  b.solid('stack', x, 0, z, r0 * 1.7, h, r0 * 1.7);
  b.prism(x, h, z, r1 * 1.18, r1 * 1.18, 2.2, 20, 'rust', { color: '#77655a', caps: false });
  b.prism(x, h, z, r1 * 0.9, r1 * 0.9, 2.2, 20, 'coal', { inner: true });
  for (const y of o.platforms ?? [h * 0.55, h * 0.86]) {
    const r = R(y) + 1.6;
    b.prism(x, y, z, r, r, 0.3, 20, 'steel', { color: DARK });
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2, u = ((i + 1) / 16) * Math.PI * 2;
      railing(b, [x + Math.cos(t) * r, y + 0.3, z + Math.sin(t) * r], [x + Math.cos(u) * r, y + 0.3, z + Math.sin(u) * r], false);
    }
    b.box(x, y + 0.3, z - R(y) - 0.25, 0.8, 0.8, 0.8, 'glowRed');
  }
  for (let y = 8; y < h; y += 0.9) b.box(x + R(y) + 0.25, y, z, 0.08, 0.08, 0.7, 'steel', { color: DARK });
  for (const dz of [-0.35, 0.35]) b.beam([x + r0 + 0.25, 7, z + dz], [x + r1 + 0.25, h, z + dz], 0.09, 'steel', DARK);
}

/** Headframe-style sheave wheel in the XY plane. */
export function sheave(b: Builder, x: number, y: number, z: number, r: number, mat = 'steel', color = BRONZE) {
  const n = 20;
  const p = (i: number, k = 1): V3 => [x + Math.cos((i / n) * Math.PI * 2) * r * k, y + Math.sin((i / n) * Math.PI * 2) * r * k, z];
  for (let i = 0; i < n; i++) {
    b.beam(p(i), p(i + 1), r * 0.09, mat, color, r * 0.13);
    b.beam(p(i, 0.86), p(i + 1, 0.86), r * 0.035, mat, color);
  }
  for (let i = 0; i < 8; i++) b.beam([x, y, z], p(i * 2.5), r * 0.05, mat, color);
  b.beam([x, y, z - r * 0.14], [x, y, z + r * 0.14], r * 0.18, 'steel', DARK);
}

export function boilerDrum(b: Builder, x: number, y: number, z: number, len: number, r: number) {
  b.pipe([[x - len / 2, y + r, z], [x + len / 2, y + r, z]], r, 'rust', '#c2a58c', 16);
  for (let k = -len / 2 + 0.6; k < len / 2; k += 2.4) b.pipe([[x + k - 0.12, y + r, z], [x + k + 0.12, y + r, z]], r * 1.07, 'steel', BRONZE, 16);
  for (const k of [-len * 0.32, len * 0.32]) b.box(x + k, 0, z, 1.2, y + r * 0.4, r * 1.7, 'concrete', { solid: 'saddle' });
  b.solid('boiler drum', x, y, z, len, r * 1.9, r * 1.8);
}

export function cyclone(b: Builder, x: number, y: number, z: number, r: number) {
  b.prism(x, y, z, r * 0.22, r, r * 2.2, 14, 'corrugated', { color: '#b9b2a4' });
  b.prism(x, y + r * 2.2, z, r, r, r * 1.7, 14, 'corrugated', { color: '#b9b2a4' });
  b.prism(x, y + r * 3.9, z, r * 1.08, r * 0.3, r * 0.6, 14, 'rust');
  b.pipe([[x, y + r * 4.4, z], [x, y + r * 5.6, z], [x + r * 2.4, y + r * 5.6, z]], r * 0.3, 'rust', '#b08a72');
}

export function valveWheel(b: Builder, x: number, y: number, z: number, r = 0.55, color = '#a33a24') {
  sheave(b, x, y, z - 0.25, r, 'paint', color);
  b.beam([x, y, z - 0.25], [x, y, z + 0.15], 0.14, 'steel', DARK);
}

export function pipeRack(b: Builder, a: V3, c: V3, pipes = 4, h = 8) {
  const dx = c[0] - a[0], dz = c[2] - a[2], len = Math.hypot(dx, dz), yaw = (Math.atan2(dx, dz) * 180) / Math.PI;
  const cols = ['#b9b2a4', '#8a3b2a', '#8a6a42', '#5c6e70', '#b9b2a4'];
  b.at(a[0], 0, a[2], yaw, () => {
    for (let z = 0; z <= len; z += 9) {
      for (const x of [-2.6, 2.6]) b.box(x, 0, z, 0.35, h, 0.35, 'steel', { color: DARK, solid: 'rack column' });
      b.box(0, h - 0.3, z, 5.6, 0.3, 0.3, 'steel', { color: DARK });
    }
    for (let i = 0; i < pipes; i++) {
      const x = -1.9 + (3.8 * i) / Math.max(1, pipes - 1), r = i % 2 ? 0.28 : 0.45;
      b.pipe([[x, h + r, 0], [x, h + r, len]], r, 'paint', rgb(cols[i % 5]));
      for (let z = 4; z < len; z += 14) b.pipe([[x, h + r, z], [x, h + r, z + 0.3]], r * 1.3, 'steel', DARK);
    }
  });
}

export function loadingHopper(b: Builder) {
  frame(b, 0, 0, 9, 9, 9, 4.5);
  b.prism(0, 6, 0, 1.6, 6.4, 6, 4, 'rust', { color: '#b7917a', phase: Math.PI / 4 });
  b.box(0, 12, 0, 9.4, 4, 9.4, 'corrugated', { color: '#8d8274' });
  b.gable(0, 16, 0, 9.4, 9.4, 2, 'corrugated', '#6f6a63', 'corrugated', '#8d8274');
  b.prism(0, 4.6, 0, 1.1, 1.6, 1.4, 4, 'steel', { color: DARK, phase: Math.PI / 4 });
  b.box(0, 4.3, 0, 2.4, 0.3, 2.4, 'stripe');
}

export function generatorSet(b: Builder) {
  b.box(0, 0, 0, 9, 0.6, 4.4, 'concrete', { solid: 'genset base' });
  b.pipe([[-3.4, 2.3, 0], [1.2, 2.3, 0]], 1.7, 'paint', '#4f6a63', 16);
  for (let x = -3; x < 1.2; x += 0.55) b.pipe([[x, 2.3, 0], [x + 0.14, 2.3, 0]], 1.82, 'steel', DARK, 16);
  b.pipe([[1.2, 2.3, 0], [2.4, 2.3, 0]], 0.5, 'steel', '#cfcac0', 10);
  b.box(3.3, 0.6, 0, 1.9, 2.6, 2.8, 'paint', { color: '#8a6a42' });
  sheave(b, 2.0, 2.3, 2.3, 1.6, 'steel', '#8a3b2a');
  b.box(3.3, 2.2, -1.43, 1.2, 0.7, 0.05, 'glowCyan');
  b.solid('genset', -0.4, 0.6, 0, 8, 3.2, 3.6);
}

export function transformer(b: Builder) {
  b.box(0, 0, 0, 4, 0.5, 3.4, 'concrete', { solid: 'xfmr' });
  b.box(0, 0.5, 0, 3, 2.8, 2, 'paint', { color: '#697276', solid: 'xfmr body' });
  for (let x = -1.3; x <= 1.3; x += 0.32) for (const z of [-1.3, 1.3]) b.box(x, 0.8, z, 0.12, 2.2, 0.6, 'steel', { color: '#5f676a' });
  for (const x of [-0.9, 0, 0.9]) {
    for (let i = 0; i < 5; i++) b.prism(x, 3.3 + i * 0.22, 0, 0.2, 0.12, 0.2, 8, 'paint', { color: '#7a3b2b' });
    b.prism(x, 4.4, 0, 0.05, 0.05, 0.5, 6, 'steel', { color: '#c9a35a' });
  }
}
