import Link from "next/link";
import { Plane } from "lucide-react";
import { Suspense } from "react";

import { PageWash } from "@/components/page-wash";
import { SiteHeader } from "@/components/site-header";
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
      <div className="grid animate-rise justify-items-center gap-4 rounded-3xl bg-card p-8 text-center ring-1 ring-primary/10">
        <svg aria-hidden viewBox="0 0 160 100" className="h-24 w-40">
          <circle cx={118} cy={30} r={16} fill="#FFB000" />
          <path d="M20 70 Q20 52 40 54 Q46 36 68 44 Q86 38 92 58 Q108 60 104 74 Z" fill="#c4ecf4" />
          <path d="M0 88 Q40 74 80 88 T160 88 V100 H0Z" fill="#c4ecf4" fillOpacity={0.7} />
          <path d="M30 40 L74 22 L56 46 L52 58 L46 48 Z" fill="#fff" stroke="#1b1b1b" strokeWidth={2} strokeLinejoin="round" />
        </svg>
        <p>
          No saved budgets yet.{" "}
          <Link href="/" className="font-semibold underline">
            Plan a trip
          </Link>{" "}
          and save it here.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid w-full gap-3">
      {data.map((budget, i) => {
        const estimate = parseSnapshot(budget.snapshot);
        return (
          <li key={budget.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
            <Link
              href={`/budgets/${budget.id}`}
              className="flex min-h-16 items-center gap-3 rounded-3xl bg-card p-4 ring-1 ring-primary/10 transition-all hover:-translate-y-0.5 hover:bg-accent hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <Plane aria-hidden className="size-5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 font-semibold">{budget.name}</span>
              <span className="text-right font-semibold tabular-nums">{estimate ? formatPeso(estimate.total) : "-"}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function BudgetsPage() {
  return (
    <PageWash>
      <div className="mx-auto w-full max-w-md px-5 pt-4 lg:max-w-2xl">
        <SiteHeader />
      </div>
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-5 lg:max-w-2xl">
        <h1 className="font-display text-3xl font-bold">My budgets</h1>
        <Suspense fallback={<p>Loading...</p>}>
          <BudgetList />
        </Suspense>
      </main>
    </PageWash>
  );
}
