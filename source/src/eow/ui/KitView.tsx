/** Turntable inspection of each kit asset, with collision overlay and GLB export. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { CreateLineSystem } from '@babylonjs/core/Meshes/Builders/linesBuilder';
import { Stage } from '../view/scene';
import { KIT, buildKitAsset } from '../kit/registry';
import { Builder, rotY } from '../kit/geo';
import { exportGLB } from '../export/gltf';

export function download(name: string, data: Uint8Array, type = 'application/octet-stream') {
  const url = URL.createObjectURL(new Blob([data as BlobPart], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function KitView({ onBack }: { onBack: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const orbit = useRef({ a: 0.7, e: 0.35, d: 20, ty: 3, spin: true });
  const [id, setId] = useState('courthouse');
  const [showCol, setShowCol] = useState(false);
  const asset = KIT.find((k) => k.id === id)!;
  const built = useMemo(() => buildKitAsset(asset), [asset]);
  const bounds = built.bounds();
  const dims = [0, 1, 2].map((i) => (bounds.max[i] - bounds.min[i]).toFixed(1));

  useEffect(() => {
    const s = new Stage(ref.current!, { shadows: false });
    stage.current = s;
    s.studio('#1a1614');
    const floor = new Builder();
    floor.box(0, -0.2, 0, 160, 0.19, 160, 'concrete', { color: '#5d554e' });
    s.add(floor, 'floor', { cell: 0 });
    let drag = false;
    const c = ref.current!, o = orbit.current;
    const down = () => { drag = true; o.spin = false; };
    const up = () => (drag = false);
    const move = (e: PointerEvent) => { if (drag) { o.a -= e.movementX * 0.008; o.e = Math.max(0.02, Math.min(1.45, o.e + e.movementY * 0.006)); } };
    const wheel = (e: WheelEvent) => { e.preventDefault(); o.d = Math.max(1, Math.min(300, o.d * (e.deltaY > 0 ? 1.1 : 0.9))); };
    const resize = () => s.engine.resize();
    c.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); window.addEventListener('pointermove', move);
    c.addEventListener('wheel', wheel, { passive: false }); window.addEventListener('resize', resize);
    s.engine.runRenderLoop(() => {
      if (o.spin) o.a += s.engine.getDeltaTime() * 0.00025;
      s.camera.position.set(Math.sin(o.a) * Math.cos(o.e) * o.d, o.ty + Math.sin(o.e) * o.d, -Math.cos(o.a) * Math.cos(o.e) * o.d);
      s.camera.setTarget(new Vector3(0, o.ty, 0));
      s.scene.render();
    });
    return () => {
      c.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointermove', move);
      c.removeEventListener('wheel', wheel); window.removeEventListener('resize', resize);
      s.dispose(); stage.current = null;
    };
  }, []);

  useEffect(() => {
    const s = stage.current!;
    const meshes = s.add(built, 'asset', { cell: 0 });
    const b = built.bounds();
    const size = Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]);
    Object.assign(orbit.current, { d: Math.max(2, size * 1.65), ty: (b.max[1] + Math.max(0, b.min[1])) / 2 });
    const lines: Vector3[][] = [];
    if (showCol)
      for (const q of built.solids) {
        const corner = (i: number, y: number) => { const [x, z] = rotY(([-1, 1, 1, -1][i] * q.sx) / 2, ([-1, -1, 1, 1][i] * q.sz) / 2, q.yaw); return new Vector3(q.x + x, y, q.z + z); };
        for (const y of [q.y, q.y + q.sy]) lines.push([0, 1, 2, 3, 0].map((i) => corner(i % 4, y)));
        for (let i = 0; i < 4; i++) lines.push([corner(i, q.y), corner(i, q.y + q.sy)]);
      }
    const overlay = lines.length ? CreateLineSystem('col', { lines }, s.scene) : null;
    if (overlay) { overlay.color = new Color3(0.3, 0.95, 1); overlay.renderingGroupId = 1; }
    return () => { meshes.forEach((m) => m.dispose()); overlay?.dispose(); };
  }, [built, showCol]);

  return (
    <div className="fixed inset-0 flex flex-col bg-[#14110f] text-stone-200 md:flex-row">
      <aside className="max-h-[38vh] w-full shrink-0 overflow-y-auto border-[#8a6a42]/60 p-2 md:max-h-none md:w-64 md:border-r">
        <button className="chip mb-2" onClick={onBack}>◂ Menu</button>
        {[...new Set(KIT.map((k) => k.category))].map((cat) => (
          <div key={cat} className="mb-2">
            <div className="eow-mono px-1 py-1 text-[10px] tracking-[.3em] text-amber-400 uppercase">{cat}</div>
            {KIT.filter((k) => k.category === cat).map((k) => (
              <button key={k.id} onClick={() => { setId(k.id); orbit.current.spin = true; }} className={`block w-full border-l-2 px-2 py-1 text-left text-sm ${k.id === id ? 'border-cyan-300 bg-cyan-900/30 text-cyan-100' : 'border-transparent hover:bg-white/5'}`}>{k.name}</button>
            ))}
          </div>
        ))}
      </aside>
      <div className="relative min-h-0 flex-1">
        <canvas ref={ref} className="h-full w-full touch-none" />
        <div className="absolute bottom-3 left-3 max-w-md border border-[#8a6a42] bg-black/75 p-3">
          <div className="eow-display text-2xl">{asset.name}</div>
          <div className="text-xs text-stone-300">{asset.note}</div>
          <div className="eow-mono mt-1 text-[11px] text-cyan-300">{dims[0]} × {dims[1]} × {dims[2]} m (W×H×D) · {built.triangles().toLocaleString()} tris · {built.solids.length} solids</div>
          <div className="eow-mono text-[11px] text-stone-400">Collision: {asset.collision}</div>
          <div className="mt-2 flex gap-2">
            <button className={`chip ${showCol ? 'on' : ''}`} onClick={() => setShowCol(!showCol)}>Collision</button>
            <button className="chip" onClick={() => download(`${asset.id}.glb`, exportGLB([{ name: asset.id, builder: built }]), 'model/gltf-binary')}>Download GLB</button>
          </div>
        </div>
      </div>
    </div>
  );
}
