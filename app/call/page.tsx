import { CallButton } from "@/components/CallButton";
import { DashboardNav } from "@/components/DashboardNav";
import { copy } from "@/lib/copy";

export default function CallPage() {
  return (
    <>
      <DashboardNav />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="rounded-[2rem] border bg-card/90 px-6 py-10 shadow-xl shadow-primary/5 backdrop-blur sm:px-10">
          <header className="mb-8 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass-foreground">
              {copy.home.location}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">{copy.hotelName}</h1>
            <div aria-hidden className="mx-auto mt-4 h-px w-16 bg-brass" />
            <p className="mt-4 text-base text-muted-foreground">{copy.home.intro}</p>
            <p className="mt-3 text-sm font-medium text-primary">{copy.call.languages}</p>
          </header>
          <CallButton />
        </div>
      </main>
    </>
  );
}
