"use client";

import Link from "next/link";
import { useState } from "react";

import { cn } from "@/lib/utils";

import type { Tier } from "../engine/types";
import { formatPeso } from "../format";
import { TIERS } from "../tier-amounts";

interface TierPickerProps {
  /** Category name for the accessible label, e.g. "Stay". */
  label: string;
  current: Tier;
  hrefs: Record<Tier, string>;
  /** What the line costs at each tier, in PHP centavos. */
  amounts: Record<Tier, number>;
}

// Plain links: each tier is its own URL, so the choice survives reloads and sharing.
export function TierPicker({ label, current, hrefs, amounts }: TierPickerProps) {
  // The highlight moves on tap, before the server answers; the URL wins when it changes.
  const [selected, setSelected] = useState(current);
  const [seen, setSeen] = useState(current);
  if (current !== seen) {
    setSeen(current);
    setSelected(current);
  }
  return (
    <nav aria-label={`${label} level`} className="relative grid grid-cols-3 gap-1 rounded-full bg-secondary p-1">
      {/* One column wide: the padding is 0.5rem and the two gaps are 0.5rem. */}
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc((100%-1rem)/3)] rounded-full bg-primary transition-transform duration-300 ease-out"
        style={{ transform: `translateX(calc(${TIERS.indexOf(selected)} * (100% + 0.25rem)))` }}
      />
      {TIERS.map((tier) => (
        <Link
          key={tier}
          href={hrefs[tier]}
          scroll={false}
          onNavigate={() => setSelected(tier)}
          aria-current={tier === selected ? "true" : undefined}
          className={cn(
            "relative flex min-h-14 flex-col items-center justify-center rounded-full text-sm font-semibold capitalize transition-all duration-300 active:translate-y-px",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            tier === selected ? "text-primary-foreground" : "hover:-translate-y-0.5 hover:bg-accent",
          )}
        >
          {tier}
          <span className="text-xs font-normal tabular-nums">{formatPeso(amounts[tier])}</span>
        </Link>
      ))}
    </nav>
  );
}
