// The skill graph behind the Knowledge Garden.
// Adapted from CuteCode's Garden concept tree: every skill has a domain and prerequisites,
// so a role's missing skills can be ordered into a path that respects dependencies.

export type Domain = "foundations" | "algorithms" | "frontend" | "backend" | "data" | "delivery";

export const DOMAINS: { id: Domain; label: string }[] = [
  { id: "foundations", label: "Foundations" },
  { id: "algorithms", label: "Algorithms" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "data", label: "Data & ML" },
  { id: "delivery", label: "Delivery" },
];

export type Skill = {
  id: string;
  label: string;
  domain: Domain;
  prereqs: string[];
  /** One line on what "able to do this" means. */
  means: string;
  /** A free, well-known place to learn it. */
  learn: { label: string; url: string };
};

export const SKILLS: Skill[] = [
  // Foundations
  { id: "programming", label: "Programming fundamentals", domain: "foundations", prereqs: [], means: "Write and debug small programs with variables, loops, functions and data structures.", learn: { label: "CS50x", url: "https://cs50.harvard.edu/x/" } },
  { id: "git", label: "Git & GitHub", domain: "foundations", prereqs: ["programming"], means: "Branch, commit, open pull requests and resolve merge conflicts.", learn: { label: "Pro Git book", url: "https://git-scm.com/book/en/v2" } },
  { id: "python", label: "Python", domain: "foundations", prereqs: ["programming"], means: "Use idiomatic Python: comprehensions, modules, virtual environments, packages.", learn: { label: "Python tutorial", url: "https://docs.python.org/3/tutorial/" } },
  { id: "javascript", label: "JavaScript", domain: "foundations", prereqs: ["programming"], means: "Closures, promises, async/await, modules and the DOM.", learn: { label: "javascript.info", url: "https://javascript.info" } },
  { id: "typescript", label: "TypeScript", domain: "foundations", prereqs: ["javascript"], means: "Type APIs and components; use generics and narrowing confidently.", learn: { label: "TypeScript handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html" } },
  { id: "java-cpp", label: "C++ / Java", domain: "foundations", prereqs: ["programming"], means: "Solve problems in a compiled language with the standard library.", learn: { label: "learncpp.com", url: "https://www.learncpp.com" } },

  // Algorithms
  { id: "dsa-core", label: "Arrays, strings & hashing", domain: "algorithms", prereqs: ["programming"], means: "Choose the right data structure and reason about time complexity.", learn: { label: "CP-Algorithms", url: "https://cp-algorithms.com" } },
  { id: "sorting-search", label: "Sorting & binary search", domain: "algorithms", prereqs: ["dsa-core"], means: "Apply sorting, two pointers and binary search on the answer.", learn: { label: "USACO Guide", url: "https://usaco.guide" } },
  { id: "trees-graphs", label: "Trees & graphs", domain: "algorithms", prereqs: ["dsa-core"], means: "BFS, DFS, shortest paths and tree traversals.", learn: { label: "USACO Guide — Graphs", url: "https://usaco.guide/silver/graph-traversal" } },
  { id: "dp", label: "Dynamic programming", domain: "algorithms", prereqs: ["sorting-search"], means: "Define states and transitions; turn recursion into tables.", learn: { label: "AtCoder DP contest", url: "https://atcoder.jp/contests/dp" } },
  { id: "greedy-math", label: "Greedy & math", domain: "algorithms", prereqs: ["dsa-core"], means: "Prove greedy choices; use modular arithmetic and number theory.", learn: { label: "CP-Algorithms — Algebra", url: "https://cp-algorithms.com/algebra/" } },

  // Frontend
  { id: "html-css", label: "HTML & CSS", domain: "frontend", prereqs: ["programming"], means: "Build responsive, semantic layouts with flexbox and grid.", learn: { label: "web.dev Learn CSS", url: "https://web.dev/learn/css" } },
  { id: "react", label: "React", domain: "frontend", prereqs: ["javascript", "html-css"], means: "Compose components, manage state and effects, fetch data.", learn: { label: "react.dev", url: "https://react.dev/learn" } },
  { id: "nextjs", label: "Next.js", domain: "frontend", prereqs: ["react", "typescript"], means: "Routing, server components, API routes and deployment.", learn: { label: "Next.js Learn", url: "https://nextjs.org/learn" } },
  { id: "ui-design", label: "UI & accessibility", domain: "frontend", prereqs: ["html-css"], means: "Design clear interfaces that work with a keyboard and screen reader.", learn: { label: "web.dev Accessibility", url: "https://web.dev/learn/accessibility" } },

  // Backend
  { id: "node", label: "Node.js", domain: "backend", prereqs: ["javascript"], means: "Build servers and CLIs; understand the event loop.", learn: { label: "Node.js Learn", url: "https://nodejs.org/en/learn" } },
  { id: "rest-apis", label: "REST APIs", domain: "backend", prereqs: ["programming"], means: "Design resources, status codes, validation and pagination.", learn: { label: "MDN HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP" } },
  { id: "sql", label: "SQL & databases", domain: "backend", prereqs: ["programming"], means: "Model tables, write joins and aggregates, add indexes.", learn: { label: "SQLBolt", url: "https://sqlbolt.com" } },
  { id: "auth-security", label: "Auth & security", domain: "backend", prereqs: ["rest-apis"], means: "Sessions, tokens, hashing and the OWASP Top 10.", learn: { label: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/" } },
  { id: "system-design", label: "System design", domain: "backend", prereqs: ["rest-apis", "sql"], means: "Reason about caching, queues, scaling and trade-offs.", learn: { label: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" } },

  // Data & ML
  { id: "statistics", label: "Statistics & probability", domain: "data", prereqs: [], means: "Distributions, hypothesis tests and confidence intervals.", learn: { label: "Seeing Theory", url: "https://seeing-theory.brown.edu" } },
  { id: "pandas", label: "Data wrangling", domain: "data", prereqs: ["python"], means: "Clean, join and reshape data with pandas and NumPy.", learn: { label: "Kaggle — Pandas", url: "https://www.kaggle.com/learn/pandas" } },
  { id: "data-viz", label: "Data visualisation", domain: "data", prereqs: ["pandas"], means: "Choose the right chart and tell a clear story with data.", learn: { label: "Kaggle — Data Visualization", url: "https://www.kaggle.com/learn/data-visualization" } },
  { id: "ml-fundamentals", label: "ML fundamentals", domain: "data", prereqs: ["pandas", "statistics"], means: "Train, validate and evaluate models; avoid leakage and overfitting.", learn: { label: "Kaggle — Intro to ML", url: "https://www.kaggle.com/learn/intro-to-machine-learning" } },
  { id: "deep-learning", label: "Deep learning", domain: "data", prereqs: ["ml-fundamentals"], means: "Build and train neural networks in PyTorch.", learn: { label: "fast.ai course", url: "https://course.fast.ai" } },
  { id: "llm-apps", label: "LLM apps & RAG", domain: "data", prereqs: ["ml-fundamentals", "rest-apis"], means: "Prompting, embeddings, retrieval and evaluating LLM output.", learn: { label: "Hugging Face course", url: "https://huggingface.co/learn" } },

  // Delivery
  { id: "testing", label: "Testing", domain: "delivery", prereqs: ["programming"], means: "Write unit and integration tests that catch real bugs.", learn: { label: "Testing Library docs", url: "https://testing-library.com/docs/" } },
  { id: "docker", label: "Docker & containers", domain: "delivery", prereqs: ["git"], means: "Containerise an app and run multi-service setups.", learn: { label: "Docker get started", url: "https://docs.docker.com/get-started/" } },
  { id: "ci-cd", label: "CI/CD", domain: "delivery", prereqs: ["git", "testing"], means: "Automate tests and deployments with GitHub Actions.", learn: { label: "GitHub Actions docs", url: "https://docs.github.com/en/actions" } },
  { id: "cloud-deploy", label: "Cloud & deployment", domain: "delivery", prereqs: ["docker"], means: "Deploy, configure and monitor an app in the cloud.", learn: { label: "Vercel docs", url: "https://vercel.com/docs" } },
];

export const SKILL_BY_ID: Record<string, Skill> = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
export const skillLabel = (id: string) => SKILL_BY_ID[id]?.label ?? id;

/** Every skill reachable backwards from `ids` (the skills themselves included). */
export function withPrereqs(ids: string[]): Set<string> {
  const out = new Set<string>();
  const visit = (id: string) => {
    if (out.has(id) || !SKILL_BY_ID[id]) return;
    out.add(id);
    SKILL_BY_ID[id].prereqs.forEach(visit);
  };
  ids.forEach(visit);
  return out;
}

/** Longest prerequisite chain below a skill: 0 for roots. Used for layout and ordering. */
const depthMemo = new Map<string, number>();
export function depth(id: string): number {
  if (depthMemo.has(id)) return depthMemo.get(id)!;
  const s = SKILL_BY_ID[id];
  const d = s && s.prereqs.length ? 1 + Math.max(...s.prereqs.map(depth)) : 0;
  depthMemo.set(id, d);
  return d;
}

/** Dependency-respecting order (prerequisites first, then by domain). */
export function topoOrder(ids: Iterable<string>): string[] {
  const order = DOMAINS.map((d) => d.id);
  return [...ids].sort((a, b) => depth(a) - depth(b) || order.indexOf(SKILL_BY_ID[a].domain) - order.indexOf(SKILL_BY_ID[b].domain));
}
