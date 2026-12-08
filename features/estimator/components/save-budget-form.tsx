import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { saveBudget } from "../actions/save-budget";
import type { TripInput } from "../engine/types";
import { toTripParams } from "../params";

// The whole trip is re-sent as hidden fields; the server re-parses and recomputes it.
export function SaveBudgetForm({ input, defaultName }: { input: TripInput; defaultName: string }) {
  return (
    <form id="save" action={saveBudget} className="flex w-full max-w-2xl scroll-mt-4 gap-2 rounded-3xl bg-card p-3 ring-1 ring-primary/10">
      {[...toTripParams(input)].map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Input name="name" defaultValue={defaultName} maxLength={100} required aria-label="Budget name" />
      <Button type="submit" variant="cta" className="font-bold">
        Save budget
      </Button>
    </form>
  );
}
