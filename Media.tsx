/* eslint-disable @next/next/no-img-element */
import { fileUrl } from "@/lib/library";

const label = (p: string) => p.split("/").pop()!.replace(/\.(png|mp4)$/, "").replaceAll("_", " ");

export function Gallery({ title, images, note, wide }: { title: string; images: string[]; note?: string; wide?: boolean }) {
  if (!images.length) return null;
  return (
    <section>
      <h2 className="text-lg font-semibold text-stone-100">{title}</h2>
      {note && <p className="mt-1 max-w-3xl text-sm text-stone-400">{note}</p>}
      <div className={`mt-3 grid gap-3 ${wide ? "md:grid-cols-2" : "grid-cols-2 md:grid-cols-3"}`}>
        {images.map((i) => (
          <figure key={i} className="overflow-hidden rounded border border-stone-800 bg-[#383d43]">
            <a href={fileUrl(i)} target="_blank" rel="noreferrer">
              <img src={fileUrl(i)} alt={`${title}: ${label(i)}`} loading="lazy" className={`w-full object-contain ${wide ? "" : "h-64"}`} />
            </a>
            <figcaption className="bg-[#1b1d20] px-2 py-1 font-mono text-xs">{label(i)}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Videos({ title, videos, note }: { title: string; videos: string[]; note?: string }) {
  if (!videos.length) return null;
  return (
    <section>
      <h2 className="text-lg font-semibold text-stone-100">{title}</h2>
      {note && <p className="mt-1 max-w-3xl text-sm text-stone-400">{note}</p>}
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {videos.map((v) => (
          <figure key={v} className="overflow-hidden rounded border border-stone-800 bg-[#383d43]">
            <video src={fileUrl(v)} autoPlay loop muted playsInline controls preload="metadata" aria-label={`${label(v)} playback`} className="w-full" />
            <figcaption className="bg-[#1b1d20] px-2 py-1 font-mono text-xs">{label(v)}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
