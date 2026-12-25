import { notFound } from "next/navigation";
import Link from "next/link";
import Markdown from "@/components/Markdown";
import { DOCS, readText } from "@/lib/library";

export const dynamic = "force-dynamic";

export default async function DocPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!Object.hasOwn(DOCS, name)) notFound();
  const text = await readText(DOCS[name].file);
  if (!text) notFound();
  return (
    <div>
      <nav className="mb-6 flex flex-wrap gap-2 text-xs">
        {Object.entries(DOCS).map(([k, d]) => (
          <Link key={k} href={`/docs/${k}`} className={`rounded border px-3 py-1 ${k === name ? "border-[#c49a58] text-[#c49a58]" : "border-stone-800"}`}>
            {d.title}
          </Link>
        ))}
      </nav>
      <article className="max-w-4xl">
        <Markdown>{text}</Markdown>
      </article>
    </div>
  );
}
