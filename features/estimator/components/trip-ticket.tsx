import { Plane } from "lucide-react";

import type { DestinationData, Estimate, TripInput } from "../engine/types";
import { formatDateRange, formatPeso } from "../format";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// The boarding-pass header of the plan page: route, trip facts, total and what the range means.
export function TripTicket({
  input,
  estimate,
  data,
}: {
  input: TripInput;
  estimate: Estimate;
  data: DestinationData;
}) {
  return (
    <section aria-label="Trip total" className="overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground">
      <p className="flex items-center gap-3 font-display text-3xl font-bold">
        <span>{input.from}</span>
        <Plane aria-hidden className="size-5 text-sun" />
        <span>{data.airport}</span>
      </p>
      <p className="mt-1 text-sm text-primary-foreground/85">{data.name}</p>
      <p className="text-sm text-primary-foreground/85">
        {formatDateRange(input.startDate, input.endDate)}. {plural(estimate.nights, "night")},{" "}
        {plural(input.travelers, "traveler")}.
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
