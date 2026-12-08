import Link from "next/link";

type Crumb = { label: string; href?: string };

export function SiteHeader({ crumbs }: { crumbs?: Crumb[] }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-bg px-6 py-5 sm:px-10">
      <div className="flex min-w-0 flex-wrap items-center gap-4">
        <Link href="/" className="flex items-center gap-3 text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="2.2" aria-hidden="true">
              <circle cx="5" cy="12" r="2.5" />
              <circle cx="19" cy="6" r="2.5" />
              <circle cx="19" cy="18" r="2.5" />
              <path d="M7.3 11 16.7 7M7.3 13l9.4 4" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold">8 Frames</span>
        </Link>
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-[13px] text-ink-muted">
            {crumbs.map((c, i) => (
              <span key={c.label} className="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                {c.href && i < crumbs.length - 1 ? (
                  <Link href={c.href} className="text-ink-muted hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-ink" aria-current="page">
                    {c.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
        )}
      </div>
      <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="Main">
        <Link href="/#map" className="rounded-lg bg-surface-raised px-4 py-2.5 text-ink">
          Course map
        </Link>
        <span className="px-4 py-2.5 text-ink-muted">Notebook</span>
        <span className="flex items-center gap-2 px-4 py-2.5 text-ink-muted">
          My notes
          <span className="rounded-md bg-note px-1.5 font-mono text-xs text-on-note">0</span>
        </span>
      </nav>
    </header>
  );
}
