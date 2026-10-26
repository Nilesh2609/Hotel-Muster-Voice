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
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <span className="font-semibold">{copy.hotelName}</span>
        <nav aria-label={copy.nav.label}>
          <ul className="flex gap-1">
            {links.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring ${
                      active ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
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
