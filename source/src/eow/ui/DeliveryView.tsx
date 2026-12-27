/** Art review board plus the downloadable archive, assembled from the same code as the files on disk. */
import { useState } from 'react';
import { zip } from 'fflate';
import { PREVIEWS } from './assets';
import { SHOTS } from '../world/shots';
import { download } from './KitView';

const sources = import.meta.glob(
  ['/src/**/*.{ts,tsx,css}', '/scripts/*.{ts,mjs}', '/package.json', '/tsconfig.json', '/vite.config.ts', '/index.html', '/asset-library/environments/earth/walsenburg/*.md', '/asset-library/environments/earth/walsenburg/metadata/validation.json'],
  { query: '?raw', import: 'default' },
) as Record<string, () => Promise<string>>;

const LIB = '/asset-library/environments/earth/walsenburg/';
const sourceName = (k: string) => (k.startsWith(LIB) ? `docs/${k.slice(LIB.length)}` : k.slice(1));

export default function DeliveryView({ onBack }: { onBack: () => void }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [big, setBig] = useState<string | null>(null);

  const build = async () => {
    setBusy(true);
    setStatus('Generating GLB exports, textures, collision and metadata…');
    try {
      await new Promise((r) => setTimeout(r, 80));
      const { assetFiles, assemble } = await import('../export/pack');
      const src: Record<string, string> = {};
      for (const [k, load] of Object.entries(sources)) src[sourceName(k)] = await load();
      const pics: Record<string, Uint8Array> = {};
      for (const [name, url] of Object.entries(PREVIEWS)) pics[name] = new Uint8Array(await (await fetch(url)).arrayBuffer());
      const files = assemble(assetFiles(), src, pics);
      const count = Object.keys(files).length;
      setStatus(`Compressing ${count} files…`);
      zip(files, { level: 6 }, (err, data) => {
        setBusy(false);
        if (err) return setStatus(`Compression failed: ${err.message}`);
        download('walsenburg-a3.zip', data, 'application/zip');
        setStatus(`Done: ${count} files, ${(data.length / 1048576).toFixed(1)} MB. Every manifest entry is in the archive.`);
      });
    } catch (e) {
      setBusy(false);
      setStatus(`Failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#100d0c] p-4 text-stone-200 sm:p-8">
      <button className="chip" onClick={onBack}>◂ Menu</button>
      <h2 className="eow-display title-metal mt-3 text-5xl">A3.0 · Art Review</h2>
      <p className="mt-2 max-w-2xl text-sm text-stone-300">All images are unretouched in-engine renders (Babylon.js 9.40.0) of the delivered geometry. Status: awaiting review.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button className="btn-plate text-lg disabled:opacity-50" disabled={busy} onClick={build}>⬇ Assemble &amp; download archive</button>
        <span className="eow-mono text-xs text-cyan-300" role="status">{status}</span>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SHOTS.filter((s) => PREVIEWS[`${s.name}.jpg`]).map((s) => (
          <button key={s.name} onClick={() => setBig(s.name)} className="border border-[#8a6a42]/70 bg-black text-left hover:border-amber-400">
            <img src={PREVIEWS[`${s.name}.jpg`]} alt={s.title} className="aspect-video w-full object-cover" />
            <div className="eow-mono px-2 py-1 text-[11px]">{s.title}</div>
          </button>
        ))}
      </div>
      <h3 className="eow-display mt-8 text-3xl text-stone-100">Interface concepts</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.keys(PREVIEWS).filter((n) => n.startsWith('ui_')).sort().map((n) => (
          <button key={n} onClick={() => setBig(n.replace('.jpg', ''))} className="border border-[#8a6a42]/70 bg-black hover:border-amber-400">
            <img src={PREVIEWS[n]} alt={n} className="aspect-video w-full object-cover" />
          </button>
        ))}
      </div>
      {big && <button className="fixed inset-0 z-10 flex items-center justify-center bg-black/95 p-2" onClick={() => setBig(null)}><img src={PREVIEWS[`${big}.jpg`]} alt={big} className="max-h-full max-w-full" /></button>}
    </div>
  );
}
