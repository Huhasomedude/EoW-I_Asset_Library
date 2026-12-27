/**
 * Original mechanical logo reveal (~7 s): pressure builds, two rams strike, riveted blast
 * shutters part, the No. 7 sheave wheel spins down and locks, the cyan lamp lights.
 */
import { useEffect, useRef, useState } from 'react';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Stage } from '../view/scene';
import { Builder, type V3 } from '../kit/geo';
import { createAudio, type Sfx } from './audio';

const BRONZE = '#c39452', DARK = '#3a3431', IRON = '#5b544e';
const circle = (r: number, a: number, z = 0): V3 => [Math.cos(a) * r, Math.sin(a) * r, z];

function wheel() {
  const b = new Builder(), n = 40, T = Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * T, c = ((i + 1) / n) * T;
    b.beam(circle(3, a), circle(3, c), 0.42, 'steel', BRONZE, 0.55);
    b.beam(circle(2.5, a, -0.1), circle(2.5, c, -0.1), 0.12, 'steel', '#8a6438');
    if (i % 2 === 0) {
      b.beam(circle(3.15, a + 0.04), circle(3.6, a + 0.04), 0.3, 'steel', BRONZE, 0.45);
      b.beam(circle(3, a, -0.3), circle(3, a, -0.42), 0.13, 'steel', '#2a2522');
    }
  }
  for (let i = 0; i < 8; i++) b.beam(circle(1.4, (i / 8) * T + T / 16), circle(2.8, (i / 8) * T + T / 16), 0.24, 'steel', BRONZE);
  return b;
}

function core() {
  const b = new Builder(), T = Math.PI * 2;
  const hex = Array.from({ length: 6 }, (_, i) => circle(1.65, (i / 6) * T + T / 4, -0.35));
  hex.forEach((p, i) => {
    const q = hex[(i + 1) % 6];
    b.tri([0, 0, -0.35], q, p, 'rust', [0.34, 0.31, 0.3]);
    b.tri([0, 0, -0.35], p, q, 'rust', [0.34, 0.31, 0.3]);
    b.beam(p, q, 0.18, 'steel', BRONZE);
  });
  // the two Peaks
  const tri = (p: V3, q: V3, r: V3) => { b.tri(p, q, r, 'paint', [0.56, 0.24, 0.12]); b.tri(p, r, q, 'paint', [0.56, 0.24, 0.12]); };
  tri([-1.35, -0.75, -0.42], [-0.45, 0.1, -0.42], [0.35, -0.95, -0.42]);
  tri([-0.4, -0.95, -0.44], [0.5, 0.35, -0.44], [1.38, -0.78, -0.44]);
  // the numeral
  b.box(0, -0.75, -0.58, 0.32, 1.5, 0.2, 'paint', { color: '#efe6d0' });
  for (const y of [-0.8, 0.65]) b.box(0, y, -0.6, 0.95, 0.22, 0.22, 'paint', { color: '#efe6d0' });
  return b;
}

const lamp = () => { const b = new Builder(); b.box(0, 1.03, -0.62, 0.24, 0.24, 0.1, 'glowCyan'); return b; };

function ram(dir: 1 | -1) {
  const b = new Builder(), X = (x: number) => x * dir;
  b.pipe([[X(4.0), 0, 0], [X(6.2), 0, 0]], 0.3, 'steel', '#d5d2cc', 14);
  b.pipe([[X(6.2), 0, 0], [X(10.5), 0, 0]], 0.75, 'rust', '#a47a62', 16);
  for (const x of [6.25, 7.6, 9]) b.pipe([[X(x), 0, 0], [X(x + 0.22), 0, 0]], 0.86, 'steel', BRONZE, 16);
  b.box(X(3.95), -0.8, 0, 0.55, 1.6, 0.9, 'steel', { color: IRON });
  b.box(X(3.95), -0.8, -0.48, 0.55, 0.25, 0.08, 'stripe');
  b.pipe([[X(8), 0.7, 0], [X(8), 1.8, 0], [X(11), 1.8, 0]], 0.16, 'steel', '#a8844e');
  return b;
}

