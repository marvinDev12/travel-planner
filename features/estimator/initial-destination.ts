export function initialDestination(raw: string | null, ids: string[]): string {
  return raw !== null && ids.includes(raw) ? raw : (ids[0] ?? "");
}
