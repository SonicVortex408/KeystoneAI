"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowRight, Bot, Briefcase, Fingerprint, LayoutDashboard, Network, Sprout } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef } from "react";
import { BlueprintReveal } from "@/components/BlueprintReveal";
import { Logo } from "@/components/Logo";
import { DEMO_EVIDENCE, DEMO_ROLE } from "@/lib/demo";
import { allStates, RULES } from "@/lib/mastery";
import { ROLE_BY_ID } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/supabase/sync";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STAGES = [
  { n: "01", t: "Discover", d: "Connect GitHub and Codeforces. Keystone reads what you've actually built and solved, and maps it to skills." },
  { n: "02", t: "Develop", d: "See the gap to your target role on a living skill tree, then close it with a roadmap and projects built for you." },
  { n: "03", t: "Advance", d: "Track readiness as evidence grows, and get matched to internships and programmes you can credibly apply for." },
];

const EXPERIENCES = [
  { icon: LayoutDashboard, t: "Career Intelligence", d: "Readiness, skill mastery and the one action that matters next.", tag: "Starting point" },
  { icon: Network, t: "Knowledge Garden", d: "An interactive skill tree: mastered skills, missing prerequisites and your path through them.", tag: "Signature" },
  { icon: Fingerprint, t: "Skill Intelligence", d: "Demonstrated ability, separated from self-reported. Every status shows its evidence." },
  { icon: Sprout, t: "Project Bloom", d: "Build paths for projects chosen because they close your specific gaps." },
  { icon: Briefcase, t: "Opportunity Intelligence", d: "Internships and programmes matched against what you can prove today." },
  { icon: Bot, t: "Keystone AI Advisor", d: "Explains gaps and plans next steps — but never invents your progress." },
];

