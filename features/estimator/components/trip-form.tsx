import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

import { destinations } from "../data";

const AIRPORT_OPTIONS = [
  ["MNL", "Manila (MNL)"],
  ["CEB", "Cebu (CEB)"],
  ["CRK", "Clark (CRK)"],
  ["DVO", "Davao (DVO)"],
] as const;

const selectClass = cn(
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm",
  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
);

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

// A plain GET form: the trip lives in the URL, so no client JavaScript is needed.
export function TripForm() {
  return (
    <form action="/plan" method="get" className="grid gap-4 w-full max-w-md">
      <Field id="dest" label="Destination">
        <select id="dest" name="dest" className={selectClass} required>
          {Object.values(destinations).map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </Field>
      <Field id="from" label="Flying from">
        <select id="from" name="from" className={selectClass} required>
          {AIRPORT_OPTIONS.map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field id="start" label="Departure">
          <Input id="start" name="start" type="date" required />
        </Field>
        <Field id="end" label="Return">
          <Input id="end" name="end" type="date" required />
        </Field>
      </div>
      <Field id="n" label="Travelers">
        <Input id="n" name="n" type="number" min={1} max={20} defaultValue={2} required />
      </Field>
      <Button type="submit">Estimate my budget</Button>
    </form>
  );
}
