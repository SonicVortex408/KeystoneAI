"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FlaskConical, Sprout, X } from "lucide-react";
import Link from "next/link";
import { CHECK_BY_SKILL } from "@/lib/assessments";
import { RULES, SOURCE_LABEL, type SkillState } from "@/lib/mastery";
import { PROJECTS } from "@/lib/projects";
import { SKILL_BY_ID, SKILLS, skillLabel } from "@/lib/skills";
import { Badge, Ladder, StatusPill } from "./ui";

export function SkillDrawer({ id, states, onClose, onSelect }: { id: string | null; states: Record<string, SkillState>; onClose(): void; onSelect(id: string): void }) {
  const skill = id ? SKILL_BY_ID[id] : null;
  const st = id ? states[id] : null;
  const unlocks = id ? SKILLS.filter((s) => s.prereqs.includes(id)) : [];
  const projects = id ? PROJECTS.filter((p) => p.skills.includes(id)).slice(0, 3) : [];
  const toNext = st ? (st.weight < RULES.proficient ? RULES.proficient - st.weight : st.weight < RULES.mastered ? RULES.mastered - st.weight : 0) : 0;

  return (
    <AnimatePresence>
      {skill && st && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-navy-deep/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            key="drawer"
            className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[440px] flex-col overflow-y-auto border-l border-line-strong bg-surface p-7 scrollbar-thin"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 38 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="eyebrow mb-2 text-dim">{skill.domain}</div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">{skill.label}</h2>
              </div>
              <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted hover:text-ink" aria-label="Close"><X size={15} /></button>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <StatusPill status={st.status} selfOnly={st.selfOnly} />
              <Ladder status={st.status} />
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted">{skill.means}</p>

            <section className="mt-7">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-medium">Evidence</h3>
                <span className="num text-xs text-dim">{st.weight} pts{toNext ? ` · ${toNext} to next level` : ""}</span>
              </div>
              {st.items.length ? (
                <div className="space-y-2">
                  {st.items.map((e) => (
                    <div key={e.id} className="rounded-[10px] border border-line bg-navy/50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={e.source === "self" ? "warn" : "blue"}>{SOURCE_LABEL[e.source]}</Badge>
                        <span className="num text-[11px] text-dim">{"●".repeat(e.strength)}{"○".repeat(3 - e.strength)}</span>
                      </div>
                      <div className="mt-2 text-sm">{e.label}</div>
                      {e.detail && <div className="mt-0.5 text-xs text-dim">{e.detail}</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-dim">No evidence yet.</p>
              )}
              <p className="mt-3 text-xs text-dim">{st.basis}</p>
            </section>

            <section className="mt-7 grid grid-cols-2 gap-4">
              <div>
                <h3 className="mb-2 text-sm font-medium">Builds on</h3>
                <div className="flex flex-wrap gap-1.5">
                  {skill.prereqs.length ? skill.prereqs.map((p) => <button key={p} onClick={() => onSelect(p)}><Badge>{skillLabel(p)}</Badge></button>) : <span className="text-xs text-dim">Nothing — a root skill.</span>}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-medium">Unlocks</h3>
                <div className="flex flex-wrap gap-1.5">
                  {unlocks.length ? unlocks.map((p) => <button key={p.id} onClick={() => onSelect(p.id)}><Badge>{p.label}</Badge></button>) : <span className="text-xs text-dim">—</span>}
                </div>
              </div>
            </section>

            <section className="mt-7 space-y-2">
              <h3 className="mb-2 text-sm font-medium">Close the gap</h3>
              {CHECK_BY_SKILL[skill.id] && (
                <Link href={`/skills?check=${skill.id}`} className="flex items-center gap-3 rounded-[10px] border border-electric/40 bg-electric/10 p-3 text-sm hover:bg-electric/15">
                  <FlaskConical size={16} className="text-electric" /> Take the {skill.label} skill check <ArrowUpRight size={14} className="ml-auto text-ice" />
                </Link>
              )}
              {projects.map((p) => (
                <Link key={p.id} href={`/projects?open=${p.id}`} className="flex items-center gap-3 rounded-[10px] border border-line p-3 text-sm hover:border-line-strong">
                  <Sprout size={16} className="text-ice" /> <span className="truncate">{p.name}</span> <ArrowUpRight size={14} className="ml-auto shrink-0 text-dim" />
                </Link>
              ))}
              <a href={skill.learn.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-[10px] border border-line p-3 text-sm text-muted hover:border-line-strong hover:text-ink">
                Learn: {skill.learn.label} <ArrowUpRight size={14} className="ml-auto" />
              </a>
            </section>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
