export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path d="M3 28V18c0-6 3-10 7.5-12l2.5 7.5c-3 1-4.5 3-4.5 5.5V28H3Z" fill="#8EB4FF" fillOpacity=".35" />
      <path d="M29 28V18c0-6-3-10-7.5-12L19 13.5c3 1 4.5 3 4.5 5.5V28H29Z" fill="#8EB4FF" fillOpacity=".35" />
      <path d="M11.5 3.5h9l-2.1 9.3h-4.8L11.5 3.5Z" fill="#397BFF" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Mark />
      {!compact && (
        <span className="font-[family-name:var(--font-display)] text-[15px] font-semibold tracking-[0.2em]">
          KEYSTONE <span className="text-electric">AI</span>
        </span>
      )}
    </span>
  );
}
