"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, GitBranch, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Logo, Mark } from "@/components/Logo";
import { Button } from "@/components/ui";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase/client";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured } from "@/lib/supabase/config";
import { useAuth } from "@/lib/supabase/sync";

function Login() {
  const router = useRouter();
  const params = useSearchParams();
  const auth = useAuth();
  const loadDemo = useStore((s) => s.loadDemo);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState<"github" | "email" | "code" | null>(null);
  const [error, setError] = useState<string | null>(params.get("error"));
  const next = params.get("next") ?? "/dashboard";
  // Ask Supabase which providers are on, so a disabled one never sends people to a raw error page.
  const [githubOn, setGithubOn] = useState<boolean | null>(null);
  useEffect(() => {
    if (!supabaseConfigured) return;
    fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })
      .then((r) => r.json())
      .then((d: { external?: Record<string, boolean> }) => setGithubOn(Boolean(d.external?.github)))
      .catch(() => setGithubOn(true));
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) router.replace("/onboarding");
    else if (auth.status === "signed-in") router.replace(next);
  }, [auth.status, next, router]);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function github() {
    setBusy("github");
    setError(null);
    const { error } = await supabase()!.auth.signInWithOAuth({ provider: "github", options: { redirectTo: redirectTo() } });
    if (error) {
      setError(error.message);
      setBusy(null);
    }
  }

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setBusy("email");
    setError(null);
    const { error } = await supabase()!.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
    setBusy(null);
    if (error) setError(error.message);
    else setSent(true);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy("code");
    setError(null);
    const { error } = await supabase()!.auth.verifyOtp({ email, token: code.trim(), type: "email" });
    setBusy(null);
    if (error) setError(error.message);
  }

  return (
    <div className="relative grid min-h-screen bg-navy lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden border-r border-line lg:block">
        <div className="blueprint-grid absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(57,123,255,0.22),transparent_60%)]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/"><Logo /></Link>
          <div>
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
              <Mark size={72} />
            </motion.div>
            <h2 className="mt-8 max-w-md font-[family-name:var(--font-display)] text-4xl leading-tight font-semibold tracking-tight">Your career blueprint, saved and in sync.</h2>
            <p className="mt-4 max-w-md text-muted">Sign in to keep your evidence, roadmap and project progress across devices. Your data is private to your account.</p>
          </div>
          <div className="num text-[12px] tracking-[0.25em] text-dim">DISCOVER / DEVELOP / <span className="text-ice">ADVANCE</span></div>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-sm">
          <div className="mb-10 lg:hidden"><Logo /></div>
          <div className="eyebrow mb-3">Sign in</div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">Welcome to Keystone.</h1>
          <p className="mt-2 text-sm text-muted">New here? Signing in creates your account.</p>

          <Button onClick={github} disabled={busy !== null || githubOn === false} className="mt-8 w-full !bg-white py-3 !text-navy hover:!bg-white/90">
            {busy === "github" ? <Loader2 size={16} className="animate-spin" /> : <GitBranch size={16} />} Continue with GitHub
          </Button>
          <p className="mt-2 text-center text-[11px] text-dim">{githubOn === false ? "GitHub sign-in isn't enabled for this deployment yet — use email below." : "Signing in with GitHub also pre-fills your handle for evidence import."}</p>

          <div className="my-7 flex items-center gap-3 text-[11px] tracking-wider text-dim uppercase"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>

          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.form key="email" onSubmit={sendLink} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -12 }} className="space-y-3">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" autoComplete="email" className="w-full rounded-[10px] border border-line-strong bg-navy-deep/60 px-4 py-3 text-sm outline-none focus:border-electric" />
                <Button type="submit" variant="outline" disabled={busy !== null} className="w-full py-3">
                  {busy === "email" ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />} Email me a sign-in link
                </Button>
              </motion.form>
            ) : (
              <motion.form key="code" onSubmit={verify} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                <div className="rounded-[12px] border border-electric/30 bg-electric/[0.06] p-4 text-sm">
                  Check <span className="text-ice">{email}</span>. Open the link on this device, or enter the code from the email.
                </div>
                <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))} inputMode="numeric" placeholder="Code from the email" className="num w-full rounded-[10px] border border-line-strong bg-navy-deep/60 px-4 py-3 text-center text-lg tracking-[0.4em] outline-none focus:border-electric" />
                <Button type="submit" disabled={code.length < 6 || busy !== null} className="w-full py-3">{busy === "code" ? <Loader2 size={16} className="animate-spin" /> : "Verify and continue"}</Button>
                <button type="button" onClick={() => { setSent(false); setCode(""); }} className="flex items-center gap-1 text-xs text-muted hover:text-ink"><ArrowLeft size={12} /> Use a different email</button>
              </motion.form>
            )}
          </AnimatePresence>

          <AnimatePresence>{error && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-[10px] border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">{error}</motion.p>}</AnimatePresence>

          <div className="mt-10 border-t border-line pt-6 text-center">
            <button onClick={() => { loadDemo(); router.push("/dashboard"); }} className="text-sm text-muted hover:text-ink">Just looking? <span className="text-ice">Explore the demo profile →</span></button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}
