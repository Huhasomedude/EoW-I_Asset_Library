import Markdown from "@/components/Markdown";
import { Gallery } from "@/components/Media";
import { fileUrl, readText } from "@/lib/library";

export const dynamic = "force-dynamic";

/* eslint-disable @next/next/no-img-element */
export default async function Walsen() {
  const text = await readText("walsen-arms/documentation/WALSEN_ARMS.md");
  const art = ["insignia/walsen-lockup.svg", "insignia/walsen-brass-plate.svg", "typography/walsen-pantograph.svg", "insignia/walsen-mark.svg"];
  return (
    <div className="space-y-8">
      <div className="grid items-start gap-4 md:grid-cols-2">
        {art.map((f) => (
          <img key={f} src={fileUrl(`walsen-arms/${f}`)} alt={f.split("/")[1].replace(".svg", "").replaceAll("-", " ")} className="w-full rounded border border-stone-800" />
        ))}
      </div>
      <Gallery wide title="On the gun" images={["weapons/sidearms/huerfano-45/previews/plate_detail.png", "weapons/sidearms/huerfano-45/previews/tally_detail.png"]} />
      <Markdown>{text}</Markdown>
    </div>
  );
}
