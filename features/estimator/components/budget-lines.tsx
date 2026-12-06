import { ChevronDown } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";

import type { Category, DestinationData, Estimate, Line, Rates, Tier, TripInput } from "../engine/types";
import { formatPeso } from "../format";
import { planHref } from "../params";
import { tierAmounts } from "../tier-amounts";
import { OverrideForm } from "./override-form";
import { TierPicker } from "./tier-picker";

interface BudgetLinesProps {
  input: TripInput;
  estimate: Estimate;
  data: DestinationData;
  rates: Rates;
  /** Category whose accordion row is open. */
  openId: string;
}

// Full class names so Tailwind generates them; same colors as the composition bar.
const DOT: Record<Category, string> = {
  stay: "bg-chart-1",
  food: "bg-chart-2",
  transport: "bg-chart-3",
  activities: "bg-chart-4",
};

function TierRow({ line, category, input, data, rates, open }: {
  line: Line;
  category: Category;
  input: TripInput;
  data: DestinationData;
  rates: Rates;
  open: boolean;
}) {
  const tier = line.tier;
  if (!tier) return null;
  // Each link carries `open` so the row stays open after the server round trip.
  const hrefFor = (next: Tier) =>
    `${planHref({ ...input, tiers: { ...input.tiers, [category]: next } })}&open=${category}`;
  const note = data.prices.find((p) => p.category === category && p.tier === tier)?.note;

  return (
    <li>
      <details name="lines" open={open} className="group">
        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          <span aria-hidden className={`size-3 shrink-0 rounded-full ${DOT[category]}`} />
          <span className="flex-1">
            <span className="block font-semibold">{line.label}</span>
            <span className="block text-sm capitalize text-muted-foreground">
              {line.overridden ? "Your price" : tier}
            </span>
          </span>
          <span className="font-semibold tabular-nums">{formatPeso(line.amount)}</span>
          <ChevronDown
            aria-hidden
            className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <div className="grid gap-3 px-4 pb-4">
          <TierPicker
            label={line.label}
            current={tier}
            hrefFor={hrefFor}
            amounts={tierAmounts(input, data, rates, category)}
          />
          <p className="text-sm leading-relaxed">{note}</p>
          {line.unverified && !line.overridden ? (
            <p className="text-sm text-muted-foreground">Price not checked yet.</p>
          ) : null}
          <OverrideForm input={input} line={line} openId={category} />
        </div>
      </details>
    </li>
  );
}

function FixedRow({
  line,
  input,
  removeHref,
}: {
  line: Line;
  input: TripInput;
  removeHref: string | null;
}) {
  return (
    <li className="flex items-start justify-between gap-4 p-4">
      <div className="grid gap-1">
        <span className="font-semibold">{line.label}</span>
        <span className="text-sm text-muted-foreground">{line.note}</span>
        {line.overridden ? <Badge className="w-fit">your price</Badge> : null}
        <OverrideForm input={input} line={line} />
        {removeHref ? (
          <Link href={removeHref} className="flex min-h-11 w-fit items-center text-sm font-semibold underline">
            Remove
          </Link>
        ) : null}
      </div>
      <span className="font-semibold tabular-nums">{formatPeso(line.amount)}</span>
    </li>
  );
}

export function BudgetLines({ input, estimate, data, rates, openId }: BudgetLinesProps) {
  const optionalIds = new Set(data.fees.filter((f) => f.optional).map((f) => f.id));
  const withFee = (id: string, on: boolean) =>
    planHref({ ...input, optionalFees: { ...input.optionalFees, [id]: on } });
  const removedFees = data.fees.filter((f) => f.optional && input.optionalFees[f.id] === false);
  const unchecked = estimate.lines.some((l) => l.unverified && !l.overridden);

  return (
    <div className="grid w-full max-w-2xl gap-4">
      {unchecked ? (
        <p className="w-fit rounded-full bg-notice px-4 py-1.5 text-sm font-semibold text-notice-foreground">
          Some prices are not checked yet. Confirm before booking.
        </p>
      ) : null}
      <ul className="divide-y overflow-hidden rounded-3xl border bg-card">
        {estimate.lines.map((line) =>
          line.tier && line.kind !== "flight" && line.kind !== "fee" ? (
            <TierRow
              key={line.id}
              line={line}
              category={line.kind}
              input={input}
              data={data}
              rates={rates}
              open={openId === line.id}
            />
          ) : (
            <FixedRow
              key={line.id}
              line={line}
              input={input}
              removeHref={optionalIds.has(line.id) ? withFee(line.id, false) : null}
            />
          ),
        )}
      </ul>
      {removedFees.length > 0 ? (
        <p className="text-sm">
          Removed:{" "}
          {removedFees.map((fee) => (
            <Link key={fee.id} href={withFee(fee.id, true)} className="mr-3 inline-flex min-h-11 items-center underline">
              add back {fee.label.toLowerCase()}
            </Link>
          ))}
        </p>
      ) : null}
      <p className="text-lg font-semibold">
        Total {formatPeso(estimate.total)}
        <span className="block text-sm font-normal text-muted-foreground">
          Cheapest {formatPeso(estimate.cheapest)} · Priciest {formatPeso(estimate.priciest)}
        </span>
      </p>
    </div>
  );
}
