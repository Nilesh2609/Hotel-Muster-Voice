"use client";

import { CallButton } from "@/components/CallButton";
import { DashboardNav } from "@/components/DashboardNav";
import { useCopy } from "@/components/LanguageProvider";

export default function CallPage() {
  const copy = useCopy();
  return (
    <>
      <DashboardNav />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-8 sm:justify-center sm:py-12">
        <header className="mb-8 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <p className="label-mono text-muted-foreground">{copy.home.location}</p>
            <span
              aria-hidden
              className="grid size-14 shrink-0 place-items-center bg-primary text-xl font-bold tracking-tight text-primary-foreground"
            >
              HR
            </span>
          </div>
          <h1 className="text-6xl font-bold leading-[0.9] tracking-tighter">{copy.hotelName}</h1>
          <div aria-hidden className="h-1 w-16 bg-primary" />
          <p className="text-base leading-relaxed text-muted-foreground">{copy.home.intro}</p>
        </header>
        <CallButton />
      </main>
    </>
  );
}
