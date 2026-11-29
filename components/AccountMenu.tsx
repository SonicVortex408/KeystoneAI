"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Cloud, CloudOff, HardDrive, Loader2, LogIn, LogOut, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { reloadFromCloud, signOut, useAuth } from "@/lib/supabase/sync";
import { cx } from "./ui";

export function AccountMenu({ initials }: { initials: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const auth = useAuth();
  const { demo, reset } = useStore();

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const signedIn = auth.status === "signed-in";
  const status = demo
    ? { icon: HardDrive, text: "Demo data — not saved to your account", tone: "text-warn" }
    : !signedIn
      ? { icon: HardDrive, text: "Saved on this device only", tone: "text-muted" }
      : auth.sync === "syncing"
        ? { icon: Loader2, text: "Syncing…", tone: "text-ice", spin: true }
        : auth.sync === "error"
          ? { icon: CloudOff, text: auth.error ?? "Sync failed", tone: "text-warn" }
          : { icon: Cloud, text: "Synced to your account", tone: "text-good" };

  async function exitDemo() {
    setOpen(false);
    if (signedIn) await reloadFromCloud();
    else {
      reset();
      router.push(auth.status === "unconfigured" ? "/onboarding" : "/login");
    }
  }

  const item = "flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-sm text-muted hover:bg-white/[0.05] hover:text-ink";

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-electric to-ice text-xs font-semibold text-navy" aria-label="Account">
        {auth.avatar && !demo ? <img src={auth.avatar} alt="" className="h-full w-full object-cover" /> : initials}
        {signedIn && !demo && <span className={cx("absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-navy", auth.sync === "error" ? "bg-warn" : "bg-good")} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.16 }} className="absolute top-12 right-0 z-50 w-72 origin-top-right rounded-[14px] border border-line-strong bg-surface p-2 shadow-2xl shadow-black/40">
            <div className="border-b border-line px-3 pt-2 pb-3">
              <div className="truncate text-sm font-medium">{signedIn ? auth.email : auth.status === "unconfigured" ? "Local mode" : "Not signed in"}</div>
              <div className={cx("mt-1.5 flex items-start gap-1.5 text-xs", status.tone)}>
                <status.icon size={13} className={cx("mt-px shrink-0", "spin" in status && status.spin && "animate-spin")} />
                <span>{status.text}</span>
              </div>
            </div>
            <div className="pt-2">
              {demo && <button onClick={exitDemo} className={item}><RotateCcw size={15} />{signedIn ? "Exit demo — back to my data" : "Exit demo"}</button>}
              {auth.status === "signed-out" && <button onClick={() => router.push("/login")} className={item}><LogIn size={15} />Sign in to save your progress</button>}
              {signedIn && (
                <button onClick={async () => { setOpen(false); await signOut(); router.push("/login"); }} className={item}>
                  <LogOut size={15} />Sign out
                </button>
              )}
              {auth.status === "unconfigured" && !demo && <button onClick={() => { reset(); router.push("/onboarding"); }} className={item}><RotateCcw size={15} />Reset local data</button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
