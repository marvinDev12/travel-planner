import type { Estimate } from "../engine/types";
import { groupLines, type GroupId } from "../composition";

// Full class names so Tailwind generates them. Tokens: --chart-1..5 and --mist.
const COLOR: Record<GroupId, string> = {
  stay: "bg-chart-1",
  food: "bg-chart-2",
  transport: "bg-chart-3",
  activities: "bg-chart-4",
  flight: "bg-chart-5",
  fees: "bg-mist",
};

// One bar that answers "where does the money go". Color is never the only cue: the legend names every part.
export function CompositionBar({ estimate }: { estimate: Estimate }) {
  const groups = groupLines(estimate.lines);
  const label = groups.map((g) => `${g.label} ${g.percent} percent`).join(", ");

  return (
    <section aria-labelledby="composition-title" className="rounded-3xl bg-card p-5 ring-1 ring-primary/10">
      <h2 id="composition-title" className="font-display text-lg font-bold">
        Where the money goes
      </h2>
      <div role="img" aria-label={label} className="mt-3 flex h-4 gap-0.5 overflow-hidden rounded-full">
        {groups.map((g) => (
          <span key={g.id} className={COLOR[g.id]} style={{ width: `${g.percent}%` }} />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        {groups.map((g) => (
          <li key={g.id} className="flex items-center gap-2">
            <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${COLOR[g.id]}`} />
            <span className="leading-tight">{g.label}</span>
            <span className="ml-auto tabular-nums">{g.percent}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
