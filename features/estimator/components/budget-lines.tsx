import Link from "next/link";

import { Badge } from "@/components/ui/badge";

import type { DestinationData, Estimate, Line, Tier, TripInput } from "../engine/types";
import { formatPeso } from "../format";
import { planHref } from "../params";
import { OverrideForm } from "./override-form";
import { TierPicker } from "./tier-picker";

interface BudgetLinesProps {
  input: TripInput;
  estimate: Estimate;
  data: DestinationData;
}

function LineBadge({ line }: { line: Line }) {
  if (line.overridden) return <Badge className="w-fit">your price</Badge>;
  if (!line.unverified) return null;
  return (
    <Badge variant="outline" className="w-fit">
      unverified
    </Badge>
  );
}

function TierRow({ line, input, data }: { line: Line; input: TripInput; data: DestinationData }) {
  const category = line.kind;
  if (category === "flight" || category === "fee" || !line.tier) return null;
  const hrefFor = (tier: Tier) => planHref({ ...input, tiers: { ...input.tiers, [category]: tier } });
  const meanings = data.prices.filter((p) => p.category === category);

  return (
    <li className="grid gap-2 p-3">
      <div className="flex items-start justify-between gap-4">
        <span className="font-medium">{line.label}</span>
        <span className="tabular-nums">{formatPeso(line.amount)}</span>
      </div>
      <TierPicker current={line.tier} hrefFor={hrefFor} />
      <LineBadge line={line} />
      <OverrideForm input={input} line={line} />
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer">What do the tiers mean?</summary>
        <ul className="mt-1 grid gap-1">
          {meanings.map((p) => (
            <li key={p.tier}>
              <span className="capitalize">{p.tier}</span>: {p.note}
            </li>
          ))}
        </ul>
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
    <li className="flex items-start justify-between gap-4 p-3">
      <div className="grid gap-1">
        <span className="font-medium">{line.label}</span>
        <span className="text-xs text-muted-foreground">{line.note}</span>
        <LineBadge line={line} />
        <OverrideForm input={input} line={line} />
        {removeHref ? (
          <Link href={removeHref} className="w-fit text-xs underline">
            Remove
          </Link>
        ) : null}
      </div>
      <span className="tabular-nums">{formatPeso(line.amount)}</span>
    </li>
  );
}

export function BudgetLines({ input, estimate, data }: BudgetLinesProps) {
  const optionalIds = new Set(data.fees.filter((f) => f.optional).map((f) => f.id));
  const withFee = (id: string, on: boolean) =>
    planHref({ ...input, optionalFees: { ...input.optionalFees, [id]: on } });
  const removedFees = data.fees.filter((f) => f.optional && input.optionalFees[f.id] === false);

  return (
    <div className="grid gap-4 w-full max-w-2xl">
      <ul className="divide-y rounded-md border">
        {estimate.lines.map((line) =>
          line.tier ? (
            <TierRow key={line.id} line={line} input={input} data={data} />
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
            <Link key={fee.id} href={withFee(fee.id, true)} className="mr-3 underline">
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