function shutter(dir: 1 | -1) {
  const b = new Builder();
  b.box(dir * 4.6, -5.5, -1.4, 9.2, 11, 0.5, 'rust', { color: '#776a62' });
  for (let y = -4.6; y < 5; y += 2.3) {
    b.box(dir * 4.6, y, -1.72, 9.2, 0.28, 0.14, 'steel', { color: IRON });
    for (let x = 0.4; x < 9; x += 0.9) b.box(dir * x, y + 0.55, -1.7, 0.14, 0.14, 0.1, 'steel', { color: '#99836a' });
  }
  b.box(dir * 0.22, -5.5, -1.72, 0.44, 11, 0.12, 'stripe');
  return b;
}

function gauge() {
  const face = new Builder(), needle = new Builder(), n = 28;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = ((i + 1) / n) * Math.PI * 2;
    face.tri([0, 0, 0], circle(0.95, c), circle(0.95, a), 'paint', [0.86, 0.82, 0.7]);
    face.beam(circle(1.02, a), circle(1.02, c), 0.18, 'steel', BRONZE);
  }
  for (let i = 0; i <= 8; i++) { const a = Math.PI * 1.25 - (i / 8) * Math.PI * 1.5; face.beam(circle(0.66, a, -0.04), circle(0.85, a, -0.04), 0.06, 'paint', i > 5 ? '#b32d22' : '#2a2522'); }
  needle.beam([0, -0.15, -0.14], [0, 0.78, -0.14], 0.07, 'paint', '#8a1f14');
  needle.box(0, -0.1, -0.16, 0.2, 0.2, 0.1, 'steel', { color: DARK });
  return { face, needle };
}

function backplate() {
  const b = new Builder();
  b.box(0, -8, 2.4, 30, 16, 0.4, 'corrugated', { color: '#3b3330' });
  for (const x of [-9, -7.4, 7.4, 9]) b.pipe([[x, -8, 1.7], [x, 8, 1.7]], 0.4, 'rust', '#8a6a58', 10);
  for (const y of [-4.6, 4.6]) b.pipe([[-12, y, 1.9], [12, y, 1.9]], 0.25, 'steel', '#8a6a42', 8);
  return b;
}

