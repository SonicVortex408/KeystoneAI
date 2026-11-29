// Target roles. Tiers follow CuteCode's University Explorer gap analysis
// (mandatory / recommended / strengthening), renamed for careers.

export type Tier = "core" | "recommended" | "strengthening";
export const TIER_LABEL: Record<Tier, string> = { core: "Core", recommended: "Recommended", strengthening: "Strengthening" };
export const TIER_WEIGHT: Record<Tier, number> = { core: 3, recommended: 2, strengthening: 1 };

export type Role = {
  id: string;
  title: string;
  summary: string;
  skills: Record<Tier, string[]>;
  /** Internshala category for live listings. */
  internshala: string;
};

export const ROLES: Role[] = [
  {
    id: "frontend",
    title: "Frontend Engineer",
    summary: "Builds the interfaces people use: fast, accessible and well-typed web apps.",
    skills: {
      core: ["javascript", "typescript", "html-css", "react", "git"],
      recommended: ["nextjs", "ui-design", "testing", "rest-apis"],
      strengthening: ["dsa-core", "ci-cd"],
    },
    internshala: "https://internshala.com/internships/front-end-development-internship/",
  },
  {
    id: "backend",
    title: "Backend Engineer",
    summary: "Designs the APIs, data models and services behind a product.",
    skills: {
      core: ["programming", "node", "rest-apis", "sql", "git"],
      recommended: ["auth-security", "docker", "testing", "system-design"],
      strengthening: ["dsa-core", "cloud-deploy", "ci-cd"],
    },
    internshala: "https://internshala.com/internships/backend-development-internship/",
  },
  {
    id: "fullstack",
    title: "Full-Stack Developer",
    summary: "Ships complete features, from database to deployed interface.",
    skills: {
      core: ["typescript", "react", "node", "rest-apis", "sql", "git"],
      recommended: ["nextjs", "auth-security", "docker", "testing"],
      strengthening: ["system-design", "ci-cd", "dsa-core"],
    },
    internshala: "https://internshala.com/internships/full-stack-development-internship/",
  },
  {
    id: "ml",
    title: "Machine Learning Engineer",
    summary: "Turns data into models that are trained, evaluated and shipped.",
    skills: {
      core: ["python", "pandas", "statistics", "ml-fundamentals", "git"],
      recommended: ["deep-learning", "sql", "data-viz", "llm-apps"],
      strengthening: ["docker", "dsa-core", "rest-apis"],
    },
    internshala: "https://internshala.com/internships/machine-learning-internship/",
  },
  {
    id: "ai-apps",
    title: "AI Application Engineer",
    summary: "Builds products on top of language models: retrieval, agents and evaluation.",
    skills: {
      core: ["python", "rest-apis", "llm-apps", "ml-fundamentals", "git"],
      recommended: ["typescript", "react", "sql", "docker"],
      strengthening: ["deep-learning", "cloud-deploy", "testing"],
    },
    internshala: "https://internshala.com/internships/artificial-intelligence-ai-internship/",
  },
  {
    id: "sde",
    title: "Software Engineer (SDE)",
    summary: "Solves problems with strong fundamentals — the classic product-company track.",
    skills: {
      core: ["java-cpp", "dsa-core", "sorting-search", "trees-graphs", "git"],
      recommended: ["dp", "greedy-math", "sql", "system-design"],
      strengthening: ["testing", "rest-apis"],
    },
    internshala: "https://internshala.com/internships/software-development-internship/",
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    summary: "Answers business questions with SQL, statistics and clear visuals.",
    skills: {
      core: ["sql", "python", "pandas", "statistics", "data-viz"],
      recommended: ["ml-fundamentals", "git"],
      strengthening: ["testing"],
    },
    internshala: "https://internshala.com/internships/data-science-internship/",
  },
];

export const ROLE_BY_ID: Record<string, Role> = Object.fromEntries(ROLES.map((r) => [r.id, r]));

export function roleSkills(role: Role): { id: string; tier: Tier }[] {
  return (Object.keys(role.skills) as Tier[]).flatMap((tier) => role.skills[tier].map((id) => ({ id, tier })));
}
