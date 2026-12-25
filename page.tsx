/* eslint-disable @next/next/no-img-element */
import Markdown from "@/components/Markdown";
import { fileUrl, listImages, readText } from "@/lib/library";

export const dynamic = "force-dynamic";

export default async function References() {
  const dir = "references/a0-briefing";
  const [images, text] = await Promise.all([listImages(dir), readText(`${dir}/README.md`)]);
  // split the assessment into its per-image sections so each sits beside its picture
  const [intro, rest = ""] = text.split("## Per image");
  const [per, outro = ""] = rest.split("## What we take");
  const sections = per.split(/^### /m).slice(1);
  return (
    <div className="space-y-8">
      <Markdown>{intro}</Markdown>
      {images.map((img, i) => (
        <section key={img} className="grid gap-4 border-t border-stone-800 pt-6 md:grid-cols-[16rem_1fr]">
          <img src={fileUrl(img)} alt={`Reference ${i + 1}`} loading="lazy" className="w-full rounded bg-white" />
          <Markdown>{sections[i] ? `### ${sections[i]}` : ""}</Markdown>
        </section>
      ))}
      <Markdown>{`## What we take${outro}`}</Markdown>
    </div>
  );
}
