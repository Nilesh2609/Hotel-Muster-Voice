"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { setLang, useCopy, useLang } from "@/components/LanguageProvider";
import type { Lang } from "@/lib/copy";

const links = [
  { href: "/", key: "dashboard" },
  { href: "/demo", key: "demo" },
  { href: "/call", key: "call" },
] as const;

const langs: { value: Lang; label: string; name: string }[] = [
  { value: "de", label: "DE", name: "Deutsch" },
  { value: "en", label: "EN", name: "English" },
];

export function DashboardNav() {
  const copy = useCopy();
  const lang = useLang();
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-foreground bg-background">
      {/* Maroon band: the one brand colour, as on rennschuh.de. */}
      <div aria-hidden className="h-1.5 bg-primary" />
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-2 px-4 py-2">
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
        {/* Phone: logo + language on the first row, menu below. Wider: one row. */}
        <nav aria-label={copy.nav.label} className="order-3 w-full sm:order-2 sm:ml-auto sm:w-auto">
          <ul className="flex border border-foreground">
            {links.map(({ href, key }, i) => {
              const active = pathname === href;
              return (
                <li key={href} className={i > 0 ? "border-l border-foreground" : ""}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`label-mono inline-flex min-h-11 items-center px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4 ${
                      active ? "bg-primary font-semibold text-primary-foreground" : "text-foreground hover:bg-muted"
                    }`}
                  >
                    {copy.nav[key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* Language switch: the pressed one is inverted (and announced as pressed). */}
        <div role="group" aria-label={copy.nav.language} className="order-2 flex border border-foreground sm:order-3">
          {langs.map(({ value, label, name }, i) => (
            <button
              key={value}
              type="button"
              lang={value}
              aria-label={name}
              aria-pressed={lang === value}
              onClick={() => setLang(value)}
              className={`label-mono min-h-11 min-w-11 px-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                i > 0 ? "border-l border-foreground" : ""
              } ${lang === value ? "bg-foreground font-semibold text-background" : "hover:bg-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
