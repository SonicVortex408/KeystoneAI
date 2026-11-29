"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Code2, GitBranch, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BlueprintReveal } from "@/components/BlueprintReveal";
import { Logo } from "@/components/Logo";
import { Badge, Button, cx } from "@/components/ui";
import { allStates, type EvidenceItem } from "@/lib/mastery";
import { ROLE_BY_ID, ROLES, roleSkills } from "@/lib/roles";
import { skillLabel } from "@/lib/skills";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/useKeystone";
import { normalizeHandle } from "@/lib/useImport";
import { useAuth } from "@/lib/supabase/sync";

type Import = { state: "idle" | "loading" | "done" | "error"; message?: string; count?: number };

export default function Onboarding() {
  const mounted = useMounted();
  const router = useRouter();
  const st = useStore();
  const [step, setStep] = useState(0);
  const [gh, setGh] = useState<Import>({ state: "idle" });
  const [cf, setCf] = useState<Import>({ state: "idle" });
  const [done, setDone] = useState(false);
  const states = useMemo(() => allStates(st.evidence), [st.evidence]);
  const auth = useAuth();
  const waiting = auth.status === "loading" || (auth.status === "signed-in" && !auth.loaded);
  useEffect(() => {
    if (mounted && auth.status === "signed-out") router.replace("/login?next=/onboarding");
  }, [mounted, auth.status, router]);

  if (!mounted || waiting || auth.status === "signed-out") return <div className="min-h-screen bg-navy" />;
  const role = st.roleId ? ROLE_BY_ID[st.roleId] : null;

  async function importFrom(kind: "github" | "codeforces") {
    const handle = normalizeHandle(kind === "github" ? st.github : st.codeforces);
    const set = kind === "github" ? setGh : setCf;
    if (!handle) return;
    set({ state: "loading" });
    try {
      const res = await fetch(`/api/${kind}?handle=${encodeURIComponent(handle)}`);
      const data = (await res.json()) as { error?: string; evidence?: EvidenceItem[]; repos?: number; solved?: number };
      if (!res.ok || !data.evidence) throw new Error(data.error ?? "Import failed.");
      st.replaceEvidence(kind === "github" ? "gh:" : "cf:", data.evidence);
      set({ state: "done", count: data.evidence.length, message: kind === "github" ? `${data.repos} repositories read` : `${data.solved} problems solved` });
    } catch (e) {
      set({ state: "error", message: (e as Error).message });
    }
  }

  const claim = (id: string) => {
    const has = st.evidence.find((e) => e.id === `self:${id}`);
    if (has) st.removeEvidence(has.id);
    else st.addEvidence([{ id: `self:${id}`, skillId: id, source: "self", strength: 1, label: "Self-reported", at: new Date().toISOString() }]);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-navy">
      <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(57,123,255,0.14),transparent_60%)]" />
      <header className="relative z-10 mx-auto flex max-w-[1100px] items-center justify-between px-6 py-6">
        <Link href="/"><Logo /></Link>
        <div className="num flex items-center gap-2 text-[11px] tracking-[0.2em] text-dim">
          {["DIRECTION", "EVIDENCE", "BLUEPRINT"].map((l, i) => (
            <span key={l} className={cx("flex items-center gap-2", i <= step && "text-ice")}>
              {i > 0 && <span className={cx("h-px w-6", i <= step ? "bg-electric" : "bg-line-strong")} />}
              {l}
            </span>
          ))}
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1100px] px-6 pb-20">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.section key="role" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
              <div className="eyebrow mb-4 mt-8">Step 1 · Direction</div>
              <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">Where do you want to go?</h1>
              <p className="mt-3 text-muted">Pick the role you're working toward. You can change it any time.</p>
              <input value={st.name} onChange={(e) => st.setName(e.target.value)} placeholder="Your first name" className="mt-8 w-full max-w-xs rounded-[10px] border border-line-strong bg-navy-deep/60 px-4 py-3 text-sm outline-none focus:border-electric" />
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ROLES.map((r) => {
                  const active = st.roleId === r.id;
                  return (
                    <motion.button key={r.id} onClick={() => st.setRole(r.id)} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }} className={cx("card relative p-5 text-left transition-colors", active ? "!border-electric/70 bg-electric/[0.06]" : "hover:!border-line-strong")}>
                      {active && <motion.span layoutId="role-check" className="absolute top-4 right-4 grid h-6 w-6 place-items-center rounded-full bg-electric"><Check size={14} /></motion.span>}
                      <div className="font-[family-name:var(--font-display)] text-[17px] font-medium">{r.title}</div>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{r.summary}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {r.skills.core.slice(0, 4).map((s) => <Badge key={s} tone="dim">{skillLabel(s)}</Badge>)}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              <div className="mt-10 flex items-center gap-3">
                <Button disabled={!st.roleId} onClick={() => setStep(1)}>Continue <ArrowRight size={16} /></Button>
                <Button variant="ghost" onClick={() => { st.loadDemo(); router.push("/dashboard"); }}>Use the demo profile instead</Button>
              </div>
            </motion.section>
          )}

          {step === 1 && role && (
            <motion.section key="evidence" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
              <div className="eyebrow mb-4 mt-8">Step 2 · Evidence</div>
              <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">Show Keystone where you stand.</h1>
              <p className="mt-3 max-w-2xl text-muted">Keystone reads public activity and infers skills from it. Nothing is posted and no login is needed.</p>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {([
                  { kind: "github", icon: GitBranch, title: "GitHub", hint: "username", val: st.github, set: (v: string) => st.setHandles({ github: v }), imp: gh, what: "Languages, frameworks and tools across your original repositories." },
                  { kind: "codeforces", icon: Code2, title: "Codeforces", hint: "handle", val: st.codeforces, set: (v: string) => st.setHandles({ codeforces: v }), imp: cf, what: "Algorithm topics from your accepted solutions, and your rating." },
                ] as const).map((s) => (
                  <div key={s.kind} className="card p-6">
                    <div className="mb-1 flex items-center gap-2"><s.icon size={18} className="text-ice" /><span className="font-medium">{s.title}</span></div>
                    <p className="mb-4 text-sm text-muted">{s.what}</p>
                    <div className="flex gap-2">
                      <input value={s.val === "demo" ? "" : s.val} onChange={(e) => s.set(e.target.value)} onKeyDown={(e) => e.key === "Enter" && importFrom(s.kind)} placeholder={`Your ${s.title} ${s.hint}`} className="min-w-0 flex-1 rounded-[10px] border border-line-strong bg-navy-deep/60 px-3 py-2.5 text-sm outline-none focus:border-electric" />
                      <Button variant="outline" onClick={() => importFrom(s.kind)} disabled={s.imp.state === "loading"}>
                        {s.imp.state === "loading" ? <Loader2 size={15} className="animate-spin" /> : "Import"}
                      </Button>
                    </div>
                    <AnimatePresence>
                      {s.imp.state === "done" && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 text-sm text-good">✓ {s.imp.message} · {s.imp.count} skill signals found</motion.p>}
                      {s.imp.state === "error" && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-3 text-sm text-warn">{s.imp.message}</motion.p>}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
              <div className="card mt-4 p-6">
                <div className="mb-1 font-medium">Anything else you know?</div>
                <p className="mb-4 text-sm text-muted">Mark skills you've used but can't show yet. They appear as <span className="text-warn">self-reported</span> and don't count toward readiness until you demonstrate them.</p>
                <div className="flex flex-wrap gap-2">
                  {roleSkills(role).map(({ id }) => {
                    const on = st.evidence.some((e) => e.id === `self:${id}`);
                    const shown = st.evidence.some((e) => e.skillId === id && e.source !== "self");
                    return (
                      <button key={id} onClick={() => claim(id)} disabled={shown} className={cx("rounded-full border px-3 py-1.5 text-xs transition-colors", shown ? "border-good/30 text-good" : on ? "border-warn/50 bg-warn/10 text-warn" : "border-line-strong text-muted hover:text-ink")}>
                        {shown ? "✓ " : on ? "◦ " : "+ "}{skillLabel(id)}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-10 flex items-center gap-3">
                <Button variant="ghost" onClick={() => setStep(0)}><ArrowLeft size={16} /> Back</Button>
                <Button onClick={() => setStep(2)}>Reveal my blueprint <ArrowRight size={16} /></Button>
              </div>
            </motion.section>
          )}

          {step === 2 && role && (
            <motion.section key="blueprint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4 }} className="pt-6">
              <div className="text-center">
                <div className="eyebrow mb-3">Step 3 · Your career blueprint</div>
                <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">{st.name ? `${st.name}, here's` : "Here's"} the road to {role.title}.</h1>
              </div>
              <BlueprintReveal role={role} states={states} onComplete={() => setDone(true)} className="mx-auto mt-4 h-auto w-full max-w-[1000px]" />
              <AnimatePresence>
                {done && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-2 flex justify-center">
                    <Button onClick={() => router.push("/dashboard")} className="px-6">Enter your workspace <ArrowRight size={16} /></Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
