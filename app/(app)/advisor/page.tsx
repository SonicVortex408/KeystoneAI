"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Compass, Lightbulb, Loader2, RefreshCw, Send, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge, Button, Card, CardTitle, cx, PageHeader } from "@/components/ui";
import type { Card as AdviceCard } from "@/lib/plan";
import { PROJECT_BY_ID } from "@/lib/projects";
import { skillLabel } from "@/lib/skills";
import { useStore } from "@/lib/store";
import { useKeystone } from "@/lib/useKeystone";

gsap.registerPlugin(useGSAP);

const KIND = {
  "next-step": { icon: Target, label: "Next step", tone: "blue" as const },
  explain: { icon: Lightbulb, label: "Why", tone: "default" as const },
  warning: { icon: AlertTriangle, label: "Heads up", tone: "warn" as const },
  opportunity: { icon: Compass, label: "Opportunity", tone: "good" as const },
};

const SUGGESTED = ["What should I focus on this month?", "Am I ready to apply for internships?", "Why is my readiness score what it is?"];

export default function Advisor() {
  const k = useKeystone();
  const { roleId, evidence, hoursPerWeek, setHours, roadmap, setRoadmap } = useStore();
  const [loading, setLoading] = useState(false);
  const [cards, setCards] = useState<{ cards: AdviceCard[]; source: string; note?: string; question?: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [q, setQ] = useState("");
  const timeline = useRef<HTMLDivElement>(null);

  async function plan() {
    setLoading(true);
    try {
      const res = await fetch("/api/roadmap", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ roleId, evidence, hoursPerWeek }) });
      const data = await res.json();
      if (res.ok) setRoadmap({ ...data, roleId: roleId!, at: new Date().toISOString() });
    } finally {
      setLoading(false);
    }
  }

  async function ask(question?: string) {
    setAsking(true);
    try {
      const res = await fetch("/api/advisor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ roleId, evidence, hoursPerWeek, question }) });
      const data = await res.json();
      if (res.ok) setCards({ ...data, question });
    } finally {
      setAsking(false);
    }
  }

  useEffect(() => {
    if (!roadmap || roadmap.roleId !== roleId) void plan();
    void ask();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGSAP(
    () => {
      if (!roadmap) return;
      gsap.fromTo(".rm-line", { scaleY: 0 }, { scaleY: 1, transformOrigin: "top", duration: 1.2, ease: "power2.inOut" });
      gsap.fromTo(".rm-phase", { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.18, ease: "power3.out", delay: 0.2 });
      gsap.fromTo(".rm-dot", { scale: 0 }, { scale: 1, duration: 0.45, stagger: 0.18, ease: "back.out(2.5)", delay: 0.25 });
    },
    { scope: timeline, dependencies: [roadmap?.at] },
  );

  const totalWeeks = roadmap?.phases.reduce((n, p) => n + p.weeks, 0) ?? 0;

  return (
    <>
      <PageHeader eyebrow="Keystone AI Advisor" title="Your path, explained." sub="The advisor reads the same evidence you see. It plans and explains — it never changes a status or invents progress." />
      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <Card className="p-6">
          <CardTitle
            aside={
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-muted">
                  <span className="num">{hoursPerWeek} h/week</span>
                  <input type="range" min={3} max={30} value={hoursPerWeek} onChange={(e) => setHours(+e.target.value)} className="w-24 accent-[#397BFF]" />
                </label>
                <Button variant="outline" className="px-3 py-1.5 text-xs" onClick={plan} disabled={loading}>{loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />} Replan</Button>
              </div>
            }
          >
            Personalised roadmap
          </CardTitle>
          {!roadmap || loading ? (
            <div className="space-y-4 py-4">
              {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-[12px] bg-white/[0.03]" />)}
            </div>
          ) : (
            <div ref={timeline}>
              <p className="mb-2 text-[15px] leading-relaxed text-ink/90">{roadmap.summary}</p>
              <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-dim">
                <Badge tone="blue"><Sparkles size={11} /> {roadmap.source}</Badge>
                <span className="num">{roadmap.phases.length} phases · ~{totalWeeks} weeks</span>
              </div>
              <div className="relative pl-9">
                <span className="rm-line absolute top-2 bottom-2 left-[11px] w-px bg-gradient-to-b from-electric via-ice/40 to-transparent" />
                {roadmap.phases.map((p, i) => (
                  <div key={i} className="rm-phase relative pb-7 last:pb-0">
                    <span className="rm-dot absolute top-1 -left-9 grid h-[23px] w-[23px] place-items-center rounded-full border border-electric bg-navy text-[10px] num text-ice">{i + 1}</span>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-[family-name:var(--font-display)] text-[16px] font-medium">{p.title}</h4>
                      <span className="num text-xs text-dim">{p.weeks} wk{p.weeks === 1 ? "" : "s"}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{p.focus}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">{p.skills.map((s) => <Link key={s} href={`/garden?focus=${s}`}><Badge tone="blue">{skillLabel(s)}</Badge></Link>)}</div>
                    <ul className="mt-3 space-y-1.5">
                      {p.milestones.map((m, j) => <li key={j} className="flex gap-2 text-sm text-ink/85"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ice" />{m}</li>)}
                    </ul>
                    {p.projectId && PROJECT_BY_ID[p.projectId] && (
                      <Link href={`/projects?open=${p.projectId}`} className="mt-3 inline-flex items-center gap-1.5 text-xs text-ice hover:underline">Project: {PROJECT_BY_ID[p.projectId].name} <ArrowRight size={12} /></Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) ask(q.trim()); }} className="flex gap-2">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Ask about your path to ${k.role.title}…`} className="min-w-0 flex-1 rounded-[10px] border border-line-strong bg-navy-deep/60 px-4 py-2.5 text-sm outline-none focus:border-electric" />
              <Button type="submit" className="px-3" disabled={asking}>{asking ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}</Button>
            </form>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SUGGESTED.map((s) => <button key={s} onClick={() => { setQ(s); ask(s); }} className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted hover:text-ink">{s}</button>)}
            </div>
          </Card>
          {cards?.question && <p className="px-1 text-sm text-muted">“{cards.question}”</p>}
          <AnimatePresence mode="popLayout">
            {(cards?.cards ?? []).map((c, i) => {
              const K = KIND[c.kind];
              return (
                <motion.div key={`${cards?.question}-${i}`} layout initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ delay: i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                  <Card className={cx("p-5", c.kind === "next-step" && "!border-electric/40")}>
                    <div className="mb-2 flex items-center gap-2"><K.icon size={14} className={c.kind === "warning" ? "text-warn" : "text-electric"} /><span className="eyebrow text-[10px]">{K.label}</span></div>
                    <h4 className="font-medium">{c.title}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.body}</p>
                    {c.skills.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{c.skills.map((s) => <Link key={s} href={`/garden?focus=${s}`}><Badge tone={K.tone}>{skillLabel(s)}</Badge></Link>)}</div>}
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {cards && <p className="px-1 text-[11px] text-dim">{cards.source}{cards.note ? ` · ${cards.note}` : ""}</p>}
        </div>
      </div>
    </>
  );
}
