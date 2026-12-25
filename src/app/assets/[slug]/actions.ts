"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { ASSETS, isSlug, readJson } from "@/lib/library";

export type FormState = { ok: boolean; message: string };

export async function submitReview(_prev: FormState, form: FormData): Promise<FormState> {
  const asset = String(form.get("asset") ?? "");
  const decision = String(form.get("decision") ?? "");
  const reviewer = String(form.get("reviewer") ?? "").trim().slice(0, 60);
  const note = String(form.get("note") ?? "").trim().slice(0, 2000);
  if (!isSlug(asset) || !["approve", "changes", "comment"].includes(decision)) return { ok: false, message: "Invalid request." };
  if (!reviewer) return { ok: false, message: "Add your name." };
  if (decision !== "approve" && !note) return { ok: false, message: "Add a note so the revision has something to act on." };
  const meta = await readJson<{ version: string }>(`${ASSETS[asset].dir}/asset.json`);
  await db.insert(reviews).values({ asset, decision, reviewer, note, version: meta?.version ?? "?" });
  revalidatePath(`/assets/${asset}`);
  revalidatePath("/");
  return { ok: true, message: "Recorded." };
}
