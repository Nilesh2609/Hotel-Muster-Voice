"use client";

import { CallButton } from "@/components/CallButton";
import { DashboardNav } from "@/components/DashboardNav";
import { RequestsBoard } from "@/components/RequestsBoard";
import { useCopy } from "@/components/LanguageProvider";

export default function DemoPage() {
  const copy = useCopy();
  return (
    <>
      <DashboardNav />
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-4 py-8 sm:py-12 lg:grid-cols-2 lg:gap-12">
        <section aria-labelledby="demo-title" className="space-y-8 lg:sticky lg:top-28 lg:self-start">
          <header className="space-y-3">
            <h1 id="demo-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
              {copy.demo.title}
            </h1>
            <p className="text-muted-foreground">{copy.demo.intro}</p>
          </header>
          <ol className="border-t border-foreground">
            {copy.demo.steps.map((step) => (
              <li key={step} className="flex items-baseline gap-4 border-b border-border py-3 text-sm">
                <span aria-hidden className="size-2 shrink-0 translate-y-[-1px] bg-primary" />
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <CallButton />
        </section>
        <RequestsBoard />
      </main>
    </>
  );
}
