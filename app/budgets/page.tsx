import Link from "next/link";
import { Suspense } from "react";

import { formatPeso } from "@/features/estimator/format";
import { parseSnapshot } from "@/features/estimator/snapshot";
import { createClient } from "@/lib/supabase/server";

async function BudgetList() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budgets")
    .select("id, name, created_at, snapshot")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load budgets: ${error.message}`);
  if (data.length === 0) {
    return (
      <p>
        No saved budgets yet.{" "}
        <Link href="/" className="font-semibold underline">
          Plan a trip
        </Link>{" "}
        and save it here.
      </p>
    );
  }

  return (
    <ul className="w-full divide-y overflow-hidden rounded-3xl border bg-card">
      {data.map((budget) => {
        const estimate = parseSnapshot(budget.snapshot);
        return (
          <li key={budget.id}>
            <Link
              href={`/budgets/${budget.id}`}
              className="flex min-h-16 items-center justify-between gap-4 p-4 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span className="font-semibold">{budget.name}</span>
              <span className="font-semibold tabular-nums">{estimate ? formatPeso(estimate.total) : "-"}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function BudgetsPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 p-5 lg:max-w-2xl">
      <h1 className="font-display text-3xl font-bold">My budgets</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <BudgetList />
      </Suspense>
    </main>
  );
}
