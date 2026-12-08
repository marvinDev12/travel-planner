import Link from "next/link";

import { listDestinations } from "../destinations-repo";

// Short card copy lives here, not in the price data contract.
const CARD: Record<string, { blurb: string; bg: string; land: string }> = {
  bali: { blurb: "Temples, rice terraces, surf", bg: "#d7f3ea", land: "#2FA38F" },
  bangkok: { blurb: "Street food, temples, nightlife", bg: "#ffe9c7", land: "#0E4F5C" },
};
const FALLBACK = { blurb: "", bg: "#e9f3f2", land: "#0E4F5C" };

function Art({ bg, land }: { bg: string; land: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 240 120"
      preserveAspectRatio="xMidYMid slice"
      className="h-36 w-full transition-transform duration-300 group-hover:scale-105"
      style={{ background: bg }}
    >
      <circle cx={180} cy={38} r={20} fill="#FFB000" />
      <path d="M0 100 Q50 55 110 85 T240 80 V120 H0Z" fill={land} />
      <path d="M60 90 Q58 60 64 44" stroke="#0A2A33" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M64 44 Q46 36 38 46 M64 44 Q80 34 90 44 M64 44 Q60 28 72 24" stroke="#0A2A33" strokeWidth={3} fill="none" strokeLinecap="round" />
    </svg>
  );
}

export async function DestinationCards() {
  const destinations = await listDestinations();
  if (destinations.length === 0) return null;
  return (
    <section aria-labelledby="dest-heading">
      <h2 id="dest-heading" className="font-display text-3xl font-bold">
        Where are you dreaming of?
      </h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {destinations.map((d) => {
          const card = CARD[d.id] ?? FALLBACK;
          return (
            <li key={d.id}>
              <Link
                href={`/?dest=${d.id}#search`}
                className="group block overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-primary/10 transition-all hover:-translate-y-2 hover:-rotate-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="overflow-hidden">
                  <Art bg={card.bg} land={card.land} />
                </div>
                <div className="p-4">
                  <p className="font-display text-xl font-bold">{d.name}</p>
                  {card.blurb ? <p className="text-foreground/80">{card.blurb}</p> : null}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
