// Project Bloom: projects that close specific gaps. Shape adapted from CuteCode's
// data/projects.ts (skill map + build path). Each step names the skills it exercises.

export type BuildStep = { id: string; title: string; detail: string; skills: string[] };
export type Project = {
  id: string;
  name: string;
  pitch: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  hours: number;
  skills: string[];
  stack: string[];
  steps: BuildStep[];
};

export const PROJECTS: Project[] = [
  {
    id: "portfolio",
    name: "Typed portfolio with a live project feed",
    pitch: "A Next.js portfolio that pulls your GitHub projects through an API route and scores 100 on accessibility.",
    difficulty: "Beginner",
    hours: 12,
    skills: ["html-css", "react", "typescript", "nextjs", "ui-design"],
    stack: ["Next.js", "TypeScript", "Tailwind"],
    steps: [
      { id: "layout", title: "Semantic, responsive layout", detail: "Header, project grid and contact section with CSS grid. No layout shift on mobile.", skills: ["html-css"] },
      { id: "components", title: "Typed components", detail: "A ProjectCard with typed props and a filter by language.", skills: ["react", "typescript"] },
      { id: "api", title: "API route for GitHub data", detail: "Fetch your repos server-side and cache the response for an hour.", skills: ["nextjs"] },
      { id: "a11y", title: "Accessibility pass", detail: "Keyboard focus states, alt text, contrast. Run Lighthouse and fix what it finds.", skills: ["ui-design"] },
    ],
  },
  {
    id: "notes-api",
    name: "Notes API with auth and tests",
    pitch: "A REST API with sign-up, hashed passwords, JWT sessions, Postgres and an integration test suite.",
    difficulty: "Intermediate",
    hours: 18,
    skills: ["node", "rest-apis", "sql", "auth-security", "testing"],
    stack: ["Node", "Express", "PostgreSQL", "Vitest"],
    steps: [
      { id: "schema", title: "Design the schema", detail: "Users and notes tables with foreign keys and an index on owner.", skills: ["sql"] },
      { id: "crud", title: "CRUD endpoints", detail: "Resource routes with validation, pagination and correct status codes.", skills: ["node", "rest-apis"] },
      { id: "auth", title: "Authentication", detail: "bcrypt-hashed passwords, short-lived tokens, and owner-only access.", skills: ["auth-security"] },
      { id: "tests", title: "Integration tests", detail: "Test every route against a throwaway database, including the 401 and 404 paths.", skills: ["testing"] },
    ],
  },
  {
    id: "shipit",
    name: "Containerised full-stack task board",
    pitch: "React front end, Node API and Postgres in Docker Compose, deployed by a CI pipeline on every push.",
    difficulty: "Advanced",
    hours: 28,
    skills: ["react", "node", "sql", "docker", "ci-cd", "cloud-deploy"],
    stack: ["React", "Node", "Docker", "GitHub Actions"],
    steps: [
      { id: "app", title: "Board UI and API", detail: "Drag-and-drop columns backed by a REST API.", skills: ["react", "node"] },
      { id: "db", title: "Persistence", detail: "Store boards and cards in Postgres with migrations.", skills: ["sql"] },
      { id: "docker", title: "Compose it", detail: "One docker compose up runs web, api and db.", skills: ["docker"] },
      { id: "ci", title: "CI/CD", detail: "Run tests on pull requests; deploy main automatically.", skills: ["ci-cd", "cloud-deploy"] },
    ],
  },
  {
    id: "placement",
    name: "Campus placement predictor",
    pitch: "Clean a public placement dataset, build an interpretable model and explain which factors matter.",
    difficulty: "Beginner",
    hours: 14,
    skills: ["python", "pandas", "statistics", "ml-fundamentals", "data-viz"],
    stack: ["Python", "pandas", "scikit-learn", "matplotlib"],
    steps: [
      { id: "eda", title: "Explore and clean", detail: "Handle missing values and outliers; document every decision.", skills: ["pandas"] },
      { id: "stats", title: "Test a hypothesis", detail: "Does internship experience change placement odds? Run the test and state the interval.", skills: ["statistics"] },
      { id: "model", title: "Baseline and model", detail: "Logistic regression vs a tree model with proper cross-validation.", skills: ["ml-fundamentals"] },
      { id: "story", title: "Explain it", detail: "Three charts a non-technical reader understands.", skills: ["data-viz"] },
    ],
  },
  {
    id: "study-rag",
    name: "Syllabus-aware study assistant",
    pitch: "Upload course notes; ask questions and get answers that cite the page they came from.",
    difficulty: "Intermediate",
    hours: 20,
    skills: ["python", "llm-apps", "rest-apis", "ml-fundamentals"],
    stack: ["Python", "FastAPI", "Embeddings", "Gemini"],
    steps: [
      { id: "ingest", title: "Chunk and embed", detail: "Split PDFs into passages and store their embeddings.", skills: ["python", "llm-apps"] },
      { id: "retrieve", title: "Retrieve and cite", detail: "Top-k search plus an answer that quotes its sources.", skills: ["llm-apps"] },
      { id: "api", title: "Serve it", detail: "A FastAPI endpoint with input validation and rate limits.", skills: ["rest-apis"] },
      { id: "eval", title: "Evaluate", detail: "Build a 30-question test set and measure answer accuracy.", skills: ["ml-fundamentals"] },
    ],
  },
  {
    id: "algo-viz",
    name: "Algorithm visualiser",
    pitch: "Step through BFS, Dijkstra and binary search on your own inputs, with complexity shown live.",
    difficulty: "Intermediate",
    hours: 16,
    skills: ["javascript", "react", "dsa-core", "sorting-search", "trees-graphs"],
    stack: ["React", "TypeScript", "SVG"],
    steps: [
      { id: "arrays", title: "Sorting and searching", detail: "Animate merge sort and binary search with step controls.", skills: ["sorting-search", "javascript"] },
      { id: "graphs", title: "Graph traversals", detail: "BFS and DFS on a grid you draw.", skills: ["trees-graphs"] },
      { id: "ui", title: "Controls", detail: "Speed, step and input editor as React components.", skills: ["react"] },
      { id: "complexity", title: "Complexity panel", detail: "Count operations and compare them to Big-O.", skills: ["dsa-core"] },
    ],
  },
  {
    id: "sales-insights",
    name: "Retail sales insights report",
    pitch: "Answer five business questions on a public retail dataset with SQL and a short visual report.",
    difficulty: "Beginner",
    hours: 10,
    skills: ["sql", "pandas", "statistics", "data-viz"],
    stack: ["SQL", "Python", "Plotly"],
    steps: [
      { id: "load", title: "Model the data", detail: "Load the CSVs into SQLite with sensible types and keys.", skills: ["sql"] },
      { id: "queries", title: "Five questions", detail: "Window functions for running totals and cohort retention.", skills: ["sql", "pandas"] },
      { id: "test", title: "Is it significant?", detail: "Check whether a promotion really moved sales.", skills: ["statistics"] },
      { id: "report", title: "Report", detail: "A one-page dashboard with three charts and a recommendation.", skills: ["data-viz"] },
    ],
  },
];

export const PROJECT_BY_ID: Record<string, Project> = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

/** How many of a role's open gaps a project closes, weighted by gap importance. */
export function projectFit(p: Project, gapWeights: Map<string, number>) {
  const closes = p.skills.filter((s) => gapWeights.has(s));
  return { closes, score: closes.reduce((n, s) => n + (gapWeights.get(s) ?? 0), 0) };
}
