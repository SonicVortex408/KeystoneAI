import { inferFromCodeforces } from "@/lib/infer";
import { rateLimit } from "@/lib/server/guard";

// GET /api/codeforces?handle=<name> → evidence from accepted solves.
// Adapted from CuteCode's api/codeforces.ts.

type CfProblem = { contestId?: number; index: string; tags: string[] };
type CfSub = { verdict?: string; programmingLanguage: string; problem: CfProblem };

async function cf<T>(method: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`https://codeforces.com/api/${method}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url, { signal: AbortSignal.timeout(10000), next: { revalidate: 600 } });
  const data = (await res.json()) as { status: string; result?: T; comment?: string };
  if (data.status !== "OK" || !data.result) throw Object.assign(new Error(data.comment ?? "Codeforces error"), { notFound: /not found/i.test(data.comment ?? "") });
  return data.result;
}

export async function GET(req: Request) {
  const limited = rateLimit(req, "codeforces", 10);
  if (limited) return limited;
  const handle = new URL(req.url).searchParams.get("handle") ?? "";
  if (!/^[A-Za-z0-9_.-]{3,24}$/.test(handle)) return Response.json({ error: "That doesn't look like a Codeforces handle." }, { status: 400 });
  try {
    const [info] = await cf<{ handle: string; rating?: number; rank?: string }[]>("user.info", { handles: handle });
    const subs = await cf<CfSub[]>("user.status", { handle, from: "1", count: "3000" });
    const solved = new Map<string, CfProblem>();
    const languages: Record<string, number> = {};
    for (const s of subs) {
      if (s.verdict !== "OK") continue;
      solved.set(`${s.problem.contestId}/${s.problem.index}`, s.problem);
      languages[s.programmingLanguage] = (languages[s.programmingLanguage] ?? 0) + 1;
    }
    const tags: Record<string, number> = {};
    for (const p of solved.values()) for (const t of p.tags) tags[t] = (tags[t] ?? 0) + 1;
    const summary = { handle: info.handle, rating: info.rating ?? null, rank: info.rank ?? "unrated", solved: solved.size, tags, languages };
    return Response.json({ ...summary, evidence: inferFromCodeforces(summary) });
  } catch (e) {
    if ((e as { notFound?: boolean }).notFound) return Response.json({ error: `No Codeforces user called ${handle}.` }, { status: 404 });
    return Response.json({ error: "Couldn't reach Codeforces." }, { status: 502 });
  }
}
