"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useMemo, useRef } from "react";
import { atLeast, type SkillState } from "@/lib/mastery";
import { roleSkills, type Role } from "@/lib/roles";
import { SKILL_BY_ID, topoOrder } from "@/lib/skills";

gsap.registerPlugin(useGSAP);

/**
 * The Career Blueprint Reveal.
 * 1. A dark canvas appears. 2. The career goal emerges. 3. Skill connections draw themselves.
 * 4. Missing skills illuminate in electric blue. 5. The path through them assembles.
 * GSAP owns every attribute animated here; Framer Motion never touches this SVG.
 */
export function BlueprintReveal({ role, states, onComplete, className = "", compact = false }: { role: Role; states: Record<string, SkillState>; onComplete?: () => void; className?: string; compact?: boolean }) {
  const root = useRef<SVGSVGElement>(null);
  const W = 1000;
  const H = 620;
  const cx = W / 2;
  const cy = H / 2;

  const layout = useMemo(() => {
    const req = roleSkills(role);
    const core = req.filter((r) => r.tier === "core");
    const rest = req.filter((r) => r.tier !== "core");
    const place = (list: typeof req, rx: number, ry: number, offset: number) =>
      list.map((r, i) => {
        const a = offset + (i / list.length) * Math.PI * 2;
        return { ...r, x: Math.round(cx + Math.cos(a) * rx), y: Math.round(cy + Math.sin(a) * ry) };
      });
    const nodes = [...place(core, 230, 150, -Math.PI / 2), ...place(rest, 360, 236, -Math.PI / 2 + Math.PI / rest.length)];
    const pos = new Map(nodes.map((n) => [n.id, n]));
    const links: { a: string; b: string }[] = [];
    for (const n of nodes) for (const p of SKILL_BY_ID[n.id].prereqs) if (pos.has(p)) links.push({ a: p, b: n.id });
    const missing = topoOrder(nodes.filter((n) => !atLeast(states[n.id].status, "proficient")).map((n) => n.id));
    const path = missing.map((id) => pos.get(id)!);
    return { nodes, links, pos, missing: new Set(missing), path };
  }, [role, states, cx, cy]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const draw = (sel: string) =>
        q(sel).forEach((el) => {
          const len = (el as unknown as SVGGeometryElement).getTotalLength();
          gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
        });
      draw(".bp-spoke");
      draw(".bp-link");
      draw(".bp-path");
      gsap.set(".bp-node", { scale: 0, transformOrigin: "center", transformBox: "fill-box" });
      gsap.set(".bp-label", { opacity: 0, y: 6 });
      gsap.set(".bp-goal", { scale: 0.6, opacity: 0, transformOrigin: "center", transformBox: "fill-box" });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete });
      tl.fromTo(".bp-canvas", { opacity: 0 }, { opacity: 1, duration: 0.6 })
        .to(".bp-goal", { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(1.6)" }, "+=0.1")
        .fromTo(".bp-goal-ring", { attr: { r: 40 }, opacity: 0.9 }, { attr: { r: 120 }, opacity: 0, duration: 1.4, ease: "power2.out" }, "<0.2")
        .to(".bp-spoke", { strokeDashoffset: 0, duration: 0.7, stagger: 0.05, ease: "power2.inOut" }, "-=0.9")
        .to(".bp-node", { scale: 1, duration: 0.5, stagger: 0.05, ease: "back.out(2.2)" }, "-=0.5")
        .to(".bp-label", { opacity: 1, y: 0, duration: 0.4, stagger: 0.03 }, "-=0.5")
        .to(".bp-link", { strokeDashoffset: 0, duration: 0.5, stagger: 0.025, ease: "power1.inOut" }, "-=0.3")
        .to(".bp-missing .bp-dot", { fill: "#397BFF", stroke: "#8EB4FF", duration: 0.5, stagger: 0.08 }, "+=0.1")
        .to(".bp-missing .bp-halo", { opacity: 1, attr: { r: 22 }, duration: 0.6, stagger: 0.08 }, "<")
        .to(".bp-missing .bp-label", { fill: "#8EB4FF", duration: 0.4, stagger: 0.08 }, "<")
        .to(".bp-path", { strokeDashoffset: 0, duration: 0.6, stagger: 0.07, ease: "power2.inOut" }, "-=0.2")
        .fromTo(".bp-legend", { opacity: 0 }, { opacity: 1, duration: 0.5 }, "-=0.6");
    },
    { scope: root, dependencies: [layout] },
  );


  return (
    <svg ref={root} viewBox={`-80 0 ${W + 160} ${H}`} className={className} role="img" aria-label={`Career blueprint for ${role.title}`}>
      <defs>
        <radialGradient id="bp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#397BFF" stopOpacity="0.35" />
          <stop offset="1" stopColor="#397BFF" stopOpacity="0" />
        </radialGradient>
        <pattern id="bp-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgb(142 180 255 / 0.06)" strokeWidth="1" />
        </pattern>
        <filter id="bp-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <g className="bp-canvas">
        <rect x={-80} width={W + 160} height={H} fill="url(#bp-grid)" />
        <ellipse cx={cx} cy={cy} rx={230} ry={150} fill="none" stroke="rgb(142 180 255 / 0.07)" strokeDasharray="2 6" />
        <ellipse cx={cx} cy={cy} rx={360} ry={236} fill="none" stroke="rgb(142 180 255 / 0.05)" strokeDasharray="2 6" />
        <circle cx={cx} cy={cy} r={180} fill="url(#bp-glow)" />
      </g>

      {layout.nodes.map((n) => (
        <line key={`s-${n.id}`} className="bp-spoke" x1={cx} y1={cy} x2={n.x} y2={n.y} stroke={n.tier === "core" ? "rgb(142 180 255 / 0.22)" : "rgb(142 180 255 / 0.1)"} strokeWidth={1} />
      ))}
      {layout.links.map((l) => {
        const a = layout.pos.get(l.a)!;
        const b = layout.pos.get(l.b)!;
        const mx = Math.round((a.x + b.x) / 2 + (cy - (a.y + b.y) / 2) * 0.15);
        const my = Math.round((a.y + b.y) / 2 + ((a.x + b.x) / 2 - cx) * 0.15);
        return <path key={`l-${l.a}-${l.b}`} className="bp-link" d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`} fill="none" stroke="rgb(142 180 255 / 0.35)" strokeWidth={1.2} />;
      })}
      {layout.path.map((p) => (
        <line key={`p-${p.id}`} className="bp-path" x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#397BFF" strokeWidth={1.8} strokeLinecap="round" opacity={0.85} />
      ))}

      {layout.nodes.map((n) => {
        const st = states[n.id].status;
        const missing = layout.missing.has(n.id);
        const right = n.x >= cx;
        const fill = missing ? "#0B1220" : st === "mastered" ? "#FFFFFF" : "#DCE7FF";
        return (
          <g key={n.id} className={missing ? "bp-missing" : "bp-have"}>
            <circle className="bp-halo" cx={n.x} cy={n.y} r={8} fill="#397BFF" opacity={0} filter="url(#bp-blur)" />
            <g className="bp-node">
              <circle className="bp-dot" cx={n.x} cy={n.y} r={n.tier === "core" ? 8 : 6} fill={fill} stroke={missing ? "rgb(142 180 255 / 0.5)" : "#fff"} strokeWidth={1.5} />
            </g>
            <text className="bp-label" x={n.x + (right ? 16 : -16)} y={n.y + 4} textAnchor={right ? "start" : "end"} fontSize={compact ? 15 : 13} fill={missing ? "#8A97B2" : "#FFFFFF"} fontFamily="var(--font-sans)">
              {SKILL_BY_ID[n.id].label}
            </text>
          </g>
        );
      })}

      <g className="bp-goal">
        <circle className="bp-goal-ring" cx={cx} cy={cy} r={40} fill="none" stroke="#397BFF" strokeWidth={1.5} />
        <circle cx={cx} cy={cy} r={54} fill="#0B1220" stroke="#397BFF" strokeWidth={1.5} />
        <circle cx={cx} cy={cy} r={62} fill="none" stroke="rgb(57 123 255 / 0.25)" strokeWidth={1} />
        <path d={`M ${cx - 9} ${cy - 30} h 18 l -4 18 h -10 Z`} fill="#397BFF" />
        <text x={cx} y={cy + 6} textAnchor="middle" fontSize={11} letterSpacing="2" fill="#8EB4FF" fontFamily="var(--font-mono)">GOAL</text>
        <text x={cx} y={cy + 24} textAnchor="middle" fontSize={13} fontWeight={600} fill="#fff" fontFamily="var(--font-display)">
          {role.title.length > 18 ? role.title.split(" ").slice(0, 2).join(" ") : role.title}
        </text>
      </g>

      <g className="bp-legend" fontFamily="var(--font-mono)" fontSize={11} fill="#8A97B2" letterSpacing="1">
        <circle cx={28} cy={H - 28} r={5} fill="#fff" />
        <text x={40} y={H - 24}>DEMONSTRATED</text>
        <circle cx={168} cy={H - 28} r={5} fill="#397BFF" />
        <text x={180} y={H - 24}>TO DEVELOP</text>
        <line x1={290} y1={H - 28} x2={318} y2={H - 28} stroke="#397BFF" strokeWidth={2} />
        <text x={326} y={H - 24}>YOUR PATH</text>
      </g>
    </svg>
  );
}
