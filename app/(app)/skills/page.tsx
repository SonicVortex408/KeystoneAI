"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Code2, FlaskConical, GitBranch, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { SkillCheck } from "@/components/SkillCheck";
import { SkillDrawer } from "@/components/SkillDrawer";
import { Badge, Button, Card, CardTitle, cx, Ladder, PageHeader, StatusPill } from "@/components/ui";
import { CHECKS } from "@/lib/assessments";
import { atLeast, SOURCE_LABEL, STATUS_ORDER, type Source } from "@/lib/mastery";
import { roleSkills, TIER_LABEL } from "@/lib/roles";
import { DOMAINS, SKILL_BY_ID, SKILLS, skillLabel, withPrereqs } from "@/lib/skills";
import { useStore } from "@/lib/store";
import { useImport } from "@/lib/useImport";
import { useKeystone } from "@/lib/useKeystone";

const CREDIT = { "not-started": 0, introduced: 10, practising: 40, proficient: 80, mastered: 100 } as const;

function Skills() {
  const k = useKeystone();
  const params = useSearchParams();
  const st = useStore();
  const [check, setCheck] = useState<string | null>(params.get("check"));
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<"role" | "demonstrated" | "self" | "all">("role");
  const [gh, runGh] = useImport("github");
  const [cf, runCf] = useImport("codeforces");
  const [ghHandle, setGhHandle] = useState(st.github === "demo" ? "" : st.github);
  const [cfHandle, setCfHandle] = useState(st.codeforces === "demo" ? "" : st.codeforces);

  const tierOf = useMemo(() => new Map(roleSkills(k.role).map((r) => [r.id, r.tier] as const)), [k.role]);
  const pathIds = useMemo(() => withPrereqs([...tierOf.keys()]), [tierOf]);

  const radar = DOMAINS.map((d) => {
    const ids = SKILLS.filter((s) => s.domain === d.id && pathIds.has(s.id)).map((s) => s.id);
    const all = ids.length ? ids : SKILLS.filter((s) => s.domain === d.id).map((s) => s.id);
    const demonstrated = Math.round(all.reduce((n, id) => n + CREDIT[k.states[id].status], 0) / all.length);
    const claimed = Math.round(all.reduce((n, id) => n + (k.states[id].items.length ? Math.max(CREDIT[k.states[id].status], 60) : 0), 0) / all.length);
    return { domain: d.label, demonstrated, claimed };
  });

  const rows = SKILLS.filter((s) => {
    const x = k.states[s.id];
    if (filter === "role") return pathIds.has(s.id);
    if (filter === "demonstrated") return x.weight > 0;
    if (filter === "self") return x.selfOnly;
    return true;
  }).sort((a, b) => STATUS_ORDER.indexOf(k.states[b.id].status) - STATUS_ORDER.indexOf(k.states[a.id].status) || k.states[b.id].weight - k.states[a.id].weight);

  const sources: { kind: Source; icon: typeof GitBranch }[] = [
    { kind: "github", icon: GitBranch },
    { kind: "codeforces", icon: Code2 },
  ];

  return (
    <>
      <PageHeader eyebrow="Skill Intelligence" title="What you can demonstrate." sub="Every status below comes from evidence. Self-reported skills are shown, but they don't count until something backs them up." />

      <div className="grid gap-5 xl:grid-cols-[1fr_1.15fr]">
        <Card>
          <CardTitle aside={<span className="text-xs text-dim">Across your role path</span>}>Demonstrated vs. claimed</CardTitle>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="72%">
                <PolarGrid stroke="rgba(142,180,255,0.12)" />
                <PolarAngleAxis dataKey="domain" tick={{ fill: "#8A97B2", fontSize: 12 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="claimed" stroke="#F2B65A" strokeDasharray="4 4" fill="#F2B65A" fillOpacity={0.04} animationDuration={900} />
                <Radar dataKey="demonstrated" stroke="#397BFF" strokeWidth={2} fill="#397BFF" fillOpacity={0.28} animationDuration={1200} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 text-xs text-muted">
            <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-electric" />Demonstrated</span>
            <span className="flex items-center gap-2"><span className="h-0.5 w-5 border-t border-dashed border-warn" />Including self-reported</span>
          </div>
        </Card>

        <div className="grid gap-5">
          <Card>
            <CardTitle>Evidence sources</CardTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              {sources.map(({ kind, icon: Icon }) => {
                const val = kind === "github" ? ghHandle : cfHandle;
                const set = kind === "github" ? setGhHandle : setCfHandle;
                const imp = kind === "github" ? gh : cf;
                const run = () => { st.setHandles({ [kind]: val }); (kind === "github" ? runGh : runCf)(val); };
                const n = st.evidence.filter((e) => e.source === kind).length;
                return (
                  <div key={kind} className="rounded-[12px] border border-line bg-navy/40 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm font-medium"><Icon size={15} className="text-ice" />{SOURCE_LABEL[kind]}</span>
                      <Badge tone={n ? "blue" : "dim"}>{n} signals</Badge>
                    </div>
                    <div className="flex gap-2">
                      <input value={val} onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} placeholder={kind === "github" ? "username" : "handle"} className="min-w-0 flex-1 rounded-[8px] border border-line-strong bg-navy-deep/60 px-3 py-2 text-sm outline-none focus:border-electric" />
                      <Button variant="outline" className="px-3 py-2" onClick={run}>{imp.state === "loading" ? <Loader2 size={14} className="animate-spin" /> : "Sync"}</Button>
                    </div>
                    <AnimatePresence>
                      {imp.message && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={cx("mt-2 text-xs", imp.state === "error" ? "text-warn" : "text-good")}>{imp.message}</motion.p>}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card>
            <CardTitle aside={<span className="text-xs text-dim">All answers right first try = evidence</span>}>Skill checks</CardTitle>
            <div className="grid gap-2 sm:grid-cols-2">
              {CHECKS.map((c) => {
                const passed = st.evidence.some((e) => e.skillId === c.skillId && e.source === "assessment");
                const relevant = pathIds.has(c.skillId);
                return (
                  <motion.button key={c.skillId} whileHover={{ x: 2 }} onClick={() => setCheck(c.skillId)} className={cx("flex items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left text-sm", passed ? "border-good/30" : relevant ? "border-electric/30 bg-electric/[0.05]" : "border-line")}>
                    <FlaskConical size={15} className={passed ? "text-good" : "text-ice"} />
                    <span className="flex-1">{skillLabel(c.skillId)}</span>
                    <span className="text-[11px] text-dim">{passed ? "Passed" : `${c.questions.length} Qs`}</span>
                  </motion.button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-5 p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h3 className="font-[family-name:var(--font-display)] text-[15px] font-medium">Skill profile</h3>
          <div className="flex rounded-[10px] border border-line p-1 text-xs">
            {([["role", "Role path"], ["demonstrated", "Demonstrated"], ["self", "Self-reported"], ["all", "All"]] as const).map(([id, label]) => (
              <button key={id} onClick={() => setFilter(id)} className={cx("relative rounded-[7px] px-3 py-1.5", filter === id ? "text-ink" : "text-muted")}>
                {filter === id && <motion.span layoutId="skill-filter" className="absolute inset-0 rounded-[7px] bg-white/[0.07]" />}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="text-left text-[11px] tracking-wider text-dim uppercase">
                <th className="px-5 py-3 font-medium">Skill</th>
                <th className="px-5 py-3 font-medium">Role tier</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Sources</th>
                <th className="px-5 py-3 text-right font-medium">Evidence pts</th>
              </tr>
            </thead>
            <motion.tbody layout>
              <AnimatePresence initial={false}>
                {rows.map((s) => {
                  const x = k.states[s.id];
                  const tier = tierOf.get(s.id);
                  return (
                    <motion.tr key={s.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(s.id)} className="cursor-pointer border-t border-line hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5"><div className="font-medium">{s.label}</div><div className="text-xs text-dim">{SKILL_BY_ID[s.id].domain}</div></td>
                      <td className="px-5 py-3.5">{tier ? <Badge tone={tier === "core" ? "blue" : "default"}>{TIER_LABEL[tier]}</Badge> : pathIds.has(s.id) ? <Badge tone="dim">Prerequisite</Badge> : <span className="text-dim">—</span>}</td>
                      <td className="px-5 py-3.5"><div className="flex items-center gap-3"><Ladder status={x.status} /><StatusPill status={x.status} selfOnly={x.selfOnly} /></div></td>
                      <td className="px-5 py-3.5"><div className="flex flex-wrap gap-1">{[...new Set(x.items.map((e) => e.source))].map((src) => <Badge key={src} tone={src === "self" ? "warn" : "default"}>{SOURCE_LABEL[src]}</Badge>)}</div></td>
                      <td className="num px-5 py-3.5 text-right">{x.weight}{atLeast(x.status, "mastered") ? " ✦" : ""}</td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </motion.tbody>
          </table>
        </div>
      </Card>

      <SkillCheck skillId={check} onClose={() => setCheck(null)} />
      <SkillDrawer id={open} states={k.states} onClose={() => setOpen(null)} onSelect={setOpen} />
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Skills />
    </Suspense>
  );
}
