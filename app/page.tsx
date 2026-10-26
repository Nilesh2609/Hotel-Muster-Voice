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
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:py-8">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{copy.dashboard.title}</h1>
          <p className="mt-1 text-muted-foreground">{copy.dashboard.intro}</p>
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
