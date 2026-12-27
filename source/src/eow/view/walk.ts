/** Lightweight first-person collision matching the engine's numbers (step 0.45, hull 1.8, eye 1.65). */
import type { Solid } from '../kit/geo';
import { height } from '../world/layout';

const CELL = 10, R = 0.35, HULL = 1.8, STEP = 0.45;
export const EYE = 1.65;

export class CollisionWorld {
  private grid = new Map<number, Set<Solid>>();
  private keys(s: Solid) {
    const r = Math.hypot(s.sx, s.sz) / 2, out: number[] = [];
    for (let i = Math.floor((s.x - r) / CELL); i <= Math.floor((s.x + r) / CELL); i++)
      for (let j = Math.floor((s.z - r) / CELL); j <= Math.floor((s.z + r) / CELL); j++) out.push((i + 4096) * 8192 + j + 4096);
    return out;
  }
  add(list: Solid[]) { for (const s of list) for (const k of this.keys(s)) (this.grid.get(k) ?? this.grid.set(k, new Set()).get(k)!).add(s); }
  remove(list: Solid[]) { for (const s of list) for (const k of this.keys(s)) this.grid.get(k)?.delete(s); }
  near(x: number, z: number) {
    const out = new Set<Solid>(), i = Math.floor(x / CELL), j = Math.floor(z / CELL);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) this.grid.get((i + a + 4096) * 8192 + j + b + 4096)?.forEach((s) => out.add(s));
    return out;
  }
}

/** Closest-point test in the solid's local frame. */
function local(s: Solid, x: number, z: number) {
  const a = (s.yaw * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a), dx = x - s.x, dz = z - s.z;
  const lx = dx * c - dz * n, lz = dx * n + dz * c;
  const hx = s.sx / 2, hz = s.sz / 2;
  const qx = Math.max(-hx, Math.min(hx, lx)), qz = Math.max(-hz, Math.min(hz, lz));
  return { lx, lz, hx, hz, qx, qz, c, n, d: Math.hypot(lx - qx, lz - qz) };
}

export class Walker {
  x = 0; y = 0; z = 0; vy = 0; grounded = false;
  constructor(public world: CollisionWorld) {}

  teleport(x: number, y: number, z: number) { this.x = x; this.y = y; this.z = z; this.vy = 0; }

  private push(x: number, z: number): [number, number] {
    for (let it = 0; it < 2; it++)
      for (const s of this.world.near(x, z)) {
        if (s.y + s.sy <= this.y + STEP || s.y >= this.y + HULL) continue;
        const q = local(s, x, z);
        if (q.d >= R) continue;
        let px: number, pz: number;
        if (q.d > 1e-5) {
          const k = (R - q.d) / q.d;
          px = (q.lx - q.qx) * k; pz = (q.lz - q.qz) * k;
        } else {
          const ex = q.hx - Math.abs(q.lx) + R, ez = q.hz - Math.abs(q.lz) + R;
          if (ex < ez) { px = q.lx < 0 ? -ex : ex; pz = 0; } else { px = 0; pz = q.lz < 0 ? -ez : ez; }
        }
        x += px * q.c + pz * q.n;
        z += -px * q.n + pz * q.c;
      }
    return [x, z];
  }

  private floor(x: number, z: number) {
    const terrain = height(x, z);
    let g = this.y > terrain - 4 ? terrain : -1000;
    for (const s of this.world.near(x, z)) {
      const top = s.y + s.sy;
      if (top > this.y + STEP + 0.02 || top <= g) continue;
      if (local(s, x, z).d < R * 0.75) g = top;
    }
    return g;
  }

  move(dx: number, dz: number, dt: number, jump: boolean) {
    const dist = Math.hypot(dx, dz), steps = Math.max(1, Math.ceil(dist / 0.2), Math.ceil(dt / 0.02));
    const h = dt / steps;
    if (jump && this.grounded) { this.vy = 6.6; this.grounded = false; }
    for (let i = 0; i < steps; i++) {
      let [nx, nz] = this.push(this.x + dx / steps, this.z + dz / steps);
      const t0 = height(this.x, this.z), t1 = height(nx, nz);
      // refuse to climb terrain steeper than the engine's slope limit
      if (this.y < t1 - 0.05 && this.y > t1 - 4 && t1 - t0 > Math.hypot(nx - this.x, nz - this.z) * 1.2) { nx = this.x; nz = this.z; }
      this.x = nx; this.z = nz;
      this.vy -= 18 * h;
      let ny = this.y + this.vy * h;
      if (this.vy > 0)
        for (const s of this.world.near(this.x, this.z))
          if (s.y >= this.y + HULL - 0.05 && s.y < ny + HULL && local(s, this.x, this.z).d < R) { this.vy = 0; ny = this.y; break; }
      const g = this.floor(this.x, this.z);
      if (ny <= g || (this.grounded && this.vy <= 0 && ny - g < 0.45)) { ny = g; this.vy = 0; this.grounded = true; }
      else this.grounded = false;
      this.y = ny;
    }
    if (this.y < -400) this.teleport(this.x, height(this.x, this.z) + 2, this.z);
  }
}
