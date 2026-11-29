// Turns public activity into skill evidence. Pure functions so every inference can be
// explained ("used in 4 repos: …") and unit-tested. Importers adapted from CuteCode's
// api/github.ts and api/codeforces.ts.

import type { EvidenceItem } from "./mastery.ts";

export type RepoSignal = {
  name: string;
  url: string;
  language: string | null;
  languages: string[];
  topics: string[];
  description: string;
  stars: number;
  pushedAt: string;
};

const LANG: Record<string, string[]> = {
  TypeScript: ["typescript", "javascript"],
  JavaScript: ["javascript"],
  Python: ["python"],
  "Jupyter Notebook": ["python", "pandas"],
  Java: ["java-cpp"],
  "C++": ["java-cpp"],
  C: ["java-cpp"],
  Kotlin: ["java-cpp"],
  HTML: ["html-css"],
  CSS: ["html-css"],
  SCSS: ["html-css"],
  Dockerfile: ["docker"],
  PLpgSQL: ["sql"],
  TSQL: ["sql"],
};

// Keyword → skills, matched against topics, repo names and descriptions.
const KEYWORDS: [RegExp, string[]][] = [
  [/\breact\b|react-native/, ["react"]],
  [/next\.?js|\bnextjs\b/, ["nextjs", "react"]],
  [/\bnode\b|express|nestjs|fastify/, ["node", "rest-apis"]],
  [/django|flask|fastapi/, ["python", "rest-apis"]],
  [/\bapi\b|rest|graphql/, ["rest-apis"]],
  [/postgres|mysql|sqlite|prisma|supabase|mongodb|\bsql\b/, ["sql"]],
  [/pytorch|tensorflow|keras|\bcnn\b|transformer/, ["deep-learning"]],
  [/scikit|sklearn|machine-learning|\bml\b|regression|classifier/, ["ml-fundamentals"]],
  [/pandas|numpy|data-analysis|\beda\b/, ["pandas"]],
  [/langchain|llamaindex|\bllm\b|\bgpt\b|gemini|openai|\brag\b|chatbot|embedding/, ["llm-apps"]],
  [/matplotlib|plotly|seaborn|\bd3\b|dashboard|tableau|power-?bi/, ["data-viz"]],
  [/docker|container/, ["docker"]],
  [/kubernetes|\baws\b|\bgcp\b|azure|vercel|netlify|terraform/, ["cloud-deploy"]],
  [/jest|vitest|pytest|playwright|cypress|testing/, ["testing"]],
  [/github-actions|\bci\b|workflow/, ["ci-cd"]],
  [/tailwind|\bcss\b|sass|portfolio|landing/, ["html-css"]],
  [/auth|jwt|oauth|security/, ["auth-security"]],
  [/leetcode|codeforces|dsa|algorithm|competitive/, ["dsa-core"]],
  [/a11y|accessib|design-system|figma/, ["ui-design"]],
];

const now = () => new Date().toISOString();
const clampStrength = (n: number) => (n >= 5 ? 3 : n >= 2 ? 2 : 1) as 1 | 2 | 3;

export function inferFromRepos(handle: string, repos: RepoSignal[]): EvidenceItem[] {
  const hits = new Map<string, Set<string>>();
  const add = (skill: string, repo: string) => hits.set(skill, (hits.get(skill) ?? new Set()).add(repo));
  for (const r of repos) {
    for (const lang of new Set([r.language, ...r.languages].filter(Boolean) as string[])) for (const s of LANG[lang] ?? []) add(s, r.name);
    const text = `${r.name} ${r.topics.join(" ")} ${r.description}`.toLowerCase();
    for (const [re, skills] of KEYWORDS) if (re.test(text)) skills.forEach((s) => add(s, r.name));
  }
  const out: EvidenceItem[] = [];
  if (repos.length) {
    out.push({ id: `gh:programming`, skillId: "programming", source: "github", strength: clampStrength(repos.length), label: `${repos.length} original repositories`, detail: `Public, non-fork repositories on @${handle}.`, url: `https://github.com/${handle}`, at: now() });
    out.push({ id: `gh:git`, skillId: "git", source: "github", strength: clampStrength(repos.length), label: `Maintains ${repos.length} repositories`, url: `https://github.com/${handle}`, at: now() });
  }
  for (const [skillId, names] of hits) {
    const list = [...names];
    out.push({
      id: `gh:${skillId}`,
      skillId,
      source: "github",
      strength: clampStrength(list.length),
      label: `Used in ${list.length} repo${list.length === 1 ? "" : "s"}`,
      detail: list.slice(0, 4).join(", ") + (list.length > 4 ? ` +${list.length - 4} more` : ""),
      url: `https://github.com/${handle}?tab=repositories`,
      at: now(),
    });
  }
  return out;
}

const CF_TAGS: Record<string, string> = {
  implementation: "programming",
  "brute force": "dsa-core",
  strings: "dsa-core",
  hashing: "dsa-core",
  "data structures": "dsa-core",
  sortings: "sorting-search",
  "binary search": "sorting-search",
  "two pointers": "sorting-search",
  dp: "dp",
  bitmasks: "dp",
  graphs: "trees-graphs",
  trees: "trees-graphs",
  "dfs and similar": "trees-graphs",
  "shortest paths": "trees-graphs",
  dsu: "trees-graphs",
  greedy: "greedy-math",
  math: "greedy-math",
  "number theory": "greedy-math",
  combinatorics: "greedy-math",
  "constructive algorithms": "greedy-math",
};

export type CfSummary = { handle: string; rating: number | null; rank: string; solved: number; tags: Record<string, number>; languages: Record<string, number> };

export function inferFromCodeforces(cf: CfSummary): EvidenceItem[] {
  const per = new Map<string, number>();
  for (const [tag, n] of Object.entries(cf.tags)) {
    const s = CF_TAGS[tag];
    if (s) per.set(s, (per.get(s) ?? 0) + n);
  }
  const lang = new Map<string, number>();
  for (const [l, n] of Object.entries(cf.languages)) {
    const s = /c\+\+|java|kotlin|gnu c/i.test(l) ? "java-cpp" : /py/i.test(l) ? "python" : /javascript|node/i.test(l) ? "javascript" : null;
    if (s) lang.set(s, (lang.get(s) ?? 0) + n);
  }
  const url = `https://codeforces.com/profile/${cf.handle}`;
  const band = (n: number) => (n >= 15 ? 3 : n >= 5 ? 2 : 1) as 1 | 2 | 3;
  return [
    ...[...per].map(([skillId, n]) => ({ id: `cf:${skillId}`, skillId, source: "codeforces" as const, strength: band(n), label: `${n} accepted solve${n === 1 ? "" : "s"}`, detail: `Tagged problems solved on Codeforces (${cf.rank}${cf.rating ? `, rating ${cf.rating}` : ""}).`, url, at: now() })),
    ...[...lang].map(([skillId, n]) => ({ id: `cf:lang:${skillId}`, skillId, source: "codeforces" as const, strength: band(n), label: `${n} accepted submissions`, detail: "Submitted in this language on Codeforces.", url, at: now() })),
  ];
}

/** Accept a bare handle or a pasted profile URL (github.com/x, codeforces.com/profile/x). */
export function normalizeHandle(input: string) {
  return input
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^(www\.)?(github\.com|codeforces\.com\/profile)\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
}
