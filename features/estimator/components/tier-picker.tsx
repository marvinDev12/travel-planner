import Link from "next/link";

import { cn } from "@/lib/utils";

import type { Tier } from "../engine/types";
import { formatPeso } from "../format";
import { TIERS } from "../tier-amounts";

interface TierPickerProps {
  /** Category name for the accessible label, e.g. "Stay". */
  label: string;
  current: Tier;
  hrefFor: (tier: Tier) => string;
  /** What the line costs at each tier, in PHP centavos. */
  amounts: Record<Tier, number>;
}

// Plain links: each tier is its own URL, so the choice survives reloads and sharing.
export function TierPicker({ label, current, hrefFor, amounts }: TierPickerProps) {
  return (
    <nav aria-label={`${label} level`} className="grid grid-cols-3 gap-1 rounded-full bg-secondary p-1">
      {TIERS.map((tier) => (
        <Link
          key={tier}
          href={hrefFor(tier)}
          scroll={false}
          aria-current={tier === current ? "true" : undefined}
          className={cn(
            "flex min-h-14 flex-col items-center justify-center rounded-full text-sm font-semibold capitalize transition-all active:translate-y-px",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            tier === current ? "bg-primary text-primary-foreground" : "hover:-translate-y-0.5 hover:bg-accent",
          )}
        >
          {tier}
          <span className="text-xs font-normal tabular-nums">{formatPeso(amounts[tier])}</span>
        </Link>
      ))}
    </nav>
  );
}
