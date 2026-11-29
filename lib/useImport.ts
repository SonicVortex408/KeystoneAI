"use client";

import { useState } from "react";
import type { EvidenceItem } from "./mastery";
import { useStore } from "./store";
import { normalizeHandle } from "./infer";

export { normalizeHandle };

export type ImportState = { state: "idle" | "loading" | "done" | "error"; message?: string; count?: number };

/** Fetch evidence for a handle and replace that source's previous import. */
export function useImport(kind: "github" | "codeforces") {
  const [s, set] = useState<ImportState>({ state: "idle" });
  const replace = useStore((x) => x.replaceEvidence);
  async function run(handle: string) {
    handle = normalizeHandle(handle);
    if (!handle) return;
    set({ state: "loading" });
    try {
      const res = await fetch(`/api/${kind}?handle=${encodeURIComponent(handle)}`);
      const data = (await res.json()) as { error?: string; evidence?: EvidenceItem[]; repos?: number; solved?: number };
      if (!res.ok || !data.evidence) throw new Error(data.error ?? "Import failed.");
      replace(kind === "github" ? "gh:" : "cf:", data.evidence);
      set({ state: "done", count: data.evidence.length, message: kind === "github" ? `${data.repos} repositories read` : `${data.solved} problems solved` });
    } catch (e) {
      set({ state: "error", message: (e as Error).message });
    }
  }
  return [s, run] as const;
}
