import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageWash } from "@/components/page-wash";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { CompositionBar } from "@/features/estimator/components/composition-bar";
import { SnapshotTicket, SnapshotView } from "@/features/estimator/components/snapshot-view";
import { formatSavedDate } from "@/features/estimator/format";
import { parseSnapshot } from "@/features/estimator/snapshot";
import { createClient } from "@/lib/supabase/server";

type Params = Promise<{ token: string }>;

// Shared budgets are private-by-link, so keep them out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

async function SharedBudget({ params }: { params: Params }) {
  const { token } = await params;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_shared_budget", { token });
  const shared = data?.[0];
  const estimate = shared && parseSnapshot(shared.snapshot);
  if (!shared || !estimate) notFound();

  return (
    <>
      <div className="animate-rise">
        <SnapshotTicket
          name={shared.name}
          estimate={estimate}
          caption={`Saved ${formatSavedDate(shared.created_at)}.`}
        />
      </div>
      <div className="grid animate-rise gap-4" style={{ animationDelay: "80ms" }}>
        <p className="text-sm text-muted-foreground">Prices are estimates.</p>
        <SnapshotView estimate={estimate} />
        <CompositionBar estimate={estimate} />
      </div>
      <Link
        href="/"
        className={buttonVariants({ variant: "cta" }) + " w-fit animate-rise font-bold"}
        style={{ animationDelay: "160ms" }}
      >
        Plan your own trip budget
      </Link>
    </>
  );
}

export default function SharedBudgetPage({ params }: { params: Params }) {
  return (
    <PageWash>
      <div className="mx-auto w-full max-w-md px-5 pt-4 lg:max-w-2xl">
        <SiteHeader />
      </div>
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-5 lg:max-w-2xl">
        <Suspense fallback={<p>Loading...</p>}>
          <SharedBudget params={params} />
        </Suspense>
      </main>
    </PageWash>
  );
}
