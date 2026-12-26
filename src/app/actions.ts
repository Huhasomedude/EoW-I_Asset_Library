"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { reviews } from "@/db/schema";

const VERDICTS = ["approve", "revise", "comment"];

export async function addReview(form: FormData) {
  const verdict = String(form.get("verdict") ?? "");
  const note = String(form.get("note") ?? "").trim().slice(0, 2000);
  if (!VERDICTS.includes(verdict) || !note) return;
  await db.insert(reviews).values({ verdict, note });
  revalidatePath("/");
}
