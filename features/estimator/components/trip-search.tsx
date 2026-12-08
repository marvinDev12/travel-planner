"use client";

import { Minus, Plus, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { FloatingField } from "@/components/ui/floating-field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { formatDateRange } from "../format";
import { initialDestination } from "../initial-destination";
import { planUrl } from "../plan-url";
import { addNights, dayAfter, endAfterStartChange } from "../trip-dates";
import { CalculatingScreen } from "./calculating-screen";

const AIRPORT_OPTIONS = [
  ["MNL", "Manila (MNL)"],
  ["CEB", "Cebu (CEB)"],
  ["CRK", "Clark (CRK)"],
  ["DVO", "Davao (DVO)"],
] as const;

const CHIPS = [
  ["Weekend, 3 nights", 3],
  ["5 nights", 5],
  ["1 week", 7],
  ["10 nights", 10],
  ["2 weeks", 14],
] as const;

const MAX_TRAVELERS = 20;
// Deliberate delay so the loading messages can be read.
const MIN_LOADING_MS = 2500;

const segment = cn(
  "h-auto min-h-14 rounded-2xl border-transparent px-5 py-2 hover:bg-accent data-[state=open]:bg-accent lg:rounded-full",
  "bg-transparent",
);

function SegmentText({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <span className="!flex flex-col">
      <span className="text-xs font-bold text-foreground">{label}</span>
      <span className="text-base text-muted-foreground">{children}</span>
    </span>
  );
}

const trigger = cn(
  "flex min-h-14 w-full items-center rounded-2xl px-5 py-2 text-left transition-colors hover:bg-accent data-[state=open]:bg-accent lg:rounded-full",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
);

// start/end are submitted through hidden inputs: the date fields live in a portal outside the form.
function WhenSegment({
  start,
  end,
  onStart,
  onEnd,
}: {
  start: string;
  end: string;
  onStart: (value: string) => void;
  onEnd: (value: string) => void;
}) {
  const when = start && end ? formatDateRange(start, end) : "Add dates";
  return (
    <>
      <input type="hidden" name="start" value={start} />
      <input type="hidden" name="end" value={end} />
      <Popover>
        <PopoverTrigger className={trigger}>
          <SegmentText label="When">{when}</SegmentText>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="grid gap-3">
            <FloatingField
              label="Departure"
              type="date"
              value={start}
              onChange={(e) => onStart(e.target.value)}
            />
            <FloatingField
              label="Return"
              type="date"
              value={end}
              min={start ? dayAfter(start) : undefined}
              onChange={(e) => onEnd(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {CHIPS.map(([label, nights]) => (
                <button
                  key={nights}
                  type="button"
                  disabled={!start}
                  onClick={() => onEnd(addNights(start, nights))}
                  className="min-h-11 rounded-full border border-input px-4 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-50"
                >
                  {label}
                </button>
              ))}
            </div>
            {start ? null : (
              <p className="text-sm text-muted-foreground">
                Pick a departure date to use the quick lengths.
              </p>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}

function WhoSegment({
  travelers,
  onChange,
}: {
  travelers: number;
  onChange: (n: number) => void;
}) {
  return (
    <>
      <input type="hidden" name="n" value={travelers} />
      <Popover>
        <PopoverTrigger className={trigger}>
          <SegmentText label="Who">
            {travelers} {travelers === 1 ? "traveler" : "travelers"}
          </SegmentText>
        </PopoverTrigger>
        <PopoverContent className="w-64" align="start">
          <div className="flex items-center justify-between gap-3">
            <span className="font-bold">Travelers</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Fewer travelers"
                disabled={travelers <= 1}
                onClick={() => onChange(travelers - 1)}
                className="grid size-11 place-items-center rounded-full border border-input transition-colors hover:bg-foreground hover:text-background disabled:opacity-50"
              >
                <Minus aria-hidden className="size-4" />
              </button>
              <output
                aria-live="polite"
                className="min-w-6 text-center text-lg font-bold"
              >
                {travelers}
              </output>
              <button
                type="button"
                aria-label="More travelers"
                disabled={travelers >= MAX_TRAVELERS}
                onClick={() => onChange(travelers + 1)}
                className="grid size-11 place-items-center rounded-full border border-input transition-colors hover:bg-foreground hover:text-background disabled:opacity-50"
              >
                <Plus aria-hidden className="size-4" />
              </button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}

// Holds the /plan URL while the loading screen is up, then navigates to it.
function useDelayedPlan() {
  const router = useRouter();
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    const timer = setTimeout(() => router.push(url), MIN_LOADING_MS);
    // Back to another URL of this same route does not hide it, so cancel here.
    const cancel = () => setUrl(null);
    window.addEventListener("popstate", cancel);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", cancel);
    };
  }, [url, router]);
  // Next keeps this route alive after navigating, so drop the screen when it is hidden.
  useEffect(() => () => setUrl(null), []);

  return {
    loading: url !== null,
    submit: (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setUrl(planUrl(new FormData(event.currentTarget)));
    },
    cancel: () => setUrl(null),
  };
}

export function TripSearch({ destinations }: { destinations: { id: string; name: string }[] }) {
  const plan = useDelayedPlan();
  const params = useSearchParams();
  const destParam = params.get("dest");
  const ids = destinations.map((d) => d.id);
  const [dest, setDest] = useState(initialDestination(destParam, ids));
  // A card link changes ?dest= on this same route without remounting, so follow it (dates stay as typed).
  const [seenParam, setSeenParam] = useState(destParam);
  if (destParam !== seenParam) {
    setSeenParam(destParam);
    setDest(initialDestination(destParam, ids));
  }
  const [from, setFrom] = useState("MNL");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [travelers, setTravelers] = useState(2);

  const onStart = (value: string) => {
    setStart(value);
    if (value) setEnd(endAfterStartChange(value, end));
  };

  return (
    <form
      id="search-form"
      action="/plan"
      method="get"
      onSubmit={plan.submit}
      className="grid gap-1 rounded-3xl bg-card p-2 shadow-xl lg:grid-cols-[1.2fr_1fr_1.2fr_0.8fr_auto] lg:items-center lg:rounded-full"
    >
      <Select name="dest" value={dest} onValueChange={setDest} required>
        <SelectTrigger className={segment} aria-label="Where">
          <SegmentText label="Where">
            <SelectValue placeholder="No destinations yet" />
          </SegmentText>
        </SelectTrigger>
        <SelectContent>
          {destinations.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select name="from" value={from} onValueChange={setFrom} required>
        <SelectTrigger className={segment} aria-label="Flying from">
          <SegmentText label="Flying from">
            <SelectValue />
          </SegmentText>
        </SelectTrigger>
        <SelectContent>
          {AIRPORT_OPTIONS.map(([code, name]) => (
            <SelectItem key={code} value={code}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <WhenSegment start={start} end={end} onStart={onStart} onEnd={setEnd} />
      <WhoSegment travelers={travelers} onChange={setTravelers} />
      <Button
        type="submit"
        variant="cta"
        disabled={!dest || !start || !end || end <= start}
        className="h-14 rounded-full px-7 text-base"
      >
        <Search aria-hidden />
        Estimate
      </Button>
      {plan.loading && <CalculatingScreen onCancel={plan.cancel} />}
    </form>
  );
}
