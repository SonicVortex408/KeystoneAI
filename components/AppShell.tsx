"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, Bot, Briefcase, Fingerprint, LayoutDashboard, Network, Search, Sprout } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/useKeystone";
import { ROLE_BY_ID } from "@/lib/roles";
import { useAuth } from "@/lib/supabase/sync";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";
import { Badge, cx } from "./ui";

export const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/garden", label: "Knowledge Garden", icon: Network },
  { href: "/skills", label: "Skill Intelligence", icon: Fingerprint },
  { href: "/projects", label: "Project Bloom", icon: Sprout },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/advisor", label: "AI Advisor", icon: Bot },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const mounted = useMounted();
  const { roleId, name, demo } = useStore();
  const auth = useAuth();
  // Local mode: no Supabase configured. Otherwise you need an account (or the demo profile).
  const waiting = auth.status === "loading" || (auth.status === "signed-in" && !auth.loaded && !demo);
  const needsLogin = auth.status === "signed-out" && !demo;
  useEffect(() => {
    if (!mounted || waiting) return;
    if (needsLogin) router.replace(`/login?next=${encodeURIComponent(path)}`);
    else if (!roleId) router.replace("/onboarding");
  }, [mounted, waiting, needsLogin, roleId, router, path]);
  if (!mounted || waiting || needsLogin || !roleId) return <ShellLoading />;
  const role = ROLE_BY_ID[roleId];
  const initials = (name || "You").slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen bg-navy">
      <aside className="sticky top-0 hidden h-screen w-[244px] shrink-0 flex-col border-r border-line bg-navy-deep/60 px-4 py-6 lg:flex">
        <Link href="/" className="mb-10 px-2">
          <Logo />
        </Link>
        <div className="eyebrow mb-3 px-3 text-dim">Workspace</div>
        <nav className="flex flex-col gap-0.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path.startsWith(href);
            return (
              <Link key={href} href={href} className={cx("relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm transition-colors", active ? "text-ink" : "text-muted hover:text-ink")}>
                {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-[10px] border border-line-strong bg-white/[0.04]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                {active && <motion.span layoutId="nav-bar" className="absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-electric" />}
                <Icon size={17} className={cx("relative", active && "text-electric")} />
                <span className="relative">{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto card p-4">
          <div className="eyebrow mb-2 text-dim">Target role</div>
          <div className="text-sm font-medium">{role.title}</div>
          <Link href="/onboarding" className="mt-3 inline-block text-xs text-ice hover:underline">Change direction →</Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-line bg-navy/80 px-6 backdrop-blur-xl lg:px-10">
          <div className="lg:hidden"><Logo compact /></div>
          <div className="flex h-9 max-w-md flex-1 items-center gap-2 rounded-[10px] border border-line bg-white/[0.02] px-3 text-sm text-dim">
            <Search size={15} />
            <span>Search skills, projects, opportunities…</span>
            <kbd className="ml-auto rounded border border-line px-1.5 text-[10px] num">⌘K</kbd>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {demo && <Badge tone="warn">Demo profile</Badge>}
            <button className="relative grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:text-ink" aria-label="Notifications">
              <Bell size={16} />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-electric" />
            </button>
            <AccountMenu initials={initials} />
          </div>
        </header>
        {/* Mobile nav */}
        <nav className="flex gap-1 overflow-x-auto border-b border-line px-4 py-2 lg:hidden scrollbar-thin">
          {NAV.map(({ href, label }) => (
            <Link key={href} href={href} className={cx("rounded-full px-3 py-1.5 text-xs whitespace-nowrap", path.startsWith(href) ? "bg-electric/15 text-ice" : "text-muted")}>{label}</Link>
          ))}
        </nav>
        <AnimatePresence mode="wait">
          <motion.main key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="mx-auto w-full max-w-[1320px] flex-1 px-6 py-8 lg:px-10">
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}

function ShellLoading() {
  return (
    <div className="grid min-h-screen place-items-center bg-navy">
      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.6, repeat: Infinity }}>
        <Logo compact />
      </motion.div>
    </div>
  );
}
