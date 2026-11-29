import { timingSafeEqual } from "node:crypto";
import { join } from "node:path";
import { fileLayer, submitPick, supabaseTable, tableLayer } from "@withavi/backend";

export const dynamic = "force-dynamic";

function secretOk(given: string): boolean {
  const expected = process.env.LAB_SECRET ?? "";
  if (!expected || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    variantId?: string;
    vote?: string;
    reason?: string;
    secret?: string;
  } | null;
  if (!body || (body.vote !== "yes" && body.vote !== "no") || !body.variantId) {
    return Response.json({ error: "Say yes or no about one variant." }, { status: 400 });
  }
  if (!secretOk(body.secret ?? "")) {
    return Response.json({ error: "That secret does not match." }, { status: 401 });
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const layer = url && key
    ? tableLayer(supabaseTable(url, key))
    : process.env.VERCEL
      ? null
      : fileLayer(process.env.ARCHIVE_DIR ?? join(process.cwd(), "..", "data", "archive"));
  if (!layer) {
    return Response.json({ error: "The archive is not writable from here." }, { status: 503 });
  }
  const result = await submitPick({
    variantId: body.variantId,
    vote: body.vote,
    reason: body.reason ?? "",
    actor: "avinash",
    now: new Date(),
  }, layer);
  if (!result.ok) return Response.json({ error: result.message }, { status: 400 });
  return Response.json({ ok: true });
}
