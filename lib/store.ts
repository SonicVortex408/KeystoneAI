"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_EVIDENCE, DEMO_NAME, DEMO_ROLE } from "./demo";
import type { EvidenceItem } from "./mastery";

export type Roadmap = {
  summary: string;
  phases: { title: string; weeks: number; focus: string; skills: string[]; milestones: string[]; projectId?: string }[];
  source: string;
  at: string;
  roleId: string;
};

type State = {
  name: string;
  roleId: string | null;
  github: string;
  codeforces: string;
  demo: boolean;
  evidence: EvidenceItem[];
  /** projectId → completed step ids */
  steps: Record<string, string[]>;
  roadmap: Roadmap | null;
  saved: string[];
  hoursPerWeek: number;
  setName(n: string): void;
  setRole(id: string): void;
  setHandles(h: { github?: string; codeforces?: string }): void;
  /** Replace all evidence from one source prefix (e.g. a fresh GitHub import). */
  replaceEvidence(prefix: string, items: EvidenceItem[]): void;
  addEvidence(items: EvidenceItem[]): void;
  removeEvidence(id: string): void;
  toggleStep(projectId: string, stepId: string): void;
  setRoadmap(r: Roadmap | null): void;
  toggleSaved(id: string): void;
  setHours(h: number): void;
  loadDemo(): void;
  reset(): void;
};

const initial = { name: "", roleId: null, github: "", codeforces: "", demo: false, evidence: [], steps: {}, roadmap: null, saved: [], hoursPerWeek: 8 };

export const useStore = create<State>()(
  persist(
    (set) => ({
      ...initial,
      setName: (name) => set({ name }),
      setRole: (roleId) => set((s) => ({ roleId, roadmap: s.roadmap?.roleId === roleId ? s.roadmap : null })),
      setHandles: (h) => set(h),
      replaceEvidence: (prefix, items) => set((s) => ({ evidence: [...s.evidence.filter((e) => !e.id.startsWith(prefix)), ...items] })),
      addEvidence: (items) => set((s) => ({ evidence: [...s.evidence.filter((e) => !items.some((i) => i.id === e.id)), ...items] })),
      removeEvidence: (id) => set((s) => ({ evidence: s.evidence.filter((e) => e.id !== id) })),
      toggleStep: (projectId, stepId) =>
        set((s) => {
          const cur = s.steps[projectId] ?? [];
          return { steps: { ...s.steps, [projectId]: cur.includes(stepId) ? cur.filter((x) => x !== stepId) : [...cur, stepId] } };
        }),
      setRoadmap: (roadmap) => set({ roadmap }),
      toggleSaved: (id) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
      setHours: (hoursPerWeek) => set({ hoursPerWeek }),
      loadDemo: () => set({ ...initial, name: DEMO_NAME, roleId: DEMO_ROLE, demo: true, evidence: DEMO_EVIDENCE, steps: { portfolio: ["layout", "components"] }, github: "demo", codeforces: "demo" }),
      reset: () => set(initial),
    }),
    { name: "keystone-ai", version: 1 },
  ),
);

/** True once zustand has read localStorage — avoids a flash of the empty state. */
export function useHydrated() {
  return useStore.persist?.hasHydrated?.() ?? false;
}
