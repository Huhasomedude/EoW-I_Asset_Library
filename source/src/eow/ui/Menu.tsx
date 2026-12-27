import { useEffect, useMemo, useState } from 'react';
import { emblemSVG } from './emblemSvg';
import { PREVIEWS } from './assets';
import { SHOTS } from '../world/shots';

export type Screen = 'intro' | 'menu' | 'explore' | 'climb' | 'kit' | 'loading' | 'delivery';

export function Emblem({ className = '' }: { className?: string }) {
  const html = useMemo(() => emblemSVG().replace('width="400" height="400"', 'width="100%" height="100%"'), []);
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} aria-hidden />;
}

const ITEMS: { id: Screen; label: string; sub: string; tone: 'cyan' | 'amber' | 'plain' }[] = [
  { id: 'explore', label: 'Enter Walsenburg', sub: 'Walk the route from CO-10 to the station', tone: 'cyan' },
  { id: 'climb', label: 'Climb Station No.7', sub: 'Start at the plant gate. Find the way down.', tone: 'amber' },
  { id: 'kit', label: 'Asset Workshop', sub: 'Inspect the modular kit, export GLB', tone: 'plain' },
  { id: 'loading', label: 'Loading Screens', sub: 'Level presentation template', tone: 'plain' },
  { id: 'delivery', label: 'Deliverables', sub: 'Art review and archive download', tone: 'plain' },
  { id: 'intro', label: 'Replay Reveal', sub: 'Mechanical logo introduction', tone: 'plain' },
];

export default function Menu({ go }: { go: (s: Screen) => void }) {
  const [sel, setSel] = useState(0);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') setSel((s) => (s + 1) % ITEMS.length);
      if (e.code === 'ArrowUp' || e.code === 'KeyW') setSel((s) => (s + ITEMS.length - 1) % ITEMS.length);
      if (e.code === 'Enter') go(ITEMS[sel].id);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [sel, go]);

  return (
    <main className="fixed inset-0 overflow-y-auto bg-[#0b0908] text-stone-200">
      <img src={PREVIEWS['plant_dusk.jpg']} alt="Station No. 7 at dusk" className="fixed inset-0 h-full w-full object-cover opacity-90" />
      <div className="fixed inset-0 bg-[linear-gradient(90deg,rgba(9,7,6,.97)_0%,rgba(9,7,6,.82)_34%,rgba(9,7,6,.05)_70%)]" />
      <div className="relative flex min-h-full max-w-xl flex-col justify-center px-6 py-8 sm:px-14">
        <div className="eow-mono mb-3 flex items-center gap-3 text-[11px] tracking-[.35em] text-cyan-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_10px_#54e7f5]" /> ETHICS I ENGINE // SOL III
        </div>
        <div className="flex items-center gap-4">
          <Emblem className="spin-slow h-24 w-24 shrink-0" />
          <h1 className="eow-display title-metal text-6xl leading-[.85] sm:text-7xl">
            ETHICS <br />
            <span className="title-amber">OF</span> WAR
          </h1>
        </div>
        <div className="eow-mono mt-3 text-xs tracking-[.5em] text-stone-400">I · SOLAR SYSTEM</div>
        <nav className="mt-7 flex flex-col gap-2" aria-label="Main menu">
          {ITEMS.map((it, i) => (
            <button key={it.id} onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)} onClick={() => go(it.id)} className={`menu-plate ${it.tone} ${i === sel ? 'on' : ''}`}>
              <span className="rivet" />
              <span className="flex-1">
                <span className="eow-display block text-2xl leading-none tracking-wide">{it.label}</span>
                <span className="eow-mono block text-[10px] tracking-[.15em] text-stone-400">{it.sub}</span>
              </span>
              <span className="piston" />
            </button>
          ))}
        </nav>
        <p className="eow-mono mt-5 text-[10px] leading-relaxed tracking-[.2em] text-stone-500">
          A3.0 WALSENBURG ENVIRONMENT ART · COMRADE ART · AWAITING REVIEW · {SHOTS.length} CAMERA STUDIES
        </p>
      </div>
    </main>
  );
}
