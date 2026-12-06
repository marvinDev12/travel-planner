import { EnvVarWarning } from "@/components/env-var-warning";
import { AuthButton } from "@/components/auth-button";
import { TripForm } from "@/features/estimator/components/trip-form";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";
import { Suspense } from "react";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-10 pt-4 lg:max-w-5xl">
      <header className="flex min-h-12 items-center justify-between gap-3 text-sm">
        <Link href="/" className="flex min-h-11 items-center font-display text-lg font-bold">
          Travel Planner
        </Link>
        {!hasEnvVars ? (
          <EnvVarWarning />
        ) : (
          <Suspense>
            <AuthButton />
          </Suspense>
        )}
      </header>
      <div className="flex flex-1 flex-col lg:flex-row lg:items-center lg:gap-20">
        <div className="mt-8 lg:mt-0 lg:flex-1">
          <h1 className="text-balance font-display text-4xl font-bold leading-[1.05] lg:text-6xl">
            What will your trip really cost?
          </h1>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-foreground/80">
            Pick where you are going and when. You get a peso estimate you can adjust line by line.
          </p>
        </div>
        <div className="mt-8 rounded-3xl bg-card p-5 shadow-sm ring-1 ring-primary/10 lg:mt-0 lg:w-[440px] lg:p-7">
          <TripForm />
        </div>
      </div>
    </main>
  );
}
