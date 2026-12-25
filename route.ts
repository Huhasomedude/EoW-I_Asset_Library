import { readFile } from "node:fs/promises";
import path from "node:path";
import { LIBRARY } from "@/lib/library";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".mp4": "video/mp4",
  ".glb": "model/gltf-binary", ".blend": "application/octet-stream", ".json": "application/json", ".md": "text/plain; charset=utf-8",
};

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = path.resolve(LIBRARY, ...(await params).path);
  const type = TYPES[path.extname(file)];
  if (!file.startsWith(LIBRARY + path.sep) || !type) return new Response("Not found", { status: 404 });
  let data: Buffer;
  try {
    data = await readFile(file);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const headers: Record<string, string> = { "content-type": type, "accept-ranges": "bytes" };
  // video players ask for byte ranges
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, data.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
    if (start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${data.length}` } });
    headers["content-range"] = `bytes ${start}-${end}/${data.length}`;
    return new Response(new Uint8Array(data.subarray(start, end + 1)), { status: 206, headers });
  }
  return new Response(new Uint8Array(data), { headers });
}
