import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { SharePanel } from "@/features/estimator/components/share-panel";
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
    .select("name, snapshot, share_token")
    .eq("id", id.data)
    .maybeSingle();
  const estimate = data && parseSnapshot(data.snapshot);
  if (!data || !estimate) notFound();

  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const shareUrl = data.share_token ? `${protocol}://${host}/s/${data.share_token}` : null;

  return (
    <>
      <h1 className="text-2xl font-bold">{data.name}</h1>
      <SnapshotView estimate={estimate} />
      <div className="w-full max-w-2xl">
        <SharePanel budgetId={id.data} shareUrl={shareUrl} />
      </div>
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
