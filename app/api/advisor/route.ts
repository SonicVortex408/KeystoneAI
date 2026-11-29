import { z } from "zod";
import { ruleCards } from "@/lib/plan";
import { BodySchema, factSheet, RULES } from "@/lib/server/context";
import { geminiJson, hasGemini, modelLabel } from "@/lib/server/gemini";
import { checkAccess, rateLimit } from "@/lib/server/guard";

const schema = {
  type: "object",
  properties: {
    cards: {
      type: "array",
      items: {
        type: "object",
        properties: {
          kind: { type: "string", enum: ["next-step", "explain", "warning", "opportunity"] },
          title: { type: "string" },
          body: { type: "string" },
          skills: { type: "array", items: { type: "string" } },
        },
        required: ["kind", "title", "body", "skills"],
      },
    },
  },
  required: ["cards"],
};

const Out = z.object({ cards: z.array(z.object({ kind: z.enum(["next-step", "explain", "warning", "opportunity"]), title: z.string().max(120), body: z.string().max(700), skills: z.array(z.string()) })).min(1).max(5) });

export async function POST(req: Request) {
  const denied = checkAccess(req) ?? rateLimit(req, "advisor", 12);
  if (denied) return denied;
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const { roleId, evidence, question } = parsed.data;
  const fallback = (note?: string) => Response.json({ cards: ruleCards(roleId, evidence), source: "Rule-based advisor", note });
  if (!hasGemini()) return fallback(question ? "Add GEMINI_API_KEY on the server to ask free-form questions." : undefined);

  const { text, relevant } = factSheet(roleId, evidence);
  try {
    const raw = await geminiJson({
      system: RULES,
      user: `${text}\n\n${question ? `The student asks: "${question}"\nAnswer with 1–4 cards.` : "Give 3–4 cards: the single best next step, one explanation of an important gap, and any warning (e.g. self-reported skills)."} Each card has a kind, a short title, a body of at most 3 sentences, and the skill ids it concerns.`,
      schema,
      signal: AbortSignal.timeout(30000),
    });
    const out = Out.parse(JSON.parse(raw ?? ""));
    const allowed = new Set(relevant);
    return Response.json({ cards: out.cards.map((c) => ({ ...c, skills: c.skills.filter((s) => allowed.has(s)) })), source: `Gemini · ${modelLabel()}` });
  } catch {
    return fallback("The AI service didn't answer, so these cards come from the rule-based advisor.");
  }
}
