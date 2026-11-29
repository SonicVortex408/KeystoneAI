import "server-only";

// Adapted from TheCipher's lib/server/guard.ts.
// Optional shared access code so a public deployment cannot be used to spend your API credits.
export function checkAccess(req: Request): Response | null {
  const code = process.env.KEYSTONE_ACCESS_CODE;
  if (!code) return null;
  if (req.headers.get("x-keystone-access") === code) return null;
  return Response.json({ error: "This deployment requires an access code.", code: "access" }, { status: 401 });
}

// Small in-memory sliding-window limiter (per server instance).
const hits = new Map<string, number[]>();
export function rateLimit(req: Request, bucket: string, max: number, windowMs = 60_000): Response | null {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) return Response.json({ error: "Too many requests — slow down a little.", code: "rate" }, { status: 429 });
  arr.push(now);
  hits.set(key, arr);
  return null;
}
