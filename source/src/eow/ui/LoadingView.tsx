/** Data-driven level loading screen: one layout, any world in the Solar System. */
import { useEffect, useState } from 'react';
import { LOADING_SCREENS, type LoadingScreen } from './loadingData';
import { PREVIEWS } from './assets';
import { Emblem } from './Menu';

function Horizon({ art }: { art: Extract<LoadingScreen['art'], { kind: 'horizon' }> }) {
  const ridge = (base: number, amp: number, seed: number) =>
    'M0 900 ' + Array.from({ length: 33 }, (_, i) => `L${i * 50} ${base - Math.abs(Math.sin(i * seed) * amp)}`).join(' ') + ' L1600 900Z';
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={art.sky[0]} /><stop offset="1" stopColor={art.sky[1]} /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#sky)" />
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * 397) % 1600} cy={(i * 211) % 420} r={(i % 3) * 0.6 + 0.6} fill="#fff" opacity=".6" />)}
      <circle cx="1120" cy="230" r={art.discSize} fill={art.disc} />
      {art.discSize > 100 && [-60, -10, 45, 90].map((y) => <rect key={y} x={1120 - art.discSize * 0.92} y={230 + y} width={art.discSize * 1.84} height="18" rx="9" fill="#8a5a3c" opacity=".55" />)}
      <path d={ridge(640, 130, 1.7)} fill={art.far} />
      {art.structure === 'dome' ? (
        <g fill="#1d0d09">
          <path d="M880 700 a170 170 0 0 1 340 0Z" />
          <rect x="1250" y="420" width="34" height="290" /><rect x="1310" y="480" width="26" height="230" />
          <rect x="760" y="640" width="130" height="70" />
          <g stroke="#ff9a5a" strokeWidth="3" fill="none"><path d="M880 700 a170 170 0 0 1 340 0" /><path d="M1050 530 V700 M960 556 V700 M1140 556 V700" opacity=".4" /></g>
        </g>
      ) : (
        <g fill="#0b2231">
          {[[900, 330, 60], [990, 430, 40], [1060, 260, 34], [1150, 470, 90], [820, 520, 44]].map(([x, y, w]) => <path key={x} d={`M${x} 720 L${x + w / 2} ${y} L${x + w} 720Z`} />)}
          <rect x="1076" y="400" width="4" height="60" fill="#54e7f5" />
        </g>
      )}
      <path d={ridge(740, 40, 2.9)} fill={art.ground} />
    </svg>
  );
}

export function LoadingCard({ data, progress }: { data: LoadingScreen; progress: number }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-black text-stone-100">
      {data.art.kind === 'render' ? <img src={PREVIEWS[data.art.preview]} alt={data.location} className="kenburns absolute inset-0 h-full w-full object-cover" /> : <Horizon art={data.art} />}
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(6,5,5,.97)_0%,rgba(6,5,5,.6)_30%,transparent_55%),linear-gradient(90deg,rgba(6,5,5,.7),transparent_55%)]" />
      <div className="frame-bolts absolute inset-2 border-2 sm:inset-4" style={{ borderColor: '#8a6a42' }} />
      <header className="eow-mono absolute inset-x-6 top-6 flex justify-between text-[10px] tracking-[.3em] sm:inset-x-10 sm:top-9 sm:text-xs">
        <span style={{ color: data.accent }}>{data.system} // {data.body}</span>
        <span className="text-right text-stone-300">{data.coords}<br />{data.gravity}</span>
      </header>
      <div className="absolute inset-x-6 bottom-6 flex items-end gap-6 sm:inset-x-10 sm:bottom-9">
        <div className="min-w-0 flex-1">
          <div className="eow-mono text-xs tracking-[.3em]" style={{ color: data.accent }}>{data.level}</div>
          <h2 className="eow-display title-metal text-[clamp(2.4rem,7vw,6rem)] leading-none">{data.location}</h2>
          <p className="mt-2 max-w-xl text-xs text-stone-300 sm:text-sm">{data.briefing}</p>
          <p className="eow-mono mt-2 text-[11px] text-cyan-300">▸ {data.tip}</p>
          <div className="mt-3 flex gap-[3px]" role="progressbar" aria-valuenow={Math.round(progress * 100)}>
            {Array.from({ length: 40 }, (_, i) => <i key={i} className="h-3 flex-1 -skew-x-12" style={{ background: i / 40 < progress ? data.accent : '#332d29' }} />)}
          </div>
        </div>
        <div className="relative hidden h-28 w-28 shrink-0 sm:block">
          <Emblem className="h-full w-full" />
          <div className="eow-mono mt-1 text-center text-xs" style={{ color: data.accent }}>{Math.round(progress * 100)} PSI</div>
        </div>
      </div>
    </div>
  );
}

export default function LoadingGallery({ onBack }: { onBack: () => void }) {
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setP((v) => (v >= 1 ? 0 : Math.min(1, v + 0.012))), 60);
    return () => clearInterval(t);
  }, [i]);
  return (
    <div className="fixed inset-0 flex flex-col bg-[#0b0908]">
      <nav className="flex flex-wrap items-center gap-2 border-b border-[#8a6a42]/60 p-2">
        <button className="chip" onClick={onBack}>◂ Menu</button>
        {LOADING_SCREENS.map((s, k) => (
          <button key={s.id} className={`chip ${k === i ? 'on' : ''}`} onClick={() => { setI(k); setP(0); }}>{s.body}{k ? ' (template test)' : ''}</button>
        ))}
      </nav>
      <div className="min-h-0 flex-1"><LoadingCard data={LOADING_SCREENS[i]} progress={p} /></div>
    </div>
  );
}