export default function Intro({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState(0);
  const sfx = useRef<Sfx | null>(null);
  const t0 = useRef<number | null>(null);

  useEffect(() => {
    const stage = new Stage(ref.current!, { shadows: false });
    stage.studio('#070506');
    stage.setTime('dusk');
    stage.studio('#070506');
    stage.camera.position.set(0, 0, -13);
    stage.camera.setTarget(new Vector3(0, -0.9, 0));
    stage.camera.fov = 0.8;
    const fit = () => {
      stage.engine.resize();
      const aspect = stage.engine.getRenderWidth() / stage.engine.getRenderHeight();
      stage.camera.position.z = -Math.max(13, 15.5 / aspect);
    };
    fit();
    window.addEventListener('resize', fit);
    const amber = new PointLight('amber', new Vector3(-6, 3, -5), stage.scene);
    amber.diffuse = new Color3(1, 0.6, 0.25); amber.intensity = 0.8;
    const cyan = new PointLight('cyan', new Vector3(6, -2, -4), stage.scene);
    cyan.diffuse = new Color3(0.25, 0.85, 0.95); cyan.intensity = 0.55;

    const group = (b: Builder, name: string, x = 0, y = 0, z = 0) => {
      const node = new TransformNode(name, stage.scene);
      for (const m of stage.add(b, name, { cell: 0 })) { m.unfreezeWorldMatrix(); m.doNotSyncBoundingInfo = false; m.alwaysSelectAsActiveMesh = true; m.parent = node; }
      node.position.set(x, y, z);
      return node;
    };
    group(backplate(), 'back');
    const W = group(wheel(), 'wheel', 0, 0.5, 0), K = group(core(), 'core', 0, 0.5, 0), L = group(lamp(), 'lamp', 0, 0.5, 0);
    const rl = group(ram(-1), 'ramL', -7, 0.5, 0), rr = group(ram(1), 'ramR', 7, 0.5, 0);
    const sl = group(shutter(-1), 'shutL'), sr = group(shutter(1), 'shutR');
    const gg = gauge();
    const gf = group(gg.face, 'gauge', 0, 0, -2), gn = group(gg.needle, 'needle', 0, 0, -2);

    const cues = [
      { t: 0.05, run: () => sfx.current?.rise(1.4) },
      { t: 1.45, run: () => { sfx.current?.clank(1); setPhase(1); } },
      { t: 1.75, run: () => sfx.current?.hiss(1.1) },
      { t: 4.5, run: () => { sfx.current?.clank(1.4); sfx.current?.hiss(1.6); setPhase(2); } },
      { t: 5.2, run: () => { sfx.current?.chord(); setPhase(3); } },
    ];
    let cue = 0;
    const ease = (a: number, b: number, t: number) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
    stage.engine.runRenderLoop(() => {
      const t = t0.current === null ? 0 : (performance.now() - t0.current) / 1000;
      while (cue < cues.length && t0.current !== null && t >= cues[cue].t) cues[cue++].run();
      // gauge climbs, trembles, then drops out of frame
      gn.rotation.z = 2.2 - ease(0.1, 1.45, t) * 4.1 + (t > 0.9 && t < 1.6 ? Math.sin(t * 90) * 0.06 : 0);
      gf.position.y = gn.position.y = -ease(1.7, 2.3, t) * 9;
      // rams strike
      const strike = Math.pow(Math.max(0, Math.min(1, (t - 1.15) / 0.3)), 3);
      const back = ease(4.7, 5.4, t) * 0.35;
      rl.position.x = -7 * (1 - strike) - back;
      rr.position.x = 7 * (1 - strike) + back;
      const open = ease(1.8, 3.2, t);
      sl.position.x = -open * 11; sr.position.x = open * 11;
      // wheel spins down and locks
      const spin = Math.max(0, Math.min(1, (t - 1.8) / 2.7));
      W.rotation.z = -Math.pow(1 - spin, 3) * 14;
      const lit = t > 4.5;
      L.setEnabled(lit);
      K.position.z = 0.9 - ease(3.6, 4.5, t) * 0.9;
      const shake = t > 4.5 && t < 4.9 ? (4.9 - t) * 0.22 : t > 1.45 && t < 1.75 ? (1.75 - t) * 0.3 : 0;
      stage.camera.position.x = Math.sin(t * 77) * shake;
      stage.camera.position.y = Math.cos(t * 91) * shake;
      stage.scene.render();
    });
    return () => { window.removeEventListener('resize', fit); stage.dispose(); sfx.current?.close(); sfx.current = null; };
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.code === 'Escape' || (started && (e.code === 'Enter' || e.code === 'Space'))) onDone(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [started, onDone]);

  const start = (sound: boolean) => {
    if (sound) sfx.current = createAudio();
    t0.current = performance.now();
    setStarted(true);
  };

  return (
    <div className="fixed inset-0 bg-[#070506]">
      <canvas ref={ref} className="h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,.85))]" />
      {!started && (
        <div className="absolute inset-x-0 bottom-[7%] flex flex-col items-center gap-3">
          <button autoFocus onClick={() => start(true)} className="btn-plate text-xl">▶ Pressurise</button>
          <button onClick={() => start(false)} className="eow-mono text-xs tracking-[.3em] text-stone-400 hover:text-cyan-300">START WITHOUT SOUND</button>
        </div>
      )}
      <div className={`pointer-events-none absolute inset-x-0 bottom-[12%] text-center transition-all duration-200 ${phase >= 3 ? 'scale-100 opacity-100' : 'scale-150 opacity-0'}`}>
        <h1 className="eow-display title-metal text-[clamp(3rem,9vw,7.5rem)] leading-none">ETHICS <span className="title-amber">OF</span> WAR</h1>
        <div className="eow-mono mt-2 text-sm tracking-[.55em] text-cyan-300">I · SOLAR SYSTEM</div>
      </div>
      {started && (
        <button onClick={onDone} className="eow-mono absolute right-5 bottom-4 border border-stone-600 bg-black/60 px-4 py-2 text-xs tracking-[.25em] text-stone-200 hover:border-amber-400">
          {phase >= 3 ? 'ENTER ▸' : 'SKIP ▸'}
        </button>
      )}
    </div>
  );
}
