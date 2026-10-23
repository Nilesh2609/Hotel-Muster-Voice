import { copy } from "@/lib/copy";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:py-16">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {copy.home.title}
      </h1>
      <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400">
        {copy.home.intro}
      </p>
      <p className="mt-8 text-sm text-neutral-500">{copy.placeholder}</p>
    </main>
  );
}
