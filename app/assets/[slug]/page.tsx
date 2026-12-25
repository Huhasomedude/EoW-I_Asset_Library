/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { ASSETS, fileUrl, isSlug, listImages, readJson, readText, type Report } from "@/lib/library";
import Markdown from "@/components/Markdown";
import Viewer from "./Viewer";
import ReviewForm from "./ReviewForm";

export const dynamic = "force-dynamic";

function Gallery({ title, images }: { title: string; images: string[] }) {
  if (!images.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-stone-100">{title}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {images.map((i) => (
          <figure key={i} className="overflow-hidden rounded border border-stone-800 bg-[#383d43]">
            <a href={fileUrl(i)} target="_blank" rel="noreferrer">
              <img src={fileUrl(i)} alt={`${title}: ${i.split("/").pop()}`} loading="lazy" className="h-52 w-full object-contain" />
            </a>
            <figcaption className="bg-[#1b1d20] px-2 py-1 font-mono text-xs">{i.split("/").pop()?.replace(".png", "")}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default async function AssetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isSlug(slug)) notFound();
  const a = ASSETS[slug];
  const [blender, babylon, prior, stats, readme, report, history] = await Promise.all([
    listImages(`${a.dir}/previews`),
    listImages(`${a.dir}/previews/babylon`),
    listImages("references/prior-prototypes"),
    readJson<{ triangles: number; vertices: number; meshes: number; bones?: number }>(`${a.dir}/stats.json`),
    readText(`${a.dir}/README.md`),
    readJson<Report>("tools/validation/report.json"),
    db.select().from(reviews).where(eq(reviews.asset, slug)).orderBy(desc(reviews.createdAt)),
  ]);
  const checks = report?.results.filter((r) => r.asset === slug) ?? [];
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#c4623b]">Prototype P1 · not approved</p>
          <h1 className="text-3xl font-semibold text-stone-100">{a.title}</h1>
          {stats && (
            <p className="mt-1 text-sm text-stone-400">
              {stats.triangles.toLocaleString("en-US")} triangles · {stats.meshes} meshes{stats.bones ? ` · ${stats.bones} bones` : ""}
            </p>
          )}
        </div>
        <div className="flex gap-3 text-sm">
          <Link className="underline" href={`/docs/brief-${slug === "huerfano-45" ? "huerfano" : "townie"}`}>Design brief</Link>
          <a className="underline" href={fileUrl(`${a.dir}/${a.glb}`)} download>GLB</a>
          <a className="underline" href={fileUrl(`${a.dir}/${a.blend}`)} download>.blend</a>
        </div>
      </div>

      <Viewer key={slug} url={fileUrl(`${a.dir}/${a.glb}`)} kind={a.kind} />
      <Gallery title="Blender renders" images={blender} />
      <Gallery title="Babylon.js renders of the exported GLB" images={babylon} />
      <Gallery title="Before: Comrade Game's Stage B prototype" images={prior.filter((p) => p.includes(slug === "huerfano-45" ? "huerfano" : "townie"))} />

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-semibold text-stone-100">Review</h2>
          <ReviewForm asset={slug} />
          <ul className="mt-4 space-y-2 text-sm">
            {history.map((r) => (
              <li key={r.id} className="rounded border border-stone-800 p-3">
                <strong className="text-stone-100">{r.reviewer}</strong> · {r.decision} · v{r.version} ·{" "}
                {r.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
                {r.note && <p className="whitespace-pre-wrap text-stone-400">{r.note}</p>}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-stone-800 p-4">
          <Markdown>{readme}</Markdown>
        </div>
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
