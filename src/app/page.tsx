/* eslint-disable @next/next/no-img-element */
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { addReview } from "./actions";
import archive from "./archive.json";
import Viewer from "./Viewer";

export const dynamic = "force-dynamic";

const H = ({ children }: { children: string }) => <h2 className="mb-3 mt-10 text-xl text-amber-300">{children}</h2>;

function Figure({ src, caption }: { src: string; caption: string }) {
  return (
    <figure>
      <a href={`/s12/${src}`}>
        {src.endsWith(".mp4") ? null : <img src={`/s12/${src}`} alt={caption} className="w-full rounded-lg" />}
      </a>
      {src.endsWith(".mp4") ? <video src={`/s12/${src}`} autoPlay loop muted playsInline controls className="w-full rounded-lg" /> : null}
      <figcaption className="mt-1 text-sm text-stone-400">{caption}</figcaption>
    </figure>
  );
}

export default async function Page() {
  const notes = await db.select().from(reviews).orderBy(desc(reviews.id)).limit(20);
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <p className="text-sm uppercase tracking-widest text-orange-500">Walsen Arms Co. · A2.1 · awaiting your review</p>
      <h1 className="mt-1 text-4xl font-bold">S12 Stoper, prototype S12-0007</h1>
      <p className="mt-3 rounded-lg border border-amber-700 p-4 text-sm">
        P2 is a rebuild from your A2 screenshots: the P1 files were no longer in my workspace. It is not approved and not in the game.
      </p>
      <div className="mt-4 rounded-lg bg-stone-900 p-4">
        <a href="/MILESTONE_A2_1_STOPER_FINALIZATION.zip" download className="inline-block rounded bg-amber-500 px-5 py-3 font-semibold text-stone-950">
          Download the A2.1 ZIP
        </a>
        <p className="mt-2 text-sm text-stone-300">{archive.files} files, {(archive.bytes / 1e6).toFixed(1)} MB. Use this button, then check the size.</p>
        <p className="break-all font-mono text-xs text-stone-500">SHA-256 {archive.sha256}</p>
      </div>
      <H>The exported GLB, live in Babylon.js</H>
      <Viewer />
      <H>Silhouette: P1 against P2</H>
      <Figure src="silhouette_p1_vs_p2.png" caption="P1 traced from your screenshot; P2 rendered from the model. 480, 240 and 120 px." />
      <H>Renders</H>
      <div className="grid gap-4 md:grid-cols-2">
        <Figure src="hero.png" caption="Blender Cycles, three-quarter" />
        <Figure src="detail_receiver.png" caption="Blender Cycles, receiver and grip" />
        <Figure src="rear_right.png" caption="Blender Cycles, shell side" />
        <Figure src="front_head.png" caption="Babylon.js, front head and sprung nuts" />
      </div>
      <H>Animation</H>
      <div className="grid gap-4 md:grid-cols-2">
        <Figure src="pump_three_quarter.mp4" caption="Pump: real speed twice, then quarter speed" />
        <Figure src="pump_side_with_hands.mp4" caption="Support socket carrying a placeholder hand" />
        <Figure src="pump_first_person.mp4" caption="Pump in first person" />
        <Figure src="trigger_close.mp4" caption="Trigger" />
      </div>
      <H>First person (provisional, 70° vertical field of view)</H>
      <div className="grid gap-4 md:grid-cols-2">
        <Figure src="weapon_only.png" caption="Weapon only" />
        <Figure src="with_placeholder_hands.png" caption="Placeholder hands, not part of the asset" />
        <Figure src="placeholder_hands_left.png" caption="Hand reach, player side" />
        <Figure src="placeholder_hands_three_quarter.png" caption="Hand reach, three-quarter" />
      </div>
      <H>Your review</H>
      <form action={addReview} className="space-y-3">
        <select name="verdict" aria-label="Verdict" className="rounded bg-stone-900 p-2">
          <option value="revise">Revise</option>
          <option value="approve">Approve</option>
          <option value="comment">Comment</option>
        </select>
        <textarea name="note" required maxLength={2000} rows={3} aria-label="Note" placeholder="What should change?" className="block w-full rounded bg-stone-900 p-3" />
        <button className="rounded bg-amber-600 px-4 py-2 font-semibold text-stone-950">Save note</button>
      </form>
      <ul className="mt-4 space-y-2">
        {notes.map((n) => (
          <li key={n.id} className="rounded bg-stone-900 p-3 text-sm">
            <span className="font-semibold text-amber-300">{n.verdict}</span> · {n.createdAt.toISOString().slice(0, 10)}
            <p className="whitespace-pre-wrap">{n.note}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
