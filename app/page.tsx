import { CallsList } from "@/components/CallsList";
import { DashboardNav } from "@/components/DashboardNav";
import { MinutesMeter } from "@/components/MinutesMeter";
import { RequestsBoard } from "@/components/RequestsBoard";
import { StatsBar } from "@/components/StatsBar";
import { copy } from "@/lib/copy";

export default function DashboardPage() {
  return (
    <>
      <DashboardNav />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:py-10">
        <header>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-success">
              <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-success" />
              {copy.dashboard.live}
            </span>
            {copy.dashboard.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {copy.dashboard.title}
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">{copy.dashboard.intro}</p>
        </header>
        <StatsBar />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <RequestsBoard />
          <aside className="space-y-6">
            <MinutesMeter />
            <CallsList />
          </aside>
        </div>
      </main>
    </>
  );
}
