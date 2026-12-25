import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

export const dynamic = "force-dynamic";

const NAME = "MILESTONE_A0_1.zip";

export async function GET() {
  const file = path.join(process.cwd(), "handoff", NAME);
  try {
    const { size } = await stat(file);
    return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {
      headers: { "content-type": "application/zip", "content-length": String(size), "content-disposition": `attachment; filename="${NAME}"` },
    });
  } catch {
    return new Response("Handoff archive not built yet", { status: 404 });
  }
}
