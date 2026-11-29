import "server-only";
import { ApiError, GoogleGenAI } from "@google/genai";
import { rankGeminiModels } from "./pickModel";

// Gemini JSON calls with model fallback — adapted from TheCipher's lib/server/llm.ts.
// The newest Flash model is tried first; on overload or quota errors the next one is used.

const DEFAULTS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
let ai: GoogleGenAI | null = null;
let candidates: Promise<string[]> | null = null;
const cooldown = new Map<string, number>();
let lastUsed: string | null = null;

export const hasGemini = () => Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
export const modelLabel = () => lastUsed ?? process.env.GEMINI_MODEL ?? "Gemini Flash";

function client() {
  return (ai ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "" }));
}

function models(): Promise<string[]> {
  candidates ??= (async () => {
    const configured = process.env.GEMINI_MODEL;
    let ranked: string[] = [];
    try {
      const names: string[] = [];
      const pager = await client().models.list({ config: { pageSize: 100 } });
      for await (const m of pager) {
        if (m.name && (!m.supportedActions || m.supportedActions.includes("generateContent"))) names.push(m.name);
        if (names.length > 300) break;
      }
      ranked = rankGeminiModels(names);
    } catch {
      /* fall back to defaults */
    }
    if (!ranked.length) ranked = DEFAULTS;
    return (configured ? [configured, ...ranked.filter((m) => m !== configured)] : ranked).slice(0, 4);
  })();
  return candidates;
}

export async function geminiJson(args: { system: string; user: string; schema: Record<string, unknown>; signal: AbortSignal }): Promise<string | null> {
  const list = await models();
  const now = Date.now();
  const order = [...list.filter((m) => (cooldown.get(m) ?? 0) <= now), ...list.filter((m) => (cooldown.get(m) ?? 0) > now)];
  let lastErr: unknown;
  for (const m of order) {
    try {
      const res = await client().models.generateContent({
        model: m,
        contents: [{ role: "user", parts: [{ text: args.user }] }],
        config: {
          systemInstruction: args.system,
          responseMimeType: "application/json",
          responseJsonSchema: args.schema,
          maxOutputTokens: 4096,
          abortSignal: args.signal,
          ...(/^gemini-2\.5-flash/.test(m) ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        },
      });
      lastUsed = m;
      return res.text ?? null;
    } catch (e) {
      lastErr = e;
      if (!(e instanceof ApiError)) throw e;
      if (e.status === 429) cooldown.set(m, Date.now() + 60_000);
      else if ([500, 503, 504].includes(e.status)) cooldown.set(m, Date.now() + 20_000);
      if ([400, 404, 429, 500, 503, 504].includes(e.status)) continue;
      throw e;
    }
  }
  throw lastErr;
}
