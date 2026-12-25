import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { ASSETS, fileUrl, isSlug, listFiles, readJson, type Report } from "@/lib/library";
import { Gallery, Videos } from "@/components/Media";
import Viewer from "./Viewer";
import ReviewForm from "./ReviewForm";

export const dynamic = "force-dynamic";

export default async function AssetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isSlug(slug)) notFound();
  const a = ASSETS[slug];
  const [previews, videos, firstPerson, stats, report, history] = await Promise.all([
    listFiles(`${a.dir}/previews`, ".png"),
    listFiles(`${a.dir}/animations`, ".mp4"),
    listFiles(`${a.dir}/previews/firstperson`, ".png"),
    readJson<{ triangles: number; meshes: number; bones?: number }>(`${a.dir}/stats.json`),
    readJson<Report>("tools/validation/report.json"),
    db.select().from(reviews).where(eq(reviews.asset, slug)).orderBy(desc(reviews.createdAt)),
  ]);
  const checks = report?.results.filter((r) => r.asset === slug) ?? [];
  const blender = previews.filter((p) => p.includes("/blender_"));
  const babylon = previews.filter((p) => !p.includes("/blender_"));
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#c4623b]">Revision P2 · awaiting review</p>
          <h1 className="text-3xl font-semibold text-stone-100">{a.title}</h1>
          {stats && (
            <p className="mt-1 text-sm text-stone-400">
              {stats.triangles.toLocaleString("en-US")} triangles{stats.bones ? ` · ${stats.bones} bones` : ""}
            </p>
          )}
        </div>
        <div className="flex gap-3 text-sm">
          <a className="underline" href={fileUrl(`${a.dir}/${a.glb}`)} download>GLB</a>
          <a className="underline" href={fileUrl(`${a.dir}/${a.blend}`)} download>.blend</a>
        </div>
      </div>

      <Viewer key={slug} url={fileUrl(`${a.dir}/${a.glb}`)} kind={a.kind} />
      <Videos title="Animation playback" videos={videos} note="Three-quarter view and side view. Floor tiles are 0.5 m and move at the clip's ground speed." />
      <Gallery wide title="First person, 1280 × 720" images={firstPerson} note="1: A0 model, game rest pose. 2: corrected origin, game rest pose. 3: corrected origin, proposed rest pose. Each at 70° and 90° vertical FOV." />
      <Gallery title="Babylon.js renders of the exported GLB" images={babylon} />
      <Gallery title="Blender renders of the source" images={blender} />

      <section>
        <h2 className="mb-3 text-lg font-semibold text-stone-100">Review</h2>
        <ReviewForm asset={slug} />
        <ul className="mt-4 space-y-2 text-sm">
          {history.map((r) => (
            <li key={r.id} className="rounded border border-stone-800 p-3">
              <strong className="text-stone-100">{r.reviewer}</strong> · {r.decision} · {r.version} · {r.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
              {r.note && <p className="whitespace-pre-wrap text-stone-400">{r.note}</p>}
            </li>
          ))}
        </ul>
      </section>

      <details className="rounded-lg border border-stone-800 p-4">
        <summary className="cursor-pointer text-sm">Contract checks: {checks.filter((c) => c.pass).length}/{checks.length} passed</summary>
        <ul className="mt-3 space-y-1 font-mono text-xs">
          {checks.map((c) => (
            <li key={c.name} className={c.pass ? "text-stone-400" : "text-red-400"}>
              {c.pass ? "PASS" : "FAIL"} {c.name} <span className="text-stone-600">{c.detail}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
