import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BudgetLines } from "@/features/estimator/components/budget-lines";
import { CompositionBar } from "@/features/estimator/components/composition-bar";
import { SaveBudgetForm } from "@/features/estimator/components/save-budget-form";
import { TotalBar } from "@/features/estimator/components/total-bar";
import { TripTicket } from "@/features/estimator/components/trip-ticket";
import { destinations } from "@/features/estimator/data";
import { estimate } from "@/features/estimator/engine/estimate";
import { parseTripParams } from "@/features/estimator/params";
import { getRates } from "@/features/estimator/rates-live";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Plan({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const input = parseTripParams(params);
  const data = input && destinations[input.destination];
  if (!input || !data) redirect("/");

  const rates = await getRates();
  const result = estimate(input, data, rates);
  // Only compared against category ids, so any other value just leaves every row closed.
  const openId = typeof params["open"] === "string" ? params["open"] : "stay";
  return (
    <>
      <div className="contents lg:sticky lg:top-6 lg:grid lg:gap-4">
        <Link href="/" className="flex min-h-11 w-fit items-center text-sm font-semibold underline">
          Edit trip
        </Link>
        <h1 className="sr-only">{data.name} budget</h1>
        <TripTicket input={input} estimate={result} data={data} />
        <div className="order-last lg:order-none">
          <CompositionBar estimate={result} />
        </div>
      </div>
      <div className="grid gap-4">
        <p className="text-sm text-muted-foreground">Prices are estimates.</p>
        <BudgetLines input={input} estimate={result} data={data} rates={rates} openId={openId} />
        <SaveBudgetForm input={input} defaultName={`${data.name} trip`} />
      </div>
      <TotalBar estimate={result} />
    </>
  );
}

// searchParams is request data, so it must be read under Suspense (cacheComponents is on).
export default function PlanPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 p-5 pb-32 lg:grid lg:max-w-5xl lg:grid-cols-[380px_1fr] lg:items-start lg:gap-x-10 lg:pb-5">
      <Suspense fallback={<p>Loading budget...</p>}>
        <Plan searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
