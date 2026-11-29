"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, GitBranch } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Badge, Bar, Button, Card, cx, PageHeader } from "@/components/ui";
import { atLeast } from "@/lib/mastery";
import { PROJECTS, projectFit, type Project } from "@/lib/projects";
import { TIER_WEIGHT } from "@/lib/roles";
import { SKILL_BY_ID, skillLabel } from "@/lib/skills";
import { useStore } from "@/lib/store";
import { useKeystone } from "@/lib/useKeystone";

function Bloom() {
  const k = useKeystone();
  const params = useSearchParams();
  const [openId, setOpenId] = useState<string | null>(params.get("open"));
  const ranked = useMemo(() => {
    const w = new Map(k.gaps.map((g) => [g.id, TIER_WEIGHT[g.tier]]));
    return PROJECTS.map((p) => ({ p, fit: projectFit(p, w) })).sort((a, b) => b.fit.score - a.fit.score);
  }, [k.gaps]);
  const best = ranked[0];

  return (
    <>
      <PageHeader eyebrow="Project Bloom" title="Build your way across the gap." sub={`Projects ranked by how much of your ${k.role.title} gap they close. Each finished step is recorded as project evidence; link the repo to complete it.`} />
      <div className="grid gap-4 lg:grid-cols-2">
        {ranked.map(({ p, fit }) => (
          <ProjectCard key={p.id} p={p} closes={fit.closes} top={p.id === best.p.id} open={openId === p.id} onToggle={() => setOpenId(openId === p.id ? null : p.id)} />
        ))}
      </div>
    </>
  );
}

function ProjectCard({ p, closes, top, open, onToggle }: { p: Project; closes: string[]; top: boolean; open: boolean; onToggle(): void }) {
  const k = useKeystone();
  const { steps, toggleStep, addEvidence, evidence, removeEvidence } = useStore();
  const done = steps[p.id] ?? [];
  const [repo, setRepo] = useState("");
  const completed = evidence.some((e) => e.id === `proj:${p.id}:done:${p.skills[0]}`);
  const pct = (done.length / p.steps.length) * 100;
  const notReady = p.skills.flatMap((s) => SKILL_BY_ID[s].prereqs.filter((q) => !p.skills.includes(q) && !atLeast(k.states[q].status, "practising")));
  const learnFirst = [...new Set(notReady)];

  function toggle(stepId: string, skills: string[]) {
    const on = done.includes(stepId);
    toggleStep(p.id, stepId);
    const step = p.steps.find((s) => s.id === stepId)!;
    if (on) skills.forEach((s) => removeEvidence(`proj:${p.id}:${stepId}:${s}`));
    else addEvidence(skills.map((s) => ({ id: `proj:${p.id}:${stepId}:${s}`, skillId: s, source: "project" as const, strength: 1 as const, label: `${p.name} · ${step.title}`, at: new Date().toISOString() })));
  }

  function complete() {
    if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+/.test(repo)) return;
    addEvidence(p.skills.map((s) => ({ id: `proj:${p.id}:done:${s}`, skillId: s, source: "project" as const, strength: 2 as const, label: `Shipped: ${p.name}`, detail: repo, url: repo, at: new Date().toISOString() })));
  }

  return (
    <motion.div layout transition={{ type: "spring", stiffness: 300, damping: 32 }} className={cx("card overflow-hidden", top && "!border-electric/40", open && "lg:col-span-2")}>
      <motion.button layout="position" onClick={onToggle} className="block w-full p-6 text-left">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {top && <Badge tone="blue">Best fit for your gaps</Badge>}
          <Badge>{p.difficulty}</Badge>
          <span className="flex items-center gap-1 text-xs text-dim"><Clock size={12} />~{p.hours} h</span>
          {completed && <Badge tone="good">Shipped</Badge>}
        </div>
        <h3 className="font-[family-name:var(--font-display)] text-lg font-medium">{p.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.pitch}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.skills.map((s) => (
            <span key={s} className={cx("rounded-full border px-2.5 py-0.5 text-[11px]", closes.includes(s) ? "border-electric/50 bg-electric/10 text-ice" : "border-line text-dim")}>{skillLabel(s)}</span>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-3">
          <div className="flex-1"><Bar value={pct} /></div>
          <span className="num text-xs text-muted">{done.length}/{p.steps.length}</span>
        </div>
        <div className="mt-2 text-xs text-dim">Closes {closes.length} of your gaps · {p.stack.join(" · ")}</div>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="border-t border-line">
            <div className="grid gap-8 p-6 md:grid-cols-[1.4fr_1fr]">
              <div>
                <div className="eyebrow mb-4">Build path</div>
                <ol className="relative space-y-3">
                  <span className="absolute top-3 bottom-3 left-[13px] w-px bg-line-strong" />
                  {p.steps.map((s, i) => {
                    const on = done.includes(s.id);
                    return (
                      <li key={s.id} className="relative flex gap-4">
                        <button onClick={() => toggle(s.id, s.skills)} className={cx("relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs transition-colors", on ? "border-electric bg-electric text-white" : "border-line-strong bg-surface text-muted hover:border-ice")} aria-label={`Mark ${s.title} done`}>
                          {on ? <Check size={14} /> : <span className="num">{i + 1}</span>}
                        </button>
                        <div className={cx("pb-1", on && "opacity-60")}>
                          <div className="text-sm font-medium">{s.title}</div>
                          <div className="mt-0.5 text-sm text-muted">{s.detail}</div>
                          <div className="mt-1.5 flex gap-1.5">{s.skills.map((x) => <Badge key={x} tone="dim">{skillLabel(x)}</Badge>)}</div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <div className="space-y-4">
                <div className="rounded-[12px] border border-line bg-navy/40 p-4">
                  <div className="mb-2 text-sm font-medium">{learnFirst.length ? "Learn first" : "Ready to build"}</div>
                  <p className="text-sm text-muted">
                    {learnFirst.length ? `This project assumes ${learnFirst.map(skillLabel).join(", ")}. Start there, or learn it by building — slower, but it sticks.` : "Every prerequisite is in place. You can learn the rest by building."}
                  </p>
                </div>
                <div className="rounded-[12px] border border-line bg-navy/40 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium"><GitBranch size={14} className="text-ice" />Ship it</div>
                  <p className="mb-3 text-xs text-dim">Link the public repo to record stronger evidence for all {p.skills.length} skills.</p>
                  <div className="flex gap-2">
                    <input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/you/repo" className="min-w-0 flex-1 rounded-[8px] border border-line-strong bg-navy-deep/60 px-3 py-2 text-sm outline-none focus:border-electric" />
                    <Button className="px-3 py-2" disabled={done.length < p.steps.length || completed || !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+/.test(repo)} onClick={complete}>{completed ? "Shipped" : "Complete"}</Button>
                  </div>
                  {done.length < p.steps.length && <p className="mt-2 text-[11px] text-dim">Finish all steps first.</p>}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Bloom />
    </Suspense>
  );
}
