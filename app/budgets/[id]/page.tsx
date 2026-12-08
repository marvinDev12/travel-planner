import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { PageWash } from "@/components/page-wash";
import { SiteHeader } from "@/components/site-header";
import { SharePanel } from "@/features/estimator/components/share-panel";
import { CompositionBar } from "@/features/estimator/components/composition-bar";
import { SnapshotTicket, SnapshotView } from "@/features/estimator/components/snapshot-view";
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
      <Link href="/budgets" className="flex min-h-11 w-fit items-center text-sm font-semibold underline transition-colors hover:text-primary">
        My budgets
      </Link>
      <div className="animate-rise">
        <SnapshotTicket name={data.name} estimate={estimate} />
      </div>
      <div className="grid animate-rise gap-4" style={{ animationDelay: "80ms" }}>
        <SnapshotView estimate={estimate} />
        <CompositionBar estimate={estimate} />
      </div>
      <div className="animate-rise" style={{ animationDelay: "160ms" }}>
        <SharePanel budgetId={id.data} shareUrl={shareUrl} />
      </div>
    </>
  );
}

export default function BudgetPage({ params }: { params: Params }) {
  return (
    <PageWash>
      <div className="mx-auto w-full max-w-md px-5 pt-4 lg:max-w-2xl">
        <SiteHeader />
      </div>
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-5 lg:max-w-2xl">
        <Suspense fallback={<p>Loading...</p>}>
          <Budget params={params} />
        </Suspense>
      </main>
    </PageWash>
  );
}