export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const loadDemo = useStore((s) => s.loadDemo);
  const signedIn = useAuth((s) => s.status === "signed-in");
  const states = useMemo(() => allStates(DEMO_EVIDENCE), []);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".hero-eyebrow", { opacity: 0, y: 12, duration: 0.6 })
        .from(".hero-word", { yPercent: 110, duration: 1, stagger: 0.07 }, "-=0.3")
        .from(".hero-sub", { opacity: 0, y: 14, duration: 0.7 }, "-=0.5")
        .from(".hero-cta", { opacity: 0, y: 14, duration: 0.6, stagger: 0.08 }, "-=0.4")
        .from(".hero-steps span", { opacity: 0, duration: 0.5, stagger: 0.12 }, "-=0.3");

      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, { opacity: 0, y: 40, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
      gsap.from(".stage", { opacity: 0, y: 50, duration: 0.9, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: ".stages", start: "top 80%" } });
      gsap.fromTo(".stage-line", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left", ease: "none", scrollTrigger: { trigger: ".stages", start: "top 75%", end: "bottom 60%", scrub: true } });
    },
    { scope: root },
  );

  const demo = () => {
    loadDemo();
    router.push("/dashboard");
  };

  const words = "Build your future with intention.".split(" ");

  return (
    <div ref={root} className="relative overflow-x-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(ellipse_at_70%_20%,rgba(57,123,255,0.16),transparent_60%)]" />
      <header className="relative z-10 mx-auto flex max-w-[1320px] items-center justify-between px-6 py-6 lg:px-10">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#platform" className="hover:text-ink">Platform</a>
          <a href="#evidence" className="hover:text-ink">Evidence</a>
        </nav>
        <div className="flex items-center gap-2">
          {!signedIn && <Link href="/login" className="rounded-[10px] px-4 py-2 text-sm text-muted hover:text-ink">Sign in</Link>}
          <Link href={signedIn ? "/dashboard" : "/onboarding"} className="rounded-[10px] border border-line-strong px-4 py-2 text-sm hover:border-ice/50">{signedIn ? "Open workspace" : "Get started"}</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-[1320px] items-center gap-6 px-6 pt-10 pb-20 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:pt-16">
        <div>
          <div className="hero-eyebrow eyebrow mb-6">Intelligent career development</div>
          <h1 className="font-[family-name:var(--font-display)] text-[44px] leading-[1.04] font-semibold tracking-[-0.03em] sm:text-[60px]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                <span className={`hero-word inline-block ${w === "intention." ? "bg-gradient-to-r from-ice to-electric bg-clip-text text-transparent" : ""}`}>{w}&nbsp;</span>
              </span>
            ))}
          </h1>
          <p className="hero-sub mt-6 max-w-md text-[17px] leading-relaxed text-muted">
            Your ambitions. Your strengths. Your personalised path forward — built from evidence of what you can actually do.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/onboarding" className="hero-cta inline-flex items-center gap-2 rounded-[10px] bg-electric px-5 py-3 text-sm font-medium hover:bg-[#4c88ff]">
              Start your blueprint <ArrowRight size={16} />
            </Link>
            <button onClick={demo} className="hero-cta rounded-[10px] border border-line-strong px-5 py-3 text-sm hover:border-ice/50">Explore a demo profile</button>
          </div>
          <div className="hero-steps num mt-12 flex gap-6 text-[12px] tracking-[0.25em] text-dim">
            <span>DISCOVER</span><span className="text-line-strong">/</span><span>DEVELOP</span><span className="text-line-strong">/</span><span className="text-ice">ADVANCE</span>
          </div>
        </div>
        <div className="relative">
          <div className="card overflow-hidden p-2">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="eyebrow text-dim">Career blueprint · sample</span>
              <span className="num text-[11px] text-dim">{ROLE_BY_ID[DEMO_ROLE].title}</span>
            </div>
            <BlueprintReveal role={ROLE_BY_ID[DEMO_ROLE]} states={states} className="h-auto w-full" />
          </div>
        </div>
      </section>

      {/* Discover / Develop / Advance */}
      <section id="how" className="stages relative z-10 mx-auto max-w-[1320px] px-6 py-24 lg:px-10">
        <div className="reveal mb-14 max-w-2xl">
          <div className="eyebrow mb-4">How it works</div>
          <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">Tell Keystone where you want to go.</h2>
          <p className="mt-4 text-lg text-muted">It discovers where you stand, shows you what you're missing, and builds the path to get you there.</p>
        </div>
        <div className="relative">
          <div className="stage-line absolute top-0 left-0 hidden h-px w-full bg-gradient-to-r from-electric via-ice/40 to-transparent md:block" />
          <div className="grid gap-8 pt-10 md:grid-cols-3">
            {STAGES.map((s) => (
              <div key={s.n} className="stage">
                <div className="num mb-4 text-sm text-electric">{s.n}</div>
                <h3 className="mb-3 font-[family-name:var(--font-display)] text-2xl font-semibold">{s.t}</h3>
                <p className="leading-relaxed text-muted">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform */}
      <section id="platform" className="relative z-10 mx-auto max-w-[1320px] px-6 py-24 lg:px-10">
        <div className="reveal mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="eyebrow mb-4">One blueprint, six views</div>
            <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">Every skill contributes to the bigger picture.</h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCES.map(({ icon: Icon, t, d, tag }, i) => (
            <motion.div key={t} className="reveal card group relative overflow-hidden p-6" whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 24 }}>
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric/0 to-transparent transition-colors group-hover:via-electric/70" />
              <div className="mb-8 flex items-center justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-[10px] border border-line-strong bg-white/[0.03] text-ice transition-colors group-hover:text-electric"><Icon size={18} /></div>
                <span className="num text-xs text-dim">0{i + 1}</span>
              </div>
              <h3 className="mb-2 font-[family-name:var(--font-display)] text-lg font-medium">{t}</h3>
              <p className="text-sm leading-relaxed text-muted">{d}</p>
              {tag && <div className="eyebrow mt-5 text-[10px]">{tag}</div>}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Evidence */}
      <section id="evidence" className="relative z-10 mx-auto max-w-[1320px] px-6 py-24 lg:px-10">
        <div className="reveal card blueprint-grid grid gap-10 p-8 lg:grid-cols-2 lg:p-12">
          <div>
            <div className="eyebrow mb-4">Evidence, not self-rating</div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">Here's what your actual code says about you.</h2>
            <p className="mt-4 leading-relaxed text-muted">
              Most tools ask you to rate yourself. Keystone reads your repositories, your accepted solves, your skill checks and your project work. Self-reported skills are shown — but they never count toward readiness.
            </p>
          </div>
          <div className="space-y-3">
            {[
              ["Practising", `${RULES.practising}+ point of demonstrated evidence`],
              ["Proficient", `${RULES.proficient}+ points of demonstrated evidence`],
              ["Mastered", `${RULES.mastered}+ points from at least ${RULES.masteredSources} independent sources`],
              ["Readiness score", `Hidden until ${RULES.minEvidenceForScore} pieces of evidence exist`],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 rounded-[12px] border border-line bg-navy/60 px-5 py-4">
                <span className="font-medium">{k}</span>
                <span className="text-right text-sm text-muted">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-[1320px] px-6 pt-10 pb-24 text-center lg:px-10">
        <h2 className="reveal font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">Your career, in progress.</h2>
        <div className="reveal mt-8 flex justify-center gap-3">
          <Link href="/onboarding" className="inline-flex items-center gap-2 rounded-[10px] bg-electric px-5 py-3 text-sm font-medium hover:bg-[#4c88ff]">Start your blueprint <ArrowRight size={16} /></Link>
        </div>
      </section>
      <footer className="border-t border-line py-8 text-center text-xs text-dim">KEYSTONE AI · Skill-tree and mastery logic adapted from the author's earlier projects CuteCode and TheCipher.</footer>
    </div>
  );
}
