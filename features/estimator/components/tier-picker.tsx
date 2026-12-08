import Link from "next/link";

import { cn } from "@/lib/utils";

import type { Tier } from "../engine/types";

const TIERS: readonly Tier[] = ["local", "mid", "popular"];

interface TierPickerProps {
  current: Tier;
  hrefFor: (tier: Tier) => string;
}

// Plain links: each tier is its own URL, so the choice survives reloads and sharing.
export function TierPicker({ current, hrefFor }: TierPickerProps) {
  return (
    <div className="flex gap-1">
      {TIERS.map((tier) => (
        <Link
          key={tier}
          href={hrefFor(tier)}
          aria-current={tier === current ? "true" : undefined}
          className={cn(
            "rounded-md border px-2 py-1 text-xs capitalize",
            tier === current ? "bg-primary text-primary-foreground" : "hover:bg-accent",
          )}
        >
          {tier}
        </Link>
      ))}
    </div>
  );
}
