"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";
import { SkillDrawer } from "@/components/SkillDrawer";
import { Badge, Card, cx, PageHeader } from "@/components/ui";
import { atLeast, STATUS_LABEL } from "@/lib/mastery";
import { roleSkills, TIER_LABEL } from "@/lib/roles";
import { DOMAINS, depth, SKILL_BY_ID, SKILLS, withPrereqs } from "@/lib/skills";
import { useKeystone } from "@/lib/useKeystone";

gsap.registerPlugin(useGSAP);

const COL = 262;
const ROW = 58;
const NW = 200;
const NH = 38;
const PAD = 28;

function Garden() {
  const k = useKeystone();
  const params = useSearchParams();
  const [selected, setSelected] = useState<string | null>(params.get("focus"));
  const [hover, setHover] = useState<string | null>(null);
  const [scope, setScope] = useState<"role" | "all">("role");
  const root = useRef<SVGSVGElement>(null);

  const req = useMemo(() => new Map(roleSkills(k.role).map((r) => [r.id, r.tier] as const)), [k.role]);
  const onPath = useMemo(() => withPrereqs([...req.keys()]), [req]);

  const layout = useMemo(() => {
    const order = DOMAINS.map((d) => d.id);
    const cols = new Map<number, string[]>();
    for (const s of SKILLS) cols.set(depth(s.id), [...(cols.get(depth(s.id)) ?? []), s.id]);
    const maxRows = Math.max(...[...cols.values()].map((c) => c.length));
    const pos = new Map<string, { x: number; y: number }>();
    for (const [d, ids] of cols) {
      ids.sort((a, b) => order.indexOf(SKILL_BY_ID[a].domain) - order.indexOf(SKILL_BY_ID[b].domain));
      const offset = ((maxRows - ids.length) * ROW) / 2;
      ids.forEach((id, i) => pos.set(id, { x: PAD + d * COL, y: PAD + 30 + offset + i * ROW }));
    }
    const edges = SKILLS.flatMap((s) => s.prereqs.map((p) => ({ from: p, to: s.id })));
    return { pos, edges, w: PAD * 2 + (cols.size - 1) * COL + NW, h: PAD * 2 + 30 + maxRows * ROW, cols: cols.size };
  }, []);

  // Upstream chain of the hovered/selected skill, so dependencies light up.
  const chain = useMemo(() => (hover || selected ? withPrereqs([hover || selected!]) : null), [hover, selected]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      q(".g-edge").forEach((el) => {
        const len = (el as unknown as SVGGeometryElement).getTotalLength();
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      for (let c = 0; c < layout.cols; c++) {
        tl.fromTo(q(`.g-col-${c}`), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.025 }, c * 0.22);
        tl.to(q(`.g-edge-${c}`), { strokeDashoffset: 0, duration: 0.6, stagger: 0.015, ease: "power2.inOut" }, c * 0.22 + 0.15);
      }
      tl.fromTo(q(".g-missing-glow"), { opacity: 0 }, { opacity: 0.32, duration: 0.6, stagger: 0.04 }, ">-0.2");
    },
    { scope: root },
  );

  const counts = { mastered: 0, have: 0, missing: 0 };
  for (const id of onPath) {
    const s = k.states[id].status;
    if (s === "mastered") counts.mastered++;
    else if (atLeast(s, "proficient")) counts.have++;
    else counts.missing++;
  }

  return (
    <>
      <PageHeader
        eyebrow="Knowledge Garden"
        title="Every skill, and how they connect."
        sub={`The path to ${k.role.title}: what you've demonstrated, what's missing, and the prerequisites in between. Click any skill to see its evidence.`}
        aside={
          <div className="flex rounded-[10px] border border-line p-1 text-sm">
            {(["role", "all"] as const).map((s) => (
              <button key={s} onClick={() => setScope(s)} className={cx("relative rounded-[8px] px-3 py-1.5", scope === s ? "text-ink" : "text-muted")}>
                {scope === s && <motion.span layoutId="scope" className="absolute inset-0 rounded-[8px] bg-white/[0.07]" />}
                <span className="relative">{s === "role" ? "My role path" : "Everything"}</span>
              </button>
            ))}
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-2"><span className="h-3 w-5 rounded bg-white" />Mastered · {counts.mastered}</span>
        <span className="flex items-center gap-2"><span className="h-3 w-5 rounded border border-electric bg-electric/25" />Proficient · {counts.have}</span>
        <span className="flex items-center gap-2"><span className="h-3 w-5 rounded border border-dashed border-electric shadow-[0_0_10px_#397BFF]" />To develop · {counts.missing}</span>
        <span className="flex items-center gap-2"><span className="h-3 w-5 rounded border border-line-strong" />Off your path</span>
        <span className="ml-auto text-dim">Left → right: prerequisites first</span>
      </div>

      <Card className="overflow-x-auto p-0 scrollbar-thin">
        <svg ref={root} viewBox={`0 0 ${layout.w} ${layout.h}`} style={{ minWidth: 1080 }} className="block h-auto w-full">
          <defs>
            <filter id="g-glow" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7" /></filter>
            <pattern id="g-grid" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="rgb(142 180 255 / 0.08)" /></pattern>
          </defs>
          <rect width={layout.w} height={layout.h} fill="url(#g-grid)" />
          {Array.from({ length: layout.cols }, (_, c) => (
            <text key={c} x={PAD + c * COL} y={PAD + 4} fontSize={10} letterSpacing={2} fill="#5C6884" fontFamily="var(--font-mono)">
              {c === 0 ? "ROOTS" : `LAYER ${c}`}
            </text>
          ))}

          {layout.edges.map(({ from, to }) => {
            const a = layout.pos.get(from)!;
            const b = layout.pos.get(to)!;
            const x1 = a.x + NW;
            const y1 = a.y + NH / 2;
            const x2 = b.x;
            const y2 = b.y + NH / 2;
            const both = onPath.has(from) && onPath.has(to);
            const inChain = chain?.has(from) && chain?.has(to);
            const toMissing = both && !atLeast(k.states[to].status, "proficient");
            const visible = scope === "all" || both;
            return (
              <path
                key={`${from}-${to}`}
                className={`g-edge g-edge-${depth(from)}`}
                d={`M ${x1} ${y1} C ${x1 + 60} ${y1}, ${x2 - 60} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={inChain ? "#8EB4FF" : toMissing ? "#397BFF" : both ? "rgb(142 180 255 / 0.4)" : "rgb(142 180 255 / 0.12)"}
                strokeWidth={inChain ? 2 : toMissing ? 1.5 : 1}
                style={{ opacity: visible ? (chain && !inChain ? 0.25 : 1) : 0.05, transition: "opacity .3s, stroke .3s" }}
              />
            );
          })}

          {SKILLS.map((s) => {
            const p = layout.pos.get(s.id)!;
            const st = k.states[s.id];
            const path = onPath.has(s.id);
            const tier = req.get(s.id);
            const missing = path && !atLeast(st.status, "proficient");
            const dim = (scope === "role" && !path) || (chain && !chain.has(s.id));
            const fill = st.status === "mastered" ? "#FFFFFF" : st.status === "proficient" ? "rgb(57 123 255 / 0.22)" : "#0F1829";
            const stroke = st.status === "mastered" ? "#FFFFFF" : st.status === "proficient" ? "#397BFF" : missing ? "#397BFF" : path ? "rgb(142 180 255 / 0.3)" : "rgb(142 180 255 / 0.15)";
            const text = st.status === "mastered" ? "#0B1220" : missing ? "#C9D9FF" : "#FFFFFF";
            const progress = st.status === "practising" ? Math.min(1, st.weight / 3) : st.status === "introduced" ? 0.12 : 0;
            return (
              <g key={s.id} className={`g-col-${depth(s.id)}`}>
                <g
                  onMouseEnter={() => setHover(s.id)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => setSelected(s.id)}
                  style={{ cursor: "pointer", opacity: dim ? 0.22 : 1, transition: "opacity .3s" }}
                  role="button"
                  aria-label={`${s.label}: ${STATUS_LABEL[st.status]}`}
                >
                  {missing && <rect className="g-missing-glow" x={p.x} y={p.y} width={NW} height={NH} rx={10} fill="#397BFF" opacity={0} filter="url(#g-glow)" />}
                  <rect x={p.x} y={p.y} width={NW} height={NH} rx={10} fill={fill} stroke={selected === s.id ? "#8EB4FF" : stroke} strokeWidth={selected === s.id ? 2 : 1.2} strokeDasharray={missing && st.status === "not-started" ? "4 3" : undefined} />
                  {progress > 0 && <rect x={p.x + 10} y={p.y + NH - 6} width={(NW - 20) * progress} height={2} rx={1} fill={st.selfOnly ? "#F2B65A" : "#8EB4FF"} />}
                  <circle cx={p.x + 16} cy={p.y + NH / 2} r={4} fill={st.status === "mastered" ? "#397BFF" : st.status === "proficient" ? "#FFFFFF" : st.selfOnly ? "#F2B65A" : st.status === "practising" ? "#8EB4FF" : missing ? "#397BFF" : "#3a4763"} />
                  <text x={p.x + 28} y={p.y + NH / 2 + 4} fontSize={12.5} fill={text} fontFamily="var(--font-sans)" fontWeight={tier === "core" ? 600 : 400}>
                    {s.label}
                  </text>
                  {tier === "core" && <text x={p.x + NW - 10} y={p.y + 12} fontSize={8} textAnchor="end" letterSpacing={1} fill={st.status === "mastered" ? "#397BFF" : "#8EB4FF"} fontFamily="var(--font-mono)">CORE</text>}
                </g>
              </g>
            );
          })}
        </svg>
      </Card>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {(["core", "recommended", "strengthening"] as const).map((t) => (
          <Card key={t}>
            <div className="mb-3 flex items-center justify-between"><span className="text-sm font-medium">{TIER_LABEL[t]} skills</span><Badge tone={t === "core" ? "blue" : "dim"}>{k.role.skills[t].length}</Badge></div>
            <div className="flex flex-wrap gap-1.5">
              {k.role.skills[t].map((id) => {
                const ok = atLeast(k.states[id].status, "proficient");
                return (
                  <button key={id} onClick={() => setSelected(id)} className={cx("rounded-full border px-2.5 py-1 text-xs", ok ? "border-white/40 text-ink" : "border-electric/40 bg-electric/10 text-ice")}>
                    {ok ? "✓ " : ""}{SKILL_BY_ID[id].label}
                  </button>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      <SkillDrawer id={selected} states={k.states} onClose={() => setSelected(null)} onSelect={setSelected} />
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Garden />
    </Suspense>
  );
}
