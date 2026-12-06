import type { ReactNode } from "react";

// The sky-to-cream backdrop shared by the home hero and every inner screen.
export const washGradient = "bg-gradient-to-b from-[#c4ecf4] via-[#fff8ec] to-[#fff1d6]";

export function PageWash({ children }: { children: ReactNode }) {
  return <div className={`min-h-screen ${washGradient}`}>{children}</div>;
}
