// ISO YYYY-MM-DD in, ISO out, computed in UTC so the result never depends on the viewer's timezone.
export function addNights(startIso: string, nights: number): string {
  const [year = 0, month = 1, day = 1] = startIso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + nights);
  return date.toISOString().slice(0, 10);
}

export const dayAfter = (startIso: string): string => addNights(startIso, 1);

// Keeps a later return date as typed; otherwise moves it to the day after departure.
export const endAfterStartChange = (start: string, end: string): string =>
  end > start ? end : dayAfter(start);
