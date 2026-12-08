import { estimate } from "./engine/estimate";
import type { Category, DestinationData, Rates, Tier, TripInput } from "./engine/types";

const TIERS: readonly Tier[] = ["local", "mid", "popular"];

/** What a category line would cost at each tier, ignoring any actual price entered for it. */
export function tierAmounts(
  input: TripInput,
  data: DestinationData,
  rates: Rates,
  category: Category,
): Record<Tier, number> {
  const overrides = { ...input.overrides };
  delete overrides[category];
  const at = (tier: Tier) => {
    const result = estimate({ ...input, tiers: { ...input.tiers, [category]: tier }, overrides }, data, rates);
    return result.lines.find((l) => l.id === category)?.amount ?? 0;
  };
  return { local: at("local"), mid: at("mid"), popular: at("popular") };
}

export { TIERS };
