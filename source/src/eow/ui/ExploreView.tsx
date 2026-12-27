import { useEffect, useRef, useState } from 'react';
import { Explorer, type Hud } from '../view/game';
import { PLACES } from '../world/shots';
import { RAIL, ROADS, ROUTE, type P2 } from '../world/layout';
import { plantWorld } from '../world/plant';
import { LoadingCard } from './LoadingView';
import { LOADING_SCREENS } from './loadingData';

function Minimap({ hud }: { hud: Hud }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!;
    const S = c.width / 1700, X = (x: number) => (x + 870) * S, Y = (z: number) => (560 - z) * S;
    g.clearRect(0, 0, c.width, c.height);
    const path = (p: P2[], color: string, w: number, dash: number[] = []) => {
      g.beginPath(); g.setLineDash(dash); p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z))));
      g.strokeStyle = color; g.lineWidth = w; g.stroke(); g.setLineDash([]);
    };
    for (const r of ROADS) path(r.pts, '#6d665e', r.kind === 'highway' ? 3 : 1.5);
    path(RAIL, '#8b8379', 1, [3, 3]);
    path(ROUTE, '#d9534a', 2);
    const [px, , pz] = plantWorld(0, 0, 30);
    g.fillStyle = '#f0a62e'; g.fillRect(X(px) - 5, Y(pz) - 5, 10, 10);
    g.save(); g.translate(X(hud.x), Y(hud.z)); g.rotate(hud.yaw);
    g.fillStyle = '#54e7f5'; g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 6); g.lineTo(-5, 6); g.fill(); g.restore();
  }, [hud]);
  return <canvas ref={ref} width={340} height={200} className="w-40 border border-[#8a6a42] bg-black/70 sm:w-[260px]" />;
}

export default function ExploreView({ startAt, onExit }: { startAt: number; onExit: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ex = useRef<Explorer | null>(null);
  const [hud, setHud] = useState<Hud | null>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [dusk, setDusk] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let dead = false;
    // two frames so the loading screen paints before the world is generated
    const timers = [
      setTimeout(() => setProgress(0.35), 60),
      setTimeout(() => {
        if (dead) return;
        try {
          const e = new Explorer(ref.current!);
          ex.current = e;
          e.onHud = setHud;
          e.go(startAt);
          setProgress(1);
          timers.push(setTimeout(() => setReady(true), 700));
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        }
      }, 450),
    ];
    return () => { dead = true; timers.forEach(clearTimeout); ex.current?.dispose(); ex.current = null; };
  }, [startAt]);

  const hold = (code: string) => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { code })); },
    onPointerUp: () => window.dispatchEvent(new KeyboardEvent('keyup', { code })),
    onPointerLeave: () => window.dispatchEvent(new KeyboardEvent('keyup', { code })),
  });

  return (
    <div className="fixed inset-0 touch-none select-none overflow-hidden bg-black text-stone-100">
      <canvas ref={ref} className="h-full w-full outline-none" />
      {!ready && (
        <div className="absolute inset-0 z-20">
          <LoadingCard data={LOADING_SCREENS[0]} progress={progress} />
          {error && <div className="absolute inset-x-8 top-24 border border-red-500 bg-black p-4 text-red-200">This viewer needs WebGL 2. {error}</div>}
        </div>
      )}
      {ready && hud && (
        <>
          <div className="pointer-events-none absolute top-3 left-3 max-w-[60%] border-l-4 border-amber-500 bg-black/65 px-3 py-2">
            <div className="eow-display text-xl leading-tight sm:text-2xl">{hud.place}</div>
            <div className="eow-mono text-[11px] text-amber-300">{hud.objective}</div>
            <div className="eow-mono text-[10px] text-stone-400">ALT {Math.round(hud.y)} m · {hud.mode.toUpperCase()}</div>
          </div>
          <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
            <div className="flex flex-wrap justify-end gap-1">
              <button className="chip" onClick={onExit}>◂ Menu</button>
              {(['walk', 'fly', 'tour'] as const).map((m) => (
                <button key={m} className={`chip ${hud.mode === m ? 'on' : ''}`} onClick={(e) => { ex.current?.setMode(m); e.currentTarget.blur(); }}>{m}</button>
              ))}
              <button className="chip" onClick={(e) => { ex.current?.setTime(dusk ? 'day' : 'dusk'); setDusk(!dusk); e.currentTarget.blur(); }}>{dusk ? '☀ day' : '☾ dusk'}</button>
            </div>
            <select aria-label="Jump to location" className="eow-mono max-w-56 border border-[#8a6a42] bg-black/85 px-2 py-1 text-xs" value="" onChange={(e) => { ex.current?.go(Number(e.target.value)); e.target.blur(); }}>
              <option value="" disabled>Jump to location…</option>
              {PLACES.map((p, i) => <option key={p.name} value={i}>{i + 1}. {p.name}</option>)}
            </select>
            <Minimap hud={hud} />
          </div>
          <div className="pointer-events-none absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80" />
          <div className="pointer-events-none absolute inset-x-0 bottom-24 flex flex-col items-center gap-2 px-4 text-center">
            {hud.message && <div className="max-w-xl bg-black/70 px-4 py-2 text-sm">{hud.message}</div>}
          </div>
          {hud.prompt && (
            <button className="btn-plate absolute bottom-10 left-1/2 -translate-x-1/2 text-lg whitespace-nowrap" onClick={() => ex.current?.interact()}>{hud.prompt}</button>
          )}
          <div className="eow-mono pointer-events-none absolute bottom-2 left-3 hidden text-[10px] tracking-widest text-white/80 drop-shadow sm:block">
            CLICK: LOOK · WASD: MOVE · SHIFT: RUN · SPACE: JUMP · E: USE · F: FLY (SPACE/C UP·DOWN) · ARROWS: TURN · ESC: CURSOR
          </div>
          <div className="absolute right-3 bottom-3 grid grid-cols-3 gap-1 sm:hidden">
            <i /><button className="chip py-3" {...hold('KeyW')}>▲</button><i />
            <button className="chip py-3" {...hold('KeyA')}>◀</button><button className="chip py-3" {...hold('KeyS')}>▼</button><button className="chip py-3" {...hold('KeyD')}>▶</button>
          </div>
        </>
      )}
    </div>
  );
}
