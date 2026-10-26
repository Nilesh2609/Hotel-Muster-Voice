import { CallButton } from "@/components/CallButton";
import { DashboardNav } from "@/components/DashboardNav";
import { copy } from "@/lib/copy";

export default function CallPage() {
  return (
    <>
      <DashboardNav />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <header className="mb-10 text-center">
          <p className="text-sm text-muted-foreground">{copy.home.location}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{copy.hotelName}</h1>
          <p className="mt-3 text-base text-muted-foreground">{copy.home.intro}</p>
        </header>
        <CallButton />
      </main>
    </>
  );
}
