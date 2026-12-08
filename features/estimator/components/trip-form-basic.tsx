import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const AIRPORT_OPTIONS = [
  ["MNL", "Manila (MNL)"],
  ["CEB", "Cebu (CEB)"],
  ["CRK", "Clark (CRK)"],
  ["DVO", "Davao (DVO)"],
] as const;

const selectClass = cn(
  "flex h-12 w-full rounded-xl border border-input bg-card px-3 py-1 text-base",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
);

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

// A plain GET form: the trip lives in the URL, so no client JavaScript is needed.
export function TripFormBasic({ destinations }: { destinations: { id: string; name: string }[] }) {
  return (
    <form action="/plan" method="get" className="grid w-full gap-4">
      <Field id="dest" label="Destination">
        <select id="dest" name="dest" className={selectClass} required>
          {destinations.length === 0 && <option value="">No destinations yet</option>}
          {destinations.map((d) => (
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
      <hr className="border-t-2 border-dashed border-primary/25" />
      <div className="grid gap-3 min-[360px]:grid-cols-2">
        <Field id="start" label="Departure">
          <Input id="start" name="start" type="date" className="min-w-0" required />
        </Field>
        <Field id="end" label="Return">
          <Input id="end" name="end" type="date" className="min-w-0" required />
        </Field>
      </div>
      <Field id="n" label="Travelers">
        <Input id="n" name="n" type="number" min={1} max={20} defaultValue={2} required />
      </Field>
      <Button type="submit" variant="cta" className="mt-1 font-bold" disabled={destinations.length === 0}>
        Estimate my budget
      </Button>
    </form>
  );
}
