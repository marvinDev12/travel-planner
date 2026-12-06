import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BudgetLines } from "@/features/estimator/components/budget-lines";
import { SaveBudgetForm } from "@/features/estimator/components/save-budget-form";
import { destinations } from "@/features/estimator/data";
import { estimate } from "@/features/estimator/engine/estimate";
import { parseTripParams } from "@/features/estimator/params";
import { placeholderRates } from "@/features/estimator/rates";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Plan({ searchParams }: { searchParams: SearchParams }) {
  const input = parseTripParams(await searchParams);
  const data = input && destinations[input.destination];
  if (!input || !data) redirect("/");

  const result = estimate(input, data, placeholderRates);
  return (
    <>
      <h1 className="text-2xl font-bold">{data.name} budget</h1>
      <p className="text-sm text-muted-foreground">
        {input.travelers} traveler(s), {result.nights} nights, from {input.from}. Prices are
        estimates.
      </p>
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
