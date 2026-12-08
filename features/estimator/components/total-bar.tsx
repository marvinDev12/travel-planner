import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { Estimate } from "../engine/types";
import { formatPeso } from "../format";

// Mobile only: keeps the total in view while scrolling. "Save budget" jumps to the save form (#save).
export function TotalBar({ estimate }: { estimate: Estimate }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-card px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
      <div className="mx-auto flex max-w-md items-center gap-4">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">Estimated total</p>
          <p className="font-display text-2xl font-bold tabular-nums">{formatPeso(estimate.total)}</p>
          <p className="text-sm text-muted-foreground">
            {formatPeso(estimate.cheapest)} to {formatPeso(estimate.priciest)}
          </p>
        </div>
        <a href="#save" className={cn(buttonVariants({ variant: "cta" }), "font-bold")}>
          Save budget
        </a>
      </div>
    </div>
  );
}
