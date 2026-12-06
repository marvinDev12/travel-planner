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
  if (data.length === 0) return <p>No saved budgets yet.</p>;

  return (
    <ul className="divide-y rounded-md border w-full max-w-2xl">
      {data.map((budget) => {
        const estimate = parseSnapshot(budget.snapshot);
        return (
          <li key={budget.id} className="flex justify-between gap-4 p-3">
            <Link href={`/budgets/${budget.id}`} className="font-medium underline">
              {budget.name}
            </Link>
            <span className="tabular-nums">{estimate ? formatPeso(estimate.total) : "-"}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function BudgetsPage() {
  return (
    <main className="min-h-screen flex flex-col items-center gap-4 p-5">
      <h1 className="text-2xl font-bold">My budgets</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <BudgetList />
      </Suspense>
    </main>
  );
}
