"use client";

import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Code2, FlaskConical, GitBranch, Hammer, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge, Bar, Card, CardTitle, Ladder, Ring, StatusPill } from "@/components/ui";
import { readinessHistory } from "@/lib/history";
import { atLeast, SOURCE_LABEL, type Source } from "@/lib/mastery";
import { match, OPPORTUNITIES } from "@/lib/opportunities";
import { roleSkills, TIER_LABEL } from "@/lib/roles";
import { DOMAINS, SKILL_BY_ID, skillLabel } from "@/lib/skills";
import { useStore } from "@/lib/store";
import { useKeystone } from "@/lib/useKeystone";

const SOURCE_ICON: Record<Source, typeof GitBranch> = { github: GitBranch, codeforces: Code2, assessment: FlaskConical, project: Hammer, self: UserRound };

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const rise = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } } };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Dashboard() {
  const k = useKeystone();
  const { name, evidence, roleId } = useStore();
  const history = useMemo(() => readinessHistory(k.role, evidence), [k.role, evidence]);
  const req = roleSkills(k.role);
  const opps = useMemo(() => OPPORTUNITIES.map((o) => ({ o, m: match(o, k.states, roleId!) })).filter((x) => x.m.fitsRole).sort((a, b) => b.m.score - a.m.score).slice(0, 3), [k.states, roleId]);
  const bySource = useMemo(() => {
    const m = new Map<Source, number>();
    for (const e of evidence) m.set(e.source, (m.get(e.source) ?? 0) + 1);
    return [...m];
  }, [evidence]);
  const domains = DOMAINS.map((d) => {
    const ids = req.filter((r) => SKILL_BY_ID[r.id].domain === d.id);
    const done = ids.filter((r) => atLeast(k.states[r.id].status, "proficient")).length;
    return { ...d, total: ids.length, done };
  }).filter((d) => d.total);
  const first = history.find((h) => h.score > 0)?.score ?? 0;
  const delta = (k.readiness.score ?? 0) - first;
  const next = k.next;

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5">
      {/* Hero */}
      <motion.div variants={rise} className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card className="blueprint-grid relative overflow-hidden p-7">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-electric/20 blur-[90px]" />
          <div className="relative flex flex-wrap items-center justify-between gap-8">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">{greeting()}{name ? `, ${name}` : ""}.</p>
              <h1 className="mt-2 font-[family-name:var(--font-display)] text-[38px] leading-[1.05] font-semibold tracking-[-0.02em]">Your career,<br />in progress.</h1>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="eyebrow text-dim">Target</span>
                <Badge tone="blue">{k.role.title}</Badge>
              </div>
              <div className="mt-7 grid max-w-md grid-cols-3 gap-5">
                {(["core", "recommended", "strengthening"] as const).map((t) => (
                  <div key={t}>
                    <div className="mb-2 flex items-baseline justify-between text-xs text-muted">
                      <span>{TIER_LABEL[t]}</span>
                      <span className="num text-ink">{k.readiness.byTier[t].done}/{k.readiness.byTier[t].total}</span>
                    </div>
                    <Bar value={(k.readiness.byTier[t].done / Math.max(1, k.readiness.byTier[t].total)) * 100} tone={t === "core" ? "blue" : "ice"} />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-center">
              <Ring value={k.readiness.score} size={176} stroke={11}>
                {k.readiness.score === null ? (
                  <span className="px-6 text-center text-xs text-muted">Not enough evidence yet</span>
                ) : (
                  <>
                    <span className="num text-[44px] leading-none font-medium">{k.readiness.score}</span>
                    <span className="mt-1 text-[11px] tracking-[0.18em] text-muted uppercase">Readiness</span>
                  </>
                )}
              </Ring>
              {k.readiness.score !== null && delta > 0 && <span className="num mt-3 text-xs text-good">↑ {delta} pts in 10 weeks</span>}
            </div>
          </div>
          <p className="relative mt-6 border-t border-line pt-4 text-xs text-dim">{k.readiness.basis}</p>
        </Card>

        <Card className="relative flex flex-col overflow-hidden border-electric/30 p-7">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric to-transparent" />
          <div className="mb-5 flex items-center gap-2">
            <Sparkles size={15} className="text-electric" />
            <span className="eyebrow">Next best action</span>
          </div>
          {next ? (
            <>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">{skillLabel(next.skillId)}</h2>
              <div className="mt-2 flex items-center gap-3">
                <Badge tone="blue">{TIER_LABEL[next.tier]}</Badge>
                <StatusPill status={k.states[next.skillId].status} selfOnly={k.states[next.skillId].selfOnly} />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted">{next.reason}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{SKILL_BY_ID[next.skillId].means}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                <Link href={`/skills?check=${next.skillId}`} className="inline-flex items-center gap-2 rounded-[10px] bg-electric px-4 py-2.5 text-sm font-medium hover:bg-[#4c88ff]">Prove it <ArrowRight size={15} /></Link>
                <Link href={`/garden?focus=${next.skillId}`} className="inline-flex items-center gap-2 rounded-[10px] border border-line-strong px-4 py-2.5 text-sm hover:border-ice/50">See in garden</Link>
              </div>
            </>
          ) : (
            <p className="text-muted">Every skill for this role is proficient. Time to apply.</p>
          )}
        </Card>
      </motion.div>

      {/* KPIs */}
      <motion.div variants={rise} className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {[
          { label: "Demonstrated", value: k.counts.mastered, sub: `of ${req.length} role skills · proficient+`, color: "#fff" },
          { label: "Developing", value: k.counts.developing, sub: "introduced or practising", color: "#8EB4FF" },
          { label: "To develop", value: k.counts.missing, sub: "no evidence yet", color: "#397BFF" },
          { label: "Evidence", value: k.readiness.demonstrated, sub: `demonstrated · ${evidence.length - k.readiness.demonstrated} self-reported`, color: "#fff" },
        ].map((x) => (
          <Card key={x.label} className="p-5">
            <div className="flex items-center gap-2 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-full" style={{ background: x.color }} />{x.label}</div>
            <div className="num mt-3 text-[34px] leading-none">{x.value}</div>
            <div className="mt-2 text-xs text-dim">{x.sub}</div>
          </Card>
        ))}
      </motion.div>

      {/* Charts */}
      <motion.div variants={rise} className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardTitle aside={<span className="text-xs text-dim">Recomputed weekly from your evidence</span>}>Readiness over time</CardTitle>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ left: -18, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#397BFF" stopOpacity={0.45} />
                    <stop offset="1" stopColor="#397BFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(142,180,255,0.07)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#5C6884", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: "#5C6884", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#151F33", border: "1px solid rgba(142,180,255,0.2)", borderRadius: 10, fontSize: 12 }} labelStyle={{ color: "#8A97B2" }} formatter={(v) => [`${v}`, "Readiness"]} />
                <Area type="monotone" dataKey="score" stroke="#397BFF" strokeWidth={2} fill="url(#area)" animationDuration={1200} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardTitle>Readiness by domain</CardTitle>
          <div className="space-y-5">
            {domains.map((d) => (
              <div key={d.id}>
                <div className="mb-2 flex justify-between text-sm"><span className="text-muted">{d.label}</span><span className="num">{d.done}/{d.total}</span></div>
                <Bar value={(d.done / d.total) * 100} />
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">
            {bySource.map(([s, n]) => {
              const Icon = SOURCE_ICON[s];
              return <Badge key={s} tone={s === "self" ? "warn" : "default"}><Icon size={11} /> {SOURCE_LABEL[s]} · {n}</Badge>;
            })}
          </div>
        </Card>
      </motion.div>

      {/* Skills + opportunities */}
      <motion.div variants={rise} className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardTitle aside={<Link href="/skills" className="text-xs text-ice hover:underline">All evidence →</Link>}>Skill overview</CardTitle>
          <div className="grid gap-x-8 sm:grid-cols-2">
            {req.map(({ id, tier }) => {
              const s = k.states[id];
              return (
                <div key={id} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
                  <div className="min-w-0">
                    <div className="truncate text-sm">{skillLabel(id)}</div>
                    <div className="mt-0.5 text-[11px] text-dim">{TIER_LABEL[tier]}{s.selfOnly && <span className="text-warn"> · self-reported</span>}</div>
                  </div>
                  <Ladder status={s.status} />
                </div>
              );
            })}
          </div>
        </Card>
        <Card>
          <CardTitle aside={<Link href="/opportunities" className="text-xs text-ice hover:underline">All →</Link>}>Opportunity matches</CardTitle>
          <div className="space-y-3">
            {opps.map(({ o, m }) => (
              <a key={o.id} href={o.url} target="_blank" rel="noreferrer" className="group block rounded-[12px] border border-line bg-navy/40 p-4 transition-colors hover:border-line-strong">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium group-hover:text-ice">{o.title}</div>
                    <div className="mt-1 text-xs text-dim">{o.org}</div>
                  </div>
                  <div className="text-right">
                    <div className="num text-lg leading-none">{m.score}%</div>
                    <div className="mt-1 text-[10px] text-dim uppercase">match</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <Badge tone={m.daysLeft !== null && m.daysLeft >= 0 && m.daysLeft < 14 ? "warn" : "dim"}>{m.daysLeft !== null && m.daysLeft >= 0 ? `Closes in ${m.daysLeft} day${m.daysLeft === 1 ? "" : "s"}` : o.kind}</Badge>
                  <ArrowUpRight size={14} className="text-dim group-hover:text-ice" />
                </div>
              </a>
            ))}
            <a href={k.role.internshala} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-[12px] border border-dashed border-line-strong px-4 py-3 text-sm text-muted hover:text-ink">
              Live {k.role.title.toLowerCase()} internships on Internshala <ArrowUpRight size={14} />
            </a>
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <div className="mb-3 text-sm font-medium">Latest evidence</div>
            <div className="space-y-3">
              {[...evidence].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4).map((e) => {
                const Icon = SOURCE_ICON[e.source];
                return (
                  <div key={e.id} className="flex items-center gap-3 text-sm">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-white/[0.03] text-ice"><Icon size={13} /></span>
                    <span className="min-w-0 flex-1 truncate"><span className="text-ink">{skillLabel(e.skillId)}</span> <span className="text-dim">· {e.label}</span></span>
                    <span className="num shrink-0 text-[11px] text-dim">{new Date(e.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
