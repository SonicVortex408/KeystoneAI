import "server-only";
import { z } from "zod";
import { summary, STATUS_LABEL } from "@/lib/mastery";
import { PROJECTS } from "@/lib/projects";
import { ROLE_BY_ID } from "@/lib/roles";
import { SKILL_BY_ID, withPrereqs } from "@/lib/skills";

export const EvidenceSchema = z.object({
  id: z.string().max(120),
  skillId: z.string().refine((s) => s in SKILL_BY_ID),
  source: z.enum(["github", "codeforces", "assessment", "project", "self"]),
  strength: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  label: z.string().max(200),
  detail: z.string().max(400).optional(),
  url: z.string().max(400).optional(),
  at: z.string().max(40),
});

export const BodySchema = z.object({
  roleId: z.string().refine((r) => r in ROLE_BY_ID, "Unknown role"),
  evidence: z.array(EvidenceSchema).max(400),
  hoursPerWeek: z.number().min(1).max(60).default(8),
  question: z.string().max(600).optional(),
});

/** The facts the model is allowed to reason over. It never sets a status itself. */
export function factSheet(roleId: string, evidence: z.infer<typeof EvidenceSchema>[]) {
  const s = summary(roleId, evidence);
  const relevant = [...withPrereqs(Object.values(s.role.skills).flat())];
  return {
    s,
    relevant,
    text: [
      `Target role: ${s.role.title} — ${s.role.summary}`,
      `Readiness: ${s.readiness.score === null ? "not enough evidence yet" : `${s.readiness.score}/100`} (${s.readiness.basis})`,
      "",
      "Skill statuses (computed from evidence; do not change them):",
      ...relevant.map((id) => {
        const st = s.states[id];
        const tier = (Object.entries(s.role.skills).find(([, ids]) => ids.includes(id))?.[0]) ?? "prerequisite";
        return `- ${id} | ${SKILL_BY_ID[id].label} | ${tier} | ${STATUS_LABEL[st.status]}${st.selfOnly ? " (self-reported only)" : ""} | prereqs: ${SKILL_BY_ID[id].prereqs.join(", ") || "none"}`;
      }),
      "",
      `Open gaps in learning order: ${s.gaps.map((g) => g.id).join(", ") || "none"}`,
      "",
      "Projects you may recommend (id: name — skills):",
      ...PROJECTS.map((p) => `- ${p.id}: ${p.name} — ${p.skills.join(", ")}`),
    ].join("\n"),
  };
}

export const RULES = `You are Keystone, a precise and encouraging career advisor for students.
Rules:
- Skill statuses come from evidence and are facts. Never claim the student has a skill the sheet does not show, and never invent scores or percentages.
- Only reference skill ids and project ids that appear in the fact sheet.
- Respect prerequisites: never schedule a skill before its prerequisites.
- Be concrete and brief. Plain language, no hype, no emojis.`;
