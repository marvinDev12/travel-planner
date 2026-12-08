import { ChevronDown } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";

import type { DestinationData, Line, TripInput } from "../engine/types";
import { formatPeso } from "../format";
import { planHref } from "../params";
import { OverrideForm } from "./override-form";
import { SourceLinks } from "./source-links";

const FEES_ID = "fees";

export function FlightRow({ line, input }: { line: Line; input: TripInput }) {
  return (
    <li className="flex items-start gap-3 p-4">
      <span aria-hidden className="mt-1.5 size-3 shrink-0 rounded-full bg-chart-5" />
      <div className="grid flex-1 gap-1">
        <span className="font-semibold">{line.label}</span>
        <span className="text-sm text-muted-foreground">{line.note}</span>
        {line.overridden ? <Badge className="w-fit">your price</Badge> : null}
        {line.overridden ? null : <SourceLinks urls={line.sources} />}
        <OverrideForm input={input} line={line} />
      </div>
      <span className="font-semibold tabular-nums">{formatPeso(line.amount)}</span>
    </li>
  );
}

// Fees live in one accordion row with a subtotal. Removing or adding back an optional fee is a link.
export function FeesGroup({
  lines,
  input,
  data,
  open,
}: {
  lines: Line[];
  input: TripInput;
  data: DestinationData;
  open: boolean;
}) {
  const optionalIds = new Set(data.fees.filter((f) => f.optional).map((f) => f.id));
  const withFee = (id: string, on: boolean) =>
    `${planHref({ ...input, optionalFees: { ...input.optionalFees, [id]: on } })}&open=${FEES_ID}`;
  const removed = data.fees.filter((f) => f.optional && input.optionalFees[f.id] === false);
  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);

  return (
    <li>
      <details name="lines" open={open} className="group">
        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring transition-colors hover:bg-accent/60 active:bg-accent">
          <span aria-hidden className="size-3 shrink-0 rounded-full bg-mist" />
          <span className="flex-1 font-semibold">Fees and extras</span>
          <span className="font-semibold tabular-nums">{formatPeso(subtotal)}</span>
          <ChevronDown
            aria-hidden
            className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <ul className="grid gap-4 px-4 pb-4">
          {lines.map((line) => (
            <li key={line.id} className="flex items-start justify-between gap-4">
              <div className="grid gap-1">
                <span className="text-sm font-semibold">{line.label}</span>
                <span className="text-sm text-muted-foreground">{line.note}</span>
                {line.overridden ? <Badge className="w-fit">your price</Badge> : null}
                {line.overridden ? null : <SourceLinks urls={line.sources} />}
                <OverrideForm input={input} line={line} openId={FEES_ID} />
                {optionalIds.has(line.id) ? (
                  <Link
                    href={withFee(line.id, false)}
                    scroll={false}
                    className="flex min-h-11 w-fit items-center text-sm font-semibold underline transition-colors hover:text-primary"
                  >
                    Remove
                  </Link>
                ) : null}
              </div>
              <span className="text-sm font-semibold tabular-nums">{formatPeso(line.amount)}</span>
            </li>
          ))}
          {removed.map((fee) => (
            <li key={fee.id}>
              <Link
                href={withFee(fee.id, true)}
                scroll={false}
                className="flex min-h-11 w-fit items-center text-sm font-semibold underline transition-colors hover:text-primary"
              >
                Add back {fee.label.toLowerCase()}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}
