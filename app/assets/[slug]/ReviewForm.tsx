"use client";

import { useActionState } from "react";
import { submitReview } from "./actions";

export default function ReviewForm({ asset }: { asset: string }) {
  const [state, action, pending] = useActionState(submitReview, { ok: false, message: "" });
  const field = "w-full rounded border border-stone-700 bg-[#141517] p-2 text-sm";
  return (
    <form action={action} className="space-y-3 rounded-lg border border-stone-800 bg-[#1b1d20] p-4">
      <input type="hidden" name="asset" value={asset} />
      <label className="block text-sm">
        Your name
        <input name="reviewer" required maxLength={60} className={field} />
      </label>
      <label className="block text-sm">
        Notes
        <textarea name="note" rows={4} maxLength={2000} className={field} placeholder="What works, what does not, what to change" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button name="decision" value="changes" disabled={pending} className="rounded bg-[#8a3b1f] px-4 py-2 text-sm font-semibold text-white">
          Request changes
        </button>
        <button name="decision" value="comment" disabled={pending} className="rounded border border-stone-600 px-4 py-2 text-sm">
          Comment
        </button>
        <button name="decision" value="approve" disabled={pending} className="rounded bg-[#c49a58] px-4 py-2 text-sm font-semibold text-black">
          Approve
        </button>
      </div>
      <p aria-live="polite" className={`text-sm ${state.ok ? "text-emerald-400" : "text-amber-400"}`}>{state.message}</p>
      <p className="text-xs text-stone-500">
        Names are not verified. Notes are feedback for Comrade Art; real approval is your merge of the pull request.
      </p>
    </form>
  );
}
