"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { copy } from "@/lib/copy";

const links = [
  { href: "/", label: copy.nav.dashboard },
  { href: "/demo", label: copy.nav.demo },
  { href: "/call", label: copy.nav.call },
] as const;

export function DashboardNav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground shadow-sm ring-2 ring-brass/60 ring-offset-2 ring-offset-background"
          >
            R
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-semibold">{copy.hotelName}</span>
            <span className="text-xs text-muted-foreground">{copy.nav.tagline}</span>
          </span>
        </Link>
        <nav aria-label={copy.nav.label}>
          <ul className="flex gap-1 rounded-full border bg-card/70 p-1 shadow-xs">
            {links.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
