import { Calculator, MapPin, PencilLine } from "lucide-react";

const STEPS = [
  { icon: MapPin, title: "Pick a place", text: "Where, when and with how many people." },
  { icon: Calculator, title: "See the damage", text: "Flights, stay, food, fun. Cheapest to priciest." },
  { icon: PencilLine, title: "Make it yours", text: "Swap in real prices as you book." },
] as const;

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading">
      <h2 id="how-heading" className="font-display text-3xl font-bold">
        How it works
      </h2>
      <ol className="mt-4 grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-3xl bg-card p-6 transition-transform hover:rotate-1 hover:scale-[1.02]">
            <Icon aria-hidden className="size-8 text-primary" />
            <h3 className="mt-3 font-display text-xl font-bold">{title}</h3>
            <p className="mt-1 text-foreground/80">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
