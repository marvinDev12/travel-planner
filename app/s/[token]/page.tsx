import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SnapshotView } from "@/features/estimator/components/snapshot-view";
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
      <h1 className="text-2xl font-bold">{shared.name}</h1>
      <p className="text-sm text-muted-foreground">
        Saved {new Date(shared.created_at).toLocaleDateString("en-PH")}. Prices are estimates.
      </p>
      <SnapshotView estimate={estimate} />
      <Link href="/" className="underline">
        Plan your own trip budget
      </Link>
    </>
  );
}

export default function SharedBudgetPage({ params }: { params: Params }) {
  return (
    <main className="min-h-screen flex flex-col items-center gap-4 p-5">
      <Suspense fallback={<p>Loading...</p>}>
        <SharedBudget params={params} />
      </Suspense>
    </main>
  );
}
