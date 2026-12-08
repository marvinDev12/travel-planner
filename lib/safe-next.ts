/**
 * Returns `value` only when it is a same-site path such as "/plan?dest=bali", otherwise the fallback.
 * Use it for every post-login redirect target to prevent open redirects.
 */
export function safeNextPath(value: string | null | undefined, fallback: string): string {
  const isLocalPath = value?.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
  return value && isLocalPath ? value : fallback;
}
