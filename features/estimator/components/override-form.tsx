import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { Line, TripInput } from "../engine/types";
import { planHref, toTripParams } from "../params";

const SUMMARY = "flex min-h-11 w-fit cursor-pointer items-center font-semibold underline transition-colors hover:text-primary";

// A plain GET form: the current trip is re-sent as hidden fields plus one "ov.<id>" field.
// `openId` keeps the same accordion row open after the page reloads.
export function OverrideForm({ input, line, openId }: { input: TripInput; line: Line; openId?: string }) {
  const key = `ov.${line.id}`;
  const hidden = [...toTripParams(input)].filter(([name]) => name !== key);
  const rest = Object.fromEntries(
    Object.entries(input.overrides).filter(([id]) => id !== line.id),
  );
  const reset = planHref({ ...input, overrides: rest }) + (openId ? `&open=${openId}` : "");

  return (
    <div className="grid gap-1 text-sm">
      <details>
        <summary className={SUMMARY}>
          {line.overridden ? "Change actual price" : "Enter actual price"}
        </summary>
        <form action="/plan" method="get" className="mt-1 flex gap-2">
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
      </details>
      {line.overridden ? (
        <Link href={reset} scroll={false} className="flex min-h-11 w-fit items-center font-semibold underline transition-colors hover:text-primary">
          Reset to estimate
        </Link>
      ) : null}
    </div>
  );
}
