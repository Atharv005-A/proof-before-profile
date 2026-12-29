import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-7", className)} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <path
        d="M18 33.5l9.5 9.5L46 22"
        fill="none"
        className="stroke-proof"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2">
      <LogoMark />
      <span className={cn("font-display text-xl font-semibold tracking-tight", compact && "max-[359px]:sr-only")}>SkillProof</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand compact />
        <nav className="flex min-w-0 items-center gap-0.5 whitespace-nowrap text-sm font-medium sm:gap-2">
          <Link
            to="/assess"
            className="rounded-md px-2 py-2 text-muted-foreground transition-colors hover:text-foreground sm:px-3"
            activeProps={{ className: "text-foreground" }}
          >
            <span className="sm:hidden">Test</span><span className="hidden sm:inline">Take the test</span>
          </Link>
          <Link
            to="/candidate"
            className="rounded-md px-2 py-2 text-muted-foreground transition-colors hover:text-foreground sm:px-3"
            activeProps={{ className: "text-foreground" }}
          >
            <span className="sm:hidden">Records</span><span className="hidden sm:inline">My records</span>
          </Link>
          <Link
            to="/employer"
            className="rounded-md bg-primary px-2.5 py-2 text-primary-foreground transition-colors hover:bg-primary/90 sm:px-3"
          >
            <span className="sm:hidden">Employers</span><span className="hidden sm:inline">For employers</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
