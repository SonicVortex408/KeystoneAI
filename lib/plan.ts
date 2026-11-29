// Rule-based roadmap and advice. Used directly when no AI key is configured, and as the
// guard-rail for AI output: the model may only reference skills and projects that exist here.

import { CHECK_BY_SKILL } from "./assessments.ts";
import { TIER_WEIGHT } from "./roles.ts";
import { summary, STATUS_LABEL, type EvidenceItem } from "./mastery.ts";
import { PROJECTS, projectFit } from "./projects.ts";
import { skillLabel } from "./skills.ts";

export type Phase = { title: string; weeks: number; focus: string; skills: string[]; milestones: string[]; projectId?: string };
export type Plan = { summary: string; phases: Phase[] };
export type Card = { kind: "next-step" | "explain" | "warning" | "opportunity"; title: string; body: string; skills: string[] };

const HOURS = { "not-started": 12, introduced: 10, practising: 6, proficient: 0, mastered: 0 } as const;
const PHASE_NAMES = ["Lay the foundation", "Build the core", "Prove it in a project", "Stand out"];

export function rulePlan(roleId: string, evidence: EvidenceItem[], hoursPerWeek: number): Plan {
  const s = summary(roleId, evidence);
  const open = s.gaps;
  const size = Math.max(2, Math.ceil(open.length / 4));
  const phases: Phase[] = [];
  for (let i = 0; i < open.length && phases.length < 4; i += size) {
    const chunk = open.slice(i, i + size);
    const skills = chunk.map((g) => g.id);
    const hours = chunk.reduce((n, g) => n + HOURS[g.status], 0);
    const weights = new Map(chunk.map((g) => [g.id, TIER_WEIGHT[g.tier]]));
    const project = [...PROJECTS].map((p) => ({ p, f: projectFit(p, weights) })).sort((a, b) => b.f.score - a.f.score)[0];
    const milestones = [
      ...skills.filter((id) => CHECK_BY_SKILL[id]).slice(0, 2).map((id) => `Pass the ${skillLabel(id)} skill check`),
      ...(project?.f.score ? [`Ship "${project.p.name}" steps covering ${project.f.closes.map(skillLabel).join(", ")}`] : []),
    ];
    phases.push({
      title: PHASE_NAMES[phases.length],
      weeks: Math.max(1, Math.round(hours / Math.max(2, hoursPerWeek))),
      focus: chunk.map((g) => `${skillLabel(g.id)} (${g.tier}, ${STATUS_LABEL[g.status].toLowerCase()})`).join(" · "),
      skills,
      milestones: milestones.length ? milestones : skills.map((id) => `Add evidence for ${skillLabel(id)}`),
      projectId: project?.f.score ? project.p.id : undefined,
    });
  }
  const total = phases.reduce((n, p) => n + p.weeks, 0);
  return {
    summary: open.length
      ? `${open.length} skills stand between you and ${s.role.title}. At ${hoursPerWeek} h/week that's about ${total} weeks, ordered so every prerequisite comes first.`
      : `Every ${s.role.title} skill is proficient or better. Focus on opportunities and depth.`,
    phases,
  };
}

export function ruleCards(roleId: string, evidence: EvidenceItem[]): Card[] {
  const s = summary(roleId, evidence);
  const cards: Card[] = [];
  if (s.next) cards.push({ kind: "next-step", title: `Next: ${skillLabel(s.next.skillId)}`, body: s.next.reason, skills: [s.next.skillId] });
  const blocked = s.gaps.find((g) => g.tier === "core" && g.blockedBy.length);
  if (blocked)
    cards.push({ kind: "explain", title: `Why ${skillLabel(blocked.id)} has to wait`, body: `It builds on ${blocked.blockedBy.map(skillLabel).join(" and ")}. Learning those first makes it faster, not slower.`, skills: [blocked.id, ...blocked.blockedBy] });
  const claimed = Object.values(s.states).filter((x) => x.selfOnly);
  if (claimed.length)
    cards.push({ kind: "warning", title: `${claimed.length} skill${claimed.length === 1 ? " is" : "s are"} self-reported only`, body: `${claimed.map((c) => skillLabel(c.id)).join(", ")} won't count toward readiness until there's evidence: a repo, a solve, a skill check or a project step.`, skills: claimed.map((c) => c.id) });
  if (s.readiness.score === null)
    cards.push({ kind: "explain", title: "Why there's no readiness score yet", body: s.readiness.basis, skills: [] });
  return cards;
}
