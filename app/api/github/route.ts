import { inferFromRepos, type RepoSignal } from "@/lib/infer";
import { rateLimit } from "@/lib/server/guard";

// GET /api/github?handle=<user> → skill evidence inferred from public, non-fork repositories.
// Adapted from CuteCode's api/github.ts. GITHUB_TOKEN is optional (raises the rate limit).

type Repo = { name: string; html_url: string; language: string | null; topics?: string[]; description: string | null; stargazers_count: number; pushed_at: string; fork: boolean; archived: boolean; languages_url: string };

const gh = (url: string) => {
  const token = process.env.GITHUB_TOKEN;
  return fetch(url, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "keystone-ai", "X-GitHub-Api-Version": "2022-11-28", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 600 },
  });
};

export async function GET(req: Request) {
  const limited = rateLimit(req, "github", 10);
  if (limited) return limited;
  const handle = new URL(req.url).searchParams.get("handle") ?? "";
  if (!/^[A-Za-z0-9-]{1,39}$/.test(handle)) return Response.json({ error: "That doesn't look like a GitHub username." }, { status: 400 });
  try {
    const res = await gh(`https://api.github.com/users/${handle}/repos?per_page=100&sort=pushed&type=owner`);
    if (res.status === 404) return Response.json({ error: `No GitHub user called @${handle}.` }, { status: 404 });
    if (!res.ok) return Response.json({ error: res.status === 403 ? "GitHub's rate limit was reached. Try again in a few minutes." : `GitHub returned ${res.status}.` }, { status: 502 });
    const repos = ((await res.json()) as Repo[]).filter((r) => !r.fork && !r.archived);
    // Languages beyond the primary one, for the most recently pushed repos only (keeps API calls low).
    const extra = await Promise.all(
      repos.slice(0, 8).map(async (r) => {
        try {
          const l = await gh(r.languages_url);
          return l.ok ? Object.keys((await l.json()) as Record<string, number>) : [];
        } catch {
          return [];
        }
      }),
    );
    const signals: RepoSignal[] = repos.map((r, i) => ({ name: r.name, url: r.html_url, language: r.language, languages: extra[i] ?? [], topics: r.topics ?? [], description: r.description ?? "", stars: r.stargazers_count, pushedAt: r.pushed_at }));
    return Response.json({ handle, repos: signals.length, evidence: inferFromRepos(handle, signals) });
  } catch {
    return Response.json({ error: "Couldn't reach GitHub." }, { status: 502 });
  }
}
