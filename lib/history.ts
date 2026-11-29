import { readiness, type EvidenceItem } from "./mastery.ts";
import type { Role } from "./roles.ts";

/** Readiness recomputed at the end of each of the last `weeks` weeks — real history, not decoration. */
export function readinessHistory(role: Role, evidence: EvidenceItem[], weeks = 10) {
  const out: { label: string; score: number; evidence: number }[] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const cutoff = Date.now() - w * 7 * 86_400_000;
    const upto = evidence.filter((e) => new Date(e.at).getTime() <= cutoff);
    const r = readiness(role, upto);
    const d = new Date(cutoff);
    out.push({ label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), score: r.score ?? 0, evidence: r.demonstrated });
  }
  return out;
}
