import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { Line, TripInput } from "../engine/types";
import { planHref, toTripParams } from "../params";

// A plain GET form: the current trip is re-sent as hidden fields plus one "ov.<id>" field.
export function OverrideForm({ input, line }: { input: TripInput; line: Line }) {
  const key = `ov.${line.id}`;
  const hidden = [...toTripParams(input)].filter(([name]) => name !== key);
  const rest = Object.fromEntries(
    Object.entries(input.overrides).filter(([id]) => id !== line.id),
  );

  return (
    <div className="grid gap-1 text-xs">
      <details>
        <summary className="cursor-pointer">
          {line.overridden ? "Change actual price" : "Enter actual price"}
        </summary>
        <form action="/plan" method="get" className="mt-1 flex gap-2">
          {hidden.map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <Input name={key} type="number" min={0} step={1} required placeholder="Total in pesos" />
          <Button type="submit" size="sm">
            Use
          </Button>
        </form>
      </details>
      {line.overridden ? (
        <Link href={planHref({ ...input, overrides: rest })} className="w-fit underline">
          Reset to estimate
        </Link>
      ) : null}
    </div>
  );
}
