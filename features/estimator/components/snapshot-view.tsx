import { Badge } from "@/components/ui/badge";

import type { Estimate } from "../engine/types";
import { formatPeso } from "../format";
import { RateCredit } from "./rate-credit";
import { SourceLinks } from "./source-links";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Boarding-pass header for a saved or shared budget. A snapshot has no route or dates, so it shows the name and length. */
export function SnapshotTicket({ name, estimate, caption }: { name: string; estimate: Estimate; caption?: string }) {
  return (
    <section aria-label="Trip total" className="overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground">
      <h1 className="font-display text-3xl font-bold leading-tight">{name}</h1>
      <p className="mt-1 text-sm text-primary-foreground/85">
        {caption ? `${caption} ` : ""}
        {plural(estimate.nights, "night")}.
      </p>
      <hr className="my-5 border-t-2 border-dashed border-primary-foreground/30" />
      <p className="text-sm text-primary-foreground/85">Estimated total</p>
      <p className="font-display text-5xl font-bold tabular-nums">{formatPeso(estimate.total)}</p>
      <p className="mt-2 text-sm text-primary-foreground/85">
        {formatPeso(estimate.cheapest)} if you choose local everywhere, {formatPeso(estimate.priciest)} if
        you choose popular everywhere.
      </p>
      <svg aria-hidden viewBox="0 0 400 56" preserveAspectRatio="none" className="-mx-5 -mb-5 mt-4 block h-14 w-[calc(100%+2.5rem)]">
        <circle cx={330} cy={44} r={22} fill="#FFB000" />
        <path d="M0 30 Q50 14 100 30 T200 30 T300 30 T400 30 V56 H0Z" fill="white" fillOpacity={0.14} />
        <path d="M0 42 Q50 28 100 42 T200 42 T300 42 T400 42 V56 H0Z" fill="white" fillOpacity={0.22} />
      </svg>
    </section>
  );
}

// Read-only view of a saved estimate. It never recomputes, so the numbers stay as saved.
export function SnapshotView({ estimate }: { estimate: Estimate }) {
  const unchecked = estimate.lines.some((l) => l.unverified && !l.overridden);
  return (
    <div className="grid w-full gap-4">
      {unchecked ? (
        <p className="w-fit rounded-full bg-notice px-4 py-1.5 text-sm font-semibold text-notice-foreground">
          Some prices were not checked when this was saved. Confirm before booking.
        </p>
      ) : null}
      <ul className="divide-y overflow-hidden rounded-3xl border bg-card">
        {estimate.lines.map((line) => (
          <li key={line.id} className="flex items-start justify-between gap-4 p-4">
            <div className="grid gap-1">
              <span className="font-semibold">
                {line.label}
                {line.tier ? <span className="font-normal capitalize text-muted-foreground"> ({line.tier})</span> : null}
              </span>
              <span className="text-sm text-muted-foreground">{line.note}</span>
              {line.overridden ? <Badge className="w-fit">actual price</Badge> : <SourceLinks urls={line.sources} />}
            </div>
            <span className="font-semibold tabular-nums">{formatPeso(line.amount)}</span>
          </li>
        ))}
      </ul>
      <RateCredit />
    </div>
  );
}
