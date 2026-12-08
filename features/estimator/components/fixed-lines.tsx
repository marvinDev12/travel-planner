import { ChevronDown, Trash2 } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";

import type { DestinationData, Line, TripInput } from "../engine/types";
import { formatBasis, formatPeso } from "../format";
import { planHref } from "../params";
import { iconActionClass, IconTip } from "./icon-tip";
import { OverrideForm } from "./override-form";
import { PriceDetails } from "./price-details";
import { SourceLinks } from "./source-links";

const FEES_ID = "fees";

export function FlightRow({ line, input, data }: { line: Line; input: TripInput; data: DestinationData }) {
  const month = Number(input.startDate.slice(5, 7));
  const flight = data.flights.find((f) => f.from === input.from && f.month === month);
  return (
    <li>
      {/* Same header as the accordion rows; the empty box stands in for their chevron. */}
      <div className="flex min-h-16 items-center gap-3 px-4 py-3">
        <span aria-hidden className="size-3 shrink-0 rounded-full bg-chart-5" />
        <span className="flex-1 font-semibold">{line.label}</span>
        <span className="font-semibold tabular-nums">{formatPeso(line.amount)}</span>
        <span aria-hidden className="size-5 shrink-0" />
      </div>
      <div className="grid gap-1 px-4 pb-4">
        <OverrideForm input={input} line={line} />
        {line.overridden ? <Badge className="w-fit">your price</Badge> : null}
        {line.overridden || !flight ? null : (
          <span className="text-sm text-muted-foreground">
            Typical {formatPeso(flight.low * 100)} to {formatPeso(flight.high * 100)} per person
          </span>
        )}
        {line.overridden ? null : <SourceLinks urls={line.sources} />}
      </div>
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
        <ul className="divide-y px-4 pb-2 pt-2">
          {lines.map((line) => {
            const fee = data.fees.find((f) => f.id === line.id);
            return (
              <li key={line.id} className="grid gap-2 py-5">
                <span className="text-sm font-semibold">{line.label}</span>
                <OverrideForm
                  input={input}
                  line={line}
                  openId={FEES_ID}
                  action={
                    optionalIds.has(line.id) ? (
                      <Link
                        href={withFee(line.id, false)}
                        scroll={false}
                        aria-label={`Remove ${line.label}`}
                        className={iconActionClass}
                      >
                        <Trash2 aria-hidden />
                        <IconTip text="Remove" />
                      </Link>
                    ) : null
                  }
                />
                {line.overridden ? <Badge className="w-fit">your price</Badge> : null}
                <PriceDetails
                  basis={line.overridden || !fee ? undefined : formatBasis(fee.amount, fee.currency, fee.unit)}
                  note={line.note}
                />
                {line.overridden ? null : <SourceLinks urls={line.sources} />}
              </li>
            );
          })}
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
