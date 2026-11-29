// Pure helpers (no SDK imports) so they can be unit-tested.

const version = (id: string, re: RegExp) => Number(id.match(re)?.[1] ?? 0);

/**
 * Order the Gemini models this key can use, best first, for mentor chat:
 * newest stable Flash, then the flash-latest alias, then stable Flash-Lite, then
 * any other Flash (previews). Flash models are the ones on Google's free tier.
 * Later entries are fallbacks when a model is overloaded or out of quota.
 */
export function rankGeminiModels(names: string[]): string[] {
  const ids = [...new Set(names.map((n) => n.replace(/^models\//, "")))];
  const flash = /^gemini-(\d+(?:\.\d+)?)-flash$/;
  const lite = /^gemini-(\d+(?:\.\d+)?)-flash-lite$/;
  const stable = ids.filter((id) => flash.test(id)).sort((a, b) => version(b, flash) - version(a, flash));
  const latest: string[] = ids.filter((id) => id === "gemini-flash-latest");
  const lites = ids.filter((id) => lite.test(id)).sort((a, b) => version(b, lite) - version(a, lite));
  const other = ids.filter((id) => /^gemini-.*flash/.test(id) && !/tts|image|live|audio|embed|thinking|exp/.test(id) && !stable.includes(id) && !latest.includes(id) && !lites.includes(id));
  return [...stable, ...latest, ...lites, ...other];
}

export function pickGeminiModel(names: string[]): string | null {
  return rankGeminiModels(names)[0] ?? null;
}
