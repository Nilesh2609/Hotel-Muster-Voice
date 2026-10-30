import { CallButton } from "@/components/CallButton";
import { DashboardNav } from "@/components/DashboardNav";
import { RequestsBoard } from "@/components/RequestsBoard";
import { copy } from "@/lib/copy";

export default function DemoPage() {
  return (
    <>
      <DashboardNav />
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 py-8 sm:py-10 lg:grid-cols-2 lg:gap-12">
        <section aria-labelledby="demo-title" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <header>
            <h1 id="demo-title" className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {copy.demo.title}
            </h1>
            <p className="mt-2 text-muted-foreground">{copy.demo.intro}</p>
          </header>
          <ol className="space-y-3">
            {copy.demo.steps.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-sm">
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-brass/15 font-display font-semibold text-brass-foreground"
                >
                  {i + 1}
                </span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
          <div className="rounded-[2rem] border bg-card px-6 py-8 shadow-xl shadow-primary/5">
            <CallButton />
          </div>
        </section>
        <RequestsBoard />
      </main>
    </>
  );
}
