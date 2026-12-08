import { PencilLine } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import type { Line, TripInput } from "../engine/types";
import { formatPeso } from "../format";
import { planHref, toTripParams } from "../params";
import { iconActionClass, IconTip } from "./icon-tip";

// The line price with its buttons. Editing is a plain GET form: the current trip is re-sent as hidden fields plus one "ov.<id>" field.
// `openId` keeps the same accordion row open after the page reloads.
export function OverrideForm({ input, line, openId, action }: {
  input: TripInput;
  line: Line;
  openId?: string;
  /** Extra button shown beside the edit button. */
  action?: React.ReactNode;
}) {
  const tip = line.overridden ? "Change your price" : "Enter the actual price";
  const key = `ov.${line.id}`;
  const hidden = [...toTripParams(input)].filter(([name]) => name !== key);
  const rest = Object.fromEntries(
    Object.entries(input.overrides).filter(([id]) => id !== line.id),
  );
  const reset = planHref({ ...input, overrides: rest }) + (openId ? `&open=${openId}` : "");

  return (
    <div className="grid gap-1 text-sm">
      <div className="group/price flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-4xl font-bold tabular-nums text-primary">{formatPeso(line.amount)}</span>
        <div className="flex gap-2">
          <details>
            <summary
              aria-label={`Correct price for ${line.label}`}
              className={cn(iconActionClass, "w-auto list-none gap-1.5 px-3 [&::-webkit-details-marker]:hidden")}
            >
              <PencilLine aria-hidden />
              Correct
              <IconTip text={tip} />
            </summary>
            </details>
          {action}
        </div>
        {/* Outside <details> so opening it does not move the buttons off the price row. */}
        <form action="/plan" method="get" className="order-last hidden w-full gap-2 group-has-[details[open]]/price:flex">
            {hidden.map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))}
            {openId ? <input type="hidden" name="open" value={openId} /> : null}
            <Input
              name={key}
              type="number"
              min={0}
              step={1}
              required
              placeholder="Total in pesos"
              aria-label={`Actual price for ${line.label}`}
            />
            <Button type="submit" size="sm">
              Use price
            </Button>
          </form>
      </div>
      {line.overridden ? (
        <Link href={reset} scroll={false} className="flex min-h-11 w-fit items-center font-semibold underline transition-colors hover:text-primary">
          Reset to estimate
        </Link>
      ) : null}
    </div>
  );
}
