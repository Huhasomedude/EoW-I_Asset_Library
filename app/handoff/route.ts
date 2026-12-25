import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await readFile(path.join(process.cwd(), "handoff", "eow-a0.bundle"));
    return new Response(new Uint8Array(data), {
      headers: { "content-type": "application/octet-stream", "content-disposition": 'attachment; filename="eow-a0.bundle"' },
    });
  } catch {
    return new Response("Bundle not found", { status: 404 });
  }
}
