export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-sign text-xl font-semibold whitespace-nowrap">
      <svg viewBox="0 0 34 28" className="h-7 w-auto" aria-hidden>
        <rect width="34" height="28" rx="4" className="fill-ink" />
        <path d="M6 7h13M6 12h8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M12 18v5M16 18v3M20 18v5M24 20v3M28 18v5" className="stroke-machine" strokeWidth="2.2" />
      </svg>
      Inbox IQ
    </span>
  );
}
