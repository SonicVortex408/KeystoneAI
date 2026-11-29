// Evidence-based mastery, adapted from TheCipher's lib/mastery.ts.
// Nothing here is awarded for clicking or self-rating: a status comes from recorded
// evidence, and a readiness score is withheld until there is enough of it.

import { ROLE_BY_ID, roleSkills, TIER_WEIGHT, type Role, type Tier } from "./roles.ts";
import { SKILL_BY_ID, SKILLS, topoOrder, withPrereqs } from "./skills.ts";

export type Source = "github" | "codeforces" | "assessment" | "project" | "self";
export const SOURCE_LABEL: Record<Source, string> = {
  github: "GitHub",
  codeforces: "Codeforces",
  assessment: "Skill check",
  project: "Project",
  self: "Self-reported",
};

export type EvidenceItem = {
  id: string;
  skillId: string;
  source: Source;
  /** 1 = a signal, 2 = solid, 3 = strong. */
  strength: 1 | 2 | 3;
  label: string;
  detail?: string;
  url?: string;
  at: string;
};

export type Status = "not-started" | "introduced" | "practising" | "proficient" | "mastered";
export const STATUS_ORDER: Status[] = ["not-started", "introduced", "practising", "proficient", "mastered"];
export const STATUS_LABEL: Record<Status, string> = {
  "not-started": "Not started",
  introduced: "Introduced",
  practising: "Practising",
  proficient: "Proficient",
  mastered: "Mastered",
};
export const atLeast = (s: Status, min: Status) => STATUS_ORDER.indexOf(s) >= STATUS_ORDER.indexOf(min);

export type SkillState = {
  id: string;
  status: Status;
  /** Sum of demonstrated (non-self) strength. */
  weight: number;
  sources: Source[];
  selfOnly: boolean;
  items: EvidenceItem[];
  basis: string;
};

/** Thresholds, stated once so the UI can explain them. */
export const RULES = {
  practising: 1,
  proficient: 3,
  mastered: 6,
  masteredSources: 2,
  minEvidenceForScore: 3,
};

export function skillState(id: string, evidence: EvidenceItem[]): SkillState {
  const items = evidence.filter((e) => e.skillId === id);
  const shown = items.filter((e) => e.source !== "self");
  const weight = shown.reduce((s, e) => s + e.strength, 0);
  const sources = [...new Set(shown.map((e) => e.source))];
  let status: Status = "not-started";
  if (items.length) status = "introduced";
  if (weight >= RULES.practising) status = "practising";
  if (weight >= RULES.proficient) status = "proficient";
  // Mastery needs independent confirmation: two different kinds of evidence.
  if (weight >= RULES.mastered && sources.length >= RULES.masteredSources) status = "mastered";
  const selfOnly = items.length > 0 && shown.length === 0;
  const basis = selfOnly
    ? "Self-reported only — add a repo, a solve or a skill check to demonstrate it."
    : shown.length
      ? `${shown.length} piece${shown.length === 1 ? "" : "s"} of evidence from ${sources.map((s) => SOURCE_LABEL[s]).join(" + ")}.`
      : "No evidence yet.";
  return { id, status, weight, sources, selfOnly, items, basis };
}

export function allStates(evidence: EvidenceItem[]): Record<string, SkillState> {
  return Object.fromEntries(SKILLS.map((s) => [s.id, skillState(s.id, evidence)]));
}

const CREDIT: Record<Status, number> = { "not-started": 0, introduced: 0.1, practising: 0.4, proficient: 0.8, mastered: 1 };

export type Readiness = {
  /** 0–100, or null when there isn't enough evidence to say anything honest. */
  score: number | null;
  demonstrated: number;
  byTier: Record<Tier, { done: number; total: number }>;
  basis: string;
};

export function readiness(role: Role, evidence: EvidenceItem[], states = allStates(evidence)): Readiness {
  const req = roleSkills(role);
  let got = 0;
  let total = 0;
  const byTier = { core: { done: 0, total: 0 }, recommended: { done: 0, total: 0 }, strengthening: { done: 0, total: 0 } } as Readiness["byTier"];
  for (const { id, tier } of req) {
    const st = states[id];
    got += TIER_WEIGHT[tier] * CREDIT[st.status];
    total += TIER_WEIGHT[tier];
    byTier[tier].total++;
    if (atLeast(st.status, "proficient")) byTier[tier].done++;
  }
  const demonstrated = evidence.filter((e) => e.source !== "self").length;
  const enough = demonstrated >= RULES.minEvidenceForScore;
  return {
    score: enough ? Math.round((got / total) * 100) : null,
    demonstrated,
    byTier,
    basis: enough
      ? `Weighted by tier (core ×3, recommended ×2, strengthening ×1) from ${demonstrated} pieces of demonstrated evidence.`
      : `Needs at least ${RULES.minEvidenceForScore} pieces of demonstrated evidence — you have ${demonstrated}.`,
  };
}

export type Gap = {
  id: string;
  tier: Tier;
  status: Status;
  /** Prerequisites that are not yet at least practising. */
  blockedBy: string[];
};

/** Role skills below proficient, plus the prerequisites they depend on, in learning order. */
export function gaps(role: Role, states: Record<string, SkillState>): Gap[] {
  const tierOf = new Map(roleSkills(role).map((r) => [r.id, r.tier] as const));
  const ids = [...withPrereqs([...tierOf.keys()])];
  const missing = ids.filter((id) => !atLeast(states[id].status, "proficient"));
  return topoOrder(missing).map((id) => ({
    id,
    tier: tierOf.get(id) ?? "strengthening",
    status: states[id].status,
    blockedBy: SKILL_BY_ID[id].prereqs.filter((p) => !atLeast(states[p].status, "practising")),
  }));
}

export type NextAction = { skillId: string; tier: Tier; reason: string };

/** One recommendation: the most important gap you can start today. */
export function nextAction(role: Role, states: Record<string, SkillState>): NextAction | null {
  const g = gaps(role, states);
  const rank: Tier[] = ["core", "recommended", "strengthening"];
  const ready = g.filter((x) => x.blockedBy.length === 0);
  ready.sort((a, b) => rank.indexOf(a.tier) - rank.indexOf(b.tier) || STATUS_ORDER.indexOf(b.status) - STATUS_ORDER.indexOf(a.status));
  const pick = ready[0];
  if (!pick) return null;
  const s = states[pick.id];
  const reason =
    s.status === "practising"
      ? `You're already practising this — ${RULES.proficient - s.weight} more point${RULES.proficient - s.weight === 1 ? "" : "s"} of evidence makes it proficient.`
      : s.selfOnly
        ? "You've said you know this. Demonstrate it so it counts."
        : `A ${pick.tier} skill for ${role.title}, and every prerequisite is in place.`;
  return { skillId: pick.id, tier: pick.tier, reason };
}

export function summary(roleId: string, evidence: EvidenceItem[]) {
  const role = ROLE_BY_ID[roleId];
  const states = allStates(evidence);
  const req = roleSkills(role);
  const counts = { mastered: 0, developing: 0, missing: 0 };
  for (const { id } of req) {
    const s = states[id].status;
    if (atLeast(s, "proficient")) counts.mastered++;
    else if (atLeast(s, "introduced")) counts.developing++;
    else counts.missing++;
  }
  return { role, states, counts, readiness: readiness(role, evidence, states), gaps: gaps(role, states), next: nextAction(role, states) };
}
