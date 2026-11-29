import { z } from "zod";
import { rulePlan } from "@/lib/plan";
import { PROJECT_BY_ID } from "@/lib/projects";
import { BodySchema, factSheet, RULES } from "@/lib/server/context";
import { geminiJson, hasGemini, modelLabel } from "@/lib/server/gemini";
import { checkAccess, rateLimit } from "@/lib/server/guard";

const schema = {
  type: "object",
  properties: {
    summary: { type: "string" },
    phases: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          weeks: { type: "integer" },
          focus: { type: "string" },
          skills: { type: "array", items: { type: "string" } },
          milestones: { type: "array", items: { type: "string" } },
          projectId: { type: "string" },
        },
        required: ["title", "weeks", "focus", "skills", "milestones"],
      },
    },
  },
  required: ["summary", "phases"],
};

const Out = z.object({
  summary: z.string().max(600),
  phases: z.array(z.object({ title: z.string().max(80), weeks: z.number().int().min(1).max(26), focus: z.string().max(400), skills: z.array(z.string()), milestones: z.array(z.string().max(200)).max(6), projectId: z.string().optional() })).min(1).max(5),
});

export async function POST(req: Request) {
  const denied = checkAccess(req) ?? rateLimit(req, "roadmap", 6);
  if (denied) return denied;
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const { roleId, evidence, hoursPerWeek } = parsed.data;
  const fallback = () => Response.json({ ...rulePlan(roleId, evidence, hoursPerWeek), source: "Rule-based planner" });
  if (!hasGemini()) return fallback();

  const { text, relevant } = factSheet(roleId, evidence);
  try {
    const raw = await geminiJson({
      system: RULES,
      user: `${text}\n\nThe student can study ${hoursPerWeek} hours per week.\nWrite a personalised roadmap of 3–4 phases that closes the open gaps in prerequisite order. Each phase: a short title, realistic weeks for ${hoursPerWeek} h/week, a one-sentence focus, the skill ids it covers, 2–4 concrete, checkable milestones, and optionally one projectId that practises those skills. The summary is two sentences addressed to the student.`,
      schema,
      signal: AbortSignal.timeout(30000),
    });
    const out = Out.parse(JSON.parse(raw ?? ""));
    const allowed = new Set(relevant);
    out.phases = out.phases.map((p) => ({ ...p, skills: p.skills.filter((s) => allowed.has(s)), projectId: p.projectId && PROJECT_BY_ID[p.projectId] ? p.projectId : undefined })).filter((p) => p.skills.length);
    if (!out.phases.length) return fallback();
    return Response.json({ ...out, source: `Gemini · ${modelLabel()}` });
  } catch {
    return fallback();
  }
}
