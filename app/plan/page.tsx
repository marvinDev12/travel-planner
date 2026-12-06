import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BudgetLines } from "@/features/estimator/components/budget-lines";
import { SaveBudgetForm } from "@/features/estimator/components/save-budget-form";
import { TripTicket } from "@/features/estimator/components/trip-ticket";
import { destinations } from "@/features/estimator/data";
import { estimate } from "@/features/estimator/engine/estimate";
import { parseTripParams } from "@/features/estimator/params";
import { getRates } from "@/features/estimator/rates-live";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Plan({ searchParams }: { searchParams: SearchParams }) {
  const input = parseTripParams(await searchParams);
  const data = input && destinations[input.destination];
  if (!input || !data) redirect("/");

  const result = estimate(input, data, await getRates());
  return (
    <>
      <Link href="/" className="w-full max-w-2xl py-2 text-sm font-semibold underline">
        Edit trip
      </Link>
      <h1 className="sr-only">{data.name} budget</h1>
      <TripTicket input={input} estimate={result} data={data} />
      <p className="text-sm text-muted-foreground">Prices are estimates.</p>
      <BudgetLines input={input} estimate={result} data={data} />
      <SaveBudgetForm input={input} defaultName={`${data.name} trip`} />
    </>
  );
}

// searchParams is request data, so it must be read under Suspense (cacheComponents is on).
export default function PlanPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="min-h-screen flex flex-col items-center gap-4 p-5">
      <Suspense fallback={<p>Loading budget...</p>}>
        <Plan searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
