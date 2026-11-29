import type { EvidenceItem, Source } from "./mastery.ts";

// A clearly-labelled sample profile so the product can be explored without connecting accounts.
// Every item is marked demo in the UI.

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
let n = 0;
const ev = (skillId: string, source: Source, strength: 1 | 2 | 3, label: string, d: number, detail?: string): EvidenceItem => ({
  id: `demo:${n++}`,
  skillId,
  source,
  strength,
  label,
  detail,
  at: daysAgo(d),
});

export const DEMO_NAME = "Aanya";
export const DEMO_ROLE = "fullstack";

export const DEMO_EVIDENCE: EvidenceItem[] = [
  ev("programming", "github", 3, "14 original repositories", 70),
  ev("git", "github", 3, "Maintains 14 repositories", 70),
  ev("javascript", "github", 3, "Used in 9 repos", 66, "campus-events, expense-split, dsa-tracker +6 more"),
  ev("html-css", "github", 3, "Used in 8 repos", 64, "portfolio-v2, campus-events +6 more"),
  ev("react", "github", 2, "Used in 4 repos", 60, "campus-events, expense-split, quiz-app, portfolio-v2"),
  ev("typescript", "github", 1, "Used in 1 repo", 55, "expense-split"),
  ev("python", "github", 2, "Used in 3 repos", 52, "attendance-bot, cgpa-calc, scraper"),
  ev("dsa-core", "codeforces", 3, "21 accepted solves", 48, "Tagged problems solved on Codeforces (pupil, rating 1287)."),
  ev("sorting-search", "codeforces", 2, "8 accepted solves", 45),
  ev("greedy-math", "codeforces", 2, "11 accepted solves", 44),
  ev("java-cpp", "codeforces", 3, "63 accepted submissions", 44, "Submitted in C++ on Codeforces."),
  ev("javascript", "assessment", 2, "Passed JavaScript check", 38, "3 of 3 correct first try."),
  ev("react", "assessment", 2, "Passed React check", 30, "3 of 3 correct first try."),
  ev("node", "github", 1, "Used in 1 repo", 26, "expense-split"),
  ev("rest-apis", "github", 1, "Used in 2 repos", 22, "expense-split, attendance-bot"),
  ev("sql", "self", 1, "Self-reported", 20, "Says: comfortable with basic queries."),
  ev("dsa-core", "assessment", 2, "Passed arrays & hashing check", 16, "3 of 3 correct first try."),
  ev("html-css", "project", 1, "Portfolio · semantic, responsive layout", 12),
  ev("typescript", "project", 1, "Portfolio · typed components", 8),
  ev("react", "project", 1, "Portfolio · typed components", 8),
  ev("docker", "self", 1, "Self-reported", 5, "Says: followed a tutorial once."),
];
