import { AgentToggle } from "@/components/AgentToggle";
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
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-6 sm:py-8">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        <header className="space-y-2">
          <p className="label-mono flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
            <span>{copy.hotelName}</span>
            <span aria-hidden>/</span>
            <span>{copy.dashboard.eyebrow}</span>
            <span aria-hidden>/</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
              <span aria-hidden className="animate-lamp size-2 bg-primary" />
              {copy.dashboard.live}
            </span>
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {copy.dashboard.title}
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground">{copy.dashboard.intro}</p>
        </header>
        <AgentToggle />
        </div>
        <StatsBar />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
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
