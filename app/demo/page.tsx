import { CallButton } from "@/components/CallButton";
import { DashboardNav } from "@/components/DashboardNav";
import { RequestsBoard } from "@/components/RequestsBoard";
import { copy } from "@/lib/copy";

export default function DemoPage() {
  return (
    <>
      <DashboardNav />
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 py-6 sm:py-8 lg:grid-cols-2">
        <section aria-labelledby="demo-title" className="space-y-6 lg:sticky lg:top-8 lg:self-start">
          <header>
            <h1 id="demo-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {copy.demo.title}
            </h1>
            <p className="mt-1 text-muted-foreground">{copy.demo.intro}</p>
          </header>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
            {copy.demo.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="rounded-xl border p-6">
            <CallButton />
          </div>
        </section>
        <RequestsBoard />
      </main>
    </>
  );
}
