"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Bookmark, BookmarkCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Card, cx, PageHeader } from "@/components/ui";
import { CHECKED_ON, match, OPPORTUNITIES, type OppKind } from "@/lib/opportunities";
import { skillLabel } from "@/lib/skills";
import { useStore } from "@/lib/store";
import { useKeystone } from "@/lib/useKeystone";

export default function Opportunities() {
  const k = useKeystone();
  const { roleId, saved, toggleSaved } = useStore();
  const [kind, setKind] = useState<OppKind | "all" | "saved">("all");
  const list = useMemo(
    () =>
      OPPORTUNITIES.map((o) => ({ o, m: match(o, k.states, roleId!) }))
        .filter(({ o }) => (kind === "all" ? true : kind === "saved" ? saved.includes(o.id) : o.kind === kind))
        .sort((a, b) => Number(b.m.fitsRole) - Number(a.m.fitsRole) || b.m.score - a.m.score),
    [k.states, roleId, kind, saved],
  );

  return (
    <>
      <PageHeader
        eyebrow="Opportunity Intelligence"
        title="Where you can apply, credibly."
        sub="Each match is the share of the programme's skills you can demonstrate today — not a guess. Missing skills link straight back to your plan."
        aside={<a href={k.role.internshala} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-[10px] bg-electric px-4 py-2.5 text-sm font-medium hover:bg-[#4c88ff]">Live {k.role.title} internships <ArrowUpRight size={15} /></a>}
      />
      <div className="mb-5 flex flex-wrap gap-2">
        {(["all", "Open source", "Research internship", "saved"] as const).map((x) => (
          <button key={x} onClick={() => setKind(x)} className={cx("relative rounded-full border px-3.5 py-1.5 text-xs", kind === x ? "border-electric/50 text-ink" : "border-line text-muted hover:text-ink")}>
            {kind === x && <motion.span layoutId="opp-filter" className="absolute inset-0 rounded-full bg-electric/15" />}
            <span className="relative">{x === "all" ? "All" : x === "saved" ? `Saved · ${saved.length}` : x}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-4 lg:grid-cols-2">
        {list.map(({ o, m }) => (
          <motion.div key={o.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }}>
            <Card className="flex h-full flex-col p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap gap-2">
                    <Badge>{o.kind}</Badge>
                    {m.fitsRole && <Badge tone="blue">Fits {k.role.title}</Badge>}
                    {m.daysLeft !== null && m.daysLeft >= 0 && <Badge tone="warn">Closes in {m.daysLeft} day{m.daysLeft === 1 ? "" : "s"}</Badge>}
                  </div>
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-medium">{o.title}</h3>
                  <div className="text-sm text-dim">{o.org}</div>
                </div>
                <div className="relative grid h-16 w-16 shrink-0 place-items-center">
                  <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(142,180,255,0.1)" strokeWidth="3" />
                    <motion.circle cx="18" cy="18" r="15.5" fill="none" stroke="#397BFF" strokeWidth="3" strokeLinecap="round" strokeDasharray="97.4" initial={{ strokeDashoffset: 97.4 }} animate={{ strokeDashoffset: 97.4 * (1 - m.score / 100) }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
                  </svg>
                  <span className="num text-sm">{m.score}%</span>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{o.what}</p>
              <p className="mt-2 text-xs text-dim">{o.timing}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {m.have.map((s) => <span key={s} className="rounded-full border border-white/30 px-2.5 py-0.5 text-[11px]">✓ {skillLabel(s)}</span>)}
                {m.partial.map((s) => <span key={s} className="rounded-full border border-ice/30 px-2.5 py-0.5 text-[11px] text-ice">~ {skillLabel(s)}</span>)}
                {m.missing.map((s) => <span key={s} className="rounded-full border border-electric/40 bg-electric/10 px-2.5 py-0.5 text-[11px] text-ice">+ {skillLabel(s)}</span>)}
              </div>
              <div className="mt-auto flex items-center justify-between pt-5">
                <button onClick={() => toggleSaved(o.id)} className="flex items-center gap-1.5 text-xs text-muted hover:text-ink">
                  {saved.includes(o.id) ? <BookmarkCheck size={14} className="text-electric" /> : <Bookmark size={14} />} {saved.includes(o.id) ? "Saved" : "Save"}
                </button>
                <a href={o.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm text-ice hover:underline">Official page <ArrowUpRight size={14} /></a>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>
      <p className="mt-6 text-xs text-dim">Programme details checked on {new Date(CHECKED_ON).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. Dates are only shown where sources agreed — always confirm on the official page.</p>
    </>
  );
}
