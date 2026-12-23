import { schema } from "@/validation";
import { deliver } from "@/mail";
const limits = new Map<string, { until: number; n: number }>();
export async function POST(req: Request) {
  const fail = (status: number) => Response.json({ ok: false }, { status });
  if (
    req.headers.get("origin") &&
    req.headers.get("host") !== req.headers.get("origin")?.split("//")[1]
  )
    return fail(403);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 30000
  )
    return fail(400);
  const now = Date.now(),
    key = process.env.VERCEL
      ? req.headers.get("x-real-ip") || "unknown"
      : "local";
  for (const [k, v] of limits) if (v.until <= now) limits.delete(k);
  const bucket = limits.get(key) || { until: now + 60000, n: 0 };
  if (++bucket.n > 6 || limits.size > 5000) return fail(429);
  limits.set(key, bucket);
  const data = schema.safeParse(await req.json().catch(() => null));
  if (!data.success) return fail(422);
  try {
    return Response.json({ mode: await deliver(data.data) });
  } catch {
    return fail(503);
  }
}
