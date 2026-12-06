import { destinations } from "./data";

export function initialDestination(raw: string | null): string {
  return raw !== null && Object.hasOwn(destinations, raw) ? raw : (Object.keys(destinations)[0] ?? "");
}
