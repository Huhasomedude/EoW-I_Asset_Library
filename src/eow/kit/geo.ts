/**
 * Ethics of War I — Walsenburg environment kit: core geometry builder.
 * Pure TypeScript (no Babylon): the same data feeds the GLB exporter, the review viewer,
 * the preview renders and the engine collision export.
 *
 * Space: metres, Babylon left-handed (+X east, +Y up, +Z north).
 * Yaw: degrees, clockwise seen from above (Ethics I Engine convention).
 * Winding: cross(b-a, c-a) points outward.
 */
export type V3 = [number, number, number];
export type RGB = [number, number, number];

export interface Bucket { p: number[]; n: number[]; uv: number[]; c: number[] }

/** Engine-compatible solid. `position` = centre of the footprint at its base. */
export interface Solid {
  kind: 'box' | 'ramp';
  name: string;
  x: number; y: number; z: number;
  sx: number; sy: number; sz: number;
  yaw: number;
}

export interface Ladder { x: number; z: number; y0: number; y1: number; r: number }

export const rgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rotY = (x: number, z: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [x * c + z * s, -x * s + z * c];
};

interface Frame { x: number; y: number; z: number; yaw: number }

export interface Opt { color?: string | RGB; yaw?: number; solid?: boolean | string; uvScale?: number; skip?: string }

/** Metres covered by one repeat of each texture. */
export const TILE: Record<string, number> = {
  brick: 2.4, siding: 2, stucco: 4, sandstone: 3, roof: 3, asphalt: 7, concrete: 4, gravel: 5,
  ground: 9, corrugated: 2.4, rust: 4, steel: 3, paint: 3, glass: 2, wood: 2, chainlink: 1.2,
  foliage: 3, rock: 6, stripe: 1, glowAmber: 1, glowCyan: 1, glowRed: 1, coal: 4, crystal: 2,
};

export class Builder {
  buckets = new Map<string, Bucket>();
  solids: Solid[] = [];
  ladders: Ladder[] = [];
  private frame: Frame = { x: 0, y: 0, z: 0, yaw: 0 };

  /** Run `fn` in a local frame placed at (x,y,z) with heading `yaw`. */
  at(x: number, y: number, z: number, yaw: number, fn: () => void) {
    const prev = this.frame;
    const [wx, wy, wz] = this.world([x, y, z]);
    this.frame = { x: wx, y: wy, z: wz, yaw: prev.yaw + yaw };
    fn();
    this.frame = prev;
  }

  world(v: V3): V3 {
    const f = this.frame;
    const [x, z] = rotY(v[0], v[2], f.yaw);
    return [x + f.x, v[1] + f.y, z + f.z];
  }

  private bucket(mat: string) {
    let b = this.buckets.get(mat);
    if (!b) this.buckets.set(mat, (b = { p: [], n: [], uv: [], c: [] }));
    return b;
  }

