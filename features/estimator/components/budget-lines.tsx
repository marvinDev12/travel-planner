import { ChevronDown } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import type { Category, DestinationData, Estimate, Line, Rates, Tier, TripInput } from "../engine/types";
import { formatBasis, formatPeso } from "../format";
import { planHref } from "../params";
import { tierAmounts } from "../tier-amounts";
import { FeesGroup, FlightRow } from "./fixed-lines";
import { OverrideForm } from "./override-form";
import { PriceDetails } from "./price-details";
import { SourceLinks } from "./source-links";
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
  const hrefs = { local: hrefFor("local"), mid: hrefFor("mid"), popular: hrefFor("popular") };
  const price = data.prices.find((p) => p.category === category && p.tier === tier);

  return (
    <li>
      <details name="lines" open={open} className="group">
        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring transition-colors hover:bg-accent/60 active:bg-accent">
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
        <div className="grid gap-3 px-4 pb-4 pt-2">
          <TierPicker
            label={line.label}
            current={tier}
            hrefs={hrefs}
            amounts={tierAmounts(input, data, rates, category)}
          />
          <OverrideForm input={input} line={line} openId={category} />
          <PriceDetails
            basis={line.overridden || !price ? undefined : formatBasis(price.amount, data.currency, price.unit)}
            note={price?.note}
          />
          {line.unverified && !line.overridden ? (
            <Badge className="w-fit border-transparent bg-notice text-notice-foreground shadow-none hover:bg-notice">Price not checked yet</Badge>
          ) : null}
          {line.overridden ? null : <SourceLinks urls={line.sources} />}
        </div>
      </details>
    </li>
  );
}

export function BudgetLines({ input, estimate, data, rates, openId }: BudgetLinesProps) {
  const unchecked = estimate.lines.some((l) => l.unverified && !l.overridden);
  const flight = estimate.lines.find((l) => l.kind === "flight");
  const fees = estimate.lines.filter((l) => l.kind === "fee");

  return (
    <div className="grid w-full max-w-2xl gap-4">
      {unchecked ? (
        <p className="w-fit rounded-full bg-notice px-4 py-1.5 text-sm font-semibold text-notice-foreground">
          Some prices are not checked yet. Confirm before booking.
        </p>
      ) : null}
      <ul className="divide-y overflow-hidden rounded-3xl border bg-card shadow-sm">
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
          ) : null,
        )}
        {flight ? <FlightRow line={flight} input={input} data={data} /> : null}
        <FeesGroup lines={fees} input={input} data={data} open={openId === "fees"} />
      </ul>
    </div>
  );
}
