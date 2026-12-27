/** The reviewable world: walk, fly, tour, discover the elevator. */
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { Mesh } from '@babylonjs/core/Meshes/mesh';
import { Stage, type TimeOfDay } from './scene';
import { CollisionWorld, Walker, EYE } from './walk';
import { buildWorld, type World } from '../world';
import { ELEVATOR, MINE_FLOOR, STACKS, WIDOW, plantWorld } from '../world/plant';
import { PLACES, SHOTS, TOUR } from '../world/shots';

export type Mode = 'walk' | 'fly' | 'tour';
export interface Hud { x: number; y: number; z: number; yaw: number; place: string; prompt: string; message: string; objective: string; mode: Mode; riding: boolean; unlocked: boolean }

export class Explorer {
  stage: Stage;
  private world: World;
  private col = new CollisionWorld();
  private walker: Walker;
  private keys = new Set<string>();
  private yaw = 0;
  private pitch = 0;
  private hatch: Mesh[] = [];
  private mine: Mesh[] = [];
  private unlocked = false;
  private hatchT = 0;
  private ride: { t: number; from: number; to: number } | null = null;
  private tourT = 0;
  private message = '';
  private messageT = 0;
  private hudT = 0;
  private cleanup: (() => void)[] = [];
  mode: Mode = 'walk';
  onHud: (h: Hud) => void = () => {};

  constructor(private canvas: HTMLCanvasElement, opts: { preserve?: boolean } = {}) {
    this.stage = new Stage(canvas, { preserve: opts.preserve });
    this.world = buildWorld();
    for (const p of this.world.parts) {
      this.stage.add(p.builder, p.name, { cast: p.name !== 'terrain' });
      this.col.add(p.builder.solids);
    }
    this.hatch = this.stage.add(this.world.hatch, 'hatch', { cell: 0 });
    for (const m of this.hatch) m.unfreezeWorldMatrix();
    this.col.add(this.world.hatch.solids);
    this.mine = this.stage.add(this.world.mine, 'mine', { cast: false, cell: 0 });
    this.col.add(this.world.mine.solids);
    for (const m of this.stage.add(this.world.vista, 'vista', { cast: false, cell: 0 })) m.alwaysSelectAsActiveMesh = false;
    for (const [x, z, h] of STACKS) this.stage.smoke(...plantWorld(x, h + 4, z));
    this.walker = new Walker(this.col);
    this.go(0);
    this.bind();
  }

