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
    <header className="sticky top-0 z-20 border-b border-foreground bg-background">
      {/* Maroon band: the one brand colour, as on rennschuh.de. */}
      <div aria-hidden className="h-1.5 bg-primary" />
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span
            aria-hidden
            className="grid size-10 place-items-center bg-primary text-sm font-bold tracking-tight text-primary-foreground"
          >
            HR
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight">{copy.hotelName}</span>
            <span className="label-mono text-muted-foreground">{copy.nav.tagline}</span>
          </span>
        </Link>
        <nav aria-label={copy.nav.label}>
          <ul className="flex border border-foreground">
            {links.map(({ href, label }, i) => {
              const active = pathname === href;
              return (
                <li key={href} className={i > 0 ? "border-l border-foreground" : ""}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`label-mono inline-flex min-h-11 items-center gap-2 px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4 ${
                      active
                        ? "bg-primary font-semibold text-primary-foreground"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <span aria-hidden className={active ? "text-primary-foreground/70" : "text-muted-foreground"}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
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
