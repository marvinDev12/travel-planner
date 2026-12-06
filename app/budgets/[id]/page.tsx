import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { SnapshotView } from "@/features/estimator/components/snapshot-view";
import { parseSnapshot } from "@/features/estimator/snapshot";
import { createClient } from "@/lib/supabase/server";

type Params = Promise<{ id: string }>;

async function Budget({ params }: { params: Params }) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();

  // Row level security limits this query to the signed-in owner's rows.
  const supabase = await createClient();
  const { data } = await supabase
    .from("budgets")
    .select("name, snapshot")
    .eq("id", id.data)
    .maybeSingle();
  const estimate = data && parseSnapshot(data.snapshot);
  if (!data || !estimate) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold">{data.name}</h1>
      <SnapshotView estimate={estimate} />
    </>
  );
}

export default function BudgetPage({ params }: { params: Params }) {
  return (
    <main className="min-h-screen flex flex-col items-center gap-4 p-5">
      <Suspense fallback={<p>Loading...</p>}>
        <Budget params={params} />
      </Suspense>
    </main>
  );
}