  private bind() {
    const on = <T extends EventTarget>(t: T, type: string, fn: (e: any) => void) => {
      t.addEventListener(type, fn);
      this.cleanup.push(() => t.removeEventListener(type, fn));
    };
    on(window, 'keydown', (e: KeyboardEvent) => {
      if (/^(Space|Arrow)/.test(e.code)) e.preventDefault();
      this.keys.add(e.code);
      if (e.repeat) return;
      if (e.code === 'KeyE') this.interact();
      if (e.code === 'KeyF') this.setMode(this.mode === 'fly' ? 'walk' : 'fly');
    });
    on(window, 'keyup', (e: KeyboardEvent) => this.keys.delete(e.code));
    on(window, 'blur', () => this.keys.clear());
    let drag = false;
    on(this.canvas, 'pointerdown', () => { drag = true; if (this.mode !== 'tour') this.canvas.requestPointerLock?.()?.catch?.(() => {}); });
    on(window, 'pointerup', () => (drag = false));
    on(window, 'pointermove', (e: PointerEvent) => {
      if (!drag && document.pointerLockElement !== this.canvas) return;
      this.yaw += e.movementX * 0.0024;
      this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch + e.movementY * 0.0022));
    });
    on(window, 'resize', () => this.stage.engine.resize());
    this.stage.engine.runRenderLoop(() => {
      this.update(Math.min(0.05, this.stage.engine.getDeltaTime() / 1000));
      this.stage.scene.render();
    });
  }

  say(text: string, seconds = 5) { this.message = text; this.messageT = seconds; }
  setTime(t: TimeOfDay) { this.stage.setTime(t); }
  setMode(m: Mode) {
    if (this.mode === 'fly' && m === 'walk') { const c = this.stage.camera.position; this.walker.teleport(c.x, c.y - EYE, c.z); }
    this.mode = m;
    this.ride = null;
    if (m === 'tour') { this.tourT = 0; document.exitPointerLock?.(); }
    this.stage.camera.fov = 1.05;
  }

  go(i: number) {
    const p = PLACES[i];
    if (!p) return;
    this.mode = 'walk';
    this.ride = null;
    this.walker.teleport(p.pos[0], p.pos[1], p.pos[2]);
    const dx = p.look[0] - p.pos[0], dy = p.look[1] - (p.pos[1] + EYE), dz = p.look[2] - p.pos[2];
    this.yaw = Math.atan2(dx, dz);
    this.pitch = -Math.atan2(dy, Math.hypot(dx, dz));
    this.say(p.hint, 6);
  }

  frame(name: string) {
    const s = SHOTS.find((q) => q.name === name);
    if (!s) return;
    this.mode = 'fly';
    this.stage.camera.position.set(...s.pos);
    const dx = s.look[0] - s.pos[0], dy = s.look[1] - s.pos[1], dz = s.look[2] - s.pos[2];
    this.yaw = Math.atan2(dx, dz);
    this.pitch = -Math.atan2(dy, Math.hypot(dx, dz));
    this.stage.camera.fov = s.fov ?? 1.05;
    this.stage.camera.rotation.set(this.pitch, this.yaw, 0);
    if (s.time) this.stage.setTime(s.time);
    if (s.open) {
      this.open();
      this.hatchT = 1;
      for (const m of this.hatch) { m.position.y = 3; m.computeWorldMatrix(true); }
    }
  }

  private open() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.col.remove(this.world.hatch.solids);
  }

  private near(p: readonly number[], r: number) {
    return Math.hypot(this.walker.x - p[0], this.walker.z - p[2]) < r && Math.abs(this.walker.y - p[1]) < 3;
  }

  private prompt(): string {
    if (this.mode !== 'walk' || this.ride) return '';
    if (!this.unlocked && this.near(plantWorld(...ELEVATOR.valve), 2.6)) return 'E — Turn the damper wheel';
    if (this.near(plantWorld(...ELEVATOR.cage), 1.9)) return 'E — Pull the lever. Go down.';
    if (this.near(plantWorld(WIDOW.x, MINE_FLOOR, WIDOW.z), 2.6)) return 'E — Ride back up';
    return '';
  }

  interact() {
    const p = this.prompt();
    if (!p) return;
    if (p.includes('damper')) {
      this.open();
      this.say('Iron groans inside the wall. That damper does not move any air. Something on the other side of the crown just unlatched.', 8);
    } else {
      const down = p.includes('down');
      this.ride = { t: 0, from: down ? WIDOW.crown : MINE_FLOOR, to: down ? MINE_FLOOR : WIDOW.crown };
      this.say(down ? 'The cage drops through a chimney that never carried smoke.' : 'Climbing back toward daylight.', 8);
    }
  }

  private update(dt: number) {
    const cam = this.stage.camera, k = (c: string) => (this.keys.has(c) ? 1 : 0);
    if (this.messageT > 0 && (this.messageT -= dt) <= 0) this.message = '';
    if (this.unlocked && this.hatchT < 1) {
      this.hatchT = Math.min(1, this.hatchT + dt * 0.5);
      for (const m of this.hatch) { m.position.y = this.hatchT * 3; m.computeWorldMatrix(true); }
    }
    this.yaw += (k('ArrowRight') - k('ArrowLeft')) * dt * 1.8;
    this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch + (k('ArrowDown') - k('ArrowUp')) * dt * 1.2));
    const f = k('KeyW') - k('KeyS'), s = k('KeyD') - k('KeyA');

    if (this.mode === 'tour') {
      this.tourT += dt / 5.5;
      const n = TOUR.length - 1, t = this.tourT % n, i = Math.floor(t), u = t - i;
      const cr = (key: 'pos' | 'look') => {
        const P = [-1, 0, 1, 2].map((o) => TOUR[Math.max(0, Math.min(n, i + o))][key]);
        return [0, 1, 2].map((a) => 0.5 * (2 * P[1][a] + (-P[0][a] + P[2][a]) * u + (2 * P[0][a] - 5 * P[1][a] + 4 * P[2][a] - P[3][a]) * u * u + (-P[0][a] + 3 * P[1][a] - 3 * P[2][a] + P[3][a]) * u * u * u));
      };
      const p = cr('pos'), l = cr('look');
      cam.position.set(p[0], p[1], p[2]);
      cam.setTarget(new Vector3(l[0], l[1], l[2]));
    } else if (this.ride) {
      this.ride.t = Math.min(1, this.ride.t + dt / 13);
      const u = this.ride.t, e = u * u * (3 - 2 * u), c = plantWorld(WIDOW.x, this.ride.from + (this.ride.to - this.ride.from) * e, WIDOW.z);
      this.walker.teleport(c[0], c[1], c[2]);
      cam.position.set(c[0] + Math.sin(u * 90) * 0.015, c[1] + EYE, c[2]);
      cam.rotation.set(this.pitch, this.yaw, 0);
      if (u >= 1) this.ride = null;
    } else {
      const sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw), len = Math.hypot(f, s) || 1;
      if (this.mode === 'fly') {
        const v = (sprint ? 140 : 35) * dt;
        cam.position.x += (sin * Math.cos(this.pitch) * f + cos * s) * v;
        cam.position.z += (cos * Math.cos(this.pitch) * f - sin * s) * v;
        cam.position.y += (-Math.sin(this.pitch) * f + k('Space') - k('KeyC')) * v;
      } else {
        const v = (sprint ? 10 : 5.6) * dt;
        this.walker.move(((sin * f + cos * s) / len) * v, ((cos * f - sin * s) / len) * v, dt, this.keys.has('Space'));
        cam.position.set(this.walker.x, this.walker.y + EYE, this.walker.z);
      }
      cam.rotation.set(this.pitch, this.yaw, 0);
    }
    const under = cam.position.y < -8;
    for (const m of this.mine) m.setEnabled(under || cam.position.y > WIDOW.crown - 30);
    this.stage.updateShadows(cam.position);

    if ((this.hudT -= dt) <= 0) {
      this.hudT = 0.12;
      const p = cam.position;
      this.onHud({ x: p.x, y: p.y, z: p.z, yaw: this.yaw, mode: this.mode, riding: !!this.ride, unlocked: this.unlocked, prompt: this.prompt(), message: this.message, ...this.where(p) });
    }
  }

  private where(p: Vector3) {
    const d = Math.hypot(p.x - plantWorld(0, 0, 30)[0], p.z - plantWorld(0, 0, 30)[2]);
    if (p.y < -20) return { place: 'BENEATH STATION No.7', objective: 'Something is growing down here.' };
    if (d < 175) {
      const obj = p.y < 20 ? 'Find a way up the turbine hall.' : p.y < 44 ? 'Climb to the bunker roof.' : p.y < 68 ? 'Climb to the boiler roof.' : p.y < 135 ? 'Cross to the black stack. Climb.' : this.unlocked ? 'Enter the crown. Take the cage.' : 'No.7 has never smoked. Why?';
      return { place: p.y > 135 ? 'THE WIDOW — CROWN' : p.y > 20 ? `STATION No.7 — ${Math.round(p.y)} m` : 'WALSEN POWER & COKE', objective: obj };
    }
    if (Math.hypot(p.x - WIDOW.x + 556, p.z + 215) < 160 && p.x < -340) return { place: 'LIZARD HILL', objective: 'Cross the hill to the plant.' };
    const place = p.x > 420 ? 'CO-10 — DROP-IN' : p.x > 170 ? 'US-160 / E 5TH ST' : Math.hypot(p.x, p.z - 20) < 80 ? 'MAIN & 5TH' : p.z > 60 && p.x > -120 ? 'MAIN STREET' : p.x < -100 ? 'W 2ND ST' : 'WALSENBURG';
    return { place, objective: 'Head west. Follow the stacks.' };
  }

  dispose() {
    for (const c of this.cleanup) c();
    document.exitPointerLock?.();
    this.stage.dispose();
  }
}