  /** Triangle in local space. `cols` may give one colour per vertex. */
  tri(a: V3, b: V3, c: V3, mat: string, col: RGB | RGB[] = [1, 1, 1], uvScale = 1) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) return;
    const t = (TILE[mat] ?? 3) * uvScale;
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    const bk = this.bucket(mat);
    const [wn0, wn2] = rotY(nx / l, nz / l, this.frame.yaw);
    [a, b, c].forEach((v, i) => {
      const w = this.world(v);
      bk.p.push(w[0], w[1], w[2]);
      bk.n.push(wn0, ny / l, wn2);
      if (ay >= ax && ay >= az) bk.uv.push(v[0] / t, v[2] / t);
      else if (ax >= az) bk.uv.push(v[2] / t, -v[1] / t);
      else bk.uv.push(v[0] / t, -v[1] / t);
      const k = Array.isArray(col[0]) ? (col as RGB[])[i] : (col as RGB);
      bk.c.push(k[0], k[1], k[2], 1);
    });
  }

  quad(a: V3, b: V3, c: V3, d: V3, mat: string, col: RGB = [1, 1, 1], uvScale = 1) {
    this.tri(a, b, c, mat, col, uvScale);
    this.tri(a, c, d, mat, col, uvScale);
  }

  solid(name: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0, kind: 'box' | 'ramp' = 'box') {
    const [wx, wy, wz] = this.world([x, y, z]);
    this.solids.push({ kind, name, x: wx, y: wy, z: wz, sx, sy, sz, yaw: (((this.frame.yaw + yaw) % 360) + 360) % 360 });
  }

  ladder(x: number, z: number, y0: number, y1: number, r = 0.9) {
    const [wx, wy, wz] = this.world([x, y0, z]);
    this.ladders.push({ x: wx, z: wz, y0: wy, y1: wy + (y1 - y0), r });
  }

  /** Box whose footprint is centred on (x,z) with its base at y. */
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, mat: string, o: Opt = {}) {
    const col = typeof o.color === 'string' ? rgb(o.color) : o.color ?? [1, 1, 1];
    if (o.solid) this.solid(typeof o.solid === 'string' ? o.solid : mat, x, y, z, sx, sy, sz, o.yaw ?? 0);
    const run = () => {
      const x0 = -sx / 2, x1 = sx / 2, z0 = -sz / 2, z1 = sz / 2, y0 = 0, y1 = sy;
      const s = o.uvScale ?? 1, skip = o.skip ?? '';
      if (!skip.includes('t')) this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], mat, col, s);
      if (!skip.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], mat, col, s);
      this.quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], mat, col, s);
      this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], mat, col, s);
      this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], mat, col, s);
      this.quad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], mat, col, s);
    };
    this.at(x, y, z, o.yaw ?? 0, run);
  }

  /** Vertical (frustum) prism. r0 bottom radius, r1 top radius. */
  prism(x: number, y: number, z: number, r0: number, r1: number, h: number, sides: number, mat: string, o: Opt & { caps?: boolean; inner?: boolean; phase?: number } = {}) {
    const col = typeof o.color === 'string' ? rgb(o.color) : o.color ?? [1, 1, 1];
    const ph = o.phase ?? Math.PI / sides;
    const pt = (i: number, r: number, yy: number): V3 => {
      const t = ph + (i / sides) * Math.PI * 2;
      return [x + Math.cos(t) * r, yy, z + Math.sin(t) * r];
    };
    for (let i = 0; i < sides; i++) {
      const a = pt(i, r0, y), b = pt(i, r1, y + h), c = pt(i + 1, r1, y + h), d = pt(i + 1, r0, y);
      if (o.inner) this.quad(a, d, c, b, mat, col); else this.quad(a, b, c, d, mat, col);
      if (o.caps !== false && !o.inner) {
        if (r1 > 0.001) this.tri([x, y + h, z], pt(i + 1, r1, y + h), pt(i, r1, y + h), mat, col);
        if (r0 > 0.001) this.tri([x, y, z], pt(i, r0, y), pt(i + 1, r0, y), mat, col);
      }
    }
    if (o.solid) this.solid(typeof o.solid === 'string' ? o.solid : mat, x, y, z, r0 * 1.7, h, r0 * 1.7);
  }

  /** Square-section member between two points (girders, rails, pipes, cables). */
  beam(a: V3, b: V3, w: number, mat: string, color?: string | RGB, h = w) {
    const col = typeof color === 'string' ? rgb(color) : color ?? [1, 1, 1];
    const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(...d) || 1;
    const dir: V3 = [d[0] / l, d[1] / l, d[2] / l];
    const up: V3 = Math.abs(dir[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0];
    const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const norm = (p: V3): V3 => { const m = Math.hypot(...p) || 1; return [p[0] / m, p[1] / m, p[2] / m]; };
    const s = norm(cross(up, dir));
    const t = cross(dir, s); // (s, t, dir) is right-handed
    const c = (p: V3, i: number, j: number): V3 => [
      p[0] + s[0] * i * w / 2 + t[0] * j * h / 2,
      p[1] + s[1] * i * w / 2 + t[1] * j * h / 2,
      p[2] + s[2] * i * w / 2 + t[2] * j * h / 2,
    ];
    const ring = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let k = 0; k < 4; k++) {
      const [i0, j0] = ring[k], [i1, j1] = ring[(k + 1) % 4];
      this.quad(c(a, i0, j0), c(a, i1, j1), c(b, i1, j1), c(b, i0, j0), mat, col);
    }
    this.quad(c(a, -1, -1), c(a, -1, 1), c(a, 1, 1), c(a, 1, -1), mat, col);
    this.quad(c(b, -1, -1), c(b, 1, -1), c(b, 1, 1), c(b, -1, 1), mat, col);
  }

  /** Round pipe through points. */
  pipe(points: V3[], r: number, mat: string, color?: string | RGB, sides = 8) {
    const col = typeof color === 'string' ? rgb(color) : color ?? [1, 1, 1];
    for (let k = 0; k < points.length - 1; k++) {
      const a = points[k], b = points[k + 1];
      const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(...d) || 1;
      const u: V3 = Math.abs(d[1] / l) > 0.98 ? [1, 0, 0] : [-d[2] / Math.hypot(d[0], d[2]), 0, d[0] / Math.hypot(d[0], d[2])];
      const v: V3 = [(d[1] * u[2] - d[2] * u[1]) / l, (d[2] * u[0] - d[0] * u[2]) / l, (d[0] * u[1] - d[1] * u[0]) / l];
      const pt = (p: V3, i: number): V3 => {
        const t = (i / sides) * Math.PI * 2, c = Math.cos(t) * r, s = Math.sin(t) * r;
        return [p[0] + u[0] * c + v[0] * s, p[1] + u[1] * c + v[1] * s, p[2] + u[2] * c + v[2] * s];
      };
      for (let i = 0; i < sides; i++) this.quad(pt(a, i), pt(a, i + 1), pt(b, i + 1), pt(b, i), mat, col);
      if (k > 0) this.prism(a[0], a[1] - r * 1.15, a[2], r * 1.15, r * 1.15, r * 2.3, sides, mat, { color: col });
    }
  }

  /** Gable roof, ridge along local X. */
  gable(x: number, y: number, z: number, sx: number, sz: number, rise: number, mat: string, color: string, wallMat?: string, wallColor?: string, yaw = 0) {
    const col = rgb(color), wc = rgb(wallColor ?? color);
    this.at(x, y, z, yaw, () => {
      const hx = sx / 2 + 0.35, hz = sz / 2 + 0.45, e = -0.1;
      this.quad([-hx, e, -hz], [-hx, rise, 0], [hx, rise, 0], [hx, e, -hz], mat, col);
      this.quad([-hx, rise, 0], [-hx, e, hz], [hx, e, hz], [hx, rise, 0], mat, col);
      // undersides
      this.quad([-hx, e, -hz], [hx, e, -hz], [hx, rise - 0.12, 0], [-hx, rise - 0.12, 0], mat, col);
      this.quad([-hx, rise - 0.12, 0], [hx, rise - 0.12, 0], [hx, e, hz], [-hx, e, hz], mat, col);
      if (wallMat) {
        const gx = sx / 2;
        this.tri([gx, 0, -sz / 2], [gx, rise - 0.15, 0], [gx, 0, sz / 2], wallMat, wc);
        this.tri([-gx, 0, -sz / 2], [-gx, 0, sz / 2], [-gx, rise - 0.15, 0], wallMat, wc);
      }
    });
  }

  triangles() {
    let n = 0;
    for (const b of this.buckets.values()) n += b.p.length / 9;
    return Math.round(n);
  }

  bounds(): { min: V3; max: V3 } {
    const min: V3 = [Infinity, Infinity, Infinity], max: V3 = [-Infinity, -Infinity, -Infinity];
    for (const b of this.buckets.values())
      for (let i = 0; i < b.p.length; i++) {
        const k = i % 3;
        if (b.p[i] < min[k]) min[k] = b.p[i];
        if (b.p[i] > max[k]) max[k] = b.p[i];
      }
    return { min, max };
  }
}
