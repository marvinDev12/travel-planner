/** The URL a plain GET submit of the trip search would load. */
export function planUrl(form: FormData): string {
  const query = new URLSearchParams();
  for (const [key, value] of form) {
    if (typeof value === "string") query.append(key, value);
  }
  return `/plan?${query}`;
}
