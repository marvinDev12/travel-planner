import { Badge } from "@/components/ui/badge";

import type { Estimate } from "../engine/types";
import { formatPeso } from "../format";

// Read-only view of a saved estimate. It never recomputes, so the numbers stay as saved.
export function SnapshotView({ estimate }: { estimate: Estimate }) {
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <ul className="divide-y rounded-md border">
        {estimate.lines.map((line) => (
          <li key={line.id} className="flex items-start justify-between gap-4 p-3">
            <div className="grid gap-1">
              <span className="font-medium">
                {line.label}
                {line.tier ? <span className="text-muted-foreground"> ({line.tier})</span> : null}
              </span>
              <span className="text-xs text-muted-foreground">{line.note}</span>
              {line.overridden ? <Badge className="w-fit">actual price</Badge> : null}
              {!line.overridden && line.unverified ? (
                <Badge variant="outline" className="w-fit">
                  unverified
                </Badge>
              ) : null}
            </div>
            <span className="tabular-nums">{formatPeso(line.amount)}</span>
          </li>
        ))}
      </ul>
      <p className="text-lg font-semibold">
        Total {formatPeso(estimate.total)}
        <span className="block text-sm font-normal text-muted-foreground">
          Cheapest {formatPeso(estimate.cheapest)} · Priciest {formatPeso(estimate.priciest)}
        </span>
      </p>
    </div>
  );
}
