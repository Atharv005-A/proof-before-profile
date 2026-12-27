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

export function Brand() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2">
      <LogoMark />
      <span className="font-display text-xl font-semibold tracking-tight">SkillProof</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand />
        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link
            to="/assess"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            Take the test
          </Link>
          <Link
            to="/candidate"
            className="hidden rounded-md px-3 py-2 text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            activeProps={{ className: "text-foreground" }}
          >
            My records
          </Link>
          <Link
            to="/employer"
            className="rounded-md bg-primary px-3 py-2 text-primary-foreground transition-colors hover:bg-primary/90"
          >
            For employers
          </Link>
        </nav>
      </div>
    </header>
  );
}
