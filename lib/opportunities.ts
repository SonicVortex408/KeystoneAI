import { atLeast, type SkillState } from "./mastery.ts";

// Opportunity Intelligence. Programmes are real and were researched for CuteCode on
// 29 Oct 2026 (data/indiaOpportunities.ts); dates are only given where sources agreed.
// Always confirm on the official page before applying.

export type OppKind = "Open source" | "Research internship" | "Fellowship" | "Internship listings";
export type Opportunity = {
  id: string;
  title: string;
  org: string;
  kind: OppKind;
  deadline?: string;
  timing: string;
  what: string;
  url: string;
  /** Skills a strong applicant can show. */
  skills: string[];
  /** Roles it fits best. */
  roles: string[];
};

export const CHECKED_ON = "2026-10-29";

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "gsoc",
    title: "Google Summer of Code 2027",
    org: "Google",
    kind: "Open source",
    timing: "In 2026, contributor applications ran 18 March – 2 April. Talk to organisations now.",
    what: "A paid, mentored summer project with an open-source organisation.",
    url: "https://summerofcode.withgoogle.com",
    skills: ["git", "programming", "testing", "typescript", "python"],
    roles: ["frontend", "backend", "fullstack", "ml", "ai-apps", "sde"],
  },
  {
    id: "lfx",
    title: "LFX Mentorship",
    org: "The Linux Foundation",
    kind: "Open source",
    timing: "Runs several terms a year — check the site for the next window.",
    what: "Paid, mentored contributions to cloud-native and infrastructure projects.",
    url: "https://lfx.linuxfoundation.org/tools/mentorship/",
    skills: ["git", "docker", "ci-cd", "cloud-deploy", "testing"],
    roles: ["backend", "fullstack", "sde"],
  },
  {
    id: "srfp",
    title: "Summer Research Fellowship Programme 2027",
    org: "Indian Academy of Sciences · INSA · NASI",
    kind: "Research internship",
    deadline: "2026-11-30",
    timing: "Applications for summer 2027 close on 30 November 2026.",
    what: "Two months of research with a scientist at an Indian institution, with a stipend and travel support.",
    url: "https://www.ias.ac.in",
    skills: ["python", "statistics", "pandas", "ml-fundamentals"],
    roles: ["ml", "data-analyst", "ai-apps"],
  },
  {
    id: "daad-wise",
    title: "DAAD WISE — Working Internships in Science and Engineering",
    org: "DAAD (Germany)",
    kind: "Research internship",
    timing: "The 2027 call closes in November 2026 — sources disagree on the exact date, so check DAAD India today.",
    what: "A funded summer research internship at a German university or research institute.",
    url: "https://www.daad.in",
    skills: ["programming", "python", "ml-fundamentals", "statistics", "dsa-core"],
    roles: ["ml", "sde", "ai-apps"],
  },
  {
    id: "mitacs",
    title: "Mitacs Globalink Research Internship",
    org: "Mitacs (Canada) with AICTE",
    kind: "Research internship",
    timing: "The summer 2027 round closed on 16 September 2026; the next call usually opens mid-year.",
    what: "A 12-week funded research internship at a Canadian university.",
    url: "https://www.mitacs.ca/globalink/",
    skills: ["programming", "python", "ml-fundamentals", "deep-learning"],
    roles: ["ml", "ai-apps", "sde"],
  },
  {
    id: "surge",
    title: "SURGE — Undergraduate research at IIT Kanpur",
    org: "IIT Kanpur",
    kind: "Research internship",
    timing: "Last cycle registered 2–22 February 2026 for May–July. Watch for the 2027 call around February.",
    what: "A summer research internship with IIT Kanpur faculty.",
    url: "https://surge.iitk.ac.in",
    skills: ["programming", "dsa-core", "python", "statistics"],
    roles: ["sde", "ml", "data-analyst"],
  },
  {
    id: "spark",
    title: "SPARK — Summer internship at IIT Roorkee",
    org: "IIT Roorkee",
    kind: "Research internship",
    timing: "The last cycle closed on 8 March 2026; the next is expected around the same time in 2027.",
    what: "A paid summer research internship across departments.",
    url: "https://spark.iitr.ac.in",
    skills: ["programming", "dsa-core", "ml-fundamentals"],
    roles: ["sde", "ml"],
  },
];

/** Live listing searches per role (Internshala categories, from CuteCode's gig boards). */
export const LISTING_NOTE = "Live listings open on Internshala, filtered to your target role.";


/** Share of an opportunity's skills you can demonstrate: proficient counts fully, practising half. */
export function match(o: Opportunity, states: Record<string, SkillState>, roleId: string) {
  const have = o.skills.filter((s) => atLeast(states[s].status, "proficient"));
  const partial = o.skills.filter((s) => states[s].status === "practising");
  const missing = o.skills.filter((s) => !have.includes(s) && !partial.includes(s));
  const score = Math.round(((have.length + partial.length * 0.5) / o.skills.length) * 100);
  const deadline = o.deadline ? Math.ceil((new Date(o.deadline).getTime() - Date.now()) / 86_400_000) : null;
  return { score, have, partial, missing, fitsRole: o.roles.includes(roleId), daysLeft: deadline };
}
