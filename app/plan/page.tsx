import Link from "next/link";
import { Suspense } from "react";

import { PageWash } from "@/components/page-wash";
import { SiteHeader } from "@/components/site-header";
import { BudgetLines } from "@/features/estimator/components/budget-lines";
import { PlanReady } from "@/features/estimator/components/calculating-provider";
import { CompositionBar } from "@/features/estimator/components/composition-bar";
import { RateCredit } from "@/features/estimator/components/rate-credit";
import { SaveBudgetForm } from "@/features/estimator/components/save-budget-form";
import { TotalBar } from "@/features/estimator/components/total-bar";
import { TripTicket } from "@/features/estimator/components/trip-ticket";
import { getDestination } from "@/features/estimator/destinations-repo";
import { estimate } from "@/features/estimator/engine/estimate";
import { destinationId, parseTripParams } from "@/features/estimator/params";
import { hasRatesFor } from "@/features/estimator/rates";
import { getRates } from "@/features/estimator/rates-live";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Plan({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const id = destinationId(params);
  const data = id ? await getDestination(id) : null;
  const input = data && parseTripParams(params, data);
  // Not redirect("/"): the loading screen would never close, and the kept-alive route would redirect again.
  if (!input || !data) {
    return (
      <>
        <PlanReady />
        <p role="alert">
          This trip could not be loaded. <Link href="/" className="font-semibold underline">Back to search</Link>
        </p>
      </>
    );
  }

  const rates = await getRates();
  if (!hasRatesFor(data, rates)) {
    return (
      <>
        <PlanReady />
        <p role="alert">Exchange rates are unavailable right now. Please try again in a few minutes.</p>
      </>
    );
  }
  const result = estimate(input, data, rates);
  // Only compared against category ids, so any other value just leaves every row closed.
  const openId = typeof params["open"] === "string" ? params["open"] : "stay";
  return (
    <>
      <div className="contents lg:sticky lg:top-6 lg:grid lg:gap-4">
        <Link href="/" className="flex min-h-11 w-fit items-center text-sm font-semibold underline transition-colors hover:text-primary">
          Edit trip
        </Link>
        <h1 className="sr-only">{data.name} budget</h1>
        <div className="animate-rise">
          <TripTicket input={input} estimate={result} data={data} />
        </div>
        <div className="order-last animate-rise lg:order-none" style={{ animationDelay: "160ms" }}>
          <CompositionBar estimate={result} />
        </div>
      </div>
      <div className="grid animate-rise gap-4" style={{ animationDelay: "80ms" }}>
        <p className="text-sm text-muted-foreground">Prices are estimates.</p>
        {data.entryFeesChecked ? null : (
          <p className="rounded-2xl bg-notice px-4 py-2 text-sm font-semibold text-notice-foreground">
            Entry fees for this country are not checked. Confirm visa and taxes before you book.
          </p>
        )}
        <BudgetLines input={input} estimate={result} data={data} rates={rates} openId={openId} />
        <RateCredit />
        <SaveBudgetForm input={input} defaultName={`${data.name} trip`} />
      </div>
      <TotalBar estimate={result} />
      <PlanReady />
    </>
  );
}

// searchParams is request data, so it must be read under Suspense (cacheComponents is on).
export default function PlanPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageWash>
      <div className="mx-auto w-full max-w-md px-5 pt-4 lg:max-w-5xl">
        <SiteHeader />
      </div>
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-5 pb-32 lg:grid lg:max-w-5xl lg:grid-cols-[380px_1fr] lg:items-start lg:gap-x-10 lg:pb-5">
        <Suspense fallback={null}>
          <Plan searchParams={searchParams} />
        </Suspense>
      </main>
    </PageWash>
  );
}
