"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import type { Status } from "@/lib/mastery";
import { STATUS_LABEL } from "@/lib/mastery";

export const cx = clsx;

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("card p-5", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="font-[family-name:var(--font-display)] text-[15px] font-medium text-ink">{children}</h3>
      {aside}
    </div>
  );
}

export function Button({ variant = "primary", className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" }) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-electric text-white hover:bg-[#4c88ff]",
        variant === "outline" && "border border-line-strong text-ink hover:border-ice/50 hover:bg-white/[0.03]",
        variant === "ghost" && "text-muted hover:bg-white/[0.04] hover:text-ink",
        className,
      )}
      {...rest}
    />
  );
}

export function Badge({ tone = "default", children, className }: { tone?: "default" | "blue" | "good" | "warn" | "dim"; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        tone === "default" && "border-line-strong text-muted",
        tone === "blue" && "border-electric/40 bg-electric/10 text-ice",
        tone === "good" && "border-good/30 bg-good/10 text-good",
        tone === "warn" && "border-warn/30 bg-warn/10 text-warn",
        tone === "dim" && "border-line text-dim",
        className,
      )}
    >
      {children}
    </span>
  );
}

export const STATUS_COLOR: Record<Status, string> = {
  "not-started": "#3a4763",
  introduced: "#5c6884",
  practising: "#8EB4FF",
  proficient: "#397BFF",
  mastered: "#FFFFFF",
};

export function StatusPill({ status, selfOnly }: { status: Status; selfOnly?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span className="h-2 w-2 rounded-full" style={{ background: STATUS_COLOR[status], boxShadow: status === "proficient" ? "0 0 8px #397BFF" : undefined }} />
      {STATUS_LABEL[status]}
      {selfOnly && <span className="text-warn">· self-reported</span>}
    </span>
  );
}

/** Five-step evidence ladder: not started → mastered. */
export function Ladder({ status }: { status: Status }) {
  const order: Status[] = ["introduced", "practising", "proficient", "mastered"];
  const i = order.indexOf(status);
  return (
    <span className="inline-flex gap-[3px]" aria-label={STATUS_LABEL[status]}>
      {order.map((s, k) => (
        <span key={s} className="h-1.5 w-4 rounded-full" style={{ background: k <= i ? STATUS_COLOR[order[Math.min(i, 3)]] : "rgb(142 180 255 / 0.12)" }} />
      ))}
    </span>
  );
}

export function Ring({ value, size = 148, stroke = 10, children }: { value: number | null; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8EB4FF" />
            <stop offset="1" stopColor="#397BFF" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgb(142 180 255 / 0.1)" strokeWidth={stroke} fill="none" />
        {value !== null && (
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="url(#ring)"
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - value / 100) }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

export function Bar({ value, tone = "blue" }: { value: number; tone?: "blue" | "ice" | "white" }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
      <motion.div
        className="h-full rounded-full"
        style={{ background: tone === "blue" ? "linear-gradient(90deg,#2a62d6,#397BFF)" : tone === "ice" ? "#8EB4FF" : "#fff" }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

export function PageHeader({ eyebrow, title, sub, aside }: { eyebrow: string; title: React.ReactNode; sub?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="eyebrow mb-3">{eyebrow}</div>
        <h1 className="font-[family-name:var(--font-display)] text-[32px] leading-tight font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-[15px] text-muted">{sub}</p>}
      </div>
      {aside}
    </div>
  );
}
